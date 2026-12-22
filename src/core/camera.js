import { clamp, easeInOutCubic, vcross, vdot, vlen, vlerp, vnorm, vsub } from './math.js';

export const CAMERA_PRESETS = [
  {
    id: 'front',
    name: 'Stage Front',
    caption: 'House centre · close',
    position: [0, 2.55, 14.8],
    target: [0, 2.95, 0.4],
    fov: 50,
    key: '1'
  },
  {
    id: 'stalls',
    name: 'Stalls',
    caption: 'Row F · stalls',
    position: [0.8, 1.0, 17.4],
    target: [0, 3.0, 0.2],
    fov: 43,
    key: '2'
  },
  {
    id: 'dress',
    name: 'Dress Circle',
    caption: 'Tier 1 · dress circle',
    position: [-0.9, 3.6, 18.2],
    target: [0, 2.75, 0.4],
    fov: 40,
    key: '3'
  },
  {
    id: 'upper',
    name: 'Upper Circle',
    caption: 'Tier 2 · upper circle',
    position: [0.6, 5.5, 20.5],
    target: [0, 2.45, 0.6],
    fov: 37,
    key: '4'
  },
  {
    id: 'balcony',
    name: 'Balcony',
    caption: 'Top tier · looking down',
    position: [-0.4, 7.6, 23.0],
    target: [0, 2.1, 0.8],
    fov: 35.5,
    key: '5'
  }
];

export class Camera {
  constructor(preset = CAMERA_PRESETS[0]) {
    this.position = [...preset.position];
    this.target = [...preset.target];
    this.fov = preset.fov;
    this.name = preset.name;
    this.id = preset.id;
    this.width = 1280;
    this.height = 720;
    this.dpr = 1;
    this.focal = 1000;
    this.baseFocal = 1000;
    this.aspect = 16 / 9;
    this.forward = [0, 0, -1];
    this.right = [1, 0, 0];
    this.up = [0, 1, 0];
    this.updateBasis();
  }

  setFromPreset(preset) {
    this.position = [...preset.position];
    this.target = [...preset.target];
    this.fov = preset.fov;
    this.name = preset.name;
    this.id = preset.id;
    this.updateBasis();
  }

  setState(pos, target, fov) {
    this.position = pos;
    this.target = target;
    this.fov = fov;
    this.updateBasis();
  }

  updateBasis() {
    const f = vnorm(vsub(this.target, this.position));
    const r = vnorm(vcross(f, [0, 1, 0]));
    const u = vcross(r, f);
    this.forward = f;
    this.right = r;
    this.up = u;
    this.baseFocal = this.height / 2 / Math.tan((this.fov * Math.PI) / 360);
    const fit = Math.min(1, this.aspect / 1.6);
    this.focal = this.baseFocal * fit;
  }

  resize(width, height, dpr = 1) {
    this.width = width;
    this.height = height;
    this.dpr = dpr;
    this.aspect = width / height;
    this.updateBasis();
  }

  project(x, y, z) {
    const dx = x - this.position[0];
    const dy = y - this.position[1];
    const dz = z - this.position[2];
    const zc = dx * this.forward[0] + dy * this.forward[1] + dz * this.forward[2];
    if (zc <= 0.08) return null;
    const xc = dx * this.right[0] + dy * this.right[1] + dz * this.right[2];
    const yc = dx * this.up[0] + dy * this.up[1] + dz * this.up[2];
    const s = this.focal / zc;
    return {
      x: this.width / 2 + xc * s,
      y: this.height / 2 - yc * s,
      z: zc,
      scale: s
    };
  }

  project3(p) {
    return this.project(p[0], p[1], p[2]);
  }

  depthOf(x, y, z) {
    return (
      (x - this.position[0]) * this.forward[0] +
      (y - this.position[1]) * this.forward[1] +
      (z - this.position[2]) * this.forward[2]
    );
  }
}

export class CameraRig {
  constructor() {
    this.current = new Camera(CAMERA_PRESETS[0]);
    this.tween = null;
  }

  get camera() {
    return this.current;
  }

  resize(width, height, dpr) {
    this.current.resize(width, height, dpr);
  }

  snapTo(index) {
    const i = clamp(Math.round(Number(index) || 0), 0, CAMERA_PRESETS.length - 1);
    const preset = CAMERA_PRESETS[i];
    this.current.setFromPreset(preset);
    this.current.resize(this.current.width, this.current.height, this.current.dpr);
    this.tween = null;
    return preset;
  }

  moveTo(index, duration = 1.15) {
    const i = clamp(Math.round(Number(index) || 0), 0, CAMERA_PRESETS.length - 1);
    const preset = CAMERA_PRESETS[i];
    if (preset.id === this.current.id && !this.tween) return preset;
    this.tween = {
      elapsed: 0,
      duration,
      from: {
        position: [...this.current.position],
        target: [...this.current.target],
        fov: this.current.fov
      },
      to: {
        position: [...preset.position],
        target: [...preset.target],
        fov: preset.fov
      },
      preset
    };
    this.current.id = preset.id;
    this.current.name = preset.name;
    return preset;
  }

  update(dt) {
    if (!this.tween) return;
    const tw = this.tween;
    tw.elapsed += dt;
    const t = clamp(tw.elapsed / tw.duration);
    const e = easeInOutCubic(t);
    this.current.setState(
      vlerp(tw.from.position, tw.to.position, e),
      vlerp(tw.from.target, tw.to.target, e),
      tw.from.fov + (tw.to.fov - tw.from.fov) * e
    );
    if (t >= 1) {
      this.current.setState([...tw.to.position], [...tw.to.target], tw.to.fov);
      this.current.id = tw.preset.id;
      this.current.name = tw.preset.name;
      this.tween = null;
    }
  }
}
