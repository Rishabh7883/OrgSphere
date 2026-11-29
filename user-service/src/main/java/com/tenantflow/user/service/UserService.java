package com.tenantflow.user.service;

import com.tenantflow.user.dto.*;
import com.tenantflow.user.model.Role;
import com.tenantflow.user.model.User;
import com.tenantflow.user.model.UserStatus;
import com.tenantflow.user.repository.UserRepository;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final RestTemplate restTemplate;

    private static final String AUTH_SERVICE_URL = "http://localhost:8081";

    // Create user — Tenant Admin only
    public UserResponse createUser(CreateUserRequest request,
                                   HttpServletRequest httpRequest) {

        // 1. Extract tenantId from JWT
        String tenantId = (String) httpRequest.getAttribute("tenantId");

        // 2. Check duplicate email
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new RuntimeException("Email already registered");
        }

        // 3. Save to User Service DB
        User user = User.builder()
                .email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword()))
                .firstName(request.getFirstName())
                .lastName(request.getLastName())
                .role(request.getRole())
                .tenantId(tenantId)
                .build();

        User saved = userRepository.save(user);

        // 4. Register in Auth Service so user can login
        try {
            AuthRegisterRequest authRequest = new AuthRegisterRequest(
                    request.getEmail(),
                    request.getPassword(),
                    request.getRole().name(),
                    tenantId
            );
            restTemplate.postForObject(
                    AUTH_SERVICE_URL + "/api/auth/internal/register",
                    authRequest,
                    Object.class
            );
        } catch (Exception e) {
            // Rollback user creation if auth registration fails
            userRepository.delete(saved);
            throw new RuntimeException("Failed to register user credentials: " + e.getMessage());
        }

        return mapToResponse(saved);
    }

    // Get all users — Tenant Admin sees only their tenant's users
    public List<UserResponse> getAllUsers(HttpServletRequest httpRequest) {
        String tenantId = (String) httpRequest.getAttribute("tenantId");
        String role = (String) httpRequest.getAttribute("role");

        // TENANT_ADMIN gets all users in their tenant
        if (role.equals("TENANT_ADMIN")) {
            return userRepository.findByTenantId(tenantId)
                    .stream()
                    .map(this::mapToResponse)
                    .collect(Collectors.toList());
        }

        // TENANT_USER can only see themselves
        String email = (String) httpRequest.getAttribute("email");
        return userRepository.findByEmail(email)
                .map(user -> List.of(mapToResponse(user)))
                .orElse(List.of());
    }

    // Get user by ID — scoped to tenant
    public UserResponse getUserById(Long id,
                                    HttpServletRequest httpRequest) {
        String tenantId = (String) httpRequest.getAttribute("tenantId");

        User user = userRepository.findByIdAndTenantId(id, tenantId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        return mapToResponse(user);
    }

    // Update user name — Tenant Admin only
    public UserResponse updateUser(Long id, UpdateUserRequest request,
                                   HttpServletRequest httpRequest) {
        String tenantId = (String) httpRequest.getAttribute("tenantId");

        User user = userRepository.findByIdAndTenantId(id, tenantId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        user.setFirstName(request.getFirstName());
        user.setLastName(request.getLastName());

        User updated = userRepository.save(user);
        return mapToResponse(updated);
    }

    // Update user status — Tenant Admin only
    public UserResponse updateUserStatus(Long id,
                                         UpdateUserStatusRequest request,
                                         HttpServletRequest httpRequest) {
        String tenantId = (String) httpRequest.getAttribute("tenantId");

        User user = userRepository.findByIdAndTenantId(id, tenantId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        user.setStatus(request.getStatus());
        User updated = userRepository.save(user);
        return mapToResponse(updated);
    }

    // Delete user — Tenant Admin only
    public void deleteUser(Long id, HttpServletRequest httpRequest) {
        String tenantId = (String) httpRequest.getAttribute("tenantId");

        if (!userRepository.existsByIdAndTenantId(id, tenantId)) {
            throw new RuntimeException("User not found");
        }

        userRepository.deleteById(id);
    }

    // Map entity to response DTO
    private UserResponse mapToResponse(User user) {
        return UserResponse.builder()
                .id(user.getId())
                .email(user.getEmail())
                .firstName(user.getFirstName())
                .lastName(user.getLastName())
                .role(user.getRole())
                .tenantId(user.getTenantId())
                .status(user.getStatus())
                .createdAt(user.getCreatedAt())
                .updatedAt(user.getUpdatedAt())
                .build();
    }
}
