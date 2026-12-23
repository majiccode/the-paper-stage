import { clamp, mulberry32, TAU } from '../core/math.js';
import { canvasTexture, roundRectPath, speckle } from './textureUtils.js';
import { STAR_WARS_PROPS } from './props/starwars/index.js';
import { SOUL_PROPS } from './props/soul.js';
import { INSTRUMENT_PROPS } from './props/instruments.js';
import { ROCKETMAN_PROPS } from './props/rocketman.js';
import { MUPPET_PROPS } from './props/muppets.js';
import { CHICAGO_PROPS } from './props/chicago.js';

const PERFORMANCE_PROPS = { ...SOUL_PROPS, ...INSTRUMENT_PROPS, ...ROCKETMAN_PROPS, ...MUPPET_PROPS, ...CHICAGO_PROPS };

const INK = '#32201a';

const CACHE = new Map();

const PROP_SIZES = {
  letter: 0.52,
  flower: 0.46,
  lantern: 0.52,
  crown: 0.5,
  book: 0.48,
  orb: 0.5,
  key: 0.48,
  box: 0.56
};

function outline(ctx, lw = 5, color = INK) {
  ctx.strokeStyle = color;
  ctx.lineWidth = lw;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.stroke();
}

function paperGrain(ctx, w, h, seed) {
  speckle(ctx, w, h, 140, ['#fff6dd', '#5a341c'], mulberry32(seed), 0.5, 1.8, 0.06);
}

