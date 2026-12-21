/**
 * @file src/content/packs/quests_factions/living_world_story_props_and_clues/p6f_c11_sty_lost_ale_yeast_crock.js
 * Session 5 Phase 6 Standalone Hard-Voxel Story Clue Prop Module:
 * `c11_sty_lost_ale_yeast_crock` - Stolen Heritage Malt-Ale Yeast Sealed Crock (失窃麦芽老酒曲封口陶坛).
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c11_sty_lost_ale_yeast_crock';

const VS = 0.011;
const NX = 40;
const NY = 48;
const NZ = 40;
const CX = 20;
const CZ = 20;
const MID = NX / 2;

const wx = (gx) => +((gx - MID) * VS).toFixed(4);
const wy = (gy) => +(gy * VS).toFixed(4);
const wz = (gz) => +((gz - MID) * VS).toFixed(4);

// Immediate-evaluated surface paints
const OAK_COASTER = paint('timber', 0x5c3c24);
const OAK_DARK = paint('timber', 0x3b2516);
const STONEWARE_BASE = paint('ashlar', 0x9b6b49);
const STONEWARE_GLAZE = paint('glaze', 0x7a4829);
const STONEWARE_CREAM = paint('plaster', 0xd6c2a0);
const IRON_BAND = paint('metal', 0x2e333a);
const BRASS_SEAL = paint('metal', 0xd4a846);
const WAX_CRIMSON = paint('glaze', 0x9c222e);
const WAX_DARK = paint('glaze', 0x6e1620);
const HEMP_CORD = paint('timber', 0xb89a67);
const PARCHMENT = paint('plaster', 0xeadcc0);
const INK_MARK = paint('ashlar', 0x2a2420);
const CORK_STOPPER = paint('timber', 0xa67a4e);

const MAT_STONE = 'stone';
const MAT_WOOD = 'wood';
const MAT_METAL = 'forged_metal';

const pSet = (g, x, y, z, fn, mat = MAT_STONE) => {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= g.dimX || iy < 0 || iy >= g.dimY || iz < 0 || iz >= g.dimZ) return;
  const col = typeof fn === 'function' ? fn(ix, iy, iz) : fn;
  if (!col) return;
  g.set(ix, iy, iz, col, mat);
};

const pBox = (g, x0, y0, z0, x1, y1, z1, fn, mat = MAT_STONE) => {
  const ax = Math.max(0, Math.min(x0, x1));
  const bx = Math.min(g.dimX - 1, Math.max(x0, x1));
  const ay = Math.max(0, Math.min(y0, y1));
  const by = Math.min(g.dimY - 1, Math.max(y0, y1));
  const az = Math.max(0, Math.min(z0, z1));
  const bz = Math.min(g.dimZ - 1, Math.max(z0, z1));
  for (let y = ay; y <= by; y += 1) {
    for (let z = az; z <= bz; z += 1) {
      for (let x = ax; x <= bx; x += 1) {
        const col = typeof fn === 'function' ? fn(x, y, z) : fn;
        if (col) g.set(x, y, z, col, mat);
      }
    }
  }
};

const stampDisc = (g, cx, y, cz, r, fn, mat = MAT_STONE) => {
  const rr = Math.ceil(r);
  for (let dz = -rr; dz <= rr; dz += 1) {
    for (let dx = -rr; dx <= rr; dx += 1) {
      if (Math.hypot(dx, dz) <= r) {
        pSet(g, cx + dx, y, cz + dz, fn, mat);
      }
    }
  }
};

const stampRing = (g, cx, y, cz, rOut, rIn, fn, mat = MAT_STONE) => {
  const rr = Math.ceil(rOut);
  for (let dz = -rr; dz <= rr; dz += 1) {
    for (let dx = -rr; dx <= rr; dx += 1) {
      const d = Math.hypot(dx, dz);
      if (d <= rOut && d >= rIn) {
        pSet(g, cx + dx, y, cz + dz, fn, mat);
      }
    }
  }
};

export const ASSET_META = Object.freeze({
  id: entryId,
  name: '失窃麦芽老酒曲封口陶坛',
  nameEn: 'Stolen Heritage Malt-Ale Yeast Sealed Crock',
  category: 'prop',
  domain: 'quests_factions',
  packId: 'pack_c11_living_world_story_props_and_clues',
  scale: VS,
  voxelSizeMeters: VS,
  groundOffsetY: 0,
});

export const spec = Object.freeze({
  id: entryId,
  name: '失窃麦芽老酒曲封口陶坛',
  nameEn: 'Stolen Heritage Malt-Ale Yeast Sealed Crock',
  lore: '老酿酒坊失窃的百年麦芽老酒曲陶坛。粗橡木底座托起褐釉与米白盐釉双色圆腹陶坛，双耳缠绕麻绳并悬吊酒坊编号羊皮纸签，坛口以厚重绯红火漆与铜质麦穗印徽严密封固。',
  category: 'prop',
  domain: 'quests_factions',
  packId: 'pack_c11_living_world_story_props_and_clues',
  voxelSizeMeters: VS,
  groundOffsetY: 0,
  signals: Object.freeze(['clue', 'story']),
  tags: Object.freeze([
    'prop',
    'story_clue',
    'brewery',
    'crock',
    'wax_seal',
    'phase6_hard_voxel',
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: 'crock_wax_seal_tag',
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    amplitude: 0.12,
    cycleSeconds: 3.4,
  }),
]);

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    Object.freeze({"id":"sock_c11_sty_lost_ale_yeast_crock_front","role":"interact","approachLocal":{"position":{"x":0,"y":0,"z":0.95}},"contactLocal":{"position":{"x":0,"y":0,"z":0.55}},"exitLocal":{"position":{"x":0,"y":0,"z":1.05}}}),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({"id":"inspect_wax_seal","kind":"clue","socket":"sock_c11_sty_lost_ale_yeast_crock_front","at":[0,0.396,0.11]}),
    Object.freeze({"id":"control_inventory_tag","kind":"control","socket":"sock_c11_sty_lost_ale_yeast_crock_front","node":"crock_wax_seal_tag","at":[0.154,0.22,0]}),
  ]),
});

function buildYeastCrockGrid() {
  const g = new VoxelCraftGrid(NX, NY, NZ, { voxelSizeMeters: VS });

  // 1. Oak Stave Coaster Ring grounded flush at y = 0..2
  stampDisc(g, CX, 0, CZ, 13.8, OAK_DARK, MAT_WOOD);
  stampDisc(g, CX, 1, CZ, 13.4, (x, y, z) => (((x + z) % 4 === 0) ? OAK_DARK(x, y, z) : OAK_COASTER(x, y, z)), MAT_WOOD);
  stampRing(g, CX, 2, CZ, 13.6, 11.4, IRON_BAND, MAT_METAL);

  // 2. Bulbous Two-Tone Salt-Glazed Stoneware Crock Body (y = 2..36)
  for (let y = 2; y <= 36; y += 1) {
    const t = (y - 2) / 34;
    let r = 10.6 + Math.sin(t * Math.PI * 0.92) * 5.2;
    if (y >= 31) {
      r = 10.8 - (y - 31) * 0.7;
    }
    if (y >= 35) {
      r = 8.4 + (y - 35) * 0.5;
    }
    const fn = (x, yy, z) => {
      if (yy === 14 || yy === 28) return IRON_BAND(x, yy, z);
      if (yy >= 29) return STONEWARE_GLAZE(x, yy, z);
      if (yy >= 15 && yy <= 27) return STONEWARE_CREAM(x, yy, z);
      return STONEWARE_BASE(x, yy, z);
    };
    const mat = (y === 14 || y === 28) ? MAT_METAL : MAT_STONE;
    stampDisc(g, CX, y, CZ, r, fn, mat);
  }

  // Front painted guild malt-crest stencil on cream glaze belly (+Z face)
  pBox(g, CX - 4, 18, CZ + 14, CX + 4, 24, CZ + 15, STONEWARE_CREAM, MAT_STONE);
  pBox(g, CX - 3, 19, CZ + 15, CX + 3, 23, CZ + 15, (x, y, z) => {
    if (Math.abs(x - CX) <= 1 || y === 21) return INK_MARK(x, y, z);
    return STONEWARE_CREAM(x, y, z);
  }, MAT_STONE);

  // 3. Twin Sculpted Stoneware Lug Handles (-X and +X shoulders, y = 25..32)
  for (const s of [-1, 1]) {
    const hx = CX + s * 14;
    pBox(g, CX + s * 11, 31, CZ - 2, hx, 32, CZ + 2, STONEWARE_GLAZE, MAT_STONE);
    pBox(g, hx - (s > 0 ? 1 : 0), 25, CZ - 2, hx + (s > 0 ? 0 : 1), 32, CZ + 2, STONEWARE_GLAZE, MAT_STONE);
    pBox(g, CX + s * 11, 25, CZ - 2, hx, 26, CZ + 2, STONEWARE_GLAZE, MAT_STONE);
  }
  // Hemp cord wrapped around the neck and tied to right lug handle (+X)
  stampRing(g, CX, 32, CZ, 11.4, 9.8, HEMP_CORD, MAT_WOOD);
  stampRing(g, CX, 33, CZ, 10.8, 9.2, HEMP_CORD, MAT_WOOD);
  pBox(g, CX + 9, 31, CZ, 34, 32, CZ, HEMP_CORD, MAT_WOOD);

  // 4. Cork Stopper & Dripping Crimson Sealing-Wax Cap (y = 37..46)
  for (let y = 37; y <= 43; y += 1) {
    const r = 7.4 - (y - 37) * 0.25;
    stampDisc(g, CX, y, CZ, r, CORK_STOPPER, MAT_WOOD);
  }
  // Thick molded crimson sealing wax blanket over stopper & dripping down neck
  for (let y = 36; y <= 45; y += 1) {
    const r = y <= 38 ? 8.8 : (y <= 43 ? 7.8 : 6.2 - (y - 43) * 1.4);
    stampDisc(g, CX, y, CZ, r, (x, yy, z) => (((x + yy + z) % 5 === 0) ? WAX_DARK(x, yy, z) : WAX_CRIMSON(x, yy, z)), MAT_STONE);
  }
  // Wax drips cascading down front and sides
  pBox(g, CX - 2, 32, CZ + 8, CX + 2, 37, CZ + 9, WAX_CRIMSON, MAT_STONE);
  pBox(g, CX - 6, 33, CZ + 6, CX - 5, 36, CZ + 7, WAX_DARK, MAT_STONE);
  pBox(g, CX + 5, 34, CZ + 6, CX + 6, 36, CZ + 7, WAX_CRIMSON, MAT_STONE);
  // Stamped brass brewer's guild wax-seal medallion on top & front
  stampDisc(g, CX, 46, CZ, 3.6, BRASS_SEAL, MAT_METAL);
  pBox(g, CX - 2, 33, CZ + 9, CX + 2, 36, CZ + 10, BRASS_SEAL, MAT_METAL);

  return g;
}

function buildTagChild(lodStep) {
  // Dangling parchment inventory tag + wax drop (7 x 14 x 5), placed at x = wx(34), y = wy(18), z = wz(CZ)
  const g = new VoxelCraftGrid(7, 14, 5, { voxelSizeMeters: VS });
  const cx = 3;
  const cz = 2;
  // Hemp tie string up to right lug handle
  pBox(g, cx, 10, cz, cx, 13, cz, HEMP_CORD, MAT_WOOD);
  // Parchment label card with ink tally lines
  pBox(g, 1, 2, cz, 5, 10, cz + 1, PARCHMENT, MAT_STONE);
  pBox(g, 2, 7, cz + 1, 4, 7, cz + 1, INK_MARK, MAT_STONE);
  pBox(g, 2, 5, cz + 1, 4, 5, cz + 1, INK_MARK, MAT_STONE);
  // Crimson wax seal drop at bottom of tag
  pBox(g, 2, 0, cz, 4, 2, cz + 1, WAX_CRIMSON, MAT_STONE);
  pSet(g, cx, 1, cz + 1, BRASS_SEAL, MAT_METAL);

  const meshed = g.meshWithBakedAO({
    lodStep,
    aoStrength: 0.85,
    heightGroundShade: 0.03,
    pivotOrigin: 'feet_bottom_center',
  });
  const buffers = meshed.buffers.map((b) => {
    const mk = b.materialKey || b.name || MAT_STONE;
    return { ...b, name: mk, materialKey: mk };
  });

  return {
    isObject3D: true,
    isBone: true,
    type: 'Group',
    name: 'crock_wax_seal_tag',
    position: { x: wx(34), y: wy(18), z: wz(CZ) },
    pivot: [0, 0, 0],
    rotation: { x: 0, y: 0, z: 0 },
    buffers,
    stats: meshed.stats,
    children: [],
  };
}

export function build(idOrCtx = {}, maybeCtx = {}) {
  const isObj = idOrCtx && typeof idOrCtx === 'object';
  const id = isObj ? entryId : (idOrCtx || entryId);
  const ctx = isObj ? idOrCtx : (maybeCtx || {});
  const lodLevel = Number(ctx?.lodLevel ?? ctx?.lod ?? 0);
  const lodStep = lodLevel >= 1 ? 2 : 1;

  const g = buildYeastCrockGrid();
  ctx?.inspectGrid?.(g, 'root');

  const meshed = g.meshWithBakedAO({
    lodStep,
    aoStrength: 0.90,
    heightGroundShade: 0.05,
    pivotOrigin: 'feet_bottom_center',
  });

  const rootBuffers = meshed.buffers.map((b) => {
    const mk = b.materialKey || b.name || MAT_STONE;
    return { ...b, name: mk, materialKey: mk };
  });

  const children = [buildTagChild(lodStep)];

  const object3D = {
    craftTier: 'v3_mastercraft',
    userData: { craftTier: 'v3_mastercraft' },
    isObject3D: true,
    type: 'Group',
    name: `${id}_p6_root`,
    assetId: id,
    position: { x: 0, y: 0, z: 0 },
    rotation: { x: 0, y: 0, z: 0 },
    buffers: rootBuffers,
    stats: meshed.stats,
    children,
  };

  return {
    id,
    entryId: id,
    lod: lodLevel,
    lodLevel,
    groundOffsetY: 0,
    bounds: meshed.bounds,
    craftTier: 'v3_mastercraft',
    stats: (() => {
      let vc = 0;
      let dc = 0;
      const walk = (n) => {
        if (!n) return;
        if (n.stats && Number.isFinite(n.stats.vertexCount) && Number.isFinite(n.stats.drawCalls)) {
          vc += n.stats.vertexCount;
          dc += n.stats.drawCalls;
        } else {
          for (const buf of n.buffers || []) {
            const p = buf?.positions || buf?.geometry?.attributes?.position?.array;
            vc += p ? Math.floor(p.length / 3) : 0;
            dc += 1;
          }
        }
        for (const c of n.children || []) walk(c);
      };
      walk(object3D);
      return { voxelSizeMeters: VS * lodStep, vertexCount: vc, drawCalls: dc };
    })(),
    ASSET_META,
    spec,
    atomicSpec,
    kineticParts,
    object3D,
    dispose() {},
  };
}

export default {
  entryId,
  ASSET_META,
  spec,
  atomicSpec,
  kineticParts,
  build,
};

export const fluidContainers = Object.freeze([
  Object.freeze({
    "id": "c11_sty_lost_ale_yeast_crock_vessel",
    "kind": "ale_vessel",
    "closedShell": true,
    "initialMass": 0,
    "capacityLiters": 16.437,
    "floorY": 0.093,
    "rimY": 0.439,
    "innerBoundsM": {
      "min": [
        -0.123,
        0.093,
        -0.123
      ],
      "max": [
        0.123,
        0.439,
        0.123
      ]
    },
    "fillPort": {
      "localPos": [
        0,
        0.439,
        0
      ],
      "normal": [
        0,
        1,
        0
      ],
      "radiusM": 0.105
    },
    "pourPort": {
      "localPos": [
        0.111,
        0.439,
        0
      ],
      "normal": [
        0.707,
        0.707,
        0
      ],
      "radiusM": 0.043
    }
  }),
]);
