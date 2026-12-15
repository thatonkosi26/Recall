# Recall Phase 1: Project Audit and Configuration

**Audit date:** 15 December 2026
**Scope:** Read-only technical audit plus essential documentation and environment-ignore corrections. No database, AI, or recognition features were deployed or added during this audit.

## A. Executive summary

The repository has a working React/Vite management interface, a separate Smart Glasses route, Supabase client/auth integration, typed data services, and a locally defined PostgreSQL migration with RLS and private Storage policies. Local frontend checks pass.

The app is **not yet ready for Phase 2**. The specified authoritative `docs/product-requirements.md` is absent, the remote database migration and Supabase Auth/Storage/RLS configuration have not been verified, and the only database tests inspect SQL text rather than executing it. The Supabase project appears linked based on the user's CLI output, but the supplied dry run targeted the local stack and did not apply anything remotely.

The local `frontend/.env.local` exists with both expected variables populated. Values were not printed or included in this report. A read-only request to the Supabase Auth settings endpoint returned HTTP 200, confirming basic URL/key connectivity. It does not verify Auth provider settings, account flows, the database, or Storage.

## B. Project architecture

### Repository layout

- `frontend/src/pages`: Management Overview, People, Memories, Reminders, Settings, and Smart Glasses.
- `frontend/src/components`: layout/navigation, person cards, reminder elements, shared glass panels, and webcam UI.
- `frontend/src/hooks`: webcam lifecycle and private profile image loading.
- `frontend/src/integrations/supabase`: client, authentication context, typed records, and service modules for profiles, people, conversations, reminders, consent, and profile images.
- `frontend/src/styles`: global and feature-specific styles; Tailwind CSS 4 is loaded from `index.css` using the Vite plugin.
- `supabase/migrations`: initial schema, RLS and Storage migration. There is no committed `supabase/config.toml` or Edge Function directory.
- `tests`: four Node test-runner checks over migration text.
- `docs`: setup, architecture, project overview, and this audit. `docs/product-requirements.md` is missing.

### Stack and configuration

Node `v22.23.2`; npm `10.9.8`. Installed top-level versions include React/React DOM `19.3.1`, React Router `7.18.7`, Vite `8.4.3`, TypeScript `5.9.3`, Tailwind CSS `4.3.5`, `@supabase/supabase-js` `2.120.0`, ESLint `10.17.0`, Sonner `2.0.8`, Zod `4.6.7`, React Hook Form `7.93.0`, Recharts `3.11.3`, and Lucide `1.92.0`.

Vite uses the React and Tailwind plugins. TypeScript uses separate app and Vite-config projects with strict unused-local/parameter checks. React Router uses a shared management layout and a separate `/glasses` route. Tailwind has no standalone config file, which is consistent with the current Tailwind 4 Vite setup.

## C. Supabase configuration

| Area | Local implementation | Live project verification |
| --- | --- | --- |
| Project linkage | The CLI output supplied by the user identifies a linked project. | Link is evidenced by that output; this audit did not query project settings. |
| URL and browser key | `frontend/.env.local` contains non-empty `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`; values withheld. The client initializes only when both are present. | A read-only HTTPS request to the Auth settings endpoint returned HTTP 200 using the configured browser key. This verifies endpoint/key connectivity only, not provider configuration or account flows. |
| PostgreSQL schema | One local migration defines `profiles`, `people`, `conversations`, `reminders`, and `consent_records`, indexes, triggers, constraints, and ownership foreign keys. | Not verified. The user's `db push --dry-run` output targeted local `127.0.0.1:54322`; it did not apply or inspect the remote migration. |
| RLS | Policies are declared for every application table and restrict account-owned rows. Composite person/account foreign keys prevent cross-account references. | Policy behavior has not been exercised against Postgres or the remote project. |
| Authentication | Email/password sign-up and sign-in, persistent sessions, sign-out, and route gates are implemented. | Provider settings, confirmation email delivery, and live account flows are unverified. |
| Storage | Migration creates private `person-profile-images`, limits size/MIME types, and scopes object policies to the account path. Client uses signed URLs. | Bucket creation and upload/read/delete restrictions are unverified remotely. |
| Edge Functions / Gemini | No functions or AI processing are implemented. | None deployed or configured. |

The browser key variable retains the legacy `ANON_KEY` name, though the setup docs say it may contain the publishable key. Consider renaming it to `VITE_SUPABASE_PUBLISHABLE_KEY` in a later configuration change to avoid confusion. Never put a service-role/secret key or Gemini key in a Vite variable.

## D. Environment and security audit

- Root `.env.example` contains only blank URL/key placeholders.
- `frontend/.env.local` is ignored by `frontend/.gitignore` and is not tracked. Root `.env.local` is also not tracked.
- During this audit, root `.gitignore` was tightened to ignore `.env.*` while keeping `.env.example` eligible for Git. This also protects names such as `.env.production`.
- A source scan found no common literal Gemini API key, Supabase secret-key, or JWT credential patterns in frontend source or Supabase files. Environment file contents were not printed.
- The service-role key is not referenced by frontend source. Do not treat the publishable/anon key as authorization; RLS is required.
- The private image bucket is safer than public URLs, but person deletion currently removes database rows without a complete associated Storage-object cleanup workflow. Implement that before real user data is stored.
- Consent records and a withdrawal service exist, but there is no user-facing consent review/withdrawal flow, and enrollment is not gated by a recorded consent check. Do not treat the current form's consent reminder as a consent record.
- Profile/settings preferences remain in browser local storage. They are not shared between accounts/devices.
- The migration test suite is static; passing it does not validate SQL syntax on the target Postgres version, RLS behavior, or Storage restrictions.