function makeTexture(type) {
  switch (type) {
    case 'flower':
      return canvasTexture(160, 160, (ctx, w, h) => {
        ctx.clearRect(0, 0, w, h);
        ctx.strokeStyle = '#2f6b3c';
        ctx.lineWidth = 11;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(78, 148);
        ctx.quadraticCurveTo(66, 108, 80, 78);
        ctx.stroke();
        outline(ctx, 15, '#1f3f27');
        ctx.globalCompositeOperation = 'destination-over';
        ctx.beginPath();
        ctx.moveTo(78, 148);
        ctx.quadraticCurveTo(66, 108, 80, 78);
        ctx.strokeStyle = '#2f6b3c';
        ctx.lineWidth = 8;
        ctx.stroke();
        ctx.globalCompositeOperation = 'source-over';

        for (const [lx, ly, rot] of [[48, 112, -0.5], [108, 102, 0.5]]) {
          ctx.save();
          ctx.translate(lx, ly);
          ctx.rotate(rot);
          ctx.beginPath();
          ctx.ellipse(0, 0, 26, 12, 0, 0, TAU);
          ctx.fillStyle = '#3d8a52';
          ctx.fill();
          outline(ctx, 5);
          ctx.restore();
        }

        const petalCols = ['#e36070', '#c93e58', '#f28a92', '#a82b48', '#f3aeb0'];
        for (let i = 0; i < 7; i++) {
          const a = (i / 7) * TAU;
          const px = 80 + Math.cos(a) * 25;
          const py = 70 + Math.sin(a) * 23;
          ctx.beginPath();
          ctx.ellipse(px, py, 25, 18, a, 0, TAU);
          ctx.fillStyle = petalCols[i % petalCols.length];
          ctx.fill();
          outline(ctx, 5);
        }
        ctx.beginPath();
        ctx.arc(80, 70, 17, 0, TAU);
        ctx.fillStyle = '#f2c14e';
        ctx.fill();
        outline(ctx, 5);
        ctx.beginPath();
        ctx.arc(74, 64, 4, 0, TAU);
        ctx.fillStyle = '#fff0b5';
        ctx.fill();
        paperGrain(ctx, w, h, 31);
      });
    case 'lantern':
      return canvasTexture(160, 160, (ctx, w, h) => {
        ctx.clearRect(0, 0, w, h);
        const glow = ctx.createRadialGradient(80, 78, 10, 80, 78, 76);
        glow.addColorStop(0, 'rgba(255,206,120,0.7)');
        glow.addColorStop(1, 'rgba(255,176,80,0)');
        ctx.fillStyle = glow;
        ctx.fillRect(0, 0, w, h);

        ctx.strokeStyle = '#6e471c';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.arc(80, 36, 22, Math.PI, 0);
        ctx.stroke();

        const bodyG = ctx.createLinearGradient(36, 46, 124, 132);
        bodyG.addColorStop(0, '#ffd98c');
        bodyG.addColorStop(0.5, '#f0a53e');
        bodyG.addColorStop(1, '#b35c22');
        ctx.beginPath();
        ctx.ellipse(80, 86, 42, 48, 0, 0, TAU);
        ctx.fillStyle = bodyG;
        ctx.fill();
        outline(ctx, 6);

        ctx.strokeStyle = 'rgba(110,60,20,0.55)';
        ctx.lineWidth = 4;
        for (const x of [62, 80, 98]) {
          ctx.beginPath();
          ctx.moveTo(x, 42);
          ctx.quadraticCurveTo(x + (x - 80) * 0.55, 86, x, 130);
          ctx.stroke();
        }
        for (const y of [62, 86, 110]) {
          ctx.beginPath();
          ctx.moveTo(42, y);
          ctx.quadraticCurveTo(80, y + 8, 118, y);
          ctx.stroke();
        }

        ctx.fillStyle = '#6b4520';
        roundRectPath(ctx, 58, 30, 44, 16, 5);
        ctx.fill();
        outline(ctx, 5);
        ctx.fillStyle = '#6b4520';
        roundRectPath(ctx, 58, 128, 44, 16, 5);
        ctx.fill();
        outline(ctx, 5);

        ctx.beginPath();
        ctx.moveTo(80, 144);
        ctx.lineTo(86, 156);
        ctx.lineTo(80, 162);
        ctx.lineTo(74, 156);
        ctx.closePath();
        ctx.fillStyle = '#c3394c';
        ctx.fill();
        outline(ctx, 4);
        paperGrain(ctx, w, h, 32);
      });
    case 'crown':
      return canvasTexture(160, 160, (ctx, w, h) => {
        ctx.clearRect(0, 0, w, h);
        const g = ctx.createLinearGradient(24, 60, 140, 130);
        g.addColorStop(0, '#ffe28f');
        g.addColorStop(0.45, '#eab545');
        g.addColorStop(1, '#9e6a1f');
        ctx.beginPath();
        ctx.moveTo(26, 120);
        ctx.lineTo(20, 58);
        ctx.lineTo(52, 82);
        ctx.lineTo(80, 40);
        ctx.lineTo(108, 82);
        ctx.lineTo(140, 58);
        ctx.lineTo(134, 120);
        ctx.closePath();
        ctx.fillStyle = g;
        ctx.fill();
        outline(ctx, 6);

        ctx.beginPath();
        ctx.moveTo(24, 116);
        ctx.lineTo(136, 116);
        ctx.lineTo(134, 138);
        ctx.lineTo(26, 138);
        ctx.closePath();
        ctx.fillStyle = '#d79a32';
        ctx.fill();
        outline(ctx, 6);

        for (const [jx, jy, col] of [[80, 52, '#d94a55'], [58, 102, '#4f9bb8'], [102, 102, '#4f9bb8']]) {
          ctx.beginPath();
          ctx.arc(jx, jy, 7, 0, TAU);
          ctx.fillStyle = col;
          ctx.fill();
          outline(ctx, 3);
          ctx.beginPath();
          ctx.arc(jx - 2, jy - 2, 2.2, 0, TAU);
          ctx.fillStyle = 'rgba(255,255,255,0.8)';
          ctx.fill();
        }
        paperGrain(ctx, w, h, 33);
      });
    case 'book':
      return canvasTexture(160, 160, (ctx, w, h) => {
        ctx.clearRect(0, 0, w, h);
        ctx.save();
        ctx.translate(80, 82);
        ctx.rotate(-0.08);
        const coverG = ctx.createLinearGradient(-46, -52, 46, 52);
        coverG.addColorStop(0, '#3f8f89');
        coverG.addColorStop(0.55, '#266b6c');
        coverG.addColorStop(1, '#143f46');
        roundRectPath(ctx, -46, -52, 92, 104, 10);
        ctx.fillStyle = coverG;
        ctx.fill();
        outline(ctx, 6);

        ctx.fillStyle = '#f5e8c9';
        roundRectPath(ctx, -35, -42, 70, 84, 5);
        ctx.fill();
        outline(ctx, 4);
        ctx.strokeStyle = 'rgba(110,70,34,0.55)';
        ctx.lineWidth = 3;
        for (let i = 0; i < 4; i++) {
          const y = -24 + i * 16;
          ctx.beginPath();
          ctx.moveTo(-24, y);
          ctx.lineTo(22, y);
          ctx.stroke();
        }
        ctx.fillStyle = '#c3394c';
        ctx.beginPath();
        ctx.moveTo(24, -52);
        ctx.lineTo(36, -52);
        ctx.lineTo(36, -18);
        ctx.lineTo(30, -24);
        ctx.lineTo(24, -18);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
        paperGrain(ctx, w, h, 34);
      });
    case 'orb':
      return canvasTexture(160, 160, (ctx, w, h) => {
        ctx.clearRect(0, 0, w, h);
        const glow = ctx.createRadialGradient(80, 80, 6, 80, 80, 78);
        glow.addColorStop(0, 'rgba(150,225,255,0.75)');
        glow.addColorStop(0.55, 'rgba(90,170,230,0.28)');
        glow.addColorStop(1, 'rgba(60,120,200,0)');
        ctx.fillStyle = glow;
        ctx.fillRect(0, 0, w, h);

        const g = ctx.createRadialGradient(66, 62, 5, 80, 80, 50);
        g.addColorStop(0, '#f4fdff');
        g.addColorStop(0.35, '#8ed6f2');
        g.addColorStop(0.78, '#3b7fb5');
        g.addColorStop(1, '#1c3d6e');
        ctx.beginPath();
        ctx.arc(80, 80, 46, 0, TAU);
        ctx.fillStyle = g;
        ctx.fill();
        outline(ctx, 6);

        ctx.save();
        ctx.strokeStyle = 'rgba(235,250,255,0.7)';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(80, 80, 30, -2.5, -1.1);
        ctx.stroke();
        ctx.restore();

        for (const [sx, sy, r] of [[42, 44, 8], [122, 52, 6], [116, 116, 7], [44, 110, 5]]) {
          ctx.beginPath();
          for (let i = 0; i < 8; i++) {
            const a = (i / 8) * TAU;
            const rr = i % 2 === 0 ? r : r * 0.42;
            const x = sx + Math.cos(a) * rr;
            const y = sy + Math.sin(a) * rr;
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.closePath();
          ctx.fillStyle = '#ffe9a8';
          ctx.fill();
          outline(ctx, 2.5, 'rgba(80,50,20,0.6)');
        }
      });
    case 'key':
      return canvasTexture(160, 160, (ctx, w, h) => {
        ctx.clearRect(0, 0, w, h);
        ctx.save();
        ctx.translate(80, 84);
        ctx.rotate(-0.6);
        const g = ctx.createLinearGradient(-50, -20, 50, 30);
        g.addColorStop(0, '#ffe08a');
        g.addColorStop(0.5, '#d8a13d');
        g.addColorStop(1, '#8e5c1f');
        ctx.strokeStyle = '#8e5c1f';
        ctx.lineWidth = 16;
        ctx.beginPath();
        ctx.moveTo(-10, 0);
        ctx.lineTo(54, 0);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(-34, 0, 20, 0, TAU);
        ctx.strokeStyle = g;
        ctx.lineWidth = 12;
        ctx.stroke();
        outline(ctx, 5, 'rgba(60,34,14,0.7)');
        ctx.beginPath();
        ctx.arc(-34, 0, 17, 0, TAU);
        ctx.strokeStyle = g;
        ctx.lineWidth = 10;
        ctx.stroke();
        ctx.strokeStyle = g;
        ctx.lineWidth = 11;
        ctx.beginPath();
        ctx.moveTo(28, 0);
        ctx.lineTo(28, 20);
        ctx.moveTo(44, 0);
        ctx.lineTo(44, 16);
        ctx.stroke();
        ctx.restore();
        paperGrain(ctx, w, h, 35);
      });
    case 'box':
    default:
      return canvasTexture(160, 160, (ctx, w, h) => {
        ctx.clearRect(0, 0, w, h);
        const g = ctx.createLinearGradient(24, 62, 132, 136);
        g.addColorStop(0, '#a66f42');
        g.addColorStop(0.55, '#7d4f2c');
        g.addColorStop(1, '#4e2d18');
        ctx.beginPath();
        ctx.moveTo(30, 62);
        ctx.lineTo(130, 62);
        ctx.lineTo(122, 134);
        ctx.lineTo(38, 134);
        ctx.closePath();
        ctx.fillStyle = g;
        ctx.fill();
        outline(ctx, 6);

        ctx.beginPath();
        ctx.moveTo(22, 58);
        ctx.lineTo(138, 58);
        ctx.lineTo(130, 82);
        ctx.lineTo(30, 82);
        ctx.closePath();
        ctx.fillStyle = '#b7804d';
        ctx.fill();
        outline(ctx, 6);

        ctx.fillStyle = '#d94a55';
        ctx.fillRect(74, 60, 12, 74);
        ctx.fillRect(30, 92, 100, 10);
        outline(ctx, 3, 'rgba(60,20,20,0.5)');
        ctx.beginPath();
        ctx.arc(80, 86, 13, 0, TAU);
        ctx.fillStyle = '#f2c14e';
        ctx.fill();
        outline(ctx, 4);
        paperGrain(ctx, w, h, 36);
      });
  }
}

export function getPropTexture(type) {
  const key = String(type || 'letter').toLowerCase();
  if (PERFORMANCE_PROPS[key]) {
    if (!CACHE.has(key)) CACHE.set(key, PERFORMANCE_PROPS[key].make());
    return CACHE.get(key);
  }
  if (STAR_WARS_PROPS[key]) {
    if (!CACHE.has(key)) CACHE.set(key, STAR_WARS_PROPS[key].make());
    return CACHE.get(key);
  }
  const known = ['letter', 'flower', 'lantern', 'crown', 'book', 'orb', 'key', 'box'];
  const resolved = known.includes(key) ? key : 'letter';
  if (!CACHE.has(resolved)) CACHE.set(resolved, resolved === 'letter' ? makeLetterTexture() : makeTexture(resolved));
  return CACHE.get(resolved);
}

function makeLetterTexture() {
  return canvasTexture(160, 160, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    ctx.save();
    ctx.translate(80, 82);
    ctx.rotate(-0.12);
    const g = ctx.createLinearGradient(-50, -34, 50, 36);
    g.addColorStop(0, '#fff5dd');
    g.addColorStop(0.55, '#f3dfb6');
    g.addColorStop(1, '#cdb07d');
    roundRectPath(ctx, -52, -36, 104, 72, 6);
    ctx.fillStyle = g;
    ctx.fill();
    outline(ctx, 6);

    ctx.strokeStyle = 'rgba(120,78,40,0.65)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-50, -32);
    ctx.lineTo(0, 8);
    ctx.lineTo(50, -32);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-50, 32);
    ctx.lineTo(-12, 0);
    ctx.moveTo(50, 32);
    ctx.lineTo(12, 0);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(0, 8, 13, 0, TAU);
    ctx.fillStyle = '#c3394c';
    ctx.fill();
    outline(ctx, 4);
    ctx.beginPath();
    ctx.arc(-3, 5, 3.4, 0, TAU);
    ctx.fillStyle = 'rgba(255,220,220,0.7)';
    ctx.fill();
    ctx.restore();
    paperGrain(ctx, w, h, 30);
  });
}

