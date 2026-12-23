/**
 * @file src/content/packs/cultures/kingdom_morningstar/p5d_gilded_venison_wellington.js
 * Session 5 Phase 5 (Wave P5F03 / Seat neon03) standalone Culinary V3.2 module:
 * `c3_ms_dish_gilded_venison_wellington` (pack_c3_culture_kingdom_morningstar).
 *
 * Sculpted Silver-Platter Puff-Pastry Truffle Venison Wellington
 * (`银托盘酥皮松露烤鹿排` / `Silver-Platter Puff-Pastry Truffle Venison Wellington`):
 * - Oval Kingdom of Morningstar ivory-white porcelain banquet platter with
 *   gilded gold rim, subtle silver-gilt foot accents, and embossed crest lobes
 *   grounded flush at y = 0 across both LOD0 and LOD1 (`glazed_ceramic` +
 *   `metallic_forged`).
 * - Golden diamond-lattice puff-pastry venison Wellington loaf with an open
 *   sliced end and two fanned thick slices revealing distinct pastry layers,
 *   dark black-truffle mushroom duxelles, seared outer crust, and tender
 *   rosy-pink medium-rare venison tenderloin core (semantic culinary/tableware materials).
 * - Glossy ruby-burgundy red-wine reduction jus pooled around the roast and
 *   lightly drizzled across the carved slices (`translucent_crystal`).
 * - Accompanied by a gilded Morningstar table carving knife along the front
 *   rim (`metallic_forged` + semantic culinary/tableware materials) and fresh rosemary sprigs with
 *   roasted pearl shallots (semantic culinary/tableware materials).
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { grid, paint, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c3_ms_dish_gilded_venison_wellington';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c3_culture_kingdom_morningstar';
export const VOXEL_SIZE = 0.006;

const VS = VOXEL_SIZE;
const GRID_W = 64;
const GRID_H = 22;
const GRID_D = 46;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '银托盘酥皮松露烤鹿排',
  nameEn: 'Silver-Platter Puff-Pastry Truffle Venison Wellington',
  category: 'small_prop',
  subCategory: 'culinary_entree',
  voxelSizeMeters: VOXEL_SIZE,
  thermal: Object.freeze({ state: 'hot', foodSurfaceY: 0.084 }),
  serving: Object.freeze({ portions: 2, style: 'royal_gilded_banquet_platter' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['entree', 'wellington', 'venison', 'kingdom_morningstar', 'small_prop']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.36, 0.11, 0.25]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.36, 0.11, 0.25]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([]),
});

export const kineticParts = Object.freeze([]);

/**
 * Sculpts the oval Kingdom of Morningstar ivory-white porcelain banquet platter
 * with a gilded gold rim, royal scalloped end crests, and silver-trimmed base
 * grounded strictly flush at gy = 0..3.
 */
function buildGildedOvalPlatter(g, pal) {
  const cx = 32;
  const cz = 22;
  const rx = 28.5;
  const rz = 18.5;

  for (let z = 2; z <= 42; z += 1) {
    for (let x = 2; x <= 62; x += 1) {
      const nx = (x - cx) / rx;
      const nz = (z - cz) / rz;
      const e = Math.hypot(nx, nz);
      if (e > 1.03) continue;

      // Grounded oval foot ring & base (gy = 0)
      if (e <= 0.84) {
        const isSilverFoot = e >= 0.74;
        g.set(
          x,
          0,
          z,
          isSilverFoot ? pal.silverRim(x, 0, z) : pal.porcelainShadow(x, 0, z),
          isSilverFoot ? 'metallic_forged' : 'glazed_ceramic',
        );
      }

      // Main porcelain platter body (gy = 1)
      if (e <= 0.94) {
        const isInnerFillet = e >= 0.72 && e <= 0.77;
        g.set(
          x,
          1,
          z,
          isInnerFillet ? pal.goldTrim(x, 1, z) : pal.porcelainMain(x, 1, z),
          isInnerFillet ? 'metallic_forged' : 'glazed_ceramic',
        );
      }

      // Raised gently flared platter rim (gy = 2)
      if (e >= 0.79 && e <= 1.0) {
        const isOuterGold = e >= 0.93;
        g.set(
          x,
          2,
          z,
          isOuterGold ? pal.goldTrim(x, 2, z) : pal.porcelainBright(x, 2, z),
          isOuterGold ? 'metallic_forged' : 'glazed_ceramic',
        );
      }

      // Gilded outer lip & royal sunburst end accents (gy = 3)
      const isEndCrest = Math.abs(nz) < 0.24 && e >= 0.92 && e <= 1.03;
      if ((e >= 0.94 && e <= 1.0) || isEndCrest) {
        const col = isEndCrest ? pal.goldBright(x, 3, z) : pal.goldTrim(x, 3, z);
        g.set(x, 3, z, col, 'metallic_forged');
      }
    }
  }
}

