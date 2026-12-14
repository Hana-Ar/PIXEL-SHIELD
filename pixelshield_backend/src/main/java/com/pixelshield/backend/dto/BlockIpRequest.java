package com.pixelshield.backend.dto;

import lombok.Data;

@Data
public class BlockIpRequest {
    private String ipAddress;
    private String reason;
    /** Durée du blocage en minutes. null ou 0 = permanent. */
    private Long durationMinutes;
    /** Alerte à l'origine du blocage (optionnel). */
    private Long alertId;
}