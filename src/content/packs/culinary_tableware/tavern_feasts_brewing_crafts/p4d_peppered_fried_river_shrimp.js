/**
 * @file src/content/packs/culinary_tableware/tavern_feasts_brewing_crafts/p4d_peppered_fried_river_shrimp.js
 * Session 5 Phase 4 (Wave P4F28 / Seat neon03) standalone Culinary V3.2 module:
 * `c7_tav_peppered_fried_river_shrimp` (pack_c7_tavern_feasts_brewing_crafts).
 *
 * Sculpted Peppered Fried River Shrimp (`椒盐酥炸河虾` / `Peppered Fried River Shrimp`):
 * - Glazed stoneware saucer grounded flush at y = 0 across both LOD0 and LOD1
 *   (`glazed_ceramic`), cradling a shallow woven bamboo snack basket lined with
 *   crinkled oil-blotting parchment (semantic culinary/tableware materials).
 * - Heaped mound of crispy curled coral-gold fried river shrimp (semantic culinary/tableware materials +
 *   `translucent_crystal` crisp-fried shell sheen) flecked with cracked black
 *   pepper, diced red chilies, emerald green scallion bits, and a fresh lime wedge.
 * - Paired beside the saucer with a tiny glazed ceramic dish holding a peaked
 *   mound of spiced pepper-salt (`glazed_ceramic` + semantic culinary/tableware materials, grounded at y = 0).
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { grid, paint, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c7_tav_peppered_fried_river_shrimp';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c7_tavern_feasts_brewing_crafts';
export const VOXEL_SIZE = 0.006;

const VS = VOXEL_SIZE;
const GRID_W = 62;
const GRID_H = 18;
const GRID_D = 46;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '椒盐酥炸河虾',
  nameEn: 'Peppered Fried River Shrimp',
  category: 'small_prop',
  subCategory: 'culinary_snack',
  voxelSizeMeters: VOXEL_SIZE,
  thermal: Object.freeze({ state: 'hot', foodSurfaceY: 0.072 }),
  serving: Object.freeze({ portions: 2, style: 'woven_bamboo_basket' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['shrimp', 'fried', 'basket', 'tavern_snack', 'small_prop']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.37, 0.09, 0.27]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.37, 0.09, 0.27]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([]),
});

export const kineticParts = Object.freeze([]);

/**
 * Sculpts the stoneware under-saucer grounded strictly flush at gy = 0
 * (`glazed_ceramic`).
 */
function buildStonewareSaucer(g, pal) {
  const cx = 23;
  const cz = 23;
  for (let z = 3; z <= 43; z += 1) {
    for (let x = 3; x <= 43; x += 1) {
      const r = Math.hypot(x - cx, z - cz);
      if (r <= 14.5) {
        g.set(x, 0, z, pal.stoneFoot(x, 0, z), 'glazed_ceramic');
      }
      if (r <= 17.6) {
        g.set(x, 1, z, pal.stoneMain(x, 1, z), 'glazed_ceramic');
      }
      if (r >= 16.0 && r <= 19.0) {
        g.set(x, 2, z, pal.stoneMain(x, 2, z), 'glazed_ceramic');
      }
      if (r >= 17.5 && r <= 19.6) {
        g.set(x, 3, z, r >= 18.8 ? pal.stoneRim(x, 3, z) : pal.stoneBright(x, 3, z), 'glazed_ceramic');
      }
    }
  }
}

/**
 * Sculpts the shallow woven bamboo snack basket lined with crinkled
 * oil-blotting parchment peeking over the rim (semantic culinary/tableware materials).
 */
