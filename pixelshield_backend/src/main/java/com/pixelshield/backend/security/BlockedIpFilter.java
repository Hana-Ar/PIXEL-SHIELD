package com.pixelshield.backend.security;

import com.pixelshield.backend.model.BlockedIp;
import com.pixelshield.backend.service.BlockedIpService;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.Optional;

/**
 * Premier filtre de la chaîne de sécurité : refuse (403) toute requête provenant
 * d'une IP actuellement bloquée, avant même l'authentification JWT.
 */
@Component
@RequiredArgsConstructor
public class BlockedIpFilter extends OncePerRequestFilter {

    private final BlockedIpService blockedIpService;
    private final ClientIpResolver clientIpResolver;

    @Override
    protected void doFilterInternal(HttpServletRequest request,
                                    HttpServletResponse response,
                                    FilterChain filterChain) throws ServletException, IOException {

        // Les requêtes CORS preflight ne doivent jamais être bloquées
        if ("OPTIONS".equalsIgnoreCase(request.getMethod())) {
            filterChain.doFilter(request, response);
            return;
        }

        String ip = clientIpResolver.resolve(request);
        Optional<BlockedIp> block = blockedIpService.findEffectiveBlock(ip);

        if (block.isPresent()) {
            blockedIpService.recordHit(block.get().getId());

            response.setStatus(HttpServletResponse.SC_FORBIDDEN);
            response.setCharacterEncoding(StandardCharsets.UTF_8.name());
            response.setContentType("application/json;charset=UTF-8");
            response.getWriter().write(
                    "{\"error\":\"IP_BLOCKED\",\"message\":\"Votre adresse IP a été bloquée par Pixel Shield.\"}");
            return;
        }

        filterChain.doFilter(request, response);
    }
}