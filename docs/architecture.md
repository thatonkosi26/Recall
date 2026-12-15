# Recall architecture

Recall will use a React, TypeScript, and Vite frontend. Route-level screens will live in `frontend/src/pages`, with reusable components grouped by layout and domain. Shared hooks, contexts, types, and utilities will keep UI state and common behavior organized.

Supabase will provide the future database, authentication, and Edge Functions. The browser client belongs in `frontend/src/integrations/supabase`; it will read only the public project URL and anonymous/publishable key from Vite environment variables. Row Level Security and least-privilege policies should protect user data when a schema is introduced.

Sensitive AI work using Google Gemini will run on the backend through Supabase Edge Functions. The Gemini key must remain in backend secrets and must never be sent to or bundled into the browser. Planned functions may process conversations, generate summaries, recognize people, and manage reminders. No functions or database schema are implemented in this setup stage.

The frontend will call backend services through small integration/service modules. Forms will use React Hook Form with Zod validation; Sonner will provide notifications. React Router will handle navigation. Recharts is available for future needs but no charts are planned at this stage.
