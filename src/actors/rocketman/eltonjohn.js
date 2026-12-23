import { canvasTexture, roundRectPath } from '../../scene/textureUtils.js';

const SKIN = '#efc5a6', SUIT = '#f4eee0', INK = '#463144';
function oval(ctx, x, y, rx, ry, color) {
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = color; ctx.fill(); ctx.stroke();
}
function card(w, h, draw) {
  return canvasTexture(w, h, ctx => { ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.lineJoin = 'round'; draw(ctx); });
}
function portrait(singing) {
  return card(768, 768, ctx => {
    ctx.scale(2, 2); ctx.lineCap = 'round';
    ctx.fillStyle = SKIN; ctx.fillRect(166, 290, 52, 80);
    oval(ctx, 108, 224, 18, 30, SKIN); oval(ctx, 276, 224, 18, 30, SKIN);
    const face = ctx.createRadialGradient(165, 211, 10, 192, 231, 122);
    face.addColorStop(0, '#ffdbc1'); face.addColorStop(0.7, SKIN); face.addColorStop(1, '#c88d72');
    oval(ctx, 192, 226, 89, 114, face);
    ctx.fillStyle = '#a76632'; ctx.beginPath(); ctx.moveTo(100, 228);
    ctx.bezierCurveTo(81, 167, 99, 80, 173, 74); ctx.bezierCurveTo(232, 48, 299, 111, 285, 226);
    ctx.lineTo(264, 248); ctx.lineTo(257, 161); ctx.quadraticCurveTo(198, 149, 157, 123);
    ctx.quadraticCurveTo(117, 155, 119, 248); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#cf9452'; ctx.lineWidth = 2;
    for (let i = 0; i < 22; i++) {
      ctx.beginPath(); ctx.moveTo(108 + i * 6, 148 + Math.sin(i) * 12);
      ctx.quadraticCurveTo(125 + i * 6, 73 + Math.sin(i * 2) * 8, 253 + i * 0.7, 151 + i * 2); ctx.stroke();
    }
    ctx.strokeStyle = '#815238'; ctx.lineWidth = 4;
    for (const x of [145, 238]) { ctx.beginPath(); ctx.moveTo(x - 24, 186); ctx.quadraticCurveTo(x, 173, x + 24, 186); ctx.stroke(); }
    // Oversized rhinestone spectacles with blue lenses and visible eyes.
    for (const x of [140, 244]) {
      ctx.strokeStyle = '#372b57'; ctx.lineWidth = 11; oval(ctx, x, 219, 46, 38, '#75b6d1');
      ctx.strokeStyle = '#f6d06b'; ctx.lineWidth = 5; ctx.stroke();
      ctx.strokeStyle = '#50373b'; ctx.lineWidth = 1.5; oval(ctx, x, 219, 17, 8, '#e2edf0'); oval(ctx, x, 220, 5, 7, '#457a88');
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x - 25, 201); ctx.lineTo(x - 10, 193); ctx.stroke();
      for (let i = 0; i < 12; i++) {
        const a = i * Math.PI * 2 / 12; ctx.fillStyle = '#fff6d8';
        ctx.beginPath(); ctx.arc(x + Math.cos(a) * 46, 219 + Math.sin(a) * 38, 2.5, 0, Math.PI * 2); ctx.fill();
      }
    }
    ctx.strokeStyle = '#eac76d'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(186, 215); ctx.quadraticCurveTo(192, 207, 198, 215); ctx.moveTo(93, 210); ctx.lineTo(105, 202); ctx.moveTo(279, 202); ctx.lineTo(291, 210); ctx.stroke();
    ctx.strokeStyle = '#b27a60'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(191, 227); ctx.lineTo(179, 262); ctx.quadraticCurveTo(192, 274, 207, 262); ctx.stroke();
    ctx.strokeStyle = '#935853'; ctx.lineWidth = 3;
    if (singing) { oval(ctx, 192, 295, 23, 13, '#592b37'); ctx.fillStyle = '#fff0db'; ctx.fillRect(176, 285, 32, 5); }
    else { ctx.beginPath(); ctx.moveTo(167, 291); ctx.quadraticCurveTo(192, 309, 218, 290); ctx.stroke(); }
    ctx.strokeStyle = '#d2957b'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(170, 319); ctx.quadraticCurveTo(193, 327, 214, 317); ctx.stroke();
  });
}
export function makeEltonJohnTextures() {
  const limb = (hand = false, shoe = false) => card(112, 256, ctx => {
    ctx.fillStyle = SUIT; roundRectPath(ctx, 29, 8, 54, hand ? 177 : 234, 16); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#c5a978'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(44, 35); ctx.lineTo(44, 171); ctx.stroke();
    if (hand) { ctx.fillStyle = '#ceae55'; ctx.fillRect(29, 172, 54, 12); oval(ctx, 56, 218, 25, 29, SKIN); }
    if (shoe) { ctx.fillStyle = '#d7b651'; roundRectPath(ctx, 24, 205, 79, 42, 12); ctx.fill(); ctx.stroke(); }
    for (const y of [45, 95, 145]) { ctx.fillStyle = '#dcaa5b'; ctx.beginPath(); ctx.arc(68, y, 3, 0, Math.PI * 2); ctx.fill(); }
  });
  const torso = card(256, 320, ctx => {
    ctx.fillStyle = SUIT; ctx.beginPath(); ctx.moveTo(69, 12); ctx.lineTo(187, 12); ctx.lineTo(220, 69); ctx.lineTo(184, 170); ctx.lineTo(208, 306); ctx.lineTo(48, 306); ctx.lineTo(72, 170); ctx.lineTo(36, 69); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#e095b0'; ctx.beginPath(); ctx.moveTo(92, 17); ctx.lineTo(128, 178); ctx.lineTo(164, 17); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#be9651'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(74, 23); ctx.lineTo(99, 110); ctx.lineTo(128, 177); ctx.lineTo(157, 110); ctx.lineTo(182, 23); ctx.stroke();
    for (const x of [70, 185]) for (let i = 0; i < 5; i++) {
      const y = 77 + i * 38; ctx.fillStyle = '#d8ad57'; ctx.beginPath(); ctx.moveTo(x, y - 8); ctx.lineTo(x + 4, y - 2); ctx.lineTo(x + 11, y); ctx.lineTo(x + 4, y + 3); ctx.lineTo(x, y + 10); ctx.lineTo(x - 4, y + 3); ctx.lineTo(x - 11, y); ctx.lineTo(x - 4, y - 2); ctx.closePath(); ctx.fill();
    }
    for (const y of [195, 232, 270]) oval(ctx, 128, y, 5, 5, '#d2aa55');
  });
  return { head: portrait(false), singingHead: portrait(true), torso,
    upperArmL: limb(), upperArmR: limb(), forearmL: limb(true), forearmR: limb(true),
    thighL: limb(), thighR: limb(), shinL: limb(false, true), shinR: limb(false, true) };
}
