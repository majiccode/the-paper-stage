import { Renderer } from './core/renderer.js';
import { clamp } from './core/math.js';
import { CameraRig, CAMERA_PRESETS } from './core/camera.js';
import { Stage, STAGE } from './scene/stage.js';
import { SCENERY_PRESETS } from './scene/scenery.js';
import { VelvetCurtain } from './scene/curtain.js';
import { makePuppetTextures } from './actors/puppetTextures.js';
import { makeStickTexture } from './scene/stageTextures.js';
import { RagdollActor, CutoutActor } from './actors/actors.js';

const canvas = document.getElementById('stage-canvas');
const renderer = new Renderer(canvas);
const rig = new CameraRig();
renderer.camera = rig.camera;
const stage = new Stage();
const curtain = new VelvetCurtain();

const puppetTextures = makePuppetTextures();
const stickTexture = makeStickTexture();

const pip = new RagdollActor({
  id: 'pip',
  name: 'Pip',
  x: -1.75,
  z: 2.45,
  textures: puppetTextures.pip
});

const corvus = new CutoutActor({
  id: 'corvus',
  name: 'Corvus',
  x: 2.1,
  z: 2.72,
  y: 2.95,
  width: 2.02,
  texture: puppetTextures.crow,
  stickTexture
});

const actors = [pip, corvus];
let selectedActor = pip;
let activeCameraIndex = 0;
let activePresetId = 'empty';
let uiHidden = false;
let time = 0;
let statusClock = 0;
let demoCancelled = false;
let demoOpened = false;
let demoScenery = false;

const keys = new Set();
let drag = null;

const ui = {
  cameraList: document.getElementById('camera-list'),
  cameraName: document.getElementById('camera-name'),
  cameraCaption: document.getElementById('camera-caption'),
  curtainBtn: document.getElementById('curtain-btn'),
  curtainLabel: document.getElementById('curtain-label'),
  presetList: document.getElementById('preset-list'),
  layerList: document.getElementById('layer-list'),
  castList: document.getElementById('cast-list'),
  actorStatus: document.getElementById('actor-status'),
  fullscreenBtn: document.getElementById('fullscreen-btn'),
  hideUiBtn: document.getElementById('hide-ui-btn')
};

function resize() {
  const w = Math.max(320, window.innerWidth);
  const h = Math.max(240, window.innerHeight);
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  renderer.resize(w, h, dpr);
  rig.resize(w, h, dpr);
}

function cancelDemo() {
  demoCancelled = true;
}

function buildUI() {
  CAMERA_PRESETS.forEach((preset, index) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'camera-btn';
    btn.dataset.camera = String(index);
    const key = document.createElement('span');
    key.className = 'cam-key';
    key.textContent = preset.key;
    const label = document.createElement('span');
    label.textContent = preset.name;
    btn.append(key, label);
    btn.addEventListener('click', () => {
      setCamera(index);
      btn.blur();
    });
    ui.cameraList.appendChild(btn);
  });

  SCENERY_PRESETS.forEach((preset) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'chip';
    btn.dataset.preset = preset.id;
    btn.textContent = preset.name;
    btn.addEventListener('click', () => {
      cancelDemo();
      stage.setSceneryPreset(preset.id);
      activePresetId = preset.id;
      updateSceneryUI();
      btn.blur();
    });
    ui.presetList.appendChild(btn);
  });

  stage.scenery.layers.forEach((layer, index) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'layer-btn';
    btn.dataset.layer = String(index);
    const num = document.createElement('span');
    num.className = 'layer-num';
    num.textContent = String(index + 1).padStart(2, '0');
    const pipEl = document.createElement('span');
    pipEl.className = 'layer-pip';
    const name = document.createElement('span');
    name.className = 'layer-name';
    name.textContent = layer.name;
    const z = document.createElement('span');
    z.className = 'layer-z';
    z.textContent = `z ${layer.z >= 0 ? '+' : '−'}${Math.abs(layer.z).toFixed(2)}`;
    btn.append(num, pipEl, name, z);
    btn.title = `${layer.name} · depth z ${layer.z >= 0 ? '+' : '−'}${Math.abs(layer.z).toFixed(2)}`;
    btn.addEventListener('click', () => {
      cancelDemo();
      stage.scenery.toggleLayer(index);
      activePresetId = null;
      updateSceneryUI();
      btn.blur();
    });
    ui.layerList.appendChild(btn);
  });

  actors.forEach((actor) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'cast-btn';
    btn.dataset.actor = actor.id;
    const avatar = document.createElement('span');
    avatar.className = 'cast-avatar';
    avatar.textContent = actor.name[0];
    const nameWrap = document.createElement('span');
    nameWrap.className = 'cast-name';
    const strong = document.createElement('strong');
    strong.textContent = actor.name;
    const sub = document.createElement('span');
    sub.textContent = actor.kind === 'ragdoll' ? 'Marionette' : 'Cutout';
    nameWrap.append(strong, sub);
    const key = document.createElement('kbd');
    key.className = 'cast-key';
    key.textContent = 'Tab';
    btn.append(avatar, nameWrap, key);
    btn.addEventListener('click', () => {
      cancelDemo();
      selectActor(actor);
      btn.blur();
    });
    ui.castList.appendChild(btn);
  });
}

