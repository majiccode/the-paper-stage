import { hexA, mulberry32, TAU } from '../core/math.js';
import { canvasTexture, roundRectPath, speckle, strokeFill } from '../scene/textureUtils.js';
import { makeStarWarsTextures } from './starwars/index.js';
import { makeAmyTextures } from './amy.js';
import { makeSoulMusicianTextures } from './soulband.js';
import { makeSoulDancerTextures } from './souldancers.js';
import { makeEltonJohnTextures } from './rocketman/eltonjohn.js';
import { makeMuppetTextures } from './muppets/index.js';
import { makeJackoTextures } from './jacko.js';
import { makeMonaLisaTexture } from './monalisa.js';

const INK = '#32201a';

function outline(ctx, lw = 6, color = INK) {
  ctx.strokeStyle = color;
  ctx.lineWidth = lw;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.stroke();
}

function brad(ctx, x, y, r = 7) {
  const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.35, 1, x, y, r);
  g.addColorStop(0, '#ffe6a6');
  g.addColorStop(0.55, '#c8953f');
  g.addColorStop(1, '#6e471c');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = 'rgba(45,26,12,0.8)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = 'rgba(40,22,10,0.55)';
  ctx.beginPath();
  ctx.arc(x, y, r * 0.28, 0, TAU);
  ctx.fill();
}

function grain(ctx, w, h, seed, colors = ['#fff2d2', '#2a1710']) {
  speckle(ctx, w, h, Math.round((w * h) / 650), colors, mulberry32(seed), 0.5, 2.1, 0.07);
}

