package com.pixelshield.backend.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class IpRiskScoreResponse {
    private String ipAddress;
    private int score;
    private String riskLevel;
    private long relatedAlertsCount;
    private long recentLogsCount;
}