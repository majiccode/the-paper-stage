import { Renderer } from './core/renderer.js';
import { clamp } from './core/math.js';
import { CameraRig, CAMERA_PRESETS } from './core/camera.js';
import { Stage, STAGE } from './scene/stage.js';
import { SCENERY_PRESETS } from './scene/scenery.js';
import { VelvetCurtain } from './scene/curtain.js';
import { makePuppetTextures } from './actors/puppetTextures.js';
import { makeStickTexture } from './scene/stageTextures.js';
import { ShowDirector } from './script/show.js';
import { TheatreSound } from './audio/sound.js';

const canvas = document.getElementById('stage-canvas');
const renderer = new Renderer(canvas);
const rig = new CameraRig();
renderer.camera = rig.camera;
const stage = new Stage();
const curtain = new VelvetCurtain();
const sound = new TheatreSound();
const requestedShow = new URLSearchParams(location.search).get('show')
  ?? (location.pathname.startsWith('/show=') ? decodeURIComponent(location.pathname.slice(6)) : null);
const presentationMode = requestedShow !== null;
const SHOW_ALIASES = {
  starwars: 'starwars/spotlight.json', spotlight: 'starwars/spotlight.json',
  rescue: 'starwars/rescue.json', demo: 'demo.json', amy: 'amy/valerie.json', valerie: 'amy/valerie.json'
};
function resolveShowPath(value) {
  const path = SHOW_ALIASES[value] ?? value.replace(/^\/?scripts\//, '');
  if (!/^[a-zA-Z0-9_-]+(?:\/[a-zA-Z0-9_-]+)*(?:\.json)?$/.test(path)) throw new Error('Invalid show path.');
  return path.endsWith('.json') ? path : `${path}.json`;
}
if (presentationMode) {
  document.body.classList.add('presentation-mode');
  document.documentElement.classList.add('presentation-loading');
}
function presentationError(error) {
  document.getElementById('performance-waiting-title').textContent = 'Performance unavailable';
  document.getElementById('performance-waiting-detail').textContent = 'The show could not be prepared. Please reload to try again.';
  console.error('Could not prepare presentation:', error);
}
function fitStageCamera() {
  if (!presentationMode && !document.fullscreenElement) { stage.presentationMode = false; return; }
  stage.presentationMode = true;
  rig.tween = null;
  rig.camera.setState([0, 2.9, 14.8], [0, 2.9, 0], 50);
  // Cover the viewport rather than letterboxing the stage.
  const phone = matchMedia('(pointer: coarse)').matches || renderer.width < 820;
  rig.camera.focal = phone
    ? Math.min(renderer.width * 10 / 16.5, renderer.height * 10 / 6.2) * 0.96
    : Math.max(renderer.width * 17.05 / 16.5, renderer.height * 11.8 / 5.8);
}

const puppetTextures = makePuppetTextures();
const stickTexture = makeStickTexture();

let actors = [];
let props = [];
let selectedActor = null;
let show = null;
let showReady = false;
let manualMode = false;
let activeCameraIndex = 0;
let activePresetId = 'empty';
let uiHidden = false;
let time = 0;
let statusClock = 0;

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
  hideUiBtn: document.getElementById('hide-ui-btn'),
  showTitle: document.getElementById('show-title'),
  soundBtn: document.getElementById('sound-btn'),
  soundVolume: document.getElementById('sound-volume'),
  showScriptSelect: document.getElementById('show-script-select'),
  showPlayBtn: document.getElementById('show-play-btn'),
  showRestartBtn: document.getElementById('show-restart-btn'),
  showPrevBtn: document.getElementById('show-prev-btn'),
  showNextBtn: document.getElementById('show-next-btn'),
  showSceneSelect: document.getElementById('show-scene-select'),
  showProgressFill: document.getElementById('show-progress-fill'),
  showStatus: document.getElementById('show-status')
};

