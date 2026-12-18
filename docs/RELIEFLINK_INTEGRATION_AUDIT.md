# ReliefLink — Complete Project Integration Audit (Phase 1)

**Audit Date:** 2026-12-18  
**Repository:** `https://github.com/pavanithutaram055/ReliefLink` (Branch: `main`, HEAD: `b506de0`)  
**Workspace Audited:** `c:\Users\pavani\ReliefLink`  
**Audit Mode:** Strictly Read-Only (no source files modified; no database changes made)

---

## Executive Summary & Feature Status Matrix

The ReliefLink repository already has a polished, comprehensive React 19 + Tailwind CSS v4 frontend (5 role workspaces, 42+ pages/components, Leaflet maps, Recharts analytics, and well-defined Axios service contracts) alongside a 24-table MySQL schema (`database/schema.sql`) and a partially scaffolded Spring Boot backend.

However, **the backend currently does not compile** due to multiple broken files (`AuthController.java`, empty `Allocation.java`, and missing query methods on 3 repositories), **MongoDB classes are empty stubs**, **most controllers bypass the service layer and expose raw JPA entities without RBAC or DTOs**, and **42 frontend pages are wired to in-memory `PreviewDataContext` rather than the Axios services**.

### Master Feature Classification

| # | Feature / Capability | Classification | Notes |
|---|---|---|---|
| 1 | Frontend UI, Routing, Layouts & Styling (5 Roles) | **IMPLEMENTED BUT NOT VERIFIED** | 38 pages + 23 components + 3 layouts present; `node_modules` not yet installed (`npm install`/`build`/`lint` not run yet). |
| 2 | Frontend Axios Client & Service Contracts | **IMPLEMENTED BUT NOT VERIFIED** | `httpClient.js` + 9 service modules cover most APIs, but only 4 files import them; 42 files read from `PreviewDataContext`. |
| 3 | MySQL Schema (`database/schema.sql`) | **IMPLEMENTED BUT NOT VERIFIED** | 24 unique tables (26 `CREATE TABLE` statements due to 2 duplicate `IF NOT EXISTS` blocks). `seed.sql` is empty (0 bytes). Live MySQL credentials are masked (`xxxxxx`). |
| 4 | JPA Entities (`models/*`) | **BROKEN** | 23/24 entities mapped; `Allocation.java` is completely empty (`public class Allocation {}`), breaking compilation and JPA startup. |
| 5 | JPA Repositories (`repository/*`) | **PARTIALLY IMPLEMENTED** | 22 repos have uncommitted local edits adding `extends JpaRepository`; missing derived queries (`findByReportId`, etc.) called by `NeedReportController`, and no locking queries for concurrent allocations. |
| 6 | MongoDB Configuration & Documents | **MISSING** | `MongoConfig`, `ReportAnalysisDocument`, and `ReportAnalysisMongoRepository` are empty 5-line stubs. |
| 7 | Authentication & JWT (`AuthController`, `AuthService`, `JwtService`) | **BROKEN** | `AuthController` fails to compile (wrong DTO imports & method signatures). Missing `/me`, `/logout`, `/forgot-password`, `/reset-password`, token revocation, and role-profile creation on register. |
| 8 | Spring Security & Role-Based Authorization | **PARTIALLY IMPLEMENTED** | `SecurityConfig`, `JwtAuthenticationFilter`, `CustomUserDetailsService` exist, but controllers lack `@PreAuthorize`, `/api/admin/**` & `/api/coordinator/**` matchers don't match actual controller paths, and `AccessDeniedException` is swallowed into HTTP 500 by `GlobalExceptionHandler`. |
| 9 | User Management & Account Verification | **PARTIALLY IMPLEMENTED** | `UserController` exposes raw `User` entities (including BCrypt password hashes!) with no RBAC and no `/status` or `/verifications` endpoints; `UserService` exists but is unused by controller. |
| 10 | Partner Organization Management & Verification | **MISSING** | Entity & repo exist; NO controller, NO service, NO `POST /api/partners` or `/api/organizations/**` endpoints. |
| 11 | Volunteer & Coordinator Profiles | **BROKEN / MISSING** | `VolunteerController` is an empty stub; `VolunteerService` exists but unused; no Coordinator controller/service. |
| 12 | Community Need Reporting, Evidence & Duplicate Detection | **BROKEN** | `NeedReportController` does not compile (missing repo methods), mapped to `/api/reports` instead of `/api/need-reports` & `/api/needs`, lacks multipart file upload, SHA-256/pHash computation, MongoDB analysis, and PII scoping. |
| 13 | Disasters, Affected Areas, Severity & IMD Weather | **PARTIALLY IMPLEMENTED** | `DisasterController` bypasses `DisasterService`; path `/api/disasters/areas` mismatches frontend `/api/disasters/affected-areas`; NO endpoints for severity assessments or weather observations; **severity scoring scale mismatch** (backend 0–5 per factor vs frontend 0–100 weighted). |
| 14 | Resource Offers, NGO Requests & Allocation Engine | **BROKEN** | `Allocation` entity is empty; `ResourceController` bypasses `ResourceService`; **violates handbook rule** by marking `aid_needs.status = FULFILLED` immediately on allocation; no verified-partner check; no pessimistic/atomic locking for concurrent allocation; path mismatches vs frontend & handbook. |
| 15 | Delivery Plans, Dispatch Tasks, Assignments & Delivery Proof | **PARTIALLY IMPLEMENTED** | `DeliveryController` mapped to `/api/delivery` (mismatches `/api/deliveries` & handbook `/api/dispatches`), bypasses `DeliveryService`, lacks state transition validation, multipart proof upload, duplicate confirmation guard, and need-fulfillment update on verified delivery. |
| 16 | Beneficiaries & Distributions | **PARTIALLY IMPLEMENTED** | `BeneficiaryController` exposes raw PII (`contact_number`) to all authenticated users without role scoping and lacks `/beneficiaries/distributions` endpoints. |
| 17 | Fulfilment Reports (`GET /api/reports/fulfilment`) | **MISSING** | No reporting controller or aggregation service exists. |
| 18 | Notifications, Audit Logs & Two-Way Communications | **MISSING** | No backend controllers, services, or persistence for `notifications`, `audit_events`, `announcements`, `discrepancies`, or two-way threads (`reportMessages`, `ngoMessages`, `deliveryMessages`). WebSocket/STOMP not configured. |
| 19 | Public Safety Disclaimer | **MISSING** | Required emergency services disclaimer is absent from `LandingPage.jsx` / `PublicLayout.jsx`. |
| 20 | Swagger / OpenAPI Documentation | **MISSING** | `springdoc-openapi` dependency not in `pom.xml`. |
| 21 | Automated Tests (Backend, Frontend, Postman) | **MISSING** | Only default empty `BackendApplicationTests.contextLoads()`; no Postman collection or Newman report. |
| 22 | Production Deployment & Env Config | **MISSING** | No `.env.development`/`.env.production` in frontend; `application.properties` has hardcoded/masked values instead of full env var overrides; no Render/deployment config. |

