import { shadeHex, vcross, vdot, vsub } from './math.js';

const SOLID_VS = `#version 300 es
layout(location = 0) in vec2 aPos;
layout(location = 1) in vec4 aColor;
out vec4 vColor;
void main() {
  gl_Position = vec4(aPos, 0.0, 1.0);
  vColor = aColor;
}`;

const SOLID_FS = `#version 300 es
precision mediump float;
in vec4 vColor;
out vec4 outColor;
void main() {
  outColor = vColor;
}`;

const TEX_VS = `#version 300 es
layout(location = 0) in vec4 aPos;
layout(location = 1) in vec2 aUV;
layout(location = 2) in vec4 aColor;
out vec2 vUV;
out vec4 vColor;
void main() {
  gl_Position = aPos;
  vUV = aUV;
  vColor = aColor;
}`;

const TEX_FS = `#version 300 es
precision mediump float;
uniform sampler2D uTex;
in vec2 vUV;
in vec4 vColor;
out vec4 outColor;
void main() {
  outColor = texture(uTex, vUV) * vColor;
}`;

const VIGNETTE_VS = `#version 300 es
out vec2 vScreen;
void main() {
  vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
  vScreen = p;
}`;

const VIGNETTE_FS = `#version 300 es
precision highp float;
uniform vec2 uResolution;
uniform float uStrength;
in vec2 vScreen;
out vec4 outColor;
void main() {
  vec2 p = vec2(vScreen.x * uResolution.x, (1.0 - vScreen.y) * uResolution.y);
  float inner = min(uResolution.x, uResolution.y) * 0.28;
  float outer = max(uResolution.x, uResolution.y) * 0.72;
  float d = length(p - vec2(uResolution.x * 0.5, uResolution.y * 0.48));
  float t = clamp((d - inner) / max(outer - inner, 1.0), 0.0, 1.0);
  float a = t < 0.65
    ? uStrength * 0.35 * (t / 0.65)
    : mix(uStrength * 0.35, uStrength, (t - 0.65) / 0.35);
  outColor = vec4(0.0, 0.0, 0.0, a);
}`;

const colorCache = new Map();

function parseColor(color) {
  if (Array.isArray(color)) {
    const scale = color[0] > 1.5 || color[1] > 1.5 || color[2] > 1.5 ? 1 / 255 : 1;
    return [
      color[0] * scale,
      color[1] * scale,
      color[2] * scale,
      color.length > 3 ? color[3] : 1
    ];
  }
  if (typeof color !== 'string') return [1, 1, 1, 1];
  const cached = colorCache.get(color);
  if (cached) return cached;

  let out = [1, 1, 1, 1];
  if (color[0] === '#') {
    const hex = color.slice(1);
    if (hex.length === 3) {
      out = [
        parseInt(hex[0] + hex[0], 16) / 255,
        parseInt(hex[1] + hex[1], 16) / 255,
        parseInt(hex[2] + hex[2], 16) / 255,
        1
      ];
    } else {
      out = [
        parseInt(hex.slice(0, 2), 16) / 255,
        parseInt(hex.slice(2, 4), 16) / 255,
        parseInt(hex.slice(4, 6), 16) / 255,
        1
      ];
    }
  } else {
    const m = /^rgba?\(([^)]+)\)$/.exec(color);
    if (m) {
      const parts = m[1].split(/[\s,/]+/).filter(Boolean).map(Number);
      out = [
        (parts[0] || 0) / 255,
        (parts[1] || 0) / 255,
        (parts[2] || 0) / 255,
        parts.length > 3 ? parts[3] : 1
      ];
    }
  }
  if (colorCache.size > 2000) colorCache.clear();
  colorCache.set(color, out);
  return out;
}

function normalizeStops(stops) {
  return stops
    .map((s) => ({ y: s.y, color: parseColor(s.color) }))
    .sort((a, b) => a.y - b.y);
}

