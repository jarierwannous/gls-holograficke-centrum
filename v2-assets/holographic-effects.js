// Phase B: Premium Holographic Projection System for Holografické centrum 2.0.
// Lightweight emitters, volumetric-style shader beams, layered display scanlines/borders,
// localized projection particles, and interactive hover/click activation feedback.
// Structured with quality presets for Phase D graphics settings integration.

export const HOLO_QUALITY_PRESETS = {
  low: {
    id: 'low',
    label: 'Nízka',
    description: 'Plynulý chod na slabších zariadeniach a mobiloch. Bez tieňov, nižšie rozlíšenie a zjednodušené efekty.',
    pixelRatioCap: 1.0,
    resolutionScale: 0.85,
    shadows: false,
    shadowMapSize: 512,
    envIntensity: 0.34,
    ambientDustCount: 24,
    beamSegments: 16,
    beamIntensity: 0.72,
    particlesPerStation: 6,
    edgeParticles: 4,
    enableSecondaryBeam: false,
    enableScanlines: false,
    enableBackAura: false,
    particlePixelRatioCap: 1.0,
    envAnimMode: 'minimal',
    canvasUpdateMs: 160,
    displayQuality: 'low'
  },
  medium: {
    id: 'medium',
    label: 'Stredná',
    description: 'Vyvážený vzhľad a výkon pre bežné školské počítače. Mäkké tiene a štandardné hologramy.',
    pixelRatioCap: 1.45,
    resolutionScale: 1.0,
    shadows: true,
    shadowMapSize: 1024,
    envIntensity: 0.65,
    ambientDustCount: 64,
    beamSegments: 28,
    beamIntensity: 1.0,
    particlesPerStation: 18,
    edgeParticles: 12,
    enableSecondaryBeam: true,
    enableScanlines: true,
    enableBackAura: true,
    particlePixelRatioCap: 1.45,
    envAnimMode: 'balanced',
    canvasUpdateMs: 67,
    displayQuality: 'medium'
  },
  high: {
    id: 'high',
    label: 'Vysoká',
    description: 'Vysoké rozlíšenie, ostrejšie tiene, plné holografické častice a bohatšie odrazy pre výkonné počítače.',
    pixelRatioCap: 2.0,
    resolutionScale: 1.0,
    shadows: true,
    shadowMapSize: 2048,
    envIntensity: 0.92,
    ambientDustCount: 110,
    beamSegments: 36,
    beamIntensity: 1.15,
    particlesPerStation: 34,
    edgeParticles: 22,
    enableSecondaryBeam: true,
    enableScanlines: true,
    enableBackAura: true,
    particlePixelRatioCap: 2.0,
    envAnimMode: 'full',
    canvasUpdateMs: 42,
    displayQuality: 'high'
  }
};

/**
 * Generates a curved ribbon geometry matching the exact curvature sag of the floating displays.
 */
function createCurvedBorderRail(THREE, width, thickness, sag, segX = 32) {
  const g = new THREE.PlaneGeometry(width, thickness, segX, 1);
  const p = g.attributes.position;
  const half = width / 2;
  const R = (half * half) / (2 * Math.max(0.001, sag)) + sag / 2;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    const z = sag - (R - Math.sqrt(Math.max(0, R * R - x * x)));
    p.setZ(i, z);
  }
  p.needsUpdate = true;
  g.computeVertexNormals();
  return g;
}

/**
 * Volumetric-style fan projection beam shader:
 * - Soft Fresnel edge falloff (no hard opaque cone edges)
 * - Smooth vertical fade from emitter aperture up to display base
 * - Subtle upward-travelling energy waves & fine vertical optical rays
 * - Designed to stay luminous and readable even in a bright sunlit laboratory
 */
