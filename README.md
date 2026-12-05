# Miguru
A cute Japanese learning virtual pet with adaptive quizzes, spoken dialogue and daily companionship.

## Web edition
[Open Miguru](https://leafypen.github.io/Miguru/). Stable web version: v0.9.9.

## Desktop edition — 1.0.0-alpha.1 (development branch)
This first Electron alpha runs the same learning companion in a conventional Windows window, without a browser tab or internet connection for the core gameplay. No floating window, tray, startup integration, Steam SDK, mobile sync or installer yet.

### Build and test from source (Windows x64)
Install Node.js 22 or later, then run in the repository folder:

```sh
npm install
npm test
node tests/desktop-policy.cjs
npm start
npm run test:desktop
npm run build:win
```

Normal startup does not grant test credit. Use `npm start -- --test-mode` on a disposable test profile if you want the existing test-mode behavior; test mode changes that profile. Automated desktop smoke tests create an isolated temporary profile. The Windows build is a portable folder at `dist/Miguru-win-x64`; keep all files together and launch Miguru.exe. It is unsigned. GitHub Actions builds and smoke-tests the source and packaged executable and uploads a ZIP only on success.

### Save migration
Export your browser save in Settings > Save data, then import the JSON file into the desktop app using the corresponding Import control. Desktop uses persistent Chromium storage under its own user-data folder, not the browser's profile. Export a backup before testing. Separate browser and desktop saves do not sync automatically. Japanese TTS depends on installed voices and native engine support; absence of a voice must not prevent core gameplay.

### Security and architecture
The packaged renderer uses a restricted local application origin, context isolation, sandboxing, disabled Node integration, CSP and an explicit public resource allowlist. External Ask links are limited to the intended HTTPS destination and opened via the OS browser. No network account or backend. Windows/Steam-specific services and future mobile sync belong behind platform boundaries, not in the study logic. See SPECIFICATION.md for planned platform work.