function colorAtY(stops, y) {
  if (y <= stops[0].y) return stops[0].color;
  const last = stops[stops.length - 1];
  if (y >= last.y) return last.color;
  for (let i = 0; i < stops.length - 1; i++) {
    const a = stops[i];
    const b = stops[i + 1];
    if (y <= b.y) {
      const t = (y - a.y) / Math.max(1e-6, b.y - a.y);
      return [
        a.color[0] + (b.color[0] - a.color[0]) * t,
        a.color[1] + (b.color[1] - a.color[1]) * t,
        a.color[2] + (b.color[2] - a.color[2]) * t,
        a.color[3] + (b.color[3] - a.color[3]) * t
      ];
    }
  }
  return last.color;
}

function compile(gl, type, source) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const log = gl.getShaderInfoLog(shader);
    gl.deleteShader(shader);
    throw new Error(`WebGL shader compile failed: ${log}`);
  }
  return shader;
}

function link(gl, vsSource, fsSource) {
  const vs = compile(gl, gl.VERTEX_SHADER, vsSource);
  const fs = compile(gl, gl.FRAGMENT_SHADER, fsSource);
  const program = gl.createProgram();
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    const log = gl.getProgramInfoLog(program);
    gl.deleteProgram(program);
    throw new Error(`WebGL program link failed: ${log}`);
  }
  return program;
}

