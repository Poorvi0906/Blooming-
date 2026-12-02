# FINAL PROJECT REPORT

## **Bloomingಬಾಲ್ಯ**
### *Every Child. Every Milestone. Every Bloom.*

**Course:** Full Stack Development (CS3303)  
**Programme:** B.C.A. (Hons.) CSE — Semester V  
**Institution:** School of Computer Science and Engineering (SoCSE), RV University  
**Live Application:** https://bloomingbalya.vercel.app  
**Backend API:** https://bloomingbalya.onrender.com  
**GitHub Repository:** https://github.com/Poorvi0906/Blooming-.git  

---

## ABSTRACT

**Bloomingಬಾಲ್ಯ** is a full-stack MERN (MongoDB, Express.js, React.js, Node.js) web application designed for **Preschool Management and Child Development Analytics**. Unlike conventional preschool portals that focus solely on administrative record-keeping or attendance, Bloomingಬಾಲ್ಯ centres on the educational workflow **Activity → Observation → Analysis → Progress**. Teachers conduct classroom activities mapped to six developmental areas (*Communication, Creativity, Social participation, Motor skills, Problem-solving, and Independence*), record structured observations using a transparent 1–4 educational rubric, and generate real-data visual analytics. Parents access a secure, child-isolated portal to view attendance, classroom activities, teacher feedback, developmental progress trends, submit daily home behaviour notes, and communicate with class teachers via a dedicated class chat room. The system is secured with JWT authentication, `bcryptjs` password hashing, and role- and record-level authorization, and is publicly deployed using **Vercel** (frontend), **Render** (backend), and **MongoDB Atlas** (database).

---

## CHAPTER 1: INTRODUCTION

### 1.1 Project Identity
- **Project Name:** Bloomingಬಾಲ್ಯ
- **Tagline:** *Every Child. Every Milestone. Every Bloom.*
- **Domain:** Preschool Management and Child Development Analytics

### 1.2 Problem Statement
Preschools conduct daily activities that nurture early childhood growth, yet participation and developmental observations are frequently recorded on paper or communicated informally. This causes fragmented teacher records, limited visibility for parents into everyday learning, difficulty tracking progress across developmental domains over time, and inconsistent teacher–parent communication.

### 1.3 Objectives
1. Centralize preschool administration (students, teachers, classes, attendance, and announcements).
2. Connect classroom activities with structured teacher observations across six developmental areas.
3. Transform recorded observations into understandable, non-clinical educational analytics and progress trends.
4. Provide a dedicated Parent portal with child-level privacy, daily home behaviour feedback, and a class teacher–parent chat room.
5. Demonstrate full-stack engineering, security, testing, and cloud deployment aligned with CS3303.

### 1.4 Target Users
- **Admin:** Manages students, teachers, parents, classes, activity catalogue, announcements, and preschool-wide analytics.
- **Teacher:** Accesses assigned classes, marks daily attendance, logs classroom activity sessions, records 1–4 observations, views class-wide student support graphs, reads parent daily notes, and chats with class parents.
- **Parent:** Views linked child profiles, attendance history, classroom activities, teacher feedback, developmental charts, submits daily home behaviour notes, and participates in the class chat room.

---

## CHAPTER 2: BACKGROUND

### 2.1 Domain Context
Early childhood education relies on continuous qualitative and observational understanding rather than competitive grading. Therefore, Bloomingಬಾಲ್ಯ enforces **educational progress monitoring**: insights are strictly derived from recorded observations, unobserved areas are displayed as *"Not yet observed"* rather than `0`, and no medical diagnoses or child rankings are produced.

### 2.2 Technology Stack Rationale (MERN)
- **Frontend (`React.js` + `Vite` + `React Router` + `Recharts`):** Component-based UI with hooks (`useState`, `useEffect`, `useContext`), controlled forms, responsive CSS Grid/Flexbox layouts, and interactive SVG charts.
- **Backend (`Node.js` + `Express.js`):** Modular RESTful APIs with middleware for JWT verification, role/record authorization, `express-validator` input validation, and centralized error handling.
- **Database (`MongoDB Atlas` + `Mongoose`):** Flexible document modelling with schema validation, compound indexes, `ObjectId` references, and server-side aggregation.
- **Deployment (`Vercel` + `Render` + `MongoDB Atlas`):** GitHub-connected CI/CD workflow with environment variable isolation.

