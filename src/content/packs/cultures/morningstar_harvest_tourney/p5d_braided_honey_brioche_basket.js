/**
 * @file src/content/packs/cultures/morningstar_harvest_tourney/p5d_braided_honey_brioche_basket.js
 * Session 5 Phase 5 (Wave P5F08 / Seat neon03) standalone Culinary V3.2 module:
 * `c4_ms_dish_braided_honey_brioche_basket` (pack_c4_culture_morningstar_harvest_tourney).
 *
 * Sculpted Wicker-Basket Golden-Ear Braided Honey Brioche
 * (`柳编布篮金穗蜂蜜辫子面包` / `Wicker-Basket Golden-Ear Braided Honey Brioche`):
 * - Oval woven willow-wicker bread basket with braided rim and twin brass rim
 *   clasps grounded flush at y = 0 across both LOD0 and LOD1 (semantic culinary/tableware materials +
 *   `metallic_forged`).
 * - Static sculpted folded crisp white linen napkin with harvest-gold border
 *   stitch lining the basket and draping neatly over the rim (semantic culinary/tableware materials).
 * - Three-strand braided golden-ear honey brioche loaf with distinct plaited
 *   strands, glossy brushed honey glaze, pearl-sugar sprinkles, and toasted
 *   crevices (semantic culinary/tableware materials + `glazed_ceramic` + `translucent_crystal`).
 * - Accompanied beside the basket by a small stoneware honey jar with wooden
 *   dipper and translucent golden honey, plus a miniature butter dish with a
 *   forged-silver butter knife (`glazed_ceramic` + `translucent_crystal` +
 *   `metallic_forged`).
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { grid, paint, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c4_ms_dish_braided_honey_brioche_basket';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c4_culture_morningstar_harvest_tourney';
export const VOXEL_SIZE = 0.006;

const VS = VOXEL_SIZE;
const GRID_W = 64;
const GRID_H = 22;
const GRID_D = 46;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '柳编布篮金穗蜂蜜辫子面包',
  nameEn: 'Wicker-Basket Golden-Ear Braided Honey Brioche',
  category: 'small_prop',
  subCategory: 'culinary_bakery',
  voxelSizeMeters: VOXEL_SIZE,
  thermal: Object.freeze({ state: 'warm', foodSurfaceY: 0.078 }),
  serving: Object.freeze({ portions: 2, style: 'harvest_wicker_bread_basket' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['bakery', 'brioche', 'honey', 'wicker_basket', 'morningstar_harvest', 'small_prop']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.35, 0.10, 0.24]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.35, 0.10, 0.24]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'butter_spreader_knife',
    mode: 'actuator',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([0.114, 0.012, 0.066]),
    minOffsetMeters: 0,
    maxOffsetMeters: 0.036,
    description: 'Forged-silver butter spreader knife resting beside the miniature butter dish',
  }),
]);

/**
 * Sculpts the oval woven willow-wicker bread basket grounded strictly flush
 * at gy = 0..9, plus its static folded white linen napkin liner (semantic culinary/tableware materials).
 */
