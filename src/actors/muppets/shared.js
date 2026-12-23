import { canvasTexture, roundRectPath } from '../../scene/textureUtils.js';
import { makePortrait, drawPortrait, oval, poly, line } from './portraits.js';
import { mulberry32 } from '../../core/math.js';

const COSTUMES = {
  kermit:['#8bbd48','#8bbd48','#8bbd48'],missPiggy:['#f0cab9','#875ba7','#c6a0d4'],
  fozzie:['#b8893c','#b8893c','#b8893c'],rowlf:['#603b2c','#603b2c','#603b2c'],
  gonzo:['#376786','#9e3e65','#795294'],animal:['#d94332','#a93b2d','#916532'],
  drTeeth:['#8ab45c','#713682','#c86236'],floyd:['#c97f8c','#3d628c','#4b6681'],
  janice:['#e6bc6d','#cc7254','#9e6756'],zoot:['#6299ab','#a96a42','#4e6a87'],
  lips:['#dcba68','#b36743','#7a634c'],scooter:['#e4b553','#41984f','#646aa5'],
  beaker:['#e6b5a7','#e6ece1','#655d50'],bunsen:['#d9d28a','#e6ece1','#746f56'],
  swedishChef:['#edc4ab','#e8e6d5','#6b87a1'],samEagle:['#7facca','#7facca','#7facca']
};
function fabric(c,color,seed,w=256,h=320) {
  const rng=mulberry32(seed);
  c.save();c.globalCompositeOperation='source-atop';
  for(let i=0;i<650;i++) {
    const x=rng()*w,y=rng()*h;
    line(c,[[x,y],[x+(rng()-.5)*3,y+2+rng()*4]],color,.65);
  }
  c.restore();
}
function torso(key,colors) {
  return canvasTexture(256,320,c=>{
    const [skin,coat]=colors;oval(c,128,167,key==='kermit'?74:105,143,coat);
    if(['beaker','bunsen','swedishChef'].includes(key)) {
      poly(c,[[83,12],[128,114],[174,12],[160,194],[98,194]],'#fffbee');line(c,[[128,118],[128,298]],'#989d96',3);
      for(const y of [159,203,247])oval(c,140,y,4,4,'#595f60');
      if(key==='swedishChef') {poly(c,[[74,33],[120,58],[74,79]],'#a94e4c');poly(c,[[181,33],[136,58],[181,79]],'#a94e4c');}
      else poly(c,[[127,43],[112,81],[128,135],[143,81]],key==='bunsen'?'#66813c':'#526d8e');
    }
    if(key==='missPiggy') {oval(c,128,58,50,48,skin);for(let i=0;i<13;i++)oval(c,82+i*7.5,73+Math.sin(i/12*Math.PI)*24,4,5,'#fff5d5');}
    if(key==='gonzo') {for(let y=36;y<312;y+=35)for(let x=51;x<211;x+=35)oval(c,x,y,8,8,'#d59463');poly(c,[[71,13],[128,118],[185,13],[174,128],[128,171],[83,127]],'#733453');}
    if(key==='floyd') {for(const x of [71,184])line(c,[[x,47],[x,287]],'#e3b967',6);for(const y of [110,150,190])line(c,[[90,y],[165,y]],'#e3b967',4);}
    if(key==='drTeeth')for(let y=40;y<295;y+=45)line(c,[[45,y],[200,y+27]],'#d39532',12);
    if(key==='scooter') {poly(c,[[98,10],[128,96],[158,10]],'#e1d756');c.fillStyle='#f2dd8a';c.font='bold 33px Georgia';c.fillText('M',150,141);}
    if(key==='animal') {poly(c,[[53,12],[104,61],[85,200],[42,156]],'#ba4230');poly(c,[[201,12],[149,61],[171,200],[222,156]],'#ba4230');}
    if(key==='swedishChef') {
      c.save();c.globalCompositeOperation='source-atop';
      for(let x=39;x<220;x+=10)line(c,[[x,1],[x,315]],'#82a4ba',3);
      c.restore();poly(c,[[78,145],[176,145],[194,305],[61,305]],'#f3f0df');
      poly(c,[[77,18],[120,43],[80,68]],'#c45981');poly(c,[[177,18],[136,43],[174,68]],'#c45981');
    }
    if(key==='bunsen')poly(c,[[127,43],[112,81],[128,135],[143,81]],'#b35c4f');
    if(key==='beaker') {
      poly(c,[[83,12],[128,63],[174,12],[160,97],[98,97]],'#64796f');
      for(let y=20;y<89;y+=8)for(let x=91;x<168;x+=8)oval(c,x,y,1.4,1.4,'#dbe1cf');
      poly(c,[[127,47],[115,91],[128,139],[141,91]],'#343d35');
    }
    if(key==='fozzie'||key==='rowlf')fabric(c,key==='fozzie'?'#d9b67688':'#ad7c5488',17);
    if(key==='samEagle') {
      for(let i=0;i<17;i++) {const x=50+i*9;line(c,[[x,18],[x+Math.sin(i)*9,82]],'#a6c7d5',4);}
      fabric(c,'#bbd4df66',29);
    }
    if(key==='kermit')fabric(c,'#b4ce7566',11);
  });
}
function limb(key,colors,part) {
  return canvasTexture(128,256,c=>{
    const [skin,coat,pants]=colors,arm=part==='upperArm'||part==='forearm';
    c.fillStyle=arm?(part==='forearm'?skin:coat):pants;roundRectPath(c,38,8,52,237,22);c.fill();c.strokeStyle='#463636';c.lineWidth=2;c.stroke();
    if(part==='forearm') {oval(c,64,218,27,29,key==='missPiggy'?'#c6a0d4':skin);if(key==='kermit')for(let i=0;i<3;i++)oval(c,49+i*14,234,5,14,skin);}
    if(part==='shin')oval(c,67,232,key==='kermit'?40:32,19,key==='missPiggy'?'#764e91':pants);
    if(['fozzie','rowlf','samEagle','kermit'].includes(key))fabric(c,key==='rowlf'?'#ad7c5488':'#e0d6aa55',part.length,128,256);
    if(key==='missPiggy'&&part==='forearm') {
      c.save();c.globalCompositeOperation='source-atop';c.fillStyle='#c6a0d4';c.fillRect(0,0,128,212);c.restore();
    }
  });
}
export function makeMuppetTextures(key) {
  const colors=COSTUMES[key],t={revue:true,head:makePortrait(key),singingHead:makePortrait(key,true),torso:torso(key,colors)};
  for(const part of ['upperArm','forearm','thigh','shin'])for(const side of ['L','R'])t[part+side]=limb(key,colors,part);
  return t;
}
export function makeMuppetCutout(key) {
  const draw = singing => canvasTexture(400,480,c=>{
    c.scale(1.5,1.5);c.translate(5,0);
    poly(c,[[55,212],[198,212],[226,320],[29,320]],key==='statler'?'#656875':'#806c57');
    poly(c,[[98,214],[128,271],[158,214]],'#e9e3d5');poly(c,[[124,232],[117,272],[128,284],[139,272],[132,232]],'#744e4d');
    drawPortrait(c,key,singing);oval(c,57,286,22,12,'#efbaaa');oval(c,199,286,22,12,'#efbaaa');
  });
  const texture = draw(false);
  texture.singingTexture = draw(true);
  texture.noSupportStick=true;
  return texture;
}