---

## 1. Current Architecture

```mermaid
flowchart LR
    subgraph Frontend ["React 19 + Vite 8 + Tailwind v4 (Port 5173)"]
        Pages["38 Role & Shared Pages"]
        PreviewCtx["PreviewDataContext (In-Memory State / Mock)"]
        AuthCtx["AuthContext (Calls authService)"]
        Axios["Axios httpClient + 9 Service Modules"]
    end

    subgraph Backend ["Spring Boot 4.2.0 + Java 17/25 (Port 8080)"]
        Sec["SecurityConfig + JwtAuthenticationFilter"]
        Ctrl["8 Controllers (2 broken, 1 empty)"]
        Svc["9 Services (mostly unused by controllers)"]
        Repo["24 JPA Repos + 1 Empty Mongo Stub"]
    end

    subgraph Data ["Databases"]
        MySQL[("MySQL 8.0 - relieflink (24 tables)")]
        Mongo[("MongoDB - relieflink (Unconfigured)")]
    end

    Pages --> PreviewCtx
    Pages --> AuthCtx
    AuthCtx --> Axios
    Axios -. "Intended REST /api/**" .-> Sec
    Sec --> Ctrl
    Ctrl --> Repo
    Svc -. "Disconnected" .-> Repo
    Repo --> MySQL
    Repo -. "Stub" .-> Mongo
```

### Local Runtime Environment Observed
- **OS:** Windows
- **JDK Installed:** `C:\Program Files\Java\jdk-25.0.5.1` (`JAVA_HOME` unset; Oracle `javapath` in PATH)
- **Maven:** Maven Wrapper (`backend/mvnw.cmd`) present; global `mvn` not on PATH
- **Node.js:** `v22.18.0` (`frontend/node_modules` not yet installed)
- **MySQL:** `C:\Program Files\MySQL\MySQL Server 8.0` installed (service status & live schema verification pending credentials/Phase 2)
- **MongoDB:** Not found in `C:\Program Files\MongoDB` or PATH (need local install or MongoDB Atlas URI in Phase 2)

---

## 2. Frontend Inventory (`frontend/`)

### Configuration & Dependencies
- **Framework:** React `^19.3.1`, Vite `^8.4.3`, React Router DOM `^7.18.8`, Tailwind CSS `^4.3.5` (`@tailwindcss/vite`)
- **HTTP / Maps / Charts / Icons:** Axios `^1.22.0`, Leaflet `^1.9.4`, React-Leaflet `^5.0.0`, Recharts `^3.11.3`, Lucide React `^1.94.0`
- **Linter:** `oxlint ^1.97.0`
- **Environment Files:** Only `.env.example` exists (`VITE_API_BASE_URL=http://localhost:8080/api`, `VITE_WS_BASE_URL=ws://localhost:8080/ws`, `VITE_USE_MOCK_DATA=false`). No `.env` or `.env.development` file exists locally.

### Pages Inventory (38 Pages Across 7 Groups)
- **Public (1):** `LandingPage.jsx` (`/`)
- **Auth (6):** `LoginPage.jsx`, `RegisterPage.jsx`, `ForgotPasswordPage.jsx`, `VerificationStatusPage.jsx`, `UnauthorizedPage.jsx`, `SessionExpiredPage.jsx` *(Note: No `ResetPasswordPage.jsx` route exists yet for token-based password reset.)*
- **Shared Authenticated (3):** `RequestDetailPage.jsx` (`/requests/:id`), `NotificationsPage.jsx` (`/notifications`), `ProfilePage.jsx` (`/profile`)
- **Admin (10):** `AdminDashboard.jsx`, `AdminCommunicationsPage.jsx`, `AdminVerificationsPage.jsx`, `AdminUsersPage.jsx`, `AdminRequestsPage.jsx`, `AdminDuplicatesPage.jsx`, `AdminDisastersPage.jsx`, `AdminOperationsPage.jsx`, `AdminMapPage.jsx`, `AdminActivityLogPage.jsx`
- **Coordinator / Field Controller (8):** `CoordinatorDashboard.jsx`, `CoordinatorVerificationsPage.jsx`, `CoordinatorWeatherPage.jsx`, `CoordinatorNgoCoordinationPage.jsx`, `CoordinatorDispatchPage.jsx`, `CoordinatorBeneficiariesPage.jsx`, `CoordinatorDiscrepanciesPage.jsx`, `CoordinatorMapPage.jsx`
- **NGO (6):** `NgoDashboard.jsx`, `NgoRequestsPage.jsx`, `NgoResourcesPage.jsx`, `NgoDeliveriesPage.jsx`, `NgoProfilePage.jsx`, `NgoMapPage.jsx`
- **Volunteer (6):** `VolunteerDashboard.jsx`, `VolunteerSubmitRequestPage.jsx`, `VolunteerRequestsPage.jsx`, `VolunteerTasksPage.jsx`, `VolunteerHistoryPage.jsx`, `VolunteerMapPage.jsx`
- **Citizen / Beneficiary — `USER` (4):** `BeneficiaryDashboard.jsx`, `BeneficiarySubmitPage.jsx`, `BeneficiaryHistoryPage.jsx`, `BeneficiaryMapPage.jsx`

