# Student Internship Management System

A production-ready, full-stack college placement and internship portal built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, **Recharts**, and **Supabase (PostgreSQL + Authentication + Row Level Security + Storage)**.

## Key Features

- **Public Placement Portal Landing Page (`/`)**: Portal overview, student registration/login links, administrator login link, and placement office contact section.
- **Role-Based Authentication & Authorization**:
  - Dedicated Student Login (`/login`), Public Student Registration (`/register`), and Administrator Login (`/admin/login`).
  - Server-side role verification via Supabase Auth SSR cookies, Next.js middleware (`src/middleware.ts`), API guards (`src/lib/auth/guards.ts`), and PostgreSQL Row Level Security (RLS).
  - Students can only view and edit their own records. Administrators can inspect, filter, edit, delete, analyze, and export all records.
- **Comprehensive Student Registration (Sections A–H)**:
  - Personal Information, College Information, Academic Performance (with CGPA scale & backlog validation), Multi-select Technical Skills, Multiple Project Entries, Experience Information, Conditional Internship Status (Looking for Internship, Already Placed, Currently Doing Internship, Completed Internship, Not Interested Currently), Links & Private Resume Upload.
  - Duplicate prevention via unique `email` and `enrollment_number` constraints.
- **Student Data Explorer (Main Admin Feature)**:
  - Dynamic multi-condition filtering across **21 attributes** (Degree, Branch, College Name, Semester, Graduation Year, CGPA, 10th %, 12th %, Backlogs, Programming Languages, Technical Skills, Projects, Fresher/Experienced, Previous Internship, Internship Status, Domain, Location, Work Mode, Stipend, City, State).
  - Supports **AND / OR** condition logic, quick filter presets, search, sorting, and pagination.
- **Automatic SQL Query Generator**:
  - Live syntax-highlighted PostgreSQL `SELECT` preview updating automatically with filter changes, `AND`/`OR` grouping, `EXISTS` skill subqueries, Copy SQL, and Reset controls.
  - **Security**: Never executes raw frontend SQL strings; backend validates every condition against a strict column/operator whitelist (`src/lib/filter-engine/schema.ts`) and runs parameterized Supabase query-builder operations.
- **Reactive Analytics, Automated Summary & Export**:
  - 8 top-level KPIs, 6 interactive Recharts graphs (Pie, Bar, Donut), dynamic rule-based cohort insights, and filtered **CSV** / **Excel (`.xlsx`)** export.

---

## 1. Supabase Setup

1. Create a new project at [supabase.com](https://supabase.com).
2. Open the **SQL Editor** in your Supabase Dashboard and execute the migration scripts in order:
   - `supabase/migrations/001_initial_schema.sql`
   - `supabase/migrations/002_rls_and_storage.sql`
3. Copy your project credentials from **Project Settings -> API**:
   - `Project URL` -> `NEXT_PUBLIC_SUPABASE_URL`
   - `anon public` key -> `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `service_role` key -> `SUPABASE_SERVICE_ROLE_KEY` (keep strictly server-side!)

### Create Your Administrator Account

Never hardcode admin credentials in frontend code. Use one of these two protected methods:

**Option A (Recommended CLI Script):**
1. Set `NEXT_PUBLIC_SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `ADMIN_SEED_EMAIL`, `ADMIN_SEED_PASSWORD`, and `ADMIN_SEED_NAME` in `.env.local`.
2. Run:
   ```bash
   npm run seed:admin
   ```

**Option B (Supabase Dashboard + SQL):**
1. Create the user under **Authentication -> Users -> Add user**.
2. Edit `supabase/seed_admin.sql` with that email and run it in the **SQL Editor**.

*(Optional Development Demo Data)*: To populate clearly labeled `[DEMO]` student records during local testing, run:
```bash
npm run seed:demo
```

---

## 2. Local Development

1. Install dependencies:
   ```bash
   npm install
   ```
2. Create `.env.local` from `.env.example`:
   ```bash
   cp .env.example .env.local
   ```
   Fill in your Supabase URL, Anon Key, and Service Role Key.
3. Run typecheck and dev server:
   ```bash
   npm run typecheck
   npm run dev
   ```
4. Open [http://localhost:3000](http://localhost:3000).

---

## 3. Deploying to Render

This repository includes `render.yaml` for Render deployment.

1. Push your repository to GitHub/GitLab.
2. In Render, click **New + -> Web Service** (or **Blueprint** to auto-read `render.yaml`).
3. Configure:
   - **Build Command**: `npm install && npm run build`
   - **Start Command**: `npm run start`
   - **Health Check Path**: `/api/health`
4. Add Environment Variables in Render:
   - `NODE_ENV=production`
   - `NEXT_PUBLIC_SUPABASE_URL=<your-supabase-url>`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY=<your-anon-key>`
   - `SUPABASE_SERVICE_ROLE_KEY=<your-service-role-key>`
   - `NEXT_PUBLIC_APP_URL=https://<your-service>.onrender.com`
5. In **Supabase -> Authentication -> URL Configuration**:
   - Set **Site URL** to `https://<your-service>.onrender.com`
   - Add `https://<your-service>.onrender.com/**` to **Redirect URLs**
6. Deploy and verify `/api/health`, `/register`, `/login`, `/admin/login`, and `/admin/explorer`.
