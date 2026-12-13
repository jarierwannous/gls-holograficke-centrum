import {
  HoloDisplayBase,
  HOLO_PALETTE,
  FONT_MONO,
  FONT_MATH,
  hexToRgba,
  project3D,
} from '../holo-core.js';

/**
 * Solve Kepler's Equation M = E - e*sin(E) via Newton-Raphson iterations.
 */
function solveKepler(M, e) {
  let E = M;
  for (let i = 0; i < 4; i++) {
    E -= (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E));
  }
  return E;
}

/**
 * Physics Holographic Display (1024 x 512)
 * Visualizes:
 * - 3D Keplerian orbital mechanics with gravity well & velocity/force vectors
 * - Electromagnetic dipole field lines & animated flux flow
 * - Charged particle trajectories in a Lorentz magnetic field chamber
 * - 3D coupled transverse electromagnetic wave (E/B) & harmonic wave packet
 */
export class PhysicsDisplay extends HoloDisplayBase {
  constructor(options = {}) {
    super(
      {
        id: 'physics',
        code: 'PHY-01 // THEORETICAL & APPLIED PHYSICS',
        accent: '#8f7cff',
        accentSecondary: '#3df2ff',
        zones: [
          { x: 28, y: 36, w: 344, h: 438, label: 'ORBITAL MECHANICS', code: 'KEPLER.3D' },
          { x: 386, y: 36, w: 316, h: 252, label: 'ELECTROMAGNETIC DIPOLE', code: 'MAXWELL.EM' },
          { x: 386, y: 300, w: 316, h: 174, label: 'LORENTZ PARTICLE CHAMBER', code: 'B-FIELD ⊗' },
          { x: 716, y: 36, w: 280, h: 438, label: 'EM WAVE & HARMONIC FIELD', code: 'WAVE.Ψ(x,t)' },
        ],
      },
      options
    );
  }

  initScene() {
    // Orbital parameters (semi-major axis a, eccentricity e, inclination, angular speed, hue)
    this._orbits = [
      { a: 62, e: 0.14, inc: 0.18, node: 0.2, speed: 0.62, phase: 0.4, color: '#3df2ff', sprite: 'cyan', r: 10 },
      { a: 102, e: 0.28, inc: -0.22, node: 1.1, speed: 0.34, phase: 2.3, color: '#8f7cff', sprite: 'accent', r: 13 },
      { a: 138, e: 0.22, inc: 0.12, node: 2.4, speed: 0.21, phase: 4.5, color: '#4ea2ff', sprite: 'blue', r: 11 },
    ];

    // Precompute Lorentz particle tracks (pair production & curling beams)
    this._tracks = [
      { x0: 416, y0: 388, angle: -0.35, charge: 1, r0: 48, decay: 0.19, speed: 0.58, phase: 0.0, color: '#3df2ff', sprite: 'cyan' },
      { x0: 416, y0: 388, angle: 0.28, charge: -1, r0: 42, decay: 0.21, speed: 0.52, phase: 0.5, color: '#8f7cff', sprite: 'accent' },
      { x0: 495, y0: 396, angle: -0.82, charge: 1, r0: 30, decay: 0.26, speed: 0.72, phase: 1.4, color: '#6fd3ff', sprite: 'cyan' },
      { x0: 495, y0: 396, angle: 0.65, charge: -1, r0: 34, decay: 0.24, speed: 0.64, phase: 2.1, color: '#a999ff', sprite: 'accent' },
      { x0: 575, y0: 378, angle: -0.15, charge: 1, r0: 25, decay: 0.28, speed: 0.80, phase: 3.0, color: '#45a3ff', sprite: 'blue' },
    ];
  }

