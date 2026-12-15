# Recall architecture

Recall will use a React, TypeScript, and Vite frontend. Route-level screens will live in `frontend/src/pages`, with reusable components grouped by layout and domain. Shared hooks, contexts, types, and utilities will keep UI state and common behavior organized.

Supabase provides PostgreSQL, email/password authentication, and private Storage. The first migration is in `supabase/migrations`. The typed browser client belongs in `frontend/src/integrations/supabase`; it reads only the public project URL and publishable key from Vite environment variables. When these values are absent, the app shows setup and empty states without fake account records. When present, management routes and `/glasses` require a signed-in session.

Sensitive AI work using Google Gemini must run on a Supabase Edge Function. A future function should accept only an explicitly submitted transcript for an enrolled person with the required consent, call Gemini using a server-side secret, and return a concise summary and proposed reminder data for human confirmation. Save the approved conversation only after confirmation; never automatically save proposed reminders. Do not persist raw audio or video by default. No AI function, facial recognition, or transcript capture is implemented.

The frontend calls separate services for profiles, people, conversations, reminders, and profile image uploads. `profiles.id` references `auth.users.id`; each owned record carries `user_id`; conversations, reminders, and consent use composite person/user foreign keys to prevent cross-account references. Deleting an enrolled person cascades its summaries, reminders, consent records, and Storage references in the database (the file itself should also be removed by the deletion workflow before deployment).

## Security and privacy

RLS is enabled on all five application tables. Policies restrict access to the authenticated account ID. The private `person-profile-images` bucket accepts JPEG, PNG, and WebP up to 8 MiB and requires the first object path segment to equal the authenticated user ID. The browser generates short-lived signed URLs. Never put a service-role key or Gemini secret in Vite variables.

RLS and Storage policies are defense in depth, not consent management or clinical safeguards. A family member's account does not itself prove the enrolled person's consent or legal authority. Consent record and withdrawal service methods exist, but an end-user consent review/withdrawal workflow is still required before real-world use. Account/person deletion workflows must remove associated Storage objects as well as database rows. Deployment needs a privacy/legal review, retention policy, breach response, and accessibility/usability testing with intended users. Camera preview remains browser-only in the current UI; microphone toggle is a demo control and does not capture audio.
