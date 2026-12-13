// Phase D: Cinematic School Logo Introduction for Holografické centrum 2.0.
// Timeline (4.0s when 3D scene is ready):
//   0.0 - 1.5s: Luminous cyan/blue particles gradually assemble into the actual GLŠ school logo.
//   1.5 - 2.5s: Overlay dissolves smoothly and laboratory lighting gradually activates.
//   2.5 - 3.5s: Holographic projectors activate sequentially and floating displays materialize.
//   3.5 - 4.0s: Smooth camera glide into the normal interactive laboratory overview.
// Coordinates cleanly with real asset loading, never reveals an unfinished 3D scene,
// supports immediate "Preskočiť úvod", session-once playback, settings replay, and reduced-motion.

export const INTRO_SESSION_KEY = 'gls_holo_v2_intro_seen';

function clamp(v, a, b) {
  return Math.max(a, Math.min(b, v));
}

function easeOutCubic(t) {
  const x = clamp(t, 0, 1);
  return 1 - Math.pow(1 - x, 3);
}

function easeInOutCubic(t) {
  const x = clamp(t, 0, 1);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

/**
 * Samples real non-white/non-transparent pixel coordinates from the actual school logo
 * so luminous particles assemble into the authentic crest preserving its exact proportions.
 */
function sampleLogoPoints(imgEl, maxPoints = 460) {
  const size = 160;
  const off = document.createElement('canvas');
  off.width = size;
  off.height = size;
  const ctx = off.getContext('2d', { willReadFrequently: true });
  ctx.clearRect(0, 0, size, size);

  try {
    ctx.drawImage(imgEl, 0, 0, size, size);
    const data = ctx.getImageData(0, 0, size, size).data;
    const candidates = [];
    const step = 2;
    for (let y = 0; y < size; y += step) {
      for (let x = 0; x < size; x += step) {
        const i = (y * size + x) * 4;
        const r = data[i], g = data[i + 1], b = data[i + 2], a = data[i + 3];
        if (a < 30) continue;
        const lum = (r + g + b) / 3;
        // Pick dark crest ink & contours (ignoring white circular background)
        if (lum < 215) {
          candidates.push({
            nx: (x / size) - 0.5,
            ny: (y / size) - 0.5,
            weight: 1 - lum / 255
          });
        }
      }
    }
    if (candidates.length > 40) {
      const out = [];
      const stride = Math.max(1, Math.floor(candidates.length / maxPoints));
      for (let i = 0; i < candidates.length && out.length < maxPoints; i += stride) {
        out.push(candidates[i]);
      }
      return out;
    }
  } catch {
    // Graceful fallback ring if image pixel read is blocked
  }

  // Fallback circular emblem ring if image wasn't decoded yet
  const ring = [];
  for (let i = 0; i < 180; i++) {
    const a = (i / 180) * Math.PI * 2;
    const r = i % 3 === 0 ? 0.42 : 0.24 + (i % 5) * 0.03;
    ring.push({ nx: Math.cos(a) * r, ny: Math.sin(a) * r, weight: 0.8 });
  }
  return ring;
}

/**
 * Determines whether the full cinematic introduction should play on this visit.
 */
export function shouldPlayIntroOnLoad({ introEnabled = true, reducedMotion = false } = {}) {
  if (reducedMotion || !introEnabled) return false;
  try {
    if (sessionStorage.getItem(INTRO_SESSION_KEY) === '1') return false;
  } catch {
    // Ignore restricted sessionStorage
  }
  return true;
}

export function markIntroSeenInSession() {
  try {
    sessionStorage.setItem(INTRO_SESSION_KEY, '1');
  } catch {
    // Ignore restricted sessionStorage
  }
}

/**
 * Creates the Phase D cinematic intro controller.
 */
export function createCinematicIntro({
  logoImg,
  stationCount = 5,
  onActivateStation = () => {},
  onComplete = () => {},
  onSkipWhileLoading = () => {}
} = {}) {
  const overlay = document.getElementById('cinematicIntro');
  const canvas = document.getElementById('introCanvas');
  const logoVisual = document.getElementById('introLogoImg');
  const statusEl = document.getElementById('introStatus');
  const skipBtn = document.getElementById('skipIntroBtn');
  const stageSkipBtn = document.getElementById('skipStageIntroBtn');
  const ctx = canvas ? canvas.getContext('2d') : null;

  let mode = 'idle'; // 'idle' | 'playing-2d' | 'waiting-3d' | 'playing-3d' | 'done' | 'skipped-loading'
  let sceneReady = false;
  let isReplay = false;
  let startTime = 0;
  let phase2StartTime = 0;
  let rafId = 0;
  let particles = [];
  let cw = 0, ch = 0, dpr = 1;
  let activatedMask = new Array(stationCount).fill(false);

  // Live output state consumed by Three.js render loop
  const state = {
    active3D: false,
    lightLevel: 1.0,
    coreLevel: 1.0,
    stationReveals: new Array(stationCount).fill(1.0),
    cameraBlend: 1.0, // 0 = opening overview pose, 1 = normal interactive overview
    timelineSec: 4.0
  };

  function resizeCanvas() {
    if (!canvas || !ctx) return;
    cw = window.innerWidth || 1280;
    ch = window.innerHeight || 720;
    dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(cw * dpr);
    canvas.height = Math.round(ch * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function buildParticles() {
    const srcImg = (logoImg && logoImg.complete && logoImg.naturalWidth > 0) ? logoImg : logoVisual;
    const isSmall = (window.innerWidth || 1280) < 700;
    const pts = sampleLogoPoints(srcImg, isSmall ? 260 : 440);
    const palette = ['#6feeff', '#4fc3f7', '#9df5ff', '#38bdf8', '#d8f8ff'];

    particles = pts.map((p, idx) => {
      // Deterministic scatter around a graceful orbital ring
      const angle = (idx * 2.399963) % (Math.PI * 2);
      const radius = 0.24 + ((idx * 37) % 100) / 100 * 0.42;
      const sx = Math.cos(angle) * radius;
      const sy = Math.sin(angle) * radius;
      const swirl = (idx % 2 === 0 ? 1 : -1) * (0.25 + ((idx * 17) % 100) / 100 * 0.55);
      return {
        sx,
        sy,
        tx: p.nx,
        ty: p.ny,
        swirl,
        delay: ((idx * 29) % 100) / 100 * 0.28,
        size: 1.15 + p.weight * 1.45,
        color: palette[idx % palette.length],
        phase: idx * 0.43
      };
    });
  }

  function stop2DLoop() {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
  }

  function setSkipControlsVisible(overlayVisible, stageVisible) {
    if (overlay) {
      overlay.classList.toggle('active', overlayVisible);
      overlay.setAttribute('aria-hidden', overlayVisible ? 'false' : 'true');
    }
    if (stageSkipBtn) {
      stageSkipBtn.classList.toggle('visible', stageVisible);
    }
  }

  function drawParticleFrame(now) {
    if (mode !== 'playing-2d' && mode !== 'waiting-3d') {
      rafId = 0;
      return;
    }

    rafId = requestAnimationFrame(drawParticleFrame);
    if (!ctx) return;

    const elapsedSec = (now - startTime) / 1000;
    const assembleT = clamp(elapsedSec / 1.45, 0, 1);

    // Clear with subtle deep-laboratory navy gradient
    ctx.clearRect(0, 0, cw, ch);
    const cx = cw * 0.5;
    const cy = ch * 0.43;
    const logoSize = Math.min(cw * 0.34, ch * 0.28, 178);

    // Calm ambient cyan/blue aura behind assembling crest (no harsh flashing)
    const auraR = logoSize * (1.25 + 0.12 * Math.sin(elapsedSec * 1.8));
    const aura = ctx.createRadialGradient(cx, cy, logoSize * 0.08, cx, cy, auraR);
    const auraAlpha = 0.14 + 0.16 * easeOutCubic(assembleT);
    aura.addColorStop(0, `rgba(111, 238, 255, ${auraAlpha.toFixed(3)})`);
    aura.addColorStop(0.55, `rgba(56, 189, 248, ${(auraAlpha * 0.45).toFixed(3)})`);
    aura.addColorStop(1, 'rgba(6, 17, 30, 0)');
    ctx.fillStyle = aura;
    ctx.fillRect(cx - auraR, cy - auraR, auraR * 2, auraR * 2);

    // Subtle holographic calibration ring expanding cleanly around logo
    const ringAlpha = easeOutCubic(assembleT) * 0.34;
    ctx.save();
    ctx.strokeStyle = `rgba(111, 238, 255, ${ringAlpha.toFixed(3)})`;
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.arc(cx, cy, logoSize * 0.62, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * easeInOutCubic(assembleT));
    ctx.stroke();
    ctx.restore();

    // Draw assembling particles
    const spread = Math.min(cw, ch) * 0.72;
    const particleFade = (mode === 'playing-2d' || mode === 'waiting-3d')
      ? (1 - clamp((elapsedSec - 1.18) / 0.45, 0, 0.78))
      : 0;

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      const localT = clamp((assembleT - p.delay) / (1 - p.delay), 0, 1);
      const e = easeInOutCubic(localT);
      const arc = Math.sin(e * Math.PI) * p.swirl * 0.18;

      const startX = cx + p.sx * spread;
      const startY = cy + p.sy * spread;
      const endX = cx + p.tx * logoSize;
      const endY = cy + p.ty * logoSize;

      const px = startX + (endX - startX) * e - Math.sin(e * Math.PI) * (endY - startY) * arc;
      const py = startY + (endY - startY) * e + Math.sin(e * Math.PI) * (endX - startX) * arc;

      const twinkle = 0.72 + 0.28 * Math.sin(elapsedSec * 3.1 + p.phase);
      const alpha = clamp(localT * 1.4, 0, 1) * particleFade * twinkle;
      if (alpha <= 0.01) continue;

      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(px, py, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // Cross-fade actual authentic school logo cleanly once particles converge (~0.95s -> 1.45s)
    const crestOpacity = easeInOutCubic(clamp((elapsedSec - 0.92) / 0.52, 0, 1));
    if (overlay) {
      overlay.style.setProperty('--intro-crest-opacity', crestOpacity.toFixed(3));
      overlay.style.setProperty('--intro-text-opacity', easeOutCubic(clamp((elapsedSec - 0.55) / 0.65, 0, 1)).toFixed(3));
    }

    // Transition from Phase 1 (0–1.5s) to Phase 2 (1.5–4.0s) ONLY when 3D scene is ready!
    if (elapsedSec >= 1.50) {
      if (sceneReady) {
        begin3DReveal(now);
      } else if (mode !== 'waiting-3d') {
        mode = 'waiting-3d';
        if (overlay) overlay.classList.add('waiting-assets');
        if (statusEl) statusEl.textContent = 'Načítava sa 3D laboratórium…';
      }
    }
  }

  function begin3DReveal(now) {
    if (mode === 'playing-3d' || mode === 'done') return;
    mode = 'playing-3d';
    phase2StartTime = now;
    activatedMask.fill(false);

    state.active3D = true;
    state.lightLevel = 0.14;
    state.coreLevel = 0.12;
    state.stationReveals.fill(0);
    state.cameraBlend = 0;
    state.timelineSec = 1.5;

    stop2DLoop();
    if (overlay) {
      overlay.classList.remove('waiting-assets');
      overlay.classList.add('dissolving');
    }
    document.body.classList.add('intro-revealing');
    document.body.classList.remove('intro-loading-stage');
    if (stageSkipBtn) stageSkipBtn.classList.add('visible');

    // Remove dark overlay cleanly after CSS dissolve finishes (0.65s)
    setTimeout(() => {
      if (mode === 'playing-3d' || mode === 'done') {
        setSkipControlsVisible(false, mode === 'playing-3d');
        if (overlay) overlay.classList.remove('dissolving');
      }
    }, 680);
  }

  /**
   * Starts the cinematic intro (used on first session load or Settings replay).
   */
  function start({ replay = false } = {}) {
    isReplay = Boolean(replay);
    if (isReplay) sceneReady = true;

    stop2DLoop();
    resizeCanvas();
    buildParticles();

    mode = 'playing-2d';
    startTime = performance.now();
    activatedMask.fill(false);

    state.active3D = true;
    state.lightLevel = 0.14;
    state.coreLevel = 0.12;
    state.stationReveals.fill(0);
    state.cameraBlend = 0;
    state.timelineSec = 0;

    if (overlay) {
      overlay.classList.remove('dissolving', 'waiting-assets');
      overlay.style.setProperty('--intro-crest-opacity', '0');
      overlay.style.setProperty('--intro-text-opacity', '0');
    }
    if (statusEl) {
      statusEl.textContent = isReplay ? 'Spúšťa sa ukážka laboratória…' : 'Inicializuje sa holografické laboratórium…';
    }

    document.body.classList.add('intro-active', 'intro-loading-stage');
    document.body.classList.remove('intro-revealing');
    setSkipControlsVisible(true, false);

    rafId = requestAnimationFrame(drawParticleFrame);
  }

  /**
   * Called once the Three.js scene has compiled and rendered its first frame.
   */
  function notifySceneReady() {
    sceneReady = true;
    if (mode === 'waiting-3d') {
      begin3DReveal(performance.now());
    } else if (mode === 'skipped-loading') {
      finishImmediate();
    }
  }

  /**
   * Called if 3D/WebGL fails or times out so users are never trapped on the intro overlay.
   */
  function notifyFallback() {
    stop2DLoop();
    mode = 'done';
    state.active3D = false;
    state.lightLevel = 1;
    state.coreLevel = 1;
    state.stationReveals.fill(1);
    state.cameraBlend = 1;
    state.timelineSec = 4.0;
    document.body.classList.remove('intro-active', 'intro-loading-stage', 'intro-revealing');
    setSkipControlsVisible(false, false);
  }

  /**
   * Called when user clicks "Preskočiť úvod".
   * - If 3D is already loaded: jumps immediately to the full interactive overview.
   * - If assets are still loading: hides particle intro and transitions to minimal loading indicator.
   */
  function skip() {
    if (mode === 'done' || mode === 'idle') return;
    stop2DLoop();
    markIntroSeenInSession();

    if (!sceneReady && !isReplay) {
      mode = 'skipped-loading';
      state.active3D = false;
      state.lightLevel = 1;
      state.coreLevel = 1;
      state.stationReveals.fill(1);
      state.cameraBlend = 1;
      document.body.classList.remove('intro-active', 'intro-loading-stage', 'intro-revealing');
      setSkipControlsVisible(false, false);
      onSkipWhileLoading();
      return;
    }

    finishImmediate();
  }

  function finishImmediate() {
    stop2DLoop();
    mode = 'done';
    state.active3D = false;
    state.lightLevel = 1.0;
    state.coreLevel = 1.0;
    state.stationReveals.fill(1.0);
    state.cameraBlend = 1.0;
    state.timelineSec = 4.0;
    markIntroSeenInSession();
    document.body.classList.remove('intro-active', 'intro-loading-stage', 'intro-revealing');
    setSkipControlsVisible(false, false);
    if (overlay) overlay.classList.remove('dissolving', 'waiting-assets');
    onComplete({ skipped: true });
  }

  /**
   * Advances Phases 2-4 inside the single existing Three.js render loop.
   * Timeline after Phase 1 (1.5s):
   *   1.5 - 2.5s (rel 0.0 - 1.0s): laboratory lighting gradually activates.
   *   2.5 - 3.5s (rel 1.0 - 2.0s): holographic projectors & floating displays activate sequentially.
   *   3.5 - 4.0s (rel 2.0 - 2.5s): smooth camera glide into interactive laboratory overview.
   */
  function step3D(now) {
    if (mode !== 'playing-3d') return state;

    const rel = (now - phase2StartTime) / 1000;
    state.timelineSec = Math.min(4.0, 1.5 + rel);

    // Phase 2 (1.5 - 2.5s): Laboratory lighting & central glass cube power up smoothly
    const lightT = easeInOutCubic(clamp(rel / 1.0, 0, 1));
    state.lightLevel = 0.14 + 0.86 * lightT;
    state.coreLevel = 0.12 + 0.88 * easeOutCubic(clamp((rel - 0.15) / 0.85, 0, 1));

    // Phase 3 (2.5 - 3.5s): Sequential projector & floating display activation
    for (let i = 0; i < stationCount; i++) {
      const startRel = 1.0 + i * 0.145; // 5 stations staggered neatly from 2.50s to 3.08s
      const stT = clamp((rel - startRel) / 0.42, 0, 1);
      state.stationReveals[i] = easeOutCubic(stT);
      if (stT > 0.12 && !activatedMask[i]) {
        activatedMask[i] = true;
        onActivateStation(i);
      }
    }

    // Phase 4 (3.5 - 4.0s): Smooth transition into normal interactive laboratory overview
    const camT = easeInOutCubic(clamp((rel - 1.85) / 0.65, 0, 1));
    state.cameraBlend = camT;

    if (rel >= 2.50) {
      mode = 'done';
      state.active3D = false;
      state.lightLevel = 1.0;
      state.coreLevel = 1.0;
      state.stationReveals.fill(1.0);
      state.cameraBlend = 1.0;
      state.timelineSec = 4.0;
      markIntroSeenInSession();
      document.body.classList.remove('intro-active', 'intro-loading-stage', 'intro-revealing');
      setSkipControlsVisible(false, false);
      onComplete({ skipped: false });
    }

    return state;
  }

  function updateSlowLoadingHint(text) {
    if (statusEl && (mode === 'playing-2d' || mode === 'waiting-3d')) {
      statusEl.textContent = text;
    }
  }

  if (skipBtn) skipBtn.addEventListener('click', skip);
  if (stageSkipBtn) stageSkipBtn.addEventListener('click', skip);
  window.addEventListener('resize', () => {
    if (mode === 'playing-2d' || mode === 'waiting-3d') resizeCanvas();
  });

  return {
    start,
    replay: () => start({ replay: true }),
    skip,
    notifySceneReady,
    notifyFallback,
    updateSlowLoadingHint,
    step3D,
    getState: () => state,
    getMode: () => mode,
    isActive: () => mode === 'playing-2d' || mode === 'waiting-3d' || mode === 'playing-3d'
  };
}
