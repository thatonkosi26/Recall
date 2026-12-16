# Recall architecture

Recall will use a React, TypeScript, and Vite frontend. Route-level screens will live in `frontend/src/pages`, with reusable components grouped by layout and domain. Shared hooks, contexts, types, and utilities will keep UI state and common behavior organized.

Supabase provides PostgreSQL, email/password authentication, and private Storage. The first migration is in `supabase/migrations`. The typed browser client belongs in `frontend/src/integrations/supabase`; it reads only the public project URL and publishable key from Vite environment variables. When these values are absent, the app shows setup and empty states without fake account records. When present, management routes and `/glasses` require a signed-in session.

Sensitive AI work using Google Gemini runs through the `analyze-conversation` Supabase Edge Function. The controlled prototype uses the browser speech-recognition adapter and only saves summaries and pending memories; audio and transcripts are not persisted. Its limitations and development setup are documented in [Phase 6B prototype guide](phase-6b-readiness.md).

The frontend calls separate services for profiles, people, conversations, memories, reminders, and profile image uploads. `profiles.id` references `auth.users.id`; each owned record carries `user_id`; conversations, reminders, and consent use composite person/user foreign keys to prevent cross-account references. Memories carry a composite owner/source-conversation foreign key; deleting a conversation cascades its memories.

## Security and privacy

RLS is enabled on all application tables, including memories. Policies restrict access to the authenticated account ID. The private `person-profile-images` bucket accepts JPEG, PNG, and WebP up to 8 MiB and requires the first object path segment to equal the authenticated user ID. The browser generates short-lived signed URLs. Never put a service-role key or Gemini secret in Vite variables.

RLS and Storage policies are defense in depth, not consent management or clinical safeguards. The prototype relies on an operator attestation that all test participants were informed and agreed; this is not a production consent or withdrawal workflow. Account/person deletion workflows must remove associated Storage objects as well as database rows. Production needs a privacy/legal review, retention policy, breach response, and accessibility/usability testing with intended users. The Phase 6B prototype limitations are documented in the linked guide.
