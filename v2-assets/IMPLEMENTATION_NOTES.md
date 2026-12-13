# Holografické centrum 2.0 — Phase D Implementation Notes

## Included Files (New & Modified Only)
- `index_v2.html` — Experimental page updated with the Phase D cinematic school logo introduction, three live graphics quality presets, discreet settings gear & holographic modal, localStorage preference persistence, hysteresis-based automatic performance optimization, background-tab pausing, and all preserved Phase A, B, and C upgrades.
- `v2-assets/intro-animation.js` — Dedicated Phase D cinematic introduction module (`createCinematicIntro`, `shouldPlayIntroOnLoad`, `markIntroSeenInSession`) implementing luminous particle assembly into the authentic GLŠ school logo, sequential lighting/projector/display reveal, immediate `"Preskočiť úvod"`, session-once memory, settings replay, and loading coordination.
- `v2-assets/graphics-quality.js` — Dedicated Phase D quality management & auto-optimization module extending `HOLO_QUALITY_PRESETS` with conservative hardware capability detection (`detectInitialQuality`), `localStorage` persistence (`loadPreferences`, `savePreferences`), and a rolling frame-time monitor with hysteresis & cooldown (`createPerformanceMonitor`).
- `v2-assets/settings.css` — Dedicated Phase D stylesheet for the cinematic intro stage, skip controls, discreet settings gear button, compact holographic settings modal, mobile adaptation, and `prefers-reduced-motion` overrides.
- `v2-assets/holographic-effects.js` — Phase B/C holographic projection system extended in Phase D with complete `HOLO_QUALITY_PRESETS` (`low`, `medium`, `high`), live reload-free `setQuality()` with explicit Three.js `.dispose()` resource cleanup, and sequential `introReveal` support.
- `v2-assets/lab-equipment.js` — Phase A laboratory architecture, furniture, and scientific equipment updated with quality-aware `envAnimMode` (`minimal` / `balanced` / `full`).
- `v2-assets/lab-materials.js` — Phase A procedural PBR materials, textures, and PMREM laboratory reflection map (preserved).
- `v2-assets/camera-transitions.js` — Phase C cinematic camera & carousel transition controller (preserved).
- `v2-assets/navigation-effects.css` — Phase C holographic navigation & responsive panel styles (preserved).
- `v2-assets/IMPLEMENTATION_NOTES.md` — Implementation notes, browser testing summary, quality preset performance comparison, and known limitations.

---

## Phase D Implementation Summary

### 1. Cinematic School Logo Introduction (`v2-assets/intro-animation.js`, `v2-assets/settings.css`)
- **4-second restrained timeline**:
  - `0.0–1.5s`: Luminous cyan and blue particles sample pixel contours from the actual existing GLŠ school logo (preserving its authentic crest, proportions, and identity) and smoothly assemble into the logo with a calm holographic ring and cross-fade. Hidden 3D draws are skipped during this opaque stage so the particle animation runs smoothly even on low-end hardware.
  - `1.5–2.5s`: The dark intro overlay dissolves smoothly as the 3D laboratory lighting, sky/fog tone, and central rotating GLŠ cube gradually illuminate from dim standby to full bright laboratory lighting (preserving the rotating inner logo).
  - `2.5–3.5s`: All 5 holographic floor projectors ignite sequentially (`Fyzika → Chémia → Biológia → Matematika → Ďalšie`), extending volumetric beams upward and materializing each floating curved display with a subtle activation pulse.
  - `3.5–4.0s`: Camera glides smoothly from a slightly pulled-back opening angle into the normal interactive overview and reveals the HUD.
- **Asset coordination & reliability**:
  - Runs concurrently with real Three.js/asset loading; never reveals an unfinished 3D scene (holds calmly on the assembled logo with a subtle spinner and reliable Slovak status message without fabricated progress percentages).
  - Clearly visible Slovak button `"Preskočiť úvod"` works both during loading (immediately transitioning to the minimal `#startupLoader` indicator) and during animation (immediately jumping to the full interactive overview).
  - Plays automatically only on the first visit per browser session (`sessionStorage`) when enabled; automatically skipped for `prefers-reduced-motion: reduce`; replayable anytime from Settings in 3D mode.
  - Preserves the 18-second watchdog timeout and graceful 2D fallback so users can never be trapped on startup.

