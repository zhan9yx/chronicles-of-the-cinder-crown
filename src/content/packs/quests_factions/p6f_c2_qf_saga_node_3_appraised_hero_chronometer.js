/**
 * @file src/content/packs/quests_factions/p6f_c2_qf_saga_node_3_appraised_hero_chronometer.js
 * Session 5 Overnight Wave P6F11 Standalone Hard-Voxel Quest Prop Module:
 * `c2_qf_saga_node_3_appraised_hero_chronometer` - Appraised Hero Gilded Marine Chronometer (经鉴定的英雄鎏金精密航海时计仪).
 */

import { VoxelCraftGrid } from '../../../core/VoxelCraftKernel.js';
import { paint } from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c2_qf_saga_node_3_appraised_hero_chronometer';

const VS = 0.009;
const NX = 52;
const NY = 32;
const NZ = 48;
const MID_X = 26.0;
const MID_Z = 24.0;

const wx = (gx) => +((gx - MID_X) * VS).toFixed(4);
const wy = (gy) => +(gy * VS).toFixed(4);
const wz = (gz) => +((gz - MID_Z) * VS).toFixed(4);

// Immediate-evaluated surface paint palettes
const MAHOGANY_DARK = paint('timber', 0x451f18);
const MAHOGANY_MID = paint('timber', 0x6b3224);
const GOLD_GILDED = paint('metal', 0xe8be52);
const BRASS_AGED = paint('metal', 0xa67e2c);
const COPPER_GIMBAL = paint('metal', 0xc26e3c);
const VELVET_CRIMSON = paint('silk', 0x7a1e28);
const DIAL_PORCELAIN = paint('plaster', 0xf4eee0);
const DIAL_TICK = paint('ashlar', 0x262a34);
const STEEL_HAND = paint('metal', 0x3b485c);
const WAX_SEAL = paint('plaster', 0xb62828);
const TAG_PARCHMENT = paint('plaster', 0xe8dcc0);

const MAT_TIMBER = 'timber';
const MAT_METAL = 'forged_metal';
const MAT_STONE = 'stone';

const pSet = (g, x, y, z, fn, mat = MAT_METAL) => {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= g.dimX || iy < 0 || iy >= g.dimY || iz < 0 || iz >= g.dimZ) return;
  const col = typeof fn === 'function' ? fn(ix, iy, iz) : fn;
  if (!col) return;
  g.set(ix, iy, iz, col, mat);
};

