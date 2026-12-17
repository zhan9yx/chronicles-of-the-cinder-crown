/**
 * @file src/content/packs/cultures/neutral_astral_monastic_order/p5d_starlight_lotus_seed_porridge.js
 * Session 5 Phase 5 (Wave P5F01 / Seat neon02) standalone Culinary V3.2 module:
 * `c3_as_dish_starlight_lotus_seed_porridge` (pack_c3_culture_astral_monastic_order).
 *
 * Sculpted Qingbai Porcelain Alms-Bowl Osmanthus Snow-Fungus Lotus Porridge
 * (`青白瓷钵桂花冰糖银耳莲子羹`):
 * - Octagonal carved dark sandalwood tray grounded strictly flush at y = 0
 *   (`matte_voxel`), supporting a faceted octagonal Qingbai (shadow-blue white)
 *   porcelain alms-bowl (`glazed_ceramic`) inlaid with subtle nocturnal
 *   starlight constellation motes (`emissive_rune`).
 * - Filled with thick creamy lotus porridge topped with crystalline rock-sugar
 *   snow-fungus jelly sheen (`translucent_crystal`), ruffled snow-fungus petals,
 *   plump cored ivory lotus seeds with delicate starlight luminescence
 *   (`emissive_rune`), golden osmanthus blossoms, and ruby-red goji berries.
 * - Completed with a matching curved Qingbai porcelain soup spoon resting
 *   gracefully across the octagonal bowl rim.
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { grid, paint, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c3_as_dish_starlight_lotus_seed_porridge';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c3_culture_astral_monastic_order';
export const VOXEL_SIZE = 0.006;

const VS = VOXEL_SIZE;
const GRID_W = 52;
const GRID_H = 26;
const GRID_D = 52;
const CX = 26;
const CZ = 26;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '青白瓷钵桂花冰糖银耳莲子羹',
  nameEn: 'Qingbai Porcelain Alms-Bowl Osmanthus Snow-Fungus Lotus Porridge',
  category: 'small_prop',
  subCategory: 'culinary_porridge',
  voxelSizeMeters: VOXEL_SIZE,
  thermal: Object.freeze({ state: 'warm', foodSurfaceY: 0.084 }),
  serving: Object.freeze({ portions: 1, style: 'qingbai_octagonal_alms_bowl' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['porridge', 'lotus_seed', 'osmanthus', 'qingbai', 'astral_monastic', 'small_prop']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.26, 0.14, 0.26]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.26, 0.14, 0.26]),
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
 * Octagonal distance metric (returns <= 1.0 inside a regular octagon of apothem `rad`).
 */
function octagonDist(dx, dz, rad) {
  const ax = Math.abs(dx);
  const az = Math.abs(dz);
  return Math.max(ax, az, (ax + az) * 0.70710678) / rad;
}

/**
 * Stamps the octagonal carved dark sandalwood tray grounded strictly flush at gy = 0.
 */
function buildSandalwoodOctagonalTray(g, pal) {
  // 1. Grounded octagonal sandalwood foot & slab (gy = 0..2)
  for (let y = 0; y <= 2; y += 1) {
    const rad = y === 0 ? 17.6 : (y === 1 ? 18.8 : 19.2);
    const span = Math.ceil(rad) + 1;
    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        const d = octagonDist(dx, dz, rad);
        if (d > 1.0) continue;
        // Subtle recessed underside at gy = 0 (solid perimeter ring grounded at y = 0)
        if (y === 0 && d < 0.76) continue;
        const x = CX + dx;
        const z = CZ + dz;
        const isGrain = hash3(x >> 2, y, z) > 0.66;
        const col = y === 0 || d > 0.92
          ? pal.sandalDark(x, y, z)
          : (isGrain ? pal.sandalLight(x, y, z) : pal.sandalBase(x, y, z));
        setSafe(g, x, y, z, col, 'matte_voxel');
      }
    }
  }

  // 2. Raised carved octagonal rim molding (gy = 3)
  const rimRad = 19.3;
  const span = Math.ceil(rimRad) + 1;
  for (let dz = -span; dz <= span; dz += 1) {
    for (let dx = -span; dx <= span; dx += 1) {
      const d = octagonDist(dx, dz, rimRad);
      if (d < 0.89 || d > 1.0) continue;
      const x = CX + dx;
      const z = CZ + dz;
      const col = d > 0.96 ? pal.sandalDark(x, 3, z) : pal.sandalLight(x, 3, z);
      setSafe(g, x, 3, z, col, 'matte_voxel');
    }
  }
}

/**
 * Outer apothem profile of the octagonal Qingbai porcelain alms-bowl (gy = 3..15).
 */
