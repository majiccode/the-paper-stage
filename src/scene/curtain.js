import { clamp, easeInOutCubic, lerp, mixRgb, smoothstep, TAU, vcross, vdot, vnorm } from '../core/math.js';

const Z_CURTAIN = 4.9;
const TOP_Y = 6.16;
const BOTTOM_Y = 0.045;
const OUTER_Q = 7.98;
const CLOSED_INNER_Q = -0.24;
const WAIST_V = 0.47;
const OPEN_TOP_Q = 5.52;
const OPEN_WAIST_Q = 6.74;
const OPEN_BOTTOM_Q = 6.04;
const WAIST_Y = 2.68;
const OPEN_BOTTOM_Y = 0.15;

const C_DARK = [36, 3, 10];
const C_MID = [122, 10, 24];
const C_BRIGHT = [216, 32, 48];
const C_HOT = [255, 126, 112];

function curtainColor(t) {
  const v = clamp(t, 0, 1);
  if (v < 0.45) return mixRgb(C_DARK, C_MID, v / 0.45);
  if (v < 0.82) return mixRgb(C_MID, C_BRIGHT, (v - 0.45) / 0.37);
  return mixRgb(C_BRIGHT, C_HOT, (v - 0.82) / 0.18);
}

class Panel {
  constructor(side, cols, rows, rng) {
    this.side = side;
    this.cols = cols;
    this.rows = rows;
    this.rng = rng;
    const n = cols * rows;
    this.px = new Float64Array(n);
    this.py = new Float64Array(n);
    this.pz = new Float64Array(n);
    this.ox = new Float64Array(n);
    this.oy = new Float64Array(n);
    this.oz = new Float64Array(n);
    this.tx = new Float64Array(n);
    this.ty = new Float64Array(n);
    this.tz = new Float64Array(n);
    this.u = new Float64Array(n);
    this.v = new Float64Array(n);
    this.pinned = new Uint8Array(n);
    for (let i = 0; i < cols; i++) {
      for (let j = 0; j < rows; j++) {
        const idx = i * rows + j;
        this.u[idx] = i / (cols - 1);
        this.v[idx] = j / (rows - 1);
        this.pinned[idx] = j === 0 ? 1 : 0;
      }
    }

    this.constraints = [];
    const add = (i0, j0, i1, j1, stiff) => {
      if (i0 < 0 || i0 >= cols || j0 < 0 || j0 >= rows) return;
      if (i1 < 0 || i1 >= cols || j1 < 0 || j1 >= rows) return;
      this.constraints.push({ a: i0 * rows + j0, b: i1 * rows + j1, stiff, rest: 0 });
    };
    for (let i = 0; i < cols; i++) {
      for (let j = 0; j < rows; j++) {
        add(i, j, i + 1, j, 0.86);
        add(i, j, i, j + 1, 0.9);
        add(i, j, i + 1, j + 1, 0.34);
        add(i, j, i - 1, j + 1, 0.34);
        add(i, j, i + 2, j, 0.2);
        add(i, j, i, j + 2, 0.2);
      }
    }
    this.updateTargets(0, 0, 0, 0.004);
    for (let k = 0; k < n; k++) {
      this.px[k] = this.ox[k] = this.tx[k];
      this.py[k] = this.oy[k] = this.ty[k];
      this.pz[k] = this.oz[k] = this.tz[k];
    }
  }

  updateTargets(openEase, time, motion, dt) {
    const { cols, rows, side, tx, ty, tz } = this;
    const baseZ = Z_CURTAIN + side * 0.012;
    const phaseOffset = side < 0 ? 0.35 : 1.55;
    const foldAmp = lerp(0.115, 0.27, openEase);
    for (let i = 0; i < cols; i++) {
      const u = i / (cols - 1);
      const foldPhaseU = u * TAU * 4.5;
      for (let j = 0; j < rows; j++) {
        const idx = i * rows + j;
        const v = j / (rows - 1);
        let qOpen;
        if (v <= WAIST_V) {
          qOpen = lerp(OPEN_TOP_Q, OPEN_WAIST_Q, smoothstep(0, WAIST_V, v));
        } else {
          qOpen = lerp(OPEN_WAIST_Q, OPEN_BOTTOM_Q, smoothstep(WAIST_V, 1, v));
        }
        const innerQ = lerp(CLOSED_INNER_Q, qOpen, openEase);
        const q = lerp(OUTER_Q, innerQ, u);

        const closedY = lerp(TOP_Y, BOTTOM_Y, v);
        let openY;
        if (v <= WAIST_V) openY = lerp(TOP_Y, WAIST_Y, smoothstep(0, WAIST_V, v));
        else openY = lerp(WAIST_Y, OPEN_BOTTOM_Y, smoothstep(WAIST_V, 1, v));
        const y = lerp(closedY, openY, openEase);

        const phase = foldPhaseU + v * 2.25 + phaseOffset;
        const env = 0.5 + 0.5 * (1 - v);
        const swing = Math.sin(time * 0.62 + u * 5.2 + v * 2.4 + side * 1.1) * 0.022 * (0.25 + 0.75 * v);
        const billow = motion * 0.1 * Math.sin(v * 5.4 - time * 4.2 + u * 3.1 + side) * u;
        const z = baseZ + foldAmp * env * Math.sin(phase) + 0.045 * Math.sin(u * TAU * 9.5 + v * 4.4 + phaseOffset) + swing + billow;
        const x = side * (q + (0.05 + 0.055 * openEase) * Math.sin(phase + 0.9) * (0.3 + 0.7 * u));
        tx[idx] = x;
        ty[idx] = Math.max(0.035, y + (v > 0.97 ? -0.02 * openEase : 0));
        tz[idx] = z;
      }
    }
  }

