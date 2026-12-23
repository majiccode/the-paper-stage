import { canvasTexture, roundRectPath } from '../../scene/textureUtils.js';
import { makePortrait, drawPortrait, oval, poly, line } from './portraits.js';

const COSTUMES = {
  kermit:['#70ba38','#70ba38','#70ba38'],missPiggy:['#f7c2bf','#875ba7','#c6a0d4'],
  fozzie:['#d39243','#d39243','#d39243'],rowlf:['#75462d','#75462d','#75462d'],
  gonzo:['#4a8ba8','#9e3e65','#795294'],animal:['#ea8551','#a93b2d','#916532'],
  drTeeth:['#65a942','#713682','#c86236'],floyd:['#da8179','#3d628c','#4b6681'],
  janice:['#edbe77','#cc7254','#9e6756'],zoot:['#70b2bc','#a96a42','#4e6a87'],
  lips:['#e8b83f','#b36743','#7a634c'],scooter:['#ec9b44','#41984f','#646aa5'],
  beaker:['#efb599','#e6ece1','#655d50'],bunsen:['#c9d47c','#e6ece1','#746f56'],
  swedishChef:['#efba98','#e8e6d5','#6b87a1'],samEagle:['#78a9cc','#78a9cc','#78a9cc']
};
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
  });
}
function limb(key,colors,part) {
  return canvasTexture(128,256,c=>{
    const [skin,coat,pants]=colors,arm=part==='upperArm'||part==='forearm';
    c.fillStyle=arm?(part==='forearm'?skin:coat):pants;roundRectPath(c,38,8,52,237,22);c.fill();c.strokeStyle='#463636';c.lineWidth=2;c.stroke();
    if(part==='forearm') {oval(c,64,218,27,29,key==='missPiggy'?'#c6a0d4':skin);if(key==='kermit')for(let i=0;i<3;i++)oval(c,49+i*14,234,5,14,skin);}
    if(part==='shin')oval(c,67,232,key==='kermit'?40:32,19,key==='missPiggy'?'#764e91':pants);
  });
}
export function makeMuppetTextures(key) {
  const colors=COSTUMES[key],t={head:makePortrait(key),singingHead:makePortrait(key,true),torso:torso(key,colors)};
  for(const part of ['upperArm','forearm','thigh','shin'])for(const side of ['L','R'])t[part+side]=limb(key,colors,part);
  return t;
}
export function makeMuppetCutout(key) {
  const texture=canvasTexture(400,480,c=>{
    c.scale(1.5,1.5);c.translate(5,0);
    poly(c,[[55,212],[198,212],[226,320],[29,320]],key==='statler'?'#656875':'#806c57');
    poly(c,[[98,214],[128,271],[158,214]],'#e9e3d5');poly(c,[[124,232],[117,272],[128,284],[139,272],[132,232]],'#744e4d');
    drawPortrait(c,key);oval(c,57,286,22,12,'#efbaaa');oval(c,199,286,22,12,'#efbaaa');
  });
  texture.noSupportStick=true;
  return texture;
}
