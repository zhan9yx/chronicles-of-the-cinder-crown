/**
 * @file src/content/packs/cultures/pelagic_eight_isles/p5d_banana_leaf_lava_roast_grouper.js
 * Session 5 Phase 5 - Wave P5F05 (Banana-Leaf Lava-Stone Roasted Coral Trout Grouper).
 *
 * Implements the V3.2 Mastercraft culinary tableware prop
 * `c3_pi_dish_banana_leaf_lava_roast_grouper`
 * (`pack_c3_culture_pelagic_eight_isles`):
 * - Rough-hewn dark basalt volcanic hot-stone slab grounded strictly flush at
 *   y = 0 across both LOD0 and LOD1, with subtle molten-orange residual heat
 *   glowing along its lower fissures (`emissive_glow`).
 * - Vibrant emerald-green banana leaf liner with pale-jade midrib and parallel
 *   veins draped across the lava stone (`matte_organic`).
 * - Whole lava-roasted coral trout grouper with golden-crimson seared skin,
 *   deep diagonal knife score cuts revealing snow-white flaky flesh, fanned
 *   dorsal and caudal tail fins, glossy spiced citrus-oil sheen (`glazed_ceramic`),
 *   sliced red chili rings, translucent lime slices (`translucent_crystal`),
 *   and roasted taro wedges.
 * - Paired on the front-right corner with a hand-carved tropical hardwood
 *   dipping dish filled with glossy chili-lime sauce.
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { grid, paint, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c3_pi_dish_banana_leaf_lava_roast_grouper';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c3_culture_pelagic_eight_isles';
export const VOXEL_SIZE = 0.006;

const VS = VOXEL_SIZE;
const GRID_W = 74;
const GRID_H = 30;
const GRID_D = 50;
const CX = 37;
const CZ = 25;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '芭蕉叶火山石烤红东星斑',
  nameEn: 'Banana-Leaf Lava-Stone Roasted Coral Trout Grouper',
  category: 'dish_tableware',
  subCategory: 'culinary_pelagic_roast_fish',
  voxelSizeMeters: VOXEL_SIZE,
  thermal: Object.freeze({ state: 'lava_stone_hot', foodSurfaceY: 0.088 }),
  serving: Object.freeze({ portions: 2, style: 'lava_stone_banana_leaf_platter' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['grouper', 'fish', 'banana_leaf', 'lava_stone', 'seafood', 'dish_tableware']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.40, 0.12, 0.26]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.40, 0.12, 0.26]),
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
 * 1. Builds the rough-hewn dark basalt volcanic stone hot-platter grounded
 * strictly flush at gy = 0..4, with glowing volcanic heat fissures (`emissive_glow`)
 * peeking along the recessed lower-perimeter stone seams.
 */
function buildVolcanicStonePlatter(g, pal) {
  const rx = 31.0;
  const rz = 19.0;

  for (let dx = -32; dx <= 32; dx++) {
    for (let dz = -20; dz <= 20; dz++) {
      const angle = Math.atan2(dz, dx);
      // Organic hand-chiseled volcanic rock edge undulation
      const edgeJitter = Math.sin(angle * 7) * 0.7 + Math.cos(angle * 11) * 0.45;
      const nx = dx / (rx + edgeJitter);
      const nz = dz / (rz + edgeJitter * 0.65);
      const d = Math.hypot(nx, nz);
      if (d > 1.0) continue;

      const x = CX + dx;
      const z = CZ + dz;
      if (!inBounds(x, 0, z)) continue;

      const isOuterSeam = d >= 0.91 && d <= 0.99;
      const fissureMask = Math.sin(angle * 9 + 0.5) > 0.42;

      for (let y = 0; y <= 4; y++) {
        // Slight chamfer on top edge
        if (y === 4 && d > 0.95) continue;
        // Shallow recessed heat groove on the lower side wall (y === 1) glowing with lava heat
        if (y === 1 && isOuterSeam && fissureMask) {
          g.set(x, y, z, (x + z) % 2 === 0 ? pal.lavaHot : pal.lavaDeep, 'emissive_glow');
          continue;
        }
        if (y === 2 && d >= 0.94 && fissureMask && ((x * 7 + z * 13) % 5 === 0)) {
          g.set(x, y, z, pal.lavaDeep, 'emissive_glow');
          continue;
        }

        const hash = ((x * 23 + y * 17 + z * 31) >>> 0) % 11;
        let col = pal.basaltMid;
        if (y === 0) col = pal.basaltDark;
        else if (hash <= 2) col = pal.basaltPore;
        else if (hash >= 9) col = pal.basaltLight;
        g.set(x, y, z, col, 'matte_organic');
      }
    }
  }
}

