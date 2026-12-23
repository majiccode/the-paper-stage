import { clamp } from '../core/math.js';
import { STAGE } from '../scene/stage.js';

export class PuppetString {
  constructor(options) {
    this.name = options.name;
    this.jigOffsetX = options.jigOffsetX ?? 0;
    this.liftScale = options.liftScale ?? 1;
    this.pullScale = options.pullScale ?? 0;
    this.pullKey = options.pullKey ?? null;
    this.slack = options.slack ?? 0.02;
    this.gaitSide = options.gaitSide ?? null;
    this.segments = options.segments ?? 12;
    this.baseLength = 1;
    this.nodes = [];
    for (let i = 0; i <= this.segments; i++) {
      this.nodes.push({ x: 0, y: 0, px: 0, py: 0 });
    }
    this.attachPoint = { x: 0, y: 0 };
    this.anchor = { x: 0, y: STAGE.rigY };
    this.ropeLength = 1;
  }

  anchorFor(actor) {
    return {
      x: actor.jigX + this.jigOffsetX,
      y: STAGE.rigY,
      z: actor.z
    };
  }

  currentPull(actor) {
    if (this.pullKey === 'left') return actor.pullL;
    if (this.pullKey === 'right') return actor.pullR;
    return 0;
  }

  restLength(actor) {
    let len = this.baseLength - actor.lift * this.liftScale - this.currentPull(actor) * this.pullScale;
    // A scripted puppeteer pays out string as the pose moves below its home height.
    if (actor.poseTargets || actor.scriptedRoot) {
      const anchor = this.anchorFor(actor);
      const target = actor.poseTargets?.[actor.attachMap?.[this.name]];
      const attach = target || actor.getAttachPoint(this);
      len = Math.max(len, Math.sqrt((anchor.x - attach.x) ** 2 + (anchor.y - attach.y) ** 2) + this.slack);
    }
    if (this.gaitSide && actor.gait > 0.001) {
      const phase = actor.gaitPhase + (this.gaitSide === 'left' ? 0 : Math.PI);
      len -= actor.gait * 0.14 * Math.max(0, Math.sin(phase));
    }
    return Math.max(0.2, len);
  }

  calibrate(anchor, attach) {
    this.anchor = { x: anchor.x, y: anchor.y };
    this.attachPoint = { x: attach.x, y: attach.y };
    this.baseLength = Math.sqrt((anchor.x - attach.x) ** 2 + (anchor.y - attach.y) ** 2) + this.slack;
    this.ropeLength = this.baseLength;
    this.resetRope(anchor, attach, this.baseLength);
  }

  resetRope(anchor, attach, length) {
    const n = this.segments;
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const node = this.nodes[i];
      node.x = anchor.x + (attach.x - anchor.x) * t;
      node.y = anchor.y + (attach.y - anchor.y) * t;
      node.px = node.x;
      node.py = node.y;
    }
    this.anchor = { x: anchor.x, y: anchor.y };
    this.attachPoint = { x: attach.x, y: attach.y };
    this.ropeLength = length;
  }

  simulate(anchor, attach, restLen, dt) {
    const nodes = this.nodes;
    const n = this.segments;
    const dx = anchor.x - attach.x;
    const dy = anchor.y - attach.y;
    const chord = Math.sqrt(dx * dx + dy * dy);
    const visualLen = Math.max(restLen, chord + 0.002);
    this.anchor.x = anchor.x;
    this.anchor.y = anchor.y;
    this.attachPoint.x = attach.x;
    this.attachPoint.y = attach.y;
    this.ropeLength = visualLen;
    const step = Math.min(dt, 0.034);
    const damp = 0.965;
    const gravity = -2.2;

    nodes[0].x = anchor.x;
    nodes[0].y = anchor.y;
    nodes[0].px = anchor.x;
    nodes[0].py = anchor.y;
    for (let i = 1; i < n; i++) {
      const node = nodes[i];
      const vx = (node.x - node.px) * damp;
      const vy = (node.y - node.py) * damp;
      node.px = node.x;
      node.py = node.y;
      node.x += vx;
      node.y += vy + gravity * step * step;
    }
    nodes[n].x = attach.x;
    nodes[n].y = attach.y;
    nodes[n].px = attach.x;
    nodes[n].py = attach.y;

    const segLen = visualLen / n;
    for (let iter = 0; iter < 7; iter++) {
      let iterMoved = 0;
      for (let i = 0; i < n; i++) {
        const a = nodes[i];
        const b = nodes[i + 1];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const dist = Math.sqrt(dx * dx + dy * dy) || 1e-9;
        const diff = ((dist - segLen) / dist) * 0.92;
        const aFixed = i === 0;
        const bFixed = i + 1 === n;
        if (aFixed && bFixed) continue;
        const mx = dx * diff;
        const my = dy * diff;
        if (aFixed) {
          b.x -= mx;
          b.y -= my;
        } else if (bFixed) {
          a.x += mx;
          a.y += my;
        } else {
          a.x += mx * 0.5;
          a.y += my * 0.5;
          b.x -= mx * 0.5;
          b.y -= my * 0.5;
        }
        iterMoved += Math.abs(mx) + Math.abs(my);
      }
      nodes[0].x = anchor.x;
      nodes[0].y = anchor.y;
      nodes[n].x = attach.x;
      nodes[n].y = attach.y;
      if (iterMoved < 0.0005) break;
    }
  }
}

export function renderStrings(renderer, actor, strings, zOffset = 0.075) {
  const cam = renderer.camera;
  const z = actor.z + zOffset;
  const width = clamp(cam.focal / 1150, 0.85, 1.8);
  for (const str of strings) {
    const pts = [];
    for (const node of str.nodes) {
      const p = renderer.project(node.x, node.y, z);
      if (p) pts.push(p);
    }
    if (pts.length < 2) continue;
    renderer.strokeScreenPath(pts, 'rgba(8,5,5,0.15)', width * 1.5, 1);
    renderer.strokeScreenPath(pts, 'rgba(208,203,193,0.28)', width * 0.75, 1);
  }
}