function buildWickerBasketAndLinen(g, pal) {
  const cx = 25;
  const cz = 22;

  // 1. Oval woven willow-wicker basket (gy = 0..9)
  for (let y = 0; y <= 9; y += 1) {
    const t = y / 9;
    const rxOut = 16.5 + t * 3.4;
    const rzOut = 11.2 + t * 2.8;
    const rxIn = y <= 1 ? 0 : (rxOut - 1.8);
    const rzIn = y <= 1 ? 0 : (rzOut - 1.8);

    for (let z = 6; z <= 38; z += 1) {
      for (let x = 4; x <= 46; x += 1) {
        const nx = (x - cx) / rxOut;
        const nz = (z - cz) / rzOut;
        const eOut = Math.hypot(nx, nz);
        if (eOut > 1.0) continue;

        const eIn = y <= 1 ? 2.0 : Math.hypot((x - cx) / rxIn, (z - cz) / rzIn);
        if (y <= 1 || eIn >= 1.0) {
          const ang = Math.atan2(nz, nx);
          const ribIdx = Math.floor((ang + Math.PI) * 9);
          const isWeaveOver = ((ribIdx + y) & 1) === 0;
          const isBraidedRim = y >= 8;
          const isBrassClasp = y >= 7 && y <= 8 && Math.abs(nz) < 0.16 && eOut >= 0.92;

          if (isBrassClasp) {
            g.set(x, y, z, pal.brassClasp(x, y, z), 'metallic_forged');
          } else if (isBraidedRim) {
            const twist = ((x + z + y) & 1) === 0;
            g.set(x, y, z, twist ? pal.wickerRim(x, y, z) : pal.wickerWarm(x, y, z), 'woven_wicker');
          } else if (y === 0) {
            g.set(x, y, z, pal.wickerDeep(x, y, z), 'woven_wicker');
          } else {
            const col = isWeaveOver ? pal.wickerLight(x, y, z) : pal.wickerWarm(x, y, z);
            g.set(x, y, z, col, 'matte_organic');
          }
        }
      }
    }
  }

  // 2. Static folded crisp white linen napkin lining the basket & draping over the rim (gy = 2..10)
  for (let y = 2; y <= 9; y += 1) {
    const t = y / 9;
    const rxLinen = 14.5 + t * 3.1;
    const rzLinen = 9.3 + t * 2.5;
    for (let z = 9; z <= 35; z += 1) {
      for (let x = 7; x <= 43; x += 1) {
        const e = Math.hypot((x - cx) / rxLinen, (z - cz) / rzLinen);
        if (e > 1.0) continue;
        if (y === 2 || e >= 0.84) {
          const fold = ((x + z) % 5 === 0);
          g.set(x, y, z, fold ? pal.linenShadow(x, y, z) : pal.linenWhite(x, y, z), 'cloth_linen');
        }
      }
    }
  }

  // Four folded triangular linen napkin overhangs draping gently over the wicker rim (gy = 6..10)
  const flaps = [
    { fx: cx, fz: cz - 14, dxMax: 7, dzDir: -1 },
    { fx: cx, fz: cz + 14, dxMax: 7, dzDir: 1 },
    { fx: cx - 19, fz: cz, dxMax: 3, dzDir: 0, sideX: -1 },
    { fx: cx + 19, fz: cz, dxMax: 3, dzDir: 0, sideX: 1 },
  ];
  for (const fl of flaps) {
    if (fl.dzDir !== 0) {
      for (let dx = -fl.dxMax; dx <= fl.dxMax; dx += 1) {
        const drop = Math.max(0, 3 - Math.floor(Math.abs(dx) * 0.45));
        const gx = fl.fx + dx;
        const rimZ = fl.fz;
        g.set(gx, 10, rimZ - fl.dzDir, pal.linenWhite(gx, 10, rimZ - fl.dzDir), 'cloth_linen');
        g.set(gx, 10, rimZ, pal.linenCream(gx, 10, rimZ), 'cloth_linen');
        for (let dy = 0; dy <= drop; dy += 1) {
          const gy = 9 - dy;
          const gz = rimZ + fl.dzDir;
          const isGoldBorder = dy === drop;
          g.set(gx, gy, gz, isGoldBorder ? pal.linenGoldTrim(gx, gy, gz) : pal.linenWhite(gx, gy, gz), 'cloth_linen');
        }
      }
    } else {
      for (let dz = -5; dz <= 5; dz += 1) {
        const drop = Math.max(0, 2 - Math.floor(Math.abs(dz) * 0.45));
        const gz = fl.fz + dz;
        const rimX = fl.fx;
        g.set(rimX - fl.sideX, 10, gz, pal.linenWhite(rimX - fl.sideX, 10, gz), 'cloth_linen');
        g.set(rimX, 10, gz, pal.linenCream(rimX, 10, gz), 'cloth_linen');
        for (let dy = 0; dy <= drop; dy += 1) {
          const gy = 9 - dy;
          const gx = rimX + fl.sideX;
          const isGoldBorder = dy === drop;
          g.set(gx, gy, gz, isGoldBorder ? pal.linenGoldTrim(gx, gy, gz) : pal.linenWhite(gx, gy, gz), 'cloth_linen');
        }
      }
    }
  }
}

