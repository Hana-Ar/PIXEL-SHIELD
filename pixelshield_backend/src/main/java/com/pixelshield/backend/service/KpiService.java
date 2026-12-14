package com.pixelshield.backend.service;

import com.pixelshield.backend.dto.BlockedIpResponse;
import com.pixelshield.backend.dto.KpiResponse;
import com.pixelshield.backend.model.Alert;
import com.pixelshield.backend.model.AlertSeverity;
import com.pixelshield.backend.repository.AlertRepository;
import com.pixelshield.backend.repository.LogEntryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.OptionalDouble;
import java.util.Set;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class KpiService {

    private static final int MAX_DAYS_IN_CHART = 90;

    private final AlertRepository alertRepository;
    private final LogEntryRepository logEntryRepository;
    private final BlockedIpService blockedIpService;

    @Value("${pixelshield.sla.mttd-target-seconds:60}")
    private double mttdTargetSeconds;

    @Value("${pixelshield.sla.mttr-target-minutes:60}")
    private double mttrTargetMinutes;

    @Value("${pixelshield.detection.brute-force.threshold:5}")
    private int bruteForceThreshold;
    @Value("${pixelshield.detection.brute-force.window-minutes:10}")
    private int bruteForceWindow;
    @Value("${pixelshield.detection.stuffing.threshold:8}")
    private int stuffingThreshold;
    @Value("${pixelshield.detection.stuffing.window-minutes:5}")
    private int stuffingWindow;
    @Value("${pixelshield.detection.portscan.enabled:true}")
    private boolean portScanEnabled;
    @Value("${pixelshield.detection.portscan.threshold:10}")
    private int portScanThreshold;
    @Value("${pixelshield.detection.portscan.window-minutes:2}")
    private int portScanWindow;

    @Value("${pixelshield.detection.web.enabled:true}")
    private boolean webDetectionEnabled;

    public KpiResponse compute(LocalDateTime start, LocalDateTime end, boolean includeIps) {
        List<Alert> alerts = alertRepository.findByCreatedAtBetween(start, end);

        KpiResponse kpi = new KpiResponse();
        kpi.setPeriodStart(start);
        kpi.setPeriodEnd(end);

        // --- Compteurs de base -------------------------------------------------
        long total = alerts.size();
        long resolved = alerts.stream().filter(Alert::isResolved).count();
        long open = total - resolved;
        long openCritical = alerts.stream()
                .filter(a -> !a.isResolved() && a.getSeverity() == AlertSeverity.CRITICAL)
                .count();

        kpi.setTotalLogs(logEntryRepository.countByTimestampBetween(start, end));
        kpi.setTotalAlerts(total);
        kpi.setResolvedAlerts(resolved);
        kpi.setOpenAlerts(open);
        kpi.setOpenCriticalAlerts(openCritical);
        kpi.setResolutionRate(total == 0 ? 0 : Math.round(resolved * 1000.0 / total) / 10.0);

        // --- MTTD / MTTR (+ objectifs configurables) ---------------------------
        kpi.setMttdSeconds(averageMttd(alerts));
        kpi.setMttrMinutes(averageMttr(alerts));
        kpi.setMttdTargetSeconds(mttdTargetSeconds);
        kpi.setMttrTargetMinutes(mttrTargetMinutes);

        // --- Période précédente (même durée, juste avant) ----------------------
        Duration length = Duration.between(start, end);
        LocalDateTime previousStart = start.minus(length);
        List<Alert> previousAlerts = alertRepository.findByCreatedAtBetween(previousStart, start);
        long previousResolved = previousAlerts.stream().filter(Alert::isResolved).count();
        kpi.setPreviousTotalLogs(logEntryRepository.countByTimestampBetween(previousStart, start));
        kpi.setPreviousTotalAlerts(previousAlerts.size());
        kpi.setPreviousResolutionRate(previousAlerts.isEmpty() ? 0
                : Math.round(previousResolved * 1000.0 / previousAlerts.size()) / 10.0);
        kpi.setPreviousMttdSeconds(averageMttd(previousAlerts));
        kpi.setPreviousMttrMinutes(averageMttr(previousAlerts));

        // --- Répartition par criticité ----------------------------------------
        Map<String, Long> bySeverity = new LinkedHashMap<>();
        for (AlertSeverity s : new AlertSeverity[]{AlertSeverity.CRITICAL, AlertSeverity.HIGH,
                AlertSeverity.MEDIUM, AlertSeverity.LOW}) {
            bySeverity.put(s.name(), alerts.stream().filter(a -> a.getSeverity() == s).count());
        }
        kpi.setAlertsBySeverity(bySeverity);

        // --- Logs par niveau ----------------------------------------------------
        Map<String, Long> logsByLevel = new LinkedHashMap<>();
        logsByLevel.put("INFO", 0L);
        logsByLevel.put("WARNING", 0L);
        logsByLevel.put("CRITICAL", 0L);
        for (Object[] row : logEntryRepository.countByLevelBetween(start, end)) {
            logsByLevel.put(String.valueOf(row[0]), ((Number) row[1]).longValue());
        }
        kpi.setLogsByLevel(logsByLevel);

        // --- Alertes par jour et par sévérité (jours sans alerte = 0) ---------
        LocalDate lastDay = end.toLocalDate();
        LocalDate firstDay = start.toLocalDate();
        if (firstDay.isBefore(lastDay.minusDays(MAX_DAYS_IN_CHART - 1L))) {
            firstDay = lastDay.minusDays(MAX_DAYS_IN_CHART - 1L);
        }
        Map<LocalDate, long[]> perDay = new LinkedHashMap<>();
        for (LocalDate d = firstDay; !d.isAfter(lastDay); d = d.plusDays(1)) {
            perDay.put(d, new long[]{0, 0, 0, 0, 0});
        }
        for (Alert a : alerts) {
            long[] counters = perDay.get(a.getCreatedAt().toLocalDate());
            if (counters != null) {
                counters[0]++;
                switch (a.getSeverity()) {
                    case CRITICAL -> counters[1]++;
                    case HIGH -> counters[2]++;
                    case MEDIUM -> counters[3]++;
                    default -> counters[4]++;
                }
            }
        }
        List<KpiResponse.DayPoint> days = new ArrayList<>();
        perDay.forEach((d, c) -> days.add(new KpiResponse.DayPoint(d.toString(), c[0], c[1], c[2], c[3], c[4])));
        kpi.setAlertsByDay(days);

        // --- Types d'attaque (titre de la règle déclenchée) -------------------
        kpi.setAlertsByType(alerts.stream()
                .collect(Collectors.groupingBy(Alert::getTitle, Collectors.counting()))
                .entrySet().stream()
                .sorted(Map.Entry.<String, Long>comparingByValue().reversed())
                .limit(6)
                .map(e -> new KpiResponse.NamedCount(e.getKey(), e.getValue()))
                .toList());

        // --- IP les plus actives (masquées pour le rôle lecteur) ----------------
        Set<String> blockedNow = blockedIpService.activeIps();
        if (includeIps) {
            kpi.setTopAttackers(alerts.stream()
                    .collect(Collectors.groupingBy(Alert::getSourceIp))
                    .entrySet().stream()
                    .map(e -> {
                        List<Alert> list = e.getValue();
                        AlertSeverity max = list.stream().map(Alert::getSeverity)
                                .max(Comparator.naturalOrder()).orElse(AlertSeverity.LOW);
                        long openForIp = list.stream().filter(a -> !a.isResolved()).count();
                        return new KpiResponse.AttackerStat(e.getKey(), list.size(), openForIp,
                                max.name(), blockedNow.contains(e.getKey()));
                    })
                    .sorted(Comparator.comparingLong(KpiResponse.AttackerStat::getAlerts).reversed())
                    .limit(5)
                    .toList());
        } else {
            kpi.setTopAttackers(List.of());
        }

        // --- Activité suspecte : par heure, et par jour de semaine x heure -----
        long[] hours = new long[24];
        long[][] weekHours = new long[7][24];
        for (LocalDateTime ts : logEntryRepository.findSuspiciousTimestampsBetween(start, end)) {
            hours[ts.getHour()]++;
            weekHours[ts.getDayOfWeek().getValue() - 1][ts.getHour()]++;
        }
        List<List<Long>> weekList = new ArrayList<>(7);
        for (long[] row : weekHours) {
            List<Long> r = new ArrayList<>(24);
            for (long v : row) r.add(v);
            weekList.add(r);
        }
        kpi.setEventsByWeekdayHour(weekList);
        List<Long> hourList = new ArrayList<>(24);
        for (long h : hours) hourList.add(h);
        kpi.setEventsByHour(hourList);

        // --- Règles de détection réellement implémentées -----------------------
        Map<String, Long> triggered = alerts.stream()
                .collect(Collectors.groupingBy(Alert::getTitle, Collectors.counting()));
        List<KpiResponse.RuleStat> rules = new ArrayList<>();
        rules.add(new KpiResponse.RuleStat(DetectionService.RULE_CRITICAL_LOG,
                "Any log with level CRITICAL raises an alert immediately.", true,
                triggered.getOrDefault(DetectionService.RULE_CRITICAL_LOG, 0L)));
        rules.add(new KpiResponse.RuleStat(DetectionService.RULE_BRUTE_FORCE,
                bruteForceThreshold + " failed logins from one IP within " + bruteForceWindow + " min.", true,
                triggered.getOrDefault(DetectionService.RULE_BRUTE_FORCE, 0L)));
        rules.add(new KpiResponse.RuleStat(DetectionService.RULE_STUFFING,
                stuffingThreshold + " different accounts tried from one IP within " + stuffingWindow + " min.", true,
                triggered.getOrDefault(DetectionService.RULE_STUFFING, 0L)));
        rules.add(new KpiResponse.RuleStat(DetectionService.RULE_PORT_SCAN,
                portScanThreshold + " different ports probed by one IP within " + portScanWindow + " min.",
                portScanEnabled,
                triggered.getOrDefault(DetectionService.RULE_PORT_SCAN, 0L)));
        rules.add(new KpiResponse.RuleStat(DetectionService.RULE_SQL_INJECTION,
                "SQL injection pattern found in a log message.", webDetectionEnabled,
                triggered.getOrDefault(DetectionService.RULE_SQL_INJECTION, 0L)));
        rules.add(new KpiResponse.RuleStat(DetectionService.RULE_XSS,
                "Script injection (XSS) pattern found in a log message.", webDetectionEnabled,
                triggered.getOrDefault(DetectionService.RULE_XSS, 0L)));
        rules.add(new KpiResponse.RuleStat(DetectionService.RULE_PATH_TRAVERSAL,
                "Path traversal pattern (../, /etc/passwd) found in a log message.", webDetectionEnabled,
                triggered.getOrDefault(DetectionService.RULE_PATH_TRAVERSAL, 0L)));
        kpi.setDetectionRules(rules);

        // --- Blocage d'IP -------------------------------------------------------
        List<BlockedIpResponse> allBlocks = blockedIpService.listAll();
        kpi.setBlockedIpsActive(blockedNow.size());
        kpi.setBlockedIpsAutomatic(allBlocks.stream()
                .filter(b -> "ACTIVE".equals(b.getStatus()) && b.isAutomatic()).count());
        kpi.setBlockedRequests(allBlocks.stream().mapToLong(BlockedIpResponse::getHits).sum());

        return kpi;
    }

    private Double averageMttd(List<Alert> list) {
        return orNull(list.stream()
                .filter(a -> a.getFirstSeenAt() != null && a.getCreatedAt() != null)
                .mapToDouble(a -> Math.max(0, Duration.between(a.getFirstSeenAt(), a.getCreatedAt()).toMillis()) / 1000.0)
                .average());
    }

    private Double averageMttr(List<Alert> list) {
        return orNull(list.stream()
                .filter(a -> a.isResolved() && a.getResolvedAt() != null && a.getCreatedAt() != null)
                .mapToDouble(a -> Math.max(0, Duration.between(a.getCreatedAt(), a.getResolvedAt()).toSeconds()) / 60.0)
                .average());
    }

    private Double orNull(OptionalDouble value) {
        return value.isPresent() ? value.getAsDouble() : null;
    }
}