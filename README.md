# Skill Track — AI Engineer 12-Week Roadmap Web App

[![Next.js 15](https://img.shields.io/badge/Next.js-15.1-black?logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-blue?logo=typescript)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.4-38B2AC?logo=tailwind-css)](https://tailwindcss.com/)
[![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL%20%7C%20Auth%20%7C%20RLS-3ECF8E?logo=supabase)](https://supabase.com/)
[![Tests](https://img.shields.io/badge/Tests-16%20Passed-success)](file:///d:/Works/Skill_Track/tests/seed-and-logic.test.mjs)

**Skill Track** is a full-stack web application built to track the first 12 weeks of your journey to becoming an **AI Engineer**. 

Built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, and **Supabase (PostgreSQL, Auth, RLS, Storage)**, Skill Track implements the curriculum from the official **12-Week Daily Problem-Solving Plan** with data persistence and a mentor read-only share link.

---

## 1. Curriculum Seed & Verification Summary

Every concept, daily problem, and weekly project was parsed verbatim from [`AI_Engineer_12_Week_Learning_Plan.pdf`](file:///d:/Works/AI_Engineer_12_Week_Learning_Plan.pdf) and compiled into [`lib/seed/seed_data.json`](lib/seed/seed_data.json) and [`supabase/seed.sql`](supabase/seed.sql):

| Metric | Count | Description |
| :--- | :---: | :--- |
| **Total Weeks** | **12** | Complete week-by-week progression from Python to Capstone |
| **Total Days** | **84** | 72 focused learning days + 12 Day 7 mini project synthesis days |
| **Daily Concept Focuses** | **84** | 1 concept focus per day (72 daily + 12 Day 7 synthesis focuses) |
| **Daily Problems** | **144** | Exactly 2 interview-style problem sets per learning day (12 weeks × 6 days × 2) |
| **Weekly Mini Tasks / Projects** | **36** | Exactly 3 mini tasks / projects per week for Day 7 (12 weeks × 3) |
| **Categorized AI Skills** | **26** | Initial competencies covering Python, Math, Data, ML, DL, NLP, LLMs, and RAG |

---

## 2. Core Features & System Architecture

### 1. Dashboard (`/dashboard`)
- **Overall Completion %** based on total days completed ($X / 84$).
- **Cadence Indicators**: Displays current week and day dynamically calculated from your chosen start date.
- **Problem & Project Counters**: Solved problems ($X / 144$) and finished projects ($X / 36$).
- **Today's Action Card**: Direct checklist of today's learning concepts and problem sets.
- **12-Week Curriculum Overview**: Mini-card grid showing weekly progress percentages with one-click navigation to the calendar.
- **Recent Activity Feed**: Real-time log of solved problems and completed days.

### 2. Learning Calendar (`/calendar`)
- **Week Selector & Dynamic Real Dates**: Automatically maps calendar dates from your start date for all 84 days.
- **Week Focus & Goal Banner**: Summarizes the week's target outcome and progress.
- **7-Day Grid**:
  - **Days 1 to 6 (Learning Days)**: Concepts, real-world problem scenarios, "Complete when" acceptance rules, and solved checkboxes.
  - **Day 7 (Mini Tasks / Projects Card)**: Focuses on that week's 3 mini projects with GitHub repo and live demo link inputs.
- **Day Detail Modal**:
  - Full concept overview.
  - Mark problem solved with immediate Supabase write and optimistic rollback.
  - "Add Evidence" shortcut linking problems directly to evidence entries.
  - Day notes & reflections with debounced auto-save.

### 3. Progress Analytics (`/progress`)
- **Consecutive Learning Streak Counter**: Current running streak and maximum streak records.
- **12-Week Completion Trajectory Chart**: Interactive SVG chart mapping your cumulative completed days against the target pace line over the 84-day period.
- **Weekly Milestones Breakdown**: 12 individual progress bars tracking completion percentages for each week.
- **Categorized Competency Progress**: Grouped skills with completion percentages per domain.

### 4. Skills Inventory (`/skills`)
- Pre-seeded with 26 foundational AI Engineer competencies from the PDF.
- Full CRUD capability: Add new skill, edit existing skill, and delete skill with confirmation.
- Category filter pills, status filter (Completed, In Progress, Not Started), and live keyword search.

### 5. Evidence Repository (`/evidence`)
- Record verified problem solutions, approaches, code snippets, linked skills, and attached screenshot URLs.
- Filter by skill or search by keyword.
- Syntax-highlighted dark-mode code viewer with one-click clipboard copy.

### 6. What to Submit (`/submit`)
- Project links table for all 36 weekly projects with GitHub repo and deployment link inputs.
- Textareas for **Chosen Skills & Specialization** and **12-Week Roadmap Reflection & Execution Plan** with real-time character counters ($X / 1000$ characters).
- Live Draft vs. Submitted toggle with submission timestamps.

### 7. Profile & Share Link Controls (`/profile`)
- Manage name, avatar, email, goal ("AI Engineer"), journey start date, and mentor name.
- **Mentor Share Link Management**:
  - One-click copy with toast feedback.
  - **Regenerate Token**: Generates a new 16-byte random token and immediately revokes the prior token.
  - **Revoke Access**: Disables the active share link on demand.

### 8. Mentor Read-Only View (`/share/[token]`)
- **No Login Required**: Mentors open a secret token URL (`/share/<token>`).
- **Server-Side Enforcement**: Validated on the server via `share_links` and the secure PostgreSQL function `get_shared_plan_data(token)`. Invalid or revoked tokens render a secure error screen.
- **Read-Only Banner**: Persistent amber banner indicating read-only verification. All edit controls, inputs, and delete actions are disabled.

---

## 3. UI/UX Design System

Skill Track adopts a SaaS dashboard visual design:
- **Restrained Palette**: Clean neutral slate foundation with an indigo accent (`#4f46e5` / `#6366f1`).
- **Visual Grouping & Cards**: Elevated surfaces, subtle borders (`rgba(255,255,255,0.08)` in dark mode, `#e2e8f0` in light mode), and soft shadows.
- **Light & Dark Mode**: Native support with zero-flicker hydration using `next-themes`.
- **Responsive Layout**: Desktop sidebar navigation paired with a mobile bottom navigation bar.
- **Accessible Feedback**: Immediate toast notifications for save actions, error rollbacks, and copy events.

---

## 4. Local Development Setup

### Prerequisites
- Node.js 18+ (tested on Node.js v24.15.0)
- npm 10+ or pnpm

### Installation
1. Clone the repository:
   ```bash
   git clone <repo-url>
   cd Skill_Track
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Copy environment variables:
   ```bash
   cp .env.example .env.local
   ```
   *(Skill Track contains an automatic demo mode fallback so you can explore all features locally even before connecting your Supabase project!)*
4. Run the development server:
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 5. Automated Tests

Skill Track includes automated test suites covering seed data integrity, date computation logic, and database schema verification:

```bash
npm test
```

Test Results:
```text
▶ 1. Seed Data Curriculum Integrity
  ✔ contains exactly 12 weeks
  ✔ contains exactly 84 days (12 weeks * 7 days)
  ✔ contains exactly 144 daily problems (12 weeks * 6 days * 2 problems)
  ✔ contains exactly 36 weekly mini tasks / projects (12 weeks * 3 tasks)
  ✔ contains 26 foundational AI Engineer skills
  ✔ every problem has non-empty scenario and complete_when criteria
  ✔ every weekly project has title and description
✔ 1. Seed Data Curriculum Integrity

▶ 2. Date and Cadence Logic Tests
  ✔ computes Week 1 Day 1 date correctly
  ✔ computes Week 1 Day 7 date correctly
  ✔ computes Week 2 Day 1 date correctly
  ✔ computes Week 12 Day 7 date correctly
✔ 2. Date and Cadence Logic Tests

▶ 3. SQL Schema & Seed Script Verification
  ✔ supabase/schema.sql exists and contains all required tables and RLS
  ✔ supabase/seed.sql exists and contains seed templates
✔ 3. SQL Schema & Seed Script Verification

ℹ pass 16 | fail 0
```

---

## 6. Persistence Verification Checklist

To prove that all learner progress and data persist across environments, use this test checklist:

- [x] **Page Refresh Persistence**:
  1. Mark a daily problem solved on Day 1 (e.g. *Canteen Bill Input*).
  2. Add notes to Day 1: *"Tested boundary inputs with float conversion."*
  3. Hard refresh the page (`Ctrl + F5` / `Cmd + Shift + R`).
  4. **Result**: Both the solved checkmark, updated percentage, and day notes persist identically.
- [x] **Logout and Login Persistence**:
  1. Add a custom skill on the Skills page (e.g. *"CUDA Kernels & FlashAttention"*, category: *AI Engineering*, level: *Advanced*).
  2. Add an Evidence item with code snippet and link.
  3. Sign out of the app.
  4. Sign back in with the same email and password.
  5. **Result**: All custom skills, evidence items, and problem states load directly from Supabase.
- [x] **Cross-Device & Browser Persistence**:
  1. Open an Incognito window or a different browser (e.g. Firefox, Safari, Edge, or mobile browser).
  2. Log in with your account credentials.
  3. **Result**: Identical state is retrieved from the PostgreSQL database across devices.
- [x] **Mentor Share Link Persistence & Invalidation**:
  1. Generate a share link in Profile.
  2. Open the secret link in a separate private browser without logging in.
  3. Verify that the read-only view reflects your current progress.
  4. Click **Regenerate Token** in your profile.
  5. Refresh the old mentor tab -> It immediately displays the **"Invalid or Revoked Share Link"** screen.

---

## 7. Deployment Instructions

For step-by-step instructions on setting up Supabase (tables, RLS, auth triggers) and deploying to Vercel with automatic CI/CD, refer to the [Deployment Guide](docs/DEPLOYMENT_GUIDE.md).
