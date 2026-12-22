import { canvasTexture, roundRectPath } from '../scene/textureUtils.js';

const SKIN = '#eac09f';
function ellipse(ctx, x, y, rx, ry, fill) {
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = fill; ctx.fill(); ctx.strokeStyle = '#352522'; ctx.lineWidth = 3; ctx.stroke();
}
function head(singing = false, dancer = false) {
  if (!dancer) return amyPortrait(singing);
  return canvasTexture(384, 384, ctx => {
    ellipse(ctx, 192, 177, 107, 160, '#15131b');
    ctx.strokeStyle = '#433743'; ctx.lineWidth = 5;
    for (let i = 0; i < 7; i++) {
      ctx.beginPath(); ctx.ellipse(192, 108 + i * 8, 83 - i * 4, 70, 0, Math.PI, Math.PI * 2); ctx.stroke();
    }
    ctx.fillStyle = SKIN; ctx.fillRect(173, 284, 38, 80);
    ellipse(ctx, 192, 242, 70, 92, SKIN);
    ctx.fillStyle = '#17131a'; ctx.beginPath(); ctx.moveTo(119, 220);
    ctx.quadraticCurveTo(129, 140, 191, 146); ctx.quadraticCurveTo(248, 152, 265, 217);
    ctx.quadraticCurveTo(237, 175, 216, 171); ctx.quadraticCurveTo(177, 221, 119, 220); ctx.fill();
    for (const x of [158, 225]) {
      ellipse(ctx, x, 242, 19, 9, '#fff3dc'); ellipse(ctx, x, 242, 6, 7, '#392522');
      ctx.fillStyle = '#100f16'; ctx.beginPath(); ctx.moveTo(x - 21, 241);
      ctx.lineTo(x + 20, 237); ctx.lineTo(x + (x < 192 ? -34 : 34), 220);
      ctx.lineTo(x + (x < 192 ? -18 : 18), 247); ctx.fill();
      ctx.strokeStyle = '#221719'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x - 19, 220); ctx.quadraticCurveTo(x, 210, x + 16, 218); ctx.stroke();
    }
    ctx.strokeStyle = '#ae7d63'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(192, 243); ctx.lineTo(183, 269); ctx.lineTo(197, 270); ctx.stroke();
    ellipse(ctx, 191, 294, 22, singing ? 15 : 6, '#922739');
    if (singing) { ellipse(ctx, 191, 294, 14, 9, '#341522'); ctx.fillStyle = '#fbe2d4'; ctx.fillRect(179, 285, 24, 4); }
    ctx.strokeStyle = '#e1ba57'; ctx.lineWidth = 5;
    for (const x of [119, 263]) { ctx.beginPath(); ctx.ellipse(x, 273, 12, 21, 0, 0, Math.PI * 2); ctx.stroke(); }
    if (!dancer) {
      ctx.fillStyle = '#efe6b6'; ctx.beginPath(); ctx.moveTo(260, 141); ctx.lineTo(296, 117); ctx.lineTo(294, 157); ctx.lineTo(261, 159); ctx.closePath(); ctx.fill();
      ellipse(ctx, 266, 151, 9, 9, '#c23b40');
    }
  });
}

