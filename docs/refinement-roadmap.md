# Phase 11 — Refinement update

## Approved direction
No mandatory or optional onboarding flow is planned. Intuitive labels, consistent navigation, sensible defaults and discoverable controls replace a tutorial.

- 11A: technical cleanup and shared web/native foundations; small tested changes.
- 11B: settings organisation; keep all current preferences and actions.
- 11C: consistent interface, accessibility, responsive and native layouts.
- 11D: rolling save backup/recovery; explicit restore, no progress reset.
- 11E: localisation infrastructure, independent interface and explanation language, English fallback.
- 11F: free Japanese immersion pack; optional reading assistance.
- 11G: official free standard languages and one expanded language DLC; community translation support to be reviewed separately.
- 11H: optional companion liveliness.
- 11I: notebook and usability improvements.

Beta 6 automated Windows build passed at 700de40a0488745a652509c442c9e76b68cbdeee (run 47596062600). Manual desktop testing remains pending. Do not change the tested branch during web refinement.

## Language allocation is provisional
The 31-language catalogue and 14/17 standard/expanded split are a research-based draft, not a release promise. The owner may move languages freely between the two lists before release. English and Japanese remain free. All other assignments may change. Stable language IDs are independent of pack assignment and ownership. A central list determines membership; no per-language DLC, per-language price, or paid gameplay advantage. The expanded pack is proposed to be independent of Classic/Full ownership; confirm before implementing commerce.

No translation is advertised as available until its actual files and linguistic QA exist. No live Steam entitlement check, purchase UI, translation loading or save schema change in the initial catalogue foundation. Future entitlement facts must come from a trusted adapter, not save data. Requested interface and explanation preferences survive temporary unavailability; use English as effective fallback. Localisation must not change Japanese curriculum, grading, learning progress or rewards.

If allocation changes after a paid release, review existing purchase commitments and player access before applying changes. Do not silently remove a purchased language. Future work: stable translation keys, plural/format support, text-only rendering, missing-key fallbacks, coverage reports, locale-aware left-to-right layout, font coverage, native menu/installer review, and native speaker review of educational content.

## Deferred independent Arcade project
See [Arcade roadmap](arcade-roadmap.md). Actual games will be developed separately later. No changes to the Phase 11 priorities.

## Future commercial release gate
Phase 12H: [commercial release hardening](release-hardening.md). Independent production pipeline before Steam commercial launch; current refinement and Arcade development continue unchanged.

Owner decision (6 December 2026): remove Arabic from the provisional expanded pack and exclude right-to-left interface layouts from scope. Japanese uses horizontal left-to-right text. Other allocations remain flexible; no replacement language added. Unicode player text and content are not restricted.

### Desktop integration follow-up — startup
Preserve existing Beta 6 login-item toggle and saved window modes; harden startup status, cleanup and test coverage in a future isolated Windows candidate. Steam-aware launch belongs to the Steam integration track, after App ID and platform readiness. See [desktop startup](desktop-startup.md). This does not block the current localization work and introduces no onboarding.

### Phase 11I — Extended kana notebook
Owner request (6 December 2026): add dakuten (two strokes) and handakuten (small circle) to both hiragana and katakana notebooks. Current base catalogue has 46 kana per script; regular marked forms add 25 per script (71 each, 142 total). Plan grouped rows, readings, audio, mastery, quiz selection, staged curriculum and backward-compatible saves. Review duplicate readings (じ/ぢ, ず/づ), fixed mastery denominators and curriculum gates before implementation. Yōon, small kana and extended forms are related follow-ups, not part of the confirmed immediate request. See https://github.com/LeafyPen/Miguru/issues/47. No runtime changes from this roadmap entry; implement separately after localization.

### Phase 11H/11I — Three pet configuration slots
Owner request (6 December 2026): save up to three pet looks and switch theme/pet/look independently of progression. Proposed presets capture form, accessories, palette and UI style; naming, personality scope and portability to be reviewed. One active companion and shared mastery, rewards, collection, friendship, statistics and identity by default. Preserve legacy saves, missing mod references and entitlement rules. See https://github.com/LeafyPen/Miguru/issues/49. Implement separately after localization; no runtime changes from this roadmap entry.
