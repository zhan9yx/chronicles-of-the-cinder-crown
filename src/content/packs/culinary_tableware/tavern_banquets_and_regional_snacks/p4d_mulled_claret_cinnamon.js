/**
 * @file src/content/packs/culinary_tableware/tavern_banquets_and_regional_snacks/p4d_mulled_claret_cinnamon.js
 * Session 5 Phase 4 - Wave P4F16 (Mulled Claret with Cinnamon).
 *
 * Implements the V3.2 Mastercraft culinary tableware prop
 * `c11_snk_mulled_claret_cinnamon` (`pack_c11_tavern_banquets_and_regional_snacks`):
 * - Hammered copper and bronze tavern mug (`brass`) with warm glazed
 * ceramic inner lining and rim (`glaze`) seated on a dark walnut
 * coaster grounded flush at y = 0 across both LOD0 and LOD1.
 * - Dry hollow vessel shell (`dryShellOnly: true`) with grounded coaster
 * star anise and clove, plus a rolled cinnamon stick leaning from the mug
 * floor across the glazed lip.
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { grid, paint, lathe, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c11_snk_mulled_claret_cinnamon';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c11_tavern_banquets_and_regional_snacks';
export const VOXEL_SIZE = 0.005;

const VS = VOXEL_SIZE;
const GRID_W = 46;
const GRID_H = 44;
const GRID_D = 46;
const CX = 21;
const CZ = 23;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '肉桂热红酒',
  nameEn: 'Mulled Claret with Cinnamon',
  category: 'small_prop',
  subCategory: 'culinary_beverage',
  voxelSizeMeters: VOXEL_SIZE,
  dryShellOnly: true,
  fluidContainers: Object.freeze([
    Object.freeze({
      id: 'mulled_mug',
      capacityLiters: 0.35,
      initialVolumeLiters: 0,
      initialFluidMass: 0,
      initialMass: 0,
    }),
  ]),
  thermal: Object.freeze({ state: 'hot', foodSurfaceY: 0.100 }),
  serving: Object.freeze({ portions: 1, style: 'mulled_mug' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['beverage', 'wine', 'mulled_wine', 'mug', 'tavern', 'snack', 'small_prop']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.22, 0.21, 0.22]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.22, 0.21, 0.22]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([]),
});

export const kineticParts = Object.freeze([]);

function inBounds(x, y, z) {
  return x >= 1 && x < GRID_W - 1 && y >= 0 && y < GRID_H - 1 && z >= 1 && z < GRID_D - 1;
}

/**
 * Builds the dark-walnut coaster grounded strictly flush at gy = 0..2 across
 * both LOD0 and LOD1, with a subtle brass inlay ring and spare star anise.
 */
function buildDarkWoodCoaster(g, pal, isLod1) {
  for (let y = 0; y <= 2; y += 1) {
    for (let dz = -16; dz <= 16; dz += 1) {
      for (let dx = -16; dx <= 16; dx += 1) {
        const r = Math.hypot(dx, dz);
        const maxR = y === 2 ? 15.0 : 15.6;
        if (r > maxR) continue;
        const x = CX + dx;
        const z = CZ + dz;
        if (!inBounds(x, y, z)) continue;
        const isBrassRing = !isLod1 && y === 2 && r >= 13.0 && r <= 14.0;
        if (isBrassRing) {
          g.set(x, y, z, pal.bronzeBright(x, y, z), 'brass');
        } else {
          const isEdge = r >= maxR - 1.4;
          const col = y === 0
            ? pal.walnutBase(x, y, z)
            : (isEdge ? pal.walnutBase(x, y, z) : pal.walnutTop(x, y, z));
          g.set(x, y, z, col, 'timber');
        }
      }
    }
  }

  // Spare clove & tiny cinnamon chip resting on the front-left coaster rim (gy = 3)
  if (!isLod1) {
    const sx = CX - 11;
    const sz = CZ + 7;
    g.set(sx, 3, sz, pal.aniseDark(sx, 3, sz), 'endgrain');
    g.set(sx + 1, 3, sz, pal.aniseMid(sx + 1, 3, sz), 'timber');
    g.set(sx - 1, 3, sz + 1, pal.aniseDark(sx - 1, 3, sz + 1), 'endgrain');
  }
}

/**
 * Sculpts the hammered copper & bronze tavern mug (`brass`) with
 * glazed ceramic inner lining and lip (`glaze`) plus curved D-handle.
 */