function amyPortrait(singing) {
  return canvasTexture(768, 768, ctx => {
    ctx.scale(2, 2);
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const hair = ctx.createLinearGradient(92, 24, 297, 325);
    hair.addColorStop(0, '#10171b'); hair.addColorStop(0.45, '#22272a'); hair.addColorStop(1, '#0b1016');
    ctx.fillStyle = hair; ctx.beginPath(); ctx.moveTo(98, 319);
    ctx.bezierCurveTo(69, 253, 66, 126, 103, 57); ctx.bezierCurveTo(139, -4, 235, 2, 274, 52);
    ctx.bezierCurveTo(308, 96, 301, 157, 314, 205); ctx.bezierCurveTo(350, 268, 326, 330, 313, 373);
    ctx.lineTo(245, 366); ctx.lineTo(139, 355); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#303639'; ctx.lineWidth = 1.2;
    for (let i = 0; i < 38; i++) {
      const x = 99 + i * 4.5;
      ctx.beginPath(); ctx.moveTo(x, 141 + Math.sin(i * 1.4) * 12);
      ctx.bezierCurveTo(x - 32, 88, 146 + i * 2.5, 21 + Math.sin(i) * 5, 228 + i * 1.2, 76 + i * 2); ctx.stroke();
    }
    const skin = ctx.createRadialGradient(165, 227, 8, 191, 251, 112);
    skin.addColorStop(0, '#f4d0b2'); skin.addColorStop(0.65, '#e9b995'); skin.addColorStop(1, '#b77a62');
    ctx.fillStyle = skin; ctx.beginPath(); ctx.moveTo(170, 300); ctx.lineTo(218, 301); ctx.quadraticCurveTo(224, 339, 243, 369); ctx.lineTo(150, 375); ctx.quadraticCurveTo(173, 333, 170, 300); ctx.fill();
    ctx.beginPath(); ctx.moveTo(118, 181); ctx.bezierCurveTo(152, 147, 218, 155, 249, 187);
    ctx.bezierCurveTo(275, 212, 257, 272, 233, 307); ctx.bezierCurveTo(211, 337, 175, 340, 149, 313);
    ctx.bezierCurveTo(119, 281, 101, 211, 118, 181); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#a7745e'; ctx.lineWidth = 1.8; ctx.stroke();
    for (const [x, y] of [[138, 272], [233, 263]]) {
      const blush = ctx.createRadialGradient(x, y, 2, x, y, 27); blush.addColorStop(0, '#d7958066'); blush.addColorStop(1, '#d7958000'); ctx.fillStyle = blush; ctx.fillRect(x - 27, y - 27, 54, 54);
    }
    ctx.fillStyle = '#161c20'; ctx.beginPath(); ctx.moveTo(96, 220);
    ctx.bezierCurveTo(95, 161, 137, 126, 196, 144); ctx.bezierCurveTo(244, 127, 270, 151, 274, 207);
    ctx.bezierCurveTo(248, 178, 224, 170, 202, 169); ctx.bezierCurveTo(157, 145, 136, 168, 122, 204); ctx.lineTo(113, 245); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#454946'; ctx.lineWidth = 2;
    for (let i = 0; i < 8; i++) {
      ctx.beginPath(); ctx.moveTo(105 + i * 3, 216 - i * 3); ctx.bezierCurveTo(96 + i * 4, 174 - i * 2, 145 + i * 5, 121 + i * 3, 193 + i * 3, 151 + i * 2); ctx.stroke();
    }
    ctx.strokeStyle = '#727368'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(119, 190); ctx.bezierCurveTo(133, 156, 159, 147, 182, 157); ctx.moveTo(213, 160); ctx.quadraticCurveTo(245, 164, 257, 197); ctx.stroke();
    const eye = (x, y, tilt, side) => {
      ctx.save(); ctx.translate(x, y); ctx.rotate(tilt);
      ctx.fillStyle = '#b27b6866'; ctx.beginPath(); ctx.ellipse(0, -5, 25, 16, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-22, 2); ctx.quadraticCurveTo(-2, -15, 22, -1); ctx.quadraticCurveTo(1, 15, -22, 2); ctx.fillStyle = '#f3e5d7'; ctx.fill();
      ctx.beginPath(); ctx.ellipse(2, 0, 9, 10, 0, 0, Math.PI * 2); ctx.fillStyle = '#747342'; ctx.fill();
      ctx.beginPath(); ctx.ellipse(2, 0, 5, 8, 0, 0, Math.PI * 2); ctx.fillStyle = '#261b18'; ctx.fill();
      ctx.beginPath(); ctx.arc(-1, -4, 2.3, 0, Math.PI * 2); ctx.fillStyle = '#fff6e7'; ctx.fill();
      ctx.fillStyle = '#090e13'; ctx.beginPath(); ctx.moveTo(-23, 1); ctx.quadraticCurveTo(-6, -16, 19, -8);
      if (side > 0) { ctx.quadraticCurveTo(31, -16, 37, -30); ctx.quadraticCurveTo(44, -30, 32, -8); }
      else { ctx.lineTo(-36, -18); ctx.lineTo(-32, -3); }
      ctx.lineTo(22, 0); ctx.quadraticCurveTo(0, -8, -23, 5); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#50382f'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(-21, 5); ctx.quadraticCurveTo(0, 15, 21, 3); ctx.stroke();
      ctx.restore();
    };
    eye(144, 235, 0.15, -1); eye(220, 226, -0.15, 1);
    ctx.strokeStyle = '#29201e'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(122, 212); ctx.quadraticCurveTo(144, 205, 161, 219); ctx.moveTo(195, 204); ctx.quadraticCurveTo(222, 182, 246, 202); ctx.stroke();
    ctx.strokeStyle = '#b47b65'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(182, 239); ctx.quadraticCurveTo(173, 263, 170, 274); ctx.quadraticCurveTo(181, 283, 192, 274); ctx.stroke();
    ctx.strokeStyle = '#995e50'; ctx.beginPath(); ctx.moveTo(168, 276); ctx.quadraticCurveTo(173, 271, 177, 277); ctx.moveTo(185, 278); ctx.quadraticCurveTo(190, 272, 195, 274); ctx.stroke();
    ctx.fillStyle = '#af5660'; ctx.beginPath(); ctx.moveTo(158, 299); ctx.quadraticCurveTo(172, 287, 182, 292); ctx.quadraticCurveTo(190, 286, 199, 290); ctx.lineTo(216, 284); ctx.quadraticCurveTo(207, 306, 186, singing ? 320 : 315); ctx.quadraticCurveTo(167, 315, 158, 299); ctx.fill();
    if (singing) {
      ctx.fillStyle = '#391c25'; ctx.beginPath(); ctx.ellipse(187, 302, 18, 10, -0.15, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#f9ddd1'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(174, 295); ctx.quadraticCurveTo(186, 297, 199, 291); ctx.stroke();
    } else {
      ctx.strokeStyle = '#8e414b'; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(160, 300); ctx.quadraticCurveTo(185, 303, 213, 286); ctx.stroke();
      ctx.strokeStyle = '#e69d9d'; ctx.beginPath(); ctx.moveTo(174, 308); ctx.quadraticCurveTo(188, 312, 201, 302); ctx.stroke();
    }
    ctx.fillStyle = '#815642'; ctx.beginPath(); ctx.arc(208, 282, 1.7, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#252b2c'; ctx.lineWidth = 9;
    for (const [x, sign] of [[110, -1], [267, 1]]) { ctx.beginPath(); ctx.moveTo(x, 198); ctx.bezierCurveTo(x + sign * 28, 258, x - sign * 18, 268, x + sign * 14, 290); ctx.bezierCurveTo(x + sign * 35, 322, x, 337, x + sign * 23, 357); ctx.stroke(); }
    ctx.strokeStyle = '#555952'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(263, 198); ctx.bezierCurveTo(296, 248, 253, 264, 282, 293); ctx.stroke();
    ctx.strokeStyle = '#d5ac58'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(260, 278, 12, 19, -0.1, 0, Math.PI * 2); ctx.stroke();
    for (let i = 0; i < 9; i++) {
      const angle = i * Math.PI * 2 / 9;
      ctx.save(); ctx.translate(277 + Math.cos(angle) * 10, 137 + Math.sin(angle) * 23); ctx.rotate(angle * 0.3);
      ctx.beginPath(); ctx.ellipse(0, 0, 15, 25, 0, 0, Math.PI * 2); ctx.fillStyle = i % 2 ? '#d51f34' : '#ed2637'; ctx.fill(); ctx.strokeStyle = '#a81c30'; ctx.lineWidth = 1.5; ctx.stroke(); ctx.restore();
    }
    ctx.beginPath(); ctx.ellipse(277, 139, 12, 19, 0.2, 0, Math.PI * 2); ctx.fillStyle = '#ad172b'; ctx.fill();
  });
}
function torso(dancer) {
  return canvasTexture(256, 360, ctx => {
    ctx.fillStyle = SKIN; ctx.beginPath(); ctx.moveTo(67, 14); ctx.lineTo(189, 14); ctx.lineTo(214, 98); ctx.lineTo(42, 98); ctx.closePath(); ctx.fill();
    const color = dancer ? '#347d86' : '#20202d';
    ellipse(ctx, 91, 104, 42, 43, color); ellipse(ctx, 165, 104, 42, 43, color);
    ctx.beginPath(); ctx.moveTo(49, 107); ctx.quadraticCurveTo(82, 177, 76, 222);
    ctx.lineTo(40, 340); ctx.quadraticCurveTo(128, 358, 216, 340); ctx.lineTo(180, 222);
    ctx.quadraticCurveTo(174, 177, 207, 107); ctx.closePath(); ctx.fillStyle = color; ctx.fill(); ctx.strokeStyle = '#12121b'; ctx.lineWidth = 5; ctx.stroke();
    ctx.strokeStyle = dancer ? '#77bdba' : '#666378'; ctx.lineWidth = 3;
    for (const x of [72, 96, 160, 184]) { ctx.beginPath(); ctx.moveTo(x, 142); ctx.quadraticCurveTo(128 + (x - 128) * 0.6, 223, x, 331); ctx.stroke(); }
    ctx.fillStyle = '#14121b'; ctx.fillRect(72, 201, 112, 15);
    ctx.strokeStyle = '#d0a958'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(92, 24); ctx.quadraticCurveTo(128, 82, 164, 24); ctx.stroke();
    ellipse(ctx, 128, 67, 6, 9, '#d0a958');
  });
}
function limb(kind, tattoo = false) {
  return canvasTexture(112, 256, ctx => {
    ctx.fillStyle = SKIN; roundRectPath(ctx, 35, 8, 42, kind === 'shin' ? 206 : 237, 19); ctx.fill();
    ctx.strokeStyle = '#916c5b'; ctx.lineWidth = 3; ctx.stroke();
    if (kind === 'forearm') {
      ellipse(ctx, 56, 225, 25, 24, SKIN);
      ctx.strokeStyle = '#d6ac4f'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(35, 193); ctx.lineTo(77, 193); ctx.stroke();
    }
    if (tattoo) {
      ctx.strokeStyle = '#444853'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(42, 55); ctx.bezierCurveTo(83, 90, 30, 109, 69, 134); ctx.stroke();
      ellipse(ctx, 56, 81, 12, 15, '#a44d55');
      ctx.font = 'italic 12px Georgia'; ctx.fillStyle = '#343541'; ctx.fillText('Cynthia', 36, 159);
    }
    if (kind === 'shin') {
      ctx.fillStyle = '#c13546'; ctx.beginPath(); ctx.moveTo(34, 200); ctx.lineTo(76, 205); ctx.lineTo(97, 232); ctx.lineTo(98, 242); ctx.lineTo(55, 242); ctx.lineTo(42, 225); ctx.lineTo(38, 252); ctx.lineTo(30, 252); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#421d2b'; ctx.lineWidth = 3; ctx.stroke();
      ctx.strokeStyle = '#d8ad58'; ctx.beginPath(); ctx.moveTo(35, 207); ctx.lineTo(75, 210); ctx.stroke();
    }
  });
}
export function makeAmyTextures(dancer = false) {
  return { head: head(false, dancer), singingHead: head(true, dancer), torso: torso(dancer),
    upperArmL: limb('arm', !dancer), upperArmR: limb('arm', !dancer),
    forearmL: limb('forearm'), forearmR: limb('forearm'),
    thighL: limb('thigh'), thighR: limb('thigh'), shinL: limb('shin'), shinR: limb('shin') };
}
