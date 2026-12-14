package com.pixelshield.backend.dto;

import com.pixelshield.backend.model.AlertSeverity;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class AlertResponse {
    private Long id;
    private String title;
    private String description;
    private AlertSeverity severity;
    private String sourceIp;
    private boolean resolved;
    private LocalDateTime createdAt;
    private String resolutionComment;
    private String resolvedBy;
    private LocalDateTime resolvedAt;
    private LocalDateTime firstSeenAt;
}