/**
 * 2. Builds the vibrant emerald-green banana leaf liner resting on the lava stone
 * (gy = 5..6) with a pale-jade central midrib, parallel transverse veins, and
 * slightly curled organic edges.
 */
function buildBananaLeafLiner(g, pal) {
  for (let dx = -28; dx <= 26; dx++) {
    for (let dz = -15; dz <= 15; dz++) {
      // Tapered banana leaf silhouette (wider in the middle, pointed toward left/right tips)
      const normX = (dx + 1) / 27.5;
      const halfZ = 14.5 * Math.sqrt(Math.max(0, 1 - normX * normX * 0.92));
      if (Math.abs(dz) > halfZ) continue;

      // Natural slight split notches on two spots of the leaf edge
      if (Math.abs(dz) > halfZ - 2.2 && (Math.abs(dx - 8) <= 1 || Math.abs(dx + 12) <= 1)) continue;

      const x = CX + dx;
      const z = CZ + dz;
      const edgeFrac = halfZ > 0 ? Math.abs(dz) / halfZ : 0;
      const y = edgeFrac > 0.85 ? 6 : 5;
      if (!inBounds(x, y, z)) continue;

      const isMidrib = Math.abs(dz) <= 1;
      const isVein = (dx + Math.abs(dz)) % 4 === 0;
      const isScorchedTip = edgeFrac > 0.92 && ((x + z) % 3 === 0);

      let col = pal.leafMid;
      if (isMidrib) col = pal.leafRib;
      else if (isScorchedTip) col = pal.leafCharEdge;
      else if (isVein) col = pal.leafBright;
      else if ((x * 5 + z * 7) % 6 === 0) col = pal.leafDark;

      g.set(x, y, z, col, 'matte_organic');
      // Reinforce leaf base at gy = 5 when edge curls up to gy = 6
      if (y === 6) g.set(x, 5, z, pal.leafDark, 'matte_organic');
    }
  }
}

/**
 * 3. Sculpts the whole lava-roasted coral trout grouper lying along the center of
 * the banana leaf (head toward -X, fanned caudal tail toward +X), featuring seared
 * golden-crimson skin, diagonal knife score cuts exposing flaky white flesh, dorsal
 * fin, eye/gill detail, red chili rings, lime slices, and roasted taro wedges.
 */
