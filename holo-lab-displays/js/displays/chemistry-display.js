import {
  HoloDisplayBase,
  HOLO_PALETTE,
  FONT_MONO,
  FONT_MATH,
  hexToRgba,
  project3D,
} from '../holo-core.js';

/**
 * Chemistry Holographic Display (1024 x 512)
 * Visualizes:
 * - Rotating 3D Caffeine (C8H10N4O2) molecular structure with single/double covalent bonds
 * - Quantum Atomic Model (Carbon 1s² 2s² 2p² hybrid orbitals + tilted 3D electron shells)
 * - Catalyzed vs. uncatalyzed chemical reaction energy coordinate (Ea & ΔH)
 * - Continuous synthesis bond-cleavage/formation reaction (2 H2 + O2 -> 2 H2O) & valence matrix
 */
export class ChemistryDisplay extends HoloDisplayBase {
  constructor(options = {}) {
    super(
      {
        id: 'chemistry',
        code: 'CHM-04 // MOLECULAR & QUANTUM CHEMISTRY',
        accent: '#ff6ca8',
        accentSecondary: '#f5b856',
        zones: [
          { x: 28, y: 36, w: 344, h: 438, label: '3D MOLECULAR STRUCTURE', code: 'C₈H₁₀N₄O₂' },
          { x: 386, y: 36, w: 316, h: 252, label: 'QUANTUM ATOMIC ORBITALS', code: '1s² 2s² 2p²' },
          { x: 386, y: 300, w: 316, h: 174, label: 'REACTION ENERGY PROFILE', code: 'KINETICS.ΔG' },
          { x: 716, y: 36, w: 280, h: 438, label: 'COVALENT BOND SYNTHESIS', code: '2H₂ + O₂ → 2H₂O' },
        ],
      },
      options
    );
  }

