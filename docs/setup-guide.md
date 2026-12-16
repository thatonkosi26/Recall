# Setup guide

## Requirements

Install Node.js (20.19 or newer) and npm.

## Frontend

```sh
cd frontend
npm install
npm run dev
```

Use `npm run typecheck`, `npm run lint`, and `npm run build` to check the frontend. The dev server prints its local URL after startup.

## Supabase setup

1. Create a Supabase project and keep its database password and service-role key private.
2. In Authentication → Providers, enable Email. Choose whether email confirmation is required and configure the project's SMTP/email settings before testing registration.
3. Copy the root `.env.example` to `frontend/.env.local`. Set the Project URL and anon/publishable key as `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`. These browser values are public.
4. Install/use the Supabase CLI, run `supabase login`, `supabase link --project-ref <project-ref>`, then `supabase db push --dry-run --remote` and `supabase db push --remote` from the repository root. Prefer the migration workflow so remote migration history remains aligned with this repository; applying SQL directly in the remote SQL Editor bypasses that history.
5. Confirm the migration created the five public tables, RLS policies, and private `person-profile-images` bucket. Create a test account and verify registration, email confirmation (if enabled), sign-in, sign-out, the Management routes, and `/glasses`.
6. Run the frontend checks from `frontend`: `npm run typecheck`, `npm run lint`, `npm run build`. Run static migration contract checks from the root with `node --test tests/*.test.mjs`.

If credentials are missing, the app displays setup and empty states. It does not seed fake people, memories, reminders, or profile images into the interface or database.

Do not put a Gemini API key in frontend environment variables. For the Phase 6B controlled prototype, configure it as a Supabase Edge Function secret and deploy `analyze-conversation`; details are in [the Phase 6B prototype guide](phase-6b-readiness.md). Camera video is not recorded. Conversation sessions use the browser's experimental speech-recognition service and are only for informed, consenting test participants.

## Tables and relationships

- `profiles.id` → `auth.users.id` (one profile per account).
- `people.user_id` → `auth.users.id` (only explicitly enrolled people).
- `conversations.person_id`, `reminders.person_id`, and `consent_records.person_id` reference `(people.id, people.user_id)` together. This blocks a record owned by one account from pointing at another account's person.
- Removing a person cascades dependent database rows. A production person/account deletion workflow must also remove their private Storage objects.
- Profile images use `<auth-user-id>/<person-id>/<random-file-name>.<extension>` in the non-public bucket. Database records retain the object path, never a public URL.

## Environment variables

Only `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` belong in the browser environment. Never expose `SUPABASE_SERVICE_ROLE_KEY`, database credentials, or `GEMINI_API_KEY` to Vite. Configure backend secrets in Supabase Edge Functions when needed.

## Migration and test limits

This repository includes the initial migration and static SQL contract checks. They check that expected tables, RLS declarations, ownership foreign keys, and private image bucket rules are present; they do not execute PostgreSQL or prove policy behavior. The migration, FK behavior, account isolation, password/email flow, and Storage restrictions must be run against a local Supabase stack or real project before production. See `docs/phase-1-audit-report.md` for the current verification boundary.
