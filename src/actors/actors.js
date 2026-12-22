import { clamp, smoothstep } from '../core/math.js';
import { STAGE } from '../scene/stage.js';
import { PuppetString, renderStrings } from './strings.js';

const SUBSTEP = 1 / 120;

class Actor {
  constructor(options) {
    this.id = options.id;
    this.name = options.name;
    this.kind = options.kind;
    this.x = options.x;
    this.y = options.y ?? 0;
    this.z = options.z;
    this.targetX = options.x;
    this.targetZ = options.z;
    this.jigX = options.x;
    this.facing = 1;
    this.lift = 0;
    this.liftTarget = 0;
    this.pullL = 0;
    this.pullR = 0;
    this.pullLTarget = 0;
    this.pullRTarget = 0;
    this.gait = 0;
    this.gaitPhase = 0;
    this.moveDir = 0;
    this.time = 0;
    this.accumulator = 0;
    this.strings = [];
    this.input = { moveX: 0, moveZ: 0, lift: 0, leftPull: false, rightPull: false };
    this.walkSpeed = 1.45;
    this.depthSpeed = 1.15;
    this.dragActive = false;
    this.dragMoving = 0;
  }

  applyInput(dt) {
    const inp = this.input;
    if (inp.moveX !== 0) {
      this.targetX = clamp(this.targetX + inp.moveX * this.walkSpeed * dt, -6.05, 6.05);
      this.facing = inp.moveX > 0 ? 1 : -1;
      this.moveDir = inp.moveX;
    } else if (!this.dragActive) {
      this.moveDir = 0;
    }
    if (inp.moveZ !== 0) {
      this.targetZ = clamp(this.targetZ + inp.moveZ * this.depthSpeed * dt, STAGE.actorZMin, STAGE.actorZMax);
    }
    this.liftTarget = clamp(this.liftTarget + inp.lift * 0.9 * dt, -0.55, 1.05);
    this.pullLTarget = inp.leftPull ? 1 : 0;
    this.pullRTarget = inp.rightPull ? 1 : 0;

    const dragMove = this.dragActive ? this.dragMoving : 0;
    if (dragMove !== 0) this.moveDir = dragMove;

    const dx = this.targetX - this.jigX;
    const maxStep = (this.dragActive ? 20 : 3.3) * dt;
    this.jigX += clamp(dx, -maxStep, maxStep);
    this.z += (this.targetZ - this.z) * Math.min(1, dt * 4.2);
    this.lift += (this.liftTarget - this.lift) * Math.min(1, dt * 6.5);
    this.pullL += (this.pullLTarget - this.pullL) * Math.min(1, dt * (this.pullLTarget > this.pullL ? 11 : 5.5));
    this.pullR += (this.pullRTarget - this.pullR) * Math.min(1, dt * (this.pullRTarget > this.pullR ? 11 : 5.5));

    const moving =
      (inp.moveX !== 0 && Math.abs(this.targetX - this.jigX) > 0.025) ||
      dragMove !== 0;
    const gaitTarget = moving ? 1 : 0;
    this.gait += (gaitTarget - this.gait) * Math.min(1, dt * 5.5);
    this.gaitPhase += dt * (moving ? 8.4 : 2.2);
  }

  runPhysics(dt, fn) {
    this.accumulator += Math.min(dt, 0.05);
    let steps = 0;
    while (this.accumulator >= SUBSTEP && steps < 5) {
      this.accumulator -= SUBSTEP;
      fn(SUBSTEP);
      steps++;
    }
  }
}

function buildStrings(actor, defs, attachLookup) {
  for (const def of defs) {
    const str = new PuppetString(def);
    const anchor = str.anchorFor(actor);
    const attach = attachLookup(str);
    str.calibrate(anchor, attach);
    actor.strings.push(str);
  }
}

