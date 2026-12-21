/**
 * @file src/content/packs/quests_factions/living_world_story_props_and_clues/p6f_c11_sty_snapped_bolt_lockpick_set.js
 * Session 5 Overnight Wave P6F07 Standalone Hard-Voxel Story Clue Prop Module:
 * `c11_sty_snapped_bolt_lockpick_set` - Snapped Bolt and Lockpick Leather Roll (断闩撬锁钢针皮革工具卷).
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c11_sty_snapped_bolt_lockpick_set';

const VS = 0.009;
const NX = 54;
const NY = 22;
const NZ = 40;

// Immediate-evaluated surface paint palettes
const LEATHER_DARK = paint('timber', 0x4b2e1e);
const LEATHER_TAN = paint('timber', 0x7c4e30);
const STITCH_CREAM = paint('plaster', 0xdccaa4);
const STEEL_BRIGHT = paint('metal', 0xa8b2bc);
const STEEL_DARK = paint('metal', 0x4d545e);
const IRON_SHEAR = paint('metal', 0x333840);
const BRASS_LOCK = paint('metal', 0xd6ab46);
const BRASS_AGED = paint('metal', 0x977328);
const COPPER_PIN = paint('metal', 0xbe6d3c);
const AMBER_VIAL = paint('glaze', 0xc97b28);
const CORK_WOOD = paint('timber', 0xb69464);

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

export const ASSET_META = Object.freeze({
  id: entryId,
  name: '断闩撬锁钢针皮革工具卷',
  nameEn: 'Snapped Bolt and Lockpick Leather Roll',
  category: 'prop',
  domain: 'quests_factions',
  packId: 'pack_c11_living_world_story_props_and_clues',
  scale: VS,
  voxelSizeMeters: VS,
  groundOffsetY: 0,
});

export const spec = Object.freeze({
  id: entryId,
  name: ASSET_META.name,
  nameEn: ASSET_META.nameEn,
  lore: '失窃仓库现场遗留的浸油深棕皮革撬锁工具卷。摊开的皮垫缝袋里整齐插着五枚淬火精钢钩针与扭力扳手，一旁赫然摆着被硬生生撬断的锻铁门闩、裂开黄铜锁壳与散落铜制弹子，附带一小瓶琥珀润锁油。',
  category: 'prop',
  domain: 'quests_factions',
  packId: ASSET_META.packId,
  voxelSizeMeters: VS,
  groundOffsetY: 0,
  signals: Object.freeze(['clue']),
  tags: Object.freeze([
    'story_clue',
    'lockpick',
    'snapped_bolt',
    'leather_roll',
    'investigation',
    'phase6_hard_voxel',
  ]),
});

export const kineticParts = Object.freeze([]);

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    Object.freeze({"id":"sock_c11_sty_snapped_bolt_lockpick_set_front","role":"interact","approachLocal":{"position":{"x":0,"y":0,"z":0.95}},"contactLocal":{"position":{"x":0,"y":0,"z":0.55}},"exitLocal":{"position":{"x":0,"y":0,"z":1.05}}}),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({"id":"clue_lockpick_inspect","kind":"clue","socket":"sock_c11_sty_snapped_bolt_lockpick_set_front","at":[0,0.08,0]}),
  ]),
});

function buildLockpickSetGrid() {
  const g = new VoxelCraftGrid(NX, NY, NZ, { voxelSizeMeters: VS });

  // 1. Unrolled oiled leather tool mat grounded at y = 0..2
  pBox(g, 2, 0, 4, 34, 1, 36, LEATHER_DARK, MAT_TIMBER);
  pBox(g, 4, 2, 6, 32, 2, 34, LEATHER_TAN, MAT_TIMBER);
  // Stitched cream border dashes around leather roll
  for (let x = 4; x <= 32; x += 2) {
    pSet(g, x, 2, 5, STITCH_CREAM, MAT_STONE);
    pSet(g, x, 2, 35, STITCH_CREAM, MAT_STONE);
  }
  for (let z = 6; z <= 34; z += 2) {
    pSet(g, 3, 2, z, STITCH_CREAM, MAT_STONE);
    pSet(g, 33, 2, z, STITCH_CREAM, MAT_STONE);
  }

  // Rolled rear leather bolster (z = 4..9, y = 2..8) & brass clasp strap
  for (let y = 2; y <= 7; y += 1) {
    const zSpan = y === 2 || y === 7 ? 1 : 2;
    pBox(g, 2, y, 6 - zSpan, 34, y, 6 + zSpan, y >= 5 ? LEATHER_TAN : LEATHER_DARK, MAT_TIMBER);
  }
  pBox(g, 16, 2, 3, 20, 8, 9, LEATHER_DARK, MAT_TIMBER);
  pBox(g, 16, 7, 8, 20, 9, 10, BRASS_LOCK, MAT_METAL);
  pSet(g, 18, 8, 9, IRON_SHEAR, MAT_METAL);

  // Stitched horizontal pocket band holding lockpicks (z = 19..29, y = 3)
  pBox(g, 5, 3, 19, 31, 3, 29, LEATHER_DARK, MAT_TIMBER);
  for (let x = 5; x <= 31; x += 5) {
    pBox(g, x, 3, 19, x, 4, 29, STITCH_CREAM, MAT_STONE);
  }

  // 2. Five distinct tempered-steel lockpicks & tension wrenches resting in pockets
  const pickCols = [8, 13, 18, 23, 28];
  for (let i = 0; i < pickCols.length; i += 1) {
    const px = pickCols[i];
    // Handle protruding toward front (z = 26..34)
    pBox(g, px - 1, 3, 27, px + 1, 4, 34, i % 2 === 0 ? BRASS_AGED : STEEL_DARK, MAT_METAL);
    pSet(g, px, 4, 33, BRASS_LOCK, MAT_METAL);
    // Slender steel shaft extending toward rear (z = 11..27)
    pBox(g, px, 4, 12, px, 4, 27, STEEL_BRIGHT, MAT_METAL);
    // Specialized pick tips at z = 10..13
    if (i === 0) {
      // Hook pick tip
      pBox(g, px, 4, 10, px + 2, 4, 11, STEEL_BRIGHT, MAT_METAL);
    } else if (i === 1) {
      // Sawtooth rake pick
      pSet(g, px + 1, 4, 12, STEEL_BRIGHT, MAT_METAL);
      pSet(g, px + 1, 4, 14, STEEL_BRIGHT, MAT_METAL);
      pSet(g, px + 1, 4, 16, STEEL_BRIGHT, MAT_METAL);
    } else if (i === 2) {
      // Half-diamond pick
      pBox(g, px - 1, 4, 11, px + 1, 4, 12, STEEL_BRIGHT, MAT_METAL);
      pSet(g, px, 4, 10, STEEL_BRIGHT, MAT_METAL);
    } else if (i === 3) {
      // Ball-end wafer pick
      pBox(g, px - 1, 4, 10, px + 1, 4, 12, COPPER_PIN, MAT_METAL);
    } else {
      // L-shaped tension wrench
      pBox(g, px - 2, 4, 11, px, 5, 12, STEEL_DARK, MAT_METAL);
    }
  }

  // 3. Right foreground evidence: Snapped Forged-Iron Door Bolt & Shattered Brass Lockplate
  // Heavy iron lock mounting plate (x = 36..51, z = 6..20, y = 0..4)
  pBox(g, 36, 0, 6, 51, 2, 20, IRON_SHEAR, MAT_METAL);
  pBox(g, 37, 2, 7, 50, 3, 19, BRASS_AGED, MAT_METAL);
  // Keyhole slot & brass housing boss
  pBox(g, 41, 3, 10, 46, 6, 16, BRASS_LOCK, MAT_METAL);
  pBox(g, 43, 4, 11, 44, 6, 15, IRON_SHEAR, MAT_METAL);
  // Corner mounting rivets
  for (const [rx, rz] of [[38, 8], [49, 8], [38, 18], [49, 18]]) {
    pSet(g, rx, 4, rz, STEEL_BRIGHT, MAT_METAL);
  }

  // Snapped iron bolt half A still wedged in housing (x = 36..45, z = 22..26, y = 0..5)
  pBox(g, 36, 0, 22, 44, 4, 26, STEEL_DARK, MAT_METAL);
  pBox(g, 44, 1, 22, 45, 3, 25, STEEL_BRIGHT, MAT_METAL); // jagged shear fracture face
  pSet(g, 45, 4, 23, STEEL_BRIGHT, MAT_METAL);
  // Snapped bolt half B broken off & angled nearby (x = 46..52, z = 27..33, y = 0..4)
  pBox(g, 46, 0, 28, 52, 3, 32, IRON_SHEAR, MAT_METAL);
  pBox(g, 46, 1, 28, 47, 3, 31, STEEL_BRIGHT, MAT_METAL);
  // Loose spilled brass tumbler pins & tiny spring shards (y = 0..2)
  for (const [tx, tz] of [[38, 30], [41, 32], [43, 29], [39, 34]]) {
    pBox(g, tx, 0, tz, tx + 1, 1, tz, COPPER_PIN, MAT_METAL);
    pSet(g, tx, 1, tz, BRASS_LOCK, MAT_METAL);
  }

  // 4. Small amber lock-oil glass vial standing at back-right (x = 46, z = 36)
  for (let y = 0; y <= 9; y += 1) {
    const r = y <= 6 ? 2.2 : 1.3;
    stampDisc(g, 46, y, 36, r, y === 0 ? IRON_SHEAR : AMBER_VIAL, y === 0 ? MAT_METAL : MAT_STONE);
  }
  stampDisc(g, 46, 10, 36, 1.2, CORK_WOOD, MAT_TIMBER);
  stampDisc(g, 46, 11, 36, 1.1, CORK_WOOD, MAT_TIMBER);

  return g;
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

  const g = buildLockpickSetGrid();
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

  const object3D = {
    isObject3D: true,
    type: 'Group',
    name: `${id}_p6_root`,
    assetId: id,
    position: { x: 0, y: 0, z: 0 },
    rotation: { x: 0, y: 0, z: 0 },
    buffers: rootBuffers,
    stats: meshed.stats,
    children: [],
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
