import { RagdollActor, CutoutActor } from '../actors/actors.js';
import { createPerformer, normalizeActionSpec } from '../actors/performance.js';
import { createProps } from '../scene/props.js';
import { SCENERY_PRESETS } from '../scene/scenery.js';
import { normalizeLighting } from '../scene/lighting.js';
import { DialogueCards, normalizeDialogue } from '../scene/dialogue.js';
import { normalizeSound } from '../audio/sound.js';
import { SPACE_CUTOUTS } from '../actors/starwars/spacecutouts.js';
import { clamp, lerp, smoothstep } from '../core/math.js';
import { STAGE } from '../scene/stage.js';

const POSE_ACTIONS = new Set([
  'collapse', 'lieDown', 'sitDown', 'crouchDown', 'standUp',
  'nod', 'wave', 'turnLeft', 'turnRight', 'jump',
  'talk', 'dance', 'sing', 'soulDance', 'bow', 'curtsy',
  'jacksonDance', 'hatWork',
  'livingPortrait',
  'clap', 'cheer', 'shrug', 'point', 'lookAt', 'wait',
  'playDrums', 'playBass', 'playGuitar', 'playKeys', 'playBanjo', 'playSaxophone', 'playTrumpet', 'playTrombone'
]);

const TYPE_ALIASES = {
  marionette: 'ragdoll',
  puppet: 'ragdoll',
  ragdoll: 'ragdoll',
  limbed: 'ragdoll',
  cutout: 'cutout',
  crow: 'cutout',
  bird: 'cutout',
  stick: 'cutout',
  flat: 'cutout'
};

function slugify(value) {
  return String(value ?? '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'actor';
}

function normalizeFacing(value) {
  if (value == null) return 1;
  if (typeof value === 'number') return value < 0 ? -1 : 1;
  const s = String(value).toLowerCase().trim();
  if (s === '-1' || s.startsWith('l')) return -1;
  return 1;
}

export function normalizeScript(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    throw new Error('Script JSON must be an object with a "scenes" array.');
  }
  const scenesRaw = Array.isArray(raw.scenes) ? raw.scenes : null;
  if (!scenesRaw || scenesRaw.length === 0) {
    throw new Error('Script must define at least one scene in "scenes".');
  }
  const title = raw.title ? String(raw.title) : 'Untitled Show';
  const globalCurtain = normalizeCurtain(raw.curtain, {});
  const scenes = scenesRaw.map((scene, index) => normalizeScene(scene, index, globalCurtain));
  return {
    title,
    music: raw.music ? { ...raw.music } : null,
    loop: raw.loop === true,
    curtain: globalCurtain,
    scenes
  };
}

function normalizeCurtain(curtain, fallback) {
  const base = {
    openDuration: fallback.openDuration ?? 1.6,
    closeDuration: fallback.closeDuration ?? 1.4
  };
  if (!curtain || typeof curtain !== 'object') return base;
  if (curtain.openDuration != null) {
    const v = Number(curtain.openDuration);
    if (Number.isFinite(v) && v >= 0) base.openDuration = v;
  }
  if (curtain.closeDuration != null) {
    const v = Number(curtain.closeDuration);
    if (Number.isFinite(v) && v >= 0) base.closeDuration = v;
  }
  if (curtain.open != null && curtain.openDuration == null) {
    const v = Number(curtain.open);
    if (Number.isFinite(v) && v >= 0) base.openDuration = v;
  }
  if (curtain.close != null && curtain.closeDuration == null) {
    const v = Number(curtain.close);
    if (Number.isFinite(v) && v >= 0) base.closeDuration = v;
  }
  return base;
}