function updateCameraUI() {
  const preset = CAMERA_PRESETS[activeCameraIndex];
  ui.cameraName.textContent = preset.name;
  ui.cameraCaption.textContent = preset.caption;
  for (const btn of ui.cameraList.querySelectorAll('.camera-btn')) {
    btn.classList.toggle('active', Number(btn.dataset.camera) === activeCameraIndex);
  }
}

function updateCurtainUI() {
  const open = curtain.isOpen;
  ui.curtainLabel.textContent = open ? 'Close curtain' : 'Open curtain';
  ui.curtainBtn.classList.toggle('closed', !open);
}

function updateSceneryUI() {
  for (const btn of ui.presetList.querySelectorAll('.chip')) {
    btn.classList.toggle('active', btn.dataset.preset === activePresetId);
  }
  for (const btn of ui.layerList.querySelectorAll('.layer-btn')) {
    const layer = stage.scenery.layers[Number(btn.dataset.layer)];
    btn.classList.toggle('present', layer.present);
  }
}

function updateCastUI() {
  for (const btn of ui.castList.querySelectorAll('.cast-btn')) {
    btn.classList.toggle('active', btn.dataset.actor === selectedActor.id);
  }
  updateActorStatus();
}

function updateActorStatus() {
  const a = selectedActor;
  const depth = `${a.z >= 0 ? '+' : '−'}${Math.abs(a.z).toFixed(2)}`;
  const lift = `${a.lift >= 0 ? '+' : '−'}${Math.abs(a.lift).toFixed(2)}`;
  const facing = a.facing > 0 ? 'right' : 'left';
  const role = a.kind === 'ragdoll' ? 'Ragdoll marionette' : 'Cutout on a stick';
  ui.actorStatus.innerHTML = `${a.name} · ${role} · ${a.strings.length} strings<br>z ${depth} · facing ${facing} · jig lift ${lift}`;
}

function selectActor(actor) {
  selectedActor = actor;
  updateCastUI();
}

function cycleActor() {
  const index = actors.indexOf(selectedActor);
  selectActor(actors[(index + 1) % actors.length]);
}

function setCamera(index) {
  let i = typeof index === 'string'
    ? CAMERA_PRESETS.findIndex(p => p.id === index || p.name.toLowerCase() === index.toLowerCase())
    : Number(index);
  if (!Number.isFinite(i) || i < 0) return;
  activeCameraIndex = Math.max(0, Math.min(CAMERA_PRESETS.length - 1, Math.round(i)));
  rig.moveTo(activeCameraIndex);
  updateCameraUI();
}

function toggleCurtain() {
  cancelDemo();
  curtain.toggle();
  updateCurtainUI();
}

async function toggleFullscreen() {
  try {
    if (!document.fullscreenElement) {
      await document.documentElement.requestFullscreen?.();
    } else {
      await document.exitFullscreen?.();
    }
  } catch (error) {
    console.warn('Fullscreen is not available', error);
  }
}

function toggleUI(force) {
  uiHidden = typeof force === 'boolean' ? force : !uiHidden;
  document.body.classList.toggle('ui-hidden', uiHidden);
}

function isTypingTarget(target) {
  if (!target) return false;
  const tag = target.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
}