function createBeamShaderMaterial(THREE, color, isCore = false) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: color.clone() },
      uTime: { value: 0 },
      uOpacity: { value: isCore ? 0.14 : 0.25 },
      uHover: { value: 0 },
      uSelect: { value: 0 },
      uPulse: { value: 0 }
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      varying vec3 vNormalView;
      varying vec3 vViewPos;
      void main() {
        vUv = uv;
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        vViewPos = -mvPosition.xyz;
        vNormalView = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor;
      uniform float uTime;
      uniform float uOpacity;
      uniform float uHover;
      uniform float uSelect;
      uniform float uPulse;
      varying vec2 vUv;
      varying vec3 vNormalView;
      varying vec3 vViewPos;

      void main() {
        vec3 n = normalize(vNormalView);
        vec3 v = normalize(vViewPos);
        // Soft cylindrical/fan edge feathering (no harsh silhouette cones)
        float ndv = abs(dot(n, v));
        float edgeFade = pow(smoothstep(0.08, 0.90, ndv), ${isCore ? '1.45' : '1.18'});

        // Smooth vertical attenuation from emitter aperture up to bottom frame of display
        float bottomBoost = smoothstep(0.0, 0.15, vUv.y) * (1.18 - 0.66 * vUv.y);
        float topSoft = 1.0 - smoothstep(0.78, 1.0, vUv.y);
        float verticalMask = bottomBoost * topSoft;

        // Subtle upward-travelling holographic energy waves
        float wave1 = 0.5 + 0.5 * sin(vUv.y * 16.0 - uTime * 2.1);
        float wave2 = 0.5 + 0.5 * sin(vUv.y * 34.0 - uTime * 3.7 + 1.2);
        float energyWave = 0.76 + 0.16 * wave1 + 0.08 * wave2;

        // Delicate vertical optical projection rays
        float rays = 0.85 + 0.15 * sin(vUv.x * 62.8318 + uTime * 0.45) * sin(vUv.x * 25.1327 - uTime * 0.25);

        // Brief activation surge sweeping upward on click (uPulse goes 1 -> 0)
        float pulseFront = 1.0 - uPulse;
        float pulseBand = exp(-pow((vUv.y - pulseFront) * 6.5, 2.0)) * uPulse;

        float boost = 1.0 + uHover * 0.30 + uSelect * 0.22 + pulseBand * 0.95;
        float alpha = uOpacity * edgeFade * verticalMask * energyWave * rays * boost;
        alpha = clamp(alpha, 0.0, ${isCore ? '0.34' : '0.42'});

        // Saturated subject pigment with restrained luminous core so beams never blow out to solid white
        vec3 baseTint = mix(uColor * 0.84, uColor * 1.08 + vec3(0.08), smoothstep(0.35, 0.95, ndv));
        vec3 finalCol = mix(baseTint, vec3(0.92, 0.97, 1.0), (1.0 - vUv.y) * 0.12 + pulseBand * 0.34 + uHover * 0.05);

        gl_FragColor = vec4(finalCol, alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: isCore ? THREE.AdditiveBlending : THREE.NormalBlending,
    toneMapped: false
  });
}

/**
 * Subtle curved holographic display overlay shader:
 * - Ultra-fine animated scanlines (low opacity so scientific animations stay crystal clear)
 * - Gentle periodic shimmer sweep
 * - Luminous holographic border vignette + hover ripple + click activation wave
 */
function createDisplayOverlayMaterial(THREE, color) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: color.clone() },
      uTime: { value: 0 },
      uHover: { value: 0 },
      uSelect: { value: 0 },
      uPulse: { value: 0 },
      uVisibility: { value: 1.0 }
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor;
      uniform float uTime;
      uniform float uHover;
      uniform float uSelect;
      uniform float uPulse;
      uniform float uVisibility;
      varying vec2 vUv;

      void main() {
        // Fine horizontal holographic scanlines (very gentle so text/graphs remain sharp)
        float scan = 0.5 + 0.5 * sin(vUv.y * 230.0 - uTime * 3.0);
        float scanAlpha = (0.028 + uHover * 0.018) * scan;

        // Slow travelling vertical shimmer band every ~5.5 seconds
        float sweepPos = fract(uTime * 0.18);
        float sweep = exp(-pow((vUv.y - sweepPos) * 14.0, 2.0)) * 0.095;

        // Luminous edge framing along all 4 borders
        vec2 edgeDist = min(vUv, 1.0 - vUv);
        float borderLine = 1.0 - smoothstep(0.0, 0.032, min(edgeDist.x, edgeDist.y * 0.62));
        float innerHalo = 1.0 - smoothstep(0.0, 0.11, min(edgeDist.x, edgeDist.y * 0.72));

        // Subtle travelling border energy ripple on hover/selection
        float perimWave = 0.72 + 0.28 * sin((vUv.x + vUv.y) * 18.0 - uTime * 4.5);
        float borderGlow = borderLine * (0.28 + (uHover * 0.42 + uSelect * 0.25) * perimWave)
                         + innerHalo * (0.045 + uHover * 0.075 + uSelect * 0.05);

        // Brief radial holographic activation ring on click (uPulse: 1 -> 0)
        float dCenter = length((vUv - 0.5) * vec2(1.65, 1.0));
        float ringRadius = (1.0 - uPulse) * 1.15;
        float clickRipple = exp(-pow((dCenter - ringRadius) * 12.0, 2.0)) * uPulse * 0.58;

        // Bottom receiver catch-light where projection beam meets the display
        float bottomCatch = (1.0 - smoothstep(0.0, 0.18, vUv.y)) * (0.14 + uHover * 0.14 + uPulse * 0.22);

        float alpha = (scanAlpha + sweep + borderGlow + clickRipple + bottomCatch) * uVisibility;
        alpha = clamp(alpha, 0.0, 0.72);

        vec3 col = mix(uColor, vec3(0.94, 0.99, 1.0), clickRipple * 0.7 + borderLine * 0.28 + sweep * 1.4);
        gl_FragColor = vec4(col, alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    side: THREE.FrontSide,
    blending: THREE.AdditiveBlending,
    toneMapped: false
  });
}

/**
 * Soft curved rear holographic depth aura seated behind the display.
 */
