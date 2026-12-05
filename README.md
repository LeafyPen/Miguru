# Miguru
Japanese learning desktop companion.

## Web edition
[Open Miguru](https://leafypen.github.io/Miguru/). Stable web release: v0.9.9.

## Desktop edition — 1.0.0-beta.1
Windows x64 beta development branch. Includes full app, transparent floating companion, native drag strip, remembered per-mode window position, always-on-top option for floating mode, system tray, optional close-to-tray and opt-in Windows login launch. The floating window uses a transparent background but its rectangular native window still receives mouse events; it is not a click-through overlay. Core gameplay uses one renderer and one local save across both views.

### Installation and usage
Download the successful Windows desktop beta Actions artifact. Extract the outer artifact ZIP and either run the setup executable or extract the portable ZIP and run Miguru.exe from its entire folder. The beta is unsigned and is not a Steam release. Only use files from the project repository. In the full view, click Float. Drag the small title bar to reposition, toggle Pin to enable/disable always-on-top, and click Open for full management or Study to begin a quiz in the full view. Active quizzes/dialogs must be closed before switching to floating mode; study invitations may expand it. System tray offers Open, Floating companion, pin, Hide and Quit. Under Settings > Desktop companion, enable close-to-tray and Windows startup if desired. Both default off; floating pin defaults on. Use Quit to fully close the app.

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