function buildBambooBasketAndParchment(g, pal, isLod1) {
  const cx = 23;
  const cz = 23;

  // 1. Woven bamboo basket base & flared woven walls (gy = 2..8)
  for (let y = 2; y <= 8; y += 1) {
    const t = (y - 2) / 6;
    const rOut = 14.2 + t * 2.8;
    const rIn = y === 2 ? 0 : (12.8 + t * 2.6);

    for (let dz = -18; dz <= 18; dz += 1) {
      for (let dx = -18; dx <= 18; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > rOut || r < rIn) continue;
        const gx = cx + dx;
        const gz = cz + dz;

        if (y === 8) {
          g.set(gx, y, gz, pal.bambooRim(gx, y, gz), 'woven_wicker');
        } else {
          const ang = Math.atan2(dz, dx);
          const weave = (Math.floor((ang + Math.PI) * 5) + y) % 2 === 0;
          const col = weave ? pal.bambooLight(gx, y, gz) : pal.bambooDark(gx, y, gz);
          g.set(gx, y, gz, col, 'matte_organic');
        }
      }
    }
  }

  // 2. Crinkled oil-blotting parchment liner with 4 square corners draping over rim
  for (let dz = -16; dz <= 16; dz += 1) {
    for (let dx = -16; dx <= 16; dx += 1) {
      const r = Math.hypot(dx, dz);
      const gx = cx + dx;
      const gz = cz + dz;
      // Inner liner floor (gy = 3)
      if (r <= 12.6) {
        g.set(gx, 3, gz, pal.parchment(gx, 3, gz), 'parchment_aged');
      }
      // Four triangular folded parchment corners peeking over the basket rim (gy = 6..9)
      const cheb = Math.max(Math.abs(dx), Math.abs(dz));
      const manh = Math.abs(dx) + Math.abs(dz);
      if (r >= 13.0 && cheb <= 15 && manh >= 21 && manh <= 27) {
        const py = r >= 15.2 ? 9 : 8;
        if (!isLod1 || py === 8) {
          g.set(gx, py, gz, pal.parchmentBright(gx, py, gz), 'parchment_aged');
        }
      }
    }
  }
}

/**
 * Stamps one crispy curled C-shaped coral-gold fried river shrimp with crisp
 * sheen highlights and fanned tail.
 */
function stampCurledShrimp(g, sx, sy, sz, angle, pal, isLod1) {
  const steps = 9;
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const a = angle + t * 2.55;
    const radArc = 2.6;
    const px = Math.round(sx + Math.cos(a) * radArc);
    const pz = Math.round(sz + Math.sin(a) * radArc);
    const py = Math.round(sy + Math.sin(t * Math.PI) * 1.1);
    const isTail = i >= steps - 1;
    const isSheen = !isTail && (i % 3 === 1);

    if (isSheen) {
      g.set(px, py, pz, pal.shrimpSheen(px, py, pz), 'translucent_crystal');
    } else {
      const col = isTail ? pal.shrimpTail(px, py, pz) : (i % 2 === 0 ? pal.shrimpCoral(px, py, pz) : pal.shrimpGold(px, py, pz));
      g.set(px, py, pz, col, 'matte_organic');
    }

    // Plump mid-body voxel thickness
    if (i >= 1 && i <= steps - 2) {
      g.set(px, py + 1, pz, isSheen ? pal.shrimpSheen(px, py + 1, pz) : pal.shrimpCoral(px, py + 1, pz), isSheen ? 'translucent_crystal' : 'matte_organic');
    }
    // Tiny dark eye dot at shrimp head (LOD0)
    if (!isLod1 && i === 0) {
      g.set(px, py + 1, pz, pal.pepperBlack(px, py + 1, pz), 'matte_organic');
    }
  }
}

/**
 * Heaps the crispy coral-gold fried river shrimp mound inside the bamboo
 * basket, topped with curled individual shrimp, cracked black pepper, diced
 * red chilies, emerald scallion bits, and a fresh lime wedge.
 */
