import {
  HoloDisplayBase,
  HOLO_PALETTE,
  FONT_MONO,
  FONT_MATH,
  hexToRgba,
  project3D,
} from '../holo-core.js';

/**
 * Mathematics Holographic Display (1024 x 512)
 * Visualizes:
 * - Rotating 4D Tesseract (hypercube) projected to 3D/2D inside spherical meridian reticle
 * - Animated 3D parametric manifold surface over Cartesian triad
 * - Continuous 2D linear matrix transformation (eigen-ellipse, deformed grid, basis vectors)
 * - Polar harmonic rose / Fourier epicycle synthesis & animated function graph with tangent slope
 */
export class MathematicsDisplay extends HoloDisplayBase {
  constructor(options = {}) {
    super(
      {
        id: 'mathematics',
        code: 'MTH-02 // PURE & APPLIED MATHEMATICS',
        accent: '#3bf0c4',
        accentSecondary: '#f2c764',
        zones: [
          { x: 28, y: 36, w: 344, h: 438, label: '4D HYPERCUBE PROJECTION', code: 'SO(4) → R³' },
          { x: 386, y: 36, w: 316, h: 252, label: 'PARAMETRIC MANIFOLD', code: 'z = f(x,y,t)' },
          { x: 386, y: 300, w: 316, h: 174, label: 'LINEAR TRANSFORMATION', code: 'T: R² → R²' },
          { x: 716, y: 36, w: 280, h: 438, label: 'FOURIER & POLAR ANALYSIS', code: 'F{f}(ω)' },
        ],
      },
      options
    );
  }

  initScene() {
    // 16 vertices of 4D hypercube (tesseract) at (±1, ±1, ±1, ±1)
    this._tesseractVerts = [];
    for (let i = 0; i < 16; i++) {
      this._tesseractVerts.push([
        (i & 1) ? 1 : -1,
        (i & 2) ? 1 : -1,
        (i & 4) ? 1 : -1,
        (i & 8) ? 1 : -1,
      ]);
    }
    // 32 edges connecting vertices differing by exactly 1 bit
    this._tesseractEdges = [];
    for (let i = 0; i < 16; i++) {
      for (let b = 0; b < 4; b++) {
        const j = i ^ (1 << b);
        if (i < j) {
          // wEdge = 1 if connecting inner/outer w-cell
          this._tesseractEdges.push({ a: i, b: j, isW: b === 3 });
        }
      }
    }

    // Parametric surface grid resolution (lightweight for 60fps mobile)
    this._surfN = 15;
  }

  getTelemetry(t) {
    const theta = ((t * 18) % 360).toFixed(1);
    const det = (1.0 + 0.24 * Math.sin(t * 0.52)).toFixed(3);
    return [
      `θ_XW: ${theta}°`,
      `det(A): ${det}`,
      `χ(M) = 2`,
      `dim(H) = 4`,
    ];
  }

  drawScene(ctx, t) {
    this._drawTesseract(ctx, t);
    this._drawParametricSurface(ctx, t);
    this._drawLinearTransform(ctx, t);
    this._drawPolarAndFourier(ctx, t);
  }

