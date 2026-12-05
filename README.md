# Miguru
Japanese learning desktop companion.

## Web edition
[Open Miguru](https://leafypen.github.io/Miguru/). Stable web release: v0.9.20 (separate main branch).

## Desktop edition — 1.0.0-beta.4 candidate
Windows x64 icon-mode candidate derived from Beta 3. The web edition on main remains independent and is now v0.9.20; this candidate does not yet integrate its newer mod features. Includes full app, transparent floating companion, native drag strip, remembered per-mode window position, always-on-top option for floating mode, system tray, optional close-to-tray and opt-in Windows login launch. The floating window uses a transparent background but its rectangular native window still receives mouse events; it is not a click-through overlay. Core gameplay uses one renderer and one local save across both views.

### Installation and usage
Download the successful Windows desktop beta Actions artifact. Extract the outer artifact ZIP and either run the setup executable or extract the portable ZIP and run Miguru.exe from its entire folder. The beta is unsigned and is not a Steam release. Only use files from the project repository. In the full view, click Float. Drag the small title bar to reposition, toggle Pin to enable/disable always-on-top, and click Open for full management or Study to begin a quiz in the full view. Active quizzes/dialogs must be closed before switching to floating mode. Tiny icon stays small for quiz invitations; the red dot and taskbar overlay show a pending invitation. Click the icon to restore your preferred compact layout and select Quiz ready to open the invitation. Drag the icon to move it without expanding. Collapse from portrait/horizontal to the icon with the diagonal-arrow titlebar control; Mini panel preserves the old Tiny layout. Settings/tray Reset window position recovers an off-screen window. Native taskbar overlay visibility depends on Windows taskbar behavior. System tray offers Open, Floating companion, pin, Hide and Quit. Under Settings > Desktop companion, enable close-to-tray and Windows startup if desired. Both default off; floating pin defaults on. Use Quit to fully close the app.

### Focus companion
Choose Focus together in full view to start a timed work interval (5–120 minutes), break (1–30 minutes), or untimed companionship. Close the panel to continue using Miguru. Float shows the countdown beside the pet; tap it to reopen the full focus controls. Ending early grants no XP and incurs no penalty. Completed work grants up to 2 friendship XP (6/day); statistics count completed timed work, not measured productive activity. The timer uses elapsed wall time, including sleep/reload. No study rewards or mastery changes. Existing care decay continues; new automatic invitations pause. Quiet mode remains independent.

### Build and test (Windows x64)
Install Node.js 22 or later.
```sh
npm install
npm test
node tests/desktop-policy.cjs
npm start
npm run test:desktop
npm run build:win
```
Compile desktop/installer.iss with Inno Setup 6 to generate a per-user installer. The automated Windows workflow smoke-tests source, portable build, and installed executable, then uninstalls the test installation before publishing the temporary ZIP artifact.

### Save migration
Export browser progress through Settings > Save data and import the JSON file in the desktop app. Existing desktop alpha saves use the same application origin and user-data directory. Export a backup before installing. Desktop settings live in a separate local preferences file and are not in shared study saves. No automatic browser/mobile sync, Steam SDK, account or backend yet. Core app works offline; Japanese speech depends on installed voices. Final character artwork, signing and manual physical Windows/audio testing remain outstanding.

## Beta 3 desktop layouts and customisation
Use the title bar layout button to choose Tiny, Portrait, Horizontal or Dashboard. Float opens your most recently selected compact arrangement (portrait initially). Drag the title strip, pin floating windows, or change transparency and scale in Settings > Desktop companion. Profile, personality and Theme Studio are included; existing profile and gameplay saves remain in the same native storage location. Back up before installing a beta; older desktop versions can drop newer profile data if importing backups. The desktop redesign keeps placeholder character art and the original learning/care logic. The app is unsigned, not a Steam release; true click-through, mods, cloud sync and manual native QA remain outstanding.