### Components, Layouts, Contexts, Hooks & Utils
- **Layouts (3):** `PublicLayout.jsx`, `AuthLayout.jsx`, `DashboardLayout.jsx`
- **Components (23):** `AnalyticsCharts`, `BackendPendingBadge` (rendered in 19 files!), `DevModeBanner`, `EmptyState`, `FileUploadZone`, `Modal`, `StatusBadge`, `ToastContainer`, `AdminAnnouncementBanner`, `DeliveryCommsPanel`, `RequestConversationPanel`, `ActivityTimeline`, `DuplicateAlertPanel`, `StatCard`, `DiscrepancyReportModal`, `NeedReportForm`, `SeverityAssessmentForm`, `CoordinatePicker`, `ReliefMap`, `Sidebar`, `Topbar`, `NotificationDrawer`, `DataTable`
- **Contexts (3):**
  - `AuthContext.jsx`: Calls `authService.login/register/logout`, stores JWT in `sessionStorage` (`relieflink_access_token`), listens to `relieflink:session-expired` event; does **not** yet hydrate session from `GET /api/auth/me` on page reload!
  - `PreviewDataContext.jsx` (1,157 lines): Central store used by **42 files**. Holds 30 operational arrays and 31 mutation actions. When `VITE_USE_MOCK_DATA=false`, all arrays initialize to `[]` and **no API calls are made to fetch or persist data**.
  - `NotificationContext.jsx`: Local-only state (`MOCK_NOTIFICATIONS` if mock mode, else `[]`), not wired to `notificationService`.
- **Hooks & Utils:** `useFilters.js`, `constants.js`, `formatters.js`, `permissions.js`, `validators.js`
- **Mock Data (`src/mock/`):** 8 files (`index.js`, `mockUsers.js`, `mockDisasters.js`, `mockReports.js`, `mockResources.js`, `mockDeliveries.js`, `mockNotifications.js`, `mockCommunications.js`). Currently cleanly gated behind `IS_DEV_MOCK_MODE` (`VITE_USE_MOCK_DATA === 'true'`).

### Frontend API Dependencies (`src/services/`)
All 9 service modules are prepared on top of `httpClient.js` (Axios with Bearer token interceptor + 401 session-expired dispatcher):
1. `authService.js` (`/auth/login`, `/auth/register`, `/auth/forgot-password`, `/auth/me`, `/auth/logout`) — missing `/auth/reset-password`
2. `userService.js` (`/users`, `/users/{id}`, `/users/{id}/status`, `/verifications`, `/verifications/user/{userId}`, `/volunteers`, `/volunteers/{id}`, `/volunteers/{id}/availability`, `/coordinators`, `/coordinators/{id}`)
3. `organizationService.js` (`/organizations`, `/organizations/{id}`, `/organizations/{id}/documents`, `/organizations/{id}/verify`)
4. `needReportService.js` (`/need-reports`, `/need-reports/{id}`, `/need-reports/{id}/evidence`, `/need-reports/{id}/verifications`, `/need-reports/matches`, `/need-reports/matches/{matchId}`, `/need-reports/discrepancies`)
5. `mapService.js` (`/disasters`, `/disasters/affected-areas`, `/severity-assessments`, `/weather/observations`, `/weather/observations/{id}` + OpenStreetMap Nominatim search)
6. `resourceService.js` (`/resources/aid-needs`, `/resources/offers`, `/resources/ngo-requests`, `/resources/ngo-requests/{id}/respond`, `/resources/ngo-requests/{id}/coordinator-decision`, `/resources/allocations`)
7. `deliveryService.js` (`/deliveries/plans`, `/deliveries/tasks`, `/deliveries/tasks/{taskId}/assign`, `/deliveries/assignments/{assignmentId}`, `/deliveries/proofs`, `/deliveries/tasks/{taskId}/proofs`, `/deliveries/proofs/{proofId}/verify`)
8. `beneficiaryService.js` (`/beneficiaries`, `/beneficiaries/distributions`, `/beneficiaries/distributions/{id}/verify`)
9. `notificationService.js` (`/notifications`, `/notifications/{id}/read`, `/notifications/read-all`, `/audit-events`)
10. `communicationService.js` (`/need-reports/{id}/messages`, `/need-reports/{id}/clarify`, `/resources/ngo-requests/{id}/messages`, `/resources/ngo-requests/{id}/revise`, `/deliveries/tasks/{id}/messages`, `/announcements`)

---

## 3. Backend Inventory (`backend/`)

- **Base Package:** `com.sample.backend`
- **Build Config (`pom.xml`):** `spring-boot-starter-parent:4.2.0`, `<java.version>17</java.version>`, starters: `data-jpa`, `data-mongodb`, `security`, `validation`, `webmvc`, `websocket`, `devtools`, `mysql-connector-j`, `lombok`, `jjwt 0.12.6`.
- **Entry & Utility:** `BackendApplication.java`, untracked `GenerateSecret.java` (helper CLI class — should be removed or excluded from production build).
- **Config (`config/`):**
  - `CorsConfig.java` (duplicates CORS config already in `SecurityConfig.java`, hardcodes `localhost:3000` & `localhost:5173`).
  - `MongoConfig.java` (**empty stub**).
- **Security (`security/`):**
  - `SecurityConfig.java`: Stateless JWT filter chain, `BCryptPasswordEncoder`, `@EnableMethodSecurity`, permits `/api/auth/register`, `/api/auth/login`, `/api/auth/forgot-password`, `/error`.
  - `JwtService.java`: HMAC-SHA signing with Base64 secret (`relieflink.jwt.secret`), subject=email, expiration=`86400000` ms. No role/userId claims, no blacklist/revocation.
  - `JwtAuthenticationFilter.java`: Extracts Bearer token, loads `UserDetails`, checks `isEnabled()` & `isAccountNonLocked()`.
  - `CustomUserDetailsService.java`: Maps `user.getRole()` -> `ROLE_<ROLE>`, disables non-`VERIFIED` users, locks `BLOCKED` users.
