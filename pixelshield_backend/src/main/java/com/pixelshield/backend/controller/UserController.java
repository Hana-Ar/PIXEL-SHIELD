package com.pixelshield.backend.controller;

import com.pixelshield.backend.dto.RoleUpdateRequest;
import com.pixelshield.backend.dto.StatusUpdateRequest;
import com.pixelshield.backend.dto.UserResponse;
import com.pixelshield.backend.model.User;
import com.pixelshield.backend.repository.UserRepository;
import com.pixelshield.backend.service.AuditService;

import lombok.RequiredArgsConstructor;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class UserController {

    private final UserRepository userRepository;
    private final AuditService auditService;

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public List<UserResponse> getAllUsers() {
        return userRepository.findAll()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @PutMapping("/{id}/role")
    @PreAuthorize("hasRole('ADMIN')")
    public UserResponse updateRole(@PathVariable Long id, @RequestBody RoleUpdateRequest request) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Utilisateur non trouvé"));

        String oldRole = user.getRole().name();
        user.setRole(request.getRole());
        User saved = userRepository.save(user);

        String currentUser = org.springframework.security.core.context.SecurityContextHolder
                .getContext().getAuthentication().getName();
        auditService.log(currentUser, "UPDATE_ROLE",
                "Rôle de " + user.getUsername() + " changé de " + oldRole + " à " + request.getRole());
                return toResponse(saved);
}

    @PutMapping("/{id}/status")
    @PreAuthorize("hasRole('ADMIN')")
    public UserResponse updateStatus(@PathVariable Long id, @RequestBody StatusUpdateRequest request) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Utilisateur non trouvé"));

        user.setEnabled(request.isEnabled());
        User saved = userRepository.save(user);

        String currentUser = org.springframework.security.core.context.SecurityContextHolder
                .getContext().getAuthentication().getName();
        auditService.log(currentUser, "UPDATE_STATUS",
                "Compte " + user.getUsername() + " " + (request.isEnabled() ? "activé" : "désactivé"));

        return toResponse(saved);
}

    private UserResponse toResponse(User user) {
        return new UserResponse(
                user.getId(),
                user.getUsername(),
                user.getEmail(),
                user.getRole(),
                user.isEnabled()
        );
    }
}