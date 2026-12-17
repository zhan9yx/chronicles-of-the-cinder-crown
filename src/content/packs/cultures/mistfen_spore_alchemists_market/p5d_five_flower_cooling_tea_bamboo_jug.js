/**
 * @file src/content/packs/cultures/mistfen_spore_alchemists_market/p5d_five_flower_cooling_tea_bamboo_jug.js
 * Session 5 Phase 5 - Wave P5F08 (Bamboo-Woven Handle Stoneware Jug of Five-Flower Damp-Clearing Cooling Tea).
 *
 * Implements the V3.2 Mastercraft culinary tableware prop
 * `c4_mf_dish_five_flower_cooling_tea_bamboo_jug`
 * (`pack_c4_culture_mistfen_spore_alchemists_market`):
 * - Woven bitter-bamboo coaster tray grounded strictly flush at y = 0 across
 *   both LOD0 and LOD1 (`matte_organic`).
 * - Pot-bellied coarse terracotta stoneware tea jug wrapped around its belly
 *   in an intricate cross-hatched bitter-bamboo insulating basket, topped with
 *   a domed stoneware lid and a tall arched bamboo overhead bail handle secured
 *   with aged brass lugs (`metallic_forged`).
 * - Paired with a celadon-glazed porcelain tasting cup (`glazed_ceramic`)
 *   filled with limpid amber-brown five-flower herbal cooling tea
 *   (`translucent_crystal`) and a small dried five-flower blossom bundle
 *   (chrysanthemum, honeysuckle, kapok, pagoda flower, and kudzu flower).
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { grid, paint, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c4_mf_dish_five_flower_cooling_tea_bamboo_jug';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c4_culture_mistfen_spore_alchemists_market';
export const VOXEL_SIZE = 0.006;

const VS = VOXEL_SIZE;
const GRID_W = 58;
const GRID_H = 48;
const GRID_D = 52;
const CX = 29;
const CZ = 26;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '竹编提梁陶壶五花祛湿凉茶',
  nameEn: 'Bamboo-Woven Handle Stoneware Jug of Five-Flower Damp-Clearing Cooling Tea',
  category: 'dish_tableware',
  subCategory: 'culinary_mistfen_cooling_tea',
  voxelSizeMeters: VOXEL_SIZE,
  thermal: Object.freeze({ state: 'warm_herbal_cooling', foodSurfaceY: 0.056 }),
  serving: Object.freeze({ portions: 2, style: 'bamboo_jug_celadon_cup_tray' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['tea_jug', 'stoneware', 'bamboo', 'celadon_cup', 'herbal_tea', 'dish_tableware']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.31, 0.25, 0.26]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.31, 0.25, 0.26]),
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
 * 1. Builds the oval woven bitter-bamboo tea tray mat grounded strictly flush
 * at gy = 0..1 with a raised braided bamboo rim at gy = 2.
 */
function buildBambooTeaMat(g, pal) {
  const rx = 24.5;
  const rz = 19.5;
  for (let dx = -25; dx <= 25; dx++) {
    for (let dz = -20; dz <= 20; dz++) {
      const d = Math.hypot(dx / rx, dz / rz);
      if (d > 1.0) continue;
      const x = CX + dx;
      const z = CZ + dz;
      if (!inBounds(x, 0, z)) continue;

      const isRim = d >= 0.89;
      // Alternating over-under woven bamboo strip texture
      const weave = ((Math.floor((dx + 30) / 2) + Math.floor((dz + 30) / 2)) % 2 === 0);
      g.set(x, 0, z, pal.bambooDark, 'matte_organic');
      g.set(x, 1, z, weave ? pal.bambooLight : pal.bambooMid, 'matte_organic');

      if (isRim) {
        const braid = (dx + dz) % 2 === 0;
        g.set(x, 2, z, braid ? pal.bambooRim : pal.bambooMid, 'matte_organic');
      }
    }
  }
}

/**
 * 2. Builds the pot-bellied coarse stoneware cooling-tea jug at (jx = CX - 6, jz = CZ)
 * wrapped in a cross-hatched bitter-bamboo insulating weave basket, with arched
 * bamboo bail handle, brass lugs, tapered pouring spout, and domed stoneware lid.
 */
