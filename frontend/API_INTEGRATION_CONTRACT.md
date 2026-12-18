# ReliefLink Frontend — Database Mapping & Proposed Spring Boot REST API Contract

> **Status:** All REST APIs, Spring Security JWT authentication, MongoDB duplicate analysis, and WebSocket push notifications are **awaiting backend implementation**. This document specifies the exact contracts prepared in `src/services/`.

---

## 1. Database-to-Frontend Entity Mapping (`database/schema.sql`)

| # | MySQL Table | Backend Model Stub | Frontend Service Module | Primary UI Screens |
|---|---|---|---|---|
| 1 | `users` | `User` | `authService`, `userService` | Login, Register, Admin Users, Profile |
| 2 | `volunteer_profiles` | `VolunteerProfile` | `userService` | Register (VOLUNTEER), Volunteer Dashboard, Coordinator Dispatch Roster, Profile |
| 3 | `coordinator_profiles` | `CoordinatorProfile` | `userService` | Register (COORDINATOR), Coordinator Dashboard, Admin Operations |
| 4 | `partner_organizations` | `PartnerOrganization` | `organizationService` | Register (NGO), NGO Profile, Admin Verifications, Coordinator NGO Hub |
| 5 | `verification_records` | `VerificationRecord` | `userService` | Admin Verifications, Verification Status Page, Admin Activity Log |
| 6 | `disaster_events` | `DisasterEvent` | `mapService` | Admin Disasters, Need Report Form |
| 7 | `affected_areas` | `AffectedArea` | `mapService` | Admin Disasters, Coordinator Severity/Weather, All Role Maps |
| 8 | `need_reports` | `NeedReport` | `needReportService` | NeedReportForm, RequestDetailPage, Admin/Coordinator/NGO/Volunteer/User Views |
| 9 | `report_evidence` | `ReportEvidence` | `needReportService` | NeedReportForm Upload, RequestDetailPage, Coordinator Verifications |
| 10 | `report_matches` | `ReportMatch` | `needReportService` | DuplicateAlertPanel, Admin Duplicates, Coordinator Discrepancies |
| 11 | `report_verifications` | `ReportVerification` | `needReportService` | Coordinator Verifications, RequestDetailPage Timeline |
| 12 | `severity_assessments` | `SeverityAssessment` | `mapService` | Coordinator 6-Factor Severity Assessment Form & History |
| 13 | `weather_observations` | `WeatherObservation` | `mapService` | Coordinator IMD Weather Hub, Admin Disasters |
| 14 | `aid_needs` | `AidNeed` | `resourceService` | Coordinator NGO Coordination, RequestDetailPage, Charts |
| 15 | `resource_offers` | `ResourceOffer` | `resourceService` | NGO Resource Inventory, Coordinator NGO Directory |
| 16 | `ngo_resource_requests` | `NgoResourceRequest` | `resourceService` | NGO Requests Page, Coordinator NGO Coordination |
| 17 | `ngo_resource_request_items` | `NgoResourceRequestItem` | `resourceService` | NGO Partial/Full Offer Modal, Coordinator Allocation Review |
| 18 | `allocations` | `Allocation` | `resourceService` | Coordinator Confirm Allocation, NGO Deliveries |
| 19 | `delivery_plans` | `DeliveryPlan` | `deliveryService` | Coordinator Dispatch Page |
| 20 | `dispatch_tasks` | `DispatchTask` | `deliveryService` | Coordinator Dispatch/Reassignment, Volunteer Tasks, NGO Deliveries |
| 21 | `dispatch_assignments` | `DispatchAssignment` | `deliveryService` | Volunteer Accept/Decline (`decline_reason`), Coordinator Reassignment Alert |
| 22 | `delivery_proofs` | `DeliveryProof` | `deliveryService` | Volunteer Proof Upload Modal, Coordinator Proof Verification |
| 23 | `beneficiaries` | `Beneficiary` | `beneficiaryService` | Coordinator Beneficiaries, Citizen Dashboard, RequestDetailPage (PII-scoped) |
| 24 | `beneficiary_distributions` | `BeneficiaryDistribution` | `beneficiaryService` | Coordinator Distributions, Admin Duplicates Audit, Citizen History |
| — | *(MongoDB)* `ReportAnalysisDocument` | `ReportAnalysisDocument` | `needReportService` | Feeds backend similarity scores into `report_matches` |
| — | *(ER Diagram)* `notifications`, `audit_events` | Planned | `notificationService` | NotificationDrawer, NotificationsPage, Admin Activity Log |

