// Phase C: Cinematic Camera Transition Controller for Holografické centrum 2.0.
// Smooth, interruptible, single-loop camera choreography coordinated with the rotating display carousel.
// Parameters are structured for future Phase D graphics quality / accessibility controls.

export const CAMERA_TRANSITION_CONFIG = {
  focusDuration: 0.90,      // seconds (within 0.6–1.2s target)
  switchDuration: 0.78,     // seconds when switching directly between two subjects
  returnDuration: 0.85,     // seconds when returning to main laboratory overview
  reducedDuration: 0.001,   // immediate transition for prefers-reduced-motion
  overviewDefaults: {
    yaw: 0.34,
    pitch: 0.22,
    dist: 27.0,
    lookX: 0,
    lookY: 1.8,
    lookZ: 0
  },
  desktopFocus: {
    yawOffset: 0.08,        // subtle cinematic framing angle shift (stays safely inside room walls)
    pitch: 0.145,           // calm eye-level view of floating display & projector beam
    dist: 20.6,             // comfortable focus distance (avoids excessive zoom or clipping)
    displayAngleOffset: -0.22, // frames display slightly left of center beside the right-side panel
    lookRightBias: 1.45,    // shifts camera target subtly right so display sits squarely in open left-center stage
    lookY: 2.05
  },
  mobileFocus: {
    yawOffset: 0.0,
    pitch: 0.08,
    dist: 26.5,             // balanced portrait framing without cropping display edges
    displayAngleOffset: 0.0,
    lookRightBias: 0.0,
    lookY: -2.1             // places focused display & beam squarely in the upper window above the bottom sheet
  },
  bounds: {
    minPitch: 0.06,
    maxPitch: 0.42,
    minDist: 16.5,
    maxDist: 44.0
  }
};

function clamp(v, a, b) {
  return Math.max(a, Math.min(b, v));
}

function normAngle(a) {
  return Math.atan2(Math.sin(a), Math.cos(a));
}

/**
 * Smooth acceleration and deceleration (cubic ease-in-out).
 */
function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

/**
 * Creates a self-contained camera & carousel transition controller that steps inside
 * the existing Three.js render loop (zero extra requestAnimationFrame loops).
 */
