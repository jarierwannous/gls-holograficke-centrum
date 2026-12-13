import {
  HoloDisplayBase,
  HOLO_PALETTE,
  FONT_MONO,
  hexToRgba,
  project3D,
} from '../holo-core.js';

/**
 * Biology Holographic Display (1024 x 512)
 * Visualizes:
 * - Rotating 3D B-DNA double helix with realistic major/minor groove phase & base pairs
 * - Living eukaryotic cell cross-section (membrane, nucleus, ER, mitochondria, vesicles)
 * - Microscopic organisms under dark-field holographic illumination (ciliate, diatoms, flagellate)
 * - Rotating 3D anatomical cerebral wireframe with neural impulses & cardiac wireframe + ECG
 */
export class BiologyDisplay extends HoloDisplayBase {
  constructor(options = {}) {
    super(
      {
        id: 'biology',
        code: 'BIO-03 // MOLECULAR & CELLULAR BIOLOGY',
        accent: '#30f0a4',
        accentSecondary: '#47e4ff',
        zones: [
          { x: 28, y: 36, w: 344, h: 438, label: 'B-DNA DOUBLE HELIX', code: '3.4nm / 10.5bp' },
          { x: 386, y: 36, w: 316, h: 252, label: 'EUKARYOTIC CELL STRUCTURE', code: 'CYTO.ULTRA' },
          { x: 386, y: 300, w: 316, h: 174, label: 'MICROSCOPIC ORGANISMS', code: 'MICRO.400×' },
          { x: 716, y: 36, w: 280, h: 438, label: 'ANATOMICAL WIREFRAME', code: 'NEURO · CARDIO' },
        ],
      },
      options
    );
  }

  initScene() {
    // Deterministic DNA base pair sequence (22 rungs)
    const pairs = [
      ['A', 'T'], ['T', 'A'], ['G', 'C'], ['C', 'G'], ['A', 'T'], ['G', 'C'],
      ['C', 'G'], ['T', 'A'], ['A', 'T'], ['G', 'C'], ['G', 'C'], ['T', 'A'],
      ['C', 'G'], ['A', 'T'], ['T', 'A'], ['G', 'C'], ['A', 'T'], ['C', 'G'],
      ['G', 'C'], ['T', 'A'], ['A', 'T'], ['C', 'G'],
    ];
    this._dnaPairs = pairs;

    // Organelle descriptors inside eukaryotic cell
    this._mitochondria = [
      { angle: 0.45, dist: 56, rot: 0.6, scale: 1.0, phase: 0.2 },
      { angle: 2.35, dist: 54, rot: -0.7, scale: 0.92, phase: 2.1 },
      { angle: 4.35, dist: 58, rot: 0.25, scale: 0.88, phase: 4.0 },
    ];

    // Precompute 3D cerebral hemisphere wireframe nodes (left + right lobes)
    this._brainNodes = [];
    this._brainEdges = [];
    const rings = 7;
    const segs = 10;
    for (const side of [-1, 1]) {
      const baseIdx = this._brainNodes.length;
      for (let r = 0; r < rings; r++) {
        const u = (r / (rings - 1)) * Math.PI - Math.PI * 0.5; // -pi/2 to pi/2 (front to back)
        for (let s = 0; s < segs; s++) {
          const v = (s / segs) * Math.PI * 1.15 - Math.PI * 0.12; // lateral dome
          // Anatomical ellipsoid sculpting for frontal, parietal, occipital, temporal contour
          const cosU = Math.cos(u);
          const sinU = Math.sin(u);
          const gyri = 1 + 0.045 * Math.sin(u * 6) * Math.cos(v * 5);
          const x = side * (6 + Math.abs(Math.sin(v)) * cosU * 38 * gyri);
          const y = (-Math.cos(v) * cosU * 42 - 4 + 8 * Math.sin(u * 2) * 0.3) * gyri;
          const z = (sinU * 56) * gyri;
          this._brainNodes.push({ x, y, z, side });
        }
      }
      // Longitudinal & transverse edges
      for (let r = 0; r < rings; r++) {
        for (let s = 0; s < segs; s++) {
          const idx = baseIdx + r * segs + s;
          if (s < segs - 1) this._brainEdges.push([idx, idx + 1]);
          if (r < rings - 1) this._brainEdges.push([idx, idx + segs]);
        }
      }
    }

    // Internal neural synaptic pathways inside brain wireframe
    this._synapses = [
      [12, 24, 35, 46, 55],
      [82, 94, 105, 116, 125],
      [22, 33, 93, 104],
      [42, 52, 112, 122],
    ];
  }