/**
 * Computes the layered cross-section color for the Venison Wellington at local
 * (dy, dz) relative to the loaf's center axis.
 */
function sampleWellingtonCrossSection(x, y, z, dy, dz, isCutFace, pal) {
  // Elliptical dome profile: wider horizontally (z), gently arched vertically (y)
  const rNorm = Math.hypot(dz / 7.8, dy / 6.2);
  if (rNorm > 1.0) return null;

  if (!isCutFace && rNorm >= 0.78) {
    // Exterior golden puff pastry with diamond lattice cross-hatching
    const diagA = (x + z) % 4 === 0;
    const diagB = (x - z + 64) % 4 === 0;
    const isRidge = (diagA || diagB) && dy > -2.5;
    if (isRidge) return { col: pal.pastryToasted(x, y, z), mat: 'baked_pastry' };
    const col = dy > 2.8 ? pal.pastryGlazeGold(x, y, z) : pal.pastryButter(x, y, z);
    return { col, mat: 'matte_organic' };
  }

  // Concentric interior layers visible on cut face (and backing volume)
  if (rNorm >= 0.79) {
    // Flaky layered golden puff pastry crust
    const isFlake = (Math.floor(rNorm * 20) + y) % 2 === 0;
    return { col: isFlake ? pal.pastryButter(x, y, z) : pal.pastryCrumb(x, y, z), mat: 'baked_pastry' };
  }
  if (rNorm >= 0.65) {
    // Dark savory black-truffle mushroom duxelles layer
    const isTruffleSpeck = ((x * 7 + y * 13 + z * 11) & 3) === 0;
    return { col: isTruffleSpeck ? pal.truffleBlack(x, y, z) : pal.duxellesBrown(x, y, z), mat: 'matte_organic' };
  }
  if (rNorm >= 0.52) {
    // Seared caramelized venison outer ring
    return { col: pal.venisonSeared(x, y, z), mat: 'matte_organic' };
  }
  // Tender rosy-pink medium-rare venison tenderloin heart
  const marbling = ((x * 5 + y * 9 + z * 3) % 7) === 0;
  const col = rNorm < 0.28
    ? pal.venisonRubyHeart(x, y, z)
    : (marbling ? pal.venisonBlush(x, y, z) : pal.venisonRosy(x, y, z));
  return { col, mat: 'matte_organic' };
}

/**
 * Sculpts the golden diamond-lattice Venison Wellington loaf (with its exposed
 * layered cut face) plus two freshly carved fanned slices resting beside it.
 */