---

## CHAPTER 3: METHODOLOGY

### 3.1 Central Workflow
```text
1. Activity (Classroom session mapped to developmental areas)
      ↓
2. Observation (Teacher records 1–4 rubric levels + qualitative feedback)
      ↓
3. Analysis (Backend computes area averages, counts & date-wise trends)
      ↓
4. Progress (Visual dashboards for Teachers, Parents & Admins)
```

### 3.2 Educational Observation Rubric (1–4 Scale)
| Level | Label | Description |
| :---: | :--- | :--- |
| **1** | **Emerging** | Needs guidance and encouragement to participate or try the skill. |
| **2** | **Developing** | Participates with occasional support; showing growing familiarity. |
| **3** | **Confident** | Demonstrates the skill consistently and comfortably in classroom activities. |
| **4** | **Flourishing** | Demonstrates strong initiative, consistency, and independent engagement. |

### 3.3 System Architecture
```mermaid
flowchart LR
    U["Users: Admin / Teacher / Parent"] -->|HTTPS + JWT| FE["React.js + Vite SPA (Vercel)"]
    FE -->|REST API /api/*| BE["Node.js + Express.js API (Render)"]
    BE -->|Auth & RBAC Middleware| CTRL["Controllers & Analytics Service"]
    CTRL -->|Mongoose ODM| DB[("MongoDB Atlas")]
```

### 3.4 Database Schema & Relationships
Ten Mongoose models power the platform: `User`, `Class`, `Student`, `Attendance`, `Activity`, `ActivitySession`, `Observation`, `Announcement`, `ParentFeedback`, and `ChatMessage`.
- `Attendance` enforces a compound unique index `(classId, date)` so daily sheets upsert cleanly without duplicates.
- `Observation` indexes `(studentId, date)` for fast chronological trend queries.
- Bidirectional references between `Class.teachers` and `User.assignedClasses` are synchronized on updates.

### 3.5 Security & Privacy Architecture
- Passwords hashed with `bcryptjs` (`passwordHash` marked `select: false` in `User.js`).
- Stateless JWT authentication (`protect` middleware) + role guard (`authorizeRoles`) + record-level ownership checks (`accessControl.js`: `canAccessClass`, `canAccessStudent`, `canAccessClassChat`).
- Environment secrets isolated in `.env` (excluded via `.gitignore`) and CORS restricted to `CLIENT_URL`.

---

## CHAPTER 4: IMPLEMENTATION

### 4.1 Core & Extended Modules Implemented
1. **Authentication & RBAC (`authController.js`, `authMiddleware.js`, `roleMiddleware.js`):** Login, current-user session restore (`/api/auth/me`), and role-protected React routes (`ProtectedRoute.jsx`).
2. **Student Management (`studentController.js`, `StudentsPage.jsx`):** Registration, search/class/status filters, class assignment, parent linking, and active/inactive toggling.
3. **Teacher & Parent Account Management (`userController.js`, `TeachersPage.jsx`):** Account creation, class assignment, and status management.
4. **Class Management (`classController.js`, `ClassesPage.jsx`):** Class CRUD with capacity and active student count aggregation.
5. **Attendance Management (`attendanceController.js`, `AttendancePage.jsx`, `ChildAttendancePage.jsx`):** Daily class attendance upsert (`present`, `absent`, `late`) and student attendance rate calculation.
6. **Activity Catalogue & Sessions (`activityController.js`, `ActivitiesCataloguePage.jsx`, `ActivitySessionsPage.jsx`):** Activity catalogue mapped to the 6 developmental areas and classroom session logging.
7. **Observations & Feedback (`observationController.js`, `ObservationsPage.jsx`):** Activity-linked 1–4 rubric scoring and teacher feedback, plus **Parent Daily Behaviour Feedback** (`ParentFeedback.js`, `ParentFeedbackPage.jsx`, `ParentNotesPage.jsx`).
8. **Child Development Analytics (`analyticsService.js`, `AnalyticsCharts.jsx`, `ClassProgressPage.jsx`):** Individual 6-area breakdown, historical trend line chart, activity category chart, and **Class-Wide Student Support Overview** bar chart highlighting students needing extra focus (`averageLevel < 2.5` or any area `<= 2.5`).
9. **Parent Dashboard (`ParentDashboard.jsx`, `ChildProgressPage.jsx`, `ChildActivitiesPage.jsx`):** Multi-child switcher, attendance summary, classroom activities, feedback, and progress charts.
10. **Announcements & Class Chat Room (`announcementController.js`, `AnnouncementsPage.jsx`, `chatController.js`, `ChatRoomPage.jsx`):** Role-targeted announcements and class-scoped Teacher ↔ Parent chat room with 5-second polling.

