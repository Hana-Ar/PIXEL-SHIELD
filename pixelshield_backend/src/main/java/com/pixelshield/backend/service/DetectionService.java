package com.pixelshield.backend.service;

import com.pixelshield.backend.model.Alert;
import com.pixelshield.backend.model.AlertSeverity;
import com.pixelshield.backend.model.LogEntry;
import com.pixelshield.backend.model.LogLevel;
import com.pixelshield.backend.repository.AlertRepository;
import com.pixelshield.backend.repository.LogEntryRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;
import java.time.LocalDateTime;
import java.util.Optional;
import java.util.regex.Pattern;

@Slf4j
@Service
@RequiredArgsConstructor
public class DetectionService {

    // Titres des règles (réutilisés par KpiService pour compter les déclenchements)
    public static final String RULE_CRITICAL_LOG = "Log critique détecté";
    public static final String RULE_PORT_SCAN = "Possible scan de ports";
    public static final String RULE_BRUTE_FORCE = "Possible attaque par force brute";
    public static final String RULE_STUFFING = "Possible credential stuffing";

    public static final String RULE_SQL_INJECTION = "Possible injection SQL";
    public static final String RULE_XSS = "Possible attaque XSS";
    public static final String RULE_PATH_TRAVERSAL = "Possible path traversal";

    // Signatures simples (détection basique, contournable) recherchées dans le message du log
    private static final Pattern SQL_INJECTION_PATTERN = Pattern.compile(
            "'\\s*or\\s+'?\\d+'?\\s*=\\s*'?\\d+"
                    + "|'\\s*or\\s+'[^']*'\\s*=\\s*'"
                    + "|\\bunion\\s+(all\\s+)?select\\b"
                    + "|;\\s*drop\\s+table\\b",
            Pattern.CASE_INSENSITIVE);

    private static final Pattern XSS_PATTERN = Pattern.compile(
            "<\\s*script\\b|javascript\\s*:|<[^>]+\\bon(error|load|click|mouseover)\\s*=",
            Pattern.CASE_INSENSITIVE);

    private static final Pattern PATH_TRAVERSAL_PATTERN = Pattern.compile(
            "\\.\\./|\\.\\.\\\\|/etc/passwd|/etc/shadow",
            Pattern.CASE_INSENSITIVE);

    private final AlertRepository alertRepository;
    private final LogEntryRepository logEntryRepository;
    private final BlockedIpService blockedIpService;

    // Seuils configurables dans application.properties (valeurs par défaut = comportement historique)
    @Value("${pixelshield.detection.brute-force.threshold:5}")
    private int bruteForceThreshold;

    @Value("${pixelshield.detection.brute-force.window-minutes:10}")
    private int bruteForceWindowMin;

    @Value("${pixelshield.detection.stuffing.threshold:8}")
    private int stuffingThreshold;

    @Value("${pixelshield.detection.stuffing.window-minutes:5}")
    private int stuffingWindowMin;

    @Value("${pixelshield.detection.portscan.enabled:true}")
    private boolean portScanEnabled;

    @Value("${pixelshield.detection.portscan.threshold:10}")
    private int portScanThreshold;

    @Value("${pixelshield.detection.portscan.window-minutes:2}")
    private int portScanWindowMin;

    @Value("${pixelshield.detection.dedup-cooldown-minutes:15}")
    private int dedupCooldownMin;

    @Value("${pixelshield.detection.web.enabled:true}")
    private boolean webDetectionEnabled;

    @Value("${pixelshield.detection.web.auto-block:false}")
    private boolean webAutoBlock;

    public void analyzeLog(LogEntry logEntry) {
        String ip = logEntry.getIpAddress();

        // Règle 1 : log critique -> alerte immédiate (pas de blocage automatique : la source peut être interne)
        if (logEntry.getLevel() == LogLevel.CRITICAL) {
            createAlertIfNotDuplicate(
                    RULE_CRITICAL_LOG,
                    "Un événement critique a été enregistré : " + logEntry.getMessage(),
                    AlertSeverity.CRITICAL,
                    ip,
                    logEntry,
                    logEntry.getTimestamp(),
                    false
            );
        }

        // Règle 4 : scan de ports — même IP, beaucoup de ports différents visés (log avec champ "port")
        if (portScanEnabled && logEntry.getPort() != null) {
            detectPortScan(logEntry, ip);
        }

        // Règles 5 à 7 : signatures d'attaques web (SQLi, XSS, path traversal)
        if (webDetectionEnabled && logEntry.getMessage() != null) {
            detectWebAttacks(logEntry, ip);
        }

        if (!isFailedAuthentication(logEntry)) {
            return;
        }

        // Règle 2 : brute force — même IP, beaucoup d'échecs d'authentification
        LocalDateTime bruteForceSince = LocalDateTime.now().minusMinutes(bruteForceWindowMin);
        long failuresFromIp = logEntryRepository.countFailedAuthAttempts(ip, bruteForceSince);

        if (failuresFromIp >= bruteForceThreshold) {
            LocalDateTime firstSeen = logEntryRepository.findFirstFailedAuthTimestamp(ip, bruteForceSince);
            createAlertIfNotDuplicate(
                    RULE_BRUTE_FORCE,
                    failuresFromIp + " tentatives échouées depuis l'IP " + ip
                            + " en moins de " + bruteForceWindowMin + " minutes",
                    AlertSeverity.HIGH,
                    ip,
                    logEntry,
                    firstSeen != null ? firstSeen : logEntry.getTimestamp(),
                    true
            );
        }

        // Règle 3 : credential stuffing — même IP, beaucoup de comptes différents testés
        LocalDateTime stuffingSince = LocalDateTime.now().minusMinutes(stuffingWindowMin);
        long distinctUsernames = logEntryRepository.countDistinctFailedUsernames(ip, stuffingSince);

        if (distinctUsernames >= stuffingThreshold) {
            LocalDateTime firstSeen = logEntryRepository.findFirstFailedAuthTimestamp(ip, stuffingSince);
            createAlertIfNotDuplicate(
                    RULE_STUFFING,
                    "L'IP " + ip + " a tenté de se connecter à " + distinctUsernames
                            + " comptes différents en moins de " + stuffingWindowMin + " minutes",
                    AlertSeverity.CRITICAL,
                    ip,
                    logEntry,
                    firstSeen != null ? firstSeen : logEntry.getTimestamp(),
                    true
            );
        }
    }