function createBackAuraMaterial(THREE, color) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: color.clone() },
      uHover: { value: 0 },
      uSelect: { value: 0 },
      uPulse: { value: 0 },
      uVisibility: { value: 1.0 }
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor;
      uniform float uHover;
      uniform float uSelect;
      uniform float uPulse;
      uniform float uVisibility;
      varying vec2 vUv;

      void main() {
        vec2 d = abs(vUv - 0.5) * 2.0;
        float edge = max(d.x, d.y);
        float outerFade = 1.0 - smoothstep(0.76, 1.0, edge);
        float rim = smoothstep(0.68, 0.94, edge) * outerFade;
        float fill = (1.0 - smoothstep(0.0, 0.96, edge)) * 0.08;
        float alpha = (rim * (0.34 + uHover * 0.30 + uSelect * 0.22 + uPulse * 0.35) + fill) * uVisibility;
        gl_FragColor = vec4(uColor, clamp(alpha, 0.0, 0.55));
      }
    `,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.NormalBlending,
    toneMapped: false
  });
}

/**
 * Lightweight GPU-animated luminous particle shader for projection volume & display edge motes.
 * Zero per-frame vertex buffer uploads on the CPU!
 */
function createHoloParticleMaterial(THREE, color, pixelRatio) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: color.clone() },
      uTime: { value: 0 },
      uHover: { value: 0 },
      uSelect: { value: 0 },
      uPulse: { value: 0 },
      uVisibility: { value: 1.0 },
      uPixelRatio: { value: pixelRatio }
    },
    vertexShader: /* glsl */ `
      attribute vec4 aSeed; // x: phase, y: speed, z: size, w: mode (0=beam, 1=edge)
      uniform float uTime;
      uniform float uHover;
      uniform float uPulse;
      uniform float uVisibility;
      uniform float uPixelRatio;
      varying float vAlpha;

      void main() {
        vec3 pos = position;
        float mode = aSeed.w;

        if (mode < 0.5) {
          // Rising slowly inside tapered holographic projection volume (local y: 0..1 normalized in pos.y)
          float prog = fract(pos.y + uTime * aSeed.y * (1.0 + uHover * 0.35 + uPulse * 0.8));
          float spreadX = mix(0.42, 2.05, prog);
          float spreadZ = mix(0.32, 0.42, prog);
          float swirl = aSeed.x + uTime * 0.45;
          pos.x = cos(swirl) * pos.x * spreadX;
          pos.z = sin(swirl) * pos.z * spreadZ;
          pos.y = mix(0.38, 4.48, prog);
          vAlpha = smoothstep(0.0, 0.16, prog) * (1.0 - smoothstep(0.78, 1.0, prog));
        } else {
          // Delicate motes gently gliding near display perimeter edges
          float drift = uTime * aSeed.y * 0.6 + aSeed.x;
          pos.x += sin(drift) * 0.14;
          pos.y += cos(drift * 1.15) * 0.10;
          pos.z += sin(drift * 0.8) * 0.06;
          vAlpha = 0.45 + 0.45 * sin(uTime * 1.8 + aSeed.x * 3.0);
        }

        vAlpha *= (0.72 + uHover * 0.35 + uPulse * 0.45) * uVisibility;
        vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
        gl_PointSize = aSeed.z * uPixelRatio * (185.0 / max(4.0, -mvPosition.z));
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor;
      varying float vAlpha;
      void main() {
        if (vAlpha <= 0.005) discard;
        float d = length(gl_PointCoord - 0.5);
        if (d > 0.5) discard;
        float glow = pow(1.0 - d * 2.0, 2.2);
        vec3 col = mix(uColor, vec3(0.96, 0.99, 1.0), glow * 0.65);
        gl_FragColor = vec4(col, glow * vAlpha * 0.85);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    toneMapped: false
  });
}

/**
 * Builds the compact physical holographic projector pod + floor track + volumetric beams +
 * display holographic overlays + localized projection particles for all 5 orbiting stations.
 */
