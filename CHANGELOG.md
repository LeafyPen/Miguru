# Changelog
## 0.6.2 — Daily achievement and test mode
- Small daily completion circle below care bars, green tick and temporary completion toast; achievement tab in shop. One completed standard quiz per local day, independent of points earned.
- Point totals moved into shop; Japanese translations beside care labels.
- Existing tally rules disabled once on migration; optional controls retained.
- Explicit ?test=1 URL grants one-time local 1,000-point test credit and enables 10-second chatter; disable test chatter in settings. Remove this testing entry point before release.
- Syntax and reward logic checked; live browser testing pending.
## 0.6.1 — Immediate petting bubbles
- Each pet click independently displays a reaction immediately, with staggered positions and independent dismissal timers. Up to 12 recent reactions can coexist.
- Petting audio still uses the browser's sequential speech queue; overlapping audio requires separately playable clips.
- Dialogue visibility and auto-dismiss preferences apply to pet reactions too.
## 0.6.0 — Rewards and practice commitments
- Fixed economy: 10 points per correct answer in a completed standard quiz, up to 100 earned per local calendar day. Balance carries forward. No points for manual single-character practice.
- Five placeholder cosmetics, a 60-point chest containing a random unowned item, collection and equip/remove controls.
- Independently configurable tallies for wrong answers, abandoning started quizzes and missing delivered committed quiz prompts. Five tallies reset counter and increment cycle history; no further punishment.
- Optional daily commitment times; 10-minute grace period; no missed tally for prompts never displayed (e.g. closed/quiet browser). Reloading unfinished practice counts as abandonment if enabled.
- Reward/commitment state included in backups. Client-side constants are common to all installs, not server-enforced.
- Automated in-isolate checks passed for economy, tally rollover, commitments and mocked quiz lifecycle. Live browser/audio testing still required.
## 0.5.1 — Stable practice and speech preferences
- Separate stable quiz card and conversational bubble; End practice stays enabled after answers.
- Pet clicks request queued speech, not cancellation. Browser TTS cannot guarantee instant overlapping speech.
- Automatic bubble hiding after speech (default 3s), individual language visibility controls and grouped chatter settings.
- Owner name and optional pronunciation override; saved locally and in backups.
## 0.5.0 — Feedback and interaction refinements
- Small replay and dismiss icons; speech bubbles reveal on speech start with fallback.
- Keep answer choices visible with green correct and red selected incorrect indicators.
- Adjustable voice pitch and speed restored; standalone kana pronunciation uses natural defaults.
- Notebook clicks play audio and custom quiz pool supports individual kana or whole alphabets.
- Existing mastery intervals, daily introduction limits and saved progress preserved. Browser testing pending.
## 0.4.0 — Living companion
- Expanded Japanese dialogue, contextual greetings, configurable tab-return threshold and translation display.
- Quiet mode, dismissible bubbles and pet/quiz reaction animations.
- Ask Miguru opens ChatGPT; copy fallback. No API or personal progress transfer.
- Spoken quiz feedback and pronunciation; interrupted speech no longer reports a failure.
- Browser verification pending.
## 0.3.0 — Notebook and settings
- Interactive kana notebook with mastery, counts, review history and pronunciation.
- Manual single-character practice feeds Miguru without changing scheduled mastery.
- Configurable quiz length, daily new kana limit, invitation interval and pronunciation.
- Versioned JSON export/import with validation and replacement confirmation.
- Live browser testing pending.
## 0.2.0 — Japanese learning
- Basic hiragana and katakana, five-question quizzes, daily introduction limit and scheduled mastery reviews.
- Quiz feeding independent of mastery; early correct practice does not advance mastery.
- Natural voice speed and pitch, volume control retained, avoid unnecessary speech cancellation.
- Browser testing pending; speech latency depends on installed voice.
## 0.1.0 — Initial browser foundation
- Placeholder SVG, floating animation, Japanese dialogue, petting and care display.
- Local save and elapsed-time fullness decay (4 points per hour, provisional).
- Japanese speech and voice controls, hourly chatter, tab-return greeting.
- Feeding intentionally unavailable until quiz engine v0.2.
- Browser and voice testing still required.
