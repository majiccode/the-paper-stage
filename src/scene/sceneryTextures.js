import { hexA, mixHex, mulberry32, TAU } from '../core/math.js';
import { canvasTexture, speckle, strokeFill } from './textureUtils.js';

export const SCENERY_W = 1600;
export const SCENERY_H = 660;
const W = SCENERY_W;
const H = SCENERY_H;
const INK = '#261b19';

function paper(ctx, rng, colors = ['#fff1cf', '#2a1b12'], count = 1800) {
  speckle(ctx, W, H, count, colors, rng, 0.7, 3, 0.075);
}

function shape(ctx, fill, stroke = INK, lw = 5) {
  strokeFill(ctx, fill, stroke, lw);
}

function leaf(ctx, x, y, len, width, angle, fill, vein = null, stroke = null, lw = 3) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(len * 0.22, -width, len * 0.72, -width * 0.9, len, 0);
  ctx.bezierCurveTo(len * 0.72, width * 0.9, len * 0.22, width, 0, 0);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lw;
    ctx.stroke();
  }
  if (vein) {
    ctx.strokeStyle = vein;
    ctx.lineWidth = Math.max(1.2, lw * 0.55);
    ctx.beginPath();
    ctx.moveTo(len * 0.06, 0);
    ctx.quadraticCurveTo(len * 0.45, -width * 0.12, len * 0.9, 0);
    ctx.stroke();
  }
  ctx.restore();
}

