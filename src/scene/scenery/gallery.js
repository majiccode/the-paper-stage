import { canvasTexture } from '../textureUtils.js';

const W = 1600, H = 660;
function flat(name, z, draw) { return { name: `Gallery · ${name}`, z, texture: canvasTexture(W, H, draw) }; }
export function makeGalleryScenery() {
  return [
    flat('Midnight salon wall', -2.5, c => {
      const wall = c.createLinearGradient(0, 0, W, H); wall.addColorStop(0, '#1b3437'); wall.addColorStop(0.5, '#30464a'); wall.addColorStop(1, '#172c32'); c.fillStyle = wall; c.fillRect(0, 0, W, H);
      c.strokeStyle = '#c9ac7155'; c.lineWidth = 3;
      for (const x of [90, 380, 1010, 1300]) { c.strokeRect(x, 108, 210, 400); c.strokeRect(x + 12, 120, 186, 376); }
      c.fillStyle = '#152326'; c.fillRect(0, 523, W, 137); c.strokeStyle = '#ac8a52'; c.lineWidth = 5; c.beginPath(); c.moveTo(0, 523); c.lineTo(W, 523); c.stroke();
      c.textAlign = 'center'; c.fillStyle = '#dcc494'; c.font = '20px Georgia'; c.fillText('T H E   M I D N I G H T   G A L L E R Y', 800, 62);
    }),
    flat('Gilded columns & gallery sconces', -0.8, c => {
      for (const x of [120, 1380]) {
        const stone = c.createLinearGradient(x, 0, x + 100, 0); stone.addColorStop(0, '#726748'); stone.addColorStop(0.4, '#c5b887'); stone.addColorStop(1, '#615940'); c.fillStyle = stone; c.fillRect(x, 92, 100, 528);
        c.fillStyle = '#bd9b5e'; c.fillRect(x - 14, 77, 128, 25); c.fillRect(x - 16, 616, 132, 34);
        c.strokeStyle = '#504c3e'; c.lineWidth = 3; for (let i = 1; i < 5; i++) { c.beginPath(); c.moveTo(x + i * 20, 106); c.lineTo(x + i * 20, 607); c.stroke(); }
      }
      for (const x of [342, 1258]) {
        c.fillStyle = '#b59150'; c.fillRect(x - 7, 249, 14, 95); c.beginPath(); c.ellipse(x, 338, 31, 10, 0, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#f3d9a0'; c.beginPath(); c.ellipse(x, 252, 13, 30, 0, 0, Math.PI * 2); c.fill();
      }
    }),
    flat('Burgundy drapes & velvet gallery ropes', 2.8, c => {
      for (const [x, sign] of [[0, 1], [W, -1]]) {
        c.fillStyle = '#35212b'; c.beginPath(); c.moveTo(x, 0); c.lineTo(x + sign * 210, 0); c.quadraticCurveTo(x + sign * 133, 205, x + sign * 74, 326); c.lineTo(x + sign * 68, H); c.lineTo(x, H); c.fill();
        c.strokeStyle = '#bba06a'; c.lineWidth = 4; c.beginPath(); c.moveTo(x + sign * 202, 2); c.quadraticCurveTo(x + sign * 128, 232, x + sign * 71, 331); c.stroke();
      }
      for (const x of [260, 435, 1165, 1340]) { c.fillStyle = '#a98950'; c.fillRect(x - 5, 562, 10, 84); c.beginPath(); c.arc(x, 559, 10, 0, Math.PI * 2); c.fill(); c.beginPath(); c.ellipse(x, 651, 24, 7, 0, 0, Math.PI * 2); c.fill(); }
      c.strokeStyle = '#672c3f'; c.lineWidth = 9; for (const [a, b] of [[260, 435], [1165, 1340]]) { c.beginPath(); c.moveTo(a, 566); c.quadraticCurveTo((a + b) / 2, 623, b, 566); c.stroke(); }
    })
  ];
}