- **Exceptions (`exception/`):**
  - `BadRequestException.java`, `ResourceNotFoundException.java`, `GlobalExceptionHandler.java` (handles 400, 404, validation errors, invalid JSON, and catch-all 500; **missing 401, 403, 409, 422 handlers**).
- **Controllers (`controllers/` — 8 files):**
  - `AuthController.java` — **BROKEN** (compile errors).
  - `UserController.java` — CRUD directly on `UserRepository`, returns password hash, no RBAC.
  - `VolunteerController.java` — **EMPTY STUB**.
  - `BeneficiaryController.java` — CRUD directly on `BeneficiaryRepository`, no distributions, no PII scoping.
  - `DisasterController.java` — CRUD directly on `DisasterEventRepository` & `AffectedAreaRepository`, wrong path `/areas`, no severity/weather.
  - `NeedReportController.java` — **BROKEN** (compile errors: calls non-existent repo methods), wrong path `/api/reports`, bypasses `NeedReportService`.
  - `ResourceController.java` — CRUD directly on 5 repos, bypasses `ResourceService`, wrong paths `/needs`, `/requests`.
  - `DeliveryController.java` — CRUD directly on 5 repos, bypasses `DeliveryService`, wrong path `/api/delivery`, trusts `verifiedBy` from query param.
- **Services (`services/` — 9 files):**
  - `AuthService`, `UserService`, `VolunteerService`, `BeneficiaryService`, `DeliveryService`, `DisasterService`, `NeedReportService`, `ResourceService`, `SeverityService`.
  - Nearly all services exist with basic logic but are **not injected into their controllers** and have business-rule/validation gaps (detailed in Sections 7–10).
- **DTOs (`dto/request/` — 14 files, `dto/response/` — 15 files):**
  - Noticeably generic/disconnected from the actual ReliefLink schema (`CreateDonationRequest`, `DonationResponse`, `CreateReliefRequest`, `ReliefResponse`, etc. do not match the 24-table schema or `API_INTEGRATION_CONTRACT.md`!). None of the controllers currently import or use them successfully.
- **Models (`models/` — 24 files):** 23 mapped JPA entities + 1 empty `Allocation.java`.
- **Repositories (`repository/` — 24 JPA + 1 MongoDB stub):** 22 JPA interfaces have uncommitted local edits adding `extends JpaRepository<..., Long>`. Only `UserRepository` (`findByEmail`, `existsByEmail`) and `VolunteerProfileRepository` (`findByUserId`) have custom queries.

---

## 4. Database Inventory (MySQL — `database/schema.sql`)

`database/schema.sql` contains **26 `CREATE TABLE` statements** defining **24 unique tables** (`weather_observations` and `delivery_proofs` each have a duplicate `CREATE TABLE IF NOT EXISTS` block at lines 169 and 291). `database/seed.sql` is **empty (0 bytes)**.