function star4(ctx, x, y, r, fill, alpha = 1) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = fill;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU - Math.PI / 2;
    const rr = i % 2 === 0 ? r : r * 0.26;
    const px = x + Math.cos(a) * rr;
    const py = y + Math.sin(a) * rr;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawPine(ctx, x, baseY, height, width, colors, rng, stroke = '#122624', lw = 4) {
  const [dark, mid, light] = colors;
  ctx.save();
  ctx.fillStyle = '#3a2419';
  ctx.strokeStyle = stroke;
  ctx.lineWidth = lw;
  ctx.beginPath();
  ctx.moveTo(x - width * 0.055, baseY);
  ctx.lineTo(x - width * 0.035, baseY - height * 0.34);
  ctx.lineTo(x + width * 0.035, baseY - height * 0.34);
  ctx.lineTo(x + width * 0.055, baseY);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  const tiers = 5;
  for (let k = 0; k < tiers; k++) {
    const t = k / (tiers - 1);
    const topY = baseY - height + k * height * 0.15;
    const botY = topY + height * (0.34 + 0.06 * t);
    const half = width * (0.19 + 0.31 * t);
    const droop = height * 0.035 * (0.6 + rng() * 0.5);
    const g = ctx.createLinearGradient(x - half, topY, x + half, botY);
    g.addColorStop(0, light);
    g.addColorStop(0.3, mid);
    g.addColorStop(1, dark);
    ctx.beginPath();
    ctx.moveTo(x, topY);
    ctx.bezierCurveTo(x + half * 0.34, topY + (botY - topY) * 0.42, x + half * 0.82, botY - (botY - topY) * 0.18, x + half, botY + droop);
    ctx.quadraticCurveTo(x + half * 0.55, botY + droop * 0.25, x + half * 0.3, botY + droop * 0.75);
    ctx.quadraticCurveTo(x + half * 0.08, botY - droop * 0.2, x, botY + droop * 0.5);
    ctx.quadraticCurveTo(x - half * 0.08, botY - droop * 0.2, x - half * 0.3, botY + droop * 0.75);
    ctx.quadraticCurveTo(x - half * 0.55, botY + droop * 0.25, x - half, botY + droop);
    ctx.bezierCurveTo(x - half * 0.82, botY - (botY - topY) * 0.18, x - half * 0.34, topY + (botY - topY) * 0.42, x, topY);
    ctx.closePath();
    ctx.fillStyle = g;
    ctx.fill();
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lw;
    ctx.stroke();

    ctx.strokeStyle = hexA(light, 0.55);
    ctx.lineWidth = Math.max(1.6, lw * 0.5);
    ctx.beginPath();
    ctx.moveTo(x, topY + height * 0.04);
    ctx.quadraticCurveTo(x - half * 0.16, topY + (botY - topY) * 0.45, x - half * 0.52, botY - (botY - topY) * 0.05);
    ctx.stroke();

    ctx.strokeStyle = hexA('#0b2423', 0.35);
    ctx.lineWidth = Math.max(1.2, lw * 0.38);
    for (let n = 0; n < 3; n++) {
      const yy = topY + (botY - topY) * (0.45 + n * 0.14);
      ctx.beginPath();
      ctx.moveTo(x, yy);
      ctx.lineTo(x + half * (0.25 + n * 0.14), yy + droop * 0.4);
      ctx.moveTo(x, yy + 3);
      ctx.lineTo(x - half * (0.25 + n * 0.14), yy + droop * 0.4 + 3);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function drawCottage(ctx, opts) {
  const {
    x, baseY, width, wallH, wallColor, roofColor, roofH = 150,
    doorColor = '#1f6d6a', lean = 0, chimney = true, windowGlow = '#ffd47a', flip = 1, seed = 1
  } = opts;
  const rng = mulberry32(seed);
  const hw = width / 2;
  const topY = baseY - wallH;
  ctx.save();
  ctx.translate(x, 0);
  ctx.scale(flip, 1);

  if (chimney) {
    const cx = hw * 0.42;
    ctx.fillStyle = '#7a4b3b';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.rect(cx, topY - roofH * 0.86, 36, roofH * 0.82);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#5a342b';
    ctx.fillRect(cx - 5, topY - roofH * 0.9, 46, 14);
    ctx.strokeRect(cx - 5, topY - roofH * 0.9, 46, 14);

    ctx.save();
    ctx.globalAlpha = 0.32;
    ctx.strokeStyle = '#f4ead9';
    ctx.lineWidth = 13;
    ctx.lineCap = 'round';
    const sx = cx + 18;
    const sy = topY - roofH * 0.95;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(sx + i * 10, sy);
      ctx.bezierCurveTo(sx - 26 + i * 16, sy - 38, sx + 44 - i * 8, sy - 70, sx + 4 + i * 8, sy - 106);
      ctx.stroke();
    }
    ctx.restore();
  }

  const wallGrad = ctx.createLinearGradient(-hw, topY, hw, baseY);
  wallGrad.addColorStop(0, mixHex(wallColor, '#fff4d8', 0.25));
  wallGrad.addColorStop(0.55, wallColor);
  wallGrad.addColorStop(1, mixHex(wallColor, '#6e432a', 0.42));
  ctx.beginPath();
  ctx.moveTo(-hw, baseY);
  ctx.lineTo(-hw + lean * -0.4, topY);
  ctx.lineTo(hw + lean, topY + 6);
  ctx.lineTo(hw, baseY);
  ctx.closePath();
  ctx.fillStyle = wallGrad;
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 6;
  ctx.lineJoin = 'round';
  ctx.stroke();

  ctx.save();
  ctx.strokeStyle = 'rgba(72,42,28,0.82)';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-hw + 8, topY + 8);
  ctx.lineTo(hw - 8, topY + 8);
  ctx.moveTo(-hw + 8, topY + wallH * 0.5);
  ctx.lineTo(hw - 8, topY + wallH * 0.5);
  ctx.stroke();
  for (let i = -2; i <= 2; i++) {
    const bx = i * hw * 0.42;
    ctx.beginPath();
    ctx.moveTo(bx, topY + 8);
    ctx.lineTo(bx + (i % 2 === 0 ? 10 : -10), topY + wallH * 0.5);
    ctx.moveTo(bx + 8, topY + wallH * 0.5);
    ctx.lineTo(bx + (i % 2 === 0 ? -4 : 6), baseY - 4);
    ctx.stroke();
  }
  ctx.restore();

  const roofOverhang = hw + 34;
  const roofGrad = ctx.createLinearGradient(0, topY - roofH, 0, topY + 12);
  roofGrad.addColorStop(0, mixHex(roofColor, '#ffe0b0', 0.32));
  roofGrad.addColorStop(0.5, roofColor);
  roofGrad.addColorStop(1, mixHex(roofColor, '#2a1117', 0.45));
  ctx.beginPath();
  ctx.moveTo(-roofOverhang, topY + 14);
  ctx.quadraticCurveTo(-hw * 0.62, topY - roofH * 0.5, -hw * 0.16 + lean, topY - roofH);
  ctx.quadraticCurveTo(lean, topY - roofH - 12, hw * 0.16 + lean, topY - roofH);
  ctx.quadraticCurveTo(hw * 0.62, topY - roofH * 0.5, roofOverhang, topY + 14);
  ctx.quadraticCurveTo(0, topY + 28, -roofOverhang, topY + 14);
  ctx.closePath();
  ctx.fillStyle = roofGrad;
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 7;
  ctx.stroke();

  ctx.save();
  ctx.strokeStyle = 'rgba(50,22,26,0.35)';
  ctx.lineWidth = 3.4;
  for (let row = 0; row < 4; row++) {
    const yy = topY - roofH + 26 + row * (roofH * 0.22);
    for (let col = -6; col <= 6; col++) {
      const xx = col * 42 + (row % 2) * 21;
      ctx.beginPath();
      ctx.arc(xx, yy + 12, 20, Math.PI * 1.06, Math.PI * 1.94);
      ctx.stroke();
    }
  }
  ctx.restore();

  const doorW = width * 0.19;
  const doorH = wallH * 0.55;
  const doorX = -hw * 0.12;
  ctx.beginPath();
  ctx.moveTo(doorX - doorW / 2, baseY);
  ctx.lineTo(doorX - doorW / 2, baseY - doorH + 18);
  ctx.quadraticCurveTo(doorX, baseY - doorH - 14, doorX + doorW / 2, baseY - doorH + 18);
  ctx.lineTo(doorX + doorW / 2, baseY);
  ctx.closePath();
  ctx.fillStyle = doorColor;
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.fillStyle = '#f2c14e';
  ctx.beginPath();
  ctx.arc(doorX + doorW * 0.24, baseY - doorH * 0.42, 5, 0, TAU);
  ctx.fill();

  const winW = width * 0.2;
  const winH = wallH * 0.28;
  const wx = hw * 0.48;
  const wy = topY + wallH * 0.25;
  ctx.save();
  ctx.shadowColor = 'rgba(255,196,92,0.9)';
  ctx.shadowBlur = 26;
  ctx.fillStyle = windowGlow;
  ctx.beginPath();
  ctx.rect(wx - winW / 2, wy, winW, winH);
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 5;
  ctx.strokeRect(wx - winW / 2, wy, winW, winH);
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(wx, wy);
  ctx.lineTo(wx, wy + winH);
  ctx.moveTo(wx - winW / 2, wy + winH / 2);
  ctx.lineTo(wx + winW / 2, wy + winH / 2);
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.22)';
  ctx.beginPath();
  ctx.moveTo(wx - winW / 2 + 4, wy + 4);
  ctx.lineTo(wx - 4, wy + 4);
  ctx.lineTo(wx - winW / 2 + 4, wy + winH * 0.55);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#7d3a35';
  ctx.fillRect(-doorW * 0.75, baseY - 12, doorW * 1.5, 12);
  ctx.restore();
}

function drawFlower(ctx, x, baseY, stemH, lean, color, centerColor, size, petals = 6, kind = 'daisy') {
  const topX = x + lean;
  const topY = baseY - stemH;
  ctx.save();
  ctx.strokeStyle = '#2c5a3b';
  ctx.lineWidth = Math.max(4, size * 0.13);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x, baseY);
  ctx.quadraticCurveTo(x + lean * 0.2, baseY - stemH * 0.55, topX, topY);
  ctx.stroke();

  leaf(ctx, x + lean * 0.18, baseY - stemH * 0.35, size * 1.3, size * 0.32, lean > 0 ? -0.7 : Math.PI + 0.7, '#3e7c4d', '#7fbb6c', '#1f422f', 2.5);
  leaf(ctx, x + lean * 0.25, baseY - stemH * 0.52, size * 1.15, size * 0.28, lean > 0 ? 0.35 : Math.PI - 0.35, '#4b8e57', '#8ec77a', '#1f422f', 2.5);

  if (kind === 'poppy') {
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * TAU + 0.4;
      ctx.beginPath();
      ctx.ellipse(topX + Math.cos(a) * size * 0.42, topY + Math.sin(a) * size * 0.42, size * 0.62, size * 0.52, a, 0, TAU);
      ctx.fillStyle = i % 2 ? color : mixHex(color, '#fff1df', 0.22);
      ctx.fill();
      ctx.strokeStyle = hexA(INK, 0.65);
      ctx.lineWidth = 2.6;
      ctx.stroke();
    }
    ctx.fillStyle = centerColor;
    ctx.beginPath();
    ctx.arc(topX, topY, size * 0.3, 0, TAU);
    ctx.fill();
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(topX, topY, size * 0.13, 0, TAU);
    ctx.fill();
  } else {
    for (let i = 0; i < petals; i++) {
      const a = (i / petals) * TAU;
      ctx.save();
      ctx.translate(topX, topY);
      ctx.rotate(a);
      ctx.beginPath();
      ctx.ellipse(size * 0.55, 0, size * 0.52, size * 0.24, 0, 0, TAU);
      ctx.fillStyle = color;
      ctx.fill();
      ctx.strokeStyle = hexA(INK, 0.55);
      ctx.lineWidth = 2.4;
      ctx.stroke();
      ctx.restore();
    }
    ctx.fillStyle = centerColor;
    ctx.beginPath();
    ctx.arc(topX, topY, size * 0.34, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    ctx.stroke();
  }
  ctx.restore();
}

