# Cramgineer

A lightweight VTU notes marketplace for 3rd- and 5th-semester students.

## Initial stack
- Next.js App Router + TypeScript
- Tailwind CSS
- Supabase (planned: PostgreSQL, Google OAuth, role-aware access)
- UPI payment provider integration (planned; payment must be verified server-side)
- Private Google Drive files (planned; never expose raw Drive URLs publicly)

## Development
```bash
npm install
npm run dev
```

Copy `.env.example` to `.env.local` and fill values only when the corresponding integrations are configured. Never commit secrets.

## Security principles
- Admin authorization is enforced on the server, not by client-side email checks.
- A successful payment is granted only after provider-side verification/webhook validation.
- PDF access is checked against a server-side purchase record.
- Google Drive files remain private; the application must not expose permanent public links.

## Project status
Step 1: repository foundation and responsive storefront shell.
