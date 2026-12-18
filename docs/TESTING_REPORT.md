# ReliefLink — Consolidated Testing Report

**Date:** 2026-12-18  
**Environment:** Local Full-Stack (`http://localhost:5173` + `http://localhost:8080/api` + Local MySQL 8.0 + Live MongoDB Atlas)

## Test Suite Summary

| Test Layer | Tool / Command | Scope | Executed | Passed | Failed | Report Link |
|---|---|---|---:|---:|---:|---|
| Backend Build & JPA/Mongo Integration | `.\mvnw.cmd test` | 140 Java classes, Hibernate `ddl-auto=validate` across 24 MySQL tables, MongoDB Atlas ping | 1 | **1** | 0 | Surefire (`BUILD SUCCESS`) |
| Frontend Static Lint | `npm run lint` (`oxlint`) | 104 JS/JSX files, 104 rules | 104 files | **104** | 0 | 0 errors, 5 non-blocking warnings |
| Frontend Production Bundle | `npm run build` (`vite build`) | 3,036 modules | 1 build | **1** | 0 | `dist/` built in 4.64 s |
| Automated REST API Suite | Newman (`ReliefLink_API_Collection.json`) | 14 folders (Auth, Users, Partners, Needs, Offers, Allocations, Dispatch, Delivery, Reports, Negative/Security) | 58 req / 86 assertions | **58 / 86** | 0 | [`POSTMAN_TEST_REPORT.md`](./POSTMAN_TEST_REPORT.md) |
| Concurrent Allocation Stress Test | Node.js parallel `Promise.all` (5 simultaneous requests) | Pessimistic row-lock verification against 50-unit offer | 5 concurrent req | **5** (2x201, 3x409) | 0 | [`POSTMAN_TEST_REPORT.md`](./POSTMAN_TEST_REPORT.md) |
| Live Browser End-to-End Testing | Headless/Live Browser on `http://localhost:5173` | Landing, Registration, Admin, Coordinator, NGO, Volunteer, Citizen, F5 reload, Logout | 7 workflows | **7** | 0 | [`END_TO_END_TEST_REPORT.md`](./END_TO_END_TEST_REPORT.md) |
| Live Production Cloud Testing | Pending deployment | Requires user approval to push to GitHub & configure Render/MySQL | 0 | 0 | 0 | **NOT TESTED** (see [`PRODUCTION_DEPLOYMENT_REPORT.md`](./PRODUCTION_DEPLOYMENT_REPORT.md)) |
