-- ============================================================================
-- PRG Employer + Candidate Portal schema
-- Project: PRG-AI-Recruitment (ref opoknurudummifziivdm)
--
-- ⚠️  DO NOT enable public sign-ups before running this whole file.
--     Today every staff table allows ANY authenticated user full access.
--     The moment employer/candidate sign-ups open, those users become
--     "authenticated" too. Section 6 below tightens all staff tables to
--     admin/staff profiles only. Run this file FIRST, then enable sign-ups.
--
-- ORDER OF OPERATIONS (parent/admin, in Supabase SQL Editor):
--   1. Edit the staff email in section 2 (the existing PRG staff login).
--   2. Run this entire file.
--   3. Verify: select * from public.profiles;  -> your staff row = 'admin'.
--   4. Auth > Providers > Email: enable sign-ups, keep email confirmation ON.
--   5. Auth > URL Configuration: Site URL + redirect
--      https://prg-ai-recruitment.netlify.app (already set).
-- ============================================================================

create extension if not exists pgcrypto;

-- ----------------------------------------------------------------------------
-- 1. Profiles: one row per auth user, with a role.
--    Public users may only create their own profile as employer/candidate.
--    admin/staff profiles can only be created by existing staff (or SQL).
-- ----------------------------------------------------------------------------
create table if not exists public.profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null check (role in ('admin','staff','employer','candidate')),
  full_name text,
  company_name text,
  contact_person text,
  designation text,
  email text,
  phone text,
  country text,
  city text,
  website text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.profiles enable row level security;

-- Role helpers (security definer so RLS policies can read profiles safely).
create or replace function public.current_profile_role()
returns text language sql stable security definer set search_path = public as $$
  select role from public.profiles where user_id = auth.uid()
$$;

create or replace function public.is_prg_staff()
returns boolean language sql stable security definer set search_path = public as $$
  select coalesce(public.current_profile_role() in ('admin','staff'), false)
$$;

drop policy if exists "own profile read" on public.profiles;
create policy "own profile read" on public.profiles
  for select to authenticated
  using (user_id = auth.uid() or public.is_prg_staff());

drop policy if exists "own profile create employer candidate" on public.profiles;
create policy "own profile create employer candidate" on public.profiles
  for insert to authenticated
  with check (
    (user_id = auth.uid() and role in ('employer','candidate'))
    or public.is_prg_staff()
  );

drop policy if exists "own profile update" on public.profiles;
create policy "own profile update" on public.profiles
  for update to authenticated
  using (user_id = auth.uid() or public.is_prg_staff())
  with check (
    -- users cannot promote themselves; staff can manage any profile
    public.is_prg_staff()
    or (user_id = auth.uid() and role = public.current_profile_role())
  );

drop policy if exists "staff delete profiles" on public.profiles;
create policy "staff delete profiles" on public.profiles
  for delete to authenticated using (public.is_prg_staff());

-- ----------------------------------------------------------------------------
-- 2. Seed the existing staff account as admin.
--    >>> REPLACE the email below with the existing PRG staff login email <<<
-- ----------------------------------------------------------------------------
insert into public.profiles (user_id, role, email)
select id, 'admin', email from auth.users
where email = 'REPLACE_WITH_STAFF_EMAIL'
on conflict (user_id) do update set role = 'admin';

