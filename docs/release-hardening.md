# Phase 12 — commercial release hardening

Owner direction, 6 December 2026. Dedicated future production pipeline; do not rewrite the engine, alter current development builds, interrupt Arcade work, or treat these measures as implemented. All gates must pass before a commercial Steam release.

## 12H.1 — Source access and distribution boundary
- Move proprietary Core and Arcade development into private repositories with least-privilege contributor/CI access, protected release branches, dependency review and protected release credentials. Coordinate with active contributors and owner before changing visibility or moving history.
- Current Core repository is public and GitHub Pages is enabled. Inventory existing public commits, forks, artifacts, caches and demo deployments. Privacy changes cannot revoke copies already obtained; never promise that previous source exposure is erased. Review any exposed secrets and rotate if necessary. Do not rewrite/delete public history or disable the current preview without explicit approval.
- Preserve a separate public demo/distribution repository if desired; publish only an intentionally limited, reviewed build. Browser JavaScript is inspectable even when minified. Never put secrets, Steam publisher keys, signing keys or authoritative entitlement credentials into client code.
- Preserve source and dependency license history. Audit contributions, assets, fonts, audio, translations, third-party packages and SDK redistribution terms; prepare proprietary license and copyright notices for owned code with third-party notices and applicable exceptions. Owner/legal review before adopting final terms; no retroactive removal of existing grants.

## 12H.2 — Separate development and production builds
- Retain readable source, tests, development tools, debug source maps and current beta workflow. Independently version and test a new release pipeline with locked dependencies, reproducible input manifest, artifact hashes, provenance and rollback.
- Bundle/minify JavaScript, then selectively obfuscate proprietary modules only where measured benefits justify complexity. Preserve stable public mod schemas, localization keys, asset references, native preload contracts and compatibility. No runtime anti-debug traps or behavior that damages user data. Measure startup, memory, speech, UI, save recovery and offline regressions.
- Stage from an explicit allowlist; remove development-only test links and test credit, debug commands, example/development files not intended for release, source maps, source-map references, credentials and unneeded dependencies. Keep required license notices, localization packs, offline assets and supported mod documentation. Private symbol/source-map archive for diagnostics only. Inspect final archives and public web payloads, not just the build directory.
- Production web demo has its own explicit feature boundary; never imply obfuscation makes delivered JavaScript confidential.

## 12H.3 — Electron packaging and integrity
- Audit supported Electron version, dependency updates, CSP, sandbox/context isolation, disabled Node integration in renderers, narrowly scoped validated IPC/preload API, navigation/window restrictions, permission denials and local path/protocol validation. Arcade and Workshop content must not inherit privileged APIs.
- Evaluate ASAR packaging, embedded header integrity metadata, EnableEmbeddedAsarIntegrityValidation and OnlyLoadAppFromAsar fuses on supported platforms. Audit additional safe fuses and executable entry points; validate unpacked native assets separately. Keep external mods/data in validated data-only paths, not executable core replacements.
- Test altered ASAR, alternate app directory, malformed mods, untrusted navigation, invalid IPC and corrupted assets; fail safely without touching save files. Integrity and ASAR are not encryption or absolute anti-tamper guarantees.
- Sign final Windows executables and installer with controlled code-signing credentials and trusted timestamping; verify signatures after all binary transformations (including any Steam wrapper). Separate signing permissions from development, never commit certificates/keys. Review signing for other target OSes if applicable.

## 12H.4 — Steam ownership and optional DRM
- Use trusted Steamworks adapter for ownership and DLC facts, including Classic/Full and one expanded language add-on. Do not trust player preferences, saves, URLs or mod metadata for entitlements. Keep pack allocations configurable; no changes to provisional free/paid language list.
- Evaluate optional Steam DRM wrapper independently; choose only if it works with Electron, signing, offline play and antivirus. It is a casual-copy deterrent, not a complete anti-piracy solution. Do not implement always-online checks or mandatory third-party accounts.
- Define and test first-run setup, offline mode after legitimate verification, missing/expired/unverified entitlement, refunds/revocation on reconnection, client unavailable, reinstall, and DLC download/removal. Preserve local progress and owned content under documented offline policy; unknown ownership must not grant new paid access. Do not silently remove purchased languages. Steamworks integration and commercial entitlement design require owner approval and real Steam test accounts.

## 12H.5 — Supported modding and Arcade boundaries
- Maintain versioned, documented, data-only mod schemas and intentionally public APIs/SDK examples separate from proprietary engine code. Validate Workshop downloads, sizes, paths, types, versions and dependencies. No arbitrary scripts or private save/IPC access via mods; keep safe mode and recovery. Existing mods and legitimate offline-installed packs must continue working under intended ownership policy.
- Arcade games developed on independent branches/repository; separate reviewed build artifacts, no direct imports into Core or access to Core save, reward, learning or entitlement logic. Apply private source, bundling, allowlist, integrity, licensing, signing and QA standards to Arcade as applicable; launcher isolation remains an independent security review. Do not modify active Arcade branches.
- Preserve local/offline gameplay, local save migration/export/import, backups, offline bundled translations and installed Workshop content. Online discovery/download/purchase inherently require connection; make this distinction clear.

## 12H.6 — Commercial release gate
- Run existing core/browser/native regression suites against staged production artifacts (not development tree), portable/installer/Steam depot smoke, install/update/uninstall, signature and integrity checks, save migration, mod/Workshop, Arcade isolation, offline cold/restart scenarios and accessibility/performance.
- Audit staged files for source maps, secrets, tests/debug features, unauthorized proprietary source and missing notices. Record exact build commit, dependency versions, artifact digest, signature checks, known limitations and test evidence.
- Require explicit owner approval for private repo cutover, final license text, signing spend, Steam DRM choice and public release. No publish/upload or signing purchase is authorized by this roadmap.

Official references:
- Electron security: https://www.electronjs.org/docs/latest/tutorial/security
- Electron fuses: https://www.electronjs.org/docs/latest/tutorial/fuses
- ASAR integrity: https://www.electronjs.org/docs/latest/tutorial/asar-integrity
- Steam DRM: https://partner.steamgames.com/doc/features/drm
- Steam authentication/ownership: https://partner.steamgames.com/doc/features/auth
- Steam Workshop: https://partner.steamgames.com/doc/features/workshop

All items above are planned, not completed. Beta 6 and Phase 11 development remain unchanged.

### Steam-aware desktop startup
Before release, validate optional sign-in startup with Steam's own startup configuration, ownership, offline and single-instance behavior. Keep registration device-local and removable; do not force Steam to start or rely on undocumented callbacks. See [desktop startup](desktop-startup.md) for baseline, proposed policy and manual test matrix.
