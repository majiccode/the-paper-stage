import { canvasTexture } from '../../scene/textureUtils.js';
import { mulberry32, TAU } from '../../core/math.js';

export const SPACE_CUTOUTS = {
  falcon: { name: 'Millennium Falcon', width: 2.5, y: 4.1 },
  tieFighter: { name: 'TIE Fighter', width: 1.5, y: 4.4 },
  xwing: { name: 'X-wing', width: 2, y: 4.2 },
  starDestroyer: { name: 'Star Destroyer', width: 3, y: 4.8 },
  deathStar: { name: 'Death Star', width: 2.2, y: 4.4 },
  tatooinePlanet: { name: 'Tatooine Planet', width: 1.8, y: 4.5 },
  endorPlanet: { name: 'Endor Planet', width: 2, y: 4.5 }
};
function polygon(ctx, points, fill) { ctx.beginPath(); points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle=fill;ctx.fill();ctx.stroke(); }
function oval(ctx,x,y,rx,ry,fill){ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,TAU);ctx.fillStyle=fill;ctx.fill();ctx.stroke();}
function ship(key) {
  return canvasTexture(640, 360, ctx => {
    ctx.strokeStyle='#263443';ctx.lineWidth=5;ctx.lineJoin='round';
    if(key==='falcon') {
      oval(ctx,290,185,220,147,'#c5c6b7');
      polygon(ctx,[[383,64],[576,51],[488,151],[397,155]],'#d5d4c5');polygon(ctx,[[405,194],[529,200],[580,314],[394,296]],'#b9bcb0');
      polygon(ctx,[[266,137],[391,74],[490,32],[510,70],[374,159]],'#9caaa9');oval(ctx,487,51,22,19,'#426071');
      ctx.strokeStyle='#858d89';ctx.lineWidth=4;for(let i=0;i<12;i++){const a=i*TAU/12;ctx.beginPath();ctx.moveTo(290+Math.cos(a)*75,185+Math.sin(a)*52);ctx.lineTo(290+Math.cos(a)*192,185+Math.sin(a)*125);ctx.stroke();}
      oval(ctx,290,185,64,51,'#a1aaa3');oval(ctx,290,185,31,25,'#556c71');
      for(const [x,y] of [[174,124],[143,173],[160,232],[221,263]])oval(ctx,x,y,19,15,'#67797a');
      ctx.strokeStyle='#94e8ff';ctx.lineWidth=11;ctx.beginPath();ctx.ellipse(288,185,208,136,0,2.4,3.9);ctx.stroke();
    } else if(key==='tieFighter') {
      for(const x of [49,431]){polygon(ctx,[[x,32],[x+155,62],[x+159,289],[x,327]],'#283747');ctx.strokeStyle='#8f9eaa';ctx.lineWidth=7;ctx.beginPath();ctx.moveTo(x+77,52);ctx.lineTo(x+79,302);ctx.moveTo(x+6,177);ctx.lineTo(x+150,177);ctx.stroke();ctx.strokeStyle='#263443';}
      ctx.fillStyle='#9daeb7';ctx.fillRect(195,160,242,37);oval(ctx,320,178,75,75,'#a8b7ba');oval(ctx,320,178,52,52,'#172b3e');
      ctx.strokeStyle='#758d9e';ctx.lineWidth=5;for(let i=0;i<8;i++){const a=i*TAU/8;ctx.beginPath();ctx.moveTo(320,178);ctx.lineTo(320+Math.cos(a)*50,178+Math.sin(a)*50);ctx.stroke();}
    } else if(key==='xwing') {
      polygon(ctx,[[72,176],[440,46],[457,79],[190,191]],'#b7c3c5');polygon(ctx,[[72,183],[435,310],[457,278],[190,164]],'#cdd3cd');
      for(const y of [55,283]){ctx.fillStyle='#e2e5d7';ctx.fillRect(413,y,200,14);ctx.fillStyle='#b14c45';ctx.fillRect(435,y,54,14);}
      polygon(ctx,[[30,152],[334,130],[602,180],[333,211],[30,204]],'#dce0d0');polygon(ctx,[[278,141],[359,151],[412,180],[312,183]],'#35516b');
      ctx.fillStyle='#c75148';ctx.fillRect(79,155,65,46);oval(ctx,44,178,21,34,'#607b81');ctx.fillStyle='#8fe8ff';ctx.fillRect(13,163,14,28);
    } else {
      polygon(ctx,[[31,293],[282,44],[609,273],[323,323]],'#aab8bf');polygon(ctx,[[282,44],[323,323],[609,273]],'#7f94a4');
      polygon(ctx,[[241,157],[382,168],[426,228],[215,239]],'#c1ccd0');ctx.fillStyle='#a5b5bd';ctx.fillRect(244,100,119,63);ctx.fillRect(212,87,182,25);
      for(let x=93;x<561;x+=24){ctx.fillStyle='#d9e7da';ctx.fillRect(x,280+(x%3)*5,10,4);}
    }
  });
}
function planet(key) {
  return canvasTexture(512,512,ctx=>{
    const death=key==='deathStar',desert=key==='tatooinePlanet';
    const g=ctx.createRadialGradient(165,135,15,266,255,237);g.addColorStop(0,death?'#d2d6cb':desert?'#f1d09c':'#b4d49b');g.addColorStop(.7,death?'#8e9c9f':desert?'#b77f55':'#42777c');g.addColorStop(1,'#1d2b3e');
    ctx.beginPath();ctx.arc(256,256,237,0,TAU);ctx.fillStyle=g;ctx.fill();ctx.save();ctx.clip();
    const rng=mulberry32(death?77:desert?22:83);
    if(death){ctx.strokeStyle='#667b83';ctx.lineWidth=4;for(let y=45;y<490;y+=19){ctx.beginPath();ctx.moveTo(20,y);ctx.lineTo(492,y);ctx.stroke();}ctx.fillStyle='#263d4c';ctx.fillRect(0,260,512,12);for(let i=0;i<180;i++){ctx.fillStyle=i%3?'#586d75':'#d1d8c5';ctx.fillRect(rng()*512,rng()*512,8+rng()*30,3);}ctx.strokeStyle='#5d7581';ctx.lineWidth=8;oval(ctx,173,162,67,64,'#93a4a6');oval(ctx,173,162,44,42,'#657e88');oval(ctx,173,162,12,12,'#324c5d');}
    else for(let i=0;i<30;i++){ctx.fillStyle=desert?(i%2?'#bd865844':'#f2dba355'):(i%2?'#82b15c':'#39644e');ctx.beginPath();ctx.ellipse(rng()*512,rng()*512,25+rng()*80,10+rng()*35,rng()*2,0,TAU);ctx.fill();}
    ctx.restore();ctx.strokeStyle='#344352';ctx.lineWidth=5;ctx.beginPath();ctx.arc(256,256,237,0,TAU);ctx.stroke();
  });
}
export function makeSpaceCutoutTextures(){return Object.fromEntries(Object.keys(SPACE_CUTOUTS).map(key=>[key,['deathStar','tatooinePlanet','endorPlanet'].includes(key)?planet(key):ship(key)]));}
