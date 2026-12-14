package com.pixelshield.backend.controller;

import com.pixelshield.backend.dto.CreateLogRequest;
import com.pixelshield.backend.dto.LogResponse;
import com.pixelshield.backend.model.LogLevel;
import com.pixelshield.backend.service.LogService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/logs")
@RequiredArgsConstructor
public class LogController {

    private final LogService logService;

    @PostMapping
    @PreAuthorize("hasRole('ADMIN') or hasRole('ANALYST')")

    public LogResponse createLog(@RequestBody CreateLogRequest request) {
        return logService.createLog(request);
    }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN') or hasRole('ANALYST')")

    public List<LogResponse> getAllLogs() {
        return logService.getAllLogs();
    }

    @GetMapping("/level/{level}")
    @PreAuthorize("hasRole('ADMIN') or hasRole('ANALYST')")

    public List<LogResponse> getLogsByLevel(@PathVariable LogLevel level) {
        return logService.getLogsByLevel(level);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public String deleteLog(@PathVariable Long id) {
        logService.deleteLog(id);
        return "Log supprimé avec succès";
    }
}