function makeHead() {
  return canvasTexture(256, 256, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    const rng = mulberry32(1101);

    const neckG = ctx.createLinearGradient(0, 186, 0, 252);
    neckG.addColorStop(0, '#c98d60');
    neckG.addColorStop(1, '#e4b183');
    ctx.beginPath();
    roundRectPath(ctx, 106, 180, 44, 72, 18);
    ctx.fillStyle = neckG;
    ctx.fill();
    outline(ctx, 6);
    ctx.strokeStyle = 'rgba(90,50,28,0.35)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(112, 200);
    ctx.quadraticCurveTo(128, 208, 146, 198);
    ctx.stroke();

    const capG = ctx.createLinearGradient(50, 20, 210, 110);
    capG.addColorStop(0, '#4a9b73');
    capG.addColorStop(0.55, '#2f7a58');
    capG.addColorStop(1, '#1c4d3e');
    ctx.beginPath();
    ctx.moveTo(52, 92);
    ctx.bezierCurveTo(58, 54, 132, 8, 196, 14);
    ctx.bezierCurveTo(212, 16, 220, 28, 212, 44);
    ctx.bezierCurveTo(202, 66, 204, 84, 204, 100);
    ctx.closePath();
    ctx.fillStyle = capG;
    ctx.fill();
    outline(ctx, 7);

    ctx.save();
    ctx.strokeStyle = '#d94a55';
    ctx.lineWidth = 8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(206, 30);
    ctx.quadraticCurveTo(232, 6, 244, 36);
    ctx.stroke();
    ctx.strokeStyle = '#f08a8a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(212, 28);
    ctx.quadraticCurveTo(232, 12, 241, 32);
    ctx.stroke();
    ctx.restore();

    ctx.beginPath();
    ctx.ellipse(128, 122, 86, 88, 0, 0, TAU);
    ctx.fillStyle = '#7c4229';
    ctx.fill();
    outline(ctx, 6);

    for (const ex of [44, 212]) {
      const eg = ctx.createRadialGradient(ex - 4, 118, 2, ex, 126, 20);
      eg.addColorStop(0, '#f6d1a9');
      eg.addColorStop(1, '#cf9163');
      ctx.beginPath();
      ctx.ellipse(ex, 128, 18, 23, 0, 0, TAU);
      ctx.fillStyle = eg;
      ctx.fill();
      outline(ctx, 6);
      ctx.strokeStyle = 'rgba(110,62,36,0.55)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(ex + (ex < 128 ? 2 : -2), 130, 9, -1.1, 1.1);
      ctx.stroke();
    }

    const faceG = ctx.createRadialGradient(102, 92, 12, 128, 132, 106);
    faceG.addColorStop(0, '#fbe0bb');
    faceG.addColorStop(0.55, '#efbf90');
    faceG.addColorStop(1, '#cb8a5c');
    ctx.beginPath();
    ctx.ellipse(128, 126, 80, 88, 0, 0, TAU);
    ctx.fillStyle = faceG;
    ctx.fill();
    outline(ctx, 7);

    ctx.beginPath();
    ctx.moveTo(52, 108);
    ctx.bezierCurveTo(56, 78, 78, 62, 100, 58);
    ctx.bezierCurveTo(108, 82, 118, 88, 132, 86);
    ctx.bezierCurveTo(142, 70, 160, 62, 180, 68);
    ctx.bezierCurveTo(194, 74, 202, 88, 204, 108);
    ctx.bezierCurveTo(192, 86, 172, 80, 158, 92);
    ctx.bezierCurveTo(144, 104, 124, 100, 112, 88);
    ctx.bezierCurveTo(94, 96, 70, 94, 52, 108);
    ctx.closePath();
    ctx.fillStyle = '#7f4329';
    ctx.fill();
    outline(ctx, 5);

    ctx.save();
    ctx.strokeStyle = 'rgba(255,190,130,0.35)';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(76, 76);
    ctx.quadraticCurveTo(102, 58, 128, 54);
    ctx.moveTo(146, 58);
    ctx.quadraticCurveTo(172, 62, 190, 78);
    ctx.stroke();
    ctx.restore();

    const bandG = ctx.createLinearGradient(0, 64, 0, 96);
    bandG.addColorStop(0, '#ffe08a');
    bandG.addColorStop(0.5, '#f2c14e');
    bandG.addColorStop(1, '#b37f2c');
    ctx.beginPath();
    ctx.moveTo(52, 76);
    ctx.quadraticCurveTo(128, 48, 204, 76);
    ctx.lineTo(204, 96);
    ctx.quadraticCurveTo(128, 68, 52, 96);
    ctx.closePath();
    ctx.fillStyle = bandG;
    ctx.fill();
    outline(ctx, 5);

    for (const [ex, look] of [[102, 1], [156, 1]]) {
      ctx.beginPath();
      ctx.ellipse(ex, 130, 19, 22, 0, 0, TAU);
      ctx.fillStyle = '#fffaf0';
      ctx.fill();
      outline(ctx, 5);
      ctx.beginPath();
      ctx.arc(ex + look * 4, 132, 10.5, 0, TAU);
      ctx.fillStyle = '#3f6b57';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(ex + look * 4, 132, 5.5, 0, TAU);
      ctx.fillStyle = '#16110f';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(ex + look * 4 - 3.5, 128, 3.2, 0, TAU);
      ctx.fillStyle = 'rgba(255,255,255,0.9)';
      ctx.fill();
    }

    ctx.save();
    ctx.strokeStyle = '#5e2f1c';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(80, 104);
    ctx.quadraticCurveTo(98, 94, 118, 102);
    ctx.moveTo(142, 102);
    ctx.quadraticCurveTo(162, 94, 180, 104);
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = 'rgba(226,104,92,0.38)';
    for (const [cx, cy] of [[84, 162], [174, 162]]) {
      const rg = ctx.createRadialGradient(cx, cy, 1, cx, cy, 22);
      rg.addColorStop(0, 'rgba(228,92,86,0.55)');
      rg.addColorStop(1, 'rgba(228,92,86,0)');
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.arc(cx, cy, 22, 0, TAU);
      ctx.fill();
    }

    ctx.beginPath();
    ctx.ellipse(130, 150, 11, 8, 0.1, 0, TAU);
    ctx.fillStyle = '#d99467';
    ctx.fill();
    outline(ctx, 4);

    ctx.save();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 5.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(104, 170);
    ctx.quadraticCurveTo(130, 192, 158, 168);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,240,220,0.55)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(114, 180);
    ctx.quadraticCurveTo(130, 190, 148, 178);
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = 'rgba(140,76,42,0.55)';
    for (const [fx, fy] of [[82, 156], [92, 166], [166, 164], [178, 156], [70, 146], [190, 146]]) {
      ctx.beginPath();
      ctx.arc(fx, fy, 2.2, 0, TAU);
      ctx.fill();
    }

    grain(ctx, w, h, 11);
  });
}