function resize() {
  const w = Math.max(240, window.visualViewport?.width ?? window.innerWidth);
  const h = Math.max(200, window.visualViewport?.height ?? window.innerHeight);
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  renderer.resize(w, h, dpr);
  rig.resize(w, h, dpr);
  fitStageCamera();
}

function pauseShow() {
  manualMode = true;
  if (show && showReady && !show.paused && !show.isEnded) {
    show.setPaused(true);
  }
  updateShowUI();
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
      pauseShow();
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
      pauseShow();
      stage.scenery.toggleLayer(index);
      activePresetId = null;
      updateSceneryUI();
      btn.blur();
    });
    ui.layerList.appendChild(btn);
  });

}

function renderCastUI() {
  ui.castList.innerHTML = '';
  actors.forEach((actor) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'cast-btn';
    btn.dataset.actor = actor.id;
    btn.dataset.kind = actor.kind;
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
      selectActor(actor);
      btn.blur();
    });
    ui.castList.appendChild(btn);
  });
  selectedActor = actors.find((actor) => actor.visible) || actors[0] || null;
  updateCastUI();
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

function populateSceneSelect() {
  ui.showSceneSelect.innerHTML = '';
  if (!show) {
    ui.showSceneSelect.disabled = true;
    return;
  }
  const scenes = show.script.scenes;
  scenes.forEach((scene, index) => {
    const option = document.createElement('option');
    option.value = String(index);
    option.textContent = scene.name;
    ui.showSceneSelect.appendChild(option);
  });
  ui.showSceneSelect.disabled = !showReady || scenes.length <= 1;
}

function updateShowUI() {
  if (!show) {
    ui.showTitle.textContent = 'Loading…';
    ui.showStatus.textContent = 'Loading script…';
    ui.showPlayBtn.disabled = true;
    ui.showRestartBtn.disabled = true;
    ui.showPrevBtn.disabled = true;
    ui.showNextBtn.disabled = true;
    ui.showSceneSelect.disabled = true;
    ui.showProgressFill.style.width = '0%';
    return;
  }
  const st = show.getStatus();
  ui.showTitle.textContent = st.title;
  const ended = st.state === 'ended';
  ui.showPlayBtn.textContent = st.paused ? 'Play' : (ended ? 'Replay' : 'Pause');
  ui.showPlayBtn.disabled = !showReady;
  ui.showRestartBtn.disabled = !showReady || st.sceneIndex < 0;
  const multi = st.sceneCount > 1;
  ui.showPrevBtn.disabled = !showReady || !multi;
  ui.showNextBtn.disabled = !showReady || !multi;
  ui.showSceneSelect.disabled = !showReady || !multi;
  if (st.sceneIndex >= 0) ui.showSceneSelect.value = String(st.sceneIndex);

  const phase = st.paused ? 'Paused'
    : st.state === 'opening' ? 'Raising curtain'
    : st.state === 'performing' ? 'Performing'
    : st.state === 'closing' ? 'Lowering curtain'
    : st.state === 'ended' ? 'Show ended'
    : 'Ready';
  let status = `${phase} · ${st.sceneIndex + 1}/${st.sceneCount} ${st.sceneName}`;
  if (st.state === 'performing') {
    status += ` · ${st.sceneTime.toFixed(1)}s / ${st.duration.toFixed(1)}s`;
  }
  ui.showStatus.textContent = status;
  const pct = st.state === 'opening' ? 0 : st.progress * 100;
  ui.showProgressFill.style.width = `${pct.toFixed(1)}%`;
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
    btn.classList.toggle('active', selectedActor != null && btn.dataset.actor === selectedActor.id);
  }
  updateActorStatus();
}

