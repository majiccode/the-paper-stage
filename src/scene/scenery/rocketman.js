import { canvasTexture } from '../textureUtils.js';
import { mulberry32 } from '../../core/math.js';

const W = 1600, H = 660;
function flat(name, z, draw) { return { name: `Rocket Man · ${name}`, z, texture: canvasTexture(W, H, draw) }; }
function star(ctx, x, y, r, color) {
  ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(x, y - r); ctx.lineTo(x + r * 0.25, y - r * 0.25); ctx.lineTo(x + r, y); ctx.lineTo(x + r * 0.25, y + r * 0.25); ctx.lineTo(x, y + r); ctx.lineTo(x - r * 0.25, y + r * 0.25); ctx.lineTo(x - r, y); ctx.lineTo(x - r * 0.25, y - r * 0.25); ctx.closePath(); ctx.fill();
}
export function makeRocketmanScenery() {
  return [
    flat('Deep-space star cloth', -2.8, ctx => {
      const g = ctx.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#10182f'); g.addColorStop(0.5, '#392653'); g.addColorStop(1, '#132b44'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      const rng = mulberry32(1972); for (let i = 0; i < 260; i++) star(ctx, rng() * W, rng() * H, 1 + rng() * 4, i % 3 ? '#d7dcdf' : '#e8c586');
      ctx.textAlign = 'center'; ctx.fillStyle = '#e8cf97'; ctx.font = '22px Georgia'; ctx.fillText('E L T O N   J O H N', 800, 85); ctx.font = '58px Georgia'; ctx.fillText('R O C K E T   M A N', 800, 152);
    }),
    flat('Painted nebula ribbons', -2.2, ctx => {
      ctx.lineCap = 'round';
      for (const [color, y, width] of [['#654879', 275, 54], ['#3e667c', 309, 35], ['#977086', 257, 16]]) {
        ctx.strokeStyle = color; ctx.lineWidth = width; ctx.beginPath(); ctx.moveTo(-70, y + 100); ctx.bezierCurveTo(380, y - 190, 995, y + 200, 1700, y - 180); ctx.stroke();
      }
      for (let i = 0; i < 32; i++) star(ctx, 65 + i * 49, 302 + Math.sin(i * 0.4) * 65, i % 4 ? 3 : 8, '#cab4bb');
    }),
    flat('Earth, Saturn & orbital paths', -1.65, ctx => {
      ctx.strokeStyle = '#9c8aac'; ctx.lineWidth = 2; ctx.setLineDash([7, 13]); ctx.beginPath(); ctx.ellipse(800, 292, 680, 155, -0.12, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = '#538fa9'; ctx.beginPath(); ctx.arc(269, 212, 96, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = '#d4cfa9'; ctx.lineWidth = 4; ctx.stroke();
      ctx.fillStyle = '#84a889'; ctx.beginPath(); ctx.moveTo(202, 172); ctx.lineTo(248, 123); ctx.lineTo(283, 151); ctx.lineTo(258, 194); ctx.lineTo(303, 217); ctx.lineTo(274, 252); ctx.lineTo(249, 237); ctx.lineTo(226, 277); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ddab76'; ctx.beginPath(); ctx.arc(1327, 233, 82, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = '#e0c799'; ctx.lineWidth = 18; ctx.beginPath(); ctx.ellipse(1327, 233, 142, 32, -0.25, 0, Math.PI * 2); ctx.stroke();
      star(ctx, 1120, 118, 14, '#ecd498'); star(ctx, 496, 167, 11, '#ecd498');
    }),
    flat('Lunar horizon & launch gantries', -0.9, ctx => {
      ctx.fillStyle = '#77778e'; ctx.beginPath(); ctx.moveTo(0, 590); ctx.bezierCurveTo(245, 484, 420, 625, 670, 573); ctx.bezierCurveTo(1015, 487, 1370, 533, 1600, 579); ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#b3a7aa'; ctx.lineWidth = 4; for (const [x, y, r] of [[190, 594, 64], [830, 605, 97], [1230, 576, 52]]) { ctx.beginPath(); ctx.ellipse(x, y, r, 10, 0, 0, Math.PI * 2); ctx.stroke(); }
      for (const x of [62, 1488]) { ctx.strokeStyle = '#b2a8a1'; ctx.lineWidth = 6; ctx.strokeRect(x, 312, 45, 320); for (let y = 320; y < 630; y += 46) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 45, y + 46); ctx.moveTo(x + 45, y); ctx.lineTo(x, y + 46); ctx.stroke(); } }
    }),
    flat('Silver star wings & footlight rocks', 2.7, ctx => {
      for (const [x, sign] of [[0, 1], [W, -1]]) {
        ctx.fillStyle = '#252d48'; ctx.beginPath(); ctx.moveTo(x, 72); ctx.lineTo(x + sign * 62, 72); ctx.lineTo(x + sign * 45, 500); ctx.lineTo(x + sign * 105, H); ctx.lineTo(x, H); ctx.closePath(); ctx.fill();
        for (let i = 0; i < 7; i++) star(ctx, x + sign * 29, 150 + i * 65, 10, '#cfbd92');
      }
      for (const x of [110, 1410]) { ctx.fillStyle = '#555b76'; ctx.beginPath(); ctx.moveTo(x, 638); ctx.lineTo(x + 32, 613); ctx.lineTo(x + 88, 625); ctx.lineTo(x + 113, H); ctx.lineTo(x - 12, H); ctx.closePath(); ctx.fill(); }
    })
  ];
}
