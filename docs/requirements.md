# Recall: Requirements

This document says what Recall must do, for whom, and how we will know it works. It is based on my own research and assumptions. **It has not been checked with real users yet.** Section 9 lists what I need to confirm.

Last updated: 17 December 2026

## 1. Problem

People with dementia or memory difficulties can struggle to recognise familiar faces, remember names, or recall how they know someone. They may also find it hard to follow a conversation if they have hearing loss.

Today, family members and carers help by saying who someone is, explaining the relationship, or showing photos. This has limits:

- It depends on another person being there.
- The reminder may not come at the moment it is needed.
- Searching through photos interrupts the conversation.
- Explaining the same thing again and again is tiring for families and carers.
- The person can feel confused, uncomfortable or less confident around others.

**Goal:** give the right information at the right moment, so the person feels more confident and independent. Recall is meant to support family members and carers, not replace them.

## 2. Users

| User | What they need | How they use Recall |
| --- | --- | --- |
| **Person with memory difficulties** (main beneficiary) | To know who someone is and how they are related. To follow conversations. To remember upcoming events. | Mostly the smart glasses screen. May also use the management app, depending on ability and preference. |
| **Family member or carer** | To set Recall up, keep information correct, and reduce repeated explaining. | The management app: people, memories, reminders. |
| **Visitor or other person in the room** | To know when they are being recognised or recorded, and to be able to say no. | Does not use Recall, but is affected by it. Their privacy must be protected. |

## 3. Scope

**In scope (prototype):** a management app, a smart-glasses-style screen, familiar-person recognition, speech-to-text, Gemini summaries, reminders, memories, and live captions.

**Out of scope for now:** real smart glasses hardware, medical diagnosis or advice, and any claim that Recall is a healthcare product.

## 4. User stories

Status is as of 17 December 2026. **Built** means it works in the prototype. **Not built** means it is planned.

### Recognising people

**R1. See who someone is (Must have)**
As a person with memory difficulties, I want to see the name and relationship of a person I know when they are in front of me, so that I can greet them with confidence.
*Done when:*
- A person who is enrolled and clearly visible is shown with their name and relationship.
- The information appears without me having to search for it.
- The screen stays readable and does not block my view of the person.

*Status: Built (accuracy not yet tested)*

**R2. Never guess (Must have)**
As a person with memory difficulties, I want Recall to say when it does not know someone, so that I am never given a wrong name.
*Done when:*
- If there is no reliable match, Recall shows a neutral message such as "I don't recognise this person yet" and shows no name.
- No details from another person's profile are shown.
- The same "unknown" message is not repeated over and over while the person stays in view.

*Status: To confirm*

**R3. Handle an unsure match (Must have)**
As a carer, I want Recall to say when it is unsure, so that the person is not told a name that might be wrong.
*Done when:*
- If a match is possible but not confident, Recall says it is unsure and does not choose a name.
- The person or an authorised helper can confirm the identity by hand.

*Status: To confirm*

**R4. Add a familiar person (Must have)**
As a carer, I want to add a person with a photo, name and relationship, so that Recall can recognise them.
*Done when:*
- The person appears in the People list with their photo, name and relationship.
- The photo is kept in private storage.
- I can edit or delete the person later, and deleting removes their face data.
- I am asked to confirm that the person has agreed (see P1).

*Status: Built (consent step to confirm)*

### Conversations and memories

**M1. Summarise a conversation (Should have)**
As a person with memory difficulties, I want a short summary of a conversation, so that I can remember what we talked about.
*Done when:*
- Recall only starts listening after a deliberate button press and a notice to everyone present.
- A short summary is produced and saved.
- The audio and the full transcript are not kept.

*Status: Built (experimental, for controlled sessions)*

**M2. Review suggested memories (Must have)**
As a carer, I want to confirm, edit or reject memories that Recall suggests from a conversation, so that wrong information is not saved as fact.
*Done when:*
- Suggested memories are marked as pending until reviewed.
- I can confirm, edit or reject each one.
- Only confirmed memories are shown to the person.

*Status: Not built*

**M3. See a memory when it is useful (Should have)**
As a person with memory difficulties, I want to see a relevant shared memory when I meet someone, such as "last time we talked about her garden", so that I can pick up the relationship again.
*Done when:*
- The person card shows a short note about the last conversation with that person.
- Only confirmed memories are shown.

*Status: Not built*

### Hearing

**H1. Live captions (Should have)**
As a person with hearing loss, I want to see what someone is saying as text, so that I can follow the conversation.
*Done when:*
- Speech from the person in front of me appears as text within a short delay.
- The text is large, has strong contrast, and is easy to read.
- I can turn captions on and off.
- Captions follow the same consent rules as recording (see P2).

*Status: Not built. Speech-to-text already works, so this builds on it.*

### Reminders

