package com.pixelshield.backend.dto;

import com.pixelshield.backend.model.LogLevel;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class LogResponse {
    private Long id;
    private String source;
    private String ipAddress;
    private LogLevel level;
    private String message;
    private LocalDateTime timestamp;
    private Integer port;
}