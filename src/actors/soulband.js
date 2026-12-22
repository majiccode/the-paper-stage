import { canvasTexture, roundRectPath } from '../scene/textureUtils.js';

const ROLES = { drummer: ['#b77c57', '#5c394c'], bassist: ['#e0b995', '#254e52'], guitarist: ['#9d6244', '#6d4132'], keyboardist: ['#e8c29e', '#383d63'] };
function card(w, h, draw) {
  return canvasTexture(w, h, ctx => { ctx.strokeStyle = '#24212a'; ctx.lineWidth = 4; draw(ctx); });
}
function oval(ctx, x, y, rx, ry, color) {
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fillStyle = color; ctx.fill(); ctx.stroke();
}
export function makeSoulMusicianTextures(role) {
  const [skin, suit] = ROLES[role];
  const arm = hand => card(112, 256, ctx => {
    ctx.fillStyle = suit; roundRectPath(ctx, 30, 8, 52, hand ? 175 : 232, 20); ctx.fill(); ctx.stroke();
    if (hand) { ctx.fillStyle = '#eee0c6'; ctx.fillRect(30, 167, 52, 14); oval(ctx, 56, 217, 25, 30, skin); }
    oval(ctx, 56, 23, 6, 6, '#c5a369');
  });
  const leg = shoe => card(112, 256, ctx => {
    ctx.fillStyle = suit; roundRectPath(ctx, 32, 7, 48, shoe ? 205 : 242, 14); ctx.fill(); ctx.stroke();
    if (shoe) { ctx.fillStyle = '#171921'; roundRectPath(ctx, 27, 208, 74, 40, 12); ctx.fill(); ctx.stroke(); }
    ctx.strokeStyle = '#888076'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(56, 40); ctx.lineTo(56, 190); ctx.stroke();
  });
  const head = card(256, 256, ctx => {
    ctx.fillStyle = skin; ctx.fillRect(108, 185, 40, 66); oval(ctx, 128, 130, 74, 87, skin);
    ctx.fillStyle = '#191a23'; ctx.beginPath(); ctx.moveTo(53, 109); ctx.quadraticCurveTo(54, 25, 129, 26); ctx.quadraticCurveTo(202, 30, 203, 105); ctx.quadraticCurveTo(164, 66, 116, 68); ctx.quadraticCurveTo(74, 77, 53, 109); ctx.fill();
    for (const x of [100, 157]) { oval(ctx, x, 127, 16, 10, '#f2e8d2'); oval(ctx, x, 129, 5, 7, '#292328'); }
    ctx.strokeStyle = '#302322'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(87, 110); ctx.lineTo(113, 106); ctx.moveTo(144, 106); ctx.lineTo(170, 110); ctx.moveTo(109, 178); ctx.quadraticCurveTo(129, 187, 151, 176); ctx.stroke();
    if (role === 'bassist') { ctx.fillStyle = '#302528'; ctx.beginPath(); ctx.moveTo(86, 162); ctx.quadraticCurveTo(128, 214, 171, 161); ctx.lineTo(160, 200); ctx.quadraticCurveTo(128, 231, 94, 199); ctx.closePath(); ctx.fill(); }
    if (role === 'keyboardist') { ctx.strokeStyle = '#d5b982'; ctx.lineWidth = 4; for (const x of [100, 157]) { ctx.beginPath(); ctx.ellipse(x, 128, 24, 17, 0, 0, Math.PI * 2); ctx.stroke(); } ctx.beginPath(); ctx.moveTo(124, 126); ctx.lineTo(133, 126); ctx.stroke(); }
    if (role === 'drummer' || role === 'guitarist') { ctx.fillStyle = suit; roundRectPath(ctx, 64, 19, 128, 59, 19); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#bda06b'; ctx.fillRect(64, 59, 128, 10); ctx.fillStyle = suit; roundRectPath(ctx, 33, 70, 190, 15, 7); ctx.fill(); }
  });
  const torso = card(256, 320, ctx => {
    ctx.fillStyle = suit; ctx.beginPath(); ctx.moveTo(69, 12); ctx.lineTo(187, 12); ctx.lineTo(216, 70); ctx.lineTo(184, 158); ctx.lineTo(205, 305); ctx.lineTo(51, 305); ctx.lineTo(72, 158); ctx.lineTo(40, 70); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#f3e4c8'; ctx.beginPath(); ctx.moveTo(94, 18); ctx.lineTo(128, 153); ctx.lineTo(162, 18); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#b49357'; ctx.beginPath(); ctx.moveTo(128, 43); ctx.lineTo(110, 62); ctx.lineTo(128, 73); ctx.lineTo(146, 62); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#9d8870'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(78, 22); ctx.lineTo(99, 114); ctx.lineTo(128, 154); ctx.lineTo(159, 114); ctx.lineTo(178, 22); ctx.stroke();
    for (const y of [179, 211, 243]) oval(ctx, 128, y, 5, 5, '#c5a369');
    ctx.fillStyle = '#e4d4b2'; ctx.fillRect(163, 97, 23, 8);
  });
  return { head, torso, upperArmL: arm(false), upperArmR: arm(false), forearmL: arm(true), forearmR: arm(true), thighL: leg(false), thighR: leg(false), shinL: leg(true), shinR: leg(true) };
}
