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
