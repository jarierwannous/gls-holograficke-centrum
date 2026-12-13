/**
 * Core Holographic Scientific Display Engine
 * Zero-dependency HTML5 Canvas 2D renderer optimized for desktop, mobile,
 * and Three.js CanvasTexture integration (1024 x 512 native resolution).
 */

export const HOLO_WIDTH = 1024;
export const HOLO_HEIGHT = 512;

export const HOLO_PALETTE = {
  bgDeep: '#020711',
  bgMid: '#051224',
  bgGlow: '#0a213d',
  cyan: '#2ee8ff',
  cyanSoft: '#7ff3ff',
  blue: '#2f82ff',
  blueDeep: '#15478f',
  ice: '#dbf9ff',
  gridMinor: 'rgba(46, 232, 255, 0.032)',
  gridMajor: 'rgba(46, 232, 255, 0.085)',
  hudLine: 'rgba(64, 218, 255, 0.24)',
  hudText: 'rgba(155, 235, 255, 0.74)',
  hudTextDim: 'rgba(130, 210, 242, 0.54)',
};

export const FONT_MONO = 'ui-monospace, "SFMono-Regular", "Cascadia Mono", "Consolas", "Liberation Mono", monospace';
export const FONT_MATH = 'Georgia, "Times New Roman", "Cambria Math", serif';

/**
 * Convert a hex color (#rrggbb) and alpha (0..1) into an rgba() string.
 */