function buildStonewareBambooJug(g, pal) {
  const jx = CX - 6;
  const jz = CZ;

  // Stoneware jug body (gy = 2..25)
  for (let y = 2; y <= 25; y++) {
    let outerR;
    if (y <= 4) {
      outerR = 8.4 + (y - 2) * 1.1;
    } else if (y <= 18) {
      // Generous bulbous pot-belly peaking around y = 11
      const u = (y - 11.5) / 7.5;
      outerR = 12.2 - u * u * 2.4;
    } else if (y <= 22) {
      // Tapered stoneware shoulder & short collar neck
      const t = (y - 18) / 4;
      outerR = 9.4 - t * 3.1;
    } else {
      // Slight flared lip & recessed lid seat
      outerR = 6.5 + (y === 25 ? 0.4 : 0);
    }

    // Exterior bamboo insulating basket sleeve wraps around y = 5..18
    const hasBambooBasket = y >= 5 && y <= 18;
    const basketOuterR = hasBambooBasket ? outerR + 0.95 : outerR;
    const innerR = y <= 3 ? 0 : Math.max(0, outerR - 1.9);

    for (let dx = -14; dx <= 14; dx++) {
      for (let dz = -14; dz <= 14; dz++) {
        const r = Math.hypot(dx, dz);
        if (r > basketOuterR) continue;
        const x = jx + dx;
        const z = jz + dz;
        if (!inBounds(x, y, z)) continue;

        if (hasBambooBasket && r >= outerR - 0.15) {
          // Cross-hatched bitter-bamboo woven sleeve with top & bottom binding hoops
          const angle = Math.atan2(dz, dx);
          const isHoop = y === 5 || y === 6 || y === 17 || y === 18;
          if (isHoop) {
            g.set(x, y, z, y % 2 === 0 ? pal.bambooRim : pal.bambooDark, 'matte_organic');
          } else {
            const band = (Math.floor((angle + Math.PI) * 5) + Math.floor(y / 2)) % 2 === 0;
            const col = band ? pal.bambooLight : pal.bambooMid;
            g.set(x, y, z, col, 'matte_organic');
          }
        } else if (r >= innerR) {
          // Coarse unglazed reddish-brown stoneware clay body
          const hash = ((x * 19 + y * 13 + z * 23) >>> 0) % 9;
          let col = pal.clayMid;
          if (y <= 4) col = pal.clayDark;
          else if (y >= 22) col = hash % 2 === 0 ? pal.clayLight : pal.clayMid;
          else col = hash <= 2 ? pal.claySpeck : (hash >= 7 ? pal.clayLight : pal.clayMid);
          g.set(x, y, z, col, 'matte_organic');
        }
      }
    }
  }

  // Domed coarse stoneware lid with bamboo-wrapped button knob (gy = 24..30)
  for (let y = 24; y <= 28; y++) {
    const t = (y - 24) / 4;
    const rad = 5.6 * Math.sqrt(Math.max(0.08, 1 - t * t * 0.88));
    for (let dx = -6; dx <= 6; dx++) {
      for (let dz = -6; dz <= 6; dz++) {
        if (Math.hypot(dx, dz) > rad) continue;
        const x = jx + dx;
        const z = jz + dz;
        if (!inBounds(x, y, z)) continue;
        g.set(x, y, z, y === 28 ? pal.clayLight : pal.clayMid, 'matte_organic');
      }
    }
  }
  // Lid knob (gy = 28..30)
  for (let dx = -1; dx <= 1; dx++) {
    for (let dz = -1; dz <= 1; dz++) {
      if (Math.abs(dx) + Math.abs(dz) > 1) continue;
      g.set(jx + dx, 29, jz + dz, pal.bambooRim, 'matte_organic');
    }
  }
  g.set(jx, 30, jz, pal.brassBright, 'metallic_forged');

  // Curved stoneware pouring spout extending toward +X (toward the celadon cup)
  for (let step = 0; step <= 11; step++) {
    const t = step / 11;
    const sx = jx + 9.5 + t * 7.2;
    const sy = 14.0 + Math.pow(t, 0.85) * 9.5;
    const sz = jz;
    const spR = 2.6 - t * 0.9;
    const isCollar = step === 3 || step === 4;

    for (let dy = -3; dy <= 3; dy++) {
      for (let dz = -3; dz <= 3; dz++) {
        const d = Math.hypot(dy, dz);
        if (d > spR) continue;
        const x = Math.round(sx);
        const y = Math.round(sy + dy);
        const z = Math.round(sz + dz);
        if (!inBounds(x, y, z)) continue;
        // Hollow spout tip
        if (step >= 9 && d < spR - 1.1) continue;
        if (isCollar && d >= spR - 0.8) {
          g.set(x, y, z, pal.brassMid, 'metallic_forged');
        } else {
          g.set(x, y, z, dy > 0 ? pal.clayLight : pal.clayMid, 'matte_organic');
        }
      }
    }
  }

  // Aged brass bail-handle lugs on the -Z and +Z shoulders (gy = 20..24)
  for (const side of [-1, 1]) {
    const lz = jz + side * 8;
    for (let dx = -1; dx <= 1; dx++) {
      for (let y = 20; y <= 24; y++) {
        g.set(jx + dx, y, lz, y >= 23 ? pal.brassBright : pal.brassMid, 'metallic_forged');
        g.set(jx + dx, y, lz + side, pal.brassDark, 'metallic_forged');
      }
    }
  }

  // Tall arched bitter-bamboo overhead bail handle spanning -Z to +Z (gy = 23..41)
  const archSteps = 44;
  for (let i = 0; i <= archSteps; i++) {
    const t = i / archSteps;
    const angle = Math.PI * (1 - t); // PI -> 0
    const hz = jz + Math.cos(angle) * 10.5;
    const lift = Math.sin(angle);
    const hy = 23.0 + lift * 16.5;
    const hx = jx - lift * 1.2;

    const isNode = (i === 11 || i === 22 || i === 33);
    const isEndLashing = i <= 4 || i >= archSteps - 4;

    for (let dx = -1; dx <= 1; dx++) {
      for (let dy = -1; dy <= 0; dy++) {
        for (let dz = -1; dz <= 0; dz++) {
          if (!isNode && Math.abs(dx) === 1 && dy === -1) continue;
          const x = Math.round(hx + dx);
          const y = Math.round(hy + dy);
          const z = Math.round(hz + dz);
          if (!inBounds(x, y, z)) continue;

          if (isEndLashing) {
            g.set(x, y, z, i % 2 === 0 ? pal.brassBright : pal.brassMid, 'metallic_forged');
          } else if (isNode) {
            g.set(x, y, z, pal.bambooDark, 'matte_organic');
          } else {
            g.set(x, y, z, dy === 0 ? pal.bambooRim : pal.bambooMid, 'matte_organic');
          }
        }
      }
    }
  }
}

