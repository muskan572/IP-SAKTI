# IP-SAKTI Sahayak - AI-Powered IP & Regulatory Guidance for Ayurveda

IP-SAKTI Sahayak is a full-stack platform built with **React, TypeScript, Material UI (MUI), Express.js, PostgreSQL, and Drizzle ORM**. It assists Ayurvedic innovators, MSMEs, practitioners, and researchers in navigating Intellectual Property (patents, trademarks, GI) and regulatory compliance (Drugs & Cosmetics Act, Biodiversity Act / ABS, TKDL).

---

## 🚀 Key Features

1. **Database Activation & Knowledge Corpus**:
   - Integrated with PostgreSQL via **Drizzle ORM** across 18 relational tables.
   - Comprehensive seeded knowledge base covering Indian Patents Act (Sections 3(p), 3(d), 3(e)), Biological Diversity Act, TKDL prior art, and AYUSH regulatory standards.
   - Self-contained semantic search & vector embedding engine.

2. **User Activity & History Tracking**:
   - Real-time logging of user queries in `/chat`, stored in PostgreSQL under `conversations` and `messages`.
   - Logging of product classification assessments in `product_classifications`.
   - Logging of legal escalation / consultation requests in `escalation_requests`.
   - Interactive **User Dashboard** (`/dashboard`) allowing users to review their history, inspect message threads, and resume conversations.

3. **User Feedback & Continuous Improvement**:
   - Dedicated feedback mechanism (`POST /api/auth/feedback`) for users to submit ratings and suggestions on specific platform sections.
   - User tracking of their feedback status (Submitted, Under Review, Resolved).
   - Dedicated **Administrator Dashboard** (`/admin`) where admins can review all user feedback, change review status (`new` -> `reviewed` -> `resolved`), inspect user chat transcripts, and manage consultations.

4. **Modern React & Material UI Frontend**:
   - Responsive UI styled with Material UI components and icons.
   - Seamless authentication (Signup, Login, Admin Login).
   - Multi-agent chat interface with citations and confidence scoring.

---

## 🛠️ Tech Stack

- **Frontend**: React 19, TypeScript, Vite, Material UI (`@mui/material`, `@mui/icons-material`), Emotion, React Router v7.
- **Backend**: Express.js 5, Node.js (Crypto, Scrypt, JWT), CORS.
- **Database**: PostgreSQL (Port 5432), Drizzle ORM (`drizzle-orm`, `drizzle-kit`), `pg`.

---

## ⚙️ Environment Variables (.env)

The `.env` file is pre-configured in the project directory:

```env
DATABASE_URL=postgresql://postgres:Muskan%4001@localhost:5432/ipsakti
JWT_SECRET=my-super-secret-key-for-ip-sakti-project-2026
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=MyStrongAdminPassword123!
```

---

## 🏁 Quick Start Guide

### 1. Database Setup & Knowledge Seeding (Already Completed)
If you ever need to re-sync or re-seed:
```bash
# Push table schema to PostgreSQL
npm run db:push

# Seed the curated legal knowledge base
npm run seed
```

### 2. Start the Backend Server
In the project directory, run:
```bash
npm run server
```
The Express backend starts at **`http://localhost:5000`**.

### 3. Start the Frontend Application
In a separate terminal, run:
```bash
npm run dev
```
The Vite development server starts at **`http://localhost:5173`**.

---

## 🧪 Testing the Complete System

An automated end-to-end integration test is included:
```bash
npm run test:e2e
```
This tests:
1. Express server health & root response.
2. User registration (`/api/auth/signup`).
3. Authenticated query in `/api/chat` with PostgreSQL persistence.
4. Product classification with user ID linking.
5. User feedback submission (`/api/auth/feedback`).
6. User history retrieval (`/api/auth/history`).
7. Admin login (`/api/auth/admin-login`).
8. Admin overview of users, feedback, and conversations (`/api/auth/admin/overview`).
9. Admin status update of user feedback (`PATCH /api/auth/admin/feedback/:id`).

---

## 👥 Default Accounts

- **Administrator**:
  - Email: `admin@example.com`
  - Password: `MyStrongAdminPassword123!`
  - Portal URL: `http://localhost:5173/admin-login`

- **Regular Users**:
  - Sign up directly at `http://localhost:5173/signup` or sign in at `/login`.
  - User Dashboard: `http://localhost:5173/dashboard`.
