import { clamp, easeInOutCubic, easeOutCubic, lerp, mulberry32, smoothstep, TAU } from '../core/math.js';
import { STAGE } from '../scene/stage.js';

const STANDING_ROOT_Y = 0.88;

const STAND_KEYS = [
  'head', 'neck', 'chest', 'pelvis',
  'shoulderL', 'shoulderR', 'elbowL', 'elbowR', 'handL', 'handR',
  'hipL', 'hipR', 'kneeL', 'kneeR', 'footL', 'footR'
];

export function hashString(str) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function baseOffsets() {
  return {
    head: [0, 1.10],
    neck: [0, 0.72],
    chest: [0, 0.44],
    pelvis: [0, 0],
    shoulderL: [-0.30, 0.58],
    shoulderR: [0.30, 0.58],
    elbowL: [-0.47, 0.22],
    elbowR: [0.47, 0.22],
    handL: [-0.50, -0.13],
    handR: [0.50, -0.13],
    hipL: [-0.16, -0.04],
    hipR: [0.16, -0.04],
    kneeL: [-0.18, -0.42],
    kneeR: [0.18, -0.42],
    footL: [-0.20, -0.79],
    footR: [0.20, -0.79]
  };
}

function rotatePoint(ox, oy, angle) {
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  return [ox * c - oy * s, ox * s + oy * c];
}

function rotatedOffsets(angle, source = null) {
  const src = source || baseOffsets();
  const out = {};
  for (const key of STAND_KEYS) {
    out[key] = rotatePoint(src[key][0], src[key][1], angle);
  }
  return out;
}

function standAfter(u, startU, endU) {
  return smoothstep(startU, endU, u) * (1 - smoothstep(1 - endU, 1 - startU, u));
}

function armNames(side) {
  return side === 'L'
    ? { shoulder: 'shoulderL', elbow: 'elbowL', hand: 'handL', loc: -1 }
    : { shoulder: 'shoulderR', elbow: 'elbowR', hand: 'handR', loc: 1 };
}

function blendArmRaised(offsets, side, raise, swing = 0) {
  if (raise <= 0.001) return;
  const { shoulder: shName, elbow: elName, hand: haName, loc } = armNames(side);
  const sh = offsets[shName];
  const elStand = offsets[elName];
  const haStand = offsets[haName];
  const elUp = [sh[0] + loc * 0.23, sh[1] + 0.32];
  const baseVec = [loc * 0.05, 0.351];
  const baseAng = Math.atan2(baseVec[0], baseVec[1]);
  const ang = baseAng + swing;
  const haUp = [elUp[0] + Math.sin(ang) * 0.351, elUp[1] + Math.cos(ang) * 0.351];
  offsets[elName] = [lerp(elStand[0], elUp[0], raise), lerp(elStand[1], elUp[1], raise)];
  offsets[haName] = [lerp(haStand[0], haUp[0], raise), lerp(haStand[1], haUp[1], raise)];
}

function reachArm(offsets, side, worldTarget, rootX, rootY, amount) {
  if (amount <= 0.001) return;
  const { shoulder: shName, elbow: elName, hand: haName, loc } = armNames(side);
  const shOff = offsets[shName];
  const shWorld = { x: rootX + shOff[0], y: rootY + shOff[1] };
  const dx = worldTarget.x - shWorld.x;
  const dy = worldTarget.y - shWorld.y;
  const dist = Math.hypot(dx, dy) || 1e-6;
  const reach = Math.min(0.72, dist);
  const nx = dx / dist;
  const ny = dy / dist;
  const handOff = [
    shOff[0] + nx * reach,
    shOff[1] + ny * reach
  ];
  const elbowOff = [
    shOff[0] + nx * 0.38 + -ny * loc * 0.08,
    shOff[1] + ny * 0.38 + nx * loc * 0.08
  ];
  const elStand = offsets[elName];
  const haStand = offsets[haName];
  offsets[elName] = [lerp(elStand[0], elbowOff[0], amount), lerp(elStand[1], elbowOff[1], amount)];
  offsets[haName] = [lerp(haStand[0], handOff[0], amount), lerp(haStand[1], handOff[1], amount)];
}

function makeStandOffsets() {
  return baseOffsets();
}

const DEFAULT_DURATIONS = {
  exitLeft: 3, exitRight: 3, enterLeft: 3, enterRight: 3,
  walkTo: 3, runTo: 2, flyTo: 2.5,
  collapse: 1.4, lieDown: 2.2, sitDown: 2, crouchDown: 1.5, standUp: 1.4,
  nod: 1.2, wave: 2.2, turnLeft: 0.7, turnRight: 0.7, jump: 1.2,
  talk: 3.5, dance: 4, bow: 2.2, curtsy: 2.2,
  giveTo: 2.4, pickUp: 2.2, clap: 2.4, cheer: 2.2, shrug: 1.6,
  point: 1.8, lookAt: 1.2, wait: 1, duel: 6, sing: 8, soulDance: 8,
  jacksonDance: 8, moonwalk: 4, hatWork: 4,
  livingPortrait: 8,
  playDrums: 8, playBass: 8, playGuitar: 8, playKeys: 8, playBanjo: 8, playSaxophone: 8, playTrumpet: 8, playTrombone: 8, shoot: 3, charge: 2
};

const NAME_ALIASES = {
  exitleft: 'exitLeft',
  exitstageleft: 'exitLeft',
  exitright: 'exitRight',
  exitstageright: 'exitRight',
  enterleft: 'enterLeft',
  enterstageleft: 'enterLeft',
  enterright: 'enterRight',
  enterstageright: 'enterRight',
  walkto: 'walkTo',
  moveto: 'walkTo',
  goteto: 'walkTo',
  runto: 'runTo',
  runtoward: 'runTo',
  flyto: 'flyTo',
  fly: 'flyTo',
  collapse: 'collapse',
  faint: 'collapse',
  fall: 'collapse',
  passout: 'collapse',
  liedown: 'lieDown',
  lie: 'lieDown',
  sitdown: 'sitDown',
  sit: 'sitDown',
  crouchdown: 'crouchDown',
  crouch: 'crouchDown',
  duck: 'crouchDown',
  standup: 'standUp',
  stand: 'standUp',
  rise: 'standUp',
  nod: 'nod',
  wave: 'wave',
  turnleft: 'turnLeft',
  turnright: 'turnRight',
  jump: 'jump',
  hop: 'jump',
  talk: 'talk',
  speak: 'talk',
  chatter: 'talk',
  dance: 'dance',
  sing: 'sing',
  singing: 'sing',
  souldance: 'soulDance',
  jacksondance: 'jacksonDance',
  moonwalk: 'moonwalk',
  hatwork: 'hatWork',
  livingportrait: 'livingPortrait',
  playdrums: 'playDrums',
  playbass: 'playBass',
  playguitar: 'playGuitar',
  playkeys: 'playKeys',
  playbanjo: 'playBanjo',
  playsaxophone: 'playSaxophone',
  playtrumpet: 'playTrumpet',
  playtrombone: 'playTrombone',
  shoot: 'shoot',
  fire: 'shoot',
  charge: 'charge',
  bow: 'bow',
  curtsy: 'curtsy',
  giveto: 'giveTo',
  give: 'giveTo',
  handto: 'giveTo',
  handover: 'giveTo',
  pickup: 'pickUp',
  pick: 'pickUp',
  clap: 'clap',
  applaud: 'clap',
  cheer: 'cheer',
  celebrate: 'cheer',
  shrug: 'shrug',
  point: 'point',
  duel: 'duel',
  lookat: 'lookAt',
  face: 'lookAt',
  look: 'lookAt',
  wait: 'wait',
  idle: 'wait',
  donothing: 'wait'
};

const COMPOSITE_ALIASES = {
  walkexitleft: ['exitLeft', 'walk'],
  runexitleft: ['exitLeft', 'run'],
  walkexitright: ['exitRight', 'walk'],
  runexitright: ['exitRight', 'run'],
  exitstageleftwalk: ['exitLeft', 'walk'],
  exitstageleftrun: ['exitLeft', 'run'],
  exitstagerightwalk: ['exitRight', 'walk'],
  exitstagerightrun: ['exitRight', 'run'],
  exitleftwalk: ['exitLeft', 'walk'],
  exitleftrun: ['exitLeft', 'run'],
  exitrightwalk: ['exitRight', 'walk'],
  exitrightrun: ['exitRight', 'run'],
  walkenterleft: ['enterLeft', 'walk'],
  runenterleft: ['enterLeft', 'run'],
  walkenterright: ['enterRight', 'walk'],
  runenterright: ['enterRight', 'run'],
  enterstageleftwalk: ['enterLeft', 'walk'],
  enterstageleftrun: ['enterLeft', 'run'],
  enterstagerightwalk: ['enterRight', 'walk'],
  enterstagerightrun: ['enterRight', 'run'],
};

function actionKey(name) {
  return String(name ?? '').trim().toLowerCase().replace(/[^a-z0-9]/g, '');
}

export function parseActionName(raw) {
  const key = actionKey(raw);
  if (COMPOSITE_ALIASES[key]) {
    return { name: COMPOSITE_ALIASES[key][0], defaults: { speed: COMPOSITE_ALIASES[key][1] } };
  }
  if (NAME_ALIASES[key]) return { name: NAME_ALIASES[key], defaults: {} };
  if (key.startsWith('walk') || key.startsWith('run')) {
    const speed = key.startsWith('run') ? 'run' : 'walk';
    const rest = key.slice(4);
    if (NAME_ALIASES[rest]) return { name: NAME_ALIASES[rest], defaults: { speed } };
    if (COMPOSITE_ALIASES[rest]) return { name: COMPOSITE_ALIASES[rest][0], defaults: { speed } };
  }
  return { name: null, defaults: {} };
}

export const SUPPORTED_ACTIONS = [
  'exitLeft', 'exitRight', 'enterLeft', 'enterRight',
  'walkTo', 'runTo', 'flyTo',
  'collapse', 'lieDown', 'sitDown', 'crouchDown', 'standUp',
  'nod', 'wave', 'turnLeft', 'turnRight', 'jump',
  'talk', 'dance', 'sing', 'soulDance', 'bow', 'curtsy',
  'jacksonDance', 'moonwalk', 'hatWork',
  'livingPortrait',
  'giveTo', 'pickUp', 'clap', 'cheer', 'shrug', 'point', 'lookAt', 'wait', 'duel',
  'playDrums', 'playBass', 'playGuitar', 'playKeys', 'playBanjo', 'playSaxophone', 'playTrumpet', 'playTrombone', 'shoot', 'charge'
];

export function normalizeActionSpec(raw) {
  const spec = typeof raw === 'string' ? { action: raw } : { ...(raw || {}) };
  const rawName = spec.action ?? spec.do ?? spec.type ?? spec.name;
  if (!rawName) throw new Error('An action needs an "action" name.');
  const parsed = parseActionName(rawName);
  let canonical = parsed.name;
  const key = actionKey(rawName);
  if (!canonical) {
    if (key === 'exit' || key === 'walkexit' || key === 'runexit') {
      const side = String(spec.side ?? spec.direction ?? 'right').toLowerCase();
      canonical = side.startsWith('l') ? 'exitLeft' : 'exitRight';
      spec.speed = spec.speed ?? (key === 'runexit' ? 'run' : 'walk');
    } else if (key === 'enter' || key === 'walkenter' || key === 'runenter') {
      const side = String(spec.side ?? spec.direction ?? 'left').toLowerCase();
      canonical = side.startsWith('r') ? 'enterRight' : 'enterLeft';
      spec.speed = spec.speed ?? (key === 'runenter' ? 'run' : 'walk');
    } else if (key === 'turn') {
      const side = String(spec.direction ?? spec.side ?? 'right').toLowerCase();
      canonical = side.startsWith('l') ? 'turnLeft' : 'turnRight';
    }
  }
  if (!canonical || !DEFAULT_DURATIONS[canonical]) {
    throw new Error(`Unknown action "${rawName}". Supported actions: ${SUPPORTED_ACTIONS.join(', ')}`);
  }
  const merged = { ...parsed.defaults, ...spec, action: canonical };
  if (merged.speed == null) merged.speed = parsed.defaults.speed ?? (canonical === 'runTo' ? 'run' : 'walk');
  if (merged.speed === 'run' || canonical === 'runTo') merged.speed = 'run';
  else if (merged.speed === 'walk') merged.speed = 'walk';

  const at = Number(merged.at ?? merged.time ?? merged.start ?? 0);
  if (!Number.isFinite(at) || at < 0) {
    throw new Error(`Action "${canonical}" has an invalid "at" time.`);
  }
  merged.at = at;

  const rawDuration = merged.duration ?? merged.for ?? merged.seconds;
  const duration = rawDuration != null ? Number(rawDuration) : DEFAULT_DURATIONS[canonical];
  if (!Number.isFinite(duration) || duration <= 0) {
    throw new Error(`Action "${canonical}" has an invalid "duration".`);
  }
  merged.duration = duration;

  for (const field of ['x', 'y', 'z']) {
    if (merged[field] != null) {
      const value = Number(merged[field]);
      if (!Number.isFinite(value)) throw new Error(`Action "${canonical}" has an invalid "${field}".`);
      merged[field] = value;
    }
  }
  return merged;
}

