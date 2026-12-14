package com.pixelshield.backend.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

/**
 * Une adresse IP bloquée (manuellement par un analyste/admin, ou automatiquement
 * par le moteur de détection). Une ligne = un blocage (historique conservé).
 */
@Entity
@Table(name = "blocked_ips")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class BlockedIp {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 64)
    private String ipAddress;

    @Column(length = 500)
    private String reason;

    /** Nom de l'utilisateur, ou "SYSTEM" pour un blocage automatique. */
    @Column(nullable = false)
    private String blockedBy;

    @Column(nullable = false)
    @Builder.Default
    private boolean automatic = false;

    /** true tant que le blocage n'a pas été levé ou n'a pas expiré (nettoyé à la lecture). */
    @Column(nullable = false)
    @Builder.Default
    private boolean active = true;

    @Column(nullable = false)
    @Builder.Default
    private LocalDateTime blockedAt = LocalDateTime.now();

    /** null = blocage permanent. */
    @Column
    private LocalDateTime expiresAt;

    @Column
    private LocalDateTime unblockedAt;

    @Column
    private String unblockedBy;

    /** Alerte à l'origine du blocage (si applicable). */
    @Column
    private Long relatedAlertId;

    /** Nombre de requêtes refusées pendant le blocage. */
    @Column(nullable = false)
    @Builder.Default
    private long hits = 0L;
}