# Miguru Arcade — deferred independent project

Owner direction (December 2026): develop actual mini-games separately later. Keep Miguru Core refinement moving; no game implementations or launcher code at this stage.

## Design boundary
- Proposed separate Miguru-Arcade repository, independent builds, tests, assets and versioned game packages.
- Games are recreational Japanese practice and have no effect on core learning/mastery, care, friendship, age, personality, rewards, currencies, achievements, chests or progress.
- Only a future optional Arcade menu and restricted launcher in Core. No direct imports of game scripts into Core, and no direct access to saves, mods, entitlements or privileged native APIs.
- Separate game-local data and lifecycle; reviewed static builds, offline support, bounded resources and explicit quit/recovery.
- A same-origin frame is not a security boundary. Future web design must use a sandbox without same-origin access or an isolated origin. Native design must use a separate sandboxed renderer/session, no Node integration or privileged preload bridge, denied network/navigation/permissions by default, and audited allowlisted messaging. Threat model and tests precede integration.
- Game content, availability and monetisation remain undecided. No link to core rewards. No onboarding.
- Core language support may inform a minimal read-only locale preference later; no access to player identity or progress.

No Arcade repository or executable integration created. Design and integration contract to be reviewed when the separate project starts.

## Future commercial build protection
Arcade will follow the applicable [Phase 12H production hardening standards](release-hardening.md). Separate source/build and isolation boundaries remain; no implementation or changes to active Arcade branches in this roadmap update.
