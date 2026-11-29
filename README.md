# CHamorU FOR YOU

A developing CHamoru language-learning application for heritage learners, families and beginners. [Open the public learner preview](https://clarenceandbridgettallen-ops.github.io/chamoru/).

## Production principles

- **Teach more verified language each phase**, not just more software. Keep the original vision of comprehensive language learning, culture, games, story, dialogues, reading/writing, and a future original, intelligible CHamoru speech engine.
- Preserve the saved browser progress keys, XP and shells, lesson mastery gates, Family Voice Studio recordings, reader, games, dialogues, Back/Next and Culture & Audio Library.
- Never claim sound is fixed just because a beep, AudioContext, decoder or simulated CI test succeeds. The learner reported silent spoken words in Android browsers even with an audible speaker test.
- Never use unapproved phrases or synthetic pronunciation for spoken/graded mastery. Cultural and orthographic review by a fluent speaker and physical Android listening are **separate** required gates.
- Do not copy publisher audio/video into commercial app without explicit verified rights. Links to original resources are not redistribution licenses.
- The original custom speech engine is the goal; optional family recordings must not become a requirement for a functioning app.
- No paid APIs, trials, subscriptions, metered dependencies, silent uploads or destructive resets.

## Current components

- `index.html`: published learner app, guided path, original Unit 1, Family Words, games, story, dialogue, reader and seven-link source-attributed Culture & Audio Library.
- `orthography-explorer.js`: four ungraded source-linked written-system topics. No listening, XP, mastery or pronunciation approval. Public learner preview.
- `voice-studio.js`: browser-private, opt-in family recording and import/export. Each browser starts without recordings; recordings are **not** a shared server-side library.
- `curriculum/drafts/`: unpublished greeting, scenario and orthography proposals. Preserve review flags; do not auto-import into graded courses.
- `scripts/word_context_synth_lab.js`: offline *unreviewed* self-authored nasal–vowel candidate labeled Nåna. Not a verified word, approved CHamoru audio, teaching asset or live website sound.
- `scripts/`: other non-live phoneme planning, formant research, WAV signal checks, reviewer packet and regression tests.

## Read before changes

1. [Media Recovery Report](MEDIA_RECOVERY_REPORT.md), which tracks the lost older v0.3/v0.4 experiments and media rights.
2. [QA Audit](QA_AUDIT.md), with release evidence and current blockers.
3. Main repository tree, last commits, draft data and newest GitHub Actions status.
4. Official [Kumisión i Fino' CHamoru orthography](https://kumisionchamoru.guam.gov/utugrafihan-chamoru-guahan/) for spelling research; fluent review is still needed before certification.

## Run quality checks

The GitHub `audio-qa.yml` workflow runs learner/voice/phoneme suites, unpublished draft checks, and the new orthography/word-context lab tests. Use `node --test` for JS tests. All offline synthesized audio must remain separate from `index.html` until **intelligibility, pronunciation approval, licensing, Android codec playback and actual hearing** are independently verified.

## Next production priorities

1. Evolve original acoustic candidate to **intelligible** short words, obtain fluent review, and test physical Android speakers before shipping spoken lessons.
2. Extend substantive verified curriculum; review greeting, scenario and orthography drafts and graduate approved material into interactive graded learning.
3. Improve discoverability and Android navigation without removing mastery rules or earlier culture/media research.
4. Recover old audio ZIP/WAV only when the real files are located and their contents audited. Never claim a recovered asset based solely on filenames.

Keep each commit narrow, preserve existing data, add regression tests, and distinguish **BUILT / TESTED / DEPLOYED / FLUENT-REVIEWED / DEVICE-AUDIBLE** in reports.