function bowlApothemAt(y) {
  if (y <= 4) return 9.6 + (y - 3) * 1.1;
  if (y <= 12) return 10.7 + Math.sin(((y - 4) / 8) * (Math.PI * 0.55)) * 4.5;
  return 15.1 + ((y - 12) / 3) * 0.55;
}

/**
 * Sculpts the octagonal Qingbai (shadow-blue white) porcelain alms-bowl
 * (`glazed_ceramic`) adorned with subtle astral constellation micro-glows
 * (`emissive_rune`) along its eight outer vertices.
 */
function buildQingbaiAlmsBowl(g, pal) {
  // 1. Solid glazed porcelain foot & bottom (gy = 3..4)
  for (let y = 3; y <= 4; y += 1) {
    const rad = bowlApothemAt(y);
    const span = Math.ceil(rad) + 1;
    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        if (octagonDist(dx, dz, rad) > 1.0) continue;
        const x = CX + dx;
        const z = CZ + dz;
        setSafe(g, x, y, z, y === 3 ? pal.qingbaiShadow(x, y, z) : pal.qingbaiBase(x, y, z), 'glazed_ceramic');
      }
    }
  }

  // 2. Octagonal faceted Qingbai porcelain belly walls & rim (gy = 5..15)
  for (let y = 5; y <= 15; y += 1) {
    const rOut = bowlApothemAt(y);
    const rIn = rOut - 1.7;
    const span = Math.ceil(rOut) + 1;
    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        const dOut = octagonDist(dx, dz, rOut);
        const dIn = octagonDist(dx, dz, rIn);
        if (dOut > 1.0 || dIn < 1.0) continue;

        const x = CX + dx;
        const z = CZ + dz;
        const ang = Math.atan2(dz, dx);
        // Subtle vertical shadow-blue celadon pooling along the 8 octagonal ribs
        const isFacetRib = Math.abs(Math.sin((ang + Math.PI / 8) * 4)) < 0.14;
        const isStarMote = y === 11 && dOut > 0.93 && Math.abs(Math.sin((ang + Math.PI / 8) * 4)) < 0.08;

        if (isStarMote) {
          setSafe(g, x, y, z, pal.starlightBlue(x, y, z), 'emissive_rune');
        } else if (y === 15) {
          const isRimStripe = dOut > 0.95;
          setSafe(g, x, y, z, isRimStripe ? pal.qingbaiRim(x, y, z) : pal.qingbaiHighlight(x, y, z), 'glazed_ceramic');
        } else if (isFacetRib) {
          setSafe(g, x, y, z, pal.qingbaiPool(x, y, z), 'glazed_ceramic');
        } else {
          const col = y >= 11 ? pal.qingbaiHighlight(x, y, z) : pal.qingbaiBase(x, y, z);
          setSafe(g, x, y, z, col, 'glazed_ceramic');
        }
      }
    }
  }
}

/**
 * Fills the alms-bowl with thick sweet lotus porridge, crystalline rock-sugar
 * snow-fungus jelly sheen (`translucent_crystal`), plump cored lotus seeds with
 * nocturnal starlight shimmer (`emissive_rune`), golden osmanthus blossoms,
 * ruby goji berries, and a curved Qingbai porcelain soup spoon.
 */
