# Test Cases & Actual Results — Bloomingಬಾಲ್ಯ

## 1. Automated Verification Results (Observed)

| ID | Category | Test Case | Expected | Actual Result | Status |
| :---: | :--- | :--- | :--- | :--- | :---: |
| TC-01 | Health | `GET /api/health` | `200 OK` JSON | `{"success":true,"project":"Bloomingಬಾಲ್ಯ",...}` | **PASS** |
| TC-02 | Error Handling | `GET /api/unknown` | `404` JSON | `{"success":false,"message":"Route not found: /api/unknown"}` | **PASS** |
| TC-03 | Validation | `POST /api/auth/login` with invalid email & empty password | `400` Validation details | `400` with `["email: Valid email is required","password: Password is required"]` | **PASS** |
| TC-04 | Auth Guard | Unauthenticated `GET` across all 10 modules (`/api/auth/me`, `/users`, `/classes`, `/students`, `/attendance`, `/activities`, `/activity-sessions`, `/observations`, `/analytics/overview`, `/announcements`) | `401` on all 10 | All 10 returned `HTTP 401` | **PASS** |
| TC-05 | RBAC | `authorizeRoles` for `parent` & `teacher` on `admin` route vs allowed roles | `403` / `200` | `parentOnAdmin: 403`, `teacherOnAdmin: 403`, `teacherOnTeacher: 200`, `adminOnAdmin: 200` | **PASS** |
| TC-06 | Security | `User.hashPassword` + `comparePassword` + `jwt.sign/verify` | Match = `true`, decoded role = `admin` | `{ hashOk: true, decodedRole: 'admin' }` | **PASS** |
| TC-07 | Schemas | Mongoose `validateSync()` on `User`, `Class`, `Student`, `Attendance`, `Activity`, `ActivitySession`, `Observation`, `Announcement` | Required & enum errors triggered | All 8 models flagged expected missing/invalid fields | **PASS** |
| TC-08 | Analytics | `summarizeAreas()` with 2 areas observed and 4 unobserved | Observed = exact mean; unobserved = `null` (never `0`) | `Communication: 3.5 (2)`, `Creativity: 4 (1)`, remaining 4 = `null (0)` | **PASS** |
| TC-09 | Frontend Build | `npm --prefix frontend run build` (`vite build`) | Clean bundle with 0 errors | Passed in `3.68s` (`713 modules transformed`) | **PASS** |

## 2. Live Database & Deployment Integration Tests (To Run with `backend/.env` & Phase 10)
- [ ] Run `node backend/src/seed/seedData.js` against MongoDB Atlas.
- [ ] Import `docs/BloomingBalya.postman_collection.json` into Postman / Thunder Client and verify live login + CRUD + parent record isolation.
- [ ] Verify responsive UI in Chrome DevTools (`375px`, `768px`, `1280px`) against live seeded data.
