# PRG AI Recruitment System

**AI Powered Overseas Recruitment Management System** for **PRIME RECRUITMENT GROUP (PRG)** — Pakistan Overseas Employment Promoter (OEP).

Manages the full journey in one place: Employer → Demand / Job Order → Vacancy → Candidate → Application Pipeline (Screening → Interview → Selected → Medical → Visa → Protector → Ticketing → Deployed) → Payments & Reports.

Live website: https://prg-ai-recruitment.netlify.app — public Prime Recruitment Group company profile with employer and candidate paths, plus a secure staff system behind login. Brand palette: Deep Navy `#07182E` / `#0B2440`, premium muted antique/champagne gold `#B08D57` (gradient accents `#8C6A2F` to `#D6B25E`, used sparingly so it does not look yellow), White `#FFFFFF`, Light Grey `#F4F6F8`, Charcoal text `#17202A`. No green/emerald. Layout rhythm: navy hero/header, mostly white/light middle sections, navy CTA/footer bands.

## Two modes

- **Public company profile:** when Supabase is configured and nobody is signed in, visitors see the premium PRG profile (utility bar, Services/Sectors/Countries/Resources mega-menus, dual employer/candidate hero paths, employer service tabs, richer sector and country cards, Vision/Mission/Values, 6-step process, why PRG, Our Team without photos yet, candidate registration with anti-fraud safety notice, original resource guides, segmented contact paths, sitemap footer and mobile sticky CTAs). Staff use **Staff Login**. No fake stats, testimonials, logos, license numbers, addresses or contact details are shown.
- **Employer demand form:** company, country, contact person, email, phone/WhatsApp, trade, workers, salary offered and requirements. It inserts into Supabase table `employer_inquiries` (anonymous INSERT only; staff-only read). Includes validation and a honeypot anti-spam field. If the table is not created yet, the form shows a friendly “try again shortly” message.
- **Candidate registration form:** full name, phone/WhatsApp, optional email, trade/category, experience years, preferred country, passport status and message. It inserts into Supabase table `candidate_inquiries` (anonymous INSERT only; staff-only read), with validation, a honeypot anti-spam field, demo-mode “not sent” messaging, and a clear note that registration does not guarantee selection.
- **Demo mode:** no Supabase env vars → fictional sample data in browser localStorage, no login. Use **Company Profile** in the staff header to preview the public page; its employer/candidate forms clearly say demo submissions are not sent. Do not enter real confidential data in demo mode.
- **Supabase staff mode:** `NEXT_PUBLIC_SUPABASE_URL` + `NEXT_PUBLIC_SUPABASE_ANON_KEY` set and signed in → premium staff dashboard/modules, data loads from and saves to the live Supabase database, sign-out in the header. Row Level Security protects staff data.
- **Demand & Candidate Inboxes:** signed-in staff see **Demand Inbox** and **Candidate Inbox** in the sidebar with New-count badges, plus dashboard summary cards. Inquiries load newest-first from `employer_inquiries` / `candidate_inquiries`, with search, status filters, detail view, refresh, and status updates (New, Contacted, Qualified, Converted, Rejected). An employer inquiry can be converted into linked Employer + Demand records; a candidate inquiry can be converted into a Candidate record. Converted inquiries are marked Converted and conversion is guarded against obvious duplicates. Demo mode shows a clear empty state and invents no inquiries.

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

1. **Database:** In Supabase Dashboard → SQL Editor, run `supabase/schema.sql`. It adds the missing tables (demands, agents, interviews, documents, payments, activity_logs, employer_inquiries, candidate_inquiries), enables RLS everywhere, removes the old public/anonymous policies on employers, and allows anonymous INSERT only into `employer_inquiries` and `candidate_inquiries` for the website forms. Safe to re-run.
2. **Copy the anon/publishable key:** Supabase Dashboard → PRG-AI-Recruitment → Project Settings → API Keys → copy the **anon / publishable** key. Never copy the service-role key or database password into the app or chat.
3. **Local:** copy `.env.example` to `.env.local` and paste the key as `NEXT_PUBLIC_SUPABASE_ANON_KEY` (URL is already filled in). Restart `npm run dev`.
4. **Netlify (live site):** Netlify → prg-ai-recruitment site → Site settings → Environment variables → add `NEXT_PUBLIC_SUPABASE_URL` = `https://opoknurudummifziivdm.supabase.co` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` = the copied key → then redeploy the site (Deploys → Trigger deploy, or upload a fresh static build). Env vars only apply after a redeploy.
5. **Staff users:** open the site, click **Staff Login**. The first staff account has been created and confirmed. Supabase Auth Site URL / redirect URLs are already set to `https://prg-ai-recruitment.netlify.app`. Public staff sign-ups are disabled in Supabase Auth and the login screen is sign-in only; create any extra staff accounts deliberately through the administrator.
6. **Later hardening:** private Supabase Storage bucket for document files (signed URLs only), per-role RLS policies (Admin / Recruiter / Accounts), database backups.

