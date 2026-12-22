import { canvasTexture, roundRectPath, speckle } from '../../scene/textureUtils.js';
import { mulberry32, TAU } from '../../core/math.js';
import { makeStarWarsPortrait } from './portraits.js';

function shape(ctx, color, draw) {
  ctx.beginPath();
  draw();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.strokeStyle = '#25202a';
  ctx.lineWidth = 5;
  ctx.lineJoin = 'round';
  ctx.stroke();
}

function ellipse(ctx, x, y, rx, ry, color) {
  shape(ctx, color, () => ctx.ellipse(x, y, rx, ry, 0, 0, TAU));
}

function rect(ctx, x, y, w, h, color, radius = 5) {
  shape(ctx, color, () => roundRectPath(ctx, x, y, w, h, radius));
}

function fur(ctx, x, y, w, h, seed) {
  const rng = mulberry32(seed);
  ctx.lineWidth = 2;
  for (let i = 0; i < 130; i++) {
    const px = x + rng() * w;
    const py = y + rng() * h;
    ctx.strokeStyle = i % 2 ? '#c39764' : '#583820';
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.lineTo(px + (rng() - 0.5) * 8, py + 8 + rng() * 10);
    ctx.stroke();
  }
}

function head(key, c) {
  return canvasTexture(256, 256, (ctx) => {
    if (key === 'vader') {
      shape(ctx, '#151b25', () => {
        ctx.moveTo(25, 219); ctx.lineTo(48, 87);
        ctx.bezierCurveTo(54, 3, 202, 3, 208, 87);
        ctx.lineTo(232, 219); ctx.lineTo(178, 239); ctx.lineTo(78, 239); ctx.closePath();
      });
      shape(ctx, '#3c4759', () => {
        ctx.moveTo(72, 99); ctx.lineTo(128, 81); ctx.lineTo(186, 99);
        ctx.lineTo(176, 181); ctx.lineTo(128, 224); ctx.lineTo(80, 181); ctx.closePath();
      });
      for (const x of [78, 139]) rect(ctx, x, 108, 39, 25, '#080d15');
      shape(ctx, '#0a1019', () => { ctx.moveTo(128, 134); ctx.lineTo(95, 193); ctx.lineTo(161, 193); ctx.closePath(); });
      ctx.strokeStyle = '#9aa8b7'; ctx.lineWidth = 3;
      for (let x = 110; x < 150; x += 9) { ctx.beginPath(); ctx.moveTo(x, 172); ctx.lineTo(x, 191); ctx.stroke(); }
      rect(ctx, 71, 182, 20, 18, '#68717f'); rect(ctx, 165, 182, 20, 18, '#68717f');
      ctx.strokeStyle = '#66778f'; ctx.beginPath();ctx.moveTo(72, 75);ctx.quadraticCurveTo(94, 35, 123, 32);ctx.stroke();
      return;
    }
    if (key === 'leia') {
      ellipse(ctx, 40, 128, 34, 43, c.hair); ellipse(ctx, 216, 128, 34, 43, c.hair);
      ctx.strokeStyle = '#a07352'; ctx.lineWidth = 3;
      for (const x of [40, 216]) for (const r of [12, 23, 31]) {ctx.beginPath();ctx.ellipse(x,128,r,r*1.2,0,0,TAU);ctx.stroke();}
    }
    ellipse(ctx, 128, 125, 77, 99, c.hair);
    ellipse(ctx, 128, 141, 65, 79, c.skin);
    if (key === 'chewbacca') {
      fur(ctx, 68, 65, 115, 135, 42);
      ellipse(ctx, 128, 163, 44, 37, '#b38c60');
      ellipse(ctx, 128, 151, 18, 12, '#242127');
      rect(ctx, 104, 180, 48, 16, '#332429');
      ctx.fillStyle = '#f4e7c8'; ctx.fillRect(110, 180, 36, 7);
    } else {
      shape(ctx, c.hair, () => {
        ctx.moveTo(62, 111);ctx.lineTo(57,75);ctx.quadraticCurveTo(126,10,197,76);
        ctx.lineTo(192,113);ctx.lineTo(163,80);ctx.lineTo(128,key==='leia'?69:103);ctx.lineTo(93,80);ctx.closePath();
      });
      ellipse(ctx, 128, 157, 8, 7, '#ce9877');
      ctx.strokeStyle = '#77483d'; ctx.lineWidth = 4;
      ctx.beginPath();ctx.moveTo(108,183);ctx.quadraticCurveTo(128, key==='han'?192:197,149,181);ctx.stroke();
    }
    for (const x of [101,155]) {
      ellipse(ctx,x,133,12,14,'#fff7e8');ellipse(ctx,x+2,135,6,8,key==='luke'?'#4f8199':'#493e35');
      ctx.fillStyle='#fff';ctx.fillRect(x,129,3,3);
    }
    speckle(ctx,256,256,85,['#fff2d2','#2a1710'],mulberry32(33),0.5,1.4,0.05);
  });
}

