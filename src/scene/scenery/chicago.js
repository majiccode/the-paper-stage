import { canvasTexture } from '../textureUtils.js';

const W = 1600, H = 660;
function flat(name, z, draw) { return { name: `Chicago · ${name}`, z, texture: canvasTexture(W, H, draw) }; }
function building(c, x, y, w, color) {
  c.fillStyle = color; c.fillRect(x, y, w, H - y);
  c.strokeStyle = '#c28b6955'; c.lineWidth = 2;
  for (let row = y + 12; row < H; row += 23) { c.beginPath(); c.moveTo(x, row); c.lineTo(x + w, row); c.stroke(); for (let col = x + (row % 2 ? 18 : 0); col < x + w; col += 46) { c.beginPath(); c.moveTo(col, row); c.lineTo(col, row + 23); c.stroke(); } }
  for (let row = y + 39; row < H - 55; row += 94) for (let col = x + 26; col < x + w - 24; col += 65) {
    c.fillStyle = '#11232c'; c.fillRect(col, row, 35, 54); c.fillStyle = '#dfbd7866'; c.fillRect(col + 5, row + 5, 25, 43); c.strokeStyle = '#d5ac77'; c.strokeRect(col, row, 35, 54);
  }
}
export function makeChicagoScenery() {
  return [
    flat('Midnight skyline', -2.9, c => {
      const sky = c.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#0b152b'); sky.addColorStop(1, '#34505c'); c.fillStyle = sky; c.fillRect(0, 0, W, H);
      c.fillStyle = '#e8ddba'; c.beginPath(); c.arc(1260, 116, 49, 0, Math.PI * 2); c.fill();
      for (let i = 0; i < 20; i++) building(c, i * 88 - 20, 275 + Math.sin(i * 7) * 82, 79, '#172e3b');
      c.textAlign = 'center'; c.fillStyle = '#edd097'; c.font = '20px Georgia'; c.fillText('C H I C A G O   ·   1 9 2 7', 800, 62); c.font = '47px Georgia'; c.fillText('B I L L I E   J E A N', 800, 120);
    }),
    flat('Left brick hotel & fire escape', -2.1, c => {
      building(c, 0, 164, 370, '#633f39'); building(c, 380, 312, 137, '#473e40');
      c.strokeStyle = '#161e29'; c.lineWidth = 8; for (let y = 285; y < 615; y += 105) { c.strokeRect(45, y, 285, 27); c.beginPath(); c.moveTo(66, y + 28); c.lineTo(292, y + 105); c.stroke(); }
      c.fillStyle = '#22313e'; c.fillRect(390, 175, 62, 233); c.strokeStyle = '#dcb578'; c.strokeRect(390, 175, 62, 233); c.fillStyle = '#e9cc91'; c.font = '25px Georgia'; for (const [i, letter] of [...'HOTEL'].entries()) c.fillText(letter, 411, 211 + i * 39);
    }),
    flat('Right speakeasy & elevated railway', -1.5, c => {
      building(c, 1190, 191, 410, '#574346'); building(c, 1085, 340, 95, '#423d42');
      c.fillStyle = '#152b34'; c.fillRect(1210, 481, 332, 130); c.strokeStyle = '#d6b576'; c.lineWidth = 5; c.strokeRect(1210, 481, 332, 130);
      c.textAlign = 'center'; c.fillStyle = '#e1be7b'; c.font = '28px Georgia'; c.fillText('THE VELVET ROOM', 1376, 471);
      c.strokeStyle = '#23313b'; c.lineWidth = 12; c.beginPath(); c.moveTo(1020, 353); c.lineTo(1600, 353); c.moveTo(1140, 353); c.lineTo(1140, H); c.moveTo(1510, 353); c.lineTo(1510, H); c.stroke();
      c.lineWidth = 4; for (let x = 1050; x < 1600; x += 70) { c.beginPath(); c.moveTo(x, 320); c.lineTo(x + 70, 353); c.lineTo(x + 70, 320); c.stroke(); }
    }),
    flat('Art Deco portals & velvet wings', 0.1, c => {
      for (const [x, sign] of [[0, 1], [W, -1]]) {
        c.fillStyle = '#282533'; c.fillRect(x + (sign < 0 ? -125 : 0), 0, 125, H);
        c.strokeStyle = '#d0a765'; c.lineWidth = 6; for (let i = 0; i < 4; i++) c.strokeRect(x + sign * (18 + i * 22) - (sign < 0 ? 12 : 0), 60 + i * 16, 12, 570 - i * 16);
        c.fillStyle = '#492634'; c.beginPath(); c.moveTo(x, 0); c.lineTo(x + sign * 280, 0); c.quadraticCurveTo(x + sign * 200, 220, x + sign * 135, 317); c.lineTo(x + sign * 96, H); c.lineTo(x, H); c.fill();
        c.strokeStyle = '#b99257'; c.lineWidth = 4; c.beginPath(); c.moveTo(x + sign * 275, 5); c.quadraticCurveTo(x + sign * 170, 273, x + sign * 103, 350); c.stroke();
      }
    }),
    flat('Street lamps, railings & flower boxes', 2.9, c => {
      for (const x of [187, 1413]) {
        c.fillStyle = '#1a2630'; c.fillRect(x - 6, 344, 12, 307); c.fillRect(x - 37, 640, 74, 20);
        c.fillStyle = '#e7c17f'; c.beginPath(); c.ellipse(x, 326, 25, 35, 0, 0, Math.PI * 2); c.fill(); c.strokeStyle = '#1a2630'; c.lineWidth = 7; c.stroke();
      }
      for (const x of [10, 1430]) { c.fillStyle = '#202b32'; c.fillRect(x, 594, 160, 8); for (let i = 0; i < 8; i++) c.fillRect(x + i * 23, 594, 5, 65); c.fillStyle = '#794e3e'; c.fillRect(x, 633, 120, 27); for (let i = 0; i < 9; i++) { c.fillStyle = i % 2 ? '#455e4b' : '#94616a'; c.beginPath(); c.arc(x + i * 14, 628 - i % 3 * 9, 12, 0, Math.PI * 2); c.fill(); } }
    })
  ];
}
