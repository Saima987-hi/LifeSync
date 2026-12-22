# LifeSync – Personal Life Management & Growth System

CS-300 Full Stack Web Development Lab semester project (MERN).

## Features
- Register, login, logout with bcrypt password hashing and JWT protected APIs
- Dashboard with progress from MongoDB
- Personal, Academic, Career, Health, Religious and Goals modules (CRUD)
- AI Life Planner (Gemini API, key kept in the backend)
- Settings: profile, photo, password, module switches, data export
- Light and dark mode

## Tech Stack
React (Vite), React Router, Context API, Axios, Bootstrap 5, Node.js, Express, MongoDB, Mongoose

## Setup
1. Start MongoDB.
2. Create `backend/.env`:

       PORT=5000
       MONGO_URI=mongodb://127.0.0.1:27017/lifesync
       JWT_SECRET=your_long_random_secret
       GEMINI_API_KEY=your_key
       GEMINI_MODEL=gemini-3.8-flash

3. Create `frontend/.env`:

       VITE_API_URL=http://localhost:5000/api

4. Backend: `cd backend`, `npm install`, `npm run dev`
5. Frontend: `cd frontend`, `npm install`, `npm run dev`, then open http://localhost:5173

## Data Flow
React component → Axios → Express route → Mongoose model → MongoDB → JSON → React UI

## Manual Test Checklist
- [ ] Register, then login; duplicate email is rejected
- [ ] Wrong password is rejected; logout works
- [ ] Opening a page without login redirects to login
- [ ] Add, edit and delete a record in every module
- [ ] Records remain after page refresh and server restart
- [ ] A second account cannot see the first account's records
- [ ] AI shows a friendly error if the service is unavailable

## Known Limitations
- Token is kept in sessionStorage (readable by scripts if the site had an XSS flaw)
- No rate limiting or automated tests yet
- Two-factor authentication and account deletion are not implemented
