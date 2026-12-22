import { hexA, hexToRgb, lerp, mixHex, mulberry32, rgbString } from '../core/math.js';
import { canvasTexture, roundRectPath, speckle, strokeFill } from './textureUtils.js';

const RED_DARK = hexToRgb('#180207');
const RED_MID = hexToRgb('#7a0b18');
const RED_BRIGHT = hexToRgb('#d12030');
const RED_HOT = hexToRgb('#ff6262');

function redAt(t) {
  const a = t < 0.55 ? [RED_DARK, RED_MID, t / 0.55] : [RED_MID, RED_BRIGHT, (t - 0.55) / 0.3];
  if (t <= 0.85) return rgbString([lerp(a[0][0], a[1][0], Math.min(1, a[2])), lerp(a[0][1], a[1][1], Math.min(1, a[2])), lerp(a[0][2], a[1][2], Math.min(1, a[2]))]);
  const k = Math.min(1, (t - 0.85) / 0.15);
  return rgbString([lerp(RED_BRIGHT[0], RED_HOT[0], k), lerp(RED_BRIGHT[1], RED_HOT[1], k), lerp(RED_BRIGHT[2], RED_HOT[2], k)]);
}

export function makeBackCurtainTexture() {
  return canvasTexture(1280, 520, (ctx, w, h) => {
    const rng = mulberry32(1337);
    ctx.fillStyle = '#23040a';
    ctx.fillRect(0, 0, w, h);

    const base = ctx.createLinearGradient(0, 0, 0, h);
    base.addColorStop(0, '#3a0710');
    base.addColorStop(0.42, '#6d0a17');
    base.addColorStop(1, '#3d050e');
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, w, h);

    for (let x = 0; x < w; x += 3) {
      const u = x / w;
      const f1 = Math.sin(u * Math.PI * 2 * 18 + Math.sin(u * 19) * 0.8);
      const f2 = Math.sin(u * Math.PI * 2 * 43 + 1.7);
      const f3 = Math.sin(u * Math.PI * 2 * 7 + 0.4);
      let t = 0.46 + f1 * 0.24 + f2 * 0.12 + f3 * 0.12;
      t += (rng() - 0.5) * 0.04;
      ctx.fillStyle = redAt(Math.max(0, Math.min(1, t)));
      ctx.fillRect(x, 0, 3.4, h);
    }

    const warm = ctx.createRadialGradient(w * 0.5, h * 0.88, 20, w * 0.5, h * 0.86, w * 0.46);
    warm.addColorStop(0, 'rgba(255,162,92,0.5)');
    warm.addColorStop(0.35, 'rgba(255,92,64,0.22)');
    warm.addColorStop(1, 'rgba(255,70,40,0)');
    ctx.fillStyle = warm;
    ctx.fillRect(0, 0, w, h);

    const topShade = ctx.createLinearGradient(0, 0, 0, 150);
    topShade.addColorStop(0, 'rgba(6,0,2,0.82)');
    topShade.addColorStop(1, 'rgba(6,0,2,0)');
    ctx.fillStyle = topShade;
    ctx.fillRect(0, 0, w, 170);

    ctx.fillStyle = 'rgba(15,2,6,0.5)';
    ctx.fillRect(0, h - 20, w, 20);

    speckle(ctx, w, h, 2400, ['#ff9d9d', '#3a0209', '#d95a5a'], rng, 0.5, 2.2, 0.08);

    drawRig(ctx, w, h, rng);
  });
}

