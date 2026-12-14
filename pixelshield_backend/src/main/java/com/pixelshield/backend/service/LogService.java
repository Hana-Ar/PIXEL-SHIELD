package com.pixelshield.backend.service;

import com.pixelshield.backend.dto.CreateLogRequest;
import com.pixelshield.backend.dto.LogResponse;
import com.pixelshield.backend.model.LogEntry;
import com.pixelshield.backend.model.LogLevel;
import com.pixelshield.backend.repository.LogEntryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class LogService {

    private final LogEntryRepository logEntryRepository;
    private final DetectionService detectionService;

    public LogResponse createLog(CreateLogRequest request) {
        LogEntry logEntry = LogEntry.builder()
                .source(request.getSource())
                .ipAddress(request.getIpAddress())
                .level(request.getLevel())
                .message(request.getMessage())
                .username(request.getUsername())
                .port(validPort(request.getPort()))
                .build();

        LogEntry saved = logEntryRepository.save(logEntry);
        detectionService.analyzeLog(saved);

        return toResponse(saved);
    }

    public List<LogResponse> getAllLogs() {
        return logEntryRepository.findAllByOrderByTimestampDesc()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    public List<LogResponse> getLogsByLevel(LogLevel level) {
        return logEntryRepository.findByLevel(level)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    public void deleteLog(Long id) {
        if (!logEntryRepository.existsById(id)) {
            throw new RuntimeException("Log non trouvé");
        }
        logEntryRepository.deleteById(id);
    }

    /** Un port hors de 1-65535 est ignoré (null) plutôt que de fausser la détection. */
    private Integer validPort(Integer port) {
        return (port != null && port >= 1 && port <= 65535) ? port : null;
    }

    private LogResponse toResponse(LogEntry logEntry) {
        return new LogResponse(
                logEntry.getId(),
                logEntry.getSource(),
                logEntry.getIpAddress(),
                logEntry.getLevel(),
                logEntry.getMessage(),
                logEntry.getTimestamp(),
                logEntry.getPort()
        );
    }
}