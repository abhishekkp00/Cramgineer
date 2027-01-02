-- Allow a signed-in user to edit only their own public profile fields.
drop policy if exists "Users update own profile" on public.profiles;
create policy "Users update own profile" on public.profiles
for update to authenticated
using (id = (select auth.uid()))
with check (id = (select auth.uid()));

grant update (full_name, avatar_url) on public.profiles to authenticated;