function normalizeScene(scene, index, globalCurtain) {
  if (!scene || typeof scene !== 'object') {
    throw new Error(`Scene ${index + 1} must be an object.`);
  }
  const name = String(scene.name ?? scene.title ?? scene.id ?? `Scene ${index + 1}`);
  const id = scene.id ? String(scene.id) : slugify(name);

  let scenery = scene.scenery ?? scene.sceneryPreset ?? scene.preset ?? 'empty';
  if (scenery && typeof scenery === 'object') scenery = scenery.preset ?? scenery.id ?? 'empty';
  scenery = String(scenery);
  if (!SCENERY_PRESETS.some((p) => p.id === scenery)) {
    console.warn(`Scene "${name}" references unknown scenery preset "${scenery}", using "empty".`);
    scenery = 'empty';
  }

  const camera = scene.camera != null ? scene.camera : null;
  const curtain = normalizeCurtain(scene.curtain, globalCurtain);
  const lighting = normalizeLighting(scene.lighting ?? { mode: 'full', color: '#ffffff' });
  const lightingCues = (scene.lightingCues ?? []).map(normalizeLighting).sort((a,b)=>a.at-b.at);

  const actorsRaw = Array.isArray(scene.actors) ? scene.actors : [];
  const actors = [];
  const names = new Set();
  const ids = new Set();
  actorsRaw.forEach((actor, actorIndex) => {
    const normalized = normalizeActor(actor, actorIndex, name);
    const lowerName = normalized.name.toLowerCase();
    if (names.has(lowerName)) {
      throw new Error(`Scene "${name}" has more than one actor named "${normalized.name}".`);
    }
    names.add(lowerName);
    let actorId = normalized.id;
    if (!actorId || ids.has(actorId)) {
      actorId = `${slugify(normalized.name)}-${actorIndex + 1}`;
    }
    ids.add(actorId);
    normalized.id = actorId;
    actors.push(normalized);
  });

  const propsRaw = Array.isArray(scene.props) ? scene.props : [];
  const props = propsRaw.map((prop, propIndex) => normalizeProp(prop, propIndex, name));
  const music = scene.music ? { ...scene.music, at: Number(scene.music.at ?? 0) } : null;
  if (music && (!Number.isFinite(music.at) || music.at < 0)) throw new Error(`Scene "${name}" has an invalid music start time.`);
  const dialogue = [
    ...(scene.dialogue ?? []).map(cue => ({ actor: scene.dialogueActor, ...cue })),
    ...actorsRaw.flatMap(actor => (actor.dialogue ?? []).map(cue => ({ ...cue, actor: actor.name })))
  ].map(cue => {
    const normalized = normalizeDialogue(cue);
    if (cue.sungAt != null) normalized.at += music?.at ?? 0;
    return normalized;
  }).sort((a,b) => a.at-b.at);
  for (const cue of dialogue) {
    if (!actors.some(a => a.name.toLowerCase() === String(cue.actor).toLowerCase() || a.id === cue.actor)) throw new Error(`Scene "${name}" dialogue references unknown actor "${cue.actor}".`);
  }
  const soundCues = (scene.soundCues ?? []).map(normalizeSound).sort((a,b) => a.at-b.at);
  if (music && (!Number.isFinite(Number(music.volume ?? 0.3)) || Number(music.volume ?? 0.3) < 0 || Number(music.volume ?? 0.3) > 1 || !Number.isFinite(Number(music.tempo ?? 104)) || Number(music.tempo ?? 104) <= 0)) throw new Error(`Scene "${name}" has invalid music settings.`);
  for (const cue of [lighting, ...lightingCues]) for (const spot of cue.spots) {
    if (spot.actor && !actors.some(a => a.name.toLowerCase() === String(spot.actor).toLowerCase() || a.id === spot.actor)) {
      throw new Error(`Scene "${name}" spotlight references unknown actor "${spot.actor}".`);
    }
  }

  let maxEnd = 0;
  for (const cue of [...dialogue, ...soundCues]) maxEnd = Math.max(maxEnd, cue.at + cue.duration);
  for (const cue of lightingCues) maxEnd = Math.max(maxEnd, cue.at + cue.duration);
  for (const actor of actors) {
    for (const action of actor.actions) {
      maxEnd = Math.max(maxEnd, action.at + action.duration);
    }
  }

  let duration;
  if (scene.duration != null) {
    duration = Number(scene.duration);
    if (!Number.isFinite(duration) || duration <= 0) {
      throw new Error(`Scene "${name}" has an invalid "duration".`);
    }
    if (maxEnd > duration + 0.02) {
      console.warn(`Scene "${name}" duration ${duration}s is shorter than its last action (${maxEnd.toFixed(2)}s); extending.`);
      duration = maxEnd + 0.15;
    }
  } else {
    duration = Math.max(1.5, maxEnd + 0.8);
  }

  return {
    id,
    name,
    duration,
    scenery,
    camera,
    curtain,
    lighting,
    lightingCues,
    dialogue,
    soundCues,
    music,
    actors,
    props,
    source: scene
  };
}