export function createProp(def, index = 0) {
  const type = def.type ?? def.kind ?? 'letter';
  const key = String(type).toLowerCase();
  const texture = getPropTexture(key);
  const width = def.width != null ? Number(def.width) : (PERFORMANCE_PROPS[key]?.width ?? STAR_WARS_PROPS[key]?.width ?? PROP_SIZES[key] ?? 0.5);
  return new Prop(def, texture, width, index);
}

export class Prop {
  constructor(def, texture, width, index = 0) {
    this.id = def.id || `${String(def.name || def.type || 'prop').toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${index}`;
    this.name = def.name || def.id || def.type || `Prop ${index + 1}`;
    this.type = def.type ?? def.kind ?? 'letter';
    this.grip = STAR_WARS_PROPS[String(this.type).toLowerCase()]?.grip ?? false;
    this.angle = def.angle ?? 0;
    this.texture = texture;
    this.width = width;
    this.height = (width * texture.height) / texture.width;
    this.surfaceY = def.y != null ? Number(def.y) : 0;
    this.restY = this.surfaceY + this.height / 2;
    this.homeX = def.x != null ? Number(def.x) : 0;
    this.homeZ = def.z != null ? Number(def.z) : 1.5;
    this.renderX = this.homeX;
    this.renderY = this.restY;
    this.renderZ = this.homeZ;
    this.carriedBy = null;
    this.heldBy = null;
    this.holdHeight = def.holdHeight ?? 1.55;
    this.followHolder = def.followHolder === true;
    this.holderOffsetX = Number(def.holderOffsetX ?? 0);
    this.holderOffsetY = Number(def.holderOffsetY ?? 0);
    this.carryOffsetY = Number(def.carryOffsetY ?? 0);
    this.carrierHand = 'right';
    this.lastCarrier = null;
    this.alpha = 1;
    this.time = 0;
    this.saberPose = null;
  }