function initStationary(c, p) {
  const a = p.a;
  c.data.rootX = a.targetX;
  c.data.rootZ = a.targetZ;
  if (a.kind === 'ragdoll') {
    c.data.baseY = STANDING_ROOT_Y;
    c.data.rootY = STANDING_ROOT_Y;
    a.targetX = c.data.rootX;
    a.targetZ = c.data.rootZ;
  } else {
    c.data.baseY = a.y;
    c.data.rootY = a.y;
  }
}

function updateMuppetDance(c, p, vocals = false) {
  const a = p.a, offsets = baseOffsets();
  const t = c.spec.at + c.t, beat = t * (c.spec.tempo ?? 112) / 60 * TAU + p.seed % 7;
  const phrase = Math.floor(t / 4) % 4, step = Math.sin(beat / 2), sway = Math.sin(beat / 4);
  const key = a.character;
  const rootX = c.data.rootX + sway * (key === 'samEagle' ? 0.08 : key === 'swedishChef' ? 0.1 : 0.22);
  let rootY = 0.88 + Math.abs(step) * 0.05;
  offsets.chest[0] = sway * 0.04; offsets.neck[0] = sway * 0.07; offsets.head[0] = sway * 0.12;
  for (const [side, sign] of [['L', -1], ['R', 1]]) {
    const kick = Math.max(0, step * sign);
    offsets[`knee${side}`] = [sign * (0.2 + kick * 0.12), -0.4 + kick * 0.12];
    offsets[`foot${side}`] = [sign * 0.23 - sway * 0.1 + sign * kick * 0.15, -0.79 + kick * 0.18];
    blendArmRaised(offsets, side, phrase === 1 ? 0.75 : 0.35 + kick * 0.35, sign * sway * 0.4);
  }
  if (key === 'missPiggy') {
    rootY -= Math.max(0, Math.sin(beat / 8)) * 0.13;
    offsets.handL = [-0.34, 0.07]; offsets.elbowL = [-0.59, 0.33];
    blendArmRaised(offsets, 'R', phrase === 2 ? 1 : 0.55, sway * 0.5);
    offsets.head[0] += sway * 0.08;
  } else if (key === 'swedishChef') {
    offsets.elbowL = [-0.35, 0.25]; offsets.handL = [-0.25, 0.17];
    offsets.elbowR = [0.43, 0.32]; offsets.handR = [0.12 + Math.sin(beat) * 0.15, 0.14 + Math.cos(beat) * 0.09];
    offsets.head[1] -= 0.09 * Math.sin(beat / 2);
  } else if (key === 'beaker') {
    rootY += Math.max(0, Math.sin(beat / 2)) * (phrase === 2 ? 0.3 : 0.14);
    offsets.head[0] = Math.sin(beat * 2) * 0.045;
    blendArmRaised(offsets, 'L', 0.65 + 0.25 * step, -0.4);
    blendArmRaised(offsets, 'R', 0.65 - 0.25 * step, 0.4);
  } else if (key === 'bunsen') {
    offsets.handL = [-0.34, 0.32]; offsets.handR = [0.34, 0.32 + step * 0.08];
    offsets.head[1] -= Math.abs(step) * 0.07;
  } else if (key === 'samEagle') {
    offsets.elbowL = [-0.4, 0.2]; offsets.elbowR = [0.4, 0.2];
    offsets.handL = [-0.46, 0.06]; offsets.handR = [0.46, 0.06];
    offsets.head[0] = Math.sin(beat / 8) * 0.16; rootY = 0.88 + Math.abs(step) * 0.025;
  } else if (key === 'fozzie' || key === 'scooter') {
    offsets.footL[0] += Math.sin(beat / 2) * 0.12;
    offsets.footR[0] -= Math.sin(beat / 2) * 0.12;
    if (phrase === 3) rootY -= Math.max(0, Math.sin(beat / 4)) * 0.15;
  }
  a.jigX = rootX;
  p.pose(c, offsets, { rootX, rootY, strength: 0.28 });
  a.singing = vocals && (!c.spec.vocalCues || c.spec.vocalCues.some(q => t >= q.at && t < q.until));
}

function musicianHandler(role) {
  return {
    init(c, p) {
      initStationary(c, p);
      c.data.instrument = p.ctx.props.find(prop => prop.name === c.spec.prop || prop.heldBy === p.a);
    },
    update(c, p) {
      if (!p.limbed) return;
      const a = p.a, instrument = c.data.instrument;
      const beat = (c.t * (c.spec.tempo ?? 106) / 60 + (c.spec.phase ?? 0)) * TAU;
      const offsets = baseOffsets();
      const revue = a.textures?.revue === true;
      const songTime = c.spec.at + c.t;
      const soloWindows = { animal: [58, 65], rowlf: [4, 10], drTeeth: [39, 45], floyd: [10, 13], janice: [21, 28], zoot: [62, 70], lips: [49, 54], gonzo: [54, 62], kermit: [13, 21] };
      const window = soloWindows[a.character] ?? [0, 0];
      const solo = revue ? smoothstep(window[0], window[0] + 1, songTime) * (1 - smoothstep(window[1] - 1, window[1], songTime)) : 0;
      const energy = revue ? 0.8 + solo * 0.8 + (songTime > 47 && songTime < 58 ? 0.4 : 0) : 0;
      const sway = Math.sin(beat / 4) * (revue ? 0.10 + solo * 0.13 : c.spec.dance ? 0.14 : 0.045);
      const seated = role === 'keys' && c.spec.seated === true;
      const rootX = c.data.rootX + sway;
      let rootY = role === 'drums' ? 0.72 : seated ? 0.63 : 0.88;
      if (revue) rootY += Math.sin(beat * (role === 'drums' ? 1 : 0.5)) * 0.045 * energy;
      offsets.head[0] = sway; offsets.head[1] -= 0.035 * Math.sin(beat);
      if (seated) {
        for (const name of ['head', 'neck', 'chest', 'shoulderL', 'shoulderR']) offsets[name][1] += c.spec.upperBodyLift ?? 0;
      }
      offsets.chest[0] = sway * 0.4;
      if (revue) {
        offsets.head[0] += Math.sin(beat / 2) * 0.09 * energy;
        offsets.head[1] -= Math.max(0, Math.sin(beat)) * (role === 'drums' ? 0.16 : 0.06) * energy;
        offsets.neck[0] += sway * 0.4;
        offsets.shoulderL[1] += Math.sin(beat) * 0.05 * energy;
        offsets.shoulderR[1] -= Math.sin(beat) * 0.05 * energy;
        a.jigX = rootX;
        if (instrument?.followHolder) instrument.angle = Math.sin(beat / 4) * 0.1 + solo * Math.sin(beat / 2) * 0.14;
      }
      let left, right;
      if (role === 'drums') {
        left = { x: c.data.rootX - 0.36, y: 1.21 + 0.17 * Math.sin(beat) };
        right = { x: c.data.rootX + 0.38, y: 1.23 + 0.21 * Math.sin(beat + Math.PI) };
        if (revue) {
          left.y += Math.max(0, Math.sin(beat * (solo > 0.2 ? 2 : 1))) * 0.3 * energy;
          right.y += Math.max(0, Math.cos(beat * (solo > 0.2 ? 2 : 1))) * 0.28 * energy;
        }
        offsets.kneeL = [-0.32, -0.27]; offsets.kneeR = [0.32, -0.27];
        offsets.footL = [-0.38, -0.62]; offsets.footR = [0.38, -0.62 + 0.02 * Math.sin(beat)];
      } else if (role === 'bass') {
        const x = instrument?.followHolder ? rootX + 0.35 : instrument?.homeX ?? c.data.rootX + 0.4;
        left = { x, y: 1.63 + Math.sin(beat / 8) * 0.12 };
        right = { x: x + 0.04 * Math.sin(beat * 2), y: 1.06 };
      } else if (role === 'guitar') {
        left = { x: c.data.rootX + 0.46, y: 1.39 + 0.04 * Math.sin(beat / 4) };
        right = { x: c.data.rootX - 0.14, y: 1.02 + 0.1 * Math.sin(beat * 2) };
      } else if (role === 'banjo') {
        const x = instrument?.followHolder ? rootX + 0.1 : instrument?.homeX ?? c.data.rootX + 0.4;
        left = { x: x - 0.05, y: 1.55 + 0.05 * Math.sin(beat / 3) };
        right = { x: x + 0.15, y: 1.45 + 0.06 * Math.sin(beat / 2) };
      } else if (role === 'saxophone') {
        left = { x: c.data.rootX - 0.12, y: 1.55 + 0.03 * Math.sin(beat / 4) };
        right = { x: c.data.rootX + 0.12, y: 1.55 + 0.03 * Math.sin(beat / 4 + 1) };
        offsets.head[1] -= 0.15;
      } else if (role === 'trumpet' || role === 'trombone') {
        left = { x: c.data.rootX - 0.08, y: 1.5 + 0.02 * Math.sin(beat / 3) };
        right = { x: rootX + 0.28 + (role === 'trombone' ? 0.16 * Math.sin(beat / 2) : 0), y: 1.55 + 0.04 * Math.sin(beat / 2) };
        offsets.head[1] -= 0.12;
      } else {
        const x = c.spec.keysX ?? instrument?.homeX ?? c.data.rootX;
        const y = c.spec.keysY ?? 1.11;
        const spread = c.spec.keysSpread ?? 0.3;
        left = { x: x - spread + 0.08 * Math.sin(beat / 2), y: y + 0.025 * Math.sin(beat * 2) };
        right = { x: x + spread + 0.1 * Math.sin(beat / 3), y: y - 0.025 * Math.sin(beat * 2) };
        if (seated) {
          offsets.kneeL = [-0.32, -0.08]; offsets.kneeR = [0.32, -0.08];
          offsets.footL = [-0.35, -0.54]; offsets.footR = [0.37, -0.54 + 0.025 * Math.sin(beat / 2)];
        }
      }
      // Hand targets use stage-local height, while pose() adds the riser elevation.
      reachArm(offsets, 'L', left, rootX, rootY, 1);
      reachArm(offsets, 'R', right, rootX, rootY, 1);
      if ((c.spec.dance || revue) && !seated && role !== 'drums') {
        for (const [side, sign] of [['L', 1], ['R', -1]]) {
          const step = Math.max(0, Math.sin(beat / 2) * sign);
          offsets[`knee${side}`][1] += step * (revue ? 0.16 * energy : 0.12);
          offsets[`foot${side}`][1] += step * (revue ? 0.22 * energy : 0.16);
          if (revue) offsets[`foot${side}`][0] += sign * Math.sin(beat / 2) * 0.08;
        }
      }
      p.pose(c, offsets, { rootX, rootY, strength: 0.26 });
      a.playingInstrument = role;
      if (c.spec.vocals === true) {
        const time = c.spec.at + c.t;
        a.singing = (c.spec.vocalCues ?? []).some(cue => time >= cue.at && time < cue.until);
      }
    }
  };
}

