/**
 * @file src/content/packs/culinary_tableware/p4d_ruby_claret_carafe_twin_goblets.js
 * Session 5 Phase 4 (Wave P4F23 / Seat neon02) standalone Culinary V3.2 module:
 * `c5_cul_ruby_claret_carafe_twin_goblets` (pack_c2_culinary_tableware_feasts).
 *
 * Sculpted Ruby Claret Carafe & Twin Goblets (`红宝石醒酒瓶双高脚杯` / `Ruby Claret Carafe & Twin Goblets`):
 * - Polished dark-walnut wine tray with burnished brass gallery rim and twin
 *   forged brass side handles, grounded strictly flush at y = 0 (`matte_voxel`
 *   + `metallic_forged`).
 * - Wide-bellied clear crystal wine decanter half-filled with deep ruby-garnet
 *   claret (`translucent_crystal`), adorned with a brass neck ring and paired
 *   with its faceted crystal stopper resting beside it on the tray.
 * - Flanked by two stemmed crystal tulip wine goblets containing swirling ruby
 *   claret (`translucent_crystal`).
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../contracts/validators.js';
import { grid, paint, finish, MASTER } from '../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c5_cul_ruby_claret_carafe_twin_goblets';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c2_culinary_tableware_feasts';
export const VOXEL_SIZE = 0.006;

const VS = VOXEL_SIZE;
const GRID_W = 58;
const GRID_H = 42;
const GRID_D = 42;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '红宝石醒酒瓶双高脚杯',
  nameEn: 'Ruby Claret Carafe & Twin Goblets',
  category: 'small_prop',
  subCategory: 'culinary_beverage',
  voxelSizeMeters: VOXEL_SIZE,
  thermal: Object.freeze({ state: 'ambient', foodSurfaceY: 0.114 }),
  serving: Object.freeze({ portions: 2, style: 'crystal_decanter_tray' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['wine', 'carafe', 'goblet', 'crystal', 'beverage', 'feast', 'small_prop']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.32, 0.23, 0.22]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.32, 0.23, 0.22]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([]),
});

export const kineticParts = Object.freeze([]);

function hash3(x, y, z) {
  let h = ((x * 374761393) ^ (y * 668265263) ^ (z * 1442695041)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function setSafe(g, x, y, z, col, mat) {
  if (x < 0 || x >= GRID_W || y < 0 || y >= GRID_H || z < 0 || z >= GRID_D) return;
  if (col != null && col !== 0) {
    g.set(x, y, z, col, mat);
  }
}

/**
 * Stamps the polished dark-walnut wine tray grounded strictly flush at gy = 0
 * with a raised burnished brass gallery rim and twin brass side handles.
 */
function buildWalnutBrassTray(g, pal, isLod1) {
  const minX = 6;
  const maxX = 51;
  const minZ = 5;
  const maxZ = 36;

  for (let y = 0; y <= 3; y += 1) {
    const inset = y === 0 ? 1 : 0;
    for (let z = minZ + inset; z <= maxZ - inset; z += 1) {
      for (let x = minX + inset; x <= maxX - inset; x += 1) {
        const cornerDist =
          (x < minX + 6 && z < minZ + 6 ? Math.hypot(minX + 6 - x, minZ + 6 - z) : 0) ||
          (x > maxX - 6 && z < minZ + 6 ? Math.hypot(x - (maxX - 6), minZ + 6 - z) : 0) ||
          (x < minX + 6 && z > maxZ - 6 ? Math.hypot(minX + 6 - x, z - (maxZ - 6)) : 0) ||
          (x > maxX - 6 && z > maxZ - 6 ? Math.hypot(x - (maxX - 6), z - (maxZ - 6)) : 0);
        if (cornerDist > 6.2 - inset * 0.5) continue;

        const isOuterRim =
          x === minX || x === maxX || z === minZ || z === maxZ || cornerDist > 5.0;

        if (y === 3) {
          // Raised burnished brass gallery rail strictly along perimeter
          if (isOuterRim) {
            setSafe(g, x, 3, z, pal.brassBright(x, 3, z), 'metallic_forged');
          }
          continue;
        }

        if (y === 2 && isOuterRim) {
          setSafe(g, x, 2, z, pal.brassDark(x, 2, z), 'metallic_forged');
          continue;
        }

        const isInlay = !isLod1 && y === 2 && (x === minX + 2 || x === maxX - 2 || z === minZ + 2 || z === maxZ - 2) && cornerDist <= 3.6;
        if (isInlay) {
          setSafe(g, x, 2, z, pal.brassDark(x, 2, z), 'metallic_forged');
        } else {
          const isGrain = hash3(x >> 2, y, z) > 0.62;
          const col = y === 0
            ? pal.walnutDark(x, y, z)
            : (isGrain ? pal.walnutPolish(x, y, z) : pal.walnutBase(x, y, z));
          setSafe(g, x, y, z, col, 'matte_voxel');
        }
      }
    }
  }

  // Twin forged brass loop handles at -X (x = 3..6) and +X (x = 51..54)
  for (const [hx0, hx1, outerX] of [[3, 6, 3], [51, 54, 54]]) {
    for (let z = 16; z <= 25; z += 1) {
      for (let x = hx0; x <= hx1; x += 1) {
        const isLoop = x === outerX || z === 16 || z === 25;
        if (!isLoop) continue;
        if (x === outerX && (z === 16 || z === 25)) continue;
        setSafe(g, x, 3, z, pal.brassBright(x, 3, z), 'metallic_forged');
        setSafe(g, x, 4, z, pal.brassBright(x, 4, z), 'metallic_forged');
      }
    }
  }
}

