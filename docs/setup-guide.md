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

## Supabase environment

Copy the root `.env.example` to `frontend/.env.local`. When a Supabase project is ready, provide its Project URL and anon/publishable key as `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`. These browser values are public. The client emits a development warning and remains uninitialized while either value is missing.

Do not put a Gemini API key in frontend environment variables. Configure it as a backend secret when backend AI work begins. This setup does not create a Supabase project, schema, or deployed functions.