// Beat-locked Jackson phrases: heel/toe isolation, sharp accents and a detachable hat.
function jacksonHandler(mode) {
  return {
    init(c, p) { initStationary(c, p); c.hold = true; },
    update(c, p, u) {
      if (!p.limbed) return;
      const a = p.a, o = baseOffsets();
      const beats = c.t * (c.spec.tempo ?? 117) / 60, beat = beats * TAU;
      const phrase = c.spec.routine ?? ['step', 'kick', 'isolate', 'spin', 'toe', 'slide'][Math.floor(beats / 8) % 6];
      let rootX = c.data.rootX, rootY = 0.88;
      const sway = Math.sin(beat / 2), pulse = Math.max(0, Math.sin(beat));
      o.handL = [-0.22, -0.02]; o.elbowL = [-0.49, 0.23];
      o.handR = [0.3, 0.18]; o.elbowR = [0.53, 0.38];
      o.chest[0] = sway * 0.04; o.neck[0] = sway * 0.07; o.head[0] = sway * 0.11;
      if (mode === 'moonwalk' || phrase === 'slide') {
        // Face forward while translating backwards; the flat foot glides as the opposite heel rises.
        rootX = mode === 'moonwalk' ? lerp(c.data.rootX, c.spec.x ?? c.data.rootX - 2.5, u) : c.data.rootX - Math.sin(beats * TAU / 16) * 0.55;
        a.facing = c.spec.facing === 'left' ? -1 : 1;
        rootY = 0.87;
        for (const [side, sign] of [['L', 1], ['R', -1]]) {
          const glide = sway * sign, raised = Math.max(0, glide);
          o[`foot${side}`] = [sign * 0.16 + glide * 0.31, -0.79 + raised * 0.15];
          o[`knee${side}`] = [sign * 0.16 + glide * 0.14, -0.42 + raised * 0.10];
        }
        o.head[0] = 0.1; o.handR = [0.36, 0.77]; o.elbowR = [0.59, 0.58];
        a.hatPose = { anchor: 'head', angle: -0.17 };
      } else {
        rootX += sway * (phrase === 'step' ? 0.27 : 0.09);
        for (const [side, sign] of [['L', -1], ['R', 1]]) {
          const step = Math.max(0, sway * sign);
          o[`knee${side}`] = [sign * (0.19 + step * 0.13), -0.42 + step * 0.12];
          o[`foot${side}`] = [sign * 0.22 - sway * 0.16, -0.79 + step * 0.075];
        }
        if (phrase === 'kick') {
          const kick = Math.max(0, Math.sin(beat / 2));
          o.kneeR = [0.23 + kick * 0.12, -0.4 + kick * 0.22]; o.footR = [0.2 + kick * 0.52, -0.79 + kick * 0.4];
          o.handR = [0.53 + kick * 0.19, 0.42 + kick * 0.17]; o.elbowR = [0.55, 0.54];
        } else if (phrase === 'isolate') {
          const snap = Math.tanh(Math.sin(beat / 2) * 5);
          o.chest[0] = snap * 0.12; o.head[0] = -snap * 0.10;
          o.shoulderL[1] += pulse * 0.09; o.shoulderR[1] -= pulse * 0.06;
          o.handR = [0.6 + snap * 0.11, 0.5]; o.elbowR = [0.52, 0.6]; rootY -= pulse * 0.08;
        } else if (phrase === 'spin') {
          const rotation = smoothstep(0.5, 3.5, beats % 8) * TAU * 2;
          a.spinScale = Math.cos(rotation);
          o.handR = [0.22, 0.82]; o.elbowR = [0.48, 0.56]; o.handL = [-0.28, 0.28];
          o.footL = [-0.09, -0.75]; o.footR = [0.09, -0.75]; rootY += 0.04;
        } else if (phrase === 'toe') {
          const rise = smoothstep(0, 1, beats % 8) * (1 - smoothstep(5, 7, beats % 8));
          rootY += rise * 0.16; o.footL = [-0.12, -0.79]; o.footR = [0.12, -0.79];
          o.kneeL = [-0.16, -0.39]; o.kneeR = [0.16, -0.39];
          o.head[1] -= rise * 0.08; o.handR = [0.27, 0.8]; o.elbowR = [0.51, 0.58];
        } else {
          o.handR = [0.44 + sway * 0.15, 0.33 + pulse * 0.26];
          o.elbowR = [0.51, 0.42 + pulse * 0.12];
        }
      }
      if (mode === 'hat') {
        const routine = c.spec.routine ?? 'tip', k = smoothstep(0, 0.2, u) * (1 - smoothstep(0.8, 1, u));
        if (routine === 'tip') {
          o.handR = [0.31, 0.83]; o.elbowR = [0.54, 0.6]; o.head[1] -= k * 0.08;
          a.hatPose = { anchor: 'head', x: k * 0.05, y: -k * 0.06, angle: -0.09 - k * 0.32 };
        } else {
          const sweep = Math.sin(u * TAU);
          const lift = routine === 'toss' ? Math.sin(Math.PI * u) : 0;
          o.handR = [0.3 + k * (routine === 'toss' ? 0.12 : 0.34), 0.82 - k * 0.4 + lift * 0.15];
          o.elbowR = [0.55, 0.58];
          a.hatPose = { anchor: 'hand', x: 0.08 * k, y: lift * 0.95, angle: routine === 'toss' ? u * TAU * 3 : sweep * 1.25 };
          // Land the catch and replace the fedora on the head in the closing beat.
          if (u > 0.92 || u < 0.04) a.hatPose = { anchor: 'head', angle: -0.09 };
          o.head[0] += k * 0.08; rootY -= k * 0.05;
        }
      }
      a.jigX = a.targetX = rootX;
      p.pose(c, o, { rootX, rootY, strength: 0.34 });
      const time = c.spec.at + c.t;
      a.singing = c.spec.vocals !== false && (c.spec.vocalCues ?? []).some(q => time >= q.at && time < q.until);
    }
  };
}

const handlers = {
  livingPortrait: {
    init(c, p) { initStationary(c, p); c.hold = true; },
    update(c, p) {
      if (p.limbed) return;
      const time = p.ctx.sceneTime ?? c.spec.at + c.t;
      const local = Math.max(0, time - c.spec.at);
      const alive = smoothstep(0, 2, local) * (1 - smoothstep(c.duration - 2, c.duration, local));
      const singing = (c.spec.vocalCues ?? []).some(q => time >= q.at && time < q.until);
      p.a.portraitPose = { time, alive, singing };
      p.cutoutPose(c, { x: c.data.rootX, y: c.data.baseY + Math.sin(local * 1.2) * alive * 0.015, angle: Math.sin(local * 0.72) * alive * 0.006, strength: 0.35 });
    }
  },
  jacksonDance: jacksonHandler('dance'),
  moonwalk: jacksonHandler('moonwalk'),
  hatWork: jacksonHandler('hat'),
  playDrums: musicianHandler('drums'),
  playBass: musicianHandler('bass'),
  playGuitar: musicianHandler('guitar'),
  playKeys: musicianHandler('keys'),
  playBanjo: musicianHandler('banjo'),
  playSaxophone: musicianHandler('saxophone'),
  playTrumpet: musicianHandler('trumpet'),
  playTrombone: musicianHandler('trombone'),
  sing: {
    init(c, p) {
      initStationary(c, p);
      c.data.microphone = p.ctx.props.find(prop => prop.name === c.spec.prop || prop.heldBy === p.a);
      c.data.phase = (p.seed % 1000) / 1000 * TAU;
    },
    update(c, p) {
      if (!p.limbed) return;
      if (p.a.textures?.revue) { updateMuppetDance(c, p, true); return; }
      const a = p.a, offsets = baseOffsets();
      const beat = c.t * (c.spec.tempo ?? 106) / 60 * TAU;
      const beats = beat / TAU, phrase = Math.floor(beats / 16) % 5;
      const phraseTime = beats % 16;
      const phase = c.data.phase;
      const variation = Math.sin(c.t * 0.73 + phase) * 0.025 + Math.sin(c.t * 1.37 + phase * 2) * 0.015;
      const sway = Math.sin(beat / (phrase === 1 ? 4 : 2)) * (phrase === 3 ? 0.24 : 0.16) + variation;
      const crouch = phrase === 2 ? smoothstep(3, 6, phraseTime) * (1 - smoothstep(10, 14, phraseTime)) * 0.25 : 0;
      const dip = phrase === 4 ? Math.max(0, Math.sin(beat / 4)) * 0.1 : 0;
      const rootX = c.data.rootX + sway;
      const rootY = 0.82 + 0.035 * Math.cos(beat) - crouch - dip;
      offsets.chest[0] += sway * 0.5; offsets.neck[0] += sway;
      offsets.head[0] += sway * 1.4; offsets.head[1] -= 0.025 * Math.sin(beat);
      offsets.chest[0] += crouch * 0.22; offsets.neck[0] += crouch * 0.4; offsets.head[0] += crouch * 0.55;
      offsets.shoulderL[0] += sway * 0.5; offsets.shoulderR[0] += sway * 0.5;
      offsets.shoulderL[1] += 0.022 * Math.sin(beat); offsets.shoulderR[1] -= 0.022 * Math.sin(beat);
      offsets.hipL[1] += 0.035 * Math.sin(beat / 2); offsets.hipR[1] -= 0.035 * Math.sin(beat / 2);
      for (const [side, sign] of [['L', -1], ['R', 1]]) {
        const pulse = 0.5 + 0.5 * Math.sin(beat + (sign > 0 ? Math.PI : 0));
        offsets[`knee${side}`][0] += sign * (0.07 + 0.11 * pulse + crouch * 0.5 + dip * 0.3) - sway * 0.5;
        offsets[`knee${side}`][1] += 0.06 + 0.07 * pulse + crouch * 0.55 + dip * 0.3;
        offsets[`foot${side}`][0] -= sway;
        offsets[`foot${side}`][1] = 0.09 - rootY + 0.045 * pulse;
      }
      const mic = c.data.microphone;
      if (mic) {
        mic.angle = 0.1 * Math.sin(beat / 4) + 0.045 * Math.sin(beat / 2) + variation * 0.5;
        const gripHeight = mic.holdHeight - crouch * 0.8 - dip * 0.5;
        const grip = { x: mic.homeX - Math.sin(mic.angle) * gripHeight, y: mic.surfaceY + Math.cos(mic.angle) * gripHeight };
        reachArm(offsets, c.spec.hand === 'left' ? 'L' : 'R', grip, rootX, rootY, 1);
      }
      const drinkSide = c.spec.hand === 'left' ? 'R' : 'L';
      const sign = drinkSide === 'L' ? -1 : 1;
      const drinkSwing = 0.09 * Math.sin(c.t * 1.63 + phase) + 0.045 * Math.sin(c.t * 2.91 + phase * 1.7);
      const toast = phrase === 3 ? smoothstep(4, 6, phraseTime) * (1 - smoothstep(9, 11, phraseTime)) * 0.14 : 0;
      offsets[`elbow${drinkSide}`] = [sign * (0.47 + drinkSwing * 0.4), 0.23 + 0.04 * Math.cos(c.t * 1.17 + phase) + toast * 0.5];
      offsets[`hand${drinkSide}`] = [sign * (0.48 + drinkSwing), 0.42 + 0.07 * Math.sin(c.t * 1.31 + phase) + 0.035 * Math.sin(c.t * 2.23) + toast];
      p.pose(c, offsets, { rootX, rootY, strength: 0.3 });
      const time = c.spec.at + c.t;
      a.singing = c.spec.vocals !== false && (!c.spec.vocalCues || c.spec.vocalCues.some(cue => time >= cue.at && time < cue.until));
    }
  },
  soulDance: {
    init(c, p) { initStationary(c, p); },
    update(c, p) {
      if (!p.limbed) return;
      if (p.a.textures?.revue) { updateMuppetDance(c, p); return; }
      const beats = c.t * (c.spec.tempo ?? 106) / 60 + (c.spec.phase ?? 0);
      const phrase = Math.floor(beats / 8), local = beats % 8;
      const next = soulDancePose(phrase % 8, beats, c.spec.partnerSide ?? 1);
      const previous = soulDancePose((phrase + 7) % 8, beats, c.spec.partnerSide ?? 1);
      const blend = phrase === 0 ? 1 : smoothstep(0, 0.8, local);
      const offsets = {};
      for (const key of STAND_KEYS) offsets[key] = previous.offsets[key].map((v, i) => lerp(v, next.offsets[key][i], blend));
      const travel = Math.sin(beats * TAU / 32) * 0.38;
      const step = Math.sin(beats * Math.PI);
      for (const [side, sign] of [['L', 1], ['R', -1]]) {
        offsets[`foot${side}`][0] += step * sign * 0.075;
        offsets[`foot${side}`][1] += Math.max(0, step * sign) * 0.055;
      }
      const rootX = c.data.rootX + travel + lerp(previous.sway, next.sway, blend);
      p.a.jigX = rootX;
      p.a.targetX = rootX;
      p.pose(c, offsets, { rootX, rootY: 0.88 - lerp(previous.dip, next.dip, blend), strength: 0.28 });
    }
  },
  duel: {
    init(c,p) { initStationary(c,p); c.data.target=p.ctx.getActor(c.spec.to); c.data.phase=c.spec.phase??0; },
    update(c,p,u) {
      const a=p.a,target=c.data.target,prop=a.carriedProp;
      if(!target||!prop?.grip||a.kind!=='ragdoll')return;
      const dir=target.x>=a.x?1:-1;
      const tempo=c.spec.tempo??2.4;
      const beat=c.t*tempo*TAU+c.data.phase;
      const offsets=baseOffsets();
      const side=a.carryHand==='left'?'L':'R';
      const footwork=Math.sin(c.t*3.4+c.data.phase)*0.27;
      const rootX=c.data.rootX+footwork;
      const leap=c.spec.acrobatic?Math.max(0,Math.sin(c.t*2.2+c.data.phase)-0.55)*1.3:0;
      const crouch=c.spec.acrobatic?Math.max(0,Math.cos(c.t*2.2+c.data.phase)-0.65)*0.3:0;
      const rootY=0.84+leap-crouch;
      offsets.chest[0]=dir*0.05*Math.sin(beat);offsets.head[0]=dir*0.09*Math.sin(beat);
      offsets.kneeL[0]-=0.12;offsets.kneeR[0]+=0.12;
      offsets.kneeL[1]+=0.07+leap*0.18;offsets.kneeR[1]+=0.07+leap*0.18;
      offsets.footL[0]-=dir*Math.sin(beat)*0.15;offsets.footR[0]+=dir*Math.sin(beat)*0.15;
      reachArm(offsets,side,{x:rootX+dir*(0.51+0.09*Math.sin(beat)),y:rootY+0.54+0.18*Math.sin(beat)},rootX,rootY,1);
      a.jigX=a.targetX=rootX;
      p.pose(c,offsets,{rootX,rootY,strength:0.27,lift:leap*0.65});
      a.facing=dir;
      prop.saberPose={angle:-dir*(0.75+0.9*Math.sin(beat))};
      const swing=Math.floor(c.t*tempo);
      if(c.data.lastSwing!==swing){c.data.lastSwing=swing;p.ctx.sound?.effect({effect:'saberSwing',volume:0.16,duration:0.13});}
    }
  },
  shoot: {
    init(c,p){initStationary(c,p);c.data.target=p.ctx.getActor(c.spec.to);c.data.nextShot=0;},
    update(c,p){
      if(!p.limbed)return;
      const a=p.a,target=c.data.target;
      const dir=target?Math.sign(target.x-a.x)||a.facing:c.spec.direction==='left'?-1:1;
      const offsets=baseOffsets(), crouch=c.spec.crouch?0.23:0;
      const rootY=0.88-crouch,recoil=Math.sin(c.t*25)*0.035;
      offsets.kneeL[0]-=crouch*.6;offsets.kneeR[0]+=crouch*.6;
      offsets.kneeL[1]+=crouch*.5;offsets.kneeR[1]+=crouch*.5;
      const side=a.carryHand==='left'?'L':'R';
      reachArm(offsets,side,{x:c.data.rootX+dir*(0.64-recoil),y:rootY+0.4},c.data.rootX,rootY,1);
      p.pose(c,offsets,{rootX:c.data.rootX,rootY,strength:.27});a.facing=dir;
      if(c.t>=c.data.nextShot){c.data.nextShot=c.t+(c.spec.interval??.5);p.ctx.fire?.(a,target,c.spec);}
    }
  },
  charge: {
    init(c,p){initMove(c,p,true);c.data.gaitRate=18;},
    update(c,p,u){
      updateMove(c,p,u,true);
      const a=p.a;
      if(a.carriedProp?.grip)a.carriedProp.saberPose={angle:-a.facing*(1.2+Math.sin(c.t*13)*.28)};
    }
  },
  exitLeft: {
    init(c, p) { initExit(c, p, -1); },
    update(c, p, u) { updateExit(c, p, u, -1); }
  },
  exitRight: {
    init(c, p) { initExit(c, p, 1); },
    update(c, p, u) { updateExit(c, p, u, 1); }
  },
  enterLeft: {
    init(c, p) { initEnter(c, p, -1); },
    update(c, p, u) { updateEnter(c, p, u, -1); }
  },
  enterRight: {
    init(c, p) { initEnter(c, p, 1); },
    update(c, p, u) { updateEnter(c, p, u, 1); }
  },
  walkTo: {
    init(c, p) { initMove(c, p, false); },
    update(c, p, u) { updateMove(c, p, u, false); }
  },
  runTo: {
    init(c, p) { initMove(c, p, true); },
    update(c, p, u) { updateMove(c, p, u, true); }
  },
  flyTo: {
    init(c, p) { initFly(c, p); },
    update(c, p, u) { updateFly(c, p, u); }
  },
  collapse: {
    init(c, p) { initLying(c, p, true); },
    update(c, p, u) { updateLying(c, p, u, true); }
  },
  lieDown: {
    init(c, p) { initLying(c, p, false); },
    update(c, p, u) { updateLying(c, p, u, false); }
  },
  sitDown: {
    init(c, p) { initSit(c, p); },
    update(c, p, u) { updateSit(c, p, u); }
  },
  crouchDown: {
    init(c, p) { initCrouch(c, p); },
    update(c, p, u) { updateCrouch(c, p, u); }
  },
  standUp: {
    init(c, p, prevHeld) { initStandUp(c, p, prevHeld); },
    update(c, p, u) { updateStandUp(c, p, u); }
  },
  nod: {
    init(c, p) { initNod(c, p); },
    update(c, p, u) { updateNod(c, p, u); }
  },
  wave: {
    init(c, p) { initWave(c, p); },
    update(c, p, u) { updateWave(c, p, u); }
  },
  turnLeft: {
    init(c, p) { initTurn(c, p, -1); },
    update(c, p, u) { updateTurn(c, p, u, -1); }
  },
  turnRight: {
    init(c, p) { initTurn(c, p, 1); },
    update(c, p, u) { updateTurn(c, p, u, 1); }
  },
  jump: {
    init(c, p) { initJump(c, p); },
    update(c, p, u) { updateJump(c, p, u); }
  },
  talk: {
    init(c, p) { initTalk(c, p); },
    update(c, p, u) { updateTalk(c, p, u); }
  },
  dance: {
    init(c, p) { initDance(c, p); },
    update(c, p, u) { updateDance(c, p, u); }
  },
  bow: {
    init(c, p) { initBow(c, p, false); },
    update(c, p, u) { updateBow(c, p, u, false); }
  },
  curtsy: {
    init(c, p) { initBow(c, p, true); },
    update(c, p, u) { updateBow(c, p, u, true); }
  },
  giveTo: {
    init(c, p) { initGive(c, p); },
    update(c, p, u) { updateGive(c, p, u); }
  },
  pickUp: {
    init(c, p) { initPickUp(c, p); },
    update(c, p, u) { updatePickUp(c, p, u); }
  },
  clap: {
    init(c, p) { initClap(c, p); },
    update(c, p, u) { updateClap(c, p, u); }
  },
  cheer: {
    init(c, p) { initCheer(c, p); },
    update(c, p, u) { updateCheer(c, p, u); }
  },
  shrug: {
    init(c, p) { initShrug(c, p); },
    update(c, p, u) { updateShrug(c, p, u); }
  },
  point: {
    init(c, p) { initPoint(c, p); },
    update(c, p, u) { updatePoint(c, p, u); }
  },
  lookAt: {
    init(c, p) { initLookAt(c, p); },
    update(c, p, u) { updateLookAt(c, p, u); }
  },
  wait: {
    init(c, p) { initStationary(c, p); },
    update() {}
  }
};

