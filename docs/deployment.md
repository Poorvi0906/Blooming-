# Deployment Guide — Bloomingಬಾಲ್ಯ (MongoDB Atlas + Render + Vercel)

## 1. MongoDB Atlas Setup (Database)
1. Log in to [MongoDB Atlas](https://www.mongodb.com/atlas) and create a free **M0** cluster.
2. Under **Database Access**, create a database user with **Read and write to any database** permissions and save the username/password.
3. Under **Network Access**, add `0.0.0.0/0` (Allow Access from Anywhere) so Render's dynamic IPs can connect.
4. Click **Connect → Drivers** and copy your connection string:
   ```text
   mongodb+srv://<username>:<password>@<cluster>.mongodb.net/bloomingbalya?retryWrites=true&w=majority
   ```
5. To seed demo data from your local machine:
   - Copy `backend/.env.example` to `backend/.env` and fill in `MONGO_URI` and `JWT_SECRET`.
   - Run:
     ```bash
     node backend/src/seed/seedData.js
     ```

---

## 2. GitHub Repository Setup
1. Create a new repository on GitHub (e.g., `bloomingbalya-mern`).
2. Link and push your local `main` branch:
   ```bash
   git remote add origin https://github.com/<your-username>/bloomingbalya-mern.git
   git push -u origin main
   ```
3. Verify `.env` and `node_modules/` are **not** present on GitHub (protected by `.gitignore`).

---

## 3. Render Deployment (Backend API)
1. Log in to [Render](https://render.com) → **New + → Web Service**.
2. Connect your GitHub repository.
3. Configure:
   - **Root Directory:** `backend`
   - **Runtime:** Node
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
4. Add **Environment Variables**:
   - `NODE_ENV` = `production`
   - `MONGO_URI` = `<your MongoDB Atlas connection string>`
   - `JWT_SECRET` = `<long random secret string>`
   - `JWT_EXPIRES_IN` = `7d`
   - `CLIENT_URL` = `https://<your-vercel-app>.vercel.app`
5. Deploy and verify `https://<your-render-service>.onrender.com/api/health` returns `200 OK` with `"databaseStatus": "connected"`.

---

## 4. Vercel Deployment (Frontend SPA)
1. Log in to [Vercel](https://vercel.com) → **Add New → Project**.
2. Import your GitHub repository.
3. Configure:
   - **Root Directory:** `frontend`
   - **Framework Preset:** Vite
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
4. Add **Environment Variable**:
   - `VITE_API_BASE_URL` = `https://<your-render-service>.onrender.com/api`
5. Deploy! `frontend/vercel.json` automatically handles React Router SPA rewrites.

---

## 5. CI/CD Workflow & Post-Deploy Verification
- Both Render and Vercel auto-deploy whenever you push to `main` on GitHub.
- After deploying, open your Vercel URL, sign in with the seeded Admin/Teacher/Parent accounts, and verify all 10 modules end-to-end.
