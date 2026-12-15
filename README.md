# Recall

![Recall Smart Glasses living room HUD preview](frontend/public/recall-smart-glasses-preview.png)

Recall is an AI-powered memory assistance application designed to help people with dementia or memory difficulties. Its future smart-glasses-inspired experience is intended to support familiar-person recognition, conversation recall, and reminders.

## Technology stack

- React, TypeScript, and Vite
- Tailwind CSS
- React Router
- Supabase (planned backend and database)
- Google Gemini API through secure backend integration (planned)
- React Hook Form and Zod
- Lucide React, Sonner, and Recharts

## Project structure

```text
frontend/                 React application
  public/                 Static assets
  src/                    Source code, grouped by UI domain
    components/           Layout, UI, and feature components
    integrations/supabase/ Supabase client setup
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

Vite prints the local development URL. For a production build, run `npm run build`. Run TypeScript checks with `npm run typecheck`.

## Frontend demo

The main Recall window is the management workspace for people, memories, reminders, and preferences. Choose **Open Smart Glasses** to launch the separate HUD window. The glasses view has camera and microphone demo switches, status, battery, mock reminders, a familiar-person card, and a clearly marked sample subtitle. It does not perform recognition or speech-to-text.

Recall's blue accent is Deep Sky Blue (`#00BFFF`), used sparingly across the glass UI.

On the **People** screen, use the picture button on any person to choose a JPG, PNG, or WebP image. Recall resizes the image and saves it in this browser, where it appears on that person's cards, including the Smart Glasses window. Use the remove button on the avatar to restore the initials placeholder. These are local demo profiles; photos are not uploaded or synced.

## Environment variables

Copy the root `.env.example` to `frontend/.env.local` and set the Supabase project URL and anonymous/publishable key when a project is available:

```env
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=
```

These are public browser values, not secrets. Never add a Gemini API key to a `VITE_*` variable; configure it as a backend secret when AI functionality is implemented.

## Supabase setup

Create a Supabase project separately, then copy its Project URL and anon/publishable key into `frontend/.env.local`. The application currently prepares the client only; it does not connect to a real project, create tables, or deploy Edge Functions. Add database schema and access policies through migrations before storing user data.
