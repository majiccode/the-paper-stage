import { canvasTexture, roundRectPath } from '../textureUtils.js';

export const CHICAGO_PROPS = {
  fedora: { width: 1.02, make: () => canvasTexture(400, 200, c => {
    const felt = c.createLinearGradient(0, 12, 0, 177); felt.addColorStop(0, '#596171'); felt.addColorStop(0.4, '#222837'); felt.addColorStop(1, '#090e18');
    c.fillStyle = felt; c.beginPath(); c.moveTo(94, 139); c.lineTo(112, 42); c.quadraticCurveTo(148, 11, 196, 40); c.quadraticCurveTo(251, 7, 288, 43); c.lineTo(307, 140); c.closePath(); c.fill();
    c.fillStyle = '#080c14'; c.fillRect(102, 113, 195, 27);
    c.fillStyle = felt; c.beginPath(); c.ellipse(200, 150, 183, 27, -0.025, 0, Math.PI * 2); c.fill();
    c.strokeStyle = '#9aabbc'; c.lineWidth = 4; c.stroke(); c.beginPath(); c.moveTo(125, 49); c.quadraticCurveTo(157, 33, 193, 52); c.quadraticCurveTo(238, 26, 273, 47); c.stroke();
  }) },
  standingmirror: { width: 1.7, make: () => canvasTexture(340, 640, c => {
    c.fillStyle = '#87613b'; roundRectPath(c, 22, 10, 296, 548, 95); c.fill();
    c.strokeStyle = '#e6c47e'; c.lineWidth = 9; c.stroke();
    const glass = c.createLinearGradient(35, 0, 305, 580); glass.addColorStop(0, '#b4d7da'); glass.addColorStop(0.35, '#304c65'); glass.addColorStop(0.52, '#a5c0c4'); glass.addColorStop(1, '#253b55');
    c.fillStyle = glass; roundRectPath(c, 43, 29, 254, 506, 80); c.fill();
    c.strokeStyle = '#e0f0e477'; c.lineWidth = 12; c.beginPath(); c.moveTo(88, 422); c.lineTo(242, 101); c.moveTo(117, 470); c.lineTo(268, 155); c.stroke();
    c.strokeStyle = '#b58b50'; c.lineWidth = 15; for (const x of [49, 291]) { c.beginPath(); c.moveTo(x, 300); c.lineTo(x, 602); c.stroke(); }
    c.fillStyle = '#6c492c'; roundRectPath(c, 9, 592, 110, 24, 9); c.fill(); roundRectPath(c, 220, 592, 110, 24, 9); c.fill();
  }) },
  standinglamp: { width: 1.05, make: () => canvasTexture(240, 630, c => {
    c.fillStyle = '#bd9456'; c.fillRect(114, 155, 12, 438); c.beginPath(); c.ellipse(120, 609, 92, 17, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#e6bb76'; c.beginPath(); c.moveTo(65, 18); c.lineTo(175, 18); c.lineTo(225, 183); c.lineTo(15, 183); c.closePath(); c.fill();
    c.strokeStyle = '#8d623b'; c.lineWidth = 5; c.stroke(); for (let x = 50; x < 220; x += 24) { c.beginPath(); c.moveTo(120 + (x - 120) * 0.5, 22); c.lineTo(x, 181); c.stroke(); }
    c.fillStyle = '#eac787'; for (let x = 20; x < 222; x += 14) c.fillRect(x, 181, 5, 24);
  }) },
  chicagotable: { width: 1.6, make: () => canvasTexture(400, 330, c => {
    c.fillStyle = '#66412e'; c.fillRect(56, 106, 22, 216); c.fillRect(322, 106, 22, 216);
    c.fillStyle = '#a07344'; roundRectPath(c, 16, 71, 368, 49, 14); c.fill(); c.strokeStyle = '#e0b877'; c.lineWidth = 5; c.stroke();
    c.fillStyle = '#eee0bf'; c.beginPath(); c.moveTo(104, 78); c.lineTo(280, 78); c.lineTo(269, 212); c.lineTo(198, 249); c.lineTo(116, 212); c.closePath(); c.fill();
    c.fillStyle = '#1b242b'; roundRectPath(c, 268, 41, 86, 29, 8); c.fill(); c.beginPath(); c.ellipse(312, 28, 49, 13, 0, 0, Math.PI * 2); c.fill();
    c.strokeStyle = '#788486'; c.lineWidth = 5; c.stroke();
    c.fillStyle = '#bcb795'; c.fillRect(74, 17, 7, 51); c.fillStyle = '#ffdf88'; c.beginPath(); c.ellipse(78, 10, 6, 10, 0, 0, Math.PI * 2); c.fill();
  }) }
};