function buildPorridgeToppingsAndSpoon(g, pal) {
  const surfaceY = 13;

  // 1. Thick creamy lotus porridge body (gy = 5..12) & crystalline rock-sugar surface (gy = 13)
  for (let y = 5; y <= surfaceY; y += 1) {
    const rFill = bowlApothemAt(y) - 1.75;
    const span = Math.ceil(rFill) + 1;
    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        if (octagonDist(dx, dz, rFill) > 1.0) continue;
        const x = CX + dx;
        const z = CZ + dz;
        const h = hash3(x, y, z);
        if (y === surfaceY) {
          // Shimmering crystalline rock-sugar & snow-fungus jelly sheen
          const col = h > 0.78
            ? pal.jellyStarSheen(x, y, z)
            : (h > 0.32 ? pal.jellyCrystal(x, y, z) : pal.jellyAmber(x, y, z));
          setSafe(g, x, y, z, col, 'translucent_crystal');
        } else {
          const col = h > 0.55 ? pal.porridgeCream(x, y, z) : pal.porridgeWarm(x, y, z);
          setSafe(g, x, y, z, col, 'matte_voxel');
        }
      }
    }
  }

  // 2. Translucent ruffled snow-fungus (tremella / 银耳) blossoms floating at gy = 13..15
  const fungusClusters = [
    { cx: CX - 5, cz: CZ - 3 },
    { cx: CX + 4, cz: CZ - 4 },
    { cx: CX - 3, cz: CZ + 5 },
    { cx: CX + 1, cz: CZ + 1 },
  ];
  for (const fc of fungusClusters) {
    for (let dy = 0; dy <= 2; dy += 1) {
      for (let dz = -3; dz <= 3; dz += 1) {
        for (let dx = -3; dx <= 3; dx += 1) {
          const r = Math.hypot(dx, dz);
          if (r > 3.1 - dy * 0.65) continue;
          const ang = Math.atan2(dz, dx);
          const ruffle = Math.sin(ang * 5 + dy * 1.4) * 0.5 + 0.5;
          if (dy >= 1 && ruffle < 0.35) continue;
          const x = fc.cx + dx;
          const y = 13 + dy;
          const z = fc.cz + dz;
          const col = dy === 2 ? pal.fungusTip(x, y, z) : pal.fungusTranslucent(x, y, z);
          setSafe(g, x, y, z, col, 'translucent_crystal');
        }
      }
    }
  }

  // 3. Seven plump cored ivory white lotus seeds (去芯白莲子) with subtle starlight tips
  const lotusSeeds = [
    { cx: CX - 1, cz: CZ - 6, star: true },
    { cx: CX + 6, cz: CZ - 1, star: false },
    { cx: CX - 6, cz: CZ + 2, star: true },
    { cx: CX + 2, cz: CZ + 6, star: false },
    { cx: CX - 2, cz: CZ - 1, star: true },
    { cx: CX + 3, cz: CZ - 2, star: false },
    { cx: CX - 7, cz: CZ - 4, star: false },
  ];
  for (const ls of lotusSeeds) {
    for (let dy = 0; dy <= 2; dy += 1) {
      for (let dz = -2; dz <= 2; dz += 1) {
        for (let dx = -2; dx <= 2; dx += 1) {
          const d = Math.hypot(dx / 2.2, (dy - 0.8) / 1.6, dz / 1.8);
          if (d > 1.0) continue;
          // Tiny cored center pit on top of each lotus seed
          if (dy === 2 && dx === 0 && dz === 0) continue;
          const x = ls.cx + dx;
          const y = 13 + dy;
          const z = ls.cz + dz;
          if (ls.star && dy === 2 && Math.abs(dx) + Math.abs(dz) === 1 && dx >= 0) {
            // Subtle nocturnal starlight dewdrop glow on hero lotus seeds
            setSafe(g, x, y, z, pal.starlightGold(x, y, z), 'emissive_rune');
          } else {
            const col = dy === 2 ? pal.lotusIvory(x, y, z) : pal.lotusCream(x, y, z);
            setSafe(g, x, y, z, col, 'matte_voxel');
          }
        }
      }
    }
  }

  // 4. Ruby-red goji berries (红枸杞) & golden osmanthus blossoms (金桂花瓣) at gy = 14
  const gojiCoords = [
    [CX - 4, CZ - 6], [CX + 5, CZ - 6], [CX + 8, CZ + 2],
    [CX - 8, CZ - 1], [CX - 1, CZ + 8], [CX + 1, CZ - 3],
  ];
  for (const [gx, gz] of gojiCoords) {
    setSafe(g, gx, 14, gz, pal.gojiBright(gx, 14, gz), 'matte_voxel');
    setSafe(g, gx + 1, 14, gz, pal.gojiDeep(gx + 1, 14, gz), 'matte_voxel');
  }

  const osmanthusCoords = [
    [CX - 3, CZ - 4], [CX + 2, CZ - 7], [CX + 7, CZ - 3], [CX + 5, CZ + 4],
    [CX - 5, CZ + 6], [CX - 8, CZ + 4], [CX, CZ + 3], [CX - 4, CZ + 1],
    [CX + 3, CZ + 1], [CX + 1, CZ - 1],
  ];
  for (let i = 0; i < osmanthusCoords.length; i += 1) {
    const [ox, oz] = osmanthusCoords[i];
    const col = i % 2 === 0 ? pal.osmanthusBright(ox, 14, oz) : pal.osmanthusGold(ox, 14, oz);
    setSafe(g, ox, 14, oz, col, 'matte_voxel');
    if (i % 3 === 0) {
      // Faint astral dewdrop sparkle among osmanthus petals
      setSafe(g, ox, 14, oz + 1, pal.starlightBlue(ox, 14, oz + 1), 'emissive_rune');
    }
  }

  // 5. Curved Qingbai porcelain soup spoon (青白瓷调羹) resting across +X/+Z rim (gy = 13..21)
  const sbx = CX + 5;
  const sbz = CZ + 5;
  for (let dz = -2; dz <= 2; dz += 1) {
    for (let dx = -2; dx <= 2; dx += 1) {
      const r = Math.hypot(dx, dz);
      if (r > 2.5) continue;
      setSafe(g, sbx + dx, 13, sbz + dz, pal.qingbaiHighlight(sbx + dx, 13, sbz + dz), 'glazed_ceramic');
      if (r >= 1.6) {
        setSafe(g, sbx + dx, 14, sbz + dz, pal.qingbaiHighlight(sbx + dx, 14, sbz + dz), 'glazed_ceramic');
      }
    }
  }
  // Curved porcelain spoon handle rising cleanly over the octagonal rim
  for (let i = 0; i <= 11; i += 1) {
    const t = i / 11;
    const lx = Math.round(sbx + 1 + t * 10.5);
    const lz = Math.round(sbz + 1 + t * 9.5);
    const ly = Math.round(14 + t * 7.2);
    const isTipAccent = i >= 10;
    const col = isTipAccent ? pal.qingbaiRim(lx, ly, lz) : pal.qingbaiHighlight(lx, ly, lz);
    setSafe(g, lx, ly, lz, col, 'glazed_ceramic');
    setSafe(g, lx, ly + 1, lz, col, 'glazed_ceramic');
    setSafe(g, lx + 1, ly, lz, pal.qingbaiBase(lx + 1, ly, lz), 'glazed_ceramic');
  }
}

