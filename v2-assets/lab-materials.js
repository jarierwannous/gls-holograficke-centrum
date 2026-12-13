// Procedural PBR textures, lighting environment, and shared materials for Holografické centrum 2.0.
// Pure Three.js + Canvas2D — zero external network assets, optimized for school computers.

function seededRandom(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

/**
 * Generates a bright, natural architectural laboratory PMREM environment map
 * so glass, brushed metal, ceramic benchtops, and varnished wood get authentic reflections.
 */
export function createLabEnvironment(THREE, renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0xeef5fb);

  const boxGeo = new THREE.BoxGeometry(1, 1, 1);

  // Soft bright skylight ceiling panels
  const lightMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const warmMat = new THREE.MeshBasicMaterial({ color: 0xfff3df });
  const cyanMat = new THREE.MeshBasicMaterial({ color: 0x9ceeff });
  const woodBounceMat = new THREE.MeshBasicMaterial({ color: 0xc29873 });
  const wallMat = new THREE.MeshBasicMaterial({ color: 0xdce5ec });

  // Enclosure walls for soft interior bounce
  const floor = new THREE.Mesh(boxGeo, woodBounceMat);
  floor.scale.set(24, 0.2, 24);
  floor.position.set(0, -6, 0);
  envScene.add(floor);

  const backWall = new THREE.Mesh(boxGeo, wallMat);
  backWall.scale.set(24, 14, 0.2);
  backWall.position.set(0, 1, -12);
  envScene.add(backWall);

  const leftWall = new THREE.Mesh(boxGeo, wallMat);
  leftWall.scale.set(0.2, 14, 24);
  leftWall.position.set(-12, 1, 0);
  envScene.add(leftWall);

  const rightWall = new THREE.Mesh(boxGeo, wallMat);
  rightWall.scale.set(0.2, 14, 24);
  rightWall.position.set(12, 1, 0);
  envScene.add(rightWall);

  // Linear ceiling softboxes
  for (let z = -8; z <= 8; z += 4) {
    const strip = new THREE.Mesh(boxGeo, lightMat);
    strip.scale.set(16, 0.15, 1.3);
    strip.position.set(0, 7.5, z);
    envScene.add(strip);
  }

  // Warm daylight window reflection panel on front-left
  const skylight = new THREE.Mesh(boxGeo, warmMat);
  skylight.scale.set(8, 5, 0.2);
  skylight.position.set(-8, 4, 11);
  envScene.add(skylight);

  // Subtle holographic cyan accent near center
  const holoAccent = new THREE.Mesh(boxGeo, cyanMat);
  holoAccent.scale.set(2.8, 2.2, 2.8);
  holoAccent.position.set(0, 0.5, 0);
  envScene.add(holoAccent);

  const envRT = pmrem.fromScene(envScene, 0.04);
  pmrem.dispose();
  boxGeo.dispose();
  lightMat.dispose();
  warmMat.dispose();
  cyanMat.dispose();
  woodBounceMat.dispose();
  wallMat.dispose();

  return envRT;
}

/**
 * Generates seamless honey-oak wooden plank flooring (albedo + roughness + bump).
 */
