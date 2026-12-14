package com.pixelshield.backend.dto;

import com.pixelshield.backend.model.Role;
import lombok.Data;

@Data
public class RoleUpdateRequest {
    private Role role;
}