function normalizeActor(actor, index, sceneName) {
  if (!actor || typeof actor !== 'object') {
    throw new Error(`Scene "${sceneName}" actor ${index + 1} must be an object.`);
  }
  const name = actor.name != null ? String(actor.name).trim() : (actor.id != null ? String(actor.id).trim() : '');
  if (!name) {
    throw new Error(`Scene "${sceneName}" actor ${index + 1} needs a "name".`);
  }
  const cutoutSettings = SPACE_CUTOUTS[actor.character];
  const typeRaw = actor.type ?? actor.kind ?? (cutoutSettings ? 'cutout' : (
    String(actor.actor ?? actor.puppet ?? '').toLowerCase() === 'crow' ? 'cutout' : 'marionette'
  ));
  const typeKey = String(typeRaw).toLowerCase().trim();
  const type = TYPE_ALIASES[typeKey];
  if (!type) {
    throw new Error(`Scene "${sceneName}" actor "${name}" has unknown type "${typeRaw}". Use "marionette" or "cutout".`);
  }
  const x = actor.x != null ? Number(actor.x) : 0;
  const z = actor.z != null ? Number(actor.z) : 2.2;
  if (!Number.isFinite(x) || !Number.isFinite(z)) {
    throw new Error(`Scene "${sceneName}" actor "${name}" has invalid x/z position.`);
  }
  const y = actor.y != null ? Number(actor.y) : (type === 'cutout' ? cutoutSettings?.y ?? 2.95 : null);
  if (y != null && !Number.isFinite(y)) {
    throw new Error(`Scene "${sceneName}" actor "${name}" has an invalid y position.`);
  }
  const width = actor.width != null ? Number(actor.width) : (type === 'cutout' ? cutoutSettings?.width ?? 2.02 : null);
  if (width != null && (!Number.isFinite(width) || width <= 0)) {
    throw new Error(`Scene "${sceneName}" actor "${name}" has an invalid width.`);
  }
  const hidden = actor.hidden === true || actor.startHidden === true || actor.offstage === true || Boolean(actor.offstage);
  const headScale = Number(actor.headScale ?? 1);
  if (!Number.isFinite(headScale) || headScale <= 0 || headScale > 4) throw new Error(`Actor "${name}" has an invalid headScale.`);
  const actionsRaw = Array.isArray(actor.actions) ? actor.actions : [];
  const actions = actionsRaw.map((action, actionIndex) => {
    try {
      return normalizeActionSpec(action);
    } catch (error) {
      throw new Error(`Scene "${sceneName}" actor "${name}" action ${actionIndex + 1}: ${error.message}`);
    }
  }).sort((a, b) => a.at - b.at);

  return {
    id: actor.id != null ? slugify(actor.id) : slugify(name),
    name,
    type,
    character: actor.character ?? actor.puppet ?? 'pip',
    x,
    y,
    z,
    width,
    facing: normalizeFacing(actor.facing),
    headScale,
    stickOnly: actor.stickOnly ?? Boolean(cutoutSettings),
    visible: actor.visible !== false && !hidden,
    carryHand: actor.carryHand === 'left' ? 'left' : 'right',
    actions
  };
}

function normalizeProp(prop, index, sceneName) {
  if (!prop || typeof prop !== 'object') {
    throw new Error(`Scene "${sceneName}" prop ${index + 1} must be an object.`);
  }
  const name = prop.name != null ? String(prop.name) : `Prop ${index + 1}`;
  const type = prop.type ?? prop.kind ?? 'letter';
  const x = prop.x != null ? Number(prop.x) : 0;
  const z = prop.z != null ? Number(prop.z) : 1.6;
  const y = prop.y != null ? Number(prop.y) : 0;
  const width = prop.width != null ? Number(prop.width) : null;
  if (width != null && (!Number.isFinite(width) || width <= 0)) {
    throw new Error(`Scene "${sceneName}" prop "${name}" has an invalid width.`);
  }
  if (![x, y, z].every(Number.isFinite)) {
    throw new Error(`Scene "${sceneName}" prop "${name}" has an invalid position.`);
  }
  return {
    ...prop,
    id: prop.id != null ? slugify(prop.id) : slugify(name),
    name,
    type: String(type),
    x,
    y,
    z,
    width
  };
}

export class ShowDirector {
  constructor(options) {
    this.script = normalizeScript(options.script);
    this.stage = options.stage;
    this.curtain = options.curtain;
    this.rig = options.rig;
    this.textures = options.textures;
    this.stickTexture = options.stickTexture;
    this.callbacks = options.callbacks || {};
    this.sound = options.sound ?? null;
    this.dialogue = new DialogueCards();
    this.actors = [];
    this.props = [];
    this.schedules = [];
    this.scene = null;
    this.sceneIndex = -1;
    this.state = 'idle';
    this.sceneTime = 0;
    this.elapsed = 0;
    this.paused = false;
    this.pendingSceneIndex = null;
    this.ctx = null;
    this.projectiles = []; this.shotCount = 0;
  }

  get sceneCount() {
    return this.script.scenes.length;
  }

  get currentScene() {
    return this.scene;
  }

  get progress() {
    if (!this.scene || this.scene.duration <= 0) return 0;
    return Math.min(1, Math.max(0, this.sceneTime / this.scene.duration));
  }

  get isEnded() {
    return this.state === 'ended';
  }

  get syncAudio() {
    return this.scene?.music?.sync === true && this.sound?.music?.src && this.sound.hasPlaybackClock;
  }

  startMusic() {
    this.musicStarted = true;
    if (this.script.music) {
      if (!this.scoreStarted) { this.sound?.setMusic(this.script.music); this.scoreStarted = true; }
    } else this.sound?.setMusic(this.scene.music);
  }

