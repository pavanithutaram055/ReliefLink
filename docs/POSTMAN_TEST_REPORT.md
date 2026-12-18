# ReliefLink — Automated Postman / Newman API Test Report (Phase 9)

**Execution Date:** 2026-12-18  
**Runner:** Newman CLI (Postman Collection v2.1) + Node.js Concurrent Allocation Stress Harness  
**Target Environment:** `http://localhost:8080/api` (Spring Boot 4.2.0 + MySQL 8.0 + MongoDB Atlas)  
**Collection:** [`postman/ReliefLink_API_Collection.json`](../postman/ReliefLink_API_Collection.json)  
**Environment:** [`postman/ReliefLink_Environment.json`](../postman/ReliefLink_Environment.json)

---

## Executive Summary

| Suite | Executed | Passed | Failed | Blocked | Duration |
|---|---:|---:|---:|---:|---:|
| Postman / Newman Collection (14 Folders) | 58 requests / 86 assertions | **58 / 86** | **0** | **0** | 19.2 s |
| Concurrent Allocation Stress Test (5 Parallel Requests) | 5 concurrent requests | **5 / 5** | **0** | **0** | < 1 s |
| OpenAPI 3 Specification (`GET /v3/api-docs`) | 1 request | **1 / 1** | **0** | **0** | < 1 s |

- **Average Response Time (Newman):** 239 ms (min: 26 ms, max: 882 ms)
- **Exit Code:** `0`

---

## Detailed Results by Test Folder

| # | Folder | Key Scenarios Verified | Requests | Assertions | Result |
|---|---|---|---:|---:|---|
| 1 | Authentication | Health check (`mysql=UP, mongodb=UP`), valid Admin login (200), invalid password (401), register citizen (201 `PENDING`), pending login blocked (403), `/auth/me` (no password), forgot-password (200) | 7 | 12 | **PASS** |
| 2 | User Management | Register Coordinator & Volunteer with role profiles (201), Admin list users (zero password exposure), Admin verify Citizen/Coordinator/Volunteer (200), login verified accounts (200) | 9 | 10 | **PASS** |
| 3 | Partner Registration | Register NGO creating `PENDING` partner (201), `POST /api/partners` forcing `PENDING` (201), unverified partner offer publish rejected (`403 Forbidden`) | 3 | 5 | **PASS** |
| 4 | Partner Verification | Admin verifies partner via `PATCH /api/partners/{id}/verify` (200 `VERIFIED`), verified NGO login (200) | 2 | 3 | **PASS** |
| 5 | Needs | Citizen submits need report (`POST /api/need-reports` 201), Coordinator verifies (`VERIFIED` 201), Coordinator creates aid need (`POST /api/needs` 201 `OPEN`), `GET /api/needs` (200) | 4 | 7 | **PASS** |
| 6 | Resource Offers | Verified NGO publishes Offer #1 & Offer #2 (`POST /api/offers` 201) | 2 | 2 | **PASS** |
| 7 | Resource Management | 6-factor 100-pt severity assessment (`total_score=78 -> CRITICAL`, 201), IMD weather observations (`GET /api/weather/observations`, 200) | 2 | 3 | **PASS** |
| 8 | Allocation | Partial allocation 60/100 -> `PARTIALLY_ALLOCATED` (`fulfilled_quantity=0`), over-allocation on depleted offer blocked (`409`), multi-offer allocation 40/100 -> `ALLOCATED` (`fulfilled_quantity=0`, NOT `FULFILLED`), over-allocating need blocked (`409`) | 4 | 6 | **PASS** |
| 9 | Dispatch | `POST /api/dispatches` (201 `OFFERED`), invalid transition `OFFERED -> DELIVERED` rejected (`422`), valid transitions `ACCEPTED -> PICKED_UP -> IN_TRANSIT` (200) | 5 | 7 | **PASS** |
| 10 | Delivery | `POST /api/dispatches/{id}/confirm-delivery` (201 `DELIVERED`), duplicate delivery confirmation blocked (`409`), Coordinator verifies proof (`PATCH /api/deliveries/proofs/{id}/verify` 200), AidNeed transitions to `FULFILLED` (`fulfilled_quantity=100`) only after verified delivery | 4 | 7 | **PASS** |
| 11 | Notifications | `GET /api/notifications` (200), `PATCH /api/notifications/read-all` (200) | 2 | 3 | **PASS** |
| 12 | Reports | `GET /api/reports/fulfilment` returns all 10 required real DB KPIs (200), `GET /api/public/overview` returns non-PII summary without auth (200) | 2 | 4 | **PASS** |
| 13 | Admin | `GET /api/audit-events` returns immutable MongoDB audit trail (200), `POST /api/announcements` broadcasts alert (201) | 2 | 3 | **PASS** |
| 14 | Negative & Security Scenarios | Missing token (`401`), invalid JWT (`401`), expired JWT (`401`), Citizen blocked from `/audit-events` (`403`) & `/allocations` (`403`), missing required fields (`400`), negative offer quantity (`422`), beneficiary `contact_number` redacted (`null`) for Citizen role, `POST /api/auth/logout` revokes token (200), revoked JWT rejected (`401`) | 10 | 14 | **PASS** |

---

## Concurrent Allocation Stress Test Evidence

- **Setup:** Created `aid_needs#6` (`required_quantity = 100`) and `resource_offers#7` (`total_quantity = 50`, `reserved_quantity = 0`) from verified partner #1.
- **Test Action:** Dispatched **5 simultaneous HTTP requests** via `Promise.all`, each requesting `quantity = 20` (`POST /api/needs/6/allocations`).
- **Actual Outcome:**
  - HTTP Statuses returned: `[201, 409, 409, 201, 409]`
  - Succeeded (`201 Created`): **2** (40 units allocated)
  - Rejected (`409 Conflict`): **3** (over-allocation prevented by MySQL `PESSIMISTIC_WRITE` row locks)
  - Final `resource_offers#7`: `reserved_quantity = 40`, `available_quantity = 10`
  - Final `aid_needs#6`: `status = PARTIALLY_ALLOCATED`, `allocated_quantity = 40`, `fulfilled_quantity = 0`
  - **Result:** **PASS** (Zero over-allocation under concurrency)