export class RagdollActor extends Actor {
  constructor(options) {
    super({ ...options, kind: 'ragdoll' });
    this.textures = options.textures;
    this.pose = [
      ['head', 0, 1.98, 0.21, 0.9],
      ['neck', 0, 1.6, 0.08, 0.6],
      ['chest', 0, 1.32, 0.13, 0.5],
      ['pelvis', 0, 0.88, 0.12, 0.55],
      ['shoulderL', -0.3, 1.46, 0.07, 0.7],
      ['shoulderR', 0.3, 1.46, 0.07, 0.7],
      ['elbowL', -0.47, 1.1, 0.055, 0.85],
      ['elbowR', 0.47, 1.1, 0.055, 0.85],
      ['handL', -0.5, 0.75, 0.06, 0.95],
      ['handR', 0.5, 0.75, 0.06, 0.95],
      ['hipL', -0.16, 0.84, 0.06, 0.7],
      ['hipR', 0.16, 0.84, 0.06, 0.7],
      ['kneeL', -0.18, 0.46, 0.06, 0.85],
      ['kneeR', 0.18, 0.46, 0.06, 0.85],
      ['footL', -0.2, 0.09, 0.06, 0.95],
      ['footR', 0.2, 0.09, 0.06, 0.95]
    ];
    this.parts = {};
    this.partList = [];
    for (const [name, lx, ly, radius, invMass] of this.pose) {
      const p = {
        name,
        x: this.x + lx,
        y: ly,
        px: this.x + lx,
        py: ly,
        radius,
        invMass
      };
      this.parts[name] = p;
      this.partList.push(p);
    }
    this.x = this.parts.pelvis.x;
    this.constraints = [];
    this.buildConstraints();
    this.attachMap = {
      head: 'head',
      back: 'chest',
      leftHand: 'handL',
      rightHand: 'handR',
      leftFoot: 'footL',
      rightFoot: 'footR'
    };
    this.stringDefs = [
      { name: 'head', jigOffsetX: 0, liftScale: 0.96, pullScale: 0, slack: 0.012, segments: 12 },
      { name: 'back', jigOffsetX: 0.06, liftScale: 0.93, pullScale: 0, slack: 0.018, segments: 12 },
      { name: 'leftHand', jigOffsetX: -0.52, liftScale: 0.9, pullScale: 0.95, pullKey: 'left', slack: 0.1, segments: 10 },
      { name: 'rightHand', jigOffsetX: 0.52, liftScale: 0.9, pullScale: 0.95, pullKey: 'right', slack: 0.1, segments: 10 },
      { name: 'leftFoot', jigOffsetX: -0.28, liftScale: 0.93, pullScale: 0, slack: 0.02, gaitSide: 'left', segments: 12 },
      { name: 'rightFoot', jigOffsetX: 0.28, liftScale: 0.93, pullScale: 0, slack: 0.02, gaitSide: 'right', segments: 12 }
    ];
    buildStrings(this, this.stringDefs, (str) => {
      const p = this.parts[this.attachMap[str.name]];
      return { x: p.x, y: p.y };
    });
  }

  buildConstraints() {
    const add = (a, b, stiffness = 1, type = 'eq') => {
      const pa = this.parts[a];
      const pb = this.parts[b];
      const rest = Math.hypot(pa.x - pb.x, pa.y - pb.y);
      this.constraints.push({ a: pa, b: pb, rest, stiffness, type });
    };
    add('head', 'neck');
    add('head', 'chest');
    add('head', 'shoulderL', 0.65);
    add('head', 'shoulderR', 0.65);
    add('neck', 'chest');
    add('neck', 'shoulderL');
    add('neck', 'shoulderR');
    add('chest', 'shoulderL');
    add('chest', 'shoulderR');
    add('shoulderL', 'shoulderR');
    add('shoulderL', 'pelvis', 0.85);
    add('shoulderR', 'pelvis', 0.85);
    add('chest', 'pelvis');
    add('pelvis', 'hipL');
    add('pelvis', 'hipR');
    add('hipL', 'hipR');
    add('chest', 'hipL', 0.7);
    add('chest', 'hipR', 0.7);

    add('shoulderL', 'elbowL');
    add('elbowL', 'handL');
    add('shoulderL', 'handL', 0.55, 'max');
    add('shoulderR', 'elbowR');
    add('elbowR', 'handR');
    add('shoulderR', 'handR', 0.55, 'max');

    add('hipL', 'kneeL');
    add('kneeL', 'footL');
    add('hipL', 'footL', 0.55, 'max');
    add('hipR', 'kneeR');
    add('kneeR', 'footR');
    add('hipR', 'footR', 0.55, 'max');
  }