const pBox = (g, x0, y0, z0, x1, y1, z1, fn, mat = MAT_METAL) => {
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

const stampDisc = (g, cx, y, cz, r, fn, mat = MAT_METAL) => {
  const rr = Math.ceil(r);
  for (let dz = -rr; dz <= rr; dz += 1) {
    for (let dx = -rr; dx <= rr; dx += 1) {
      if (Math.hypot(dx, dz) <= r) {
        pSet(g, cx + dx, y, cz + dz, fn, mat);
      }
    }
  }
};

const stampRing = (g, cx, y, cz, rIn, rOut, fn, mat = MAT_METAL) => {
  const rr = Math.ceil(rOut);
  for (let dz = -rr; dz <= rr; dz += 1) {
    for (let dx = -rr; dx <= rr; dx += 1) {
      const d = Math.hypot(dx, dz);
      if (d >= rIn && d <= rOut) {
        pSet(g, cx + dx, y, cz + dz, fn, mat);
      }
    }
  }
};

export const ASSET_META = Object.freeze({
  id: entryId,
  name: '经鉴定的英雄鎏金精密航海时计仪',
  nameEn: 'Appraised Hero Gilded Marine Chronometer',
  category: 'prop',
  domain: 'quests_factions',
  packId: 'pack_c2_quests_factions',
  scale: VS,
  voxelSizeMeters: VS,
  groundOffsetY: 0,
});

export const spec = Object.freeze({
  id: entryId,
  name: ASSET_META.name,
  nameEn: ASSET_META.nameEn,
  lore: '经公会鉴定师盖印认定的英雄遗物鎏金航海时计。桃花心木铜角仪匣敞开着内嵌徽章的顶盖，双层铜质万向平衡环稳托白瓷盘面鎏金表体，精钢指针仍在匀速走动，匣前压着朱砂火漆鉴定签条。',
  category: 'prop',
  domain: 'quests_factions',
  packId: ASSET_META.packId,
  voxelSizeMeters: VS,
  groundOffsetY: 0,
  signals: Object.freeze(['quest']),
  tags: Object.freeze([
    'saga_node',
    'chronometer',
    'gilded',
    'gimbal',
    'quest_prop',
    'phase6_hard_voxel',
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: 'chronometer_sweep_hand',
    mode: 'spin',
    axis: Object.freeze([0, 1, 0]),
    amplitude: 6.2832,
    cycleSeconds: 6.0,
  }),
]);

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    Object.freeze({"id":"sock_c2_qf_saga_node_3_appraised_hero_chronometer_front","role":"interact","approachLocal":{"position":{"x":0,"y":0,"z":0.95}},"contactLocal":{"position":{"x":0,"y":0,"z":0.55}},"exitLocal":{"position":{"x":0,"y":0,"z":1.05}}}),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({"id":"quest_chronometer_inspect","kind":"control","socket":"sock_c2_qf_saga_node_3_appraised_hero_chronometer_front","node":"chronometer_sweep_hand","at":[0,0.126,0.009]}),
  ]),
});

