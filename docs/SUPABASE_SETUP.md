# Supabase setup

## Local environment
Copy .env.example to .env.local and set:
- NEXT_PUBLIC_SUPABASE_URL
- NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY

Never put a service-role key in a NEXT_PUBLIC variable or commit it.

## Database
In Supabase Dashboard, open SQL Editor and run:
supabase/migrations/202701010001_initial_schema.sql

The migration creates profiles, semesters, subjects, notes, private Drive asset metadata, and purchases with Row Level Security (RLS).

## Google OAuth
1. Open Authentication > Sign In / Providers > Google in Supabase.
2. Configure the Google OAuth client ID and client secret obtained from Google Cloud Console.
3. Add the Supabase callback URL shown in provider setup to the Google OAuth client's authorized redirect URIs.
4. In Authentication > URL Configuration, set the local site URL to http://localhost:3000.
5. Add http://localhost:3000/auth/callback to the allowed redirect URLs.
6. Enable Google provider and save.

The Google client secret belongs in Supabase provider settings, not this repository.

## First administrator
After signing in once with the intended owner Google account, find that account UUID in Authentication > Users. In SQL Editor run:

    update public.profiles
    set role = 'admin'
    where id = 'PASTE_AUTH_USER_UUID_HERE'
      and lower(email) = 'abhishekkrpr00@gmail.com';

Do not grant admin based on a client-side email check. The database role is authoritative.

## Current code
- src/lib/supabase/client.ts creates a browser client.
- src/lib/supabase/server.ts creates a server client using cookies.
- middleware.ts refreshes Auth cookies.
- /auth/callback exchanges the OAuth code for a session.

The sign-in UI and protected admin routes are implemented in a subsequent step.