  update(dt) {
    this.time += dt;
    if (this.followHolder && this.heldBy) {
      const actor = this.heldBy;
      this.renderX = actor.x + this.holderOffsetX;
      this.renderY = (actor.parts?.chest?.y ?? actor.y) + this.holderOffsetY;
      this.renderZ = actor.z + 0.14;
      return;
    }
    const carrier = this.carriedBy;
    if (carrier) {
      const hand = carrier.getHandPosition?.(this.carrierHand);
      const point = hand ? { ...hand, y: hand.y + 0.13 + this.carryOffsetY } : carrier.getCarryPoint
        ? carrier.getCarryPoint()
        : { x: carrier.x, y: carrier.y, z: carrier.z };
      const k = Math.min(1, dt * 16);
      this.renderX += (point.x - this.renderX) * k;
      this.renderY += (point.y - this.renderY) * k;
      this.renderZ += (point.z + 0.06 - this.renderZ) * k;
      this.lastCarrier = carrier;
      return;
    }
    if (this.lastCarrier) {
      this.homeX = clamp(this.renderX, -6.2, 6.2);
      this.homeZ = clamp(this.renderZ, -1.8, 4.4);
      this.lastCarrier = null;
    }
    const k = Math.min(1, dt * 6);
    this.renderX += (this.homeX - this.renderX) * k;
    this.renderY += (this.restY - this.renderY) * k;
    this.renderZ += (this.homeZ - this.renderZ) * k;
  }