---

## 2. Proposed REST API Contracts (`VITE_API_BASE_URL = http://localhost:8080/api`)

### 2.1 Authentication (`AuthController`)
- `POST /api/auth/login`
  - Request: `{ "email": "string", "password": "string" }`
  - Response `200`: `{ "accessToken": "jwt", "user": { "id", "full_name", "email", "phone", "role", "account_status" } }`
- `POST /api/auth/register`
  - Request: `{ "full_name", "email", "password", "phone", "role", ...roleSpecificFields }`
  - Response `201`: `{ "user": { ... "account_status": "PENDING" } }`
- `POST /api/auth/forgot-password` — `{ "email": "string" }`
- `GET /api/auth/me` — Bearer JWT required; returns current user + role profile
- `POST /api/auth/logout`

### 2.2 Users, Profiles & Verifications (`UserController`, `VolunteerController`)
- `GET /api/users?role=&status=` (ADMIN)
- `PATCH /api/users/{id}/status` — `{ "account_status": "VERIFIED|REJECTED|BLOCKED|PENDING" }` (ADMIN)
- `GET /api/verifications` / `GET /api/verifications/user/{userId}`
- `POST /api/verifications` — `{ "user_id", "verification_type", "status", "remarks" }` (ADMIN)
- `GET /api/volunteers` (ADMIN, COORDINATOR)
- `PUT /api/volunteers/{id}` — `{ "skills", "vehicle_type", "max_capacity", "availability" }`
- `PATCH /api/volunteers/{id}/availability` — `{ "availability": "AVAILABLE|ON_TASK|UNAVAILABLE" }`
- `GET /api/coordinators` / `PUT /api/coordinators/{id}`

### 2.3 Partner Organizations (`organizationService`)
- `GET /api/organizations?verification_status=`
- `PUT /api/organizations/{id}` — `{ "organization_name", "registration_number", "address" }`
- `POST /api/organizations/{id}/documents` — `multipart/form-data`
- `PATCH /api/organizations/{id}/verify` — `{ "verification_status", "remarks" }` (ADMIN)

### 2.4 Need Reports, Evidence, Verification & Duplicates (`NeedReportController`)
- `GET /api/need-reports?status=&district=&reporter_id=` (Backend MUST scope & redact PII per JWT role)
- `GET /api/need-reports/{id}`
- `POST /api/need-reports` — `{ "disaster_event_id", "affected_area_id", "description", "estimated_families", "address", "latitude", "longitude", "beneficiary_id" }`
- `POST /api/need-reports/{id}/evidence` — `multipart/form-data` (Backend computes `sha256_hash` & `perceptual_hash`, extracts EXIF GPS)
- `POST /api/need-reports/{id}/verifications` — `{ "decision", "remarks" }` (COORDINATOR)
- `GET /api/need-reports/matches?review_status=` (ADMIN, COORDINATOR)
- `PATCH /api/need-reports/matches/{matchId}` — `{ "review_status", "remarks" }` (ADMIN, COORDINATOR)
- `POST /api/need-reports/discrepancies` — `{ "report_code", "category", "severity", "description" }`

### 2.5 Disasters, Affected Areas, Severity & IMD Weather (`DisasterController`, `SeverityService`)
- `GET /api/disasters` / `POST /api/disasters`
- `GET /api/disasters/affected-areas` / `POST /api/disasters/affected-areas`
- `GET /api/severity-assessments` / `POST /api/severity-assessments` (6 scoring columns + `coordinator_override`, `override_reason`)
- `GET /api/weather/observations?district=` (Backend proxy/scheduler for official IMD feeds)
- `PATCH /api/weather/observations/{id}` — `{ "review_notes" }` (COORDINATOR)

### 2.6 Aid Needs, NGO Resource Offers & Allocations (`ResourceController`)
- `GET /api/resources/aid-needs` / `POST /api/resources/aid-needs`
- `GET /api/resources/offers?ngo_id=` / `POST /api/resources/offers` / `PUT /api/resources/offers/{id}`
- `GET /api/resources/ngo-requests` / `POST /api/resources/ngo-requests`
- `PATCH /api/resources/ngo-requests/{id}/respond` — `{ "response_status", "offered_quantity", "rejection_reason" }` (NGO)
- `PATCH /api/resources/ngo-requests/{id}/coordinator-decision` — `{ "coordinator_decision" }` (COORDINATOR)
- `GET /api/resources/allocations` / `POST /api/resources/allocations`

