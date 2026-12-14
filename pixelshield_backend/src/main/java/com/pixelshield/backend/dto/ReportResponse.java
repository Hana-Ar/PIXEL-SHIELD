package com.pixelshield.backend.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ReportResponse {
    private LocalDateTime generatedAt;
    private LocalDateTime periodStart;
    private LocalDateTime periodEnd;
    private long totalLogs;
    private long totalAlerts;
    private long criticalAlerts;
    private long unresolvedAlerts;
    private List<AlertResponse> topAlerts;
}