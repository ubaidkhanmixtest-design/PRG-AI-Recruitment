-- PRG AI Recruitment — Supabase / PostgreSQL schema
-- Run this in Supabase Dashboard -> SQL Editor.
-- Security: RLS is ENABLED on every table with authenticated-only policies.
-- Do NOT add public/anonymous policies for real candidate/employer data.
-- Refine policies per role (Admin/Recruiter/Accounts) before production.

create extension if not exists "pgcrypto";

create table if not exists public.employers (
  id uuid primary key default gen_random_uuid(),
  company text not null, country text, contact text, email text, phone text,
  industry text, agreement text default 'Pending', status text default 'Active',
  created_at timestamptz default now(), updated_at timestamptz default now()
);

create table if not exists public.demands (
  id uuid primary key default gen_random_uuid(),
  employer_id uuid references public.employers(id) on delete cascade,
  title text not null, workers int default 0, trade text, salary text,
  benefits text, duration text, skills text, status text default 'Open',
  created_at timestamptz default now()
);

create table if not exists public.vacancies (
  id uuid primary key default gen_random_uuid(),
  employer_id uuid references public.employers(id) on delete set null,
  demand_id uuid references public.demands(id) on delete set null,
  title text not null, country text, trade text, required int default 0,
  salary text, skills text, status text default 'Open',
  created_at timestamptz default now()
);

create table if not exists public.agents (
  id uuid primary key default gen_random_uuid(),
  name text not null, area text, phone text, commission numeric default 0,
  status text default 'Active', created_at timestamptz default now()
);

create table if not exists public.candidates (
  id uuid primary key default gen_random_uuid(),
  name text not null, trade text, experience int default 0, education text,
  country text, city text, phone text, passport text, cnic text, skills text,
  agent_id uuid references public.agents(id) on delete set null,
  status text default 'New', medical_status text default 'Pending',
  visa_status text default 'Not Applied', visa_expiry date,
  docs jsonb default '{}'::jsonb,
  created_at timestamptz default now(), updated_at timestamptz default now(),
  unique (passport), unique (cnic)
);

create table if not exists public.applications (
  id uuid primary key default gen_random_uuid(),
  candidate_id uuid references public.candidates(id) on delete cascade,
  vacancy_id uuid references public.vacancies(id) on delete cascade,
  stage text default 'Applied', notes text, assigned_to text,
  history jsonb default '[]'::jsonb,
  created_at timestamptz default now(), updated_at timestamptz default now(),
  unique (candidate_id, vacancy_id)
);

create table if not exists public.interviews (
  id uuid primary key default gen_random_uuid(),
  candidate_id uuid references public.candidates(id) on delete cascade,
  employer_id uuid references public.employers(id) on delete set null,
  date date, mode text, result text default 'Pending', feedback text,
  created_at timestamptz default now()
);

create table if not exists public.documents (
  id uuid primary key default gen_random_uuid(),
  candidate_id uuid references public.candidates(id) on delete cascade,
  doc_type text not null, status text default 'Pending',
  storage_path text, -- private Supabase Storage bucket path (signed URLs only)
  created_at timestamptz default now(), unique (candidate_id, doc_type)
);

create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  party_type text, party text, type text,
  amount numeric default 0, paid numeric default 0,
  receipt text, date date default current_date,
  created_at timestamptz default now()
);

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  party_type text, party text, channel text, summary text,
  date date default current_date, created_at timestamptz default now()
);

create table if not exists public.ai_activity_logs (
  id uuid primary key default gen_random_uuid(),
  action text, details jsonb default '{}'::jsonb,
  created_at timestamptz default now()
);

create table if not exists public.activity_logs (
  id uuid primary key default gen_random_uuid(),
  user_email text, action text, entity text, entity_id text,
  created_at timestamptz default now()
);

-- Row Level Security: authenticated users only (no anonymous access).
do $$
declare t text;
begin
  foreach t in array array['employers','demands','vacancies','agents','candidates',
    'applications','interviews','documents','payments','messages',
    'ai_activity_logs','activity_logs']
  loop
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists "authenticated full access" on public.%I', t);
    execute format('create policy "authenticated full access" on public.%I
      for all to authenticated using (true) with check (true)', t);
  end loop;
end $$;
