# 💼 HireStream — Production-Ready Job Board Platform

<div align="center">

![HireStream Banner](https://images.unsplash.com/photo-1586281380349-632531db7ed4?auto=format&fit=crop&w=1200&q=80)

[![Node.js](https://img.shields.io/badge/Node.js-20-green?logo=node.js)](https://nodejs.org)
[![React](https://img.shields.io/badge/React-18-61DAFB?logo=react)](https://react.dev)
[![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-47A248?logo=mongodb)](https://mongodb.com)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.4-38BDF8?logo=tailwindcss)](https://tailwindcss.com)
[![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker)](https://docker.com)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

**A full-stack, production-grade job board web application built for my Backend Development Internship showcase.**

[Live Demo](#deployment) · [API Docs](#api-documentation) · [Features](#features) · [Setup](#getting-started)

</div>

---

## 📌 Project Overview

**HireStream** is a modern job board platform inspired by LinkedIn Jobs, Indeed, and Naukri — built with a clean **MVC architecture**, **JWT authentication**, **Role-Based Access Control**, and a premium **glassmorphism UI with Dark Mode** support.

It supports three distinct user roles:
- 👤 **Candidates** — Search jobs, build profiles, track applications, get AI Match Scores
- 🏢 **Employers** — Post jobs, manage applicants, view analytics charts
- 🔑 **Admins** — System-wide management, user/company controls, verification approvals

---

## ✨ Features

### 🔐 Authentication
- JWT-based auth (HTTP-only cookie + Bearer token)
- bcrypt password hashing
- Forgot/Reset password with token email
- Protected routes with role-based guards

### 👤 Candidate Features
- Build rich profiles (photo, resume PDF, skills, education, experience, socials)
- Upload & preview resume in-browser (PDF)
- **AI Resume Match Score** — keyword overlap scoring vs. job requirements
- Search & filter jobs (keyword, location, type, setting, experience, date)
- Apply with cover letter, withdraw applications
- Track application status pipeline
- Bookmark/save jobs
- Job recommendations based on skills

### 🏢 Employer Features
- Company profile with logo, description, website, location
- Post, edit, close/reopen, and delete job listings
- View applicant pool per job with AI Match Scores
- Update application status: Under Review → Interview Scheduled → Hired/Rejected
- Internal notes per applicant
- Preview applicant resumes in-browser
- Interactive analytics: Bar chart (Applications per Job), Line chart (Monthly Trend)

### 🔑 Admin Features
- System-wide statistics dashboard
- Manage all users, jobs, companies via tabbed interface
- Delete users (cascades related data)
- Approve/revoke company verification badges

### 🎨 Premium UI/UX
- **Dark Mode / Light Mode** toggle with system preference detection
- Glassmorphism panels, gradient buttons, soft shadows
- Framer Motion animations and hover micro-interactions
- Skeleton loading screens for smooth perceived performance
- Responsive design (mobile-first, works on all screen sizes)
- Toast notifications for all user actions

### 🔒 Security
- Helmet HTTP security headers
- CORS configuration
- Express Rate Limiting (200 req/10 min)
- MongoDB Sanitization against NoSQL injection
- XSS-Clean middleware
- Input validation with express-validator

### 🚀 DevOps & Quality
- Docker + docker-compose (3 services: MongoDB, Backend, Frontend)
- GitHub Actions CI/CD (tests → build → deploy to Render + Vercel)
- Jest API integration tests with MongoMemoryServer
- Swagger/OpenAPI documentation at `/api-docs`
- Database seed script with rich demo data

---

## 🗂️ Folder Structure

```
job-board-platform/
├── backend/                    # Node.js + Express API
│   ├── config/                 # DB connection, Cloudinary, Swagger
│   ├── controllers/            # Business logic handlers
│   ├── middlewares/            # Auth guards, error handler, upload, validators
│   ├── models/                 # Mongoose schemas (User, Job, Application, etc.)
│   ├── routes/                 # Modular route definitions
│   ├── seeds/                  # Database seeder script
│   ├── tests/                  # Jest integration tests
│   ├── utils/                  # Email sender, AI matcher, error classes
│   ├── validators/             # express-validator rule sets
│   ├── uploads/                # Local file upload fallback (auto-created)
│   ├── .env.example            # Environment variable template
│   ├── app.js                  # Express app setup
│   └── server.js               # Server entry point
│
├── frontend/                   # React + Vite + Tailwind CSS
│   ├── src/
│   │   ├── components/         # Reusable UI components
│   │   ├── context/            # Auth + Theme context providers
│   │   ├── layouts/            # MainLayout wrapper
│   │   ├── pages/              # Route-level page components
│   │   │   ├── Admin/          # Admin dashboard
│   │   │   ├── Candidate/      # Candidate dashboard + profile
│   │   │   └── Employer/       # Employer dashboard + tools
│   │   ├── services/           # Axios API service functions
│   │   └── main.jsx            # App entry point
│   ├── index.html
│   ├── tailwind.config.js
│   └── vite.config.js
│
├── .github/workflows/          # GitHub Actions CI/CD pipeline
├── docker-compose.yml          # Full-stack container orchestration
└── README.md
```

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | React 18, Vite, Tailwind CSS, Framer Motion, Recharts |
| **Backend** | Node.js, Express.js, MVC Pattern |
| **Database** | MongoDB Atlas, Mongoose ODM |
| **Auth** | JWT, bcrypt, Role-Based Access Control |
| **File Uploads** | Multer + Cloudinary (local fallback included) |
| **Email** | Nodemailer (SMTP / Mailtrap) |
| **Security** | Helmet, CORS, Rate Limiting, XSS-Clean, Mongo Sanitize |
| **Documentation** | Swagger / OpenAPI 3.0 |
| **Testing** | Jest, Supertest, MongoMemoryServer |
| **DevOps** | Docker, docker-compose, GitHub Actions |
| **Deploy** | Frontend → Vercel / Backend → Render |

---

## 🚀 Getting Started

### Prerequisites
- Node.js 20+
- MongoDB (local instance or Atlas URI)
- npm 10+

### 1. Clone the Repository

```bash
git clone https://github.com/yourusername/hirestream.git
cd hirestream
```

### 2. Backend Setup

```bash
cd backend
cp .env.example .env
# Edit .env with your MongoDB URI and JWT secret
npm install
npm run dev   # Starts on http://localhost:5000
```

### 3. Seed the Database (optional but recommended)

```bash
cd backend
$env:CONFIRM_CLEAR_DATABASE='true'
npm run seed
```

The seed script clears existing demo data before recreating it. Use it only for local development, never against a production or real-user MongoDB database.

This creates demo accounts:
| Role | Email | Password |
|------|-------|----------|
| Admin | admin@jobboard.com | password123 |
| Employer | alice@techcorp.com | password123 |
| Candidate | john@example.com | password123 |

### 4. Frontend Setup

```bash
cd frontend
npm install
npm run dev   # Starts on http://localhost:5173
```

The frontend Vite server proxies all `/api` requests to the backend on port 5000 automatically.

---

## 🐳 Docker Setup

```bash
# Copy and fill in your env variables
cp backend/.env.example .env

# Start all services (MongoDB + Backend + Frontend)
docker-compose up --build
```

Access the app at `http://localhost`

---

## 🌍 Environment Variables

Create `backend/.env` from the provided template:

```env
# Server
PORT=5000
NODE_ENV=development

# Database
MONGO_URI=mongodb://127.0.0.1:27017/job-board-platform

# JWT Auth
JWT_SECRET=your_long_random_secret_here
JWT_EXPIRE=1d
JWT_COOKIE_EXPIRE=30

# Cloudinary (optional - local fallback if omitted)
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# Email (optional - console output if omitted)
EMAIL_HOST=smtp.mailtrap.io
EMAIL_PORT=2525
EMAIL_USER=your_smtp_user
EMAIL_PASS=your_smtp_password
EMAIL_FROM=noreply@hirestream.com
```

---

## 📚 API Documentation

Interactive Swagger docs available at:
```
http://localhost:5000/api-docs
```

### Key Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/register` | Public | Register new user |
| POST | `/api/auth/login` | Public | Login & receive JWT |
| GET | `/api/jobs` | Public | Search/filter jobs |
| POST | `/api/jobs` | Employer | Create job posting |
| PUT | `/api/jobs/:id` | Employer | Update job listing |
| DELETE | `/api/jobs/:id` | Employer/Admin | Delete job |
| POST | `/api/applications` | Candidate | Apply for a job |
| GET | `/api/applications/job/:id` | Employer | View all applicants |
| PATCH | `/api/applications/:id/status` | Employer | Change applicant status |
| GET | `/api/dashboard/stats` | All Roles | Role-specific analytics |
| GET | `/api/notifications` | All Roles | User notifications |

---

## 🧪 Running Tests

```bash
cd backend
npm test
```

Tests use `MongoMemoryServer` — no real database connection required.

---

## ☁️ Deployment Guide

### Backend → Render
1. Push code to GitHub
2. Create a new **Web Service** on [render.com](https://render.com)
3. Connect your GitHub repository
4. Set environment variables in the Render dashboard
5. Build command: `npm install`
6. Start command: `node server.js`

### Frontend → Vercel
1. Import your GitHub repo at [vercel.com](https://vercel.com)
2. Set the root directory to `frontend`
3. Set `VITE_API_URL` environment variable to your Render backend URL
4. Vercel handles the build and deployment automatically

### GitHub Actions (Auto-Deploy)
Add these secrets to your GitHub repository settings:
- `RENDER_DEPLOY_HOOK_URL` — From Render deploy hooks
- `VERCEL_TOKEN` — From Vercel account settings
- `VERCEL_ORG_ID` — From `.vercel/project.json`
- `VERCEL_PROJECT_ID` — From `.vercel/project.json`

---

## 📸 Screenshots

| Page | Preview |
|------|---------|
| 🏠 Landing Page | _(deploy and screenshot)_ |
| 🔍 Job Search | _(deploy and screenshot)_ |
| 📋 Job Details + AI Match | _(deploy and screenshot)_ |
| 👤 Candidate Dashboard | _(deploy and screenshot)_ |
| 🏢 Employer Dashboard | _(deploy and screenshot)_ |
| 🔑 Admin Panel | _(deploy and screenshot)_ |

---

## 🔮 Future Improvements

- [ ] Real-time chat between employers and candidates (Socket.io)
- [ ] Advanced ML-based resume-job matching (via Python microservice)
- [ ] LinkedIn OAuth login
- [ ] CSV export of application reports
- [ ] Push notifications (Web Push API)
- [ ] Mobile app (React Native)
- [ ] Premium employer subscription tiers
- [ ] Multi-language (i18n) support

---

## 👨‍💻 About This Project

Built as part of a **Backend Development Internship portfolio** to demonstrate:
- Production-grade Node.js/Express REST API design
- Clean MVC architecture with modular routing
- MongoDB schema design and Mongoose ODM
- JWT authentication with RBAC
- Security hardening (Helmet, CORS, rate limiting, XSS/NoSQL injection prevention)
- Frontend/backend full-stack integration
- Docker containerization and CI/CD automation

---

## 📄 License

This project is licensed under the [MIT License](LICENSE).

---

<div align="center">
  Made with ❤️ for the dev community | ⭐ Star this repo if you found it useful!
</div>