| # | Table Name | Primary Key | Foreign Keys | Constraints / Enums / Indexes | Entity Mapping Status |
|---|---|---|---|---|---|
| 1 | `users` | `id` (BIGINT AI) | — | `email UNIQUE NOT NULL`; `role ENUM('ADMIN','USER','VOLUNTEER','NGO','COORDINATOR')`; `account_status ENUM('PENDING','VERIFIED','REJECTED','BLOCKED') DEFAULT 'PENDING'`; `created_at TIMESTAMP` | Mapped (`User.java`) — verify Hibernate 7 `ENUM` validation |
| 2 | `volunteer_profiles` | `id` | `user_id -> users(id)` | `user_id UNIQUE NOT NULL`; `availability DEFAULT 'UNAVAILABLE'`; `max_capacity DECIMAL(10,2)` | Mapped (`VolunteerProfile.java`) |
| 3 | `coordinator_profiles` | `id` | `user_id -> users(id)` | `user_id UNIQUE NOT NULL` | Mapped (`CoordinatorProfile.java`) |
| 4 | `partner_organizations` | `id` | `user_id -> users(id)` | `user_id UNIQUE NOT NULL`; `verification_status DEFAULT 'PENDING'` | Mapped (`PartnerOrganization.java`) |
| 5 | `verification_records` | `id` | `user_id -> users(id)`, `verified_by -> users(id)` | `verified_at TIMESTAMP` | Mapped (`VerificationRecord.java`) |
| 6 | `disaster_events` | `id` | — | `start_date DATE`, `end_date DATE` | Mapped (`DisasterEvent.java`) |
| 7 | `affected_areas` | `id` | `disaster_event_id -> disaster_events(id)` | `latitude/longitude DECIMAL(10,7)`; `verification_status DEFAULT 'PENDING'` | Mapped (`AffectedArea.java`) |
| 8 | `need_reports` | `id` | `reporter_id -> users(id)`, `affected_area_id -> affected_areas(id)`, `disaster_event_id -> disaster_events(id)` | `report_code VARCHAR(30) UNIQUE`; `report_status DEFAULT 'PENDING'`; `reported_at TIMESTAMP` | Mapped (`NeedReport.java`) |
| 9 | `report_evidence` | `id` | `report_id -> need_reports(id)` | `INDEX idx_sha256 (sha256_hash)`; `gps_latitude/longitude DECIMAL(10,7)` | Mapped (`ReportEvidence.java`) |
| 10 | `report_matches` | `id` | `report_id -> need_reports(id)`, `matched_report_id -> need_reports(id)`, `reviewed_by -> users(id)` | `similarity_score DECIMAL(5,2)`; `review_status DEFAULT 'PENDING'` | Mapped (`ReportMatch.java`) |
| 11 | `report_verifications` | `id` | `report_id -> need_reports(id)`, `coordinator_id -> users(id)` | `verified_at TIMESTAMP` | Mapped (`ReportVerification.java`) |
| 12 | `severity_assessments` | `id` | `affected_area_id -> affected_areas(id)`, `assessed_by -> users(id)` | 6 `INT` score columns + `total_score`; `coordinator_override BOOLEAN DEFAULT FALSE` | Mapped (`SeverityAssessment.java`) — verify `BOOLEAN`/`TINYINT(1)` validation |
| 13 | `weather_observations` | `id` | `affected_area_id -> affected_areas(id)`, `reviewed_by -> users(id)` | `source DEFAULT 'IMD'` *(duplicated DDL at L169)* | Mapped (`WeatherObservation.java`) |
| 14 | `aid_needs` | `id` | `affected_area_id -> affected_areas(id)` | `required_quantity/fulfilled_quantity DECIMAL(12,2)`; `status DEFAULT 'OPEN'` | Mapped (`AidNeed.java`) |
| 15 | `resource_offers` | `id` | `ngo_id -> partner_organizations(id)` | `total_quantity/reserved_quantity DECIMAL(12,2)` | Mapped (`ResourceOffer.java`) |
| 16 | `ngo_resource_requests` | `id` | `aid_need_id -> aid_needs(id)`, `ngo_id -> partner_organizations(id)`, `requested_by -> users(id)` | `response_status DEFAULT 'PENDING'`; `coordinator_decision DEFAULT 'AWAITING_REVIEW'` | Mapped (`NgoResourceRequest.java`) |
| 17 | `ngo_resource_request_items` | `id` | `request_id -> ngo_resource_requests(id)`, `resource_offer_id -> resource_offers(id)` | `requested_quantity/offered_quantity DECIMAL(12,2)` | Mapped (`NgoResourceRequestItem.java`) |
| 18 | `allocations` | `id` | `aid_need_id -> aid_needs(id)`, `request_item_id -> ngo_resource_request_items(id)` | `confirmed_quantity DECIMAL(12,2)`; `allocation_status DEFAULT 'CONFIRMED'` | **BROKEN — `Allocation.java` is empty!** |
| 19 | `delivery_plans` | `id` | `affected_area_id -> affected_areas(id)`, `created_by -> users(id)` | `plan_status DEFAULT 'PLANNED'` | Mapped (`DeliveryPlan.java`) |
| 20 | `dispatch_tasks` | `id` | `delivery_plan_id -> delivery_plans(id)`, `volunteer_id -> volunteer_profiles(id)` | `task_status DEFAULT 'OFFERED'` | Mapped (`DispatchTask.java`) |
| 21 | `dispatch_assignments` | `id` | `dispatch_task_id -> dispatch_tasks(id)`, `volunteer_id -> volunteer_profiles(id)` | `assigned_at TIMESTAMP` | Mapped (`DispatchAssignment.java`) |
| 22 | `delivery_proofs` | `id` | `dispatch_task_id -> dispatch_tasks(id)`, `verified_by -> users(id)` | `verification_status DEFAULT 'PENDING'` *(duplicated DDL at L291)* | Mapped (`DeliveryProof.java`) |
| 23 | `beneficiaries` | `id` | — | `beneficiary_code VARCHAR(30) UNIQUE` | Mapped (`Beneficiary.java`) |
| 24 | `beneficiary_distributions` | `id` | `beneficiary_id`, `disaster_event_id`, `affected_area_id`, `dispatch_task_id`, `approved_by` | `quantity DECIMAL(12,2)`; `verification_status DEFAULT 'PENDING'` | Mapped (`BeneficiaryDistribution.java`) |

### Schema / Documentation Observations
- **Live DB Records:** Could not be queried during Phase 1 because `application.properties` has masked `spring.datasource.password=xxxxxx`. Will connect read-only and inspect existing live tables & records at the start of Phase 2 once MySQL credentials are configured via environment variable.
- **`docs/ER_Diagram.md` Drift:** `ER_Diagram.md` is an older 19-table diagram (`need_report_items`, `resource_categories`, `verification_documents`, `notifications`, `audit_events` with `*_id` PKs) and does not match `database/schema.sql`.
- **No Destructive Schema Changes Planned:** All 24 existing MySQL tables will be preserved intact with `spring.jpa.hibernate.ddl-auto=validate`. Document-oriented operational features not present in `schema.sql` (`report_analysis`, `audit_events`, `notifications`, two-way message threads, `announcements`, `discrepancies`, password reset tokens) can persist cleanly in MongoDB without altering a single MySQL table (subject to your approval in Phase 2).

---

## 5. MongoDB Inventory

- **Configuration (`application.properties`):** `spring.data.mongodb.uri=${MONGODB_URI:mongodb://localhost:27017/relieflink}`
- **Dependency (`pom.xml`):** `spring-boot-starter-data-mongodb` present.
- **Current Code:**
  - `com.sample.backend.config.MongoConfig` — **Empty stub class**.
  - `com.sample.backend.document.ReportAnalysisDocument` — **Empty stub class**.
  - `com.sample.backend.repository.mongodb.ReportAnalysisMongoRepository` — **Empty stub class** (not even an `interface` extending `MongoRepository`!).
- **Planned Document Collections (No MySQL Duplication):**
  1. `report_analysis` (`ReportAnalysisDocument`) — Text tokens, SHA-256/perceptual hash similarity analysis, geo-proximity scores feeding `report_matches`.
  2. `audit_events` (`AuditEventDocument`) — Immutable audit trail (actor, role, action, entity, status transition, timestamp, details).
  3. `notifications` (`NotificationDocument`) — Role/user notifications synced with frontend `NotificationDrawer` & `NotificationsPage`.
  4. `communication_threads` (`ThreadMessageDocument`) — Two-way messages for need reports, NGO negotiations, and dispatch tasks (`API_INTEGRATION_CONTRACT.md` §2.10).
  5. `announcements` (`AnnouncementDocument`) — Admin broadcasts.
  6. `discrepancy_reports` (`DiscrepancyDocument`) — Field discrepancy investigations.
  7. `password_reset_tokens` / `revoked_tokens` — Secure password reset tokens (with TTL index) and JWT logout blacklist (with TTL index).

---

## 6. Existing API Inventory

