import { canvasTexture, roundRectPath } from '../scene/textureUtils.js';
import { CHICAGO_PROPS } from '../scene/props/chicago.js';

function oval(c, x, y, rx, ry, color) {
  c.fillStyle = color; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); c.fill();
}
function portrait(singing) {
  return canvasTexture(768, 768, c => {
    c.scale(2, 2); c.lineCap = 'round'; c.lineJoin = 'round';
    oval(c, 190, 194, 102, 145, '#101219');
    c.fillStyle = '#b67959'; c.fillRect(166, 278, 51, 85);
    const skin = c.createRadialGradient(164, 170, 8, 194, 230, 125);
    skin.addColorStop(0, '#e2ae87'); skin.addColorStop(0.65, '#c58b65'); skin.addColorStop(1, '#94583f');
    c.fillStyle = skin; c.beginPath(); c.moveTo(122, 147);
    c.bezierCurveTo(153, 104, 232, 106, 258, 154); c.bezierCurveTo(268, 203, 249, 261, 218, 290);
    c.quadraticCurveTo(194, 315, 166, 288); c.bezierCurveTo(135, 263, 113, 203, 122, 147); c.fill();
    for (const [x, sign] of [[118, -1], [264, 1]]) {
      oval(c, x, 211, 12, 25, '#b77a57');
      c.strokeStyle = '#191a21'; c.lineWidth = 11; c.beginPath(); c.moveTo(x, 131);
      c.bezierCurveTo(x + sign * 28, 193, x - sign * 7, 240, x + sign * 12, 281); c.stroke();
    }
    c.fillStyle = '#10131b'; c.beginPath(); c.moveTo(111, 177); c.quadraticCurveTo(109, 74, 199, 71);
    c.quadraticCurveTo(277, 82, 270, 178); c.quadraticCurveTo(243, 124, 207, 124);
    c.quadraticCurveTo(177, 158, 132, 159); c.closePath(); c.fill();
    c.strokeStyle = '#33333b'; c.lineWidth = 2;
    for (let i = 0; i < 38; i++) {
      const x = 113 + (i % 13) * 12, y = 95 + Math.floor(i / 13) * 21;
      c.beginPath(); c.arc(x, y, 10, 0.2, Math.PI * 1.8); c.stroke();
    }
    c.strokeStyle = '#101219'; c.lineWidth = 7; c.beginPath(); c.moveTo(203, 123);
    c.bezierCurveTo(173, 151, 210, 167, 187, 194); c.bezierCurveTo(176, 210, 194, 218, 182, 233); c.stroke();
    for (const [x, y] of [[152, 199], [226, 197]]) {
      c.fillStyle = '#f3e5d4'; c.beginPath(); c.moveTo(x - 21, y); c.quadraticCurveTo(x, y - 14, x + 21, y);
      c.quadraticCurveTo(x, y + 12, x - 21, y); c.fill();
      oval(c, x, y, 7, 8, '#38271e'); oval(c, x, y, 3, 6, '#0e1115'); oval(c, x - 2, y - 3, 2, 2, '#fff8e9');
      c.strokeStyle = '#251b19'; c.lineWidth = 3; c.beginPath(); c.moveTo(x - 22, y); c.quadraticCurveTo(x, y - 14, x + 22, y); c.stroke();
      c.lineWidth = 5; c.beginPath(); c.moveTo(x - 22, y - 22); c.quadraticCurveTo(x, y - 34, x + 18, y - 23); c.stroke();
    }
    c.strokeStyle = '#91583f'; c.lineWidth = 2; c.beginPath(); c.moveTo(191, 200); c.lineTo(182, 235); c.quadraticCurveTo(194, 244, 204, 234); c.stroke();
    oval(c, 192, 262, 22, singing ? 12 : 5, '#884c43');
    if (singing) { oval(c, 192, 263, 15, 8, '#2c1820'); c.fillStyle = '#f2dfc8'; c.fillRect(179, 256, 25, 3); }
    c.strokeStyle = '#ecb494'; c.lineWidth = 2; c.beginPath(); c.moveTo(177, 273); c.quadraticCurveTo(192, 278, 207, 272); c.stroke();
  });
}
function limb(kind, glove = false) {
  return canvasTexture(112, 256, c => {
    c.fillStyle = '#161a25'; roundRectPath(c, 33, 5, 46, 229, 14); c.fill();
    c.strokeStyle = '#667184'; c.lineWidth = 3; c.stroke();
    if (kind === 'arm' || kind === 'forearm') {
      c.fillStyle = '#bfc9d4';
      for (let i = 0; i < 40; i++) c.fillRect(37 + (i * 17 % 36), 13 + (i * 31 % 175), 2, 3);
    }
    if (kind === 'forearm') {
      oval(c, 56, 224, 25, 25, glove ? '#eff3ed' : '#c68e69');
      if (glove) { c.fillStyle = '#91a4b6'; for (let i = 0; i < 24; i++) c.fillRect(38 + i * 13 % 36, 205 + i * 11 % 37, 3, 3); }
    }
    if (kind === 'shin') {
      c.fillStyle = '#f6f0dd'; c.fillRect(34, 166, 44, 55);
      c.strokeStyle = '#c5c6c0'; c.lineWidth = 2; for (let y = 172; y < 219; y += 7) { c.beginPath(); c.moveTo(35, y); c.lineTo(77, y); c.stroke(); }
      c.fillStyle = '#10141c'; roundRectPath(c, 25, 217, 76, 32, 10); c.fill();
      c.strokeStyle = '#b0b8c1'; c.beginPath(); c.moveTo(35, 228); c.quadraticCurveTo(69, 220, 89, 231); c.stroke();
    }
  });
}
export function makeJackoTextures() {
  return {
    hat: CHICAGO_PROPS.fedora.make(),
    head: portrait(false), singingHead: portrait(true),
    torso: canvasTexture(300, 360, c => {
      c.fillStyle = '#eae9de'; c.beginPath(); c.moveTo(114, 11); c.lineTo(185, 11); c.lineTo(201, 324); c.lineTo(97, 324); c.fill();
      c.fillStyle = '#141b27'; c.beginPath(); c.moveTo(108, 14); c.lineTo(37, 46); c.lineTo(44, 333); c.lineTo(118, 348); c.lineTo(142, 112); c.closePath(); c.fill();
      c.beginPath(); c.moveTo(192, 14); c.lineTo(263, 46); c.lineTo(255, 333); c.lineTo(180, 348); c.lineTo(157, 112); c.closePath(); c.fill();
      c.strokeStyle = '#9aa5b7'; c.lineWidth = 4; c.beginPath(); c.moveTo(109, 20); c.lineTo(136, 101); c.lineTo(96, 179); c.moveTo(192, 20); c.lineTo(166, 101); c.lineTo(210, 179); c.stroke();
      for (let i = 0; i < 220; i++) { const x = 48 + i * 37 % 205, y = 47 + i * 71 % 275; if (Math.abs(x - 150) > 28) { c.fillStyle = i % 3 ? '#6d7d95' : '#e5e9e4'; c.fillRect(x, y, 3, 3); } }
      c.fillStyle = '#11121b'; c.fillRect(88, 297, 124, 17); c.strokeStyle = '#ddd4ae'; c.strokeRect(140, 296, 23, 19);
    }),
    upperArmL: limb('arm'), upperArmR: limb('arm'), forearmL: limb('forearm'), forearmR: limb('forearm', true),
    thighL: limb('thigh'), thighR: limb('thigh'), shinL: limb('shin'), shinR: limb('shin')
  };
}
