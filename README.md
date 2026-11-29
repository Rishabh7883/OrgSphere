# TenantFlow — Multi-Tenant SaaS Application

A full-stack multi-tenant user management system built with Spring Boot Microservices and React.js. The platform allows multiple organisations (tenants) to onboard and manage their users independently, with complete data isolation between tenants.

---

## Architecture
## Architecture

```plaintext
Frontend (React.js) → API Gateway :8080
                              ↓
               ┌──────────────┼──────────────┐
               ↓              ↓              ↓
         Auth Service   Tenant Service   User Service
            :8081            :8082            :8083
               ↓              ↓              ↓
           auth_db        tenant_db        user_db
```

---

## Microservices

| Service | Port | Responsibility |
|---|---|---|
| API Gateway | 8080 | Single entry point, routes all requests to correct service |
| Auth Service | 8081 | JWT authentication, user registration and login |
| Tenant Service | 8082 | Tenant onboarding and management |
| User Service | 8083 | Per-tenant user management and profile |

---

## Tech Stack

**Backend**
- Java 21, Spring Boot 3.2, Spring Security 6
- Spring Data JPA, Hibernate, MySQL
- Spring Cloud Gateway
- JWT (jjwt), BCrypt password encoding
- RestTemplate for inter-service communication

**Frontend**
- React.js + Vite
- Redux Toolkit — global auth state management
- Axios — HTTP client with JWT request interceptor
- Tailwind CSS — utility-first styling
- React Router v6 — client-side routing

---

## Roles & Access Control

| Role | Access |
|---|---|
| SUPER_ADMIN | Create, suspend, and delete tenants across the platform |
| TENANT_ADMIN | Create, suspend, and delete users within their own tenant only |
| TENANT_USER | View and update their own profile only |

---

## Key Features

**JWT Authentication**
Stateless authentication — token carries role and tenantId, no server-side session storage needed.

**Tenant Isolation**
Every database query is scoped by tenantId. Users from one tenant cannot access another tenant's data even by guessing IDs — enforced at the repository query level.

**RBAC**
Method-level access control via `@PreAuthorize` on every controller endpoint.

**Inter-Service Communication**
When Tenant Admin creates a user via User Service, it automatically registers login credentials in Auth Service so the user can login immediately.

**API Gateway**
Frontend communicates with a single URL. Gateway routes requests to the correct microservice based on path prefix.

**Auto Logout**
Axios response interceptor detects 401 responses and automatically logs the user out — handles token expiry globally.

---

## Running Locally

### Prerequisites
- Java 21
- MySQL 8
- Node.js 18+
- Maven

### Backend — start each service

```bash
# Terminal 1 — Auth Service
cd auth-service
mvn spring-boot:run

# Terminal 2 — Tenant Service
cd tenant-service
mvn spring-boot:run

# Terminal 3 — User Service
cd user-service
mvn spring-boot:run

# Terminal 4 — API Gateway
cd api-gateway
mvn spring-boot:run
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`

### Register Super Admin (one time)

```bash
POST http://localhost:8081/api/auth/register
Content-Type: application/json

{
    "email": "admin@tenantflow.com",
    "password": "admin123",
    "role": "SUPER_ADMIN"
}
```

---

## API Endpoints

### Auth Service
| Method | Endpoint | Access |
|---|---|---|
| POST | /api/auth/register | Public |
| POST | /api/auth/login | Public |
| POST | /api/auth/internal/register | Internal only |

### Tenant Service
| Method | Endpoint | Access |
|---|---|---|
| GET | /api/tenants | SUPER_ADMIN |
| POST | /api/tenants | SUPER_ADMIN |
| GET | /api/tenants/{id} | SUPER_ADMIN |
| PATCH | /api/tenants/{id}/status | SUPER_ADMIN |
| DELETE | /api/tenants/{id} | SUPER_ADMIN |

### User Service
| Method | Endpoint | Access |
|---|---|---|
| GET | /api/users | TENANT_ADMIN, TENANT_USER |
| POST | /api/users | TENANT_ADMIN |
| GET | /api/users/{id} | TENANT_ADMIN |
| PUT | /api/users/{id} | TENANT_ADMIN, TENANT_USER |
| PATCH | /api/users/{id}/status | TENANT_ADMIN |
| DELETE | /api/users/{id} | TENANT_ADMIN |

---

## Project Structure
```plaintext
tenantflow/
├── auth-service/         # JWT auth, BCrypt, registration, login
├── tenant-service/       # Tenant CRUD, status management
├── user-service/         # User CRUD, profile, inter-service sync
├── api-gateway/          # Spring Cloud Gateway, CORS config
└── frontend/             # React.js, Redux, Tailwind CSS
└── src/
├── api/          # Axios config and API functions
├── pages/        # Login, Super Admin, Tenant Admin pages
├── redux/        # Auth slice and store
└── routes/       # Protected route component
```


---

## Design Decisions

**Why separate databases per service?**
Each microservice owns its data — no shared DB means services are independently deployable and failures are isolated.

**Why JWT over sessions?**
JWT is stateless — no shared session store needed across services. Role and tenantId travel with every request inside the token.

**Why is email immutable?**
Email is the authentication identifier across both Auth and User services. Changing it would require atomic updates across two separate databases and JWT invalidation — kept immutable by design.

**Why RestTemplate for inter-service calls?**
Simple synchronous HTTP call fits our use case. Kafka would be overkill for a project of this scope and would add infrastructure complexity without clear benefit at this stage.