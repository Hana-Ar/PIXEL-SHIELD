package com.pixelshield.backend.security;

import jakarta.servlet.http.HttpServletRequest;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

/**
 * Détermine l'adresse IP du client d'une requête.
 *
 * Si {@code pixelshield.security.trust-forwarded-for=true} (valeur par défaut, pratique en
 * développement avec Postman/scripts), l'en-tête X-Forwarded-For est utilisé. Cet en-tête
 * peut être falsifié par un client : en production, mettre la valeur à false (ou ne l'activer
 * que derrière un reverse-proxy de confiance).
 */
@Component
public class ClientIpResolver {

    @Value("${pixelshield.security.trust-forwarded-for:true}")
    private boolean trustForwardedFor;

    public String resolve(HttpServletRequest request) {
        if (trustForwardedFor) {
            String forwarded = request.getHeader("X-Forwarded-For");
            if (forwarded != null && !forwarded.isBlank()) {
                return forwarded.split(",")[0].trim();
            }
        }
        return request.getRemoteAddr();
    }
}