  start() {
    this.sound?.stop();
    this.scoreStarted = false;
    this.paused = false;
    this.beginScene(0);
  }

  makeContext() {
    const director = this;
    return {
      get sceneTime() { return director.sceneTime; },
      actors: this.actors,
      props: this.props,
      getActor: (name) => this.findActor(name),
      lighting: this.stage.lighting,
      sound: this.sound,
      fire: (actor, target, spec) => this.fire(actor, target, spec)
    };
  }

  findActor(name) {
    if (!name) return null;
    const key = String(name).trim().toLowerCase();
    return this.actors.find((actor) =>
      actor.name.toLowerCase() === key || actor.id.toLowerCase() === key
    ) || null;
  }

  createActor(def) {
    let actor;
    if (def.type === 'ragdoll') {
      actor = new RagdollActor({
        id: def.id,
        name: def.name,
        x: def.x,
        z: def.z,
        facing: def.facing,
        visible: def.visible,
        carryHand: def.carryHand,
        textures: this.textures[def.character] || this.textures.pip,
        headScale: def.headScale
      });
      actor.homeX = def.x;
      actor.homeZ = def.z;
      actor.homeY = 0.88;
      actor.stageElevation = Math.max(0, (def.y ?? 0.88) - 0.88);
      if (actor.stageElevation) actor.teleport(def.x, def.z, { y: 0.88 + actor.stageElevation });
    } else {
      const y = def.y ?? 2.95;
      actor = new CutoutActor({
        id: def.id,
        name: def.name,
        x: def.x,
        z: def.z,
        y,
        width: def.width ?? 2.02,
        facing: def.facing,
        visible: def.visible,
        carryHand: def.carryHand,
        texture: this.textures[def.character]?.width ? this.textures[def.character] : this.textures.crow,
        stickOnly: def.stickOnly,
        stickTexture: this.stickTexture
      });
      actor.homeX = def.x;
      actor.homeZ = def.z;
      actor.homeY = y;
    }
    actor.performer = createPerformer(actor);
    actor.character = def.character;
    return actor;
  }

  addActor(raw) {
    const def = normalizeActor(raw, this.actors.length, this.scene.name);
    if (this.findActor(def.name)) throw new Error(`An actor named "${def.name}" is already in this scene.`);
    def.id = `${def.id}-${this.actors.length}`;
    const actor = this.createActor(def);
    this.actors.push(actor);
    this.scene.actors.push(def);
    this.schedules.push({ actions: def.actions, next: 0 });
    this.ctx = this.makeContext();
    return actor;
  }

  loadScene(index) {
    const scene = this.script.scenes[index];
    if (!scene) return;
    this.sceneIndex = index;
    this.scene = scene;
    this.sceneTime = 0;
    this.elapsed = 0;
    this.pendingSceneIndex = null;
    this.stage.setSceneryPreset(scene.scenery, true);
    this.stage.lighting.reset(scene.lighting);
    this.dialogue.reset();
    this.nextDialogue = 0;
    this.nextSoundCue = 0;
    if (!this.script.music) this.sound?.stop();
    this.projectiles = [];
    this.musicStarted = false;
    this.nextLightingCue = 0;
    this.saberContacts = new Map();
    if (this.callbacks.onScenery) this.callbacks.onScenery(scene.scenery);
    this.actors = scene.actors.map((def) => this.createActor(def));
    this.props = createProps(scene.props);
    for (let i = 0; i < scene.props.length; i++) {
      const def = scene.props[i];
      if (def.heldBy) {
        const holder = this.findActor(def.heldBy);
        if (!holder) throw new Error(`Prop "${def.name}" references unknown holder "${def.heldBy}".`);
        this.props[i].heldBy = holder;
      }
      if (!def.carriedBy) continue;
      const carrier = this.findActor(def.carriedBy);
      if (!carrier) throw new Error(`Prop "${def.name}" references unknown carrier "${def.carriedBy}".`);
      const prop = this.props[i];
      prop.carriedBy = carrier;
      prop.carrierHand = def.hand === 'left' ? 'left' : 'right';
      carrier.carriedProp = prop;
      carrier.carryHand = def.hand === 'left' ? 'left' : 'right';
      const point = carrier.getCarryPoint();
      prop.renderX = point.x; prop.renderY = point.y; prop.renderZ = point.z + 0.06;
    }
    this.ctx = this.makeContext();
    this.schedules = scene.actors.map((def) => ({
      actions: def.actions,
      next: 0
    }));
    if (scene.camera != null && this.callbacks.setCamera) {
      this.callbacks.setCamera(scene.camera);
    }
    if (this.callbacks.onSceneChange) {
      this.callbacks.onSceneChange(scene, this.actors, this.props);
    }
  }