function buildCopperTavernMug(g, pal, isLod1) {
  // Solid hammered bronze mug foot seated on coaster (gy = 3..5)
  lathe(
    g,
    CX,
    CZ,
    [
      [3, 9.6],
      [4, 9.2],
      [5, 9.8],
    ],
    pal.copperDark,
    'brass',
  );

  // Curved barrel-bellied mug walls (gy = 6..23) with glazed inner lining & lip
  const profile = [
    [6, 10.4, 7.6],
    [7, 10.8, 8.0],
    [8, 11.1, 8.2],
    [9, 11.3, 8.4],
    [10, 11.4, 8.5],
    [11, 11.4, 8.5],
    [12, 11.3, 8.5],
    [13, 11.2, 8.4],
    [14, 11.0, 8.3],
    [15, 10.8, 8.2],
    [16, 10.6, 8.1],
    [17, 10.5, 8.0],
    [18, 10.4, 8.0],
    [19, 10.5, 8.1],
    [20, 10.7, 8.2],
    [21, 10.9, 8.4],
    [22, 11.1, 8.6],
    [23, 11.2, 8.8],
  ];

  for (const [y, rOut, rIn] of profile) {
    const span = Math.ceil(rOut) + 1;
    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r < rIn || r > rOut) continue;
        const x = CX + dx;
        const z = CZ + dz;
        if (!inBounds(x, y, z)) continue;
        const isGlazedLip = y >= 22;
        const isInnerLining = r <= rIn + 1.05;
        const isBronzeBand = (y === 8 || y === 19) && r >= rOut - 1.1;

        if (isGlazedLip || isInnerLining) {
          const col = isGlazedLip ? pal.ceramicRim(x, y, z) : pal.ceramicInner(x, y, z);
          g.set(x, y, z, col, 'glaze');
        } else if (isBronzeBand) {
          g.set(x, y, z, pal.bronzeBright(x, y, z), 'brass');
        } else {
          // Subtle hammered dimple variation in LOD0
          const dimple = !isLod1 && ((Math.round(dx * 1.4) + Math.round(y * 1.3) + dz) % 5 === 0);
          g.set(x, y, z, dimple ? pal.copperDark(x, y, z) : pal.copperWarm(x, y, z), 'brass');
        }
      }
    }
  }

  // Curved hammered copper D-handle attached symmetrically on +X (gy = 7..21)
  for (let y = 7; y <= 21; y += 1) {
    const t = (y - 7) / 14;
    const archX = CX + 10.8 + Math.sin(t * Math.PI) * 5.6;
    for (let dx = -1; dx <= 1; dx += 1) {
      for (let dz = -1; dz <= 1; dz += 1) {
        const x = Math.round(archX + dx);
        const z = CZ + dz;
        if (!inBounds(x, y, z)) continue;
        if (Math.hypot(x - CX, z - CZ) < 9.5) continue;
        g.set(x, y, z, dx >= 0 ? pal.bronzeBright(x, y, z) : pal.copperDark(x, y, z), 'brass');
      }
    }
  }
  // Upper & lower riveted handle struts bridging into the mug wall
  for (const hy of [8, 20]) {
    for (let x = CX + 10; x <= CX + 13; x += 1) {
      for (let dz = -1; dz <= 1; dz += 1) {
        if (!inBounds(x, hy, CZ + dz)) continue;
        g.set(x, hy, CZ + dz, pal.bronzeBright(x, hy, CZ + dz), 'brass');
      }
    }
  }
}

/**
 * Fills the mug with deep ruby mulled claret wine (`glaze`
 * shimmering liquid surface over rich dark garnet depth).
 */
function buildRubyMulledWine(g, pal, isLod1) {
  for (let y = 17; y <= 20; y += 1) {
    for (let dz = -9; dz <= 9; dz += 1) {
      for (let dx = -9; dx <= 9; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > 8.1) continue;
        const x = CX + dx;
        const z = CZ + dz;
        if (y === 20) {
          const glint = Math.sin(dx * 0.7 + dz * 0.5) > 0.45 && !isLod1;
          const col = glint
            ? pal.claretBright(x, y, z)
            : (r > 6.4 ? pal.claretDeep(x, y, z) : pal.claretRuby(x, y, z));
          g.set(x, y, z, col, 'glaze');
        } else {
          g.set(x, y, z, pal.claretDeep(x, y, z), 'glaze');
        }
      }
    }
  }
}

/**
 * Garnishes the dry hollow mug with grounded spices: a whole star anise resting
 * on the dark-walnut coaster rim and a rolled cinnamon stick leaning from the
 * interior mug floor across the glazed lip.
 */
function buildSpicedGarnishes(g, pal, isLod1) {
  // 1. Whole 6-pointed star anise resting flat on the front-left coaster rim (gy = 3)
  const ax = CX - 11;
  const az = CZ + 7;
  if (inBounds(ax, 3, az)) {
    g.set(ax, 3, az, pal.aniseMid(ax, 3, az), 'timber');
  }
  for (let i = 0; i < 6; i += 1) {
    const ang = (i / 6) * Math.PI * 2;
    for (let step = 1; step <= 2; step += 1) {
      const x = Math.round(ax + Math.cos(ang) * step);
      const z = Math.round(az + Math.sin(ang) * step);
      if (Math.hypot(x - CX, z - CZ) > 14.8) continue;
      if (Math.hypot(x - CX, z - CZ) < 9.9) continue;
      if (!inBounds(x, 3, z)) continue;
      g.set(x, 3, z, step === 2 ? pal.aniseDark(x, 3, z) : pal.aniseMid(x, 3, z), 'endgrain');
    }
  }

  // 2. Rolled cinnamon stick leaning from mug floor (y = 6) against -X/+Z rim out to y = 29
  const steps = 26;
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const cx = Math.round(CX + 2 - t * 12.5);
    const cy = Math.round(6 + t * 23);
    const cz = Math.round(CZ - 2 + t * 10.5);
    for (let dx = -1; dx <= 1; dx += 1) {
      for (let dz = -1; dz <= 1; dz += 1) {
        if (Math.abs(dx) + Math.abs(dz) > 1) continue;
        const x = cx + dx;
        const z = cz + dz;
        if (!inBounds(x, cy, z)) continue;
        // Hollow bark curl center at the top tip
        if (!isLod1 && i === steps && dx === 0 && dz === 0) continue;
        const col = (dx === 0 && dz === 0) ? pal.cinnamonInner(x, cy, z) : pal.cinnamonBark(x, cy, z);
        g.set(x, cy, z, col, 'timber');
      }
    }
  }
}