export function createCameraController(options = {}) {
  const orbitRadius = options.orbitRadius ?? 10.8;
  const subjectCount = options.subjectCount ?? 5;
  const cfg = CAMERA_TRANSITION_CONFIG;

  // Live interpolated state
  const state = {
    yaw: cfg.overviewDefaults.yaw,
    pitch: cfg.overviewDefaults.pitch,
    dist: cfg.overviewDefaults.dist,
    turn: -Math.PI / 5,
    lookX: cfg.overviewDefaults.lookX,
    lookY: cfg.overviewDefaults.lookY,
    lookZ: cfg.overviewDefaults.lookZ
  };

  // Manual targets (used when no scripted cinematic transition is running)
  const manual = {
    yaw: state.yaw,
    pitch: state.pitch,
    dist: state.dist,
    turn: state.turn,
    lookX: state.lookX,
    lookY: state.lookY,
    lookZ: state.lookZ
  };

  // Snapshot of the overview pose before focusing a subject so we restore cleanly on back/close
  let savedOverview = null;
  let activeSubjectId = null;

  // Single active cinematic transition (prevents overlapping/conflicting animations)
  let transition = null;
  let isTransitioning = false;

  function startTransition(to, duration, reducedMotion) {
    const effDuration = reducedMotion ? cfg.reducedDuration : Math.max(0.15, duration);
    if (effDuration <= 0.01) {
      // Immediate jump for prefers-reduced-motion
      state.yaw = manual.yaw = to.yaw;
      state.pitch = manual.pitch = clamp(to.pitch, cfg.bounds.minPitch, cfg.bounds.maxPitch);
      state.dist = manual.dist = clamp(to.dist, cfg.bounds.minDist, cfg.bounds.maxDist);
      state.turn = manual.turn = to.turn;
      state.lookX = manual.lookX = to.lookX;
      state.lookY = manual.lookY = to.lookY;
      state.lookZ = manual.lookZ = to.lookZ;
      transition = null;
      isTransitioning = false;
      return;
    }

    transition = {
      startTime: performance.now(),
      durationMs: effDuration * 1000,
      from: { ...state },
      to: {
        yaw: state.yaw + normAngle(to.yaw - state.yaw),
        pitch: clamp(to.pitch, cfg.bounds.minPitch, cfg.bounds.maxPitch),
        dist: clamp(to.dist, cfg.bounds.minDist, cfg.bounds.maxDist),
        turn: state.turn + normAngle(to.turn - state.turn),
        lookX: to.lookX,
        lookY: to.lookY,
        lookZ: to.lookZ
      }
    };
    isTransitioning = true;
  }

  /**
   * Smoothly focuses the camera & carousel on the selected subject display.
   */
  function focusSubject(subjectIndex, subjectId, { isMobile = false, reducedMotion = false } = {}) {
    if (subjectIndex < 0) {
      returnToOverview({ reducedMotion });
      return;
    }

    const wasOverview = activeSubjectId === null;
    if (wasOverview) {
      // Snapshot the user's current overview framing so returning feels completely natural
      savedOverview = {
        yaw: state.yaw,
        pitch: clamp(state.pitch, cfg.bounds.minPitch, cfg.bounds.maxPitch),
        dist: clamp(state.dist, cfg.bounds.minDist, cfg.bounds.maxDist),
        lookX: cfg.overviewDefaults.lookX,
        lookY: cfg.overviewDefaults.lookY,
        lookZ: cfg.overviewDefaults.lookZ
      };
    }

    activeSubjectId = subjectId;
    const preset = isMobile ? cfg.mobileFocus : cfg.desktopFocus;

    // Keep yaw anchored close to the laboratory's clean front-right axis to avoid ever clipping side walls
    const baseYaw = savedOverview ? clamp(savedOverview.yaw, 0.10, 0.56) : cfg.overviewDefaults.yaw;
    const targetYaw = clamp(baseYaw + preset.yawOffset, 0.14, 0.58);

    // Coordinate the carousel so the chosen display glides cleanly into the camera's natural focus line
    const targetDisplayAngle = targetYaw + preset.displayAngleOffset;
    const desiredTurn = targetDisplayAngle - (subjectIndex * Math.PI * 2) / subjectCount;

    // Compute world position of the focused display once aligned, plus gentle right-side panel framing bias
    const dispX = Math.sin(targetDisplayAngle) * orbitRadius;
    const dispZ = Math.cos(targetDisplayAngle) * orbitRadius;
    const camRightX = Math.cos(targetYaw);
    const camRightZ = -Math.sin(targetYaw);

    const lookX = dispX * 0.44 + camRightX * preset.lookRightBias;
    const lookZ = dispZ * 0.44 + camRightZ * preset.lookRightBias;
    const lookY = preset.lookY;

    const duration = wasOverview ? cfg.focusDuration : cfg.switchDuration;
    startTransition(
      {
        yaw: targetYaw,
        pitch: preset.pitch,
        dist: preset.dist,
        turn: desiredTurn,
        lookX,
        lookY,
        lookZ
      },
      duration,
      reducedMotion
    );
  }

  /**
   * Smoothly restores the previous laboratory overview framing.
   */
  function returnToOverview({ reducedMotion = false } = {}) {
    activeSubjectId = null;
    const target = savedOverview || cfg.overviewDefaults;
    savedOverview = null;

    startTransition(
      {
        yaw: target.yaw,
        pitch: target.pitch,
        dist: target.dist,
        turn: state.turn, // keep carousel where it is so there's no jarring snap
        lookX: cfg.overviewDefaults.lookX,
        lookY: cfg.overviewDefaults.lookY,
        lookZ: cfg.overviewDefaults.lookZ
      },
      cfg.returnDuration,
      reducedMotion
    );
  }

  /**
   * Resets to the initial default overview smoothly (or immediately under reduced motion).
   */
  function resetView({ reducedMotion = false } = {}) {
    activeSubjectId = null;
    savedOverview = null;
    startTransition(
      {
        yaw: cfg.overviewDefaults.yaw,
        pitch: cfg.overviewDefaults.pitch,
        dist: cfg.overviewDefaults.dist,
        turn: -Math.PI / 5,
        lookX: cfg.overviewDefaults.lookX,
        lookY: cfg.overviewDefaults.lookY,
        lookZ: cfg.overviewDefaults.lookZ
      },
      cfg.returnDuration,
      reducedMotion
    );
  }

  /**
   * Safely interrupts any running cinematic transition when the user manually interacts
   * (drag, wheel, pinch-zoom, or camera buttons) without causing any position jump.
   */
  function interrupt() {
    if (!transition) return;
    manual.yaw = state.yaw;
    manual.pitch = state.pitch;
    manual.dist = state.dist;
    manual.turn = state.turn;
    manual.lookX = state.lookX;
    manual.lookY = state.lookY;
    manual.lookZ = state.lookZ;
    transition = null;
    isTransitioning = false;
  }

  function addTurn(delta) {
    interrupt();
    manual.turn += delta;
  }

  function addPitch(delta) {
    interrupt();
    manual.pitch = clamp(manual.pitch + delta, cfg.bounds.minPitch, cfg.bounds.maxPitch);
  }

  function addDist(delta) {
    interrupt();
    manual.dist = clamp(manual.dist + delta, cfg.bounds.minDist, cfg.bounds.maxDist);
  }

  /**
   * Advances camera & carousel state by dt seconds and applies pose to Three.js camera.
   */
  function update(dt, camera, { autoRotate = false } = {}) {
    if (transition) {
      const rawT = Math.min(1, Math.max(0, (performance.now() - transition.startTime) / transition.durationMs));
      const e = easeInOutCubic(rawT);
      const { from, to } = transition;

      state.yaw = from.yaw + (to.yaw - from.yaw) * e;
      state.pitch = from.pitch + (to.pitch - from.pitch) * e;
      state.dist = from.dist + (to.dist - from.dist) * e;
      state.turn = from.turn + (to.turn - from.turn) * e;
      state.lookX = from.lookX + (to.lookX - from.lookX) * e;
      state.lookY = from.lookY + (to.lookY - from.lookY) * e;
      state.lookZ = from.lookZ + (to.lookZ - from.lookZ) * e;

      if (rawT >= 1) {
        manual.yaw = state.yaw;
        manual.pitch = state.pitch;
        manual.dist = state.dist;
        manual.turn = state.turn;
        manual.lookX = state.lookX;
        manual.lookY = state.lookY;
        manual.lookZ = state.lookZ;
        transition = null;
        isTransitioning = false;
      }
    } else {
      if (autoRotate && !activeSubjectId) {
        manual.turn += dt * 0.035;
      }
      const kTurn = 1 - Math.exp(-dt * 5.2);
      const kCam = 1 - Math.exp(-dt * 6.8);
      state.turn += normAngle(manual.turn - state.turn) * kTurn;
      state.yaw += normAngle(manual.yaw - state.yaw) * kCam;
      state.pitch += (manual.pitch - state.pitch) * kCam;
      state.dist += (manual.dist - state.dist) * kCam;
      state.lookX += (manual.lookX - state.lookX) * kCam;
      state.lookY += (manual.lookY - state.lookY) * kCam;
      state.lookZ += (manual.lookZ - state.lookZ) * kCam;
    }

    // Apply camera world position & lookAt target safely inside room bounds
    const camX = Math.sin(state.yaw) * Math.cos(state.pitch) * state.dist;
    const camY = 2.0 + Math.sin(state.pitch) * state.dist;
    const camZ = Math.cos(state.yaw) * Math.cos(state.pitch) * state.dist;
    camera.position.set(
      clamp(camX, -22.5, 22.5),
      clamp(camY, 0.8, 12.6),
      clamp(camZ, -19.5, 34.0)
    );
    camera.lookAt(state.lookX, state.lookY, state.lookZ);
  }

  return {
    config: cfg,
    state,
    focusSubject,
    returnToOverview,
    resetView,
    interrupt,
    addTurn,
    addPitch,
    addDist,
    update,
    isTransitioning: () => isTransitioning,
    getActiveSubject: () => activeSubjectId
  };
}
