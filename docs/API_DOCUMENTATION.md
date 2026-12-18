# ReliefLink — REST API Documentation

- **Local Base URL:** `http://localhost:8080/api`
- **Interactive Swagger UI:** `http://localhost:8080/swagger-ui.html`
- **OpenAPI 3 Spec JSON:** `http://localhost:8080/v3/api-docs`
- **Authentication:** `Authorization: Bearer <JWT>`
- **Response Format:** Consistent `snake_case` JSON matching `database/schema.sql` and `frontend/API_INTEGRATION_CONTRACT.md`.

## Standard HTTP Status Codes
- `200 OK` — Successful read/update
- `201 Created` — Resource created
- `400 Bad Request` — Validation failure / missing required field
- `401 Unauthorized` — Missing, invalid, expired, or revoked JWT; invalid login
- `403 Forbidden` — Insufficient role, unverified partner/account, or ownership mismatch
- `404 Not Found` — Entity not found
- `409 Conflict` — Duplicate email/partner, over-allocation, duplicate delivery confirmation
- `422 Unprocessable Entity` — Invalid quantity (<= 0) or invalid dispatch status transition

## Endpoint Reference

### Public & Health
| Method | Path | Access | Description |
|---|---|---|---|
| `GET` | `/api/health` | Public | Live MySQL + MongoDB health probe |
| `GET` | `/api/public/overview` | Public | Non-PII platform counts, affected areas, verified partners |

### Authentication (`/api/auth`)
| Method | Path | Access | Description |
|---|---|---|---|
| `POST` | `/api/auth/register` | Public | Register `USER`/`VOLUNTEER`/`NGO`/`COORDINATOR` (`201`, status `PENDING`, creates role profile) |
| `POST` | `/api/auth/login` | Public | Authenticate verified user -> `{ accessToken, user, profile }` |
| `GET` | `/api/auth/me` | Authenticated | Current authenticated user + role profile |
| `POST` | `/api/auth/logout` | Authenticated | Revoke JWT in MongoDB `revoked_tokens` |
| `POST` | `/api/auth/forgot-password` | Public | Generate hashed 30-min password reset token |
| `POST` | `/api/auth/reset-password` | Public | Reset password with valid unused token |

### Users, Volunteers, Coordinators & Verifications
| Method | Path | Access | Description |
|---|---|---|---|
| `GET` | `/api/users?role=&status=` | `ADMIN`, `COORDINATOR` | List users (passwords never exposed) |
| `GET` / `PUT` | `/api/users/{id}` | `ADMIN` or Self | View / update profile (`full_name`, `phone`) |
| `PATCH` | `/api/users/{id}/status` | `ADMIN` | Approve/reject/block account + record verification + sync NGO org |
| `GET` / `POST` | `/api/verifications` | `ADMIN` (`GET` also `COORDINATOR`) | View / submit verification records |
| `GET` / `PUT` / `PATCH` | `/api/volunteers`, `/{id}`, `/{id}/availability` | `ADMIN`, `COORDINATOR`, `VOLUNTEER` | Manage volunteer capabilities & availability |
| `GET` / `PUT` | `/api/coordinators`, `/{id}` | `ADMIN`, `COORDINATOR` | Manage coordinator districts |

### Partner Organizations (`/api/partners` & `/api/organizations`)
| Method | Path | Access | Description |
|---|---|---|---|
| `POST` | `/api/partners` (alias `/api/organizations`) | `NGO`, `ADMIN` | Register partner org (`PENDING` enforced server-side) |
| `GET` | `/api/partners?verification_status=` | Authenticated | List partner organizations |
| `PUT` | `/api/partners/{id}` | Owner `NGO`, `ADMIN` | Update org profile |
| `POST` | `/api/organizations/{id}/documents` | Owner `NGO`, `ADMIN` | Multipart verification document upload |
| `PATCH` | `/api/partners/{id}/verify` | `ADMIN` | Verify or reject partner organization |