/**
 * Outer radius profile of the wide-bellied clear crystal wine decanter (gy = 3..37).
 */
function carafeRadiusAt(y) {
  if (y <= 4) return 8.0 + (y - 3) * 0.9;
  if (y <= 11) return 8.9 + Math.sin(((y - 4) / 7) * (Math.PI * 0.5)) * 1.9;
  if (y <= 21) {
    const t = (y - 11) / 10;
    return 10.8 * Math.pow(1 - t, 1.3) + 2.6 * t;
  }
  if (y <= 33) return 2.6 - ((y - 21) / 12) * 0.25;
  // Flared crystal pouring lip (y = 34..37)
  return 2.4 + ((y - 33) / 4) * 1.7;
}

/**
 * Sculpts the wide-bellied clear crystal decanter carafe half-filled with deep
 * ruby claret (`translucent_crystal`) plus its faceted crystal stopper resting
 * beside it on the tray.
 */
function buildCrystalCarafeAndStopper(g, pal, isLod1) {
  const cx = 22;
  const cz = 19;

  // 1. Heavy solid crystal punt base (gy = 3..4)
  for (let y = 3; y <= 4; y += 1) {
    const rOut = carafeRadiusAt(y);
    const span = Math.ceil(rOut);
    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        if (Math.hypot(dx, dz) > rOut) continue;
        const x = cx + dx;
        const z = cz + dz;
        setSafe(g, x, y, z, pal.crystalThick(x, y, z), 'translucent_crystal');
      }
    }
  }

  // 2. Clear crystal belly, tapered neck, brass collar & flared pouring lip (gy = 5..37)
  const wineTopY = 13;
  for (let y = 5; y <= 37; y += 1) {
    const rOut = carafeRadiusAt(y);
    const wallThick = y <= 18 ? 1.25 : 1.05;
    const rIn = Math.max(1.1, rOut - wallThick);
    const span = Math.ceil(rOut) + 1;

    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > rOut) continue;
        const x = cx + dx;
        const z = cz + dz;

        if (r >= rIn) {
          // Decorative burnished brass pouring collar around neck (gy = 26..27)
          if (y === 26 || y === 27) {
            setSafe(g, x, y, z, y === 27 ? pal.brassBright(x, y, z) : pal.brassDark(x, y, z), 'metallic_forged');
          } else {
            const isFacet = !isLod1 && y <= 14 && (Math.abs(dx) === Math.abs(dz) || dx === 0 || dz === 0);
            const col = (y >= 35 || isFacet)
              ? pal.crystalGleam(x, y, z)
              : pal.crystalClear(x, y, z);
            setSafe(g, x, y, z, col, 'translucent_crystal');
          }
        } else if (y <= wineTopY) {
          // Deep ruby-garnet claret wine filling the lower wide belly
          const isMeniscus = y === wineTopY;
          const h = hash3(x, y, z);
          const col = isMeniscus
            ? (r > rIn - 1.5 ? pal.claretBright(x, y, z) : pal.claretMid(x, y, z))
            : (h > 0.65 ? pal.claretMid(x, y, z) : pal.claretDeep(x, y, z));
          setSafe(g, x, y, z, col, 'translucent_crystal');
        }
      }
    }
  }

  // 3. Faceted crystal decanter stopper resting beside the carafe (x = 12, z = 29, gy = 3..8)
  const sx = 12;
  const sz = 29;
  // Diamond-faceted crystal orb head (x = 10..14, y = 3..7, z = 27..31)
  for (let dy = -2; dy <= 2; dy += 1) {
    for (let dz = -2; dz <= 2; dz += 1) {
      for (let dx = -2; dx <= 2; dx += 1) {
        // Octahedral crystal facet shape (L1 + L2 blend)
        const d = (Math.abs(dx) + Math.abs(dy) + Math.abs(dz)) * 0.45 + Math.hypot(dx, dy, dz) * 0.55;
        if (d > 2.45) continue;
        const x = sx + dx;
        const y = 5 + dy;
        const z = sz + dz;
        const isPeak = Math.abs(dy) === 2 || Math.abs(dx) === 2;
        setSafe(g, x, y, z, isPeak ? pal.crystalGleam(x, y, z) : pal.crystalThick(x, y, z), 'translucent_crystal');
      }
    }
  }
  // Brass stopper neck ring & tapered crystal plug extending toward +X (x = 15..17, y = 4..5, z = 28..30)
  for (let y = 4; y <= 5; y += 1) {
    setSafe(g, 15, y, 29, pal.brassBright(15, y, 29), 'metallic_forged');
    setSafe(g, 16, y, 29, pal.crystalClear(16, y, 29), 'translucent_crystal');
    setSafe(g, 17, 4, 29, pal.crystalThick(17, 4, 29), 'translucent_crystal');
  }
}

