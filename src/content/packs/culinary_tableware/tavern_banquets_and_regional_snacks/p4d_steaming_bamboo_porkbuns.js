/**
 * @file src/content/packs/culinary_tableware/tavern_banquets_and_regional_snacks/p4d_steaming_bamboo_porkbuns.js
 * Session 5 Phase 4 - Wave P4F18 (Steaming Bamboo Pork Buns).
 *
 * Implements the V3.2 Mastercraft culinary tableware prop
 * `c11_snk_steaming_bamboo_porkbuns` (`pack_c11_tavern_banquets_and_regional_snacks`):
 * - Round woven natural-bamboo steamer basket with rattan binding hoops seated
 *   on a stoneware drip saucer (`glazed_ceramic`) grounded flush at y = 0 across
 *   both LOD0 and LOD1.
 * - Lined with pale cotton steamer cloth holding four plump pleated white-ivory
 *   pork buns crowned with savory glaze dots (`translucent_crystal`), flanked
 *   by a leaned-open woven bamboo lid, rising translucent steam plumes, a small
 *   blue-glazed black-vinegar saucer (`glazed_ceramic` + `translucent_crystal`),
 *   and a pair of tapered bamboo chopsticks.
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { grid, paint, lathe, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c11_snk_steaming_bamboo_porkbuns';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c11_tavern_banquets_and_regional_snacks';
export const VOXEL_SIZE = 0.006;

const VS = VOXEL_SIZE;
const GRID_W = 62;
const GRID_H = 34;
const GRID_D = 54;
const BX = 26;
const BZ = 27;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '竹笼鲜肉蒸包',
  nameEn: 'Steaming Bamboo Pork Buns',
  category: 'small_prop',
  subCategory: 'culinary_steamer',
  voxelSizeMeters: VOXEL_SIZE,
  thermal: Object.freeze({ state: 'hot', foodSurfaceY: 0.090 }),
  serving: Object.freeze({ portions: 4, style: 'bamboo_steamer' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['steamer', 'buns', 'baozi', 'bamboo', 'dimsum', 'snack', 'small_prop']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.36, 0.19, 0.30]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.36, 0.19, 0.30]),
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
 * Builds the stoneware drip saucer grounded strictly flush at gy = 0..1 across
 * both LOD0 and LOD1 (`glazed_ceramic`).
 */
function buildStonewareDripSaucer(g, pal) {
  // Flat grounded stoneware foot base (gy = 0..1)
  lathe(
    g,
    BX,
    BZ,
    [
      [0, 16.4],
      [1, 18.2],
    ],
    pal.stonewareBase,
    'glazed_ceramic',
  );

  // Gently upturned stoneware drip rim (gy = 2..3)
  for (let dz = -20; dz <= 20; dz += 1) {
    for (let dx = -20; dx <= 20; dx += 1) {
      const r = Math.hypot(dx, dz);
      if (r < 16.4 || r > 19.2) continue;
      const x = BX + dx;
      const z = BZ + dz;
      if (!inBounds(x, 3, z)) continue;
      g.set(x, 2, z, pal.stonewareGlaze(x, 2, z), 'glazed_ceramic');
      if (r >= 17.8) {
        g.set(x, 3, z, pal.stonewareRim(x, 3, z), 'glazed_ceramic');
      }
    }
  }
}

/**
 * Sculpts the round woven natural-bamboo steamer basket with horizontal rattan
 * hoops and pale woven steamer cloth lining.
 */
