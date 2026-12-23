import { clamp, shadeHex } from '../core/math.js';
import { analyzeTopSilhouette } from './textureUtils.js';

export const FLAT_HALF_WIDTH = 8.25;
export const FLAT_TOP = 6.8;
export const OFFSTAGE_X = 19.5;

export const SCENERY_PRESETS = [
  { id: 'storybook', name: 'Storybook', layers: [0, 3, 4, 5, 6] },
  { id: 'forest', name: 'Forest', layers: [0, 2, 4, 6] },
  { id: 'village', name: 'Village', layers: [0, 1, 3, 5, 6] },
  { id: 'pageant', name: 'Pageant', layers: [0, 1, 2, 3, 4, 5, 6] },
  { id: 'tatooine', name: 'Tatooine', layers: [7, 8, 9] },
  { id: 'deathstar', name: 'Death Star', layers: [10, 11, 12] },
  { id: 'endor', name: 'Endor', layers: [13, 14] },
  { id: 'soulclub', name: 'Soul Club', layers: [15, 16, 17, 18, 19] },
  { id: 'hangar', name: 'Imperial Hangar', layers: [20, 21] },
  { id: 'reactor', name: 'Reactor Gantry', layers: [22, 23] },
  { id: 'throne', name: 'Throne Room', layers: [24, 25] },
  { id: 'rocketman', name: 'Rocket Man · Cosmic Revue', layers: [26, 27, 28, 29, 30] },
  { id: 'muppets', name: 'The Muppet Theatre', layers: [31, 32, 33, 34] },
  { id: 'chicago', name: 'Chicago · Midnight Speakeasy', layers: [35, 36, 37, 38, 39] },
  { id: 'gallery', name: 'The Midnight Gallery', layers: [40, 41, 42] },
  { id: 'empty', name: 'Bare Boards', layers: [] }
];

export class SceneryLayer {
  constructor(index, name, z, texture) {
    this.index = index;
    this.name = name;
    this.z = z;
    this.texture = texture;
    this.side = index % 2 === 0 ? -1 : 1;
    this.x = this.side * OFFSTAGE_X;
    this.vx = 0;
    this.targetX = this.x;
    this.present = false;
    this.edge = analyzeTopSilhouette(texture, 72, 34);
    this.thickness = 0.085;
    this.lastPresent = false;
  }

  place(present, immediate = false) {
    this.present = present;
    this.targetX = present ? 0 : this.side * OFFSTAGE_X;
    if (immediate) {
      this.x = this.targetX;
      this.vx = 0;
    }
  }

  update(dt) {
    const step = Math.min(dt, 0.033);
    const k = 11.5;
    const damping = 6.3;
    const accel = (this.targetX - this.x) * k - this.vx * damping;
    this.vx += accel * step;
    this.x += this.vx * step;
    if (Math.abs(this.targetX - this.x) < 0.002 && Math.abs(this.vx) < 0.01) {
      this.x = this.targetX;
      this.vx = 0;
    }
  }

  render(renderer) {
    if (Math.abs(this.x) > OFFSTAGE_X + 0.5) return;
    const x0 = this.x - FLAT_HALF_WIDTH;
    const x1 = this.x + FLAT_HALF_WIDTH;
    const z = this.z;
    const cam = renderer.camera.position;
    const edge = this.edge;
    const t = this.thickness;

    for (let i = 0; i < edge.samples; i++) {
      const va = edge.v[i];
      const vb = edge.v[i + 1];
      if (va === null || vb === null) continue;
      const xa = x0 + (x1 - x0) * edge.u[i];
      const xb = x0 + (x1 - x0) * edge.u[i + 1];
      const ya = FLAT_TOP * (1 - va);
      const yb = FLAT_TOP * (1 - vb);
      if (cam[1] < Math.min(ya, yb)) continue;
      const f = 0.86 + 0.18 * (((i * 13) % 7) / 7);
      const fill = shadeHex('#b48656', f);
      const pts = [
        [xa, ya, z],
        [xb, yb, z],
        [xb, yb, z - t],
        [xa, ya, z - t]
      ];
      renderer.fillPolyWorld(pts, fill, 1, 'rgba(45,25,12,0.22)', 0.6);
    }

    renderer.drawTexturedQuad(
      this.texture,
      [
        [x0, FLAT_TOP, z],
        [x1, FLAT_TOP, z],
        [x1, 0, z],
        [x0, 0, z]
      ],
      { segments: 14 }
    );
  }
}

export class SceneryManager {
  constructor(layerDefs) {
    this.layers = layerDefs.map((def, i) => new SceneryLayer(i, def.name, def.z, def.texture));
    this.activePreset = null;
  }

  applyPreset(id, immediate = false) {
    const preset = SCENERY_PRESETS.find((p) => p.id === id) || SCENERY_PRESETS[0];
    this.activePreset = preset.id;
    const set = new Set(preset.layers);
    for (const layer of this.layers) layer.place(set.has(layer.index), immediate);
    return preset;
  }

  toggleLayer(index, immediate = false) {
    const layer = this.layers[index];
    if (!layer) return null;
    layer.place(!layer.present, immediate);
    this.activePreset = null;
    return layer;
  }

  update(dt) {
    for (const layer of this.layers) layer.update(dt);
  }

  render(renderer) {
    for (const layer of this.layers) layer.render(renderer);
  }
}
