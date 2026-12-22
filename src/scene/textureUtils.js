export function makeCanvas(w, h) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  return canvas;
}

export function canvasTexture(w, h, draw) {
  const canvas = makeCanvas(w, h);
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = true;
  draw(ctx, w, h);
  return canvas;
}

export function roundRectPath(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.lineTo(x + w - rr, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
  ctx.lineTo(x + w, y + h - rr);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
  ctx.lineTo(x + rr, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
  ctx.lineTo(x, y + rr);
  ctx.quadraticCurveTo(x, y, x + rr, y);
  ctx.closePath();
}

export function speckle(ctx, w, h, count, colors, rng, minR = 0.5, maxR = 2.2, alpha = 0.12) {
  ctx.save();
  for (let i = 0; i < count; i++) {
    const x = rng() * w;
    const y = rng() * h;
    const r = minR + rng() * (maxR - minR);
    ctx.globalAlpha = alpha * (0.4 + rng() * 0.8);
    ctx.fillStyle = colors[Math.floor(rng() * colors.length)];
    ctx.beginPath();
    ctx.ellipse(x, y, r * (0.6 + rng()), r * (0.5 + rng() * 0.7), rng() * Math.PI, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function strokeFill(ctx, fill, stroke, lineWidth) {
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineWidth;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.stroke();
  }
}

export function analyzeTopSilhouette(canvas, samples = 88, alphaThreshold = 36) {
  const w = canvas.width;
  const h = canvas.height;
  const data = canvas.getContext('2d').getImageData(0, 0, w, h).data;
  const u = [];
  const v = [];
  for (let i = 0; i <= samples; i++) {
    const uu = i / samples;
    const x = Math.min(w - 1, Math.round(uu * (w - 1)));
    let found = -1;
    for (let y = 0; y < h; y++) {
      if (data[(y * w + x) * 4 + 3] > alphaThreshold) {
        found = y;
        break;
      }
    }
    u.push(uu);
    v.push(found < 0 ? null : found / h);
  }
  return { u, v, samples };
}
