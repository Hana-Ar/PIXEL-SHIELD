package com.pixelshield.backend.controller;

import com.pixelshield.backend.dto.AuditLogResponse;
import com.pixelshield.backend.model.AuditLog;
import com.pixelshield.backend.repository.AuditLogRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/audit")
@RequiredArgsConstructor
public class AuditLogController {

    private final AuditLogRepository auditLogRepository;

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public List<AuditLogResponse> getAuditLogs() {
        return auditLogRepository.findAllByOrderByTimestampDesc()
                .stream()
                .map(a -> new AuditLogResponse(a.getId(), a.getUsername(), a.getAction(), a.getDetails(), a.getTimestamp()))
                .toList();
    }
}