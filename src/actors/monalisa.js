import { canvasTexture } from '../scene/textureUtils.js';
import { clamp, smoothstep, TAU } from '../core/math.js';

// Feature coordinates refer to the supplied 575 × 608 photograph.
const BORDER = 32, W = 639, H = 672;
export function makeMonaLisaTexture() {
  const texture = canvasTexture(W, H, () => {});
  texture.noSupportStick = true;
  texture.suspendedPainting = true;
  const image = new Image();
  image.src = new URL('../../assets/monalisa.jpg', import.meta.url).href;
  texture.ready = image.decode().then(() => { paint(0, 0, 0, 0); }).catch(error => {
    texture.loadError = error;
  });
  let lastFrame = null;
  const mischiefSeed = Math.random() * 1000;
  const randomFor = slot => {
    const n = Math.sin(slot * 127.1 + mischiefSeed * 311.7) * 43758.5453;
    return n - Math.floor(n);
  };
  function oval(c, x, y, rx, ry, color) {
    c.fillStyle = color; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.fill();
  }
  function paint(open, blink, expression, gaze, smile = 0, tongue = 0) {
    const c = texture.getContext('2d'); c.clearRect(0, 0, W, H);
    const gold = c.createLinearGradient(0, 0, W, H);
    gold.addColorStop(0, '#f2dba0'); gold.addColorStop(0.2, '#a17a3c'); gold.addColorStop(0.5, '#e6c27a'); gold.addColorStop(0.8, '#7e572e'); gold.addColorStop(1, '#d8b56c');
    c.fillStyle = gold; c.fillRect(0, 0, W, H);
    c.strokeStyle = '#4e3521'; c.lineWidth = 5; c.strokeRect(3, 3, W - 6, H - 6);
    for (const inset of [9, 16, 25]) { c.strokeStyle = inset === 16 ? '#f7dfaa' : '#644b2c'; c.lineWidth = 2; c.strokeRect(inset, inset, W - inset * 2, H - inset * 2); }
    for (let x = 40; x < W - 30; x += 24) for (const y of [16, H - 16]) oval(c, x, y, 5, 3, '#71502c');
    c.drawImage(image, BORDER, BORDER, 575, 608);
    c.save(); c.translate(BORDER, BORDER);
    if (open > 0.01) {
      // Blend the original smile's pixels around a painted mouth cavity.
      c.save(); c.beginPath(); c.ellipse(259, 198, 27, 13 + open * 14, -0.025, 0, TAU); c.clip();
      c.drawImage(image, 230, 202, 59, 19, 230, 188, 59, 33 + open * 11); c.restore();
      oval(c, 259, 198 + open * 5, 23 + expression * 2, 2 + open * 16, '#422a24');
      c.strokeStyle = '#78503c'; c.lineWidth = 2.5; c.beginPath(); c.ellipse(259, 198 + open * 5, 24 + expression * 2, 3 + open * 16, -0.025, 0, TAU); c.stroke();
      if (open > 0.32) {
        c.save(); c.beginPath(); c.ellipse(259, 198 + open * 5, 22, 1 + open * 15, 0, 0, TAU); c.clip();
        c.fillStyle = '#d8c59a'; c.fillRect(244, 195, 31, 3 + open * 2);
        oval(c, 260, 204 + open * 11, 12, 4, '#c44f57'); c.restore();
      }
      c.strokeStyle = '#d0a66a'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(246, 204 + open * 19); c.quadraticCurveTo(258, 210 + open * 19, 272, 203 + open * 19); c.stroke();
    }
    if (smile > 0.01 || tongue > 0.01) {
      c.save(); c.globalAlpha = Math.max(smile, tongue);
      c.beginPath(); c.ellipse(259, 201, 31, 22, 0, 0, TAU); c.clip();
      c.drawImage(image, 230, 207, 59, 15, 230, 188, 59, 33);
      c.fillStyle = '#4c3027'; c.beginPath(); c.moveTo(234, 195);
      c.quadraticCurveTo(259, 207, 284, 194); c.quadraticCurveTo(261, 222, 234, 195); c.fill();
      c.strokeStyle = '#8e6047'; c.lineWidth = 2; c.stroke();
      c.fillStyle = '#dfcda3'; c.beginPath(); c.moveTo(239, 198);
      c.quadraticCurveTo(259, 205, 279, 197); c.quadraticCurveTo(259, 211, 239, 198); c.fill();
      c.restore();
      if (tongue > 0.01) {
        c.save(); c.globalAlpha = tongue;
        const tip = 207 + tongue * 17;
        const pink = c.createLinearGradient(0, 202, 0, tip); pink.addColorStop(0, '#a52b3e'); pink.addColorStop(1, '#ed6375');
        c.fillStyle = pink; c.beginPath(); c.moveTo(250, 205); c.quadraticCurveTo(259, 201, 269, 205);
        c.bezierCurveTo(270, tip + 5, 250, tip + 5, 250, 205); c.fill();
        c.strokeStyle = '#87273b'; c.lineWidth = 1.2; c.stroke();
        c.beginPath(); c.moveTo(259, 207); c.lineTo(260, tip - 3); c.stroke(); c.restore();
      }
    }
    for (const [x, y, rx] of [[230, 127, 16], [287, 126, 19]]) {
      if (blink > 0.04) {
        c.save(); c.beginPath(); c.ellipse(x, y, rx + 3, 9, 0, 0, TAU); c.clip();
        c.drawImage(image, x - rx - 3, y - 19, (rx + 3) * 2, 12, x - rx - 3, y - 8, (rx + 3) * 2, 18);
        c.globalAlpha = blink; const lid = c.createLinearGradient(0, y - 7, 0, y + 7); lid.addColorStop(0, '#9a773f'); lid.addColorStop(1, '#c29b57'); c.fillStyle = lid; c.fillRect(x - rx - 3, y - 8, (rx + 3) * 2, 18);
        c.strokeStyle = '#514027'; c.lineWidth = 1.7; c.beginPath(); c.moveTo(x - rx, y + 1); c.quadraticCurveTo(x, y + 5, x + rx, y); c.stroke(); c.restore();
      } else if (Math.abs(gaze) > 0.08) {
        c.globalAlpha = 0.35; oval(c, x + gaze * 2.5, y, 3, 3.5, '#302c20'); c.globalAlpha = 1;
      }
      if (expression > 0.1) {
        c.globalAlpha = expression * 0.28; c.strokeStyle = '#63512e'; c.lineWidth = 2; c.beginPath(); c.moveTo(x - rx, y - 14 - expression * 2); c.quadraticCurveTo(x, y - 20 - expression * 3, x + rx, y - 15); c.stroke(); c.globalAlpha = 1;
      }
    }
    c.restore();
    for (const x of [24, W - 24]) { oval(c, x, 18, 5, 5, '#30251e'); oval(c, x, 17, 2, 2, '#e4d09a'); }
  }
  texture.animatePortrait = (actor, renderer) => {
    if (!image.complete || !image.naturalWidth) return;
    const face = actor.portraitPose ?? { time: 0, alive: 0, singing: false };
    const frame = Math.floor(face.time * 24);
    const key = `${frame}:${face.alive > 0}:${face.singing}`;
    if (key === lastFrame) return;
    lastFrame = key;
    const t = face.time, alive = face.alive;
    const cycle = (t + 0.8) % 4.9;
    const blink = alive * (smoothstep(0, 0.09, cycle) * (1 - smoothstep(0.11, 0.22, cycle)));
    const open = face.singing ? alive * clamp(0.38 + 0.27 * Math.sin(t * 17) + 0.23 * Math.sin(t * 29 + 0.5), 0.08, 0.95) : 0;
    const expression = alive * (0.4 + 0.4 * Math.sin(t * 0.67));
    // Choose a fresh little expression each irregularly offset time slot, once per replay.
    const slot = Math.floor(t / 2.7), local = t % 2.7;
    const choice = randomFor(slot), start = 0.15 + randomFor(slot + 701) * 0.55;
    const envelope = smoothstep(start, start + 0.25, local) * (1 - smoothstep(start + 1.25, start + 1.6, local));
    const playful = face.singing ? 0 : alive * envelope;
    const smile = choice < 0.72 ? playful : 0;
    const tongue = choice < 0.3 ? playful : 0;
    paint(open, blink, expression, Math.sin(t * 0.43) * alive, smile, tongue);
    renderer.updateTexture(texture);
  };
  return texture;
}