export function createWoodFloorMaps(THREE, maxAnisotropy = 4) {
  const size = 512;
  const colorCanvas = makeCanvas(size, size);
  const roughCanvas = makeCanvas(size, size);
  const bumpCanvas = makeCanvas(size, size);

  const cCtx = colorCanvas.getContext('2d');
  const rCtx = roughCanvas.getContext('2d');
  const bCtx = bumpCanvas.getContext('2d');
  const rand = seededRandom(4207);

  cCtx.fillStyle = '#a97d56';
  cCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#8a8a8a';
  rCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#888888';
  bCtx.fillRect(0, 0, size, size);

  const cols = 8;
  const plankW = size / cols;

  // Natural European honey-oak palette with rich plank-to-plank warmth
  const tones = [
    [181, 134, 92],
    [168, 121, 80],
    [190, 145, 102],
    [160, 114, 76],
    [176, 130, 88],
    [185, 140, 98],
    [165, 120, 80],
    [173, 127, 86]
  ];

  for (let col = 0; col < cols; col++) {
    const x0 = col * plankW;
    const jointY = Math.floor((0.18 + ((col * 0.37) % 0.68)) * size);
    const segments = [
      { y: 0, h: jointY },
      { y: jointY, h: size - jointY }
    ];

    segments.forEach((seg, sIdx) => {
      const base = tones[(col + sIdx * 3) % tones.length];
      const delta = (rand() - 0.5) * 16;
      const r = Math.min(235, Math.max(105, base[0] + delta));
      const g = Math.min(200, Math.max(78, base[1] + delta * 0.85));
      const b = Math.min(160, Math.max(52, base[2] + delta * 0.7));

      const grad = cCtx.createLinearGradient(x0, seg.y, x0 + plankW, seg.y + seg.h);
      grad.addColorStop(0, `rgb(${r + 5 | 0},${g + 4 | 0},${b + 3 | 0})`);
      grad.addColorStop(0.5, `rgb(${r | 0},${g | 0},${b | 0})`);
      grad.addColorStop(1, `rgb(${r - 6 | 0},${g - 5 | 0},${b - 4 | 0})`);
      cCtx.fillStyle = grad;
      cCtx.fillRect(x0, seg.y, plankW, seg.h);

      const rVal = Math.floor(110 + rand() * 36);
      rCtx.fillStyle = `rgb(${rVal},${rVal},${rVal})`;
      rCtx.fillRect(x0, seg.y, plankW, seg.h);

      bCtx.fillStyle = 'rgb(148,148,148)';
      bCtx.fillRect(x0, seg.y, plankW, seg.h);

      cCtx.save();
      cCtx.beginPath();
      cCtx.rect(x0, seg.y, plankW, seg.h);
      cCtx.clip();

      const fiberCount = 26;
      const waveAmp = 1.4 + rand() * 2.8;
      const waveFreq = 0.016 + rand() * 0.022;
      const phase = rand() * Math.PI * 2;

      for (let f = 0; f < fiberCount; f++) {
        const fx = x0 + (f / fiberCount) * plankW + (rand() - 0.5) * 2;
        const dark = rand() > 0.36;
        const alpha = 0.055 + rand() * 0.09;
        cCtx.strokeStyle = dark
          ? `rgba(72,42,20,${alpha})`
          : `rgba(232,196,154,${alpha * 0.7})`;
        cCtx.lineWidth = 0.7 + rand() * 1.4;
        cCtx.beginPath();
        for (let yy = seg.y; yy <= seg.y + seg.h; yy += 16) {
          const offset = Math.sin(yy * waveFreq + phase + f * 0.16) * waveAmp;
          if (yy === seg.y) cCtx.moveTo(fx + offset, yy);
          else cCtx.lineTo(fx + offset, yy);
        }
        cCtx.stroke();

        if (f % 2 === 0) {
          rCtx.strokeStyle = dark ? 'rgba(175,175,175,0.18)' : 'rgba(92,92,92,0.12)';
          rCtx.lineWidth = 1;
          rCtx.beginPath();
          rCtx.moveTo(fx, seg.y);
          rCtx.lineTo(fx, seg.y + seg.h);
          rCtx.stroke();

          bCtx.strokeStyle = dark ? 'rgba(105,105,105,0.24)' : 'rgba(180,180,180,0.14)';
          bCtx.lineWidth = 1;
          bCtx.beginPath();
          bCtx.moveTo(fx, seg.y);
          bCtx.lineTo(fx, seg.y + seg.h);
          bCtx.stroke();
        }
      }

      if (rand() > 0.56 && seg.h > 110) {
        const kx = x0 + plankW * (0.25 + rand() * 0.5);
        const ky = seg.y + seg.h * (0.25 + rand() * 0.5);
        const kr = 2.5 + rand() * 3;
        const kGrad = cCtx.createRadialGradient(kx, ky, 0.5, kx, ky, kr * 2.4);
        kGrad.addColorStop(0, 'rgba(70,42,20,0.46)');
        kGrad.addColorStop(0.5, 'rgba(96,60,32,0.18)');
        kGrad.addColorStop(1, 'rgba(96,60,32,0)');
        cCtx.fillStyle = kGrad;
        cCtx.beginPath();
        cCtx.ellipse(kx, ky, kr, kr * 2.2, 0, 0, Math.PI * 2);
        cCtx.fill();
      }
      cCtx.restore();

      cCtx.fillStyle = 'rgba(62,38,20,0.72)';
      cCtx.fillRect(x0, seg.y, plankW, 1.6);
      cCtx.fillStyle = 'rgba(235,204,166,0.18)';
      cCtx.fillRect(x0, seg.y + 1.6, plankW, 1);
      rCtx.fillStyle = 'rgb(225,225,225)';
      rCtx.fillRect(x0, seg.y, plankW, 2);
      bCtx.fillStyle = 'rgb(38,38,38)';
      bCtx.fillRect(x0, seg.y, plankW, 2);
    });

    cCtx.fillStyle = 'rgba(58,36,19,0.76)';
    cCtx.fillRect(x0, 0, 1.8, size);
    cCtx.fillStyle = 'rgba(236,204,166,0.16)';
    cCtx.fillRect(x0 + 1.8, 0, 1.1, size);

    rCtx.fillStyle = 'rgb(230,230,230)';
    rCtx.fillRect(x0, 0, 2.2, size);
    bCtx.fillStyle = 'rgb(34,34,34)';
    bCtx.fillRect(x0, 0, 2.2, size);
  }

  const configure = (canvas, isColor) => {
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(5.5, 4.5);
    tex.anisotropy = Math.min(4, maxAnisotropy);
    if (isColor) tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  };

  return {
    map: configure(colorCanvas, true),
    roughnessMap: configure(roughCanvas, false),
    bumpMap: configure(bumpCanvas, false)
  };
}