function drawRose(ctx, x, y, r, color, rng) {
  ctx.save();
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * TAU + rng() * 0.4;
    ctx.beginPath();
    ctx.arc(x + Math.cos(a) * r * 0.36, y + Math.sin(a) * r * 0.36, r * 0.62, 0, TAU);
    ctx.fillStyle = i % 2 ? color : mixHex(color, '#ffe0e0', 0.25);
    ctx.fill();
    ctx.strokeStyle = hexA(INK, 0.6);
    ctx.lineWidth = 2.4;
    ctx.stroke();
  }
  ctx.strokeStyle = mixHex(color, '#4a0f1c', 0.5);
  ctx.lineWidth = Math.max(2, r * 0.14);
  ctx.beginPath();
  for (let i = 0; i < 14; i++) {
    const a = i * 0.62;
    const rr = r * 0.12 + i * r * 0.032;
    const px = x + Math.cos(a) * rr;
    const py = y + Math.sin(a) * rr;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.stroke();
  ctx.fillStyle = mixHex(color, '#fff1e0', 0.3);
  ctx.beginPath();
  ctx.arc(x, y, r * 0.2, 0, TAU);
  ctx.fill();
  ctx.restore();
}

export function makeSceneryTextures() {
  return [
    { name: 'Moonrise Hills', texture: makeMoonriseHills() },
    { name: 'Castle on the Crag', texture: makeCastle() },
    { name: 'Pine Forest', texture: makePineForest() },
    { name: 'Storybook Cottages', texture: makeCottages() },
    { name: 'Garden Arbour', texture: makeArbour() },
    { name: 'Wildflower Bank', texture: makeWildflowers() },
    { name: 'Foreground Foliage', texture: makeForegroundFoliage() }
  ];
}

function makeMoonriseHills() {
  return canvasTexture(W, H, (ctx) => {
    const rng = mulberry32(101);
    ctx.clearRect(0, 0, W, H);

    const moonX = 1160;
    const moonY = 172;
    const halo = ctx.createRadialGradient(moonX, moonY, 30, moonX, moonY, 300);
    halo.addColorStop(0, 'rgba(255,232,170,0.42)');
    halo.addColorStop(0.4, 'rgba(255,214,130,0.16)');
    halo.addColorStop(1, 'rgba(255,214,130,0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(moonX, moonY, 300, 0, TAU);
    ctx.fill();

    for (let i = 0; i < 26; i++) {
      const sx = 90 + rng() * 1420;
      const sy = 40 + rng() * 310;
      if (Math.hypot(sx - moonX, sy - moonY) < 130) continue;
      star4(ctx, sx, sy, 4 + rng() * 8, '#ffe6a6', 0.5 + rng() * 0.45);
    }
    for (let i = 0; i < 38; i++) {
      ctx.fillStyle = `rgba(255,236,186,${0.3 + rng() * 0.5})`;
      ctx.beginPath();
      ctx.arc(60 + rng() * 1480, 40 + rng() * 360, 1.4 + rng() * 2.2, 0, TAU);
      ctx.fill();
    }

    const mg = ctx.createRadialGradient(moonX - 26, moonY - 30, 8, moonX, moonY, 94);
    mg.addColorStop(0, '#fff7d6');
    mg.addColorStop(0.55, '#f5dd9f');
    mg.addColorStop(1, '#d3a55c');
    ctx.beginPath();
    ctx.arc(moonX, moonY, 88, 0, TAU);
    ctx.fillStyle = mg;
    ctx.fill();
    ctx.strokeStyle = '#7b562d';
    ctx.lineWidth = 6;
    ctx.stroke();

    const craters = [
      [-30, -26, 18], [22, -38, 11], [36, 18, 22], [-18, 36, 13], [-48, 14, 9], [4, 2, 8]
    ];
    for (const [dx, dy, r] of craters) {
      ctx.fillStyle = 'rgba(155,112,58,0.3)';
      ctx.beginPath();
      ctx.arc(moonX + dx, moonY + dy, r, 0, TAU);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,247,215,0.25)';
      ctx.beginPath();
      ctx.arc(moonX + dx - r * 0.25, moonY + dy - r * 0.25, r * 0.55, 0, TAU);
      ctx.fill();
    }

    ctx.fillStyle = 'rgba(255,246,215,0.22)';
    ctx.beginPath();
    ctx.ellipse(moonX - 112, moonY + 70, 132, 18, -0.12, 0, TAU);
    ctx.fill();

    const hillBack = ctx.createLinearGradient(0, 360, 0, 660);
    hillBack.addColorStop(0, '#3d7080');
    hillBack.addColorStop(1, '#274d5e');
    ctx.beginPath();
    ctx.moveTo(0, 500);
    ctx.bezierCurveTo(170, 420, 300, 430, 460, 474);
    ctx.bezierCurveTo(610, 510, 760, 388, 940, 414);
    ctx.bezierCurveTo(1110, 438, 1270, 478, 1430, 420);
    ctx.bezierCurveTo(1510, 392, 1570, 408, 1600, 424);
    ctx.lineTo(1600, 660);
    ctx.lineTo(0, 660);
    ctx.closePath();
    ctx.fillStyle = hillBack;
    ctx.fill();
    ctx.strokeStyle = '#1a3543';
    ctx.lineWidth = 6;
    ctx.stroke();

    ctx.strokeStyle = 'rgba(142,204,208,0.35)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(0, 500);
    ctx.bezierCurveTo(170, 420, 300, 430, 460, 474);
    ctx.bezierCurveTo(610, 510, 760, 388, 940, 414);
    ctx.stroke();

    ctx.fillStyle = '#234554';
    for (const [tx, ty, th] of [[118, 462, 42], [154, 454, 52], [188, 462, 38], [1402, 434, 50], [1438, 428, 42], [1312, 450, 36], [742, 442, 34], [774, 438, 42]]) {
      ctx.beginPath();
      ctx.moveTo(tx, ty - th);
      ctx.lineTo(tx + th * 0.36, ty);
      ctx.lineTo(tx - th * 0.36, ty);
      ctx.closePath();
      ctx.fill();
    }

    const hillMid = ctx.createLinearGradient(0, 470, 0, 660);
    hillMid.addColorStop(0, '#2d5a63');
    hillMid.addColorStop(1, '#1b3c47');
    ctx.beginPath();
    ctx.moveTo(0, 560);
    ctx.bezierCurveTo(180, 505, 360, 512, 520, 550);
    ctx.bezierCurveTo(710, 594, 870, 506, 1060, 512);
    ctx.bezierCurveTo(1230, 518, 1400, 576, 1600, 530);
    ctx.lineTo(1600, 660);
    ctx.lineTo(0, 660);
    ctx.closePath();
    ctx.fillStyle = hillMid;
    ctx.fill();
    ctx.strokeStyle = '#122d36';
    ctx.lineWidth = 6;
    ctx.stroke();

    const hillFront = ctx.createLinearGradient(0, 560, 0, 660);
    hillFront.addColorStop(0, '#1f4144');
    hillFront.addColorStop(1, '#122a31');
    ctx.beginPath();
    ctx.moveTo(0, 618);
    ctx.bezierCurveTo(200, 580, 400, 612, 620, 624);
    ctx.bezierCurveTo(850, 636, 1040, 586, 1260, 600);
    ctx.bezierCurveTo(1420, 610, 1530, 602, 1600, 584);
    ctx.lineTo(1600, 660);
    ctx.lineTo(0, 660);
    ctx.closePath();
    ctx.fillStyle = hillFront;
    ctx.fill();
    ctx.strokeStyle = '#0d2027';
    ctx.lineWidth = 6;
    ctx.stroke();

    ctx.strokeStyle = 'rgba(255,214,140,0.2)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(1060, 512);
    ctx.bezierCurveTo(1230, 518, 1400, 576, 1600, 530);
    ctx.stroke();

    paper(ctx, rng);
  });
}