/**
 * Sculpts the three-strand braided golden-ear honey brioche loaf nestled
 * inside the linen-lined wicker basket, brushed with glossy wildflower honey
 * glaze and dusted with pearl sugar & toasted almond flakes.
 */
function buildBraidedHoneyBrioche(g, pal) {
  const cx = 25;
  const cz = 22;
  const xStart = 11;
  const xEnd = 39;
  const halfLen = (xEnd - xStart) / 2;

  // Three intertwined braided dough strands (phase = 0, 2pi/3, 4pi/3)
  for (let x = xStart; x <= xEnd; x += 1) {
    const nx = (x - cx) / halfLen; // -1 .. +1
    const taper = Math.pow(Math.max(0.18, 1 - nx * nx * 0.78), 0.55);
    const freq = (x - xStart) * 0.36;

    // Precompute the 3 strand centers (y, z) at slice x
    const strands = [0, 1, 2].map((s) => {
      const ph = freq + s * ((Math.PI * 2) / 3);
      return {
        sy: 7.4 + Math.sin(ph) * 2.1 * taper + (1 - Math.abs(nx) * 0.35) * 2.2,
        sz: cz + Math.cos(ph) * 4.4 * taper,
        r: 3.35 * taper + 0.65,
      };
    });

    for (let y = 3; y <= 15; y += 1) {
      for (let z = 12; z <= 32; z += 1) {
        let minNormD = 99;
        let secondMinNormD = 99;
        for (const st of strands) {
          const d = Math.hypot((y - st.sy) / (st.r * 0.92), (z - st.sz) / (st.r * 1.05));
          if (d < minNormD) {
            secondMinNormD = minNormD;
            minNormD = d;
          } else if (d < secondMinNormD) {
            secondMinNormD = d;
          }
        }
        if (minNormD > 1.0) continue;

        // Crevice groove where two braided strands tuck against each other
        const isCrevice = (secondMinNormD - minNormD) < 0.14 && minNormD > 0.55;
        const isTopCrest = y >= 11 && minNormD >= 0.72;
        const isHoneyGlaze = isTopCrest && ((x * 3 + z * 5) % 3 !== 0);
        const isPearlSugar = y >= 12 && minNormD >= 0.78 && ((x * 11 + z * 17) % 13 === 0);
        const isHoneyDrop = y >= 11 && !isPearlSugar && ((x * 7 + z * 13) % 19 === 0);

        if (isPearlSugar) {
          g.set(x, y, z, pal.pearlSugar(x, y, z), 'baked_pastry');
        } else if (isHoneyDrop) {
          g.set(x, y, z, pal.honeyTranslucent(x, y, z), 'translucent_crystal');
        } else if (isHoneyGlaze) {
          g.set(x, y, z, pal.briocheHoneyGlaze(x, y, z), 'glazed_ceramic');
        } else if (isCrevice) {
          g.set(x, y, z, pal.briocheCrevice(x, y, z), 'baked_pastry');
        } else {
          const col = y >= 10 ? pal.briocheGold(x, y, z) : pal.briocheCrustWarm(x, y, z);
          g.set(x, y, z, col, 'matte_organic');
        }
      }
    }
  }
}

/**
 * Sculpts the companion stoneware honey pot with wooden dipper and translucent
 * wildflower honey, plus the miniature butter dish and forged-silver butter
 * spreader knife grounded flush at gy = 0 beside the basket.
 */