| Controller | Base Path | Implemented Endpoints | Status |
|---|---|---|---|
| `AuthController` | `/api/auth` | `POST /register`, `POST /login` | **BROKEN** (compile error) |
| `UserController` | `/api/users` | `GET /`, `GET /{id}`, `GET /email/{email}`, `PUT /{id}`, `DELETE /{id}` | **BROKEN SECURITY** (exposes passwords, no RBAC, bypasses service) |
| `VolunteerController` | *(none)* | *(none)* | **MISSING** (empty class) |
| `BeneficiaryController` | `/api/beneficiaries` | `GET /`, `GET /{id}`, `POST /`, `PUT /{id}`, `DELETE /{id}` | **PARTIAL** (no distributions, no PII protection) |
| `DisasterController` | `/api/disasters` | `GET /`, `GET /{id}`, `POST /`, `PUT /{id}`, `GET /areas`, `GET /areas/{id}`, `POST /areas`, `PUT /areas/{id}` | **PARTIAL** (wrong path `/areas`, no severity/weather) |
| `NeedReportController` | `/api/reports` | `GET /`, `GET /{id}`, `POST /`, `PUT /{id}`, `GET/POST /{id}/evidence`, `GET/POST /{id}/matches`, `GET/POST /{id}/verifications` | **BROKEN** (compile error + wrong path) |
| `ResourceController` | `/api/resources` | `GET/POST /needs`, `GET /needs/{id}`, `GET/POST /offers`, `GET/POST /requests`, `PUT /requests/{id}/status`, `PUT /requests/{id}/decision`, `GET/POST /request-items`, `GET/POST /allocations` | **BROKEN** (bypasses service, no locking/validation, wrong paths) |
| `DeliveryController` | `/api/delivery` | `GET/POST /plans`, `GET/POST /tasks`, `GET /tasks/{id}`, `PUT /tasks/{id}/status`, `GET/POST /assignments`, `PUT /assignments/{id}/status`, `GET/POST /proofs`, `PUT /proofs/{id}/verify`, `GET/POST /distributions` | **PARTIAL** (wrong path, bypasses service, no state machine) |

---

## 7. Missing Implementations

### Required Minimum Handbook Endpoints (Phase 4) Currently Missing
1. `POST /api/partners` (and partner verification / `/api/organizations/**`)
2. `POST /api/needs` and `GET /api/needs` (community need & aid need endpoints)
3. `POST /api/offers` (verified partner resource offer publishing)
4. `POST /api/needs/{id}/allocations` (transactional, locked, partial/multi-offer allocation)
5. `POST /api/dispatches`
6. `PATCH /api/dispatches/{id}/status`
7. `POST /api/dispatches/{id}/confirm-delivery`
8. `GET /api/reports/fulfilment` (real DB aggregation for all required KPIs)

### Additional Missing Backend & Frontend Features
- **Auth:** `GET /api/auth/me`, `POST /api/auth/logout` (token invalidation), `POST /api/auth/forgot-password`, `POST /api/auth/reset-password`, role-specific profile creation (`volunteer_profiles`, `coordinator_profiles`, `partner_organizations`) during registration, and frontend `ResetPasswordPage.jsx`.
- **Users & Verifications:** `PATCH /api/users/{id}/status`, `GET /api/verifications`, `GET /api/verifications/user/{userId}`, `POST /api/verifications`, `GET/PUT/PATCH /api/volunteers/**`, `GET/PUT /api/coordinators/**`.
- **Severity & Weather:** `GET/POST /api/severity-assessments`, `GET/POST/PATCH /api/weather/observations/**`.
- **Multipart File Upload & Safe Storage:** Evidence photos (with SHA-256 + perceptual hash), partner verification docs, delivery proof images — with MIME/size validation & safe filenames.
- **Notifications, Audit Logs, Two-Way Threads, Announcements & Discrepancies:** Full REST APIs (and optional STOMP WebSocket push).
- **Fulfilment & Analytics Metrics:** Actual counts for submitted/approved/verified/open/partially fulfilled/fulfilled needs, available/allocated resources, pending/completed deliveries.
- **Public Safety Disclaimer:** Required emergency services notice on `LandingPage.jsx` / `PublicLayout.jsx`.
- **Swagger/OpenAPI & Health Check:** `/swagger-ui.html`, `/v3/api-docs`, `/api/health`.
- **Frontend Live API Integration:** Refactor `PreviewDataContext`, `AuthContext` (`/auth/me` hydration), and `NotificationContext` to load & mutate real backend data when `VITE_USE_MOCK_DATA=false` and hide/remove `BackendPendingBadge` once endpoints are live.

---

## 8. Broken Implementations

1. **`AuthController.java` (Compilation Failure):** Imports `com.sample.backend.dto.LoginRequest`, `RegisterRequest`, `AuthResponse` (none exist in that package) and invokes non-existent overloads on `AuthService`.
2. **`Allocation.java` (Compilation & JPA Failure):** Completely empty class (`public class Allocation {}`), causing compilation failures in `ResourceService` and invalidating `AllocationRepository`.
3. **`NeedReportController.java` (Compilation Failure):** Calls `evidenceRepository.findByReportId(reportId)`, `matchRepository.findByReportId(reportId)`, and `verificationRepository.findByReportId(reportId)` — none of these methods exist in the repositories.
4. **`ResourceService.createAllocation()` (Handbook Rule Violation + Race Condition):**
   - Marks `need.setStatus("FULFILLED")` immediately upon allocation, violating the explicit rule: *"Do not mark a need fulfilled merely because resources have been allocated."* Need fulfillment must only complete upon verified delivery confirmation!
   - Lacks pessimistic write locking (`@Lock(LockModeType.PESSIMISTIC_WRITE)`) or atomic conditional SQL updates, allowing over-allocation under concurrent requests.
   - `ResourceService.createOffer()` does not verify that `partner_organizations.verification_status == 'VERIFIED'`.