export function createHolographicProjectionSystem(THREE, scene, labMats, config) {
  const {
    stations,
    orbitRadius = 10.8,
    floorY = -3.08,
    displayWidth = 4.35,
    displayHeight = 2.62,
    displayCurve = 0.38,
    quality = 'medium',
    pixelRatio = 1.25
  } = config;

  let currentQuality = HOLO_QUALITY_PRESETS[quality] ? quality : 'medium';
  let preset = HOLO_QUALITY_PRESETS[currentQuality];
  let lastPixelRatio = pixelRatio;
  const effPixelRatio = Math.min(pixelRatio, preset.particlePixelRatioCap);

  // 1. Sleek flush architectural emitter track inlaid into the oak floor along orbitRadius = 10.8
  const trackGroup = new THREE.Group();
  trackGroup.name = 'HoloOrbitalTrack';
  scene.add(trackGroup);

  const trackChannelMat = new THREE.MeshStandardMaterial({
    color: 0x2c3b4a,
    roughness: 0.42,
    metalness: 0.55,
    transparent: true,
    opacity: 0.34
  });
  const trackChannel = new THREE.Mesh(
    new THREE.RingGeometry(orbitRadius - 0.56, orbitRadius + 0.56, 96),
    trackChannelMat
  );
  trackChannel.rotation.x = -Math.PI / 2;
  trackChannel.position.y = floorY + 0.011;
  trackChannel.receiveShadow = true;
  trackGroup.add(trackChannel);

  for (const rOff of [-0.56, 0.56]) {
    const rail = new THREE.Mesh(
      new THREE.TorusGeometry(orbitRadius + rOff, 0.022, 6, 120),
      labMats.brushedAluminum
    );
    rail.rotation.x = -Math.PI / 2;
    rail.position.y = floorY + 0.016;
    trackGroup.add(rail);
  }

  // 2. Shared geometries for all 5 physical holographic projector pods & projection beams
  const baseGeo = new THREE.CylinderGeometry(0.76, 0.88, 0.16, 28);
  const collarGeo = new THREE.CylinderGeometry(0.62, 0.72, 0.18, 28);
  const bezelGeo = new THREE.TorusGeometry(0.56, 0.04, 10, 32);
  const lensWellGeo = new THREE.CylinderGeometry(0.46, 0.50, 0.06, 24);
  const lensDomeGeo = new THREE.SphereGeometry(0.42, 20, 10, 0, Math.PI * 2, 0, Math.PI * 0.42);
  const finGeo = new THREE.BoxGeometry(0.08, 0.16, 0.24);
  const ledOuterGeo = new THREE.TorusGeometry(0.77, 0.022, 8, 36);
  const ledInnerGeo = new THREE.TorusGeometry(0.46, 0.024, 8, 36);
  const calibRingGeo = new THREE.TorusGeometry(0.66, 0.014, 6, 40);

  // Volumetric beam geometries: height spans from emitter lens (y = floorY + 0.34) to display bottom (~1.59) -> ~4.35m
  const beamHeight = 4.38;
  function createOuterBeamGeo(segs) {
    const g = new THREE.CylinderGeometry(2.12, 0.44, beamHeight, segs, 1, true);
    g.translate(0, beamHeight / 2, 0);
    return g;
  }
  function createCoreBeamGeo(segs) {
    const g = new THREE.CylinderGeometry(1.18, 0.24, beamHeight * 0.96, Math.max(14, segs - 6), 1, true);
    g.translate(0, (beamHeight * 0.96) / 2, 0);
    return g;
  }
  // Wide fan beam (flattened on Z to match curved screen aspect!)
  let outerBeamGeo = createOuterBeamGeo(preset.beamSegments);
  let coreBeamGeo = createCoreBeamGeo(preset.beamSegments);

  // Curved display overlay & rear depth aura geometries
  const overlayGeo = stations[0].screen.geometry; // exact same curved plane geometry!
  const topRailGeo = createCurvedBorderRail(THREE, displayWidth + 0.10, 0.055, displayCurve, 32);
  const sideRailGeo = new THREE.BoxGeometry(0.055, displayHeight + 0.10, 0.035);
  const cornerBracketH = new THREE.BoxGeometry(0.42, 0.045, 0.045);
  const cornerBracketV = new THREE.BoxGeometry(0.045, 0.36, 0.045);

  const backAuraGeo = new THREE.PlaneGeometry(displayWidth + 0.46, displayHeight + 0.42);
  const receiverFlareGeo = new THREE.PlaneGeometry(displayWidth * 1.04, 0.56);
  const coreGlowGeo = new THREE.PlaneGeometry(0.95, 0.95);

  // Deterministic pseudo-random helper for balanced, tidy particle placement
  const rand = (seed) => {
    let s = seed >>> 0;
    return () => {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
  };

  function buildParticleGeometry(idx, pPreset) {
    const rng = rand(501 + idx * 97);
    const totalPts = pPreset.particlesPerStation + pPreset.edgeParticles;
    const positions = new Float32Array(totalPts * 3);
    const seeds = new Float32Array(totalPts * 4);

    for (let p = 0; p < pPreset.particlesPerStation; p++) {
      const rNorm = 0.18 + rng() * 0.80;
      positions[p * 3 + 0] = rNorm;
      positions[p * 3 + 1] = rng();
      positions[p * 3 + 2] = rNorm;
      seeds[p * 4 + 0] = rng() * Math.PI * 2;
      seeds[p * 4 + 1] = 0.075 + rng() * 0.085;
      seeds[p * 4 + 2] = 0.45 + rng() * 0.55;
      seeds[p * 4 + 3] = 0.0;
    }

    const dispCenterLocalY = 2.9 - floorY;
    for (let e = 0; e < pPreset.edgeParticles; e++) {
      const k = pPreset.particlesPerStation + e;
      const side = e % 4;
      let ex = 0, ey = 0;
      if (side === 0) { ex = (rng() - 0.5) * displayWidth; ey = displayHeight * 0.52; }
      else if (side === 1) { ex = (rng() - 0.5) * displayWidth; ey = -displayHeight * 0.52; }
      else if (side === 2) { ex = -displayWidth * 0.51; ey = (rng() - 0.5) * displayHeight; }
      else { ex = displayWidth * 0.51; ey = (rng() - 0.5) * displayHeight; }

      positions[k * 3 + 0] = ex;
      positions[k * 3 + 1] = dispCenterLocalY + ey;
      positions[k * 3 + 2] = (rng() - 0.5) * 0.35;
      seeds[k * 4 + 0] = rng() * Math.PI * 2;
      seeds[k * 4 + 1] = 0.45 + rng() * 0.55;
      seeds[k * 4 + 2] = 0.38 + rng() * 0.44;
      seeds[k * 4 + 3] = 1.0;
    }

    const ptGeo = new THREE.BufferGeometry();
    ptGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    ptGeo.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 4));
    return ptGeo;
  }

  const units = [];

  for (let idx = 0; idx < stations.length; idx++) {
    const st = stations[idx];
    const color = st.color.clone();

    // --- A. Compact Physical Emitter Pod + Volumetric Projection Rig (anchored on floor directly beneath display) ---
    const emitterGroup = new THREE.Group();
    emitterGroup.name = `HoloEmitter_${st.s.id}`;
    emitterGroup.position.y = floorY;
    scene.add(emitterGroup);

    // Metallic body
    const baseMesh = new THREE.Mesh(baseGeo, labMats.darkSteel);
    baseMesh.position.y = 0.08;
    baseMesh.castShadow = true;
    baseMesh.receiveShadow = true;
    emitterGroup.add(baseMesh);

    const collarMesh = new THREE.Mesh(collarGeo, labMats.brushedAluminum);
    collarMesh.position.y = 0.23;
    collarMesh.receiveShadow = true;
    emitterGroup.add(collarMesh);

    // 4 machined radial cooling fins around the collar
    for (let f = 0; f < 4; f++) {
      const ang = (f * Math.PI) / 2 + Math.PI / 4;
      const fin = new THREE.Mesh(finGeo, labMats.darkSteel);
      fin.position.set(Math.sin(ang) * 0.67, 0.22, Math.cos(ang) * 0.67);
      fin.rotation.y = ang;
      emitterGroup.add(fin);
    }

    const bezel = new THREE.Mesh(bezelGeo, labMats.chrome);
    bezel.rotation.x = Math.PI / 2;
    bezel.position.y = 0.33;
    emitterGroup.add(bezel);

    const well = new THREE.Mesh(lensWellGeo, labMats.matteSlate);
    well.position.y = 0.31;
    emitterGroup.add(well);

    const lensDome = new THREE.Mesh(lensDomeGeo, labMats.labGlass);
    lensDome.position.y = 0.26;
    lensDome.scale.set(1, 0.42, 1);
    emitterGroup.add(lensDome);

    // Subject-colored illuminated emitter rings
    const outerLedMat = new THREE.MeshBasicMaterial({
      color,
      transparent: true,
      opacity: 0.72,
      toneMapped: false
    });
    const outerLed = new THREE.Mesh(ledOuterGeo, outerLedMat);
    outerLed.rotation.x = Math.PI / 2;
    outerLed.position.y = 0.16;
    emitterGroup.add(outerLed);

    const innerLedMat = new THREE.MeshBasicMaterial({
      color: color.clone().lerp(new THREE.Color(0xffffff), 0.32),
      transparent: true,
      opacity: 0.90,
      toneMapped: false
    });
    const innerLed = new THREE.Mesh(ledInnerGeo, innerLedMat);
    innerLed.rotation.x = Math.PI / 2;
    innerLed.position.y = 0.345;
    emitterGroup.add(innerLed);

    // Optical aperture core disc glowing gently inside the lens
    const coreGlowMat = new THREE.MeshBasicMaterial({
      map: labMats.textures.radialGlow,
      color,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      toneMapped: false
    });
    const coreGlowDisc = new THREE.Mesh(coreGlowGeo, coreGlowMat);
    coreGlowDisc.rotation.x = -Math.PI / 2;
    coreGlowDisc.position.y = 0.355;
    emitterGroup.add(coreGlowDisc);

    // Delicate rotating calibration focus ring hovering just above lens
    const calibRingMat = new THREE.MeshBasicMaterial({
      color,
      transparent: true,
      opacity: 0.48,
      toneMapped: false
    });
    const calibRing = new THREE.Mesh(calibRingGeo, calibRingMat);
    calibRing.rotation.x = Math.PI / 2;
    calibRing.position.y = 0.56;
    emitterGroup.add(calibRing);

    // --- B. Volumetric-Style Light Projection Beams ---
    const outerBeamMat = createBeamShaderMaterial(THREE, color, false);
    const outerBeam = new THREE.Mesh(outerBeamGeo, outerBeamMat);
    outerBeam.position.y = 0.34;
    outerBeam.scale.set(1.0, 1.0, 0.34); // Wide optical fan aligned with display width!
    outerBeam.renderOrder = 1;
    emitterGroup.add(outerBeam);

    const coreBeamMat = createBeamShaderMaterial(THREE, color, true);
    const coreBeam = new THREE.Mesh(coreBeamGeo, coreBeamMat);
    coreBeam.position.y = 0.34;
    coreBeam.scale.set(0.92, 1.0, 0.28);
    coreBeam.renderOrder = 1;
    coreBeam.visible = Boolean(preset.enableSecondaryBeam);
    emitterGroup.add(coreBeam);

    // --- C. Localized Holographic Particles (inside projection fan + near display edges) ---
    const ptGeo = buildParticleGeometry(idx, preset);
    const particleMat = createHoloParticleMaterial(THREE, color, effPixelRatio);
    const particles = new THREE.Points(ptGeo, particleMat);
    particles.frustumCulled = false;
    particles.renderOrder = 4;
    emitterGroup.add(particles);

    // --- D. Floating Display Holographic Enhancements (attached directly to st.group!) ---
    // 1. Curved luminous top/bottom rails matching BOTH curved display faces + crisp side rails + corner brackets
    const borderMat = new THREE.MeshBasicMaterial({
      color,
      transparent: true,
      opacity: 0.84,
      side: THREE.DoubleSide,
      toneMapped: false
    });
    for (const rotY of [0, Math.PI]) {
      const topRail = new THREE.Mesh(topRailGeo, borderMat);
      topRail.position.set(0, displayHeight / 2 + 0.032, 0);
      topRail.rotation.y = rotY;
      st.group.add(topRail);

      const botRail = new THREE.Mesh(topRailGeo, borderMat);
      botRail.position.set(0, -displayHeight / 2 - 0.032, 0);
      botRail.rotation.y = rotY;
      st.group.add(botRail);
    }

    const leftRail = new THREE.Mesh(sideRailGeo, borderMat);
    leftRail.position.set(-displayWidth / 2 - 0.03, 0, 0);
    st.group.add(leftRail);

    const rightRail = new THREE.Mesh(sideRailGeo, borderMat);
    rightRail.position.set(displayWidth / 2 + 0.03, 0, 0);
    st.group.add(rightRail);

    // Precision bright corner brackets (centered at z = 0 where front & back curved edges meet)
    const cornerMat = new THREE.MeshBasicMaterial({
      color: color.clone().lerp(new THREE.Color(0xffffff), 0.45),
      transparent: true,
      opacity: 0.92,
      toneMapped: false
    });
    for (const sx of [-1, 1]) {
      for (const sy of [-1, 1]) {
        const ch = new THREE.Mesh(cornerBracketH, cornerMat);
        ch.position.set(sx * (displayWidth / 2 - 0.16), sy * (displayHeight / 2 + 0.072), 0);
        st.group.add(ch);
        const cv = new THREE.Mesh(cornerBracketV, cornerMat);
        cv.position.set(sx * (displayWidth / 2 + 0.072), sy * (displayHeight / 2 - 0.14), 0);
        st.group.add(cv);
      }
    }

    // 2. Subtle curved scanline / energy-pulse overlay on front & outward-facing back surfaces
    const overlayFrontMat = createDisplayOverlayMaterial(THREE, color);
    const ovFront = new THREE.Mesh(overlayGeo, overlayFrontMat);
    ovFront.position.z = 0.018;
    ovFront.renderOrder = 5;
    ovFront.visible = Boolean(preset.enableScanlines);
    st.group.add(ovFront);

    const overlayBackMat = createDisplayOverlayMaterial(THREE, color);
    const ovBack = new THREE.Mesh(overlayGeo, overlayBackMat);
    ovBack.rotation.y = Math.PI;
    ovBack.position.z = -0.018;
    ovBack.renderOrder = 5;
    ovBack.visible = Boolean(preset.enableScanlines);
    st.group.add(ovBack);

    // 3. Layered holographic depth halo seated cleanly along the mid-plane between curved faces
    const backAuraMat = createBackAuraMaterial(THREE, color);
    const backAura = new THREE.Mesh(backAuraGeo, backAuraMat);
    backAura.position.z = 0;
    backAura.renderOrder = 1;
    backAura.visible = Boolean(preset.enableBackAura);
    st.group.add(backAura);

    // 4. Lower optical receiver flare seated cleanly below bottom display border (never obscuring text)
    const receiverMat = new THREE.MeshBasicMaterial({
      map: labMats.textures.radialGlow,
      color: color.clone().lerp(new THREE.Color(0xffffff), 0.25),
      transparent: true,
      opacity: 0.42,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
      toneMapped: false
    });
    const receiverFlare = new THREE.Mesh(receiverFlareGeo, receiverMat);
    receiverFlare.position.set(0, -displayHeight / 2 - 0.14, 0);
    receiverFlare.scale.set(1, 0.55, 1);
    receiverFlare.renderOrder = 3;
    st.group.add(receiverFlare);

    units.push({
      id: st.s.id,
      idx,
      st,
      emitterGroup,
      outerBeam,
      coreBeam,
      particles,
      ovFront,
      ovBack,
      backAura,
      outerLedMat,
      innerLedMat,
      coreGlowMat,
      calibRing,
      calibRingMat,
      outerBeamMat,
      coreBeamMat,
      particleMat,
      borderMat,
      cornerMat,
      overlayFrontMat,
      overlayBackMat,
      backAuraMat,
      receiverMat,
      hover: 0,
      hoverTarget: 0,
      select: 0,
      pulse: 0
    });
  }

  let hoveredId = null;
  let elapsedTime = 0;

  function setHovered(subjectId) {
    hoveredId = subjectId || null;
    for (const u of units) {
      u.hoverTarget = u.id === hoveredId ? 1 : 0;
    }
  }

  function triggerActivation(subjectId) {
    for (const u of units) {
      if (u.id === subjectId) {
        u.pulse = 1.0;
      }
    }
  }

  function setPixelRatio(pr) {
    lastPixelRatio = pr;
    const capped = Math.min(pr, preset.particlePixelRatioCap);
    for (const u of units) {
      u.particleMat.uniforms.uPixelRatio.value = capped;
    }
  }

  /**
   * Applies a new quality preset immediately without reloading the page and disposes replaced GPU geometries.
   */
  function setQuality(nextQuality, nextPixelRatio = lastPixelRatio) {
    const resolved = HOLO_QUALITY_PRESETS[nextQuality] ? nextQuality : 'medium';
    const nextPreset = HOLO_QUALITY_PRESETS[resolved];
    const prevPreset = preset;
    currentQuality = resolved;
    preset = nextPreset;
    lastPixelRatio = nextPixelRatio;

    // Rebuild shared beam geometries only when segment tessellation changes (and dispose old ones)
    if (prevPreset.beamSegments !== nextPreset.beamSegments) {
      const oldOuter = outerBeamGeo;
      const oldCore = coreBeamGeo;
      outerBeamGeo = createOuterBeamGeo(nextPreset.beamSegments);
      coreBeamGeo = createCoreBeamGeo(nextPreset.beamSegments);
      for (const u of units) {
        u.outerBeam.geometry = outerBeamGeo;
        u.coreBeam.geometry = coreBeamGeo;
      }
      oldOuter.dispose();
      oldCore.dispose();
    }

    const needParticlesRebuild =
      prevPreset.particlesPerStation !== nextPreset.particlesPerStation ||
      prevPreset.edgeParticles !== nextPreset.edgeParticles;
    const cappedPR = Math.min(nextPixelRatio, nextPreset.particlePixelRatioCap);

    for (const u of units) {
      u.coreBeam.visible = Boolean(nextPreset.enableSecondaryBeam);
      u.ovFront.visible = Boolean(nextPreset.enableScanlines);
      u.ovBack.visible = Boolean(nextPreset.enableScanlines);
      u.backAura.visible = Boolean(nextPreset.enableBackAura);
      u.particleMat.uniforms.uPixelRatio.value = cappedPR;

      if (needParticlesRebuild) {
        const oldPtGeo = u.particles.geometry;
        u.particles.geometry = buildParticleGeometry(u.idx, nextPreset);
        oldPtGeo.dispose();
      }
    }
  }

  function update(now, dt, { selectedId = null, paused = false, camdir, introReveal = null } = {}) {
    if (!paused) {
      elapsedTime += dt;
    }

    const beamScaleIntensity = preset.beamIntensity ?? 1.0;

    for (const u of units) {
      const { st } = u;
      const isSelected = selectedId === u.id ? 1 : 0;

      // Per-station intro reveal factor (0 = off, 0..1 = powering on, 1 = fully active)
      const reveal = Array.isArray(introReveal) ? Math.max(0, Math.min(1, introReveal[u.idx] ?? 1)) : 1;
      const beamGrow = reveal < 1 ? Math.min(1, reveal * 1.35) : 1;
      const dispReveal = reveal < 1 ? Math.max(0, Math.min(1, (reveal - 0.18) / 0.82)) : 1;

      // Smooth hover, selection, inactive-dimming, and click activation decay (responsive even when paused)
      const smooth = Math.min(1, dt * 8.5);
      const dimSmooth = Math.min(1, dt * 6.0);
      const isInactive = (selectedId !== null && !isSelected) ? 1 : 0;
      u.hover += (u.hoverTarget - u.hover) * smooth;
      u.select += (isSelected - u.select) * smooth;
      u.dim = (u.dim || 0) + (isInactive - (u.dim || 0)) * dimSmooth;
      if (u.pulse > 0.001) {
        u.pulse = Math.max(0, u.pulse - dt * 1.55); // ~0.65s activation wave
      } else {
        u.pulse = 0;
      }

      // Sync emitter position & orientation cleanly with its orbiting display
      const gx = st.group.position.x;
      const gz = st.group.position.z;
      u.emitterGroup.position.x = gx;
      u.emitterGroup.position.z = gz;
      const angle = Math.atan2(gx, gz);
      u.emitterGroup.rotation.y = angle;

      // Match beam fan width & height cleanly right up to bottom edge of curved display
      const dispScale = st.group.scale.x;
      const dispBottomY = st.group.position.y - (displayHeight * 0.5) * dispScale;
      const targetHeight = Math.max(2.2, dispBottomY - (floorY + 0.34));
      const yRatio = (targetHeight / beamHeight) * Math.max(0.01, beamGrow);
      u.outerBeam.visible = beamGrow > 0.01;
      u.outerBeam.scale.set(dispScale, yRatio, 0.34);
      if (u.coreBeam) {
        u.coreBeam.visible = Boolean(preset.enableSecondaryBeam) && beamGrow > 0.01;
        u.coreBeam.scale.set(dispScale * 0.90, yRatio, 0.28);
      }

      // Subtle floating calibration ring bob & slow spin
      if (!paused) {
        u.calibRing.rotation.z = elapsedTime * 0.45 + st.i;
        u.calibRing.position.y = 0.54 + Math.sin(elapsedTime * 1.6 + st.i * 1.3) * 0.035;
      }

      // Check front/back visibility relative to camera + Phase C focus/dimming balance
      const dot = camdir ? (camdir.x * Math.sin(angle) + camdir.z * Math.cos(angle)) : 1.0;
      const baseDepth = isSelected ? 1.0 : (dot < -0.35 ? 0.52 : 1.0);
      // Gently dim inactive displays when another subject is active (hovering briefly restores focus)
      const focusAtten = 1.0 - u.dim * (0.50 - u.hover * 0.30);
      const depthFactor = baseDepth * focusAtten;
      const emitterVis = depthFactor * Math.min(1, reveal * 1.6);
      const beamVis = depthFactor * beamGrow * beamScaleIntensity;
      const dispVis = depthFactor * dispReveal;
      const activeBoost = u.hover * 0.35 + u.select * 0.28 + u.pulse * 0.55;

      // Update emitter LED rings & aperture glow
      u.outerLedMat.opacity = Math.min(1.0, (0.68 + activeBoost * 0.35) * emitterVis);
      u.innerLedMat.opacity = Math.min(1.0, (0.85 + activeBoost * 0.22) * (0.55 + 0.45 * focusAtten) * Math.min(1, reveal * 1.8));
      u.coreGlowMat.opacity = Math.min(1.0, (0.68 + activeBoost * 0.32) * emitterVis);
      u.calibRingMat.opacity = Math.min(0.95, (0.42 + activeBoost * 0.40) * emitterVis);

      // Update volumetric beam shaders (balanced, never blown out in bright room)
      u.outerBeamMat.uniforms.uTime.value = elapsedTime;
      u.outerBeamMat.uniforms.uHover.value = u.hover;
      u.outerBeamMat.uniforms.uSelect.value = u.select;
      u.outerBeamMat.uniforms.uPulse.value = u.pulse;
      u.outerBeamMat.uniforms.uOpacity.value = 0.25 * beamVis;

      if (u.coreBeamMat && u.coreBeam.visible) {
        u.coreBeamMat.uniforms.uTime.value = elapsedTime;
        u.coreBeamMat.uniforms.uHover.value = u.hover;
        u.coreBeamMat.uniforms.uSelect.value = u.select;
        u.coreBeamMat.uniforms.uPulse.value = u.pulse;
        u.coreBeamMat.uniforms.uOpacity.value = 0.14 * beamVis;
      }

      // Update localized holographic particles
      u.particles.visible = beamGrow > 0.05;
      u.particleMat.uniforms.uTime.value = elapsedTime;
      u.particleMat.uniforms.uHover.value = u.hover;
      u.particleMat.uniforms.uSelect.value = u.select;
      u.particleMat.uniforms.uPulse.value = u.pulse;
      u.particleMat.uniforms.uVisibility.value = beamVis;

      // Update display border rails, corner brackets, scanline overlay & rear depth aura
      u.borderMat.opacity = Math.min(1.0, (0.78 + u.hover * 0.22 + u.select * 0.18 + u.pulse * 0.24) * dispVis);
      u.cornerMat.opacity = Math.min(1.0, (0.86 + u.hover * 0.14 + u.pulse * 0.2) * dispVis);
      u.receiverMat.opacity = Math.min(0.75, (0.36 + activeBoost * 0.34) * dispVis);

      if (u.overlayFrontMat && u.ovFront.visible) {
        u.overlayFrontMat.uniforms.uTime.value = elapsedTime;
        u.overlayFrontMat.uniforms.uHover.value = u.hover;
        u.overlayFrontMat.uniforms.uSelect.value = u.select;
        u.overlayFrontMat.uniforms.uPulse.value = u.pulse;
        u.overlayFrontMat.uniforms.uVisibility.value = dispVis;
      }
      if (u.overlayBackMat && u.ovBack.visible) {
        u.overlayBackMat.uniforms.uTime.value = elapsedTime;
        u.overlayBackMat.uniforms.uHover.value = u.hover;
        u.overlayBackMat.uniforms.uSelect.value = u.select;
        u.overlayBackMat.uniforms.uPulse.value = u.pulse;
        u.overlayBackMat.uniforms.uVisibility.value = dispVis;
      }
      if (u.backAuraMat && u.backAura.visible) {
        u.backAuraMat.uniforms.uHover.value = u.hover;
        u.backAuraMat.uniforms.uSelect.value = u.select;
        u.backAuraMat.uniforms.uPulse.value = u.pulse;
        u.backAuraMat.uniforms.uVisibility.value = dispVis;
      }

      // Smooth scale emphasis for active display & subtle recession for inactive displays (plus intro materialize)
      const introScale = reveal < 1 ? (0.76 + 0.24 * dispReveal) : 1.0;
      const emphasisScale = (1.0 + u.select * 0.08 + u.hover * 0.032 + u.pulse * 0.025 - u.dim * 0.04) * introScale;
      st.group.scale.multiplyScalar(emphasisScale);
    }
  }

  return {
    get quality() { return currentQuality; },
    get preset() { return preset; },
    units,
    setHovered,
    triggerActivation,
    setPixelRatio,
    setQuality,
    getHovered: () => hoveredId,
    update
  };
}