function buildChronometerGrid() {
  const g = new VoxelCraftGrid(NX, NY, NZ, { voxelSizeMeters: VS });

  // 1. Four turned brass feet grounded at y = 0..2
  for (const [fx, fz] of [[10, 10], [41, 10], [10, 39], [41, 39]]) {
    pBox(g, fx - 1, 0, fz - 1, fx + 1, 1, fz + 1, BRASS_AGED, MAT_METAL);
    pSet(g, fx, 2, fz, GOLD_GILDED, MAT_METAL);
  }

  // 2. Mahogany marine chronometer box (x = 8..43, z = 8..41, y = 2..14)
  pBox(g, 8, 2, 8, 43, 4, 41, MAHOGANY_DARK, MAT_TIMBER);
  pBox(g, 8, 5, 8, 43, 13, 11, MAHOGANY_MID, MAT_TIMBER);
  pBox(g, 8, 5, 38, 43, 13, 41, MAHOGANY_MID, MAT_TIMBER);
  pBox(g, 8, 5, 8, 11, 13, 41, MAHOGANY_MID, MAT_TIMBER);
  pBox(g, 40, 5, 8, 43, 13, 41, MAHOGANY_MID, MAT_TIMBER);
  // Gilded brass corner guards & front lock escutcheon
  for (const [cx, cz] of [[8, 8], [41, 8], [8, 39], [41, 39]]) {
    pBox(g, cx, 2, cz, cx + 2, 13, cz + 2, GOLD_GILDED, MAT_METAL);
  }
  pBox(g, 23, 7, 41, 28, 11, 42, GOLD_GILDED, MAT_METAL);
  pSet(g, 25, 9, 42, DIAL_TICK, MAT_METAL);

  // Crimson velvet interior well (y = 5..6)
  pBox(g, 12, 5, 12, 39, 6, 37, VELVET_CRIMSON, MAT_STONE);

  // 3. Propped-open mahogany lid with brass hinges & gilded appraisal crest (y = 14..30)
  for (let dy = 0; dy <= 15; dy += 1) {
    const lz = 8 - Math.floor(dy * 0.3);
    pBox(g, 8, 14 + dy, lz, 43, 14 + dy, lz + 2, MAHOGANY_DARK, MAT_TIMBER);
    if (dy >= 2 && dy <= 13) {
      pBox(g, 11, 14 + dy, lz + 2, 40, 14 + dy, lz + 2, VELVET_CRIMSON, MAT_STONE);
    }
  }
  pBox(g, 14, 13, 7, 18, 15, 9, BRASS_AGED, MAT_METAL);
  pBox(g, 33, 13, 7, 37, 15, 9, BRASS_AGED, MAT_METAL);
  // Gilded hero crest medallion mounted inside lid
  pBox(g, 22, 19, 7, 29, 25, 8, GOLD_GILDED, MAT_METAL);
  pBox(g, 24, 20, 8, 27, 24, 8, COPPER_GIMBAL, MAT_METAL);

  // 4. Dual Gimbal Rings & Gilded Cylindrical Chronometer Drum (cx = 26, cz = 25)
  const cx = 26;
  const cz = 25;
  // Outer copper gimbal ring & trunnion pins
  stampRing(g, cx, 10, cz, 11.4, 13.0, COPPER_GIMBAL, MAT_METAL);
  stampRing(g, cx, 11, cz, 11.4, 13.0, GOLD_GILDED, MAT_METAL);
  pBox(g, 11, 10, cz - 1, 14, 11, cz + 1, BRASS_AGED, MAT_METAL);
  pBox(g, 38, 10, cz - 1, 40, 11, cz + 1, BRASS_AGED, MAT_METAL);
  pBox(g, cx - 1, 10, 12, cx + 1, 11, 15, BRASS_AGED, MAT_METAL);
  pBox(g, cx - 1, 10, 35, cx + 1, 11, 38, BRASS_AGED, MAT_METAL);

  // Gilded brass chronometer drum (y = 7..13)
  for (let y = 7; y <= 12; y += 1) {
    stampDisc(g, cx, y, cz, 10.6, y % 2 === 0 ? GOLD_GILDED : BRASS_AGED, MAT_METAL);
  }
  // White porcelain dial face (y = 13) framed by beveled gilded bezel
  stampRing(g, cx, 13, cz, 9.4, 10.8, GOLD_GILDED, MAT_METAL);
  stampRing(g, cx, 14, cz, 9.5, 10.4, COPPER_GIMBAL, MAT_METAL);
  stampDisc(g, cx, 13, cz, 9.3, DIAL_PORCELAIN, MAT_STONE);

  // 12 hour markers around porcelain dial rim + hour/minute hands
  for (let i = 0; i < 12; i += 1) {
    const a = (i / 12) * Math.PI * 2;
    const tx = Math.round(cx + Math.cos(a) * 8.0);
    const tz = Math.round(cz + Math.sin(a) * 8.0);
    pSet(g, tx, 13, tz, i % 3 === 0 ? GOLD_GILDED : DIAL_TICK, i % 3 === 0 ? MAT_METAL : MAT_STONE);
  }
  // Static hour hand pointing toward ~10 o'clock
  pBox(g, cx - 4, 13, cz - 3, cx, 13, cz, STEEL_HAND, MAT_METAL);
  pSet(g, cx, 14, cz, GOLD_GILDED, MAT_METAL);

  // 5. Wax-sealed parchment appraisal tag resting in front of chronometer box (y = 0..2, z = 42..47)
  pBox(g, 16, 0, 42, 35, 1, 46, TAG_PARCHMENT, MAT_STONE);
  pBox(g, 18, 1, 44, 28, 1, 44, DIAL_TICK, MAT_STONE);
  stampDisc(g, 32, 1, 44, 1.8, WAX_SEAL, MAT_STONE);
  pSet(g, 32, 2, 44, WAX_SEAL, MAT_STONE);

  return g;
}