/**
 * Generates refined light-gray architectural laboratory wall texture (subtle plaster + acoustic seam).
 */
export function createWallMaps(THREE, maxAnisotropy = 4) {
  const size = 256;
  const colorCanvas = makeCanvas(size, size);
  const bumpCanvas = makeCanvas(size, size);

  const cCtx = colorCanvas.getContext('2d');
  const bCtx = bumpCanvas.getContext('2d');
  const rand = seededRandom(9012);

  // Subtle architectural cool light-gray plaster
  cCtx.fillStyle = '#cfd9e2';
  cCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  for (let i = 0; i < 2400; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const v = 196 + Math.floor(rand() * 24);
    const r = 1 + rand() * 1.8;
    cCtx.fillStyle = `rgba(${v},${v + 5},${v + 10},0.20)`;
    cCtx.fillRect(x, y, r, r);

    const bv = 110 + Math.floor(rand() * 36);
    bCtx.fillStyle = `rgba(${bv},${bv},${bv},0.26)`;
    bCtx.fillRect(x, y, r, r);
  }

  // Subtle architectural panel grid reveal lines
  cCtx.strokeStyle = 'rgba(136,154,168,0.42)';
  cCtx.lineWidth = 1.2;
  cCtx.strokeRect(0.6, 0.6, size - 1.2, size - 1.2);
  cCtx.beginPath();
  cCtx.moveTo(0, size / 2);
  cCtx.lineTo(size, size / 2);
  cCtx.stroke();

  bCtx.strokeStyle = 'rgba(68,68,68,0.55)';
  bCtx.lineWidth = 1.6;
  bCtx.strokeRect(0.8, 0.8, size - 1.6, size - 1.6);

  const configure = (canvas, isColor) => {
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(8, 3);
    tex.anisotropy = Math.min(4, maxAnisotropy);
    if (isColor) tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  };

  return {
    map: configure(colorCanvas, true),
    bumpMap: configure(bumpCanvas, false)
  };
}

/**
 * Generates rich walnut wood grain for doors, floating shelves, and trim.
 */
