// Phase D: Graphics Quality Management, Preference Persistence & Auto Performance Optimizer.
// Extends HOLO_QUALITY_PRESETS from holographic-effects.js without creating conflicting systems.

import { HOLO_QUALITY_PRESETS } from './holographic-effects.js?v=phase-d-4';

export const PREFS_STORAGE_KEY = 'gls_holo_v2_prefs';
export const QUALITY_ORDER = ['low', 'medium', 'high'];

export function isValidQuality(q) {
  return q === 'low' || q === 'medium' || q === 'high';
}

export function getQualityPreset(level) {
  return HOLO_QUALITY_PRESETS[isValidQuality(level) ? level : 'medium'];
}

/**
 * Loads saved user preferences safely from localStorage.
 */
export function loadPreferences() {
  const defaults = {
    quality: null,        // null = auto-detected (eligible for automatic optimization)
    manualQuality: false, // true once user explicitly picks Nízka / Stredná / Vysoká
    introEnabled: true
  };
  try {
    const raw = localStorage.getItem(PREFS_STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw);
    const hasManual = Boolean(parsed.manualQuality && isValidQuality(parsed.quality));
    return {
      quality: hasManual ? parsed.quality : null,
      manualQuality: hasManual,
      introEnabled: typeof parsed.introEnabled === 'boolean' ? parsed.introEnabled : true
    };
  } catch {
    return defaults;
  }
}

/**
 * Persists user preferences safely to localStorage.
 */
export function savePreferences(prefs) {
  try {
    localStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify({
      quality: prefs.manualQuality && isValidQuality(prefs.quality) ? prefs.quality : null,
      manualQuality: Boolean(prefs.manualQuality && isValidQuality(prefs.quality)),
      introEnabled: prefs.introEnabled !== false
    }));
    return true;
  } catch {
    return false;
  }
}

/**
 * Conservative device capability estimator (does not rely solely on viewport width).
 * Inspects CPU concurrency, device memory, pointer type, WebGL caps, connection hints, and viewport.
 */
export function detectInitialQuality(renderer = null) {
  const cores = typeof navigator.hardwareConcurrency === 'number' ? navigator.hardwareConcurrency : 4;
  const mem = typeof navigator.deviceMemory === 'number' ? navigator.deviceMemory : null;
  const saveData = Boolean(navigator.connection && navigator.connection.saveData);
  const coarsePointer = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
  const reducedMotion = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const minDim = Math.min(window.innerWidth || 1280, window.innerHeight || 720);

  let maxTex = 4096;
  let glRenderer = '';
  if (renderer && typeof renderer.getContext === 'function') {
    try {
      const gl = renderer.getContext();
      if (gl) {
        maxTex = gl.getParameter(gl.MAX_TEXTURE_SIZE) || 4096;
        const dbg = gl.getExtension('WEBGL_debug_renderer_info');
        if (dbg) {
          glRenderer = String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || '');
        }
      }
    } catch {
      // Ignore restricted WebGL debug info queries
    }
  }

  const isSoftwareGl = /swiftshader|llvmpipe|software\s+rasterizer|microsoft\s+basic\s+render/i.test(glRenderer);
  const isLowEndGpu = isSoftwareGl || /mali-4|mali-t6|adreno\s*\(tm\)\s*[234]|powervr|intel.*hd.*(3000|4000)/i.test(glRenderer);
  const isMobileLike = coarsePointer && minDim < 760;

  // Conservative low-tier triggers: low core count, low RAM, small texture limit, save-data, or weak/software GPU
  if (
    saveData ||
    cores <= 2 ||
    (mem !== null && mem <= 2) ||
    maxTex < 4096 ||
    isLowEndGpu ||
    (isMobileLike && (cores <= 4 || (mem !== null && mem <= 4)))
  ) {
    return { quality: 'low', reason: isSoftwareGl ? 'software-webgl' : 'device-conservative', glRenderer, cores, mem };
  }

  // Reduced motion or mobile devices default conservatively to low/medium rather than high
  if (isMobileLike || reducedMotion) {
    return { quality: 'low', reason: reducedMotion ? 'reduced-motion' : 'mobile-conservative', glRenderer, cores, mem };
  }

  // Standard desktop / school computers conservatively default to 'medium' (never auto-starting at 'high')
  return { quality: 'medium', reason: 'balanced-default', glRenderer, cores, mem };
}

