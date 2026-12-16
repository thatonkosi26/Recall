# Project overview

Recall is an AI-powered memory assistance application for people living with dementia or memory difficulties. The project aims to offer gentle support for recognizing familiar people, recalling conversations, and keeping track of reminders through a clear, accessible interface.

The frontend is a React, TypeScript, and Vite single-page app with a management workspace and a separate Smart Glasses view at `/glasses`. The management screens cover people, conversation summaries and candidate memories, reminders, and settings. Supabase client, email/password auth, typed data services, migrations, RLS and private Storage policies are present. Phase 6B adds experimental browser speech capture and a Gemini Supabase Edge Function; the migration and function must still be deployed to a development Supabase project. See the Phase 6B prototype guide for limitations and setup. Facial recognition remains experimental.