  _drawTesseract(ctx, t) {
    const cx = 200;
    const cy = 228;

    // 1. Subtle spherical coordinate meridian reticle around the 4D geometry
    ctx.save();
    ctx.strokeStyle = hexToRgba(HOLO_PALETTE.cyan, 0.13);
    ctx.lineWidth = 0.85;
    const rad = 128;
    ctx.beginPath();
    ctx.arc(cx, cy, rad, 0, Math.PI * 2);
    ctx.stroke();

    // Tilted latitude/longitude arcs
    const rxS = 0.35;
    const ryS = t * 0.14;
    for (let m = 0; m < 3; m++) {
      const phi = (m / 3) * Math.PI;
      ctx.beginPath();
      for (let s = 0; s <= 40; s++) {
        const a = (s / 40) * Math.PI * 2;
        const x = Math.cos(a) * Math.cos(phi) * rad;
        const y = Math.sin(a) * rad;
        const z = Math.cos(a) * Math.sin(phi) * rad;
        const p = project3D(x, y, z, rxS, ryS, 0, cx, cy, 520, 520);
        if (s === 0) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
      }
      ctx.stroke();
    }

    // Degree tick marks around outer circle
    ctx.strokeStyle = hexToRgba(this.accent, 0.24);
    ctx.beginPath();
    for (let d = 0; d < 36; d++) {
      const a = (d / 36) * Math.PI * 2;
      const inner = d % 3 === 0 ? rad + 3 : rad + 5;
      const outer = rad + 9;
      ctx.moveTo(cx + Math.cos(a) * inner, cy + Math.sin(a) * inner);
      ctx.lineTo(cx + Math.cos(a) * outer, cy + Math.sin(a) * outer);
    }
    ctx.stroke();

    // 2. Rotate 4D vertices in XW, YZ, and XZ planes
    const aXW = t * 0.34;
    const aYZ = t * 0.22;
    const aXZ = t * 0.19;

    const cXW = Math.cos(aXW), sXW = Math.sin(aXW);
    const cYZ = Math.cos(aYZ), sYZ = Math.sin(aYZ);
    const cXZ = Math.cos(aXZ), sXZ = Math.sin(aXZ);

    const projected = new Array(16);
    for (let i = 0; i < 16; i++) {
      let [x, y, z, w] = this._tesseractVerts[i];

      // XW rotation (the signature 4D inside-out morph)
      let nx = x * cXW - w * sXW;
      let nw = x * sXW + w * cXW;
      x = nx; w = nw;

      // YZ rotation
      let ny = y * cYZ - z * sYZ;
      let nz = y * sYZ + z * cYZ;
      y = ny; z = nz;

      // XZ rotation
      nx = x * cXZ - z * sXZ;
      nz = x * sXZ + z * cXZ;
      x = nx; z = nz;

      // Stereographic projection 4D -> 3D
      const wDist = 2.95;
      const k4 = 1 / (wDist - w);
      const x3 = x * k4 * 128;
      const y3 = y * k4 * 128;
      const z3 = z * k4 * 128;

      // Perspective 3D -> 2D
      const p2 = project3D(x3, y3, z3, 0.25, 0, 0, cx, cy, 460, 420);
      projected[i] = { x: p2.x, y: p2.y, z: p2.z, w, k4 };
    }

    // 3. Draw 32 depth-cued edges
    // Sort edges back-to-front by average Z
    const sortedEdges = this._tesseractEdges
      .map((e) => ({
        ...e,
        avgZ: (projected[e.a].z + projected[e.b].z) * 0.5,
      }))
      .sort((u, v) => v.avgZ - u.avgZ);

    for (const e of sortedEdges) {
      const pa = projected[e.a];
      const pb = projected[e.b];
      const depthNorm = Math.max(0.18, Math.min(1, 0.65 - e.avgZ / 260));
      const color = e.isW ? this.accent : HOLO_PALETTE.cyan;

      // Soft outer halo on frontmost edges
      if (depthNorm > 0.55) {
        ctx.strokeStyle = hexToRgba(color, 0.16 * depthNorm);
        ctx.lineWidth = 3.8;
        ctx.beginPath();
        ctx.moveTo(pa.x, pa.y);
        ctx.lineTo(pb.x, pb.y);
        ctx.stroke();
      }

      ctx.strokeStyle = hexToRgba(color, 0.28 + 0.64 * depthNorm);
      ctx.lineWidth = e.isW ? 1.15 : 1.45;
      ctx.beginPath();
      ctx.moveTo(pa.x, pa.y);
      ctx.lineTo(pb.x, pb.y);
      ctx.stroke();
    }

    // 4. Vertex glow nodes
    for (let i = 0; i < 16; i++) {
      const p = projected[i];
      const front = p.w > 0;
      const sprite = front ? 'accent' : 'cyan';
      this.drawGlowNode(ctx, p.x, p.y, front ? 8.5 : 6.2, sprite, front ? 0.85 : 0.55);
      ctx.fillStyle = front ? '#f2fffb' : '#b8f4ff';
      ctx.beginPath();
      ctx.arc(p.x, p.y, front ? 2.0 : 1.4, 0, Math.PI * 2);
      ctx.fill();
    }

    // Mathematical identities footer
    ctx.font = `italic 12.5px ${FONT_MATH}`;
    ctx.fillStyle = hexToRgba('#b8f4ff', 0.78);
    ctx.fillText('eⁱπ + 1 = 0', 44, 434);
    ctx.fillStyle = hexToRgba(this.accent, 0.8);
    ctx.fillText('V − E + F − C = 0', 44, 456);

    ctx.font = `400 8.5px ${FONT_MONO}`;
    ctx.fillStyle = HOLO_PALETTE.hudTextDim;
    ctx.textAlign = 'right';
    ctx.fillText('16 VERTICES · 32 EDGES', 356, 434);
    ctx.fillText('R₄(θ) ∈ SO(4)', 356, 454);
    ctx.restore();
  }

