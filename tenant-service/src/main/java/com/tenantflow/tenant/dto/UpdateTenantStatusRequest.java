package com.tenantflow.tenant.dto;

import com.tenantflow.tenant.model.TenantStatus;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class UpdateTenantStatusRequest {

    @NotNull(message = "Status is required")
    private TenantStatus status;
}