/**
 * @file src/content/packs/monsters/mh_monster_ecology_parts/p6f_c6_mhe_track_sandstone_boa.js
 * Session 5 Phase 6 Standalone Hard-Voxel Monster Ecology Track Module:
 * `c6_mhe_track_sandstone_boa` - Sandstone Boa Sinuous Sand-Ridge Track & Half-Shed Molt (砂岩巨蟒蛇形沙脊滑痕与半褪鳞蜕生态踪迹).
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_mhe_track_sandstone_boa';

const VS = 0.015;
const NX = 62;
const NY = 28;
const NZ = 48;
const MID_X = NX / 2;
const MID_Z = NZ / 2;

const wx = (gx) => +((gx - MID_X) * VS).toFixed(4);
const wy = (gy) => +(gy * VS).toFixed(4);
const wz = (gz) => +((gz - MID_Z) * VS).toFixed(4);

// Immediate-evaluated surface paints
const SAND_LIGHT = paint('ashlar', 0xe2c792);
const SAND_MID = paint('ashlar', 0xcba66b);
const SAND_SHADOW = paint('ashlar', 0xa68049);
const SANDSTONE_RED = paint('ashlar', 0xa65334);
const SANDSTONE_OCHRE = paint('ashlar', 0xc27746);
const SANDSTONE_DARK = paint('ashlar', 0x703925);
const MOLT_PARCHMENT = paint('plaster', 0xe6dac0);
const MOLT_TAN = paint('plaster', 0xc9b38a);
const MOLT_BAND = paint('scale', 0x8f6b43);
const SCALE_AMBER = paint('scale', 0xb87a34);
const PEBBLE_DARK = paint('ashlar', 0x5c4a3a);

const MAT_STONE = 'stone';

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

export const ASSET_META = Object.freeze({
  id: entryId,
  name: '砂岩巨蟒蛇形沙脊滑痕与半褪鳞蜕生态踪迹',
  nameEn: 'Sandstone Boa Sinuous Sand-Ridge Track and Half-Shed Molt',
  category: 'prop',
  domain: 'monsters',
  packId: 'pack_c6_mh_monster_ecology_parts',
  scale: VS,
  voxelSizeMeters: VS,
  groundOffsetY: 0,
});

export const spec = Object.freeze({
  id: entryId,
  name: '砂岩巨蟒蛇形沙脊滑痕与半褪鳞蜕生态踪迹',
  nameEn: 'Sandstone Boa Sinuous Sand-Ridge Track and Half-Shed Molt',
  lore: '赤褐砂岩荒漠留存的砂岩巨蟒生态踪迹。风纹沙地上蜿蜒凹陷出宽厚 S 形腹鳞滑道与两侧沙脊，一旁层叠红砂岩棱石上挂着半褪的卷曲蟒蜕皮与脱落琥珀背鳞。',
  category: 'prop',
  domain: 'monsters',
  packId: 'pack_c6_mh_monster_ecology_parts',
  voxelSizeMeters: VS,
  groundOffsetY: 0,
  signals: Object.freeze(['track', 'ecology']),
  tags: Object.freeze([
    'prop',
    'monster_track',
    'ecology',
    'sandstone_boa',
    'desert',
    'molt',
    'phase6_hard_voxel',
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: 'boa_molt_ribbon',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    amplitude: 0.11,
    cycleSeconds: 3.0,
  }),
]);

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    Object.freeze({"id":"sock_c6_mhe_track_sandstone_boa_front","role":"interact","approachLocal":{"position":{"x":0,"y":0,"z":0.95}},"contactLocal":{"position":{"x":0,"y":0,"z":0.55}},"exitLocal":{"position":{"x":0,"y":0,"z":1.05}}}),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({"id":"inspect_slither_track","kind":"clue","socket":"sock_c6_mhe_track_sandstone_boa_front","at":[-0.105,0.075,0.06]}),
    Object.freeze({"id":"inspect_shed_molt","kind":"clue","socket":"sock_c6_mhe_track_sandstone_boa_front","node":"boa_molt_ribbon","at":[0.21,0.225,-0.105]}),
  ]),
});

function buildSandstoneBoaTrackGrid() {
  const g = new VoxelCraftGrid(NX, NY, NZ, { voxelSizeMeters: VS });

  // 1. Desert Sand Dune Pad & Sinuous S-Curved Belly Slither Trough grounded flush at y = 0..7
  for (let z = 4; z <= 43; z += 1) {
    for (let x = 4; x <= 57; x += 1) {
      const dx = (x - 31) / 27;
      const dz = (z - 24) / 20;
      if (Math.hypot(dx, dz) > 1.0) continue;

      // S-curve centerline across X: zCenter(x)
      const zCenter = 25 + Math.sin((x - 8) * 0.15) * 9.5;
      const dist = Math.abs(z - zCenter);
      const inTrough = dist <= 4.2 && x >= 8 && x <= 52;
      const onBerm = dist > 4.2 && dist <= 7.0 && x >= 8 && x <= 52;

      const topY = inTrough ? 2 : (onBerm ? 6 : 4);
      for (let y = 0; y <= topY; y += 1) {
        let fn = SAND_MID;
        if (y === 0) fn = SANDSTONE_DARK;
        else if (inTrough && y === topY) {
          // Transverse ventral scute impressions along the slither floor
          fn = (x % 3 === 0) ? SAND_SHADOW : SAND_MID;
        } else if (onBerm && y >= 5) {
          fn = SAND_LIGHT;
        } else {
          fn = ((x + z) % 5 === 0) ? SAND_LIGHT : SAND_MID;
        }
        pSet(g, x, y, z, fn, MAT_STONE);
      }
    }
  }

  // 2. Stratified Red-Sandstone Rubbing Boulder (x = 34..52, z = 8..22, y = 1..19)
  for (let y = 1; y <= 18; y += 1) {
    const t = (y - 1) / 17;
    const r = 8.4 * (1 - t * 0.58);
    const ox = 43 + Math.sin(t * 2.2) * 1.6;
    const oz = 15 - t * 1.4;
    const fn = (x, yy, z) => {
      if (yy % 4 === 0) return SANDSTONE_DARK(x, yy, z);
      if (yy % 4 === 2) return SANDSTONE_OCHRE(x, yy, z);
      return SANDSTONE_RED(x, yy, z);
    };
    stampDisc(g, Math.round(ox), y, Math.round(oz), r, fn, MAT_STONE);
  }

  // 3. Coiled Half-Shed Parchment-Tan Snake Molt Draped from Boulder onto Sand Berm
  for (let s = 0; s <= 32; s += 1) {
    const t = s / 32;
    const mx = Math.round(22 + t * 23);
    const mz = Math.round(22 - Math.sin(t * Math.PI * 1.2) * 8);
    const my = Math.round(t > 0.55 ? 6 + (t - 0.55) * 26 : 5 + Math.sin(t * Math.PI) * 2);
    const isBand = s % 4 === 0;
    const fn = isBand ? MOLT_BAND : (s % 2 === 0 ? MOLT_PARCHMENT : MOLT_TAN);
    pBox(g, mx - 1, my, mz - 1, mx + 1, my + 2, mz + 1, fn, MAT_STONE);
  }

  // Scattered shed amber-keeled dorsal scales & desert pebbles along slither berm
  for (const [sx, sy, sz] of [[15, 5, 34], [26, 6, 17], [32, 6, 33], [48, 5, 29]]) {
    pBox(g, sx, sy, sz, sx + 1, sy + 1, sz + 1, SCALE_AMBER, MAT_STONE);
  }
  for (const [px, pz] of [[11, 18], [38, 37], [51, 21]]) {
    pBox(g, px, 4, pz, px + 1, 5, pz + 1, PEBBLE_DARK, MAT_STONE);
  }

  return g;
}

function buildMoltRibbonChild(lodStep) {
  // Fluttering trailing tip of shed boa molt draped off boulder apex (13 x 11 x 7)
  const g = new VoxelCraftGrid(13, 11, 7, { voxelSizeMeters: VS });
  for (let s = 0; s <= 10; s += 1) {
    const t = s / 10;
    const x = 1 + s;
    const y = Math.round(2 + Math.sin(t * Math.PI) * 5);
    const z = 3 + Math.round(Math.cos(t * Math.PI) * 1.4);
    const fn = s % 3 === 0 ? MOLT_BAND : (s % 2 === 0 ? MOLT_PARCHMENT : MOLT_TAN);
    pBox(g, x, y, z - 1, x, y + 2, z + 1, fn, MAT_STONE);
  }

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
    name: 'boa_molt_ribbon',
    position: { x: wx(46), y: wy(15), z: wz(15) },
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

  const g = buildSandstoneBoaTrackGrid();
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

  const children = [buildMoltRibbonChild(lodStep)];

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
    lod: lodLevel,
    lodLevel,
    groundOffsetY: 0,
    bounds: meshed.bounds,
    craftTier: 'v3_mastercraft',
    stats: { voxelSizeMeters: VS * lodStep, ...computeMeshStats(object3D) },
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

function computeMeshStats(node) {
  let vertexCount = 0;
  let drawCalls = 0;
  if (!node) return { vertexCount, drawCalls };
  if (node.stats && Number.isFinite(node.stats.vertexCount) && Number.isFinite(node.stats.drawCalls)) {
    vertexCount += node.stats.vertexCount;
    drawCalls += node.stats.drawCalls;
  } else if (Array.isArray(node.buffers)) {
    for (const buf of node.buffers) {
      const pos = buf?.positions || buf?.geometry?.attributes?.position?.array;
      const vc = pos ? Math.floor(pos.length / 3) : 0;
      if (vc > 0) {
        vertexCount += vc;
        drawCalls += 1;
      }
    }
  }
  if (Array.isArray(node.children)) {
    for (const child of node.children) {
      const cs = computeMeshStats(child);
      vertexCount += cs.vertexCount;
      drawCalls += cs.drawCalls;
    }
  }
  return { vertexCount, drawCalls };
}