    private void detectPortScan(LogEntry logEntry, String ip) {
        LocalDateTime since = LocalDateTime.now().minusMinutes(portScanWindowMin);
        long distinctPorts = logEntryRepository.countDistinctPortsByIp(ip, since);

        if (distinctPorts >= portScanThreshold) {
            LocalDateTime firstSeen = logEntryRepository.findFirstPortEventTimestamp(ip, since);
            createAlertIfNotDuplicate(
                    RULE_PORT_SCAN,
                    "L'IP " + ip + " a visé " + distinctPorts + " ports différents en moins de "
                            + portScanWindowMin + " minutes",
                    AlertSeverity.HIGH,
                    ip,
                    logEntry,
                    firstSeen != null ? firstSeen : logEntry.getTimestamp(),
                    true
            );
        }
    }

    private void detectWebAttacks(LogEntry logEntry, String ip) {
        String message = decode(logEntry.getMessage());

        checkSignature(SQL_INJECTION_PATTERN, RULE_SQL_INJECTION, message, logEntry, ip);
        checkSignature(XSS_PATTERN, RULE_XSS, message, logEntry, ip);
        checkSignature(PATH_TRAVERSAL_PATTERN, RULE_PATH_TRAVERSAL, message, logEntry, ip);
    }

    private void checkSignature(Pattern pattern, String rule, String message, LogEntry logEntry, String ip) {
        if (!pattern.matcher(message).find()) {
            return;
        }
        String excerpt = message.length() > 150 ? message.substring(0, 150) + "..." : message;
        createAlertIfNotDuplicate(
                rule,
                "Motif suspect reçu depuis l'IP " + ip + " : " + excerpt,
                AlertSeverity.HIGH,
                ip,
                logEntry,
                logEntry.getTimestamp(),
                webAutoBlock
        );
    }

    /** Décode les caractères encodés dans une URL (%27, %3C...). */
    private String decode(String message) {
        try {
            return URLDecoder.decode(message, StandardCharsets.UTF_8);
        } catch (IllegalArgumentException ex) {
            return message;
        }
    }

    /**
     * Un log de niveau WARNING ou supérieur dont le message indique un échec d'authentification
     * ("login failed", "failed", "échouée", "echoue"...). Le niveau INFO est ignoré.
     */
    private boolean isFailedAuthentication(LogEntry logEntry) {
        if (logEntry.getLevel() == LogLevel.INFO || logEntry.getMessage() == null) {
            return false;
        }
        String message = logEntry.getMessage().toLowerCase();
        return message.contains("failed") || message.contains("chou");
    }

    private Optional<Alert> createAlertIfNotDuplicate(String title, String description, AlertSeverity severity,
                                                       String ipAddress, LogEntry logEntry,
                                                       LocalDateTime firstSeenAt, boolean blockIp) {
        LocalDateTime since = LocalDateTime.now().minusMinutes(dedupCooldownMin);

        boolean alreadyExists = alertRepository.existsBySourceIpAndTitleAndResolvedFalseAndCreatedAtAfter(
                ipAddress, title, since
        );

        if (alreadyExists) {
            return Optional.empty(); // pas de doublon d'alerte
        }

        Alert alert = Alert.builder()
                .title(title)
                .description(description)
                .severity(severity)
                .sourceIp(ipAddress)
                .relatedLog(logEntry)
                .firstSeenAt(firstSeenAt)
                .build();

        Alert saved = alertRepository.save(alert);

        // Réponse automatique : blocage temporaire de l'IP (configurable, voir application.properties)
        if (blockIp) {
            try {
                blockedIpService.autoBlock(ipAddress, title + " (alerte #" + saved.getId() + ")", saved.getId());
            } catch (RuntimeException ex) {
                // Un échec de blocage ne doit jamais empêcher l'enregistrement du log ni de l'alerte
                log.warn("Blocage automatique impossible pour {} : {}", ipAddress, ex.getMessage());
            }
        }

        return Optional.of(saved);
    }
}