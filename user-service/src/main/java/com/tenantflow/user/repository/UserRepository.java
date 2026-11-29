package com.tenantflow.user.repository;

import com.tenantflow.user.model.User;
import com.tenantflow.user.model.UserStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {
    boolean existsByEmail(String email);
    Optional<User> findByEmail(String email);
    List<User> findByTenantId(String tenantId);
    List<User> findByTenantIdAndStatus(String tenantId, UserStatus status);
    Optional<User> findByIdAndTenantId(Long id, String tenantId);
    boolean existsByIdAndTenantId(Long id, String tenantId);
}