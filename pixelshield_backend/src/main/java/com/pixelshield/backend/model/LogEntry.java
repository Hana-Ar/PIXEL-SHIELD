package com.pixelshield.backend.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

//import org.springframework.boot.logging.LogLevel;

@Entity
@Table(name = "logs")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder

public class LogEntry {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String source; // ex: "auth-service", "nginx", "firewall"

    @Column(nullable = false)
    private String ipAddress;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private LogLevel level; // INFO, WARNING, CRITICAL

    @Column(nullable = false, length = 2000)
    private String message;
    @Column
    private String username;

    /** Port de destination visé (optionnel). Sert à la détection de scan de ports. */
    @Column
    private Integer port;

    @Column(nullable = false)
    @Builder.Default
    private LocalDateTime timestamp = LocalDateTime.now();
}