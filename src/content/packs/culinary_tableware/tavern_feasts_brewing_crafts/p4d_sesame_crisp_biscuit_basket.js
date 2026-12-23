/**
 * @file src/content/packs/culinary_tableware/tavern_feasts_brewing_crafts/p4d_sesame_crisp_biscuit_basket.js
 * Session 5 Phase 4 (Wave P4F29 / Seat neon03) standalone Culinary V3.2 module:
 * `c7_tav_sesame_crisp_biscuit_basket` (pack_c7_tavern_feasts_brewing_crafts).
 *
 * Sculpted Sesame Crisp Biscuit Basket (`芝麻酥饼竹篮` / `Sesame Crisp Biscuit Basket`):
 * - Round braided willow-and-bamboo bread basket grounded flush at y = 0 across
 *   both LOD0 and LOD1 (semantic culinary/tableware materials), lined with a red-checked folded linen
 *   napkin draping softly over the braided rim.
 * - Stacked flaky golden-brown baked sesame crisp flatbread biscuits heavily
 *   speckled with toasted white and black sesame seeds and subtle egg-wash
 *   pastry glaze sheen (semantic culinary/tableware materials + `translucent_crystal`).
 * - Paired beside the basket with a tiny glazed stoneware butter dish holding
 *   a block of whipped butter and a carved wooden butter spreader with a brass
 *   ferrule (`glazed_ceramic` + semantic culinary/tableware materials + `metallic_forged`, grounded at y = 0).
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { grid, paint, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c7_tav_sesame_crisp_biscuit_basket';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c7_tavern_feasts_brewing_crafts';
export const VOXEL_SIZE = 0.006;

const VS = VOXEL_SIZE;
const GRID_W = 62;
const GRID_H = 18;
const GRID_D = 46;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '芝麻酥饼竹篮',
  nameEn: 'Sesame Crisp Biscuit Basket',
  category: 'small_prop',
  subCategory: 'culinary_bakery',
  voxelSizeMeters: VOXEL_SIZE,
  thermal: Object.freeze({ state: 'warm', foodSurfaceY: 0.078 }),
  serving: Object.freeze({ portions: 4, style: 'braided_bread_basket' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['biscuit', 'sesame', 'basket', 'bakery', 'small_prop']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.36, 0.09, 0.27]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.36, 0.09, 0.27]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([]),
});

export const kineticParts = Object.freeze([]);

/**
 * Helper for red-and-cream gingham checked linen napkin color at (x, y, z).
 */
function ginghamColor(x, y, z, pal) {
  const gx = Math.floor(x / 2) & 1;
  const gz = Math.floor(z / 2) & 1;
  if (gx === 1 && gz === 1) return pal.napkinRed(x, y, z);
  if (gx === 1 || gz === 1) return pal.napkinRose(x, y, z);
  return pal.napkinCream(x, y, z);
}

/**
 * Sculpts the round braided willow-and-bamboo bread basket grounded strictly
 * flush at gy = 0..9, lined with a red-checked folded linen napkin.
 */
function buildBraidedBasketAndNapkin(g, pal, isLod1) {
  const cx = 21;
  const cz = 23;

  // 1. Braided willow-and-bamboo basket base & flared walls (gy = 0..8)
  for (let y = 0; y <= 8; y += 1) {
    const t = y / 8;
    const rOut = y === 0 ? 14.2 : (14.6 + t * 3.6);
    const rIn = y <= 1 ? 0 : (13.0 + t * 3.4);

    for (let dz = -19; dz <= 19; dz += 1) {
      for (let dx = -19; dx <= 19; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > rOut || r < rIn) continue;
        const gx = cx + dx;
        const gz = cz + dz;

        if (y === 8) {
          // Braided rim rope alternating bamboo and darker willow twists
          const ang = Math.atan2(dz, dx);
          const twist = Math.floor((ang + Math.PI) * 9) % 2 === 0;
          g.set(gx, y, gz, twist ? pal.willowDark(gx, y, gz) : pal.bambooLight(gx, y, gz), 'woven_wicker');
        } else if (y === 0) {
          g.set(gx, y, gz, pal.willowDeep(gx, y, gz), 'woven_wicker');
        } else {
          const ang = Math.atan2(dz, dx);
          const weave = (Math.floor((ang + Math.PI) * 6) + y) % 2 === 0;
          const col = weave ? pal.bambooLight(gx, y, gz) : pal.willowMid(gx, y, gz);
          g.set(gx, y, gz, col, 'matte_organic');
        }
      }
    }
  }

  // 2. Red-checked folded linen napkin lining the basket & draping over the rim
  for (let dz = -19; dz <= 19; dz += 1) {
    for (let dx = -19; dx <= 19; dx += 1) {
      const r = Math.hypot(dx, dz);
      const gx = cx + dx;
      const gz = cz + dz;

      // Inner napkin bed (gy = 2)
      if (r <= 13.0) {
        g.set(gx, 2, gz, ginghamColor(gx, 2, gz, pal), 'cloth_linen');
      }
      // Four folded diamond napkin corners draping softly over the braided rim (gy = 8..9)
      const cheb = Math.max(Math.abs(dx), Math.abs(dz));
      const manh = Math.abs(dx) + Math.abs(dz);
      if (r >= 14.5 && cheb <= 17 && manh >= 22 && manh <= 29) {
        const ny = r >= 17.2 ? 8 : 9;
        if (!isLod1 || ny === 9) {
          g.set(gx, ny, gz, ginghamColor(gx, ny, gz, pal), 'cloth_linen');
        }
      }
    }
  }
}

