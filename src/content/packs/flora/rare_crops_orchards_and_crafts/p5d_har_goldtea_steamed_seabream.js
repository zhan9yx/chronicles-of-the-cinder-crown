/**
 * @file src/content/packs/flora/rare_crops_orchards_and_crafts/p5d_har_goldtea_steamed_seabream.js
 * Session 5 Phase 5 - Wave P5F12 (Goldvein Tea Steamed Red Seabream).
 *
 * Implements the V3.2 Mastercraft culinary tableware prop
 * `c9_har_goldtea_steamed_seabream`
 * (`pack_c9_rare_crops_orchards_and_crafts`):
 * - Elongated oval pale celadon-white porcelain fish platter grounded strictly
 *   flush at y = 0 across both LOD0 and LOD1 (`glazed_ceramic`), edged with a
 *   delicate gilt-gold rim band (`metallic_forged`) and filled with glistening
 *   amber steamed-fish soy-tea broth (`translucent_crystal`).
 * - Whole steamed red seabream sculpted in 3D with rose-coral scaled skin,
 *   diagonal score cuts revealing snow-white flaky flesh, spiny dorsal fin,
 *   forked caudal tail, steamed golden-veined tender tea leaves, julienned
 *   emerald scallion threads, red chili threads, and ginger slivers
 *   (`matte_organic`).
 * - Paired along the front edge with a pair of bamboo-and-gilt chopsticks
 *   resting on a small gilt ceramic bridge rest.
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { grid, paint, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c9_har_goldtea_steamed_seabream';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c9_rare_crops_orchards_and_crafts';
export const VOXEL_SIZE = 0.006;

const VS = VOXEL_SIZE;
const GRID_W = 74;
const GRID_H = 28;
const GRID_D = 48;
const CX = 37;
const CZ = 24;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '金茶蒸海鲷',
  nameEn: 'Goldvein Tea Steamed Red Seabream',
  category: 'dish_tableware',
  subCategory: 'culinary_steamed_seabream',
  voxelSizeMeters: VOXEL_SIZE,
  thermal: Object.freeze({ state: 'steaming_hot', foodSurfaceY: 0.082 }),
  serving: Object.freeze({ portions: 2, style: 'oval_porcelain_steamed_fish' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['seabream', 'steamed_fish', 'goldvein_tea', 'porcelain_platter', 'seafood', 'dish_tableware']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.40, 0.12, 0.25]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.40, 0.12, 0.25]),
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
 * 1. Builds the elongated oval celadon-white porcelain fish platter with gilt
 * gold rim grounded strictly flush at gy = 0..1, filled with glossy amber
 * steamed-fish soy-tea broth.
 */
function buildPorcelainFishPlatter(g, pal) {
  // Oval porcelain foot ring grounded strictly at gy = 0..1
  for (let dx = -27; dx <= 27; dx++) {
    for (let dz = -14; dz <= 14; dz++) {
      const d = Math.hypot(dx / 26.0, dz / 13.0);
      if (d > 1.0) continue;
      const x = CX + dx;
      const z = CZ - 1 + dz;
      if (!inBounds(x, 0, z)) continue;
      if (d >= 0.84) {
        g.set(x, 0, z, pal.porcelainFoot, 'glazed_ceramic');
      }
      g.set(x, 1, z, pal.porcelainShade, 'glazed_ceramic');
    }
  }

  // Flared oval porcelain dish basin (gy = 2..6) with gilt-gold lip at gy = 6
  for (let y = 2; y <= 6; y++) {
    const t = (y - 2) / 4;
    const rx = 27.5 + t * 5.2;
    const rz = 13.8 + t * 3.4;
    const innerRx = y <= 2 ? 0 : rx - 2.4;
    const innerRz = y <= 2 ? 0 : rz - 2.0;

    for (let dx = -34; dx <= 34; dx++) {
      for (let dz = -18; dz <= 18; dz++) {
        const dOut = Math.hypot(dx / rx, dz / rz);
        if (dOut > 1.0) continue;
        const x = CX + dx;
        const z = CZ - 1 + dz;
        if (!inBounds(x, y, z)) continue;

        const dIn = innerRx > 0 ? Math.hypot(dx / innerRx, dz / innerRz) : 2.0;
        if (dIn >= 1.0) {
          if (y === 6 && dOut >= 0.94) {
            // Fine gilt-gold porcelain rim band
            g.set(x, y, z, (x + z) % 2 === 0 ? pal.goldBright : pal.goldMid, 'metallic_forged');
          } else {
            let col = pal.porcelainWhite;
            if (y <= 3) col = pal.porcelainCeladon;
            else if (dOut >= 0.88) col = pal.porcelainBright;
            g.set(x, y, z, col, 'glazed_ceramic');
          }
        } else if (y === 3) {
          // Glistening amber steamed-fish soy-tea broth pooled across the dish floor
          const hash = ((x * 23 + z * 19) >>> 0) % 9;
          const mat = hash <= 3 ? 'translucent_crystal' : 'glazed_ceramic';
          const col = hash === 0 ? pal.brothOilRing : (hash <= 4 ? pal.brothAmber : pal.brothDeep);
          g.set(x, y, z, col, mat);
        }
      }
    }
  }
}