  getCorners() {
    if (String(this.type).toLowerCase() === 'vintagemicrophone') {
      const ct = Math.cos(this.angle), st = Math.sin(this.angle);
      return [[-this.width / 2, this.height], [this.width / 2, this.height], [this.width / 2, 0], [-this.width / 2, 0]]
        .map(([x, y]) => [this.renderX + x * ct - y * st, this.surfaceY + x * st + y * ct, this.renderZ]);
    }
    const halfW = this.width / 2;
    const halfH = this.height / 2;
    const cx = this.renderX;
    const cy = this.renderY;
    const cz = this.renderZ;
    const blaster = ['blaster','bowcaster'].includes(String(this.type).toLowerCase());
    const facing = blaster && this.carriedBy ? this.carriedBy.facing : 1;
    const wobble = this.carriedBy ? Math.sin(this.time * 4 + this.homeX) * 0.04 : 0;
    const tilt = this.grip && this.carriedBy
      ? this.saberPose?.angle ?? -this.carriedBy.facing * (0.35 + Math.sin(this.carriedBy.time * 4) * 0.22)
      : this.angle + (this.carriedBy ? Math.sin(this.time * 3 + this.homeZ) * 0.06 : 0);
    const ct = Math.cos(tilt);
    const st = Math.sin(tilt);
    const ax = [ct * halfW * facing, st * halfW * facing];
    const ay = [-st * halfH, ct * halfH];
    const pivotY = this.grip && this.carriedBy ? this.height * 0.39 : 0;
    const pivotX = -st * pivotY;
    const pivotUp = ct * pivotY;
    const corners = [
      [cx - ax[0] + ay[0], cy - ax[1] + ay[1], cz],
      [cx + ax[0] + ay[0], cy + ax[1] + ay[1], cz],
      [cx + ax[0] - ay[0], cy + ax[1] - ay[1], cz],
      [cx - ax[0] - ay[0], cy - ax[1] - ay[1], cz]
    ];
    for (const corner of corners) { corner[0] += pivotX; corner[1] += pivotUp; }
    return corners;
  }

  getBladeSegment() {
    const c = this.getCorners();
    const mid = (a, b) => a.map((v, i) => (v + b[i]) / 2);
    const tip = mid(c[0], c[1]);
    const bottom = mid(c[3], c[2]);
    return { tip, base: bottom.map((v, i) => v + (tip[i] - v) * 0.23) };
  }

  buildItems(renderer, items) {
    if (this.carriedBy && !this.carriedBy.visible) return;
    const corners = this.getCorners();
    const wobble = this.carriedBy ? Math.sin(this.time * 4 + this.homeX) * 0.04 : 0;
    const zItem = this.renderZ + wobble * 0.01;
    items.push({
      z: zItem,
      order: 4,
      shadow: { texture: this.texture, corners },
      draw: () => renderer.drawSpriteCard(this.texture, corners, 0.022, '#b98a58')
    });
  }
}

export function createProps(defs = []) {
  return defs.map((def, index) => createProp(def, index));
}
