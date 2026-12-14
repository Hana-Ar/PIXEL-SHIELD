package com.pixelshield.backend.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class BlockedIpResponse {
    private Long id;
    private String ipAddress;
    private String reason;
    private String blockedBy;
    private boolean automatic;
    /** ACTIVE, EXPIRED ou LIFTED (levé manuellement). */
    private String status;
    private LocalDateTime blockedAt;
    private LocalDateTime expiresAt;
    private LocalDateTime unblockedAt;
    private String unblockedBy;
    private long hits;
    private Long relatedAlertId;
}