window.addEventListener('keydown', (event) => {
  if (isTypingTarget(event.target)) return;
  const focusedButton = document.activeElement && document.activeElement.tagName === 'BUTTON';
  if ((event.code === 'Space' || event.code === 'Enter') && focusedButton) return;

  if (event.code === 'Space') {
    event.preventDefault();
    if (!event.repeat) toggleCurtain();
    return;
  }
  if (event.code === 'Tab') {
    event.preventDefault();
    if (!event.repeat) cycleActor();
    return;
  }
  if (event.code === 'KeyH') {
    if (!event.repeat) toggleUI();
    return;
  }
  if (event.code === 'KeyF') {
    if (!event.repeat) toggleFullscreen();
    return;
  }
  if (/^Digit[1-5]$/.test(event.code)) {
    if (!event.repeat) setCamera(Number(event.code.slice(-1)) - 1);
    return;
  }
  if (event.code === 'Escape' && uiHidden) {
    toggleUI(false);
    return;
  }

  const handled = [
    'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown',
    'KeyW', 'KeyS', 'KeyQ', 'KeyE'
  ];
  if (handled.includes(event.code)) {
    event.preventDefault();
    keys.add(event.code);
    if (!event.repeat) cancelDemo();
  }
});

window.addEventListener('keyup', (event) => {
  keys.delete(event.code);
});

window.addEventListener('blur', () => keys.clear());

function applyKeyboardInput() {
  const moveX = (keys.has('ArrowRight') ? 1 : 0) - (keys.has('ArrowLeft') ? 1 : 0);
  const moveZ = (keys.has('ArrowDown') ? 1 : 0) - (keys.has('ArrowUp') ? 1 : 0);
  const lift = (keys.has('KeyW') ? 1 : 0) - (keys.has('KeyS') ? 1 : 0);
  const leftPull = keys.has('KeyQ');
  const rightPull = keys.has('KeyE');
  for (const actor of actors) {
    const active = actor === selectedActor;
    actor.input.moveX = active ? moveX : 0;
    actor.input.moveZ = active ? moveZ : 0;
    actor.input.lift = active ? lift : 0;
    actor.input.leftPull = active && leftPull;
    actor.input.rightPull = active && rightPull;
  }
}

function actorScreenAnchor(actor) {
  if (actor.kind === 'cutout') {
    return renderer.project(actor.x, actor.y, actor.z);
  }
  return renderer.project(actor.x, actor.y + 0.72, actor.z);
}

function pickActor(mx, my) {
  let best = null;
  let bestNorm = 1;
  for (const actor of actors) {
    const p = actorScreenAnchor(actor);
    if (!p) continue;
    const radius = Math.max(56, p.scale * (actor.kind === 'cutout' ? 1.12 : 1.08));
    const d = Math.hypot(mx - p.x, my - p.y);
    if (d <= radius) {
      const norm = d / radius;
      if (norm < bestNorm) {
        bestNorm = norm;
        best = actor;
      }
    }
  }
  return best;
}

function endDrag(event) {
  if (!drag) return;
  const actor = drag.actor;
  actor.dragActive = false;
  actor.dragMoving = 0;
  actor.moveDir = 0;
  try {
    if (event && canvas.hasPointerCapture?.(event.pointerId)) {
      canvas.releasePointerCapture(event.pointerId);
    }
  } catch {
    // pointer capture can already be gone after a cancel
  }
  drag = null;
  if (event) {
    const rect = canvas.getBoundingClientRect();
    canvas.style.cursor = pickActor(event.clientX - rect.left, event.clientY - rect.top) ? 'grab' : 'default';
  } else {
    canvas.style.cursor = 'default';
  }
}

canvas.addEventListener('pointerdown', (event) => {
  if (event.button !== undefined && event.button !== 0) return;
  const rect = canvas.getBoundingClientRect();
  const mx = event.clientX - rect.left;
  const my = event.clientY - rect.top;
  const hit = pickActor(mx, my);
  if (!hit) return;
  event.preventDefault();
  cancelDemo();
  selectActor(hit);
  const anchor = actorScreenAnchor(hit);
  drag = {
    actor: hit,
    pointerId: event.pointerId,
    startX: event.clientX,
    startY: event.clientY,
    lastX: event.clientX,
    startTargetX: hit.targetX,
    startTargetZ: hit.targetZ,
    pxPerUnit: Math.max(24, anchor ? anchor.scale : 60),
    lastMoveTime: performance.now()
  };
  hit.dragActive = true;
  hit.dragMoving = 0;
  try {
    canvas.setPointerCapture?.(event.pointerId);
  } catch {
    // synthetic pointers cannot be captured; dragging still works
  }
  canvas.style.cursor = 'grabbing';
});