function makeCastle() {
  return canvasTexture(W, H, (ctx) => {
    const rng = mulberry32(202);
    ctx.clearRect(0, 0, W, H);

    ctx.fillStyle = '#1b3a3d';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(0, 632);
    ctx.bezierCurveTo(260, 590, 480, 612, 760, 610);
    ctx.lineTo(1600, 610);
    ctx.lineTo(1600, 660);
    ctx.lineTo(0, 660);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    const rock = ctx.createLinearGradient(800, 360, 1500, 660);
    rock.addColorStop(0, '#5e6f80');
    rock.addColorStop(0.5, '#3d4c61');
    rock.addColorStop(1, '#222d42');
    ctx.beginPath();
    ctx.moveTo(760, 660);
    ctx.lineTo(820, 574);
    ctx.lineTo(888, 560);
    ctx.lineTo(930, 478);
    ctx.lineTo(1004, 458);
    ctx.lineTo(1050, 406);
    ctx.lineTo(1150, 392);
    ctx.lineTo(1238, 410);
    ctx.lineTo(1300, 438);
    ctx.lineTo(1388, 452);
    ctx.lineTo(1430, 520);
    ctx.lineTo(1516, 554);
    ctx.lineTo(1600, 660);
    ctx.closePath();
    ctx.fillStyle = rock;
    ctx.fill();
    ctx.strokeStyle = '#162034';
    ctx.lineWidth = 6;
    ctx.stroke();

    ctx.save();
    ctx.globalAlpha = 0.34;
    ctx.strokeStyle = '#b8c8d8';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(1050, 406);
    ctx.lineTo(1010, 500);
    ctx.lineTo(1070, 548);
    ctx.moveTo(1238, 410);
    ctx.lineTo(1262, 500);
    ctx.lineTo(1218, 590);
    ctx.moveTo(1388, 452);
    ctx.lineTo(1352, 540);
    ctx.stroke();
    ctx.restore();

    const stone = '#6f7d95';
    const stoneDark = '#4a5772';
    const roof = '#87384f';
    const glow = '#ffd36b';
    const wall = (x, y, w, h, fill = stone) => {
      const g = ctx.createLinearGradient(x, y, x + w, y + h);
      g.addColorStop(0, mixHex(fill, '#eef2ff', 0.2));
      g.addColorStop(0.5, fill);
      g.addColorStop(1, stoneDark);
      ctx.fillStyle = g;
      ctx.strokeStyle = '#1a2138';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.rect(x, y, w, h);
      ctx.fill();
      ctx.stroke();
    };
    const crenels = (x, y, w, n = 4) => {
      const cw = w / (n * 2 - 1);
      for (let i = 0; i < n; i++) {
        ctx.fillStyle = stone;
        ctx.strokeStyle = '#1a2138';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.rect(x + i * cw * 2, y - 20, cw, 24);
        ctx.fill();
        ctx.stroke();
      }
    };
    const roofCone = (cx, baseY, halfW, h) => {
      const g = ctx.createLinearGradient(cx - halfW, baseY - h, cx + halfW, baseY);
      g.addColorStop(0, mixHex(roof, '#ffd6c2', 0.28));
      g.addColorStop(0.55, roof);
      g.addColorStop(1, '#4a1a2b');
      ctx.beginPath();
      ctx.moveTo(cx - halfW, baseY);
      ctx.quadraticCurveTo(cx - halfW * 0.2, baseY - h * 0.5, cx, baseY - h);
      ctx.quadraticCurveTo(cx + halfW * 0.2, baseY - h * 0.5, cx + halfW, baseY);
      ctx.closePath();
      ctx.fillStyle = g;
      ctx.fill();
      ctx.strokeStyle = '#1a1426';
      ctx.lineWidth = 6;
      ctx.stroke();
      ctx.strokeStyle = '#f2c14e';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(cx, baseY - h);
      ctx.lineTo(cx, baseY - h - 34);
      ctx.stroke();
      ctx.fillStyle = '#e85d5d';
      ctx.beginPath();
      ctx.moveTo(cx, baseY - h - 34);
      ctx.lineTo(cx + 34, baseY - h - 24);
      ctx.lineTo(cx, baseY - h - 12);
      ctx.closePath();
      ctx.fill();
    };
    const windowGlow = (x, y, w, h) => {
      ctx.save();
      ctx.shadowColor = glow;
      ctx.shadowBlur = 22;
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.moveTo(x, y + h);
      ctx.lineTo(x, y + w * 0.5);
      ctx.quadraticCurveTo(x + w / 2, y - w * 0.25, x + w, y + w * 0.5);
      ctx.lineTo(x + w, y + h);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
      ctx.strokeStyle = '#1a2138';
      ctx.lineWidth = 4;
      ctx.stroke();
    };

    wall(900, 428, 210, 190, '#63728b');
    crenels(900, 428, 210, 4);
    wall(1150, 400, 260, 230, '#6d7c95');
    crenels(1150, 400, 260, 5);

    wall(974, 260, 78, 190, '#78869f');
    crenels(974, 260, 78, 2);
    roofCone(1013, 246, 62, 138);
    windowGlow(1002, 320, 22, 38);

    wall(1192, 214, 98, 210, '#7b89a2');
    crenels(1192, 214, 98, 2);
    roofCone(1241, 198, 78, 162);
    windowGlow(1228, 286, 24, 42);
    windowGlow(1228, 350, 24, 36);

    wall(1352, 338, 70, 140, '#6b7992');
    crenels(1352, 338, 70, 2);
    roofCone(1387, 326, 54, 112);
    windowGlow(1376, 380, 20, 34);

    wall(1102, 372, 56, 92, '#5e6c86');
    roofCone(1130, 364, 42, 88);

    windowGlow(1130, 452, 26, 44);
    windowGlow(1196, 468, 24, 40);
    windowGlow(1300, 476, 24, 40);
    windowGlow(936, 482, 22, 36);

    ctx.fillStyle = '#2d3a55';
    ctx.beginPath();
    ctx.moveTo(1150, 630);
    ctx.lineTo(1150, 566);
    ctx.quadraticCurveTo(1184, 526, 1218, 566);
    ctx.lineTo(1218, 630);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#141c31';
    ctx.lineWidth = 6;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,206,110,0.75)';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(1184, 546);
    ctx.lineTo(1184, 630);
    ctx.stroke();

    ctx.fillStyle = '#1b3a3d';
    ctx.strokeStyle = '#0d2327';
    ctx.lineWidth = 4;
    for (const [bx, by, bw, bh] of [[822, 620, 74, 44], [1430, 632, 90, 34], [1548, 624, 52, 40], [720, 632, 64, 30]]) {
      ctx.beginPath();
      ctx.ellipse(bx, by, bw, bh, 0, 0, TAU);
      ctx.fill();
      ctx.stroke();
    }

    paper(ctx, rng);
  });
}