  getAttachPoint(str) {
    const p = this.parts[this.attachMap[str.name]];
    return { x: p.x, y: p.y };
  }

  applyStringTension(str, excess, nx, ny, stiffness) {
    const p = this.parts[this.attachMap[str.name]];
    const k = stiffness * (0.72 + 0.28 * p.invMass);
    p.x += nx * excess * k;
    p.y += ny * excess * k;
  }

  update(dt) {
    this.time += dt;
    this.applyInput(dt);
    this.runPhysics(dt, (h) => this.substep(h));
    this.x = this.parts.pelvis.x;
    this.y = this.parts.pelvis.y;
    for (const str of this.strings) {
      const anchor = str.anchorFor(this);
      const attach = this.getAttachPoint(str);
      str.simulate(anchor, attach, str.restLength(this), Math.min(dt, 0.05));
    }
  }

  substep(dt) {
    const parts = this.partList;
    const damp = 0.9915;
    const gravity = -9.6;
    const move = this.moveDir;
    const gait = this.gait;
    for (const p of parts) {
      const vx = (p.x - p.px) * damp;
      const vy = (p.y - p.py) * damp;
      p.px = p.x;
      p.py = p.y;
      p.x += vx;
      p.y += vy + gravity * dt * dt;
    }

    if (gait > 0.01 && move !== 0) {
      const swingL = Math.max(0, Math.sin(this.gaitPhase));
      const swingR = Math.max(0, Math.sin(this.gaitPhase + Math.PI));
      const kick = move * 26 * gait * dt * dt;
      this.parts.footL.x += kick * swingL;
      this.parts.footR.x += kick * swingR;
      this.parts.kneeL.x += kick * swingL * 0.35;
      this.parts.kneeR.x += kick * swingR * 0.35;
      this.parts.handL.x -= kick * swingL * 0.16;
      this.parts.handR.x -= kick * swingR * 0.16;
    }

    const iterations = 8;
    for (let iter = 0; iter < iterations; iter++) {
      for (const c of this.constraints) {
        const a = c.a;
        const b = c.b;
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const dist = Math.hypot(dx, dy) || 1e-9;
        if (c.type === 'max' && dist <= c.rest) continue;
        const diff = ((dist - c.rest) / dist) * c.stiffness;
        const wa = a.invMass;
        const wb = b.invMass;
        const sum = wa + wb || 1;
        const ka = wa / sum;
        const kb = wb / sum;
        a.x += dx * diff * ka;
        a.y += dy * diff * ka;
        b.x -= dx * diff * kb;
        b.y -= dy * diff * kb;
      }

      for (const str of this.strings) {
        const anchor = str.anchorFor(this);
        const attach = this.getAttachPoint(str);
        const dx = anchor.x - attach.x;
        const dy = anchor.y - attach.y;
        const dist = Math.hypot(dx, dy) || 1e-9;
        const rest = str.restLength(this);
        if (dist > rest) {
          const excess = (dist - rest) * 0.82;
          this.applyStringTension(str, excess, dx / dist, dy / dist, 1);
        }
      }
    }

    for (const p of parts) {
      if (p.y < p.radius) {
        const vy = p.y - p.py;
        p.y = p.radius;
        if (vy < 0) p.py = p.y + vy * 0.16;
        p.px += (p.x - p.px) * -0.18;
        p.px = p.px * 0.92 + p.x * 0.08;
      }
      if (p.x < -6.7) {
        p.x = -6.7;
        p.px = p.x + (p.px - p.x) * -0.15;
      } else if (p.x > 6.7) {
        p.x = 6.7;
        p.px = p.x + (p.px - p.x) * -0.15;
      }
    }
  }