function updateActorStatus() {
  const a = selectedActor;
  if (!a) {
    ui.actorStatus.innerHTML = 'No actor selected.';
    return;
  }
  const depth = `${a.z >= 0 ? '+' : '−'}${Math.abs(a.z).toFixed(2)}`;
  const lift = `${a.lift >= 0 ? '+' : '−'}${Math.abs(a.lift).toFixed(2)}`;
  const facing = a.facing > 0 ? 'right' : 'left';
  const role = a.kind === 'ragdoll' ? 'Ragdoll marionette' : 'Cutout on a stick';
  const action = a.performer && a.performer.current ? ` · action ${a.performer.current.name}` : '';
  ui.actorStatus.innerHTML = `${a.name} · ${role}${action}<br>z ${depth} · facing ${facing} · jig lift ${lift}`;
}

function selectActor(actor) {
  if (!actor) return;
  selectedActor = actor;
  updateCastUI();
}

function cycleActor() {
  const visible = actors.filter((actor) => actor.visible);
  const list = visible.length ? visible : actors;
  if (!list.length) return;
  const index = list.indexOf(selectedActor);
  selectActor(list[(index + 1) % list.length]);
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
  pauseShow();
  curtain.speed = 0.42;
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
  if (presentationMode) return;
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
    if (!event.repeat) {
      pauseShow();
      selectedActor?.performer?.cancel();
    }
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
    if (!actor.visible) continue;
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
  if (presentationMode) return;
  if (event.button !== undefined && event.button !== 0) return;
  const rect = canvas.getBoundingClientRect();
  const mx = event.clientX - rect.left;
  const my = event.clientY - rect.top;
  const hit = pickActor(mx, my);
  if (!hit) return;
  event.preventDefault();
  pauseShow();
  selectActor(hit);
  hit.performer?.cancel();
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
  if (presentationMode) return;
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
  if (presentationMode) return;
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

ui.showPlayBtn.addEventListener('click', () => {
  manualMode = false;
  if (show && showReady) {
    if (show.isEnded) show.start();
    else show.togglePause();
    updateShowUI();
  }
  ui.showPlayBtn.blur();
});

ui.showRestartBtn.addEventListener('click', () => {
  manualMode = false;
  if (show && showReady) {
    show.restartScene();
    updateShowUI();
  }
  ui.showRestartBtn.blur();
});

ui.showPrevBtn.addEventListener('click', () => {
  manualMode = false;
  if (show && showReady) {
    show.previousScene();
    updateShowUI();
  }
  ui.showPrevBtn.blur();
});

ui.showNextBtn.addEventListener('click', () => {
  manualMode = false;
  if (show && showReady) {
    show.nextScene();
    updateShowUI();
  }
  ui.showNextBtn.blur();
});

ui.showSceneSelect.addEventListener('change', () => {
  manualMode = false;
  if (show && showReady) {
    const index = Number(ui.showSceneSelect.value);
    if (Number.isFinite(index)) {
      show.requestScene(index);
      updateShowUI();
    }
  }
  ui.showSceneSelect.blur();
});

ui.showScriptSelect.addEventListener('change', () => initShow(ui.showScriptSelect.value));

ui.soundBtn.addEventListener('click', async () => {
  if (!sound.context) await sound.enable();
  else if (sound.enabled) sound.mute(true);
  else { await sound.enable(); sound.mute(false); }
  ui.soundBtn.textContent = sound.enabled ? 'Mute audio' : 'Enable audio';
  ui.soundBtn.setAttribute('aria-pressed', String(sound.enabled));
  if (show) sound.setPaused(show.paused);
});
ui.soundVolume.addEventListener('input', () => {
  sound.setVolume(Number(ui.soundVolume.value));
});
let audioObjectURL = null;
const audioFileStatus = document.getElementById('sound-file-status');
document.getElementById('sound-file').addEventListener('change', async event => {
  const file = event.target.files[0];
  if (!file) return;
  const previousURL = audioObjectURL;
  audioObjectURL = URL.createObjectURL(file);
  sound.overrideSrc = audioObjectURL;
  if (show?.musicStarted) sound.replaceTrack(show.scene.music, Math.max(0, show.sceneTime - (show.scene.music?.at ?? 0)), show.paused || show.state !== 'performing');
  if (previousURL) URL.revokeObjectURL(previousURL);
  audioFileStatus.textContent = file.name;
  try { await sound.enable(); } catch (error) { audioFileStatus.textContent = error.message; }
  ui.soundBtn.textContent = sound.enabled ? 'Mute audio' : 'Enable audio';
  ui.soundBtn.setAttribute('aria-pressed', String(sound.enabled));
});
document.getElementById('sound-file-reset').addEventListener('click', () => {
  sound.overrideSrc = null;
  if (show?.musicStarted) sound.replaceTrack(show.scene.music, Math.max(0, show.sceneTime - (show.scene.music?.at ?? 0)), show.paused || show.state !== 'performing');
  if (audioObjectURL) URL.revokeObjectURL(audioObjectURL);
  audioObjectURL = null;
  document.getElementById('sound-file').value = '';
  audioFileStatus.textContent = 'Using the show’s soundtrack';
});
sound.onFileError = message => { audioFileStatus.textContent = message; };

document.addEventListener('fullscreenchange', () => {
  const label = ui.fullscreenBtn.firstChild;
  if (label && label.nodeType === Node.TEXT_NODE) {
    label.textContent = document.fullscreenElement ? 'Exit fullscreen ' : 'Fullscreen ';
  }
});

window.addEventListener('resize', resize);
window.visualViewport?.addEventListener('resize', resize);
window.addEventListener('orientationchange', () => setTimeout(resize, 100));

let lastTime = performance.now();

function frame(now) {
  const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
  lastTime = now;
  const advancing = !show?.paused || manualMode;
  if (advancing) time += dt;

  if (show && showReady) show.update(dt);
  applyKeyboardInput();
  if (drag) {
    if (performance.now() - drag.lastMoveTime > 110) {
      drag.actor.dragMoving = 0;
    }
  }
  rig.update(dt);
  fitStageCamera();
  if (advancing) {
    stage.update(dt);
    curtain.update(dt);
    for (const actor of actors) actor.update(dt);
    if (show && showReady) show.updateProps(dt);
  }

  renderer.begin(rig.camera);
  const items = [];
  for (const actor of actors) actor.buildItems(renderer, items);
  if (show && showReady) show.buildItems(renderer, items);
  stage.render(renderer, items, curtain, time, actors, show?.dialogue);

  statusClock += dt;
  if (statusClock > 0.12) {
    statusClock = 0;
    updateActorStatus();
    updateCurtainUI();
    updateShowUI();
  }

  requestAnimationFrame(frame);
}

const fallbackScript = {
  title: 'Free Play',
  loop: true,
  curtain: { openDuration: 0.01, closeDuration: 0.01 },
  scenes: [
    {
      name: 'Free Play',
      duration: 3600,
      scenery: 'storybook',
      camera: 'front',
      props: [],
      actors: [
        { name: 'Pip', type: 'marionette', x: -1.75, z: 2.45, facing: 'right' },
        { name: 'Corvus', type: 'cutout', x: 2.1, z: 2.72, y: 2.95, width: 2.02, facing: 'left' }
      ]
    }
  ]
};

async function loadScript(path) {
  try {
    const response = await fetch(new URL(`../scripts/${path}`, import.meta.url), { cache: 'no-store' });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const script = await response.json();
    const assetRoot = new URL('../', import.meta.url);
    for (const scene of script.scenes ?? []) {
      if (scene.music?.src) scene.music.src = new URL(scene.music.src, assetRoot).href;
      for (const cue of scene.soundCues ?? []) if (cue.src) cue.src = new URL(cue.src, assetRoot).href;
    }
    return script;
  } catch (error) {
    if (presentationMode) throw error;
    console.warn(`Could not load scripts/${path}; falling back to free play.`, error);
    return fallbackScript;
  }
}

async function initShow(path = ui.showScriptSelect.value) {
  showReady = false;
  sound.stop();
  sound.setPaused(false);
  ui.showScriptSelect.disabled = true;
  try {
    const script = await loadScript(path);
    if (presentationMode && script.scenes.some(scene => scene.music?.src)) document.getElementById('audio-unlock').hidden = false;
    if (sound.context) sound.prepare(script.scenes[0]?.music?.src).catch(() => {});
    if (presentationMode) script.loop = false;
    show = new ShowDirector({
      script,
      stage,
      curtain,
      rig,
      textures: puppetTextures,
      stickTexture,
      sound,
      callbacks: {
        setCamera: (camera) => setCamera(camera),
        onScenery: (presetId) => {
          activePresetId = presetId;
          updateSceneryUI();
        },
        onSceneChange: (scene, sceneActors, sceneProps) => {
          endDrag(null);
          manualMode = false;
          actors = sceneActors;
          props = sceneProps;
          renderCastUI();
          populateSceneSelect();
          updateShowUI();
        },
        onPhase: () => updateShowUI()
      }
    });
    curtain.close();
    curtain.progress = 0;
    curtain.openEase = 0;
    populateSceneSelect();
    if (presentationMode) {
      // Prepare and upload scene textures behind the closed curtain before revealing WebGL.
      show.loadScene(0);
      await document.fonts.ready;
      await new Promise(resolve => requestAnimationFrame(() => {
        const items = [];
        renderer.begin(rig.camera);
        for (const actor of actors) actor.buildItems(renderer, items);
        show.buildItems(renderer, items);
        stage.render(renderer, items, curtain, time, actors, show.dialogue);
        resolve();
      }));
      await new Promise(resolve => requestAnimationFrame(resolve));
      const remainingWait = Math.max(0, 5000 - (performance.now() - (window.performanceWaitingStarted ?? 0)));
      await new Promise(resolve => setTimeout(resolve, remainingWait));
    }
    show.start();
    showReady = true;
    if (presentationMode) document.documentElement.classList.remove('presentation-loading');
    updateShowUI();
  } catch (error) {
    console.error('Could not start the show script:', error);
    showReady = false;
    ui.showStatus.textContent = `Script error: ${error.message}`;
    if (presentationMode) presentationError(error);
  } finally {
    ui.showScriptSelect.disabled = false;
  }
}

buildUI();
resize();
stage.setSceneryPreset('empty', true);
activePresetId = 'empty';
updateSceneryUI();
updateCameraUI();
updateCurtainUI();
renderCastUI();
updateShowUI();

window.theatre = {
  renderer,
  rig,
  stage,
  curtain,
  sound,
  get actors() { return actors; },
  get props() { return props; },
  get show() { return show; },
  presentationMode,
  get pip() { return actors.find((actor) => actor.name === 'Pip') || null; },
  get corvus() { return actors.find((actor) => actor.name === 'Corvus') || null; },
  selectActor,
  setCamera,
  toggleCurtain,
  STAGE
};

requestAnimationFrame(frame);
if (presentationMode) {
  try {
    const path = resolveShowPath(requestedShow);
    initShow(path);
  } catch (error) { presentationError(error); }
  // Browsers require a gesture to unlock sound; there is no overlay or control UI.
  const unlock = () => {
    sound.enable().then(() => { sound.prepare(show?.scene?.music?.src).catch(() => {}); sound.setPaused(show?.paused ?? false); }).catch(() => { document.getElementById('audio-unlock').hidden = false; });
  };
  sound.onUnlockNeeded = () => { document.getElementById('audio-unlock').hidden = false; };
  sound.onUnlocked = () => { document.getElementById('audio-unlock').hidden = true; };
  document.getElementById('audio-unlock').addEventListener('click', unlock);
  canvas.addEventListener('pointerdown', unlock);
  window.addEventListener('keydown', unlock);
  sound.enable().catch(() => {});
} else initShow();