function buildRoastedGrouper(g, pal) {
  const fishCenterX = CX - 3;
  const fishCenterZ = CZ - 1;

  // Main plump grouper body from dx = -19 (snout) to dx = +13 (tail base)
  for (let dx = -19; dx <= 13; dx++) {
    // Parametric t: 0 = snout (-19), 1 = tail peduncle (+13)
    const t = (dx + 19) / 32;
    // Slight natural S-curve across Z
    const spineZ = fishCenterZ + Math.sin(t * Math.PI * 1.15) * 1.4;
    // Width profile: rounded head, broad shoulder at t~0.35, tapering smoothly to tail peduncle
    const halfWidth = 7.8 * Math.pow(Math.sin(Math.pow(t, 0.78) * Math.PI), 0.72) + 1.1 * (1 - t);
    // Thickness profile (height in Y)
    const maxThick = 5.4 * Math.pow(Math.sin(Math.pow(t, 0.8) * Math.PI), 0.65) + 1.4;

    const izMax = Math.ceil(halfWidth);
    const iyMax = Math.ceil(maxThick);

    for (let dz = -izMax; dz <= izMax; dz++) {
      for (let dy = 0; dy <= iyMax; dy++) {
        const nz = dz / Math.max(1.2, halfWidth);
        const ny = (dy - maxThick * 0.22) / Math.max(1.2, maxThick * 0.85);
        if (nz * nz + ny * ny > 1.0) continue;

        const x = fishCenterX + dx;
        const y = 6 + dy;
        const z = Math.round(spineZ + dz);
        if (!inBounds(x, y, z)) continue;

        const isTopSurface = dy >= Math.floor(maxThick * 0.75);
        const isHead = t < 0.24;
        const isGillArc = Math.abs(t - 0.24) < 0.035 && dy >= 1;

        // Three crisp diagonal knife score slashes across the mid-body exposing white flesh
        const scoreCoord = dx + dz * 0.7;
        const inScoreBand =
          t >= 0.28 && t <= 0.74 && dy >= Math.floor(maxThick * 0.62) &&
          (Math.abs(scoreCoord + 5) < 0.9 || Math.abs(scoreCoord - 1) < 0.9 || Math.abs(scoreCoord - 7) < 0.9);

        const hash = ((x * 19 + y * 29 + z * 13) >>> 0) % 13;

        if (inScoreBand) {
          // Snow-white tender flaky grouper flesh revealed inside the diagonal score cuts
          g.set(x, y, z, hash % 3 === 0 ? pal.fleshCream : pal.fleshWhite, 'matte_organic');
        } else if (isGillArc) {
          g.set(x, y, z, pal.skinChar, 'matte_organic');
        } else if (isHead && dx === -14 && dz >= 0 && dz <= 2 && dy >= Math.floor(maxThick * 0.6)) {
          // Roasted grouper eye
          g.set(x, y, z, dz === 1 ? pal.eyePupil : pal.eyeRing, 'glazed_ceramic');
        } else if (isTopSurface) {
          if (hash === 0 || (Math.abs(nz) > 0.78 && hash <= 3)) {
            g.set(x, y, z, pal.skinChar, 'matte_organic');
          } else if (hash >= 9) {
            // Glossy spiced citrus-oil sheen on crispy roasted coral trout skin
            g.set(x, y, z, pal.skinGlaze, 'glazed_ceramic');
          } else {
            // Coral trout red-gold roasted skin with subtle speckled coral spots
            const col = hash <= 4 ? pal.skinCoralRed : (hash <= 7 ? pal.skinGoldBrown : pal.skinCrimson);
            g.set(x, y, z, col, 'matte_organic');
          }
        } else {
          g.set(x, y, z, dz > 0 ? pal.skinBelly : pal.skinGoldBrown, 'matte_organic');
        }
      }
    }

    // Crisp roasted dorsal fin running along the back edge (-Z) of the grouper
    if (t >= 0.25 && t <= 0.80) {
      const finBaseZ = Math.round(spineZ - halfWidth);
      for (let f = 1; f <= 3; f++) {
        const fx = fishCenterX + dx;
        const fy = 7 + (f === 3 ? 1 : 0);
        const fz = finBaseZ - f;
        if (!inBounds(fx, fy, fz)) continue;
        if (f === 3 && dx % 2 === 0) continue; // Spiny fin tips
        g.set(fx, fy, fz, f === 3 ? pal.skinChar : pal.finAmber, 'matte_organic');
      }
    }
  }

  // Fanned notched caudal tail fin at +X (dx = +13..+20)
  for (let step = 0; step <= 7; step++) {
    const spread = 1.8 + step * 0.75;
    const x = fishCenterX + 13 + step;
    for (let dz = -Math.ceil(spread); dz <= Math.ceil(spread); dz++) {
      // Forked V-notch in the middle of the tail tip
      if (step >= 5 && Math.abs(dz) < (step - 4) * 1.1) continue;
      const z = Math.round(fishCenterZ - 0.5 + dz);
      const y = 7 + (step >= 4 ? 1 : 0);
      if (!inBounds(x, y, z)) continue;
      const isEdge = Math.abs(dz) >= spread - 1.1 || step === 7;
      g.set(x, y, z, isEdge ? pal.skinChar : (dz % 2 === 0 ? pal.finAmber : pal.skinGoldBrown), 'matte_organic');
    }
  }

  // Sliced bright red chili rings scattered across the scored fish back
  const chilies = [
    [fishCenterX - 6, 12, fishCenterZ - 1],
    [fishCenterX + 1, 12, fishCenterZ + 1],
    [fishCenterX + 6, 11, fishCenterZ - 2],
    [fishCenterX - 2, 12, fishCenterZ - 3],
    [fishCenterX - 10, 11, fishCenterZ + 2],
  ];
  for (const [cx0, cy0, cz0] of chilies) {
    for (let dx = -1; dx <= 1; dx++) {
      for (let dz = -1; dz <= 1; dz++) {
        if (dx === 0 && dz === 0) continue; // Hollow ring center
        const x = cx0 + dx;
        const z = cz0 + dz;
        if (inBounds(x, cy0, z)) {
          g.set(x, cy0, z, (dx + dz) % 2 === 0 ? pal.chiliRed : pal.chiliBright, 'matte_organic');
        }
      }
    }
  }

  // Two fresh circular lime slices perched on the front flank of the fish & leaf
  const limeSlices = [
    { x: fishCenterX - 7, y: 8, z: fishCenterZ + 7 },
    { x: fishCenterX + 4, y: 7, z: fishCenterZ + 8 },
  ];
  for (const ls of limeSlices) {
    for (let dx = -3; dx <= 3; dx++) {
      for (let dz = -3; dz <= 3; dz++) {
        const r = Math.hypot(dx, dz);
        if (r > 3.2) continue;
        const x = ls.x + dx;
        const z = ls.z + dz;
        if (!inBounds(x, ls.y, z)) continue;
        if (r >= 2.5) {
          g.set(x, ls.y, z, pal.limeRind, 'matte_organic');
        } else if (r >= 2.0 || (dx === 0 && dz === 0)) {
          g.set(x, ls.y, z, pal.limePith, 'matte_organic');
        } else {
          g.set(x, ls.y, z, pal.limePulp, 'translucent_crystal');
        }
      }
    }
  }

  // Roasted island taro chunks tucked neatly along the back-left of the banana leaf
  const taros = [
    { x: CX - 16, z: CZ - 10 },
    { x: CX - 10, z: CZ - 11 },
    { x: CX + 10, z: CZ - 10 },
  ];
  for (const tr of taros) {
    for (let dx = -2; dx <= 2; dx++) {
      for (let dy = 0; dy <= 2; dy++) {
        for (let dz = -2; dz <= 2; dz++) {
          if (Math.hypot(dx, dy * 1.1, dz) > 2.3) continue;
          const x = tr.x + dx;
          const y = 6 + dy;
          const z = tr.z + dz;
          if (!inBounds(x, y, z)) continue;
          const hash = ((x * 13 + y * 7 + z * 19) >>> 0) % 7;
          const col = dy === 2 && hash === 0 ? pal.taroChar : (hash % 3 === 0 ? pal.taroFleck : pal.taroCream);
          g.set(x, y, z, col, 'matte_organic');
        }
      }
    }
  }
}