/**
 * Sculpts a single stemmed crystal tulip wine goblet containing swirling ruby claret.
 */
function buildCrystalGoblet(g, pal, gx, gz, swirlDir, isLod1) {
  // 1. Circular crystal foot (gy = 3)
  for (let dz = -4; dz <= 4; dz += 1) {
    for (let dx = -4; dx <= 4; dx += 1) {
      if (Math.hypot(dx, dz) > 4.2) continue;
      setSafe(g, gx + dx, 3, gz + dz, pal.crystalThick(gx + dx, 3, gz + dz), 'translucent_crystal');
    }
  }

  // 2. Slender crystal stem (gy = 4..12) with subtle brass knop accent at gy = 12
  for (let y = 4; y <= 12; y += 1) {
    const rStem = y === 4 || y === 12 ? 1.5 : 1.05;
    for (let dz = -2; dz <= 2; dz += 1) {
      for (let dx = -2; dx <= 2; dx += 1) {
        if (Math.hypot(dx, dz) > rStem) continue;
        const x = gx + dx;
        const z = gz + dz;
        if (y === 12 && Math.hypot(dx, dz) >= 1.0) {
          setSafe(g, x, y, z, pal.brassBright(x, y, z), 'metallic_forged');
        } else {
          setSafe(g, x, y, z, pal.crystalGleam(x, y, z), 'translucent_crystal');
        }
      }
    }
  }

  // 3. Tulip-shaped clear crystal bowl (gy = 13..25) with swirling ruby claret (gy = 14..19)
  for (let y = 13; y <= 25; y += 1) {
    const t = (y - 13) / 12; // 0 = base of bowl, 1 = rim
    const rOut = t < 0.45
      ? 2.2 + Math.sin((t / 0.45) * (Math.PI * 0.5)) * 3.1
      : 5.3 - ((t - 0.45) / 0.55) * 1.1;
    const rIn = y === 13 ? -1 : Math.max(1.2, rOut - 1.05);
    const span = Math.ceil(rOut) + 1;

    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > rOut) continue;
        const x = gx + dx;
        const z = gz + dz;

        if (r >= rIn) {
          const isRim = y === 25;
          const col = isRim || (!isLod1 && Math.abs(dx) === Math.abs(dz))
            ? pal.crystalGleam(x, y, z)
            : pal.crystalClear(x, y, z);
          setSafe(g, x, y, z, col, 'translucent_crystal');
        } else {
          // Swirling ruby claret with dynamic wave tilt across the bowl
          const waveOffset = Math.round(((dx * swirlDir + dz * 0.5) / 4.5) * 1.3);
          const localWineTop = 18 + waveOffset;
          if (y <= localWineTop) {
            const isCrest = y === localWineTop;
            const col = isCrest
              ? pal.claretBright(x, y, z)
              : (y >= 16 ? pal.claretMid(x, y, z) : pal.claretDeep(x, y, z));
            setSafe(g, x, y, z, col, 'translucent_crystal');
          }
        }
      }
    }
  }
}

