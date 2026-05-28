# ⚡ TaskFlow — AI-Powered Task Management System

A production-ready full-stack task management application built with **React.js**, **Node.js**, **Express.js**, and **PostgreSQL**, designed for AWS cloud deployment.

## ✨ Features

- 🔐 **JWT Authentication** — Secure user registration & login
- ✅ **Task Management** — Create, edit, delete, filter, and search tasks
- 📁 **Project Workspaces** — Organize tasks into color-coded projects
- 🤖 **AI Task Summaries** — Generate smart summaries for any task
- 📊 **Dashboard Analytics** — Real-time stats, overdue tracking, activity feed
- 🎨 **Premium Dark UI** — Glassmorphism, micro-animations, responsive design
- 🔍 **Search & Filtering** — By status, priority, project, and keyword
- 💬 **Task Comments** — Collaborate with threaded discussions
- 📋 **Activity Logging** — Track all user actions automatically
- ☁️ **AWS-Ready** — Designed for S3, EC2, RDS deployment

## 🏗️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React.js 18, Vite, React Router, Axios |
| Backend | Node.js, Express.js, JWT, bcryptjs |
| Database | PostgreSQL 16 |
| Styling | Vanilla CSS (dark theme design system) |
| DevOps | Docker, Docker Compose, Nginx |

## 📂 Project Structure

```
task-manager/
├── client/                 # React Frontend (Vite)
│   ├── src/
│   │   ├── api/            # Axios API layer
│   │   ├── components/     # Layout, TaskModal
│   │   ├── context/        # AuthContext, ToastContext
│   │   ├── pages/          # Dashboard, Tasks, Projects, Auth
│   │   └── styles/         # Global CSS design system
│   ├── Dockerfile
│   └── nginx.conf
├── server/                 # Node.js Backend (Express)
│   ├── src/
│   │   ├── config/         # DB, environment config
│   │   ├── controllers/    # Auth, Task, Project, Comment, Dashboard
│   │   ├── middleware/      # JWT auth, validation, error handler
│   │   ├── models/         # User, Task, Project, Comment, Activity
│   │   ├── routes/         # API route definitions
│   │   └── validators/     # Input validation rules
│   ├── server.js
│   └── Dockerfile
├── database/
│   └── schema.sql          # PostgreSQL schema
├── docker-compose.yml
└── README.md
```

## 🚀 Quick Start (Local Development)

### Prerequisites
- **Node.js** 18+ and npm
- **PostgreSQL** 16+ (or use Docker)

### Option 1: Docker (Recommended)

```bash
docker-compose up --build
```

Frontend: http://localhost:5173 | Backend: http://localhost:5000

### Option 2: Manual Setup

#### 1. Database
```bash
createdb taskflow_db
psql -d taskflow_db -f database/schema.sql
```

#### 2. Backend
```bash
cd server
npm install
# Edit .env if needed (DB credentials)
npm run dev
```

#### 3. Frontend
```bash
cd client
npm install
npm run dev
```

Open http://localhost:5173

## 📡 API Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | /api/auth/register | ✗ | Register user |
| POST | /api/auth/login | ✗ | Login user |
| GET | /api/auth/me | ✓ | Get current user |
| GET | /api/tasks | ✓ | List tasks (with filters) |
| POST | /api/tasks | ✓ | Create task |
| GET | /api/tasks/:id | ✓ | Get task |
| PUT | /api/tasks/:id | ✓ | Update task |
| DELETE | /api/tasks/:id | ✓ | Delete task |
| POST | /api/tasks/:id/ai-summary | ✓ | Generate AI summary |
| GET | /api/tasks/:id/comments | ✓ | List comments |
| POST | /api/tasks/:id/comments | ✓ | Add comment |
| GET | /api/projects | ✓ | List projects |
| POST | /api/projects | ✓ | Create project |
| PUT | /api/projects/:id | ✓ | Update project |
| DELETE | /api/projects/:id | ✓ | Delete project |
| GET | /api/dashboard/stats | ✓ | Task statistics |
| GET | /api/dashboard/activity | ✓ | Recent activity |

## ☁️ AWS Deployment Guide

### Frontend → S3 + CloudFront
```bash
cd client && npm run build
aws s3 sync dist/ s3://your-bucket --delete
# Configure CloudFront with SPA error page redirect to /index.html
```

### Backend → EC2
```bash
# On EC2 instance:
git clone <repo> && cd server
npm ci --only=production
# Configure .env with RDS credentials
pm2 start server.js --name taskflow-api
# Configure Nginx reverse proxy on port 80 → localhost:5000
```

### Database → RDS
- Create PostgreSQL 16 instance on AWS RDS
- Run `database/schema.sql` against the RDS instance
- Update backend `.env` with RDS endpoint

## 🔒 Environment Variables

### Backend (`server/.env`)
| Variable | Description |
|----------|-------------|
| `PORT` | Server port (default: 5000) |
| `DB_HOST` | PostgreSQL host |
| `DB_PORT` | PostgreSQL port (default: 5432) |
| `DB_NAME` | Database name |
| `DB_USER` | Database user |
| `DB_PASSWORD` | Database password |
| `JWT_SECRET` | JWT signing secret |
| `JWT_EXPIRES_IN` | Token expiry (default: 7d) |
| `CLIENT_URL` | Frontend URL for CORS |

### Frontend (`client/.env`)
| Variable | Description |
|----------|-------------|
| `VITE_API_URL` | Backend API base URL |

## 📄 License

MIT
