# Project overview

Recall is an AI-powered memory assistance application for people living with dementia or memory difficulties. The project aims to offer gentle support for recognizing familiar people, recalling conversations, and keeping track of reminders through a clear, accessible interface.

The frontend is a React, TypeScript, and Vite single-page app with a management workspace and a separate Smart Glasses view at `/glasses`. The management screens cover people, memory summaries, reminders, and settings. Supabase client, email/password auth, typed data services, one initial database migration, RLS and private Storage policies are present. Database-backed behavior depends on the connected Supabase project's migration and Auth settings being applied and verified. Facial recognition, conversation capture/processing, and Gemini integration are not implemented.
