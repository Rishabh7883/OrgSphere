package com.tenantflow.user.dto;

import com.tenantflow.user.model.Role;
import com.tenantflow.user.model.UserStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UserResponse {
    private Long id;
    private String email;
    private String firstName;
    private String lastName;
    private Role role;
    private String tenantId;
    private UserStatus status;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}