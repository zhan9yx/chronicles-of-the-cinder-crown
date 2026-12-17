/**
 * @file src/content/packs/culinary_tableware/tavern_banquets_and_regional_snacks/p4d_toasted_mallow_cocoa.js
 * Session 5 Phase 4 (Wave P4F18 / Seat neon03) standalone Culinary V3.2 module:
 * `c11_snk_toasted_mallow_cocoa` (pack_c11_tavern_banquets_and_regional_snacks).
 *
 * Sculpted Toasted Mallow Cocoa (`烤棉花糖热可可` / `Toasted Mallow Cocoa`):
 * - Hand-thrown cream-and-cocoa glazed stoneware saucer grounded flush at
 *   y = 0 across both LOD0 and LOD1 (`glazed_ceramic`), holding a chunky
 *   two-tone dipped stoneware mug with a pulled ear handle.
 * - Rich dark-chocolate hot cocoa (`translucent_crystal` liquid sheen) topped
 *   with three puffed golden-brown toasted marshmallows and cocoa dusting, plus
 *   wispy translucent steam curling upward.
 * - Accompanied on the saucer by a burnished brass spoon (`metallic_forged`)
 *   and two square layered dark-chocolate wafers (`matte_voxel`).
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { grid, paint, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c11_snk_toasted_mallow_cocoa';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c11_tavern_banquets_and_regional_snacks';
export const VOXEL_SIZE = 0.006;

const VS = VOXEL_SIZE;
const GRID_W = 48;
const GRID_H = 30;
const GRID_D = 48;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '烤棉花糖热可可',
  nameEn: 'Toasted Mallow Cocoa',
  category: 'small_prop',
  subCategory: 'culinary_beverage',
  voxelSizeMeters: VOXEL_SIZE,
  thermal: Object.freeze({ state: 'hot', foodSurfaceY: 0.126 }),
  serving: Object.freeze({ portions: 1, style: 'mug_and_saucer' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['beverage', 'cocoa', 'mug', 'marshmallow', 'small_prop']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.29, 0.17, 0.29]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.29, 0.17, 0.29]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([]),
});

export const kineticParts = Object.freeze([]);

/**
 * Sculpts the matching cream-and-cocoa glazed stoneware saucer grounded
 * strictly flush at gy = 0 (`glazed_ceramic`).
 */
function buildStonewareSaucer(g, pal, isLod1) {
  const cx = 24;
  const cz = 24;
  for (let z = 4; z <= 44; z += 1) {
    for (let x = 4; x <= 44; x += 1) {
      const r = Math.hypot(x - cx, z - cz);
      // Flat cocoa stoneware foot ring grounded flush at gy = 0
      if (r <= 13.8) {
        g.set(x, 0, z, pal.cocoaGlaze(x, 0, z), 'glazed_ceramic');
      }
      // Solid cream-glazed saucer floor at gy = 1
      if (r <= 17.2) {
        const isRing = r >= 13.5 && r <= 14.6;
        g.set(x, 1, z, isRing ? pal.cocoaGlaze(x, 1, z) : pal.creamGlaze(x, 1, z), 'glazed_ceramic');
      }
      // Flared stoneware rim at gy = 2..3
      if (r >= 15.4 && r <= 18.8) {
        g.set(x, 2, z, pal.creamGlaze(x, 2, z), 'glazed_ceramic');
      }
      if (r >= 17.2 && r <= 19.4) {
        const isLip = r >= 18.6;
        g.set(x, 3, z, isLip ? pal.cocoaRim(x, 3, z) : pal.creamBright(x, 3, z), 'glazed_ceramic');
      }
      if (!isLod1 && r >= 18.6 && r <= 19.5) {
        g.set(x, 4, z, pal.cocoaRim(x, 4, z), 'glazed_ceramic');
      }
    }
  }
}

/**
 * Sculpts the chunky hand-thrown cream-and-cocoa stoneware mug with a pulled
 * ear handle, rich hot cocoa interior, three puffed toasted marshmallows,
 * cocoa powder dusting, and rising translucent steam wisps.
 */