/**
 * 3. Builds the celadon-glazed porcelain tasting cup filled with limpid amber-brown
 * five-flower cooling tea on the right side of the bamboo mat.
 */
function buildCeladonTeaCup(g, pal) {
  const cx0 = CX + 14;
  const cz0 = CZ + 4;

  // Celadon cup foot & flared wall (gy = 2..10)
  for (let y = 2; y <= 10; y++) {
    const t = (y - 2) / 8;
    const outerR = 3.8 + t * 2.1;
    const innerR = y <= 3 ? 0 : outerR - 1.3;

    for (let dx = -7; dx <= 7; dx++) {
      for (let dz = -7; dz <= 7; dz++) {
        const r = Math.hypot(dx, dz);
        if (r > outerR) continue;
        const x = cx0 + dx;
        const z = cz0 + dz;
        if (!inBounds(x, y, z)) continue;

        if (r >= innerR) {
          let col = pal.celadonMid;
          if (y === 10) col = pal.celadonRim;
          else if (y <= 3) col = pal.celadonFoot;
          else if ((dx + dz) % 3 === 0) col = pal.celadonLight;
          g.set(x, y, z, col, 'glazed_ceramic');
        } else if (y >= 4 && y <= 8) {
          // Limpid amber-brown five-flower herbal cooling tea
          if (y === 8 && r <= 1.3) {
            // Tiny floating golden chrysanthemum blossom petal
            g.set(x, y, z, pal.flowerGold, 'matte_organic');
          } else {
            const mat = y >= 7 ? 'translucent_crystal' : 'glazed_ceramic';
            g.set(x, y, z, y === 8 ? pal.teaAmberLight : pal.teaAmberDeep, mat);
          }
        }
      }
    }
  }
}

/**
 * 4. Places a neat dried five-flower herbal blossom cluster (chrysanthemum,
 * honeysuckle, kapok, pagoda flower, kudzu flower) on the back-right of the bamboo mat.
 */
function buildFiveFlowerGarnish(g, pal) {
  const fx = CX + 13;
  const fz = CZ - 8;

  // Small dried leaf coaster pad at gy = 2
  for (let dx = -4; dx <= 4; dx++) {
    for (let dz = -4; dz <= 4; dz++) {
      if (Math.hypot(dx, dz) > 4.2) continue;
      g.set(fx + dx, 2, fz + dz, (dx + dz) % 2 === 0 ? pal.herbLeaf : pal.herbLeafDark, 'matte_organic');
    }
  }

  // Five distinct colorful dried flowers representing the Five-Flower tea recipe
  const flowers = [
    { x: fx - 2, z: fz - 1, col: pal.flowerGold },    // Chrysanthemum
    { x: fx + 2, z: fz - 1, col: pal.flowerKapok },   // Kapok
    { x: fx, z: fz + 2, col: pal.flowerCream },       // Honeysuckle
    { x: fx - 2, z: fz + 2, col: pal.flowerKudzu },   // Kudzu flower
    { x: fx + 1, z: fz - 3, col: pal.flowerIvory },   // Pagoda flower
  ];
  for (const fl of flowers) {
    for (let dx = -1; dx <= 1; dx++) {
      for (let dz = -1; dz <= 1; dz++) {
        if (Math.abs(dx) + Math.abs(dz) > 1) continue;
        const x = fl.x + dx;
        const z = fl.z + dz;
        if (inBounds(x, 3, z)) {
          g.set(x, 3, z, fl.col, 'matte_organic');
        }
      }
    }
    if (inBounds(fl.x, 4, fl.z)) {
      g.set(fl.x, 4, fl.z, fl.col, 'matte_organic');
    }
  }
}