function makeTorso() {
  return canvasTexture(256, 320, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    const rng = mulberry32(1102);
    const g = ctx.createLinearGradient(42, 30, 214, 302);
    g.addColorStop(0, '#51b6a8');
    g.addColorStop(0.45, '#2f9188');
    g.addColorStop(1, '#1c5f5d');
    ctx.beginPath();
    ctx.moveTo(74, 30);
    ctx.quadraticCurveTo(48, 36, 42, 66);
    ctx.lineTo(60, 110);
    ctx.lineTo(82, 160);
    ctx.lineTo(52, 298);
    ctx.quadraticCurveTo(128, 314, 204, 298);
    ctx.lineTo(174, 160);
    ctx.lineTo(196, 110);
    ctx.lineTo(214, 66);
    ctx.quadraticCurveTo(208, 36, 182, 30);
    ctx.lineTo(156, 58);
    ctx.lineTo(128, 106);
    ctx.lineTo(100, 58);
    ctx.closePath();
    ctx.fillStyle = g;
    ctx.fill();
    outline(ctx, 7);

    ctx.save();
    ctx.globalAlpha = 0.34;
    ctx.fillStyle = '#0c3438';
    ctx.beginPath();
    ctx.moveTo(164, 54);
    ctx.lineTo(196, 110);
    ctx.lineTo(174, 160);
    ctx.lineTo(204, 298);
    ctx.lineTo(174, 302);
    ctx.lineTo(150, 166);
    ctx.lineTo(168, 112);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#b6f0df';
    ctx.beginPath();
    ctx.moveTo(78, 42);
    ctx.quadraticCurveTo(60, 54, 58, 74);
    ctx.lineTo(72, 108);
    ctx.lineTo(90, 154);
    ctx.lineTo(74, 286);
    ctx.lineTo(88, 288);
    ctx.lineTo(104, 158);
    ctx.lineTo(86, 104);
    ctx.lineTo(74, 66);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    ctx.beginPath();
    ctx.moveTo(100, 54);
    ctx.lineTo(128, 106);
    ctx.lineTo(156, 54);
    ctx.lineTo(166, 68);
    ctx.lineTo(128, 134);
    ctx.lineTo(90, 68);
    ctx.closePath();
    ctx.fillStyle = '#f5e7c8';
    ctx.fill();
    outline(ctx, 5);

    ctx.strokeStyle = '#b98a4a';
    ctx.lineWidth = 4;
    for (let i = 0; i < 3; i++) {
      const y = 74 + i * 17;
      const spread = 13 - i * 3;
      ctx.beginPath();
      ctx.moveTo(128 - spread, y);
      ctx.lineTo(128 + spread, y + 8);
      ctx.moveTo(128 + spread, y);
      ctx.lineTo(128 - spread, y + 8);
      ctx.stroke();
    }

    const beltG = ctx.createLinearGradient(0, 170, 0, 200);
    beltG.addColorStop(0, '#6c4026');
    beltG.addColorStop(0.5, '#4d2b19');
    beltG.addColorStop(1, '#321a0f');
    ctx.beginPath();
    ctx.moveTo(86, 170);
    ctx.quadraticCurveTo(128, 182, 170, 170);
    ctx.lineTo(173, 198);
    ctx.quadraticCurveTo(128, 210, 83, 198);
    ctx.closePath();
    ctx.fillStyle = beltG;
    ctx.fill();
    outline(ctx, 5);

    ctx.fillStyle = '#f2c14e';
    roundRectPath(ctx, 110, 178, 36, 30, 6);
    ctx.fill();
    outline(ctx, 5);
    ctx.fillStyle = '#6a431c';
    roundRectPath(ctx, 120, 187, 16, 12, 3);
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(60, 278);
    ctx.quadraticCurveTo(128, 294, 196, 278);
    ctx.lineTo(202, 296);
    ctx.quadraticCurveTo(128, 312, 54, 296);
    ctx.closePath();
    ctx.fillStyle = '#e8b44c';
    ctx.fill();
    outline(ctx, 5);

    ctx.save();
    ctx.strokeStyle = 'rgba(70,36,18,0.55)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(128, 136);
    ctx.lineTo(128, 170);
    ctx.moveTo(128, 208);
    ctx.lineTo(128, 276);
    ctx.stroke();
    ctx.restore();

    for (const [bx, by] of [[128, 226], [128, 246], [128, 264]]) {
      brad(ctx, bx, by, 7);
    }

    ctx.save();
    ctx.fillStyle = 'rgba(245,231,200,0.92)';
    ctx.beginPath();
    ctx.moveTo(170, 232);
    ctx.lineTo(190, 228);
    ctx.lineTo(192, 250);
    ctx.quadraticCurveTo(180, 256, 168, 250);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(50,28,18,0.6)';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.restore();

    grain(ctx, w, h, 12);
  });
}

