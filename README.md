# ParkSmart: smart parking system
React (frontend), Node + Express (backend), MongoDB, Python ALPR (plate recognition).

## Folders
    smart-parking/
    ├── backend/      server.js, routes.js, models.js, package.json, .env.example
    ├── ml-service/   app.py, requirements.txt
    └── frontend/     index.html, vite.config.js, vercel.json, package.json, .env.example
        └── src/      main.jsx, api.js, styles.css
            ├── components/  Header.jsx, Footer.jsx
            └── pages/       Public.jsx, Login.jsx, Admin.jsx, Manager.jsx, User.jsx

## Run locally (Node 20+, Python 3.10-3.12, MongoDB or an Atlas URI)
1. Unzip, or create the folders above and paste each file at its path.
2. Terminal 1: `cd backend`, `cp .env.example .env`, edit it, `npm install`, `npm run dev`
3. Terminal 2: `cd ml-service`, `python -m venv venv`, `source venv/bin/activate` (Windows: `venv\Scripts\activate`), `pip install -r requirements.txt`, `uvicorn app:app --port 8000`
4. Terminal 3: `cd frontend`, `cp .env.example .env`, `npm install`, `npm run dev`
5. Open http://localhost:5173

## First use
Log in as admin (from backend/.env) and add a manager with latitude and longitude. Register a user, buy points, book.
Log in as the manager, upload a plate photo (or type the number), check entry, then check exit.

## Push to GitHub
    git init
    git add .
    git commit -m "Smart parking system"
    git branch -M main
    git remote add origin https://github.com/YOUR_NAME/smart-parking.git
    git push -u origin main

## Deploy
1. MongoDB Atlas: create a free cluster and database user, allow your host's IP, copy the URI.
2. ML service (Render or a VPS): root `ml-service`, build `pip install -r requirements.txt`,
   start `uvicorn app:app --host 0.0.0.0 --port $PORT`. It may need more RAM than a free tier gives.
3. Backend (Render web service): root `backend`, build `npm install`, start `npm start`, add the .env values
   (ML_URL = ML service URL, CLIENT_URL = frontend URL with no trailing slash).
4. Frontend (Vercel): root `frontend`, set VITE_API_URL=https://YOUR-API/api.

## Before real use
- Set DEMO_PAYMENTS=false and add a gateway (e.g. Razorpay) with server-side signature verification.
  Demo mode gives points without payment.
- Keep the ML service private or protect it with a secret.
- Add login rate limiting.
- Connect the gate barrier hardware to the entry/exit response.