### 2.7 Delivery Plans, Dispatch Tasks, Assignments & Delivery Proofs (`DeliveryController`)
- `GET /api/deliveries/plans` / `POST /api/deliveries/plans`
- `GET /api/deliveries/tasks` / `POST /api/deliveries/tasks`
- `POST /api/deliveries/tasks/{taskId}/assign` — `{ "volunteer_id" }` (COORDINATOR — supports initial assignment & reassignment)
- `PATCH /api/deliveries/assignments/{assignmentId}` — `{ "assignment_status": "ACCEPTED|DECLINED", "decline_reason" }` (VOLUNTEER)
- `GET /api/deliveries/proofs`
- `POST /api/deliveries/tasks/{taskId}/proofs` — `multipart/form-data` (`image`, `quantity_delivered`, `acknowledgement_details`)
- `PATCH /api/deliveries/proofs/{proofId}/verify` — `{ "verification_status": "VERIFIED|REJECTED" }` (COORDINATOR)

### 2.8 Beneficiaries & Distributions (`BeneficiaryController`)
- `GET /api/beneficiaries` / `POST /api/beneficiaries`
- `GET /api/beneficiaries/distributions?beneficiary_id=`
- `POST /api/beneficiaries/distributions`
- `PATCH /api/beneficiaries/distributions/{id}/verify` — `{ "verification_status", "remarks" }`

### 2.9 Notifications & Audit Events (Future REST + WebSocket)
- `GET /api/notifications` / `PATCH /api/notifications/{id}/read` / `PATCH /api/notifications/read-all`
  - Notification payload fields: `{ "id", "target_roles", "type", "title", "message", "sender_name", "sender_role", "related_request_id", "related_report_code", "created_at", "read", "link" }`
- `GET /api/audit-events` (ADMIN)
- WebSocket (STOMP): `ws://localhost:8080/ws` subscribing to `/user/queue/notifications`, `/topic/reports/{reportId}`, `/topic/ngo-requests/{ngoReqId}`, `/topic/dispatch-tasks/{taskId}`, `/topic/announcements`, and `/topic/weather-alerts/{district}`

### 2.10 Two-Way Communication & Broadcasts (`communicationService`)
*(Compatible with existing 24 MySQL tables — message threads can persist in MongoDB alongside `ReportAnalysisDocument` or a future SQL table without modifying `schema.sql`.)*
- **User / Volunteer ↔ Field Controller (Request Thread)**:
  - `GET /api/need-reports/{reportId}/messages`
  - `POST /api/need-reports/{reportId}/messages` — `{ "message_type", "message" }`
  - `PATCH /api/need-reports/{reportId}/clarify` — `{ "replyMessage", "updatedDescription", "updatedFamilies", "updatedAddress" }`
- **Field Controller ↔ Partner NGO (Negotiation Thread)**:
  - `GET /api/resources/ngo-requests/{ngoRequestId}/messages`
  - `POST /api/resources/ngo-requests/{ngoRequestId}/messages` — `{ "message_type", "message" }`
  - `PATCH /api/resources/ngo-requests/{ngoRequestId}/revise` — `{ "revised_quantity", "note" }`
- **Field Controller ↔ Volunteer (Delivery Thread)**:
  - `GET /api/deliveries/tasks/{dispatchTaskId}/messages`
  - `POST /api/deliveries/tasks/{dispatchTaskId}/messages` — `{ "message_type", "message", "attachment" }`
- **Admin Announcements**:
  - `GET /api/announcements`
  - `POST /api/announcements` — `{ "title", "message", "target_roles", "priority" }` (ADMIN)

---

## 3. Features Explicitly Awaiting Backend Implementation
1. **Spring Security + JWT Authentication & RBAC Enforcement** (current frontend route guards are UX-only).
2. **Server-Side Evidence Hashing & Duplicate Detection** (SHA-256, perceptual image hash, spatial proximity, MongoDB `ReportAnalysisDocument` -> `report_matches`).
3. **Live IMD Weather & Cyclone Data Ingestion** (scheduled backend fetcher populating `weather_observations` & live rainfall/nowcast/forecast endpoints).
4. **Multipart File Storage** (evidence photos, NGO/volunteer/coordinator verification PDFs, delivery handover proofs).
5. **Persistent Notifications, Two-Way Thread Persistence & Real-Time WebSocket Push** (`spring-boot-starter-websocket`).
6. **Transactional Inventory Reservation** (locking `resource_offers.reserved_quantity` atomically when NGOs accept allocations).
7. **Database Persistence of Audit Logs, Admin Announcements & Discrepancy Investigations**.
