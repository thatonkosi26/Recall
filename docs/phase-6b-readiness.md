# Phase 6B controlled prototype

## What is implemented

- Smart Glasses session control with deliberate start, stop, cancel, a participant notice/attestation checkbox, visible listening state, and elapsed time.
- Replaceable speech provider boundary with an initial browser Web Speech adapter (`en-ZA`, continuous recognition, interim/final results).
- Temporary transcript held in browser memory and sent only to the authenticated `analyze-conversation` Supabase Edge Function. It is cleared after successful processing or cancellation. On failure it remains in page memory for retry or discard; it is never written to Supabase or logged by this application.
- One Gemini request creates a concise summary, topics/events, conversation-level named entities, uncertainties/conflicts, and candidate memories. Model output is validated in the function before one transactional RPC stores it.
- Existing `conversations` table extended in place; new owner-scoped `memories` table uses a composite owner/source-conversation foreign key and RLS. Candidate memories start pending. Rejection deletes the candidate content. Conversation deletion cascades source memories.
- Memories interface separates pending candidates from confirmed memories; candidates can be edited, confirmed, rejected, or deleted. Conversation summaries can be reviewed or deleted. Summaries are labelled AI-generated until manually reviewed.

## Speech recognition choice and limits

The prototype uses the browser Web Speech API because it avoids building and deploying a separate audio transport/STT backend. The adapter is replaceable in `frontend/src/services/speechRecognition.ts`. It requests recognition only after the user starts a session and sets `en-ZA`.

This is not local recognition: Chrome/Edge may send audio to their configured speech service. Service availability and South African English accuracy depend on browser, OS, connection, microphone, and provider. Browser support and long-session behavior vary; this prototype is intended for short controlled demos and has not been tested across browsers or with native South African accents. No speaker diarisation is implemented. A recognized face is never used to attribute speech.

## Gemini model and Free Tier status

The Edge Function defaults to `gemini-3.5-flash-lite`, configurable using the server-side `GEMINI_MODEL` secret. Google's current model page labels it stable and lists free-of-charge input/output token pricing for the standard tier. Active quotas remain project/account dependent; AI Studio shows the project's current RPM, TPM, and daily limits. HTTP 429 and 403 responses are shown as retryable quota or access errors. A user/project's eligibility cannot be verified from this repository. Gemini Free Tier prompts and responses may be used by Google to improve its products, per current pricing/terms; do not use real sensitive conversations.

Sources checked 15 December 2026: [model and pricing](https://ai.google.dev/gemini-api/docs/models/gemini-3.5-flash-lite), [rate limits](https://ai.google.dev/gemini-api/docs/rate-limits), [pricing and data use](https://ai.google.dev/gemini-api/docs/pricing).

## Controlled prototype consent

Before each session, the operator must inform everyone present that the browser speech service may receive audio and Gemini will analyze the temporary transcript. The session cannot start until the operator attests that all participants agreed. This is a lightweight prototype control, not a consent-management system, proof of legal authority, or a POPIA review. Use only synthetic or specifically consenting test conversations; do not use patient data or expose the prototype publicly.

## Setup and deployment

1. Apply the new migration with the existing Supabase workflow: `supabase db push --remote` (after linking the intended development project). Do not assume local SQL files have changed the remote database.
2. Create a Google AI Studio API key for a project eligible for Gemini API Free Tier. Check its current quotas in the [AI Studio rate-limit page](https://aistudio.google.com/rate-limit).
3. Set server-only Edge Function secrets. Example: `supabase secrets set GEMINI_API_KEY=<your-key> GEMINI_MODEL=gemini-3.5-flash-lite ALLOWED_ORIGIN=http://localhost:5173 --project-ref <project-ref>`. Never put the Gemini key in `.env.local`, a `VITE_*` variable, or client code.
4. Deploy the authenticated function: `supabase functions deploy analyze-conversation --project-ref <project-ref>`.
5. Run the frontend locally on `http://localhost:5173`, sign in, use a supported desktop Chrome/Edge browser, and allow microphone access only for the test session.
6. Delete demo sessions from Memories when finished. Deleting a conversation removes source candidate and confirmed memories.

For local Supabase development, apply migrations with the Supabase CLI and set `GEMINI_API_KEY`, `GEMINI_MODEL`, and `ALLOWED_ORIGIN` as local function secrets/environment. The remote function and migration have not been deployed from this workspace.

## Remaining production work and test boundary

Not implemented: formal per-participant consent records/withdrawal flows, configurable retention, speaker diarisation, provider-independent quality guarantees, semantic retrieval, caregiver roles, clinical validation, broad security audit, public deployment, and accessibility/usability research. This is an experimental proof of concept, not a clinically validated or production-ready healthcare system.

Frontend checks can verify compile/build and mocked local behavior. A live microphone, Supabase migration/RLS, function authentication, Gemini key/model eligibility, quotas, persistence, and deletion still need manual verification in the intended local test environment. Never claim live integrations have passed without running them with actual credentials.