export function createWalnutMaps(THREE, maxAnisotropy = 4) {
  const size = 256;
  const colorCanvas = makeCanvas(size, size);
  const bumpCanvas = makeCanvas(size, size);
  const cCtx = colorCanvas.getContext('2d');
  const bCtx = bumpCanvas.getContext('2d');
  const rand = seededRandom(1337);

  cCtx.fillStyle = '#6d472e';
  cCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  for (let i = 0; i < 95; i++) {
    const y = (i / 95) * size;
    const dark = rand() > 0.4;
    cCtx.strokeStyle = dark
      ? `rgba(42,24,13,${0.14 + rand() * 0.18})`
      : `rgba(146,102,68,${0.09 + rand() * 0.14})`;
    cCtx.lineWidth = 0.9 + rand() * 2.2;
    cCtx.beginPath();
    const amp = 1.5 + rand() * 3;
    const freq = 0.02 + rand() * 0.025;
    const ph = rand() * Math.PI * 2;
    for (let x = 0; x <= size; x += 16) {
      const yy = y + Math.sin(x * freq + ph) * amp;
      if (x === 0) cCtx.moveTo(x, yy);
      else cCtx.lineTo(x, yy);
    }
    cCtx.stroke();

    bCtx.strokeStyle = dark ? 'rgba(95,95,95,0.22)' : 'rgba(160,160,160,0.18)';
    bCtx.lineWidth = 1.2;
    bCtx.beginPath();
    bCtx.moveTo(0, y);
    bCtx.lineTo(size, y);
    bCtx.stroke();
  }

  const configure = (canvas, isColor) => {
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.anisotropy = Math.min(4, maxAnisotropy);
    if (isColor) tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  };

  return {
    map: configure(colorCanvas, true),
    bumpMap: configure(bumpCanvas, false)
  };
}

/**
 * Generates brushed aluminum micro-streak texture for metallic trims and scientific equipment.
 */
