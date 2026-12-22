/**
 * @file src/content/packs/furnishings/urban_streets_lanterns_and_clutter/standalone/w8_atomic_c10_urb_wrought_hanging_basket.js
 * Wave S2W8D-AN01 Standalone Mastercraft Furnishing:
 * `c10_urb_wrought_hanging_basket` - Wrought-Iron Hanging Flowerstand.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
} from '../../../../../core/VoxelCraftKernel.js';

export const entryId = 'c10_urb_wrought_hanging_basket';

const VS = 0.01;
const DIM_X = 84;  // 0.84m wide
const DIM_Y = 216; // 2.16m tall (<= 256)
const DIM_Z = 56;  // 0.56m deep

const POST_X = 20;
const CZ = Math.floor(DIM_Z / 2);
const BASKET_X = 60;
const BASKET_Y = 128;

export const spec = Object.freeze({
  id: entryId,
  name: '锻铁垂花篮',
  nameEn: 'Wrought-Iron Hanging Flowerstand',
  lore: '熟铁弯花立架悬吊椰棕内衬铁丝圆篮，盛放朱红矮牵牛与鹅黄小雏菊，翠绿常春藤顺着篮沿自然垂落。',
  category: 'furnishing',
  domain: 'urban',
  functionalSlotType: 'decor',
  voxelSizeMeters: VS,
  widthM: Number((DIM_X * VS).toFixed(3)),
  heightM: Number((DIM_Y * VS).toFixed(3)),
  depthM: Number((DIM_Z * VS).toFixed(3)),
  tags: Object.freeze(['c10', 'urban', 'wrought_iron', 'hanging_basket', 'flowers', 'w8', 'atomic']),
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'basket_rim_reach',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.42, y: 0, z: 0.44 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.2, y: 1.36, z: 0.14 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.46, y: 0, z: 0.5 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'basket_display_hook',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.18, y: 0, z: -0.44 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.18, y: 1.68, z: 0.0 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.22, y: 0, z: -0.5 }), yaw: Math.PI }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'basket_harvest_blossoms',
      kind: 'resource',
      socket: 'basket_rim_reach',
      at: Object.freeze([0.18, 1.38, 0.0]),
    }),
    Object.freeze({
      id: 'basket_hook_display',
      kind: 'display',
      socket: 'basket_display_hook',
      accepts: Object.freeze(['flower', 'lantern']),
      clearanceM: Object.freeze([0.3, 0.3, 0.3]),
      at: Object.freeze([0.18, 1.68, 0.0]),
    }),
  ]),
});

const PALETTE = Object.freeze({
  ironDark: 0x262a30,
  ironMid: 0x3b424c,
  ironEdge: 0x56606d,
  brass: 0xc2983f,
  brassBright: 0xdeb75a,
  coirDark: 0x6b4b2d,
  coirLight: 0x8f663e,
  soilDark: 0x38281c,
  leafDark: 0x2d682d,
  leafMid: 0x438c3c,
  leafBright: 0x64b352,
  petuniaRed: 0xc93b3b,
  petuniaCoral: 0xe36252,
  daisyYellow: 0xefd156,
  daisyCenter: 0xb87a24,
});

function drawLine(g, x0, y0, z0, x1, y1, z1, r, col, mat) {
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0))));
  for (let i = 0; i <= n; i += 1) {
    const t = i / n;
    const x = Math.round(x0 + (x1 - x0) * t);
    const y = Math.round(y0 + (y1 - y0) * t);
    const z = Math.round(z0 + (z1 - z0) * t);
    g.box(x - r, y - r, z - r, x + r, y + r, z + r, col, mat);
  }
}

function buildGrid(lodLevel) {
  const hi = lodLevel === 0;
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, {
    voxelSizeMeters: VS,
    materialKeys: ['forged_metal', 'brass', 'timber', 'foliage', 'fabric'],
  });

  // 1. Flared cast-iron pedestal base (grounded at y = 0)
  for (let dz = -14; dz <= 14; dz += 1) {
    for (let dx = -14; dx <= 14; dx += 1) {
      const dist = Math.hypot(dx, dz);
      if (dist <= 13.5) {
        g.box(POST_X + dx, 0, CZ + dz, POST_X + dx, 3, CZ + dz, PALETTE.ironDark, 'forged_metal');
      }
      if (dist <= 10.5) {
        g.box(POST_X + dx, 4, CZ + dz, POST_X + dx, 9, CZ + dz, PALETTE.ironMid, 'forged_metal');
      }
      if (dist <= 6.8) {
        g.box(POST_X + dx, 10, CZ + dz, POST_X + dx, 18, CZ + dz, PALETTE.ironDark, 'forged_metal');
      }
    }
  }
  // Scroll tripod buttresses curving from base ring to shaft
  for (const [sx, sz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    for (let i = 0; i <= 18; i += 1) {
      const t = i / 18;
      const r = 12 - Math.sin(t * Math.PI * 0.5) * 9;
      const px = Math.round(POST_X + sx * r);
      const py = Math.round(4 + t * 24);
      const pz = Math.round(CZ + sz * r);
      g.box(px - 1, py, pz - 1, px + 1, py + 1, pz + 1, PALETTE.ironEdge, 'forged_metal');
    }
  }

  // 2. Vertical wrought-iron post with decorative brass collars & spear finial (y = 18..213)
  g.box(POST_X - 2, 18, CZ - 2, POST_X + 2, 198, CZ + 2, PALETTE.ironDark, 'forged_metal');
  for (const cy of [34, 92, 152, 192]) {
    g.box(POST_X - 4, cy, CZ - 4, POST_X + 4, cy + 3, CZ + 4, PALETTE.brass, 'brass');
    if (hi) {
      g.box(POST_X - 5, cy + 1, CZ - 5, POST_X + 5, cy + 2, CZ + 5, PALETTE.brassBright, 'brass');
    }
  }
  // Spearhead finial cap
  g.box(POST_X - 3, 199, CZ - 3, POST_X + 3, 203, CZ + 3, PALETTE.ironMid, 'forged_metal');
  g.box(POST_X - 2, 204, CZ - 2, POST_X + 2, 209, CZ + 2, PALETTE.brass, 'brass');
  g.box(POST_X - 1, 210, CZ - 1, POST_X + 1, 213, CZ + 1, PALETTE.brassBright, 'brass');

  // 3. Sweeping gooseneck curved bracket arm & S-scroll volute brace (x = 20..62, y = 152..196)
  for (let i = 0; i <= 48; i += 1) {
    const t = i / 48;
    const ax = Math.round(POST_X + t * (BASKET_X - POST_X));
    const ay = Math.round(182 + Math.sin(t * Math.PI) * 14 - t * 6);
    g.box(ax - 1, ay - 1, CZ - 1, ax + 1, ay + 1, CZ + 1, PALETTE.ironDark, 'forged_metal');
  }
  // Lower S-scroll support brace
  for (let i = 0; i <= 40; i += 1) {
    const t = i / 40;
    const sx = Math.round(POST_X + t * 30);
    const sy = Math.round(154 + t * 28 + Math.sin(t * Math.PI * 2) * 5);
    g.box(sx - 1, sy - 1, CZ - 1, sx + 1, sy + 1, CZ + 1, PALETTE.ironMid, 'forged_metal');
  }
  // Decorative curled volute tip & hanging hook at BASKET_X
  g.box(BASKET_X - 2, 170, CZ - 2, BASKET_X + 2, 177, CZ + 2, PALETTE.brass, 'brass');
  g.box(BASKET_X - 1, 166, CZ - 1, BASKET_X + 1, 170, CZ + 1, PALETTE.ironEdge, 'forged_metal');

  // 4. Three iron suspension chains descending to the hanging basket rim (y = 136..166)
  const rimR = 13;
  const chainAnchors = [
    [BASKET_X + rimR, BASKET_Y + 6, CZ],
    [BASKET_X - 6, BASKET_Y + 6, CZ + 11],
    [BASKET_X - 6, BASKET_Y + 6, CZ - 11],
  ];
  for (const [ax, ay, az] of chainAnchors) {
    drawLine(g, BASKET_X, 166, CZ, ax, ay, az, hi ? 1 : 0, PALETTE.ironEdge, 'forged_metal');
  }

  // 5. Woven coir-lined hemispherical hanging basket (y = 116..134)
  for (let dy = -12; dy <= 5; dy += 1) {
    const layerY = BASKET_Y + dy;
    const norm = (dy + 12) / 17;
    const outerR = 4 + Math.pow(norm, 0.6) * 10;
    const innerR = outerR - 2.2;
    for (let dz = -15; dz <= 15; dz += 1) {
      for (let dx = -15; dx <= 15; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d <= outerR && (dy <= -9 || d >= innerR)) {
          const isWireBand = dy === 4 || dy === -2 || (hi && (Math.abs(dx) === Math.abs(dz)));
          if (isWireBand) {
            g.set(BASKET_X + dx, layerY, CZ + dz, PALETTE.ironDark, 'forged_metal');
          } else {
            const c = (dx + dz + dy) % 2 === 0 ? PALETTE.coirDark : PALETTE.coirLight;
            g.set(BASKET_X + dx, layerY, CZ + dz, c, 'timber');
          }
        } else if (dy <= 3 && d < innerR) {
          g.set(BASKET_X + dx, layerY, CZ + dz, PALETTE.soilDark, 'timber');
        }
      }
    }
  }

  // 6. Overflowing crimson petunias, yellow daisies & trailing emerald ivy
  for (let dz = -13; dz <= 13; dz += 1) {
    for (let dx = -13; dx <= 13; dx += 1) {
      const d = Math.hypot(dx, dz);
      if (d <= 12.5) {
        const domeY = BASKET_Y + 6 + Math.round((1 - d / 13) * 7);
        const h = (dx * 7 + dz * 13) & 15;
        let col = PALETTE.leafMid;
        let mat = 'foliage';
        if (h < 3) { col = PALETTE.leafBright; mat = 'foliage'; }
        else if (h < 6) { col = PALETTE.leafDark; mat = 'foliage'; }
        else if (h < 10) { col = PALETTE.petuniaRed; mat = 'fabric'; }
        else if (h < 13) { col = PALETTE.petuniaCoral; mat = 'fabric'; }
        else { col = PALETTE.daisyYellow; mat = 'fabric'; }
        g.box(BASKET_X + dx, BASKET_Y + 5, CZ + dz, BASKET_X + dx, domeY, CZ + dz, col, mat);
        if (hi && h === 15) {
          g.set(BASKET_X + dx, domeY + 1, CZ + dz, PALETTE.daisyCenter, 'foliage');
        }
      }
    }
  }

  // Trailing emerald ivy vines cascading down past basket rim (y = 92..130)
  const trailers = [
    [13, 0, 22], [-13, 0, 18], [9, 9, 26], [-9, 9, 24], [8, -10, 20], [-8, -10, 25],
    [0, 13, 28], [0, -13, 21],
  ];
  for (let i = 0; i < trailers.length; i += 1) {
    const [ox, oz, len] = trailers[i];
    for (let k = 0; k < len; k += 1) {
      const sway = Math.round(Math.sin(k * 0.35 + i) * 1.3);
      const tx = BASKET_X + ox + sway;
      const ty = BASKET_Y + 4 - k;
      const tz = CZ + oz;
      const lCol = k % 3 === 0 ? PALETTE.leafBright : (k % 2 === 0 ? PALETTE.leafMid : PALETTE.leafDark);
      g.set(tx, ty, tz, lCol, 'foliage');
      if (hi && k % 4 === 2) {
        g.box(tx - 1, ty, tz - 1, tx + 1, ty, tz + 1, lCol, 'foliage');
      }
    }
  }

  return g;
}

export function build(idOrOpts = entryId, maybeOpts = {}) {
  const isObj = idOrOpts && typeof idOrOpts === 'object';
  const resolvedId = isObj ? entryId : (typeof idOrOpts === 'string' && idOrOpts ? idOrOpts : entryId);
  const safeCtx = isObj ? idOrOpts : (maybeOpts && typeof maybeOpts === 'object' ? maybeOpts : {});
  const lodLevel = Number(safeCtx.lodLevel ?? safeCtx.lod ?? 0) >= 1 ? 1 : 0;
  const g = buildGrid(lodLevel);
  safeCtx.inspectGrid?.(g, 'root');
  const handle = buildCraftAssetHandle(resolvedId, g, { lodLevel });
  handle.spec = spec;
  handle.interactionSockets = interactionSockets;
  handle.atomicSpec = atomicSpec;
  handle.groundOffsetY = 0;
  return handle;
}

export const buildVisual = build;

export default Object.freeze({
  entryId,
  spec,
  interactionSockets,
  atomicSpec,
  build,
  buildVisual,
});
