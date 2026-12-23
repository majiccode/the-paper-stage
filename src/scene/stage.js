import { clamp, hexA, mulberry32, vnorm } from '../core/math.js';
import { SceneryManager, FLAT_HALF_WIDTH } from './scenery.js';
import { makeSceneryTextures } from './sceneryTextures.js';
import { makeStarWarsScenery } from './scenery/starwars/index.js';
import { makeSoulClubScenery } from './scenery/soulclub.js';
import { makeActionScenery } from './scenery/starwars/actionsets.js';
import { makeRocketmanScenery } from './scenery/rocketman.js';
import { makeMuppetScenery } from './scenery/muppets.js';
import { makeChicagoScenery } from './scenery/chicago.js';
import { makeGalleryScenery } from './scenery/gallery.js';
import { StageLighting } from './lighting.js';
import {
  makeBackCurtainTexture,
  makeFloorTexture,
  makeSeatTexture
} from './stageTextures.js';

export const STAGE = {
  halfWidth: 7.75,
  floorHalfWidth: 8.55,
  openingTop: 5.96,
  archRx: 1.15,
  archRy: 1.27,
  zBack: -3.2,
  zProscenium: 5.2,
  zCurtain: 4.9,
  rigY: 7.45,
  apronDrop: 0.64,
  layerZ: [-2.25, -1.55, -0.85, -0.15, 0.55, 1.25, 1.95],
  actorZMin: -1.9,
  actorZMax: 4.5
};

function buildSeats() {
  const tiers = [
    { rows: 10, z0: 8.2, dz: 0.95, baseY0: -1.55, baseDy: 0.085, cols: 17, spacing: 0.98, curve: 0.018 },
    { rows: 2, z0: 16.45, dz: 0.88, baseY0: 2.0, baseDy: 0.17, cols: 15, spacing: 1.03, curve: 0.03 },
    { rows: 3, z0: 18.9, dz: 0.62, baseY0: 3.86, baseDy: 0.15, cols: 13, spacing: 1.08, curve: 0.035 },
    { rows: 3, z0: 21.0, dz: 0.68, baseY0: 5.45, baseDy: 0.12, cols: 13, spacing: 1.1, curve: 0.035 }
  ];
  const seats = [];
  for (const tier of tiers) {
    for (let r = 0; r < tier.rows; r++) {
      for (let c = 0; c < tier.cols; c++) {
        const x = (c - (tier.cols - 1) / 2) * tier.spacing;
        const y = tier.baseY0 + r * tier.baseDy - tier.curve * Math.pow(x / 7, 2);
        seats.push({ x, y, z: tier.z0 + r * tier.dz, w: 0.86, h: 1.08 });
      }
    }
  }
  seats.sort((a, b) => b.z - a.z);
  return seats;
}

export class Stage {
  constructor() {
    const scenery = [...makeSceneryTextures(), ...makeStarWarsScenery(), ...makeSoulClubScenery(), ...makeActionScenery(), ...makeRocketmanScenery(), ...makeMuppetScenery(), ...makeChicagoScenery(), ...makeGalleryScenery()];
    this.scenery = new SceneryManager(
      scenery.map((def, i) => ({ name: def.name, z: def.z ?? STAGE.layerZ[i], texture: def.texture }))
    );
    this.backCurtain = makeBackCurtainTexture();
    this.lighting = new StageLighting();
    this.floorTexture = makeFloorTexture();
    this.seatTexture = makeSeatTexture();
    this.seats = buildSeats();
    this.items = [];
    this.footlightRng = mulberry32(77);
    this.footlights = [];
    for (let i = 0; i < 9; i++) {
      this.footlights.push({
        x: -6.6 + i * 1.65,
        phase: this.footlightRng() * Math.PI * 2
      });
    }
  }

  setSceneryPreset(id, immediate = false) {
    return this.scenery.applyPreset(id, immediate);
  }

  update(dt) {
    this.scenery.update(dt);
  }

