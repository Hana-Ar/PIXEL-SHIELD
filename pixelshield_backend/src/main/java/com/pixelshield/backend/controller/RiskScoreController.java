package com.pixelshield.backend.controller;

import com.pixelshield.backend.dto.IpRiskScoreResponse;
import com.pixelshield.backend.service.RiskScoreService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/risk-score")
@RequiredArgsConstructor
public class RiskScoreController {

    private final RiskScoreService riskScoreService;

    @GetMapping("/{ipAddress}")
    @PreAuthorize("hasRole('ADMIN') or hasRole('ANALYST')")
    public IpRiskScoreResponse getRiskScore(@PathVariable String ipAddress) {
        return riskScoreService.calculateRiskScore(ipAddress);
    }
}