**N1. Set reminders (Must have)**
As a carer, I want to create, edit and delete reminders and events, so that the person is told about things like a family dinner or a birthday.
*Done when:*
- I can create, view, edit and delete a reminder.
- Upcoming reminders appear in the notifications area of the glasses screen.

*Status: Built*

### Privacy and safety

**P1. Consent before enrolling a face (Must have)**
As a visitor, I want to be asked before my face is stored, so that I stay in control of my own information.
*Done when:*
- A face is stored only after consent is confirmed.
- If someone cannot decide for themselves, the right decision-making arrangement is considered. It is not assumed that a family member can agree for them.
- A person can ask to be removed, and their data is deleted.

*Status: To confirm*

**P2. Consent before recording (Must have)**
As a visitor, I want to be told before I am recorded, and to be able to say no, so that I am not recorded without knowing.
*Done when:*
- Recording starts only after a deliberate button press and a notice to everyone present.
- A visible sign shows that recording is on.
- The session can be stopped at any time.
- If someone says no, their conversation is not captured or processed.

*Status: Built (notice and button press). The visible sign needs to be checked.*

**P3. Keep as little data as possible (Must have)**
As a carer, I want Recall to keep only what it needs, so that less sensitive information can be lost or misused.
*Done when:*
- Raw audio and full transcripts are not stored by default.
- Profile pictures are private and are shown through short-lived links.
- Each person can only see their own account's data.

*Status: Built (database security rules to be checked on the live project)*

## 5. Priorities

| Priority | Stories |
| --- | --- |
| **Must have** | R1, R2, R3, R4, M2, N1, P1, P2, P3 |
| **Should have** | M1, M3, H1 |
| **Later** | Real smart glasses hardware, support for more than one language, a view for several carers |

**Why recognition comes first:** it is the base for everything else. A memory or a reminder is only useful if Recall knows who the person is. A wrong answer here can cause real confusion, so safe handling of unknown and unsure results (R2, R3) is as important as getting matches right.

## 6. Other requirements

| Area | Requirement |
| --- | --- |
| **Clear to read** | Text is large and has strong contrast. Wording is short and calm. |
| **Speed** | The person card and captions appear fast enough to be useful in a live conversation. The target needs to be set after testing. |
| **Privacy law** | Before any real-world use, a full review under privacy law, including POPIA in South Africa. |
| **Security** | The Gemini key is never exposed in the browser. It is kept as a secret on the server side. |
| **Accessibility** | The management app works for carers with different levels of computer skill. |

## 7. Process: meeting someone

```mermaid
flowchart TD
    A[Person comes into view] --> B{Face found?}
    B -- No --> A
    B -- Yes --> C{Match result}
    C -- Recognised --> D[Show name, relationship, last conversation]
    C -- Unsure --> E[Say unsure; helper can confirm]
    C -- Unknown --> F[Show neutral message; no name]
    D --> G{Recording wanted?}
    E --> G
    F --> G
    G -- No --> H[Carry on without recording]
    G -- Yes --> I[Notice to everyone present]
    I --> J{Everyone agrees?}
    J -- No --> H
    J -- Yes --> K[Capture speech, summarise, delete audio]
    K --> L[Suggested memories wait for review]
    L --> M[Carer confirms, edits or rejects]
```

## 8. Risks

| Risk | Why it matters | How it is handled |
| --- | --- | --- |
| **Wrong match** | A wrong name could confuse or upset the person. | Recognised / Unknown / Uncertain results. Recall never guesses. Accuracy must be tested (see section 9). |
| **Recording without consent** | Breaks trust and may break privacy law. | Button press, notice, visible sign, stop at any time. |
| **Wrong memory saved** | Gemini could summarise something incorrectly. | Suggested memories stay pending until a person reviews them. |
| **Too much sensitive data stored** | Raises the harm if data leaks. | No raw audio or full transcripts by default. Private storage. |
| **Over-reliance** | The person may depend on Recall too much. | Recall is an extra support for family and carers, not a replacement. |
| **Features nobody wants** | The design is based on my assumptions. | Talk to real carers before building more (section 9). |

## 9. Assumptions to check and open questions

**Not yet checked with real users:**
- Is a name and relationship on screen actually useful in a real conversation?
- Are smart glasses comfortable and practical for this group?
- What privacy worries would families and visitors have about a camera?
- How much do hearing problems affect this group, and would captions help?

**To test or confirm in the prototype:**
- How often does Recall name the right person? How often does it say unknown? Does it ever name the wrong person?
- Are the Unknown and Uncertain results (R2, R3) fully built?
- Is there a visible recording sign (P2)?
- Does the consent step for adding a face exist (R4, P1)?
- Are the database security rules working on the live project?

**Planned research:** speak with a family member or carer of a person with memory difficulties, using the questions in the main README. Add what I learn here and update the stories.
