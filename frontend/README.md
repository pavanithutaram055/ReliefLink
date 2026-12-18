# ReliefLink Frontend (React.js + Vite)

Complete humanitarian coordination frontend for **ReliefLink — Smart Relief and Assistance Coordination Platform**, aligned strictly with `ReliefLink/database/schema.sql` (24 unique MySQL tables / 26 `CREATE TABLE` statements) and the Spring Boot skeleton in `ReliefLink/backend`.

---

## Tech Stack
- **React 19** + **Vite 8** (JavaScript)
- **React Router DOM v7** — Role-scoped layouts and UX protected routes
- **Tailwind CSS v4** (`@tailwindcss/vite`) — Responsive humanitarian operations UI
- **Axios** — Configured HTTP client with JWT interceptor & 401 session-expiration handler
- **Leaflet** + **React-Leaflet** — Interactive OpenStreetMap coordination maps & click-to-pin coordinate picker
- **Recharts** — Responsive operational & IMD rainfall analytics charts
- **Lucide React** — Consistent vector iconography

---

## Environment Setup

Copy `.env.example` to `.env.development` (already configured for preview) or `.env.production`:

```env
# Spring Boot REST API Base URL
VITE_API_BASE_URL=http://localhost:8080/api

# Future Spring WebSocket / STOMP Endpoint
VITE_WS_BASE_URL=ws://localhost:8080/ws

# Development Preview Mode:
# "true"  -> Loads isolated sample datasets from src/mock/ and enables Dev Role Switcher
# "false" -> Routes all requests exclusively to Spring Boot Axios services (no mock data)
VITE_USE_MOCK_DATA=true
```

---

## Running Locally

```bash
# Install dependencies
npm install

# Start development server (http://localhost:5173)
npm run dev

# Lint source files
npm run lint

# Build production bundle
npm run build
```

---

## Five Implemented Stakeholder Workspaces

| Database `users.role` | Route Prefix | Core Capabilities |
| :--- | :--- | :--- |
| `ADMIN` | `/admin` | Platform KPIs, Stakeholder Registration Verifications (`verification_records`), User Account Status Management, All Relief Requests, Duplicate Review (`report_matches`), Disasters & Areas, NGO/Coordinator/Volunteer Oversight, Activity Logs, Nationwide Map |
| `COORDINATOR` | `/coordinator` | Field Controller Hub, Ground Verification (`report_verifications`) + 6-Factor Severity Assessment (`severity_assessments`), Dedicated **IMD Weather & Cyclone Monitoring** (`weather_observations`), Certified NGOs & Aid Allocation, Volunteer Fleet & Task Assignment/Reassignment + Delivery Proof Verification, Beneficiary Distributions, Discrepancies, District Map |
| `NGO` | `/ngo` | Organisation Profile & Certification (`partner_organizations`), Eligible Requests & Accept/Partial/Reject with Reasons (`ngo_resource_requests`), Warehouse Inventory (`resource_offers`), Allocations & Distribution History, Coverage Map |
| `VOLUNTEER` | `/volunteer` | Availability Toggle (`AVAILABLE`/`ON_TASK`/`UNAVAILABLE`), Submit Need Reports + Map Pin + Evidence (`need_reports`, `report_evidence`), Track Submitted Reports & Remarks, Accept/Decline Dispatch Assignments (with `decline_reason`), Upload Delivery Proofs (`delivery_proofs`), History & Discrepancy Reporting, Nearby Map |
| `USER` | `/user` | Citizen / Beneficiary Portal, Submit Household Relief Request, Track Transparent Request Timeline, View Verified Household Distributions (`beneficiary_distributions`), Relief Points Map |

---

## Security & Preview Mode Honesty Notice
- All sample datasets reside strictly inside `src/mock/` and are disabled when `VITE_USE_MOCK_DATA=false`.
- Frontend `ProtectedRoute` and `src/utils/permissions.js` provide UX navigation and field redaction only—real authentication, JWT verification, and role authorization **must** be enforced by Spring Security on the backend.
- See [`API_INTEGRATION_CONTRACT.md`](./API_INTEGRATION_CONTRACT.md) for the complete database-to-frontend mapping and proposed REST API contracts.