/**
 * 2. Sculpts the whole steamed red seabream lying gracefully across the oval
 * porcelain platter (head toward -X, forked caudal tail toward +X), complete
 * with rose-coral scaled skin, diagonal score cuts exposing snow-white flaky
 * flesh, dorsal & pectoral fins, goldvein tea leaves, and scallion/chili threads.
 */
function buildSteamedRedSeabream(g, pal) {
  const fishX = CX - 2;
  const fishZ = CZ - 1;

  // Plump oval-bodied red seabream from dx = -20 (snout) to dx = +14 (tail peduncle)
  for (let dx = -20; dx <= 14; dx++) {
    const t = (dx + 20) / 34;
    const spineZ = fishZ + Math.sin(t * Math.PI * 1.1) * 1.0;
    // Deep-bodied seabream silhouette: broad rounded torso tapering neatly to tail
    const halfW = 8.4 * Math.pow(Math.sin(Math.pow(t, 0.72) * Math.PI), 0.70) + 1.0 * (1 - t);
    const maxH = 5.6 * Math.pow(Math.sin(Math.pow(t, 0.78) * Math.PI), 0.65) + 1.3;

    const izMax = Math.ceil(halfW);
    const iyMax = Math.ceil(maxH);

    for (let dz = -izMax; dz <= izMax; dz++) {
      for (let dy = 0; dy <= iyMax; dy++) {
        const nz = dz / Math.max(1.2, halfW);
        const ny = (dy - maxH * 0.22) / Math.max(1.2, maxH * 0.85);
        if (nz * nz + ny * ny > 1.0) continue;

        const x = fishX + dx;
        const y = 4 + dy;
        const z = Math.round(spineZ + dz);
        if (!inBounds(x, y, z)) continue;

        const isTop = dy >= Math.floor(maxH * 0.72);
        const isHead = t < 0.25;
        const isGillLine = Math.abs(t - 0.25) < 0.035 && dy >= 1;

        // Three diagonal steam-score slashes on the upper flank revealing snow-white flesh
        const sc = dx + dz * 0.65;
        const inScoreCut =
          t >= 0.30 && t <= 0.76 && dy >= Math.floor(maxH * 0.58) &&
          (Math.abs(sc + 6) < 0.95 || Math.abs(sc) < 0.95 || Math.abs(sc - 6) < 0.95);

        const hash = ((x * 19 + y * 29 + z * 13) >>> 0) % 13;

        if (inScoreCut) {
          g.set(x, y, z, hash % 3 === 0 ? pal.fleshPearl : pal.fleshSnow, 'matte_organic');
        } else if (isGillLine) {
          g.set(x, y, z, pal.breamGill, 'matte_organic');
        } else if (isHead && dx === -14 && dz >= 0 && dz <= 2 && dy >= Math.floor(maxH * 0.58)) {
          // Steamed opaque pearl-white eye with dark pupil center
          g.set(x, y, z, dz === 1 ? pal.eyePupil : pal.eyePearl, 'glazed_ceramic');
        } else if (isTop) {
          // Diamond scale shimmer across rose-coral steamed red seabream skin
          const scaleShimmer = ((x + z) % 2 === 0);
          if (hash >= 10) {
            g.set(x, y, z, pal.breamGlaze, 'glazed_ceramic');
          } else if (nz > 0.45) {
            g.set(x, y, z, scaleShimmer ? pal.breamSilverBelly : pal.breamPinkLight, 'matte_organic');
          } else {
            g.set(x, y, z, scaleShimmer ? pal.breamCoral : pal.breamRose, 'matte_organic');
          }
        } else {
          g.set(x, y, z, dz > 1 ? pal.breamSilverBelly : pal.breamRose, 'matte_organic');
        }
      }
    }

    // Spiny steamed dorsal fin sweeping along the back edge (-Z)
    if (t >= 0.24 && t <= 0.80) {
      const finBaseZ = Math.round(spineZ - halfW);
      for (let f = 1; f <= 3; f++) {
        const fx = fishX + dx;
        const fy = 5 + (f >= 2 ? 1 : 0);
        const fz = finBaseZ - f;
        if (!inBounds(fx, fy, fz)) continue;
        if (f === 3 && dx % 2 === 0) continue;
        g.set(fx, fy, fz, f === 3 ? pal.breamCoral : pal.breamFin, 'matte_organic');
      }
    }
  }

  // Forked V-notched caudal tail fin at +X (dx = +14..+22)
  for (let step = 0; step <= 8; step++) {
    const spread = 1.6 + step * 0.8;
    const x = fishX + 14 + step;
    for (let dz = -Math.ceil(spread); dz <= Math.ceil(spread); dz++) {
      if (step >= 5 && Math.abs(dz) < (step - 4) * 1.15) continue;
      const z = Math.round(fishZ - 0.5 + dz);
      const y = 5 + (step >= 4 ? 1 : 0);
      if (!inBounds(x, y, z)) continue;
      const isEdge = Math.abs(dz) >= spread - 1.1 || step === 8;
      g.set(x, y, z, isEdge ? pal.breamCoral : pal.breamFin, 'matte_organic');
    }
  }

  // Steamed goldvein tender tea leaves (emerald green with fine golden veins) resting on the fish & broth
  const teaLeaves = [
    { x: fishX - 8, y: 10, z: fishZ - 2 },
    { x: fishX + 2, y: 10, z: fishZ + 2 },
    { x: fishX - 3, y: 10, z: fishZ - 4 },
    { x: fishX + 9, y: 8, z: fishZ - 1 },
    { x: fishX - 13, y: 4, z: fishZ + 8 },
    { x: fishX + 8, y: 4, z: fishZ + 7 },
  ];
  for (const tl of teaLeaves) {
    for (let dx = -2; dx <= 2; dx++) {
      for (let dz = -1; dz <= 1; dz++) {
        if (Math.abs(dx) === 2 && Math.abs(dz) === 1) continue;
        const x = tl.x + dx;
        const z = tl.z + dz;
        if (!inBounds(x, tl.y, z)) continue;
        // Central golden vein along dz === 0
        const col = dz === 0 && Math.abs(dx) <= 1 ? pal.teaGoldVein : (dx % 2 === 0 ? pal.teaLeafBright : pal.teaLeafDeep);
        g.set(x, tl.y, z, col, 'matte_organic');
      }
    }
  }

  // Hot-oil-seared julienned emerald scallion threads, red chili threads & pale ginger slivers
  for (let i = 0; i < 6; i++) {
    const startX = fishX - 9 + i * 3;
    const startZ = fishZ - 3 + (i % 3) * 2;
    for (let s = 0; s <= 5; s++) {
      const x = startX + Math.round(s * 0.8);
      const z = startZ + Math.round(Math.sin(s * 0.9 + i) * 1.4);
      const y = 10 + (s >= 2 && s <= 4 ? 1 : 0);
      if (!inBounds(x, y, z)) continue;
      let col = pal.scallionBright;
      if (i % 3 === 1 && s % 2 === 0) col = pal.chiliThread;
      else if (i % 3 === 2 && s === 3) col = pal.gingerSliver;
      else if (s % 2 === 1) col = pal.scallionDeep;
      g.set(x, y, z, col, 'matte_organic');
    }
  }
}