  getTelemetry(t) {
    const flux = (4.18 + 0.12 * Math.sin(t * 0.45)).toFixed(2);
    const omega = (1.42 + 0.05 * Math.cos(t * 0.3)).toFixed(2);
    return [
      `Φ_B: ${flux} mWb`,
      `ω₀: ${omega} rad/s`,
      `B₀: 2.40 T`,
      `c = 2.998×10⁸ m/s`,
    ];
  }

  drawScene(ctx, t) {
    this._drawOrbitalMechanics(ctx, t);
    this._drawDipoleField(ctx, t);
    this._drawParticleChamber(ctx, t);
    this._drawWavePanel(ctx, t);
  }

  _drawOrbitalMechanics(ctx, t) {
    const cx = 200;
    const cy = 228;
    const rx = 0.56 + Math.sin(t * 0.16) * 0.06;
    const ry = t * 0.12;
    const fov = 440;
    const dist = 390;

    // 1. Subtle 3D spacetime gravity well wireframe beneath the orbital plane
    ctx.save();
    ctx.lineWidth = 0.8;
    const rings = 5;
    const spokes = 12;
    const maxR = 136;

    // Concentric warped rings
    for (let ir = 1; ir <= rings; ir++) {
      const rad = (ir / rings) * maxR;
      const depth = 64 / Math.sqrt(rad * rad * 0.015 + 0.65);
      ctx.strokeStyle = hexToRgba(HOLO_PALETTE.blue, 0.14 + (1 - ir / rings) * 0.16);
      ctx.beginPath();
      for (let s = 0; s <= 40; s++) {
        const a = (s / 40) * Math.PI * 2;
        const p = project3D(Math.cos(a) * rad, depth + 24, Math.sin(a) * rad, rx, ry, 0, cx, cy, fov, dist);
        if (s === 0) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
      }
      ctx.stroke();
    }

    // Radial gravity well meridians
    ctx.strokeStyle = hexToRgba(HOLO_PALETTE.cyan, 0.11);
    for (let sp = 0; sp < spokes; sp++) {
      const a = (sp / spokes) * Math.PI * 2;
      ctx.beginPath();
      for (let ir = 1; ir <= 14; ir++) {
        const rad = (ir / 14) * maxR;
        const depth = 64 / Math.sqrt(rad * rad * 0.015 + 0.65);
        const p = project3D(Math.cos(a) * rad, depth + 24, Math.sin(a) * rad, rx, ry, 0, cx, cy, fov, dist);
        if (ir === 1) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
      }
      ctx.stroke();
    }
    ctx.restore();

    // Helper to get 3D orbital point given eccentric anomaly E
    const orbitPoint3D = (orb, E) => {
      const ox = orb.a * (Math.cos(E) - orb.e);
      const oz = orb.a * Math.sqrt(1 - orb.e * orb.e) * Math.sin(E);
      // Tilt by inclination and rotate by longitude of ascending node
      const yInc = oz * Math.sin(orb.inc);
      const zInc = oz * Math.cos(orb.inc);
      const cN = Math.cos(orb.node);
      const sN = Math.sin(orb.node);
      return {
        x: ox * cN - zInc * sN,
        y: yInc - 12,
        z: ox * sN + zInc * cN,
      };
    };

    // 2. Draw full elliptical orbit paths
    const bodies = [];
    for (let i = 0; i < this._orbits.length; i++) {
      const orb = this._orbits[i];
      ctx.save();
      ctx.beginPath();
      const segs = 64;
      for (let s = 0; s <= segs; s++) {
        const E = (s / segs) * Math.PI * 2;
        const pt = orbitPoint3D(orb, E);
        const pr = project3D(pt.x, pt.y, pt.z, rx, ry, 0, cx, cy, fov, dist);
        if (s === 0) ctx.moveTo(pr.x, pr.y);
        else ctx.lineTo(pr.x, pr.y);
      }
      ctx.strokeStyle = hexToRgba(orb.color, 0.24);
      ctx.lineWidth = 1.05;
      ctx.stroke();

      // Current Keplerian position
      const M = (t * orb.speed + orb.phase) % (Math.PI * 2);
      const E = solveKepler(M, orb.e);
      const cur3 = orbitPoint3D(orb, E);
      const cur2 = project3D(cur3.x, cur3.y, cur3.z, rx, ry, 0, cx, cy, fov, dist);

      // Trailing luminous arc behind body
      ctx.beginPath();
      const trailSteps = 18;
      for (let k = 0; k <= trailSteps; k++) {
        const Mt = M - (k / trailSteps) * 0.85;
        const Et = solveKepler(Mt, orb.e);
        const pt = orbitPoint3D(orb, Et);
        const pr = project3D(pt.x, pt.y, pt.z, rx, ry, 0, cx, cy, fov, dist);
        if (k === 0) ctx.moveTo(pr.x, pr.y);
        else ctx.lineTo(pr.x, pr.y);
      }
      ctx.strokeStyle = hexToRgba(orb.color, 0.65);
      ctx.lineWidth = 1.8;
      ctx.stroke();

      // Tangent velocity vector for primary middle planet
      let vel2 = null;
      if (i === 1) {
        const Enext = solveKepler(M + 0.14, orb.e);
        const next3 = orbitPoint3D(orb, Enext);
        const dx = next3.x - cur3.x;
        const dy = next3.y - cur3.y;
        const dz = next3.z - cur3.z;
        const len = Math.hypot(dx, dy, dz) || 1;
        const vEnd = project3D(
          cur3.x + (dx / len) * 34,
          cur3.y + (dy / len) * 34,
          cur3.z + (dz / len) * 34,
          rx, ry, 0, cx, cy, fov, dist
        );
        vel2 = vEnd;
      }

      bodies.push({ orb, cur2, vel2, index: i });
      ctx.restore();
    }

    // Central star projection
    const star2 = project3D(0, -12, 0, rx, ry, 0, cx, cy, fov, dist);

    // Depth sort star + orbiting bodies
    const drawList = [
      { z: star2.z, isStar: true, p: star2 },
      ...bodies.map((b) => ({ z: b.cur2.z, isStar: false, ...b })),
    ];
    drawList.sort((a, b) => b.z - a.z);

    for (const item of drawList) {
      if (item.isStar) {
        this.drawGlowNode(ctx, item.p.x, item.p.y, 34, 'cyan', 0.85);
        this.drawGlowNode(ctx, item.p.x, item.p.y, 17, 'ice', 0.95);
        // Subtle equatorial halo ring
        ctx.strokeStyle = hexToRgba(HOLO_PALETTE.cyanSoft, 0.45);
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.ellipse(item.p.x, item.p.y, 16, 6, -0.18, 0, Math.PI * 2);
        ctx.stroke();
      } else {
        // Radius vector & velocity vector on primary tracked body
        if (item.index === 1) {
          ctx.save();
          ctx.setLineDash([3, 3]);
          ctx.strokeStyle = hexToRgba(this.accent, 0.52);
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(star2.x, star2.y);
          ctx.lineTo(item.cur2.x, item.cur2.y);
          ctx.stroke();
          ctx.setLineDash([]);

          if (item.vel2) {
            ctx.strokeStyle = hexToRgba('#4ef2ff', 0.85);
            ctx.lineWidth = 1.3;
            ctx.beginPath();
            ctx.moveTo(item.cur2.x, item.cur2.y);
            ctx.lineTo(item.vel2.x, item.vel2.y);
            ctx.stroke();

            // Tiny arrowhead
            const ang = Math.atan2(item.vel2.y - item.cur2.y, item.vel2.x - item.cur2.x);
            ctx.beginPath();
            ctx.moveTo(item.vel2.x, item.vel2.y);
            ctx.lineTo(item.vel2.x - Math.cos(ang - 0.45) * 6, item.vel2.y - Math.sin(ang - 0.45) * 6);
            ctx.moveTo(item.vel2.x, item.vel2.y);
            ctx.lineTo(item.vel2.x - Math.cos(ang + 0.45) * 6, item.vel2.y - Math.sin(ang + 0.45) * 6);
            ctx.stroke();

            ctx.font = `italic 10px ${FONT_MATH}`;
            ctx.fillStyle = hexToRgba('#7ef6ff', 0.85);
            ctx.fillText('v⃗', item.vel2.x + 5, item.vel2.y - 3);
          }
          ctx.restore();
        }

        const sz = item.orb.r * item.cur2.scale;
        this.drawGlowNode(ctx, item.cur2.x, item.cur2.y, sz * 1.4, item.orb.sprite, 0.9);
        ctx.fillStyle = '#eafcff';
        ctx.beginPath();
        ctx.arc(item.cur2.x, item.cur2.y, Math.max(2.2, sz * 0.28), 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 3. Subtle physical equations at bottom of orbital zone
    ctx.save();
    ctx.font = `italic 12.5px ${FONT_MATH}`;
    ctx.fillStyle = hexToRgba('#b8f4ff', 0.78);
    ctx.fillText('F = G (m₁m₂) / r²', 44, 434);
    ctx.fillStyle = hexToRgba(this.accent, 0.78);
    ctx.fillText('T² = (4π² / GM) a³', 44, 456);

    ctx.font = `400 8.5px ${FONT_MONO}`;
    ctx.fillStyle = HOLO_PALETTE.hudTextDim;
    ctx.textAlign = 'right';
    ctx.fillText('e = 0.28  i = -12.6°', 356, 434);
    ctx.fillText('ΔL / Δt = 0', 356, 454);
    ctx.restore();
  }

  _drawDipoleField(ctx, t) {
    const cx = 544;
    const cy = 158;
    const tilt = Math.sin(t * 0.28) * 0.12;
    const cosT = Math.cos(tilt);
    const sinT = Math.sin(tilt);

    const rot = (lx, ly) => ({
      x: cx + lx * cosT - ly * sinT,
      y: cy + lx * sinT + ly * cosT,
    });

    ctx.save();
    // Clip field curves neatly inside zone interior
    ctx.save();
    ctx.beginPath();
    ctx.rect(388, 54, 312, 206);
    ctx.clip();

    // Subtle polar reference ring
    ctx.strokeStyle = hexToRgba(HOLO_PALETTE.cyan, 0.11);
    ctx.lineWidth = 0.9;
    ctx.setLineDash([2, 4]);
    ctx.beginPath();
    ctx.arc(cx, cy, 78, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // Vertical dipole poles (+ / -) with wide horizontal field loops fitting the 316x252 zone
    const shells = [34, 58, 86, 114];
    const segs = 56;

    for (let sIdx = 0; sIdx < shells.length; sIdx++) {
      const R = shells[sIdx];
      const alpha = 0.24 + (1 - sIdx / shells.length) * 0.3;
      const lineCol = sIdx % 2 === 0 ? HOLO_PALETTE.cyan : this.accent;

      for (const side of [-1, 1]) {
        ctx.beginPath();
        for (let i = 0; i <= segs; i++) {
          const theta = 0.14 + (i / segs) * (Math.PI - 0.28);
          const r = R * Math.sin(theta) * Math.sin(theta);
          // Vertical dipole axis: ly = -r*cos(theta), lx = side * r*sin(theta)
          const lx = side * r * Math.sin(theta);
          const ly = -r * Math.cos(theta);
          const p = rot(lx, ly);
          if (i === 0) ctx.moveTo(p.x, p.y);
          else ctx.lineTo(p.x, p.y);
        }
        ctx.strokeStyle = hexToRgba(lineCol, alpha);
        ctx.lineWidth = 1.15;
        ctx.stroke();

        // Smooth flux pulses gliding continuously along field lines (+ to -)
        const pulseCount = sIdx < 2 ? 1 : 2;
        for (let pc = 0; pc < pulseCount; pc++) {
          const u = ((t * (0.22 - sIdx * 0.025) + pc / pulseCount + sIdx * 0.19) % 1);
          const theta = 0.18 + u * (Math.PI - 0.36);
          const r = R * Math.sin(theta) * Math.sin(theta);
          const p = rot(side * r * Math.sin(theta), -r * Math.cos(theta));
          const fade = Math.sin(u * Math.PI);
          this.drawGlowNode(ctx, p.x, p.y, 7.2, sIdx % 2 === 0 ? 'cyan' : 'accent', 0.65 * fade);
        }
      }
    }

    // Dipole poles (+q top and -q bottom)
    const poleOffset = 20;
    const pPlus = rot(0, -poleOffset);
    const pMinus = rot(0, poleOffset);

    // Axis line between poles
    ctx.strokeStyle = hexToRgba('#b4f4ff', 0.38);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(pMinus.x, pMinus.y);
    ctx.lineTo(pPlus.x, pPlus.y);
    ctx.stroke();

    this.drawGlowNode(ctx, pPlus.x, pPlus.y, 17, 'cyan', 0.92);
    this.drawGlowNode(ctx, pMinus.x, pMinus.y, 17, 'accent', 0.92);

    ctx.font = `600 9.5px ${FONT_MONO}`;
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('+', pPlus.x, pPlus.y + 0.5);
    ctx.fillText('−', pMinus.x, pMinus.y + 0.5);
    ctx.restore();

    // Subtle Maxwell equations
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.font = `italic 11px ${FONT_MATH}`;
    ctx.fillStyle = hexToRgba('#b8f4ff', 0.76);
    ctx.fillText('∇ × E = −∂B / ∂t', 400, 276);
    ctx.textAlign = 'right';
    ctx.fillStyle = hexToRgba(this.accent, 0.8);
    ctx.fillText('∇ · B = 0', 688, 276);
    ctx.restore();
  }

  _drawParticleChamber(ctx, t) {
    ctx.save();
    // Clip to chamber zone
    ctx.beginPath();
    ctx.rect(388, 318, 312, 152);
    ctx.clip();

    // Subtle uniform B-field inward crosses (⊗)
    ctx.strokeStyle = hexToRgba(HOLO_PALETTE.cyan, 0.12);
    ctx.lineWidth = 0.9;
    for (let gx = 414; gx <= 680; gx += 44) {
      for (let gy = 338; gy <= 452; gy += 38) {
        ctx.beginPath();
        ctx.moveTo(gx - 3, gy - 3);
        ctx.lineTo(gx + 3, gy + 3);
        ctx.moveTo(gx + 3, gy - 3);
        ctx.lineTo(gx - 3, gy + 3);
        ctx.stroke();
      }
    }

    // Incoming reference beam hairline
    ctx.strokeStyle = hexToRgba('#54e8ff', 0.25);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(392, 388);
    ctx.lineTo(590, 388);
    ctx.stroke();

    // Spiraling charged particle tracks (Lorentz force + radiative spiral decay)
    for (const tr of this._tracks) {
      const cycle = ((t * tr.speed + tr.phase) % 5.4);
      const maxS = Math.min(cycle * 2.1, 8.8);
      const steps = 64;
      const fadeOut = cycle > 4.2 ? Math.max(0, 1 - (cycle - 4.2) / 1.2) : 1;

      ctx.beginPath();
      let headX = tr.x0;
      let headY = tr.y0;
      let px = tr.x0;
      let py = tr.y0;
      let heading = tr.angle;
      const ds = maxS / steps;

      ctx.moveTo(px, py);
      for (let i = 1; i <= steps; i++) {
        const s = i * ds;
        const radius = Math.max(5.5, tr.r0 * Math.exp(-tr.decay * s));
        const dTheta = (tr.charge * ds * 22) / radius;
        heading += dTheta;
        px += Math.cos(heading) * ds * 22;
        py += Math.sin(heading) * ds * 22;
        ctx.lineTo(px, py);
        if (i === steps) {
          headX = px;
          headY = py;
        }
      }

      ctx.strokeStyle = hexToRgba(tr.color, 0.58 * fadeOut);
      ctx.lineWidth = 1.35;
      ctx.stroke();

      // Particle head glow
      if (fadeOut > 0.05) {
        this.drawGlowNode(ctx, headX, headY, 9, tr.sprite, 0.88 * fadeOut);
      }
    }

    // Lorentz equation micro-label
    ctx.font = `italic 11px ${FONT_MATH}`;
    ctx.fillStyle = hexToRgba('#b8f4ff', 0.72);
    ctx.fillText('F = q(E + v × B)', 400, 462);
    ctx.restore();
  }

  _drawWavePanel(ctx, t) {
    // Upper half: 3D Isometric Coupled Electromagnetic Wave (E perpendicular to B)
    const ox = 738;
    const oy = 172;
    const axisLen = 234;
    const cosIso = 0.96;
    const sinIso = -0.11;

    // Propagation axis k
    ctx.save();
    ctx.strokeStyle = hexToRgba(HOLO_PALETTE.cyan, 0.34);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(ox, oy);
    ctx.lineTo(ox + axisLen * cosIso, oy + axisLen * sinIso);
    ctx.stroke();

    const samples = 46;
    const ampE = 38;
    const ampB = 28;
    const k = 0.058;
    const omega = 1.65;

    // Draw E-field vertical vectors & envelope (cyan)
    ctx.strokeStyle = hexToRgba('#2ee8ff', 0.24);
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    for (let i = 0; i <= samples; i += 2) {
      const s = (i / samples) * axisLen;
      const bx = ox + s * cosIso;
      const by = oy + s * sinIso;
      const eVal = Math.sin(s * k - t * omega) * ampE;
      ctx.moveTo(bx, by);
      ctx.lineTo(bx, by - eVal);
    }
    ctx.stroke();

    // Draw B-field horizontal/perspective vectors (violet-indigo)
    ctx.strokeStyle = hexToRgba(this.accent, 0.26);
    ctx.beginPath();
    for (let i = 0; i <= samples; i += 2) {
      const s = (i / samples) * axisLen;
      const bx = ox + s * cosIso;
      const by = oy + s * sinIso;
      const bVal = Math.sin(s * k - t * omega) * ampB;
      ctx.moveTo(bx, by);
      ctx.lineTo(bx + bVal * 0.65, by + bVal * 0.42);
    }
    ctx.stroke();

    // Glowing E-field sinusoid curve
    this.strokeGlow(
      ctx,
      (c) => {
        for (let i = 0; i <= samples; i++) {
          const s = (i / samples) * axisLen;
          const bx = ox + s * cosIso;
          const by = oy + s * sinIso;
          const eVal = Math.sin(s * k - t * omega) * ampE;
          if (i === 0) c.moveTo(bx, by - eVal);
          else c.lineTo(bx, by - eVal);
        }
      },
      '#32eaff',
      1.45,
      0.22,
      0.92
    );

    // Glowing B-field sinusoid curve
    this.strokeGlow(
      ctx,
      (c) => {
        for (let i = 0; i <= samples; i++) {
          const s = (i / samples) * axisLen;
          const bx = ox + s * cosIso;
          const by = oy + s * sinIso;
          const bVal = Math.sin(s * k - t * omega) * ampB;
          const px = bx + bVal * 0.65;
          const py = by + bVal * 0.42;
          if (i === 0) c.moveTo(px, py);
          else c.lineTo(px, py);
        }
      },
      this.accent,
      1.35,
      0.22,
      0.86
    );

    // E / B micro legend
    ctx.font = `500 9px ${FONT_MONO}`;
    ctx.fillStyle = hexToRgba('#45f0ff', 0.85);
    ctx.fillText('E(z,t)', 736, 86);
    ctx.fillStyle = hexToRgba(this.accent, 0.85);
    ctx.fillText('B(z,t)', 788, 86);
    ctx.fillStyle = HOLO_PALETTE.hudTextDim;
    ctx.textAlign = 'right';
    ctx.fillText('k̂ = Ê × B̂', 980, 86);
    ctx.textAlign = 'left';

    // Subtle divider between EM wave and Quantum Wave Packet
    ctx.strokeStyle = 'rgba(56, 214, 255, 0.14)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(726, 254);
    ctx.lineTo(986, 254);
    ctx.stroke();

    // Lower half: Coupled Standing / Wave Packet Interference
    const wx = 732;
    const wy = 342;
    const ww = 248;

    ctx.font = `500 8.5px ${FONT_MONO}`;
    ctx.fillStyle = HOLO_PALETTE.hudText;
    ctx.fillText('HARMONIC SUPERPOSITION', 732, 274);

    // Baseline axis
    ctx.strokeStyle = 'rgba(64, 218, 255, 0.18)';
    ctx.beginPath();
    ctx.moveTo(wx, wy);
    ctx.lineTo(wx + ww, wy);
    ctx.stroke();

    // Envelope curve (dashed)
    ctx.setLineDash([3, 3]);
    ctx.strokeStyle = hexToRgba(this.accent, 0.36);
    ctx.lineWidth = 1;
    for (const sign of [1, -1]) {
      ctx.beginPath();
      for (let i = 0; i <= 60; i++) {
        const u = i / 60;
        const env = Math.exp(-Math.pow((u - (0.5 + 0.22 * Math.sin(t * 0.42))) * 4.2, 2)) * 42;
        const px = wx + u * ww;
        const py = wy + sign * env;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
    }
    ctx.setLineDash([]);

    // Real component Re[Ψ(x,t)]
    const centerU = 0.5 + 0.22 * Math.sin(t * 0.42);
    this.strokeGlow(
      ctx,
      (c) => {
        for (let i = 0; i <= 90; i++) {
          const u = i / 90;
          const env = Math.exp(-Math.pow((u - centerU) * 4.2, 2)) * 42;
          const val = env * Math.cos(u * 26 - t * 3.1);
          const px = wx + u * ww;
          const py = wy - val;
          if (i === 0) c.moveTo(px, py);
          else c.lineTo(px, py);
        }
      },
      '#2ee8ff',
      1.35,
      0.2,
      0.92
    );

    // Imaginary component Im[Ψ(x,t)]
    ctx.beginPath();
    for (let i = 0; i <= 90; i++) {
      const u = i / 90;
      const env = Math.exp(-Math.pow((u - centerU) * 4.2, 2)) * 42;
      const val = env * Math.sin(u * 26 - t * 3.1);
      const px = wx + u * ww;
      const py = wy - val;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.strokeStyle = hexToRgba(this.accent, 0.5);
    ctx.lineWidth = 1;
    ctx.stroke();

    // Subtle probability peak glow marker
    this.drawGlowNode(ctx, wx + centerU * ww, wy, 13, 'cyan', 0.65);

    // Physical equations footer
    ctx.font = `italic 12px ${FONT_MATH}`;
    ctx.fillStyle = hexToRgba('#b8f4ff', 0.78);
    ctx.fillText('Ψ(x,t) = A eⁱ⁽ᵏˣ⁻ωᵗ⁾', 732, 434);
    ctx.fillStyle = hexToRgba(this.accent, 0.78);
    ctx.fillText('E = ħω    p = ħk', 732, 456);
    ctx.restore();
  }
}

export function createPhysicsDisplay(options = {}) {
  return new PhysicsDisplay(options);
}
