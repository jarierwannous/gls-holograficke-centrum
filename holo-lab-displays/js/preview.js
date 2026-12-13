import { createAllDisplays } from './index.js';

const displays = createAllDisplays({
  autoStart: true,
  quality: 'auto',
});

// Expose displays & raw 1024x512 HTMLCanvasElements for Three.js CanvasTexture inspection/testing
window.holoDisplays = displays;
window.holoCanvases = {
  physics: displays.physics.canvas,
  mathematics: displays.mathematics.canvas,
  biology: displays.biology.canvas,
  chemistry: displays.chemistry.canvas,
};

const mounts = {
  physics: document.getElementById('mount-physics'),
  mathematics: document.getElementById('mount-mathematics'),
  biology: document.getElementById('mount-biology'),
  chemistry: document.getElementById('mount-chemistry'),
};

for (const [key, display] of Object.entries(displays)) {
  const container = mounts[key];
  if (container) {
    container.appendChild(display.canvas);
  }
}

// Pause / Resume control
const toggleBtn = document.getElementById('btn-toggle');
let paused = false;

toggleBtn.addEventListener('click', () => {
  paused = !paused;
  toggleBtn.textContent = paused ? 'Resume' : 'Pause';
  toggleBtn.setAttribute('aria-pressed', String(paused));
  for (const display of Object.values(displays)) {
    if (paused) display.pause();
    else display.start();
  }
});

// Quality selector
const qualitySel = document.getElementById('sel-quality');
qualitySel.addEventListener('change', (e) => {
  const level = e.target.value;
  for (const display of Object.values(displays)) {
    display.setQuality(level);
  }
});

// Speed selector
const speedSel = document.getElementById('sel-speed');
speedSel.addEventListener('change', (e) => {
  const spd = parseFloat(e.target.value) || 1;
  for (const display of Object.values(displays)) {
    display.speed = spd;
  }
});

// FPS readout
const fpsEl = document.getElementById('fps-readout');
setInterval(() => {
  if (paused) {
    fpsEl.textContent = 'PAUSED';
    return;
  }
  const avg = Math.round(
    (displays.physics.fps +
      displays.mathematics.fps +
      displays.biology.fps +
      displays.chemistry.fps) / 4
  );
  fpsEl.textContent = `${avg} FPS`;
}, 500);

// 1:1 Modal Inspector (temporarily moves the live canvas into the modal and returns it on close)
const modal = document.getElementById('inspect-modal');
const modalStage = document.getElementById('inspect-stage');
const modalTitle = document.getElementById('inspect-title');
const closeBtn = document.getElementById('inspect-close');
const backdrop = document.getElementById('inspect-backdrop');

let activeInspectKey = null;

function openInspect(key) {
  if (!displays[key]) return;
  if (activeInspectKey) closeInspect();
  activeInspectKey = key;
  modalTitle.textContent = `${key.toUpperCase()} — NATIVE 1024×512`;
  modalStage.appendChild(displays[key].canvas);
  modal.hidden = false;
}

function closeInspect() {
  if (!activeInspectKey) return;
  const key = activeInspectKey;
  activeInspectKey = null;
  if (mounts[key] && displays[key]) {
    mounts[key].appendChild(displays[key].canvas);
  }
  modal.hidden = true;
}

document.querySelectorAll('[data-inspect]').forEach((btn) => {
  btn.addEventListener('click', () => openInspect(btn.dataset.inspect));
});

closeBtn.addEventListener('click', closeInspect);
backdrop.addEventListener('click', closeInspect);
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeInspect();
});