/**
 * 3. Places a pair of slender dark-bamboo serving chopsticks with gilt-gold tips
 * resting on a small celadon-and-gilt bridge rest along the front of the platter.
 */
function buildChopsticksAndRest(g, pal) {
  const restX = CX + 14;
  const restZ = CZ + 18;

  // Small arched celadon-and-gilt chopstick rest grounded strictly at gy = 0..2
  for (let dx = -1; dx <= 1; dx++) {
    for (let dz = -2; dz <= 2; dz++) {
      g.set(restX + dx, 0, restZ + dz, pal.porcelainFoot, 'glazed_ceramic');
      g.set(restX + dx, 1, restZ + dz, pal.porcelainCeladon, 'glazed_ceramic');
      if (Math.abs(dz) === 2) {
        g.set(restX + dx, 2, restZ + dz, pal.goldMid, 'metallic_forged');
      }
    }
  }

  // Pair of slender bamboo chopsticks resting horizontally along +Z (gy = 0..2)
  for (const offsetZ of [-1, 1]) {
    const z = restZ + offsetZ;
    for (let dx = -18; dx <= 14; dx++) {
      const x = CX + dx;
      const y = dx >= 8 ? 2 : (dx >= -2 ? 1 : 0);
      if (!inBounds(x, y, z)) continue;
      const isGiltCap = dx >= 11;
      if (isGiltCap) {
        g.set(x, y, z, dx === 14 ? pal.goldBright : pal.goldMid, 'metallic_forged');
      } else {
        g.set(x, y, z, dx % 3 === 0 ? pal.chopstickLight : pal.chopstickDark, 'matte_organic');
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
  const _rawSet = g.set.bind(g);
  g.set = (x, y, z, col, mat) => _rawSet(x, y, z, typeof col === 'function' ? col(x, y, z) : col, mat);

  const pal = {
    // Celadon-white porcelain fish platter & gilt rim
    porcelainFoot: paint('glaze', 0xb6beb8),
    porcelainShade: paint('glaze', 0xd2dcd6),
    porcelainCeladon: paint('glaze', 0xd8e8e0),
    porcelainWhite: paint('glaze', 0xedf4f0),
    porcelainBright: paint('glaze', 0xf8fcf9),
    goldMid: paint('metal', 0xc99c3c),
    goldBright: paint('metal', 0xebd06c),
    // Steamed-fish soy-tea broth & hot oil rings
    brothDeep: paint('glaze', 0x5c2e12),
    brothAmber: paint('glaze', 0x8f4e1c),
    brothOilRing: paint('glaze', 0xc88a32),
    // Steamed red seabream
    breamCoral: paint('timber', 0xd45646),
    breamRose: paint('timber', 0xe27b68),
    breamPinkLight: paint('plaster', 0xefa596),
    breamSilverBelly: paint('plaster', 0xebe4dc),
    breamFin: paint('plaster', 0xdf9882),
    breamGill: paint('timber', 0x9e342c),
    breamGlaze: paint('glaze', 0xe67e62),
    fleshSnow: paint('plaster', 0xf8f6f0),
    fleshPearl: paint('plaster', 0xeae5d8),
    eyePearl: paint('glaze', 0xf2f0e8),
    eyePupil: paint('glaze', 0x222226),
    // Goldvein tender tea leaves, scallion threads, red chili & ginger
    teaLeafDeep: paint('silk', 0x2f5e2e),
    teaLeafBright: paint('silk', 0x4e8c42),
    teaGoldVein: paint('silk', 0xe2bc46),
    scallionDeep: paint('silk', 0x2c7832),
    scallionBright: paint('silk', 0x5cc454),
    chiliThread: paint('silk', 0xe02c22),
    gingerSliver: paint('plaster', 0xe6d298),
    // Bamboo serving chopsticks
    chopstickDark: paint('timber', 0x4d301c),
    chopstickLight: paint('timber', 0x6e472b),
  };

  // 1. Oval celadon-white porcelain fish platter with gilt rim & soy-tea broth
  buildPorcelainFishPlatter(g, pal);

  // 2. Whole steamed red seabream with goldvein tea leaves & scallion/chili threads
  buildSteamedRedSeabream(g, pal);

  // 3. Pair of bamboo chopsticks resting on a celadon-gilt bridge rest
  buildChopsticksAndRest(g, pal);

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
  min: Object.freeze({ x: -0.205, y: 0, z: -0.125 }),
  max: Object.freeze({ x: 0.205, y: 0.110, z: 0.125 }),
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
  name: '金茶蒸海鲷',
  nameEn: 'Goldvein Tea Steamed Red Seabream',
  lore: '鲜活红海鲷铺上金脉嫩茶叶猛火清蒸，鱼肉雪白细嫩毫无腥气，热油泼葱丝后茶香与海鲜甘甜交融。',
  category: 'dish_tableware',
  domain: 'flora',
  craftTier: MASTER,
  tags: Object.freeze(['culinary', 'tableware', 'seabream', 'steamed_fish', 'goldvein_tea', 'orchard']),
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
    sharedMaterialKeys: Object.freeze(['glazed_ceramic', 'metallic_forged', 'matte_organic', 'translucent_crystal']),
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