  seek(time) {
    if (!this.scene) return;
    const t = clamp(Number(time) || 0, 0, this.scene.duration);
    this.state = 'performing';
    this.paused = true;
    this.sceneTime = t;
    this.elapsed = t;
    this.pendingSceneIndex = null;
    this.projectiles = [];
    this.musicStarted = false;
    this.saberContacts = new Map();
    this.curtain.speed = 100;
    this.curtain.open();
    this.curtain.progress = 1;
    this.curtain.openEase = 1;
    this.dialogue.reset();
    this.ctx = this.makeContext();
    for (let i = 0; i < this.props.length; i++) {
      const prop = this.props[i], def = this.scene.props[i];
      if (!def) continue;
      prop.homeX = def.x;
      prop.homeZ = def.z;
      prop.surfaceY = def.y;
      prop.restY = def.y + prop.height / 2;
      prop.renderX = prop.homeX;
      prop.renderY = prop.restY;
      prop.renderZ = prop.homeZ;
      prop.carriedBy = null;
      prop.heldBy = null;
      prop.lastCarrier = null;
      prop.saberPose = null;
      prop.angle = def.angle ?? 0;
    }
    for (let i = 0; i < this.actors.length; i++) {
      const actor = this.actors[i], def = this.scene.actors[i];
      if (def) this.seekActor(actor, def, t);
    }
    for (let i = 0; i < this.props.length; i++) {
      const prop = this.props[i], def = this.scene.props[i];
      if (!def) continue;
      if (def.heldBy) prop.heldBy = this.findActor(def.heldBy);
      if (def.carriedBy) {
        const carrier = this.findActor(def.carriedBy);
        if (carrier) {
          prop.carriedBy = carrier;
          prop.carrierHand = def.hand === 'left' ? 'left' : 'right';
          carrier.carriedProp = prop;
          carrier.carryHand = prop.carrierHand;
          const point = carrier.getCarryPoint();
          prop.renderX = point.x;
          prop.renderY = point.y;
          prop.renderZ = point.z + 0.06;
        }
      }
    }
    this.stage.lighting.reset(this.scene.lighting);
    for (const cue of this.scene.lightingCues) {
      if (cue.at > t) break;
      if (cue.mode !== 'flash') this.stage.lighting.reset(cue);
    }
    this.dialogue.sync(this.scene.dialogue, name => this.findActor(name), t);
    const nextAt = (list) => {
      const i = list.findIndex(cue => cue.at > t);
      return i < 0 ? list.length : i;
    };
    this.schedules = this.scene.actors.map(def => {
      const next = def.actions.findIndex(action => action.at > t);
      return { actions: def.actions, next: next < 0 ? def.actions.length : next };
    });
    this.nextDialogue = nextAt(this.scene.dialogue);
    this.nextLightingCue = nextAt(this.scene.lightingCues);
    this.nextSoundCue = nextAt(this.scene.soundCues);
    for (const actor of this.actors) {
      if (actor.performer) actor.performer.paused = true;
    }
    this.sound?.setPaused(true);
    if (this.callbacks.onPhase) this.callbacks.onPhase('paused', this.scene, this);
  }

