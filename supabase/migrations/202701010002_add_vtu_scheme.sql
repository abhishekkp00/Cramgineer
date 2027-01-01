-- Add VTU scheme ownership to each semester.
alter table public.semesters
  add column if not exists scheme text;

update public.semesters
set scheme = case
  when semester_number = 5 then '2022'
  when semester_number = 3 then '2025'
  else coalesce(scheme, '2022')
end
where scheme is null;

alter table public.semesters
  alter column scheme set not null;

alter table public.semesters
  drop constraint if exists semesters_scheme_check;

alter table public.semesters
  add constraint semesters_scheme_check
  check (scheme in ('2022', '2025'));

alter table public.semesters
  drop constraint if exists semesters_semester_number_key;

alter table public.semesters
  drop constraint if exists semesters_scheme_semester_number_key;

alter table public.semesters
  add constraint semesters_scheme_semester_number_key
  unique (scheme, semester_number);
