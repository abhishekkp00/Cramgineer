-- Organize subject resources into the three student-facing content categories.
alter table public.notes
  add column if not exists content_type text not null default 'short_notes';

alter table public.notes
  drop constraint if exists notes_content_type_check;

alter table public.notes
  add constraint notes_content_type_check
  check (content_type in ('short_notes', 'cheat_sheet', 'important_questions'));

-- Important-question sets must never be priced below ₹9.
alter table public.notes
  drop constraint if exists notes_important_questions_minimum_price;

alter table public.notes
  add constraint notes_important_questions_minimum_price
  check (content_type <> 'important_questions' or price_paise >= 900);

create index if not exists notes_subject_content_type_idx
  on public.notes(subject_id, content_type, is_published);