export function build(id = ASSET_ID, ctx = {}) {
  if (id && typeof id === 'object') {
    ctx = id;
    id = ASSET_ID;
  }
  const lodLevel = Number(ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1 ? 1 : 0;
  const g = grid(GRID_W, GRID_H, GRID_D, VS);

  const pal = {
    sandalBase: paint('timber', 0x542c1d),
    sandalLight: paint('timber', 0x703e2a),
    sandalDark: paint('timber', 0x361a10),

    qingbaiBase: paint('glaze', 0xd8e8e8),
    qingbaiHighlight: paint('glaze', 0xedf6f5),
    qingbaiShadow: paint('glaze', 0xb6cfd1),
    qingbaiPool: paint('glaze', 0xa6cad0),
    qingbaiRim: paint('glaze', 0x5c859e),

    porridgeCream: paint('plaster', 0xf2ebd7),
    porridgeWarm: paint('plaster', 0xe6dac0),
    jellyCrystal: paint('glaze', 0xf5f0df),
    jellyAmber: paint('glaze', 0xebd7a8),
    jellyStarSheen: paint('glaze', 0xdcf0f7),

    fungusTranslucent: paint('glaze', 0xf7f2e1),
    fungusTip: paint('glaze', 0xffffff),

    lotusIvory: paint('plaster', 0xfaf3dc),
    lotusCream: paint('plaster', 0xe6d6b3),

    gojiBright: paint('plaster', 0xd9291e),
    gojiDeep: paint('plaster', 0xa61912),
    osmanthusBright: paint('plaster', 0xf7c92a),
    osmanthusGold: paint('plaster', 0xd99214),

    starlightBlue: paint('glaze', 0x9ce3ff),
    starlightGold: paint('glaze', 0xfff0a8),
  };

  // 1. Octagonal carved dark sandalwood tray grounded flush at gy = 0
  buildSandalwoodOctagonalTray(g, pal);

  // 2. Octagonal Qingbai porcelain alms-bowl with subtle astral star motes
  buildQingbaiAlmsBowl(g, pal);

  // 3. Rock-sugar snow-fungus lotus porridge, cored lotus seeds, osmanthus, goji & spoon
  buildPorridgeToppingsAndSpoon(g, pal);

  const handle = finish(id, g, { ...ctx, lod: lodLevel, lodLevel }, {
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
  min: Object.freeze({ x: -0.120, y: 0, z: -0.120 }),
  max: Object.freeze({ x: 0.120, y: 0.138, z: 0.120 }),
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
  name: '青白瓷钵桂花冰糖银耳莲子羹',
  nameEn: 'Qingbai Porcelain Alms-Bowl Osmanthus Snow-Fungus Lotus Porridge',
  lore: '观星修士彻夜守望天顶后的润燥清供，檀木垫上安放八角影青白瓷钵，晶莹冰糖银耳羹中浮沉着去芯粉糯白莲子、金桂花瓣与红枸杞，星辉微光映衬瓷勺，清甜宁神。',
  category: 'small_prop',
  domain: 'culinary_tableware',
  craftTier: MASTER,
  tags: Object.freeze(['culinary', 'tableware', 'porridge', 'lotus_seed', 'osmanthus', 'astral_monastic']),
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
    sharedMaterialKeys: Object.freeze(['matte_voxel', 'glazed_ceramic', 'translucent_crystal', 'emissive_rune']),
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