  _drawParametricSurface(ctx, t) {
    const cx = 544;
    const cy = 166;
    const rx = 0.62;
    const ry = 0.58 + Math.sin(t * 0.22) * 0.28;
    const fov = 410;
    const dist = 370;

    const N = this._surfN;
    const span = 104;
    const grid = [];

    // Compute 3D manifold points: z = sinc-wave + saddle harmonic
    for (let i = 0; i <= N; i++) {
      const row = [];
      const u = (i / N) * 2 - 1;
      for (let j = 0; j <= N; j++) {
        const v = (j / N) * 2 - 1;
        const r = Math.hypot(u, v) * 3.6;
        const hVal =
          (Math.sin(r - t * 1.35) / (r * 0.55 + 0.85)) * 38 +
          Math.cos(u * 2.2 + t * 0.4) * Math.sin(v * 2.2) * 10;
        const p = project3D(u * span, -hVal, v * span, rx, ry, 0, cx, cy, fov, dist);
        row.push({ x: p.x, y: p.y, z: p.z, h: hVal });
      }
      grid.push(row);
    }

    ctx.save();
    // Draw subtle 3D coordinate axes behind manifold
    const origin = project3D(0, 26, 0, rx, ry, 0, cx, cy, fov, dist);
    const axX = project3D(124, 26, 0, rx, ry, 0, cx, cy, fov, dist);
    const axY = project3D(0, -68, 0, rx, ry, 0, cx, cy, fov, dist);
    const axZ = project3D(0, 26, 124, rx, ry, 0, cx, cy, fov, dist);

    ctx.strokeStyle = hexToRgba(HOLO_PALETTE.cyan, 0.34);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(origin.x, origin.y); ctx.lineTo(axX.x, axX.y);
    ctx.moveTo(origin.x, origin.y); ctx.lineTo(axY.x, axY.y);
    ctx.moveTo(origin.x, origin.y); ctx.lineTo(axZ.x, axZ.y);
    ctx.stroke();

    ctx.font = `italic 10px ${FONT_MATH}`;
    ctx.fillStyle = hexToRgba(this.accentSecondary, 0.78);
    ctx.fillText('x', axX.x + 4, axX.y + 3);
    ctx.fillText('z', axY.x + 4, axY.y);
    ctx.fillText('y', axZ.x + 4, axZ.y + 3);

    // Wireframe mesh lines along u and v
    ctx.lineWidth = 0.95;
    for (let i = 0; i <= N; i++) {
      ctx.beginPath();
      for (let j = 0; j <= N; j++) {
        const pt = grid[i][j];
        if (j === 0) ctx.moveTo(pt.x, pt.y);
        else ctx.lineTo(pt.x, pt.y);
      }
      const centerH = grid[i][Math.floor(N / 2)].h;
      const col = centerH > 8 ? this.accent : HOLO_PALETTE.cyan;
      ctx.strokeStyle = hexToRgba(col, 0.25 + Math.max(0, centerH + 22) / 90 * 0.45);
      ctx.stroke();
    }

    for (let j = 0; j <= N; j++) {
      ctx.beginPath();
      for (let i = 0; i <= N; i++) {
        const pt = grid[i][j];
        if (i === 0) ctx.moveTo(pt.x, pt.y);
        else ctx.lineTo(pt.x, pt.y);
      }
      ctx.strokeStyle = hexToRgba('#38a8ff', 0.28);
      ctx.stroke();
    }

    // Highlight central crest extremum
    const mid = grid[Math.floor(N / 2)][Math.floor(N / 2)];
    this.drawGlowNode(ctx, mid.x, mid.y, 12, 'accent2', 0.72);

    ctx.font = `italic 10.5px ${FONT_MATH}`;
    ctx.fillStyle = hexToRgba('#b8f4ff', 0.7);
    ctx.fillText('z = A · sinc(r − ωt)', 400, 274);
    ctx.restore();
  }

