# Recall

![Recall Smart Glasses living room HUD preview](frontend/public/recall-smart-glasses-preview.png)

Recall is a memory assistant for people with dementia or memory difficulties. The goal is to help a person remember who someone is, and how they know them, at the moment they need it.

> **Project status: working prototype.** The management app, the smart glasses screen, face recognition, speech-to-text and Gemini summaries all work. It has **not** been tested with real users yet. See [What works today](#what-works-today).

## The problem

People with dementia or memory difficulties can struggle to recognise familiar faces, remember names, or recall how they know someone. This can leave them confused, uncomfortable, or less confident around other people.

Today, family members and carers help by saying who someone is, explaining the relationship, or showing photos. This helps, but it has limits:

- It depends on another person being there.
- The reminder may not come at the moment it is needed.
- Searching through photos can interrupt the conversation.
- Explaining the same thing again and again is tiring for families and carers.

Hearing is another problem. Hearing loss is common in older people, so even when they know who is speaking, they may not catch what is being said. Captions can help a lot, and for some people they may be essential.

Recall explores whether technology can give the right information at the right moment. It is **not** meant to replace family members or carers. It is meant to give extra support and help the person feel more confident and independent.

## Who it is for

| User | How they use Recall |
| --- | --- |
| **Person with memory difficulties** | Main person Recall is built for. They would mainly use the smart glasses view to see who someone is and how they are related. |
| **Family member or carer** | Uses the management app to add familiar people, manage memories, and set reminders. |

These roles can overlap. A person with memory difficulties may also use the management app, depending on their abilities, preferences and permissions.

> **Not yet checked with real users.** The problem and the features above are based on my own research and assumptions. I have not yet interviewed people with dementia or their carers. This is the next step (see [Next steps](#next-steps)).

## The smart glasses screen

The picture at the top shows the glasses view. It has these parts:

- **Status bar:** shows that Recall is live, the time and the battery level.
- **Notifications:** upcoming reminders and events, such as a family dinner or a birthday.
- **Person card:** appears next to someone Recall recognises. It shows their photo, name, relationship, a note about the last conversation, and where you last saw them.
- **Caption bar:** a bar at the bottom of the screen for text, with a microphone button on the left. In the design it will show live captions. **Live captions are not built yet.**

**Why captions matter.** Many older people have some hearing loss. Written text on the screen can make conversations easier to follow, so captions are a core part of the design and not just an extra. Captions are also useful when a room is noisy. Speech-to-text already works in the prototype, which gives a base to build live captions on.

The image is the visual design for the screen. It is not a record from a real account.

## Main priority

If I could build only one feature, it would be **recognising familiar people** and showing their name and relationship.

Recognition is a means, not the goal. The goal is to help the person reconnect with people and shared experiences.

Recall must also be safe when it is unsure. It should never guess. Planned results:

| Result | Meaning | What Recall shows |
| --- | --- | --- |
| **Recognised** | A reliable match with an enrolled person | Name, relationship and useful details |
| **Unknown** | No reliable match | A neutral message, such as "I don't recognise this person yet." No identity is guessed and no one else's details are shown. |
| **Uncertain** | A possible match, but not a confident one | A message that Recall is unsure. The user or an authorised helper can confirm manually. |

Recall should also avoid showing the same "unknown person" message again and again while the person stays in view.

## What works today

**Working or partly working**

- Management dashboard and navigation
- People management screen
- Memories screen (read-only for now)
- Reminders: create, view, edit and delete
- Smart glasses screen with the approved visual design
- Webcam preview in the browser
- Face recognition and matching against enrolled people
- Speech-to-text
- Gemini conversation analysis and summaries
- Supabase sign-in, plus an early database design, services and security rules (remote deployment still needs to be checked)

**Not built yet**

- Pulling candidate memories out of conversations, and a full review flow to save them
- Showing relevant memories during an interaction
- Live captions of what people say on the glasses screen
- Testing with real users

## Privacy, consent and safety

Recall handles sensitive information, so these rules shape the design:

- **Enrolling a face needs consent.** A person's photo or face data should not be stored for recognition without proper consent and authorisation. If someone cannot decide for themselves, the right decision-making arrangement should be considered, rather than assuming a family member can agree for them.
- **Recording needs notice and consent.** Everyone in a conversation must be told before anything is captured. If someone says no, Recall does not capture or process their conversation.
- **Microphone control.** The microphone starts only after a deliberate button press and a participant notice. There should be a visible recording sign and a way to stop at any time.
- **Keep as little data as possible.** The plan is to keep a short summary and candidate memories, not the raw audio or the full transcript.
- **Extracted memories are suggestions first.** A user or authorised helper can review, edit, confirm or reject them before they count as memories.
- **Private images.** Profile pictures are kept in private storage and shown through short-lived links.
- **Wrong matches matter.** A wrong name could confuse or upset someone, so "I don't know" is always safer than a wrong answer.

This is a proof of concept, not a healthcare product. Before real-world use, Recall would need a full review under privacy law, including POPIA in South Africa.

## Design choices

- **Smart glasses instead of a phone app.** A phone needs to be taken out, unlocked and opened, which interrupts a conversation. Glasses could show a name quietly while the person keeps looking at who they are talking to. This is a design choice that **has not been tested with users**. Comfort, cost, accessibility and privacy still need to be checked.
- **No raw audio or full transcripts by default.** This reduces the sensitive data stored, and it is not needed for the main goal.
- **Prototype vs. product.** Recall is a prototype, but it still follows careful privacy and data-handling practice while testing.

## Next steps

1. Talk to a family member or carer of a person with memory difficulties. Planned questions:
   - Which situations are hardest for the person?
   - How do you help them remember people today?
   - What happens when they cannot remember someone they know?
   - Would seeing a name and relationship during a conversation help?
   - Would smart glasses be comfortable and practical?
   - What privacy worries would you have about a camera?
2. Write up user stories and requirements from what I learn.
3. Test how reliable face recognition is, including the Recognised, Unknown and Uncertain results.
4. Build live captions on the glasses screen, with text that is large and easy to read.
5. Finish the memory review flow (confirm, edit or reject candidate memories) and show relevant memories during an interaction.

## Technology stack

- React, TypeScript and Vite
- Tailwind CSS
- React Router
- Supabase Auth, PostgreSQL, RLS and private Storage
- Google Gemini API through a secure backend (Supabase Edge Functions)
- React Hook Form and Zod
- Lucide React, Sonner and Recharts

## Project structure

```text
frontend/                 React application
  public/                 Static assets
  src/                    Source code, grouped by UI domain
    components/           Layout, UI, and feature components
    integrations/supabase/ Supabase client, auth and data services
    pages/ hooks/ contexts/ services/ lib/ types/ utils/ styles/
supabase/
  functions/              Planned Edge Function locations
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

Vite prints the local development URL. From `frontend`, run `npm run typecheck`, `npm run lint` and `npm run build`. From the repository root, run the available migration checks with `node --test tests/*.test.mjs`.

## Using the app

The main Recall window is the management area for people, memories, reminders and preferences. Choose **Open Smart Glasses** to open the separate glasses window. Both windows use account data from Supabase. Empty accounts show empty states instead of sample people or reminders. The overview image is a visual reference, not an account record.

On the **People** screen, use the picture button on a profile to set its image.

Recall's blue accent is Deep Sky Blue (`#00BFFF`), used sparingly across the glass UI.

Speech capture is experimental and meant for controlled prototype sessions. Browser speech recognition may send audio to its provider. Recall stores the summary and pending memories, not the audio or the full transcript. The consent notice, provider limits and Supabase function setup are in [the Phase 6B guide](docs/phase-6b-readiness.md).

## Environment variables

Copy the root `.env.example` to `frontend/.env.local` and set the Supabase project URL and publishable key:

```env
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=
```

These are public browser values, not secrets. Never put a Gemini API key in a `VITE_*` variable. Set it as a Supabase Edge Function secret, as described in the Phase 6B guide.

## Supabase setup

Create a Supabase project separately, turn on Email in Authentication, copy its Project URL and publishable key into `frontend/.env.local`, and apply the migration under `supabase/migrations`. See [the setup guide](docs/setup-guide.md) and [architecture notes](docs/architecture.md) for RLS, schema, test scope and remaining deployment work. Without environment values, Recall shows setup and empty states and does not use sample account records.