-- ----------------------------------------------------------------------------
-- 3. Employer portal demands (owned by the employer who submitted them).
-- ----------------------------------------------------------------------------
create table if not exists public.portal_demands (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  reference text not null unique,
  company_name text not null,
  country text,
  city text,
  contact_person text,
  email text,
  phone text,
  positions jsonb not null default '[]'::jsonb,   -- [{industry,position,workers,...}]
  details jsonb not null default '{}'::jsonb,     -- joining date, interview, documents...
  document_paths text[] not null default '{}',    -- storage paths in employer-documents
  status text not null default 'Submitted' check (status in (
    'Submitted','Under Review','Approved','Recruitment in Progress',
    'Interview Stage','Selected','Documentation','Visa Processing',
    'Completed','On Hold','Rejected')),
  staff_notes text,                               -- internal; hidden from employer by app query
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.portal_demands enable row level security;

drop policy if exists "employer own demands read" on public.portal_demands;
create policy "employer own demands read" on public.portal_demands
  for select to authenticated
  using (owner_id = auth.uid() or public.is_prg_staff());

drop policy if exists "employer own demands insert" on public.portal_demands;
create policy "employer own demands insert" on public.portal_demands
  for insert to authenticated
  with check (
    (owner_id = auth.uid() and public.current_profile_role() = 'employer')
    or public.is_prg_staff()
  );

drop policy if exists "employer own demands update" on public.portal_demands;
create policy "employer own demands update" on public.portal_demands
  for update to authenticated
  using (owner_id = auth.uid() or public.is_prg_staff())
  with check (owner_id = auth.uid() or public.is_prg_staff());

drop policy if exists "staff delete demands" on public.portal_demands;
create policy "staff delete demands" on public.portal_demands
  for delete to authenticated using (public.is_prg_staff());

-- ----------------------------------------------------------------------------
-- 4. Candidate portal profile + applications.
-- ----------------------------------------------------------------------------
create table if not exists public.candidate_profiles (
  owner_id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  phone text,
  email text,
  city text,
  trade text,
  experience_years int check (experience_years is null or experience_years between 0 and 60),
  education text,
  skills text,
  languages text,
  preferred_country text,
  passport_status text,
  cv_path text,                                   -- storage path in candidate-cvs
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.candidate_profiles enable row level security;

drop policy if exists "candidate own profile all" on public.candidate_profiles;
create policy "candidate own profile all" on public.candidate_profiles
  for all to authenticated
  using (owner_id = auth.uid() or public.is_prg_staff())
  with check (owner_id = auth.uid() or public.is_prg_staff());

create table if not exists public.candidate_applications (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  job_title text not null,
  industry text,
  preferred_country text,
  message text,
  status text not null default 'Submitted' check (status in (
    'Submitted','Under Review','Shortlisted','Interview Stage','Selected',
    'Documentation','Visa Processing','Completed','On Hold','Rejected')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.candidate_applications enable row level security;

drop policy if exists "candidate own applications all" on public.candidate_applications;
create policy "candidate own applications all" on public.candidate_applications
  for all to authenticated
  using (owner_id = auth.uid() or public.is_prg_staff())
  with check (owner_id = auth.uid() or public.is_prg_staff());

-- Portal messaging (employer/candidate <-> PRG staff).
create table if not exists public.portal_messages (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  sender_role text not null check (sender_role in ('employer','candidate','staff')),
  body text not null check (char_length(body) between 1 and 4000),
  created_at timestamptz not null default now()
);
alter table public.portal_messages enable row level security;

drop policy if exists "portal messages own or staff" on public.portal_messages;
create policy "portal messages own or staff" on public.portal_messages
  for all to authenticated
  using (owner_id = auth.uid() or public.is_prg_staff())
  with check (owner_id = auth.uid() or public.is_prg_staff());

-- ----------------------------------------------------------------------------
-- 5. Private storage buckets for documents / CVs.
--    File path convention: <auth.uid()>/<filename>  (first folder = owner)
-- ----------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('employer-documents','employer-documents', false, 10485760,
   array['application/pdf','image/jpeg','image/png','image/webp',
         'application/msword',
         'application/vnd.openxmlformats-officedocument.wordprocessingml.document']),
  ('candidate-cvs','candidate-cvs', false, 10485760,
   array['application/pdf','image/jpeg','image/png','image/webp',
         'application/msword',
         'application/vnd.openxmlformats-officedocument.wordprocessingml.document'])
on conflict (id) do update
  set public = false,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "portal files owner or staff" on storage.objects;
create policy "portal files owner or staff" on storage.objects
  for all to authenticated
  using (
    bucket_id in ('employer-documents','candidate-cvs')
    and ((storage.foldername(name))[1] = auth.uid()::text or public.is_prg_staff())
  )
  with check (
    bucket_id in ('employer-documents','candidate-cvs')
    and ((storage.foldername(name))[1] = auth.uid()::text or public.is_prg_staff())
  );

-- ----------------------------------------------------------------------------
-- 6. CRITICAL HARDENING: staff tables become admin/staff-only.
--    Without this, any registered employer/candidate could read/write all
--    staff data. Anon INSERT into the two inquiry tables stays as-is.
-- ----------------------------------------------------------------------------
do $$
declare t text;
begin
  foreach t in array array['employers','candidates','vacancies','applications',
    'messages','ai_activity_logs','demands','agents','interviews','documents',
    'payments','activity_logs']
  loop
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists "authenticated full access (app)" on public.%I', t);
    execute format('drop policy if exists "staff only access" on public.%I', t);
    execute format(
      'create policy "staff only access" on public.%I
         for all to authenticated
         using (public.is_prg_staff()) with check (public.is_prg_staff())', t);
  end loop;
end $$;

-- Inquiry inboxes: staff read/manage; public anon insert unchanged.
drop policy if exists "authenticated full access employer inquiries" on public.employer_inquiries;
drop policy if exists "staff manage employer inquiries" on public.employer_inquiries;
create policy "staff manage employer inquiries" on public.employer_inquiries
  for all to authenticated
  using (public.is_prg_staff()) with check (public.is_prg_staff());

drop policy if exists "authenticated full access candidate inquiries" on public.candidate_inquiries;
drop policy if exists "staff manage candidate inquiries" on public.candidate_inquiries;
create policy "staff manage candidate inquiries" on public.candidate_inquiries
  for all to authenticated
  using (public.is_prg_staff()) with check (public.is_prg_staff());

-- NOTE: older permissive policies with other names may still exist on staff
-- tables from early development. After running this file, check
-- Database > Policies: every staff table should show only "staff only access"
-- (plus the two anon-insert inquiry policies). Delete any leftover
-- "authenticated ... using (true)" policy you find.
