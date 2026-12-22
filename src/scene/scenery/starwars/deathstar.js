import { W, H, flat, polygon, stars } from './shared.js';
import { TAU } from '../../../core/math.js';

export function makeDeathStarScenery() {
  return [
    flat('Death Star · Observation Window', -2.25, (ctx) => {
      stars(ctx); ctx.fillStyle = '#536173'; ctx.beginPath(); ctx.arc(1170,170,102,0,TAU); ctx.fill();
      ctx.strokeStyle = '#283243'; ctx.lineWidth = 7;
      ctx.beginPath(); ctx.moveTo(1070,170); ctx.lineTo(1270,170); ctx.stroke();
      ctx.beginPath(); ctx.arc(1137,137,28,0,TAU); ctx.stroke();
      for (let y=94;y<249;y+=22) {
        ctx.strokeStyle = '#8290a0'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(1100,y); ctx.lineTo(1230,y); ctx.stroke();
      }
      ctx.strokeStyle = '#8798ac'; ctx.lineWidth = 15; ctx.strokeRect(35,35,1530,590);
    }),
    flat('Imperial · Blast Door', -0.85, (ctx) => {
      for (const x of [0,1250]) {
        ctx.fillStyle = '#343e50'; ctx.fillRect(x,0,350,H);
        ctx.strokeStyle = '#7b8ba0'; ctx.lineWidth = 7; ctx.strokeRect(x+22,26,306,608);
        for (let y=65;y<590;y+=66) {
          ctx.fillStyle = '#c7eafa'; ctx.shadowColor = '#78d3ff'; ctx.shadowBlur = 13;
          ctx.fillRect(x+55,y,17,39); ctx.fillRect(x+275,y,17,39); ctx.shadowBlur = 0;
        }
      }
      polygon(ctx, [[350,0],[1250,0],[1190,55],[410,55]], '#536077');
      ctx.fillStyle = '#adb8c6'; ctx.font = 'bold 23px monospace'; ctx.textAlign = 'center';
      ctx.fillText('D E T E N T I O N   B L O C K   A A - 2 3',800,37);
    }),
    flat('Imperial · Control Consoles', 1.25, (ctx) => {
      for (const x of [35,1390]) {
        polygon(ctx, [[x,535],[x+170,535],[x+190,650],[x-10,650]], '#354252');
        for (let i=0;i<5;i++) { ctx.fillStyle = ['#f16a68','#86dbed','#e8d99b'][i%3]; ctx.fillRect(x+15+i*29,557,17,10); }
        ctx.fillStyle = '#90bcc4'; ctx.fillRect(x+30,585,105,35);
      }
      ctx.fillStyle = '#536070'; ctx.fillRect(0,650,W,10);
    })
  ];
}
