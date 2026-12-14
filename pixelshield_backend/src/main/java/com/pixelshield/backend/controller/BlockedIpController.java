package com.pixelshield.backend.controller;

import com.pixelshield.backend.dto.BlockIpRequest;
import com.pixelshield.backend.dto.BlockedIpResponse;
import com.pixelshield.backend.model.BlockedIp;
import com.pixelshield.backend.security.ClientIpResolver;
import com.pixelshield.backend.service.BlockedIpService;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/api/blocked-ips")
@RequiredArgsConstructor
public class BlockedIpController {

    private final BlockedIpService blockedIpService;
    private final ClientIpResolver clientIpResolver;

    /** Historique complet (actifs, expirés, levés). */
    @GetMapping
    @PreAuthorize("hasRole('ADMIN') or hasRole('ANALYST')")
    public List<BlockedIpResponse> listAll() {
        return blockedIpService.listAll();
    }

    /** Uniquement les blocages en cours. */
    @GetMapping("/active")
    @PreAuthorize("hasRole('ADMIN') or hasRole('ANALYST')")
    public List<BlockedIpResponse> listActive() {
        return blockedIpService.listActive();
    }

    /** Blocage manuel (cahier des charges : l'analyste SOC peut bloquer manuellement). */
    @PostMapping
    @PreAuthorize("hasRole('ADMIN') or hasRole('ANALYST')")
    public BlockedIpResponse block(@RequestBody BlockIpRequest request,
                                   Authentication authentication,
                                   HttpServletRequest httpRequest) {
        String requesterIp = clientIpResolver.resolve(httpRequest);
        if (request.getIpAddress() != null && request.getIpAddress().trim().equals(requesterIp)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Vous ne pouvez pas bloquer votre propre adresse IP");
        }

        BlockedIp saved = blockedIpService.block(
                request.getIpAddress(),
                request.getReason(),
                authentication.getName(),
                false,
                request.getDurationMinutes(),
                request.getAlertId()
        );

        return blockedIpService.toResponse(saved);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN') or hasRole('ANALYST')")
    public BlockedIpResponse unblock(@PathVariable Long id, Authentication authentication) {
        return blockedIpService.unblock(id, authentication.getName());
    }
}