function torso(key, c) {
  return canvasTexture(256, 320, (ctx) => {
    if(key==='r2d2') {
      rect(ctx,42,15,172,292,'#e7e9dc',12);rect(ctx,55,25,146,35,'#306a9c');
      for(const y of [82,116,151]){rect(ctx,69,y,119,24,'#34709e',2);for(let x=75;x<185;x+=19)rect(ctx,x,y+4,10,14,'#d5dddd',1);}
      rect(ctx,78,206,100,69,'#c3d0d2');rect(ctx,88,218,30,45,'#285f89');rect(ctx,137,218,30,45,'#547783');return;
    }
    if (key === 'vader') shape(ctx, '#10151f', () => {
      ctx.moveTo(63,20);ctx.lineTo(193,20);ctx.lineTo(245,312);ctx.lineTo(11,312);ctx.closePath();
    });
    shape(ctx,c.cloth,()=>{
      ctx.moveTo(68,24);ctx.lineTo(188,24);ctx.lineTo(210,73);ctx.lineTo(177,149);
      ctx.lineTo(key==='leia'?218:190,304);ctx.lineTo(key==='leia'?38:66,304);
      ctx.lineTo(79,149);ctx.lineTo(46,73);ctx.closePath();
    });
    if(key==='stormtrooper') {
      shape(ctx,'#f7f8ef',()=>{ctx.moveTo(61,35);ctx.lineTo(195,35);ctx.lineTo(177,132);ctx.lineTo(142,150);ctx.lineTo(114,150);ctx.lineTo(79,132);ctx.closePath();});
      rect(ctx,84,152,88,52,'#cbd3d2');for(let y=160;y<200;y+=12)rect(ctx,98,y,60,5,'#627078',1);
      rect(ctx,67,218,122,25,'#edeedc');for(let x=76;x<185;x+=25)rect(ctx,x,220,17,20,'#bbc6c6',2);rect(ctx,83,257,90,37,'#f6f7ee');
    } else if(key==='boba') {
      rect(ctx,68,48,120,88,'#49765e');shape(ctx,'#d4d8c3',()=>{ctx.moveTo(118,55);ctx.lineTo(137,55);ctx.lineTo(149,79);ctx.lineTo(128,93);ctx.lineTo(107,79);ctx.closePath();});
      rect(ctx,78,149,100,37,'#688b70');for(let x=75;x<185;x+=26)rect(ctx,x,217,20,24,'#966b46');
    } else if(key==='c3po') {
      ellipse(ctx,128,95,66,58,'#d9b768');ellipse(ctx,128,95,48,42,'#cda757');rect(ctx,97,168,62,70,'#352d27');
      for(let x=103;x<155;x+=8){ctx.strokeStyle=['#c59347','#9e4143','#64868a'][x%3];ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(x,177);ctx.lineTo(x+6,223);ctx.stroke();}
    } else if (key === 'chewbacca') {
      fur(ctx,80,37,94,250,51);
      shape(ctx,'#47362e',()=>{ctx.moveTo(65,43);ctx.lineTo(88,29);ctx.lineTo(190,257);ctx.lineTo(166,269);ctx.closePath();});
      for(let i=0;i<7;i++)rect(ctx,83+i*12,55+i*27,20,13,'#bac1bc',2);
    } else if (key === 'vader') {
      rect(ctx,73,39,110,43,'#657181');
      rect(ctx,91,105,74,85,'#111724');
      for(const [x,y,col] of [[103,120,'#ed5259'],[133,120,'#6fddff'],[103,147,'#dedcd1'],[133,147,'#dedcd1']])rect(ctx,x,y,18,15,col,2);
      for(let y=210;y<287;y+=15)rect(ctx,88,y,80,6,'#414b5a',2);
    } else if (key === 'han') {
      for(const x of [58,153])rect(ctx,x,27,45,170,'#252b34');
      for(const x of [65,161])rect(ctx,x,98,29,34,'#414854');
    } else {
      ctx.strokeStyle=key==='luke'?'#b6a482':'#c3c5c8';ctx.lineWidth=5;
      ctx.beginPath();ctx.moveTo(88,27);ctx.lineTo(147,120);ctx.lineTo(160,28);ctx.stroke();
      if(key==='leia'||key==='obiwan'||key==='emperor'||key==='yoda')for(const x of [88,120,156]){ctx.beginPath();ctx.moveTo(x,208);ctx.lineTo(x-12,289);ctx.stroke();}
    }
    if(key!=='chewbacca') {rect(ctx,77,181,102,21,key==='leia'?'#c0c4cc':'#655044');rect(ctx,116,181,24,23,'#c2c5c5',2);}
  });
}

