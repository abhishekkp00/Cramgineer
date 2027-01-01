create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text,
  avatar_url text,
  role text not null default 'student' check (role in ('student', 'admin')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.semesters (
  id uuid primary key default gen_random_uuid(),
  semester_number smallint not null unique check (semester_number between 1 and 8),
  name text not null,
  is_published boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.subjects (
  id uuid primary key default gen_random_uuid(),
  semester_id uuid not null references public.semesters(id) on delete cascade,
  subject_code text not null,
  title text not null,
  description text,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  unique (semester_id, subject_code)
);

create table if not exists public.notes (
  id uuid primary key default gen_random_uuid(),
  subject_id uuid not null references public.subjects(id) on delete cascade,
  title text not null,
  description text,
  note_type text not null check (note_type in ('module', 'complete_subject')),
  module_number smallint check (module_number between 1 and 10),
  price_paise integer not null check (price_paise >= 0),
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check ((note_type = 'module' and module_number is not null) or
         (note_type = 'complete_subject' and module_number is null))
);

-- Keep Drive identifiers out of the student-readable catalogue table.
create table if not exists public.note_assets (
  note_id uuid primary key references public.notes(id) on delete cascade,
  drive_file_id text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.purchases (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.profiles(id) on delete restrict,
  note_id uuid not null references public.notes(id) on delete restrict,
  amount_paise integer not null check (amount_paise >= 0),
  currency text not null default 'INR' check (currency = 'INR'),
  status text not null default 'pending' check (status in ('pending', 'paid', 'failed', 'refunded')),
  provider text,
  provider_order_id text,
  provider_payment_id text,
  paid_at timestamptz,
  created_at timestamptz not null default now(),
  unique (student_id, note_id)
);

create index if not exists subjects_semester_idx on public.subjects(semester_id);
create index if not exists notes_subject_idx on public.notes(subject_id);
create index if not exists purchases_student_status_idx on public.purchases(student_id, status);

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, email, full_name, avatar_url)
  values (
    new.id, coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name'),
    new.raw_user_meta_data ->> 'avatar_url'
  ) on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
for each row execute procedure public.handle_new_user();

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and role = 'admin'
  );
$$;

alter table public.profiles enable row level security;
alter table public.semesters enable row level security;
alter table public.subjects enable row level security;
alter table public.notes enable row level security;
alter table public.note_assets enable row level security;
alter table public.purchases enable row level security;

drop policy if exists "Profiles readable by owner or admin" on public.profiles;
create policy "Profiles readable by owner or admin" on public.profiles
for select to authenticated using (id = (select auth.uid()) or (select public.is_admin()));
drop policy if exists "Admins manage profiles" on public.profiles;
create policy "Admins manage profiles" on public.profiles
for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

drop policy if exists "Published semesters readable" on public.semesters;
create policy "Published semesters readable" on public.semesters
for select to anon, authenticated using (is_published or (select public.is_admin()));
drop policy if exists "Admins manage semesters" on public.semesters;
create policy "Admins manage semesters" on public.semesters
for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

drop policy if exists "Published subjects readable" on public.subjects;
create policy "Published subjects readable" on public.subjects
for select to anon, authenticated using (
  (is_published and exists (
    select 1 from public.semesters s where s.id = semester_id and s.is_published
  )) or (select public.is_admin())
);
drop policy if exists "Admins manage subjects" on public.subjects;
create policy "Admins manage subjects" on public.subjects
for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

drop policy if exists "Published notes readable" on public.notes;
create policy "Published notes readable" on public.notes
for select to anon, authenticated using (
  (is_published and exists (
    select 1 from public.subjects s join public.semesters sem on sem.id = s.semester_id
    where s.id = subject_id and s.is_published and sem.is_published
  )) or (select public.is_admin())
);
drop policy if exists "Admins manage notes" on public.notes;
create policy "Admins manage notes" on public.notes
for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

drop policy if exists "Admins manage note assets" on public.note_assets;
create policy "Admins manage note assets" on public.note_assets
for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

drop policy if exists "Students read own purchases" on public.purchases;
create policy "Students read own purchases" on public.purchases
for select to authenticated using (student_id = (select auth.uid()) or (select public.is_admin()));
drop policy if exists "Admins manage purchases" on public.purchases;
create policy "Admins manage purchases" on public.purchases
for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

grant usage on schema public to anon, authenticated;
grant select on public.semesters, public.subjects, public.notes to anon, authenticated;
grant select on public.profiles, public.purchases to authenticated;
grant select, insert, update, delete on public.note_assets to authenticated;
