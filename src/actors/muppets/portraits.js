import { canvasTexture } from '../../scene/textureUtils.js';
import { mulberry32, shadeHex, TAU } from '../../core/math.js';

export function oval(c,x,y,rx,ry,color,angle=0) {
  c.beginPath();c.ellipse(x,y,rx,ry,angle,0,TAU);c.fillStyle=color;c.fill();c.strokeStyle='#35252b';c.lineWidth=1.8;c.stroke();
}
function softOval(c,x,y,rx,ry,color,angle=0) {
  c.save();c.translate(x,y);c.rotate(angle);
  const g=c.createRadialGradient(-rx*.3,-ry*.35,2,0,0,Math.max(rx,ry));
  g.addColorStop(0,shadeHex(color,1.08));g.addColorStop(.65,color);g.addColorStop(1,shadeHex(color,.8));
  c.beginPath();c.ellipse(0,0,rx,ry,0,0,TAU);c.fillStyle=g;c.fill();c.restore();
}
function curve(c,points,color,width=3) {
  c.beginPath();c.moveTo(...points[0]);c.bezierCurveTo(...points[1],...points[2],...points[3]);c.strokeStyle=color;c.lineWidth=width;c.stroke();
}
function strands(c,x,y,rx,ry,color,seed=7,count=90) {
  const rng=mulberry32(seed);
  for(let i=0;i<count;i++) {
    const a=rng()*TAU,r=Math.sqrt(rng()),px=x+Math.cos(a)*rx*r,py=y+Math.sin(a)*ry*r;
    curve(c,[[px,py],[px+8,py+7],[px-4,py+13],[px+(rng()-.5)*9,py+18]],color,.7+rng()*1.3);
  }
}
function curls(c,x,y,side) {
  for(let i=0;i<13;i++) {
    const px=x+Math.sin(i*.9)*7,py=y+i*9;
    curve(c,[[px,py],[px+side*24,py+15],[px-side*15,py+26],[px+side*8,py+39]],i%3?'#e6c78d':'#fff0ba',3.5);
  }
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
function puppetMouth(c,x,y,width,singing,lip='#9e6866') {
  c.beginPath();c.moveTo(x-width,y-5);c.bezierCurveTo(x-width*.5,y+2,x+width*.5,y+2,x+width,y-5);
  c.bezierCurveTo(x+width*.8,y+(singing?49:12),x-width*.8,y+(singing?49:12),x-width,y-5);c.closePath();c.fillStyle='#2f1822';c.fill();
  if(singing)oval(c,x,y+23,width*.48,9,'#d96f7e');
  curve(c,[[x-width,y-5],[x-width*.5,y+3],[x+width*.5,y+3],[x+width,y-5]],lip,3);
}
function hair(c,x,y,rx,ry,color,seed=7) {
  const rng=mulberry32(seed);oval(c,x,y,rx,ry,color);
  for(let i=0;i<95;i++) {
    const a=rng()*TAU,r=Math.sqrt(rng()),px=x+Math.cos(a)*rx*r,py=y+Math.sin(a)*ry*r;
    line(c,[[px,py],[px+(rng()-.5)*8,py+4+rng()*7]],i%4?color:'#d5bca566',.7);
  }
}
function hat(c,color,y=60) {
  poly(c,[[64,y],[78,y-35],[170,y-35],[186,y]],color);oval(c,125,y,82,10,color);line(c,[[80,y-10],[173,y-10]],'#e6b955',7);
}

// Separate silhouettes and facial anatomy rather than recoloring a human head.
export function drawPortrait(c,key,singing=false) {
  c.lineCap='round';c.lineJoin='round';
  if(key==='kermit') {
    oval(c,128,199,33,45,'#84b645');
    c.beginPath();c.moveTo(43,155);c.bezierCurveTo(35,99,75,65,128,64);c.bezierCurveTo(181,65,221,99,213,155);c.bezierCurveTo(209,192,168,213,128,209);c.bezierCurveTo(88,213,47,192,43,155);c.closePath();c.fillStyle='#8bbd48';c.fill();
    for(const x of [91,165]) {softOval(c,x,82,23,27,'#fffdf1');oval(c,x,82,5.5,9,'#11171a');line(c,[[x-10,82],[x+10,82]],'#11171a',4);}
    puppetMouth(c,128,146,77,singing,'#538b39');
    poly(c,[[74,207],[91,218],[103,204],[116,223],[129,204],[143,223],[155,205],[169,217],[183,206],[173,243],[154,227],[145,249],[130,231],[113,249],[102,228],[83,243]],'#bfd460');
  } else if(key==='missPiggy') {
    oval(c,128,132,99,115,'#d5b174');oval(c,74,49,20,32,'#efc5b2',-.4);oval(c,182,49,20,32,'#efc5b2',.4);
    oval(c,74,47,11,22,'#c9948e',-.4);oval(c,182,47,11,22,'#c9948e',.4);
    softOval(c,128,140,76,87,'#f0cab9');
    for(const x of [95,161]) {
      oval(c,x,118,26,18,'#9481b2');oval(c,x,123,20,11,'#f4eee2');oval(c,x,124,8,10,'#699bc4');oval(c,x,125,4,7,'#253149');
      curve(c,[[x-23,122],[x-14,109],[x+13,111],[x+22,121]],'#3c283e',4);
      for(let i=0;i<5;i++)line(c,[[x-22+i*10,117],[x-25+i*11,106]],'#362332',2);
    }
    oval(c,128,158,42,28,'#e1ad9c');softOval(c,128,150,38,21,'#f5cdb9');for(const x of [113,143])oval(c,x,151,6,8,'#ac7a73',-.2);
    puppetMouth(c,128,192,37,singing,'#a16b70');
    for(const [x,side] of [[52,-1],[204,1]]) {oval(c,x,157,23,78,'#dcb982');curls(c,x,84,side);oval(c,x+side*6,211,24,23,'#e4c590');curls(c,x+side*8,189,side);}
    curve(c,[[65,86],[75,39],[111,28],[131,50]],'#edcf9c',13);curve(c,[[131,50],[156,25],[190,51],[193,83]],'#edcf9c',12);
    for(const x of [63,193])oval(c,x,174,5,8,'#fff2c3');
  } else if(key==='fozzie'||key==='rowlf') {
    const dog=key==='rowlf',fur=dog?'#603b2c':'#b8893c';hair(c,128,138,81,92,fur);
    if(dog) {hair(c,48,148,22,79,'#613d30',4);hair(c,208,148,22,79,'#613d30',5);}
    else {hair(c,52,99,25,29,fur,11);hair(c,204,99,25,29,fur,12);}
    if(dog) {
      softOval(c,128,142,67,64,'#c4ac7a');eyes(c,100,157,106,16);softOval(c,128,140,27,23,'#26232a');puppetMouth(c,128,158,66,singing,'#866b55');
    } else {
      eyes(c,108,155,110,18);softOval(c,128,151,63,34,'#cfa660');softOval(c,128,134,26,23,'#ac687a');puppetMouth(c,128,163,60,singing,'#8b6237');
      hair(c,103,87,19,7,'#5f432a');hair(c,158,87,19,7,'#5f432a');
      hat(c,'#67432d',59);poly(c,[[86,209],[126,219],[168,209],[165,228],[128,234],[91,230]],'#f0e8db');
      poly(c,[[130,230],[158,221],[176,247],[147,254]],'#f0e8db');for(const [x,y] of [[98,219],[119,225],[145,219],[157,238],[168,247]])oval(c,x,y,3,4,'#c87b8f');
    }
  } else if(key==='gonzo') {
    hair(c,128,139,77,91,'#376786');eyes(c,98,157,97,26);
    for(const x of [98,157]) {oval(c,x,84,25,10,'#a8b477');oval(c,x,97,7,10,'#111b24');}
    puppetMouth(c,138,180,45,singing,'#a98b8e');
    c.beginPath();c.moveTo(118,111);c.bezierCurveTo(79,112,65,164,79,194);c.bezierCurveTo(95,224,133,202,112,182);c.bezierCurveTo(92,168,114,145,146,136);c.bezierCurveTo(153,123,139,109,118,111);c.closePath();c.fillStyle='#9497a8';c.fill();
    curve(c,[[121,119],[91,135],[83,163],[94,181]],'#c3b8c0',3);
    for(let i=0;i<4;i++)curve(c,[[116+i*6,51],[94+i*14,37],[130+i*7,10],[117+i*13,20]],'#29465c',2);
  } else if(key==='animal') {
    hair(c,128,130,93,91,'#a62235');oval(c,128,145,73,76,'#d94332');
    strands(c,128,101,104,92,'#e75835',12,210);strands(c,128,111,106,99,'#bd233b',13,130);
    eyes(c,94,161,107,26);curve(c,[[64,81],[80,69],[112,72],[120,84]],'#18191c',15);curve(c,[[137,83],[151,67],[179,74],[190,89]],'#18191c',15);
    for(let i=0;i<8;i++)line(c,[[70+i*6,81],[63+i*7,68]],'#17191c',3);
    mouth(c,128,174,65,true);softOval(c,128,133,29,27,'#ce3d43');
    for(let i=0;i<10;i++) {const a=Math.PI*.12+i*Math.PI*.076;oval(c,128-Math.cos(a)*56,172+Math.sin(a)*23,5.5,7,'#f4e4bd',a-.6);}
    hair(c,128,220,67,14,'#d95530',18);line(c,[[71,239],[182,239]],'#242127',11);for(let x=78;x<180;x+=17)oval(c,x,238,4,6,'#b8b8b1');
  } else if(key==='beaker') {
    oval(c,128,146,40,90,'#e6b5a7');hair(c,128,44,45,27,'#ee762d',22);strands(c,128,30,46,28,'#ffad48',23,90);
    for(let i=0;i<19;i++)curve(c,[[88+i*4,52],[82+i*5,26],[85+i*5,12],[82+i*5,3+i%4*6]],i%2?'#f38d32':'#d86728',2);
    eyes(c,107,149,86,24);softOval(c,128,130,20,26,'#d87a43');
    oval(c,128,189,35,33,'#d6a89c');puppetMouth(c,128,178,31,singing,'#c39288');
  } else if(key==='bunsen') {
    oval(c,47,130,16,24,'#d5cb82');oval(c,209,130,16,24,'#d5cb82');softOval(c,128,142,79,94,'#d9d28a');
    for(const x of [95,161]) {c.beginPath();c.arc(x,102,29,0,TAU);c.strokeStyle='#514039';c.lineWidth=4;c.stroke();}
    line(c,[[66,96],[49,103]],'#514039',4);line(c,[[190,96],[207,103]],'#514039',4);line(c,[[124,102],[132,102]],'#514039',4);
    softOval(c,128,139,19,30,'#d0c77f');puppetMouth(c,128,185,32,singing,'#a49b69');
  } else if(key==='samEagle') {
    oval(c,128,134,77,91,'#7facca');hair(c,53,131,20,31,'#88b3cc',42);hair(c,203,131,20,31,'#88b3cc',43);
    eyes(c,98,157,101,19);for(const x of [98,157])oval(c,x,89,19,10,'#63829c');
    line(c,[[64,78],[101,82],[128,77],[153,82],[192,78]],'#1b222b',14);for(let i=0;i<25;i++)line(c,[[65+i*5,81],[60+i*5,70-i%4*2]],'#1b222b',1.8);
    mouth(c,128,195,37,singing);
    c.beginPath();c.moveTo(98,121);c.bezierCurveTo(125,108,155,107,166,123);c.lineTo(158,170);c.lineTo(128,205);c.lineTo(103,170);c.closePath();c.fillStyle='#78a1c2';c.fill();
    curve(c,[[102,125],[117,117],[138,117],[155,127]],'#acc9dc',3);
    poly(c,[[70,214],[85,203],[98,219],[111,208],[127,226],[143,208],[157,220],[173,205],[187,221],[170,246],[87,246]],'#92b8cf');
  } else if(key==='swedishChef') {
    softOval(c,128,154,74,81,'#edc4ab');hair(c,52,139,19,48,'#b18055');hair(c,202,139,19,48,'#b18055');
    hair(c,96,118,29,16,'#ba8e65',31);hair(c,159,118,29,16,'#ba8e65',32);strands(c,96,112,30,12,'#d7b38a',33,50);strands(c,159,112,30,12,'#d7b38a',34,50);
    softOval(c,128,145,23,29,'#e6ab93');puppetMouth(c,128,190,37,singing,'#ad7c69');hair(c,96,176,35,12,'#b98659',35);hair(c,161,176,35,12,'#b98659',36);
    c.beginPath();c.moveTo(61,83);c.lineTo(49,36);c.quadraticCurveTo(40,11,70,10);c.lineTo(180,6);c.quadraticCurveTo(207,8,202,34);c.lineTo(194,83);c.closePath();c.fillStyle='#f8f5e8';c.fill();
    for(const x of [78,109,148,181])curve(c,[[x,16],[x-5,36],[x+6,48],[x,66]],'#deded6',2);poly(c,[[61,69],[194,69],[193,87],[63,87]],'#fffbed');
  } else if(key==='scooter') {
    oval(c,47,137,17,23,'#dca94b');oval(c,209,137,17,23,'#dca94b');softOval(c,128,148,80,74,'#e4b553');hair(c,128,62,56,26,'#e86d2a',35);strands(c,128,56,62,22,'#ed8b33',36,60);
    eyes(c,100,153,91,19);for(const x of [100,153]) {c.beginPath();c.arc(x,91,23,0,TAU);c.strokeStyle='#5c4835';c.lineWidth=3;c.stroke();}
    line(c,[[77,89],[49,114]],'#5c4835',3);line(c,[[176,89],[207,115]],'#5c4835',3);line(c,[[123,90],[130,90]],'#5c4835',3);puppetMouth(c,128,179,56,singing,'#a78042');
  } else if(key==='janice') {
    oval(c,128,145,98,102,'#e3ba53');softOval(c,128,143,67,74,'#e6bc6d');
    for(const x of [94,159]) {curve(c,[[x-19,109],[x-8,116],[x+9,116],[x+19,109]],'#3e2a28',4);for(let i=0;i<5;i++)line(c,[[x-17+i*8,111],[x-22+i*10,103]],'#39262a',2);}
    c.beginPath();c.moveTo(99,160);c.quadraticCurveTo(119,140,128,153);c.quadraticCurveTo(140,143,158,153);c.quadraticCurveTo(145,182,123,185);c.quadraticCurveTo(112,177,99,160);c.fillStyle='#b96051';c.fill();puppetMouth(c,128,160,26,singing,'#b96051');
    for(const [x,s] of [[54,-1],[202,1]])for(let i=0;i<17;i++)curve(c,[[x+i%3*3,80],[x+s*10,138],[x-s*9,186],[x+s*9+i%4*3,239]],i%3?'#e6c767':'#f6e0a1',2.4);
    oval(c,126,51,68,26,'#b65d62',-.1);poly(c,[[62,51],[187,48],[186,72],[61,73]],'#bd6873');line(c,[[65,72],[187,72]],'#d9988c',3);
  } else if(key==='zoot') {
    hair(c,128,141,95,92,'#305985');softOval(c,128,149,73,77,'#6299ab');
    for(const x of [94,158]) {poly(c,[[x-22,102],[x+22,102],[x+20,127],[x-20,127]],'#252b30');line(c,[[x-14,110],[x+7,106]],'#779296',3);}
    line(c,[[116,108],[135,108]],'#c7c0a1',4);softOval(c,128,148,16,25,'#b9b868');puppetMouth(c,128,191,31,singing,'#405a69');
    hat(c,'#a99563',69);for(let y=36;y<58;y+=5)line(c,[[78,y],[174,y]],'#776b4d',1);for(let x=83;x<170;x+=7)line(c,[[x,28],[x,57]],'#c8b580',.8);
  } else if(key==='floyd') {
    hair(c,128,135,99,105,'#d26537');softOval(c,128,140,70,74,'#c97f8c');eyes(c,99,155,103,18);for(const x of [99,155])oval(c,x,95,19,12,'#b77489');
    oval(c,128,144,26,31,'#ed9a51');puppetMouth(c,128,181,35,singing,'#93646b');hair(c,98,168,30,10,'#e18a48');hair(c,158,168,30,10,'#e18a48');hair(c,128,211,42,28,'#e18a48');strands(c,128,209,35,19,'#f0b269',42,55);
    hat(c,'#65364c',60);oval(c,111,40,61,24,'#854555',-.15);line(c,[[63,60],[182,60]],'#b35c66',5);
  } else if(key==='drTeeth') {
    hair(c,128,150,96,94,'#cb5930');softOval(c,128,143,73,71,'#8ab45c');eyes(c,99,156,112,16);
    for(const x of [99,156]) {c.beginPath();c.ellipse(x,112,25,15,0,0,TAU);c.strokeStyle='#80629b';c.lineWidth=6;c.stroke();}line(c,[[123,112],[132,112]],'#80629b',5);
    puppetMouth(c,128,165,61,singing,'#567443');for(let x=80;x<177;x+=18)poly(c,[[x,163],[x+14,163],[x+14,177],[x,177]],x===116?'#efc43f':'#fff4d1');softOval(c,128,138,20,37,'#e59a43');
    poly(c,[[77,69],[65,9],[185,9],[178,69]],'#634679');line(c,[[73,52],[179,52]],'#b193aa',15);oval(c,127,70,88,10,'#4b3559');
    for(let x=81;x<177;x+=9)line(c,[[x,13],[x+4,44]],'#b098c055',1);oval(c,178,28,9,26,'#ad944f',-.6);
  } else if(key==='lips') {
    hair(c,128,130,104,112,'#d9ae38');softOval(c,128,141,61,68,'#dcba68');
    for(const x of [98,157]) {curve(c,[[x-17,112],[x-4,108],[x+5,114],[x+16,123]],'#533d37',3);oval(c,x,104,16,11,'#caa960',-.3);}
    puppetMouth(c,128,178,38,singing,'#8a6344');softOval(c,128,135,22,28,'#d3698c');
    strands(c,128,78,87,51,'#f2cc58',45,145);strands(c,128,193,93,43,'#e6c35a',46,170);hair(c,128,224,49,17,'#d8b544',47);
  } else if(key==='statler'||key==='waldorf') {
    const s=key==='statler';softOval(c,128,136,s?62:81,s?83:70,'#e5bfa7');
    hair(c,s?67:48,107,16,42,'#dfdfd0',48);hair(c,s?189:208,107,16,42,'#dfdfd0',49);oval(c,s?67:48,153,12,18,'#dcb49b');oval(c,s?189:208,153,12,18,'#dcb49b');
    eyes(c,101,155,106,12);for(const x of [101,155]) {oval(c,x,99,13,8,'#d3ab99');curve(c,[[x-18,88],[x-9,79],[x+10,83],[x+18,93]],'#deded1',6);}
    softOval(c,128,144,s?18:24,s?33:21,'#dfb49b');puppetMouth(c,128,182,34,singing,'#9d7a67');
    if(s) {oval(c,128,210,42,20,'#dfb79e');curve(c,[[98,211],[112,219],[143,220],[158,208]],'#bd9380',2);}
    else {hair(c,104,173,26,9,'#e5e4d8');hair(c,151,173,26,9,'#e5e4d8');oval(c,128,211,49,15,'#dfb79e');}
    for(const y of [65,74])curve(c,[[99,y],[116,y-3],[141,y+3],[155,y]],'#c29983',1.3);
    for(const x of [85,171])curve(c,[[x,127],[x-7,145],[x+3,161],[x,172]],'#ba9079',1.5);
  }
}
export function makePortrait(key,singing=false) {
  return canvasTexture(512,512,c=>{c.scale(2,2);drawPortrait(c,key,singing);});
}
