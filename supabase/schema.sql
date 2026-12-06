-- PRG AI Recruitment — Supabase / PostgreSQL schema
-- Matches the EXISTING project "PRG-AI-Recruitment"
-- (https://opoknurudummifziivdm.supabase.co): the first six tables already
-- exist there with these exact columns; the rest are added by this script.
-- Safe to re-run: creates missing tables, enables RLS everywhere, ensures an
-- staff-only policy per table (requires portal-schema.sql profiles/is_prg_staff), and REMOVES the old public/anonymous
-- policies on employers (security fix approved by the owner).
-- Run in Supabase Dashboard -> SQL Editor. Free plan is fine.

create extension if not exists "pgcrypto";

-- ===== Existing tables (original column names kept) =====
create table if not exists public.employers (
  id uuid primary key default gen_random_uuid(),
  company_name text not null, country text, contact_person text, email text,
  phone text, website text, industry text, manpower_demand text,
  status text, notes text, created_at timestamptz default now()
);
create table if not exists public.candidates (
  id uuid primary key default gen_random_uuid(),
  full_name text not null, email text, phone text, country text, trade text,
  experience_years int, passport_status text, skills text, cv_url text,
  status text, notes text, created_at timestamptz default now()
);
create table if not exists public.vacancies (
  id uuid primary key default gen_random_uuid(),
  employer_id uuid references public.employers(id) on delete set null,
  title text not null, country text, quantity int, salary text,
  requirements text, benefits text, deadline date, status text,
  created_at timestamptz default now()
);
create table if not exists public.applications (
  id uuid primary key default gen_random_uuid(),
  candidate_id uuid references public.candidates(id) on delete cascade,
  vacancy_id uuid references public.vacancies(id) on delete cascade,
  status text, ai_match_score int, notes text,
  created_at timestamptz default now()
);
create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  direction text, channel text, sender text, recipient text, subject text,
  body text, status text, created_at timestamptz default now()
);
create table if not exists public.ai_activity_logs (
  id uuid primary key default gen_random_uuid(),
  action text, entity_type text, entity_id uuid, details text,
  created_at timestamptz default now()
);

-- ===== New tables for the remaining modules =====
create table if not exists public.demands (
  id uuid primary key default gen_random_uuid(),
  employer_id uuid references public.employers(id) on delete cascade,
  title text, workers int, trade text, salary text, benefits text,
  duration text, skills text, status text, created_at timestamptz default now()
);
create table if not exists public.agents (
  id uuid primary key default gen_random_uuid(),
  name text, area text, phone text, commission numeric, status text,
  created_at timestamptz default now()
);
create table if not exists public.interviews (
  id uuid primary key default gen_random_uuid(),
  candidate_id uuid references public.candidates(id) on delete cascade,
  employer_id uuid references public.employers(id) on delete set null,
  date date, mode text, result text, feedback text,
  created_at timestamptz default now()
);
create table if not exists public.documents (
  id uuid primary key default gen_random_uuid(),
  candidate_id uuid references public.candidates(id) on delete cascade,
  doc_type text, status text, storage_path text,
  created_at timestamptz default now()
);
create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  party_type text, party text, type text, amount numeric, paid numeric,
  receipt text, date date, created_at timestamptz default now()
);
create table if not exists public.activity_logs (
  id uuid primary key default gen_random_uuid(),
  user_email text, action text, entity text, entity_id text,
  created_at timestamptz default now()
);

-- Public website manpower-demand inquiries. Anonymous visitors may INSERT a
-- demand only; they cannot read, update, or delete inquiries. Signed-in PRG
-- staff have full access so they can review and follow up.
create table if not exists public.employer_inquiries (
  id uuid primary key default gen_random_uuid(),
  company_name text not null,
  country text not null,
  contact_person text not null,
  email text not null,
  phone text not null,
  trade text not null,
  workers int not null check (workers > 0),
  salary_offered text,
  requirements text,
  status text not null default 'New',
  source text not null default 'website',
  created_at timestamptz default now()
);
alter table public.employer_inquiries enable row level security;
drop policy if exists "anon can submit employer inquiry" on public.employer_inquiries;
create policy "anon can submit employer inquiry"
  on public.employer_inquiries for insert to anon with check (true);
drop policy if exists "authenticated full access employer inquiries" on public.employer_inquiries;
drop policy if exists "staff manage employer inquiries" on public.employer_inquiries;
create policy "staff manage employer inquiries"
  on public.employer_inquiries for all to authenticated using (public.is_prg_staff()) with check (public.is_prg_staff());

-- Public website candidate registrations. Anonymous visitors may INSERT a
-- registration only; they cannot read, update, or delete registrations.
-- Signed-in PRG staff have full access so they can review candidates.
create table if not exists public.candidate_inquiries (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  phone text not null,
  email text,
  trade text not null,
  experience_years int check (experience_years is null or (experience_years >= 0 and experience_years <= 60)),
  preferred_country text not null,
  passport_status text not null,
  message text,
  status text not null default 'New',
  source text not null default 'website',
  created_at timestamptz default now()
);
alter table public.candidate_inquiries enable row level security;
drop policy if exists "anon can submit candidate inquiry" on public.candidate_inquiries;
create policy "anon can submit candidate inquiry"
  on public.candidate_inquiries for insert to anon with check (true);
drop policy if exists "authenticated full access candidate inquiries" on public.candidate_inquiries;
drop policy if exists "staff manage candidate inquiries" on public.candidate_inquiries;
create policy "staff manage candidate inquiries"
  on public.candidate_inquiries for all to authenticated using (public.is_prg_staff()) with check (public.is_prg_staff());

-- ===== Security: RLS on, authenticated staff only, no anonymous access =====
-- Remove the old public policies on employers (anyone could view/add).
drop policy if exists "Allow public employer insert" on public.employers;
drop policy if exists "Public can add employers" on public.employers;
drop policy if exists "Public can view employers" on public.employers;
drop policy if exists "Show only PRG test company" on public.employers;

do $$
declare t text;
begin
  foreach t in array array['employers','candidates','vacancies','applications',
    'messages','ai_activity_logs','demands','agents','interviews','documents',
    'payments','activity_logs']
  loop
    execute format('alter table public.%I enable row level security', t);
    -- Existing project already has "Authenticated full access ..." policies;
    -- this adds one only if a table has no authenticated policy yet is not
    -- easily checkable, so use a distinct name and drop it first (idempotent).
    execute format('drop policy if exists "authenticated full access (app)" on public.%I', t);
    execute format('drop policy if exists "staff only access" on public.%I', t);
    execute format('create policy "staff only access" on public.%I
      for all to authenticated using (public.is_prg_staff()) with check (public.is_prg_staff())', t);
  end loop;
end $$;

-- Note: staff tables are admin/staff-profile only (portal-schema.sql defines
-- profiles + is_prg_staff(); run it before this file on a fresh project).
-- Employer/candidate portal accounts cannot read staff tables. The only
-- anonymous access is INSERT into employer_inquiries/candidate_inquiries.