  seekActor(actor, def, t) {
    const cutout = actor.kind === 'cutout';
    let x = def.x, z = def.z;
    let y = cutout ? (def.y ?? 2.95) : 0.88;
    let visible = def.visible;
    let facing = def.facing ?? 1;
    let activePose = null;
    let activeMotion = null;
    for (const action of def.actions) {
      if (action.at > t) break;
      const end = action.at + action.duration;
      const u = clamp((t - action.at) / action.duration, 0, 1);
      const k = smoothstep(0, 1, u);
      if (action.action === 'enterLeft' || action.action === 'enterRight') {
        const side = action.action === 'enterLeft' ? -1 : 1;
        const startX = side * (STAGE.halfWidth + 2.8);
        const destX = action.x != null ? action.x : def.x;
        const destZ = action.z != null ? action.z : def.z;
        const baseY = cutout ? (def.y ?? 2.95) : 0.88;
        if (t < end) {
          activeMotion = { action, local: t - action.at, data: { startX, endX: destX, endZ: destZ, baseY } };
          activePose = null;
          x = lerp(startX, destX, k);
          z = destZ;
          y = baseY;
          visible = true;
          facing = destX >= startX ? 1 : -1;
        } else {
          x = destX;
          z = destZ;
          y = baseY;
          visible = true;
          facing = destX >= startX ? 1 : -1;
        }
      } else if (action.action === 'exitLeft' || action.action === 'exitRight') {
        const side = action.action === 'exitLeft' ? -1 : 1;
        const startX = visible ? x : side * (STAGE.halfWidth + 3);
        const startZ = z;
        const endX = side * (STAGE.halfWidth + 3);
        if (t < end) {
          activeMotion = { action, local: t - action.at, data: { startX, startZ, endX, baseY: y } };
          activePose = null;
          x = lerp(startX, endX, k);
          z = startZ;
          visible = true;
          facing = side;
        } else {
          x = endX;
          z = startZ;
          visible = false;
          facing = side;
        }
      } else if (action.action === 'walkTo' || action.action === 'runTo' || action.action === 'moonwalk') {
        const startX = x, startZ = z;
        const endX = action.x != null ? action.x : startX;
        const endZ = action.z != null ? action.z : startZ;
        if (t < end) {
          activeMotion = { action, local: t - action.at, data: { startX, startZ, endX, endZ, baseY: y, rootX: startX, rootZ: startZ } };
          activePose = null;
          x = lerp(startX, endX, action.action === 'moonwalk' ? u : k);
          z = lerp(startZ, endZ, k);
        } else {
          x = endX;
          z = endZ;
        }
        if (action.action === 'moonwalk') facing = action.facing === 'left' ? -1 : 1;
        else if (endX > startX + 0.001) facing = 1;
        else if (endX < startX - 0.001) facing = -1;
      } else if (action.action === 'flyTo') {
        const startX = x, startY = y, startZ = z;
        const endX = action.x != null ? action.x : startX;
        const endY = action.y != null ? action.y : startY;
        const endZ = action.z != null ? action.z : startZ;
        if (t < end) {
          activeMotion = { action, local: t - action.at, data: { startX, startY, startZ, endX, endY, endZ } };
          activePose = null;
          x = lerp(startX, endX, k);
          y = lerp(startY, endY, k);
          z = lerp(startZ, endZ, k);
        } else {
          x = endX;
          y = endY;
          z = endZ;
        }
        visible = true;
        facing = endX >= startX ? 1 : -1;
      } else if (t < end && POSE_ACTIONS.has(action.action)) {
        activePose = { action, local: t - action.at };
        activeMotion = null;
      }
    }
    if (actor.performer) {
      actor.performer.cancel();
      actor.performer.paused = true;
      actor.performer.held = null;
    }
    actor.dragActive = false;
    actor.dragMoving = 0;
    actor.scriptedMoving = false;
    actor.scriptedMoveDir = 0;
    actor.lift = actor.liftTarget = 0;
    actor.pullL = actor.pullLTarget = 0;
    actor.pullR = actor.pullRTarget = 0;
    actor.gait = 0;
    actor.moveDir = 0;
    actor.singing = false;
    actor.playingInstrument = null;
    actor.carriedProp = null;
    actor.carryHand = def.carryHand ?? 'right';
    actor.visible = visible;
    actor.facing = facing;
    actor.targetX = actor.jigX = x;
    actor.targetZ = actor.z = z;
    if (cutout) {
      actor.teleport(x, z, { y });
      actor.x = x;
      actor.y = y;
    } else {
      actor.teleport(x, z, { y: 0.88 + (actor.stageElevation ?? 0) });
      actor.x = x;
    }
    if (activeMotion) actor.performer?.seek?.(activeMotion.action, activeMotion.local, this.ctx, { data: activeMotion.data, x, y, z });
    if (activePose) actor.performer?.seek?.(activePose.action, activePose.local, this.ctx);
  }

  beginScene(index) {
    this.loadScene(index);
    const scene = this.scene;
    if (!scene) return;
    this.state = 'opening';
    const openDuration = Math.max(0, scene.curtain.openDuration);
    this.curtain.speed = openDuration > 0.01 ? 1 / openDuration : 100;
    this.curtain.open();
    if (openDuration <= 0.01) {
      this.curtain.progress = 1;
      this.curtain.openEase = 1;
    }
    if ((scene.music?.at ?? 0) === 0) this.startMusic();
    if (this.callbacks.onPhase) this.callbacks.onPhase('opening', scene, this);
  }

  requestScene(index) {
    const count = this.sceneCount;
    if (count === 0 || !Number.isFinite(index)) return;
    this.setPaused(false);
    const target = ((Math.round(index) % count) + count) % count;
    if (this.state === 'idle' || this.state === 'ended') {
      this.paused = false;
      this.beginScene(target);
      return;
    }
    if (this.state === 'opening' && this.curtain.progress < 0.03) {
      this.pendingSceneIndex = null;
      this.paused = false;
      this.beginScene(target);
      return;
    }
    this.pendingSceneIndex = target;
    this.state = 'closing';
    const scene = this.scene;
    const closeDuration = Math.max(0, scene?.curtain?.closeDuration ?? this.script.curtain.closeDuration ?? 1.4);
    this.curtain.speed = closeDuration > 0.01 ? 1 / closeDuration : 100;
    if (closeDuration <= 0.01) {
      this.curtain.close();
      this.curtain.progress = 0;
      this.curtain.openEase = 0;
    } else {
      this.curtain.close();
    }
    if (this.callbacks.onPhase) this.callbacks.onPhase('closing', scene, this);
  }

