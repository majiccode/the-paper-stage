import { canvasTexture } from '../../textureUtils.js';

export function makePlansTexture() {
  return canvasTexture(160,160,(ctx) => {
    ctx.fillStyle = '#273d57'; ctx.strokeStyle = '#a4d9e3'; ctx.lineWidth = 5;
    ctx.fillRect(24,24,112,112); ctx.strokeRect(24,24,112,112);
    ctx.strokeStyle = '#6de5f7'; ctx.beginPath(); ctx.arc(80,78,34,0,Math.PI*2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(46,78); ctx.lineTo(114,78); ctx.moveTo(80,44); ctx.lineTo(80,112); ctx.stroke();
    ctx.beginPath(); ctx.arc(68,66,9,0,Math.PI*2); ctx.stroke();
    ctx.fillStyle = '#b1eaff'; ctx.fillRect(48,120,64,4);
  });
}
