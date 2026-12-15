# Phase 6A: Facial recognition prototype

## Scope and status

This is an experimental, local browser proof of concept for a developer-controlled demo with consenting test participants. A match is a convenience cue, not proof of identity, authentication, a clinical result, or a production capability. It does not implement transcription, memory extraction, caregiver access, or hardware integration.

Smart Glasses checks the live camera against saved, consented face references. A reliable match displays that person's existing profile. If Recall does not recognise the face, a compact popup asks the operator to ask for consent, enter a name, and confirm consent before pressing **Scan and enrol**. Recall scans a fresh live frame, records the consent, creates the People profile, and saves the face embedding in `public.face_references`. Profile photos are only used for the visual profile/HUD and never create face references. The embedding is stored as a database array and is returned only to the signed-in owner by row-level security; reads and writes also require active identification consent. Withdrawing identification consent hides the reference from recognition, and removing enrollment deletes it. No webcam frame is stored.

The frontend also keeps loaded references in memory and shares them between same-origin Recall windows using a user-scoped `BroadcastChannel`. Unlike the earlier in-memory-only prototype, references persist in Supabase across sessions. Apply the migration `20261215000200_persist_face_references.sql` before using the updated enrollment flow.

## Technology choice

The prototype uses [`@vladmandic/human` 3.3.6](https://github.com/vladmandic/human), a browser-capable MIT-licensed library with face detection, facial embeddings, and similarity matching. Detection locates a face; the model's `faceres` description produces an embedding; Recall compares that vector against live scan references. Detector, mesh, and face-description models are served locally from `frontend/public/face-models` (about 8.6 MB total), avoiding a model CDN at runtime. Inference runs in a Web Worker on the browser's WebGL backend. The app reuses the existing video-only webcam stream and transfers frames to the worker as `ImageBitmap`s; it does not request microphone audio.

Model assets are redistributed from the Human package. The Human project states that included models carry licenses inherited from their original sources. The `faceres` model metadata points to [HSE_FaceRec_tf](https://github.com/av-savchenko/HSE_FaceRec_tf), whose repository identifies Apache-2.0. The face detector/mesh metadata identifies MediaPipe. Review the upstream model and dependency licenses before changing assets or redistributing this prototype. Human's README documents browser backends and supported face functionality: [Human project](https://github.com/vladmandic/human), [model notes](https://github.com/vladmandic/human/wiki/Models), [embedding and similarity](https://github.com/vladmandic/human/wiki/Embedding).

No comparative benchmark was run in this project. Upstream benchmark figures are not measurements of this application, this camera, or its participants and are not treated as product accuracy claims.

## Matching behavior

The current provisional matcher settings are in `MATCH_CONFIG` in `frontend/src/recognition/matching.js`:

- Similarity floor: `0.5` (upstream Face ID demo starting threshold) on Human's normalized 0â€“1 similarity output.
- Separation from the next profile: `0.08`.
- Consecutive candidate frames before showing a profile: `3`.
- Detector minimum confidence: `0.8`; minimum face width: `80` pixels; maximum detected faces: `4`.

These are conservative starting points for interactive debugging, not calibrated or validated thresholds. Tune them only with a separately collected, consented test set containing both matching and non-matching samples. Use separate calibration and held-out evaluation images; measure false acceptance and false rejection for the intended camera, lighting, distance, and participant mix. Do not describe these settings as an accuracy rate.

The HUD displays a profile automatically after one clear face matches the same profile for three consecutive frames above the similarity threshold and with the required best-vs-second-best margin. It clears the profile on a changed/uncertain match, low-quality frame, camera stop, or when the face leaves view.

A face with no sufficiently reliable match displays **â€œI don't recognise this person yet.â€** Multiple faces or close candidate scores display **â€œI'm not sure who this is.â€** The compact popup has one name field, the note â€œAsk for consent first,â€ a consent confirmation, and **Scan and enrol**. **Not now** dismisses it until the face leaves and returns. Nothing is created or enrolled merely because an unknown face appears; the operator must confirm consent and start the scan.

## Demo procedure

1. Run the Recall app locally over `localhost` (required for browser camera access) and sign into the same account in the Management and Smart Glasses windows.
2. Open Smart Glasses and enable the camera. Allow the model to load on first use.
3. When an unknown consenting participant appears, ask for consent. Enter their name, confirm consent, and press **Scan and enrol**. Recall creates their People profile after one clear live face scan; no profile photo or relationship is required.
4. Confirm that the new profile appears in People. Add a profile picture or relationship later if desired.
5. Let the participant leave the frame, then return. Recall should recognise them and display their profile. Also try an unknown person, two faces, and poor lighting; record the actual results.
6. In People choose **Remove face enrollment** to withdraw consent and delete the saved face reference.

## Test status and limitations

Automated tests cover the matching decision boundaries (known candidate, unknown, ambiguous, and incompatible/no reference vectors). TypeScript, lint, and production build checks cover integration. They do not measure recognition quality. No consenting test participants, camera session, unknown-person trial, lighting trial, device performance sample, or permission-denial interaction was available during implementation; those results are **not tested** and must be filled in during the controlled demo. The UI and local processing path therefore constitute an integrated prototype, not a validated demonstration of recognition accuracy.

Potential failure sources include low resolution, occlusion, pose, age or appearance changes, camera differences, poor lighting, similar-looking participants, and model/library assumptions. Model downloading is avoided at runtime, but camera access and signed profile-image loading require the local app and configured backend. Browsers without WebGL/Web Workers/BroadcastChannel may fail or lack cross-window enrollment handoff.

## Privacy and operating limits

- Use only consenting test participants and test profiles. Never use this to identify strangers.
- The camera is video-only; no raw frames are saved. Frames are processed in a worker and released after inference.
- Embeddings are stored in `public.face_references` only after identification consent is recorded. Row-level security limits access to the signed-in owner and active-consent records. The face model's inference caches are disabled through `cacheModels: false`.
- Identification consent or face-reference write failure blocks enrollment. Removal withdraws active consent records, deletes the database reference, and removes in-memory vectors from open windows.
- Do not put participant photos or embeddings in source control, tests, issue reports, logs, or public storage.
- This prototype is not designed or evaluated for safety-critical decisions, dementia care deployment, authentication, or production use.
