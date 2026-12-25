# FitZone – Gym Membership & Management System

FitZone is a premium fullstack MERN application for managing a modern gym. It provides secure membership subscriptions, trainer bookings, trainer schedule configurations, and statistical dashboards for administrators. 

The application features a sleek dark mode design built entirely using Vanilla CSS, complete with glassmorphic cards, glowing borders, custom hover animations, and fully responsive layouts.

---

## ⚡ Quick Start

You can run both the frontend and backend simultaneously using a single command:

1. **Install all dependencies** (run in the root project folder):
   ```bash
   npm run install-all
   ```
2. **Start the development servers**:
   ```bash
   npm run dev
   ```
   *This command runs the Express backend on `http://localhost:5000` and the React/Vite frontend on `http://localhost:5173` (or similar).*

---

## 🔑 Test Accounts
The database will automatically seed with default membership plans, trainers, and test accounts when started. You can use these credentials to explore the different dashboards:

| Role | Email | Password |
|---|---|---|
| **Admin Dashboard** | `admin@fitzone.com` | `adminpassword` |
| **Trainer Dashboard** | `john@fitzone.com` | `trainerpassword` |
| **Member Dashboard** | `alice@fitzone.com` | `memberpassword` |

---

## 📁 Project Structure

```text
fitzone_gym_management/
├── backend/
│   ├── config/            # DB configuration (MongoDB + local JSON fallback)
│   ├── data/              # Storage directory for local JSON database
│   ├── middleware/        # JWT auth, validator, global error handler
│   ├── models/            # Schema declarations
│   ├── routes/            # API endpoints (auth, members, trainers, bookings, etc.)
│   ├── server.js          # Express server entry point & DB seeder
│   └── package.json       # Backend configuration
├── frontend/
│   ├── public/            # Static assets (including generated hero banner)
│   ├── src/
│   │   ├── components/    # Reusable components (Navbar, BookingCalendar, etc.)
│   │   ├── context/       # Auth state management
│   │   ├── pages/         # Home landing page & role dashboards
│   │   ├── App.jsx        # Routing configuration
│   │   ├── index.css      # Core Vanilla CSS design system variables & styles
│   │   └── main.jsx       # Entry point
│   ├── index.html         # HTML template with SEO tags
│   └── package.json       # Frontend configuration
├── package.json           # Root project script orchestrator
└── README.md              # Project documentation
```

---

## 🛡️ Database Hybrid Layer
FitZone is designed to run instantly out-of-the-box:
- **MongoDB Mode**: If a `MONGODB_URI` environment variable is defined in `backend/.env`, the system connects to your MongoDB server using Mongoose.
- **Local Fallback Mode**: If no MongoDB connection is found, the backend automatically activates a local, file-based database fallback that stores data in JSON files inside `backend/data/`. All database relationships, bookings, and updates remain persistent and functional.
