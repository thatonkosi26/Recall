# Recall

![Recall Smart Glasses living room HUD preview](frontend/public/recall-smart-glasses-preview.png)

Recall is an AI-powered memory assistance application designed to help people with dementia or memory difficulties. Its future smart-glasses-inspired experience is intended to support familiar-person recognition, conversation recall, and reminders.

## Technology stack

- React, TypeScript, and Vite
- Tailwind CSS
- React Router
- Supabase Auth, PostgreSQL, RLS, and private Storage
- Google Gemini API through secure backend integration (planned)
- React Hook Form and Zod
- Lucide React, Sonner, and Recharts

## Project structure

```text
frontend/                 React application
  public/                 Static assets
  src/                    Source code, grouped by UI domain
    components/           Layout, UI, and feature components
    integrations/supabase/ Supabase client, auth and data services
    pages/ hooks/ contexts/ services/ lib/ types/ utils/ styles/
supabase/
  functions/               Planned Edge Function locations
  migrations/             Database migration location
  seed.sql                Development seed placeholder
docs/                     Project and architecture documentation
tests/                    Test location
.env.example              Public frontend environment template
```

## Install and run

Requirements: Node.js and npm.

```sh
cd frontend
npm install
npm run dev
```

Vite prints the local development URL. From `frontend`, run `npm run typecheck`, `npm run lint`, and `npm run build`. From the repository root, run the available migration contract checks with `node --test tests/*.test.mjs`.

## Frontend

The main Recall window is the management workspace for people, memories, reminders, and preferences. Choose **Open Smart Glasses** to launch the separate HUD window. Both windows use account data from Supabase. Empty accounts show empty states instead of sample people or reminders. The glasses view includes experimental speech capture for controlled prototype sessions; see the Phase 6B guide before enabling it. The Overview image is the supplied visual reference, not an account record.

Recall's blue accent is Deep Sky Blue (`#00BFFF`), used sparingly across the glass UI. Phase 6B adds a controlled conversation-to-memory prototype; see [the Phase 6B guide](docs/phase-6b-readiness.md) for provider limitations, consent notice, and Supabase function setup.

On the **People** screen, use the picture button on a profile to set its image. Images are stored in the private profile image bucket and served through short-lived signed URLs. In `/glasses`, microphone capture starts only after an explicit button action and participant notice. Browser speech recognition may transmit audio to its provider. Recall stores the summary and pending memories, not the audio or full transcript.

## Environment variables

Copy the root `.env.example` to `frontend/.env.local` and set the Supabase project URL and publishable key:

```env
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=
```

These are public browser values, not secrets. Never add a Gemini API key to a `VITE_*` variable; configure it as a Supabase Edge Function secret as described in the Phase 6B guide.

## Supabase setup

Create a Supabase project separately, enable Email in Authentication, copy its Project URL and publishable key into `frontend/.env.local`, and apply the migration under `supabase/migrations`. See [the setup guide](docs/setup-guide.md) and [architecture notes](docs/architecture.md) for RLS, schema, test scope, and remaining deployment work. Without environment values, Recall displays setup and empty states and does not use sample account records.
