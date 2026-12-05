# Study and room pack API — Miguru v0.9.19

Install a local JSON file via Settings → Mods & Workshop. Start from [Garden Study](../examples/garden-study.json), which includes eight Japanese nature vocabulary cards and a small original transparent garden scene. Open Practice studio to choose a deck, or Profile to equip a room.

## Manifest and limits
Exact root keys: manifest, name, decks, rooms. API version 1; unique author.pack ID; stable local IDs and one matching {kind,id} declaration for each entry. Kinds: learning and room. Up to four decks and two rooms; either array may be empty, at least one entry required. 512 KiB file cap, 16 total packs and 1 MiB library cap. No executable code, arbitrary CSS, URLs, paths, archives or external assets.

## Learning decks
Each deck has exactly id, name, description, cards. Names up to 60 code points, descriptions up to 160. Each deck has 1–60 cards, each exactly {japanese,reading,english}. Japanese (max 80 code points) must contain kana or kanji; reading (max 120) may use kana or romaji; English max 160. All fields nonblank; no duplicate Japanese text within a deck, angle brackets, specified control or bidi characters. Example: {"japanese":"花","reading":"hana","english":"flower"}.

Cards are displayed as plain text in author order. Reveal the reading and meaning, then advance or review again. Creator-provided readings and translations are not automatically verified. The deck is explicitly optional: no curriculum, scheduled review, mastery, statistics, rewards, achievements, streak or care changes. No saved deck progress, automated quiz grading or speech override in this version.

## Room decorations
Each room has exactly id, name, image. Image is the existing canonical RGBA8 raster format (width,height,rgba), 4:3, up to 220×165 pixels. The app constructs PNG internally. Use transparent art around the edges and bottom so the companion remains visible. The scene is a fixed decorative layer behind the home companion, not clickable; no placement editor, furniture economy or gameplay effects. Profile retains its namespaced roomPack reference, including when disabled, removed or unavailable. Safe mode hides all community decks and room art without deleting packs. Reinstalling restores saved rooms unless the user changed selection.

The library is local; backup files retain room references only and never install mods. Native Windows Beta 3 stays separate. Steam Workshop and richer room editing are future work.