function buildCocoaMugAndMallows(g, pal, isLod1) {
  const mx = 20;
  const mz = 22;

  // 1. Barrel-bellied stoneware mug body (gy = 2..19)
  for (let y = 2; y <= 19; y += 1) {
    const t = (y - 2) / 17;
    const belly = Math.sin(t * Math.PI) * 0.9;
    const rOut = 7.9 + belly;
    const rIn = y <= 3 ? 0 : (6.4 + belly * 0.75);

    for (let dz = -10; dz <= 10; dz += 1) {
      for (let dx = -10; dx <= 10; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > rOut) continue;
        const gx = mx + dx;
        const gz = mz + dz;

        if (r >= rIn) {
          // Two-tone hand-dipped glaze: cocoa lower third, speckled cream upper body, cocoa lip
          const dripWave = Math.round(Math.sin(Math.atan2(dz, dx) * 5) * 1.1);
          let col;
          if (y === 19 || (y === 18 && r >= rOut - 0.8)) {
            col = pal.cocoaRim(gx, y, gz);
          } else if (y <= 7 + dripWave) {
            col = pal.cocoaGlaze(gx, y, gz);
          } else {
            const isSpeck = !isLod1 && ((gx * 13 + y * 7 + gz * 17) % 23 === 0);
            col = isSpeck ? pal.cocoaRim(gx, y, gz) : pal.creamGlaze(gx, y, gz);
          }
          g.set(gx, y, gz, col, 'glazed_ceramic');
        } else if (y >= 4 && y <= 17) {
          // Rich dark-chocolate hot cocoa liquid fill
          const isFroth = y === 17 && r >= rIn - 1.2;
          if (isFroth) {
            g.set(gx, y, gz, pal.cocoaFroth(gx, y, gz), 'matte_voxel');
          } else {
            const cCol = y === 17 ? pal.cocoaTop(gx, y, gz) : pal.cocoaDeep(gx, y, gz);
            g.set(gx, y, gz, cCol, 'translucent_crystal');
          }
        }
      }
    }
  }

  // 2. Chunky hand-pulled D-shaped stoneware handle on -X side (gy = 6..16)
  for (let y = 6; y <= 16; y += 1) {
    const ny = (y - 11) / 5.0;
    const archX = Math.round(mx - 8.2 - Math.sqrt(Math.max(0, 1 - ny * ny)) * 4.2);
    const xEnd = Math.min(mx - 7, archX + 2);
    for (let x = archX; x <= xEnd; x += 1) {
      // Leave hollow finger loop in center of handle
      if (y >= 8 && y <= 14 && x > archX + 1 && x < mx - 8) continue;
      for (let dz = -1; dz <= 1; dz += 1) {
        if (Math.abs(dz) === 1 && (y === 6 || y === 16)) continue;
        const gz = mz + dz;
        const col = y <= 8 ? pal.cocoaGlaze(x, y, gz) : pal.creamGlaze(x, y, gz);
        g.set(x, y, gz, col, 'glazed_ceramic');
      }
    }
  }

  // 3. Three puffed golden-brown toasted marshmallows floating on the cocoa (gy = 17..21)
  const mallows = [
    { ox: -2.4, oz: -1.5, yMid: 18.8, r: 2.5 },
    { ox: 2.5, oz: -0.9, yMid: 19.0, r: 2.4 },
    { ox: -0.1, oz: 2.4, yMid: 18.9, r: 2.5 },
  ];
  for (const m of mallows) {
    const rInt = Math.ceil(m.r);
    for (let dy = -2; dy <= 2; dy += 1) {
      for (let dz = -rInt; dz <= rInt; dz += 1) {
        for (let dx = -rInt; dx <= rInt; dx += 1) {
          const d = Math.hypot(dx / m.r, dz / m.r, dy / 2.1);
          if (d > 1.02) continue;
          const gx = Math.round(mx + m.ox + dx);
          const gy = Math.round(m.yMid + dy);
          const gz = Math.round(mz + m.oz + dz);
          if (Math.hypot(gx - mx, gz - mz) > 6.3) continue;

          if (dy >= 1) {
            const isDust = !isLod1 && ((gx * 7 + gz * 11) % 7 === 0);
            const isGlaze = !isDust && ((gx + gz) % 4 === 0);
            if (isDust) {
              g.set(gx, gy, gz, pal.cocoaDust(gx, gy, gz), 'matte_voxel');
            } else if (isGlaze) {
              g.set(gx, gy, gz, pal.mallowGlaze(gx, gy, gz), 'translucent_crystal');
            } else {
              const tCol = dy === 2 ? pal.mallowToast(gx, gy, gz) : pal.mallowGold(gx, gy, gz);
              g.set(gx, gy, gz, tCol, 'matte_voxel');
            }
          } else {
            g.set(gx, gy, gz, pal.mallowCream(gx, gy, gz), 'matte_voxel');
          }
        }
      }
    }
  }

  // 4. Wispy translucent steam curling gently upward (gy = 22..28)
  const wisps = isLod1
    ? [
        [mx - 1, 23, mz], [mx, 25, mz], [mx + 1, 27, mz - 1],
        [mx + 2, 23, mz + 1], [mx + 2, 25, mz + 2],
      ]
    : [
        [mx - 2, 22, mz], [mx - 1, 23, mz], [mx - 1, 24, mz - 1], [mx, 25, mz - 1], [mx, 26, mz], [mx + 1, 27, mz], [mx + 1, 28, mz - 1],
        [mx + 2, 22, mz + 1], [mx + 2, 23, mz + 2], [mx + 3, 24, mz + 2], [mx + 2, 25, mz + 1], [mx + 2, 26, mz + 1],
        [mx, 22, mz + 2], [mx - 1, 23, mz + 2], [mx - 1, 24, mz + 1],
      ];
  for (const [wx, wy, wz] of wisps) {
    g.set(wx, wy, wz, pal.steamWisp(wx, wy, wz), 'translucent_crystal');
  }
}

