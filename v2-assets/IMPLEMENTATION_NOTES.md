# Holografické centrum 2.0 — Phase C Implementation Notes

## Included Files (New & Modified Only)
- `index_v2.html` — Experimental page updated with Phase C cinematic camera choreography, subject emphasis/dimming, animated holographic topic & applet navigation, two-finger touch pinch-to-zoom, and preserved Phase A + B upgrades.
- `v2-assets/camera-transitions.js` — Dedicated Phase C camera & carousel transition controller (`CAMERA_TRANSITION_CONFIG`, `createCameraController`) with smooth ease-in-out timing, saved overview restoration, safe user interruption, room-bound safety clamps, and desktop/mobile framing presets.
- `v2-assets/navigation-effects.css` — Dedicated Phase C holographic navigation stylesheet with dynamic `--subject-color` theming, glass unfolding panel transitions, directional Topics ↔ Applets animations, staggered topic/applet card reveals, responsive mobile bottom sheet framing, and `prefers-reduced-motion` overrides.
- `v2-assets/holographic-effects.js` — Phase B holographic projection system updated in Phase C with smooth `u.dim` dimming for inactive displays and `emphasisScale` focus/recession balance.
- `v2-assets/lab-materials.js` — Phase A procedural PBR materials, textures, and PMREM laboratory reflection map (preserved).
- `v2-assets/lab-equipment.js` — Phase A architectural upgrades, furniture, recognizable scientific equipment, and environmental animations (preserved).
- `v2-assets/IMPLEMENTATION_NOTES.md` — Implementation notes, browser testing summary, and known limitations.

---

## Phase C Implementation Summary

### 1. Cinematic Camera Transitions (`v2-assets/camera-transitions.js`)
- Selecting any of the 5 subjects (`Fyzika`, `Chémia`, `Biológia`, `Matematika`, `Ďalšie`) smoothly glides both the camera and the orbiting display carousel so the chosen holographic display becomes the clear focal point beside the panel (`0.90s` focus, `0.78s` direct subject switch, `0.85s` return to overview) using cubic ease-in-out acceleration/deceleration (`easeInOutCubic`).
- Wall-clock timing (`performance.now()`) keeps transition durations consistent across fast GPUs and slower school computers without adding any extra `requestAnimationFrame` loop.
- Saves the user's pre-selection overview pose (`savedOverview`) and smoothly restores it upon closing the panel or pressing `Escape`.
- Camera coordinates and pitch/distance bounds are clamped safely inside the laboratory walls to prevent clipping or disorienting zoom.
- Manual orbit drag, mouse wheel, two-finger touch pinch-to-zoom, and camera toolbar buttons (`↶`, `↷`, `+`, `−`, `⌂`) call `camCtrl.interrupt()` cleanly without position jumps.

### 2. Subject Activation & Display Emphasis
- Coordinated with Phase B's holographic projector activation pulse (`holoSystem.triggerActivation`).
- Active displays smoothly scale gently forward (`1.045×`) with boosted projection glow while inactive displays softly dim (`u.dim` on beam, border, scanline overlay, emitter rings, and particles, plus gentle Canvas screen opacity modulation) so the selected subject stands out without excessive brightness.
- All existing animated scientific Canvas textures (`./holo-lab-displays/js/index.js`) remain untouched and continuously active.

### 3. Animated Holographic Topic & Applet Navigation (`v2-assets/navigation-effects.css`, `index_v2.html`)
- Dynamic `--subject-color` CSS custom property synchronizes panel luminous top beam (`::before`), left projection connector (`::after`), header tint, focus rings, topic accent bars, and applet button accents to the active subject.
- Opening a subject unfolds the translucent glass panel smoothly while fading out desktop hero copy (`body.subject-active .copy`) and shifting `.subjectbar` cleanly into the open left stage so all 5 subject buttons remain unobstructed beside the panel.
- Navigating `Topics → Applets` plays a crisp forward slide/fade (`view-forward`) with subtle staggered reveals (`--i`) on topic tiles and applet cards (`28–34ms` step, capped so applets are never delayed).
- Refined hover, focus-visible, and active touch feedback on topic tiles, applet cards, and external applet links; existing images, titles, Slovak labels, descriptions, scrolling, and search remain fully intact.

