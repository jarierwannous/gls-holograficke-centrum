# Holografické centrum 2.0 — Visual Environment Upgrade Notes

## Included Files (New & Modified Only)
- `index_v2.html` — Updated experimental entry page integrating the upgraded 3D environment, lighting, holographic floor illumination, favicon fix, and environmental animation loop.
- `v2-assets/lab-materials.js` — Procedural PBR textures (oak plank flooring, architectural light-gray walls, walnut timber, brushed aluminum, wallboard & console telemetry displays), PMREM studio/lab reflection environment, and shared material library.
- `v2-assets/lab-equipment.js` — Upgraded room architecture, recessed LED ceiling luminaires, walnut-and-glass double doors, populated floating & alcove shelves, detailed laboratory workstations, recognizable scientific equipment, and continuous environmental animations.
- `v2-assets/IMPLEMENTATION_NOTES.md` — These brief notes.

## Summary of Visual & Technical Changes
1. **Materials & Procedural PBR Textures**
   - Seamless honey-oak plank flooring with staggered joints, natural color variation, wood grain, roughness map, and bump map on a single optimized floor mesh.
   - Light-gray architectural wall surfaces with subtle plaster micro-texture, panel seams, brushed-aluminum pilasters, baseboards, and backlit display alcoves.
   - Rich walnut wood grain on the double glass doors and wall shelves; brushed aluminum, chrome, brass, and ceramic benchtop PBR materials enhanced with a procedural `PMREMGenerator` laboratory reflection environment.
   - High-performance clearcoat `MeshPhysicalMaterial` glass (with `transmission: 0` to eliminate costly duplicate full-scene transmission render passes on school hardware).

2. **Lighting & Reflections**
   - Balanced ACES Filmic exposure (`1.08`) with warm-white soft key directional light (`PCFSoftShadowMap`, `1024×1024` desktop / `512×512` mobile), warm wood-bounce hemisphere fill, cool secondary fill, and overhead architectural bounce.
   - Recessed linear LED ceiling luminaires integrated between acoustic ribs and warm under-shelf LED strips.
   - Subtle ambient illumination from the central holographic cube and soft color-matched floor light pools + dynamic accent light tracking the active/front-most orbiting subject display.

3. **Furniture & Recognizable Scientific Equipment**
   - Preserved the exact room dimensions, left-wall double glass door, back-wall display board, all 7 workstation locations, 2 glass experiment columns, floating shelves, central plinth, and 5 orbiting displays.
   - Upgraded workstations with recessed toe-kicks, cabinet drawer fronts, aluminum bar pulls, ceramic countertops, articulated telemetry monitors, and laboratory stools.
   - Added recognizable scientific equipment organized cleanly across zones: compound binocular optical microscopes, refractor telescope on a wooden/aluminum tripod, borosilicate laboratory glassware (Erlenmeyer flasks, beakers, retort stand with round-bottom flask, 6-slot test tube racks, reagent bottles, specimen jars), CPK ball-and-stick molecular models, kinetic Bohr atomic orbital model, geometric solids (levitating icosahedron/dodecahedron + Platonic solid trays), Newton's cradle, illuminated DNA double-helix model, and a museum-pedestal anatomical human torso/ribcage/organs model.
   - Upgraded the back-wall board with a crisp Slovak scientific display and refined the central glass cube so the rotating GLŠ school emblem shines clearly inside.

4. **Subtle Environmental Animations**
   - Continuous, low-distraction motion for the DNA double helix, molecular models, atomic orbitals, levitating geometric polyhedron, Newton's cradle, rising bubbles in the glass experiment columns, and subtle anatomical heart & plinth emitter pulsing.
   - Respects both the existing pause toggle (`Ⅱ / ▶`) and `prefers-reduced-motion`.

5. **Preserved Functionality & Verification**
   - Preserved Supabase live gallery loading (`holo_applets`, `holo_topics`), Slovak UI labels, `Subject → Topic → Applet` navigation, animated displays (`./holo-lab-displays/js/index.js`), rotating GLŠ logo, mobile responsiveness, and 2D canvas fallback.
   - Added `<link rel="icon" href="./logo.png" type="image/png">` to resolve the `/favicon.ico` 404 console error.
   - Verified in headless Chromium (desktop `1280×720`, rotated carousel, mobile `390×844`, and blocked-Three.js 2D fallback) with zero console errors and zero warnings.

## Installation
Extract the ZIP archive into the root directory of the `gls-holograficke-centrum` repository so `index_v2.html` and the `v2-assets/` folder sit alongside the existing files (no production or shared files are overwritten).