### 4.2 Deployment Workflow
- **Database:** MongoDB Atlas M0 cluster (`bloomingbalya`), seeded with 15 fictional students across `Nursery A` (8) and `LKG B` (7) via `backend/src/seed/seedData.js`.
- **Backend:** Deployed on Render (`backend/` root, `npm install`, `npm start`) at `https://bloomingbalya.onrender.com`.
- **Frontend:** Deployed on Vercel (`frontend/` root, `npm run build`, `dist/` output, SPA rewrites via `vercel.json`) at `https://bloomingbalya.vercel.app`.

---

## CHAPTER 5: RESULTS

### 5.1 Verified Functional & Security Test Results
- **Health Endpoint (`GET /api/health`):** Verified `200 OK` locally and on live Render + Atlas (`{"success":true,"project":"Bloomingಬಾಲ್ಯ","environment":"production","databaseStatus":"connected"}`).
- **Authentication & Validation:** Invalid login payloads return `400` with `express-validator` details; all protected routes across all modules return `401` when unauthenticated.
- **RBAC Enforcement:** `authorizeRoles` verified `403` for `parent` and `teacher` on `admin` endpoints and `200` for permitted roles.
- **Analytics Integrity:** `summarizeAreas()` verified exact arithmetic means for observed areas and `null` (never `0`) for unobserved areas.
- **Frontend Production Build:** `vite build` compiled cleanly (`716 modules transformed`).
- **Version Control:** Repository hosted at `https://github.com/Poorvi0906/Blooming-.git` with 19+ meaningful milestone commits on `main`.

---

## CHAPTER 6: INFERENCES

1. **Separating Observation from Clinical Scoring:** Keeping missing observations as `null` prevents artificial score drops and ensures teachers and parents interpret charts as supportive educational insights rather than grades.
2. **Record-Level Authorization is Essential:** Role checks alone are insufficient in multi-tenant school apps; `accessControl.js` ensures parents only access their linked children and teachers only access their assigned classes.
3. **Bidirectional Communication Improves Engagement:** Adding parent daily home-behaviour notes and a class chat room complements one-way teacher observations with a two-way feedback loop.

---

## CHAPTER 7: IMPRESSION REPORT

### 7.1 Usability & UI/UX Impressions
- The warm preschool-inspired colour palette (`#fdfaf5` background, `#2f7d6b` teal primary, `#e89b3c` amber accent) and responsive CSS Grid dashboard shell adapt cleanly across desktop and mobile viewports.
- Controlled forms, loading indicators, empty states, and clear error banners make every workflow predictable for non-technical preschool staff and parents.

### 7.2 Practical Limitations Observed
- **Render Free-Tier Cold Start:** After 15 minutes of inactivity, the first API request takes ~30–50 seconds to wake the backend container.
- **Polling Chat vs. WebSockets:** The Class Chat Room uses 5-second REST polling for simplicity and reliability on free hosting; real-time push requires WebSockets (e.g., Socket.io).