function buildFriedShrimpMound(g, pal, isLod1) {
  const cx = 23;
  const cz = 23;

  // 1. Heaped golden-coral fried shrimp mound core (gy = 4..9)
  for (let dz = -12; dz <= 12; dz += 1) {
    for (let dx = -12; dx <= 12; dx += 1) {
      const r = Math.hypot(dx, dz);
      if (r > 12.2) continue;
      const dome = Math.max(0, 1 - (r / 12.6) * (r / 12.6));
      const bump = ((dx * 7 + dz * 5) % 3 === 0) ? 1 : 0;
      const topY = Math.min(9, Math.round(5.2 + dome * 3.4) + (r < 9.5 ? bump : 0));
      const gx = cx + dx;
      const gz = cz + dz;

      for (let y = 4; y <= topY; y += 1) {
        const isTop = y === topY;
        const hash = Math.abs(gx * 13 + y * 7 + gz * 17) % 19;
        if (isTop && hash === 0) {
          g.set(gx, y, gz, pal.pepperBlack(gx, y, gz), 'matte_organic');
        } else if (isTop && hash === 1) {
          g.set(gx, y, gz, pal.chiliRed(gx, y, gz), 'glazed_ceramic');
        } else if (isTop && hash === 2) {
          g.set(gx, y, gz, pal.scallionBright(gx, y, gz), 'foliage_herb');
        } else if (isTop && hash <= 5) {
          g.set(gx, y, gz, pal.shrimpSheen(gx, y, gz), 'translucent_crystal');
        } else {
          const col = (gx + y + gz) % 2 === 0 ? pal.shrimpCoral(gx, y, gz) : pal.shrimpGold(gx, y, gz);
          g.set(gx, y, gz, col, 'matte_organic');
        }
      }
    }
  }

  // 2. Sculpted curled individual river shrimp crowning the mound (gy = 8..12)
  const shrimpRing = [
    { ox: -4, oz: -4, y: 9, a: 0.3 },
    { ox: 4, oz: -4, y: 9, a: 1.4 },
    { ox: -5, oz: 2, y: 9, a: 2.5 },
    { ox: 5, oz: 3, y: 9, a: 3.8 },
    { ox: 0, oz: -6, y: 8, a: 0.9 },
    { ox: 1, oz: 6, y: 8, a: 4.5 },
    { ox: -2, oz: -1, y: 10, a: 1.9 },
    { ox: 2, oz: 0, y: 10, a: 5.1 },
    { ox: 0, oz: 2, y: 10, a: 3.1 },
  ];
  for (const sh of shrimpRing) {
    stampCurledShrimp(g, cx + sh.ox, sh.y, cz + sh.oz, sh.a, pal, isLod1);
  }

  // 3. Fresh lime wedge perched neatly on the front-left rim of the mound (gy = 7..11)
  const lx = cx - 7;
  const lz = cz + 6;
  for (let dz = -2; dz <= 2; dz += 1) {
    for (let dx = -3; dx <= 3; dx += 1) {
      const d = Math.hypot(dx / 3.2, dz / 2.2);
      if (d > 1.0) continue;
      const gx = lx + dx;
      const gz = lz + dz;
      const isRind = dz >= 1 || Math.abs(dx) >= 3;
      g.set(gx, 8, gz, pal.limeRind(gx, 8, gz), 'matte_organic');
      g.set(gx, 9, gz, isRind ? pal.limeRind(gx, 9, gz) : pal.limePulp(gx, 9, gz), isRind ? 'matte_organic' : 'translucent_crystal');
      if (d <= 0.72) {
        g.set(gx, 10, gz, pal.limePulp(gx, 10, gz), 'translucent_crystal');
      }
    }
  }
}

/**
 * Sculpts the tiny ceramic condiment dish grounded strictly flush at gy = 0
 * beside the saucer, heaped with spiced pepper-salt.
 */