function makePineForest() {
  return canvasTexture(W, H, (ctx) => {
    const rng = mulberry32(303);
    ctx.clearRect(0, 0, W, H);

    ctx.fillStyle = '#0f2e2d';
    ctx.strokeStyle = '#091c1d';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(0, 630);
    ctx.bezierCurveTo(260, 600, 540, 626, 800, 618);
    ctx.bezierCurveTo(1100, 608, 1360, 626, 1600, 600);
    ctx.lineTo(1600, 660);
    ctx.lineTo(0, 660);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    const far = ['#2c6a5e', '#245a52', '#1b4744'];
    const farTrees = [[90, 610, 330, 200], [330, 618, 300, 180], [560, 610, 350, 210], [790, 618, 300, 180], [1030, 610, 330, 200], [1260, 618, 310, 190], [1490, 610, 350, 210]];
    for (const [x, by, h, w] of farTrees) drawPine(ctx, x, by, h, w, far, rng, '#123231', 3.5);

    const mid = ['#15493f', '#1d5a4b', '#2f7a5f'];
    const frontTrees = [[30, 640, 560, 300], [240, 644, 490, 270], [430, 640, 590, 310], [640, 646, 430, 240], [980, 642, 540, 300], [1180, 646, 610, 320], [1390, 642, 520, 280], [1580, 646, 570, 290]];
    for (const [x, by, h, w] of frontTrees) drawPine(ctx, x, by, h, w, mid, rng, '#0c2625', 5);

    ctx.fillStyle = '#143d36';
    ctx.strokeStyle = '#0b2321';
    ctx.lineWidth = 4;
    for (let i = 0; i < 14; i++) {
      const x = 40 + i * 118 + rng() * 40;
      const y = 624 + rng() * 18;
      const s = 30 + rng() * 26;
      ctx.beginPath();
      ctx.moveTo(x - s, y);
      ctx.quadraticCurveTo(x - s * 0.6, y - s * 0.7, x - s * 1.2, y - s * 1.2);
      ctx.quadraticCurveTo(x - s * 0.2, y - s * 0.6, x, y - s * 0.9);
      ctx.quadraticCurveTo(x + s * 0.2, y - s * 0.6, x + s * 1.2, y - s * 1.2);
      ctx.quadraticCurveTo(x + s * 0.6, y - s * 0.7, x + s, y);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    for (let i = 0; i < 8; i++) {
      ctx.fillStyle = `rgba(255,214,140,${0.25 + rng() * 0.35})`;
      ctx.beginPath();
      ctx.arc(120 + rng() * 1360, 300 + rng() * 280, 2 + rng() * 2.5, 0, TAU);
      ctx.fill();
    }

    paper(ctx, rng, ['#fff0c8', '#0a1b18'], 2000);
  });
}

function makeCottages() {
  return canvasTexture(W, H, (ctx) => {
    const rng = mulberry32(404);
    ctx.clearRect(0, 0, W, H);

    ctx.fillStyle = '#8f6a4e';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(0, 628);
    ctx.bezierCurveTo(250, 612, 500, 634, 800, 626);
    ctx.bezierCurveTo(1100, 616, 1360, 632, 1600, 614);
    ctx.lineTo(1600, 660);
    ctx.lineTo(0, 660);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.save();
    ctx.strokeStyle = 'rgba(45,26,20,0.35)';
    ctx.lineWidth = 3;
    for (let i = 0; i < 40; i++) {
      const x = i * 42 + (i % 2) * 14;
      ctx.beginPath();
      ctx.moveTo(x, 632 + (i % 3) * 8);
      ctx.lineTo(x - 26, 660);
      ctx.stroke();
    }
    ctx.restore();

    drawCottage(ctx, { x: 215, baseY: 632, width: 300, wallH: 270, wallColor: '#e7c48d', roofColor: '#a8473d', roofH: 168, doorColor: '#1e6a6c', lean: -6, seed: 41 });
    drawCottage(ctx, { x: 590, baseY: 636, width: 330, wallH: 306, wallColor: '#f0d4a0', roofColor: '#7a3f63', roofH: 186, doorColor: '#9a3d3a', lean: 10, flip: -1, seed: 42 });
    drawCottage(ctx, { x: 980, baseY: 634, width: 290, wallH: 252, wallColor: '#dfb98b', roofColor: '#3f6b78', roofH: 158, doorColor: '#8a4a2e', lean: -4, seed: 43 });
    drawCottage(ctx, { x: 1370, baseY: 638, width: 340, wallH: 300, wallColor: '#eed0a4', roofColor: '#b6533b', roofH: 184, doorColor: '#245f66', lean: 8, flip: -1, seed: 44 });

    ctx.save();
    ctx.strokeStyle = '#3a251a';
    ctx.lineWidth = 8;
    ctx.lineCap = 'round';
    for (const [x0, x1] of [[396, 420], [770, 802], [1142, 1180]]) {
      ctx.beginPath();
      ctx.moveTo(x0, 620);
      ctx.lineTo(x0, 566);
      ctx.moveTo(x1, 620);
      ctx.lineTo(x1, 566);
      ctx.moveTo(x0 - 8, 574);
      ctx.lineTo(x1 + 8, 574);
      ctx.moveTo(x0 - 8, 596);
      ctx.lineTo(x1 + 8, 596);
      ctx.stroke();
    }
    ctx.restore();

    for (const [bx, by, r] of [[28, 628, 46], [398, 634, 38], [792, 632, 42], [1156, 634, 38], [1568, 628, 52]]) {
      ctx.fillStyle = '#245a45';
      ctx.strokeStyle = '#122e28';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.ellipse(bx, by, r, r * 0.72, 0, 0, TAU);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#3c7b56';
      ctx.beginPath();
      ctx.ellipse(bx - r * 0.25, by - r * 0.25, r * 0.5, r * 0.34, -0.2, 0, TAU);
      ctx.fill();
    }

    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = `rgba(255,213,120,${0.4 + rng() * 0.3})`;
      ctx.beginPath();
      ctx.arc(80 + rng() * 1440, 500 + rng() * 120, 2 + rng() * 2.4, 0, TAU);
      ctx.fill();
    }

    paper(ctx, rng);
  });
}