  boneCorners(tex, a, b, z, padTop = 0.035, padBottom = 0.035, widthScale = 1) {
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const len = Math.hypot(dx, dy) || 1e-6;
    const ux = dx / len;
    const uy = dy / len;
    const total = len + padTop + padBottom;
    const half = total / 2;
    const aspect = tex.width / tex.height;
    const halfW = half * aspect * widthScale;
    const cx = a.x + ux * ((len + padBottom - padTop) / 2);
    const cy = a.y + uy * ((len + padBottom - padTop) / 2);
    const f = this.facing;
    const ax = f * -uy * halfW;
    const ay = f * ux * halfW;
    const bx = ux * half;
    const by = uy * half;
    return [
      [cx - ax - bx, cy - ay - by, z],
      [cx + ax - bx, cy + ay - by, z],
      [cx + ax + bx, cy + ay + by, z],
      [cx - ax + bx, cy - ay + by, z]
    ];
  }

  headCorners(z) {
    const head = this.parts.head;
    const neck = this.parts.neck;
    const size = 0.8;
    const half = size / 2;
    const tilt = clamp((head.x - neck.x) * 1.05, -0.3, 0.3);
    const ct = Math.cos(tilt);
    const st = Math.sin(tilt);
    const f = this.facing;
    const axX = f * ct * half;
    const axY = f * -st * half;
    const ayX = -st * half;
    const ayY = -ct * half;
    const cx = head.x;
    const cy = head.y;
    return [
      [cx - axX - ayX, cy - axY - ayY, z],
      [cx + axX - ayX, cy + axY - ayY, z],
      [cx + axX + ayX, cy + axY + ayY, z],
      [cx - axX + ayX, cy - axY + ayY, z]
    ];
  }

  buildItems(renderer, items) {
    const T = this.textures;
    const P = this.parts;
    const z = this.z;
    const edge = '#b98a58';
    const thick = 0.026;

    const addCard = (texture, corners, zOrder, thickness = thick, edgeColor = edge) => {
      items.push({
        z: zOrder,
        order: 4,
        draw: () => renderer.drawSpriteCard(texture, corners, thickness, edgeColor)
      });
    };

    addCard(T.thighL, this.boneCorners(T.thighL, P.hipL, P.kneeL, z - 0.032, 0.04, 0.035), z - 0.032);
    addCard(T.shinL, this.boneCorners(T.shinL, P.kneeL, P.footL, z - 0.034, 0.035, 0.01), z - 0.034);
    addCard(T.upperArmL, this.boneCorners(T.upperArmL, P.shoulderL, P.elbowL, z - 0.042, 0.035, 0.04), z - 0.042);
    addCard(T.forearmL, this.boneCorners(T.forearmL, P.elbowL, P.handL, z - 0.04, 0.035, 0.03), z - 0.04);

    addCard(T.thighR, this.boneCorners(T.thighR, P.hipR, P.kneeR, z - 0.012, 0.04, 0.035), z - 0.012);
    addCard(T.shinR, this.boneCorners(T.shinR, P.kneeR, P.footR, z - 0.014, 0.035, 0.01), z - 0.014);
    addCard(T.torso, this.boneCorners(T.torso, P.neck, P.pelvis, z, 0.02, 0.065), z, 0.03);
    addCard(T.head, this.headCorners(z + 0.028), z + 0.028, 0.032);

    addCard(T.upperArmR, this.boneCorners(T.upperArmR, P.shoulderR, P.elbowR, z + 0.04, 0.035, 0.04), z + 0.04);
    addCard(T.forearmR, this.boneCorners(T.forearmR, P.elbowR, P.handR, z + 0.044, 0.035, 0.03), z + 0.044);

    items.push({
      z: z + 0.075,
      order: 5,
      draw: () => renderStrings(renderer, this, this.strings, 0.075)
    });
  }
}