/**
 * Sculpts two square layered dark-chocolate wafers resting on the right-rear
 * quadrant of the saucer (`matte_voxel`).
 */
function buildChocolateWafers(g, pal, isLod1) {
  // Bottom wafer lying flat (x = 30..37, z = 14..21, gy = 2..3)
  for (let z = 14; z <= 21; z += 1) {
    for (let x = 30; x <= 37; x += 1) {
      const isGrid = !isLod1 && (x % 2 === 0 || z % 2 === 0);
      g.set(x, 2, z, pal.waferDark(x, 2, z), 'matte_voxel');
      g.set(x, 3, z, isGrid ? pal.waferRidge(x, 3, z) : pal.waferDark(x, 3, z), 'matte_voxel');
    }
  }

  // Second wafer overlapping slightly offset (x = 31..38, z = 17..24, gy = 4..5)
  for (let z = 17; z <= 24; z += 1) {
    for (let x = 31; x <= 38; x += 1) {
      const isEdge = x === 31 || x === 38 || z === 17 || z === 24;
      const isGrid = !isLod1 && (x % 2 === 1 || z % 2 === 1);
      g.set(x, 4, z, isEdge ? pal.waferCream(x, 4, z) : pal.waferDark(x, 4, z), 'matte_voxel');
      g.set(x, 5, z, isGrid ? pal.waferRidge(x, 5, z) : pal.waferDark(x, 5, z), 'matte_voxel');
    }
  }
}

/**
 * Sculpts a burnished brass spoon resting neatly across the front-right rim
 * of the stoneware saucer (`metallic_forged`).
 */
