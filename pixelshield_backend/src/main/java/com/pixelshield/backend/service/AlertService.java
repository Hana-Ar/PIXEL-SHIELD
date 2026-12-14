package com.pixelshield.backend.service;

import com.pixelshield.backend.dto.AlertResponse;
import com.pixelshield.backend.model.Alert;
import com.pixelshield.backend.repository.AlertRepository;
import lombok.RequiredArgsConstructor;

import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class AlertService {

    private final AlertRepository alertRepository;
    private final AuditService auditService;
    public List<AlertResponse> getAllAlerts() {
        return alertRepository.findAllByOrderByCreatedAtDesc()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    public List<AlertResponse> getUnresolvedAlerts() {
        return alertRepository.findByResolvedFalse()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    public AlertResponse resolveAlert(Long id, String comment) {
        Alert alert = alertRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Alerte non trouvée"));

        String currentUser = SecurityContextHolder.getContext().getAuthentication().getName();

        alert.setResolved(true);
        alert.setResolutionComment(comment);
        alert.setResolvedBy(currentUser);
        alert.setResolvedAt(LocalDateTime.now());

        Alert saved = alertRepository.save(alert);

        auditService.log(currentUser, "RESOLVE_ALERT",
                "Alerte #" + id + " (" + alert.getTitle() + ") marquée comme résolue"
                        + (comment != null && !comment.isBlank() ? " — commentaire: " + comment : ""));

        return toResponse(saved);
    }

    private AlertResponse toResponse(Alert alert) {
        return new AlertResponse(
                alert.getId(),
                alert.getTitle(),
                alert.getDescription(),
                alert.getSeverity(),
                alert.getSourceIp(),
                alert.isResolved(),
                alert.getCreatedAt(),
                alert.getResolutionComment(),
                alert.getResolvedBy(),
                alert.getResolvedAt(),
                alert.getFirstSeenAt()
        );
    }
}