  getTelemetry(t) {
    const bpm = Math.round(68 + 2 * Math.sin(t * 0.35));
    const atp = (3.42 + 0.08 * Math.sin(t * 0.5)).toFixed(2);
    return [
      `HR: ${bpm} BPM`,
      `ATP: ${atp} mM`,
      `GC: 54.5%`,
      `pH 7.38`,
    ];
  }

  drawScene(ctx, t) {
    this._drawDnaHelix(ctx, t);
    this._drawEukaryoticCell(ctx, t);
    this._drawMicroorganisms(ctx, t);
    this._drawAnatomicalWireframes(ctx, t);
  }

  _drawDnaHelix(ctx, t) {
    const cx = 200;
    const cy = 236;
    const height = 274;
    const radius = 50;
    const turns = 2.05;
    const grooveOffset = 2.42; // ~139 deg -> realistic B-DNA major & minor grooves
    const tiltZ = 0.13;
    const spin = t * 0.42;

    const N = this._dnaPairs.length;
    const strandA = [];
    const strandB = [];
    const rungs = [];

    for (let i = 0; i < N; i++) {
      const frac = i / (N - 1);
      const yLocal = (frac - 0.5) * height;
      const theta = frac * turns * Math.PI * 2 + spin;

      const ax = Math.cos(theta) * radius;
      const az = Math.sin(theta) * radius;
      const bx = Math.cos(theta + grooveOffset) * radius;
      const bz = Math.sin(theta + grooveOffset) * radius;

      const pa = project3D(ax, yLocal, az, 0.06, 0, tiltZ, cx, cy, 520, 440);
      const pb = project3D(bx, yLocal, bz, 0.06, 0, tiltZ, cx, cy, 520, 440);

      strandA.push(pa);
      strandB.push(pb);
      rungs.push({
        a: pa,
        b: pb,
        pair: this._dnaPairs[i],
        avgZ: (pa.z + pb.z) * 0.5,
        index: i,
      });
    }

    ctx.save();
    // Subtle central helical axis reference line
    const axisTop = project3D(0, -height * 0.54, 0, 0.06, 0, tiltZ, cx, cy, 520, 440);
    const axisBot = project3D(0, height * 0.54, 0, 0.06, 0, tiltZ, cx, cy, 520, 440);
    ctx.setLineDash([3, 5]);
    ctx.strokeStyle = hexToRgba(HOLO_PALETTE.cyan, 0.18);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(axisTop.x, axisTop.y);
    ctx.lineTo(axisBot.x, axisBot.y);
    ctx.stroke();
    ctx.setLineDash([]);

    // Sort rungs back-to-front for crisp 3D depth perception
    rungs.sort((u, v) => v.avgZ - u.avgZ);

    // Draw back rungs first, then backbones, then front rungs
    const drawRung = (r) => {
      const depth = Math.max(0.22, Math.min(1, 0.65 - r.avgZ / 160));
      const mx = (r.a.x + r.b.x) * 0.5;
      const my = (r.a.y + r.b.y) * 0.5;
      const isGC = r.pair[0] === 'G' || r.pair[0] === 'C';
      const colLeft = isGC ? '#39a6ff' : '#2ee8ff';
      const colRight = isGC ? '#30f0a4' : '#65f5d2';

      // Left half nucleotide
      ctx.strokeStyle = hexToRgba(colLeft, 0.35 + depth * 0.5);
      ctx.lineWidth = 1.2 + depth * 0.8;
      ctx.beginPath();
      ctx.moveTo(r.a.x, r.a.y);
      ctx.lineTo(mx, my);
      ctx.stroke();

      // Right half nucleotide
      ctx.strokeStyle = hexToRgba(colRight, 0.35 + depth * 0.5);
      ctx.beginPath();
      ctx.moveTo(mx, my);
      ctx.lineTo(r.b.x, r.b.y);
      ctx.stroke();

      // Hydrogen bond gap highlight
      ctx.fillStyle = hexToRgba('#e2fff8', 0.55 * depth);
      ctx.beginPath();
      ctx.arc(mx, my, 1.3 + depth * 0.7, 0, Math.PI * 2);
      ctx.fill();
    };

    for (const r of rungs) {
      if (r.avgZ >= 0) drawRung(r);
    }

    // Smooth sugar-phosphate backbone ribbons (high-res curve)
    const drawBackbone = (offsetAngle, colorHex) => {
      const steps = 88;
      this.strokeGlow(
        ctx,
        (c) => {
          for (let i = 0; i <= steps; i++) {
            const frac = i / steps;
            const yLocal = (frac - 0.5) * height;
            const theta = frac * turns * Math.PI * 2 + spin + offsetAngle;
            const p = project3D(
              Math.cos(theta) * radius,
              yLocal,
              Math.sin(theta) * radius,
              0.06, 0, tiltZ, cx, cy, 520, 440
            );
            if (i === 0) c.moveTo(p.x, p.y);
            else c.lineTo(p.x, p.y);
          }
        },
        colorHex,
        1.9,
        0.22,
        0.88
      );
    };

    drawBackbone(0, '#2ee8ff');
    drawBackbone(grooveOffset, this.accent);

    // Front rungs
    for (const r of rungs) {
      if (r.avgZ < 0) drawRung(r);
    }

    // Glowing phosphate nodes along both strands
    for (let i = 0; i < N; i++) {
      const pa = strandA[i];
      const pb = strandB[i];
      const da = Math.max(0.25, Math.min(1, 0.65 - pa.z / 160));
      const db = Math.max(0.25, Math.min(1, 0.65 - pb.z / 160));
      this.drawGlowNode(ctx, pa.x, pa.y, 4.5 + da * 4.5, 'cyan', 0.42 + da * 0.45);
      this.drawGlowNode(ctx, pb.x, pb.y, 4.5 + db * 4.5, 'accent', 0.42 + db * 0.45);
    }

    // Subtle biological annotation footer
    ctx.font = `400 9px ${FONT_MONO}`;
    ctx.fillStyle = hexToRgba('#b8f4ff', 0.72);
    ctx.fillText("5'—A·T·G·C·G·T·A·C—3'", 44, 434);
    ctx.fillStyle = hexToRgba(this.accent, 0.78);
    ctx.fillText('A═T (2 H-bonds)  G≡C (3 H-bonds)', 44, 454);

    ctx.textAlign = 'right';
    ctx.fillStyle = HOLO_PALETTE.hudTextDim;
    ctx.fillText('Ø 2.0 nm', 356, 434);
    ctx.restore();
  }