5. **`GlobalExceptionHandler.java` (Swallows Security Exceptions):** `@ExceptionHandler(Exception.class)` catches Spring Security `AccessDeniedException` and `AuthenticationException` and converts them to HTTP `500` instead of `403`/`401`.
6. **Frontend Production Mode (`VITE_USE_MOCK_DATA=false`):** All 42 screens render empty tables/dashboards and local mutations never call Spring Boot because `PreviewDataContext` has no API fetch/mutation wiring.

---

## 9. Frontend / Backend Mismatches

| Area | Frontend Expectation (`src/services/` & `API_INTEGRATION_CONTRACT.md`) | Current Backend Implementation |
|---|---|---|
| **JSON Field Casing** | **snake_case** (`full_name`, `account_status`, `report_code`, `estimated_families`, `required_quantity`, `task_status`, etc.) | **camelCase** default Jackson serialization on JPA models (except `AuthService.login` which returns a snake_case `Map`) |
| **Need Reports Path** | `/api/need-reports/**` (and handbook `/api/needs`) | `/api/reports/**` |
| **Affected Areas Path** | `/api/disasters/affected-areas` | `/api/disasters/areas` |
| **Aid Needs Path** | `/api/resources/aid-needs` (and handbook `/api/needs`) | `/api/resources/needs` |
| **NGO Requests Path** | `/api/resources/ngo-requests`, `PATCH /{id}/respond`, `PATCH /{id}/coordinator-decision` | `/api/resources/requests`, `PUT /{id}/status?status=`, `PUT /{id}/decision?decision=` |
| **Deliveries Path** | `/api/deliveries/plans`, `/tasks`, `/tasks/{id}/assign`, `PATCH /assignments/{id}`, `POST /tasks/{id}/proofs`, `PATCH /proofs/{id}/verify` (and handbook `/api/dispatches/**`) | `/api/delivery/**` using `PUT` with `@RequestParam` |
| **Distributions Path** | `/api/beneficiaries/distributions` | `/api/delivery/distributions` |
| **Severity Score Scale** | 6 weighted scores summing to **100** (`0–25, 0–20, 0–15, 0–15, 0–15, 0–10`); levels: `LOW`, `MODERATE`, `HIGH`, `CRITICAL` (`>=75, >=55, >=30`) | Validates each score **0–5** (max 30); levels: `LOW`, `MEDIUM`, `HIGH`, `CRITICAL` (`>=25, >=19, >=12`) |
| **Need Report Initial Status** | `AWAITING_VERIFICATION` / `PENDING` | `PENDING`; `verifyReport` checks `APPROVED` instead of supporting both `VERIFIED` and `APPROVED` |
| **Register Request Payload** | Sends `full_name`, `email`, `password`, `phone`, `role` + role-specific fields (`organization_name`, `registration_number`, `address`, `assigned_district`, `skills`, `vehicle_type`, `max_capacity`) | `AuthService.register` ignores all role-specific profile fields; `dto.request.RegisterRequest` expects camelCase `fullName` |
| **CORS Origins** | Needs env-driven `FRONTEND_URL` for production (Render) + `http://localhost:5173` | Hardcoded `http://localhost:5173` in `SecurityConfig` and duplicated in `CorsConfig` |

---

## 10. Security Issues

1. **Password Hash Exposure (CRITICAL):** `UserController` returns raw `User` JPA entities (`GET /api/users`, `GET /api/users/{id}`, `GET /api/users/email/{email}`, `PUT /api/users/{id}`), exposing BCrypt `password` hashes to any authenticated user.
2. **Missing Server-Side RBAC (CRITICAL):** No `@PreAuthorize` annotations exist on any controller; `SecurityConfig` only protects `/api/admin/**` and `/api/coordinator/**`, which **no controller is mapped to** — meaning any logged-in `USER` can currently delete users, verify delivery proofs, allocate resources, or create disasters!
3. **Exposed Beneficiary PII (HIGH):** `BeneficiaryController` exposes `household_name`, `contact_number`, and `village` to all roles; `NeedReportController` exposes exact coordinates/addresses without role-based redaction.
4. **Client-Trusted Actor/Ownership IDs (HIGH):** Controllers accept `verifiedBy`, `reporterId`, `coordinatorId`, `requestedBy`, `ngoId` directly from request bodies/params instead of deriving the authenticated actor from the JWT `SecurityContext`.
5. **Unauthenticated/Missing Password Reset & Token Revocation (HIGH):** No logout token invalidation; `forgot-password` / `reset-password` not implemented.
6. **Hardcoded/Masked Config Values & Untracked Helper (MEDIUM):** `application.properties` uses literal masked strings (`xxxxxx`, `xxxx...`) instead of environment-variable placeholders (`${SPRING_DATASOURCE_PASSWORD:...}`, `${JWT_SECRET:...}`); untracked `GenerateSecret.java` and `zipfile.zip` exist in the working directory; `.gitignore` does not yet ignore `*.zip` or local backend override properties.
7. **Duplicate CORS Configuration (LOW):** Both `CorsConfig` and `SecurityConfig.corsConfigurationSource()` configure CORS with different origins (`localhost:3000` vs only `localhost:5173`).

---

## 11. Dependency & Git Issues

### Dependencies
- **Backend (`pom.xml`):**
  - Uses `spring-boot-starter-parent:4.2.0` with `<java.version>17</java.version>`, while local JDK is **JDK 25.0.5.1** — need to verify Maven resolution and Lombok annotation-processor compatibility with JDK 25 during build verification.
  - Missing `springdoc-openapi-starter-webmvc-ui` (for OpenAPI/Swagger docs) and `spring-boot-starter-actuator` (for production health check).
- **Frontend (`package.json`):**
  - `node_modules` is not installed yet (`npm install` needed).
  - React `19.3.1` + `react-leaflet 5.0.0` + `vite 8.4.3` + `tailwindcss 4.3.5` — will verify clean install, `npm run lint`, and `npm run build` in Phase 8/9.

