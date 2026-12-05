# Media pack API — Miguru v0.9.18

Install local JSON in Settings → Mods & Workshop. See [Soft Sparkle](../examples/soft-sparkle.json) for original sound and motion examples. Choose sound, recorded pet voice and reaction motion separately in Profile; save to apply. No points or rewards are required.

## Format
Root keys exactly `manifest`, `name`, `sounds`, `voices`, `animations`. Each array may contain 0–2 entries; at least one declared item is required. Manifest API 1, unique author.pack ID and one {kind,id} descriptor for each item. Kinds: sound, voice, animation. IDs must be stable, names at most 60 Unicode code points. 512 KiB per file; existing 16-pack and 1 MiB library caps.

### Sound
Entry: {id,name,cues}. Cues may override pet, correct, gentle, mastery, mastered, discovery, complete, achievement, chest, reveal. Each event has 1–8 sine notes [start seconds, frequency Hz, duration seconds]. Start 0–1.5, frequency 180–1800, duration .04–.4, end within 2 seconds. Existing effect priority, gain caps, pet debounce, volume, quiet mode and fallback apply. This version does not accept arbitrary audio sound-effect containers.

### Voice
Entry: {id,name,clips}. 1–4 unique {phrase,pcm} entries. Phrase is exact Japanese text with kana or kanji, up to 80 code points. PCM is canonical Base64 of unsigned 8-bit, 8,000 samples/second, mono raw samples (800–24,000 bytes, .1–3 seconds). No WAV headers, data URLs or compressed codecs in the file. The app constructs a standard WAV with attenuated amplitude. Use your own recordings with permission. The selected recording replaces speech only when the exact pet reaction is chosen; personal recordings retain priority, missing or failed clips fall back to existing Japanese speech. It does not override quiz pronunciation, all dialogue speech or the device speech voice. Sample pack contains sound and motion only; supply your own actual recordings.

### Motion
Entry: {id,name,motions}. Supported live events happy (pet/correct), gentle (incorrect or supportive reaction). Each contains {duration,frames}: integer duration 120–1000 milliseconds, 3–8 scale pairs [x,y], each .8–1.2. First and last pairs must be [1,1]. No arbitrary CSS, loops, translations, flashing or scripts. Expressive behavior and reduced-motion preference still apply. This is scale-based reaction animation, not animated sprite artwork.

## Compatibility and safety
Selected namespaced references survive save/import, disable, removal and safe mode. Missing assets fall back to built-ins. Mod files stay device-local; imported saves cannot install them. No changes to care, friendship, quiz content or rewards. Native Windows Beta 3 remains separate; Steam Workshop and unrestricted assets are future work.
