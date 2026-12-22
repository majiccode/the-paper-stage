import { canvasTexture, roundRectPath } from './textureUtils.js';
import { clamp } from '../core/math.js';

export function normalizeDialogue(raw) {
  if (!raw || typeof raw.text !== 'string' || !raw.text.trim()) throw new Error('Dialogue needs non-empty text.');
  const cue = { ...raw, text: raw.text.trim(), at: Number(raw.at ?? 0), duration: Number(raw.duration ?? 3.5), drop: Number(raw.drop ?? 0.45), pull: Number(raw.pull ?? 0.2) };
  if (![cue.at, cue.duration, cue.drop, cue.pull].every(Number.isFinite) || cue.at < 0 || cue.duration <= 0 || cue.drop <= 0 || cue.pull <= 0 || cue.drop + cue.pull >= cue.duration) throw new Error('Invalid dialogue timing.');
  return cue;
}

function makeCard(cue, actor) {
  const width = 680;
  const lines = [];
  const measure = document.createElement('canvas').getContext('2d');
  measure.font = '42px Georgia';
  for (const paragraph of cue.text.split('\n')) {
    let line = '';
    for (const word of paragraph.split(/\s+/)) {
      if (line && measure.measureText(`${line} ${word}`).width > width - 76) { lines.push(line); line = word; }
      else line = line ? `${line} ${word}` : word;
    }
    lines.push(line);
  }
  return canvasTexture(width, 105 + lines.length * 54, (ctx, w, h) => {
    ctx.fillStyle = '#f6ead1'; ctx.strokeStyle = '#715440'; ctx.lineWidth = 6;
    roundRectPath(ctx, 5, 5, w - 10, h - 10, 20); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#87613b'; ctx.font = 'bold 25px sans-serif'; ctx.fillText(actor.name.toUpperCase(), 35, 40);
    ctx.fillStyle = '#28212a'; ctx.font = '42px Georgia';
    lines.forEach((line, i) => ctx.fillText(line, 35, 92 + i * 54));
    for (const x of [35, w - 35]) { ctx.beginPath(); ctx.arc(x, 16, 5, 0, Math.PI * 2); ctx.fillStyle = '#78634b'; ctx.fill(); }
  });
}

export class DialogueCards {
  constructor() { this.cards = []; }
  reset() { this.cards = []; }
  start(cue, actor) {
    // A new line replaces that actor's old card rather than stacking on their head.
    this.cards = this.cards.filter(c => c.actor !== actor);
    this.cards.push({ cue, actor, time: 0, texture: makeCard(cue, actor) });
  }
  update(dt) {
    for (const card of this.cards) card.time += dt;
    this.cards = this.cards.filter(c => c.time < c.cue.duration);
  }
  render(renderer, lighting) {
    for (const card of this.cards) {
      const { cue, actor, texture, time } = card;
      if (!actor.visible) continue;
      const brightness = lighting.ambient + lighting.spots.reduce((v, s) => v + (s.actor === actor.name ? s.intensity : 0), 0);
      if (brightness < 0.02) continue;
      const head = actor.parts.head ?? { y: actor.y + 0.4 };
      const p = renderer.project(actor.x, head.y + 1.25, actor.z + 0.1);
      const rig = renderer.project(actor.x, 7.45, actor.z);
      if (!p || !rig) continue;
      const down = clamp(time / cue.drop, 0, 1);
      const up = clamp((time - (cue.duration - cue.pull)) / cue.pull, 0, 1);
      const travel = down * down * (3 - 2 * down) * (1 - up * up);
      const width = Math.min(renderer.width - 24, Math.min(520, Math.max(340, p.scale * 4.1)));
      const height = width * texture.height / texture.width;
      const x = clamp(p.x - width / 2, 12, renderer.width - width - 12);
      const y = -height - 35 + (Math.max(35, p.y - height / 2) + height + 35) * travel;
      for (const sx of [x + 18, x + width - 18]) renderer.strokeScreenPath([{ x: sx, y: Math.min(rig.y, 0) }, { x: sx, y: y + 7 }], 'rgba(193,184,163,0.35)', 0.7, 1);
      renderer.drawAffineQuad(texture, { x, y }, { x: x + width, y }, { x: x + width, y: y + height }, { x, y: y + height }, { alpha: clamp(brightness, 0, 1), shadow: { dx: 3, dy: 4, alpha: 0.35 } });
    }
  }
}