/**
 * Stamps one flaky golden-brown baked sesame crisp flatbread biscuit heavily
 * speckled with toasted white and black sesame seeds.
 */
function stampSesameBiscuit(g, bx, by, bz, rx, rz, tiltX, pal, isLod1) {
  const rxI = Math.ceil(rx);
  const rzI = Math.ceil(rz);
  for (let dz = -rzI; dz <= rzI; dz += 1) {
    for (let dx = -rxI; dx <= rxI; dx += 1) {
      const e = Math.hypot(dx / rx, dz / rz);
      if (e > 1.0) continue;
      const gx = bx + dx;
      const gz = bz + dz;
      const yOff = Math.round(dx * tiltX);
      const y0 = Math.max(3, by + yOff);

      // Three flaky golden pastry strata (y0 .. y0 + 2)
      g.set(gx, y0, gz, pal.biscuitBase(gx, y0, gz), 'baked_pastry');
      g.set(gx, y0 + 1, gz, e >= 0.80 ? pal.biscuitEdge(gx, y0 + 1, gz) : pal.biscuitFlake(gx, y0 + 1, gz), 'baked_pastry');

      // Blistered egg-washed top crust heavily speckled with white & black sesame seeds
      const yTop = y0 + 2;
      const hash = Math.abs(gx * 17 + gz * 13 + yTop * 7) % 11;
      if (e >= 0.84) {
        g.set(gx, yTop, gz, pal.biscuitEdge(gx, yTop, gz), 'baked_pastry');
      } else if (hash === 0 || hash === 3) {
        g.set(gx, yTop, gz, pal.sesameWhite(gx, yTop, gz), 'baked_pastry');
      } else if (hash === 1 || (!isLod1 && hash === 6)) {
        g.set(gx, yTop, gz, pal.sesameBlack(gx, yTop, gz), 'baked_pastry');
      } else if (hash === 2 || hash === 5) {
        g.set(gx, yTop, gz, pal.eggWashSheen(gx, yTop, gz), 'translucent_crystal');
      } else {
        g.set(gx, yTop, gz, pal.biscuitGold(gx, yTop, gz), 'baked_pastry');
      }
    }
  }
}

/**
 * Arranges stacked and fanned flaky sesame crisp biscuits inside the basket.
 */
function buildSesameBiscuitStacks(g, pal, isLod1) {
  const cx = 21;
  const cz = 23;

  // Lower resting layer of biscuits (gy = 3..6)
  stampSesameBiscuit(g, cx - 5, 3, cz - 4, 6.2, 5.2, 0.08, pal, isLod1);
  stampSesameBiscuit(g, cx + 5, 3, cz + 3, 6.2, 5.2, -0.08, pal, isLod1);
  stampSesameBiscuit(g, cx - 4, 4, cz + 5, 6.0, 5.0, 0.06, pal, isLod1);

  // Mid overlapping layer (gy = 6..9)
  stampSesameBiscuit(g, cx + 4, 6, cz - 3, 6.2, 5.2, -0.10, pal, isLod1);
  stampSesameBiscuit(g, cx - 3, 7, cz + 0, 6.2, 5.2, 0.12, pal, isLod1);

  // Crowning tilted showcase biscuit at top (gy = 10..13)
  stampSesameBiscuit(g, cx + 1, 10, cz + 1, 6.0, 5.0, -0.14, pal, isLod1);
}

/**
 * Sculpts the tiny glazed stoneware butter dish grounded strictly flush at
 * gy = 0 beside the basket, holding a sculpted butter block and a carved
 * wooden butter spreader with a brass ferrule.
 */
