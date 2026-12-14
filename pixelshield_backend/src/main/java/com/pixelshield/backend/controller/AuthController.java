package com.pixelshield.backend.controller;

import com.pixelshield.backend.dto.AuthResponse;
import com.pixelshield.backend.dto.LoginRequest;
import com.pixelshield.backend.dto.RegisterRequest;
import com.pixelshield.backend.dto.UpdateRoleRequest;
import com.pixelshield.backend.dto.UserResponse;
import com.pixelshield.backend.security.ClientIpResolver;
import com.pixelshield.backend.service.AuthService;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;

import org.springframework.web.bind.annotation.*;
import com.pixelshield.backend.repository.UserRepository;
import com.pixelshield.backend.model.User;
import org.springframework.security.core.Authentication;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;
    private final UserRepository userRepository;
    private final ClientIpResolver clientIpResolver;

    @PostMapping("/register")
    public AuthResponse register(@RequestBody RegisterRequest request) {
        return authService.register(request);
    }

    @PostMapping("/login")
    public AuthResponse login(@RequestBody LoginRequest request, HttpServletRequest httpRequest) {
        return authService.login(request, clientIpResolver.resolve(httpRequest));
    }
    @GetMapping("/me")
    public UserResponse getCurrentUser(Authentication authentication) {
        User user = userRepository.findByUsername(authentication.getName())
        .orElseThrow(() -> new RuntimeException("Utilisateur non trouvé"));
        return new UserResponse(user.getId(), user.getUsername(), user.getEmail(), user.getRole(), user.isEnabled());
}
}