  _drawLinearTransform(ctx, t) {
    const cx = 486;
    const cy = 392;
    const unit = 25;

    // Smoothly evolving 2x2 transformation matrix A(t) = R(theta) * Shear * Scale
    const ang = Math.sin(t * 0.35) * 0.45;
    const shear = Math.sin(t * 0.52) * 0.42;
    const sx = 1.05 + 0.18 * Math.cos(t * 0.44);
    const sy = 0.95 + 0.16 * Math.sin(t * 0.38);

    const c = Math.cos(ang), s = Math.sin(ang);
    // Matrix entries [a, b; c2, d]
    const a = (c * sx);
    const b = (c * shear - s * sy);
    const c2 = (s * sx);
    const d = (s * shear + c * sy);
    const det = a * d - b * c2;

    const tx = (x, y) => cx + (a * x + b * y) * unit;
    const ty = (x, y) => cy - (c2 * x + d * y) * unit;

    ctx.save();
    ctx.beginPath();
    ctx.rect(390, 318, 200, 152);
    ctx.clip();

    // Reference undeformed grid
    ctx.strokeStyle = hexToRgba(HOLO_PALETTE.blue, 0.14);
    ctx.lineWidth = 0.75;
    for (let k = -3; k <= 3; k++) {
      ctx.beginPath();
      ctx.moveTo(cx + k * unit, cy - 3 * unit);
      ctx.lineTo(cx + k * unit, cy + 3 * unit);
      ctx.moveTo(cx - 3 * unit, cy + k * unit);
      ctx.lineTo(cx + 3 * unit, cy + k * unit);
      ctx.stroke();
    }

    // Transformed coordinate lattice
    ctx.strokeStyle = hexToRgba(HOLO_PALETTE.cyan, 0.3);
    ctx.lineWidth = 0.9;
    for (let k = -2; k <= 2; k++) {
      ctx.beginPath();
      ctx.moveTo(tx(k, -2.5), ty(k, -2.5));
      ctx.lineTo(tx(k, 2.5), ty(k, 2.5));
      ctx.moveTo(tx(-2.5, k), ty(-2.5, k));
      ctx.lineTo(tx(2.5, k), ty(2.5, k));
      ctx.stroke();
    }

    // Transformed unit circle -> eigen-ellipse
    ctx.beginPath();
    for (let i = 0; i <= 48; i++) {
      const phi = (i / 48) * Math.PI * 2;
      const px = tx(Math.cos(phi), Math.sin(phi));
      const py = ty(Math.cos(phi), Math.sin(phi));
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.strokeStyle = hexToRgba(this.accent, 0.65);
    ctx.lineWidth = 1.3;
    ctx.stroke();

    // Basis vector e1 (mint-teal) & e2 (amber)
    const drawVec = (vx, vy, color, sprite, label) => {
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.7;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(vx, vy);
      ctx.stroke();

      const va = Math.atan2(vy - cy, vx - cx);
      ctx.beginPath();
      ctx.moveTo(vx, vy);
      ctx.lineTo(vx - Math.cos(va - 0.45) * 6, vy - Math.sin(va - 0.45) * 6);
      ctx.moveTo(vx, vy);
      ctx.lineTo(vx - Math.cos(va + 0.45) * 6, vy - Math.sin(va + 0.45) * 6);
      ctx.stroke();

      this.drawGlowNode(ctx, vx, vy, 7, sprite, 0.85);
      ctx.font = `italic 10px ${FONT_MATH}`;
      ctx.fillStyle = color;
      ctx.fillText(label, vx + 4, vy - 4);
    };

    drawVec(tx(1.5, 0), ty(1.5, 0), this.accent, 'accent', 'e₁');
    drawVec(tx(0, 1.5), ty(0, 1.5), this.accentSecondary, 'accent2', 'e₂');
    ctx.restore();

    // Live 2x2 Matrix Readout on right side of transform zone
    ctx.save();
    const mx = 602;
    const my = 360;
    ctx.font = `500 9.5px ${FONT_MONO}`;
    ctx.fillStyle = HOLO_PALETTE.hudText;
    ctx.fillText('A(t) =', mx, my - 10);

    // Matrix brackets
    ctx.strokeStyle = hexToRgba(HOLO_PALETTE.cyan, 0.55);
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(mx + 6, my); ctx.lineTo(mx + 2, my); ctx.lineTo(mx + 2, my + 40); ctx.lineTo(mx + 6, my + 40);
    ctx.moveTo(mx + 82, my); ctx.lineTo(mx + 86, my); ctx.lineTo(mx + 86, my + 40); ctx.lineTo(mx + 82, my + 40);
    ctx.stroke();

    ctx.font = `400 9.5px ${FONT_MONO}`;
    ctx.fillStyle = hexToRgba('#c4f8ff', 0.88);
    ctx.fillText(`${a >= 0 ? ' ' : ''}${a.toFixed(2)}`, mx + 7, my + 15);
    ctx.fillText(`${b >= 0 ? ' ' : ''}${b.toFixed(2)}`, mx + 46, my + 15);
    ctx.fillText(`${c2 >= 0 ? ' ' : ''}${c2.toFixed(2)}`, mx + 7, my + 33);
    ctx.fillText(`${d >= 0 ? ' ' : ''}${d.toFixed(2)}`, mx + 46, my + 33);

    ctx.font = `400 9px ${FONT_MONO}`;
    ctx.fillStyle = hexToRgba(this.accent, 0.8);
    ctx.fillText(`det = ${det.toFixed(2)}`, mx + 2, my + 62);
    ctx.fillStyle = hexToRgba(this.accentSecondary, 0.72);
    ctx.fillText(`tr  = ${(a + d).toFixed(2)}`, mx + 2, my + 78);
    ctx.restore();
  }

  _drawPolarAndFourier(ctx, t) {
    // Upper half: Polar coordinate system with rotating harmonic rose & Fourier phasor
    const px = 856;
    const py = 152;
    const R = 74;

    ctx.save();
    // Polar concentric circles
    ctx.strokeStyle = hexToRgba(HOLO_PALETTE.cyan, 0.14);
    ctx.lineWidth = 0.8;
    for (let r = 1; r <= 3; r++) {
      ctx.beginPath();
      ctx.arc(px, py, (r / 3) * R, 0, Math.PI * 2);
      ctx.stroke();
    }
    // Polar radial lines every 30 deg
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * Math.PI;
      ctx.beginPath();
      ctx.moveTo(px - Math.cos(a) * R, py - Math.sin(a) * R);
      ctx.lineTo(px + Math.cos(a) * R, py + Math.sin(a) * R);
      ctx.stroke();
    }

    // Harmonic polar curve r(theta) = R * (0.48 + 0.44 * cos(3*theta - phase))
    const phase = t * 0.45;
    this.strokeGlow(
      ctx,
      (c) => {
        for (let i = 0; i <= 120; i++) {
          const th = (i / 120) * Math.PI * 2;
          const rad = R * (0.5 + 0.42 * Math.cos(3 * th - phase) + 0.08 * Math.sin(6 * th + phase));
          const x = px + Math.cos(th) * rad;
          const y = py + Math.sin(th) * rad;
          if (i === 0) c.moveTo(x, y);
          else c.lineTo(x, y);
        }
      },
      '#30e8ff',
      1.35,
      0.22,
      0.92
    );

    // Active tracing phasor radius vector
    const curTh = (t * 0.72) % (Math.PI * 2);
    const curRad = R * (0.5 + 0.42 * Math.cos(3 * curTh - phase) + 0.08 * Math.sin(6 * curTh + phase));
    const tipX = px + Math.cos(curTh) * curRad;
    const tipY = py + Math.sin(curTh) * curRad;

    ctx.strokeStyle = hexToRgba(this.accentSecondary, 0.72);
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.lineTo(tipX, tipY);
    ctx.stroke();
    this.drawGlowNode(ctx, tipX, tipY, 9, 'accent2', 0.9);

    ctx.font = `400 8.5px ${FONT_MONO}`;
    ctx.fillStyle = HOLO_PALETTE.hudTextDim;
    ctx.fillText('r(θ) = a + b·cos(3θ−φ)', 732, 244);

    // Divider
    ctx.strokeStyle = 'rgba(56, 214, 255, 0.14)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(726, 258);
    ctx.lineTo(986, 258);
    ctx.stroke();

    // Lower half: Animated Function Graph + Fourier Series Synthesis + Derivative Tangent
    const gx = 732;
    const gy = 342;
    const gw = 248;
    const gh = 48;

    ctx.font = `500 8.5px ${FONT_MONO}`;
    ctx.fillStyle = HOLO_PALETTE.hudText;
    ctx.fillText('HARMONIC SERIES & TANGENT', 732, 276);

    // Axes
    ctx.strokeStyle = 'rgba(64, 218, 255, 0.22)';
    ctx.beginPath();
    ctx.moveTo(gx, gy); ctx.lineTo(gx + gw, gy);
    ctx.moveTo(gx + gw * 0.5, gy - gh - 6); ctx.lineTo(gx + gw * 0.5, gy + gh + 6);
    ctx.stroke();

    const evalFunc = (u) => {
      const x = (u - 0.5) * Math.PI * 3.2;
      return (
        Math.sin(x - t * 0.75) * 0.62 +
        Math.sin(3 * x - t * 1.1) * 0.24 +
        Math.cos(5 * x + t * 0.5) * 0.11
      );
    };

    // Component 1st harmonic (subtle)
    ctx.beginPath();
    for (let i = 0; i <= 72; i++) {
      const u = i / 72;
      const x = (u - 0.5) * Math.PI * 3.2;
      const y = gy - Math.sin(x - t * 0.75) * 0.62 * gh;
      if (i === 0) ctx.moveTo(gx + u * gw, y);
      else ctx.lineTo(gx + u * gw, y);
    }
    ctx.strokeStyle = hexToRgba(HOLO_PALETTE.blue, 0.36);
    ctx.lineWidth = 1;
    ctx.stroke();

    // Full synthesized curve
    this.strokeGlow(
      ctx,
      (c) => {
        for (let i = 0; i <= 88; i++) {
          const u = i / 88;
          const y = gy - evalFunc(u) * gh;
          if (i === 0) c.moveTo(gx + u * gw, y);
          else c.lineTo(gx + u * gw, y);
        }
      },
      this.accent,
      1.35,
      0.2,
      0.92
    );

    // Sliding tangent line showing local derivative df/dx
    const sampleU = 0.5 + 0.34 * Math.sin(t * 0.42);
    const eps = 0.005;
    const f0 = evalFunc(sampleU);
    const dfdu = (evalFunc(sampleU + eps) - evalFunc(sampleU - eps)) / (2 * eps);
    const sx0 = gx + sampleU * gw;
    const sy0 = gy - f0 * gh;
    const dxPix = 30;
    const dyPix = -(dfdu / gw) * gh * dxPix;

    ctx.strokeStyle = hexToRgba(this.accentSecondary, 0.85);
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.moveTo(sx0 - dxPix, sy0 - dyPix);
    ctx.lineTo(sx0 + dxPix, sy0 + dyPix);
    ctx.stroke();
    this.drawGlowNode(ctx, sx0, sy0, 8.5, 'accent2', 0.92);

    // Equations footer
    ctx.font = `italic 11.5px ${FONT_MATH}`;
    ctx.fillStyle = hexToRgba('#b8f4ff', 0.78);
    ctx.fillText('f̂(ξ) = ∫ f(x) e⁻²πⁱˣξ dx', 732, 434);
    ctx.fillStyle = hexToRgba(this.accent, 0.78);
    ctx.fillText('∫ e⁻ˣ² dx = √π', 732, 456);
    ctx.restore();
  }
}

export function createMathematicsDisplay(options = {}) {
  return new MathematicsDisplay(options);
}
