# ReliefLink — Production Deployment Readiness & Report (Phase 12)

**Status:** **PREPARED & READY FOR CLOUD DEPLOYMENT (Awaiting User Approval & Cloud Account Credentials)**  
**Local Production Build Verification:** **PASS** (Frontend `vite build` + Backend Spring Boot JAR build verified)

---

## 1. Verified Hosting Architecture

| Component | Recommended Provider | Pricing / Capabilities Verified | Config Artifact |
|---|---|---|---|
| **Frontend (React + Vite SPA)** | **Render Static Site** | Free tier available; supports `npm ci && npm run build`, publish `dist/`, custom SPA rewrite (`/* -> /index.html`). | [`render.yaml`](../render.yaml), [`frontend/public/_redirects`](../frontend/public/_redirects) |
| **Backend (Spring Boot 4.2 / Java 17)** | **Render Web Service (Docker)** | Docker runtime via multi-stage Eclipse Temurin JDK 17 build; native health check at `/api/health`; HTTPS included. | [`backend/Dockerfile`](../backend/Dockerfile), [`render.yaml`](../render.yaml) |
| **MySQL 8.0 Database** | **Aiven for MySQL** (Free Tier) or **TiDB Cloud Serverless** / **Railway MySQL** | **Important:** Render does **NOT** offer managed MySQL (only PostgreSQL/Redis). Use an external managed MySQL 8.0 provider, import `database/schema.sql` (preserving all 24 tables), and restrict network access. | [`database/schema.sql`](../database/schema.sql) |
| **MongoDB Database** | **MongoDB Atlas** *(Already Provisioned & Verified)* | Cluster `tripwise.5ofbc5k.mongodb.net` (AWS `AP_SOUTH_1`), database `relieflink` — live connectivity & auto-indexing verified. | `SPRING_DATA_MONGODB_URI` |

---

## 2. Production Environment Variables (Configure in Cloud Dashboard — Never Commit)

### Backend (`relieflink-backend` on Render)
- `SPRING_PROFILES_ACTIVE=prod`
- `SPRING_DATASOURCE_URL=jdbc:mysql://<HOST>:<PORT>/relieflink?useSSL=true&serverTimezone=UTC`
- `SPRING_DATASOURCE_USERNAME=<MYSQL_USER>`
- `SPRING_DATASOURCE_PASSWORD=<MYSQL_PASSWORD>`
- `SPRING_DATA_MONGODB_URI=mongodb+srv://<USER>:<PASSWORD>@tripwise.5ofbc5k.mongodb.net/relieflink?retryWrites=true&w=majority&appName=ReliefLink`
- `JWT_SECRET=<STRONG_256_BIT_SECRET>`
- `JWT_EXPIRATION=86400000`
- `FRONTEND_URL=https://<your-render-frontend>.onrender.com`

### Frontend (`relieflink-frontend` on Render)
- `VITE_API_BASE_URL=https://<your-render-backend>.onrender.com/api`
- `VITE_USE_MOCK_DATA=false`

---

## 3. Live Cloud Production Verification Checklist

Because cloud deployment requires your GitHub push approval and access to your Render & managed MySQL accounts, live cloud tests have **NOT** been executed yet:

| Check | Local Verification | Cloud Production Verification |
|---|---|---|
| Frontend Availability & SPA Fallback | **PASS** (`http://localhost:5173`) | **NOT TESTED** (pending Render deploy) |
| Backend Health (`/api/health`) | **PASS** (`mysql=UP, mongodb=UP`) | **NOT TESTED** (pending Render deploy) |
| Full Auth, RBAC, Allocation, Dispatch, Delivery & Reports | **PASS** (58/58 Newman + 7/7 E2E) | **NOT TESTED** (pending Render deploy) |
| CORS & Zero Localhost / Mock Data | **PASS** (`VITE_USE_MOCK_DATA=false`) | **NOT TESTED** (pending Render deploy) |