function makeUpperArm(tone = 1, seed = 1103) {
  return canvasTexture(128, 256, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    const c1 = tone > 1 ? '#59bdb0' : '#3fa196';
    const c2 = tone > 1 ? '#2f8b84' : '#236f6d';
    const g = ctx.createLinearGradient(18, 0, 110, 0);
    g.addColorStop(0, c1);
    g.addColorStop(0.55, c2);
    g.addColorStop(1, '#174c4d');

    ctx.beginPath();
    ctx.moveTo(34, 52);
    ctx.quadraticCurveTo(26, 24, 64, 8);
    ctx.quadraticCurveTo(102, 24, 94, 52);
    ctx.lineTo(94, 82);
    ctx.lineTo(100, 210);
    ctx.lineTo(28, 210);
    ctx.lineTo(34, 82);
    ctx.closePath();
    ctx.fillStyle = g;
    ctx.fill();
    outline(ctx, 6);

    ctx.save();
    ctx.globalAlpha = 0.35;
    ctx.fillStyle = '#bff2e3';
    ctx.beginPath();
    ctx.moveTo(44, 44);
    ctx.quadraticCurveTo(40, 26, 62, 18);
    ctx.quadraticCurveTo(54, 40, 52, 74);
    ctx.lineTo(46, 196);
    ctx.lineTo(36, 196);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    ctx.strokeStyle = 'rgba(12,52,52,0.4)';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(64, 70);
    ctx.quadraticCurveTo(56, 120, 64, 160);
    ctx.stroke();

    const cuffG = ctx.createLinearGradient(0, 204, 0, 240);
    cuffG.addColorStop(0, '#ffe08a');
    cuffG.addColorStop(0.5, '#eebc4f');
    cuffG.addColorStop(1, '#a9772a');
    ctx.beginPath();
    ctx.moveTo(28, 204);
    ctx.lineTo(100, 204);
    ctx.lineTo(100, 238);
    ctx.quadraticCurveTo(64, 248, 28, 238);
    ctx.closePath();
    ctx.fillStyle = cuffG;
    ctx.fill();
    outline(ctx, 6);

    brad(ctx, 64, 32, 8);
    grain(ctx, w, h, seed);
  });
}