canvas.addEventListener('pointermove', (event) => {
  const rect = canvas.getBoundingClientRect();
  if (drag && drag.pointerId === event.pointerId) {
    const actor = drag.actor;
    const dxPx = event.clientX - drag.startX;
    const dyPx = event.clientY - drag.startY;
    const stepX = event.clientX - drag.lastX;
    const pxPerUnit = Math.max(24, drag.pxPerUnit);

    actor.targetX = clamp(drag.startTargetX + dxPx / pxPerUnit, -6.05, 6.05);
    actor.targetZ = clamp(
      drag.startTargetZ + dyPx / (pxPerUnit * 0.82),
      STAGE.actorZMin,
      STAGE.actorZMax
    );
    if (Math.abs(dxPx) > 4) actor.facing = dxPx > 0 ? 1 : -1;

    if (Math.abs(stepX) > 0.15) {
      actor.dragMoving = stepX > 0 ? 1 : -1;
      drag.lastMoveTime = performance.now();
    }
    drag.lastX = event.clientX;
    return;
  }

  if (!drag) {
    const hit = pickActor(event.clientX - rect.left, event.clientY - rect.top);
    canvas.style.cursor = hit ? 'grab' : 'default';
  }
});

canvas.addEventListener('pointerup', (event) => {
  if (drag && drag.pointerId === event.pointerId) endDrag(event);
});

canvas.addEventListener('pointercancel', (event) => {
  if (drag && drag.pointerId === event.pointerId) endDrag(event);
});

canvas.addEventListener('lostpointercapture', (event) => {
  if (drag && drag.pointerId === event.pointerId) endDrag(null);
});

canvas.addEventListener('dblclick', () => {
  toggleFullscreen();
});

ui.curtainBtn.addEventListener('click', () => {
  toggleCurtain();
  ui.curtainBtn.blur();
});

ui.hideUiBtn.addEventListener('click', () => {
  toggleUI(true);
});

ui.fullscreenBtn.addEventListener('click', () => {
  toggleFullscreen();
  ui.fullscreenBtn.blur();
});

document.addEventListener('fullscreenchange', () => {
  const label = ui.fullscreenBtn.firstChild;
  if (label && label.nodeType === Node.TEXT_NODE) {
    label.textContent = document.fullscreenElement ? 'Exit fullscreen ' : 'Fullscreen ';
  }
});

window.addEventListener('resize', resize);

function updateDemo() {
  if (demoCancelled) return;
  if (!demoOpened && time > 0.85) {
    demoOpened = true;
    curtain.open();
    updateCurtainUI();
  }
  if (!demoScenery && time > 1.45) {
    demoScenery = true;
    stage.setSceneryPreset('storybook');
    activePresetId = 'storybook';
    updateSceneryUI();
  }
}

let lastTime = performance.now();

function frame(now) {
  const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
  lastTime = now;
  time += dt;

  updateDemo();
  applyKeyboardInput();
  if (drag) {
    if (performance.now() - drag.lastMoveTime > 110) {
      drag.actor.dragMoving = 0;
    }
  }
  rig.update(dt);
  stage.update(dt);
  curtain.update(dt);
  for (const actor of actors) actor.update(dt);

  renderer.begin(rig.camera);
  const items = [];
  for (const actor of actors) actor.buildItems(renderer, items);
  stage.render(renderer, items, curtain, time);

  statusClock += dt;
  if (statusClock > 0.12) {
    statusClock = 0;
    updateActorStatus();
  }

  requestAnimationFrame(frame);
}

buildUI();
resize();
stage.setSceneryPreset('empty', true);
activePresetId = 'empty';
updateSceneryUI();
updateCameraUI();
updateCurtainUI();
updateCastUI();

window.theatre = {
  renderer,
  rig,
  stage,
  curtain,
  actors,
  pip,
  corvus,
  selectActor,
  setCamera,
  toggleCurtain,
  STAGE
};

requestAnimationFrame(frame);
