# PS Portal - Practice School Management System

A full-stack web application for managing College Practice School (PS) programs and Summer Internships. Built with React, Node.js, Express, and MySQL.

## Features

- **Multi-Role Authentication**: Students, Faculty, Station Mentors, and Administrators
- **Student Portal**: Apply to PS stations, track applications, view allocations and grades
- **Faculty Portal**: Monitor students, submit evaluations, manage grades
- **Station Portal**: Post opportunities, review applications, manage allocated students
- **Admin Portal**: System management, run allocations, generate reports, manage users

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Vite, React Router |
| Backend | Node.js, Express.js |
| Database | MySQL 8.0 |
| ORM | Prisma |
| Auth | JWT, bcrypt |
| Styling | Vanilla CSS (Custom Design System) |

## Prerequisites

- Node.js 18+
- MySQL 8.0+
- Docker & Docker Compose (optional)

## Quick Start

### Option 1: Docker (Recommended)

```bash
# Clone and start all services
docker-compose up -d

# Run database migrations and seed
docker exec ps-portal-server npx prisma migrate deploy
docker exec ps-portal-server npx prisma db seed

# Access at http://localhost
```

### Option 2: Manual Setup

```bash
# Backend
cd server
npm install
cp .env.example .env  # Edit with your MySQL credentials
npx prisma migrate dev
npx prisma db seed
npm run dev

# Frontend (new terminal)
cd client
npm install
npm run dev
```

## Default Credentials

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@college.edu | admin123 |
| Faculty | faculty@college.edu | faculty123 |
| Student | student@college.edu | student123 |
| Station Mentor | mentor@techcorp.com | mentor123 |

## Project Structure

```
├── client/                 # React frontend
│   ├── src/
│   │   ├── api/           # API client
│   │   ├── components/    # Reusable components
│   │   ├── context/       # React context
│   │   └── pages/         # Page components
│   └── package.json
├── server/                 # Express backend
│   ├── prisma/
│   │   ├── schema.prisma  # Database schema
│   │   └── seed.js        # Seed data
│   ├── src/
│   │   ├── config/        # Configuration
│   │   ├── controllers/   # Route handlers
│   │   ├── middleware/    # Express middleware
│   │   ├── routes/        # API routes
│   │   └── services/      # Business logic
│   └── package.json
└── docker-compose.yml
```

## API Overview

| Endpoint | Description |
|----------|-------------|
| POST /api/auth/login | User authentication |
| GET /api/students/opportunities | List available opportunities |
| POST /api/students/applications | Submit application |
| GET /api/faculty/students | Get assigned students |
| POST /api/faculty/evaluations | Submit evaluation |
| POST /api/admin/allocations/run | Run allocation algorithm |

## Database Schema

The system uses 18 interconnected tables:
- Users, Students, Faculty, StationMentor, Admin
- Stations, Opportunities, Applications
- Allocations, Evaluations, Grades
- ProgressReports, StationFeedback
- Notifications, AuditLogs
- GradingSchemes, CreditRules, AcademicTimelines

## Allocation Algorithm

Uses preference-weighted stable matching:
1. Students ranked by CGPA (descending)
2. Each student matched to highest preference with available slots
3. CGPA requirements enforced
4. Notifications sent on allocation

## License

MIT