function buildButterDishAndSpreader(g, pal, isLod1) {
  const bx = 50;
  const bz = 24;

  // 1. Small oval-rectangular glazed stoneware butter dish (gy = 0..3)
  for (let dz = -7; dz <= 7; dz += 1) {
    for (let dx = -8; dx <= 8; dx += 1) {
      // Rounded corners
      if (Math.abs(dx) >= 7 && Math.abs(dz) >= 6) continue;
      const gx = bx + dx;
      const gz = bz + dz;
      const isOuter = Math.abs(dx) >= 7 || Math.abs(dz) >= 6;

      if (!isOuter) {
        g.set(gx, 0, gz, pal.dishFoot(gx, 0, gz), 'glazed_ceramic');
        g.set(gx, 1, gz, pal.dishMain(gx, 1, gz), 'glazed_ceramic');
      }
      if (isOuter) {
        g.set(gx, 1, gz, pal.dishMain(gx, 1, gz), 'glazed_ceramic');
        g.set(gx, 2, gz, pal.dishRim(gx, 2, gz), 'glazed_ceramic');
        if (!isLod1) {
          g.set(gx, 3, gz, pal.dishRim(gx, 3, gz), 'glazed_ceramic');
        }
      }
    }
  }

  // 2. Sculpted block of golden-ivory whipped tavern butter (gy = 2..5)
  for (let y = 2; y <= 5; y += 1) {
    for (let dz = -3; dz <= 3; dz += 1) {
      for (let dx = -4; dx <= 4; dx += 1) {
        // Gentle scooped hollow on the +X/+Z corner where butter was spread
        if (y === 5 && dx >= 2 && dz >= 1) continue;
        const gx = bx + dx;
        const gz = bz + dz;
        const col = y === 5 ? pal.butterBright(gx, y, gz) : pal.butterWarm(gx, y, gz);
        g.set(gx, y, gz, col, 'matte_organic');
      }
    }
  }

  // 3. Carved wooden butter spreader resting neatly along the front rim (z = 32..33, grounded gy = 0..1)
  const sz = 33;
  // Warm walnut handle (x = 42..50, gy = 0..1)
  for (let x = 42; x <= 50; x += 1) {
    g.set(x, 0, sz, pal.spreaderHandle(x, 0, sz), 'timber_oak');
    g.set(x, 1, sz, pal.spreaderHandle(x, 1, sz), 'timber_oak');
  }
  // Small forged brass ferrule collar (x = 51..52)
  for (let x = 51; x <= 52; x += 1) {
    g.set(x, 0, sz, pal.brassMid(x, 0, sz), 'metallic_forged');
    g.set(x, 1, sz, pal.brassBright(x, 1, sz), 'metallic_forged');
  }
  // Pale carved boxwood spreader paddle blade with tiny dab of butter at tip (x = 53..59)
  for (let x = 53; x <= 59; x += 1) {
    const zSpan = x >= 55 && x <= 58 ? 1 : 0;
    for (let dz = 0; dz <= zSpan; dz += 1) {
      const isButterDab = x >= 57 && dz === 0;
      g.set(x, 0, sz + dz, pal.spreaderBlade(x, 0, sz + dz), 'metallic_forged');
      if (isButterDab) {
        g.set(x, 1, sz + dz, pal.butterBright(x, 1, sz + dz), 'matte_organic');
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
    willowDeep: paint('timber', 0x6e4a24),
    willowDark: paint('timber', 0x875c2e),
    willowMid: paint('timber', 0xa6763c),
    bambooLight: paint('timber', 0xd1a962),

    napkinCream: paint('silk', 0xf5efe0),
    napkinRose: paint('silk', 0xde8c8c),
    napkinRed: paint('silk', 0xb82e2e),

    biscuitBase: paint('plaster', 0x9e6024),
    biscuitEdge: paint('plaster', 0xb36f28),
    biscuitFlake: paint('plaster', 0xe6c88a),
    biscuitGold: paint('plaster', 0xd6963e),
    eggWashSheen: paint('glaze', 0xe8ab48),
    sesameWhite: paint('plaster', 0xfaf2dc),
    sesameBlack: paint('plaster', 0x262321),

    dishFoot: paint('glaze', 0xd4cdc0),
    dishMain: paint('glaze', 0xf0ebe0),
    dishRim: paint('glaze', 0x4b6e94),

    butterWarm: paint('plaster', 0xf5e296),
    butterBright: paint('plaster', 0xfcf2c5),

    spreaderHandle: paint('timber', 0x5c361d),
    spreaderBlade: paint('timber', 0xd9be8a),
    brassMid: paint('metal', 0xc49533),
    brassBright: paint('metal', 0xf0d473),
  };

  // 1. Round braided willow-and-bamboo bread basket with red-checked linen napkin (gy = 0..9)
  buildBraidedBasketAndNapkin(g, pal, isLod1);

  // 2. Stacked flaky golden-brown sesame crisp biscuits
  buildSesameBiscuitStacks(g, pal, isLod1);

  // 3. Tiny stoneware butter dish with butter block & wooden spreader beside it
  buildButterDishAndSpreader(g, pal, isLod1);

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
  min: Object.freeze({ x: -0.186, y: 0, z: -0.138 }),
  max: Object.freeze({ x: 0.186, y: 0.084, z: 0.138 }),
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
  name: '芝麻酥饼竹篮',
  nameEn: 'Sesame Crisp Biscuit Basket',
  lore: '圆润编织柳竹面包篮内衬红白格纹折叠亚麻巾，层叠码放撒满黑白熟芝麻的金黄起酥烤饼，旁配一碟蓝边釉面陶黄油碟与带铜箍的木质黄油抹刀。',
  category: 'small_prop',
  domain: 'culinary_tableware',
  craftTier: MASTER,
  tags: Object.freeze(['culinary', 'tableware', 'biscuit', 'sesame', 'basket', 'tavern_feast']),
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
    sharedMaterialKeys: Object.freeze(['woven_wicker', 'matte_organic', 'cloth_linen', 'baked_pastry', 'translucent_crystal', 'glazed_ceramic', 'timber_oak', 'metallic_forged']),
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