function buildBambooSteamerBasket(g, pal, isLod1) {
  // Cylindrical woven bamboo wall (gy = 2..13)
  for (let y = 2; y <= 13; y += 1) {
    const rOut = 16.0;
    const rIn = 14.1;
    for (let dz = -17; dz <= 17; dz += 1) {
      for (let dx = -17; dx <= 17; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r < rIn || r > rOut) continue;
        const x = BX + dx;
        const z = BZ + dz;
        const isHoop = y === 4 || y === 11 || y === 12;
        const theta = Math.atan2(dz, dx);
        const weave = !isLod1 && ((Math.floor(theta * 14) + y) % 2 === 0);
        let col;
        if (isHoop && r >= rOut - 1.1) {
          col = pal.rattanHoop(x, y, z);
        } else {
          col = weave ? pal.bambooLight(x, y, z) : pal.bambooWarm(x, y, z);
        }
        g.set(x, y, z, col, 'matte_voxel');
      }
    }
  }

  // Interior bamboo slat deck (gy = 5..6) & pale steamer cloth lining (gy = 7)
  for (let dz = -14; dz <= 14; dz += 1) {
    for (let dx = -14; dx <= 14; dx += 1) {
      const r = Math.hypot(dx, dz);
      if (r > 14.2) continue;
      const x = BX + dx;
      const z = BZ + dz;
      g.set(x, 6, z, pal.bambooWarm(x, 6, z), 'matte_voxel');
      // Soft ruffled pale cotton steamer cloth slightly scalloped at edges
      const clothEdge = 13.6 + 0.4 * Math.sin(Math.atan2(dz, dx) * 10);
      if (r <= clothEdge) {
        g.set(x, 7, z, pal.steamerCloth(x, 7, z), 'matte_voxel');
      }
    }
  }
}

/**
 * Sculpts four plump pleated white-ivory steamed pork buns crowned with
 * delicate savory glaze dots (`translucent_crystal`).
 */
function buildSteamedPorkBuns(g, pal, isLod1) {
  const buns = [
    { cx: BX - 5.5, cz: BZ - 5.2 },
    { cx: BX + 5.5, cz: BZ - 5.2 },
    { cx: BX - 5.5, cz: BZ + 5.2 },
    { cx: BX + 5.5, cz: BZ + 5.2 },
  ];

  for (const b of buns) {
    for (let dy = 0; dy <= 8; dy += 1) {
      const ny = (dy - 3.2) / 5.2;
      for (let dz = -6; dz <= 6; dz += 1) {
        for (let dx = -6; dx <= 6; dx += 1) {
          const r = Math.hypot(dx, dz);
          const theta = Math.atan2(dz, dx);
          // Classic steamed bun pleated upper dome
          const pleat = dy >= 4 ? (isLod1 ? 0.22 : 0.36) * Math.cos(10 * theta) : 0;
          const rad = 5.2 * Math.sqrt(Math.max(0, 1 - ny * ny * 0.92)) + pleat;
          if (r > rad) continue;
          const x = Math.round(b.cx + dx);
          const y = 8 + dy;
          const z = Math.round(b.cz + dz);
          if (!inBounds(x, y, z)) continue;

          // Central pleated twist crown & subtle savory glaze dot on top
          const isCrownDot = dy >= 7 && r <= 1.25;
          const isPleatCrease = !isLod1 && dy >= 5 && pleat < -0.18 && r >= 1.5;
          if (isCrownDot) {
            g.set(x, y, z, pal.bunGlazeDot(x, y, z), 'translucent_crystal');
          } else {
            const col = isPleatCrease
              ? pal.bunShade(x, y, z)
              : (dy >= 5 ? pal.bunBright(x, y, z) : pal.bunIvory(x, y, z));
            g.set(x, y, z, col, 'matte_voxel');
          }
        }
      }
    }
  }
}

/**
 * Sculpts the leaned-open round woven bamboo lid resting against the -X side
 * of the steamer basket.
 */
function buildLeanedBambooLid(g, pal, isLod1) {
  // Tilted circular bamboo lid centered around (x = 7, y = 10, z = BZ - 2), angled ~65 deg
  const lcx = 7.5;
  const lcy = 10.5;
  const lcz = BZ - 1;
  const tilt = 0.42; // radians from vertical
  const ct = Math.cos(tilt);
  const st = Math.sin(tilt);

  for (let u = -12; u <= 12; u += 1) {
    for (let v = -12; v <= 12; v += 1) {
      const r = Math.hypot(u, v);
      if (r > 12.2) continue;
      // u along vertical-tilted axis, v along Z
      const gx = Math.round(lcx + u * st);
      const gy = Math.round(lcy + u * ct);
      const gz = Math.round(lcz + v);
      if (!inBounds(gx, gy, gz)) continue;
      const isRim = r >= 10.2;
      const weave = !isLod1 && ((u + v) % 2 === 0);
      const col = isRim
        ? pal.rattanHoop(gx, gy, gz)
        : (weave ? pal.bambooLight(gx, gy, gz) : pal.bambooWarm(gx, gy, gz));
      g.set(gx, gy, gz, col, 'matte_voxel');
      // 2-voxel lid rim thickness
      if (isRim && inBounds(gx + 1, gy, gz)) {
        g.set(gx + 1, gy, gz, pal.rattanHoop(gx + 1, gy, gz), 'matte_voxel');
      }
    }
  }

  // Arched bamboo grab handle on the outer face of the leaned lid
  for (let dv = -3; dv <= 3; dv += 1) {
    const gx = Math.round(lcx - 2 + (Math.abs(dv) >= 2 ? 1 : 0));
    const gy = Math.round(lcy);
    const gz = Math.round(lcz + dv);
    if (inBounds(gx, gy, gz)) {
      g.set(gx, gy, gz, pal.rattanHoop(gx, gy, gz), 'matte_voxel');
    }
  }
}