  render(renderer, extraItems, curtain, time, actors = [], dialogue = null) {
    const camera = renderer.camera;
    renderer.clear('#060304');

    this.drawFloor(renderer);
    this.drawApron(renderer);
    const cards = (extraItems ?? []).filter(item => item.shadow).map(item => item.shadow);
    this.lighting.drawShadows(renderer, cards, actors, {
      floor: true, corners: [[-8.55,0,-3.2],[8.55,0,-3.2],[8.55,0,5.2],[-8.55,0,5.2]]
    });

    const items = this.items;
    items.length = 0;

    items.push({
      z: STAGE.zBack,
      order: 0,
      draw: () => {
        renderer.drawTexturedQuad(
          this.backCurtain,
          [
            [-8.6, 6.95, STAGE.zBack],
            [8.6, 6.95, STAGE.zBack],
            [8.6, 0, STAGE.zBack],
            [-8.6, 0, STAGE.zBack]
          ],
          { segments: 18 }
        );
        this.lighting.drawShadows(renderer, cards, actors, {
          z: STAGE.zBack, texture: this.backCurtain,
          corners: [[-8.6,6.95,STAGE.zBack],[8.6,6.95,STAGE.zBack],[8.6,0,STAGE.zBack],[-8.6,0,STAGE.zBack]]
        });
      }
    });

    for (const layer of this.scenery.layers) {
      items.push({
        z: layer.z,
        order: 2,
        draw: () => {
          layer.render(renderer);
          if (layer.present) this.lighting.drawShadows(renderer, cards, actors, {
            z: layer.z, texture: layer.texture,
            corners: [[layer.x-8.25,6.8,layer.z],[layer.x+8.25,6.8,layer.z],[layer.x+8.25,0,layer.z],[layer.x-8.25,0,layer.z]]
          });
        }
      });
    }

    if (extraItems) {
      for (const item of extraItems) items.push(item);
    }

    let alreadySorted = true;
    for (let i = 1; i < items.length; i++) {
      const prev = items[i - 1];
      const cur = items[i];
      if (prev.z > cur.z || (prev.z === cur.z && prev.order > cur.order)) {
        alreadySorted = false;
        break;
      }
    }
    if (!alreadySorted) items.sort((a, b) => a.z - b.z || a.order - b.order);
    for (const item of items) item.draw();

    this.drawFootlights(renderer, time);
    this.lighting.render(renderer, actors);
    dialogue?.render(renderer, this.lighting);
    curtain.render(renderer);
    if (!this.presentationMode) {
      this.drawProscenium(renderer);
      this.drawSeats(renderer);
    }

    renderer.drawScreenVignette(this.presentationMode ? 0.12 : 0.5);
    renderer.fillScreenVerticalGradient([
      { y: 0, color: [4, 1, 3, 0.28] },
      { y: renderer.height * 0.18, color: [4, 1, 3, 0] },
      { y: renderer.height, color: [4, 1, 3, 0.34] }
    ]);
    renderer.end();
  }

  drawFloor(renderer) {
    const hw = STAGE.floorHalfWidth;
    renderer.drawTexturedQuad(
      this.floorTexture,
      [
        [-hw, 0, STAGE.zBack],
        [hw, 0, STAGE.zBack],
        [hw, 0, STAGE.zProscenium + 0.015],
        [-hw, 0, STAGE.zProscenium + 0.015]
      ],
      { segments: 16 }
    );

    renderer.fillScreenVerticalGradient([
      { y: renderer.height * 0.3, color: [0, 0, 0, 0] },
      { y: renderer.height, color: [0, 0, 0, 0.2] }
    ]);
  }