/**
 * Lightweight frame-time monitor with hysteresis & cooldown for automatic quality optimization.
 * Steps inside the single existing requestAnimationFrame loop (zero extra loops).
 */
export function createPerformanceMonitor({
  initialQuality = 'medium',
  manualQuality = false,
  onAutoDowngrade = () => {}
} = {}) {
  let currentQuality = isValidQuality(initialQuality) ? initialQuality : 'medium';
  let isManual = Boolean(manualQuality);
  let autoDowngraded = false;

  // Rolling circular buffer of recent active frame deltas (ms)
  const WINDOW_SIZE = 75;
  const samples = new Float32Array(WINDOW_SIZE);
  let writeIdx = 0;
  let sampleCount = 0;

  let consecutiveSlowWindows = 0;
  let lastSwitchTime = performance.now();
  let pausedUntil = performance.now() + 4500; // Initial startup warmup grace period
  let lastDowngradeReason = null;

  const SLOW_THRESHOLD_MS = 46;     // ~21.7 FPS sustained threshold
  const REQUIRED_SLOW_CHECKS = 2;   // Hysteresis: must stay slow across 2 consecutive check intervals
  const CHECK_INTERVAL_MS = 2200;
  const COOLDOWN_MS = 16000;        // Prevent rapid repeated tier drops
  let lastCheckTime = performance.now();

  function resetSamples(graceMs = 3000) {
    writeIdx = 0;
    sampleCount = 0;
    consecutiveSlowWindows = 0;
    pausedUntil = performance.now() + graceMs;
    lastCheckTime = pausedUntil;
  }

  function setQualityState(quality, manual) {
    if (isValidQuality(quality)) currentQuality = quality;
    isManual = Boolean(manual);
    if (isManual) autoDowngraded = false;
    lastSwitchTime = performance.now();
    resetSamples(3500);
  }

  function getAverageFrameMs() {
    if (sampleCount === 0) return 0;
    let sum = 0;
    for (let i = 0; i < sampleCount; i++) sum += samples[i];
    return sum / sampleCount;
  }

  /**
   * Call once per active rendered frame with raw wall-clock delta in ms.
   */
  function recordFrame(rawDtMs, now, { skip = false } = {}) {
    if (skip || document.hidden || rawDtMs <= 0 || rawDtMs > 2500) return;

    // Always collect lightweight frame stats for diagnostics (cap extreme spikes cleanly)
    samples[writeIdx] = Math.min(rawDtMs, 250);
    writeIdx = (writeIdx + 1) % WINDOW_SIZE;
    if (sampleCount < WINDOW_SIZE) sampleCount++;

    // Only auto-adjust if user has NOT manually selected a quality level and we aren't already at 'low'
    if (isManual || currentQuality === 'low') return;
    if (now < pausedUntil || now - lastSwitchTime < COOLDOWN_MS) return;
    if (sampleCount < 45 || now - lastCheckTime < CHECK_INTERVAL_MS) return;

    lastCheckTime = now;
    const avgMs = getAverageFrameMs();
    if (avgMs >= SLOW_THRESHOLD_MS) {
      consecutiveSlowWindows++;
      if (consecutiveSlowWindows >= REQUIRED_SLOW_CHECKS) {
        const nextIdx = Math.max(0, QUALITY_ORDER.indexOf(currentQuality) - 1);
        const nextQuality = QUALITY_ORDER[nextIdx];
        if (nextQuality !== currentQuality) {
          const prevQuality = currentQuality;
          currentQuality = nextQuality;
          autoDowngraded = true;
          lastDowngradeReason = `avgFrameMs=${avgMs.toFixed(1)}`;
          lastSwitchTime = now;
          resetSamples(5000);
          onAutoDowngrade(nextQuality, prevQuality, avgMs);
        }
      }
    } else if (avgMs < SLOW_THRESHOLD_MS * 0.82) {
      // Hysteresis recovery: clear slow counter only when comfortably below threshold
      consecutiveSlowWindows = 0;
    }
  }

  function getStats() {
    const avgMs = getAverageFrameMs();
    return {
      quality: currentQuality,
      manual: isManual,
      autoDowngraded,
      lastDowngradeReason,
      sampleCount,
      avgFrameMs: avgMs ? Number(avgMs.toFixed(1)) : 0,
      approxFps: avgMs > 0 ? Number((1000 / avgMs).toFixed(1)) : 0
    };
  }

  return {
    recordFrame,
    resetSamples,
    setQualityState,
    getStats
  };
}