export function createBrushedMetalMap(THREE) {
  const size = 128;
  const c = makeCanvas(size, size);
  const ctx = c.getContext('2d');
  const rand = seededRandom(7788);
  ctx.fillStyle = '#888888';
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 220; i++) {
    const y = rand() * size;
    const v = 100 + Math.floor(rand() * 75);
    ctx.strokeStyle = `rgba(${v},${v},${v},0.35)`;
    ctx.lineWidth = 0.7 + rand() * 0.9;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(size, y);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

/**
 * Generates a soft radial glow texture for floor-projected holographic ambient pools.
 */
export function createRadialGlowTexture(THREE) {
  const size = 128;
  const c = makeCanvas(size, size);
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(size / 2, size / 2, 2, size / 2, size / 2, size / 2);
  g.addColorStop(0, 'rgba(255,255,255,0.9)');
  g.addColorStop(0.32, 'rgba(255,255,255,0.38)');
  g.addColorStop(0.68, 'rgba(255,255,255,0.10)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Generates a clean, crisp futuristic Slovak scientific wallboard graphic
 * for the large back-wall laboratory display.
 */
export function createWallBoardTexture(THREE, maxAnisotropy = 4) {
  const c = makeCanvas(1024, 320);
  const ctx = c.getContext('2d');

  // Deep architectural slate-glass screen backdrop
  const bg = ctx.createLinearGradient(0, 0, 1024, 320);
  bg.addColorStop(0, '#0f2334');
  bg.addColorStop(0.5, '#142c42');
  bg.addColorStop(1, '#0d1e2e');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1024, 320);

  // Subtle technical grid
  ctx.strokeStyle = 'rgba(130,210,240,0.07)';
  ctx.lineWidth = 1;
  for (let x = 32; x < 1024; x += 32) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 320); ctx.stroke();
  }
  for (let y = 32; y < 320; y += 32) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(1024, y); ctx.stroke();
  }

  // Header bar with comfortable spacing before right-side status badge
  ctx.fillStyle = '#6fe6f5';
  ctx.fillRect(28, 25, 6, 38);
  ctx.fillStyle = '#e7f8ff';
  ctx.font = '700 19px system-ui, sans-serif';
  ctx.fillText('HOLOGRAFICKÉ CENTRUM · GYMNÁZIUM ĽUDOVÍTA ŠTÚRA TRENČÍN', 46, 44);
  ctx.fillStyle = '#89c4d8';
  ctx.font = '600 12.5px system-ui, sans-serif';
  ctx.fillText('FYZIKA  ·  CHÉMIA  ·  BIOLÓGIA  ·  MATEMATIKA  ·  INTERAKTÍVNE LABORATÓRIUM', 46, 63);

  // Right status pill (ample breathing room)
  ctx.strokeStyle = 'rgba(118,238,214,0.48)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(838, 28, 156, 32);
  ctx.fillStyle = '#75efd4';
  ctx.beginPath(); ctx.arc(856, 44, 4.5, 0, Math.PI * 2); ctx.fill();
  ctx.font = '700 12px system-ui, sans-serif';
  ctx.fillText('SYSTÉM AKTÍVNY', 870, 48);

  // Panel 1: Harmonic wave interference (Fyzika)
  ctx.strokeStyle = 'rgba(111,238,255,0.28)';
  ctx.strokeRect(28, 92, 300, 198);
  ctx.fillStyle = '#7beeff';
  ctx.font = '700 12px system-ui, sans-serif';
  ctx.fillText('01 / VLNENIE A HARMONICKÝ POHYB', 42, 114);
  ctx.strokeStyle = 'rgba(130,220,245,0.22)';
  ctx.beginPath(); ctx.moveTo(42, 198); ctx.lineTo(312, 198); ctx.stroke();
  ctx.strokeStyle = '#6feeff';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  for (let i = 0; i <= 268; i += 2) {
    const px = 42 + i;
    const py = 198 - Math.sin(i * 0.055) * 38 * Math.cos(i * 0.011);
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.stroke();
  ctx.strokeStyle = 'rgba(185,165,255,0.65)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  for (let i = 0; i <= 268; i += 2) {
    const px = 42 + i;
    const py = 198 - Math.cos(i * 0.042) * 28;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.stroke();

  // Panel 2: Compact Periodic Table schematic (Chémia)
  ctx.strokeStyle = 'rgba(185,165,255,0.28)';
  ctx.lineWidth = 1;
  ctx.strokeRect(348, 92, 326, 198);
  ctx.fillStyle = '#c5b4ff';
  ctx.font = '700 12px system-ui, sans-serif';
  ctx.fillText('02 / PERIODICKÁ SÚSTAVA PRVKOV', 362, 114);
  const cols = 14, rows = 6;
  const cw = 19, ch = 20, ox = 368, oy = 134;
  for (let r = 0; r < rows; r++) {
    for (let cl = 0; cl < cols; cl++) {
      if (r === 0 && cl > 0 && cl < cols - 1) continue;
      if (r === 1 && cl > 1 && cl < cols - 5) continue;
      if (r === 2 && cl > 1 && cl < cols - 5) continue;
      const hue = cl < 2 ? '#6feeff' : cl > 9 ? '#8cf2bd' : '#b9a5ff';
      ctx.fillStyle = hue;
      ctx.globalAlpha = 0.24 + ((r + cl) % 3) * 0.1;
      ctx.fillRect(ox + cl * (cw + 2), oy + r * (ch + 3), cw, ch);
      ctx.globalAlpha = 0.55;
      ctx.strokeStyle = hue;
      ctx.strokeRect(ox + cl * (cw + 2), oy + r * (ch + 3), cw, ch);
    }
  }
  ctx.globalAlpha = 1;

  // Panel 3: Geometry & Biology telemetry (Biológia & Matematika)
  ctx.strokeStyle = 'rgba(140,242,189,0.28)';
  ctx.strokeRect(694, 92, 300, 198);
  ctx.fillStyle = '#92f3c1';
  ctx.font = '700 12px system-ui, sans-serif';
  ctx.fillText('03 / ŠTRUKTÚRY A MODELY', 708, 114);

  const cx = 776, cy = 200;
  ctx.strokeStyle = '#8cf2bd';
  ctx.lineWidth = 2;
  for (let a = 0; a < 6; a++) {
    const yy = 136 + a * 24;
    const dx = Math.sin(a * 0.9) * 34;
    ctx.beginPath(); ctx.moveTo(cx - dx, yy); ctx.lineTo(cx + dx, yy + 8); ctx.stroke();
    ctx.fillStyle = '#8cf2bd';
    ctx.beginPath(); ctx.arc(cx - dx, yy, 4.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#6feeff';
    ctx.beginPath(); ctx.arc(cx + dx, yy + 8, 4.5, 0, Math.PI * 2); ctx.fill();
  }

  const gx = 908, gy = 198, gr = 48;
  ctx.strokeStyle = '#ffd68c';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  for (let i = 0; i <= 6; i++) {
    const a = (i * Math.PI) / 3 - Math.PI / 6;
    const px = gx + Math.cos(a) * gr;
    const py = gy + Math.sin(a) * gr;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.stroke();
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3 - Math.PI / 6;
    ctx.beginPath();
    ctx.moveTo(gx, gy);
    ctx.lineTo(gx + Math.cos(a) * gr, gy + Math.sin(a) * gr);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(4, maxAnisotropy);
  return tex;
}

/**
 * Generates a subtle miniature lab console screen texture (waveforms / telemetry).
 */
export function createConsoleScreenTexture(THREE, accentHex = '#72e6ff') {
  const c = makeCanvas(256, 80);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#0d2233';
  ctx.fillRect(0, 0, 256, 80);

  ctx.strokeStyle = 'rgba(130,210,240,0.12)';
  ctx.lineWidth = 1;
  for (let x = 16; x < 256; x += 24) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 80); ctx.stroke();
  }

  ctx.fillStyle = accentHex;
  ctx.fillRect(10, 10, 55, 3);
  ctx.globalAlpha = 0.85;
  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  for (let i = 0; i <= 145; i += 3) {
    const px = 10 + i;
    const py = 46 + Math.sin(i * 0.13) * 14 * Math.sin(i * 0.03 + 0.6);
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.stroke();

  for (let b = 0; b < 6; b++) {
    const bh = 14 + ((b * 15) % 36);
    ctx.fillStyle = accentHex;
    ctx.globalAlpha = 0.48 + (b % 3) * 0.16;
    ctx.fillRect(172 + b * 12, 68 - bh, 8, bh);
  }
  ctx.globalAlpha = 1;

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Builds the shared material library for the upgraded laboratory.
 */
export function createLabMaterials(THREE, renderer) {
  const maxAniso = renderer.capabilities.getMaxAnisotropy();
  const woodFloor = createWoodFloorMaps(THREE, maxAniso);
  const wallMaps = createWallMaps(THREE, maxAniso);
  const walnutMaps = createWalnutMaps(THREE, maxAniso);
  const brushedMap = createBrushedMetalMap(THREE);
  const radialGlow = createRadialGlowTexture(THREE);
  const wallBoardTex = createWallBoardTexture(THREE, maxAniso);

  // Shared accent / liquid / book material caches to minimize GPU shader variants
  const liquidCache = new Map();
  const getLiquidMat = (hex) => {
    if (!liquidCache.has(hex)) {
      liquidCache.set(hex, new THREE.MeshStandardMaterial({
        color: hex,
        emissive: hex,
        emissiveIntensity: 0.24,
        transparent: true,
        opacity: 0.78,
        roughness: 0.15
      }));
    }
    return liquidCache.get(hex);
  };

  const bookMats = [0x2b5070, 0x3b6e6c, 0x6c4a3d, 0x455873, 0x2d6a5a, 0x5b4a78].map(
    (c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.68, metalness: 0.04 })
  );

  const materials = {
    woodFloor: new THREE.MeshStandardMaterial({
      map: woodFloor.map,
      roughnessMap: woodFloor.roughnessMap,
      bumpMap: woodFloor.bumpMap,
      bumpScale: 0.028,
      roughness: 0.56,
      metalness: 0.04
    }),
    wall: new THREE.MeshStandardMaterial({
      map: wallMaps.map,
      bumpMap: wallMaps.bumpMap,
      bumpScale: 0.015,
      color: 0xe6edf3,
      roughness: 0.86,
      metalness: 0.03
    }),
    wallBay: new THREE.MeshStandardMaterial({
      color: 0xc2cfd9,
      bumpMap: wallMaps.bumpMap,
      bumpScale: 0.01,
      roughness: 0.80,
      metalness: 0.05
    }),
    bayFrame: new THREE.MeshStandardMaterial({
      color: 0x9aa9b5,
      roughnessMap: brushedMap,
      metalness: 0.55,
      roughness: 0.36
    }),
    ceiling: new THREE.MeshStandardMaterial({
      color: 0xf4f7fa,
      roughness: 0.88,
      metalness: 0.02
    }),
    ceilingRib: new THREE.MeshStandardMaterial({
      color: 0xdde6ee,
      roughness: 0.62,
      metalness: 0.12
    }),
    baseboard: new THREE.MeshStandardMaterial({
      color: 0xbcc8d2,
      roughness: 0.48,
      metalness: 0.24
    }),

    // Woods
    walnut: new THREE.MeshStandardMaterial({
      map: walnutMaps.map,
      bumpMap: walnutMaps.bumpMap,
      bumpScale: 0.018,
      roughness: 0.48,
      metalness: 0.05
    }),
    walnutDark: new THREE.MeshStandardMaterial({
      map: walnutMaps.map,
      color: 0xb09686,
      bumpMap: walnutMaps.bumpMap,
      bumpScale: 0.02,
      roughness: 0.52,
      metalness: 0.06
    }),
    walnutTrim: new THREE.MeshStandardMaterial({
      map: walnutMaps.map,
      color: 0xd9c2b0,
      roughness: 0.44,
      metalness: 0.05
    }),

    // Metals & ceramics
    brushedAluminum: new THREE.MeshStandardMaterial({
      color: 0xcfd9e2,
      roughnessMap: brushedMap,
      bumpMap: brushedMap,
      bumpScale: 0.008,
      metalness: 0.76,
      roughness: 0.30
    }),
    chrome: new THREE.MeshStandardMaterial({
      color: 0xe9f0f5,
      metalness: 0.92,
      roughness: 0.14
    }),
    darkSteel: new THREE.MeshStandardMaterial({
      color: 0x364452,
      roughnessMap: brushedMap,
      metalness: 0.68,
      roughness: 0.36
    }),
    brass: new THREE.MeshStandardMaterial({
      color: 0xd5b16a,
      metalness: 0.86,
      roughness: 0.24
    }),
    benchBody: new THREE.MeshStandardMaterial({
      color: 0xc2d0db,
      roughness: 0.46,
      metalness: 0.18
    }),
    benchDrawer: new THREE.MeshStandardMaterial({
      color: 0xd7e1e9,
      roughness: 0.42,
      metalness: 0.14
    }),
    ceramicTop: new THREE.MeshStandardMaterial({
      color: 0xf4f8fb,
      roughness: 0.26,
      metalness: 0.04
    }),
    matteWhite: new THREE.MeshStandardMaterial({
      color: 0xeef3f7,
      roughness: 0.38,
      metalness: 0.08
    }),
    matteSlate: new THREE.MeshStandardMaterial({
      color: 0x263848,
      roughness: 0.42,
      metalness: 0.28
    }),

    // High-performance physical glass (clearcoat + envMap reflections, zero extra transmission render pass)
    labGlass: new THREE.MeshPhysicalMaterial({
      color: 0xdff5ff,
      metalness: 0.02,
      roughness: 0.06,
      transparent: true,
      opacity: 0.34,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      reflectivity: 1.0,
      depthWrite: false
    }),
    doorGlass: new THREE.MeshPhysicalMaterial({
      color: 0x9cd2ec,
      metalness: 0.04,
      roughness: 0.08,
      transparent: true,
      opacity: 0.36,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
      reflectivity: 1.0,
      depthWrite: false
    }),
    holoCubeGlass: new THREE.MeshPhysicalMaterial({
      color: 0x0e3350,
      metalness: 0.10,
      roughness: 0.08,
      transparent: true,
      opacity: 0.42,
      clearcoat: 1.0,
      clearcoatRoughness: 0.03,
      reflectivity: 1.0,
      side: THREE.DoubleSide,
      depthWrite: false
    }),
    columnGlass: new THREE.MeshPhysicalMaterial({
      color: 0xcceeff,
      metalness: 0.04,
      roughness: 0.06,
      transparent: true,
      opacity: 0.26,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      depthWrite: false
    }),

    // Emissive architectural light diffusers
    ceilingLed: new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0xf7fbff,
      emissiveIntensity: 1.35,
      roughness: 0.25,
      metalness: 0.0
    }),
    shelfLed: new THREE.MeshBasicMaterial({
      color: 0xfff4de,
      transparent: true,
      opacity: 0.85,
      toneMapped: false
    }),
    wallBoard: new THREE.MeshStandardMaterial({
      map: wallBoardTex,
      emissiveMap: wallBoardTex,
      emissive: 0xffffff,
      emissiveIntensity: 0.44,
      roughness: 0.22,
      metalness: 0.10
    }),

    bookMats,
    getLiquidMat,

    textures: {
      radialGlow,
      brushedMap
    }
  };

  return materials;
}