function soulDancePose(pattern, beats, partnerSide) {
  const ph = beats * TAU, swing = Math.sin(ph / 2);
  const mirrored = pattern >= 4 ? partnerSide : 1;
  const sway = swing * [0.2, 0.12, 0.24, 0.16, 0.23, 0.12, 0.2, 0.14][pattern] * mirrored;
  const dip = 0.035 + (0.5 + 0.5 * Math.cos(ph)) * (pattern === 2 || pattern === 6 ? 0.17 : 0.07);
  const offsets = baseOffsets();
  offsets.chest[0] = -sway * 0.45; offsets.neck[0] = -sway * 0.65; offsets.head[0] = -sway * 0.8;
  offsets.shoulderL[1] += 0.045 * swing; offsets.shoulderR[1] -= 0.045 * swing;
  for (const [side, sign] of [['L', -1], ['R', 1]]) {
    const pulse = Math.max(0, Math.sin(ph / 2 + (sign > 0 ? Math.PI : 0)));
    offsets[`knee${side}`][0] += sign * (0.09 + dip) + swing * 0.08;
    offsets[`knee${side}`][1] += 0.06 + dip;
    offsets[`foot${side}`][0] += swing * 0.19 * mirrored;
    offsets[`foot${side}`][1] += dip + pulse * 0.075;
    if (pattern === 1 || pattern === 5) {
      offsets[`knee${side}`][1] += pulse * 0.15;
      offsets[`foot${side}`][1] += pulse * 0.2;
      offsets[`foot${side}`][0] += sign * pulse * (pattern === 5 ? 0.27 : 0.12);
      blendArmRaised(offsets, side, 0.5 + 0.4 * pulse, sign * swing * 0.4);
    } else if (pattern === 3 || pattern === 7) {
      blendArmRaised(offsets, side, 0.8 + 0.15 * Math.sin(ph / 4), sign * 0.3 + swing * 0.5);
      if (pattern === 7) offsets[`hand${side}`][0] += mirrored * swing * 0.12;
    } else if (pattern === 2 || pattern === 6) {
      offsets[`elbow${side}`] = [sign * 0.56, 0.3 - dip * 0.4];
      offsets[`hand${side}`] = [sign * 0.7 + swing * 0.1, 0.24 + sign * swing * 0.2];
    } else {
      offsets[`elbow${side}`] = [sign * 0.48, 0.35 + 0.08 * swing];
      offsets[`hand${side}`] = [sign * 0.56 + swing * 0.2 * mirrored, 0.5 - sign * swing * 0.15];
    }
  }
  return { offsets, sway, dip };
}

export class ActionPerformer {
  constructor(actor) {
    this.a = actor;
    this.seed = hashString(actor.id || actor.name || 'actor');
    this.rng = mulberry32(this.seed);
    this.ctx = null;
    this.current = null;
    this.held = null;
    this.actionCount = 0;
  }

  get limbed() {
    return this.a.kind === 'ragdoll';
  }

  clearActor() {
    const a = this.a;
    a.singing = false;
    a.playingInstrument = null;
    a.hatPose = null;
    a.spinScale = null;
    a.portraitPose = null;
    a.scriptedMoving = false;
    a.scriptedMoveDir = 0;
    a.gaitRate = 8.4;
    a.maxStep = 3.3;
    a.liftTarget = 0;
    if (a.clearPoseTargets) a.clearPoseTargets();
    if (a.clearRootTarget) a.clearRootTarget();
  }

  cancel() {
    if(this.a.carriedProp)this.a.carriedProp.saberPose=null;
    this.current = null;
    this.held = null;
    this.clearActor();
  }

  start(spec, ctx) {
    if(this.a.carriedProp)this.a.carriedProp.saberPose=null;
    this.ctx = ctx;
    const prevHeld = this.held;
    if (spec.action === 'wait') {
      this.current = null;
      if (!prevHeld) this.clearActor();
      return;
    }
    this.current = null;
    this.held = null;
    this.clearActor();
    this.actionCount++;
    const handler = handlers[spec.action];
    if (!handler) return;
    const c = {
      spec,
      name: spec.action,
      handler,
      t: 0,
      duration: spec.duration,
      data: {},
      hold: false,
      poseStrength: 0.16
    };
    this.current = c;
    handler.init(c, this, prevHeld);
    handler.update(c, this, 0);
  }

  seek(spec, time, ctx, motion = null) {
    if (this.a.carriedProp) this.a.carriedProp.saberPose = null;
    this.ctx = ctx;
    this.current = null;
    this.held = null;
    this.clearActor();
    const handler = handlers[spec.action];
    if (!handler) return;
    const c = {
      spec,
      name: spec.action,
      handler,
      t: Math.max(0, Number(time) || 0),
      duration: spec.duration,
      data: {},
      hold: false,
      poseStrength: 0.16
    };
    this.current = c;
    handler.init(c, this, null);
    if (motion) {
      Object.assign(c.data, motion.data);
      this.a.teleport(motion.x, motion.z, { y: motion.y });
    }
    const u = clamp(c.t / c.duration, 0, 1);
    handler.update(c, this, u);
    if (c.t >= c.duration) {
      this.current = null;
      if (c.hold) this.held = c;
      else this.clearActor();
    }
  }

  update(dt) {
    if (this.current) {
      const c = this.current;
      c.t += dt;
      const u = clamp(c.t / c.duration, 0, 1);
      this.clearActor();
      c.handler.update(c, this, u);
      if (c.t >= c.duration) {
        if(this.a.carriedProp)this.a.carriedProp.saberPose=null;
        this.current = null;
        if (c.hold) {
          this.held = c;
        } else {
          this.clearActor();
        }
      }
    } else if (this.held) {
      this.clearActor();
      this.held.handler.update(this.held, this, 1);
    }
  }

  // ---- shared helpers ----

  pose(c, offsets, options = {}) {
    const a = this.a;
    if (a.kind !== 'ragdoll') return;
    const rootX = options.rootX ?? c.data.rootX;
    const rootY = (options.rootY ?? c.data.rootY) + (a.stageElevation ?? 0);
    const targets = {};
    for (const name of STAND_KEYS) {
      const off = offsets[name];
      if (!off) continue;
      targets[name] = { x: rootX + off[0], y: rootY + off[1] };
    }
    a.setPoseTargets(targets, options.strength ?? c.poseStrength ?? 0.16);
    if (options.lift != null) a.liftTarget = options.lift;
  }