export function build(id = ASSET_ID, ctx = {}) {
  const lodLevel = Number(ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1 ? 1 : 0;
  const isLod1 = lodLevel >= 1;
  const g = grid(GRID_W, GRID_H, GRID_D, VS);
  g.materialKeys = ['timber'];
  g._matIndexByKey = new Map([['timber', 1]]);

  const pal = {
    walnutTop: paint('timber', 0x5c3c26),
    walnutBase: paint('endgrain', 0x3b2416),

    copperWarm: paint('metal', 0xc26e3c),
    copperDark: paint('metal', 0x8c4724),
    bronzeBright: paint('metal', 0xdba05c),

    ceramicInner: paint('glaze', 0xf0e6d5),
    ceramicRim: paint('glaze', 0xe2d2b8),

    aniseDark: paint('endgrain', 0x3d2216),
    aniseMid: paint('timber', 0x693b24),

    cinnamonBark: paint('timber', 0x8a4826),
    cinnamonInner: paint('timber', 0x5c2d16),

  };

  // 1. Dark walnut coaster grounded strictly flush at gy = 0
  buildDarkWoodCoaster(g, pal, isLod1);

  // 2. Dry hollow hammered copper & bronze tavern mug with glazed ceramic lining & rim
  buildCopperTavernMug(g, pal, isLod1);

  // 3. Grounded coaster star anise and floor-to-rim cinnamon stick
  buildSpicedGarnishes(g, pal, isLod1);


  const handle = finish(id, g, { ...ctx, lodLevel }, {
    spec,
    atomicSpec,
    groundOffsetY: 0,
    kineticParts: [],
  });
  handle.spec = spec;
  handle.atomicSpec = atomicSpec;
  handle.furnishingMeta = furnishingMeta;
  handle.groundOffsetY = 0;
  handle.lodLevel = lodLevel;
  handle.kineticParts = [];
  return handle;
}

export function buildVisual(ctx = {}) {
  return build(ASSET_ID, ctx);
}

export function createInstance(ctx = {}) {
  return buildVisual(ctx);
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.092, y: 0, z: -0.080 }),
  max: Object.freeze({ x: 0.092, y: 0.200, z: 0.080 }),
});

const COLLIDERS = Object.freeze([
  Object.freeze({
    id: `col_${ASSET_ID}`,
    kind: 'aabb',
    layerMask: 2,
    isTrigger: false,
    ownerId: ASSET_ID,
    floorId: 0,
    revision: 1,
    tag: 'prop_tableware',
    bounds: DEFAULT_BOUNDS,
  }),
]);

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  itemId: ASSET_ID,
  entryId: ASSET_ID,
  packId: PACK_ID,
  name: '肉桂热红酒',
  nameEn: 'Mulled Claret with Cinnamon',
  lore: '深色胡桃木杯垫上端坐一只锤纹红铜陶衬酒杯，盛满泛着半透明深红宝石光泽的热红酒，酒面浮有鲜橙片与整颗八角茴香，一根卷曲肉桂棒斜探杯沿，袅袅升起轻盈热气。',
  category: 'small_prop',
  domain: 'culinary_tableware',
  craftTier: MASTER,
  tags: Object.freeze(['culinary', 'tableware', 'snack', 'beverage', 'mulled_wine', 'tavern_banquet']),
  units: CANONICAL_UNITS.length,
  upAxis: CANONICAL_COORDINATES.up,
  forwardAxis: CANONICAL_COORDINATES.characterForward,
  pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
  pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
  bounds: DEFAULT_BOUNDS,
  colliders: COLLIDERS,
  budget: Object.freeze({
    category: 'small_prop',
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: 64,
    declaredPrimitives: 4,
    maxVertices: 40000,
    declaredVertices: 22000,
    maxDrawCalls: 4,
    declaredDrawCalls: 4,
    sharedMaterialKeys: Object.freeze(['timber', 'endgrain', 'brass', 'glaze', 'plaster']),
    instanced: true,
    voxelSizeMeters: VOXEL_SIZE,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze(['greedy_voxel_quads']),
  }),
  spec,
  atomicSpec,
  furnishingMeta,
  kineticParts,
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
