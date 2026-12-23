import { clamp } from '../core/math.js';

function number(value, fallback, min = 0, max = Infinity) {
  const n = value == null ? fallback : Number(value);
  if (!Number.isFinite(n) || n < min || n > max) throw new Error(`Invalid lighting value: ${value}`);
  return n;
}

export function normalizeLighting(raw = {}) {
  if (typeof raw === 'string') raw = { mode: raw };
  const mode = raw.mode ?? 'full';
  if (!['full', 'blackout', 'spots', 'flash'].includes(mode)) throw new Error(`Unknown lighting mode "${mode}".`);
  const color = raw.color ?? '#fff0d4';
  if (!/^#[0-9a-f]{6}$/i.test(color)) throw new Error('Light colors must be six-digit hex colors.');
  const spots = (raw.spots ?? (raw.actor ? [{ ...raw, id: raw.id ?? raw.actor }] : [])).map((spot, i) => {
    const color = spot.color ?? raw.color ?? '#fff0d4';
    if (!/^#[0-9a-f]{6}$/i.test(color)) throw new Error('Spot colors must be six-digit hex colors.');
    return {
      id: String(spot.id ?? spot.actor ?? `spot-${i}`), actor: spot.actor ?? null, color,
      x: number(spot.x, 0, -30), y: number(spot.y, 1.2, -5), z: number(spot.z, 3, -10),
      intensity: number(spot.intensity, 1, 0, 1), radius: number(spot.radius, 1.5, 0.1, 15),
      softness: number(spot.softness, 0.4, 0.01, 0.95),
      shadow: number(spot.shadow, 0.7, 0, 1),
      position: {
        x: number(spot.position?.x, -3, -30), y: number(spot.position?.y, 4, 0.1, 30),
        z: number(spot.position?.z, 8, -20, 30)
      }
    };
  });
  return {
    ...raw, mode, color, spots,
    at: number(raw.at, 0), duration: number(raw.duration, mode === 'flash' ? 0.16 : 1),
    intensity: number(raw.intensity, 1, 0, 1),
    ambient: number(raw.ambient, mode === 'full' ? number(raw.intensity, 1, 0, 1) : 0, 0, 1)
  };
}

// Paint a projected paper card as two affine triangles on a screen-space canvas.
function quad(ctx, image, points) {
  if (points.some(p => !p)) return;
  const w = image.width, h = image.height;
  for (const indices of [[0, 1, 2], [0, 2, 3]]) {
    const uv = [[0,0],[w,0],[w,h],[0,h]];
    const [i,j,k] = indices, [u0,v0] = uv[i], [u1,v1] = uv[j], [u2,v2] = uv[k];
    const a = points[i], b = points[j], c = points[k];
    const d = (u1-u0)*(v2-v0)-(u2-u0)*(v1-v0);
    const ax = ((b.x-a.x)*(v2-v0)-(c.x-a.x)*(v1-v0))/d;
    const bx = ((c.x-a.x)*(u1-u0)-(b.x-a.x)*(u2-u0))/d;
    const ay = ((b.y-a.y)*(v2-v0)-(c.y-a.y)*(v1-v0))/d;
    const by = ((c.y-a.y)*(u1-u0)-(b.y-a.y)*(u2-u0))/d;
    ctx.save();ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.lineTo(c.x,c.y);ctx.closePath();ctx.clip();
    ctx.setTransform(ax,ay,bx,by,a.x-ax*u0-bx*v0,a.y-ay*u0-by*v0);
    ctx.drawImage(image,0,0);ctx.restore();
  }
}

function canvas() { return document.createElement('canvas'); }
function mixColor(a, b, u) {
  const rgb = c => [1,3,5].map(i => parseInt(c.slice(i,i+2),16));
  const x=rgb(a), y=rgb(b);
  return `#${x.map((v,i)=>Math.round(v+(y[i]-v)*u).toString(16).padStart(2,'0')).join('')}`;
}

export class StageLighting {
  constructor() {
    this.mask = canvas(); this.tint = canvas(); this.shadows = canvas(); this.receiver = canvas();
    this.silhouettes = new WeakMap();
    this.reset();
  }

  reset(raw = { mode: 'full' }) {
    const cue = normalizeLighting(raw);
    this.ambient = cue.ambient; this.color = cue.color;
    this.spots = cue.mode === 'blackout' ? [] : cue.spots;
    this.transition = null; this.flashes = []; this.flashCount = 0;
  }

  cue(raw) {
    const cue = normalizeLighting(raw);
    if (cue.mode === 'flash') { this.flash(cue); return; }
    this.transition = {
      elapsed: 0, duration: cue.duration,
      from: { ambient: this.ambient, color: this.color, spots: this.spots.map(s=>({...s})) },
      to: { ambient: cue.ambient, color: cue.color, spots: cue.mode === 'blackout' ? [] : cue.spots }
    };
    if (cue.duration === 0) this.update(0);
  }

  flash({ color = '#ffffff', intensity = 0.9, duration = 0.16, point = null } = {}) {
    this.flashes.push({ color, intensity, duration: Math.max(0.02,duration), elapsed: 0, point });
    this.flashCount++;
  }

  update(dt) {
    if (this.transition) {
      const t=this.transition;t.elapsed+=dt;
      const u=t.duration===0?1:clamp(t.elapsed/t.duration,0,1), k=u*u*(3-2*u);
      this.ambient=t.from.ambient+(t.to.ambient-t.from.ambient)*k;
      this.color=mixColor(t.from.color,t.to.color,k);
      const ids=new Set([...t.from.spots,...t.to.spots].map(s=>s.id));
      this.spots=[...ids].map(id=>{
        const a=t.from.spots.find(s=>s.id===id),b=t.to.spots.find(s=>s.id===id);
        const src=a??{...b,intensity:0},dst=b??{...a,intensity:0};
        const s={...dst,color:mixColor(src.color,dst.color,k)};
        for(const key of ['intensity','radius','softness','shadow','x','y','z'])s[key]=src[key]+(dst[key]-src[key])*k;
        s.position=Object.fromEntries(['x','y','z'].map(key=>[key,src.position[key]+(dst.position[key]-src.position[key])*k]));
        return s;
      });
      if(u===1)this.transition=null;
    }
    for(const f of this.flashes)f.elapsed+=dt;
    this.flashes=this.flashes.filter(f=>f.elapsed<f.duration);
  }

  resolve(spot, actors) {
    const actor=spot.actor && actors.find(a=>a.name.toLowerCase()===String(spot.actor).toLowerCase()||a.id===spot.actor);
    if(spot.actor && (!actor || !actor.visible))return null;
    return { ...spot, actor, target: actor?{x:actor.x,y:actor.y+0.35,z:actor.z}:{x:spot.x,y:spot.y,z:spot.z} };
  }

  size(renderer) {
    for(const c of [this.mask,this.tint,this.shadows,this.receiver]) {
      if(c.width!==renderer.width||c.height!==renderer.height){c.width=renderer.width;c.height=renderer.height;}
    }
  }

  screen(renderer, image) {
    renderer.updateTexture(image);
    renderer.drawAffineQuad(image,{x:0,y:0},{x:renderer.width,y:0},{x:renderer.width,y:renderer.height},{x:0,y:renderer.height});
  }

  silhouette(texture) {
    if(!this.silhouettes.has(texture)) {
      const c=canvas();c.width=texture.width;c.height=texture.height;
      const ctx=c.getContext('2d');ctx.drawImage(texture,0,0);ctx.globalCompositeOperation='source-in';ctx.fillStyle='#000';ctx.fillRect(0,0,c.width,c.height);
      this.silhouettes.set(texture,c);
    }
    return this.silhouettes.get(texture);
  }

  drawShadows(renderer, cards, actors, surface) {
    const lights=this.spots.map(s=>this.resolve(s,actors)).filter(s=>s&&s.intensity>0.01&&s.shadow>0);
    // Full wash has a broad front-of-house source as well.
    if(this.ambient>0.01)lights.push({intensity:this.ambient,shadow:0.45,position:{x:-3,y:4,z:8},target:null});
    if(!lights.length)return;
    if(this.ambient>=0.98&&this.spots.length===0&&this.flashes.length===0)return;
    this.size(renderer);
    const ctx=this.shadows.getContext('2d');ctx.clearRect(0,0,this.shadows.width,this.shadows.height);
    for(const light of lights)for(const card of cards) {
      const center=card.corners.reduce((a,p)=>a.map((v,i)=>v+p[i]/4),[0,0,0]);
      if (!surface.floor && center[2] <= surface.z) continue;
      if(light.target && Math.hypot(center[0]-light.target.x,(center[1]-light.target.y)*0.7)>light.radius*1.3)continue;
      const L=light.position;
      const projected=card.corners.map(p=>{
        const denom=surface.floor?p[1]-L.y:p[2]-L.z;
        const t=((surface.floor?0:surface.z)-(surface.floor?L.y:L.z))/denom;
        if(!Number.isFinite(t)||t<1||t>12)return null;
        const q=[L.x+(p[0]-L.x)*t,L.y+(p[1]-L.y)*t,L.z+(p[2]-L.z)*t];
        return renderer.project(...q);
      });
      ctx.globalAlpha=light.shadow*light.intensity*0.55;
      quad(ctx,this.silhouette(card.texture),projected);
    }
    ctx.globalAlpha=1;
    const receiver=this.receiver.getContext('2d');receiver.clearRect(0,0,this.receiver.width,this.receiver.height);
    if(surface.texture)quad(receiver,surface.texture,surface.corners.map(p=>renderer.project(...p)));
    else {receiver.fillStyle='#fff';receiver.beginPath();surface.corners.map(p=>renderer.project(...p)).forEach((p,i)=>{if(p)i?receiver.lineTo(p.x,p.y):receiver.moveTo(p.x,p.y);});receiver.closePath();receiver.fill();}
    ctx.globalCompositeOperation='destination-in';ctx.drawImage(this.receiver,0,0);ctx.globalCompositeOperation='source-over';
    this.screen(renderer,this.shadows);
    // Flush before reusing this canvas for another receiver.
    renderer.end();
  }

  render(renderer, actors) {
    this.size(renderer);
    if(this.ambient>=0.98&&this.spots.length===0&&this.flashes.length===0)return;
    const ctx=this.mask.getContext('2d'),tint=this.tint.getContext('2d');
    ctx.clearRect(0,0,this.mask.width,this.mask.height);tint.clearRect(0,0,this.tint.width,this.tint.height);
    ctx.fillStyle=`rgba(0,0,0,${1-this.ambient})`;ctx.fillRect(0,0,this.mask.width,this.mask.height);
    if(this.ambient>0&&this.color!=='#ffffff'){tint.fillStyle=this.color;tint.globalAlpha=this.ambient*0.12;tint.fillRect(0,0,this.tint.width,this.tint.height);tint.globalAlpha=1;}
    for(const raw of this.spots) {
      const s=this.resolve(raw,actors);if(!s||s.intensity<=0)continue;
      const p=renderer.project(s.target.x,s.target.y,s.target.z);if(!p)continue;
      const radius=p.scale*s.radius;
      ctx.save();ctx.translate(p.x,p.y);ctx.scale(0.78,1.05);
      const g=ctx.createRadialGradient(0,0,radius*(1-s.softness),0,0,radius);g.addColorStop(0,`rgba(0,0,0,${s.intensity})`);g.addColorStop(1,'rgba(0,0,0,0)');
      ctx.globalCompositeOperation='destination-out';ctx.fillStyle=g;ctx.fillRect(-radius,-radius,radius*2,radius*2);ctx.restore();
      tint.save();tint.translate(p.x,p.y);tint.scale(0.78,1.05);
      const cg=tint.createRadialGradient(0,0,0,0,0,radius);cg.addColorStop(0,s.color);cg.addColorStop(1,`${s.color}00`);
      tint.globalAlpha=s.intensity*0.23;tint.fillStyle=cg;tint.fillRect(-radius,-radius,radius*2,radius*2);tint.restore();
    }
    for(const f of this.flashes) {
      const strength=f.intensity*(1-f.elapsed/f.duration);
      ctx.save();ctx.globalCompositeOperation='destination-out';ctx.fillStyle=`rgba(0,0,0,${strength})`;ctx.fillRect(0,0,this.mask.width,this.mask.height);ctx.restore();
      tint.save();tint.fillStyle=f.color;tint.globalAlpha=strength*0.3;tint.fillRect(0,0,this.tint.width,this.tint.height);tint.restore();
    }
    this.screen(renderer,this.mask);this.screen(renderer,this.tint);
    for(const f of this.flashes) {
      const strength=f.intensity*(1-f.elapsed/f.duration);
      renderer.fillPolyWorld([[-9,0,-3.2],[9,0,-3.2],[9,7,-3.2],[-9,7,-3.2]],f.color,strength*0.25);
      if(f.point){const p=renderer.project(...f.point);if(p)renderer.drawGlow(p.x,p.y,130,f.color,strength);}
    }
  }
}