function buildSweepHandChild(lodStep) {
  // Local grid 15 x 3 x 15 (center at 7, 0, 7; sweeps over porcelain dial)
  const g = new VoxelCraftGrid(15, 3, 15, { voxelSizeMeters: VS });
  pBox(g, 7, 0, 7, 7, 1, 7, GOLD_GILDED, MAT_METAL);
  pBox(g, 7, 1, 1, 7, 1, 10, STEEL_HAND, MAT_METAL);
  pSet(g, 7, 1, 10, COPPER_GIMBAL, MAT_METAL);
  pSet(g, 7, 2, 7, GOLD_GILDED, MAT_METAL);

  const meshed = g.meshWithBakedAO({
    lodStep,
    aoStrength: 0.78,
    heightGroundShade: 0.02,
    pivotOrigin: 'feet_bottom_center',
  });
  const buffers = meshed.buffers.map((b) => {
    const mk = b.materialKey || b.name || MAT_METAL;
    return { ...b, name: mk, materialKey: mk };
  });

  return {
    isObject3D: true,
    isBone: true,
    type: 'Group',
    name: 'chronometer_sweep_hand',
    position: { x: wx(26), y: wy(14), z: wz(25) },
    pivot: [0, 0, 0],
    rotation: { x: 0, y: 0, z: 0 },
    buffers,
    stats: meshed.stats,
    children: [],
  };
}


function countMeshEvidence(node) {
  let vertexCount = 0;
  let drawCalls = 0;
  const seen = new Set();
  function walk(n) {
    if (!n || typeof n !== 'object' || seen.has(n)) return;
    seen.add(n);
    if (n.stats && Number.isFinite(n.stats.vertexCount) && Number.isFinite(n.stats.drawCalls)) {
      vertexCount += n.stats.vertexCount;
      drawCalls += n.stats.drawCalls;
    } else if (Array.isArray(n.buffers)) {
      for (const b of n.buffers) {
        if (!b || typeof b !== 'object') continue;
        const vc = typeof b.vertexCount === 'number' && b.vertexCount > 0
          ? b.vertexCount
          : (b.positions?.length ? Math.floor(b.positions.length / 3)
            : (b.position?.length ? Math.floor(b.position.length / 3)
              : (b.geometry?.attributes?.position?.count || 0)));
        if (vc > 0) {
          vertexCount += vc;
          drawCalls += 1;
        }
      }
    }
    const pos = n.geometry?.attributes?.position;
    if (pos) {
      const cnt = typeof pos.count === 'number' && pos.count > 0
        ? pos.count
        : (pos.array?.length ? Math.floor(pos.array.length / (pos.itemSize || 3)) : 0);
      if (cnt > 0) {
        vertexCount += cnt;
        drawCalls += 1;
      }
    }
    if (Array.isArray(n.children)) {
      for (const c of n.children) walk(c);
    }
  }
  walk(node);
  return { vertexCount, drawCalls };
}

export function build(arg1 = {}, arg2 = {}) {
  const isCtx = arg1 && typeof arg1 === 'object';
  const id = isCtx ? entryId : (arg1 || entryId);
  const ctx = isCtx ? arg1 : (arg2 || {});
  const lod = Number(ctx?.lodLevel ?? ctx?.lod ?? 0);
  const lodStep = lod >= 1 ? 2 : 1;

  const g = buildChronometerGrid();
  ctx?.inspectGrid?.(g, 'root');

  const meshed = g.meshWithBakedAO({
    lodStep,
    aoStrength: 0.88,
    heightGroundShade: 0.04,
    pivotOrigin: 'feet_bottom_center',
  });

  const rootBuffers = meshed.buffers.map((b) => {
    const mk = b.materialKey || b.name || MAT_METAL;
    return { ...b, name: mk, materialKey: mk };
  });

  const children = [buildSweepHandChild(lodStep)];

  const object3D = {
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
    lod,
    groundOffsetY: 0,
    bounds: meshed.bounds,
    craftTier: 'v3_mastercraft',
    stats: { voxelSizeMeters: VS * lodStep, ...countMeshEvidence(object3D) },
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
