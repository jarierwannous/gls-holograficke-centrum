# Holographic Scientific Displays Collection

A standalone, zero-dependency collection of four animated futuristic holographic scientific displays (`1024 × 512` HTML5 Canvas) designed for a virtual 3D school laboratory and ready for direct use as Three.js `CanvasTexture` objects.

## Displays Included

1. **Physics** (`js/displays/physics-display.js`)
   - 3D Keplerian orbital mechanics with spacetime gravity-well contours and velocity vectors
   - Electromagnetic dipole field lines with animated flux flow & Maxwell equations
   - Lorentz magnetic field particle chamber with curved spiraling tracks
   - 3D coupled transverse electromagnetic wave (`E` & `B`) and harmonic wave-packet superposition

2. **Mathematics** (`js/displays/mathematics-display.js`)
   - 4D hypercube (tesseract) rotating in `SO(4)` with stereographic 4D → 3D → 2D projection
   - Animated 3D parametric manifold surface over a Cartesian coordinate triad
   - Continuous 2D linear matrix transformation (`A(t)`, eigen-ellipse, basis vectors, live determinant/trace)
   - Polar harmonic curve analysis and Fourier series synthesis with sliding derivative tangent

3. **Biology** (`js/displays/biology-display.js`)
   - Rotating 3D B-DNA double helix with realistic major/minor groove phase and depth-sorted base pairs
   - Living eukaryotic cell cross-section (bilayer membrane, nucleus, ER, mitochondria cristae, transport vesicles)
   - Dark-field microscopic organisms (ciliated paramecium, rotating radial diatom, flagellate)
   - Rotating 3D cerebral connectome wireframe with neural impulses and cardiac wireframe + ECG waveform

4. **Chemistry** (`js/displays/chemistry-display.js`)
   - Rotating 3D Caffeine (`C₈H₁₀N₄O₂`) molecule with depth-sorted single/double covalent bonds
   - Quantum atomic model (`1s² 2s² 2p²`) with `2p` probability lobes, multi-nucleon core, and 3D electron shells
   - Catalyzed vs. uncatalyzed potential energy reaction coordinate (`Ea`, `[TS]‡`, `ΔH < 0`)
   - Continuous covalent bond synthesis animation (`2 H₂ + O₂ → 2 H₂O`, `104.5°` bent geometry) & valence matrix

## Previewing Locally

Serve the folder via any static HTTP server (ES modules require HTTP rather than `file://`):

```bash
python3 -m http.server 8080
```

Then open `http://localhost:8080/index.html`.

## Standalone Usage

Each display module can be imported independently:

```js
import { createPhysicsDisplay } from './js/displays/physics-display.js';

const physics = createPhysicsDisplay({
  autoStart: true,
  quality: 'auto', // 'auto' | 'high' | 'medium' | 'low'
});

document.body.appendChild(physics.canvas);
```

## Three.js `CanvasTexture` Integration

Every display exposes its native `1024 × 512` `HTMLCanvasElement` via `display.canvas` (and `display.getCanvas()`). For optimal performance in Three.js, disable the internal RAF loop (`autoStart: false`) and step the displays inside your existing Three.js render loop:

```js
import * as THREE from 'three';
import { createAllDisplays, bindToThreeTexture } from './js/index.js';

const displays = createAllDisplays({ autoStart: false, quality: 'auto' });

const textures = {
  physics: bindToThreeTexture(displays.physics, new THREE.CanvasTexture(displays.physics.canvas)),
  mathematics: bindToThreeTexture(displays.mathematics, new THREE.CanvasTexture(displays.mathematics.canvas)),
  biology: bindToThreeTexture(displays.biology, new THREE.CanvasTexture(displays.biology.canvas)),
  chemistry: bindToThreeTexture(displays.chemistry, new THREE.CanvasTexture(displays.chemistry.canvas)),
};

// Optional crisp filtering for holographic emissive planes
for (const tex of Object.values(textures)) {
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
}

// Inside your Three.js animation loop:
function animate(deltaSeconds) {
  displays.physics.step(deltaSeconds);
  displays.mathematics.step(deltaSeconds);
  displays.biology.step(deltaSeconds);
  displays.chemistry.step(deltaSeconds);
}
```