  cutoutPose(c, options = {}) {
    const a = this.a;
    if (a.kind !== 'cutout') return;
    const x = options.x ?? c.data.rootX;
    const y = options.y ?? c.data.baseY;
    a.setRootTarget({
      x,
      y,
      angle: options.angle ?? 0,
      flutter: options.flutter ?? 0,
      flutterRate: options.flutterRate ?? 13,
      phase: options.phase ?? 0,
      strength: options.strength ?? 0.16
    });
    a.jigX = x;
    a.targetX = x;
    if (options.z != null) {
      a.targetZ = options.z;
      a.z = options.z;
    }
    if (options.lift != null) a.liftTarget = options.lift;
  }

  pickSide(spec, preferWorldX = null) {
    const arm = String(spec.arm ?? spec.hand ?? '').toLowerCase();
    if (arm === 'left' || arm === 'l') return 'L';
    if (arm === 'right' || arm === 'r') return 'R';
    if (preferWorldX != null) return preferWorldX >= 0 ? 'R' : 'L';
    return this.rng() < 0.5 ? 'L' : 'R';
  }
}

// ---- movement actions ----

function walkingPose(c, p, x, dir) {
  const a = p.a;
  const phase = c.t * c.data.gaitRate;
  const swing = Math.sin(phase);
  const running = c.data.speed === 'run';
  const stride = running ? 0.28 : 0.18;
  const offsets = baseOffsets();
  for (const [side, beat] of [['L', swing], ['R', -swing]]) {
    offsets[`knee${side}`][0] += dir * stride * beat * 0.65;
    offsets[`foot${side}`][0] += dir * stride * beat;
    offsets[`foot${side}`][1] += Math.max(0, beat) * (running ? 0.18 : 0.1);
    offsets[`hand${side}`][0] -= dir * stride * beat * 0.6;
  }
  if (c.spec.carryHigh && a.carriedProp) {
    const side = a.carryHand === 'left' ? 'L' : 'R';
    offsets[`elbow${side}`] = [side === 'L' ? -0.42 : 0.42, 0.86];
    offsets[`hand${side}`] = [side === 'L' ? -0.45 : 0.45, 1.18 + swing * 0.025];
  }
  a.jigX = x;
  p.pose(c, offsets, { rootX: x, rootY: STANDING_ROOT_Y + Math.abs(swing) * (running ? 0.06 : 0.025), strength: 0.2 });
}

function initExit(c, p, side) {
  const a = p.a;
  const speed = c.spec.speed === 'run' ? 'run' : 'walk';
  c.data.speed = speed;
  c.data.side = side;
  c.data.startX = a.visible ? a.targetX : side * (STAGE.halfWidth + 3);
  c.data.startZ = a.targetZ;
  c.data.endX = side * (STAGE.halfWidth + 3.0);
  c.data.baseY = a.kind === 'ragdoll' ? STANDING_ROOT_Y : a.y;
  c.data.gaitRate = speed === 'run' ? 15.5 : 9.2;
  a.visible = true;
  a.facing = side;
  a.targetZ = c.data.startZ;
  if (a.kind === 'cutout' && Math.abs(a.x - c.data.startX) > 0.6) {
    a.teleport(c.data.startX, c.data.startZ, { y: c.data.baseY });
  }
}

function updateExit(c, p, u, side) {
  const a = p.a;
  const { startX, endX, startZ, baseY, gaitRate, speed } = c.data;
  const k = smoothstep(0, 1, u);
  const x = lerp(startX, endX, k);
  if (a.kind === 'ragdoll') {
    const dist = Math.abs(endX - startX);
    a.targetX = x;
    a.targetZ = startZ;
    a.scriptedMoving = true;
    a.scriptedMoveDir = side;
    a.gaitRate = gaitRate;
    a.maxStep = Math.max(3.4, (dist / Math.max(c.duration, 0.2)) * 2.4);
    a.facing = side;
    walkingPose(c, p, x, side);
  } else {
    const bob = 0.05 * Math.sin(u * Math.PI * 4);
    p.cutoutPose(c, {
      x,
      y: baseY + bob,
      z: startZ,
      angle: side * (speed === 'run' ? 0.16 : 0.08),
      flutter: speed === 'run' ? 0.11 : 0.06,
      flutterRate: speed === 'run' ? 18 : 12
    });
    a.facing = side;
  }
  if (u >= 0.999) a.visible = false;
}

function initEnter(c, p, side) {
  const a = p.a;
  const spec = c.spec;
  const speed = spec.speed === 'run' ? 'run' : 'walk';
  const startX = side * (STAGE.halfWidth + 2.8);
  const destX = spec.x != null ? spec.x : (a.homeX ?? 0);
  const destZ = spec.z != null ? spec.z : (a.homeZ ?? a.targetZ);
  const baseY = a.kind === 'ragdoll' ? STANDING_ROOT_Y : (a.homeY ?? a.y);
  a.visible = true;
  if (a.teleport) a.teleport(startX, destZ, { y: baseY });
  a.targetX = startX;
  a.targetZ = destZ;
  a.facing = -side;
  c.data.side = side;
  c.data.speed = speed;
  c.data.startX = startX;
  c.data.endX = destX;
  c.data.endZ = destZ;
  c.data.baseY = baseY;
  c.data.gaitRate = speed === 'run' ? 15.5 : 9.2;
}

function updateEnter(c, p, u, side) {
  const a = p.a;
  const { startX, endX, endZ, baseY, gaitRate, speed } = c.data;
  const k = smoothstep(0, 1, u);
  const x = lerp(startX, endX, k);
  const dir = endX >= startX ? 1 : -1;
  if (a.kind === 'ragdoll') {
    const dist = Math.abs(endX - startX);
    a.targetX = x;
    a.targetZ = endZ;
    a.z = endZ;
    a.scriptedMoving = Math.abs(endX - startX) > 0.02;
    a.scriptedMoveDir = dir;
    a.gaitRate = gaitRate;
    a.maxStep = Math.max(3.4, (dist / Math.max(c.duration, 0.2)) * 2.4);
    a.facing = dir;
    walkingPose(c, p, x, dir);
  } else {
    const bob = 0.05 * Math.sin(u * Math.PI * 4);
    p.cutoutPose(c, {
      x,
      y: baseY + bob,
      z: endZ,
      angle: dir * (speed === 'run' ? 0.16 : 0.08),
      flutter: speed === 'run' ? 0.11 : 0.06,
      flutterRate: speed === 'run' ? 18 : 12
    });
    a.facing = dir;
  }
}

function initMove(c, p, run) {
  const a = p.a;
  const spec = c.spec;
  const startX = a.targetX;
  const startZ = a.targetZ;
  const endX = spec.x != null ? spec.x : startX;
  const endZ = spec.z != null ? spec.z : startZ;
  const dx = endX - startX;
  const dz = endZ - startZ;
  const dist = Math.hypot(dx, dz);
  const speed = run || spec.speed === 'run' ? 'run' : 'walk';
  if (spec.duration == null && spec.for == null && spec.seconds == null && dist > 0.01) {
    c.duration = Math.max(0.4, dist / (speed === 'run' ? 3.2 : 1.5));
  }
  c.data.startX = startX;
  c.data.startZ = startZ;
  c.data.endX = endX;
  c.data.endZ = endZ;
  c.data.speed = speed;
  c.data.baseY = a.kind === 'ragdoll' ? STANDING_ROOT_Y : a.y;
  c.data.gaitRate = speed === 'run' ? 15.5 : 9.2;
  a.targetZ = startZ;
}

function updateMove(c, p, u, run) {
  const a = p.a;
  const { startX, endX, startZ, endZ, baseY, gaitRate, speed } = c.data;
  const k = smoothstep(0, 1, clamp(u));
  const x = lerp(startX, endX, k);
  const z = lerp(startZ, endZ, k);
  const dx = endX - startX;
  const dist = Math.abs(dx);
  const dir = dx > 0.001 ? 1 : dx < -0.001 ? -1 : a.facing;
  if (a.kind === 'ragdoll') {
    a.targetX = x;
    a.targetZ = z;
    a.z = z;
    a.scriptedMoving = dist > 0.02;
    a.scriptedMoveDir = dist > 0.02 ? dir : 0;
    a.gaitRate = gaitRate;
    a.maxStep = Math.max(3.4, (Math.hypot(dx, endZ - startZ) / Math.max(c.duration, 0.2)) * 2.4);
    if (dist > 0.02) a.facing = dir;
    walkingPose(c, p, x, dir);
  } else {
    const bob = 0.045 * Math.sin(u * Math.PI * 4);
    p.cutoutPose(c, {
      x,
      y: baseY + bob,
      z,
      angle: dir * (speed === 'run' ? 0.16 : 0.08),
      flutter: speed === 'run' ? 0.11 : 0.06,
      flutterRate: speed === 'run' ? 18 : 12
    });
    if (dist > 0.02) a.facing = dir;
  }
}

function initFly(c, p) {
  const a = p.a;
  a.visible = true;
  const spec = c.spec;
  const startX = a.targetX;
  const startY = a.kind === 'ragdoll' ? (a.y ?? STANDING_ROOT_Y) : (a.y ?? a.homeY);
  const startZ = a.targetZ;
  if (a.kind === 'cutout') a.teleport(startX, startZ, { y: startY });
  const endX = spec.x != null ? spec.x : startX;
  const endY = spec.y != null ? spec.y : startY;
  const endZ = spec.z != null ? spec.z : startZ;
  c.data.startX = startX;
  c.data.startY = startY;
  c.data.startZ = startZ;
  c.data.endX = endX;
  c.data.endY = endY;
  c.data.endZ = endZ;
  c.data.dir = endX >= startX ? 1 : -1;
  c.data.phase = p.rng() * TAU;
  c.hold = spec.hold !== false;
}

function updateFly(c, p, u) {
  const a = p.a;
  const { startX, startY, startZ, endX, endY, endZ, dir, phase } = c.data;
  const k = smoothstep(0, 1, clamp(u));
  const x = lerp(startX, endX, k);
  const y = lerp(startY, endY, k);
  const z = lerp(startZ, endZ, k);
  const bob = Math.sin(c.t * 3.2 + phase) * 0.04 * (u < 1 ? 1 : 1);
  if (a.kind === 'ragdoll') {
    const offsets = makeStandOffsets();
    const flutter = Math.sin(c.t * 6.4 + phase);
    offsets.elbowL = [-0.56, 0.36 + 0.04 * flutter];
    offsets.elbowR = [0.56, 0.36 - 0.04 * flutter];
    offsets.handL = [-0.68, 0.03 + 0.05 * flutter];
    offsets.handR = [0.68, 0.03 - 0.05 * flutter];
    offsets.kneeL = [-0.22, -0.24];
    offsets.kneeR = [0.22, -0.24];
    offsets.footL = [-0.3, -0.62];
    offsets.footR = [0.3, -0.62];
    offsets.chest = [0.07 * dir, 0.44];
    offsets.neck = [0.12 * dir, 0.72];
    offsets.head = [0.18 * dir, 1.10];
    a.targetX = x;
    a.jigX = x;
    a.targetZ = z;
    a.z = z;
    a.scriptedMoving = false;
    a.facing = dir;
    a.liftTarget = clamp((y - STANDING_ROOT_Y) / 1.5, -0.55, 1.05);
    p.pose(c, offsets, { rootX: x, rootY: y + bob, strength: 0.2 });
  } else {
    p.cutoutPose(c, {
      x,
      y: y + bob,
      z,
      angle: c.spec.angle ?? dir * 0.1 + Math.sin(c.t * 3.1 + phase) * 0.04,
      flutter: a.stickOnly ? 0 : 0.13,
      flutterRate: 17,
      phase,
      strength: 0.18,
      lift: clamp((y - a.homeY) / 2.2, -0.4, 1.05)
    });
    a.facing = dir;
  }
}

// ---- postural actions ----

function initLying(c, p, collapse) {
  initStationary(c, p);
  c.data.side = p.a.facing || 1;
  c.data.collapse = collapse;
  c.data.lieY = collapse ? 0.34 + p.rng() * 0.05 : 0.37 + p.rng() * 0.04;
  c.data.tilt = (p.rng() - 0.5) * 0.18;
  c.hold = c.spec.hold !== false;
}

function updateLying(c, p, u, collapse) {
  const a = p.a;
  const { rootX, baseY, lieY, side, tilt } = c.data;
  const k = collapse
    ? easeInOutCubic(clamp(u))
    : smoothstep(0, 1, clamp(u));
  if (a.kind === 'ragdoll') {
    const angle = -side * (Math.PI / 2) * k + tilt * k;
    const offsets = rotatedOffsets(angle);
    const rootY = lerp(baseY, lieY, k);
    const wobble = collapse ? Math.sin(u * Math.PI * 6) * 0.03 * (1 - u) * k : 0;
    p.pose(c, offsets, { rootX: rootX + wobble * side, rootY, strength: 0.19 });
    a.facing = side;
  } else {
    const angle = side * (collapse ? 1.25 : 1.05) * k;
    const y = lerp(baseY, collapse ? 0.95 : 1.25, k);
    p.cutoutPose(c, { x: rootX, y, z: c.data.rootZ, angle, flutter: 0.02 * (1 - k), strength: 0.18 });
    a.facing = side;
  }
}