function makeForearm(tone = 1, seed = 1105) {
  return canvasTexture(128, 256, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    const c1 = tone > 1 ? '#56b9ac' : '#3b9b91';
    const c2 = tone > 1 ? '#2c867f' : '#206a68';
    const sg = ctx.createLinearGradient(26, 0, 102, 0);
    sg.addColorStop(0, c1);
    sg.addColorStop(0.55, c2);
    sg.addColorStop(1, '#174a4b');

    ctx.beginPath();
    ctx.moveTo(30, 10);
    ctx.lineTo(98, 10);
    ctx.lineTo(92, 98);
    ctx.lineTo(36, 98);
    ctx.closePath();
    ctx.fillStyle = sg;
    ctx.fill();
    outline(ctx, 6);

    const cuffG = ctx.createLinearGradient(0, 86, 0, 116);
    cuffG.addColorStop(0, '#fff1d0');
    cuffG.addColorStop(0.6, '#ecd7a8');
    cuffG.addColorStop(1, '#b9915e');
    ctx.beginPath();
    ctx.moveTo(34, 84);
    ctx.lineTo(94, 84);
    ctx.lineTo(96, 110);
    ctx.lineTo(32, 110);
    ctx.closePath();
    ctx.fillStyle = cuffG;
    ctx.fill();
    outline(ctx, 6);

    const skinG = ctx.createLinearGradient(36, 0, 94, 0);
    skinG.addColorStop(0, '#f6d2a8');
    skinG.addColorStop(0.55, '#e6b384');
    skinG.addColorStop(1, '#b97b52');
    ctx.beginPath();
    ctx.moveTo(40, 108);
    ctx.lineTo(88, 108);
    ctx.lineTo(88, 196);
    ctx.quadraticCurveTo(88, 216, 64, 216);
    ctx.quadraticCurveTo(40, 216, 40, 196);
    ctx.closePath();
    ctx.fillStyle = skinG;
    ctx.fill();
    outline(ctx, 6);

    ctx.beginPath();
    ctx.ellipse(64, 218, 31, 34, 0, 0, TAU);
    ctx.fillStyle = skinG;
    ctx.fill();
    outline(ctx, 6);

    ctx.beginPath();
    ctx.ellipse(96, 208, 12, 22, 0.55, 0, TAU);
    ctx.fillStyle = '#e6b384';
    ctx.fill();
    outline(ctx, 5);

    ctx.strokeStyle = 'rgba(120,70,40,0.55)';
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(52, 206);
    ctx.quadraticCurveTo(58, 236, 70, 240);
    ctx.moveTo(64, 198);
    ctx.lineTo(64, 232);
    ctx.moveTo(78, 200);
    ctx.quadraticCurveTo(78, 222, 80, 234);
    ctx.stroke();

    const bandG = ctx.createLinearGradient(0, 164, 0, 184);
    bandG.addColorStop(0, '#ffe08a');
    bandG.addColorStop(1, '#b37f2c');
    ctx.beginPath();
    ctx.moveTo(39, 164);
    ctx.lineTo(89, 164);
    ctx.lineTo(89, 184);
    ctx.lineTo(39, 184);
    ctx.closePath();
    ctx.fillStyle = bandG;
    ctx.fill();
    outline(ctx, 5);

    brad(ctx, 64, 30, 7);
    grain(ctx, w, h, seed);
  });
}

function makeThigh(tone = 1, seed = 1107) {
  return canvasTexture(128, 256, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    const c1 = tone > 1 ? '#8f4a63' : '#733650';
    const c2 = tone > 1 ? '#6a314a' : '#53243c';
    const g = ctx.createLinearGradient(24, 0, 104, 0);
    g.addColorStop(0, c1);
    g.addColorStop(0.5, c2);
    g.addColorStop(1, '#351627');

    ctx.beginPath();
    ctx.moveTo(36, 16);
    ctx.quadraticCurveTo(64, 4, 92, 16);
    ctx.lineTo(92, 226);
    ctx.quadraticCurveTo(64, 244, 36, 226);
    ctx.closePath();
    ctx.fillStyle = g;
    ctx.fill();
    outline(ctx, 6);

    ctx.save();
    ctx.globalAlpha = 0.34;
    ctx.fillStyle = '#d990a5';
    ctx.beginPath();
    ctx.moveTo(46, 20);
    ctx.lineTo(56, 16);
    ctx.lineTo(56, 228);
    ctx.lineTo(46, 224);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#2a1020';
    ctx.beginPath();
    ctx.moveTo(72, 16);
    ctx.lineTo(82, 18);
    ctx.lineTo(82, 230);
    ctx.lineTo(72, 234);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    ctx.strokeStyle = 'rgba(30,10,20,0.45)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(64, 24);
    ctx.lineTo(64, 220);
    ctx.stroke();

    const cuffG = ctx.createLinearGradient(0, 218, 0, 248);
    cuffG.addColorStop(0, '#ffe08a');
    cuffG.addColorStop(0.55, '#e7b347');
    cuffG.addColorStop(1, '#9e6d28');
    ctx.beginPath();
    ctx.moveTo(36, 218);
    ctx.lineTo(92, 218);
    ctx.lineTo(92, 242);
    ctx.quadraticCurveTo(64, 252, 36, 242);
    ctx.closePath();
    ctx.fillStyle = cuffG;
    ctx.fill();
    outline(ctx, 6);

    brad(ctx, 64, 32, 8);
    grain(ctx, w, h, seed);
  });
}

