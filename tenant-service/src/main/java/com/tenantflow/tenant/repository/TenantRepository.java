package com.tenantflow.tenant.repository;

import com.tenantflow.tenant.model.Tenant;
import com.tenantflow.tenant.model.TenantStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface TenantRepository extends JpaRepository<Tenant, Long> {
    boolean existsByName(String name);
    boolean existsByDomain(String domain);
    Optional<Tenant> findByDomain(String domain);
    List<Tenant> findByStatus(TenantStatus status);
}