function buildVenisonWellingtonAndSlices(g, pal) {
  const cy = 7.4;
  const cz = 20;

  // 1. Main Wellington loaf (x = 13..37, cut face at x = 37)
  for (let x = 13; x <= 37; x += 1) {
    // Rounded baked heel on the left end (x = 13..17)
    const endTaper = x < 17 ? Math.sqrt(Math.max(0.15, 1 - Math.pow((17 - x) / 4.6, 2))) : 1.0;
    const isCutFace = x === 37;
    const isHeelEnd = x <= 14;

    for (let y = 2; y <= 14; y += 1) {
      for (let z = 11; z <= 29; z += 1) {
        const dy = (y - cy) / endTaper;
        const dz = (z - cz) / endTaper;
        // Flatten underside smoothly onto platter at y = 2
        if (y === 2 && Math.hypot(dz / 7.2, 0.72) > 1.0) continue;

        const rNorm = Math.hypot(dz / 7.8, dy / 6.2);
        if (rNorm > 1.0) continue;

        if (isHeelEnd) {
          g.set(x, y, z, pal.pastryToasted(x, y, z), 'baked_pastry');
          continue;
        }

        const sample = sampleWellingtonCrossSection(x, y, z, dy, dz, isCutFace, pal);
        if (sample) {
          g.set(x, y, z, sample.col, sample.mat);
        }
      }
    }
  }

  // Raised embossed diamond-lattice crest ribs along the top ridge of the main loaf (y = 14)
  for (let x = 16; x <= 36; x += 1) {
    for (let z = 16; z <= 24; z += 1) {
      const diagA = (x + z) % 4 === 0;
      const diagB = (x - z + 64) % 4 === 0;
      if ((diagA || diagB) && Math.abs(z - cz) <= 3) {
        g.set(x, 14, z, pal.pastryToasted(x, 14, z), 'baked_pastry');
      }
    }
  }

  // 2. Two freshly carved thick Wellington slices fanned toward the right end
  const slices = [
    { xStart: 39, xEnd: 41, zCenter: 21, yBase: 2, leanZ: 0 },
    { xStart: 43, xEnd: 45, zCenter: 22, yBase: 2, leanZ: 1 },
  ];
  for (const sl of slices) {
    for (let x = sl.xStart; x <= sl.xEnd; x += 1) {
      const isFace = x === sl.xStart || x === sl.xEnd;
      for (let y = sl.yBase; y <= 12; y += 1) {
        for (let dz = -7; dz <= 7; dz += 1) {
          const z = sl.zCenter + dz + (y >= 8 ? sl.leanZ : 0);
          const dy = y - 6.8;
          const sample = sampleWellingtonCrossSection(x, y, z, dy * 1.08, dz * 1.05, isFace, pal);
          if (sample) {
            g.set(x, y, z, sample.col, sample.mat);
          }
        }
      }
    }
  }
}

/**
 * Sculpts the glossy ruby-burgundy red wine reduction jus pooled around the
 * Wellington base and lightly drizzled over the sliced portion (`translucent_crystal`).
 */
function buildRedWineJus(g, pal) {
  // Organic glossy wine-jus pool under the cut end & front-right of the platter (gy = 2)
  const blobs = [
    { cx: 38, cz: 26, rx: 9.5, rz: 4.5 },
    { cx: 26, cz: 29, rx: 10.0, rz: 3.6 },
    { cx: 45, cz: 20, rx: 5.5, rz: 6.0 },
    { cx: 33, cz: 13, rx: 7.5, rz: 3.0 },
  ];

  for (let z = 9; z <= 34; z += 1) {
    for (let x = 14; x <= 52; x += 1) {
      let inside = false;
      for (const b of blobs) {
        if (Math.hypot((x - b.cx) / b.rx, (z - b.cz) / b.rz) <= 1.0) {
          inside = true;
          break;
        }
      }
      if (!inside) continue;
      // Keep pool strictly within the platter's inner porcelain dish
      const pe = Math.hypot((x - 32) / 21.5, (z - 22) / 13.8);
      if (pe > 1.0) continue;

      // Only place jus where the loaf/slices aren't already solid
      if (!g.get(x, 2, z)) {
        const highlight = ((x + z) % 5 === 0) && pe < 0.85;
        const col = highlight ? pal.jusHighlight(x, 2, z) : pal.jusRuby(x, 2, z);
        g.set(x, 2, z, col, 'translucent_crystal');
      }
    }
  }

  // Delicate red-wine jus drizzle ribbons across the carved slices
  const drizzlePoints = [
    [39, 12, 20], [40, 12, 21], [41, 11, 22], [41, 10, 23],
    [43, 12, 22], [44, 11, 23], [45, 10, 24],
    [37, 13, 19], [37, 12, 20],
  ];
  for (const [dx, dy, dz] of drizzlePoints) {
    g.set(dx, dy, dz, pal.jusRuby(dx, dy, dz), 'translucent_crystal');
  }
}