  restartScene() {
    if (this.sceneIndex < 0) return;
    this.paused = false;
    this.requestScene(this.sceneIndex);
  }

  nextScene() {
    if (this.sceneCount === 0) return;
    this.paused = false;
    const next = this.sceneIndex + 1;
    if (next >= this.sceneCount) {
      if (this.script.loop) this.requestScene(0);
      else if (this.sceneIndex >= 0) this.restartScene();
      return;
    }
    this.requestScene(next);
  }

  previousScene() {
    if (this.sceneCount === 0) return;
    this.paused = false;
    const prev = this.sceneIndex - 1;
    this.requestScene(prev < 0 ? this.sceneCount - 1 : prev);
  }

  togglePause() {
    if (this.state === 'ended') {
      this.start();
      return false;
    }
    return this.setPaused(!this.paused);
  }

  setPaused(value) {
    const next = Boolean(value);
    if (this.paused === next) return this.paused;
    this.paused = next;
    this.sound?.setPaused(next);
    for (const actor of this.actors) actor.performer.paused = next;
    if (this.callbacks.onPhase) this.callbacks.onPhase('paused', this.scene, this);
    return this.paused;
  }

  startDueActions() {
    while (this.nextDialogue < this.scene.dialogue.length && this.scene.dialogue[this.nextDialogue].at <= this.sceneTime + 1e-5) {
      const cue = this.scene.dialogue[this.nextDialogue++];
      this.dialogue.start(cue, this.findActor(cue.actor));
    }
    while (this.nextSoundCue < this.scene.soundCues.length && this.scene.soundCues[this.nextSoundCue].at <= this.sceneTime + 1e-5) {
      this.sound?.effect(this.scene.soundCues[this.nextSoundCue++]);
    }
    while (this.nextLightingCue < this.scene.lightingCues.length && this.scene.lightingCues[this.nextLightingCue].at <= this.sceneTime + 1e-5) {
      this.stage.lighting.cue(this.scene.lightingCues[this.nextLightingCue++]);
    }
    for (let i = 0; i < this.actors.length; i++) {
      const schedule = this.schedules[i];
      if (!schedule) continue;
      const actor = this.actors[i];
      while (schedule.next < schedule.actions.length && schedule.actions[schedule.next].at <= this.sceneTime + 1e-5) {
        const spec = schedule.actions[schedule.next];
        schedule.next++;
        if (actor.performer) actor.performer.start(spec, this.ctx);
      }
    }
  }

  advanceScene() {
    if (this.pendingSceneIndex != null) {
      const target = this.pendingSceneIndex;
      this.pendingSceneIndex = null;
      this.beginScene(target);
      return;
    }
    const next = this.sceneIndex + 1;
    if (next < this.sceneCount) {
      this.beginScene(next);
    } else if (this.script.loop) {
      this.beginScene(0);
    } else {
      this.state = 'ended';
      this.sound?.stop();
      if (this.callbacks.onPhase) this.callbacks.onPhase('ended', this.scene, this);
    }
  }

  update(dt) {
    if (this.paused || this.state === 'idle' || this.state === 'ended') return;
    const step = Math.min(dt, 0.1);
    this.elapsed += step;
    if (this.state === 'opening') {
      const openDuration = this.scene?.curtain?.openDuration ?? 0;
      if (this.curtain.progress >= 0.995 || openDuration <= 0.01) {
        this.state = 'performing';
        this.sceneTime = 0;
        if (this.callbacks.onPhase) this.callbacks.onPhase('performing', this.scene, this);
        this.startDueActions();
      }
      return;
    }
    if (this.state === 'performing') {
      const synced = this.syncAudio;
      const musicAt = this.scene.music?.at ?? 0;
      this.sceneTime = synced && !this.sound.playbackEnded && this.musicStarted ? musicAt + this.sound.getPlaybackTime() : this.sceneTime + step;
      if (!this.musicStarted && this.sceneTime >= musicAt) {
        this.startMusic();
        if (this.syncAudio) this.sceneTime = musicAt;
      }
      this.startDueActions();
      if (this.sceneTime >= this.scene.duration) {
        this.sceneTime = this.scene.duration;
        this.state = 'closing';
        const closeDuration = Math.max(0, this.scene.curtain.closeDuration);
        this.curtain.speed = closeDuration > 0.01 ? 1 / closeDuration : 100;
        if (closeDuration <= 0.01) {
          this.curtain.close();
          this.curtain.progress = 0;
          this.curtain.openEase = 0;
        } else {
          this.curtain.close();
        }
        if (this.callbacks.onPhase) this.callbacks.onPhase('closing', this.scene, this);
      }
      return;
    }
    if (this.state === 'closing') {
      const closeDuration = this.scene?.curtain?.closeDuration ?? 1.4;
      if (this.curtain.progress <= 0.005 || closeDuration <= 0.01) {
        this.advanceScene();
      }
    }
  }