export class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    const gl = canvas.getContext('webgl2', {
      alpha: false,
      antialias: true,
      depth: false,
      stencil: false,
      premultipliedAlpha: true,
      powerPreference: 'high-performance'
    });
    if (!gl) throw new Error('WebGL2 is not available in this browser');
    this.gl = gl;
    this.width = 1;
    this.height = 1;
    this.dpr = 1;
    this.camera = null;
    this._projCache = null;
    this._sx = 2;
    this._sy = 2;

    this.solid = { data: new Float32Array(6 * 2048), count: 0, vertices: 0 };
    this.tex = { data: new Float32Array(10 * 1024), count: 0, vertices: 0 };
    this.active = 'none';
    this.texEntry = null;
    this.texAdditive = false;
    this.textures = new WeakMap();

    this.solidProgram = link(gl, SOLID_VS, SOLID_FS);
    this.texProgram = link(gl, TEX_VS, TEX_FS);
    this.vignetteProgram = link(gl, VIGNETTE_VS, VIGNETTE_FS);
    this.texUniform = gl.getUniformLocation(this.texProgram, 'uTex');
    this.vigResolution = gl.getUniformLocation(this.vignetteProgram, 'uResolution');
    this.vigStrength = gl.getUniformLocation(this.vignetteProgram, 'uStrength');

    this.solidVao = gl.createVertexArray();
    gl.bindVertexArray(this.solidVao);
    this.solidBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, this.solidBuffer);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 24, 0);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 24, 8);

    this.texVao = gl.createVertexArray();
    gl.bindVertexArray(this.texVao);
    this.texBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, this.texBuffer);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 40, 0);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 40, 16);
    gl.enableVertexAttribArray(2);
    gl.vertexAttribPointer(2, 4, gl.FLOAT, false, 40, 24);
    gl.bindVertexArray(null);

    gl.useProgram(this.texProgram);
    gl.uniform1i(this.texUniform, 0);
    gl.useProgram(null);

    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.CULL_FACE);
    gl.enable(gl.BLEND);
    gl.activeTexture(gl.TEXTURE0);

    this.glowCanvas = this.makeGlowCanvas();
  }

  makeGlowCanvas() {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.22, 'rgba(255,255,255,0.62)');
    g.addColorStop(0.55, 'rgba(255,255,255,0.18)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    return c;
  }

  resize(width, height, dpr) {
    this.width = width;
    this.height = height;
    this.dpr = dpr;
    this.canvas.width = Math.max(1, Math.round(width * dpr));
    this.canvas.height = Math.max(1, Math.round(height * dpr));
    this.canvas.style.width = `${width}px`;
    this.canvas.style.height = `${height}px`;
    this.gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    this._sx = 2 / width;
    this._sy = 2 / height;
  }

  begin(camera) {
    this.camera = camera;
    const gl = this.gl;
    gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.CULL_FACE);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    this.solid.count = 0;
    this.solid.vertices = 0;
    this.tex.count = 0;
    this.tex.vertices = 0;
    this.active = 'none';
    this.texEntry = null;
    this._projCache = new Map();
  }

  clear(color = '#050304') {
    const gl = this.gl;
    const c = parseColor(color);
    gl.clearColor(c[0], c[1], c[2], 1);
    gl.clear(gl.COLOR_BUFFER_BIT);
  }

  end() {
    if (this.active === 'textured') this.flushTextured();
    else if (this.active === 'solid') this.flushSolid();
    this.active = 'none';
  }

  project(x, y, z) {
    if (!this.camera) return null;
    const key = x + ',' + y + ',' + z;
    let cached = this._projCache.get(key);
    if (cached !== undefined) return cached;
    const result = this.camera.project(x, y, z);
    this._projCache.set(key, result);
    return result;
  }

  p3(p) {
    return this.camera ? this.project(p[0], p[1], p[2]) : null;
  }

  _ensureSolid(vertices) {
    const s = this.solid;
    const need = s.count + vertices * 6;
    if (need <= s.data.length) return;
    let cap = s.data.length * 2;
    while (cap < need) cap *= 2;
    const next = new Float32Array(cap);
    next.set(s.data.subarray(0, s.count));
    s.data = next;
  }

  _ensureTex(vertices) {
    const t = this.tex;
    const need = t.count + vertices * 10;
    if (need <= t.data.length) return;
    let cap = t.data.length * 2;
    while (cap < need) cap *= 2;
    const next = new Float32Array(cap);
    next.set(t.data.subarray(0, t.count));
    t.data = next;
  }

  _pushSolidVert(x, y, c) {
    const s = this.solid;
    const d = s.data;
    const o = s.count;
    d[o] = x * this._sx - 1;
    d[o + 1] = 1 - y * this._sy;
    d[o + 2] = c[0];
    d[o + 3] = c[1];
    d[o + 4] = c[2];
    d[o + 5] = c[3];
    s.count = o + 6;
    s.vertices++;
  }

  _pushTexVert(cx, cy, cz, cw, u, v, c) {
    const t = this.tex;
    const d = t.data;
    const o = t.count;
    d[o] = cx;
    d[o + 1] = cy;
    d[o + 2] = cz;
    d[o + 3] = cw;
    d[o + 4] = u;
    d[o + 5] = v;
    d[o + 6] = c[0];
    d[o + 7] = c[1];
    d[o + 8] = c[2];
    d[o + 9] = c[3];
    t.count = o + 10;
    t.vertices++;
  }

  _useSolid() {
    if (this.active === 'textured') this.flushTextured();
    if (this.active === 'solid') return;
    const gl = this.gl;
    gl.useProgram(this.solidProgram);
    gl.bindVertexArray(this.solidVao);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    this.active = 'solid';
  }

  _useTextured(entry, additive = false) {
    if (this.active === 'solid') this.flushSolid();
    if (this.active === 'textured') {
      if (this.texEntry === entry && this.texAdditive === additive) return;
      this.flushTextured();
    }
    const gl = this.gl;
    gl.useProgram(this.texProgram);
    gl.bindVertexArray(this.texVao);
    gl.bindTexture(gl.TEXTURE_2D, entry.texture);
    gl.blendFunc(gl.ONE, additive ? gl.ONE : gl.ONE_MINUS_SRC_ALPHA);
    this.active = 'textured';
    this.texEntry = entry;
    this.texAdditive = additive;
  }

  flushSolid() {
    const s = this.solid;
    if (s.vertices === 0) {
      this.active = 'none';
      return;
    }
    const gl = this.gl;
    gl.bindVertexArray(this.solidVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.solidBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, s.data.byteLength, gl.STREAM_DRAW);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, s.data.subarray(0, s.count));
    gl.drawArrays(gl.TRIANGLES, 0, s.vertices);
    s.count = 0;
    s.vertices = 0;
    this.active = 'none';
  }

  flushTextured() {
    const t = this.tex;
    if (t.vertices === 0) {
      this.active = 'none';
      return;
    }
    const gl = this.gl;
    gl.bindVertexArray(this.texVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.texBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, t.data.byteLength, gl.STREAM_DRAW);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, t.data.subarray(0, t.count));
    gl.drawArrays(gl.TRIANGLES, 0, t.vertices);
    t.count = 0;
    t.vertices = 0;
    this.active = 'none';
  }

  _getTexture(source) {
    let entry = this.textures.get(source);
    if (entry) return entry;
    const gl = this.gl;
    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    entry = { texture, width: source.width, height: source.height };
    this.textures.set(source, entry);
    return entry;
  }

  updateTexture(source) {
    this.end();
    const entry = this._getTexture(source);
    const gl = this.gl;
    gl.bindTexture(gl.TEXTURE_2D, entry.texture);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
    gl.generateMipmap(gl.TEXTURE_2D);
    this.texEntry = null;
  }

  _colorWithAlpha(color, alpha) {
    const c = parseColor(color);
    return [c[0] * alpha, c[1] * alpha, c[2] * alpha, c[3] * alpha];
  }

  _premulColor(tint, alpha) {
    const t = tint ? parseColor(tint) : [1, 1, 1, 1];
    const a = t[3] * alpha;
    return [t[0] * a, t[1] * a, t[2] * a, a];
  }

  fillScreen(color) {
    const c = parseColor(color);
    this._useSolid();
    this._ensureSolid(6);
    this._pushSolidVert(0, 0, c);
    this._pushSolidVert(this.width, 0, c);
    this._pushSolidVert(this.width, this.height, c);
    this._pushSolidVert(0, 0, c);
    this._pushSolidVert(this.width, this.height, c);
    this._pushSolidVert(0, this.height, c);
  }

  fillScreenRect(x, y, w, h, color, alpha = 1) {
    const c = this._colorWithAlpha(color, alpha);
    this._useSolid();
    this._ensureSolid(6);
    this._pushSolidVert(x, y, c);
    this._pushSolidVert(x + w, y, c);
    this._pushSolidVert(x + w, y + h, c);
    this._pushSolidVert(x, y, c);
    this._pushSolidVert(x + w, y + h, c);
    this._pushSolidVert(x, y + h, c);
  }

  _solidFan(points, colors) {
    const n = points.length;
    if (n < 3) return;
    this._ensureSolid((n - 2) * 3);
    const c0 = colors[0];
    for (let i = 1; i < n - 1; i++) {
      this._pushSolidVert(points[0].x, points[0].y, c0);
      this._pushSolidVert(points[i].x, points[i].y, colors[i]);
      this._pushSolidVert(points[i + 1].x, points[i + 1].y, colors[i + 1]);
    }
  }

  fillPolyWorld(points, fill, alpha = 1, stroke = null, lineWidth = 1) {
    const pts = [];
    for (const p of points) {
      const s = this.p3(p);
      if (!s) return false;
      pts.push(s);
    }
    const w = this.width, h = this.height;
    if (
      (pts.every(p => p.x < 0) || pts.every(p => p.x > w) ||
       pts.every(p => p.y < 0) || pts.every(p => p.y > h))
    ) return true;
    const c = this._colorWithAlpha(fill, alpha);
    this._useSolid();
    this._solidFan(pts, pts.map(() => c));
    if (stroke) this.strokeScreenPath(pts, stroke, lineWidth, alpha, true);
    return true;
  }

  fillScreenPoly(points, fill, alpha = 1) {
    const c = this._colorWithAlpha(fill, alpha);
    this._useSolid();
    this._solidFan(points, points.map(() => c));
  }

  fillWorldPolyGradient(points, stops) {
    const pts = [];
    for (const p of points) {
      const s = this.p3(p);
      if (!s) return false;
      pts.push(s);
    }
    const norm = normalizeStops(stops);
    const colors = pts.map((p) => colorAtY(norm, p.y));
    this._useSolid();
    this._solidFan(pts, colors);
    return true;
  }

  fillScreenPolyGradient(points, stops) {
    if (points.length < 3) return;
    const norm = normalizeStops(stops);
    const colors = points.map((p) => colorAtY(norm, p.y));
    this._useSolid();
    this._solidFan(points, colors);
  }

  fillScreenQuad(points, color, alpha = 1) {
    const c = this._colorWithAlpha(color, alpha);
    this._useSolid();
    this._ensureSolid(6);
    const a = points[0];
    const b = points[1];
    const d = points[2];
    const e = points[3];
    this._pushSolidVert(a.x, a.y, c);
    this._pushSolidVert(b.x, b.y, c);
    this._pushSolidVert(d.x, d.y, c);
    this._pushSolidVert(a.x, a.y, c);
    this._pushSolidVert(d.x, d.y, c);
    this._pushSolidVert(e.x, e.y, c);
  }

  fillScreenCircle(x, y, r, color, alpha = 1, segments = 18) {
    const c = this._colorWithAlpha(color, alpha);
    this._useSolid();
    this._ensureSolid(segments * 3);
    for (let i = 0; i < segments; i++) {
      const a0 = (i / segments) * Math.PI * 2;
      const a1 = ((i + 1) / segments) * Math.PI * 2;
      this._pushSolidVert(x, y, c);
      this._pushSolidVert(x + Math.cos(a0) * r, y + Math.sin(a0) * r, c);
      this._pushSolidVert(x + Math.cos(a1) * r, y + Math.sin(a1) * r, c);
    }
  }

  _solidDisc(x, y, r, c, segments = 8) {
    this._ensureSolid(segments * 3);
    for (let i = 0; i < segments; i++) {
      const a0 = (i / segments) * Math.PI * 2;
      const a1 = ((i + 1) / segments) * Math.PI * 2;
      this._pushSolidVert(x, y, c);
      this._pushSolidVert(x + Math.cos(a0) * r, y + Math.sin(a0) * r, c);
      this._pushSolidVert(x + Math.cos(a1) * r, y + Math.sin(a1) * r, c);
    }
  }

  fillScreenVerticalGradient(stops) {
    const norm = normalizeStops(stops);
    if (norm.length < 2) return;
    const w = this.width;
    this._useSolid();
    for (let i = 0; i < norm.length - 1; i++) {
      const a = norm[i];
      const b = norm[i + 1];
      if (b.y <= a.y) continue;
      this._ensureSolid(6);
      this._pushSolidVert(0, a.y, a.color);
      this._pushSolidVert(w, a.y, a.color);
      this._pushSolidVert(w, b.y, b.color);
      this._pushSolidVert(0, a.y, a.color);
      this._pushSolidVert(w, b.y, b.color);
      this._pushSolidVert(0, b.y, b.color);
    }
  }

  strokeScreenPath(points, stroke, width = 1, alpha = 1, closed = false) {
    if (points.length < 2) return;
    const c = this._colorWithAlpha(stroke, alpha);
    const half = Math.max(0.35, width * 0.5);
    this._useSolid();
    const count = closed ? points.length : points.length - 1;
    let drew = false;
    for (let i = 0; i < count; i++) {
      const p0 = points[i];
      const p1 = points[(i + 1) % points.length];
      const dx = p1.x - p0.x;
      const dy = p1.y - p0.y;
      const len = Math.hypot(dx, dy);
      if (len < 0.001) continue;
      const nx = (-dy / len) * half;
      const ny = (dx / len) * half;
      this._ensureSolid(6);
      this._pushSolidVert(p0.x + nx, p0.y + ny, c);
      this._pushSolidVert(p0.x - nx, p0.y - ny, c);
      this._pushSolidVert(p1.x - nx, p1.y - ny, c);
      this._pushSolidVert(p0.x + nx, p0.y + ny, c);
      this._pushSolidVert(p1.x - nx, p1.y - ny, c);
      this._pushSolidVert(p1.x + nx, p1.y + ny, c);
      drew = true;
    }
    if (!drew) return;
    this._solidDisc(points[0].x, points[0].y, half, c, 8);
    if (!closed) {
      const last = points[points.length - 1];
      this._solidDisc(last.x, last.y, half, c, 8);
    }
    if (half > 1.1) {
      const joinCount = closed ? points.length : points.length - 2;
      for (let i = 1; i <= joinCount; i++) {
        const p = points[i % points.length];
        this._solidDisc(p.x, p.y, half, c, 8);
      }
    }
  }

  strokeWorldPath(points, stroke, width = 1, alpha = 1, closed = false) {
    if (points.length < 2) return;
    const pts = [];
    for (const p of points) {
      const s = this.p3(p);
      if (s) pts.push(s);
    }
    if (pts.length < 2) return;
    const w = this.width, h = this.height;
    if (
      (pts.every(p => p.x < 0) || pts.every(p => p.x > w) ||
       pts.every(p => p.y < 0) || pts.every(p => p.y > h))
    ) return;
    this.strokeScreenPath(pts, stroke, width, alpha, closed);
  }

  drawTexturedQuad(img, corners, options = {}) {
    const { alpha = 1, tint = null } = options;
    const [tl, tr, br, bl] = corners;
    const cam = this.camera;
    const p = cam.position;
    const f = cam.forward;
    const r = cam.right;
    const u = cam.up;
    const sx = (2 * cam.focal) / this.width;
    const sy = (2 * cam.focal) / this.height;
    const toClip = (q) => {
      const dx = q[0] - p[0];
      const dy = q[1] - p[1];
      const dz = q[2] - p[2];
      const zc = dx * f[0] + dy * f[1] + dz * f[2];
      if (zc <= 0.08) return null;
      const xc = dx * r[0] + dy * r[1] + dz * r[2];
      const yc = dx * u[0] + dy * u[1] + dz * u[2];
      return [xc * sx, yc * sy, 0, zc];
    };
    const a = toClip(tl);
    const b = toClip(tr);
    const c = toClip(br);
    const d = toClip(bl);
    if (!a || !b || !c || !d) return;

    const entry = this._getTexture(img);
    this._useTextured(entry, false);
    const col = this._premulColor(tint, alpha);
    this._ensureTex(6);
    this._pushTexVert(a[0], a[1], a[2], a[3], 0, 0, col);
    this._pushTexVert(b[0], b[1], b[2], b[3], 1, 0, col);
    this._pushTexVert(c[0], c[1], c[2], c[3], 1, 1, col);
    this._pushTexVert(a[0], a[1], a[2], a[3], 0, 0, col);
    this._pushTexVert(c[0], c[1], c[2], c[3], 1, 1, col);
    this._pushTexVert(d[0], d[1], d[2], d[3], 0, 1, col);
  }

  _pushScreenTexQuad(entry, tl, tr, br, bl, color, additive = false) {
    this._useTextured(entry, additive);
    const sx = this._sx, sy = this._sy;
    const x = (px) => px * sx - 1;
    const y = (py) => 1 - py * sy;
    this._ensureTex(6);
    this._pushTexVert(x(tl.x), y(tl.y), 0, 1, 0, 0, color);
    this._pushTexVert(x(tr.x), y(tr.y), 0, 1, 1, 0, color);
    this._pushTexVert(x(br.x), y(br.y), 0, 1, 1, 1, color);
    this._pushTexVert(x(tl.x), y(tl.y), 0, 1, 0, 0, color);
    this._pushTexVert(x(br.x), y(br.y), 0, 1, 1, 1, color);
    this._pushTexVert(x(bl.x), y(bl.y), 0, 1, 0, 1, color);
  }

  drawAffineQuad(img, tl, tr, br, bl, options = {}) {
    if (!tl || !tr || !br || !bl) return;
    const w = this.width, h = this.height;
    if (
      (tl.x < 0 && tr.x < 0 && br.x < 0 && bl.x < 0) ||
      (tl.x > w && tr.x > w && br.x > w && bl.x > w) ||
      (tl.y < 0 && tr.y < 0 && br.y < 0 && bl.y < 0) ||
      (tl.y > h && tr.y > h && br.y > h && bl.y > h)
    ) return;
    const { alpha = 1, tint = null, shadow = null } = options;
    if (shadow) {
      const dx = shadow.dx ?? 0;
      const dy = shadow.dy ?? 0;
      const sa = (shadow.alpha ?? 0.35) * alpha;
      const sc = this._colorWithAlpha(shadow.color ?? '#000', sa);
      this._useSolid();
      this._ensureSolid(6);
      this._pushSolidVert(tl.x + dx, tl.y + dy, sc);
      this._pushSolidVert(tr.x + dx, tr.y + dy, sc);
      this._pushSolidVert(br.x + dx, br.y + dy, sc);
      this._pushSolidVert(tl.x + dx, tl.y + dy, sc);
      this._pushSolidVert(br.x + dx, br.y + dy, sc);
      this._pushSolidVert(bl.x + dx, bl.y + dy, sc);
    }
    const entry = this._getTexture(img);
    const col = this._premulColor(tint, alpha);
    this._pushScreenTexQuad(entry, tl, tr, br, bl, col, false);
  }

  drawSpriteCard(img, corners, thickness, edgeColor, options = {}) {
    const [tl, tr, br, bl] = corners;

    const ptl = this.p3(tl);
    const ptr = this.p3(tr);
    const pbr = this.p3(br);
    const pbl = this.p3(bl);
    if (!ptl || !ptr || !pbr || !pbl) return;

    const w = this.width, h = this.height;
    if (
      (ptl.x < 0 && ptr.x < 0 && pbr.x < 0 && pbl.x < 0) ||
      (ptl.x > w && ptr.x > w && pbr.x > w && pbl.x > w) ||
      (ptl.y < 0 && ptr.y < 0 && pbr.y < 0 && pbl.y < 0) ||
      (ptl.y > h && ptr.y > h && pbr.y > h && pbl.y > h)
    ) return;

    const cam = this.camera.position;
    const t = thickness;
    const back = (p) => [p[0], p[1], p[2] - t];
    const tlb = back(tl);
    const trb = back(tr);
    const brb = back(br);
    const blb = back(bl);

    const faces = [
      { pts: [tl, tr, trb, tlb], factor: 1.05 },
      { pts: [bl, blb, brb, br], factor: 0.5 },
      { pts: [tl, tlb, blb, bl], factor: 0.7 },
      { pts: [tr, br, brb, trb], factor: 0.86 }
    ];

    for (const face of faces) {
      const [a, b, c, d] = face.pts;
      const n = vcross(vsub(b, a), vsub(c, a));
      const cx = (a[0] + b[0] + c[0] + d[0]) / 4;
      const cy = (a[1] + b[1] + c[1] + d[1]) / 4;
      const cz = (a[2] + b[2] + c[2] + d[2]) / 4;
      const facing = vdot(n, [cam[0] - cx, cam[1] - cy, cam[2] - cz]);
      if (facing <= 0) continue;
      const base = edgeColor || '#b8885a';
      const fill = shadeHex(base, face.factor * (options.edgeLight ?? 1));
      this.fillPolyWorld(face.pts, fill, options.alpha ?? 1, 'rgba(30,15,8,0.35)', 0.7);
    }

    this.drawAffineQuad(img, ptl, ptr, pbr, pbl, options);
  }

  drawGlow(x, y, radius, color, alpha = 1) {
    const entry = this._getTexture(this.glowCanvas);
    const c = this._colorWithAlpha(color, alpha);
    const col = [c[0] * c[3], c[1] * c[3], c[2] * c[3], c[3]];
    const tl = { x: x - radius, y: y - radius };
    const tr = { x: x + radius, y: y - radius };
    const br = { x: x + radius, y: y + radius };
    const bl = { x: x - radius, y: y + radius };
    this._pushScreenTexQuad(entry, tl, tr, br, bl, col, true);
  }

  drawScreenVignette(strength = 0.55) {
    if (this.active === 'textured') this.flushTextured();
    else if (this.active === 'solid') this.flushSolid();
    const gl = this.gl;
    gl.useProgram(this.vignetteProgram);
    gl.uniform2f(this.vigResolution, this.width, this.height);
    gl.uniform1f(this.vigStrength, strength);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    this.active = 'none';
    this.texEntry = null;
  }
}
