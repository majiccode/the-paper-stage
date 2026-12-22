import { W, H, flat, polygon } from './shared.js';
import { TAU } from '../../../core/math.js';

export function makeEndorScenery() {
  return [
    flat('Endor · Forest Moon', -2.25, (ctx) => {
      const g = ctx.createLinearGradient(0,0,0,H); g.addColorStop(0,'#163b40'); g.addColorStop(1,'#708865');
      ctx.fillStyle = g; ctx.fillRect(0,0,W,H);
      ctx.fillStyle = '#d3ddbd'; ctx.beginPath(); ctx.arc(1190,115,55,0,TAU); ctx.fill();
      for (let i=0;i<15;i++) { ctx.fillStyle = i%2?'#385751':'#294b48'; ctx.fillRect(i*117,0,42,H); }
    }),
    flat('Endor · Redwood Wings', 0.55, (ctx) => {
      for (const x of [0,140,1330,1500]) {
        polygon(ctx, [[x,0],[x+75,0],[x+115,660],[x-30,660]], '#5c4938');
        ctx.strokeStyle = '#9c7b51'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x+27,0); ctx.lineTo(x+43,620); ctx.stroke();
      }
      for (const x of [50,160,1410,1530]) for (let i=0;i<7;i++) {
        ctx.fillStyle = i%2?'#477654':'#254f42'; ctx.beginPath(); ctx.ellipse(x+(i%2?40:-40),440+i*28,80,24,i*.4,0,TAU); ctx.fill();
      }
      polygon(ctx, [[0,638],[400,650],[800,640],[1200,652],[1600,638],[1600,660],[0,660]], '#547247');
    })
  ];
}