function makeShin(tone = 1, seed = 1109) {
  return canvasTexture(128, 256, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    const stockG = ctx.createLinearGradient(34, 0, 96, 0);
    stockG.addColorStop(0, '#f8ead0');
    stockG.addColorStop(0.55, '#e7d2ab');
    stockG.addColorStop(1, '#b3976d');
    ctx.beginPath();
    ctx.moveTo(38, 14);
    ctx.quadraticCurveTo(64, 4, 90, 14);
    ctx.lineTo(88, 156);
    ctx.lineTo(40, 156);
    ctx.closePath();
    ctx.fillStyle = stockG;
    ctx.fill();
    outline(ctx, 6);

    ctx.save();
    ctx.strokeStyle = tone > 1 ? '#3d9e93' : '#2e7d77';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(41, 62);
    ctx.lineTo(88, 62);
    ctx.moveTo(40, 110);
    ctx.lineTo(89, 110);
    ctx.stroke();
    ctx.restore();

    const bootG = ctx.createLinearGradient(24, 140, 110, 250);
    bootG.addColorStop(0, '#9a6640');
    bootG.addColorStop(0.45, '#6c4328');
    bootG.addColorStop(1, '#3c2215');
    ctx.beginPath();
    ctx.moveTo(32, 140);
    ctx.lineTo(94, 140);
    ctx.lineTo(94, 212);
    ctx.quadraticCurveTo(112, 218, 116, 238);
    ctx.quadraticCurveTo(116, 250, 98, 250);
    ctx.lineTo(34, 250);
    ctx.quadraticCurveTo(24, 248, 24, 232);
    ctx.lineTo(32, 140);
    ctx.closePath();
    ctx.fillStyle = bootG;
    ctx.fill();
    outline(ctx, 6);

    const cuffG = ctx.createLinearGradient(0, 136, 0, 164);
    cuffG.addColorStop(0, '#b37a4c');
    cuffG.addColorStop(1, '#6f462a');
    ctx.beginPath();
    ctx.moveTo(28, 136);
    ctx.lineTo(98, 136);
    ctx.lineTo(98, 162);
    ctx.lineTo(28, 162);
    ctx.closePath();
    ctx.fillStyle = cuffG;
    ctx.fill();
    outline(ctx, 6);

    ctx.fillStyle = '#2a1610';
    ctx.fillRect(34, 242, 78, 8);
    ctx.fillStyle = 'rgba(255,215,160,0.22)';
    ctx.fillRect(40, 220, 46, 5);

    ctx.fillStyle = '#e7b347';
    roundRectPath(ctx, 58, 176, 26, 20, 4);
    ctx.fill();
    outline(ctx, 4);
    ctx.fillStyle = '#5a3a18';
    ctx.fillRect(68, 176, 6, 20);

    brad(ctx, 64, 28, 7);
    grain(ctx, w, h, seed);
  });
}

