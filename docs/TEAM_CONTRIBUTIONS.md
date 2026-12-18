# ReliefLink — Team Contributions & GitHub Synchronization

> **Policy:** Every entry below reflects **actual recorded Git commit history** on `https://github.com/pavanithutaram055/ReliefLink` (`main` branch). No commits or contributions have been fabricated.

## 1. Recorded Repository Contributors (`git log` on `main`)

| Contributor Name | Git Email | Actual Module(s) | Actual Work Completed | Related Commits | Pull Request | Verification Status |
|---|---|---|---|---|---|---|
| **Pavani Thutaram** | `pavanithutaram055@gmail.com` | Backend Architecture, Entities, DTOs, ER Diagram, Configuration | Initial repository setup, ER diagram (`docs/ER_Diagram.md`), Spring Boot backend scaffolding, MySQL entity models, request/response DTO packages, secret masking in `application.properties` | `e30aee8`, `80fbf6a`, `02e41c2`, `6bc9d41`, `402a48f`, `023cd04`, `b5f45b0`, `0ca03ca` | Direct commits on `main` | Verified in `git log` |
| **Lalitha** | `yenugulalitha21@gmail.com` | Frontend (React + Vite), Controllers & Auth Integration | Complete 5-role React frontend UI, Axios contracts, auth flows, backend controller classes, branch merges | `9a2b32c`, `ce7be84`, `f8672c9`, `84ed512`, `328c7b8` | Direct commits on `main` | Verified in `git log` |
| **SkArshiya** | `skarshiya847@gmail.com` | MySQL Database Schema & Repository Layer | Authored 24-table MySQL schema (`database/schema.sql`) and JPA repository interfaces (`backend/.../repository/`) | `d5ee1a2`, `cd56641` | Direct commits on `main` | Verified in `git log` |
| **Shaistha Firdouse** | `shaisthafirdouse411@gmail.com` | Backend Exception Handling | Implemented centralized exception package (`GlobalExceptionHandler`, `BadRequestException`, `ResourceNotFoundException`) | `5c9b439`, `b506de0` | Direct commits on `main` | Verified in `git log` |

---

## 2. GitHub Contribution Graph Requirements

For every team member's actual work to appear accurately on their personal GitHub contribution graph:
1. **Verified Email Match:** Each contributor's local Git `user.email` (`git config user.email`) must match a verified email address attached to their own GitHub account.
2. **Default Branch Merge:** Commits count on the contribution graph only once merged into the repository's default branch (`main`) or made via a Pull Request merged into `main`.
3. **Individual Accounts & Feature Branches:** Each member should commit and open PRs from their own feature branch (`feat/<module>-<name>`) using their own GitHub account, avoiding shared credentials or rewriting history (`git push --force`).
4. **Repository Access:** Each member must be an added collaborator on `pavanithutaram055/ReliefLink` (or contribute via fork + PR).

---

## 3. GitHub Synchronization Readiness Status

- **Current Local Branch:** `main` (base commit `b506de0` — preserved intact; zero history rewritten).
- **`.gitignore` Updated:** Excludes `*.zip`, `frontend/.env*` (keeping `.env.example` & `.env.production.example`), `backend/src/main/resources/application-local.properties`, `backend/uploads/`, `node_modules/`, and `backend/target/`.
- **Safe Example Configs Added:** `backend/src/main/resources/application.properties.example`, `frontend/.env.example`, `frontend/.env.production.example`.
- **Pending User Approval:** No commits or `git push` have been executed automatically. After your review, we will remove/exclude temporary untracked files (`zipfile.zip`, `GenerateSecret.java`), organize logical commits, and push only with your explicit approval.