  initScene() {
    // 3D Caffeine molecule (purine core: fused 6-ring + 5-ring, carbonyl oxygens, methyl carbons & H's)
    // Coordinates in Angstroms scaled by ~26 for clean 3D perspective display
    const S = 26;
    this._atoms = [
      // 6-membered pyrimidinedione ring
      { id: 0, el: 'N', x: -1.32 * S, y: -0.68 * S, z: 0.04 * S }, // N1
      { id: 1, el: 'C', x: -1.28 * S, y: 0.72 * S, z: -0.04 * S }, // C2
      { id: 2, el: 'N', x: -0.05 * S, y: 1.38 * S, z: -0.06 * S }, // N3
      { id: 3, el: 'C', x: 1.12 * S, y: 0.64 * S, z: 0.01 * S },   // C4
      { id: 4, el: 'C', x: 1.06 * S, y: -0.76 * S, z: 0.08 * S },  // C5
      { id: 5, el: 'C', x: -0.18 * S, y: -1.46 * S, z: 0.10 * S }, // C6
      // 5-membered imidazole ring fused at C4-C5
      { id: 6, el: 'N', x: 2.38 * S, y: -1.16 * S, z: 0.14 * S },  // N7
      { id: 7, el: 'C', x: 3.16 * S, y: -0.04 * S, z: 0.11 * S },  // C8
      { id: 8, el: 'N', x: 2.46 * S, y: 1.06 * S, z: 0.02 * S },   // N9
      // Carbonyl oxygens (=O)
      { id: 9, el: 'O', x: -2.32 * S, y: 1.38 * S, z: -0.10 * S },  // O on C2
      { id: 10, el: 'O', x: -0.26 * S, y: -2.68 * S, z: 0.18 * S }, // O on C6
      // Methyl carbons on N1, N3, N7
      { id: 11, el: 'C', x: -2.62 * S, y: -1.36 * S, z: 0.06 * S }, // CH3 on N1
      { id: 12, el: 'C', x: -0.04 * S, y: 2.84 * S, z: -0.15 * S }, // CH3 on N3
      { id: 13, el: 'C', x: 2.88 * S, y: -2.52 * S, z: 0.24 * S },  // CH3 on N7
      // Representative out-of-plane hydrogens (tetrahedral sp3 accents)
      { id: 14, el: 'H', x: 4.22 * S, y: -0.04 * S, z: 0.14 * S },  // H on C8
      { id: 15, el: 'H', x: -3.25 * S, y: -0.95 * S, z: 0.85 * S },
      { id: 16, el: 'H', x: -3.12 * S, y: -1.16 * S, z: -0.88 * S },
      { id: 17, el: 'H', x: -0.92 * S, y: 3.25 * S, z: 0.35 * S },
      { id: 18, el: 'H', x: 0.84 * S, y: 3.22 * S, z: 0.34 * S },
      { id: 19, el: 'H', x: 3.74 * S, y: -2.62 * S, z: 0.88 * S },
      { id: 20, el: 'H', x: 3.12 * S, y: -2.92 * S, z: -0.74 * S },
    ];

    // Recenter molecule around geometric centroid
    let mx = 0, my = 0, mz = 0;
    for (const a of this._atoms) { mx += a.x; my += a.y; mz += a.z; }
    mx /= this._atoms.length; my /= this._atoms.length; mz /= this._atoms.length;
    for (const a of this._atoms) { a.x -= mx; a.y -= my; a.z -= mz; }

    // Covalent bonds: [atomA, atomB, order (1 = single, 2 = double)]
    this._bonds = [
      [0, 1, 1], [1, 2, 1], [2, 3, 1], [3, 4, 2], [4, 5, 1], [5, 0, 1],
      [4, 6, 1], [6, 7, 1], [7, 8, 2], [8, 3, 1],
      [1, 9, 2], [5, 10, 2],
      [0, 11, 1], [2, 12, 1], [6, 13, 1],
      [7, 14, 1],
      [11, 15, 1], [11, 16, 1],
      [12, 17, 1], [12, 18, 1],
      [13, 19, 1], [13, 20, 1],
    ];

    // Atomic orbital electron shells (Carbon-6: 2 inner 1s, 4 outer 2s/2p)
    this._shells = [
      { rx: 32, ry: 14, tilt: 0.35, speed: 1.05, electrons: [0, Math.PI], color: '#38efff', sprite: 'cyan' },
      { rx: 64, ry: 25, tilt: -0.42, speed: 0.62, electrons: [0.6, 0.6 + Math.PI], color: '#45a8ff', sprite: 'blue' },
      { rx: 64, ry: 25, tilt: 0.85, speed: -0.54, electrons: [1.4, 1.4 + Math.PI], color: '#ff6ca8', sprite: 'accent' },
    ];

    // Nucleus cluster offsets (protons & neutrons)
    this._nucleons = [
      { x: -3.5, y: -2.5, z: 2.0, p: true },
      { x: 3.5, y: -1.8, z: -2.2, p: false },
      { x: -1.2, y: 3.8, z: -1.8, p: true },
      { x: 2.2, y: 2.8, z: 2.6, p: false },
      { x: 0.0, y: -0.2, z: -3.5, p: true },
      { x: -2.6, y: 0.8, z: 3.2, p: false },
    ];
  }

  getTelemetry(t) {
    const temp = (298.15 + 1.2 * Math.sin(t * 0.3)).toFixed(2);
    const rate = (1.84 + 0.06 * Math.cos(t * 0.45)).toFixed(2);
    return [
      `T: ${temp} K`,
      `k: ${rate}×10⁻³ s⁻¹`,
      `ΔH°: −571.6 kJ`,
      `1.00 atm`,
    ];
  }

  drawScene(ctx, t) {
    this._drawCaffeine3D(ctx, t);
    this._drawAtomicModel(ctx, t);
    this._drawReactionEnergy(ctx, t);
    this._drawSynthesisReaction(ctx, t);
  }

  _atomStyle(el) {
    switch (el) {
      case 'O': return { color: this.accent, sprite: 'accent', radius: 9.2 };
      case 'N': return { color: this.accentSecondary, sprite: 'accent2', radius: 8.6 };
      case 'H': return { color: '#cff7ff', sprite: 'ice', radius: 5.2 };
      default:  return { color: '#2ee8ff', sprite: 'cyan', radius: 8.2 }; // Carbon
    }
  }

