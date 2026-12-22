import { flat, W, H, polygon, stars } from './shared.js';

function imperial(ctx, tint) {
  ctx.fillStyle=tint;ctx.fillRect(0,0,W,H);
  for(let x=0;x<W;x+=160){ctx.strokeStyle='#718093';ctx.lineWidth=5;ctx.strokeRect(x+10,40,140,570);for(let y=75;y<580;y+=80){ctx.fillStyle='#b9deec';ctx.fillRect(x+26,y,9,42);ctx.fillRect(x+125,y,9,42);}}
}
export function makeActionScenery(){return [
  flat('Imperial Hangar · Starfield',-2.3,ctx=>{stars(ctx);polygon(ctx,[[0,0],[350,0],[470,500],[1130,500],[1250,0],[1600,0],[1600,660],[0,660]],'#293849');ctx.strokeStyle='#92a0b3';ctx.lineWidth=10;ctx.strokeRect(370,35,860,450);}),
  flat('Imperial Hangar · Fighter Wings',-.8,ctx=>{for(const x of [120,1290]){polygon(ctx,[[x,260],[x+150,300],[x+150,530],[x,565]],'#354353');polygon(ctx,[[x+160,290],[x+260,255],[x+260,566],[x+160,532]],'#202d3b');ctx.fillStyle='#8699a7';ctx.beginPath();ctx.arc(x+155,414,42,0,Math.PI*2);ctx.fill();ctx.fillStyle='#1a2735';ctx.beginPath();ctx.arc(x+155,414,26,0,Math.PI*2);ctx.fill();}}),
  flat('Reactor · Power Columns',-2.2,ctx=>{imperial(ctx,'#122f39');for(const x of [510,800,1090]){const g=ctx.createLinearGradient(x-65,0,x+65,0);g.addColorStop(0,'#25686d');g.addColorStop(.5,'#a4f0d1');g.addColorStop(1,'#17434b');ctx.fillStyle=g;ctx.fillRect(x-65,30,130,590);for(let y=30;y<630;y+=55){ctx.fillStyle='#3c5260';ctx.fillRect(x-70,y,140,13);}}}),
  flat('Reactor · Gantry Rails',1.1,ctx=>{for(const x of [0,1250]){ctx.fillStyle='#303c4b';ctx.fillRect(x,580,350,80);ctx.strokeStyle='#a1adad';ctx.lineWidth=8;ctx.beginPath();ctx.moveTo(x,540);ctx.lineTo(x+350,540);ctx.stroke();for(let i=0;i<5;i++){ctx.beginPath();ctx.moveTo(x+i*75,540);ctx.lineTo(x+i*75,650);ctx.stroke();}}}),
  flat('Throne Room · Imperial Window',-2.25,ctx=>{stars(ctx);ctx.strokeStyle='#728496';ctx.lineWidth=15;ctx.beginPath();ctx.arc(800,300,245,0,Math.PI*2);ctx.stroke();for(let i=0;i<8;i++){const a=i*Math.PI/4;ctx.beginPath();ctx.moveTo(800,300);ctx.lineTo(800+Math.cos(a)*245,300+Math.sin(a)*245);ctx.stroke();}for(const x of [110,1320]){ctx.fillStyle='#243341';ctx.fillRect(x,0,170,H);}}),
  flat('Throne Room · Throne & Platforms',-.75,ctx=>{polygon(ctx,[[710,350],[890,350],[915,570],[685,570]],'#283445');ctx.strokeStyle='#82919c';ctx.lineWidth=5;ctx.strokeRect(732,375,136,160);ctx.fillStyle='#303b4a';ctx.fillRect(650,570,300,80);for(const x of [30,1290]){ctx.fillRect(x,560,280,95);ctx.fillStyle='#d9655d';ctx.fillRect(x+20,584,240,8);ctx.fillStyle='#303b4a';}})
];}
