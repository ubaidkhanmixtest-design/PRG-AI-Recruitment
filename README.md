# PRG AI Recruitment System

**AI Powered Overseas Recruitment Management System** for **PRIME RECRUITMENT GROUP (PRG)** — Pakistan Overseas Employment Promoter (OEP).

Manages the full journey in one place: Employer → Demand / Job Order → Vacancy → Candidate → Application Pipeline (Screening → Interview → Selected → Medical → Visa → Protector → Ticketing → Deployed) → Payments & Reports.

Live demo: https://prg-ai-recruitment.netlify.app (sample data until Supabase env vars are set — see below).

## Two modes

- **Demo mode (default):** no Supabase env vars → fictional sample data, saved in the browser (localStorage), no login. This is what the live Netlify site shows until the env vars below are set. Do not enter real confidential data in demo mode.
- **Supabase mode:** `NEXT_PUBLIC_SUPABASE_URL` + `NEXT_PUBLIC_SUPABASE_ANON_KEY` set → staff login screen (email + password, sign in / sign up), data loads from and saves to the live Supabase database, sign-out button in the header. Row Level Security means only signed-in staff can read/write.

## Run it locally (Windows / any computer)

1. Install Node.js (LTS) from https://nodejs.org if not installed.
2. Open this folder in VS Code / terminal.
3. Run:
   ```
   npm install
   npm run dev
   ```
4. Open http://localhost:3000

## Connect Supabase (go live with real data)

The existing project is **PRG-AI-Recruitment** at `https://opoknurudummifziivdm.supabase.co` (free plan). It already has employers, candidates, vacancies, applications, messages and ai_activity_logs.

1. **Database:** In Supabase Dashboard → SQL Editor, run `supabase/schema.sql`. It adds the missing tables (demands, agents, interviews, documents, payments, activity_logs), enables RLS with authenticated-only policies on every table, and removes the old public/anonymous policies on employers. Safe to re-run.
2. **Copy the anon/publishable key:** Supabase Dashboard → PRG-AI-Recruitment → Project Settings → API Keys → copy the **anon / publishable** key. Never copy the service-role key or database password into the app or chat.
3. **Local:** copy `.env.example` to `.env.local` and paste the key as `NEXT_PUBLIC_SUPABASE_ANON_KEY` (URL is already filled in). Restart `npm run dev`.
4. **Netlify (live site):** Netlify → prg-ai-recruitment site → Site settings → Environment variables → add `NEXT_PUBLIC_SUPABASE_URL` = `https://opoknurudummifziivdm.supabase.co` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` = the copied key → then redeploy the site (Deploys → Trigger deploy, or upload a fresh static build). Env vars only apply after a redeploy.
5. **Create the first staff user:** open the site, click "No account yet? Create one", sign up with the staff email + password, confirm via the email link (email confirmation is required), then sign in. Repeat for each staff member. Consider turning off public sign-ups in Supabase Auth settings once all staff accounts exist.
6. **Later hardening:** private Supabase Storage bucket for document files (signed URLs only), per-role RLS policies (Admin / Recruiter / Accounts), database backups.

## Modules

Dashboard (live stats) • Employers • Demands / Job Orders • Vacancies • Candidates • Pipeline & Applications (visual board + history) • Interviews • Documents checklist • Medical & Visa tracking • Agents • Payments & Accounts • Communication log • Reports + CSV export • AI Recruitment (smart matching scores, duplicate detection, smart search) • Settings & Roles.

## Supabase mapping

All modules load/save from Supabase when connected: employers, demands, vacancies, candidates, applications (pipeline stage = `applications.status`), interviews, documents checklist (`documents` table), agents, payments, messages (communication log), activity log (`activity_logs`). Existing column names are kept (`company_name`, `full_name`, `quantity`, ...).

Mapping limits (honest): a few UI-only fields have no dedicated column yet — candidate education/city/passport/CNIC/agent/medical/visa status, employer agreement, vacancy trade/demand link, application history, message summary/date. These are packed as JSON into an existing text column (`notes`/`benefits`/`body`, prefixed `__PRG_EXTRA__`) so nothing is lost in the app, but they are not individually queryable in SQL until real columns are added. Document *files* are not uploaded yet (checklist status only). Any signed-in staff user currently has full access; per-role restrictions are a later step.

## Tech

Next.js (App Router) + React + TypeScript + Tailwind CSS + `@supabase/supabase-js`. Static-export friendly for Netlify.

## AI roadmap (Phase 5)

Current AI Recruitment page uses honest rule-based smart matching (trade + skills + experience + country) and duplicate detection — no AI API key needed. Later: CV parsing, true AI candidate recommendations and natural-language search, after the core system + Supabase are stable.

## Roadmap status

- ✅ Phase 2–4 core modules: employers, demands, vacancies, candidates, pipeline, interviews, documents, medical/visa, agents, payments, communication, reports.
- ✅ Supabase integration in code: login/sign-up, load/save all modules, RLS authenticated-only, employers public policies removed in schema.
- ⏳ Go-live steps above: run schema SQL, set anon key env vars, redeploy, create staff users.
- ⏳ Phase 1 hardening: per-role RLS, private document storage, backups.
- ⏳ Phase 5: AI CV parsing / recommendations.