  updateProps(dt) {
    for (const prop of this.props) prop.update(dt);
    this.stage.lighting.update(dt);
    if (this.scene.music?.sync === true && this.state === 'performing') this.dialogue.sync(this.scene.dialogue, name => this.findActor(name), this.sceneTime);
    else this.dialogue.update(dt);
    this.sound?.update(dt);
    for (const bolt of this.projectiles) {
      bolt.time += dt;
      if (bolt.time >= bolt.duration && !bolt.hit) {
        bolt.hit = true;
        const deflect = bolt.target?.visible && bolt.target.carriedProp?.grip;
        this.stage.lighting.flash({ color: deflect ? '#d7eeff' : bolt.color, duration: 0.1, intensity: deflect ? 0.45 : 0.22, point: bolt.end });
        if (deflect) {
          this.projectiles.push({ start: [...bolt.end], end: [bolt.end[0] + (bolt.start[0] < bolt.end[0] ? -5 : 5), bolt.end[1] + 2.5, bolt.end[2]], color: '#9cecff', time: 0, duration: 0.24, hit: true });
          this.sound?.effect({ effect: 'saberClash', volume: 0.12, duration: 0.1 });
        }
      }
    }
    this.projectiles = this.projectiles.filter(bolt => bolt.time < bolt.duration + 0.12);
    const sabers = this.props.filter(p => p.grip && p.carriedBy?.visible);
    for (let i=0;i<sabers.length;i++) for (let j=i+1;j<sabers.length;j++) {
      const a=sabers[i], b=sabers[j];
      const A=a.getBladeSegment(), B=b.getBladeSegment();
      const hit=bladeContact(A,B);
      const key=`${a.id}:${b.id}`, old=this.saberContacts.get(key) ?? { touching:false, time:-10 };
      if (hit && !old.touching && this.elapsed-old.time>0.25) {
        this.stage.lighting.flash({ color:'#dcefff', duration:0.18, intensity:0.9, point:hit });
        this.sound?.effect({ effect:'saberClash', volume:0.7, duration:0.25 });
        old.time=this.elapsed;
      }
      old.touching=Boolean(hit);this.saberContacts.set(key,old);
    }
  }

  buildItems(renderer, items) {
    for (const prop of this.props) prop.buildItems(renderer, items);
    for (const bolt of this.projectiles) {
      const u = Math.min(1, bolt.time / bolt.duration), tail = Math.max(0, u - 0.09);
      const point = k => bolt.start.map((v,i) => v + (bolt.end[i]-v)*k);
      items.push({ z: Math.max(bolt.start[2], bolt.end[2]) + 0.2, order: 8, draw: () => {
        const a=renderer.project(...point(tail)), b=renderer.project(...point(u));
        if(!a||!b)return;
        renderer.strokeScreenPath([a,b],bolt.color,8,0.25);
        renderer.strokeScreenPath([a,b],bolt.color,3,1);
        renderer.strokeScreenPath([a,b],'#fff8da',1,1);
      } });
    }
  }

  fire(actor, target, spec) {
    if(!actor.visible)return;
    const hand=actor.getHandPosition(actor.carryHand);
    const start=[hand.x+actor.facing*.3,hand.y+.13,actor.z+.12];
    const end=target?[target.x,target.y+.38,target.z+.12]:[actor.x+actor.facing*10,hand.y+.13,actor.z];
    const distance=Math.hypot(...end.map((v,i)=>v-start[i]));
    this.projectiles.push({start,end,target,color:spec.color??(actor.character==='stormtrooper'?'#ff5260':'#75e5ff'),time:0,duration:Math.max(.14,distance/22)});
    this.shotCount++;
    this.sound?.effect({effect:'blaster',volume:.18,duration:.15});
  }

  getStatus() {
    const scene = this.scene;
    return {
      title: this.script.title,
      state: this.state,
      paused: this.paused,
      sceneIndex: this.sceneIndex,
      sceneCount: this.sceneCount,
      sceneName: scene ? scene.name : '',
      sceneTime: this.sceneTime,
      duration: scene ? scene.duration : 0,
      progress: this.progress
    };
  }
}

function bladeContact(a,b) {
  if (Math.abs(a.base[2]-b.base[2])>0.6) return null;
  const cross=(x,y)=>x[0]*y[1]-x[1]*y[0];
  const r=a.tip.map((v,i)=>v-a.base[i]),s=b.tip.map((v,i)=>v-b.base[i]);
  const delta=b.base.map((v,i)=>v-a.base[i]),den=cross(r,s);
  if(Math.abs(den)<1e-6)return null;
  const t=cross(delta,s)/den,u=cross(delta,r)/den;
  if(t<0||t>1||u<0||u>1)return null;
  return a.base.map((v,i)=>v+r[i]*t);
}
