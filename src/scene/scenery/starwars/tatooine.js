import { W, H, flat, polygon } from './shared.js';
import { TAU } from '../../../core/math.js';

export function makeTatooineScenery() {
  return [
    flat('Tatooine · Twin Suns', -2.25, (ctx) => {
      const g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, '#52435c'); g.addColorStop(0.65, '#d89363'); g.addColorStop(1, '#f0c487');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      for (const [x, y, r, color] of [[1150, 155, 54, '#fff0ba'], [1290, 201, 38, '#ffd1a3']]) {
        ctx.shadowColor = color; ctx.shadowBlur = 30; ctx.fillStyle = color;
        ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
      }
      ctx.shadowBlur = 0;
      polygon(ctx, [[0,470],[240,330],[420,437],[610,350],[870,461],[1160,370],[1600,460],[1600,660],[0,660]], '#ad7761');
    }),
    flat('Mos Eisley · Sandstone Domes', -0.85, (ctx) => {
      for (const [x, y, w, h] of [[40,470,220,150],[330,500,180,140],[1090,455,230,180],[1380,500,180,140]]) {
        ctx.fillStyle = '#d9b78b'; ctx.strokeStyle = '#795b4a'; ctx.lineWidth = 5;
        ctx.beginPath(); ctx.arc(x+w/2, y, w/2, Math.PI, 0);
        ctx.lineTo(x+w,y+h); ctx.lineTo(x,y+h); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#53433e'; ctx.fillRect(x+w*.37,y+30,w*.26,h-30);
      }
      polygon(ctx, [[0,624],[220,590],[520,631],[920,603],[1250,629],[1600,598],[1600,660],[0,660]], '#cda673');
    }),
    flat('Tatooine · Dune Edge', 1.25, (ctx) => {
      polygon(ctx, [[0,630],[350,648],[750,628],[1190,646],[1600,626],[1600,660],[0,660]], '#e1bd82');
      for (const x of [75,1450]) { ctx.fillStyle = '#795b45'; ctx.fillRect(x,560,12,90); ctx.fillRect(x-20,565,53,12); }
    })
  ];
}
