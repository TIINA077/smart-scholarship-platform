# SmartScholar — Smart Scholarship Platform (Full Stack MERN)

A modern, responsive, and full-stack **Smart Scholarship Platform** built with **React.js, Tailwind CSS, Node.js, Express.js, and MongoDB (Mongoose)**. It connects students with verified local and international scholarship opportunities while providing an end-to-end digital application, document upload, status tracking, and administrative review system.

---

## Project Structure

```text
smart scholarship/
├── backend/
│   ├── config/          # MongoDB connection configuration (db.js)
│   ├── controllers/     # Business logic for auth, students, scholarships, applications, admin, notifications
│   ├── middleware/      # JWT auth, role authorization, Multer upload, validation, error handling
│   ├── models/          # Mongoose schemas (User, StudentProfile, Scholarship, Application, Notification, SavedScholarship, Category, ContactMessage)
│   ├── routes/          # Express REST API routes
│   ├── uploads/         # Securely stored uploaded documents (CVs, transcripts, certificates)
│   ├── utils/           # Token generator & realistic database seeder (seedData.js)
│   ├── .env.example     # Environment variable template
│   ├── package.json
│   └── server.js        # Express app entry point
│
├── frontend/
│   ├── src/
│   │   ├── assets/      # Brand SVG assets
│   │   ├── components/  # Reusable UI components & admin management modules
│   │   ├── context/     # AuthContext & ToastContext
│   │   ├── hooks/       # Custom hooks (useAuth)
│   │   ├── layouts/     # PublicLayout & DashboardLayout
│   │   ├── pages/       # Home, About, Scholarships, Details, Register, Login, Student Dashboard, Apply, My Applications, Contact, Admin Login & Dashboard
│   │   ├── services/    # Axios API client and endpoint wrappers
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   └── package.json
│
└── README.md
```

---

## Prerequisites

- **Node.js** v18+ (tested with v24)
- **npm** v9+
- **MongoDB** (Local MongoDB Community Server or MongoDB Atlas connection string)

---

## Database & Environment Configuration

### 1. Backend Environment (`backend/.env`)

Copy `backend/.env.example` to `backend/.env` and customize if needed:

```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://127.0.0.1:27017/smart_scholarship_db
JWT_SECRET=replace_with_a_strong_random_secret_key
JWT_EXPIRE=7d
CLIENT_URL=http://localhost:5173

# Initial Admin Account & Setup Key
ADMIN_NAME=Platform Administrator
ADMIN_EMAIL=admin@smartscholarship.edu
ADMIN_PASSWORD=Admin@123456
ADMIN_SETUP_KEY=SMART_SCHOLAR_ADMIN_2026
```

### 2. Frontend Environment (`frontend/.env`)

Copy `frontend/.env.example` to `frontend/.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

---

## Installation & Running the Application

### Step 1: Install Backend Dependencies & Seed Data

```bash
cd backend
npm install
npm run seed
npm run dev
```

- The backend API starts on `http://localhost:5000`.
- `npm run seed` (and automatic server bootstrap if collections are empty) seeds:
  - **10 realistic local & international scholarships**
  - **14 categories** (study fields, degree levels, funding types)
  - **Default Admin Account**: `admin@smartscholarship.edu` / `Admin@123456`
  - **Demo Student Account**: `student@smartscholarship.edu` / `Student@123456`

### Step 2: Install Frontend Dependencies & Start Dev Server

Open a new terminal:

```bash
cd frontend
npm install
npm run dev
```

- The React frontend starts on `http://localhost:5173`.

---

## Secure Admin Account Setup Process

1. **Automatic Seeded Admin**: Configured via `ADMIN_EMAIL` and `ADMIN_PASSWORD` in `backend/.env`.
2. **Provisioning Additional Admins**: Navigate to `/admin/login`, switch to the **Secure Admin Setup** tab, and enter the `ADMIN_SETUP_KEY` defined in `backend/.env` (`SMART_SCHOLAR_ADMIN_2026` by default). Only callers holding the valid server setup key can register an administrator account.
3. **Role-Based Access Control (RBAC)**:
   - Students (`role: 'student'`) cannot access `/admin/*` routes or admin API endpoints (`403 Forbidden`).
   - Only authenticated administrators (`role: 'admin'`) can create/edit/delete scholarships, manage students, review documents, approve/reject applications, broadcast notifications, and export CSV reports.

---

## Core API Endpoints

- **Auth**: `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`, `POST /api/auth/forgot-password`, `POST /api/auth/reset-password`, `POST /api/auth/setup-admin`
- **Students**: `GET /api/students/profile`, `PUT /api/students/profile`, `GET /api/students/saved`, `POST /api/students/saved/:scholarshipId`, `GET /api/students` (Admin), `PATCH /api/students/:id/status` (Admin)
- **Scholarships**: `GET /api/scholarships`, `GET /api/scholarships/stats`, `GET /api/scholarships/:id`, `POST /api/scholarships` (Admin), `PUT /api/scholarships/:id` (Admin), `DELETE /api/scholarships/:id` (Admin)
- **Applications**: `POST /api/applications`, `GET /api/applications/my`, `GET /api/applications` (Admin), `GET /api/applications/:id`, `PUT /api/applications/:id/status` (Admin), `GET /api/applications/:id/documents/:filename`
- **Notifications**: `GET /api/notifications`, `PUT /api/notifications/:id/read`, `PUT /api/notifications/read-all`, `POST /api/notifications/broadcast` (Admin)
- **Categories & Admin**: `GET/POST/PUT/DELETE /api/categories`, `GET /api/admin/analytics`, `GET /api/admin/reports`, `POST/GET /api/contact`
