# PRG AI Recruitment System

**AI Powered Overseas Recruitment Management System** for **PRIME RECRUITMENT GROUP (PRG)** — Pakistan Overseas Employment Promoter (OEP).

Manages the full journey in one place: Employer → Demand / Job Order → Vacancy → Candidate → Application Pipeline (Screening → Interview → Selected → Medical → Visa → Protector → Ticketing → Deployed) → Payments & Reports.

## Run it (Windows / any computer)

1. Install Node.js (LTS) from https://nodejs.org if not installed.
2. Open this folder in VS Code / terminal.
3. Run:
   ```
   npm install
   npm run dev
   ```
4. Open http://localhost:3000

No API keys are needed to run this version. It starts with fictional sample data and saves your changes in the browser (localStorage). Use **Reset demo data** (top right) to restore samples.

> ⚠️ Until Supabase Auth + RLS is connected, do not enter real confidential candidate data (real CNIC/passport numbers) — this local version has no login.

## Modules

Dashboard (live stats) • Employers • Demands / Job Orders • Vacancies • Candidates • Pipeline & Applications (visual board + history) • Interviews • Documents checklist • Medical & Visa tracking • Agents • Payments & Accounts • Communication log • Reports + CSV export • AI Recruitment (smart matching scores, duplicate detection, smart search) • Settings & Roles.

## Tech

Next.js (App Router) + React + TypeScript + Tailwind CSS. Supabase-ready data model.

## Connect Supabase (next step)

1. Create a free Supabase project.
2. In Supabase Dashboard → SQL Editor, run `supabase/schema.sql` (creates employers, demands, vacancies, agents, candidates, applications, interviews, documents, payments, messages, ai_activity_logs, activity_logs — with Row Level Security enabled, authenticated-only).
3. Copy `.env.example` to `.env.local` and fill your project URL + anon key. Never commit real keys or share secret keys in chat.
4. Enable Supabase Auth, create staff users (Admin / Recruiter / Accounts), then swap the local data layer in `lib/data.ts` / `components/App.tsx` for Supabase queries (`@supabase/supabase-js`).
5. Create a **private** Storage bucket for candidate documents; serve files with signed URLs only.
6. Turn on database backups.

## AI roadmap (Phase 5)

Current AI Recruitment page uses honest rule-based smart matching (trade + skills + experience + country) and duplicate detection — no AI API key needed. Later: CV parsing, true AI candidate recommendations and natural-language search, after the core system + Supabase are stable.

## Roadmap status

- ✅ Phase 2–4 core modules (local version): employers, demands, vacancies, candidates, pipeline, interviews, documents, medical/visa, agents, payments, communication, reports.
- ⏳ Phase 1 production hardening: Supabase Auth, role-based RLS policies, private document storage, audit logs in DB.
- ⏳ Phase 5: AI CV parsing / recommendations.
- ⏳ Phase 6: full testing + deployment (e.g. Vercel) + backups.
