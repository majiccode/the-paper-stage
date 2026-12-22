import { canvasTexture } from '../../textureUtils.js';
import { mulberry32, TAU } from '../../../core/math.js';

export const W = 1600;
export const H = 660;

export function stars(ctx) {
  ctx.fillStyle = '#080e22';
  ctx.fillRect(0, 0, W, H);
  const rng = mulberry32(1977);
  for (let i = 0; i < 280; i++) {
    ctx.fillStyle = i % 3 ? '#cedbed' : '#ffe2a6';
    ctx.beginPath();
    ctx.arc(rng() * W, rng() * H, 0.6 + rng() * 1.6, 0, TAU);
    ctx.fill();
  }
}

export function polygon(ctx, points, color) {
  ctx.beginPath();
  points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.strokeStyle = '#242432';
  ctx.lineWidth = 4;
  ctx.stroke();
}

export function flat(name, z, draw) {
  return { name, z, texture: canvasTexture(W, H, draw) };
}
