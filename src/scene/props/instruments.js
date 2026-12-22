import { canvasTexture } from '../textureUtils.js';

function texture(w, h, draw) { return canvasTexture(w, h, ctx => { ctx.strokeStyle = '#28212a'; ctx.lineWidth = 4; draw(ctx); }); }
function oval(ctx, x, y, rx, ry, color) { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fillStyle = color; ctx.fill(); ctx.stroke(); }
export const INSTRUMENT_PROPS = {
  drumkit: { width: 1.65, make: () => texture(520, 420, ctx => {
    oval(ctx, 263, 288, 94, 110, '#965b43'); oval(ctx, 263, 288, 78, 96, '#dfc6a0');
    ctx.fillStyle = '#5d3f32'; ctx.font = 'bold 26px Georgia'; ctx.textAlign = 'center'; ctx.fillText('PAPER SOUL', 263, 290);
    for (const [x, y] of [[149, 175], [345, 165]]) { ctx.fillStyle = '#89513e'; ctx.fillRect(x - 50, y, 100, 85); oval(ctx, x, y, 50, 16, '#e2d4b7'); ctx.strokeStyle = '#c9b99b'; ctx.strokeRect(x - 50, y, 100, 85); }
    ctx.strokeStyle = '#b4aea4'; ctx.lineWidth = 5;
    for (const [x, y] of [[73, 73], [452, 67], [106, 226]]) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, 395); ctx.moveTo(x, 375); ctx.lineTo(x - 32, 410); ctx.moveTo(x, 375); ctx.lineTo(x + 32, 410); ctx.stroke(); oval(ctx, x, y, 63, 11, '#d8b66c'); }
  }) },
  doublebass: { width: 0.83, make: () => texture(250, 640, ctx => {
    ctx.fillStyle = '#8e5735'; ctx.fillRect(112, 40, 25, 298); oval(ctx, 125, 37, 18, 26, '#9c653e');
    ctx.beginPath(); ctx.moveTo(96, 273); ctx.bezierCurveTo(18, 254, 23, 340, 60, 376); ctx.bezierCurveTo(77, 399, 19, 422, 21, 506); ctx.bezierCurveTo(21, 609, 228, 608, 229, 506); ctx.bezierCurveTo(230, 423, 173, 399, 190, 376); ctx.bezierCurveTo(227, 340, 230, 254, 154, 273); ctx.closePath(); ctx.fillStyle = '#b47c42'; ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#282127'; ctx.fillRect(112, 70, 25, 380); ctx.fillStyle = '#e6c590'; ctx.fillRect(92, 471, 66, 12);
    ctx.strokeStyle = '#eed9a8'; ctx.lineWidth = 1.6; for (const x of [116, 121, 127, 132]) { ctx.beginPath(); ctx.moveTo(x, 41); ctx.lineTo(x, 535); ctx.stroke(); }
    ctx.strokeStyle = '#3a2824'; ctx.lineWidth = 5; for (const x of [72, 179]) { ctx.beginPath(); ctx.moveTo(x, 413); ctx.bezierCurveTo(x - 19, 428, x + 20, 451, x, 478); ctx.stroke(); }
    ctx.strokeStyle = '#bab0a0'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(125, 583); ctx.lineTo(125, 636); ctx.stroke();
  }) },
  guitar: { width: 0.74, make: () => texture(280, 530, ctx => {
    ctx.fillStyle = '#985f3e'; ctx.fillRect(127, 25, 27, 308); ctx.fillStyle = '#cfb88e'; ctx.fillRect(116, 15, 49, 73);
    oval(ctx, 141, 358, 75, 71, '#9f5835'); oval(ctx, 141, 438, 99, 82, '#bd7f42'); oval(ctx, 141, 364, 31, 32, '#30232b');
    ctx.fillStyle = '#e0bc84'; ctx.fillRect(91, 464, 97, 12); ctx.fillStyle = '#33272b'; ctx.fillRect(127, 77, 27, 244);
    ctx.strokeStyle = '#ebdcbf'; ctx.lineWidth = 1.5; for (let x = 130; x < 155; x += 4) { ctx.beginPath(); ctx.moveTo(x, 36); ctx.lineTo(x, 474); ctx.stroke(); }
    ctx.strokeStyle = '#baa183'; for (let y = 95; y < 315; y += 17) { ctx.beginPath(); ctx.moveTo(128, y); ctx.lineTo(153, y); ctx.stroke(); }
  }) },
  stagekeyboard: { width: 1.7, make: () => texture(600, 400, ctx => {
    ctx.strokeStyle = '#a6a29e'; ctx.lineWidth = 13; ctx.beginPath(); ctx.moveTo(95, 161); ctx.lineTo(494, 384); ctx.moveTo(495, 161); ctx.lineTo(95, 384); ctx.stroke();
    ctx.fillStyle = '#242635'; ctx.fillRect(10, 83, 580, 91); ctx.strokeStyle = '#b79961'; ctx.lineWidth = 4; ctx.strokeRect(10, 83, 580, 91);
    ctx.fillStyle = '#f4e7ca'; ctx.fillRect(24, 111, 550, 53); ctx.fillStyle = '#22222c';
    for (let x = 24; x < 575; x += 17) { ctx.fillRect(x, 111, 1, 53); if (Math.floor(x / 17) % 7 !== 0 && Math.floor(x / 17) % 7 !== 3) ctx.fillRect(x + 10, 111, 7, 32); }
    ctx.fillStyle = '#ba9762'; ctx.font = '16px Georgia'; ctx.fillText('PAPER SOUL · ELECTRIC KEYS', 30, 102);
  }) }
};