  substep(dt, time, openEase, motion) {
    this.updateTargets(openEase, time, motion, dt);
    const { cols, rows, tx, ty, tz, pinned, constraints } = this;
    const n = cols * rows;
    const damp = 0.986;
    const goalK = 0.048;
    const gravity = -0.55;

    for (let idx = 0; idx < n; idx++) {
      const i = Math.floor(idx / rows);
      const j = idx % rows;
      const u = i / (cols - 1);
      const v = j / (rows - 1);
      const px = this.px[idx];
      const py = this.py[idx];
      const pz = this.pz[idx];
      if (pinned[idx]) {
        this.ox[idx] = px;
        this.oy[idx] = py;
        this.oz[idx] = pz;
        this.px[idx] = this.ox[idx] = tx[idx];
        this.py[idx] = this.oy[idx] = ty[idx];
        this.pz[idx] = this.oz[idx] = tz[idx];
        continue;
      }
      const vx = (px - this.ox[idx]) * damp;
      const vy = (py - this.oy[idx]) * damp;
      const vz = (pz - this.oz[idx]) * damp;
      this.ox[idx] = px;
      this.oy[idx] = py;
      this.oz[idx] = pz;
      let nx = px + vx;
      let ny = py + vy + gravity * dt * dt;
      let nz = pz + vz;
      const k = goalK * (1.22 - 0.42 * v) * (0.85 + 0.3 * u);
      nx += (tx[idx] - nx) * k;
      ny += (ty[idx] - ny) * k;
      nz += (tz[idx] - nz) * k;
      if (ny < 0.035) ny = 0.035;
      this.px[idx] = nx;
      this.py[idx] = ny;
      this.pz[idx] = nz;
    }

    for (const c of constraints) {
      const dx = tx[c.b] - tx[c.a];
      const dy = ty[c.b] - ty[c.a];
      const dz = tz[c.b] - tz[c.a];
      c.rest = Math.hypot(dx, dy, dz);
    }

    for (let iter = 0; iter < 3; iter++) {
      for (const c of constraints) {
        const a = c.a;
        const b = c.b;
        const dx = this.px[b] - this.px[a];
        const dy = this.py[b] - this.py[a];
        const dz = this.pz[b] - this.pz[a];
        const dist = Math.hypot(dx, dy, dz) || 1e-9;
        const diff = ((dist - c.rest) / dist) * c.stiff;
        const pa = pinned[a];
        const pb = pinned[b];
        if (pa && pb) continue;
        if (pa) {
          this.px[b] -= dx * diff;
          this.py[b] -= dy * diff;
          this.pz[b] -= dz * diff;
        } else if (pb) {
          this.px[a] += dx * diff;
          this.py[a] += dy * diff;
          this.pz[a] += dz * diff;
        } else {
          const half = diff * 0.5;
          this.px[a] += dx * half;
          this.py[a] += dy * half;
          this.pz[a] += dz * half;
          this.px[b] -= dx * half;
          this.py[b] -= dy * half;
          this.pz[b] -= dz * half;
        }
      }
      for (let idx = 0; idx < n; idx++) {
        if (pinned[idx]) {
          this.px[idx] = tx[idx];
          this.py[idx] = ty[idx];
          this.pz[idx] = tz[idx];
        } else if (this.py[idx] < 0.035) {
          this.py[idx] = 0.035;
        }
      }
    }
  }
}

export class VelvetCurtain {
  constructor() {
    this.cols = 25;
    this.rows = 22;
    this.progress = 0;
    this.targetProgress = 0;
    this.openEase = 0;
    this.motion = 0;
    this.time = 0;
    this.left = new Panel(-1, this.cols, this.rows);
    this.right = new Panel(1, this.cols, this.rows);
    this.cells = [];
    for (let panel = 0; panel < 2; panel++) {
      for (let i = 0; i < this.cols - 1; i++) {
        for (let j = 0; j < this.rows - 1; j++) {
          this.cells.push({
            p00: [0, 0, 0],
            p10: [0, 0, 0],
            p11: [0, 0, 0],
            p01: [0, 0, 0],
            z: 0,
            color: [0, 0, 0]
          });
        }
      }
    }
    this.accumulator = 0;
    this.speed = 0.42;
  }

