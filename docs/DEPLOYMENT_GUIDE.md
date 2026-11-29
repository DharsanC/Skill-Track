# Skill Track — Supabase & Vercel Deployment Guide

This guide walks you through setting up and deploying **Skill Track** to production on **Supabase** (PostgreSQL, Auth, RLS, Storage) and **Vercel** (Next.js App Router).

---

## 1. Supabase Backend Setup

### Step 1.1: Create a Supabase Project
1. Go to [https://supabase.com](https://supabase.com) and sign in or create an account.
2. Click **New Project**.
3. Choose your organization, assign a project name (e.g. `skill-track`), set a secure database password, and choose the closest region to you.
4. Click **Create new project** and wait ~2 minutes for provisioning to finish.

### Step 1.2: Apply Database Schema & RLS Policies
1. In your Supabase project dashboard, navigate to the **SQL Editor** (icon on the left menu).
2. Click **New query**.
3. Open [`supabase/schema.sql`](../supabase/schema.sql) in your repository, copy its entire contents, paste it into the SQL Editor, and click **Run**.
   - This creates:
     - 5 template blueprint tables (`template_weeks`, `template_days`, etc.)
     - 10 user-owned tables (`profiles`, `plan_weeks`, `plan_days`, `problems`, `weekly_projects`, `skills`, `evidence`, `submissions`, `share_links`, `activity_log`)
     - Automatic triggers for `updated_at` timestamps on all tables
     - Automatic `handle_new_user()` trigger on `auth.users` that clones the curriculum for new signups
     - Cryptographic `get_shared_plan_data()` server-side function for mentor read-only access
     - Strict Row Level Security (RLS) policies on all tables.

### Step 1.3: Apply the Official 12-Week Curriculum Seed
1. In the **SQL Editor**, click **New query**.
2. Open [`supabase/seed.sql`](../supabase/seed.sql) in your repository, copy its full contents, paste it into the SQL Editor, and click **Run**.
   - This populates the template tables with:
     - All 12 weeks
     - All 84 days
     - All 144 daily problem sets (with scenarios and completion rules)
     - All 36 Day 7 mini projects/tasks
     - All 26 core AI Engineer competencies.

### Step 1.4: Retrieve API Credentials
1. Go to **Project Settings** > **API**.
2. Copy the following values:
   - **Project URL** -> `NEXT_PUBLIC_SUPABASE_URL`
   - **Project API keys: `anon` / `public`** -> `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - **Project API keys: `service_role` (secret)** -> `SUPABASE_SERVICE_ROLE_KEY`

### Step 1.5: Configure Supabase Auth Redirects
1. In Supabase, go to **Authentication** > **URL Configuration**.
2. Under **Site URL**, set your production domain (e.g. `https://skill-track.vercel.app`) or `http://localhost:3000` for local testing.
3. Under **Redirect URLs**, add:
   - `http://localhost:3000/**`
   - `https://skill-track.vercel.app/**`

---

## 2. Vercel Deployment

### Step 2.1: Push Code to GitHub
Ensure all code is committed to your GitHub repository:
```bash
git add .
git commit -m "Skill Track: Production ready with 12-week AI Engineer plan"
git push origin main
```

### Step 2.2: Import Project into Vercel
1. Go to [https://vercel.com](https://vercel.com) and log in with GitHub.
2. Click **Add New...** > **Project**.
3. Select your `Skill_Track` repository and click **Import**.
4. In the configuration screen:
   - **Framework Preset**: Next.js
   - **Root Directory**: `./` (default)
   - **Build Command**: `npm run build`
   - **Output Directory**: `.next` (default)

### Step 2.3: Configure Environment Variables in Vercel
Under the **Environment Variables** section, add the three variables obtained from Supabase:
| Key | Value | Scope |
| :--- | :--- | :--- |
| `NEXT_PUBLIC_SUPABASE_URL` | `https://<your-project>.supabase.co` | Production, Preview, Development |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | `<your-supabase-anon-key>` | Production, Preview, Development |
| `SUPABASE_SERVICE_ROLE_KEY` | `<your-supabase-service-role-key>` | Production, Preview, Development |

### Step 2.4: Deploy
1. Click **Deploy**.
2. Vercel will build the Next.js App Router project and publish it.
3. Your app is now live at `https://<your-project>.vercel.app`.

---

## 3. Post-Deployment Verification

1. **Sign Up**: Create an account with your email and password at `/signup`.
2. **Verify Automatic Seeding**: After registering, visit the **Dashboard** and **Calendar** to confirm all 12 weeks, 84 days, and 144 problems are initialized in your account.
3. **Generate Mentor Link**: Go to **Profile**, click **Copy Link**, and open the generated `/share/<token>` URL in an Incognito window:
   - Confirm that the **Mentor Read-Only Banner** appears.
   - Confirm that all your solved problems, code evidence, and project repositories render.
   - Confirm that all edit controls, checkboxes, and delete buttons are removed.