function makeCrow() {
  return canvasTexture(420, 320, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    const rng = mulberry32(1201);
    const dark = '#1a2032';
    const mid = '#2c3958';
    const light = '#5a6f9a';
    const ink = '#0b0e18';

    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const tailG = ctx.createLinearGradient(30, 160, 200, 260);
    tailG.addColorStop(0, '#141a2b');
    tailG.addColorStop(0.6, '#293552');
    tailG.addColorStop(1, '#1a2238');
    const tails = [
      [[158, 198], [24, 196], [58, 226], [160, 226]],
      [[158, 212], [16, 242], [54, 262], [172, 238]],
      [[164, 224], [42, 286], [86, 296], [186, 248]]
    ];
    for (const pts of tails) {
      ctx.beginPath();
      ctx.moveTo(pts[0][0], pts[0][1]);
      ctx.quadraticCurveTo(pts[1][0] + 30, pts[1][1] - 10, pts[1][0], pts[1][1]);
      ctx.quadraticCurveTo(pts[2][0], pts[2][1], pts[2][0] + 8, pts[2][1] + 2);
      ctx.quadraticCurveTo(pts[2][0] + 36, pts[2][1] - 12, pts[3][0], pts[3][1]);
      ctx.closePath();
      ctx.fillStyle = tailG;
      ctx.fill();
      ctx.strokeStyle = ink;
      ctx.lineWidth = 6;
      ctx.stroke();
      ctx.strokeStyle = hexA(light, 0.35);
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(pts[0][0] - 12, pts[0][1] + 2);
      ctx.lineTo(pts[1][0] + 28, pts[1][1] - 6);
      ctx.stroke();
    }

    ctx.strokeStyle = ink;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(262, 240);
    ctx.lineTo(268, 292);
    ctx.moveTo(268, 292);
    ctx.lineTo(250, 302);
    ctx.moveTo(268, 292);
    ctx.lineTo(278, 304);
    ctx.moveTo(294, 232);
    ctx.lineTo(306, 284);
    ctx.moveTo(306, 284);
    ctx.lineTo(288, 296);
    ctx.moveTo(306, 284);
    ctx.lineTo(318, 296);
    ctx.stroke();

    const bodyG = ctx.createRadialGradient(238, 134, 16, 238, 182, 130);
    bodyG.addColorStop(0, '#41527b');
    bodyG.addColorStop(0.45, mid);
    bodyG.addColorStop(1, '#111624');
    ctx.beginPath();
    ctx.moveTo(112, 196);
    ctx.bezierCurveTo(152, 136, 240, 112, 316, 128);
    ctx.bezierCurveTo(360, 142, 366, 212, 314, 244);
    ctx.bezierCurveTo(252, 280, 152, 250, 112, 196);
    ctx.closePath();
    ctx.fillStyle = bodyG;
    ctx.fill();
    ctx.strokeStyle = ink;
    ctx.lineWidth = 7;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(330, 112, 52, 0, TAU);
    ctx.fillStyle = bodyG;
    ctx.fill();
    ctx.strokeStyle = ink;
    ctx.lineWidth = 7;
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(366, 92);
    ctx.quadraticCurveTo(402, 102, 414, 124);
    ctx.quadraticCurveTo(392, 126, 370, 128);
    ctx.closePath();
    ctx.fillStyle = '#e8aa3c';
    ctx.fill();
    ctx.strokeStyle = ink;
    ctx.lineWidth = 6;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(80,44,12,0.65)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(372, 112);
    ctx.lineTo(404, 120);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(344, 100, 11, 0, TAU);
    ctx.fillStyle = '#fbf4df';
    ctx.fill();
    ctx.strokeStyle = ink;
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(346, 101, 6, 0, TAU);
    ctx.fillStyle = '#11131a';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(343, 98, 2.4, 0, TAU);
    ctx.fillStyle = '#fff';
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(300, 140);
    ctx.bezierCurveTo(238, 116, 160, 132, 126, 180);
    ctx.bezierCurveTo(154, 228, 248, 262, 326, 234);
    ctx.bezierCurveTo(336, 202, 328, 162, 300, 140);
    ctx.closePath();
    ctx.fillStyle = '#232f4b';
    ctx.fill();
    ctx.strokeStyle = ink;
    ctx.lineWidth = 7;
    ctx.stroke();

    ctx.save();
    ctx.strokeStyle = hexA(light, 0.55);
    ctx.lineWidth = 4;
    for (let i = 0; i < 4; i++) {
      const t = i / 3;
      ctx.beginPath();
      ctx.moveTo(150 + t * 30, 168 + t * 38);
      ctx.quadraticCurveTo(220 + t * 20, 156 + t * 38, 300 + t * 8, 160 + t * 48);
      ctx.stroke();
    }
    ctx.strokeStyle = hexA(ink, 0.7);
    ctx.lineWidth = 3.4;
    for (let i = 0; i < 5; i++) {
      const t = i / 4;
      ctx.beginPath();
      ctx.moveTo(176 + t * 54, 196 + t * 24);
      ctx.quadraticCurveTo(214 + t * 34, 224 + t * 18, 258 + t * 20, 232 + t * 6);
      ctx.stroke();
    }
    ctx.restore();

    const scarfG = ctx.createLinearGradient(296, 142, 364, 172);
    scarfG.addColorStop(0, '#e65a6d');
    scarfG.addColorStop(0.5, '#c53d5a');
    scarfG.addColorStop(1, '#8a2442');
    ctx.beginPath();
    ctx.moveTo(294, 138);
    ctx.quadraticCurveTo(332, 158, 372, 138);
    ctx.lineTo(374, 162);
    ctx.quadraticCurveTo(334, 184, 294, 160);
    ctx.closePath();
    ctx.fillStyle = scarfG;
    ctx.fill();
    ctx.strokeStyle = ink;
    ctx.lineWidth = 5;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(300, 158);
    ctx.quadraticCurveTo(260, 180, 232, 174);
    ctx.lineTo(226, 194);
    ctx.quadraticCurveTo(264, 204, 304, 178);
    ctx.closePath();
    ctx.fillStyle = '#b73753';
    ctx.fill();
    ctx.strokeStyle = ink;
    ctx.lineWidth = 5;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(298, 168);
    ctx.quadraticCurveTo(270, 212, 242, 224);
    ctx.lineTo(244, 242);
    ctx.quadraticCurveTo(282, 228, 310, 180);
    ctx.closePath();
    ctx.fillStyle = '#9d2c49';
    ctx.fill();
    ctx.strokeStyle = ink;
    ctx.lineWidth = 5;
    ctx.stroke();

    ctx.save();
    ctx.globalAlpha = 0.4;
    ctx.strokeStyle = '#a9bde6';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(326, 104, 38, Math.PI * 1.08, Math.PI * 1.48);
    ctx.stroke();
    ctx.restore();

    speckle(ctx, w, h, 600, ['#c6d4f5', '#070a12'], rng, 0.5, 2, 0.08);
  });
}