/**
 * 4. Builds a hand-carved tropical teakwood dipping sauce dish on the front-right
 * edge of the volcanic platter filled with glossy chili-lime dipping sauce.
 */
function buildCarvedWoodSauceDish(g, pal) {
  const dx0 = CX + 20;
  const dz0 = CZ + 9;

  for (let y = 5; y <= 10; y++) {
    const outerR = y === 5 ? 4.2 : (y <= 8 ? 5.2 : 5.6);
    const innerR = y <= 6 ? 0 : 3.8;
    for (let dx = -6; dx <= 6; dx++) {
      for (let dz = -6; dz <= 6; dz++) {
        const r = Math.hypot(dx, dz);
        if (r > outerR) continue;
        const x = dx0 + dx;
        const z = dz0 + dz;
        if (!inBounds(x, y, z)) continue;

        if (r >= innerR) {
          const isRim = y === 10;
          const col = isRim ? pal.woodRim : ((dx + dz) % 3 === 0 ? pal.woodDark : pal.woodMid);
          g.set(x, y, z, col, 'matte_organic');
        } else if (y === 8) {
          // Glossy amber-red chili-lime dipping sauce with floating chili & herb specks
          const hash = ((x * 29 + z * 17) >>> 0) % 9;
          if (hash === 0) {
            g.set(x, y, z, pal.chiliBright, 'matte_organic');
          } else if (hash === 1) {
            g.set(x, y, z, pal.leafBright, 'matte_organic');
          } else {
            g.set(x, y, z, hash % 2 === 0 ? pal.sauceBright : pal.sauceDeep, 'glazed_ceramic');
          }
        } else if (y === 7) {
          g.set(x, y, z, pal.sauceDeep, 'glazed_ceramic');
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
  const lodLevel = (ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1 ? 1 : 0;
  const isLod1 = lodLevel >= 1;

  const g = grid(GRID_W, GRID_H, GRID_D, VS, { lodStep: isLod1 ? 2 : 1 });
  const rawSet = g.set.bind(g);
  g.set = (x, y, z, color, ...rest) => rawSet(x, y, z, typeof color === 'function' ? color(x, y, z) : color, ...rest);

  const pal = {
    // Dark basalt volcanic hot-stone slab
    basaltDark: paint('ashlar', 0x222328),
    basaltMid: paint('ashlar', 0x33353c),
    basaltLight: paint('ashlar', 0x454852),
    basaltPore: paint('ashlar', 0x18191d),
    // Volcanic molten heat fissures (emissive_glow)
    lavaHot: paint('glaze', 0xff6b1c),
    lavaDeep: paint('glaze', 0xd63412),
    // Fresh banana leaf liner
    leafDark: paint('silk', 0x265c29),
    leafMid: paint('silk', 0x3a8035),
    leafBright: paint('silk', 0x57a646),
    leafRib: paint('silk', 0x89c462),
    leafCharEdge: paint('timber', 0x4a4224),
    // Roasted coral trout grouper
    skinCoralRed: paint('timber', 0xc4482e),
    skinCrimson: paint('timber', 0xa83624),
    skinGoldBrown: paint('timber', 0xb86d2c),
    skinBelly: paint('plaster', 0xd8a878),
    skinChar: paint('timber', 0x2c1812),
    skinGlaze: paint('glaze', 0xd86e28),
    finAmber: paint('timber', 0x9c5522),
    fleshWhite: paint('plaster', 0xf4f0e6),
    fleshCream: paint('plaster', 0xe6dcc8),
    eyeRing: paint('glaze', 0xd8cfb8),
    eyePupil: paint('glaze', 0x1c1c20),
    // Chili rings, lime slices & roasted taro
    chiliRed: paint('silk', 0xd42c1c),
    chiliBright: paint('silk', 0xf04828),
    limeRind: paint('silk', 0x2b6e2e),
    limePith: paint('plaster', 0xe8edc8),
    limePulp: paint('glaze', 0x9ed644),
    taroCream: paint('plaster', 0xd6c8be),
    taroFleck: paint('plaster', 0x8b6e88),
    taroChar: paint('timber', 0x523b2c),
    // Carved teakwood dipping dish & chili-lime sauce
    woodDark: paint('timber', 0x4d2d18),
    woodMid: paint('timber', 0x6e4324),
    woodRim: paint('timber', 0x8b5832),
    sauceDeep: paint('glaze', 0x8f2814),
    sauceBright: paint('glaze', 0xc2481e),
  };

  // 1. Dark basalt volcanic hot-stone slab grounded at gy = 0..4 with glowing fissures
  buildVolcanicStonePlatter(g, pal);

  // 2. Emerald banana leaf liner with midrib and parallel veins
  buildBananaLeafLiner(g, pal);

  // 3. Whole lava-roasted coral trout grouper with knife scores, chili, lime & taro
  buildRoastedGrouper(g, pal);

  // 4. Hand-carved tropical teakwood dipping sauce dish
  buildCarvedWoodSauceDish(g, pal);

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
  min: Object.freeze({ x: -0.200, y: 0, z: -0.125 }),
  max: Object.freeze({ x: 0.200, y: 0.115, z: 0.125 }),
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
  name: '芭蕉叶火山石烤红东星斑',
  nameEn: 'Banana-Leaf Lava-Stone Roasted Coral Trout Grouper',
  lore: '八岛渔获庆典主菜。将珊瑚礁鲜捕红东星斑去鳃剔刺，裹入新鲜芭蕉叶置于烧热的玄武火山石板上焖烤锁汁，佐青柠辣椒与烤芋头，鱼皮焦香而鱼肉雪白弹嫩。',
  category: 'dish_tableware',
  domain: 'cultures',
  craftTier: MASTER,
  tags: Object.freeze(['culinary', 'tableware', 'grouper', 'fish', 'banana_leaf', 'pelagic_isles']),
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
    sharedMaterialKeys: Object.freeze(['matte_organic', 'glazed_ceramic', 'emissive_glow', 'translucent_crystal']),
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