/**
 * Adds a small blue-glazed black-vinegar dipping saucer (`glazed_ceramic` +
 * `translucent_crystal`) and a pair of tapered bamboo chopsticks on the +X side.
 */
function buildVinegarSaucerAndChopsticks(g, pal, isLod1) {
  const vx = 51;
  const vz = 16;

  // Small round blue-glazed ceramic dipping dish grounded at gy = 0..4
  for (let y = 0; y <= 4; y += 1) {
    const rOut = y === 0 ? 4.8 : 5.4 + (y - 1) * 0.45;
    const rIn = y <= 1 ? 0 : 4.0 + (y - 2) * 0.35;
    for (let dz = -8; dz <= 8; dz += 1) {
      for (let dx = -8; dx <= 8; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r < rIn || r > rOut) continue;
        const x = vx + dx;
        const z = vz + dz;
        if (!inBounds(x, y, z)) continue;
        const col = y === 4 ? pal.blueGlazeDeep(x, y, z) : pal.blueGlaze(x, y, z);
        g.set(x, y, z, col, 'glazed_ceramic');
      }
    }
  }

  // Glossy dark black rice vinegar surface (`translucent_crystal`) + ginger slivers
  for (let dz = -5; dz <= 5; dz += 1) {
    for (let dx = -5; dx <= 5; dx += 1) {
      const r = Math.hypot(dx, dz);
      if (r > 4.2) continue;
      const x = vx + dx;
      const z = vz + dz;
      g.set(x, 2, z, pal.vinegarDark(x, 2, z), 'matte_voxel');
      const isGinger = !isLod1 && dz === 0 && dx >= -1 && dx <= 2;
      g.set(x, 3, z, isGinger ? pal.gingerSliver(x, 3, z) : pal.vinegarGlaze(x, 3, z), isGinger ? 'matte_voxel' : 'translucent_crystal');
    }
  }

  // Ceramic chopstick rest pillow at (x: 47..55, z: 33..35, gy = 0..1)
  for (let y = 0; y <= 1; y += 1) {
    for (let x = 47; x <= 55; x += 1) {
      for (let z = 33; z <= 35; z += 1) {
        g.set(x, y, z, pal.blueGlaze(x, y, z), 'glazed_ceramic');
      }
    }
  }

  // Pair of tapered natural bamboo chopsticks resting across the pillow
  const sticks = [49, 53];
  for (const sx of sticks) {
    for (let z = 25; z <= 49; z += 1) {
      const t = (z - 25) / 24;
      const y = z >= 31 && z <= 37 ? 2 : 1;
      if (!inBounds(sx, y, z)) continue;
      const col = z % 8 === 0 ? pal.rattanHoop(sx, y, z) : pal.bambooLight(sx, y, z);
      g.set(sx, y, z, col, 'matte_voxel');
      if (t > 0.45 && inBounds(sx, y + 1, z)) {
        g.set(sx, y + 1, z, col, 'matte_voxel');
      }
    }
  }
}

/**
 * Adds curling translucent steam plumes rising from the four hot pork buns
 * (`translucent_crystal`), scaled down for LOD1.
 */
