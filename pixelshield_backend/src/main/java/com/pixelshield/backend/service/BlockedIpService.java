package com.pixelshield.backend.service;

import com.pixelshield.backend.dto.BlockedIpResponse;
import com.pixelshield.backend.model.BlockedIp;
import com.pixelshield.backend.repository.BlockedIpRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.List;
import java.util.Optional;
import java.util.Set;
import java.util.regex.Pattern;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class BlockedIpService {

    private final BlockedIpRepository blockedIpRepository;
    private final AuditService auditService;

    /** Blocage automatique par le moteur de détection (brute force, credential stuffing). */
    @Value("${pixelshield.blocking.auto-enabled:true}")
    private boolean autoEnabled;

    /** Durée d'un blocage automatique, en minutes. */
    @Value("${pixelshield.blocking.auto-duration-minutes:60}")
    private long autoDurationMinutes;

    /** IP jamais bloquées (évite de s'enfermer dehors pendant les tests en local). */
    @Value("${pixelshield.blocking.exempt-ips:127.0.0.1,0:0:0:0:0:0:0:1,::1}")
    private String exemptIpsRaw;

    private static final Pattern IP_PATTERN = Pattern.compile("^[0-9a-fA-F:.]{3,45}$");

    // ------------------------------------------------------------------
    // Vérifications
    // ------------------------------------------------------------------

    public boolean isValidIp(String ip) {
        if (ip == null) return false;
        String clean = ip.trim();
        return IP_PATTERN.matcher(clean).matches() && (clean.contains(".") || clean.contains(":"));
    }

    public boolean isExempt(String ip) {
        if (ip == null) return false;
        Set<String> exempt = Arrays.stream(exemptIpsRaw.split(","))
                .map(String::trim)
                .filter(s -> !s.isEmpty())
                .collect(Collectors.toSet());
        return exempt.contains(ip.trim());
    }

    /**
     * Retourne le blocage actif pour cette IP (s'il existe). Les blocages expirés
     * rencontrés au passage sont automatiquement désactivés.
     */
    @Transactional
    public Optional<BlockedIp> findEffectiveBlock(String ip) {
        if (ip == null || ip.isBlank() || isExempt(ip)) {
            return Optional.empty();
        }

        LocalDateTime now = LocalDateTime.now();
        BlockedIp effective = null;

        for (BlockedIp block : blockedIpRepository.findByIpAddressAndActiveTrue(ip.trim())) {
            if (block.getExpiresAt() != null && !block.getExpiresAt().isAfter(now)) {
                block.setActive(false);
                block.setUnblockedAt(block.getExpiresAt());
                block.setUnblockedBy("SYSTEM (expiration)");
                blockedIpRepository.save(block);
            } else if (effective == null) {
                effective = block;
            }
        }
        return Optional.ofNullable(effective);
    }

    @Transactional
    public void recordHit(Long blockId) {
        blockedIpRepository.incrementHits(blockId);
    }

    // ------------------------------------------------------------------
    // Blocage / déblocage
    // ------------------------------------------------------------------

    @Transactional
    public BlockedIp block(String ip, String reason, String blockedBy, boolean automatic,
                           Long durationMinutes, Long alertId) {
        if (!isValidIp(ip)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Adresse IP invalide");
        }
        String cleanIp = ip.trim();

        if (isExempt(cleanIp)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Cette adresse (loopback / liste d'exemption) ne peut pas être bloquée");
        }

        Optional<BlockedIp> existing = findEffectiveBlock(cleanIp);
        if (existing.isPresent()) {
            return existing.get(); // déjà bloquée : pas de doublon
        }

        LocalDateTime now = LocalDateTime.now();
        boolean temporary = durationMinutes != null && durationMinutes > 0;

        BlockedIp block = BlockedIp.builder()
                .ipAddress(cleanIp)
                .reason(truncate(reason, 500))
                .blockedBy(blockedBy)
                .automatic(automatic)
                .active(true)
                .blockedAt(now)
                .expiresAt(temporary ? now.plusMinutes(durationMinutes) : null)
                .relatedAlertId(alertId)
                .build();

        BlockedIp saved = blockedIpRepository.save(block);

        auditService.log(blockedBy, automatic ? "AUTO_BLOCK_IP" : "BLOCK_IP",
                "IP " + cleanIp + " bloquée" + (temporary ? " pour " + durationMinutes + " min" : " (permanent)")
                        + (reason != null && !reason.isBlank() ? " — " + truncate(reason, 300) : ""));

        return saved;
    }

    /** Blocage déclenché par le moteur de détection. Ne fait rien si désactivé ou si l'IP est exemptée. */
    @Transactional
    public Optional<BlockedIp> autoBlock(String ip, String reason, Long alertId) {
        if (!autoEnabled || !isValidIp(ip) || isExempt(ip)) {
            return Optional.empty();
        }
        return Optional.of(block(ip, reason, "SYSTEM", true, autoDurationMinutes, alertId));
    }

    @Transactional
    public BlockedIpResponse unblock(Long id, String unblockedBy) {
        BlockedIp block = blockedIpRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Blocage introuvable"));

        if (block.isActive()) {
            block.setActive(false);
            block.setUnblockedAt(LocalDateTime.now());
            block.setUnblockedBy(unblockedBy);
            blockedIpRepository.save(block);

            auditService.log(unblockedBy, "UNBLOCK_IP", "IP " + block.getIpAddress() + " débloquée");
        }
        return toResponse(block);
    }

    // ------------------------------------------------------------------
    // Lecture
    // ------------------------------------------------------------------

    public List<BlockedIpResponse> listAll() {
        return blockedIpRepository.findAllByOrderByBlockedAtDesc().stream().map(this::toResponse).toList();
    }

    public List<BlockedIpResponse> listActive() {
        LocalDateTime now = LocalDateTime.now();
        return blockedIpRepository.findByActiveTrueOrderByBlockedAtDesc().stream()
                .filter(b -> b.getExpiresAt() == null || b.getExpiresAt().isAfter(now))
                .map(this::toResponse)
                .toList();
    }

    /** Ensemble des IP actuellement bloquées (utilisé par les KPI). */
    public Set<String> activeIps() {
        return listActive().stream().map(BlockedIpResponse::getIpAddress).collect(Collectors.toSet());
    }

    public BlockedIpResponse toResponse(BlockedIp b) {
        return new BlockedIpResponse(
                b.getId(),
                b.getIpAddress(),
                b.getReason(),
                b.getBlockedBy(),
                b.isAutomatic(),
                statusOf(b),
                b.getBlockedAt(),
                b.getExpiresAt(),
                b.getUnblockedAt(),
                b.getUnblockedBy(),
                b.getHits(),
                b.getRelatedAlertId()
        );
    }

    private String statusOf(BlockedIp b) {
        LocalDateTime now = LocalDateTime.now();
        if (b.isActive()) {
            return (b.getExpiresAt() == null || b.getExpiresAt().isAfter(now)) ? "ACTIVE" : "EXPIRED";
        }
        return (b.getUnblockedBy() != null && b.getUnblockedBy().startsWith("SYSTEM")) ? "EXPIRED" : "LIFTED";
    }

    private String truncate(String value, int max) {
        if (value == null) return null;
        return value.length() <= max ? value : value.substring(0, max);
    }
}