function makeArbour() {
  return canvasTexture(W, H, (ctx) => {
    const rng = mulberry32(505);
    ctx.clearRect(0, 0, W, H);

    const hedge = (x0, x1, baseTop, amp, fill, stroke, seed) => {
      const rr = mulberry32(seed);
      const g = ctx.createLinearGradient(0, baseTop - 80, 0, 660);
      g.addColorStop(0, mixHex(fill, '#c8e08c', 0.3));
      g.addColorStop(0.4, fill);
      g.addColorStop(1, mixHex(fill, '#0e2b24', 0.55));
      ctx.beginPath();
      ctx.moveTo(x0, 660);
      ctx.lineTo(x0, baseTop);
      const step = 70;
      for (let x = x0; x <= x1; x += step) {
        const t = (x - x0) / (x1 - x0);
        const yy = baseTop + Math.sin(t * Math.PI) * -amp + Math.sin(t * 17 + seed) * 12;
        ctx.quadraticCurveTo(x + step * 0.25, yy - 34 - rr() * 16, x + step * 0.5, yy - 14);
        ctx.quadraticCurveTo(x + step * 0.8, yy + 8, x + step, baseTop + Math.sin(((x + step - x0) / (x1 - x0)) * Math.PI) * -amp + Math.sin(((x + step - x0) / (x1 - x0)) * 17 + seed) * 12);
      }
      ctx.lineTo(x1, 660);
      ctx.closePath();
      ctx.fillStyle = g;
      ctx.fill();
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 6;
      ctx.stroke();

      ctx.save();
      ctx.globalAlpha = 0.28;
      ctx.strokeStyle = '#d5eb9d';
      ctx.lineWidth = 4;
      for (let i = 0; i < 40; i++) {
        const x = x0 + rr() * (x1 - x0);
        const y = baseTop + rr() * 130;
        ctx.beginPath();
        ctx.arc(x, y, 8 + rr() * 12, Math.PI * 1.05, Math.PI * 1.75);
        ctx.stroke();
      }
      ctx.restore();
    };

    hedge(0, 470, 502, 34, '#1f5a43', '#0c2b23', 51);
    hedge(1130, 1600, 502, 34, '#1f5a43', '#0c2b23', 52);

    const archGrad = ctx.createLinearGradient(560, 100, 1040, 660);
    archGrad.addColorStop(0, '#3d8058');
    archGrad.addColorStop(0.5, '#236044');
    archGrad.addColorStop(1, '#123c30');
    ctx.strokeStyle = '#0b2821';
    ctx.lineWidth = 112;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(650, 656);
    ctx.lineTo(650, 392);
    ctx.bezierCurveTo(650, 244, 720, 150, 800, 150);
    ctx.bezierCurveTo(880, 150, 950, 244, 950, 392);
    ctx.lineTo(950, 656);
    ctx.stroke();
    ctx.strokeStyle = archGrad;
    ctx.lineWidth = 98;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(206,235,150,0.34)';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(606, 640);
    ctx.lineTo(606, 392);
    ctx.bezierCurveTo(606, 230, 688, 108, 800, 108);
    ctx.bezierCurveTo(912, 108, 994, 230, 994, 392);
    ctx.lineTo(994, 640);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(12,42,34,0.5)';
    ctx.lineWidth = 5;
    for (let i = 0; i < 20; i++) {
      const y = 180 + i * 24;
      ctx.beginPath();
      ctx.moveTo(602, y + 20);
      ctx.quadraticCurveTo(650, y - 20, 696, y + 14);
      ctx.moveTo(904, y + 14);
      ctx.quadraticCurveTo(950, y - 20, 998, y + 20);
      ctx.stroke();
    }

    for (let i = 0; i < 34; i++) {
      const t = rng();
      const side = rng() < 0.5 ? -1 : 1;
      let x;
      let y;
      if (i < 20) {
        const a = Math.PI + (i / 20) * Math.PI;
        x = 800 + Math.cos(a) * 124 + (rng() - 0.5) * 34;
        y = 392 + Math.sin(a) * 268 + (rng() - 0.5) * 34;
        if (y > 392) { x = 800 + side * (130 + rng() * 10); y = 400 + rng() * 230; }
      } else {
        x = side < 0 ? 80 + rng() * 360 : 1170 + rng() * 360;
        y = 500 + rng() * 100;
      }
      leaf(ctx, x, y, 36 + rng() * 26, 15 + rng() * 8, rng() * TAU, i % 3 === 0 ? '#5b9a66' : '#3e8058', '#9bc980', '#14382d', 2.5);
    }

    const roseCols = ['#e4586d', '#f08b9a', '#f7d6a0', '#c53d5a', '#ffb3a0'];
    for (let i = 0; i < 28; i++) {
      let x;
      let y;
      if (i < 16) {
        const a = Math.PI + (i / 15) * Math.PI;
        x = 800 + Math.cos(a) * 128 + (rng() - 0.5) * 22;
        y = 392 + Math.sin(a) * 270 + (rng() - 0.5) * 20;
      } else if (i < 22) {
        x = 800 + (rng() < 0.5 ? -1 : 1) * (128 + (rng() - 0.5) * 20);
        y = 410 + rng() * 230;
      } else {
        x = (rng() < 0.5 ? 40 + rng() * 380 : 1180 + rng() * 380);
        y = 500 + rng() * 100;
      }
      drawRose(ctx, x, y, 15 + rng() * 10, roseCols[i % roseCols.length], rng);
    }

    for (const [x, y, r] of [[800, 150, 0], [650, 392, 0], [950, 392, 0]]) {
      if (!r) continue;
    }

    for (let i = 0; i < 9; i++) {
      const x = 720 + rng() * 160;
      const len = 50 + rng() * 70;
      ctx.strokeStyle = '#2e6a4a';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(x, 150);
      ctx.quadraticCurveTo(x + 12, 150 + len * 0.5, x - 8 + rng() * 16, 150 + len);
      ctx.stroke();
      leaf(ctx, x - 4, 150 + len, 22, 9, 1.4, '#4d8e5e', '#95c67b', null, 2);
    }

    ctx.fillStyle = '#173f33';
    ctx.strokeStyle = '#0b2821';
    ctx.lineWidth = 5;
    for (const [x, w, h] of [[180, 150, 190], [1420, 160, 180], [410, 100, 120], [1200, 96, 126]]) {
      ctx.beginPath();
      ctx.ellipse(x, 520 - h * 0.2, w / 2, h / 2, 0, 0, TAU);
      ctx.fill();
      ctx.stroke();
    }

    paper(ctx, rng, ['#e9f7c9', '#0b211c'], 1700);
  });
}

