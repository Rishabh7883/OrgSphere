package com.tenantflow.tenant.controller;

import com.tenantflow.tenant.dto.CreateTenantRequest;
import com.tenantflow.tenant.dto.TenantResponse;
import com.tenantflow.tenant.dto.UpdateTenantStatusRequest;
import com.tenantflow.tenant.service.TenantService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/tenants")
@RequiredArgsConstructor
public class TenantController {

    private final TenantService tenantService;

    // Create tenant — SUPER_ADMIN only
    @PostMapping
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<TenantResponse> createTenant(
            @Valid @RequestBody CreateTenantRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(tenantService.createTenant(request));
    }

    // Get all tenants — SUPER_ADMIN only
    @GetMapping
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<List<TenantResponse>> getAllTenants() {
        return ResponseEntity.ok(tenantService.getAllTenants());
    }

    // Get tenant by ID — SUPER_ADMIN only
    @GetMapping("/{id}")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<TenantResponse> getTenantById(@PathVariable Long id) {
        return ResponseEntity.ok(tenantService.getTenantById(id));
    }

    // Update tenant status — SUPER_ADMIN only
    @PatchMapping("/{id}/status")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<TenantResponse> updateTenantStatus(
            @PathVariable Long id,
            @Valid @RequestBody UpdateTenantStatusRequest request) {
        return ResponseEntity.ok(tenantService.updateTenantStatus(id, request));
    }

    // Delete tenant — SUPER_ADMIN only
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<Void> deleteTenant(@PathVariable Long id) {
        tenantService.deleteTenant(id);
        return ResponseEntity.noContent().build();
    }

    // Get current caller info from JWT
    @GetMapping("/me")
    public ResponseEntity<?> getCallerInfo(HttpServletRequest request) {
        String email = (String) request.getAttribute("email");
        String role = (String) request.getAttribute("role");
        String tenantId = (String) request.getAttribute("tenantId");
        return ResponseEntity.ok(
                "Caller: " + email + " | Role: " + role + " | TenantId: " + tenantId
        );
    }
}