/**
 * Holographic Scientific Display Collection — Public Entry Point
 * Each display renders at 1024x512 on an independent HTMLCanvasElement
 * ready for direct use as a Three.js CanvasTexture.
 */

export { HoloDisplayBase, HOLO_WIDTH, HOLO_HEIGHT, HOLO_PALETTE } from './holo-core.js';
export { PhysicsDisplay, createPhysicsDisplay } from './displays/physics-display.js';
export { MathematicsDisplay, createMathematicsDisplay } from './displays/mathematics-display.js';
export { BiologyDisplay, createBiologyDisplay } from './displays/biology-display.js';
export { ChemistryDisplay, createChemistryDisplay } from './displays/chemistry-display.js';

import { createPhysicsDisplay } from './displays/physics-display.js';
import { createMathematicsDisplay } from './displays/mathematics-display.js';
import { createBiologyDisplay } from './displays/biology-display.js';
import { createChemistryDisplay } from './displays/chemistry-display.js';

/**
 * Create all four holographic displays with shared options.
 * @param {Object} [options]
 * @returns {{ physics: PhysicsDisplay, mathematics: MathematicsDisplay, biology: BiologyDisplay, chemistry: ChemistryDisplay }}
 */
export function createAllDisplays(options = {}) {
  return {
    physics: createPhysicsDisplay(options),
    mathematics: createMathematicsDisplay(options),
    biology: createBiologyDisplay(options),
    chemistry: createChemistryDisplay(options),
  };
}

/**
 * Helper to synchronize any display with a Three.js CanvasTexture.
 * Does not import Three.js — accepts any object with a `.needsUpdate` boolean.
 *
 * Example:
 *   const physics = createPhysicsDisplay({ autoStart: false });
 *   const texture = new THREE.CanvasTexture(physics.canvas);
 *   bindToThreeTexture(physics, texture);
 *   // Inside your Three.js animation loop:
 *   physics.step(deltaSeconds);
 */
export function bindToThreeTexture(display, threeCanvasTexture) {
  const previous = display.onRender;
  display.onRender = (canvas, time, instance) => {
    if (threeCanvasTexture) {
      threeCanvasTexture.needsUpdate = true;
    }
    if (previous) {
      previous(canvas, time, instance);
    }
  };
  if (threeCanvasTexture) {
    threeCanvasTexture.needsUpdate = true;
  }
  return threeCanvasTexture;
}
