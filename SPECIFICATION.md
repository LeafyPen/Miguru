# Miguru — specification
Windows desktop pet, browser-first through v0.5. Smooth anime-inspired original slime; replaceable artwork. Japanese only; no drawing or animation coaching. Friendly, playful, non-punitive. Fullness gradually depletes; quizzes feed, petting raises affection and happiness. No death, water, energy or hygiene. Hunger independent of mastery. Daily greetings and Japanese/romaji/English dialogue, every 60 minutes by default, welcome back after 15 minutes idle. Japanese speech with configurable voice, volume, pitch and speed; natural standalone kana pronunciation. Quiz invitations require consent; five questions default. Hiragana first then katakana (46 each), adaptive recognition and recall, maximum five new kana/day, review intervals 10min/1d/3d/7d/14d/30d with mastery levels 20/40/60/80/90/100; errors shorten intervals, early practice cannot inflate mastery. Notebook per-character stats, automatic click audio, practice and configurable random quiz pool (automatic curriculum or custom selection). Settings, export/import, local versioned saves. Ask Miguru opens ChatGPT with copy fallback. Windows Electron later: transparent draggable pet, tray menu, inactivity detection, startup, always-on-top. Future: friendship, expressions, cosmetic rewards and vocab packs.
## Roadmap
- v0.1: foundation, voice, care, local saves
- v0.2: kana, quizzes and review engine
- v0.3: notebook, settings and backups
- v0.4: expanded dialogue, invitations, Ask Miguru
- v0.5: custom artwork and polish
- v1.0: Windows desktop

## v0.5.1 refinement
Separate fixed-layout practice card from reaction bubbles; automatic timed bubble dismissal, independent Japanese/romaji/English display, owner name and optional phonetic override. Queue every pet click using browser TTS; true simultaneous voice requires independent audio clips.

## v0.6 rewards and commitments
Separate reward points from pet care and mastery. Fixed global build rules: 10 points per correct answer in a completed standard quiz, maximum 100 earned per local day; manual notebook practice earns no points. Balance carries forward. Placeholder cosmetic shop, 60-point mystery chest with random unowned item, inventory and equipped cosmetic. Optional recurring local-time commitments and 10-minute grace after a displayed invitation. Separate configurable wrong-answer, abandonment and missed-commitment tally triggers, enabled by default; 5 tallies reset and record a cycle; consequence TBD. No tally for undelivered prompts. Existing progress retained and backup format extended. No server-side enforcement in browser prototype.

## v0.6.3 refinement (after rollback of v0.6.2)
Daily achievement is earned on completing one standard quiz, independent of points/correctness, resets at local midnight. Small circle beneath care bars, green tick and transient completion message; shop has separate Achievements tab, points balance only in shop. Japanese care labels: 満腹度, 幸福度, 親愛度. All tally rules off by default and migrated once for existing saves; optional rule switches retained. Explicit temporary development link ?test=1 credits 1,000 points once per recorded save, enables 10-second chatter without changing normal interval; turn off in Settings. Development tests must precede promotion to main. Run node tests/smoke.cjs for repeatable simulated startup and interaction checks; real-browser verification still needed. Keep test-only features out of production.

## v0.6.4 notebook selection
Dedicated selection editor: green checked included characters, neutral excluded characters, row toggle (mixed row selects all), select/clear current alphabet, draft across Hiragana/Katakana tabs, explicit Save and Cancel, no empty custom pool. Closing discards unsaved edits. Normal browsing retains audio and progress. Automatic curriculum available. Preserve training pace and learning history.

## v0.6.5 flashcard learning (supersedes previous day-based rules)
Mastery levels 0–100% in 10-point increments; delays after achieving levels 10–100%: 30s, 1m, 2m, 3m, 5m, 5m, 10m, 15m, 20m, 60m maintenance. Earliest mastery 61.5 minutes from first correct answer. Incorrect: lose 10 points, retry after 30s. Rolling unfamiliar pool default five (1–20 configurable), each character reaching 50% frees a slot, no daily introduction cap. Due mistakes prioritised, reserve at least one new slot when available, mastered only due for maintenance. Automatic Katakana unlock at all Hiragana >=50%; custom pool unchanged. Adaptive typed recall starts at 40%. Learning schema 2 migrates old percentages without loss and caps remaining deadlines to new intervals; preserve counts/history. Daily reward cap unchanged. Notebook manual practice remains ungraded.

## v0.6.6 — quiz formats and short words
Classic by default: written Japanese → romaji/English, Japanese listening → Japanese choice with replay and hidden prompt, English/romaji → Japanese choice. Custom selects any nonempty set; no audio fallback when listening unavailable is explicitly shown. Quiet mode requires manual playback for listening. Character difficulty continues to govern written kana; words use multiple choice. Classic progression per alphabet unlocks short words when first 25 kana (five rows) reach at least 50%. Only selected eligible kana at >=50% can appear in vocabulary words or distractors. Default target word share 20%, one per five-question quiz where available. Custom progression can disable words, set required rows 0–11 and target vocabulary share 0–100%. Word mastery uses separate records and same minute-based intervals; up to three unfamiliar words, no daily cap. Notebook lists introduced vocabulary with meanings, pronunciation and mastery. Preserve word settings/progress in backups. Shop points and care rules unchanged.

## v0.6.7 study satisfaction
Unanswered/unintroduced kana and words receive an unscored discovery preview before their first question; reading, meaning where appropriate, Listen and Ready. Store the introduced flag only on Ready, including in backup imports; existing answered records skip preview. Discovery does not award food, points or mastery. Actual answer rewards float beside Miguru; a fixed feedback slot shows true mastery progression, reinforcement or 100% milestone. Completion card summarises mastery gains, discoveries and actual fullness gained. Respect reduced-motion preferences; unchanged economy, review schedules, quiz length and achievements.

## Experience roadmap (proposed after v0.6.6)
- v0.6.7: study feedback, mastery celebrations and discovery introductions (implemented).
- v0.6.8: chest opening, item reveals and collection UI; retain no duplicates.
- v0.7: permanent friendship progression and unlockable dialogue.
- v0.8: expressive behaviour and improved voice responsiveness, including independent short audio clips if available.
- v0.9: integrate user-supplied original artwork and visual polish.
- v1.0: Windows desktop companion. Future features remain proposals until implemented.

## v0.6.8 collection experience
Shop, Collection and Achievements tabs. Shop displays balance and cosmetic tiles; collection displays all known items, locked/unlocked/equipped states, collected count, progress and pet accessory preview. Chest price remains 60 points, randomly selects an unowned item with no duplicates, unavailable when complete. Chest opens with a short visual reveal (850ms), skippable; reduced-motion preference bypasses animation. Direct purchases immediately reveal. Equip now or Continue, both return to collection. Purchase and pending reveal are saved together before animation; reopening resumes the same reward and never charges again. No additional points/care/mastery changes. Reveal audio not yet implemented. Future next milestone v0.7: friendship progression.
