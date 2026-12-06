# Native launch at login — planned feature (11J)

Owner request: Miguru should optionally open automatically when the user signs into their computer, configurable in settings, subject to Steam compatibility.

## Proposed behavior
- Desktop-only, explicit opt-in, default off, per-device preference separate from saves. Available to Classic and Full without paid DLC. Never enable on install, update or import.
- Settings: Startup & desktop / Launch Miguru when I sign in. Read actual OS registration state; show errors, permission limits or unsupported state honestly. Disable/remove registration when requested and on uninstall. Respect changes made by OS Startup Apps.
- Proposed optional startup presentation: last display mode, full or compact; quiet startup. These extras are design proposals, not confirmed requirements. No forced focus, quizzes or Arcade launch. Preserve saved companion state and normal elapsed-time behavior.
- Register only the installed executable or approved Steam launch route using trusted native code; no arbitrary renderer-provided paths/arguments or elevation. Single-instance lock, no restart loops, no duplicate running games. Portable/dev builds disabled unless safe stable-path behavior is verified.
- Steam build: investigate OS login item + Steam launch/initialization path, including Steam not started, already running, logged out, offline, updates, verified ownership and revoked access. Steam auto-start alone is not proof Miguru launches. No bypass of entitlement checks, no claim of Steam approval until tested on actual distribution.
- Test toggle on/off, OS override, sign-in restart, duplicate invocation, paths with spaces, update, uninstall, offline and Steam account cases. Maintain web/PWA separation; no startup setting that cannot work on that platform.
- Integrate after frozen Beta 6 baseline and native reintegration, with separate Windows QA. No implementation or installer changes yet.

Official references:
- https://www.electronjs.org/docs/latest/api/app (setLoginItemSettings/getLoginItemSettings)
- https://partner.steamgames.com/doc/sdk/api (SteamAPI_RestartAppIfNecessary / SteamAPI_Init)
