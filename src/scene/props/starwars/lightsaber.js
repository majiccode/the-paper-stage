import { canvasTexture } from '../../textureUtils.js';

export function makeLightsaberTexture(color) {
  return canvasTexture(96, 640, (ctx) => {
    ctx.lineCap = 'round';
    ctx.shadowColor = color;
    ctx.shadowBlur = 24;
    ctx.strokeStyle = color;
    ctx.lineWidth = 22;
    ctx.beginPath(); ctx.moveTo(48, 30); ctx.lineTo(48, 500); ctx.stroke();
    ctx.shadowBlur = 10;
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.moveTo(48, 30); ctx.lineTo(48, 500); ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#242c39'; ctx.fillRect(32, 499, 32, 122);
    ctx.fillStyle = '#b6c5cf'; ctx.fillRect(31, 499, 34, 20); ctx.fillRect(32, 601, 32, 15);
    for (let y = 535; y < 599; y += 13) { ctx.fillStyle = '#768595'; ctx.fillRect(34, y, 28, 5); }
    ctx.fillStyle = color; ctx.fillRect(49, 521, 8, 9);
  });
}
