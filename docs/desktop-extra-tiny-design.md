# Phase 8A — icon-only Tiny desktop mode (revised user direction)

Based on the verified Windows Beta 3 branch. The user has clarified that the new Tiny mode should be an icon of Miguru, not a miniature dashboard. This supersedes the earlier A/B concepts with a separate visible menu button.

## Interaction and appearance
- Tiny shows only the selected Miguru character artwork, like a desktop icon. No surrounding panel, titlebar, separate button, text, meters, speech bubble, timer, or upgrade prompt. Transparent background preferred.
- A normal single click on the character restores the most recently used compact portrait or horizontal layout, defaulting to portrait. In compact mode, a dedicated collapse-to-Tiny control returns to the icon-only view. This is distinct from OS minimize/hide-to-tray.
- Click and drag must move the Tiny icon without triggering expansion; distinguish a deliberate drag from a stationary click, preserve accessibility (keyboard activation), and keep controls accessible through compact mode or the tray. Tiny click activates compact rather than petting; normal petting remains available in compact.
- Keep the same renderer, companion identity, save, selected artwork and accessories. No restart, reset or state duplication on switching.
- Proposed starting icon footprint 64–80 DIP square at 100% scale, subject to visual/DPI verification; dimensions and transition animation are not yet fixed. The user's requirement is icon-only, not a tiny rectangular UI. Respect reduced motion; no spontaneous enlargement for notifications.
- Preserve draggable positioning, optional always-on-top, local per-mode placement and off-screen recovery. When switching, prefer retaining the same screen vicinity and clamp to available work area. Exact anchoring and drag threshold require native testing.
- Existing Beta 3 nominal modes: Tiny 180×250, portrait 360×420, horizontal 420×250, dashboard 900×650. Retain the existing larger layout pending naming/retention decision; the new icon mode is what the user now means by Tiny. Do not silently remove previously approved layouts.

## Native verification
Existing beta already provides a global floating pin preference, CSS drag region, per-mode bounds, display work-area clamping and scaling. Extend these for the icon-only mode; verify click versus drag, click-to-compact, collapse-to-icon, tray recovery, multi-monitor/DPI, keyboard, and unchanged gameplay. Test a separate Windows candidate before replacing Beta 3.

## Next roadmap boundary
Classic/Full purchase and unobtrusive mod discovery are reviewed separately in Phase 8C. No payments or mod gating in this desktop design phase. Native implementation and testing have not been performed in this design revision.

## Approved concept and quiz alert refinement (2026-12-05)
The user accepts the icon-only Tiny concept for now, noting that the chat preview looked flattened on mobile. Preserve the character's intrinsic aspect ratio in all native window sizes, display scales and responsive previews; use contain/letterboxing rather than stretching or cropping, and keep accessories aligned. A small red notification dot on the Tiny character should indicate a pending quiz invitation without auto-expanding the window. Also add a matching red alert dot to the Windows taskbar application icon when a quiz invitation is pending; use a native taskbar overlay where supported, with platform/visibility limitations explicitly tested. Proposed lifecycle: both indicators reflect the same pending invitation, clear on acceptance, dismissal or expiry, respect existing focus/quiz invitation rules, and never imply a penalty or unread count. Dot is an indicator, not a separate button; click-to-compact remains the primary action. Provide an accessible pending-quiz label/status. Confirm visual placement, size and taskbar behavior in native QA; no implementation or Windows Beta 3 change in this documentation update.