function buildSteamPlumes(g, pal, isLod1) {
  const wisps = isLod1
    ? [{ ox: BX, oz: BZ, h: 10, phase: 0.5 }]
    : [
        { ox: BX - 5, oz: BZ - 4, h: 14, phase: 0.0 },
        { ox: BX + 5, oz: BZ + 4, h: 13, phase: 2.1 },
        { ox: BX + 4, oz: BZ - 5, h: 12, phase: 4.0 },
      ];

  for (const w of wisps) {
    for (let i = 0; i < w.h; i += 1) {
      const y = 17 + i;
      const x = w.ox + Math.round(Math.sin(i * 0.52 + w.phase) * 1.9);
      const z = w.oz + Math.round(Math.cos(i * 0.46 + w.phase) * 1.6);
      if (!inBounds(x, y, z)) continue;
      if (i % 2 === 0 || i < 5) {
        g.set(x, y, z, pal.steamMist(x, y, z), 'translucent_crystal');
      }
      if (!isLod1 && i >= 2 && i <= w.h - 4 && i % 3 === 0 && inBounds(x + 1, y, z)) {
        g.set(x + 1, y, z, pal.steamMist(x + 1, y, z), 'translucent_crystal');
      }
    }
  }
}

export function build(id = ASSET_ID, ctx = {}) {
  const lodLevel = Number(ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1 ? 1 : 0;
  const isLod1 = lodLevel >= 1;
  const g = grid(GRID_W, GRID_H, GRID_D, VS);

  const pal = {
    stonewareBase: paint('glaze', 0x6b7075),
    stonewareGlaze: paint('glaze', 0x8a9196),
    stonewareRim: paint('glaze', 0x52575c),

    bambooLight: paint('thatch', 0xd9ba7c),
    bambooWarm: paint('timber', 0xb89356),
    rattanHoop: paint('endgrain', 0x7d582e),

    steamerCloth: paint('silk', 0xebe3d3),

    bunIvory: paint('silk', 0xf2ebdc),
    bunBright: paint('silk', 0xfcf9f0),
    bunShade: paint('silk', 0xd9cfb8),
    bunGlazeDot: paint('glaze', 0xc94f26),

    blueGlaze: paint('glaze', 0x2b5f8f),
    blueGlazeDeep: paint('glaze', 0x1b3f63),

    vinegarDark: paint('ashlar', 0x241310),
    vinegarGlaze: paint('glaze', 0x4a2018),
    gingerSliver: paint('plaster', 0xebd386),

    steamMist: paint('glaze', 0xf2f6fa),
  };

  // 1. Stoneware drip saucer grounded strictly flush at gy = 0 (`glazed_ceramic`)
  buildStonewareDripSaucer(g, pal);

  // 2. Round woven natural-bamboo steamer basket & pale steamer cloth
  buildBambooSteamerBasket(g, pal, isLod1);

  // 3. Four plump pleated white-ivory pork buns with savory glaze dots
  buildSteamedPorkBuns(g, pal, isLod1);

  // 4. Leaned-open woven bamboo lid beside the steamer
  buildLeanedBambooLid(g, pal, isLod1);

  // 5. Blue-glazed black-vinegar dipping saucer & bamboo chopsticks
  buildVinegarSaucerAndChopsticks(g, pal, isLod1);

  // 6. Translucent rising steam plumes (`translucent_crystal`)
  buildSteamPlumes(g, pal, isLod1);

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
  min: Object.freeze({ x: -0.174, y: 0, z: -0.144 }),
  max: Object.freeze({ x: 0.174, y: 0.186, z: 0.144 }),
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
  name: '竹笼鲜肉蒸包',
  nameEn: 'Steaming Bamboo Pork Buns',
  lore: '粗陶沥水碟上稳放一只天然竹编圆形蒸笼，铺素白笼布并盛装四只褶纹饱满的象牙白鲜肉大包，笼侧斜倚竹编蒸笼盖并袅袅升腾轻盈热气，旁配蓝釉香醋小碟与竹筷。',
  category: 'small_prop',
  domain: 'culinary_tableware',
  craftTier: MASTER,
  tags: Object.freeze(['culinary', 'tableware', 'snack', 'steamer', 'buns', 'bamboo', 'tavern_banquet']),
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
    declaredVertices: 28000,
    maxDrawCalls: 4,
    declaredDrawCalls: 3,
    sharedMaterialKeys: Object.freeze(['matte_voxel', 'glazed_ceramic', 'translucent_crystal']),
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
