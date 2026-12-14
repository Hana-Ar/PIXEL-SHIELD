package com.pixelshield.backend.controller;

import com.pixelshield.backend.dto.AlertResponse;
import com.pixelshield.backend.dto.ResolveAlertRequest;
import com.pixelshield.backend.service.AlertService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/alerts")
@RequiredArgsConstructor
public class AlertController {

    private final AlertService alertService;

    @GetMapping
    @PreAuthorize("hasRole('ADMIN') or hasRole('ANALYST')")

    public List<AlertResponse> getAllAlerts() {
        return alertService.getAllAlerts();
    }

    @GetMapping("/unresolved")
    @PreAuthorize("hasRole('ADMIN') or hasRole('ANALYST')")

    public List<AlertResponse> getUnresolvedAlerts() {
        return alertService.getUnresolvedAlerts();
    }

    @PutMapping("/{id}/resolve")
    @PreAuthorize("hasRole('ADMIN') or hasRole('ANALYST')")
    public AlertResponse resolveAlert(@PathVariable Long id,
        @RequestBody(required = false) ResolveAlertRequest request) {
        String comment = request != null ? request.getComment() : null;
        return alertService.resolveAlert(id, comment);
}
}