---

## CHAPTER 8: CONCLUSION & FUTURE WORK

### 8.1 Conclusion
**Bloomingಬಾಲ್ಯ** successfully delivers a complete, secure, and publicly deployed MERN-stack Preschool Management and Child Development Analytics platform satisfying all 10 required modules and CS3303 course outcomes. By linking classroom activities to structured 1–4 observations and real-data visualizations, it provides meaningful educational transparency for Admins, Teachers, and Parents.

### 8.2 Future Enhancements
1. Real-time WebSocket notifications and instant chat updates via Socket.io.
2. Dedicated mobile application (React Native) for quick classroom observation entry.
3. Multi-branch preschool support and exportable PDF term progress reports.
4. Automated email/push alerts for attendance and new teacher feedback.

---

## REFERENCES

1. Freeman, E., Robson, E., Sierra, K., & Bates, B. *Head First JavaScript Programming* (2nd ed.). O'Reilly Media, 2024.
2. Wieruch, R. *The Road to React: The One with Hooks*. 2022.
3. Duckett, J. *HTML and CSS: Design and Build Websites*. John Wiley & Sons, 2022.
4. React Documentation — https://react.dev/learn
5. Express.js Documentation — https://expressjs.com/
6. MongoDB & Mongoose Documentation — https://www.mongodb.com/docs/ & https://mongoosejs.com/docs/
7. Render & Vercel Documentation — https://render.com/docs & https://vercel.com/docs

---

## APPENDICES

### APPENDIX 1: PROJECT OUTCOMES (CS3303 ALIGNMENT)

| Course Outcome | Description | Evidence in Bloomingಬಾಲ್ಯ |
| :---: | :--- | :--- |
| **CO1** | Design and implement responsive, interactive frontend applications using HTML, CSS, JavaScript, and React | `frontend/src/index.css`, `DashboardLayout.jsx`, `ProtectedRoute.jsx`, Role Dashboards, Recharts |
| **CO2** | Develop and analyze backend systems and RESTful APIs using Node.js and Express | `backend/src/app.js`, controllers, routes, JWT + RBAC middleware, `errorMiddleware.js` |
| **CO3** | Design, implement, and validate MongoDB databases using schema modelling | 10 Mongoose schemas, compound indexes, `populate()`, `analyticsService.js` |
| **CO4** | Integrate, debug, and deploy complete full-stack applications using modern tools | Axios interceptor, Postman collection, GitHub (`19+` commits), Render + Vercel + Atlas |

*Note on SEE Rubric:* Table-5 of the CS3303 Lesson Plan references *React Native* in the Viva-Voce row while Modules 1–5 and CO1 specify *React.js* web development; this project follows the approved React.js MERN stack and flags the wording for faculty clarification.

---

### APPENDIX 2: PLATFORM SCREENSHOTS

*(Insert captured screenshots from the live deployment before final submission/printing:)*

1. **Figure A1:** Landing Page & Live Backend Connection (`https://bloomingbalya.vercel.app`)
2. **Figure A2:** Role-Based Login Portal (`/login`)
3. **Figure A3:** Admin Dashboard — Preschool Overview & 6-Area Chart (`/admin`)
4. **Figure A4:** Admin Student & Class Management (`/admin/students`, `/admin/classes`)
5. **Figure A5:** Teacher Daily Attendance & Activity Sessions (`/teacher/attendance`, `/teacher/sessions`)
6. **Figure A6:** Teacher Structured Observation Rubric Form (`/teacher/observations`)
7. **Figure A7:** Teacher Class-Wide Student Support Overview Graph (`/teacher/progress`)
8. **Figure A8:** Parent Dashboard, Progress Charts & Daily Behaviour Feedback (`/parent`, `/parent/progress`, `/parent/daily-feedback`)
9. **Figure A9:** Class Teacher ↔ Parent Chat Room (`/teacher/chat`, `/parent/chat`)
10. **Figure A10:** Postman API Testing & Render/Vercel/Atlas Deployment Dashboards
