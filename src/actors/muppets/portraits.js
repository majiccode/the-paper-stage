import { canvasTexture } from '../../scene/textureUtils.js';
import { mulberry32, TAU } from '../../core/math.js';

export function oval(c,x,y,rx,ry,color,angle=0) {
  c.beginPath();c.ellipse(x,y,rx,ry,angle,0,TAU);c.fillStyle=color;c.fill();c.strokeStyle='#35252b';c.lineWidth=1.8;c.stroke();
}
export function line(c,points,color,width=3) {
  c.strokeStyle=color;c.lineWidth=width;c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke();
}
export function poly(c,points,color) {
  c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=color;c.fill();c.strokeStyle='#35252b';c.lineWidth=1.5;c.stroke();
}
function eyes(c,x1,x2,y,r=18) {
  for(const x of [x1,x2]) {oval(c,x,y,r,r*1.12,'#fffdf3');oval(c,x+2,y+2,r*.28,r*.43,'#171821');}
}
function mouth(c,x,y,width,singing) {
  oval(c,x,y,width,singing?width*.48:width*.17,'#391828');
  if(singing)oval(c,x,y+width*.22,width*.58,width*.13,'#e76b84');
}
function hair(c,x,y,rx,ry,color,seed=7) {
  const rng=mulberry32(seed);oval(c,x,y,rx,ry,color);
  for(let i=0;i<170;i++) {
    const a=rng()*TAU,r=Math.sqrt(rng()),px=x+Math.cos(a)*rx*r,py=y+Math.sin(a)*ry*r;
    line(c,[[px,py],[px+(rng()-.5)*12,py+8+rng()*12]],i%3?color:'#f4c49b',1.3);
  }
}
function hat(c,color,y=60) {
  poly(c,[[64,y],[78,y-35],[170,y-35],[186,y]],color);oval(c,125,y,82,10,color);line(c,[[80,y-10],[173,y-10]],'#e6b955',7);
}

