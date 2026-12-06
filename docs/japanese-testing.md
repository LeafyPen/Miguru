# Japanese immersion — owner test preview

This is a local browser test, not Steam or Windows Beta 6. Japanese text is draft, not reviewed. Existing public Miguru stays English. The launcher creates a temporary copy and enables both draft packs only in that copy. It binds to 127.0.0.1:8768, never a public interface. It does not install a service worker. The browser stores the test save separately from other origins; don't import your actual save for the first tests. If you already used this exact address for a test, its previous test data may remain.

## Windows launch
1. Open the repository at the verified preview commit, select Code > Download ZIP, and extract the whole ZIP to a new folder. Do not run files inside the compressed ZIP.
2. Python 3 is required. If it is missing, install it from https://www.python.org/downloads/windows/ (enable Add Python to PATH), then reopen the folder.
3. Double-click `Start-Japanese-Preview.cmd`. Keep the command window open. If the browser does not open, navigate to http://127.0.0.1:8768/ manually. Check the LOCAL TEST PREVIEW banner and browser tab title. If launch fails, report the error from the command window; do not run a different server against your actual save.
4. Settings > Language: interface English or 日本語; learning explanation English, 日本語 or Same as interface. Changing effective language reloads the preview. `http://127.0.0.1:8768/?test=1` optionally enables existing development test credits and Riku name; normal launch is recommended first.
5. Stop with Ctrl+C or close the command window. Launch the same folder and URL again to resume the test save. Export a test backup if useful, but never import it into your real save unless you intend to replace it.

## Owner checklist
- On the home screen, set Study focus to All activities (すべての活動) to expose the full notebook and Word of the Day. Fresh profiles default to beginner kana, which intentionally hides some activities.
- Start in English/English; try English/Japanese, Japanese/English, Japanese/Japanese and Same as interface. Confirm no lost learning/reward/profile progress after reload. Change back to English if needed.
- Pet and talk: Japanese speech, romaji, meanings, pronunciation and personality. Try quiet mode.
- Notebook: browse kana, select/cancel/save quiz choices, vocabulary, kanji, grammar, personal words. Check text fits, meanings are useful and choices are clear. Extended dakuten/handakuten and three pet slots are planned separately, not implemented here.
- Practice: listening (requires a device Japanese voice), conversation, grammar, regular quiz and Word of the Day. Report language mistakes, unclear choices or English unexpectedly appearing. Some intentional creator/user text, canonical personal vocabulary meanings and unreviewed grammar build instructions remain English.
- Shop, chest, theme, profile and mods: exercise only the test save. Resize the window; test narrow and wide views. Export a test backup and reimport only that backup if testing recovery.
- Report the screen, language choices, steps, expected/actual result and screenshot. Do not share personal save files unless needed. Japanese linguistic/pedagogical review, native and Steam testing are separate gates.