  _drawCaffeine3D(ctx, t) {
    const cx = 200;
    const cy = 224;
    const rx = 0.38 + Math.sin(t * 0.23) * 0.22;
    const ry = t * 0.32;
    const rz = Math.sin(t * 0.17) * 0.12;
    const fov = 460;
    const dist = 410;

    // Project all atoms
    const proj = this._atoms.map((a) => {
      const p = project3D(a.x, a.y, a.z, rx, ry, rz, cx, cy, fov, dist);
      return { ...a, px: p.x, py: p.y, pz: p.z, scale: p.scale };
    });

    // Build unified depth-sorted draw queue (bonds + atoms)
    const items = [];
    for (const [ia, ib, order] of this._bonds) {
      const a = proj[ia];
      const b = proj[ib];
      items.push({
        type: 'bond',
        a,
        b,
        order,
        z: (a.pz + b.pz) * 0.5,
      });
    }
    for (const a of proj) {
      items.push({ type: 'atom', atom: a, z: a.pz });
    }
    items.sort((u, v) => v.z - u.z);

    ctx.save();
    // Subtle holographic containment reticle behind molecule
    ctx.strokeStyle = hexToRgba(HOLO_PALETTE.cyan, 0.12);
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.arc(cx, cy, 126, 0, Math.PI * 2);
    ctx.stroke();

    ctx.setLineDash([4, 6]);
    ctx.strokeStyle = hexToRgba(this.accent, 0.16);
    ctx.beginPath();
    ctx.arc(cx, cy, 114, t * 0.15, t * 0.15 + Math.PI * 1.4);
    ctx.stroke();
    ctx.setLineDash([]);

    for (const item of items) {
      if (item.type === 'bond') {
        const { a, b, order } = item;
        const depth = Math.max(0.22, Math.min(1, 0.65 - item.z / 210));
        const dx = b.px - a.px;
        const dy = b.py - a.py;
        const len = Math.hypot(dx, dy) || 1;
        const nx = -dy / len;
        const ny = dx / len;

        const isCarbonyl = a.el === 'O' || b.el === 'O';
        const bondColor = isCarbonyl ? this.accent : '#3ceeff';

        if (order === 2) {
          const off = 2.8 * ((a.scale + b.scale) * 0.5);
          ctx.strokeStyle = hexToRgba(bondColor, 0.28 + depth * 0.55);
          ctx.lineWidth = 1.45;
          ctx.beginPath();
          ctx.moveTo(a.px + nx * off, a.py + ny * off);
          ctx.lineTo(b.px + nx * off, b.py + ny * off);
          ctx.moveTo(a.px - nx * off, a.py - ny * off);
          ctx.lineTo(b.px - nx * off, b.py - ny * off);
          ctx.stroke();
        } else {
          ctx.strokeStyle = hexToRgba(bondColor, 0.24 + depth * 0.5);
          ctx.lineWidth = 1.65;
          ctx.beginPath();
          ctx.moveTo(a.px, a.py);
          ctx.lineTo(b.px, b.py);
          ctx.stroke();
        }
      } else {
        const a = item.atom;
        const style = this._atomStyle(a.el);
        const depth = Math.max(0.28, Math.min(1, 0.68 - a.pz / 210));
        const r = style.radius * a.scale;

        this.drawGlowNode(ctx, a.px, a.py, r * 2.0, style.sprite, 0.45 + depth * 0.45);

        // Crisp translucent holographic sphere core
        ctx.fillStyle = hexToRgba(style.color, 0.22 + depth * 0.35);
        ctx.strokeStyle = hexToRgba(style.color, 0.5 + depth * 0.45);
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.arc(a.px, a.py, r * 0.68, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Crisp element symbol on heavy atoms (C, N, O)
        if (a.el !== 'H' && depth > 0.42) {
          ctx.font = `600 8px ${FONT_MONO}`;
          ctx.fillStyle = hexToRgba('#ffffff', 0.88 * depth);
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(a.el, a.px, a.py + 0.5);
        }
      }
    }

    // Legend & molecular parameters footer
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.font = `500 9px ${FONT_MONO}`;
    ctx.fillStyle = hexToRgba('#2ee8ff', 0.85);
    ctx.fillText('● C', 44, 434);
    ctx.fillStyle = hexToRgba(this.accentSecondary, 0.85);
    ctx.fillText('● N', 80, 434);
    ctx.fillStyle = hexToRgba(this.accent, 0.88);
    ctx.fillText('● O', 116, 434);
    ctx.fillStyle = hexToRgba('#cff7ff', 0.78);
    ctx.fillText('● H', 152, 434);

    ctx.font = `400 8.5px ${FONT_MONO}`;
    ctx.fillStyle = HOLO_PALETTE.hudTextDim;
    ctx.fillText('CAFFEINE · 194.19 g/mol · PURINE CORE', 44, 454);
    ctx.restore();
  }

  _drawAtomicModel(ctx, t) {
    const cx = 544;
    const cy = 156;

    ctx.save();
    // 1. Subtle 2p dumbbell quantum probability cloud lobes (px, py)
    const lobeRot = t * 0.14;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(lobeRot);
    for (let axis = 0; axis < 2; axis++) {
      const a0 = axis * (Math.PI * 0.5);
      const col = axis === 0 ? HOLO_PALETTE.cyan : this.accent;
      for (const dir of [-1, 1]) {
        const lx = Math.cos(a0) * dir * 34;
        const ly = Math.sin(a0) * dir * 34;
        const grad = ctx.createRadialGradient(lx, ly, 2, lx, ly, 36);
        grad.addColorStop(0, hexToRgba(col, 0.17));
        grad.addColorStop(0.65, hexToRgba(col, 0.05));
        grad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.ellipse(lx, ly, axis === 0 ? 34 : 18, axis === 0 ? 18 : 34, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();

    // 2. Elliptical electron shell orbits & electrons
    const electrons = [];
    for (let sIdx = 0; sIdx < this._shells.length; sIdx++) {
      const sh = this._shells[sIdx];
      const tilt = sh.tilt + Math.sin(t * 0.18 + sIdx) * 0.05;
      const cosT = Math.cos(tilt);
      const sinT = Math.sin(tilt);

      // Draw orbit path
      ctx.beginPath();
      for (let i = 0; i <= 56; i++) {
        const a = (i / 56) * Math.PI * 2;
        const lx = Math.cos(a) * sh.rx;
        const ly = Math.sin(a) * sh.ry;
        const px = cx + lx * cosT - ly * sinT;
        const py = cy + lx * sinT + ly * cosT;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.strokeStyle = hexToRgba(sh.color, 0.34);
      ctx.lineWidth = 1.05;
      ctx.stroke();

      // Electrons along this shell
      for (const offset of sh.electrons) {
        const a = t * sh.speed + offset;
        const lx = Math.cos(a) * sh.rx;
        const ly = Math.sin(a) * sh.ry;
        const ex = cx + lx * cosT - ly * sinT;
        const ey = cy + lx * sinT + ly * cosT;
        const ez = Math.sin(a); // pseudo-depth
        electrons.push({ x: ex, y: ey, z: ez, sh, a, cosT, sinT });
      }
    }

    // Back electrons
    for (const e of electrons) {
      if (e.z < 0) this.drawGlowNode(ctx, e.x, e.y, 7.5, e.sh.sprite, 0.55);
    }

    // 3. Tumbling multi-nucleon nucleus
    const nProj = this._nucleons.map((n) => ({
      ...n,
      ...project3D(n.x, n.y, n.z, t * 0.5, t * 0.7, 0, cx, cy, 240, 180),
    }));
    nProj.sort((u, v) => v.z - u.z);
    this.drawGlowNode(ctx, cx, cy, 24, 'cyan', 0.55);
    for (const n of nProj) {
      this.drawGlowNode(ctx, n.x, n.y, 6.2, n.p ? 'accent' : 'cyan', 0.85);
    }

    // Front electrons with short luminous arc trails
    for (const e of electrons) {
      if (e.z >= 0) {
        ctx.beginPath();
        for (let k = 0; k <= 10; k++) {
          const at = e.a - (k / 10) * 0.45 * Math.sign(e.sh.speed);
          const lx = Math.cos(at) * e.sh.rx;
          const ly = Math.sin(at) * e.sh.ry;
          const px = cx + lx * e.cosT - ly * e.sinT;
          const py = cy + lx * e.sinT + ly * e.cosT;
          if (k === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.strokeStyle = hexToRgba(e.sh.color, 0.65);
        ctx.lineWidth = 1.4;
        ctx.stroke();

        this.drawGlowNode(ctx, e.x, e.y, 9.5, e.sh.sprite, 0.95);
      }
    }

    // Quantum number annotations
    ctx.font = `400 8.5px ${FONT_MONO}`;
    ctx.fillStyle = HOLO_PALETTE.hudTextDim;
    ctx.fillText('Z = 6 (CARBON) · n=2, l=1', 400, 274);
    ctx.textAlign = 'right';
    ctx.fillStyle = hexToRgba(this.accent, 0.76);
    ctx.fillText('Ψₙₗₘ(r,θ,φ)', 688, 274);
    ctx.restore();
  }

  _drawReactionEnergy(ctx, t) {
    const x0 = 408;
    const y0 = 446;
    const w = 274;
    const h = 108;

    ctx.save();
    // Axes (Potential Energy E vs Reaction Coordinate ξ)
    ctx.strokeStyle = 'rgba(64, 218, 255, 0.34)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x0, y0 - h); ctx.lineTo(x0, y0); ctx.lineTo(x0 + w, y0);
    ctx.stroke();

    // Smooth energy curve evaluator: Reactants -> Activation Barrier -> Lower Products
    const energyAt = (u, barrierHeight) => {
      // Smooth step from 0.42 (reactants) down to 0.16 (products) + Gaussian activation peak at u=0.48
      const sigmoid = 1 / (1 + Math.exp(-(u - 0.5) * 11));
      const base = 0.44 * (1 - sigmoid) + 0.16 * sigmoid;
      const peak = barrierHeight * Math.exp(-Math.pow((u - 0.47) / 0.145, 2));
      return base + peak;
    };

    // Uncatalyzed curve (dashed higher activation energy)
    ctx.setLineDash([4, 3]);
    ctx.strokeStyle = hexToRgba('#4ea4ff', 0.45);
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    for (let i = 0; i <= 72; i++) {
      const u = i / 72;
      const px = x0 + u * w;
      const py = y0 - energyAt(u, 0.56) * h;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
    ctx.setLineDash([]);

    // Catalyzed pathway (glowing curve, lower Ea)
    this.strokeGlow(
      ctx,
      (c) => {
        for (let i = 0; i <= 72; i++) {
          const u = i / 72;
          const px = x0 + u * w;
          const py = y0 - energyAt(u, 0.32) * h;
          if (i === 0) c.moveTo(px, py);
          else c.lineTo(px, py);
        }
      },
      '#30eaff',
      1.4,
      0.2,
      0.92
    );

    // Subtle reference plateaus & enthalpy ΔH indicator
    const yReact = y0 - 0.44 * h;
    const yProd = y0 - 0.16 * h;
    ctx.setLineDash([2, 3]);
    ctx.strokeStyle = hexToRgba(this.accent, 0.32);
    ctx.lineWidth = 0.85;
    ctx.beginPath();
    ctx.moveTo(x0, yReact); ctx.lineTo(x0 + w * 0.85, yReact);
    ctx.moveTo(x0 + w * 0.65, yProd); ctx.lineTo(x0 + w, yProd);
    ctx.stroke();
    ctx.setLineDash([]);

    // ΔH vertical indicator arrow
    const hx = x0 + w * 0.82;
    ctx.strokeStyle = hexToRgba(this.accentSecondary, 0.72);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(hx, yReact);
    ctx.lineTo(hx, yProd);
    ctx.stroke();

    // Animated reaction progress marker synchronized with synthesis panel
    const cycle = (t * 0.14) % 1;
    const uProg = 0.08 + cycle * 0.84;
    const mx = x0 + uProg * w;
    const my = y0 - energyAt(uProg, 0.32) * h;
    const nearTS = Math.exp(-Math.pow((uProg - 0.47) / 0.12, 2));
    this.drawGlowNode(ctx, mx, my, 8.5 + nearTS * 4.5, nearTS > 0.45 ? 'accent' : 'cyan', 0.94);

    // Crisp labels
    ctx.font = `400 8px ${FONT_MONO}`;
    ctx.fillStyle = HOLO_PALETTE.hudTextDim;
    ctx.fillText('E', x0 - 11, y0 - h + 6);
    ctx.fillText('ξ (REACTION COORD)', x0 + w - 96, y0 + 13);
    ctx.fillStyle = hexToRgba('#80e8ff', 0.8);
    ctx.fillText('Eₐ', x0 + w * 0.50, y0 - 0.90 * h);
    ctx.fillStyle = hexToRgba(this.accent, 0.88);
    ctx.fillText('[TS]‡', x0 + w * 0.41, y0 - 0.73 * h);
    ctx.fillStyle = hexToRgba(this.accentSecondary, 0.85);
    ctx.fillText('ΔH < 0', hx + 5, (yReact + yProd) * 0.5 + 3);
    ctx.restore();
  }

  _drawSynthesisReaction(ctx, t) {
    // Smooth continuous bond-rearrangement animation: 2 H2 + O2 -> 2 H2O (104.5° bent geometry)
    const cx = 856;
    const cy = 192;
    const cycle = (t * 0.14) % 1; // synchronized with energy profile!

    // Smooth easing helper
    const smoothstep = (e0, e1, x) => {
      const u = Math.max(0, Math.min(1, (x - e0) / (e1 - e0)));
      return u * u * (3 - 2 * u);
    };

    // Reactants approach (0..0.38) -> Transition complex (0.38..0.62) -> Products separate (0.62..0.90) -> Gentle fade/reset (0.90..1.0)
    const approach = smoothstep(0.05, 0.42, cycle);
    const bondShift = smoothstep(0.36, 0.64, cycle);
    const depart = smoothstep(0.60, 0.90, cycle);
    const loopFade = cycle > 0.92 ? 1 - (cycle - 0.92) / 0.08 : cycle < 0.06 ? cycle / 0.06 : 1;

    // Oxygen atom positions: start bonded together vertically near center, then split into two H2O centers
    const oSep = 15 + bondShift * 26 + depart * 30;
    const o1 = { x: cx, y: cy - oSep };
    const o2 = { x: cx, y: cy + oSep };

    // Four Hydrogen atoms: start as left H2 pair and right H2 pair, then re-bind at 104.5° to O1 & O2
    const halfAngle = (104.5 * 0.5 * Math.PI) / 180; // 52.25 deg
    const ohLen = 30;

    // Initial positions (left H2 and right H2)
    const hStart = [
      { x: cx - 82, y: cy - 15 }, // H1 (top-left)
      { x: cx - 82, y: cy + 15 }, // H2 (bot-left)
      { x: cx + 82, y: cy - 15 }, // H3 (top-right)
      { x: cx + 82, y: cy + 15 }, // H4 (bot-right)
    ];

    // Target bent H2O positions around o1 (top) and o2 (bottom)
    const hEnd = [
      { x: o1.x - Math.sin(halfAngle) * ohLen, y: o1.y - Math.cos(halfAngle) * ohLen * 0.65 },
      { x: o2.x - Math.sin(halfAngle) * ohLen, y: o2.y + Math.cos(halfAngle) * ohLen * 0.65 },
      { x: o1.x + Math.sin(halfAngle) * ohLen, y: o1.y - Math.cos(halfAngle) * ohLen * 0.65 },
      { x: o2.x + Math.sin(halfAngle) * ohLen, y: o2.y + Math.cos(halfAngle) * ohLen * 0.65 },
    ];

    // Interpolate hydrogen positions smoothly through activated complex
    const hs = hStart.map((st, i) => {
      const en = hEnd[i];
      const midX = cx + (i < 2 ? -32 : 32);
      const midY = cy + (i % 2 === 0 ? -24 : 24);
      const x1 = st.x + (midX - st.x) * approach;
      const y1 = st.y + (midY - st.y) * approach;
      return {
        x: x1 + (en.x - x1) * bondShift,
        y: y1 + (en.y - y1) * bondShift,
      };
    });

    ctx.save();
    ctx.globalAlpha = Math.max(0.05, loopFade);

    // Subtle activated complex energy halo at transition state
    const tsIntensity = Math.exp(-Math.pow((cycle - 0.48) / 0.12, 2));
    if (tsIntensity > 0.05) {
      const grad = ctx.createRadialGradient(cx, cy, 4, cx, cy, 88);
      grad.addColorStop(0, hexToRgba(this.accent, 0.22 * tsIntensity));
      grad.addColorStop(0.6, hexToRgba(this.accentSecondary, 0.08 * tsIntensity));
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, 88, 0, Math.PI * 2);
      ctx.fill();
    }

    // Breaking bonds: O=O double bond & H-H single bonds
    const oldAlpha = Math.max(0, 1 - bondShift * 1.15);
    if (oldAlpha > 0.04) {
      ctx.strokeStyle = hexToRgba(this.accent, 0.72 * oldAlpha);
      ctx.lineWidth = 1.5;
      if (bondShift > 0.15) ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.moveTo(o1.x - 3, o1.y); ctx.lineTo(o2.x - 3, o2.y);
      ctx.moveTo(o1.x + 3, o1.y); ctx.lineTo(o2.x + 3, o2.y);
      ctx.stroke();

      ctx.strokeStyle = hexToRgba('#54efff', 0.72 * oldAlpha);
      ctx.beginPath();
      ctx.moveTo(hs[0].x, hs[0].y); ctx.lineTo(hs[1].x, hs[1].y);
      ctx.moveTo(hs[2].x, hs[2].y); ctx.lineTo(hs[3].x, hs[3].y);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Forming bonds: O-H covalent bonds
    const newAlpha = Math.max(0, (bondShift - 0.08) / 0.92);
    if (newAlpha > 0.04) {
      ctx.strokeStyle = hexToRgba('#3cf0ff', 0.85 * newAlpha);
      ctx.lineWidth = 1.8;
      if (bondShift < 0.72) ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.moveTo(o1.x, o1.y); ctx.lineTo(hs[0].x, hs[0].y);
      ctx.moveTo(o1.x, o1.y); ctx.lineTo(hs[2].x, hs[2].y);
      ctx.moveTo(o2.x, o2.y); ctx.lineTo(hs[1].x, hs[1].y);
      ctx.moveTo(o2.x, o2.y); ctx.lineTo(hs[3].x, hs[3].y);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Draw Oxygen atoms
    for (const o of [o1, o2]) {
      this.drawGlowNode(ctx, o.x, o.y, 20, 'accent', 0.9 * loopFade);
      ctx.fillStyle = hexToRgba(this.accent, 0.4);
      ctx.strokeStyle = hexToRgba('#ffc2dc', 0.88);
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(o.x, o.y, 9.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.font = `600 9px ${FONT_MONO}`;
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('O', o.x, o.y + 0.5);
    }

    // Draw Hydrogen atoms
    for (const h of hs) {
      this.drawGlowNode(ctx, h.x, h.y, 12, 'cyan', 0.85 * loopFade);
      ctx.fillStyle = hexToRgba('#32eaff', 0.32);
      ctx.strokeStyle = hexToRgba('#c4faff', 0.85);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(h.x, h.y, 6.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.font = `600 7.5px ${FONT_MONO}`;
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('H', h.x, h.y + 0.5);
    }

    // Reaction phase label
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.font = `400 8.5px ${FONT_MONO}`;
    const phaseLabel =
      cycle < 0.34 ? 'STAGE 1 · REACTANT APPROACH' :
      cycle < 0.64 ? 'STAGE 2 · ACTIVATED COMPLEX [TS]‡' :
      'STAGE 3 · H₂O FORMATION (104.5°)';
    ctx.fillStyle = cycle >= 0.34 && cycle < 0.64 ? hexToRgba(this.accent, 0.88) : HOLO_PALETTE.hudText;
    ctx.fillText(phaseLabel, cx, 306);
    ctx.restore();

    // Divider
    ctx.save();
    ctx.strokeStyle = 'rgba(56, 214, 255, 0.14)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(726, 324);
    ctx.lineTo(986, 324);
    ctx.stroke();

    // Lower section: Mini Periodic Valence Cards (H, C, N, O) + Equation
    ctx.font = `500 8.5px ${FONT_MONO}`;
    ctx.fillStyle = HOLO_PALETTE.hudText;
    ctx.fillText('VALENCE ELEMENT MATRIX', 732, 344);

    const elements = [
      { z: '1', sym: 'H', mass: '1.008', en: '2.20', col: '#7ff3ff' },
      { z: '6', sym: 'C', mass: '12.01', en: '2.55', col: '#2ee8ff' },
      { z: '7', sym: 'N', mass: '14.01', en: '3.04', col: this.accentSecondary },
      { z: '8', sym: 'O', mass: '16.00', en: '3.44', col: this.accent },
    ];

    const cardW = 58;
    const cardH = 60;
    const gap = 6;
    const startX = 731;
    const startY = 356;

    for (let i = 0; i < elements.length; i++) {
      const el = elements[i];
      const bx = startX + i * (cardW + gap);
      const by = startY;
      ctx.fillStyle = hexToRgba(el.col, 0.08);
      ctx.strokeStyle = hexToRgba(el.col, 0.42);
      ctx.lineWidth = 1;
      ctx.strokeRect(bx + 0.5, by + 0.5, cardW, cardH);
      ctx.fillRect(bx + 0.5, by + 0.5, cardW, cardH);

      ctx.textAlign = 'left';
      ctx.font = `500 8px ${FONT_MONO}`;
      ctx.fillStyle = HOLO_PALETTE.hudTextDim;
      ctx.fillText(el.z, bx + 5, by + 12);

      ctx.textAlign = 'right';
      ctx.font = `400 7.5px ${FONT_MONO}`;
      ctx.fillText(el.en, bx + cardW - 5, by + 12);

      ctx.textAlign = 'center';
      ctx.font = `600 18px ${FONT_MONO}`;
      ctx.fillStyle = hexToRgba(el.col, 0.92);
      ctx.fillText(el.sym, bx + cardW * 0.5, by + 38);

      ctx.font = `400 7.5px ${FONT_MONO}`;
      ctx.fillStyle = HOLO_PALETTE.hudTextDim;
      ctx.fillText(el.mass, bx + cardW * 0.5, by + 53);
      ctx.textAlign = 'left';
    }

    // Chemical equation footer
    ctx.font = `italic 12px ${FONT_MATH}`;
    ctx.fillStyle = hexToRgba('#b8f4ff', 0.8);
    ctx.fillText('2 H₂(g) + O₂(g) → 2 H₂O(g)', 732, 444);
    ctx.font = `400 8.5px ${FONT_MONO}`;
    ctx.fillStyle = hexToRgba(this.accent, 0.78);
    ctx.fillText('ΔG° = −457.2 kJ/mol  ·  SPONTANEOUS', 732, 460);
    ctx.restore();
  }
}

export function createChemistryDisplay(options = {}) {
  return new ChemistryDisplay(options);
}