## E. Frontend functionality audit

| Feature | Status | Notes |
| --- | --- | --- |
| Management Overview | Partially implemented | Workspace navigation and supplied concept image render. The image is a fixed visual reference, not live account data. No account summary metrics are loaded. |
| People | Partially implemented | Account people can be listed/created and profile photos uploaded/removed. Service update/delete methods exist, but full profile editing and deletion are not exposed in the UI. No automatic enrollment/recognition is present. |
| Memories | Partially implemented | Reads conversation summaries and associated person names. UI is read-only; transcript capture, summary generation, and conversation create/edit/delete screens are absent. |
| Reminders | Implemented for current scope | Management UI performs create/read/update/delete through the Supabase service. The Smart Glasses view refreshes on focus and polls every 30 seconds; it is not using Realtime subscriptions. |
| Settings | Partially implemented | Profile name is loaded/saved through Supabase. Comfort preferences are stored in local storage. |
| Separate `/glasses` window | Implemented | Management opens a separate window; route is under the same auth gate. Basic HTTP route fallback was checked, not a browser-driven interaction test. |
| Webcam | Partially implemented | `getUserMedia()` requests video only, handles permission/device failures, and stops tracks on unmount. No audio/video upload or recording is implemented. Permission behavior was not exercised with a physical camera in this audit. |
| Glasses person/reminder panels | Partially implemented | Reads account data; it displays the first enrolled person and latest matching conversation. There is no face matching or person selection driven by recognition. |
| Subtitle / speech-to-text | Not implemented | Placeholder text only; microphone control changes UI state and does not capture audio. |
| Cross-window data sync | Partially implemented | Supabase data is refreshed on focus and by a 30-second timer; no Realtime channel. Local demo storage sync is no longer present. |
| Demo records | Not present in current worktree | The mock-data module and browser demo records were removed in the immediately preceding user-directed change. Empty/setup states are shown instead. The Overview concept image remains as previously requested. |

## F. Verification results

| Check | Result |
| --- | --- |
| `npm.cmd run typecheck` (from `frontend`) | Passed. |
| `npm.cmd run lint` (from `frontend`) | Passed. |
| `npm.cmd run build` (from `frontend`) | Passed. Vite reports a 563 kB minified JS chunk above its 500 kB advisory threshold. |
| `node --test tests/*.test.mjs` (repository root) | Passed: 4 static migration-contract tests. No live database was involved. |
| `git diff --check` | Passed; Git printed only Windows line-ending conversion notices. |
| Basic route requests | `/`, `/glasses`, `/people`, `/memories`, `/reminders`, and `/settings` returned HTTP 200 from an already-running Vite server at `localhost:5173`. A second server start was refused because that existing Vite process held the project lock. These HTTP responses verify SPA fallback only, not React rendering or auth flows. |
| Live Supabase API | Auth settings endpoint returned HTTP 200 in an approved read-only request. No response body or credential was emitted. |
| Remote database migration, RLS, Auth flows, Storage | Not verified. The provided dry-run targeted local Supabase and failed because no local Postgres was listening. Only the read-only Auth settings endpoint was reached successfully. |

## G. Outstanding issues, prioritized

1. **P0 — Product baseline:** add or restore `docs/product-requirements.md` so later work can be audited against the authoritative product scope.
2. **P1 — Remote setup:** run `npx supabase db push --dry-run --remote`, inspect the migration list, then apply with `npx supabase db push --remote` if the preview is correct. The earlier local-target dry run did not deploy anything.
3. **P1 — Live security checks:** confirm Email auth and URL allow-list settings, test registration/confirmation/login/logout, then use two accounts to verify RLS isolation and private image access.
4. **P1 — Deletion and consent:** implement a user-facing consent workflow and person/account deletion that also deletes Storage objects before production data is entered.
5. **P2 — Reproducible local Supabase:** add/maintain a committed CLI config and run `supabase start`/`supabase db reset` plus database-level tests if local Postgres validation is desired. This checkout currently has no `supabase/config.toml`.
6. **P2 — Frontend sync:** consider Realtime or explicit refresh actions if glasses updates must appear immediately rather than within 30 seconds/on focus.
7. **P2 — Bundle advisory:** consider route-level code splitting if production bundle growth becomes a concern.
8. **P2 — Repository state:** the Supabase foundation and recent UI cleanup are uncommitted in the current worktree; the migration and test files are currently untracked. Commit them before expecting a fresh checkout/CI run to include them.

## H. Phase 2 readiness

**Not ready for Phase 2 yet.** Local code checks pass and the client variables are configured locally, but the authoritative product requirements file is absent and the remote migration, Auth provider, RLS behavior, and Storage policies have not been verified. First restore the product specification, apply/confirm the migration on the linked remote project, and complete account-isolation and Storage tests. Then Phase 2 can proceed against a verified baseline.