function makeWildflowers() {
  return canvasTexture(W, H, (ctx) => {
    const rng = mulberry32(606);
    ctx.clearRect(0, 0, W, H);

    const bank = ctx.createLinearGradient(0, 480, 0, 660);
    bank.addColorStop(0, '#4e8d58');
    bank.addColorStop(0.35, '#34724b');
    bank.addColorStop(1, '#183f32');
    ctx.beginPath();
    ctx.moveTo(0, 552);
    ctx.bezierCurveTo(160, 512, 330, 538, 520, 560);
    ctx.bezierCurveTo(720, 582, 860, 524, 1080, 540);
    ctx.bezierCurveTo(1280, 554, 1460, 520, 1600, 536);
    ctx.lineTo(1600, 660);
    ctx.lineTo(0, 660);
    ctx.closePath();
    ctx.fillStyle = bank;
    ctx.fill();
    ctx.strokeStyle = '#102f29';
    ctx.lineWidth = 6;
    ctx.stroke();

    ctx.save();
    ctx.lineCap = 'round';
    for (let i = 0; i < 130; i++) {
      const x = 20 + rng() * 1560;
      const baseY = 560 + rng() * 80;
      const len = 26 + rng() * 52;
      const lean = (rng() - 0.5) * 44;
      ctx.strokeStyle = rng() < 0.5 ? 'rgba(126,180,104,0.5)' : 'rgba(28,84,57,0.7)';
      ctx.lineWidth = 2.5 + rng() * 3;
      ctx.beginPath();
      ctx.moveTo(x, baseY);
      ctx.quadraticCurveTo(x + lean * 0.3, baseY - len * 0.5, x + lean, baseY - len);
      ctx.stroke();
    }
    ctx.restore();

    const flowers = [
      [120, 650, 290, -30, '#ef6f5e', '#3b2320', 34, 4, 'poppy'],
      [260, 640, 210, 24, '#fff0cf', '#e8a73c', 28, 8, 'daisy'],
      [360, 648, 330, -14, '#f2c14e', '#7c4a20', 30, 8, 'daisy'],
      [470, 650, 170, 34, '#f4a7b9', '#f6d575', 26, 7, 'daisy'],
      [90, 654, 160, 20, '#b58ad8', '#f7e2a0', 22, 6, 'daisy'],
      [590, 648, 230, -22, '#ef6f5e', '#3b2320', 30, 4, 'poppy'],
      [660, 652, 130, 16, '#fff0cf', '#e8a73c', 22, 8, 'daisy'],
      [1030, 648, 220, 26, '#f2c14e', '#7c4a20', 28, 8, 'daisy'],
      [1130, 646, 310, 16, '#ef6f5e', '#3b2320', 36, 4, 'poppy'],
      [1260, 650, 200, -24, '#b58ad8', '#f7e2a0', 24, 6, 'daisy'],
      [1370, 646, 330, 18, '#fff0cf', '#e8a73c', 32, 8, 'daisy'],
      [1480, 652, 250, -16, '#ef6f5e', '#3b2320', 32, 4, 'poppy'],
      [1560, 650, 180, 12, '#f4a7b9', '#f6d575', 24, 7, 'daisy'],
      [210, 650, 120, -12, '#f4a7b9', '#f6d575', 22, 7, 'daisy'],
      [760, 650, 115, -10, '#b58ad8', '#f7e2a0', 20, 6, 'daisy'],
      [910, 650, 140, 12, '#fff0cf', '#e8a73c', 24, 8, 'daisy']
    ];
    for (const f of flowers) drawFlower(ctx, f[0], f[1], f[2], f[3], f[4], f[5], f[6], f[7], f[8]);

    for (let i = 0; i < 22; i++) {
      const x = 40 + rng() * 1520;
      const y = 600 + rng() * 44;
      leaf(ctx, x, y, 40 + rng() * 36, 13 + rng() * 9, -1.1 + rng() * 0.6, i % 2 ? '#3d8055' : '#549460', '#8cc27a', '#153b2f', 2.5);
    }

    paper(ctx, rng, ['#f2ffd4', '#0e2a22'], 1700);
  });
}