function drawRig(ctx, w, h, rng) {
  const y = 54;
  ctx.save();
  ctx.fillStyle = 'rgba(4,2,4,0.55)';
  ctx.fillRect(0, y - 8, w, 34);

  ctx.strokeStyle = '#151116';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(0, y);
  ctx.lineTo(w, y);
  ctx.moveTo(0, y + 18);
  ctx.lineTo(w, y + 18);
  ctx.stroke();

  ctx.lineWidth = 2.4;
  for (let x = -20; x < w + 20; x += 34) {
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 20, y + 18);
    ctx.moveTo(x + 20, y);
    ctx.lineTo(x, y + 18);
    ctx.stroke();
  }

  ctx.fillStyle = '#231b22';
  for (let x = 40; x < w; x += 85) {
    ctx.beginPath();
    ctx.arc(x, y + 9, 4.2, 0, Math.PI * 2);
    ctx.fill();
  }

  const lampColors = [
    ['#ff4f9e', '#ffd0e8'],
    ['#ffb347', '#fff0c4'],
    ['#fff3dd', '#ffffff'],
    ['#ff7a3c', '#ffe2b0'],
    ['#b57cff', '#f0e1ff'],
    ['#ffd166', '#fff7d6'],
    ['#ff5c6c', '#ffe0e0'],
    ['#ff9b3d', '#fff0c8']
  ];

  const count = 8;
  for (let i = 0; i < count; i++) {
    const x = 96 + i * ((w - 192) / (count - 1));
    const [glow, core] = lampColors[i];
    const sway = (rng() - 0.5) * 10;
    const beamLen = 320 + rng() * 80;

    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const beam = ctx.createLinearGradient(x, y + 20, x + sway, y + beamLen);
    beam.addColorStop(0, hexA(glow, 0.26));
    beam.addColorStop(0.55, hexA(glow, 0.07));
    beam.addColorStop(1, hexA(glow, 0));
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(x - 12, y + 24);
    ctx.lineTo(x + 12, y + 24);
    ctx.lineTo(x + sway + 95, y + beamLen);
    ctx.lineTo(x + sway - 95, y + beamLen);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.translate(x, y + 30);
    ctx.rotate(-0.42 + (i % 2) * 0.2);
    ctx.fillStyle = '#18141a';
    roundRectPath(ctx, -18, -6, 36, 30, 8);
    ctx.fill();
    ctx.strokeStyle = '#3b323d';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#0b090c';
    ctx.beginPath();
    ctx.ellipse(0, 24, 15, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = core;
    ctx.beginPath();
    ctx.ellipse(0, 25, 11, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const halo = ctx.createRadialGradient(x, y + 52, 2, x, y + 52, 72);
    halo.addColorStop(0, hexA(core, 0.95));
    halo.addColorStop(0.16, hexA(glow, 0.62));
    halo.addColorStop(0.5, hexA(glow, 0.17));
    halo.addColorStop(1, hexA(glow, 0));
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(x, y + 52, 72, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

export function makeFloorTexture() {
  return canvasTexture(1024, 512, (ctx, w, h) => {
    const rng = mulberry32(2207);
    const planks = 13;
    const base = ctx.createLinearGradient(0, 0, 0, h);
    base.addColorStop(0, '#4b2a17');
    base.addColorStop(0.45, '#8b5a2e');
    base.addColorStop(1, '#b97c3f');
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, w, h);

    const plankW = w / planks;
    for (let i = 0; i < planks; i++) {
      const x0 = i * plankW;
      const tone = 0.78 + rng() * 0.36;
      const c1 = [139 * tone, 90 * tone, 47 * tone];
      const c2 = [99 * tone, 58 * tone, 28 * tone];
      const g = ctx.createLinearGradient(x0, 0, x0 + plankW, 0);
      g.addColorStop(0, rgbString(c2));
      g.addColorStop(0.45, rgbString(c1));
      g.addColorStop(1, rgbString([c2[0] * 0.92, c2[1] * 0.92, c2[2] * 0.92]));
      ctx.fillStyle = g;
      ctx.fillRect(x0, 0, plankW + 1, h);

      ctx.save();
      ctx.globalAlpha = 0.24;
      ctx.strokeStyle = '#3c2010';
      for (let k = 0; k < 7; k++) {
        const gx = x0 + (k + 0.4 + rng() * 0.3) * (plankW / 7);
        ctx.lineWidth = 0.8 + rng() * 1.5;
        ctx.beginPath();
        for (let y = 0; y <= h; y += 16) {
          const wobble = Math.sin(y * 0.028 + i * 1.7 + k) * 4 + (rng() - 0.5) * 2.5;
          if (y === 0) ctx.moveTo(gx + wobble, y);
          else ctx.lineTo(gx + wobble, y);
        }
        ctx.stroke();
      }
      ctx.restore();

      const joints = 2 + Math.floor(rng() * 2);
      for (let j = 0; j < joints; j++) {
        const jy = ((j + 0.3 + rng() * 0.5) / joints) * h;
        ctx.fillStyle = 'rgba(34,17,8,0.62)';
        ctx.fillRect(x0 + 2, jy, plankW - 4, 2.2);
        ctx.fillStyle = 'rgba(255,208,140,0.12)';
        ctx.fillRect(x0 + 2, jy + 2.2, plankW - 4, 1.5);
      }

      ctx.fillStyle = 'rgba(25,12,6,0.72)';
      ctx.fillRect(x0 - 1.5, 0, 3, h);
      ctx.fillStyle = 'rgba(255,204,136,0.12)';
      ctx.fillRect(x0 + 1.5, 0, 1.6, h);
    }

    const light = ctx.createRadialGradient(w * 0.5, h * 0.66, 10, w * 0.5, h * 0.68, w * 0.56);
    light.addColorStop(0, 'rgba(255,211,138,0.38)');
    light.addColorStop(0.45, 'rgba(255,175,90,0.12)');
    light.addColorStop(1, 'rgba(20,8,3,0.38)');
    ctx.fillStyle = light;
    ctx.fillRect(0, 0, w, h);

    const back = ctx.createLinearGradient(0, 0, 0, h * 0.45);
    back.addColorStop(0, 'rgba(8,4,3,0.55)');
    back.addColorStop(1, 'rgba(8,4,3,0)');
    ctx.fillStyle = back;
    ctx.fillRect(0, 0, w, h * 0.45);

    speckle(ctx, w, h, 700, ['#2c160b', '#f6c27f', '#5b3418'], rng, 0.6, 2.4, 0.12);
  });
}

export function makeSeatTexture() {
  return canvasTexture(180, 220, (ctx, w, h) => {
    const rng = mulberry32(882);
    ctx.clearRect(0, 0, w, h);
    const g = ctx.createLinearGradient(0, 10, 0, h);
    g.addColorStop(0, '#c52332');
    g.addColorStop(0.35, '#981321');
    g.addColorStop(1, '#4f0811');
    ctx.beginPath();
    ctx.moveTo(20, 196);
    ctx.lineTo(20, 82);
    ctx.bezierCurveTo(20, 30, 48, 12, 90, 12);
    ctx.bezierCurveTo(132, 12, 160, 30, 160, 82);
    ctx.lineTo(160, 196);
    ctx.quadraticCurveTo(160, 208, 146, 208);
    ctx.lineTo(34, 208);
    ctx.quadraticCurveTo(20, 208, 20, 196);
    ctx.closePath();
    ctx.fillStyle = g;
    ctx.fill();
    ctx.strokeStyle = '#36050b';
    ctx.lineWidth = 5;
    ctx.stroke();

    ctx.save();
    ctx.globalAlpha = 0.34;
    ctx.strokeStyle = '#ff8e8e';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(34, 190);
    ctx.lineTo(34, 84);
    ctx.bezierCurveTo(34, 42, 54, 26, 90, 26);
    ctx.bezierCurveTo(122, 26, 144, 42, 144, 82);
    ctx.stroke();
    ctx.restore();

    for (let ix = 0; ix < 4; ix++) {
      for (let iy = 0; iy < 4; iy++) {
        const x = 48 + ix * 28;
        const y = 64 + iy * 34;
        ctx.fillStyle = 'rgba(55,4,11,0.42)';
        ctx.beginPath();
        ctx.arc(x, y + 2, 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(255,150,150,0.18)';
        ctx.beginPath();
        ctx.arc(x - 1, y - 1, 2, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.fillStyle = 'rgba(18,4,6,0.78)';
    ctx.fillRect(14, 202, 152, 14);
    ctx.fillStyle = 'rgba(212,168,92,0.48)';
    ctx.fillRect(18, 202, 144, 2.5);

    speckle(ctx, w, h, 160, ['#ffb0a4', '#3c0309'], rng, 0.5, 2, 0.14);
  });
}

export function makeStickTexture() {
  return canvasTexture(32, 256, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, w, 0);
    g.addColorStop(0, '#5d3b20');
    g.addColorStop(0.35, '#c08a52');
    g.addColorStop(0.55, '#e0ad70');
    g.addColorStop(0.8, '#946231');
    g.addColorStop(1, '#4c2d18');
    ctx.fillStyle = g;
    ctx.fillRect(3, 0, w - 6, h);
    ctx.fillStyle = 'rgba(34,18,8,0.42)';
    ctx.fillRect(0, 0, 3, h);
    ctx.fillRect(w - 3, 0, 3, h);
    ctx.fillStyle = 'rgba(255,235,190,0.25)';
    ctx.fillRect(12, 0, 3, h);
  });
}