### 4. Back Navigation & Rapid-Click Stability
- Clicking `← Späť na témy` animates smoothly back to topics (`view-back`), and clicking `×` or pressing `Escape` closes the panel and smoothly glides the camera back to the saved overview.
- Single-active transition state in `createCameraController` plus `cancelAnimationFrame`-guarded `triggerCardsView` ensures rapid repeated clicks across subjects, topics, and back controls never produce overlapping or stuck animations.

### 5. Mobile Experience, Accessibility & Phase D Readiness
- Portrait mobile viewports (`<= 680px`) switch to `mobileFocus` camera framing and a `min(62dvh, calc(100dvh - 110px))` bottom holographic sheet so the focused 3D display remains clearly visible right above the panel while keeping the panel strictly inside viewport bounds.
- Preserves touch orbit drag, two-finger pinch-to-zoom, touch scrolling (`overscroll-behavior: contain`), and safe-area padding.
- Respects `prefers-reduced-motion: reduce` with immediate camera positioning (`reducedDuration: 0.001`) and disabled CSS keyframe/transform transitions while keeping all holographic styling crisp.
- Preserves the existing 2D canvas fallback when Three.js/WebGL is unavailable.
- Transition parameters (`CAMERA_TRANSITION_CONFIG` and `HOLO_QUALITY_PRESETS`) are organized cleanly for future Phase D graphics quality settings.

---

## Browser Testing Summary
Tested locally via headless Chromium across desktop (`1280×720`), mobile (`390×844` touch), `prefers-reduced-motion: reduce`, and 2D fallback modes with rendered screenshot inspection:

- **All 5 Subjects (`Fyzika`, `Chémia`, `Biológia`, `Matematika`, `Ďalšie`)**:
  - Verified smooth camera & carousel focus transitions (`dist: 20.6`, `pitch: 0.145`, `lookAt: [2.27, 2.05, 4.07]`), subject-specific `--subject-color` panel accents, active emphasis, inactive display dimming, and live Supabase gallery loading (`ONLINE GALÉRIA · 29 zverejnených appletov`).
- **Topics, Applet Cards, Links & Back Navigation**:
  - Verified `Fyzika` → `Elektromagnetizmus` → 2 applet cards with valid `https://...` links (`target="_blank" rel="noopener noreferrer"`), and `← Späť na témy` returning cleanly with `view-back` animation to all 6 topic tiles.
  - Verified subject search (`atóm` in `Chémia` → filtered result) and `Escape` key smoothly restoring the exact saved overview (`rotation: 0.34`, `pitch: 0.22`, `distance: 27`, `lookAt: [0, 1.8, 0]`, `panelOpen: false`).
  - Verified desktop layout polish: zero hero text overlap (`copyOpacity: 0`) and `.subjectbar` (`101..718px`) centered cleanly beside the open panel (`819..1264px`).
- **Rapid Clicking & Interruption Safety**:
  - Verified rapid multi-subject switching and mid-transition manual rotation cleanly interrupt the running transition (`transitioning: true → false`) without errors or camera jumps.
- **Mobile (`390×844`), Reduced Motion & 2D Fallback**:
  - Verified mobile `Fyzika` framing (`quality: 'low'`, `dist: 26.5`, `lookAt: [1.58, -2.1, 4.48]`) positions the focused 3D display cleanly in the upper viewport directly above the bottom sheet (`left: 0`, `right: 390`, `top: 321`, `bottom: 844`, strictly within viewport).
  - Verified `prefers-reduced-motion: reduce` switches camera pose immediately (`transitioning: false`).
  - Verified blocking Three.js CDN cleanly triggers the 2D fallback (`2D NÁHĽAD · BEZ THREE.JS`) with working subject/topic panel navigation.
- **Console Errors & Warnings**: `0` console errors and `0` warnings across all tested modes.

### Known Limitations
- Automated browser testing used headless Chromium with SwiftShader software WebGL (slower frame cadence than hardware GPUs); wall-clock transition timing ensures transitions stay within `0.6–1.2s` on both low-end and hardware-accelerated devices.
- Cinematic intro sequences and user-facing graphics quality menus are intentionally deferred to Phase D.
- Requires serving over HTTP/HTTPS (e.g., GitHub Pages or local web server) for ES module imports (`./v2-assets/*.js` and `./holo-lab-displays/js/index.js`).

## Installation
Extract `holograficke-centrum-v2-phase-c.zip` into the root of the `gls-holograficke-centrum` repository so `index_v2.html` and `v2-assets/` sit alongside existing files. No production or shared files are overwritten.
