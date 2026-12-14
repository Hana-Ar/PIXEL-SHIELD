package com.pixelshield.backend.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

/**
 * Indicateurs de sécurité (KPI) pour le tableau de bord SOC et les rapports.
 */
@Data
@NoArgsConstructor
public class KpiResponse {

    private LocalDateTime periodStart;
    private LocalDateTime periodEnd;

    private long totalLogs;
    private long totalAlerts;
    private long openAlerts;
    private long resolvedAlerts;
    private long openCriticalAlerts;

    /** Temps moyen de détection, en secondes (premier événement malveillant -> alerte). null si aucune donnée. */
    private Double mttdSeconds;

    /** Temps moyen de résolution, en minutes (alerte -> clôture). null si aucune alerte résolue. */
    private Double mttrMinutes;

    /** Pourcentage d'alertes résolues sur la période (0-100). */
    private double resolutionRate;

    private Map<String, Long> alertsBySeverity;
    private Map<String, Long> logsByLevel;
    private List<DayPoint> alertsByDay;
    private List<NamedCount> alertsByType;

    /** Vide pour le rôle USER (lecteur) : pas d'accès aux données personnelles (IP). */
    private List<AttackerStat> topAttackers;

    /** 24 valeurs : nombre d'événements WARNING/CRITICAL par heure de la journée. */
    private List<Long> eventsByHour;

    // --- Période précédente (même durée, juste avant) : permet d'afficher une évolution ---
    private long previousTotalLogs;
    private long previousTotalAlerts;
    private double previousResolutionRate;
    private Double previousMttdSeconds;
    private Double previousMttrMinutes;

    // --- Objectifs (application.properties : pixelshield.sla.*) ---
    private double mttdTargetSeconds;
    private double mttrTargetMinutes;

    /** 7 lignes (lundi = 0 ... dimanche = 6) x 24 colonnes (heures) : événements WARNING/CRITICAL. */
    private List<List<Long>> eventsByWeekdayHour;

    /** Règles de détection réellement implémentées, avec leur nombre de déclenchements sur la période. */
    private List<RuleStat> detectionRules;

    private long blockedIpsActive;
    private long blockedIpsAutomatic;
    private long blockedRequests;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class DayPoint {
        private String date;
        private long total;
        private long critical;
        private long high;
        private long medium;
        private long low;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class RuleStat {
        private String name;
        private String description;
        private boolean enabled;
        private long triggered;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class NamedCount {
        private String name;
        private long count;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class AttackerStat {
        private String ip;
        private long alerts;
        private long openAlerts;
        private String maxSeverity;
        private boolean blocked;
    }
}