import { canvasTexture, roundRectPath } from '../scene/textureUtils.js';

const STYLES = {
  ruby: { skin: '#b77c59', hair: '#35201d', dress: '#287d80', trim: '#dbba70', lips: '#932f43' },
  pearl: { skin: '#f0cab0', hair: '#a66a32', dress: '#78385b', trim: '#e2c3b8', lips: '#b8485d' }
};
function oval(ctx, x, y, rx, ry, color) { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fillStyle = color; ctx.fill(); ctx.stroke(); }
export function makeSoulDancerTextures(variant = 'ruby') {
  const s = STYLES[variant];
  const head = canvasTexture(384, 384, ctx => {
    ctx.strokeStyle = '#35252b'; ctx.lineWidth = 3;
    if (variant === 'ruby') {
      oval(ctx, 192, 199, 112, 123, s.hair);
      for (let i = 0; i < 15; i++) { const a = i * Math.PI / 7; oval(ctx, 192 + Math.cos(a) * 88, 203 + Math.sin(a) * 100, 25, 27, s.hair); }
    } else { oval(ctx, 220, 96, 66, 66, s.hair); oval(ctx, 192, 187, 94, 99, s.hair); }
    ctx.fillStyle = s.skin; ctx.fillRect(173, 279, 38, 95); oval(ctx, 192, 226, 70, variant === 'ruby' ? 88 : 98, s.skin);
    ctx.fillStyle = s.hair; ctx.beginPath(); ctx.moveTo(117, 209); ctx.quadraticCurveTo(129, 111, 211, 139); ctx.quadraticCurveTo(263, 146, 270, 204); ctx.quadraticCurveTo(235, 167, 216, 158); ctx.quadraticCurveTo(176, 203, 117, 209); ctx.fill();
    for (const x of [158, 225]) { oval(ctx, x, 228, 18, 10, '#fff0df'); oval(ctx, x + 2, 228, 6, 8, variant === 'ruby' ? '#382523' : '#46776e'); ctx.strokeStyle = '#28212a'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x - 19, 226); ctx.quadraticCurveTo(x, 215, x + 22, 221); ctx.stroke(); ctx.lineWidth = 3; }
    ctx.strokeStyle = '#49302d'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(138, 205); ctx.quadraticCurveTo(157, 194, 175, 204); ctx.moveTo(208, 202); ctx.quadraticCurveTo(225, 192, 244, 199); ctx.stroke();
    ctx.strokeStyle = '#a7745e'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(191, 237); ctx.lineTo(183, 263); ctx.lineTo(198, 262); ctx.stroke();
    oval(ctx, 193, 286, 21, 8, s.lips); ctx.strokeStyle = '#f3bab1'; ctx.beginPath(); ctx.moveTo(180, 288); ctx.quadraticCurveTo(194, 291, 204, 284); ctx.stroke();
    ctx.strokeStyle = s.trim; ctx.lineWidth = 4; for (const x of [119, 264]) { ctx.beginPath(); ctx.ellipse(x, 264, variant === 'ruby' ? 12 : 5, 18, 0, 0, Math.PI * 2); ctx.stroke(); }
    ctx.fillStyle = s.trim; ctx.beginPath(); ctx.moveTo(246, 145); ctx.lineTo(268, 121); ctx.lineTo(290, 145); ctx.lineTo(268, 158); ctx.closePath(); ctx.fill();
  });
  const torso = canvasTexture(256, 360, ctx => {
    ctx.fillStyle = s.skin; ctx.fillRect(66, 12, 124, 115); ctx.strokeStyle = '#34242e'; ctx.lineWidth = 4;
    oval(ctx, 92, 108, 40, 35, s.dress); oval(ctx, 164, 108, 40, 35, s.dress);
    ctx.beginPath(); ctx.moveTo(52, 100); ctx.quadraticCurveTo(90, 172, 80, 217); ctx.lineTo(variant === 'ruby' ? 42 : 57, 337); ctx.quadraticCurveTo(128, 359, 214, 337); ctx.lineTo(176, 217); ctx.quadraticCurveTo(166, 172, 204, 100); ctx.closePath(); ctx.fillStyle = s.dress; ctx.fill(); ctx.stroke();
    ctx.fillStyle = s.trim; ctx.fillRect(76, 201, 104, 12); ctx.strokeStyle = s.trim; ctx.lineWidth = 3;
    for (let y = 244; y < 338; y += 13) { ctx.beginPath(); ctx.moveTo(61, y); ctx.quadraticCurveTo(128, y + 18, 196, y); ctx.stroke(); }
    for (let x = 70; x < 196; x += 16) { ctx.beginPath(); ctx.moveTo(x, 257); ctx.lineTo(x - 9, 338); ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(90, 25); ctx.quadraticCurveTo(128, 80, 165, 25); ctx.stroke();
    if (variant === 'pearl') { ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(91, 13); ctx.lineTo(96, 100); ctx.moveTo(165, 13); ctx.lineTo(160, 100); ctx.stroke(); }
  });
  const limb = kind => canvasTexture(112, 256, ctx => {
    ctx.fillStyle = s.skin; ctx.strokeStyle = '#8e6355'; ctx.lineWidth = 3; roundRectPath(ctx, 35, 8, 42, kind === 'shin' ? 211 : 237, 18); ctx.fill(); ctx.stroke();
    if (kind === 'forearm') { oval(ctx, 56, 224, 23, 24, s.skin); ctx.strokeStyle = s.trim; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(35, 189); ctx.lineTo(77, 189); ctx.stroke(); }
    if (kind === 'shin') { ctx.fillStyle = s.dress; ctx.beginPath(); ctx.moveTo(31, 203); ctx.lineTo(76, 208); ctx.lineTo(100, 239); ctx.lineTo(54, 245); ctx.lineTo(42, 227); ctx.lineTo(36, 252); ctx.lineTo(28, 252); ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#30202c'; ctx.stroke(); }
  });
  return { head, torso, upperArmL: limb('arm'), upperArmR: limb('arm'), forearmL: limb('forearm'), forearmR: limb('forearm'), thighL: limb('thigh'), thighR: limb('thigh'), shinL: limb('shin'), shinR: limb('shin') };
}
