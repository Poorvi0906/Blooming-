# Viva & Presentation Preparation Guide — Bloomingಬಾಲ್ಯ

## 1. Elevator Pitch (30 Seconds)
**Bloomingಬಾಲ್ಯ** (*Every Child. Every Milestone. Every Bloom.*) is a MERN-stack Preschool Management and Child Development Analytics platform. Unlike basic attendance or student-record apps, its core innovation is the workflow **Activity → Observation → Analysis → Progress**, turning everyday classroom activities and structured teacher observations (on a 1–4 educational rubric) into clear, non-clinical developmental insights for teachers and parents.

---

## 2. Common Viva Questions & Crisp Answers

1. **What are the three user roles and how are permissions enforced?**
   - `Admin` manages students, teachers, classes, activity catalogue, and announcements, and views preschool-level analytics.
   - `Teacher` accesses only assigned classes to mark attendance, log activity sessions, and record observations.
   - `Parent` views only their linked children's profiles, attendance, activities, feedback, and progress charts.
   - Enforced on the backend via `protect` (JWT), `authorizeRoles(...)` (role check), and `accessControl.js` (record-level ownership check).

2. **How does JWT authentication work in this project?**
   - On `POST /api/auth/login`, the backend verifies the password against `passwordHash` using `bcryptjs` and signs a JWT containing `{ id, role }`. The React app stores it and an Axios request interceptor attaches `Authorization: Bearer <token>` to every API call.

3. **Why did you store `passwordHash` with `select: false` in `User.js`?**
   - So Mongoose never accidentally includes password hashes in `GET` responses unless explicitly requested during login with `.select('+passwordHash')`.

4. **How do you prevent duplicate daily attendance for the same class?**
   - `Attendance.js` defines a compound unique index `{ classId: 1, date: 1 }`, and `markAttendance` uses `findOneAndUpdate(..., { upsert: true })` so re-saving updates the same day's sheet cleanly.

5. **How does the Child Development Analytics engine avoid misleading numbers?**
   - `analyticsService.js` computes averages strictly from recorded `Observation` documents across the 6 areas (*Communication, Creativity, Social participation, Motor skills, Problem-solving, Independence*). Areas with `0` observations return `averageLevel: null` (*"Not yet observed"*) rather than `0`.

6. **How do React Hooks (`useState`, `useEffect`, `useContext`) work in the frontend?**
   - `useState` manages controlled form inputs, loading/error states, and fetched lists; `useEffect` fetches data when a component mounts or a filter/selected child changes; `useContext` (`useAuth`) shares the logged-in user across all routes.

7. **How does `ProtectedRoute` protect role dashboards?**
   - It checks `AuthContext`: unauthenticated users redirect to `/login`, and users whose role isn't in `allowedRoles` redirect to `/unauthorized`.

8. **Why do we separate `backend/.env` and `.env.example`?**
   - `.env.example` documents required variable names safely in Git, while `.env` (ignored by `.gitignore`) keeps real `MONGO_URI` and `JWT_SECRET` credentials private.

9. **How does deployment work across Vercel, Render, and MongoDB Atlas?**
   - MongoDB Atlas hosts the database, Render runs the Node/Express backend (`backend/`), and Vercel serves the Vite/React SPA (`frontend/`) with `vercel.json` handling React Router SPA rewrites.

10. **What is the difference between `401` and `403` HTTP status codes?**
    - `401 Unauthorized` means missing or invalid authentication (no valid JWT). `403 Forbidden` means authenticated, but lacking permission for that role or specific child/class record.
