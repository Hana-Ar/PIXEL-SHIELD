package com.pixelshield.backend.dto;

import com.pixelshield.backend.model.LogLevel;
import lombok.Data;

@Data
public class CreateLogRequest {
    private String source;
    private String ipAddress;
    private LogLevel level;
    private String message;
    private String username;
    /** Port de destination visé (optionnel, 1-65535). */
    private Integer port;
}