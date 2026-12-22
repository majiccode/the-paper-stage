import { canvasTexture } from '../textureUtils.js';

const W = 1600, H = 660;
export function makeSoulClubScenery() {
  return [
    { name: 'Soul Club · Velvet & Marquee', z: -2.25, texture: canvasTexture(W, H, ctx => {
      ctx.fillStyle = '#28182f'; ctx.fillRect(0, 0, W, H);
      for (let x = 0; x < W; x += 45) {
        const g = ctx.createLinearGradient(x, 0, x + 45, 0); g.addColorStop(0, '#221324'); g.addColorStop(0.5, '#77424c'); g.addColorStop(1, '#301b32');
        ctx.fillStyle = g; ctx.fillRect(x, 0, 45, H);
      }
      ctx.strokeStyle = '#d4ab65'; ctx.lineWidth = 5; ctx.strokeRect(450, 175, 700, 210);
      ctx.strokeStyle = '#85613f'; ctx.lineWidth = 2; ctx.strokeRect(439, 164, 722, 232);
      for (const y of [175, 385]) for (let x = 464; x < 1150; x += 24) { ctx.fillStyle = '#f3d293'; ctx.beginPath(); ctx.arc(x, y, 3, 0, Math.PI * 2); ctx.fill(); }
      ctx.textAlign = 'center'; ctx.fillStyle = '#f4d8a0'; ctx.font = '28px Georgia'; ctx.fillText('T H E   P A P E R   S O U L   C L U B', 800, 221);
      ctx.font = 'italic 74px Georgia'; ctx.fillText('Amy Winehouse', 800, 298);
      ctx.font = '24px Georgia'; ctx.fillText('V A L E R I E   ·   L I V E', 800, 349);
      for (let x = 85; x < W; x += 95) { ctx.beginPath(); ctx.arc(x, 72 + Math.sin(x / 200) * 30, 7, 0, Math.PI * 2); ctx.fill(); }
    }) },
    { name: 'Soul Club · Backline', z: -0.75, texture: canvasTexture(W, H, ctx => {
      for (const x of [125, 1275]) {
        ctx.fillStyle = '#232330'; ctx.fillRect(x, 477, 180, 174); ctx.strokeStyle = '#b99b72'; ctx.lineWidth = 5; ctx.strokeRect(x, 477, 180, 174);
        ctx.fillStyle = '#4c495b'; ctx.fillRect(x + 12, 491, 156, 144);
        ctx.strokeStyle = '#292731'; ctx.lineWidth = 2; for (let y = 500; y < 630; y += 8) { ctx.beginPath(); ctx.moveTo(x + 14, y); ctx.lineTo(x + 166, y); ctx.stroke(); }
      }
      ctx.fillStyle = '#9c644a'; ctx.beginPath(); ctx.ellipse(495, 582, 59, 62, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#dfc394'; ctx.lineWidth = 5; ctx.stroke(); ctx.font = '17px Georgia'; ctx.fillStyle = '#f4dfb2'; ctx.textAlign = 'center'; ctx.fillText('SOUL', 495, 585);
      ctx.strokeStyle = '#ab9c84'; ctx.lineWidth = 5;
      for (const [x, y] of [[420, 489], [566, 475]]) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, 650); ctx.stroke(); ctx.fillStyle = '#c9ac66'; ctx.beginPath(); ctx.ellipse(x, y, 47, 8, 0, 0, Math.PI * 2); ctx.fill(); }
      ctx.fillStyle = '#272430'; ctx.fillRect(988, 521, 220, 30); ctx.fillStyle = '#eee0c5'; ctx.fillRect(993, 527, 210, 18);
      ctx.strokeStyle = '#8d7f78'; ctx.beginPath(); ctx.moveTo(1008, 550); ctx.lineTo(1190, 650); ctx.moveTo(1190, 550); ctx.lineTo(1008, 650); ctx.stroke();
    }) },
    { name: 'Soul Club · Art Deco Portals', z: -1.65, texture: canvasTexture(W, H, ctx => {
      for (const [x, sign] of [[90, 1], [1510, -1]]) {
        ctx.fillStyle = '#172c30'; ctx.fillRect(x - 75, 90, 150, 570);
        ctx.strokeStyle = '#c39d5c'; ctx.lineWidth = 4;
        for (let i = 0; i < 4; i++) ctx.strokeRect(x - 65 + i * 10, 110 + i * 16, 130 - i * 20, 530 - i * 32);
        for (let i = 0; i < 9; i++) {
          const angle = -Math.PI / 2 + (i - 4) * 0.17;
          ctx.beginPath(); ctx.moveTo(x, 520); ctx.lineTo(x + Math.cos(angle) * 210, 520 + Math.sin(angle) * 210); ctx.stroke();
        }
        ctx.fillStyle = '#c39d5c'; ctx.beginPath(); ctx.moveTo(x, 465); ctx.lineTo(x + 24, 510); ctx.lineTo(x, 555); ctx.lineTo(x - 24, 510); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#ead2a0'; ctx.fillRect(x + sign * 105 - 15, 248, 30, 85);
        ctx.strokeStyle = '#ac894e'; ctx.strokeRect(x + sign * 105 - 20, 240, 40, 101);
      }
      ctx.strokeStyle = '#b59156'; ctx.lineWidth = 6;
      for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(275 + i * 20, 115 + i * 13); ctx.lineTo(410 + i * 20, 45 + i * 13); ctx.lineTo(1190 - i * 20, 45 + i * 13); ctx.lineTo(1325 - i * 20, 115 + i * 13); ctx.stroke(); }
    }) },
    { name: 'Soul Club · Brass & Piano', z: -0.15, texture: canvasTexture(W, H, ctx => {
      ctx.fillStyle = '#181b25'; ctx.beginPath(); ctx.moveTo(275, 511); ctx.bezierCurveTo(320, 485, 370, 466, 426, 509); ctx.lineTo(433, 560); ctx.lineTo(274, 560); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#eadbc1'; ctx.fillRect(277, 548, 150, 15); ctx.fillStyle = '#14121b';
      for (let x = 282; x < 421; x += 12) ctx.fillRect(x, 548, 5, 10);
      ctx.strokeStyle = '#be9659'; ctx.lineWidth = 4; ctx.strokeRect(274, 540, 155, 24);
      for (const x of [290, 413]) { ctx.fillStyle = '#30252b'; ctx.fillRect(x, 564, 11, 89); }
      ctx.strokeStyle = '#a88a51'; ctx.lineWidth = 14; ctx.beginPath(); ctx.moveTo(1240, 500); ctx.bezierCurveTo(1218, 524, 1281, 571, 1262, 605); ctx.quadraticCurveTo(1225, 631, 1224, 582); ctx.stroke();
      ctx.fillStyle = '#d4af64'; ctx.beginPath(); ctx.ellipse(1224, 569, 29, 15, -0.3, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#55402e'; ctx.beginPath(); ctx.ellipse(1224, 565, 22, 7, -0.3, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#c2ad85'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(1236, 622); ctx.lineTo(1236, 651); ctx.moveTo(1236, 643); ctx.lineTo(1213, 653); ctx.moveTo(1236, 643); ctx.lineTo(1258, 653); ctx.stroke();
      for (const x of [635, 1310]) {
        ctx.strokeStyle = '#a7a19b'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x, 532); ctx.lineTo(x, 652); ctx.moveTo(x, 644); ctx.lineTo(x - 24, 654); ctx.moveTo(x, 644); ctx.lineTo(x + 24, 654); ctx.stroke();
        ctx.fillStyle = '#292b36'; ctx.fillRect(x - 28, 496, 56, 44); ctx.strokeStyle = '#b99b73'; ctx.strokeRect(x - 28, 496, 56, 44);
        ctx.fillStyle = '#e4d4b8'; ctx.fillRect(x - 21, 502, 42, 30);
        ctx.strokeStyle = '#5e5349'; ctx.lineWidth = 1; for (let y = 509; y < 530; y += 5) { ctx.beginPath(); ctx.moveTo(x - 17, y); ctx.lineTo(x + 17, y); ctx.stroke(); }
      }
    }) },
    { name: 'Soul Club · Revue Wings & Monitors', z: 2.05, texture: canvasTexture(W, H, ctx => {
      for (const [x, sign] of [[0, 1], [1600, -1]]) {
        ctx.fillStyle = '#432132'; ctx.beginPath(); ctx.moveTo(x, 110); ctx.lineTo(x + sign * 98, 110); ctx.quadraticCurveTo(x + sign * 45, 310, x + sign * 90, 660); ctx.lineTo(x, 660); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = '#ad8552'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x + sign * 69, 110); ctx.quadraticCurveTo(x + sign * 24, 310, x + sign * 62, 660); ctx.stroke();
        ctx.fillStyle = '#c29b54'; ctx.fillRect(x + sign * 35 - 12, 407, 24, 13);
      }
      for (const x of [420, 1110]) {
        ctx.fillStyle = '#20232e'; ctx.beginPath(); ctx.moveTo(x, 611); ctx.lineTo(x + 75, 611); ctx.lineTo(x + 108, 654); ctx.lineTo(x - 16, 654); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = '#8d7960'; ctx.lineWidth = 3; ctx.stroke();
        ctx.strokeStyle = '#454752'; ctx.lineWidth = 2; for (let y = 619; y < 650; y += 5) { ctx.beginPath(); ctx.moveTo(x + 5, y); ctx.lineTo(x + 77, y); ctx.stroke(); }
      }
    }) }
  ];
}