function limb(key, c, part, side) {
  return canvasTexture(128,256,(ctx)=>{
    const arm=part==='upperArm'||part==='forearm';
    const color=arm?c.cloth:c.trousers;
    rect(ctx,arm?31:36,12,arm?66:56,226,color,18);
    if(key==='chewbacca')fur(ctx,43,30,42,198,part.length+side);
    if(part==='forearm') {
      ellipse(ctx,64,218,27,29,key==='vader'?c.boots:c.skin);
      if(key!=='vader'&&key!=='chewbacca')rect(ctx,32,117,64,29,c.cloth);
    }
    if(part==='shin')rect(ctx,28,134,78,113,c.boots,12);
    if(key==='han'&&part==='thigh'){ctx.fillStyle='#b64242';ctx.fillRect(41,26,6,193);}
    if(key==='vader') {ctx.strokeStyle='#566174';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(44,35);ctx.lineTo(44,part==='shin'?220:180);ctx.stroke();}
    if(key==='stormtrooper') {
      rect(ctx,35,part==='shin'?150:80,58,12,'#1d2832',2);
      if(part==='shin'||part==='thigh')rect(ctx,32,17,64,88,'#f5f6ef',12);
      if(part==='forearm')rect(ctx,30,21,68,115,'#f1f5ed',12);
    }
    if(key==='boba')rect(ctx,27,part==='thigh'?143:48,74,59,part==='forearm'?'#973e37':'#c1a251',9);
    if(key==='r2d2'){rect(ctx,35,34,58,185,'#d6dedb',8);rect(ctx,46,56,35,114,'#386e9c',2);}
    if(key==='c3po'){ellipse(ctx,64,127,33,24,'#947033');ctx.strokeStyle='#f1d893';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(47,42);ctx.lineTo(47,196);ctx.stroke();}
    ellipse(ctx,64,29,7,7,'#b4a47d');
  });
}

export function makeCharacterTextures(key, costume) {
  const textures = { head: makeStarWarsPortrait(key, costume), torso: torso(key, costume) };
  for (const part of ['upperArm', 'forearm', 'thigh', 'shin']) {
    for (const [side, index] of [['L', 0], ['R', 1]]) {
      textures[part + side] = limb(key, costume, part, index);
    }
  }
  return textures;
}
