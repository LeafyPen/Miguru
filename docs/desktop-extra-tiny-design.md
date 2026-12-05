# Phase 8A — extra-tiny desktop concept (approval pending)

Based on the verified Windows Beta 3 branch, not a production layout change. Existing nominal device-independent sizes:
- Tiny: 180 × 250
- Portrait: 360 × 420
- Horizontal: 420 × 250
- Dashboard: 900 × 650 (resizable)

## Proposed fifth mode: Extra-tiny
Preferred concept A: 112 × 88 DIP at 100% zoom. Selected companion artwork centered in a roughly 78 × 59 region, with one 26 × 26 menu button in the upper-right. Minimal translucent or transparent background using existing theme preferences. No permanently visible name, speech bubble, timer, meters, reward balance, shop, upgrade prompt, or window chrome. Petting remains available on the companion artwork itself; the only separate visible control is the menu button. Existing Tiny remains unchanged. Concept B: 132 × 72 DIP horizontal companion and one 28 × 28 menu button on the right. Exact geometry subject to approval and native DPI tests.

The single button opens a native menu outside the tiny window, so its small bounds need not expand or clip a menu. Proposed actions: switch to Tiny/Portrait/Horizontal/Dashboard; Study; Settings; quiet mode toggle; always-on-top toggle; reset position; hide to tray (if available). Restore and quit remain available via existing tray/menu. No mod-store upsell in the floating view. Keyboard focus and accessible names required; escape dismisses menu. New quiz invitations should not automatically enlarge the extra-tiny window without user consent; exact notification behavior needs approval. Explicit study/settings can open the existing full renderer, preserving progress.

## Phase 8B follow-up
Current beta already provides a global floating pin preference, CSS drag region, per-mode bounds, display work-area clamping and scale preferences. Preserve these and verify actual Windows behavior. Extra-tiny needs a drag region around the companion/menu without intercepting pet clicks or menu input. Consider native titlebar-free movement via non-interactive margins; keep tray reset position/recovery for off-screen windows. Test physical Windows dragging, DPI/multi-monitor, all zoom presets, transparent interactions, mode switch persistence and no gameplay state loss. No native build or production geometry change until design approval.

## Next-roadmap boundary
Classic/Full purchase and subtle mod-store discovery UI will be reviewed separately in Phase 8C. No licensing, payments, actual Steam store connection or mod gating implemented here. Windows Beta 3 stays unchanged until an approved candidate passes native packaging and smoke tests.
