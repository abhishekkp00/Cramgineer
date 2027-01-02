-- Public previews contain only the first two pages. Original PDFs remain private in Google Drive.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('note-previews', 'note-previews', true, 10485760, array['application/pdf'])
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Public can read note previews" on storage.objects;
create policy "Public can read note previews"
on storage.objects for select
to anon, authenticated
using (bucket_id = 'note-previews');

drop policy if exists "Admins manage note previews" on storage.objects;
create policy "Admins manage note previews"
on storage.objects for all
to authenticated
using (bucket_id = 'note-previews' and (select public.is_admin()))
with check (bucket_id = 'note-previews' and (select public.is_admin()));
