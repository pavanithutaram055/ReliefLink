# ReliefLink — Smart Relief & Humanitarian Assistance Coordination Platform

> **Emergency Disclaimer:** ReliefLink supports coordination of community aid distribution and does not replace official emergency services. For urgent life-safety emergencies, contact the appropriate official emergency services immediately.

## Overview

ReliefLink is a full-stack disaster relief coordination platform uniting **Platform Admins**, **District Field Controllers (Coordinators)**, **Verified Partner NGOs**, **Field Volunteers**, and **Affected Citizens / Beneficiaries** with full accountability—from ground need reporting and duplicate detection to concurrency-safe resource allocation, volunteer dispatch, and verified delivery proof.

## Tech Stack
- **Frontend:** React 19, Vite 8, React Router v7, Tailwind CSS v4, Axios, Leaflet / React-Leaflet, Recharts
- **Backend:** Java 17+, Spring Boot 4.2, Spring Security (Stateless JWT + BCrypt + RBAC), Spring Data JPA, Spring Data MongoDB, SpringDoc OpenAPI 3, Spring Boot Actuator
- **Databases:** MySQL 8.0 (24 normalized relational tables, `ddl-auto=validate`) + MongoDB Atlas (report duplicate analysis, immutable audit logs, notifications, two-way threads, announcements, discrepancies, TTL token stores)

## Quick Local Setup

### 1. Database Setup
1. Ensure MySQL 8.0 is running with the `relieflink` database created from [`database/schema.sql`](./database/schema.sql).
2. Copy [`backend/src/main/resources/application.properties.example`](./backend/src/main/resources/application.properties.example) to `backend/src/main/resources/application-local.properties` (gitignored) and set your local MySQL password, MongoDB Atlas URI, and JWT secret (or export `SPRING_DATASOURCE_PASSWORD`, `SPRING_DATA_MONGODB_URI`, and `JWT_SECRET`).

### 2. Run Backend (Port 8080)
```bash
cd backend
./mvnw test
./mvnw spring-boot:run
```
- Health Check: `http://localhost:8080/api/health`
- Swagger UI: `http://localhost:8080/swagger-ui.html`

### 3. Run Frontend (Port 5173)
```bash
cd frontend
cp .env.example .env.development
# Verify VITE_API_BASE_URL=http://localhost:8080/api and VITE_USE_MOCK_DATA=false
npm install
npm run lint
npm run build
npm run dev
```

### 4. Run Automated API Tests (Postman / Newman)
```bash
npx newman run postman/ReliefLink_API_Collection.json -e postman/ReliefLink_Environment.json
```

## Documentation Index
- [Project Integration Audit](docs/RELIEFLINK_INTEGRATION_AUDIT.md)
- [System Architecture](docs/ARCHITECTURE.md)
- [Database Documentation (MySQL + MongoDB)](docs/DATABASE_DOCUMENTATION.md)
- [REST API Documentation](docs/API_DOCUMENTATION.md)
- [Consolidated Testing Report](docs/TESTING_REPORT.md)
- [Postman / Newman API Test Report](docs/POSTMAN_TEST_REPORT.md)
- [Browser End-to-End Test Report](docs/END_TO_END_TEST_REPORT.md)
- [Team Contributions & Git Guidelines](docs/TEAM_CONTRIBUTIONS.md)
- [Production Deployment Guide & Report](docs/PRODUCTION_DEPLOYMENT_REPORT.md)
- [Final Acceptance & Handover](docs/RELIEFLINK_FINAL_HANDOVER.md)