// Separate silhouettes and facial anatomy rather than recoloring a human head.
export function drawPortrait(c,key,singing=false) {
  c.lineCap='round';c.lineJoin='round';
  if(key==='kermit') {
    oval(c,128,143,99,64,'#70ba38');eyes(c,88,168,90,26);
    for(const x of [88,168]) {oval(c,x,91,6,10,'#11171a');line(c,[[x-12,91],[x+12,91]],'#11171a',5);}
    mouth(c,128,161,77,singing);
    poly(c,[[49,203],[69,215],[81,197],[96,222],[112,201],[129,227],[145,201],[161,220],[177,198],[190,215],[207,201],[192,236],[68,236]],'#a4ca38');
  } else if(key==='missPiggy') {
    hair(c,128,130,109,117,'#e8bc66');
    poly(c,[[62,102],[48,34],[94,65]],'#f3b0b9');poly(c,[[170,65],[211,34],[198,108]],'#f3b0b9');oval(c,128,151,74,81,'#f7c2bf');
    for(const x of [97,159]) {
      oval(c,x,126,24,16,'#ac8ad2');oval(c,x,132,20,12,'#f7f5ec');oval(c,x,132,7,10,'#75a6d1');oval(c,x,132,3,7,'#172030');
      for(let i=0;i<4;i++)line(c,[[x-20+i*11,121],[x-26+i*13,111]],'#29202c',3);
    }
    oval(c,128,167,34,23,'#ee9ba9');for(const x of [115,141])oval(c,x,167,5,8,'#b6677c');
    mouth(c,128,201,26,singing);line(c,[[105,201],[126,209],[151,200]],'#b94567',5);
    hair(c,65,188,22,53,'#e6b461',8);hair(c,196,186,23,55,'#e6b461',9);for(const x of [63,193])oval(c,x,172,5,8,'#f6e9a9');
  } else if(key==='fozzie'||key==='rowlf') {
    const dog=key==='rowlf',fur=dog?'#75462d':'#d39243';hair(c,128,139,83,91,fur);
    if(dog) {hair(c,48,149,25,73,'#543323',4);hair(c,208,149,25,73,'#543323',5);}
    else {oval(c,47,107,25,29,fur);oval(c,209,107,25,29,fur);}
    eyes(c,99,157,113,dog?17:22);oval(c,128,158,59,36,dog?'#a57c52':'#e5ad65');oval(c,128,145,dog?26:22,17,dog?'#241b1e':'#de634a');mouth(c,128,184,47,singing);
    if(!dog) {hat(c,'#764531',65);poly(c,[[70,214],[113,219],[128,232],[149,218],[190,212],[174,246],[82,246]],'#eee8d3');for(let x=83;x<181;x+=19)oval(c,x,230,4,4,'#cc5262');}
  } else if(key==='gonzo') {
    hair(c,128,129,86,91,'#4a8ba8');eyes(c,96,156,101,25);for(const x of [96,156])oval(c,x,91,23,10,'#b6bfa7');mouth(c,116,186,48,singing);
    c.beginPath();c.moveTo(111,122);c.bezierCurveTo(184,100,252,117,218,163);c.bezierCurveTo(205,183,177,190,176,169);c.bezierCurveTo(198,160,180,140,119,151);c.closePath();c.fillStyle='#77a8bd';c.fill();c.strokeStyle='#2c5364';c.lineWidth=3;c.stroke();
    for(let i=0;i<5;i++)line(c,[[121+i*5,57],[107+i*11,22+i%2*9]],'#285066',3);
  } else if(key==='animal') {
    hair(c,128,128,117,109,'#b92c39');hair(c,128,75,93,45,'#e45627',12);oval(c,128,147,73,72,'#ea8551');eyes(c,91,164,116,28);
    line(c,[[63,94],[114,90]],'#211a22',17);line(c,[[139,90],[190,97]],'#211a22',17);oval(c,128,153,24,23,'#ce3537');mouth(c,128,192,57,true);
    for(const x of [84,110,140,168])poly(c,[[x,172],[x+11,172],[x+6,188]],'#fff1c8');line(c,[[64,229],[190,229]],'#242127',12);for(let x=74;x<185;x+=19)oval(c,x,228,5,7,'#cbd3d2');
  } else if(key==='beaker') {
    hair(c,128,54,55,38,'#ef782a',22);poly(c,[[78,49],[80,12],[100,34],[115,4],[133,31],[151,10],[165,45]],'#f28d2c');oval(c,128,148,46,86,'#efb599');eyes(c,103,151,102,25);oval(c,128,146,21,34,'#e76f35');mouth(c,128,196,17,singing);
  } else if(key==='bunsen') {
    oval(c,128,139,89,91,'#c9d47c');
    for(const x of [90,166]) {c.beginPath();c.arc(x,126,33,0,TAU);c.strokeStyle='#3b3832';c.lineWidth=5;c.stroke();}
    line(c,[[122,124],[133,124]],'#3b3832',4);oval(c,128,155,21,17,'#b9c36b');mouth(c,128,192,31,singing);
  } else if(key==='samEagle') {
    oval(c,128,136,83,93,'#78a9cc');poly(c,[[48,151],[24,103],[50,124]],'#78a9cc');eyes(c,94,159,114,18);line(c,[[60,91],[123,96],[192,89]],'#304b6b',20);
    c.beginPath();c.moveTo(114,131);c.bezierCurveTo(199,139,195,191,151,199);c.lineTo(145,177);c.lineTo(105,159);c.closePath();c.fillStyle='#d9bc68';c.fill();c.strokeStyle='#67543a';c.lineWidth=2;c.stroke();
    poly(c,[[77,220],[85,188],[107,207],[125,195],[145,212],[169,196],[185,222]],'#72a1c1');
  } else if(key==='swedishChef') {
    oval(c,128,150,80,79,'#efba98');hair(c,52,153,22,47,'#a16b38');hair(c,202,153,22,47,'#a16b38');hair(c,98,126,31,14,'#b78049',31);hair(c,158,126,31,14,'#b78049',32);
    oval(c,128,159,23,24,'#e7a17f');hair(c,101,183,35,14,'#b78049',33);hair(c,155,183,35,14,'#b78049',34);mouth(c,128,206,24,singing);
    poly(c,[[63,89],[62,45],[194,45],[193,89]],'#fff9df');for(const x of [78,113,150,181])oval(c,x,40,29,30,'#fff9df');line(c,[[65,86],[191,86]],'#d5d7cd',5);
  } else if(key==='scooter') {
    oval(c,128,145,81,83,'#ec9b44');hair(c,128,57,65,30,'#d86d24',35);eyes(c,91,163,122,21);
    for(const x of [91,163]) {c.beginPath();c.arc(x,122,29,0,TAU);c.strokeStyle='#292421';c.lineWidth=6;c.stroke();}line(c,[[120,119],[134,119]],'#292421',5);oval(c,128,157,19,20,'#e78a37');mouth(c,128,188,38,singing);
  } else if(key==='janice') {
    hair(c,128,131,108,119,'#f4ce65',36);oval(c,128,149,67,79,'#edbe77');
    for(const x of [94,159]) {line(c,[[x-20,124],[x+19,125]],'#312321',5);for(let i=0;i<4;i++)line(c,[[x-18+i*11,123],[x-21+i*12,114]],'#312321',3);}
    oval(c,128,179,34,18,'#d06b65');mouth(c,128,181,27,singing);line(c,[[63,99],[193,99]],'#995644',11);oval(c,70,95,13,13,'#ef7ba0');
  } else if(key==='zoot') {
    oval(c,128,153,80,78,'#70b2bc');hair(c,51,140,18,45,'#365879');hair(c,204,140,18,45,'#365879');
    for(const x of [94,158]) {oval(c,x,126,25,18,'#252c38');line(c,[[x-14,119],[x+8,115]],'#596474',3);}line(c,[[117,125],[136,125]],'#222b35',5);oval(c,128,166,24,29,'#62a1b3');mouth(c,128,202,29,singing);hat(c,'#c38b4c',78);
  } else if(key==='floyd') {
    oval(c,128,142,78,80,'#da8179');hair(c,50,135,22,69,'#e05f39');hair(c,205,135,22,69,'#e05f39');eyes(c,94,159,119,18);for(const x of [94,159])oval(c,x,110,19,10,'#d68083');
    oval(c,128,154,23,25,'#cf6a67');mouth(c,128,190,36,singing);hair(c,97,178,29,12,'#ebba69');hair(c,158,178,29,12,'#ebba69');hair(c,128,218,43,23,'#ebba69');hat(c,'#4e647c',64);
  } else if(key==='drTeeth') {
    hair(c,128,137,108,94,'#c95631');oval(c,128,147,78,75,'#65a942');for(const x of [94,159])oval(c,x,119,25,16,'#d46192');line(c,[[118,119],[134,119]],'#e7bc52',4);
    oval(c,128,148,27,26,'#d16b38');mouth(c,128,185,58,true);for(let x=80;x<177;x+=18)poly(c,[[x,170],[x+15,170],[x+15,186],[x,186]],x===116?'#efc43f':'#fff4d1');hat(c,'#722c65',55);oval(c,171,24,12,26,'#d69735',-.6);
  } else if(key==='lips') {
    hair(c,128,155,104,92,'#e4ae4e');oval(c,128,137,68,64,'#e8b83f');eyes(c,96,158,112,18);oval(c,128,144,26,22,'#ed9636');mouth(c,128,169,36,singing);hair(c,128,211,63,29,'#dba648');
  } else if(key==='statler'||key==='waldorf') {
    const s=key==='statler';oval(c,128,141,s?63:82,s?91:75,'#efbaaa');hair(c,s?65:49,117,18,48,'#d9d7cd');hair(c,s?191:209,117,18,48,'#d9d7cd');eyes(c,99,157,121,13);
    for(const x of [99,157])line(c,[[x-19,99],[x+17,104]],'#d5d1c7',10);oval(c,128,156,s?19:26,s?34:20,'#e3a396');mouth(c,128,194,35,singing);
    if(!s) {hair(c,106,180,25,9,'#e3dfd1');hair(c,151,180,25,9,'#e3dfd1');}
    for(const y of [83,91])line(c,[[98,y],[154,y+2]],'#c78e83',2);for(const x of [78,174])line(c,[[x,150],[x-4,174]],'#bd877b',2);
  }
}
export function makePortrait(key,singing=false) {
  return canvasTexture(512,512,c=>{c.scale(2,2);drawPortrait(c,key,singing);});
}