function makeForegroundFoliage() {
  return canvasTexture(W, H, (ctx) => {
    const rng = mulberry32(707);
    ctx.clearRect(0, 0, W, H);

    const greens = ['#0f3a36', '#164c42', '#1f6250', '#2a7a5b', '#3d9166'];
    const rim = 'rgba(196,226,150,0.45)';

    const branch = (x0, y0, x1, y1, w, curve = 0) => {
      ctx.strokeStyle = '#1a2b25';
      ctx.lineWidth = w;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.quadraticCurveTo((x0 + x1) / 2 + curve, (y0 + y1) / 2 - 30, x1, y1);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(120,150,100,0.24)';
      ctx.lineWidth = w * 0.28;
      ctx.beginPath();
      ctx.moveTo(x0, y0 - w * 0.16);
      ctx.quadraticCurveTo((x0 + x1) / 2 + curve, (y0 + y1) / 2 - 30 - w * 0.16, x1, y1 - w * 0.16);
      ctx.stroke();
    };

    branch(-20, 70, 430, 130, 34, 30);
    branch(430, 130, 560, 60, 20, 20);
    branch(200, 100, 300, 260, 16, 20);
    branch(1620, 70, 1180, 110, 34, -20);
    branch(1180, 110, 1040, 52, 20, -20);
    branch(1420, 92, 1340, 250, 16, -16);

    const leafCluster = (cx, cy, count, spread, baseLen, baseAngle, fan) => {
      for (let i = 0; i < count; i++) {
        const a = baseAngle + (rng() - 0.5) * fan;
        const x = cx + (rng() - 0.5) * spread;
        const y = cy + (rng() - 0.5) * spread;
        const len = baseLen * (0.65 + rng() * 0.6);
        const wdt = len * (0.26 + rng() * 0.12);
        const col = greens[Math.floor(rng() * greens.length)];
        leaf(ctx, x, y, len, wdt, a, col, rim, '#081d1b', 4);
      }
    };

    leafCluster(80, 70, 16, 150, 150, 0.5, 2.4);
    leafCluster(330, 108, 13, 120, 125, 0.25, 2.2);
    leafCluster(520, 82, 9, 80, 105, 0.8, 1.8);
    leafCluster(300, 250, 8, 70, 90, 1.25, 1.4);
    leafCluster(1530, 70, 16, 150, 150, 2.55, 2.4);
    leafCluster(1280, 104, 13, 120, 128, 2.75, 2.2);
    leafCluster(1080, 74, 9, 80, 102, 2.25, 1.8);
    leafCluster(1320, 248, 8, 70, 92, 1.9, 1.4);

    ctx.fillStyle = '#123c35';
    ctx.strokeStyle = '#081f1d';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(0, 660);
    ctx.lineTo(0, 606);
    ctx.bezierCurveTo(180, 570, 360, 618, 560, 620);
    ctx.bezierCurveTo(760, 622, 900, 590, 1080, 612);
    ctx.bezierCurveTo(1280, 636, 1440, 580, 1600, 596);
    ctx.lineTo(1600, 660);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    const bottomLeaves = [
      [60, 640, 170, 0.55, -0.75], [150, 648, 150, 0.62, -0.35], [260, 642, 130, 0.55, -1.05],
      [1450, 646, 170, 0.58, Math.PI + 0.75], [1540, 640, 160, 0.6, Math.PI + 0.35], [1350, 644, 135, 0.56, Math.PI + 1.05],
      [600, 648, 115, 0.5, -0.95], [720, 650, 90, 0.48, -1.2], [900, 648, 100, 0.48, Math.PI + 1.1],
      [1010, 650, 110, 0.5, Math.PI + 0.9], [400, 650, 105, 0.5, -0.6], [1210, 648, 110, 0.5, Math.PI + 0.55]
    ];
    for (const [x, y, len, ratio, ang] of bottomLeaves) {
      const col = greens[Math.floor(rng() * greens.length)];
      leaf(ctx, x, y, len, len * ratio * 0.62, ang, col, rim, '#081d1b', 5);
    }

    for (let i = 0; i < 14; i++) {
      const side = i % 2 === 0 ? 1 : -1;
      const x = side > 0 ? 80 + rng() * 420 : 1100 + rng() * 420;
      const y = 150 + rng() * 80;
      const len = 80 + rng() * 110;
      ctx.strokeStyle = '#1c4a3c';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + (rng() - 0.5) * 40, y + len * 0.5, x + (rng() - 0.5) * 50, y + len);
      ctx.stroke();
      leaf(ctx, x - 6, y + len, 26, 10, 1.5, greens[2], rim, null, 2);
      leaf(ctx, x + 6, y + len * 0.72, 24, 9, 1.9, greens[3], rim, null, 2);
    }

    for (let i = 0; i < 10; i++) {
      const x = 100 + rng() * 1400;
      const y = 210 + rng() * 340;
      ctx.save();
      ctx.shadowColor = '#ffe38a';
      ctx.shadowBlur = 24;
      ctx.fillStyle = 'rgba(255,231,150,0.9)';
      ctx.beginPath();
      ctx.arc(x, y, 3.2 + rng() * 2.8, 0, TAU);
      ctx.fill();
      ctx.restore();
    }

    paper(ctx, rng, ['#dcf5bc', '#061614'], 1600);
  });
}