## Website settings (complete, free only)

- **SEO:** professional title/description/keywords, canonical `https://prg-ai-recruitment.netlify.app`, OpenGraph + Twitter metadata, robots index/follow (`app/layout.tsx`).
- **Icon / app:** PRG monogram SVG favicon (`public/icon.svg`), theme color `#07182E`, web app manifest (`public/manifest.webmanifest`). No external images or fonts.
- **Crawler files:** `public/robots.txt` and `public/sitemap.xml` for the live URL.
- **Netlify:** `netlify.toml` sets build command `npm run build`, publish directory `out`, safe security headers (nosniff, referrer policy, same-origin framing, restricted permissions) and cache headers for hashed static assets. No CSP is added, to avoid breaking Supabase Auth/API in the browser.
- **Accessibility/performance:** semantic header/main/footer/sections, labelled form fields, focus-visible rings, touch-friendly 44px controls, responsive mobile-first layout, system fonts only, no heavy dependencies.
- **Live settings handled outside the repo:** Netlify env vars, Supabase Auth redirect (already set to the Netlify URL), running the `employer_inquiries` and `candidate_inquiries` SQL from `supabase/schema.sql`, and public staff sign-ups disabled after the first account.

## Modules

Dashboard (live stats + inbox alerts) • Demand Inbox • Candidate Inbox • Employers • Demands / Job Orders • Vacancies • Candidates • Pipeline & Applications (visual board + history) • Interviews • Documents checklist • Medical & Visa tracking • Agents • Payments & Accounts • Communication log • Reports + CSV export • AI Recruitment (smart matching scores, duplicate detection, smart search) • Settings & Roles.

## Supabase mapping

All modules load/save from Supabase when connected: employers, demands, vacancies, candidates, applications (pipeline stage = `applications.status`), interviews, documents checklist (`documents` table), agents, payments, messages (communication log), activity log (`activity_logs`). Existing column names are kept (`company_name`, `full_name`, `quantity`, ...).

Mapping limits (honest): a few UI-only fields have no dedicated column yet — candidate education/city/passport/CNIC/agent/medical/visa status, employer agreement, vacancy trade/demand link, application history, message summary/date. These are packed as JSON into an existing text column (`notes`/`benefits`/`body`, prefixed `__PRG_EXTRA__`) so nothing is lost in the app, but they are not individually queryable in SQL until real columns are added. Document *files* are not uploaded yet (checklist status only). Any signed-in staff user currently has full access; per-role restrictions are a later step.

## Tech

Next.js (App Router) + React + TypeScript + Tailwind CSS + `@supabase/supabase-js`. Static-export friendly for Netlify.

## AI roadmap (Phase 5)

Current AI Recruitment page uses honest rule-based smart matching (trade + skills + experience + country) and duplicate detection — no AI API key needed. Later: CV parsing, true AI candidate recommendations and natural-language search, after the core system + Supabase are stable.

## Roadmap status

- ✅ Phase 2–4 core modules: employers, demands, vacancies, candidates, pipeline, interviews, documents, medical/visa, agents, payments, communication, reports.
- ✅ Supabase integration in code: staff sign-in only (public sign-up disabled), load/save all modules, RLS authenticated-only, employers public policies removed in schema.
- ✅ Live: Netlify deployment, Supabase Auth/data, first staff login verified.
- ✅ `employer_inquiries` and `candidate_inquiries` SQL run in live Supabase; website submissions save with anonymous INSERT only and authenticated staff read/update.
- ✅ Staff Demand Inbox and Candidate Inbox with New badges, search/filter/detail/status workflow and conversion into Employer + Demand / Candidate records.
- ⏳ Phase 1 hardening: per-role RLS, private document storage, backups.
- ⏳ Phase 5: AI CV parsing / recommendations.

## Adding team photos

The public **Our Team** section is ready in `components/PublicSite.tsx`. When real staff photos arrive: put the group photo at `public/team/group.jpg`, individual photos in `public/team/` (for example `staff-1.jpg`), then set `TEAM_GROUP_PHOTO = "/team/group.jpg"` and add real entries to the `TEAM_MEMBERS` array (name, designation, photo path, optional role line). Until then it shows a polished team teaser with no fake people or invented names.