### Community Need Reports, Disasters, Severity & Weather
| Method | Path | Access | Description |
|---|---|---|---|
| `GET` / `POST` | `/api/need-reports` | Authenticated (`POST`: `USER`, `VOLUNTEER`, `COORDINATOR`, `ADMIN`) | List (PII-scoped) / submit need report + MongoDB duplicate analysis |
| `POST` | `/api/need-reports/{id}/evidence` | Authenticated | Multipart evidence upload (SHA-256 + dHash + auto duplicate match) |
| `POST` | `/api/need-reports/{id}/verifications` | `COORDINATOR`, `ADMIN` | Verify/reject/flag/request clarification |
| `PATCH` | `/api/need-reports/{id}/clarify` | Reporter, `COORDINATOR`, `ADMIN` | Reply to clarification request & resubmit |
| `GET` / `PATCH` | `/api/need-reports/matches`, `/{matchId}` | `ADMIN`, `COORDINATOR` | Review duplicate matches |
| `GET` / `POST` | `/api/need-reports/discrepancies` | Authenticated | List / report discrepancies |
| `GET` / `POST` / `PUT` | `/api/disasters`, `/api/disasters/affected-areas` | `GET`: Auth; Write: `ADMIN`, `COORDINATOR` | Manage disaster events & affected areas |
| `GET` / `POST` | `/api/severity-assessments` | `POST`: `COORDINATOR`, `ADMIN` | 6-factor 100-point severity scoring & override |
| `GET` / `POST` / `PATCH` | `/api/weather/observations`, `/{id}` | Write: `COORDINATOR`, `ADMIN` | IMD weather bulletins & controller review notes |

### Aid Needs, Resource Offers & Concurrency-Safe Allocation
| Method | Path | Access | Description |
|---|---|---|---|
| `GET` / `POST` | `/api/needs` (alias `/api/resources/aid-needs`) | Authenticated | List / create structured aid needs |
| `GET` / `POST` / `PUT` | `/api/offers` (alias `/api/resources/offers`) | Write: **VERIFIED** `NGO` or `ADMIN` | Publish / update resource offers (`403` if unverified partner) |
| `POST` | `/api/needs/{id}/allocations` (alias `/api/resources/allocations`) | `COORDINATOR`, `ADMIN` | Pessimistic-locked partial/multi-offer allocation (`409` on over-allocation; never marks `FULFILLED`) |
| `GET` / `POST` / `PATCH` | `/api/resources/ngo-requests/**` | `COORDINATOR`, `NGO`, `ADMIN` | NGO request creation, partial/full/reject responses, revisions |

### Dispatches, Deliveries, Beneficiaries, Notifications, Comms & Reports
| Method | Path | Access | Description |
|---|---|---|---|
| `GET` / `POST` | `/api/dispatches` (alias `/api/deliveries/tasks`) | Write: `COORDINATOR`, `ADMIN` | List / create dispatch tasks |
| `POST` | `/api/dispatches/{id}/assign` | `COORDINATOR`, `ADMIN` | Assign/reassign volunteer |
| `PATCH` | `/api/dispatches/{id}/status` | `VOLUNTEER`, `COORDINATOR`, `ADMIN` | Enforced state machine (`422` on invalid transition) |
| `POST` | `/api/dispatches/{id}/confirm-delivery` (alias `/api/deliveries/tasks/{id}/proofs`) | `VOLUNTEER`, `COORDINATOR`, `ADMIN` | Submit handover proof (JSON or multipart; `409` on duplicate) |
| `PATCH` | `/api/deliveries/proofs/{proofId}/verify` | `COORDINATOR`, `ADMIN` | Verify proof -> updates `aid_needs.fulfilled_quantity` & `FULFILLED` status |
| `GET` / `POST` / `PATCH` | `/api/beneficiaries`, `/distributions`, `/{id}/verify` | Role-scoped PII redaction | Household registry & distribution ledger |
| `GET` | `/api/reports/fulfilment` | `ADMIN`, `COORDINATOR`, `NGO` | Real MySQL fulfilment & inventory analytics |
| `GET` / `PATCH` | `/api/notifications`, `/{id}/read`, `/read-all` | Authenticated | Role/user notifications |
| `GET` | `/api/audit-events` | `ADMIN` (Read-Only) | Immutable MongoDB audit log |
| `GET` / `POST` | `/api/announcements`, `/*/messages` | Authenticated (`POST /announcements`: `ADMIN`) | Two-way operational threads & admin broadcasts |