  drawApron(renderer) {
    const hw = STAGE.floorHalfWidth;
    const z = STAGE.zProscenium + 0.02;
    const drop = STAGE.apronDrop;
    const pts = [
      [-hw, 0, z],
      [hw, 0, z],
      [hw, -drop, z],
      [-hw, -drop, z]
    ];
    const projected = pts.map((p) => renderer.p3(p));
    if (projected.every(Boolean)) {
      const y0 = projected[0].y;
      const y1 = projected[2].y;
      renderer.fillWorldPolyGradient(pts, [
        { y: y0, color: '#2a1511' },
        { y: y0 + (y1 - y0) * 0.25, color: '#180b09' },
        { y: y1, color: '#080303' }
      ]);
    }
    for (let i = -4; i <= 4; i++) {
      const x = i * 1.95;
      renderer.strokeWorldPath(
        [
          [x, -0.06, z + 0.002],
          [x, -drop + 0.04, z + 0.002]
        ],
        'rgba(0,0,0,0.55)',
        2.2,
        0.9
      );
      renderer.strokeWorldPath(
        [
          [x + 0.03, -0.06, z + 0.003],
          [x + 0.03, -drop + 0.04, z + 0.003]
        ],
        'rgba(214,164,96,0.18)',
        1.2,
        0.9
      );
    }
    renderer.strokeWorldPath(
      [
        [-hw, 0.0, z + 0.004],
        [hw, 0.0, z + 0.004]
      ],
      '#8f6937',
      4.2,
      0.95
    );
    renderer.strokeWorldPath(
      [
        [-hw, 0.015, z + 0.005],
        [hw, 0.015, z + 0.005]
      ],
      'rgba(255,220,150,0.5)',
      1.3,
      0.9
    );
  }

  drawFootlights(renderer, time) {
    const z = STAGE.zProscenium + 0.04;
    const cores = [];
    for (const light of this.footlights) {
      const p = renderer.project(light.x, 0.06, z);
      if (!p) continue;
      const flicker = 0.88 + 0.12 * Math.sin(time * 2.1 + light.phase);
      const r = Math.max(10, p.scale * 0.44);
      renderer.drawGlow(p.x, p.y, r, [255, 178, 96], 0.62 * flicker);
      renderer.drawGlow(p.x, p.y, r * 0.46, [255, 226, 164], 0.72 * flicker);
      cores.push({ p, flicker });
    }
    for (const core of cores) {
      renderer.fillScreenCircle(
        core.p.x,
        core.p.y,
        Math.max(1.4, core.p.scale * 0.035),
        [255, 244, 205],
        0.88 * core.flicker,
        10
      );
    }
  }

