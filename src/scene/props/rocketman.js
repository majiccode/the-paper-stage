import { canvasTexture, roundRectPath } from '../textureUtils.js';

function card(w, h, draw) {
  return canvasTexture(w, h, ctx => { ctx.strokeStyle = '#302c45'; ctx.lineWidth = 5; ctx.lineJoin = 'round'; draw(ctx); });
}
function oval(ctx, x, y, rx, ry, fill) { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fillStyle = fill; ctx.fill(); ctx.stroke(); }
function stick(ctx) { ctx.fillStyle = '#bd925e'; ctx.fillRect(151, 268, 18, 302); ctx.strokeStyle = '#765736'; ctx.lineWidth = 3; ctx.strokeRect(151, 268, 18, 302); }
export const ROCKETMAN_PROPS = {
  grandpiano: { width: 3.5, make: () => card(900, 580, ctx => {
    // Profile: the short keyboard projects left; the long curved case runs right.
    for (const x of [191, 718, 809]) { ctx.fillStyle = '#222436'; ctx.beginPath(); ctx.moveTo(x, 329); ctx.lineTo(x + 31, 329); ctx.lineTo(x + 19, 547); ctx.lineTo(x - 5, 547); ctx.closePath(); ctx.fill(); ctx.stroke(); oval(ctx, x + 8, 554, 17, 12, '#bb955c'); }
    ctx.beginPath(); ctx.moveTo(167, 248); ctx.lineTo(600, 225); ctx.bezierCurveTo(754, 217, 857, 246, 862, 288); ctx.lineTo(849, 338); ctx.quadraticCurveTo(686, 359, 170, 341); ctx.closePath(); ctx.fillStyle = '#222436'; ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(178, 245); ctx.lineTo(236, 35); ctx.bezierCurveTo(500, 47, 736, 112, 862, 223); ctx.lineTo(858, 239); ctx.bezierCurveTo(621, 177, 379, 208, 178, 245); ctx.closePath(); ctx.fillStyle = '#11182c'; ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#d6b46b'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(242, 45); ctx.bezierCurveTo(499, 59, 729, 123, 845, 220); ctx.stroke();
    ctx.strokeStyle = '#b39562'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(708, 240); ctx.lineTo(733, 158); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(36, 276); ctx.lineTo(172, 250); ctx.lineTo(222, 272); ctx.lineTo(78, 303); ctx.closePath(); ctx.fillStyle = '#f6ead3'; ctx.fill(); ctx.strokeStyle = '#be995c'; ctx.lineWidth = 4; ctx.stroke();
    for (let i = 0; i < 14; i++) {
      const x = 42 + i * 9.3, y = 275 - i * 1.8;
      ctx.strokeStyle = '#716c6c'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 38, y + 24); ctx.stroke();
      if (![2, 6].includes(i % 7)) { ctx.strokeStyle = '#171a28'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x + 5, y); ctx.lineTo(x + 24, y + 12); ctx.stroke(); }
    }
    ctx.fillStyle = '#222436'; ctx.beginPath(); ctx.moveTo(36, 282); ctx.lineTo(78, 303); ctx.lineTo(222, 272); ctx.lineTo(222, 294); ctx.lineTo(78, 326); ctx.lineTo(36, 304); ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#b39562'; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = '#dabc7c'; ctx.font = '20px Georgia'; ctx.textAlign = 'center'; ctx.fillText('E L T O N   J O H N', 542, 305);
    ctx.strokeStyle = '#b79556'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(259, 345); ctx.lineTo(249, 448); ctx.lineTo(210, 466); ctx.moveTo(282, 345); ctx.lineTo(274, 449); ctx.lineTo(235, 472); ctx.stroke();
  }) },
  pianobench: { width: 0.95, make: () => card(300, 240, ctx => {
    ctx.fillStyle = '#242537'; ctx.fillRect(43, 91, 24, 142); ctx.fillRect(235, 91, 24, 142);
    roundRectPath(ctx, 14, 36, 272, 65, 18); ctx.fillStyle = '#494053'; ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#c5a768'; ctx.lineWidth = 3; ctx.strokeRect(28, 52, 244, 34);
    for (const x of [65, 120, 175, 230]) oval(ctx, x, 65, 3, 3, '#cfb780');
  }) },
  pianomicrophone: { width: 1.05, make: () => card(420, 220, ctx => {
    ctx.strokeStyle = '#b7b7c5'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(382, 215); ctx.lineTo(365, 89); ctx.lineTo(92, 49); ctx.stroke();
    ctx.fillStyle = '#282838'; roundRectPath(ctx, 24, 24, 103, 41, 18); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#c9bd91'; ctx.lineWidth = 3; for (let x = 34; x < 74; x += 7) { ctx.beginPath(); ctx.moveTo(x, 29); ctx.lineTo(x, 58); ctx.stroke(); }
  }) },
  rocketcutout: { width: 1.15, make: () => card(320, 580, ctx => {
    stick(ctx); ctx.beginPath(); ctx.moveTo(143, 265); ctx.lineTo(122, 329); ctx.lineTo(160, 305); ctx.lineTo(195, 337); ctx.lineTo(178, 265); ctx.closePath(); ctx.fillStyle = '#f2ad45'; ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(123, 197); ctx.lineTo(64, 287); ctx.lineTo(123, 269); ctx.moveTo(197, 197); ctx.lineTo(256, 287); ctx.lineTo(197, 269); ctx.fillStyle = '#d65e79'; ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(117, 270); ctx.bezierCurveTo(100, 159, 119, 77, 160, 27); ctx.bezierCurveTo(201, 77, 220, 159, 203, 270); ctx.closePath(); ctx.fillStyle = '#f7ead2'; ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#d65e79'; ctx.beginPath(); ctx.moveTo(132, 72); ctx.lineTo(160, 27); ctx.lineTo(189, 72); ctx.closePath(); ctx.fill();
    oval(ctx, 160, 143, 29, 30, '#4fabc3'); ctx.strokeStyle = '#d5b866'; ctx.lineWidth = 7; ctx.stroke();
    ctx.fillStyle = '#d65e79'; ctx.fillRect(119, 231, 83, 19);
  }) },
  earthcutout: { width: 1.35, make: () => card(320, 580, ctx => {
    stick(ctx); oval(ctx, 160, 164, 125, 125, '#5eabd0');
    ctx.save(); ctx.clip(); ctx.fillStyle = '#83ae79';
    ctx.beginPath(); ctx.moveTo(44, 113); ctx.lineTo(95, 67); ctx.lineTo(138, 88); ctx.lineTo(118, 127); ctx.lineTo(164, 151); ctx.lineTo(131, 188); ctx.lineTo(105, 174); ctx.lineTo(83, 213); ctx.lineTo(63, 157); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(213, 60); ctx.lineTo(267, 122); ctx.lineTo(238, 164); ctx.lineTo(258, 199); ctx.lineTo(215, 225); ctx.lineTo(192, 183); ctx.lineTo(165, 173); ctx.lineTo(193, 114); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#f2edd3'; ctx.lineWidth = 9; for (const y of [85, 210]) { ctx.beginPath(); ctx.moveTo(72, y); ctx.quadraticCurveTo(135, y - 19, 230, y + 5); ctx.stroke(); } ctx.restore();
  }) },
  saturncutout: { width: 1.65, make: () => card(400, 650, ctx => {
    ctx.fillStyle = '#bd925e'; ctx.fillRect(190, 267, 20, 375); oval(ctx, 200, 165, 93, 93, '#e8bc77');
    ctx.strokeStyle = '#be8465'; ctx.lineWidth = 12; for (const y of [125, 163, 198]) { ctx.beginPath(); ctx.moveTo(120, y); ctx.quadraticCurveTo(200, y + 18, 280, y); ctx.stroke(); }
    ctx.strokeStyle = '#e9d5a1'; ctx.lineWidth = 25; ctx.beginPath(); ctx.ellipse(200, 165, 175, 43, -0.3, 0, Math.PI); ctx.stroke();
    ctx.strokeStyle = '#816d91'; ctx.lineWidth = 5; ctx.stroke(); ctx.beginPath(); ctx.ellipse(200, 165, 175, 43, -0.3, Math.PI, Math.PI * 2); ctx.stroke();
  }) },
  spacemancutout: { width: 1.1, make: () => card(320, 580, ctx => {
    stick(ctx); ctx.fillStyle = '#f1ebdc'; roundRectPath(ctx, 109, 142, 103, 132, 23); ctx.fill(); ctx.stroke();
    for (const [x, angle] of [[82, 0.5], [237, -0.5]]) { ctx.save(); ctx.translate(x, 194); ctx.rotate(angle); roundRectPath(ctx, -20, -63, 40, 111, 18); ctx.fill(); ctx.stroke(); ctx.restore(); }
    for (const x of [124, 175]) { ctx.fillStyle = '#f1ebdc'; roundRectPath(ctx, x, 254, 32, 94, 13); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#9bb5c7'; ctx.fillRect(x - 7, 329, 47, 24); }
    oval(ctx, 160, 100, 66, 66, '#f4eddc'); oval(ctx, 160, 103, 50, 43, '#415573');
    ctx.strokeStyle = '#dbb668'; ctx.lineWidth = 4; ctx.stroke(); ctx.strokeStyle = '#a5d6e4'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(160, 103, 35, 3.5, 4.5); ctx.stroke();
    ctx.fillStyle = '#91aabc'; ctx.fillRect(130, 178, 62, 46); ctx.fillStyle = '#df6276'; ctx.fillRect(145, 188, 10, 10); ctx.fillStyle = '#efd078'; ctx.fillRect(167, 188, 10, 10);
  }) }
};
