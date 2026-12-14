package com.pixelshield.backend.controller;

import com.pixelshield.backend.dto.ChangePasswordRequest;
import com.pixelshield.backend.dto.UserResponse;
import com.pixelshield.backend.model.User;
import com.pixelshield.backend.repository.UserRepository;
import com.pixelshield.backend.service.AuditService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.nio.charset.StandardCharsets;
import java.util.Map;

/**
 * Compte de l'utilisateur connecté. L'identité vient toujours du token JWT,
 * jamais d'un identifiant envoyé par le frontend.
 */
@RestController
@RequestMapping("/api/account")
@RequiredArgsConstructor
public class AccountController {

    private static final int MIN_PASSWORD_LENGTH = 8;
    private static final int MAX_PASSWORD_BYTES = 72; // limite de BCrypt

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuditService auditService;

    @GetMapping("/me")
    public UserResponse me(Authentication authentication) {
        User user = currentUser(authentication);
        return new UserResponse(
                user.getId(),
                user.getUsername(),
                user.getEmail(),
                user.getRole(),
                user.isEnabled()
        );
    }

    @PutMapping("/password")
    public ResponseEntity<Map<String, String>> changePassword(@RequestBody ChangePasswordRequest request,
                                                              Authentication authentication) {
        User user = currentUser(authentication);
        String current = request.getCurrentPassword();
        String next = request.getNewPassword();

        // 400 et non 401 : un 401 déconnecterait l'utilisateur dans le frontend
        if (current == null || !passwordEncoder.matches(current, user.getPassword())) {
            auditService.log(user.getUsername(), "PASSWORD_CHANGE_FAILED", "Mot de passe actuel incorrect");
            return error("Current password is incorrect.");
        }
        if (next == null || next.isBlank() || next.length() < MIN_PASSWORD_LENGTH) {
            return error("The new password must contain at least " + MIN_PASSWORD_LENGTH + " characters.");
        }
        if (next.getBytes(StandardCharsets.UTF_8).length > MAX_PASSWORD_BYTES) {
            return error("The new password is too long.");
        }
        if (passwordEncoder.matches(next, user.getPassword())) {
            return error("The new password must be different from the current one.");
        }

        user.setPassword(passwordEncoder.encode(next));
        userRepository.save(user);
        auditService.log(user.getUsername(), "PASSWORD_CHANGE", "Mot de passe modifié");

        return ResponseEntity.ok(Map.of("message", "Password updated."));
    }

    private User currentUser(Authentication authentication) {
        return userRepository.findByUsername(authentication.getName())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
    }

    private ResponseEntity<Map<String, String>> error(String message) {
        return ResponseEntity.badRequest().body(Map.of("message", message));
    }
}