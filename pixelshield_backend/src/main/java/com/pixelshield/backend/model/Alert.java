package com.pixelshield.backend.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Entity
@Table(name = "alerts")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Alert {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String title;

    @Column(nullable = false, length = 2000)
    private String description;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private AlertSeverity severity;

    @Column(nullable = false)
    private String sourceIp;

    @Column(nullable = false)
    @Builder.Default
    private boolean resolved = false;


    @Column(length = 2000)
    private String resolutionComment;

    @Column
    private String resolvedBy;

    @Column
    private LocalDateTime resolvedAt;

    /** Horodatage du premier événement malveillant à l'origine de l'alerte (sert au calcul du MTTD). */
    @Column
    private LocalDateTime firstSeenAt;

    
    @Column(nullable = false)
    @Builder.Default
    private LocalDateTime createdAt = LocalDateTime.now();

    @ManyToOne
    @JoinColumn(name = "log_entry_id")
    private LogEntry relatedLog;
  
}