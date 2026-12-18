# ReliefLink — System Architecture

## 1. High-Level Architecture

```mermaid
flowchart TB
    subgraph Client ["React 19 + Vite 8 + Tailwind CSS v4 (SPA)"]
        UI["38 Role & Shared Pages (5 Stakeholder Roles)"]
        AuthCtx["AuthContext (JWT + /auth/me Hydration)"]
        DataCtx["PreviewDataContext (Live REST Store)"]
        NotifCtx["NotificationContext"]
        Axios["Axios httpClient (Bearer Interceptor + 401 Handler)"]
    end

    subgraph Backend ["Spring Boot 4.2.0 (Java 17+ / Tomcat)"]
        Sec["Spring Security (Stateless JWT + BCrypt + Revocation Filter + @PreAuthorize)"]
        Ctrl["11 REST Controllers (/api/**) + SpringDoc OpenAPI (/swagger-ui.html)"]
        Svc["Transactional Domain Services (Pessimistic Locking, State Machines, PII Redaction)"]
        FileSvc["FileStorageService (MIME Validation + SHA-256 + Perceptual Hash)"]
    end

    subgraph Databases ["Hybrid Persistence"]
        MySQL[("MySQL 8.0 - relieflink (24 Relational Tables, ddl-auto=validate)")]
        Mongo[("MongoDB Atlas - relieflink (8 Document Collections + TTL Indexes)")]
    end

    UI --> AuthCtx
    UI --> DataCtx
    UI --> NotifCtx
    AuthCtx --> Axios
    DataCtx --> Axios
    NotifCtx --> Axios
    Axios -- "HTTPS/REST JSON (snake_case)" --> Sec
    Sec --> Ctrl
    Ctrl --> Svc
    Svc --> FileSvc
    Svc --> MySQL
    Svc --> Mongo
```

## 2. Core Architectural Principles

1. **Hybrid MySQL + MongoDB Persistence (Zero Duplication):**
   - **MySQL 8.0** stores all 24 normalized transactional entities (`users`, role profiles, `partner_organizations`, `need_reports`, `aid_needs`, `resource_offers`, `allocations`, `dispatch_tasks`, `delivery_proofs`, `beneficiaries`, `beneficiary_distributions`, etc.) enforced via `spring.jpa.hibernate.ddl-auto=validate`.
   - **MongoDB Atlas** stores document-oriented auxiliary workloads (`report_analysis` for SHA-256/geo/keyword duplicate detection, immutable `audit_events`, role-targeted `notifications`, two-way `communication_threads`, `announcements`, `discrepancy_reports`, and TTL-indexed `revoked_tokens` + `password_reset_tokens`).
2. **Concurrency-Safe Resource Allocation:**
   - `ResourceService.allocateForNeed()` runs inside `@Transactional` acquiring `PESSIMISTIC_WRITE` row locks on both `aid_needs` and `resource_offers` (`SELECT ... FOR UPDATE`), preventing over-allocation under concurrent requests while supporting partial and multi-offer allocations.
3. **Strict Delivery-Gated Need Fulfillment:**
   - Allocation transitions `aid_needs.status` to `PARTIALLY_ALLOCATED` or `ALLOCATED` (never `FULFILLED`). Actual `fulfilled_quantity` and `FULFILLED` status are updated **only** when a coordinator verifies a confirmed `DeliveryProof`.
4. **Defense-in-Depth Security:**
   - Stateless JWT authentication with server-side logout revocation (MongoDB TTL blacklist).
   - Server-side `@PreAuthorize` RBAC on all privileged routes + ownership validation in services.
   - Zero client trust for roles, actor IDs, or verification statuses (all derived from `SecurityContextHolder`).
   - Role-based PII redaction (`beneficiaries.contact_number` and precise report addresses/coordinates redacted for unauthorized roles).