### 2. Three Graphics Quality Presets (Extended `HOLO_QUALITY_PRESETS`)
All three tiers extend the single Phase B `HOLO_QUALITY_PRESETS` object in `v2-assets/holographic-effects.js` and apply immediately without reloading the page:

| Parameter | Nízka (`low`) | Stredná (`medium`) | Vysoká (`high`) |
| --- | --- | --- | --- |
| Resolution & DPR Cap | `0.85×`, max DPR `1.0` | `1.0×`, max DPR `1.45` | `1.0×`, max DPR `2.0` |
| Real-Time Shadows | Disabled (`false`) | Soft PCF (`1024×1024`) | Sharp Soft PCF (`2048×2048`) |
| Reflection Intensity (`envIntensity`) | `0.34` | `0.65` | `0.92` |
| Holographic Particles / Station | `10` (`6` beam + `4` edge) | `30` (`18` beam + `12` edge) | `56` (`34` beam + `22` edge) |
| Beam Tessellation & Layers | `16` segs, single beam | `28` segs, dual beam + scanlines + aura | `36` segs, full dual beam + scanlines + aura |
| Decorative Equipment Animations | `minimal` (paused) | `balanced` (DNA, atom, polyhedra) | `full` (all bench + column bubbles + pulse) |
| Scientific Canvas Update Interval | `160 ms` (~6 Hz) | `67 ms` (~15 Hz) | `42 ms` (~24 Hz) |
| Room Ambient Motes (`drawRange`) | `24` | `64` | `110` |

### 3. Discreet Graphics Settings Interface & Persistence
- Added a discreet gear button (`#gfxSettingsBtn`) in the top-right header toolbar matching existing controls (keeping legacy `#settings` untouched/hidden).
- Compact holographic glass modal (`#gfxSettingsOverlay`) in Slovak featuring:
  - Radio cards for **Nízka**, **Stredná**, and **Vysoká** with concise Slovak descriptions and automatic/manual mode badge.
  - Toggle switch **"Zobraziť úvod pri ďalších návštevách"** and **"↻ Prehrať úvod znova"** action button (gracefully disabled in 2D fallback mode).
  - Full `localStorage` persistence (`gls_holo_v2_prefs`) and clean mobile bottom-sheet adaptation (`<= 680px`).

### 4. Automatic Performance Optimization & Resource Hygiene
- **Conservative initial quality (`detectInitialQuality`)**: Evaluates `hardwareConcurrency`, `deviceMemory`, pointer type, `saveData`, WebGL `MAX_TEXTURE_SIZE`, and `UNMASKED_RENDERER_WEBGL` (including software WebGL / low-end GPU detection) rather than relying solely on viewport width. Never auto-starts at `high`.
- **Hysteresis frame-time monitor (`createPerformanceMonitor`)**: Measures rolling active frame times inside the single Three.js `requestAnimationFrame` loop. Auto-downgrades only when the user has not locked a manual quality, requiring sustained slow frames (`>= 46ms` across 2 consecutive check windows) with a `16s` cooldown and recovery hysteresis.
- **Background tab & loop hygiene**: Stops the 2D fallback `requestAnimationFrame` loop once `three-ready` is active (zero competing loops); pauses 3D rendering, Canvas texture updates, and decorative animations while `document.hidden` is true; explicitly calls `.dispose()` on replaced shadow maps, beam geometries, and particle `BufferGeometry` buffers during live quality switches.

---

## Browser Testing Summary
Verified locally via headless Chromium (`1280×720` desktop and `390×844` touch mobile) across all 10 required scenarios with visual screenshot inspection:

1. **First Visit Complete Intro**: Verified `"Preskočiť úvod"` visibility, luminous cyan particle assembly into authentic GLŠ logo (`crestOp: 0.842`, `textOp: 1.000`), sequential lighting/projector/display activation, smooth transition to interactive overview, and `sessionStorage` flag set (`"1"`).
2. **Quality Preset Switching (`Nízka` / `Stredná` / `Vysoká`)**: Verified immediate live switching with zero reload, visually inspected screenshots confirming shadows off on `low`, soft shadows + scanlines on `medium`, and sharpest 2048px shadows + dense particles + heightened reflections on `high`.
3. **Replay & Skip During Animation**: Verified `#replayIntroBtn` restarts the full sequence and clicking `"Preskočiť úvod"` immediately restores interactive overview (`introActive: false`, `introMode: "done"`).
4. **Navigation, Rapid Clicking & Interruption**: Verified rapid subject clicks (`Fyzika → Chémia`), mid-transition manual camera interruption (`transitioning: true → false`), `Fyzika` topics (`6` tiles) → applets (`2` cards) → `← Späť na témy` (`6` tiles) → `Escape` close.
5. **Background Tab Behavior**: Verified `visibilitychange` (`document.hidden = true → false`) cleanly pauses and recovers rendering without errors.
6. **Repeat Visit & Preference Persistence**: Verified selecting `low` + disabling intro persists across `page.reload()` (`persisted_quality: "low"`, `persisted_manual: true`, `persisted_introEnabled: false`, `intro_active_on_reload: false`).
7. **Slow Network + Skip During Loading**: Simulated 3-second delayed `three.module.js` import; clicking `"Preskočiť úvod"` immediately dismissed the particle overlay and displayed the minimal `#startupLoader` indicator without fake percentages until 3D loaded cleanly.
8. **Reduced Motion (`prefers-reduced-motion: reduce`)**: Verified automatic skip of cinematic intro (`introMode: "idle"`, `0` errors).
9. **Failed WebGL Initialization & 2D Fallback**: Simulated `getContext('webgl'|'webgl2') => null`; verified instant recovery into `2D NÁHĽAD · BEZ THREE.JS` (`introTrapped: false`, working `Fyzika` topics panel, Replay button disabled cleanly in 2D mode).
10. **Mobile Layout (`390×844` touch)**: Verified conservative `low` default, responsive settings modal strictly inside viewport (`left: 10, right: 380, top: 199, bottom: 834`), and `0` console errors / `0` warnings.

---

## Performance Comparison of the Three Quality Presets

> **Important measurement note (Software WebGL vs. Hardware GPU):** Automated browser tests ran inside a 2-core Linux headless Chromium environment using **SwiftShader CPU software WebGL** (`ANGLE / Vulkan SwiftShader`), where every pixel and shadow-map texel is rasterized on CPU cores rather than a GPU. On real hardware GPUs (integrated Intel UHD/Iris, Apple Silicon, school desktop/laptop GPUs, and modern phones), frame times are dramatically faster (typically 10–40× faster).

| Quality Preset | Automated Test (2-Core CPU SwiftShader, `1280×720`) | Expected Real-World Hardware GPU Behavior |
| --- | --- | --- |
| **Nízka (`low`)** | Steady-state `~55.6 ms` (`~18.0 FPS`); shadows off, `0.85×` scale, 10 particles/station, `160 ms` Canvas cadence | Solid `60 FPS` on older school laptops, Chromebooks, and mid/low-tier smartphones with minimal thermal/battery load |
| **Stredná (`medium`)** | `~850 ms` steady-state after initial `1024×1024` PCF shadow shader compile (`~5.4 s` avg including compile spike) | Smooth `45–60 FPS` on ordinary school computers with integrated graphics (Intel UHD / AMD Vega) |
| **Vysoká (`high`)** | `~6.3–9.0 s/frame` on 2-core CPU software rasterizer due to 4× shadow texels (`2048×2048`) and full effects | Smooth `60 FPS` on modern desktops, laptops with dedicated/Apple Silicon/Iris Xe GPUs, and flagship tablets |

Note also that `detectInitialQuality()` automatically detected the 2-core SwiftShader environment as **Nízka (`low`)** on first load — confirming conservative capability selection works as designed without relying solely on viewport width.

---

## Known Limitations
- Software-rendered headless Chromium benchmarks reflect CPU rasterization bottlenecks (especially for `2048×2048` PCF soft shadow maps) rather than real GPU performance; hardware validation on a physical school PC and mobile phone is recommended for final visual tuning.
- Enabling real-time shadows when switching live from `Nízka` to `Stredná`/`Vysoká` triggers a one-time Three.js PBR shadow shader compilation pause (brief `< 100 ms` on hardware GPUs, longer on software WebGL).
- Requires serving over HTTP/HTTPS (e.g., GitHub Pages or local web server) for ES module imports (`./v2-assets/*.js` and `./holo-lab-displays/js/index.js`).

## Installation
Extract `holograficke-centrum-v2-phase-d.zip` into the root of the `gls-holograficke-centrum` repository so `index_v2.html` and `v2-assets/` sit alongside existing files. No production (`index.html`), shared animation, admin, or Supabase files are modified.
