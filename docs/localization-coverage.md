# Localization coverage audit — v0.9.58 baseline

## Scope and evidence
The English registry and Japanese UI draft each contain 665 registered keys. Key parity is not coverage of the entire application. The new dependency-free development inventory lists 50 unbound static leaf text candidates and 35 direct literal dynamic assignments across nine UI modules at this baseline. These are candidates, not confirmed untranslated defects: some are content, intentionally English learning material, branding, placeholders, or hidden defaults. It does not find every concatenation, conditional, template literal, native label, mod name, or generated string.

Run `node tests/localization-coverage.cjs` from the repository root for the current report, including educational source records and field counts by domain. No reviewed non-English explanation pack is released. Do not interpret source registry counts as translated content.

## Prioritized remaining work
1. Translate high-frequency practice controls, audio notices, quiz invitations and optional commitment labels.
2. Translate shop/chest feedback, statistics summaries, profile/personality and theme labels; preserve canonical names and IDs.
3. Translate settings and mod-management errors/confirmation prompts, storage errors and mobile offline states. Keep user/mod text intact and mark intentional English fallback appropriately.
4. Audit notebook detail and accessibility labels, grammar exercise prompts, learning path titles and progress units.
5. Expand companion dialogue beyond the base catalogue: personality, friendship, composed lines and dynamic messages; preserve original spoken Japanese.
6. Prepare reviewed Japanese explanation data with accurate definitions, contextual glosses and nonambiguous choice sets. Separate explanation preference from UI preference; no public readiness claim until supported domains are reviewed.
7. Run isolated Japanese and synthetic multilingual browser QA including language return, audio, save recovery, quiz correctness, offline use, long text, font fallback, accessibility and Manga styling. Review native desktop chrome and installer separately when reintegrating.
8. Obtain fluent speaker review, record terminology decisions and owner release approval. Only then enable reviewed Japanese UI; explanation release is a separate gate. No onboarding; horizontal left-to-right layouts only. Other 29 languages remain provisional, with flexible standard/expanded assignment.

## Baseline dynamic candidate counts
| Module | Literal candidates |
|---|---:|
| `app.js` | 34 |
| `notebook.js` | 0 |
| `personal-notebook.js` | 0 |
| `kanji-notebook.js` | 0 |
| `grammar-notebook.js` | 1 |
| `conversation-ui.js` | 0 |
| `listening-ui.js` | 0 |
| `learning-path-ui.js` | 0 |
| `pwa.js` | 0 |

Do not use this heuristic inventory as a release gate requiring zero candidates; use it as a review queue. No player data, network, runtime behavior, or public language registry changes.
