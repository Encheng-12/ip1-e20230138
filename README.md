# Rental Room Management System

## 1. Project Overview

The Rental Room Management System is an individual web application developed for Internet Programming I.

The system helps tenants find available rooms for rent and allows landlords to manage room information and rental records.

## 2. User Roles

- **Tenant:** Browse available rooms, search by price, and submit rental requests.
- **Landlord:** Create, view, update, and delete room listings and manage rental requests.

## 3. Technology Stack

- Frontend: Vue 3, TypeScript, Vite
- Backend: NestJS
- Database: PostgreSQL
- ORM: Prisma
- Version Control: Git and GitHub

## 4. Main Features

- User registration and login
- Role-based access control
- Room listing management
- Room search and filtering
- Rental request management
- Database persistence
- Input validation and error handling
- Automated frontend and backend tests

## 5. Project Structure

```text
rental-room/
├── README.md
├── AI_LOG.md
├── DECISIONS.md
├── CHECK.md
├── docs/
│   ├── SPEC.md
│   └── wireframes/
├── frontend/
├── backend/
└── .github/
    └── workflows/
```

## 6. Installation and Setup

1. Install and start Docker Desktop, then start PostgreSQL with `docker compose up -d` from `backend/`. Compose uses host port `5433` to avoid conflicting with a local PostgreSQL server on `5432`.
2. Copy `backend/.env.example` to `backend/.env` and set a private `JWT_SECRET`. If `backend/.env` already exists, update its `DATABASE_URL` port to `5433` rather than overwriting the file.
3. From `backend/`, run `npm install`, `npm run prisma:generate`, `npm run prisma:migrate`, and `npm run db:seed`.
4. Start the API with `npm run start:dev` from `backend/` (default: `http://localhost:3000`).
5. From `frontend/`, run `npm install` and `npm run dev`. The frontend connects to `http://localhost:3000` by default; set `VITE_API_URL` to override it.

The seed creates demo accounts: `landlord@example.com` and `tenant@example.com`, both with password `password123`.

## 7. Environment Variables

Required environment variables and their purposes will be documented here. Actual secrets must not be committed to GitHub.

## 8. Demo Accounts

Development and test accounts will be documented here after they have been created. Do not include real users' passwords.

## 9. Running Tests

Frontend and backend test commands will be documented here when testing is implemented.

## 10. Project Status

Development is in progress. Features will be implemented and verified throughout the semester.