function seatedOffsets(side) {
  const offsets = baseOffsets();
  offsets.chest = [0, 0.44];
  offsets.neck = [0, 0.72];
  offsets.head = [0, 1.10];
  offsets.hipL = [-0.16, -0.04];
  offsets.hipR = [0.16, -0.04];
  offsets.kneeL = [-0.18 + 0.34 * side, -0.24];
  offsets.kneeR = [0.18 + 0.34 * side, -0.24];
  offsets.footL = [-0.20 + 0.68 * side, -0.36];
  offsets.footR = [0.20 + 0.68 * side, -0.36];
  offsets.elbowL = [-0.42, 0.24];
  offsets.elbowR = [0.42, 0.24];
  offsets.handL = [-0.4, -0.12];
  offsets.handR = [0.4, -0.12];
  return offsets;
}

function initSit(c, p) {
  initStationary(c, p);
  c.data.side = p.a.facing || 1;
  c.data.sitY = 0.42;
  c.hold = c.spec.hold !== false;
}

function updateSit(c, p, u) {
  const a = p.a;
  const k = smoothstep(0, 1, clamp(u));
  const { rootX, baseY, sitY, side } = c.data;
  if (a.kind === 'ragdoll') {
    const offsets = makeStandOffsets();
    const seated = seatedOffsets(side);
    for (const key of STAND_KEYS) {
      offsets[key] = [
        lerp(offsets[key][0], seated[key][0], k),
        lerp(offsets[key][1], seated[key][1], k)
      ];
    }
    p.pose(c, offsets, { rootX, rootY: lerp(baseY, sitY, k), strength: 0.17 });
    a.facing = side;
  } else {
    p.cutoutPose(c, {
      x: rootX,
      y: lerp(baseY, Math.min(baseY, 1.7), k),
      z: c.data.rootZ,
      angle: side * 0.12 * k,
      flutter: 0,
      strength: 0.16
    });
  }
}

function crouchOffsets(side) {
  const offsets = baseOffsets();
  offsets.chest = [0.07 * side, 0.43];
  offsets.neck = [0.12 * side, 0.70];
  offsets.head = [0.18 * side, 1.05];
  offsets.shoulderL = [-0.28 + 0.1 * side, 0.56];
  offsets.shoulderR = [0.28 + 0.1 * side, 0.56];
  offsets.elbowL = [-0.42 + 0.18 * side, 0.22];
  offsets.elbowR = [0.42 + 0.18 * side, 0.22];
  offsets.handL = [-0.38 + 0.28 * side, -0.08];
  offsets.handR = [0.38 + 0.28 * side, -0.08];
  offsets.kneeL = [-0.2 + 0.30 * side, -0.27];
  offsets.kneeR = [0.2 + 0.30 * side, -0.27];
  offsets.footL = [-0.2 + 0.64 * side, -0.39];
  offsets.footR = [0.2 + 0.64 * side, -0.39];
  return offsets;
}

function initCrouch(c, p) {
  initStationary(c, p);
  c.data.side = p.a.facing || 1;
  c.data.crouchY = 0.48;
  c.hold = c.spec.hold !== false;
}

function updateCrouch(c, p, u) {
  const a = p.a;
  const k = smoothstep(0, 1, clamp(u));
  const { rootX, baseY, crouchY, side } = c.data;
  if (a.kind === 'ragdoll') {
    const standing = makeStandOffsets();
    const crouched = crouchOffsets(side);
    const offsets = {};
    for (const key of STAND_KEYS) {
      offsets[key] = [
        lerp(standing[key][0], crouched[key][0], k),
        lerp(standing[key][1], crouched[key][1], k)
      ];
    }
    p.pose(c, offsets, { rootX, rootY: lerp(baseY, crouchY, k), strength: 0.17 });
    a.facing = side;
  } else {
    p.cutoutPose(c, {
      x: rootX,
      y: lerp(baseY, baseY - 0.62, k),
      z: c.data.rootZ,
      angle: side * 0.1 * k,
      flutter: 0,
      strength: 0.16
    });
  }
}

function initStandUp(c, p) {
  const a = p.a;
  initStationary(c, p);
  c.data.fromParts = {};
  if (a.kind === 'ragdoll') {
    for (const name of STAND_KEYS) {
      const part = a.parts[name];
      c.data.fromParts[name] = { x: part.x, y: part.y };
    }
  }
  c.data.toY = a.kind === 'ragdoll' ? STANDING_ROOT_Y : (a.homeY ?? a.y);
  c.data.side = a.facing || 1;
}

function updateStandUp(c, p, u) {
  const a = p.a;
  const k = smoothstep(0, 1, clamp(u));
  const { rootX, fromParts, toY, side } = c.data;
  if (a.kind === 'ragdoll') {
    const stand = baseOffsets();
    const targets = {};
    for (const name of STAND_KEYS) {
      const from = fromParts[name];
      const tx = rootX + stand[name][0];
      const ty = toY + stand[name][1];
      targets[name] = {
        x: lerp(from.x, tx, k),
        y: lerp(from.y, ty, k)
      };
    }
    a.setPoseTargets(targets, 0.17);
    a.targetX = rootX;
    a.facing = side;
  } else {
    p.cutoutPose(c, {
      x: rootX,
      y: lerp(c.data.baseY, toY, k),
      z: c.data.rootZ,
      angle: a.angle * (1 - k),
      flutter: 0,
      strength: 0.16
    });
  }
}

// ---- expressive actions ----

function initNod(c, p) {
  initStationary(c, p);
  c.data.side = p.a.facing || 1;
  c.data.cycles = c.spec.cycles != null ? Math.max(1, Number(c.spec.cycles)) : 1 + Math.floor(p.rng() * 2);
  c.data.amp = 0.12 + p.rng() * 0.06;
  c.data.phase = p.rng() * TAU;
}

function updateNod(c, p, u) {
  const a = p.a;
  const { rootX, baseY, side, cycles, amp, phase } = c.data;
  const env = Math.sin(Math.PI * clamp(u));
  const nod = (0.5 - 0.5 * Math.cos(TAU * cycles * u)) * env;
  if (a.kind === 'ragdoll') {
    const offsets = makeStandOffsets();
    offsets.head = [0.05 * side * nod, 1.10 - amp * nod];
    offsets.neck = [0.02 * side * nod, 0.72 - amp * 0.35 * nod];
    offsets.chest = [0.01 * side * nod, 0.44];
    const sway = Math.sin(u * TAU + phase) * 0.01 * env;
    offsets.head[0] += sway;
    p.pose(c, offsets, { rootX, rootY: baseY, strength: 0.17 });
  } else {
    p.cutoutPose(c, {
      x: rootX,
      y: baseY - amp * 0.9 * nod,
      z: c.data.rootZ,
      angle: side * 0.14 * nod,
      flutter: 0,
      strength: 0.16
    });
  }
}

function initWave(c, p) {
  initStationary(c, p);
  const a = p.a;
  c.data.side = p.pickSide(c.spec);
  c.data.sideDir = a.facing || 1;
  c.data.waves = Math.max(1, Math.round(c.duration * 1.9));
  c.data.phase = p.rng() * TAU;
  c.data.speed = 0.9 + p.rng() * 0.35;
}

function updateWave(c, p, u) {
  const a = p.a;
  const { rootX, baseY, sideDir } = c.data;
  const raise = smoothstep(0, 0.16, u) * (1 - smoothstep(0.84, 1, u));
  if (a.kind === 'ragdoll') {
    const offsets = makeStandOffsets();
    const swing = Math.sin(c.t * 9.2 * c.data.speed + c.data.phase) * 0.55;
    blendArmRaised(offsets, c.data.side, raise, swing);
    const tiltSide = c.data.side === 'R' ? 1 : -1;
    offsets.head = [0.04 * tiltSide * raise, 1.10];
    offsets.chest = [0.015 * tiltSide * raise, 0.44];
    p.pose(c, offsets, { rootX, rootY: baseY, strength: 0.17 });
    a.facing = sideDir;
  } else {
    const swing = Math.sin(c.t * 9 + c.data.phase) * 0.12;
    p.cutoutPose(c, {
      x: rootX,
      y: baseY + 0.07 * raise + 0.03 * Math.sin(c.t * 5),
      z: c.data.rootZ,
      angle: sideDir * (0.06 + swing * 0.5) * raise,
      flutter: 0.04 + 0.12 * raise,
      flutterRate: 16,
      phase: c.data.phase
    });
  }
}

function initTurn(c, p, side) {
  initStationary(c, p);
  const a = p.a;
  c.data.newFacing = side;
  c.data.oldFacing = a.facing || 1;
  c.data.oldAngle = a.angle ?? 0;
  c.data.hop = 0.05 + p.rng() * 0.05;
  a.facing = side;
}

function updateTurn(c, p, u) {
  const a = p.a;
  const { rootX, baseY, hop } = c.data;
  const env = Math.sin(Math.PI * clamp(u));
  const side = c.data.newFacing;
  if (a.kind === 'ragdoll') {
    const offsets = makeStandOffsets();
    offsets.head = [0.05 * side * env, 1.10 + 0.02 * env];
    offsets.chest = [0.02 * side * env, 0.44];
    offsets.handL = [-0.5, -0.13 + 0.06 * env];
    offsets.handR = [0.5, -0.13 + 0.06 * env];
    p.pose(c, offsets, { rootX, rootY: baseY + hop * env, strength: 0.16 });
  } else {
    p.cutoutPose(c, {
      x: rootX,
      y: baseY + hop * env,
      z: c.data.rootZ,
      angle: c.data.oldAngle * (1 - u) + side * 0.12 * env,
      flutter: 0.04 * env
    });
  }
  a.facing = side;
}

function initJump(c, p) {
  initStationary(c, p);
  c.data.height = c.spec.height != null ? Number(c.spec.height) : 0.55 + p.rng() * 0.18;
  c.data.side = p.a.facing || 1;
  c.data.phase = p.rng() * TAU;
}

function updateJump(c, p, u) {
  const a = p.a;
  const { rootX, baseY, height, side } = c.data;
  const anti = Math.sin(Math.PI * clamp(u / 0.22, 0, 1)) * -0.14;
  let air = 0;
  if (u > 0.2 && u < 0.82) {
    air = Math.sin(Math.PI * clamp((u - 0.2) / 0.62, 0, 1));
  }
  const land = u > 0.8 ? Math.sin(Math.PI * clamp((u - 0.8) / 0.2, 0, 1)) * -0.11 : 0;
  const dy = anti + height * air + land;
  if (a.kind === 'ragdoll') {
    const offsets = makeStandOffsets();
    const raise = Math.sqrt(clamp(air, 0, 1));
    blendArmRaised(offsets, 'L', raise, -0.15 * air);
    blendArmRaised(offsets, 'R', raise, 0.15 * air);
    offsets.kneeL = [-0.18, -0.42 + 0.1 * air];
    offsets.kneeR = [0.18, -0.42 + 0.1 * air];
    offsets.footL = [-0.2, -0.79 + 0.17 * air];
    offsets.footR = [0.2, -0.79 + 0.17 * air];
    offsets.head = [0, 1.10 + 0.03 * air];
    p.pose(c, offsets, {
      rootX,
      rootY: baseY + dy,
      strength: 0.19,
      lift: clamp(dy / 1.25, 0, 1.05)
    });
    a.facing = side;
  } else {
    p.cutoutPose(c, {
      x: rootX,
      y: baseY + dy * 1.15,
      z: c.data.rootZ,
      angle: side * 0.12 * air,
      flutter: 0.05 + 0.12 * air,
      flutterRate: 16,
      phase: c.data.phase,
      lift: clamp(dy / 2.2, 0, 1.05)
    });
  }
}

function initTalk(c, p) {
  initStationary(c, p);
  c.data.side = p.a.facing || 1;
  c.data.phase = p.rng() * TAU;
  c.data.tempo = 0.85 + p.rng() * 0.35;
  c.data.style = c.spec.variant != null ? Number(c.spec.variant) % 3 : Math.floor(p.rng() * 3);
  c.data.lead = p.rng() < 0.5 ? 'L' : 'R';
  c.data.amp = 0.85 + p.rng() * 0.3;
}

