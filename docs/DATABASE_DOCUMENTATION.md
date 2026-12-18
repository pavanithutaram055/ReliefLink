# ReliefLink — Database Documentation (MySQL + MongoDB)

## 1. MySQL Relational Schema (`database/schema.sql` — 24 Unique Tables)

All 24 tables in the `relieflink` database are preserved intact and validated on application startup using `spring.jpa.hibernate.ddl-auto=validate`.

```mermaid
erDiagram
    users ||--o| volunteer_profiles : "has"
    users ||--o| coordinator_profiles : "has"
    users ||--o| partner_organizations : "owns"
    users ||--o{ verification_records : "undergoes / reviews"
    users ||--o{ need_reports : "reports"
    disaster_events ||--o{ affected_areas : "contains"
    affected_areas ||--o{ need_reports : "receives"
    affected_areas ||--o{ severity_assessments : "scored by"
    affected_areas ||--o{ weather_observations : "monitored by"
    affected_areas ||--o{ aid_needs : "requires"
    affected_areas ||--o{ delivery_plans : "planned for"
    need_reports ||--o{ report_evidence : "has evidence"
    need_reports ||--o{ report_matches : "matched with"
    need_reports ||--o{ report_verifications : "verified by"
    partner_organizations ||--o{ resource_offers : "publishes"
    aid_needs ||--o{ ngo_resource_requests : "requests"
    partner_organizations ||--o{ ngo_resource_requests : "receives"
    ngo_resource_requests ||--o{ ngo_resource_request_items : "contains"
    resource_offers ||--o{ ngo_resource_request_items : "referenced by"
    aid_needs ||--o{ allocations : "allocated"
    ngo_resource_request_items ||--o{ allocations : "confirmed via"
    delivery_plans ||--o{ dispatch_tasks : "contains"
    volunteer_profiles ||--o{ dispatch_tasks : "executes"
    dispatch_tasks ||--o{ dispatch_assignments : "assigned via"
    dispatch_tasks ||--o{ delivery_proofs : "evidenced by"
    beneficiaries ||--o{ beneficiary_distributions : "receives"
    disaster_events ||--o{ beneficiary_distributions : "during"
    dispatch_tasks ||--o{ beneficiary_distributions : "delivered via"
```

### Table Summary

| Group | Tables |
|---|---|
| Identity & Governance | `users`, `volunteer_profiles`, `coordinator_profiles`, `partner_organizations`, `verification_records` |
| Disasters & Intelligence | `disaster_events`, `affected_areas`, `severity_assessments`, `weather_observations` |
| Community Need Reporting | `need_reports`, `report_evidence` (`INDEX idx_sha256`), `report_matches`, `report_verifications` |
| Resource Supply & Allocation | `aid_needs`, `resource_offers`, `ngo_resource_requests`, `ngo_resource_request_items`, `allocations` |
| Dispatch & Delivery | `delivery_plans`, `dispatch_tasks`, `dispatch_assignments`, `delivery_proofs` |
| Beneficiaries & Distributions | `beneficiaries`, `beneficiary_distributions` |

---

## 2. MongoDB Document Collections (`relieflink` on MongoDB Atlas)

| Collection | Document Class | Purpose & Indexes |
|---|---|---|
| `report_analysis` | `ReportAnalysisDocument` | Extracted keywords, SHA-256 & perceptual hashes, coordinates, max similarity score (`reportId` unique index) |
| `audit_events` | `AuditEventDocument` | Immutable audit trail of critical actions & status transitions (`action`, `entity`, `createdAt` indexes) |
| `notifications` | `NotificationDocument` | Role-scoped & user-scoped alerts with per-user read tracking (`targetRoles`, `createdAt` indexes) |
| `communication_threads` | `ThreadMessageDocument` | Two-way threads for `REPORT`, `NGO_REQUEST`, `DISPATCH_TASK` (compound index `threadType + referenceId + createdAt`) |
| `announcements` | `AnnouncementDocument` | Admin platform-wide / role-targeted broadcasts (`createdAt` index) |
| `discrepancy_reports` | `DiscrepancyDocument` | Field discrepancy reports (`createdAt` index) |
| `password_reset_tokens` | `PasswordResetTokenDocument` | SHA-256 hashed 30-min reset tokens (TTL index on `expiresAt`) |
| `revoked_tokens` | `RevokedTokenDocument` | SHA-256 hashed logged-out JWTs (TTL index on `expiresAt`) |