  drawProscenium(renderer) {
    const z = STAGE.zProscenium;
    const hw = STAGE.halfWidth;
    const topY = STAGE.openingTop;
    const rx = STAGE.archRx;
    const ry = STAGE.archRy;
    const springY = topY - ry;
    const leftArc = [];
    const rightArc = [];
    const steps = 12;
    const lcx = -(hw - rx);
    const rcx = hw - rx;
    const acy = topY - ry;
    for (let i = 0; i <= steps; i++) {
      const a = Math.PI - (Math.PI / 2) * (i / steps);
      leftArc.push([lcx + Math.cos(a) * rx, acy + Math.sin(a) * ry, z]);
    }
    for (let i = 0; i <= steps; i++) {
      const a = Math.PI / 2 - (Math.PI / 2) * (i / steps);
      rightArc.push([rcx + Math.cos(a) * rx, acy + Math.sin(a) * ry, z]);
    }

    const leftArcS = leftArc.map((p) => renderer.p3(p));
    const rightArcS = rightArc.map((p) => renderer.p3(p));
    const leftTop = renderer.p3([-hw, springY, z]);
    const rightTop = renderer.p3([hw, springY, z]);
    if (!leftTop || !rightTop || leftArcS.some((p) => !p) || rightArcS.some((p) => !p)) return;

    const { width: w, height: h } = renderer;
    const stops = [
      { y: 0, color: '#240a0e' },
      { y: h * 0.35, color: '#1a070b' },
      { y: h, color: '#070203' }
    ];
    const yTop = Math.min(leftArcS[steps].y, rightArcS[0].y, leftTop.y) - 1;

    renderer.fillScreenPolyGradient(
      [
        { x: 0, y: 0 },
        { x: w, y: 0 },
        { x: w, y: yTop },
        { x: 0, y: yTop }
      ],
      stops
    );
    const archLeftTop = leftArcS[steps];
    const archRightTop = rightArcS[0];
    renderer.fillScreenPolyGradient(
      [
        { x: archLeftTop.x, y: yTop },
        { x: archRightTop.x, y: yTop },
        { x: archRightTop.x, y: archRightTop.y },
        { x: archLeftTop.x, y: archLeftTop.y }
      ],
      stops
    );
    renderer.fillScreenPolyGradient(
      [
        { x: 0, y: 0 },
        { x: leftTop.x, y: 0 },
        { x: leftTop.x, y: h },
        { x: 0, y: h }
      ],
      stops
    );
    renderer.fillScreenPolyGradient(
      [
        { x: rightTop.x, y: 0 },
        { x: w, y: 0 },
        { x: w, y: h },
        { x: rightTop.x, y: h }
      ],
      stops
    );

    const leftCorner = [
      { x: leftTop.x, y: yTop },
      { x: leftArcS[steps].x, y: yTop },
      ...leftArcS.slice(1).reverse(),
      { x: leftTop.x, y: leftTop.y }
    ];
    const rightCorner = [
      { x: rightTop.x, y: yTop },
      { x: rightArcS[0].x, y: yTop },
      ...rightArcS,
      { x: rightTop.x, y: rightTop.y }
    ];
    renderer.fillScreenPolyGradient(leftCorner, stops);
    renderer.fillScreenPolyGradient(rightCorner, stops);

    for (let x = leftTop.x - 30; x > -12; x -= 44) {
      renderer.strokeScreenPath([{ x, y: 0 }, { x, y: h }], 'rgba(120,84,42,0.18)', 2, 1);
    }
    for (let x = rightTop.x + 30; x < w + 12; x += 44) {
      renderer.strokeScreenPath([{ x, y: 0 }, { x, y: h }], 'rgba(120,84,42,0.18)', 2, 1);
    }

    const trimPath = [
      { x: leftTop.x, y: h + 40 },
      ...leftArcS,
      ...rightArcS,
      { x: rightTop.x, y: h + 40 }
    ];
    const scale = Math.max(0.65, renderer.camera.focal / 1300);
    renderer.strokeScreenPath(trimPath, 'rgba(8,3,2,0.92)', 20 * scale, 1);
    renderer.strokeScreenPath(trimPath, '#6c4a24', 11 * scale, 1);
    renderer.strokeScreenPath(trimPath, '#b98a4a', 6 * scale, 1);
    renderer.strokeScreenPath(trimPath, 'rgba(255,225,165,0.58)', 2 * scale, 1);

    const key = renderer.project(0, topY + 0.22, z + 0.02);
    if (key) {
      const r = 0.22 * key.scale;
      const R = r * Math.SQRT2;
      const diamond = [
        { x: key.x, y: key.y - R },
        { x: key.x + R, y: key.y },
        { x: key.x, y: key.y + R },
        { x: key.x - R, y: key.y }
      ];
      renderer.fillScreenPoly(diamond, '#3a2613');
      renderer.strokeScreenPath(diamond, '#d2a65f', 3 * scale, 1, true);
      renderer.fillScreenCircle(key.x, key.y, r * 0.42, '#f2cd84', 1, 14);
    }
  }

  drawSeats(renderer) {
    const w = renderer.width;
    const h = renderer.height;
    for (const seat of this.seats) {
      if (seat.z <= STAGE.zProscenium) continue;
      const top = seat.y + seat.h;
      const p = renderer.project(seat.x, seat.y + seat.h * 0.5, seat.z);
      if (!p) continue;
      if (p.x < -110 || p.x > w + 110 || p.y < -160 || p.y > h + 160) continue;
      const halfW = seat.w * 0.5;
      const corners = [
        [seat.x - halfW, top, seat.z],
        [seat.x + halfW, top, seat.z],
        [seat.x + halfW, seat.y, seat.z],
        [seat.x - halfW, seat.y, seat.z]
      ];
      const shade = clamp(1.05 - Math.max(0, seat.z - 8) * 0.028, 0.55, 1);
      renderer.drawSpriteCard(this.seatTexture, corners, 0.12, '#5a1a20', {
        alpha: 0.97,
        edgeLight: shade
      });
    }
  }
}
