import { canvasTexture } from '../../textureUtils.js';

export function makeBlasterTexture(bowcaster = false) {
  return canvasTexture(240, 160, (ctx) => {
    ctx.lineJoin = 'round'; ctx.lineWidth = 5; ctx.strokeStyle = '#111823';
    ctx.fillStyle = '#3a4556';
    ctx.beginPath(); ctx.moveTo(26, 51); ctx.lineTo(184, 51); ctx.lineTo(207, 66);
    ctx.lineTo(200, 85); ctx.lineTo(103, 85); ctx.lineTo(88, 134);
    ctx.lineTo(51, 128); ctx.lineTo(62, 82); ctx.lineTo(26, 82); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#8796a7'; ctx.fillRect(118, 58, 96, 12); ctx.fillRect(82, 35, 54, 12);
    ctx.fillStyle = '#101925'; ctx.fillRect(149, 36, 28, 11);
    if (bowcaster) {
      ctx.strokeStyle = '#a3b2b7'; ctx.lineWidth = 7;
      ctx.beginPath(); ctx.moveTo(176, 21); ctx.quadraticCurveTo(129, 67, 176, 113); ctx.stroke();
      for (const y of [21, 113]) { ctx.fillStyle = '#788e94'; ctx.beginPath(); ctx.arc(176,y,12,0,Math.PI*2); ctx.fill(); }
    }
  });
}