### Git & Workspace Hygiene
- **Branch:** `main`, synced with `origin/main` (`b506de0`).
- **Existing Contributors Preserved in Git Log:** Pavani Thutaram (`pavanithutaram055@gmail.com`), Lalitha (`yenugulalitha21@gmail.com`), SkArshiya (`skarshiya847@gmail.com`), Shaistha Firdouse (`shaisthafirdouse411@gmail.com`).
- **Uncommitted Working Tree Changes:** 22 repository files modified locally (adding `extends JpaRepository`), plus 2 untracked files: `backend/src/main/java/com/sample/backend/GenerateSecret.java` and `zipfile.zip` (99 KB temporary archive).
- **`.gitignore` Gaps:** Does not currently exclude `*.zip` or `backend/src/main/resources/application-local.properties`.

---

## 12. Phased Implementation Plan (Awaiting Approval)

Following the exact execution order specified in the project instructions:

1. **Phase 2 / 4 — Database Integration (MySQL + MongoDB):**
   - Configure `application.properties` with safe environment-variable defaults (`SPRING_DATASOURCE_URL`, `SPRING_DATASOURCE_USERNAME`, `SPRING_DATASOURCE_PASSWORD`, `SPRING_DATA_MONGODB_URI`, `JWT_SECRET`, `JWT_EXPIRATION`, `FRONTEND_URL`) + create safe `application.properties.example`.
   - Implement `Allocation.java` matching `allocations` table; verify all 24 JPA entities against live MySQL with `ddl-auto=validate` (no destructive DDL; zero dropped/truncated tables).
   - Add required derived queries and `@Lock(LockModeType.PESSIMISTIC_WRITE)` methods to repositories.
   - Implement MongoDB config, `ReportAnalysisDocument`, `AuditEventDocument`, `NotificationDocument`, `ThreadMessageDocument`, `AnnouncementDocument`, `DiscrepancyDocument`, and TTL token documents + repositories.
   - Verify both MySQL and MongoDB connectivity (will ask for your local MySQL root password / MongoDB URI via env var if not already set).

2. **Phase 3 / 5 — Complete Backend, Business Workflows & Security:**
   - Fix & complete Authentication (`register` with role-specific profiles, `login`, `me`, `logout` with token revocation, `forgot-password`, `reset-password`, BCrypt, account status checks, JWT with role/userId claims).
   - Enforce server-side `@PreAuthorize` RBAC + ownership checks + beneficiary PII redaction across all controllers; fix `GlobalExceptionHandler` for 400/401/403/404/409/422/500.
   - Use clean snake_case-compatible DTOs (`@JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)` or explicit `@JsonProperty`) so both frontend `API_INTEGRATION_CONTRACT.md` endpoints AND all required minimum handbook endpoints (`/api/partners`, `/api/needs`, `/api/offers`, `/api/needs/{id}/allocations`, `/api/dispatches`, `/api/dispatches/{id}/status`, `/api/dispatches/{id}/confirm-delivery`, `/api/reports/fulfilment`) work seamlessly.
   - Enforce mandatory allocation & delivery rules: verified partners only, pessimistic locking for concurrent allocations, partial & multi-offer allocations, strict dispatch status transitions, duplicate delivery confirmation prevention, and updating `aid_needs` fulfillment **only upon confirmed/verified delivery** (never solely on allocation).
   - Align `SeverityService` scoring with the frontend 6-factor 100-point rubric.
   - Implement safe multipart file uploads, SHA-256 + perceptual hashing, MongoDB duplicate analysis -> `report_matches`, immutable audit logging, notifications, two-way communications, and Swagger/OpenAPI.

3. **Phase 5 / 6 — Frontend Integration (Preserve Existing UI):**
   - Preserve all 38 pages, layouts, navigation, and Tailwind styling.
   - Create `frontend/.env.development` with `VITE_API_BASE_URL=http://localhost:8080/api` and `VITE_USE_MOCK_DATA=false`.
   - Wire `AuthContext` (`/auth/me` reload persistence), `PreviewDataContext` (live REST fetching + mutations with loading/error/empty/toast states), and `NotificationContext` (`/api/notifications`) to the backend services — zero mock fallback in production.
   - Add `ResetPasswordPage.jsx`, add the required emergency services safety disclaimer on the public interface, and hide `BackendPendingBadge` once backed by live APIs.

4. **Phase 8 / 9 — Local Build & Automated Verification:**
   - Run `mvnw clean test` and `mvnw spring-boot:run`.
   - Run `npm install`, `npm run lint`, `npm run build`, and `npm run dev`.
   - Verify MySQL & MongoDB live connectivity and zero compilation/runtime errors.

5. **Phase 9 / 10 — Postman / Newman API Test Suite:**
   - Create `postman/ReliefLink_API_Collection.json` and `postman/ReliefLink_Environment.json` covering all 14 folders (auth, users, partners, verification, needs, offers, resources, allocation including partial & concurrent, dispatch, delivery including duplicate confirmation & invalid transitions, notifications, reports, admin, negative scenarios).
   - Execute via Newman/automated runner and produce `docs/POSTMAN_TEST_REPORT.md` with actual results.

6. **Phase 10 / 11 — Full Browser End-to-End Testing:**
   - Exercise all 5 role workflows end-to-end in the live browser against the live backend & databases and document actual results in `docs/END_TO_END_TEST_REPORT.md`.

7. **Phase 11 / 12–13 — GitHub Synchronization & Team Contributions:**
   - Update `.gitignore`, remove/exclude temp files (`zipfile.zip`, `GenerateSecret.java`), create safe example configs, prepare logical commits, write `docs/TEAM_CONTRIBUTIONS.md`, and wait for your explicit approval before pushing.

8. **Phase 12–14 / 14–16 — Production Deployment & Final Handover:**
   - Verify current hosting providers (Render Static Site for frontend, Render Web Service / Java host for backend, managed MySQL provider such as Aiven/Railway/TiDB Cloud/Clever Cloud, MongoDB Atlas), deploy with your approval, verify all 20 live production checks, and deliver all final documentation (`README.md`, `ARCHITECTURE.md`, `DATABASE_DOCUMENTATION.md`, `API_DOCUMENTATION.md`, `TESTING_REPORT.md`, `PRODUCTION_DEPLOYMENT_REPORT.md`, `RELIEFLINK_FINAL_HANDOVER.md`).
