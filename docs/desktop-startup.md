# Desktop startup and Steam launch integration

## Owner direction
Miguru should be able to appear automatically after the player signs into their computer, including when Steam is configured to start with Windows. The player should not have to launch Miguru manually each day. This is an optional desktop convenience, not an onboarding step or a gameplay requirement.

## Existing baseline
Windows Beta 6 (branch v1.0-beta.6-integrated-candidate, commit 700de40a0488745a652509c442c9e76b68cbdeee) already implements a packaged Windows login item via Electron's getLoginItemSettings/setLoginItemSettings, exposed through the restricted desktop IPC bridge. It also requests a single-instance lock and restores the saved desktop mode and window bounds. Startup is unavailable in smoke mode and the web build. This is direct executable startup, not Steam-aware startup. Actual Windows sign-out/sign-in behavior, Startup Apps disablement and Steam launch interaction remain unverified. Preserve this baseline until manual Beta 6 QA.

## Proposed behavior
- Default off for new installations. The player can explicitly enable or disable startup from desktop settings, without admin rights or an onboarding prompt.
- Restore the last used window mode, position, scale, transparency and pin preference; clamp bounds to available monitors. Do not force a fullscreen window or change learning state on startup.
- Standalone packaged Windows edition: use the per-user login item with the correct installed executable path. Respect Windows Startup Apps disablement. Portable builds require an explicit supported-path policy; moving a portable executable must not leave a broken registration.
- Steam edition: investigate an app-owned per-user login entry that waits for Steam to be ready if Steam is configured to start at login, then requests launch through the official Steam mechanism using Miguru's assigned App ID. Use a bounded wait, cancel on timeout, and avoid launching Steam against the player's preference. Do not assume that Steam auto-start launches its library applications or rely on an undocumented Steam startup callback.
- Alternative independent startup for Steam installations may be considered only after confirming entitlement, offline mode, Steam launch and distribution behavior. Do not bypass platform ownership checks. Do not modify Steam startup preferences, create fake App IDs, inject into Steam, or store Steam credentials.
- Normal launch through Steam must remain available. A login trigger and manual Steam launch must not produce two companions, double speech, duplicate timers or competing saves. Quit should remain intentional; no relaunch loop during the same session. Startup registration is device-local, never imported through saves or Steam Cloud.
- Expose effective startup status, including OS-disabled and unavailable states, and show clear failure feedback. Do not claim registration succeeded unless it can be read back. Remove only Miguru's own registration on uninstall; verify update, relocation and repair behavior.

## Implementation stages
1. Audit and harden standalone startup registration and status reporting in a new isolated Windows candidate derived from the verified Beta 6 baseline.
2. Add native unit and packaged smoke tests using a mocked login-item adapter; do not modify a CI runner's real login settings.
3. Manually test Windows startup after sign-out/sign-in or restart, startup disabled in Task Manager, duplicate launches, monitor changes, uninstall/reinstall, and no startup sound surprise. Confirm whether a quiet-start preference is desirable rather than silently changing speech settings.
4. Once Steamworks App ID and release integration exist, prototype the Steam-aware startup launch policy using official Steam mechanisms. Test Steam starting slowly, already running, disabled at startup, offline, logged out, ownership unavailable, update pending, and launch failure. No infinite retries, no hidden services, no forced Steam launch. Record actual behavior rather than assuming availability.
5. Complete native integration, localization, owner approval and regression QA before commercial release.

## References
- Electron app login item APIs: https://www.electronjs.org/docs/latest/api/app/
- Steamworks API overview: https://partner.steamgames.com/doc/sdk/api
- Steamworks API launch/restart behavior: https://partner.steamgames.com/doc/api/steam_api

No Steam startup implementation, new native build, actual registry changes or public activation is introduced by this planning document.

## Optional presentation follow-up
Proposed (not yet confirmed): support the existing last-used desktop mode by default, with optional explicit full/compact startup mode and quiet startup. Do not change persistent quiet preferences, force focus, begin a quiz or launch Arcade on login. Startup is proposed as a standard feature in both Classic and Full, independent of paid language DLC. Web/PWA does not expose a native registration toggle. Preserve existing owner-approved Steam startup constraints above.