  get isOpen() {
    return this.targetProgress > 0.5;
  }

  open() {
    this.targetProgress = 1;
  }

  close() {
    this.targetProgress = 0;
  }

  toggle() {
    this.targetProgress = this.targetProgress > 0.5 ? 0 : 1;
    return this.targetProgress > 0.5;
  }

  update(dt) {
    const clamped = Math.min(dt, 0.05);
    this.time += clamped;
    const prevEase = this.openEase;
    const prevProgress = this.progress;
    const delta = this.targetProgress - this.progress;
    const speed = this.speed ?? 0.42;
    this.progress += clamp(delta, -speed * clamped, speed * clamped);
    this.openEase = easeInOutCubic(clamp(this.progress, 0, 1));
    const progressRate = Math.abs(this.progress - prevProgress) / Math.max(clamped, 1e-5);
    const easeRate = Math.abs(this.openEase - prevEase) / Math.max(clamped, 1e-5);
    this.motion += (Math.min(1, progressRate * 2.2 + easeRate * 0.8) - this.motion) * Math.min(1, clamped * 5);

    this.accumulator += clamped;
    const fixed = 1 / 120;
    let steps = 0;
    const atRest = this.motion < 0.01 && Math.abs(delta) < 0.001;
    while (this.accumulator >= fixed && steps < (atRest ? 1 : 6)) {
      this.accumulator -= fixed;
      this.left.substep(fixed, this.time, this.openEase, this.motion);
      this.right.substep(fixed, this.time, this.openEase, this.motion);
      steps++;
    }
  }

  render(renderer) {
    const light = vnorm([-0.42, 0.58, 0.7]);
    const cells = this.cells;
    let cellIndex = 0;

    for (const panel of [this.left, this.right]) {
      const { cols, rows, px, py, pz } = panel;
      for (let i = 0; i < cols - 1; i++) {
        for (let j = 0; j < rows - 1; j++) {
          const a = i * rows + j;
          const b = (i + 1) * rows + j;
          const c = (i + 1) * rows + j + 1;
          const d = i * rows + j + 1;
          const cell = cells[cellIndex++];
          const p00 = cell.p00;
          const p10 = cell.p10;
          const p11 = cell.p11;
          const p01 = cell.p01;
          p00[0] = px[a]; p00[1] = py[a]; p00[2] = pz[a];
          p10[0] = px[b]; p10[1] = py[b]; p10[2] = pz[b];
          p11[0] = px[c]; p11[1] = py[c]; p11[2] = pz[c];
          p01[0] = px[d]; p01[1] = py[d]; p01[2] = pz[d];
          const du = [p10[0] - p00[0], p10[1] - p00[1], p10[2] - p00[2]];
          const dv = [p01[0] - p00[0], p01[1] - p00[1], p01[2] - p00[2]];
          const n = vnorm(vcross(dv, du));
          const facing = -panel.side;
          n[0] *= facing;
          n[1] *= facing;
          n[2] *= facing;
          const avgZ = (p00[2] + p10[2] + p11[2] + p01[2]) / 4;
          const avgY = (p00[1] + p10[1] + p11[1] + p01[1]) / 4;
          const diff = clamp(vdot(n, light), 0, 1);
          let t = 0.1 + Math.pow(diff, 1.18) * 0.95;
          t *= 0.93 + 0.07 * smoothstep(0.2, 5.8, avgY);
          const glow = 0.08 * smoothstep(2.8, 0.2, avgY) * smoothstep(1.5, 7.5, Math.abs((p00[0] + p11[0]) * 0.5));
          const col = curtainColor(t + glow);
          cell.color[0] = col[0];
          cell.color[1] = col[1];
          cell.color[2] = col[2];
          cell.z = avgZ + (avgY / 8) * 0.01;
        }
      }
    }

    let alreadySorted = true;
    for (let i = 1; i < cells.length; i++) {
      if (cells[i - 1].z > cells[i].z) { alreadySorted = false; break; }
    }
    if (!alreadySorted) cells.sort((a, b) => a.z - b.z);

    for (const cell of cells) {
      const a = renderer.p3(cell.p00);
      const b = renderer.p3(cell.p10);
      const c = renderer.p3(cell.p11);
      const d = renderer.p3(cell.p01);
      if (!a || !b || !c || !d) continue;
      const w = renderer.width, h = renderer.height;
      if (
        (a.x < 0 && b.x < 0 && c.x < 0 && d.x < 0) ||
        (a.x > w && b.x > w && c.x > w && d.x > w) ||
        (a.y < 0 && b.y < 0 && c.y < 0 && d.y < 0) ||
        (a.y > h && b.y > h && c.y > h && d.y > h)
      ) continue;
      renderer.fillScreenQuad([a, b, c, d], cell.color, 1);
    }
  }
}
