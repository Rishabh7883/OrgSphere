package com.tenantflow.tenant.service;

import com.tenantflow.tenant.dto.CreateTenantRequest;
import com.tenantflow.tenant.dto.TenantResponse;
import com.tenantflow.tenant.dto.UpdateTenantStatusRequest;
import com.tenantflow.tenant.model.Tenant;
import com.tenantflow.tenant.repository.TenantRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class TenantService {

    private final TenantRepository tenantRepository;

    // Create new tenant
    public TenantResponse createTenant(CreateTenantRequest request) {

        // 1. Check duplicate name
        if (tenantRepository.existsByName(request.getName())) {
            throw new RuntimeException("Tenant name already exists");
        }

        // 2. Check duplicate domain
        if (tenantRepository.existsByDomain(request.getDomain())) {
            throw new RuntimeException("Domain already registered");
        }

        // 3. Build and save tenant
        Tenant tenant = Tenant.builder()
                .name(request.getName())
                .domain(request.getDomain())
                .contactEmail(request.getContactEmail())
                .build();

        Tenant saved = tenantRepository.save(tenant);

        return mapToResponse(saved);
    }

    // Get all tenants
    public List<TenantResponse> getAllTenants() {
        return tenantRepository.findAll()
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    // Get tenant by ID
    public TenantResponse getTenantById(Long id) {
        Tenant tenant = tenantRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Tenant not found"));
        return mapToResponse(tenant);
    }

    // Update tenant status
    public TenantResponse updateTenantStatus(Long id,
                                             UpdateTenantStatusRequest request) {

        Tenant tenant = tenantRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Tenant not found"));

        tenant.setStatus(request.getStatus());
        Tenant updated = tenantRepository.save(tenant);

        return mapToResponse(updated);
    }

    // Delete tenant
    public void deleteTenant(Long id) {
        if (!tenantRepository.existsById(id)) {
            throw new RuntimeException("Tenant not found");
        }
        tenantRepository.deleteById(id);
    }

    // Map Tenant entity to TenantResponse DTO
    private TenantResponse mapToResponse(Tenant tenant) {
        return TenantResponse.builder()
                .id(tenant.getId())
                .name(tenant.getName())
                .domain(tenant.getDomain())
                .contactEmail(tenant.getContactEmail())
                .status(tenant.getStatus())
                .createdAt(tenant.getCreatedAt())
                .updatedAt(tenant.getUpdatedAt())
                .build();
    }
}