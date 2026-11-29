package com.tenantflow.user.controller;

import com.tenantflow.user.dto.*;
import com.tenantflow.user.service.UserService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;

    // Create user — TENANT_ADMIN only
    @PostMapping
    @PreAuthorize("hasRole('TENANT_ADMIN')")
    public ResponseEntity<UserResponse> createUser(
            @Valid @RequestBody CreateUserRequest request,
            HttpServletRequest httpRequest) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(userService.createUser(request, httpRequest));
    }

    // Get all users — TENANT_ADMIN sees all, TENANT_USER sees only themselves
    @GetMapping
    @PreAuthorize("hasAnyRole('TENANT_ADMIN', 'TENANT_USER')")
    public ResponseEntity<List<UserResponse>> getAllUsers(
            HttpServletRequest httpRequest) {
        return ResponseEntity.ok(userService.getAllUsers(httpRequest));
    }

    // Get user by ID — TENANT_ADMIN only
    @GetMapping("/{id}")
    @PreAuthorize("hasRole('TENANT_ADMIN')")
    public ResponseEntity<UserResponse> getUserById(
            @PathVariable Long id,
            HttpServletRequest httpRequest) {
        return ResponseEntity.ok(userService.getUserById(id, httpRequest));
    }

    // Update user name — TENANT_ADMIN only
    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('TENANT_ADMIN', 'TENANT_USER')")
    public ResponseEntity<UserResponse> updateUser(
            @PathVariable Long id,
            @Valid @RequestBody UpdateUserRequest request,
            HttpServletRequest httpRequest) {
        return ResponseEntity.ok(userService.updateUser(id, request, httpRequest));
    }

    // Update user status — TENANT_ADMIN only
    @PatchMapping("/{id}/status")
    @PreAuthorize("hasRole('TENANT_ADMIN')")
    public ResponseEntity<UserResponse> updateUserStatus(
            @PathVariable Long id,
            @Valid @RequestBody UpdateUserStatusRequest request,
            HttpServletRequest httpRequest) {
        return ResponseEntity.ok(userService.updateUserStatus(id, request, httpRequest));
    }

    // Delete user — TENANT_ADMIN only
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('TENANT_ADMIN')")
    public ResponseEntity<Void> deleteUser(
            @PathVariable Long id,
            HttpServletRequest httpRequest) {
        userService.deleteUser(id, httpRequest);
        return ResponseEntity.noContent().build();
    }

    // Get current user info from JWT
    @GetMapping("/me")
    @PreAuthorize("hasAnyRole('TENANT_ADMIN', 'TENANT_USER')")
    public ResponseEntity<?> getMyInfo(HttpServletRequest httpRequest) {
        String email = (String) httpRequest.getAttribute("email");
        String role = (String) httpRequest.getAttribute("role");
        String tenantId = (String) httpRequest.getAttribute("tenantId");
        return ResponseEntity.ok(
                "User: " + email + " | Role: " + role + " | TenantId: " + tenantId
        );
    }

}