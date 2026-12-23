import { canvasTexture } from '../textureUtils.js';
import { oval, poly, line } from '../../actors/muppets/portraits.js';

function prop(width,w,h,draw) {return {width,make:()=>canvasTexture(w,h,c=>{c.lineCap='round';c.lineJoin='round';draw(c);})};}
function strings(c,a,b,count=4) {
  for(let i=0;i<count;i++)line(c,[[a[0]+i*3,a[1]],[b[0]+i*3,b[1]]],'#e9d9b5',1);
}
function guitar(c,bass) {
  const color=bass?'#ce5839':'#dc9762';
  poly(c,[[107,94],[285,5],[296,23],[122,119]],'#a77c4d');
  oval(c,85,135,63,55,color,-.4);oval(c,125,95,42,34,color,-.4);
  poly(c,[[65,113],[104,82],[139,112],[101,155]],'#f3dfb1');
  line(c,[[104,101],[126,87]],'#342c2b',7);line(c,[[70,130],[87,121]],'#342c2b',7);strings(c,[81,132],[286,15],bass?4:6);
  for(let i=0;i<4;i++)oval(c,271+i*7,10+i%2*10,4,3,'#cbd0cd');
}
function brass(c,trombone=false) {
  line(c,[[29,43],[72,43],[72,74],[trombone?256:145,74],[trombone?256:145,117],[73,117],[73,92],[193,92]],'#92652b',16);
  line(c,[[29,43],[72,43],[72,74],[trombone?256:145,74],[trombone?256:145,117],[73,117],[73,92],[193,92]],'#efc668',10);
  poly(c,[[183,73],[271,40],[271,140],[183,108]],'#e5b44f');oval(c,270,90,16,50,'#9d662b');oval(c,274,90,9,37,'#493221');
  if(!trombone)for(const x of [95,115,135]) {line(c,[[x,59],[x,91]],'#e9d6a3',6);oval(c,x,56,8,4,'#edd9b0');}
}
export const MUPPET_PROPS = {
  electricbass:prop(1.25,320,200,c=>guitar(c,true)),
  electricguitar:prop(1.25,320,200,c=>guitar(c,false)),
  muppetbanjo:prop(1.15,320,210,c=>{
    poly(c,[[111,104],[281,10],[293,26],[125,125]],'#90673d');oval(c,89,142,65,62,'#d9c49c');oval(c,89,142,53,51,'#faf3dc');oval(c,89,142,46,44,'#e9e3ce');
    line(c,[[65,161],[100,142]],'#6e4935',5);strings(c,[76,159],[283,18],5);for(let i=0;i<12;i++) {const a=i*Math.PI/6;oval(c,89+Math.cos(a)*58,142+Math.sin(a)*55,3,3,'#a1aaa7');}
  }),
  muppettrumpet:prop(1.2,300,170,c=>brass(c)),
  trombone:prop(1.4,300,170,c=>brass(c,true)),
  muppetsax:prop(.65,180,320,c=>{
    line(c,[[62,18],[91,31],[92,215],[125,263],[150,246],[147,205]],'#8c6128',25);line(c,[[62,18],[91,31],[92,215],[125,263],[150,246],[147,205]],'#e7bc5d',18);
    poly(c,[[122,224],[104,174],[171,155],[165,219]],'#eec56a');oval(c,139,174,34,12,'#5f4325',-.2);
    for(let i=0;i<7;i++)oval(c,91,63+i*23,12,5,'#e4d293');line(c,[[46,12],[64,19]],'#282b32',11);
  }),
  mayhemdrums:prop(1.8,560,430,c=>{
    for(const [x,y] of [[74,90],[470,75]]) {line(c,[[x,y],[x,400],[x-30,426],[x,400],[x+30,426]],'#c3c5c6',5);oval(c,x,y,68,13,'#e2bf60');}
    for(const [x,y] of [[172,183],[359,174]]) {poly(c,[[x-57,y],[x+57,y],[x+57,y+92],[x-57,y+92]],'#c6383d');oval(c,x,y,57,17,'#f1e6cd');line(c,[[x-45,y+10],[x-45,y+78]],'#d1d0c9',4);}
    oval(c,277,309,103,109,'#b72d38');oval(c,277,309,88,97,'#f2e7c8');oval(c,277,309,76,85,'#252b34');c.fillStyle='#f1c861';c.font='bold 23px Georgia';c.textAlign='center';c.fillText('ELECTRIC',277,293);c.fillText('MAYHEM',277,324);
  }),
  mayhemkeyboard:prop(1.65,450,330,c=>{
    line(c,[[65,160],[365,315],[225,246],[93,316],[225,246],[365,160]],'#b5b6af',9);
    poly(c,[[12,60],[438,60],[438,158],[12,158]],'#943f48');poly(c,[[28,97],[421,97],[421,146],[28,146]],'#fff4d6');
    for(let x=28;x<420;x+=16) {line(c,[[x,98],[x,146]],'#4b4241',1);if(Math.floor(x/16)%7!==0&&Math.floor(x/16)%7!==3)poly(c,[[x+8,97],[x+17,97],[x+17,125],[x+8,125]],'#222531');}
    c.fillStyle='#f7d08d';c.font='bold 17px Georgia';c.fillText('DR. TEETH',26,85);
  }),
  muppetpiano:prop(2.0,540,350,c=>{
    poly(c,[[19,88],[315,13],[522,96],[504,206],[30,206]],'#332a2d');poly(c,[[32,108],[330,108],[330,171],[32,171]],'#f4e9ce');
    for(let x=36;x<330;x+=15) {line(c,[[x,110],[x,172]],'#625347',1);if(Math.floor(x/15)%7!==0)poly(c,[[x+6,110],[x+14,110],[x+14,146],[x+6,146]],'#20232b');}
    for(const x of [45,320,478])poly(c,[[x,202],[x+17,202],[x+14,337],[x-4,337]],'#32292c');
    poly(c,[[19,88],[317,13],[522,96],[317,82]],'#473238');line(c,[[37,98],[487,198]],'#d3a969',3);
  }),
  cheftable:prop(1.25,400,330,c=>{
    poly(c,[[15,166],[385,166],[385,203],[15,203]],'#b78354');for(const x of [34,348])poly(c,[[x,203],[x+18,203],[x+18,327],[x,327]],'#765137');
    oval(c,120,149,78,21,'#bec6c5');poly(c,[[40,117],[201,117],[181,165],[61,165]],'#a8b9bb');oval(c,121,115,82,18,'#dce5de');oval(c,121,112,67,11,'#475762');
    line(c,[[284,153],[310,41]],'#c5a36b',13);oval(c,310,39,17,25,'#cfb885');
  }),
  labbench:prop(1.4,420,330,c=>{
    poly(c,[[10,176],[410,176],[410,211],[10,211]],'#795541');for(const x of [38,367])poly(c,[[x,211],[x+17,211],[x+17,327],[x,327]],'#504034');
    for(const [x,color] of [[95,'#82cf75'],[234,'#b68ada'],[334,'#6cc6d0']]) {poly(c,[[x-12,43],[x+12,43],[x+12,95],[x+39,154],[x-39,154],[x-12,95]],'#d6eadb');poly(c,[[x-29,125],[x+29,125],[x+37,152],[x-37,152]],color);}
    line(c,[[30,26],[30,160],[400,160]],'#c4c9c5',5);
  })
};
