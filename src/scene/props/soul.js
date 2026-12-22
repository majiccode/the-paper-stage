import { canvasTexture } from '../textureUtils.js';

export const SOUL_PROPS = {
  vintagemicrophone: { width: 0.6, make: () => canvasTexture(180, 660, ctx => {
    const chrome = ctx.createLinearGradient(55, 0, 123, 0); chrome.addColorStop(0, '#646577'); chrome.addColorStop(0.45, '#fff4d6'); chrome.addColorStop(1, '#77768a');
    ctx.fillStyle = chrome; ctx.fillRect(83, 171, 14, 450);
    ctx.beginPath(); ctx.ellipse(90, 633, 76, 17, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#dad6c2'; ctx.lineWidth = 9; ctx.beginPath(); ctx.arc(90, 93, 76, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#242631'; ctx.beginPath(); ctx.ellipse(90, 93, 54, 64, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = chrome; ctx.lineWidth = 5;
    for (let x = 55; x < 130; x += 10) { ctx.beginPath(); ctx.moveTo(x, 46); ctx.lineTo(x, 140); ctx.stroke(); }
    ctx.lineWidth = 4; for (const y of [56, 88, 120]) { ctx.beginPath(); ctx.moveTo(41, y); ctx.lineTo(139, y); ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(16, 94); ctx.lineTo(37, 94); ctx.moveTo(143, 94); ctx.lineTo(166, 94); ctx.stroke();
    ctx.strokeStyle = '#c5b697'; ctx.lineWidth = 4; ctx.strokeRect(77, 211, 26, 16);
    ctx.strokeStyle = '#252332'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(94, 156); ctx.bezierCurveTo(130, 271, 52, 504, 133, 637); ctx.stroke();
  }) },
  drink: { width: 0.25, make: () => canvasTexture(140, 200, ctx => {
    ctx.fillStyle = 'rgba(219,240,245,0.35)'; ctx.beginPath(); ctx.moveTo(23, 20); ctx.lineTo(117, 20); ctx.lineTo(106, 176); ctx.lineTo(34, 176); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#d5e3e2'; ctx.lineWidth = 5; ctx.stroke();
    ctx.fillStyle = '#b67936'; ctx.beginPath(); ctx.moveTo(30, 85); ctx.lineTo(111, 85); ctx.lineTo(104, 170); ctx.lineTo(36, 170); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ebd7b1'; ctx.globalAlpha = 0.7; ctx.fillRect(43, 91, 24, 25); ctx.fillRect(74, 119, 22, 24); ctx.globalAlpha = 1;
    ctx.strokeStyle = '#fff0cf'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(37, 31); ctx.lineTo(45, 76); ctx.stroke();
  }) }
};