  _drawEukaryoticCell(ctx, t) {
    const cx = 544;
    const cy = 160;
    const rxBase = 104;
    const ryBase = 76;

    ctx.save();
    // 1. Gently undulating phospholipid bilayer membrane (outer + inner ring)
    const traceMembrane = (c, scale) => {
      const pts = 72;
      for (let i = 0; i <= pts; i++) {
        const a = (i / pts) * Math.PI * 2;
        const wobble =
          1 +
          0.032 * Math.sin(a * 3 + t * 0.55) +
          0.02 * Math.cos(a * 5 - t * 0.42);
        const x = cx + Math.cos(a) * rxBase * scale * wobble;
        const y = cy + Math.sin(a) * ryBase * scale * wobble;
        if (i === 0) c.moveTo(x, y);
        else c.lineTo(x, y);
      }
      c.closePath();
    };

    // Subtle cytoplasm interior fill
    ctx.beginPath();
    traceMembrane(ctx, 1.0);
    const cytoGrad = ctx.createRadialGradient(cx, cy, 10, cx, cy, 105);
    cytoGrad.addColorStop(0, hexToRgba(this.accent, 0.09));
    cytoGrad.addColorStop(0.7, hexToRgba(HOLO_PALETTE.cyan, 0.04));
    cytoGrad.addColorStop(1, hexToRgba(HOLO_PALETTE.blue, 0.015));
    ctx.fillStyle = cytoGrad;
    ctx.fill();

    // Outer bilayer contour
    this.strokeGlow(ctx, (c) => traceMembrane(c, 1.0), '#35e9ff', 1.4, 0.18, 0.85);
    // Inner bilayer contour
    ctx.beginPath();
    traceMembrane(ctx, 0.945);
    ctx.strokeStyle = hexToRgba(this.accent, 0.36);
    ctx.lineWidth = 0.9;
    ctx.stroke();

    // 2. Endoplasmic Reticulum (concentric folded cisternae hugging nucleus)
    const nucX = cx - 10 + Math.cos(t * 0.25) * 2.5;
    const nucY = cy - 4 + Math.sin(t * 0.3) * 2.0;

    ctx.strokeStyle = hexToRgba('#45d8ff', 0.42);
    ctx.lineWidth = 1.25;
    for (let layer = 0; layer < 3; layer++) {
      const rER = 34 + layer * 7.5;
      ctx.beginPath();
      const startA = -0.8 + layer * 0.15;
      const endA = 1.85 - layer * 0.1;
      for (let i = 0; i <= 28; i++) {
        const a = startA + (i / 28) * (endA - startA);
        const fold = Math.sin(i * 0.9 + t * 0.4 + layer) * 1.8;
        const x = nucX + Math.cos(a) * (rER + fold);
        const y = nucY + Math.sin(a) * (rER * 0.82 + fold);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }

    // 3. Nucleus, chromatin strands & glowing nucleolus
    ctx.beginPath();
    ctx.arc(nucX, nucY, 26, 0, Math.PI * 2);
    ctx.fillStyle = hexToRgba(HOLO_PALETTE.blue, 0.22);
    ctx.fill();

    // Nuclear envelope with pores (dashed)
    ctx.setLineDash([7, 3]);
    ctx.strokeStyle = hexToRgba(this.accent, 0.78);
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.setLineDash([]);

    // Delicate chromatin threads inside nucleus
    ctx.strokeStyle = hexToRgba('#94fff0', 0.32);
    ctx.lineWidth = 0.85;
    for (let ch = 0; ch < 3; ch++) {
      ctx.beginPath();
      for (let k = 0; k <= 16; k++) {
        const u = k / 16;
        const a = u * Math.PI * 2 + ch * 2.1 + t * 0.12;
        const rr = 8 + 12 * Math.sin(u * Math.PI * 2 + ch);
        const px = nucX + Math.cos(a) * rr * 0.75;
        const py = nucY + Math.sin(a) * rr * 0.75;
        if (k === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
    }

    // Nucleolus
    this.drawGlowNode(ctx, nucX + 4, nucY - 3, 15, 'accent', 0.88);

    // 4. Mitochondria with folded cristae
    for (const m of this._mitochondria) {
      const ma = m.angle + Math.sin(t * 0.22 + m.phase) * 0.14;
      const mx = cx + Math.cos(ma) * m.dist * 1.12;
      const my = cy + Math.sin(ma) * m.dist * 0.78;

      ctx.save();
      ctx.translate(mx, my);
      ctx.rotate(m.rot + Math.sin(t * 0.3 + m.phase) * 0.1);
      ctx.scale(m.scale, m.scale);

      // Outer bean capsule
      ctx.strokeStyle = hexToRgba(this.accent, 0.74);
      ctx.fillStyle = hexToRgba(this.accent, 0.12);
      ctx.lineWidth = 1.15;
      ctx.beginPath();
      ctx.ellipse(0, 0, 16, 7.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Inner folded cristae wave
      ctx.strokeStyle = hexToRgba('#a8ffdf', 0.65);
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      for (let k = -11; k <= 11; k += 2.2) {
        const yy = Math.sin(k * 1.1) * 4.2;
        if (k === -11) ctx.moveTo(k, yy);
        else ctx.lineTo(k, yy);
      }
      ctx.stroke();
      ctx.restore();
    }

    // 5. Transport vesicles gliding smoothly toward membrane
    for (let v = 0; v < 7; v++) {
      const u = ((t * 0.14 + v / 7) % 1);
      const va = v * 0.92 + 0.35;
      const vr = 30 + u * 54;
      const vx = cx + Math.cos(va) * vr * 1.15;
      const vy = cy + Math.sin(va) * vr * 0.78;
      const alpha = Math.sin(u * Math.PI);
      this.drawGlowNode(ctx, vx, vy, 5.5, v % 2 === 0 ? 'cyan' : 'accent', 0.7 * alpha);
    }

    // Micro callout labels placed cleanly in open margins
    ctx.font = `400 8px ${FONT_MONO}`;
    ctx.fillStyle = HOLO_PALETTE.hudTextDim;
    ctx.fillText('NUCLEUS · ER', 398, 76);
    ctx.fillText('MITOCHONDRION', 610, 274);
    ctx.fillText('LIPID BILAYER', 398, 274);
    ctx.restore();
  }

  _drawMicroorganisms(ctx, t) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(388, 318, 312, 152);
    ctx.clip();

    // 1. Ciliated Paramecium-like organism gently gliding on a slow figure-8
    const px = 468 + Math.sin(t * 0.28) * 32;
    const py = 392 + Math.sin(t * 0.56) * 14;
    const heading = Math.atan2(Math.cos(t * 0.56) * 14 * 0.56, Math.cos(t * 0.28) * 32 * 0.28);

    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(heading);

    // Slipper-shaped translucent body
    ctx.beginPath();
    ctx.ellipse(0, 0, 34, 14, 0, 0, Math.PI * 2);
    ctx.fillStyle = hexToRgba(this.accent, 0.1);
    ctx.fill();
    ctx.strokeStyle = hexToRgba('#45f0ff', 0.78);
    ctx.lineWidth = 1.25;
    ctx.stroke();

    // Metachronal waving cilia along perimeter
    ctx.strokeStyle = hexToRgba(this.accent, 0.52);
    ctx.lineWidth = 0.85;
    const ciliaN = 28;
    ctx.beginPath();
    for (let i = 0; i < ciliaN; i++) {
      const a = (i / ciliaN) * Math.PI * 2;
      const bx = Math.cos(a) * 34;
      const by = Math.sin(a) * 14;
      const nx = Math.cos(a);
      const ny = Math.sin(a);
      const wave = Math.sin(t * 4.2 - i * 0.6) * 3.2;
      ctx.moveTo(bx, by);
      ctx.lineTo(bx + nx * 6.5 - ny * wave, by + ny * 6.5 + nx * wave);
    }
    ctx.stroke();

    // Macronucleus & contractile vacuoles
    ctx.fillStyle = hexToRgba(this.accent, 0.32);
    ctx.beginPath();
    ctx.ellipse(-4, 0, 10, 5.5, 0.15, 0, Math.PI * 2);
    ctx.fill();
    this.drawGlowNode(ctx, 16, 1, 6, 'cyan', 0.72);
    this.drawGlowNode(ctx, -18, -2, 5, 'accent', 0.65);
    ctx.restore();

    // 2. Geometric Radial Diatom frustule rotating smoothly
    const dx = 612 + Math.cos(t * 0.22) * 10;
    const dy = 374 + Math.sin(t * 0.31) * 8;
    const dRot = t * 0.18;

    ctx.save();
    ctx.translate(dx, dy);
    ctx.rotate(dRot);
    const dR = 23;
    ctx.strokeStyle = hexToRgba('#49e8ff', 0.68);
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.arc(0, 0, dR, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, dR * 0.58, 0, Math.PI * 2);
    ctx.strokeStyle = hexToRgba(this.accent, 0.45);
    ctx.stroke();

    // Fine radial silica frustule ribs (12-fold symmetry)
    ctx.beginPath();
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * Math.PI * 2;
      ctx.moveTo(Math.cos(a) * 5, Math.sin(a) * 5);
      ctx.lineTo(Math.cos(a) * dR, Math.sin(a) * dR);
    }
    ctx.strokeStyle = hexToRgba('#8ff7ff', 0.34);
    ctx.lineWidth = 0.8;
    ctx.stroke();
    this.drawGlowNode(ctx, 0, 0, 8, 'cyan', 0.72);
    ctx.restore();

    // 3. Flagellated microorganism with traveling sinusoidal flagellum
    const fx = 594 + Math.sin(t * 0.34 + 1.5) * 26;
    const fy = 434 + Math.cos(t * 0.29) * 8;
    ctx.save();
    ctx.translate(fx, fy);
    ctx.rotate(Math.sin(t * 0.34 + 1.5) * 0.15);

    // Sinusoidal flagellum tail
    ctx.strokeStyle = hexToRgba(this.accent, 0.68);
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    for (let i = 0; i <= 20; i++) {
      const u = i / 20;
      const tx = -12 - u * 34;
      const ty = Math.sin(u * 9 - t * 4.5) * 5.2 * u;
      if (i === 0) ctx.moveTo(tx, ty);
      else ctx.lineTo(tx, ty);
    }
    ctx.stroke();

    // Elongated cell body
    ctx.fillStyle = hexToRgba('#2ee8ff', 0.16);
    ctx.strokeStyle = hexToRgba('#54f0ff', 0.8);
    ctx.lineWidth = 1.15;
    ctx.beginPath();
    ctx.ellipse(0, 0, 14, 5.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    this.drawGlowNode(ctx, 5, 0, 5.5, 'accent', 0.8);
    ctx.restore();

    // Subtle field-of-view scale bar
    ctx.strokeStyle = hexToRgba(HOLO_PALETTE.cyan, 0.5);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(648, 456); ctx.lineTo(688, 456);
    ctx.moveTo(648, 453); ctx.lineTo(648, 459);
    ctx.moveTo(688, 453); ctx.lineTo(688, 459);
    ctx.stroke();
    ctx.font = `400 8px ${FONT_MONO}`;
    ctx.fillStyle = HOLO_PALETTE.hudTextDim;
    ctx.fillText('50 µm', 654, 451);
    ctx.restore();
  }

  _drawAnatomicalWireframes(ctx, t) {
    // Upper half: Rotating 3D Cerebral Cortex Wireframe with propagating neural impulses
    const cx = 856;
    const cy = 152;
    const rx = 0.24;
    const ry = t * 0.26;
    const fov = 440;
    const dist = 360;

    ctx.save();
    // Project brain wireframe vertices
    const proj = this._brainNodes.map((n) => project3D(n.x, n.y, n.z, rx, ry, 0, cx, cy, fov, dist));

    // Draw wireframe edges with depth attenuation
    ctx.lineWidth = 0.85;
    for (let i = 0; i < this._brainEdges.length; i++) {
      const [ia, ib] = this._brainEdges[i];
      const pa = proj[ia];
      const pb = proj[ib];
      const depth = Math.max(0.15, Math.min(1, 0.62 - (pa.z + pb.z) * 0.5 / 130));
      ctx.strokeStyle = hexToRgba('#38e2ff', 0.14 + depth * 0.42);
      ctx.beginPath();
      ctx.moveTo(pa.x, pa.y);
      ctx.lineTo(pb.x, pb.y);
      ctx.stroke();
    }

    // Subtle neural pathways + smooth traveling action potential pulses
    for (let pIdx = 0; pIdx < this._synapses.length; pIdx++) {
      const path = this._synapses[pIdx];
      ctx.strokeStyle = hexToRgba(this.accent, 0.32);
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      for (let k = 0; k < path.length; k++) {
        const pt = proj[path[k]];
        if (k === 0) ctx.moveTo(pt.x, pt.y);
        else ctx.lineTo(pt.x, pt.y);
      }
      ctx.stroke();

      // Smooth traveling impulse along segments
      const progress = ((t * 0.42 + pIdx * 0.27) % 1) * (path.length - 1);
      const seg = Math.min(path.length - 2, Math.floor(progress));
      const frac = progress - seg;
      const p0 = proj[path[seg]];
      const p1 = proj[path[seg + 1]];
      const ix = p0.x + (p1.x - p0.x) * frac;
      const iy = p0.y + (p1.y - p0.y) * frac;
      this.drawGlowNode(ctx, ix, iy, 8.5, 'accent', 0.88);
    }

    ctx.font = `400 8.5px ${FONT_MONO}`;
    ctx.fillStyle = HOLO_PALETTE.hudTextDim;
    ctx.fillText('CEREBRAL CONNECTOME', 732, 240);

    // Divider
    ctx.strokeStyle = 'rgba(56, 214, 255, 0.14)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(726, 254);
    ctx.lineTo(986, 254);
    ctx.stroke();

    // Lower half: Subtle Anatomical Cardiac Chamber Wireframe + Continuous ECG Trace
    const hx = 856;
    const hy = 330;
    // Calm physiological pulse (~68 bpm = 1.13 Hz) with smooth systolic envelope
    const beatPhase = (t * 1.12) % 1;
    const systole = Math.exp(-Math.pow((beatPhase - 0.18) / 0.085, 2));
    const pulseScale = 1 + systole * 0.065;

    ctx.font = `500 8.5px ${FONT_MONO}`;
    ctx.fillStyle = HOLO_PALETTE.hudText;
    ctx.fillText('CARDIAC BIO-TELEMETRY', 732, 272);

    // Parametric anatomical heart wireframe loops (outer myocardium + septal chambers)
    ctx.save();
    ctx.translate(hx, hy);
    ctx.scale(pulseScale, pulseScale);

    for (let ring = 0; ring < 3; ring++) {
      const sc = 1 - ring * 0.24;
      ctx.beginPath();
      for (let i = 0; i <= 48; i++) {
        const a = (i / 48) * Math.PI * 2;
        // Sculpted anatomical cardiac contour (slightly asymmetric left ventricle apex)
        const sx = (16 * Math.pow(Math.sin(a), 3)) * 2.15 * sc + 3;
        const sy = -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) * 2.0 * sc - 2;
        if (i === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      }
      ctx.closePath();
      ctx.strokeStyle = hexToRgba(ring === 0 ? '#32eaff' : this.accent, 0.62 - ring * 0.14);
      ctx.lineWidth = ring === 0 ? 1.35 : 0.95;
      ctx.stroke();
    }

    // Internal vascular cross-strands
    ctx.strokeStyle = hexToRgba('#4deeff', 0.25);
    ctx.lineWidth = 0.85;
    ctx.beginPath();
    ctx.moveTo(0, -28); ctx.quadraticCurveTo(-4, 0, 5, 28);
    ctx.moveTo(-24, -6); ctx.quadraticCurveTo(0, -14, 24, -4);
    ctx.moveTo(-20, 10); ctx.quadraticCurveTo(2, 4, 20, 12);
    ctx.stroke();

    // SA/AV nodal glow
    this.drawGlowNode(ctx, -11, -12, 10 + systole * 4, 'accent', 0.72 + systole * 0.2);
    this.drawGlowNode(ctx, 2, 2, 8 + systole * 3, 'cyan', 0.62 + systole * 0.2);
    ctx.restore();

    // Smooth continuous ECG (P-QRS-T) waveform trace at bottom of right panel
    const ex = 732;
    const ey = 434;
    const ew = 248;

    const ecgVal = (u) => {
      // Periodic P-QRS-T complex
      const p = ((u * 2.2 - t * 0.62) % 1 + 1) % 1;
      const P = 4.2 * Math.exp(-Math.pow((p - 0.18) / 0.04, 2));
      const Q = -3.8 * Math.exp(-Math.pow((p - 0.30) / 0.015, 2));
      const R = 22.0 * Math.exp(-Math.pow((p - 0.335) / 0.016, 2));
      const S = -6.5 * Math.exp(-Math.pow((p - 0.37) / 0.018, 2));
      const T = 6.8 * Math.exp(-Math.pow((p - 0.56) / 0.055, 2));
      return P + Q + R + S + T;
    };

    ctx.strokeStyle = 'rgba(64, 218, 255, 0.16)';
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(ex, ey); ctx.lineTo(ex + ew, ey);
    ctx.stroke();

    this.strokeGlow(
      ctx,
      (c) => {
        for (let i = 0; i <= 110; i++) {
          const u = i / 110;
          const x = ex + u * ew;
          const y = ey - ecgVal(u);
          if (i === 0) c.moveTo(x, y);
          else c.lineTo(x, y);
        }
      },
      this.accent,
      1.3,
      0.2,
      0.92
    );

    ctx.font = `400 8.5px ${FONT_MONO}`;
    ctx.fillStyle = HOLO_PALETTE.hudTextDim;
    ctx.fillText('LEAD II · SINUS RHYTHM', 732, 460);
    ctx.restore();
  }
}

export function createBiologyDisplay(options = {}) {
  return new BiologyDisplay(options);
}