function buildHoneyPotAndButterKnife(g, pal) {
  // 1. Small cream-and-gold stoneware honey pot (hx = 52, hz = 16, gy = 0..7)
  const hx = 52;
  const hz = 16;
  for (let y = 0; y <= 7; y += 1) {
    const rOut = y === 0 ? 4.2 : (y <= 4 ? 5.1 : (y === 5 ? 4.6 : 4.2));
    const rIn = y <= 1 ? 0 : 3.2;
    for (let dz = -6; dz <= 6; dz += 1) {
      for (let dx = -6; dx <= 6; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > rOut) continue;
        const gx = hx + dx;
        const gz = hz + dz;
        if (r >= rIn) {
          const isStripe = y === 3 || y === 6;
          g.set(gx, y, gz, isStripe ? pal.potGoldBand(gx, y, gz) : pal.potCream(gx, y, gz), 'glazed_ceramic');
        } else if (y >= 2 && y <= 6) {
          const col = y === 6 ? pal.honeyTranslucent(gx, y, gz) : pal.honeyDeepAmber(gx, y, gz);
          g.set(gx, y, gz, col, 'translucent_crystal');
        }
      }
    }
  }

  // Carved wooden honey dipper sticking obliquely out of the honey pot (gy = 6..12)
  for (let step = 0; step <= 6; step += 1) {
    const dx = Math.round(step * 0.45);
    const dz = Math.round(-step * 0.3);
    const gx = hx + dx;
    const gy = 6 + step;
    const gz = hz + dz;
    g.set(gx, gy, gz, pal.dipperWood(gx, gy, gz), 'timber_oak');
    if (step === 0 || step === 1) {
      g.set(gx + 1, gy, gz, pal.honeyTranslucent(gx + 1, gy, gz), 'translucent_crystal');
    }
  }

  // 2. Miniature porcelain butter dish with curled butter pat (bx = 52, bz = 30, gy = 0..4)
  const bx = 52;
  const bz = 30;
  for (let dz = -5; dz <= 5; dz += 1) {
    for (let dx = -5; dx <= 5; dx += 1) {
      const r = Math.hypot(dx, dz);
      if (r > 5.0) continue;
      const gx = bx + dx;
      const gz = bz + dz;
      if (r <= 4.1) {
        g.set(gx, 0, gz, pal.potCream(gx, 0, gz), 'glazed_ceramic');
      }
      g.set(gx, 1, gz, r >= 4.2 ? pal.potGoldBand(gx, 1, gz) : pal.potCream(gx, 1, gz), 'glazed_ceramic');
    }
  }
  // Pale-gold whipped harvest butter pat (gy = 2..4)
  for (let dy = 0; dy <= 2; dy += 1) {
    const rLim = dy === 2 ? 1.5 : 2.6;
    for (let dz = -3; dz <= 3; dz += 1) {
      for (let dx = -3; dx <= 3; dx += 1) {
        if (Math.hypot(dx, dz) > rLim) continue;
        const gx = bx + dx;
        const gy = 2 + dy;
        const gz = bz + dz;
        g.set(gx, gy, gz, dy === 2 ? pal.butterBright(gx, gy, gz) : pal.butterCream(gx, gy, gz), 'matte_organic');
      }
    }
  }

  // 3. Forged-silver & wood-handled butter spreader knife resting beside the butter dish (x = 46..58, z = 37..38, gy = 0..1)
  for (let x = 46; x <= 58; x += 1) {
    if (x <= 51) {
      const isBolster = x === 51;
      g.set(x, 0, 37, isBolster ? pal.brassClasp(x, 0, 37) : pal.dipperWood(x, 0, 37), isBolster ? 'metallic_forged' : 'timber_oak');
      g.set(x, 1, 37, isBolster ? pal.brassClasp(x, 1, 37) : pal.dipperWood(x, 1, 37), isBolster ? 'metallic_forged' : 'timber_oak');
    } else {
      g.set(x, 0, 37, pal.silverBlade(x, 0, 37), 'metallic_forged');
      if (x <= 57) {
        g.set(x, 0, 38, pal.silverBlade(x, 0, 38), 'metallic_forged');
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
    wickerDeep: paint('timber', 0x6e4a24),
    wickerWarm: paint('timber', 0x996b36),
    wickerLight: paint('timber', 0xc29252),
    wickerRim: paint('timber', 0xb38144),

    linenWhite: paint('silk', 0xf7f4ec),
    linenCream: paint('silk', 0xebe5d5),
    linenShadow: paint('silk', 0xd9d1be),
    linenGoldTrim: paint('silk', 0xd6a642),

    briocheCrevice: paint('plaster', 0x8f4e18),
    briocheCrustWarm: paint('plaster', 0xc97c28),
    briocheGold: paint('plaster', 0xe69f37),
    briocheHoneyGlaze: paint('glaze', 0xd47d1c),
    pearlSugar: paint('plaster', 0xfcfaf2),

    honeyDeepAmber: paint('glaze', 0xb8660e),
    honeyTranslucent: paint('glaze', 0xf0a626),

    potCream: paint('glaze', 0xf2ead8),
    potGoldBand: paint('glaze', 0xc99636),

    butterCream: paint('plaster', 0xf5df93),
    butterBright: paint('plaster', 0xfcf0ba),

    dipperWood: paint('timber', 0x825832),
    brassClasp: paint('metal', 0xd4a43c),
    silverBlade: paint('metal', 0xdce3eb),
  };

  // 1. Woven oval wicker basket & static folded white linen napkin liner grounded at gy = 0
  buildWickerBasketAndLinen(g, pal);

  // 2. Three-strand braided golden-ear honey brioche with honey glaze & pearl sugar
  buildBraidedHoneyBrioche(g, pal);

  // 3. Companion stoneware honey pot with dipper, miniature butter dish & silver butter knife
  buildHoneyPotAndButterKnife(g, pal);

  const handle = finish(id, g, { ...ctx, lodLevel, lod: lodLevel }, {
    spec,
    atomicSpec,
    groundOffsetY: 0,
    kineticParts,
  });
  handle.spec = spec;
  handle.atomicSpec = atomicSpec;
  handle.furnishingMeta = furnishingMeta;
  handle.groundOffsetY = 0;
  handle.lodLevel = lodLevel;
  handle.kineticParts = kineticParts;
  return handle;
}

export function buildVisual(ctx = {}) {
  return build(ASSET_ID, ctx);
}

export function createInstance(ctx = {}) {
  return buildVisual(ctx);
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.168, y: 0, z: -0.108 }),
  max: Object.freeze({ x: 0.168, y: 0.096, z: 0.108 }),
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
  name: '柳编布篮金穗蜂蜜辫子面包',
  nameEn: 'Wicker-Basket Golden-Ear Braided Honey Brioche',
  lore: '椭圆柳编篮内衬折边洁白金丝边亚麻餐布，盛放焦脆金黄的三股辫子蜂蜜甜面包，表面刷有百花蜜釉并撒珍珠糖粒，旁配小蜜罐、木蜜棒、黄油碟与锻银黄油刀。',
  category: 'small_prop',
  domain: 'culinary_tableware',
  craftTier: MASTER,
  tags: Object.freeze(['culinary', 'tableware', 'bakery', 'brioche', 'honey', 'wicker_basket', 'morningstar_harvest', 'cultures']),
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
    sharedMaterialKeys: Object.freeze(['metallic_forged', 'woven_wicker', 'matte_organic', 'cloth_linen', 'baked_pastry', 'translucent_crystal', 'glazed_ceramic', 'timber_oak']),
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