function buildBrassSpoon(g, pal) {
  const sz = 33;
  // Curved brass handle (x = 16..31, gy = 2)
  for (let x = 16; x <= 31; x += 1) {
    const zOff = x <= 19 ? 1 : 0;
    const col = x <= 19 ? pal.brassBright(x, 2, sz + zOff) : pal.brassMid(x, 2, sz + zOff);
    g.set(x, 2, sz + zOff, col, 'metallic_forged');
    if (x <= 20) {
      g.set(x, 2, sz + zOff + 1, pal.brassMid(x, 2, sz + zOff + 1), 'metallic_forged');
    }
  }
  // Concave oval brass spoon bowl (x = 32..38, z = sz-2 .. sz+2, gy = 2..3)
  for (let dz = -2; dz <= 2; dz += 1) {
    for (let dx = -3; dx <= 3; dx += 1) {
      const e = Math.hypot(dx / 3.2, dz / 2.2);
      if (e > 1.0) continue;
      const gx = 35 + dx;
      const gz = sz + dz;
      g.set(gx, 2, gz, pal.brassDeep(gx, 2, gz), 'metallic_forged');
      if (e >= 0.65) {
        g.set(gx, 3, gz, pal.brassBright(gx, 3, gz), 'metallic_forged');
      }
    }
  }
}

export function build(id = ASSET_ID, ctx = {}) {
  const lodLevel = Number(ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1 ? 1 : 0;
  const isLod1 = lodLevel >= 1;
  const g = grid(GRID_W, GRID_H, GRID_D, VS);

  const pal = {
    creamGlaze: paint('glaze', 0xf0e6d2),
    creamBright: paint('glaze', 0xfaf3e3),
    cocoaGlaze: paint('glaze', 0x6e432c),
    cocoaRim: paint('glaze', 0x4f2d1b),

    cocoaDeep: paint('glaze', 0x3b1d10),
    cocoaTop: paint('glaze', 0x572c18),
    cocoaFroth: paint('plaster', 0x8f5b3c),
    cocoaDust: paint('plaster', 0x4a2514),

    mallowCream: paint('plaster', 0xfaf2e1),
    mallowGold: paint('plaster', 0xd99e52),
    mallowToast: paint('plaster', 0xa85f24),
    mallowGlaze: paint('glaze', 0xe8b566),

    waferDark: paint('plaster', 0x3d2215),
    waferRidge: paint('plaster', 0x593422),
    waferCream: paint('plaster', 0xd9c29c),

    brassDeep: paint('metal', 0x9c7428),
    brassMid: paint('metal', 0xc79938),
    brassBright: paint('metal', 0xebd078),

    steamWisp: paint('glaze', 0xedf4f7),
  };

  // 1. Cream-and-cocoa glazed stoneware saucer grounded flush at gy = 0
  buildStonewareSaucer(g, pal, isLod1);

  // 2. Chunky hand-thrown stoneware mug with hot cocoa, toasted mallows & steam
  buildCocoaMugAndMallows(g, pal, isLod1);

  // 3. Two square layered dark-chocolate wafers on the saucer
  buildChocolateWafers(g, pal, isLod1);

  // 4. Burnished brass spoon resting on the saucer
  buildBrassSpoon(g, pal);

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
  min: Object.freeze({ x: -0.144, y: 0, z: -0.144 }),
  max: Object.freeze({ x: 0.144, y: 0.174, z: 0.144 }),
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
  name: '烤棉花糖热可可',
  nameEn: 'Toasted Mallow Cocoa',
  lore: '手工拉坯奶白拼可可釉厚壁马克杯坐于同款粗陶碟上，杯中浓郁热可可浮着三颗微焦蓬松的烤棉花糖与可可粉尘，热气袅袅，碟旁配两片黑巧威化与一把黄铜小勺。',
  category: 'small_prop',
  domain: 'culinary_tableware',
  craftTier: MASTER,
  tags: Object.freeze(['culinary', 'tableware', 'beverage', 'cocoa', 'marshmallow', 'tavern_banquet']),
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
    declaredVertices: 24000,
    maxDrawCalls: 4,
    declaredDrawCalls: 4,
    sharedMaterialKeys: Object.freeze(['glazed_ceramic', 'translucent_crystal', 'matte_voxel', 'metallic_forged']),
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
