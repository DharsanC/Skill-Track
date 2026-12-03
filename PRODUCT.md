# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Primary:** Solo learners following a structured 12-week AI Engineer roadmap, working daily through concept focuses, interview-style problems, and weekly mini-projects.
- **Secondary:** Mentors reviewing a learner's progress, submissions, and skill readiness through a read-only share link without signing in.

## Product Purpose

Skill Track turns a 12-week (84-day) AI Engineer curriculum into an actionable daily workspace with persistent progress tracking, problem completion, weekly project submission links, skill inventory management, and mentor verification.

## Positioning

Unlike generic to-do lists or static syllabus PDFs, Skill Track binds every day's concept focus to concrete interview-style problems with explicit "Complete when" acceptance criteria, real calendar dates computed from the learner's start date, and a revocable read-only mentor share link.

## Operating Context

- Daily study and problem-solving sessions on desktop and mobile devices, in both light and dark environments.
- Weekly synthesis on Day 7 where learners ship 3 mini-projects with GitHub repository and live deployment URLs.
- Periodic mentor check-ins via `/share/[token]`, where all mutations are disabled and a persistent read-only banner is shown.

## Capabilities and Constraints

- **Framework:** Next.js 15 (App Router), TypeScript, Tailwind CSS, Lucide icons, Supabase (`@supabase/ssr`, `@supabase/supabase-js`) with automatic demo-mode fallback when unconfigured.
- **Curriculum Data:** 12 weeks, 84 days, 144 daily problems (2 per learning day), 36 weekly mini-projects (3 per week), and 26 foundational AI Engineer skills.
- **Core Routes:** `/login`, `/dashboard`, `/calendar`, `/progress`, `/skills`, `/submit`, `/profile`, and `/share/[token]/*`.
- **Constraint:** Must support both Light and Dark mode (`next-themes` is already in `package.json`), preserve all Supabase persistence, optimistic updates, share-token validation, and existing curriculum data integrity (`npm test`).

## Brand Commitments

- Product name: **Skill Track** (12-Week AI Engineer Learning Plan).
- Functional scope and curriculum structure must remain intact across all learner and mentor-share routes.

## Evidence on Hand

- Curriculum seed in `lib/seed/seed_data.json` and `supabase/seed.sql`.
- Automated test suite in `tests/seed-and-logic.test.mjs` (`npm test`).

## Product Principles

1. **Daily clarity over clutter:** Surface today's concept focus, problems, and acceptance criteria without burying the learner in secondary chrome.
2. **Honest progress:** Metrics, streaks, and completion trajectories reflect actual completed days, solved problems, and shipped projects.
3. **Verifiable output:** Every week culminates in concrete project links and reflections that mentors can inspect read-only.
4. **Zero-friction persistence:** Progress saves immediately with clear status feedback and safe rollback on error.

## Accessibility & Inclusion

- Full keyboard navigation, visible focus indicators, semantic landmarks, accessible contrast in both Light and Dark modes, and `prefers-reduced-motion` support.