export class CutoutActor extends Actor {
  constructor(options) {
    super({ ...options, kind: 'cutout' });
    this.texture = options.texture;
    this.stickTexture = options.stickTexture;
    this.width = options.width ?? 2.0;
    this.height = options.height ?? (this.width * options.texture.height) / options.texture.width;
    this.sep = this.width * 0.31;
    const cy = options.y ?? 2.95;
    this.parts = {
      left: { x: this.x - this.sep, y: cy, px: this.x - this.sep, py: cy, radius: 0.3, invMass: 1 },
      right: { x: this.x + this.sep, y: cy, px: this.x + this.sep, py: cy, radius: 0.3, invMass: 1 }
    };
    this.y = cy;
    this.angle = 0;
    this.liftTarget = 0;
    this.walkSpeed = 1.35;
    this.depthSpeed = 1.05;
    this.stringDefs = [
      { name: 'head', jigOffsetX: 0, liftScale: 1, pullScale: 0, slack: 0.012, segments: 12 },
      { name: 'leftWing', jigOffsetX: -0.5, liftScale: 1, pullScale: 0.56, pullKey: 'left', slack: 0.02, segments: 10 },
      { name: 'rightWing', jigOffsetX: 0.5, liftScale: 1, pullScale: 0.56, pullKey: 'right', slack: 0.02, segments: 10 }
    ];
    buildStrings(this, this.stringDefs, (str) => this.getAttachPoint(str));
  }

  basis() {
    const L = this.parts.left;
    const R = this.parts.right;
    const cx = (L.x + R.x) / 2;
    const cy = (L.y + R.y) / 2;
    const dx = R.x - L.x;
    const dy = R.y - L.y;
    const len = Math.hypot(dx, dy) || 1;
    const ux = dx / len;
    const uy = dy / len;
    const upx = -uy;
    const upy = ux;
    return { cx, cy, ux, uy, upx, upy, len };
  }

  getAttachPoint(str) {
    const b = this.basis();
    if (str.name === 'leftWing') {
      return { x: this.parts.left.x + b.upx * this.height * 0.1, y: this.parts.left.y + b.upy * this.height * 0.1 };
    }
    if (str.name === 'rightWing') {
      return { x: this.parts.right.x + b.upx * this.height * 0.1, y: this.parts.right.y + b.upy * this.height * 0.1 };
    }
    return { x: b.cx + b.upx * this.height * 0.33, y: b.cy + b.upy * this.height * 0.33 };
  }

  applyStringTension(str, excess, nx, ny, stiffness) {
    const k = stiffness * 0.9;
    if (str.name === 'head') {
      this.parts.left.x += nx * excess * k * 0.5;
      this.parts.left.y += ny * excess * k * 0.5;
      this.parts.right.x += nx * excess * k * 0.5;
      this.parts.right.y += ny * excess * k * 0.5;
    } else if (str.name === 'leftWing') {
      this.parts.left.x += nx * excess * k;
      this.parts.left.y += ny * excess * k;
    } else {
      this.parts.right.x += nx * excess * k;
      this.parts.right.y += ny * excess * k;
    }
  }

  update(dt) {
    this.time += dt;
    this.applyInput(dt);
    this.runPhysics(dt, (h) => this.substep(h));
    const b = this.basis();
    this.x = b.cx;
    this.y = b.cy;
    this.angle = Math.atan2(b.uy, b.ux);
    for (const str of this.strings) {
      str.simulate(str.anchorFor(this), this.getAttachPoint(str), str.restLength(this), Math.min(dt, 0.05));
    }
  }