function updateTalk(c, p, u) {
  const a = p.a;
  const { rootX, baseY, side, phase, tempo, style, lead, amp } = c.data;
  const env = smoothstep(0, 0.1, u) * (1 - smoothstep(0.9, 1, u));
  const t = c.t * tempo;
  if (a.kind === 'ragdoll') {
    const offsets = makeStandOffsets();
    const sway = Math.sin(t * 1.7 + phase) * 0.02 * env;
    const headBob = (0.5 - 0.5 * Math.cos(t * 5.4 + phase)) * 0.055 * env * amp;
    offsets.chest = [sway * 0.6, 0.44];
    offsets.neck = [sway + 0.025 * side * env, 0.72 - headBob * 0.35];
    offsets.head = [sway * 1.4 + 0.045 * side * env * Math.sin(t * 2.6 + phase), 1.10 - headBob];
    offsets.shoulderL = [-0.30 + sway, 0.58];
    offsets.shoulderR = [0.30 + sway, 0.58];
    const active = style === 0 ? ['L', 'R'] : style === 1 ? [lead] : [lead === 'L' ? 'R' : 'L'];
    for (const armSide of active) {
      const { shoulder, elbow, hand, loc } = armNames(armSide);
      const sh = offsets[shoulder];
      const p1 = phase + (loc > 0 ? 1.7 : 0.3);
      const g = env * (armSide === lead ? 1 : 0.65);
      const handTarget = [
        0.20 * side + loc * 0.18 + Math.sin(t * 2.9 + p1) * 0.08,
        0.34 + Math.sin(t * 4.1 + p1) * 0.1 + (loc > 0 ? 0.04 : 0)
      ];
      const elbowTarget = [
        sh[0] + loc * 0.22 + 0.03 * side,
        0.30 + Math.cos(t * 3.3 + p1) * 0.04
      ];
      const stEl = offsets[elbow];
      const stHa = offsets[hand];
      offsets[elbow] = [lerp(stEl[0], elbowTarget[0], g), lerp(stEl[1], elbowTarget[1], g)];
      offsets[hand] = [lerp(stHa[0], handTarget[0], g), lerp(stHa[1], handTarget[1], g)];
    }
    p.pose(c, offsets, { rootX, rootY: baseY, strength: 0.16 });
  } else {
    if (a.texture.noSupportStick) a.singing = true;
    const bob = Math.sin(t * 4.6 + phase) * 0.05 * env;
    const swing = Math.sin(t * 2.8 + phase) * 0.06 * env;
    p.cutoutPose(c, {
      x: rootX,
      y: baseY + bob,
      z: c.data.rootZ,
      angle: side * swing,
      flutter: 0.05 + 0.08 * env * Math.abs(Math.sin(t * 5.2 + phase)),
      flutterRate: 15 + 5 * Math.sin(t * 2.1 + phase),
      phase,
      strength: 0.16
    });
  }
}

function initDance(c, p) {
  initStationary(c, p);
  c.data.side = p.a.facing || 1;
  c.data.style = c.spec.variant != null ? Number(c.spec.variant) % 3 : Math.floor(p.rng() * 3);
  c.data.tempo = (c.data.style === 2 ? 3.0 : 2.1) + p.rng() * 0.5;
  c.data.phase = p.rng() * TAU;
  c.data.amp = 0.85 + p.rng() * 0.3;
}

function updateDance(c, p, u) {
  if (p.a.textures?.revue) { updateMuppetDance(c, p); return; }
  const a = p.a;
  const { rootX, baseY, side, style, tempo, phase, amp } = c.data;
  const env = smoothstep(0, 0.08, u) * (1 - smoothstep(0.9, 1, u));
  const ph = c.t * tempo * TAU * 0.5 + phase;
  if (a.kind === 'ragdoll') {
    const offsets = makeStandOffsets();
    const bounce = (0.5 + 0.5 * Math.sin(ph * 2)) * 0.08 * env * amp;
    const sway = Math.sin(ph) * (style === 1 ? 0.16 : 0.11) * env * amp;
    offsets.chest = [sway * 0.35, 0.44];
    offsets.neck = [sway * 0.7, 0.72];
    offsets.head = [sway * 1.15 + 0.05 * Math.sin(ph * 2 + 0.5) * env, 1.10 - 0.05 * (1 - Math.min(1, bounce / 0.08))];
    offsets.shoulderL = [-0.30 + sway * 0.5, 0.58 + 0.02 * Math.sin(ph * 2)];
    offsets.shoulderR = [0.30 + sway * 0.5, 0.58 + 0.02 * Math.sin(ph * 2 + Math.PI)];
    offsets.kneeL = [-0.18 - 0.03 * Math.sin(ph), -0.42 + 0.03 * env];
    offsets.kneeR = [0.18 - 0.03 * Math.sin(ph), -0.42 + 0.03 * env];
    const armLift = style === 0 ? 0.5 + 0.5 * Math.sin(ph) : style === 1 ? 0.25 + 0.25 * Math.sin(ph * 2) : 0.7 + 0.3 * Math.sin(ph * 2 + 1);
    const armLiftR = style === 0 ? 0.5 + 0.5 * Math.sin(ph + Math.PI) : style === 1 ? 0.25 + 0.25 * Math.sin(ph * 2 + Math.PI) : 0.7 + 0.3 * Math.sin(ph * 2 + 1 + Math.PI);
    blendArmRaised(offsets, 'L', clamp(armLift * env * amp, 0, 1), Math.sin(ph * 2 + 0.4) * 0.5);
    blendArmRaised(offsets, 'R', clamp(armLiftR * env * amp, 0, 1), Math.sin(ph * 2 + 2.1) * 0.5);
    p.pose(c, offsets, {
      rootX: rootX + sway * 0.25,
      rootY: baseY + bounce - 0.02 * env,
      strength: 0.17
    });
    a.facing = side;
  } else {
    const sway = Math.sin(ph) * 0.32 * env;
    const bounce = Math.abs(Math.sin(ph * 2)) * 0.16 * env;
    p.cutoutPose(c, {
      x: rootX + sway,
      y: baseY + bounce + 0.1 * env,
      z: c.data.rootZ,
      angle: side * 0.28 * Math.sin(ph + 0.5) * env,
      flutter: 0.1 + 0.06 * Math.sin(ph * 3),
      flutterRate: 15,
      phase
    });
  }
}

function initBow(c, p, curtsy) {
  initStationary(c, p);
  c.data.side = p.a.facing || 1;
  c.data.curtsy = curtsy;
  c.data.depth = curtsy ? 0.22 + p.rng() * 0.06 : 0.68 + p.rng() * 0.18;
  c.data.dip = curtsy ? 0.16 : 0.05 + p.rng() * 0.03;
}

function updateBow(c, p, u, curtsy) {
  const a = p.a;
  const { rootX, baseY, side, depth, dip } = c.data;
  const down = smoothstep(0, 0.34, u);
  const up = 1 - smoothstep(0.66, 1, u);
  const amt = Math.min(down, up);
  if (a.kind === 'ragdoll') {
    if (!curtsy) {
      const stand = baseOffsets();
      const angle = -side * depth * amt;
      const offsets = {};
      for (const key of ['chest', 'neck', 'head', 'shoulderL', 'shoulderR', 'elbowL', 'elbowR', 'handL', 'handR']) {
        offsets[key] = rotatePoint(stand[key][0], stand[key][1], angle);
      }
      for (const key of ['pelvis', 'hipL', 'hipR', 'kneeL', 'kneeR', 'footL', 'footR']) {
        offsets[key] = [stand[key][0], stand[key][1]];
      }
      p.pose(c, offsets, { rootX, rootY: baseY - dip * amt, strength: 0.17 });
    } else {
      const offsets = makeStandOffsets();
      const lean = -side * 0.16 * amt;
      const upper = rotatePoint(0, 0.44, lean);
      offsets.chest = upper;
      offsets.neck = rotatePoint(0, 0.72, lean);
      offsets.head = rotatePoint(0, 1.10, lean);
      const loc = side;
      offsets.shoulderL = [-0.30 + 0.04, 0.58 + 0.04 * amt];
      offsets.shoulderR = [0.30 - 0.04, 0.58 + 0.04 * amt];
      offsets.elbowL = [lerp(-0.47, -0.56, amt), lerp(0.22, 0.34, amt)];
      offsets.elbowR = [lerp(0.47, 0.56, amt), lerp(0.22, 0.34, amt)];
      offsets.handL = [lerp(-0.5, -0.66, amt), lerp(-0.13, 0.03, amt)];
      offsets.handR = [lerp(0.5, 0.66, amt), lerp(-0.13, 0.03, amt)];
      offsets.kneeL = [-0.18 - 0.06 * amt, -0.42];
      offsets.kneeR = [0.18 + 0.06 * amt, -0.42];
      p.pose(c, offsets, { rootX, rootY: baseY - dip * amt, strength: 0.17 });
    }
    a.facing = side;
  } else {
    const tilt = side * (curtsy ? 0.38 : 0.62) * amt;
    const yDrop = (curtsy ? 0.35 : 0.5) * amt;
    p.cutoutPose(c, {
      x: rootX,
      y: baseY - yDrop,
      z: c.data.rootZ,
      angle: tilt,
      flutter: 0.02 * amt,
      strength: 0.17
    });
    a.facing = side;
  }
}

function initGive(c, p) {
  initStationary(c, p);
  const a = p.a;
  const ctx = p.ctx || {};
  const name = c.spec.to ?? c.spec.target ?? c.spec.actor ?? c.spec.name;
  const target = name && ctx.getActor ? ctx.getActor(name) : null;
  c.data.target = target || null;
  c.data.targetName = name || null;
  c.data.prop = a.carriedProp || null;
  const dx = target ? target.x - a.x : (a.facing || 1);
  c.data.dir = dx >= 0 ? 1 : -1;
  c.data.side = p.pickSide(c.spec, dx);
  c.data.transferred = false;
  c.data.transferAt = 0.56;
}

function updateGive(c, p, u) {
  const a = p.a;
  const { rootX, baseY, side, dir, target, prop, transferAt } = c.data;
  const reach = smoothstep(0, 0.34, u) * (1 - smoothstep(0.74, 1, u));
  let targetPoint = null;
  if (target) {
    if (target.getCarryPoint) targetPoint = target.getCarryPoint();
    else targetPoint = { x: target.x + dir * 0.3, y: target.y + 0.3, z: target.z };
  } else {
    targetPoint = { x: rootX + dir * 0.9, y: baseY + 0.35, z: c.data.rootZ };
  }
  if (a.kind === 'ragdoll') {
    const offsets = makeStandOffsets();
    const lean = 0.08 * dir * reach;
    offsets.chest = [lean * 0.5, 0.44];
    offsets.neck = [lean, 0.72];
    offsets.head = [lean * 1.5, 1.10 - 0.03 * reach];
    offsets.shoulderL = [-0.30 + lean, 0.58];
    offsets.shoulderR = [0.30 + lean, 0.58];
    const worldTarget = { x: targetPoint.x, y: targetPoint.y };
    reachArm(offsets, side, worldTarget, rootX, baseY, reach);
    p.pose(c, offsets, { rootX, rootY: baseY, strength: 0.17 });
    a.facing = dir;
  } else {
    p.cutoutPose(c, {
      x: rootX + 0.16 * dir * reach,
      y: baseY - 0.03 * reach,
      z: c.data.rootZ,
      angle: dir * 0.14 * reach,
      flutter: 0.05 + 0.06 * reach,
      flutterRate: 15
    });
    a.facing = dir;
  }
  if (!c.data.transferred && u >= transferAt) {
    c.data.transferred = true;
    if (prop && prop.carriedBy === a) {
      prop.carriedBy = target || null;
      prop.carrierHand = side === 'L' ? 'right' : 'left';
      if (target) {
        if (target.carriedProp && target.carriedProp !== prop) target.carriedProp.carriedBy = null;
        target.carriedProp = prop;
        target.carryHand = prop.carrierHand;
      }
      a.carriedProp = null;
    }
  }
}

function findPickProp(p, spec) {
  const ctx = p.ctx || {};
  const props = ctx.props || [];
  const a = p.a;
  if (spec.prop != null) {
    const name = String(spec.prop).toLowerCase();
    return props.find((pr) => !pr.carriedBy && (String(pr.name).toLowerCase() === name || String(pr.id).toLowerCase() === name)) || null;
  }
  let best = null;
  let bestDist = Infinity;
  for (const pr of props) {
    if (pr.carriedBy) continue;
    const dx = pr.renderX - a.x;
    const dz = (pr.renderZ - a.z) * 0.6;
    const dist = Math.hypot(dx, dz);
    if (dist < bestDist && dist < 5.5) {
      bestDist = dist;
      best = pr;
    }
  }
  return best;
}

function initPickUp(c, p) {
  initStationary(c, p);
  const a = p.a;
  c.data.prop = findPickProp(p, c.spec);
  c.data.attached = false;
  c.data.attachAt = 0.5;
  c.data.side = p.pickSide(c.spec, c.data.prop ? c.data.prop.renderX - a.x : a.facing || 1);
  c.data.sideDir = a.facing || 1;
  if (c.data.prop) {
    c.data.targetPoint = {
      x: c.data.prop.renderX,
      y: (c.data.prop.restY ?? 0.25) + 0.1,
      z: c.data.prop.renderZ
    };
  } else {
    c.data.targetPoint = {
      x: c.data.rootX + c.data.sideDir * 0.55,
      y: 0.25,
      z: c.data.rootZ
    };
  }
}