export function hexToRgba(hex, alpha = 1) {
  const clean = hex.replace('#', '');
  const full = clean.length === 3
    ? clean[0] + clean[0] + clean[1] + clean[1] + clean[2] + clean[2]
    : clean;
  const num = parseInt(full, 16);
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

/**
 * Create a cached 64x64 offscreen radial glow sprite for fast additive particles/nodes.
 */
export function createGlowSprite(colorHex, innerHex = '#ffffff', size = 64) {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const gctx = c.getContext('2d');
  const half = size * 0.5;
  const grad = gctx.createRadialGradient(half, half, 0, half, half, half);
  grad.addColorStop(0.0, hexToRgba(innerHex, 0.95));
  grad.addColorStop(0.18, hexToRgba(colorHex, 0.72));
  grad.addColorStop(0.45, hexToRgba(colorHex, 0.24));
  grad.addColorStop(0.75, hexToRgba(colorHex, 0.06));
  grad.addColorStop(1.0, hexToRgba(colorHex, 0));
  gctx.fillStyle = grad;
  gctx.fillRect(0, 0, size, size);
  return c;
}

/**
 * Rotate a 3D point by Euler angles (rx, ry, rz) and project with perspective.
 */
export function project3D(x, y, z, rx, ry, rz, cx, cy, fov = 420, dist = 360) {
  // Rotate around Y
  const cosY = Math.cos(ry);
  const sinY = Math.sin(ry);
  let x1 = x * cosY + z * sinY;
  let z1 = -x * sinY + z * cosY;

  // Rotate around X
  const cosX = Math.cos(rx);
  const sinX = Math.sin(rx);
  let y1 = y * cosX - z1 * sinX;
  let z2 = y * sinX + z1 * cosX;

  // Rotate around Z
  if (rz !== 0) {
    const cosZ = Math.cos(rz);
    const sinZ = Math.sin(rz);
    const tx = x1 * cosZ - y1 * sinZ;
    const ty = x1 * sinZ + y1 * cosZ;
    x1 = tx;
    y1 = ty;
  }

  const denom = Math.max(40, dist + z2);
  const scale = fov / denom;
  return {
    x: cx + x1 * scale,
    y: cy + y1 * scale,
    z: z2,
    scale,
  };
}

/**
 * Detect whether the device is likely mobile / constrained for adaptive defaults.
 */
function detectQuality(requested) {
  if (requested && requested !== 'auto') return requested;
  if (typeof navigator === 'undefined') return 'high';
  const cores = navigator.hardwareConcurrency || 4;
  const mobile = /Mobi|Android|iPhone|iPad|iPod/i.test(navigator.userAgent || '');
  if (mobile && cores <= 4) return 'low';
  if (mobile || cores <= 4) return 'medium';
  return 'high';
}

/**
 * Base class shared by all four holographic scientific displays.
 * Handles canvas setup (1024x512), offscreen backdrop caching, HUD chrome,
 * subtle scanlines & ambient particles, and RAF / manual stepping for Three.js.
 */
export class HoloDisplayBase {
  /**
   * @param {Object} config
   * @param {string} config.id - Subject identifier ('physics', 'mathematics', 'biology', 'chemistry')
   * @param {string} config.code - Short HUD code (e.g. 'PHY-01')
   * @param {string} config.accent - Primary subject accent hex color
   * @param {string} [config.accentSecondary] - Secondary subject accent hex color
   * @param {Array<{x:number,y:number,w:number,h:number,label:string,code:string}>} [config.zones]
   * @param {Object} [options] - Runtime user options
   */
  constructor(config, options = {}) {
    this.id = config.id;
    this.code = config.code || 'LAB-00';
    this.accent = config.accent || HOLO_PALETTE.cyan;
    this.accentSecondary = config.accentSecondary || HOLO_PALETTE.blue;
    this.zones = config.zones || [];

    this.width = options.width || HOLO_WIDTH;
    this.height = options.height || HOLO_HEIGHT;
    this.speed = typeof options.speed === 'number' ? options.speed : 1.0;
    this.onRender = typeof options.onRender === 'function' ? options.onRender : null;
    this.pauseWhenHidden = options.pauseWhenHidden !== false;

    this.quality = detectQuality(options.quality || 'auto');
    this.maxFps = options.maxFps || (this.quality === 'low' ? 30 : this.quality === 'medium' ? 45 : 60);

    // Create or attach canvas
    this.canvas = options.canvas || document.createElement('canvas');
    this.canvas.width = this.width;
    this.canvas.height = this.height;
    this.canvas.dataset.holoDisplay = this.id;

    this.ctx = this.canvas.getContext('2d', { alpha: false });
    this.time = options.initialTime || 0;
    this.running = false;
    this.needsUpdate = true;

    this._rafId = null;
    this._lastTimestamp = 0;
    this._accumulator = 0;
    this._disposed = false;
    this._fpsSamples = [];
    this.fps = this.maxFps;

    // Pre-rendered glow sprites for fast zero-shadowBlur rendering
    this.sprites = {
      cyan: createGlowSprite(HOLO_PALETTE.cyan, '#e8feff', 64),
      blue: createGlowSprite(HOLO_PALETTE.blue, '#d6eeff', 64),
      accent: createGlowSprite(this.accent, '#ffffff', 64),
      accent2: createGlowSprite(this.accentSecondary, '#ffffff', 64),
      ice: createGlowSprite('#a8f4ff', '#ffffff', 48),
    };

    // Deterministic ambient dust/data particles
    this._particles = this._createAmbientParticles(this._getParticleCount());

    // Build static cached backdrop (grid, gradients, subtle HUD reticles)
    this._backdropCanvas = this._buildBackdrop();

    // Visibility listener to conserve battery/CPU when tab is backgrounded
    this._onVisibilityChange = () => {
      if (!this.pauseWhenHidden) return;
      if (document.hidden) {
        this._lastTimestamp = 0;
      }
    };
    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', this._onVisibilityChange);
    }

    // Subclass initialization hook
    this.initScene();

    // Render initial frame so CanvasTexture has valid pixels immediately
    this.render(this.time);

    if (options.autoStart) {
      this.start();
    }
  }

  /**
   * Override in subclasses to initialize geometry, curves, molecules, etc.
   */
  initScene() {}

  /**
   * Override in subclasses to draw subject-specific scientific visuals.
   * @param {CanvasRenderingContext2D} ctx
   * @param {number} t - Continuous time in seconds
   */
  drawScene(ctx, t) {}

  /**
   * Override in subclasses to supply live telemetry readouts for the subtle bottom HUD bar.
   * @param {number} t
   * @returns {string[]}
   */
  getTelemetry(t) {
    return [`T+${t.toFixed(1)}s`];
  }

  getCanvas() {
    return this.canvas;
  }

  setQuality(level) {
    this.quality = detectQuality(level);
    this.maxFps = this.quality === 'low' ? 30 : this.quality === 'medium' ? 45 : 60;
    this._particles = this._createAmbientParticles(this._getParticleCount());
  }

  _getParticleCount() {
    if (this.quality === 'low') return 18;
    if (this.quality === 'medium') return 28;
    return 40;
  }

  _createAmbientParticles(count) {
    // Deterministic pseudo-random generator seeded by display id
    let seed = 1337;
    for (let i = 0; i < this.id.length; i++) {
      seed = (seed * 31 + this.id.charCodeAt(i)) >>> 0;
    }
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };

    const list = [];
    for (let i = 0; i < count; i++) {
      list.push({
        x: rand() * this.width,
        y: rand() * this.height,
        vx: (rand() - 0.5) * 7.5,
        vy: -3 - rand() * 6.5,
        size: 2.2 + rand() * 5.2,
        phase: rand() * Math.PI * 2,
        freq: 0.35 + rand() * 0.55,
        alpha: 0.16 + rand() * 0.34,
        tint: rand() > 0.72 ? 'accent' : rand() > 0.4 ? 'cyan' : 'blue',
      });
    }
    return list;
  }

  /**
   * Pre-render all static holographic background elements once to an offscreen canvas.
   */
  _buildBackdrop() {
    const c = document.createElement('canvas');
    c.width = this.width;
    c.height = this.height;
    const ctx = c.getContext('2d', { alpha: false });
    const w = this.width;
    const h = this.height;

    // 1. Deep dark navy base gradient
    const bg = ctx.createRadialGradient(w * 0.48, h * 0.46, 20, w * 0.5, h * 0.5, w * 0.65);
    bg.addColorStop(0.0, '#07182e');
    bg.addColorStop(0.45, '#040e1d');
    bg.addColorStop(1.0, '#02060e');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // 2. Subtle volumetric holographic glow pools tinted by subject accent
    const pool1 = ctx.createRadialGradient(w * 0.24, h * 0.48, 10, w * 0.24, h * 0.48, 250);
    pool1.addColorStop(0, hexToRgba(HOLO_PALETTE.cyan, 0.085));
    pool1.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = pool1;
    ctx.fillRect(0, 0, w, h);

    const pool2 = ctx.createRadialGradient(w * 0.74, h * 0.52, 10, w * 0.74, h * 0.52, 260);
    pool2.addColorStop(0, hexToRgba(this.accent, 0.075));
    pool2.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = pool2;
    ctx.fillRect(0, 0, w, h);

    // 3. Fine scientific minor/major grid
    ctx.lineWidth = 1;
    ctx.strokeStyle = HOLO_PALETTE.gridMinor;
    ctx.beginPath();
    for (let x = 16; x < w; x += 16) {
      ctx.moveTo(x + 0.5, 0);
      ctx.lineTo(x + 0.5, h);
    }
    for (let y = 16; y < h; y += 16) {
      ctx.moveTo(0, y + 0.5);
      ctx.lineTo(w, y + 0.5);
    }
    ctx.stroke();

    ctx.strokeStyle = HOLO_PALETTE.gridMajor;
    ctx.beginPath();
    for (let x = 64; x < w; x += 64) {
      ctx.moveTo(x + 0.5, 0);
      ctx.lineTo(x + 0.5, h);
    }
    for (let y = 64; y < h; y += 64) {
      ctx.moveTo(0, y + 0.5);
      ctx.lineTo(w, y + 0.5);
    }
    ctx.stroke();

    // Micro registration '+' marks at 128px intersections
    ctx.strokeStyle = 'rgba(72, 232, 255, 0.22)';
    ctx.beginPath();
    for (let x = 128; x < w; x += 128) {
      for (let y = 128; y < h; y += 128) {
        ctx.moveTo(x - 3.5, y + 0.5);
        ctx.lineTo(x + 4.5, y + 0.5);
        ctx.moveTo(x + 0.5, y - 3.5);
        ctx.lineTo(x + 0.5, y + 4.5);
      }
    }
    ctx.stroke();

    // 4. Subtle perspective depth plane at bottom edge
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, h - 58, w, 58);
    ctx.clip();
    const horizonY = h - 58;
    ctx.strokeStyle = hexToRgba(HOLO_PALETTE.cyan, 0.065);
    ctx.beginPath();
    for (let i = -8; i <= 8; i++) {
      ctx.moveTo(w * 0.5 + i * 44, horizonY);
      ctx.lineTo(w * 0.5 + i * 115, h + 10);
    }
    for (let row = 1; row <= 4; row++) {
      const yy = horizonY + Math.pow(row / 4, 1.55) * 56;
      ctx.moveTo(0, yy);
      ctx.lineTo(w, yy);
    }
    ctx.stroke();
    ctx.restore();

    // 5. Subtle internal zone guides (hairline scientific dividers, NO external frame)
    for (const z of this.zones) {
      this._drawZoneGuides(ctx, z);
    }

    // 6. Top & bottom micro-calibration ruler ticks (inset, airy holographic HUD)
    ctx.strokeStyle = 'rgba(64, 224, 255, 0.18)';
    ctx.beginPath();
    for (let x = 24; x <= w - 24; x += 16) {
      const major = (x - 24) % 64 === 0;
      const len = major ? 6 : 3;
      ctx.moveTo(x + 0.5, 10);
      ctx.lineTo(x + 0.5, 10 + len);
      ctx.moveTo(x + 0.5, h - 10);
      ctx.lineTo(x + 0.5, h - 10 - len);
    }
    ctx.stroke();

    // Delicate corner registration brackets (subtle, not a border frame)
    const pad = 14;
    const arm = 14;
    ctx.strokeStyle = hexToRgba(this.accent, 0.42);
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    // Top-left
    ctx.moveTo(pad, pad + arm); ctx.lineTo(pad, pad); ctx.lineTo(pad + arm, pad);
    // Top-right
    ctx.moveTo(w - pad - arm, pad); ctx.lineTo(w - pad, pad); ctx.lineTo(w - pad, pad + arm);
    // Bottom-left
    ctx.moveTo(pad, h - pad - arm); ctx.lineTo(pad, h - pad); ctx.lineTo(pad + arm, h - pad);
    // Bottom-right
    ctx.moveTo(w - pad - arm, h - pad); ctx.lineTo(w - pad, h - pad); ctx.lineTo(w - pad, h - pad - arm);
    ctx.stroke();

    // Subtle subject identifier micro-tag (small scientific HUD text, no large titles)
    ctx.font = `500 9.5px ${FONT_MONO}`;
    ctx.fillStyle = hexToRgba(this.accent, 0.72);
    ctx.fillText(this.code, 34, 26);

    ctx.fillStyle = HOLO_PALETTE.hudTextDim;
    ctx.textAlign = 'right';
    ctx.fillText('1024×512 // HOLO-FIELD', w - 34, 26);
    ctx.textAlign = 'left';

    // 7. Ultra-fine static holographic horizontal scanline texture
    ctx.fillStyle = 'rgba(0, 14, 28, 0.16)';
    for (let y = 0; y < h; y += 3) {
      ctx.fillRect(0, y, w, 1);
    }

    return c;
  }

  _drawZoneGuides(ctx, z) {
    const { x, y, w, h, label, code } = z;
    // Very faint zone wash
    ctx.fillStyle = 'rgba(6, 26, 48, 0.16)';
    ctx.fillRect(x, y, w, h);

    // Subtle hairline top rule and tiny corner ticks
    ctx.strokeStyle = 'rgba(56, 214, 255, 0.15)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x + 6, y + 0.5);
    ctx.lineTo(x + w - 6, y + 0.5);
    ctx.moveTo(x + 6, y + h - 0.5);
    ctx.lineTo(x + w - 6, y + h - 0.5);
    ctx.stroke();

    // Micro corner ticks
    ctx.strokeStyle = hexToRgba(this.accent, 0.36);
    const t = 6;
    ctx.beginPath();
    ctx.moveTo(x, y + t); ctx.lineTo(x, y); ctx.lineTo(x + t, y);
    ctx.moveTo(x + w - t, y); ctx.lineTo(x + w, y); ctx.lineTo(x + w, y + t);
    ctx.moveTo(x, y + h - t); ctx.lineTo(x, y + h); ctx.lineTo(x + t, y + h);
    ctx.moveTo(x + w - t, y + h); ctx.lineTo(x + w, y + h); ctx.lineTo(x + w, y + h - t);
    ctx.stroke();

    if (label) {
      ctx.font = `500 9px ${FONT_MONO}`;
      ctx.fillStyle = HOLO_PALETTE.hudText;
      ctx.fillText(label, x + 10, y + 15);
    }
    if (code) {
      ctx.font = `400 8.5px ${FONT_MONO}`;
      ctx.fillStyle = hexToRgba(this.accent, 0.55);
      ctx.textAlign = 'right';
      ctx.fillText(code, x + w - 10, y + 15);
      ctx.textAlign = 'left';
    }
  }

  /**
   * Fast 2-pass glowing path stroke (avoids slow ctx.shadowBlur on mobile).
   */
  strokeGlow(ctx, drawPath, colorHex, coreWidth = 1.4, glowAlpha = 0.24, coreAlpha = 0.92) {
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // Outer soft halo
    ctx.beginPath();
    drawPath(ctx);
    ctx.strokeStyle = hexToRgba(colorHex, glowAlpha);
    ctx.lineWidth = coreWidth * 3.4;
    ctx.stroke();

    // Crisp bright inner line
    ctx.beginPath();
    drawPath(ctx);
    ctx.strokeStyle = hexToRgba(colorHex, coreAlpha);
    ctx.lineWidth = coreWidth;
    ctx.stroke();
    ctx.restore();
  }

  /**
   * Draw a pre-rendered glowing node using additive sprite compositing.
   */
  drawGlowNode(ctx, x, y, radius, spriteKey = 'cyan', alpha = 0.9) {
    const sprite = this.sprites[spriteKey] || this.sprites.cyan;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = alpha;
    ctx.drawImage(sprite, x - radius, y - radius, radius * 2, radius * 2);
    ctx.restore();
  }

  /**
   * Draw subtle ambient particles and slow holographic sweep scanline (no flashing).
   */
  _drawAtmosphereAndHud(ctx, t) {
    const w = this.width;
    const h = this.height;

    // 1. Slow continuous vertical holographic scan sweep (~11s cycle)
    const sweepCycle = (t * 0.088) % 1;
    const sweepY = sweepCycle * (h + 120) - 60;
    const sweepGrad = ctx.createLinearGradient(0, sweepY - 45, 0, sweepY + 45);
    sweepGrad.addColorStop(0.0, 'rgba(46, 232, 255, 0)');
    sweepGrad.addColorStop(0.48, hexToRgba(HOLO_PALETTE.cyan, 0.032));
    sweepGrad.addColorStop(0.5, hexToRgba(this.accent, 0.052));
    sweepGrad.addColorStop(0.52, hexToRgba(HOLO_PALETTE.cyan, 0.032));
    sweepGrad.addColorStop(1.0, 'rgba(46, 232, 255, 0)');
    ctx.fillStyle = sweepGrad;
    ctx.fillRect(0, sweepY - 45, w, 90);

    // 2. Subtle floating dust/data particles
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < this._particles.length; i++) {
      const p = this._particles[i];
      const px = ((p.x + t * p.vx + Math.sin(t * p.freq + p.phase) * 14) % w + w) % w;
      const py = ((p.y + t * p.vy) % h + h) % h;
      const pulse = 0.72 + 0.28 * Math.sin(t * p.freq * 1.4 + p.phase);
      const sprite = this.sprites[p.tint] || this.sprites.cyan;
      const r = p.size;
      ctx.globalAlpha = p.alpha * pulse;
      ctx.drawImage(sprite, px - r, py - r, r * 2, r * 2);
    }
    ctx.restore();

    // 3. Subtle bottom telemetry readout & smooth micro-waveform
    const metrics = this.getTelemetry(t);
    ctx.save();
    ctx.font = `400 8.5px ${FONT_MONO}`;
    ctx.fillStyle = HOLO_PALETTE.hudTextDim;
    let tx = 34;
    for (let i = 0; i < metrics.length; i++) {
      const txt = metrics[i];
      ctx.fillText(txt, tx, h - 20);
      tx += ctx.measureText(txt).width + 22;
    }

    // Smooth micro-harmonic activity trace in bottom-right corner
    const waveX = w - 138;
    const waveY = h - 23;
    ctx.strokeStyle = hexToRgba(this.accent, 0.45);
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let i = 0; i <= 50; i++) {
      const u = i / 50;
      const env = Math.sin(u * Math.PI);
      const val = Math.sin(u * 18 - t * 2.2) * Math.cos(u * 6 + t * 0.7) * 4.5 * env;
      const px = waveX + u * 102;
      const py = waveY + val;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
    ctx.restore();
  }

  /**
   * Render a single frame at the specified elapsed time (seconds).
   * Ideal for external animation loops such as Three.js render loops.
   */
  render(elapsedSeconds = this.time) {
    if (this._disposed) return;
    this.time = elapsedSeconds;
    const ctx = this.ctx;

    // Blit pre-rendered static backdrop
    ctx.drawImage(this._backdropCanvas, 0, 0);

    // Draw subject-specific scientific animation
    ctx.save();
    this.drawScene(ctx, this.time);
    ctx.restore();

    // Overlay atmospheric scanline, particles, and micro telemetry
    this._drawAtmosphereAndHud(ctx, this.time);

    this.needsUpdate = true;
    if (this.onRender) {
      this.onRender(this.canvas, this.time, this);
    }
  }

  /**
   * Advance internal simulation clock by dt (seconds) and render.
   */
  step(dtSeconds) {
    const safeDt = Math.min(Math.max(dtSeconds, 0), 0.1);
    this.render(this.time + safeDt * this.speed);
  }

  start() {
    if (this.running || this._disposed) return this;
    this.running = true;
    this._lastTimestamp = 0;
    this._accumulator = 0;

    const tick = (now) => {
      if (!this.running || this._disposed) return;
      this._rafId = requestAnimationFrame(tick);

      if (this.pauseWhenHidden && typeof document !== 'undefined' && document.hidden) {
        return;
      }

      if (!this._lastTimestamp) {
        this._lastTimestamp = now;
        return;
      }

      const rawDt = Math.min((now - this._lastTimestamp) * 0.001, 0.1);
      this._lastTimestamp = now;

      const minInterval = 1 / this.maxFps;
      this._accumulator += rawDt;
      if (this._accumulator < minInterval - 0.002) {
        return;
      }

      const stepDt = this._accumulator;
      this._accumulator = 0;

      // Smooth FPS estimate
      if (stepDt > 0) {
        this._fpsSamples.push(1 / stepDt);
        if (this._fpsSamples.length > 20) this._fpsSamples.shift();
        let sum = 0;
        for (let i = 0; i < this._fpsSamples.length; i++) sum += this._fpsSamples[i];
        this.fps = Math.round(sum / this._fpsSamples.length);
      }

      this.step(stepDt);
    };

    this._rafId = requestAnimationFrame(tick);
    return this;
  }

  stop() {
    this.running = false;
    if (this._rafId !== null) {
      cancelAnimationFrame(this._rafId);
      this._rafId = null;
    }
    return this;
  }

  pause() {
    return this.stop();
  }

  dispose() {
    this.stop();
    this._disposed = true;
    if (typeof document !== 'undefined') {
      document.removeEventListener('visibilitychange', this._onVisibilityChange);
    }
  }
}
