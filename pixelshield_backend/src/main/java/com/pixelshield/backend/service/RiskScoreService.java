package com.pixelshield.backend.service;

import com.pixelshield.backend.dto.IpRiskScoreResponse;
import com.pixelshield.backend.model.Alert;
import com.pixelshield.backend.model.AlertSeverity;
import com.pixelshield.backend.model.LogEntry;
import com.pixelshield.backend.model.LogLevel;
import com.pixelshield.backend.repository.AlertRepository;
import com.pixelshield.backend.repository.LogEntryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class RiskScoreService {

    private final AlertRepository alertRepository;
    private final LogEntryRepository logEntryRepository;

    public IpRiskScoreResponse calculateRiskScore(String ipAddress) {
        List<Alert> relatedAlerts = alertRepository.findAll().stream()
                .filter(a -> ipAddress.equals(a.getSourceIp()))
                .toList();

        LocalDateTime since = LocalDateTime.now().minusHours(24);
        List<LogEntry> recentLogs = logEntryRepository.findByIpAddress(ipAddress).stream()
                .filter(l -> l.getTimestamp().isAfter(since))
                .filter(l -> l.getLevel() == LogLevel.WARNING || l.getLevel() == LogLevel.CRITICAL)
                .toList();

        int score = 0;
        for (Alert alert : relatedAlerts) {
            score += severityWeight(alert.getSeverity());
        }
        score += recentLogs.size() * 2;

        String riskLevel;
        if (score >= 50) {
            riskLevel = "CRITICAL";
        } else if (score >= 25) {
            riskLevel = "HIGH";
        } else if (score >= 10) {
            riskLevel = "MEDIUM";
        } else {
            riskLevel = "LOW";
        }

        return new IpRiskScoreResponse(ipAddress, score, riskLevel, relatedAlerts.size(), recentLogs.size());
    }

    private int severityWeight(AlertSeverity severity) {
        return switch (severity) {
            case CRITICAL -> 25;
            case HIGH -> 15;
            case MEDIUM -> 8;
            case LOW -> 3;
        };
    }
}