export function build(id = ASSET_ID, ctx = {}) {
  if (id && typeof id === 'object') {
    ctx = id;
    id = ASSET_ID;
  }
  const lodLevel = Number(ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1 ? 1 : 0;
  const isLod1 = lodLevel >= 1;
  const g = grid(GRID_W, GRID_H, GRID_D, VS);

  const pal = {
    walnutBase: paint('timber', 0x4f301c),
    walnutPolish: paint('timber', 0x6b4328),
    walnutDark: paint('timber', 0x331d10),

    brassBright: paint('metal', 0xdba944),
    brassDark: paint('metal', 0x9c7225),

    crystalClear: paint('glaze', 0xd8eef7),
    crystalGleam: paint('glaze', 0xf2fbff),
    crystalThick: paint('glaze', 0xb8dce8),

    claretBright: paint('glaze', 0xd12447),
    claretMid: paint('glaze', 0x99122e),
    claretDeep: paint('glaze', 0x5c0719),
  };

  // 1. Polished walnut wine tray with burnished brass rim & handles at gy = 0..4
  buildWalnutBrassTray(g, pal, isLod1);

  // 2. Wide-bellied crystal decanter carafe with ruby claret & faceted crystal stopper
  buildCrystalCarafeAndStopper(g, pal, isLod1);

  // 3. Twin stemmed crystal wine goblets with swirling ruby claret
  buildCrystalGoblet(g, pal, 41, 14, 1, isLod1);
  buildCrystalGoblet(g, pal, 40, 27, -1, isLod1);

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
  min: Object.freeze({ x: -0.156, y: 0, z: -0.096 }),
  max: Object.freeze({ x: 0.156, y: 0.228, z: 0.096 }),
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
  name: '红宝石醒酒瓶双高脚杯',
  nameEn: 'Ruby Claret Carafe & Twin Goblets',
  lore: '抛光深胡桃木镶铜边托盘之上，立着一只盛满半腹红宝石赤霞珠佳酿的宽腹水晶醒酒瓶，切面水晶瓶塞置于一旁，两侧分列两只微漾红酒波纹的细脚水晶郁金香高脚杯。',
  category: 'small_prop',
  domain: 'culinary_tableware',
  craftTier: MASTER,
  tags: Object.freeze(['culinary', 'tableware', 'wine', 'carafe', 'goblet', 'crystal']),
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
    declaredPrimitives: 3,
    maxVertices: 40000,
    declaredVertices: 26000,
    maxDrawCalls: 3,
    declaredDrawCalls: 3,
    sharedMaterialKeys: Object.freeze(['matte_voxel', 'metallic_forged', 'translucent_crystal']),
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

export const fluidContainers = Object.freeze([
  Object.freeze({
    "id": "c5_cul_ruby_claret_carafe_twin_goblets_vessel",
    "kind": "wine_vessel",
    "closedShell": true,
    "initialMass": 0,
    "capacityLiters": 3.713,
    "floorY": 0.041,
    "rimY": 0.194,
    "innerBoundsM": {
      "min": [
        -0.112,
        0.041,
        -0.069
      ],
      "max": [
        0.112,
        0.194,
        0.069
      ]
    },
    "fillPort": {
      "localPos": [
        0,
        0.194,
        0
      ],
      "normal": [
        0,
        1,
        0
      ],
      "radiusM": 0.059
    },
    "pourPort": {
      "localPos": [
        0.101,
        0.194,
        0
      ],
      "normal": [
        0.707,
        0.707,
        0
      ],
      "radiusM": 0.024
    }
  }),
]);
