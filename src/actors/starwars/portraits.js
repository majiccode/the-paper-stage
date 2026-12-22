import { canvasTexture } from '../../scene/textureUtils.js';
import { mulberry32, TAU } from '../../core/math.js';

function path(ctx, color, points) {
  ctx.beginPath(); points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath();
  ctx.fillStyle = color; ctx.fill(); ctx.strokeStyle = '#171921'; ctx.lineWidth = 2; ctx.stroke();
}
function oval(ctx, x, y, rx, ry, color) { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, TAU); ctx.fillStyle = color; ctx.fill(); }
function line(ctx, color, width, points) { ctx.strokeStyle = color; ctx.lineWidth = width; ctx.beginPath(); points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.stroke(); }

export function makeStarWarsPortrait(key, c) {
  return canvasTexture(512, 512, ctx => {
    ctx.scale(2, 2); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    if (key === 'vader') {
      const g = ctx.createLinearGradient(25, 0, 229, 210); g.addColorStop(0, '#091018'); g.addColorStop(.4, '#36414b'); g.addColorStop(.55, '#141c25'); g.addColorStop(1, '#05080e');
      ctx.beginPath(); ctx.moveTo(20,218);ctx.lineTo(43,88);ctx.bezierCurveTo(45,-4,210,-4,213,88);ctx.lineTo(236,218);ctx.lineTo(180,243);ctx.lineTo(75,243);ctx.closePath();ctx.fillStyle=g;ctx.fill();
      path(ctx,'#353e49',[[78,92],[128,72],[178,92],[185,153],[167,192],[128,230],[89,192],[71,153]]);
      path(ctx,'#10131b',[[73,106],[119,113],[117,137],[81,132]]);path(ctx,'#10131b',[[137,113],[183,106],[175,132],[139,137]]);
      path(ctx,'#89939d',[[128,105],[119,152],[128,168],[137,152]]);
      path(ctx,'#080c12',[[128,149],[95,204],[161,204]]);
      for(let x=110;x<=146;x+=7)line(ctx,'#9a9f9d',3,[[x,179],[x,199]]);
      oval(ctx,85,195,12,11,'#b4bbb9');oval(ctx,171,195,12,11,'#b4bbb9');oval(ctx,85,195,7,6,'#252b34');oval(ctx,171,195,7,6,'#252b34');
      line(ctx,'#677581',3,[[58,82],[76,45],[103,30],[121,27]]);line(ctx,'#788a98',2,[[44,161],[35,212],[66,228]]);
      line(ctx,'#4e5a65',4,[[81,146],[96,160],[82,180]]);line(ctx,'#4e5a65',4,[[175,146],[160,160],[174,180]]);return;
    }
    if (key === 'stormtrooper' || key === 'boba') {
      const white = key === 'boba' ? '#56816c' : '#edf0e8';
      ctx.beginPath();ctx.moveTo(39,226);ctx.lineTo(51,85);ctx.bezierCurveTo(57,13,198,13,205,85);ctx.lineTo(218,225);ctx.quadraticCurveTo(128,253,39,226);ctx.fillStyle=white;ctx.fill();ctx.strokeStyle='#242b32';ctx.lineWidth=4;ctx.stroke();
      if(key==='boba') {
        path(ctx,'#923f37',[[57,91],[199,91],[194,116],[142,122],[142,213],[114,213],[114,122],[61,116]]);
        path(ctx,'#111b22',[[67,99],[189,99],[186,112],[136,116],[136,207],[120,207],[120,116],[70,112]]);
        line(ctx,'#a4ac97',7,[[209,151],[220,69],[220,21]]);path(ctx,'#293b38',[[206,14],[236,14],[236,28],[206,28]]);
        line(ctx,'#d4c192',3,[[75,58],[95,43],[123,41]]);line(ctx,'#bdac85',2,[[57,158],[85,164]]);
      } else {
        path(ctx,'#17212a',[[61,102],[121,113],[109,137],[68,127]]);path(ctx,'#17212a',[[135,113],[195,102],[188,127],[147,137]]);
        line(ctx,'#1d2730',8,[[55,92],[100,85],[154,85],[201,92]]);
        path(ctx,'#b6c1c2',[[104,151],[128,136],[153,151],[171,181],[85,181]]);
        line(ctx,'#283841',6,[[94,168],[112,163],[128,167],[143,163],[161,168]]);
        for(let x=105;x<=151;x+=10)line(ctx,'#202c35',3,[[x,158],[x,172]]);
        oval(ctx,71,198,17,17,'#ccd6d5');oval(ctx,184,198,17,17,'#ccd6d5');oval(ctx,71,198,9,10,'#222c32');oval(ctx,184,198,9,10,'#222c32');
        path(ctx,'#dce3df',[[99,188],[157,188],[170,222],[86,222]]);
        for(const x of [49,193])for(let y=146;y<181;y+=9)line(ctx,'#4a687c',2,[[x,y],[x+13,y+4]]);
      }return;
    }
    if(key==='r2d2') {
      ctx.beginPath();ctx.arc(128,131,100,Math.PI,0);ctx.lineTo(228,190);ctx.lineTo(28,190);ctx.closePath();ctx.fillStyle='#b9c6cd';ctx.fill();
      for(const [x,w] of [[52,30],[100,41],[159,34]])path(ctx,'#27659b',[[x,66],[x+w,66],[x+w+8,102],[x-5,102]]);
      ctx.fillStyle='#346ca5';ctx.fillRect(29,128,198,25);oval(ctx,127,130,23,24,'#101b29');oval(ctx,121,124,8,8,'#4c687d');oval(ctx,175,143,9,9,'#e55946');
      line(ctx,'#e1e5e3',4,[[33,162],[223,162]]);ctx.fillStyle='#eef0df';ctx.fillRect(40,185,176,55);return;
    }
    const yoda = key==='yoda', gold = key==='c3po', emperor=key==='emperor';
    if(yoda) {path(ctx,'#73946a',[[75,91],[3,61],[17,112],[66,144]]);path(ctx,'#73946a',[[181,91],[253,61],[239,112],[190,144]]);}
    if(emperor || key==='obiwan') oval(ctx,128,121,99,116,emperor?'#171522':'#8c735a');
    const skin = ctx.createRadialGradient(107,110,8,133,146,101); skin.addColorStop(0,gold?'#f2d98e':yoda?'#b0bf88':emperor?'#d9cbb9':c.skin);skin.addColorStop(1,gold?'#9d7135':yoda?'#617d53':emperor?'#817263':'#bf8e72');
    oval(ctx,128,139,yoda?75:67,yoda?85:94,skin);
    if(key==='chewbacca') {
      oval(ctx,128,125,95,113,'#795132');const rng=mulberry32(515);
      for(let i=0;i<450;i++){const x=47+rng()*164,y=26+rng()*205;if(((x-128)/84)**2+((y-133)/106)**2>1)continue;line(ctx,i%3?'#aa8050':'#4f3525',1,[[x,y],[x+(x-128)*.06,y+8+rng()*13]]);}
      oval(ctx,128,162,44,42,'#a68c64');oval(ctx,128,146,20,14,'#272321');path(ctx,'#30221e',[[96,180],[161,178],[155,201],[105,201]]);
      for(let x=107;x<155;x+=10)path(ctx,'#eee0bb',[[x,181],[x+7,181],[x+5,190]]);
    } else if(!gold&&!yoda&&!emperor) {
      if(key==='leia') {
        oval(ctx,39,138,32,43,c.hair);oval(ctx,217,138,32,43,c.hair);
        for(const x of [39,217])for(const r of [10,19,27]){ctx.strokeStyle='#8f6c53';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(x,138,r,r*1.2,0,0,TAU);ctx.stroke();}
      }
      const hairColor=key==='obiwan'?'#c0bdb1':c.hair;
      ctx.beginPath();ctx.moveTo(54,122);ctx.bezierCurveTo(43,62,80,24,131,24);ctx.bezierCurveTo(196,13,216,76,198,125);ctx.lineTo(179,91);ctx.lineTo(163,72);ctx.quadraticCurveTo(146,106,112,80);ctx.quadraticCurveTo(88,105,64,106);ctx.closePath();ctx.fillStyle=hairColor;ctx.fill();
      for(let i=0;i<10;i++)line(ctx,key==='luke'?'#e0c086':key==='obiwan'?'#e5dfd0':'#8e6b4a',1.5,[[70+i*11,75],[80+i*10,52],[107+i*7,40]]);
      if(key==='obiwan'){path(ctx,'#c9c5b5',[[74,158],[101,178],[128,170],[157,177],[183,158],[170,210],[128,234],[88,211]]);}
    }
    for(const x of [101,155]) {
      if(gold){oval(ctx,x,126,16,17,'#786033');oval(ctx,x,126,11,12,'#f9e4a4');oval(ctx,x,126,4,5,'#a28136');}
      else {oval(ctx,x,131,yoda?14:15,8,'#ece5d4');oval(ctx,x+2,131,7,8,key==='luke'?'#568899':yoda?'#795732':'#624d38');oval(ctx,x+2,131,3,5,'#171d22');oval(ctx,x,128,2,2,'#fff');line(ctx,'#382d27',2,[[x-15,128],[x,120],[x+14,125]]);}
    }
    line(ctx,gold?'#937038':'#604337',3,[[86,109],[101,105],[113,109]]);line(ctx,gold?'#937038':'#604337',3,[[142,109],[155,104],[171,110]]);
    line(ctx,gold?'#9a7133':'#a36e55',2,[[129,137],[120,162],[132,166],[141,161]]);
    if(key!=='chewbacca') {line(ctx,gold?'#4f412a':'#7e4c43',2.5,[[108,188],[127,191],[150,184]]);line(ctx,gold?'#edd59a':'#ddb095',1.5,[[117,198],[135,199]]);}
    if(yoda||emperor||key==='obiwan')for(const [x,y,w]of[[95,87,58],[102,96,46],[79,145,16],[160,145,16],[103,209,50]])line(ctx,yoda?'#4e6745':'#8b7565',1.3,[[x,y],[x+w*.5,y-3],[x+w,y]]);
    if(gold) {line(ctx,'#876333',3,[[128,48],[128,98]]);for(const x of [55,201])oval(ctx,x,144,9,17,'#b38b48');line(ctx,'#937038',2,[[81,168],[91,213],[127,229],[164,212],[178,168]]);}
  });
}
