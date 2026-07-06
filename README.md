# PS Portal - Practice School Management System

A full-stack web application for managing College Practice School (PS) programs and Summer Internships. Built with React, Vite, Node.js, Express, Prisma, and MySQL.

## Features

- **Multi-Role Authentication**: Students, Faculty, Station Mentors, Administrators, and Moderators
- **Guest Access**: Browse approved stations and opportunities using "Continue as Guest" without login credentials
- **Student Portal**: Apply to PS stations, track applications, view allocations and grades
- **Faculty Portal**: Monitor students, submit evaluations, manage grades
- **Station Portal**: Post opportunities, review applications, manage allocated students
- **Admin Portal**: System management, run allocations, generate reports, manage users
- **Admin Moderator Oversight**: View moderator accounts and all moderator-submitted reports
- **Role-Aware AI Assistant**: Gemini-powered bottom-right assistant for Student, Faculty, Station Mentor, and Admin users
- **Modern Frontend**: Dark theme, responsive dashboards, shared design system, and motion-based transitions

## Tech Stack

| Layer    | Technology                                     |
| -------- | ---------------------------------------------- |
| Frontend | React 18, Vite, React Router                   |
| Backend  | Node.js, Express.js                            |
| Database | MySQL 8.0                                      |
| ORM      | Prisma                                         |
| Auth     | JWT, bcrypt                                    |
| Styling  | Vanilla CSS (Custom Design System, Dark Theme) |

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
docker exec ps-portal-server npx prisma generate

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
npx prisma generate
npm run dev

# Frontend (new terminal)
cd client
npm install
npm run dev
```

## Free Demo Deployment

For a college project demo, the most practical free setup for this repository is:

- **Frontend**: Render Static Site
- **Backend**: Render Web Service
- **Database**: Aiven MySQL Free

This stack fits the current codebase well because:

- the backend already uses **MySQL + Prisma**
- the frontend currently calls the API through `/api`
- Render is free for both static sites and web services, which keeps the demo setup simple

### Recommended Demo Architecture

```text
Render Static Site (client)
        |
        v
Render Web Service (server)
        |
        v
Aiven MySQL Free
```

### 1. Deploy the Database on Aiven

Create a free **MySQL** service on Aiven and copy the connection string into `DATABASE_URL`.

Example format:

```env
DATABASE_URL="mysql://username:password@host:port/database_name"
```

### 2. Deploy the Backend on Render

Create a **Web Service** from the `server/` directory.

- **Root Directory**: `server`
- **Build Command**: `npm install && npx prisma generate && npx prisma migrate deploy`
- **Start Command**: `npm start`

Notes:

- If schema enums or models are changed, regenerate Prisma Client before starting the server: `npx prisma generate`.
- If you still see enum mismatch errors, restart running Node/Nodemon processes after generating the client.

Set these environment variables in Render:

```env
DATABASE_URL=your_aiven_mysql_url
JWT_SECRET=change-this-to-a-long-random-string
JWT_EXPIRES_IN=7d
PORT=5000
NODE_ENV=production
CLIENT_URL=https://your-frontend-url.onrender.com
GEMINI_API_KEY=your_google_ai_api_key
GEMINI_MODEL=gemini-3-flash-preview
MAX_FILE_SIZE=5242880
UPLOAD_DIR=uploads
```

### 3. Seed the Database Once

Run the seed command **one time only** after the database is ready:

```bash
cd server
npm install
npm run db:seed
```

You can run this either:

- from your own machine with `DATABASE_URL` pointed at the hosted database
- or from the Render shell for the backend service

Note: the seed script is **not fully idempotent**, so do not run it on every deploy.

### 4. Deploy the Frontend

Create a **Static Site** from the `client/` directory.

- **Root Directory**: `client`
- **Build Command**: `npm install && npm run build`
- **Publish Directory**: `dist`

Important:

- the frontend currently uses `'/api'` in `client/src/api/axios.js`
- if frontend and backend are on different domains, you must either:
  - add a platform rewrite/proxy from `/api/*` to your backend service, or
  - change the API base URL in `client/src/api/axios.js` to your backend URL before deploying

### Demo Caveats

- **Render free web services sleep after 15 minutes of inactivity**, so the first request may be slow. Open the app a minute before your presentation.
- **Local file uploads are not persistent on free web services**. Resume uploads may be lost after redeploys or restarts unless you move them to external storage.
- For demo purposes, it is safest to rely on the **seeded sample data** and default accounts.

## Default Credentials

| Role           | Email                        | Password              |
| -------------- | ---------------------------- | --------------------- |
| Admin          | admin@college.edu            | admin123              |
| Admin          | coordinator@college.edu      | admin123              |
| Faculty        | faculty@college.edu          | faculty123            |
| Faculty        | faculty2@college.edu         | faculty123            |
| Student        | student@college.edu          | student123            |
| Student        | student2@college.edu         | student123            |
| Student        | student3@college.edu         | student123            |
| Station Mentor | mentor@techcorp.example.com  | mentor123             |
| Station Mentor | mentor@dataforge.example.com | mentor123             |
| Moderator      | moderator@college.edu        | moderator123          |
| Guest          | No login required            | Use Continue as Guest |

Note: The AI assistant is intentionally disabled for `Guest` and `Moderator` roles.

## Production Notes

- The current client expects the API at `/api`.
- The current backend stores uploaded files on the local filesystem.
- For a real production deployment, you would typically add:
  - object storage for uploads
  - environment-based frontend API configuration
  - a persistent paid backend instance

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

| Endpoint                        | Description                  |
| ------------------------------- | ---------------------------- |
| POST /api/auth/login            | User authentication          |
| GET /api/students/opportunities | List available opportunities |
| POST /api/students/applications | Submit application           |
| GET /api/faculty/students       | Get assigned students        |
| POST /api/faculty/evaluations   | Submit evaluation            |
| POST /api/admin/allocations/run | Run allocation algorithm     |
| POST /api/assistant/chat        | Role-aware AI assistant chat |

## Database Schema

The system uses 18 interconnected tables:

- Users, Students, Faculty, StationMentor, Admin
- Stations, Opportunities, Applications
- Allocations, Evaluations, Grades
- ProgressReports, StationFeedback
- Notifications, AuditLogs
- GradingSchemes, CreditRules, AcademicTimelines
  These are the interconncted tables.

## Allocation Algorithm

Uses preference-weighted stable matching:

1. Students ranked by CGPA (descending)
2. Each student matched to highest preference with available slots
3. CGPA requirements enforced
4. Notifications sent on allocation

## Database Optimization Notes

The database schema uses the following optimizations:

- **Indexes** added on frequently queried columns such as `status`, `cgpa`, `isActive`, `isPublished`, and foreign keys across all major tables
- **Unique constraints** on `GradingScheme.letterGrade` and `CreditRule.type` to prevent duplicate entries
- **Cascade deletes** configured on all child tables to maintain referential integrity
- **UUID primary keys** used across all tables for scalability and security

## Database Schema Overview

| Table                            | Purpose                             |
| -------------------------------- | ----------------------------------- |
| users, students, faculty, admins | Core user roles                     |
| stations, opportunities          | Internship/PS listings              |
| applications, allocations        | Student applications and placements |
| evaluations, grades              | Academic assessment                 |
| progress_reports                 | Weekly student updates              |
| notifications, audit_logs        | System tracking                     |
| grading_schemes, credit_rules    | Academic configuration              |

## License

MIT(can you be more specific on that?)
"# DBMS-Project" 
