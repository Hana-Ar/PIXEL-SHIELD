package com.pixelshield.backend.controller;

import com.pixelshield.backend.dto.KpiResponse;
import com.pixelshield.backend.service.KpiService;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDateTime;

@RestController
@RequestMapping("/api/kpi")
@RequiredArgsConstructor
public class KpiController {

    private final KpiService kpiService;

    /**
     * KPI de sécurité sur une période (par défaut : 30 derniers jours).
     * Le rôle USER (lecteur / direction) reçoit les indicateurs sans les adresses IP.
     */
    @GetMapping
    @PreAuthorize("hasRole('ADMIN') or hasRole('ANALYST') or hasRole('USER')")
    public KpiResponse getKpi(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime start,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime end,
            Authentication authentication) {

        LocalDateTime periodEnd = end != null ? end : LocalDateTime.now();
        LocalDateTime periodStart = start != null ? start : periodEnd.minusDays(30);

        boolean includeIps = authentication.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN") || a.getAuthority().equals("ROLE_ANALYST"));

        return kpiService.compute(periodStart, periodEnd, includeIps);
    }
}