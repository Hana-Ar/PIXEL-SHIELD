package com.pixelshield.backend.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import jakarta.annotation.PostConstruct;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.security.SecureRandom;
import java.util.Date;
import java.util.function.Function;

@Slf4j
@Component
public class JwtUtil {

    @Value("${pixelshield.jwt.secret:}")
    private String configuredSecret;

    @Value("${pixelshield.jwt.expiration-minutes:1440}")
    private long expirationMinutes;

    private SecretKey secretKey;

    @PostConstruct
    void init() {
        if (configuredSecret == null || configuredSecret.isBlank()) {
            byte[] random = new byte[48];
            new SecureRandom().nextBytes(random);
            secretKey = Keys.hmacShaKeyFor(random);
            log.warn("pixelshield.jwt.secret n'est pas défini : clé JWT aléatoire générée pour cette exécution. "
                    + "Les utilisateurs devront se reconnecter après chaque redémarrage. "
                    + "Définissez PIXELSHIELD_JWT_SECRET (32 caractères minimum) pour garder les sessions.");
            return;
        }

        byte[] bytes = configuredSecret.getBytes(StandardCharsets.UTF_8);
        if (bytes.length < 32) {
            throw new IllegalStateException(
                    "pixelshield.jwt.secret doit contenir au moins 32 caractères (HS256).");
        }
        secretKey = Keys.hmacShaKeyFor(bytes);
    }

    public String generateToken(String username) {
        long now = System.currentTimeMillis();
        return Jwts.builder()
                .subject(username)
                .issuedAt(new Date(now))
                .expiration(new Date(now + expirationMinutes * 60_000L))
                .signWith(secretKey)
                .compact();
    }

    /** Retourne le nom d'utilisateur du token, ou null si le token est invalide, falsifié ou expiré. */
    public String extractUsername(String token) {
        try {
            return extractClaim(token, Claims::getSubject);
        } catch (JwtException | IllegalArgumentException ex) {
            return null;
        }
    }

    public boolean validateToken(String token, String username) {
        try {
            String extracted = extractClaim(token, Claims::getSubject);
            Date expiration = extractClaim(token, Claims::getExpiration);
            return extracted != null && extracted.equals(username) && expiration.after(new Date());
        } catch (JwtException | IllegalArgumentException ex) {
            return false;
        }
    }

    private <T> T extractClaim(String token, Function<Claims, T> claimsResolver) {
        Claims claims = Jwts.parser()
                .verifyWith(secretKey)
                .build()
                .parseSignedClaims(token)
                .getPayload();
        return claimsResolver.apply(claims);
    }
}