export function build(id = ASSET_ID, ctx = {}) {
  if (id && typeof id === 'object') {
    ctx = id;
    id = ASSET_ID;
  }
  const lodLevel = (ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1 ? 1 : 0;
  const isLod1 = lodLevel >= 1;

  const g = grid(GRID_W, GRID_H, GRID_D, VS, { lodStep: isLod1 ? 2 : 1 });
  const rawSet = g.set.bind(g);
  g.set = (x, y, z, color, ...rest) => rawSet(x, y, z, typeof color === 'function' ? color(x, y, z) : color, ...rest);

  const pal = {
    // Bitter-bamboo weave basket, mat & arched bail handle
    bambooDark: paint('timber', 0x6b4f24),
    bambooMid: paint('timber', 0x947236),
    bambooLight: paint('timber', 0xb8934b),
    bambooRim: paint('timber', 0xd1ad5e),
    // Coarse unglazed terracotta stoneware jug
    clayDark: paint('ashlar', 0x5c3626),
    clayMid: paint('ashlar', 0x7d4b34),
    clayLight: paint('ashlar', 0x9c6244),
    claySpeck: paint('ashlar', 0x45281c),
    // Aged brass lugs, spout collar & lid finial
    brassDark: paint('metal', 0x7a5922),
    brassMid: paint('metal', 0xb08334),
    brassBright: paint('metal', 0xd8aa4c),
    // Celadon porcelain tasting cup
    celadonFoot: paint('glaze', 0x6c756c),
    celadonMid: paint('glaze', 0x8db8a4),
    celadonLight: paint('glaze', 0xaed2c0),
    celadonRim: paint('glaze', 0xd6ebe0),
    // Limpid amber-brown five-flower cooling tea
    teaAmberDeep: paint('glaze', 0x7c3e12),
    teaAmberLight: paint('glaze', 0xb86820),
    // Five dried herbal flowers & leaf pad
    herbLeaf: paint('silk', 0x4a7538),
    herbLeafDark: paint('silk', 0x335426),
    flowerGold: paint('silk', 0xe8b832),
    flowerKapok: paint('silk', 0xc94228),
    flowerCream: paint('plaster', 0xf2e6c2),
    flowerKudzu: paint('silk', 0x9c6cb8),
    flowerIvory: paint('plaster', 0xe8e4d4),
  };

  // 1. Woven bitter-bamboo coaster tray grounded strictly at gy = 0..1
  buildBambooTeaMat(g, pal);

  // 2. Coarse stoneware cooling-tea jug with woven bamboo sleeve & arched bail handle
  buildStonewareBambooJug(g, pal);

  // 3. Celadon porcelain tasting cup filled with amber five-flower cooling tea
  buildCeladonTeaCup(g, pal);

  // 4. Five-flower dried herbal garnish bundle
  buildFiveFlowerGarnish(g, pal);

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
  min: Object.freeze({ x: -0.155, y: 0, z: -0.125 }),
  max: Object.freeze({ x: 0.155, y: 0.255, z: 0.125 }),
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
  name: '竹编提梁陶壶五花祛湿凉茶',
  nameEn: 'Bamboo-Woven Handle Stoneware Jug of Five-Flower Damp-Clearing Cooling Tea',
  lore: '粗陶大肚凉茶壶外罩细密苦竹隔热编篮与拱形竹提梁，旁附一只青瓷小饮杯，壶内煎有金银花、菊花、槐花、木棉花与葛花五味凉茶，是雾沼药市摊主迎客祛湿的常备良饮。',
  category: 'dish_tableware',
  domain: 'cultures',
  craftTier: MASTER,
  tags: Object.freeze(['culinary', 'tableware', 'tea_jug', 'stoneware', 'bamboo', 'mistfen']),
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
    declaredVertices: 25000,
    maxDrawCalls: 4,
    declaredDrawCalls: 4,
    sharedMaterialKeys: Object.freeze(['matte_organic', 'metallic_forged', 'glazed_ceramic', 'translucent_crystal']),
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
