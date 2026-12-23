import { canvasTexture } from '../textureUtils.js';

const W=1600,H=660;
function flat(name,z,draw) { return {name:`Muppet Theatre · ${name}`,z,texture:canvasTexture(W,H,draw)}; }
function arch(c,x,y,w,h) {
  c.beginPath();c.moveTo(x,y+h);c.lineTo(x,y+w/2);c.arc(x+w/2,y+w/2,w/2,Math.PI,0);c.lineTo(x+w,y+h);
  c.fillStyle='#392336';c.fill();c.strokeStyle='#efc26c';c.lineWidth=11;c.stroke();
  c.strokeStyle='#935238';c.lineWidth=3;c.stroke();
}
function bulbs(c,x,y,w) {
  for(let i=0;i<12;i++) {c.beginPath();c.arc(x+i*w/11,y,4,0,Math.PI*2);c.fillStyle='#ffedb3';c.fill();}
}
export function makeMuppetScenery() {
  return [
    flat('Crimson velvet and illuminated title',-2.9,c=>{
      const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#8b243b');g.addColorStop(.7,'#541d34');g.addColorStop(1,'#241a2c');c.fillStyle=g;c.fillRect(0,0,W,H);
      for(let x=0;x<W;x+=31) {const g=c.createLinearGradient(x,0,x+31,0);g.addColorStop(0,'#220e2044');g.addColorStop(.5,'#dd677a33');g.addColorStop(1,'#220e2066');c.fillStyle=g;c.fillRect(x,0,31,H);}
      c.fillStyle='#301a2b';c.fillRect(454,34,695,83);c.strokeStyle='#dfb56e';c.lineWidth=5;c.strokeRect(454,34,695,83);
      c.textAlign='center';c.fillStyle='#ffe0a0';c.font='bold 49px Georgia';c.fillText('THE MUPPET SHOW',800,94);bulbs(c,480,43,640);bulbs(c,480,108,640);
    }),
    flat('Golden chorus arches and orchestra portals',-2.1,c=>{
      for(let i=0;i<8;i++)arch(c,112+i*176,152,145,222);
      c.fillStyle='#9e4c3b';c.fillRect(86,368,1430,22);c.fillStyle='#ebbc70';c.fillRect(83,366,1436,6);
      for(let i=0;i<6;i++)arch(c,105+i*235,397,204,259);
      for(const x of [49,1519]) {c.fillStyle='#b57a43';c.fillRect(x,146,33,510);c.fillStyle='#e9c88b';c.fillRect(x-7,145,47,17);c.fillRect(x-7,634,47,22);}
      bulbs(c,102,387,1394);
      c.fillStyle='#5d3f3d';c.fillRect(83,539,1435,118);
      c.fillStyle='#d9a564';c.fillRect(83,538,1435,8);
      c.strokeStyle='#ad7650';c.lineWidth=2;
      for(let x=105;x<1518;x+=90)c.strokeRect(x,558,65,73);
    }),
    flat('Shared critics box interior',-.8,c=>{
      // World box x 3.65..6.8, y 3.35..5.6; both critics sit in this one box.
      arch(c,1154,116,305,211);
      c.fillStyle='#221b29';c.fillRect(1160,246,292,71);
      for(const x of [1190,1310]) {c.fillStyle='#873444';c.beginPath();c.roundRect(x,226,94,93,20);c.fill();}
      c.fillStyle='#af7b44';c.fillRect(1150,115,18,212);c.fillRect(1450,115,18,212);
      c.fillStyle='#b43849';c.beginPath();c.moveTo(1166,123);c.lineTo(1240,139);c.lineTo(1205,219);c.lineTo(1166,294);c.closePath();c.fill();
      c.beginPath();c.moveTo(1451,122);c.lineTo(1385,137);c.lineTo(1413,226);c.lineTo(1451,294);c.closePath();c.fill();
    }),
    flat('Critics balcony rail and velvet wings',1.8,c=>{
      c.fillStyle='#713745';c.beginPath();c.moveTo(1151,294);c.quadraticCurveTo(1305,329,1465,294);c.lineTo(1465,353);c.quadraticCurveTo(1305,386,1151,353);c.closePath();c.fill();
      c.strokeStyle='#e9bd73';c.lineWidth=10;c.beginPath();c.moveTo(1150,294);c.quadraticCurveTo(1305,329,1466,294);c.stroke();
      c.lineWidth=4;for(let x=1178;x<1454;x+=40) {c.beginPath();c.ellipse(x,339,13,16,0,0,Math.PI*2);c.stroke();}
      c.beginPath();c.moveTo(1151,352);c.quadraticCurveTo(1305,385,1465,352);c.stroke();
      for(const [x,s] of [[0,1],[W,-1]]) {
        c.fillStyle='#792638';c.beginPath();c.moveTo(x,110);c.lineTo(x+s*61,110);c.lineTo(x+s*35,479);c.lineTo(x+s*79,H);c.lineTo(x,H);c.closePath();c.fill();
        c.strokeStyle='#e1b068';c.lineWidth=5;c.beginPath();c.moveTo(x+s*14,135);c.lineTo(x+s*33,470);c.stroke();
      }
    })
  ];
}
