-- Keep cached two-page source previews private. The API adds a per-request watermark
-- before returning a preview to a student or guest.
update storage.buckets
set public = false
where id = 'note-previews';

drop policy if exists "Public can read note previews" on storage.objects;
