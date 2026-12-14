package com.pixelshield.backend.service;

import com.pixelshield.backend.dto.AuthResponse;
import com.pixelshield.backend.dto.LoginRequest;
import com.pixelshield.backend.dto.RegisterRequest;
import com.pixelshield.backend.model.LogLevel;
import com.pixelshield.backend.model.Role;
import com.pixelshield.backend.model.User;
import com.pixelshield.backend.repository.UserRepository;
import com.pixelshield.backend.security.JwtUtil;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import com.pixelshield.backend.dto.CreateLogRequest;
@Slf4j
@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;
    private final AuthenticationManager authenticationManager;
    private final AuditService auditService;
    private final LogService logService;

    public AuthResponse register(RegisterRequest request) {
        if (userRepository.existsByUsername(request.getUsername())) {
            throw new RuntimeException("Ce nom d'utilisateur existe déjà");
        }
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new RuntimeException("Cet email existe déjà");
        }

        User user = User.builder()
                .username(request.getUsername())
                .email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword()))
                .role(Role.USER)
                .enabled(true)
                .build();

        userRepository.save(user);

        String token = jwtUtil.generateToken(user.getUsername());
        return new AuthResponse(token);
    }

    public AuthResponse login(LoginRequest request, String ipAddress) {
        try {
            authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(request.getUsername(), request.getPassword())
            );
        } catch (AuthenticationException ex) {
            CreateLogRequest failedLog = new CreateLogRequest();
            failedLog.setSource("AUTH");
            failedLog.setIpAddress(ipAddress);
            failedLog.setLevel(LogLevel.WARNING);
            failedLog.setMessage("Login failed for user " + request.getUsername());
            failedLog.setUsername(request.getUsername());
            safeLog(failedLog);

            throw ex; 
        }


        String token = jwtUtil.generateToken(request.getUsername());
        auditService.log(request.getUsername(), "LOGIN", "Connexion réussie");
        CreateLogRequest successLog = new CreateLogRequest();
        successLog.setSource("AUTH");
        successLog.setIpAddress(ipAddress);
        successLog.setLevel(LogLevel.INFO);
        successLog.setMessage("Login successful for user " + request.getUsername());
        successLog.setUsername(request.getUsername());
        safeLog(successLog);
        return new AuthResponse(token);
    }

    /** Un problème de journalisation (base, colonne manquante...) ne doit jamais empêcher la connexion. */
    private void safeLog(CreateLogRequest request) {
        try {
            logService.createLog(request);
        } catch (RuntimeException ex) {
            log.warn("Impossible d'enregistrer le log d'authentification : {}", ex.getMessage());
        }
    }
}