export function makePuppetTextures() {
  return {
    ...makeStarWarsTextures(),
    amy: makeAmyTextures(),
    jacko: makeJackoTextures(),
    monalisa: makeMonaLisaTexture(),
    eltonjohn: makeEltonJohnTextures(),
    soulDancer: makeSoulDancerTextures('ruby'),
    soulDancerRuby: makeSoulDancerTextures('ruby'),
    soulDancerPearl: makeSoulDancerTextures('pearl'),
    soulDrummer: makeSoulMusicianTextures('drummer'),
    soulBassist: makeSoulMusicianTextures('bassist'),
    soulGuitarist: makeSoulMusicianTextures('guitarist'),
    soulKeyboardist: makeSoulMusicianTextures('keyboardist'),
    ...makeMuppetTextures(),
    pip: {
      head: makeHead(),
      torso: makeTorso(),
      upperArmL: makeUpperArm(0.96, 1103),
      upperArmR: makeUpperArm(1.04, 1104),
      forearmL: makeForearm(0.96, 1105),
      forearmR: makeForearm(1.04, 1106),
      thighL: makeThigh(0.96, 1107),
      thighR: makeThigh(1.04, 1108),
      shinL: makeShin(0.96, 1109),
      shinR: makeShin(1.04, 1110)
    },
    crow: makeCrow()
  };
}
