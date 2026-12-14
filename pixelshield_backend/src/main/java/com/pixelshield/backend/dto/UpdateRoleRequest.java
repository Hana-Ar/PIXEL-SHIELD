package com.pixelshield.backend.dto;

import com.pixelshield.backend.model.Role;
import lombok.Data;

@Data
public class UpdateRoleRequest {
    private Long userId;
    private Role newRole;
}