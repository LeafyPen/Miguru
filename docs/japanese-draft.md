# Japanese UI draft

The Japanese dictionary covers all 665 UI keys registered as of v0.9.58. This does **not** mean the application is fully translated: other dialogs, dynamic statuses, learning explanations, companion dialogue, content names, and native chrome remain outside the registered scope. The dictionary is not loaded by the application or listed as available. It contains text only, no game changes. English remains the live language. Native/fluent speaker review, terminology consistency, context checks, accessibility, font and layout tests are required before release. Japanese immersion is free. Maintain the dictionary as keys are added; test coverage requires every registered key to be present. Do not translate player names or alter Japanese answer data, grading, learning progress, or reward logic.

The controlled locale runtime now validates explicitly approved full dictionaries. The Japanese draft is used only by tests and remains excluded from runtime imports and offline cache. Passing dictionary validation is not equivalent to linguistic or full UI approval.

## Isolated browser preview
The Japanese preview suite injects the draft registry into a fresh Playwright browser context using a local request override, with service workers disabled and separate temporary storage. No runtime switch or public preview URL is introduced. It checks horizontal overflow at 320, 390 and 1280 px, representative dialogs, translated controls, independent explanation setting and return to English. This is a layout smoke test, not linguistic approval or complete coverage. The production build remains English-only.

See [coverage audit](localization-coverage.md) for outstanding work and release gates.