/**
 * Sculpts the gilded Morningstar carving knife along the front edge of the
 * platter, plus fresh rosemary sprigs and roasted pearl shallots.
 */
function buildGildedKnifeAndRosemary(g, pal) {
  // 1. Gilded Morningstar carving knife resting along the front rim (x = 15..48, z = 34..36, gy = 2..3)
  const kz = 34;
  // Gilded pommel & chased royal grip (x = 15..27)
  for (let x = 15; x <= 27; x += 1) {
    const isPommelOrBolster = x <= 17 || x >= 26 || x === 21;
    const mat = isPommelOrBolster ? 'metallic_forged' : 'timber_walnut';
    const col = isPommelOrBolster ? pal.goldBright(x, 2, kz) : pal.knifeHandle(x, 2, kz);
    g.set(x, 2, kz, col, mat);
    g.set(x, 2, kz + 1, isPommelOrBolster ? pal.goldTrim(x, 2, kz + 1) : pal.knifeHandleDeep(x, 2, kz + 1), mat);
    g.set(x, 3, kz, isPommelOrBolster ? pal.goldBright(x, 3, kz) : pal.knifeHandle(x, 3, kz), mat);
  }
  // Tapered gilded-silver carving blade (x = 28..48)
  for (let x = 28; x <= 48; x += 1) {
    const isGoldSpine = x <= 32 || (x % 6 === 0);
    g.set(x, 2, kz, isGoldSpine ? pal.goldTrim(x, 2, kz) : pal.silverBlade(x, 2, kz), 'metallic_forged');
    if (x <= 45) {
      g.set(x, 2, kz + 1, pal.silverRim(x, 2, kz + 1), 'metallic_forged');
    }
    if (x <= 40) {
      g.set(x, 3, kz, pal.silverBlade(x, 3, kz), 'metallic_forged');
    }
  }

  // 2. Fresh fragrant rosemary sprigs tucked behind & beside the Wellington
  const sprigs = [
    { sx: 17, sz: 11, dx: 1, dz: 0, len: 11 },
    { sx: 46, sz: 27, dx: -1, dz: 1, len: 7 },
    { sx: 14, sz: 26, dx: 1, dz: 1, len: 6 },
  ];
  for (const sp of sprigs) {
    for (let i = 0; i < sp.len; i += 1) {
      const x = sp.sx + Math.round(i * sp.dx);
      const z = sp.sz + Math.round(i * sp.dz * 0.6);
      const y = i < 2 ? 2 : 3;
      g.set(x, y, z, pal.rosemaryStem(x, y, z), 'foliage_herb');
      // Opposite pairs of needle-like rosemary leaves
      if (i >= 1) {
        const nColA = i % 2 === 0 ? pal.rosemaryBright(x, y, z - 1) : pal.rosemaryDeep(x, y, z - 1);
        const nColB = i % 2 === 0 ? pal.rosemaryDeep(x, y, z + 1) : pal.rosemaryBright(x, y, z + 1);
        g.set(x, y, z - 1, nColA, 'matte_organic');
        g.set(x, y, z + 1, nColB, 'matte_organic');
        if (i % 2 === 1) {
          g.set(x, y + 1, z, pal.rosemaryBright(x, y + 1, z), 'foliage_herb');
        }
      }
    }
  }

  // 3. Three caramelized roasted pearl shallots nestled near the wine jus
  const shallots = [
    { cx: 21, cz: 30 },
    { cx: 26, cz: 30 },
    { cx: 48, cz: 16 },
  ];
  for (const sh of shallots) {
    for (let dy = 0; dy <= 2; dy += 1) {
      for (let dz = -1; dz <= 1; dz += 1) {
        for (let dx = -1; dx <= 1; dx += 1) {
          if (dy === 2 && Math.abs(dx) + Math.abs(dz) > 1) continue;
          const gx = sh.cx + dx;
          const gy = 2 + dy;
          const gz = sh.cz + dz;
          const col = dy === 2 ? pal.shallotGlaze(gx, gy, gz) : pal.shallotRoast(gx, gy, gz);
          g.set(gx, gy, gz, col, 'matte_organic');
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
  const g = grid(GRID_W, GRID_H, GRID_D, VS);

  const pal = {
    porcelainShadow: paint('glaze', 0xd6d2c9),
    porcelainMain: paint('glaze', 0xf3f0e8),
    porcelainBright: paint('glaze', 0xfcfaf5),

    goldTrim: paint('metal', 0xd6a73c),
    goldBright: paint('metal', 0xf2ca5e),
    silverRim: paint('metal', 0xcfd6de),
    silverBlade: paint('metal', 0xe6ecf2),

    pastryButter: paint('plaster', 0xd99b38),
    pastryGlazeGold: paint('plaster', 0xebb44b),
    pastryToasted: paint('plaster', 0xa6621c),
    pastryCrumb: paint('plaster', 0xf0cc7a),

    duxellesBrown: paint('plaster', 0x3b2a1e),
    truffleBlack: paint('plaster', 0x241a14),

    venisonSeared: paint('plaster', 0x6b2f24),
    venisonRosy: paint('plaster', 0xb8464c),
    venisonRubyHeart: paint('plaster', 0xd45d66),
    venisonBlush: paint('plaster', 0xde8187),

    jusRuby: paint('glaze', 0x5c111e),
    jusHighlight: paint('glaze', 0x8f1d30),

    knifeHandle: paint('timber', 0x36241a),
    knifeHandleDeep: paint('timber', 0x241710),

    rosemaryStem: paint('timber', 0x5c4a32),
    rosemaryDeep: paint('plaster', 0x2b5932),
    rosemaryBright: paint('plaster', 0x47854b),

    shallotRoast: paint('plaster', 0x7d3b32),
    shallotGlaze: paint('plaster', 0xb56648),
  };

  // 1. Gilded Morningstar oval porcelain platter grounded flush at gy = 0
  buildGildedOvalPlatter(g, pal);

  // 2. Diamond-lattice puff-pastry Venison Wellington loaf & fanned slices
  buildVenisonWellingtonAndSlices(g, pal);

  // 3. Glossy ruby-burgundy red-wine reduction jus pool & drizzle
  buildRedWineJus(g, pal);

  // 4. Gilded carving knife, fresh rosemary sprigs & roasted pearl shallots
  buildGildedKnifeAndRosemary(g, pal);

  const handle = finish(id, g, { ...ctx, lodLevel, lod: lodLevel }, {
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
  min: Object.freeze({ x: -0.18, y: 0, z: -0.12 }),
  max: Object.freeze({ x: 0.18, y: 0.09, z: 0.12 }),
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
  name: '银托盘酥皮松露烤鹿排',
  nameEn: 'Silver-Platter Puff-Pastry Truffle Venison Wellington',
  lore: '晨星王国描金白瓷椭圆主菜盘上盛着金黄菱格酥皮惠灵顿鹿肉卷，切开端清晰露出粉红嫩鹿肉心、黑松露菌菇泥与酥皮层次，淋有红酒浓汁，旁配镀金餐刀与迷迭香。',
  category: 'small_prop',
  domain: 'culinary_tableware',
  craftTier: MASTER,
  tags: Object.freeze(['culinary', 'tableware', 'entree', 'wellington', 'venison', 'kingdom_morningstar', 'cultures']),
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
    sharedMaterialKeys: Object.freeze(['metallic_forged', 'baked_pastry', 'translucent_crystal', 'foliage_herb', 'matte_organic', 'glazed_ceramic', 'timber_walnut']),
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