function buildPepperSaltDish(g, pal, isLod1) {
  const px = 52;
  const pz = 25;

  for (let dz = -7; dz <= 7; dz += 1) {
    for (let dx = -7; dx <= 7; dx += 1) {
      const r = Math.hypot(dx, dz);
      const gx = px + dx;
      const gz = pz + dz;
      if (r <= 4.6) {
        g.set(gx, 0, gz, pal.stoneFoot(gx, 0, gz), 'glazed_ceramic');
      }
      if (r <= 5.6) {
        g.set(gx, 1, gz, pal.stoneMain(gx, 1, gz), 'glazed_ceramic');
      }
      if (r >= 4.4 && r <= 6.2) {
        g.set(gx, 2, gz, pal.stoneMain(gx, 2, gz), 'glazed_ceramic');
      }
      if (r >= 5.2 && r <= 6.6) {
        g.set(gx, 3, gz, pal.stoneRim(gx, 3, gz), 'glazed_ceramic');
      }
      // Conical spiced pepper-salt mound inside the tiny dish (gy = 2..5)
      if (r < 4.4) {
        const coneH = Math.max(2, Math.round(5.4 - r * 0.75));
        for (let y = 2; y <= coneH; y += 1) {
          const isPepper = !isLod1 && y === coneH && ((dx * 7 + dz * 11) % 4 === 0);
          g.set(gx, y, gz, isPepper ? pal.pepperBlack(gx, y, gz) : pal.pepperSalt(gx, y, gz), 'matte_organic');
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
    stoneFoot: paint('glaze', 0x45403b),
    stoneMain: paint('glaze', 0x635c54),
    stoneBright: paint('glaze', 0x7a7268),
    stoneRim: paint('glaze', 0x8f7c68),

    bambooLight: paint('timber', 0xd6b16b),
    bambooDark: paint('timber', 0xb38942),
    bambooRim: paint('timber', 0x996e2e),

    parchment: paint('silk', 0xede3cc),
    parchmentBright: paint('silk', 0xf7f0df),

    shrimpCoral: paint('plaster', 0xe66830),
    shrimpGold: paint('plaster', 0xd98a2b),
    shrimpTail: paint('plaster', 0xb84018),
    shrimpSheen: paint('glaze', 0xf79942),

    pepperBlack: paint('plaster', 0x262220),
    pepperSalt: paint('plaster', 0xe8e0cf),
    chiliRed: paint('glaze', 0xd9241e),
    scallionBright: paint('plaster', 0x4cb545),

    limeRind: paint('plaster', 0x3b8c2e),
    limePulp: paint('glaze', 0xb8e65c),
  };

  // 1. Stoneware under-saucer grounded flush at gy = 0
  buildStonewareSaucer(g, pal);

  // 2. Shallow woven bamboo snack basket lined with oil-blotting parchment
  buildBambooBasketAndParchment(g, pal, isLod1);

  // 3. Heaped crispy coral-gold fried river shrimp, chili, scallion & lime wedge
  buildFriedShrimpMound(g, pal, isLod1);

  // 4. Tiny glazed ceramic dish of spiced pepper-salt grounded at gy = 0
  buildPepperSaltDish(g, pal, isLod1);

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
  name: '椒盐酥炸河虾',
  nameEn: 'Peppered Fried River Shrimp',
  lore: '粗陶浅碟上托着铺有吸油牛皮纸的浅口竹编小篮，满满堆着蜷曲金红酥亮的炸河虾，撒满现磨黑椒、红椒丁与翠绿葱花，配鲜青柠角与一小碟香辛椒盐。',
  category: 'small_prop',
  domain: 'culinary_tableware',
  craftTier: MASTER,
  tags: Object.freeze(['culinary', 'tableware', 'shrimp', 'fried', 'basket', 'tavern_feast']),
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
    declaredVertices: 24000,
    maxDrawCalls: 3,
    declaredDrawCalls: 3,
    sharedMaterialKeys: Object.freeze(['glazed_ceramic', 'woven_wicker', 'matte_organic', 'parchment_aged', 'translucent_crystal', 'foliage_herb']),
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