function updatePickUp(c, p, u) {
  const a = p.a;
  const { rootX, baseY, side, sideDir, targetPoint, prop, attachAt } = c.data;
  const down = smoothstep(0, 0.4, u);
  const up = 1 - smoothstep(0.56, 0.94, u);
  const bend = Math.min(down, up);
  const dir = targetPoint.x >= rootX ? 1 : -1;
  if (a.kind === 'ragdoll') {
    const offsets = makeStandOffsets();
    const lean = 0.13 * dir * bend;
    offsets.chest = [lean * 0.5, 0.44 - 0.02 * bend];
    offsets.neck = [lean, 0.72 - 0.05 * bend];
    offsets.head = [lean * 1.4, 1.10 - 0.16 * bend];
    offsets.shoulderL = [-0.30 + lean, 0.58 - 0.04 * bend];
    offsets.shoulderR = [0.30 + lean, 0.58 - 0.04 * bend];
    offsets.kneeL = [-0.18, -0.40];
    offsets.kneeR = [0.18, -0.40];
    reachArm(offsets, side, { x: targetPoint.x, y: targetPoint.y }, rootX, baseY - 0.12 * bend, bend);
    p.pose(c, offsets, { rootX, rootY: baseY - 0.14 * bend, strength: 0.17 });
    a.facing = sideDir;
  } else {
    p.cutoutPose(c, {
      x: rootX + 0.12 * dir * bend,
      y: baseY - 0.55 * bend,
      z: c.data.rootZ,
      angle: dir * 0.2 * bend,
      flutter: 0.04,
      flutterRate: 14
    });
    a.facing = sideDir;
  }
  if (!c.data.attached && u >= attachAt) {
    c.data.attached = true;
    if (prop && !prop.carriedBy) {
      if (a.carriedProp && a.carriedProp !== prop) a.carriedProp.carriedBy = null;
      prop.carriedBy = a;
      prop.carrierHand = side === 'L' ? 'left' : 'right';
      a.carriedProp = prop;
      a.carryHand = prop.carrierHand;
    }
  }
}

function initClap(c, p) {
  initStationary(c, p);
  c.data.side = p.a.facing || 1;
  c.data.cycles = Math.max(2, Math.round(c.duration * 2.6));
  c.data.phase = p.rng() * TAU;
  c.data.amp = 0.85 + p.rng() * 0.25;
}

function updateClap(c, p, u) {
  const a = p.a;
  const { rootX, baseY, side, cycles, phase, amp } = c.data;
  const env = smoothstep(0, 0.1, u) * (1 - smoothstep(0.9, 1, u));
  const beat = 0.5 - 0.5 * Math.cos(TAU * cycles * u);
  const gap = (0.05 + 0.15 * (1 - beat)) * env * amp;
  const bounce = Math.sin(TAU * cycles * u) * 0.015 * env;
  if (a.kind === 'ragdoll') {
    const offsets = makeStandOffsets();
    const fwd = 0.24 * side;
    offsets.chest = [0.01 * side * env, 0.44];
    offsets.neck = [0.02 * side * env, 0.72];
    offsets.head = [0.03 * side * env, 1.10 - 0.02 * env * beat];
    offsets.shoulderL = [-0.30, 0.58 + 0.02 * env];
    offsets.shoulderR = [0.30, 0.58 + 0.02 * env];
    offsets.elbowL = [lerp(-0.47, -0.44 + fwd, env), lerp(0.22, 0.3, env)];
    offsets.elbowR = [lerp(0.47, 0.44 + fwd, env), lerp(0.22, 0.3, env)];
    offsets.handL = [lerp(-0.5, fwd - gap, env), lerp(-0.13, 0.34 + 0.02 * Math.sin(TAU * cycles * u + phase), env)];
    offsets.handR = [lerp(0.5, fwd + gap, env), lerp(-0.13, 0.34 + 0.02 * Math.sin(TAU * cycles * u + phase), env)];
    p.pose(c, offsets, { rootX, rootY: baseY + bounce, strength: 0.17 });
  } else {
    p.cutoutPose(c, {
      x: rootX,
      y: baseY + 0.05 * env + bounce * 2,
      z: c.data.rootZ,
      angle: side * 0.05 * beat * env,
      flutter: 0.16 * env,
      flutterRate: 22,
      phase
    });
  }
}

function initCheer(c, p) {
  initStationary(c, p);
  c.data.side = p.a.facing || 1;
  c.data.phase = p.rng() * TAU;
  c.data.tempo = 2.2 + p.rng() * 0.6;
  c.data.amp = 0.85 + p.rng() * 0.3;
}

function updateCheer(c, p, u) {
  const a = p.a;
  const { rootX, baseY, side, phase, tempo, amp } = c.data;
  const env = smoothstep(0, 0.1, u) * (1 - smoothstep(0.9, 1, u));
  const ph = c.t * tempo * Math.PI + phase;
  const hop = Math.abs(Math.sin(ph)) * 0.16 * env * amp;
  const pump = 0.5 + 0.5 * Math.sin(ph * 2);
  if (a.kind === 'ragdoll') {
    const offsets = makeStandOffsets();
    blendArmRaised(offsets, 'L', 0.75 + 0.25 * pump, Math.sin(ph * 2) * 0.35);
    blendArmRaised(offsets, 'R', 0.75 + 0.25 * (1 - pump), -Math.sin(ph * 2) * 0.35);
    offsets.head = [0, 1.10 + 0.03 * pump * env];
    offsets.chest = [0, 0.44 + 0.02 * env];
    offsets.kneeL = [-0.18, -0.42 + 0.05 * env];
    offsets.kneeR = [0.18, -0.42 + 0.05 * env];
    p.pose(c, offsets, {
      rootX,
      rootY: baseY + hop - 0.03 * env,
      strength: 0.18,
      lift: clamp(hop / 1.3, 0, 1.05)
    });
    a.facing = side;
  } else {
    p.cutoutPose(c, {
      x: rootX,
      y: baseY + hop * 1.2 + 0.08 * env,
      z: c.data.rootZ,
      angle: side * 0.16 * Math.sin(ph) * env,
      flutter: 0.16,
      flutterRate: 20,
      phase
    });
  }
}

function initShrug(c, p) {
  initStationary(c, p);
  c.data.side = p.a.facing || 1;
  c.data.tilt = (p.rng() < 0.5 ? 1 : -1) * 0.09;
}

function updateShrug(c, p, u) {
  const a = p.a;
  const { rootX, baseY, side, tilt } = c.data;
  const amt = smoothstep(0, 0.28, u) * (1 - smoothstep(0.7, 1, u));
  if (a.kind === 'ragdoll') {
    const offsets = makeStandOffsets();
    offsets.head = [tilt * 1.4 * amt, 1.10 - 0.01 * amt];
    offsets.neck = [tilt * 0.5 * amt, 0.72];
    offsets.shoulderL = [-0.30, 0.58 + 0.08 * amt];
    offsets.shoulderR = [0.30, 0.58 + 0.08 * amt];
    offsets.elbowL = [lerp(-0.47, -0.56, amt), lerp(0.22, 0.26, amt)];
    offsets.elbowR = [lerp(0.47, 0.56, amt), lerp(0.22, 0.26, amt)];
    offsets.handL = [lerp(-0.5, -0.8, amt), lerp(-0.13, 0.03, amt)];
    offsets.handR = [lerp(0.5, 0.8, amt), lerp(-0.13, 0.03, amt)];
    p.pose(c, offsets, { rootX, rootY: baseY, strength: 0.17 });
    a.facing = side;
  } else {
    p.cutoutPose(c, {
      x: rootX,
      y: baseY + 0.05 * amt,
      z: c.data.rootZ,
      angle: side * 0.12 * amt,
      flutter: 0.08 * amt
    });
  }
}

function initPoint(c, p) {
  initStationary(c, p);
  const a = p.a;
  const ctx = p.ctx || {};
  const spec = c.spec;
  let dir = a.facing || 1;
  let up = false;
  const targetName = spec.to ?? spec.target ?? spec.actor;
  if (targetName && ctx.getActor) {
    const target = ctx.getActor(targetName);
    if (target) {
      const dx = target.x - a.x;
      if (Math.abs(dx) > 0.05) dir = dx >= 0 ? 1 : -1;
    }
  } else if (spec.direction != null) {
    const d = String(spec.direction).toLowerCase();
    if (d.startsWith('l')) dir = -1;
    else if (d.startsWith('r')) dir = 1;
    else if (d.startsWith('u')) up = true;
  } else if (spec.x != null) {
    const dx = Number(spec.x) - a.x;
    if (Math.abs(dx) > 0.05) dir = dx >= 0 ? 1 : -1;
  }
  c.data.dir = dir;
  c.data.up = up;
  c.data.side = up ? p.pickSide(spec) : p.pickSide(spec, dir);
  c.data.sideDir = a.facing || 1;
}

function updatePoint(c, p, u) {
  const a = p.a;
  const { rootX, baseY, dir, up, side, sideDir } = c.data;
  const raise = smoothstep(0, 0.24, u) * (1 - smoothstep(0.72, 1, u));
  if (a.kind === 'ragdoll') {
    const offsets = makeStandOffsets();
    if (up) {
      blendArmRaised(offsets, side, raise, 0);
    } else {
      const { shoulder: shName, elbow: elName, hand: haName, loc } = armNames(side);
      const sh = [...offsets[shName]];
      const elTarget = [sh[0] + dir * 0.37, sh[1] - 0.03];
      const haTarget = [elTarget[0] + dir * 0.34, sh[1] - 0.06];
      offsets[elName] = [lerp(offsets[elName][0], elTarget[0], raise), lerp(offsets[elName][1], elTarget[1], raise)];
      offsets[haName] = [lerp(offsets[haName][0], haTarget[0], raise), lerp(offsets[haName][1], haTarget[1], raise)];
    }
    offsets.chest = [0.03 * dir * raise, 0.44];
    offsets.neck = [0.05 * dir * raise, 0.72];
    offsets.head = [0.08 * dir * raise, 1.10];
    p.pose(c, offsets, { rootX, rootY: baseY, strength: 0.17 });
    a.facing = sideDir;
  } else {
    p.cutoutPose(c, {
      x: rootX,
      y: baseY + 0.05 * raise,
      z: c.data.rootZ,
      angle: dir * 0.16 * raise,
      flutter: 0.1 * raise
    });
    a.facing = dir;
  }
}

function initLookAt(c, p) {
  initStationary(c, p);
  const a = p.a;
  const ctx = p.ctx || {};
  const spec = c.spec;
  const targetName = spec.to ?? spec.target ?? spec.actor;
  let targetX = spec.x != null ? Number(spec.x) : null;
  if (targetName && ctx.getActor) {
    const target = ctx.getActor(targetName);
    if (target) targetX = target.x;
  }
  const dir = targetX != null ? (targetX - a.x >= 0 ? 1 : -1) : (a.facing || 1);
  c.data.dir = dir;
  c.data.phase = p.rng() * TAU;
  a.facing = dir;
}

function updateLookAt(c, p, u) {
  const a = p.a;
  const { rootX, baseY, dir, phase } = c.data;
  const env = smoothstep(0, 0.2, u) * (1 - smoothstep(0.8, 1, u));
  if (a.kind === 'ragdoll') {
    const offsets = makeStandOffsets();
    const tilt = Math.sin(u * Math.PI * 2 + phase) * 0.02 * env;
    offsets.head = [0.09 * dir * env, 1.10 - 0.01 * env];
    offsets.neck = [0.05 * dir * env, 0.72];
    offsets.chest = [0.025 * dir * env, 0.44];
    offsets.shoulderL = [-0.30 + 0.02 * dir * env, 0.58];
    offsets.shoulderR = [0.30 + 0.02 * dir * env, 0.58];
    offsets.elbowL = [-0.47 + 0.02 * dir * env, 0.22];
    offsets.elbowR = [0.47 + 0.02 * dir * env, 0.22];
    offsets.handL = [-0.5 + 0.02 * dir * env, -0.13];
    offsets.handR = [0.5 + 0.02 * dir * env, -0.13];
    offsets.head[1] += tilt;
    p.pose(c, offsets, { rootX, rootY: baseY, strength: 0.16 });
    a.facing = dir;
  } else {
    p.cutoutPose(c, {
      x: rootX,
      y: baseY + 0.04 * env,
      z: c.data.rootZ,
      angle: dir * 0.1 * env,
      flutter: 0.03 * env
    });
    a.facing = dir;
  }
}

export function createPerformer(actor) {
  return new ActionPerformer(actor);
}