  substep(dt) {
    const L = this.parts.left;
    const R = this.parts.right;
    const damp = 0.991;
    const gravity = -7.4;
    for (const p of [L, R]) {
      const vx = (p.x - p.px) * damp;
      const vy = (p.y - p.py) * damp;
      p.px = p.x;
      p.py = p.y;
      p.x += vx;
      p.y += vy + gravity * dt * dt;
    }

    if (this.gait > 0.01 && this.moveDir !== 0) {
      const flutter = Math.sin(this.gaitPhase * 0.9) * this.gait * this.moveDir * 9 * dt * dt;
      L.y += flutter;
      R.y -= flutter * 0.4;
    }

    const rest = this.sep * 2;
    for (let iter = 0; iter < 9; iter++) {
      const dx = R.x - L.x;
      const dy = R.y - L.y;
      const dist = Math.hypot(dx, dy) || 1e-9;
      const diff = ((dist - rest) / dist) * 0.5;
      L.x += dx * diff;
      L.y += dy * diff;
      R.x -= dx * diff;
      R.y -= dy * diff;

      for (const str of this.strings) {
        const anchor = str.anchorFor(this);
        const attach = this.getAttachPoint(str);
        const ax = anchor.x - attach.x;
        const ay = anchor.y - attach.y;
        const d = Math.hypot(ax, ay) || 1e-9;
        const rl = str.restLength(this);
        if (d > rl) {
          const excess = (d - rl) * 0.8;
          this.applyStringTension(str, excess, ax / d, ay / d, 1);
        }
      }
    }

    for (const p of [L, R]) {
      if (p.y < 0.35) {
        p.y = 0.35;
        p.py = p.y + (p.py - p.y) * -0.1;
      }
      if (p.x < -6.5) p.x = -6.5;
      if (p.x > 6.5) p.x = 6.5;
    }
  }

  buildItems(renderer, items) {
    const b = this.basis();
    const z = this.z;
    const f = this.facing;
    const halfW = this.width / 2;
    const halfH = this.height / 2;
    const axX = b.ux * halfW * f;
    const axY = b.uy * halfW * f;
    const ayX = b.uy * halfH;
    const ayY = -b.ux * halfH;
    const corners = [
      [b.cx - axX - ayX, b.cy - axY - ayY, z],
      [b.cx + axX - ayX, b.cy + axY - ayY, z],
      [b.cx + axX + ayX, b.cy + axY + ayY, z],
      [b.cx - axX + ayX, b.cy - axY + ayY, z]
    ];

    const bottomX = b.cx + b.ux * halfW * f * -0.08 - b.upx * halfH;
    const bottomY = b.cy - b.upy * halfH;
    const floorY = 0.025;
    if (bottomY > floorY + 0.08) {
      const topY = Math.max(floorY + 0.06, bottomY - 0.03);
      const sw = 0.075;
      const sx = bottomX - 0.12 * f;
      const stickZ = z - 0.035;
      items.push({
        z: stickZ,
        order: 3,
        draw: () => {
          renderer.drawSpriteCard(
            this.stickTexture,
            [
              [sx - sw / 2, topY, stickZ],
              [sx + sw / 2, topY, stickZ],
              [sx + sw / 2, floorY, stickZ],
              [sx - sw / 2, floorY, stickZ]
            ],
            0.028,
            '#5a3a20'
          );
        }
      });
    }

    items.push({
      z,
      order: 4,
      draw: () => renderer.drawSpriteCard(this.texture, corners, 0.05, '#b78858')
    });

    items.push({
      z: z + 0.075,
      order: 5,
      draw: () => renderStrings(renderer, this, this.strings, 0.075)
    });
  }
}
