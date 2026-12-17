/**
 * @file src/content/packs/flora/rare_crops_orchards_and_crafts/p5d_har_seasalt_broiled_lobster.js
 * Session 5 Phase 5 - Wave P5F14 (Seasalt Butter Broiled Lobster).
 *
 * Implements the V3.2 Mastercraft culinary tableware prop
 * `c9_har_seasalt_broiled_lobster`
 * (`pack_c9_rare_crops_orchards_and_crafts`):
 * - Elongated oval white porcelain seafood platter grounded strictly flush at
 *   y = 0 across both LOD0 and LOD1 (`glazed_ceramic`).
 * - Split-halved deep-sea crimson broiled lobster presented cut-side-up with
 *   segmented glossy scarlet tail shells, fanned tail flippers, twin front
 *   claws, sweeping antennae, plump charred-edge snow-white tail meat, rich
 *   golden-orange lobster roe, chopped herbs (`matte_organic`), and sparkling
 *   coarse sea-salt crystals (`translucent_crystal`).
 * - Paired with a charred grilled lemon half, a hammered copper dipping cup
 *   of melted golden herb butter, and a slender polished silver seafood fork
 *   (`metallic_forged`).
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { grid, paint, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c9_har_seasalt_broiled_lobster';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c9_rare_crops_orchards_and_crafts';
export const VOXEL_SIZE = 0.006;

const VS = VOXEL_SIZE;
const GRID_W = 74;
const GRID_H = 28;
const GRID_D = 50;
const CX = 37;
const CZ = 25;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '海盐炙龙虾',
  nameEn: 'Seasalt Butter Broiled Lobster',
  category: 'dish_tableware',
  subCategory: 'culinary_orchard_broiled_lobster',
  voxelSizeMeters: VOXEL_SIZE,
  thermal: Object.freeze({ state: 'broiled_sizzling', foodSurfaceY: 0.076 }),
  serving: Object.freeze({ portions: 2, style: 'oval_porcelain_broiled_lobster' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['lobster', 'seafood', 'broiled', 'sea_salt', 'butter', 'dish_tableware']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.41, 0.11, 0.27]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.41, 0.11, 0.27]),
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
 * 1. Builds the elongated oval white porcelain seafood platter grounded strictly
 * flush at gy = 0..1 with a broad raised rim and lightly salted bed.
 */
function buildPorcelainSeafoodPlatter(g, pal) {
  const pz = CZ - 1;

  // Oval foot ring grounded at gy = 0..1
  for (let dx = -27; dx <= 27; dx++) {
    for (let dz = -15; dz <= 15; dz++) {
      const d = Math.hypot(dx / 26.5, dz / 14.5);
      if (d > 1.0) continue;
      const x = CX + dx;
      const z = pz + dz;
      if (!inBounds(x, 0, z)) continue;
      if (d >= 0.84) g.set(x, 0, z, pal.porcelainFoot, 'glazed_ceramic');
      g.set(x, 1, z, pal.porcelainShade, 'glazed_ceramic');
    }
  }

  // Flared oval porcelain dish (gy = 2..5)
  for (let y = 2; y <= 5; y++) {
    const t = (y - 2) / 3;
    const rx = 28.0 + t * 5.2;
    const rz = 15.0 + t * 3.2;
    const innerRx = y <= 2 ? 0 : rx - 2.3;
    const innerRz = y <= 2 ? 0 : rz - 2.0;

    for (let dx = -34; dx <= 34; dx++) {
      for (let dz = -19; dz <= 19; dz++) {
        const dOut = Math.hypot(dx / rx, dz / rz);
        if (dOut > 1.0) continue;
        const x = CX + dx;
        const z = pz + dz;
        if (!inBounds(x, y, z)) continue;

        const dIn = innerRx > 0 ? Math.hypot(dx / innerRx, dz / innerRz) : 2.0;
        if (dIn >= 1.0) {
          let col = pal.porcelainWhite;
          if (y === 5) col = pal.porcelainBright;
          else if (y <= 2) col = pal.porcelainShade;
          g.set(x, y, z, col, 'glazed_ceramic');
        } else if (y === 3) {
          // Coarse sea-salt crystal bed lightly dusted across the platter floor
          const hash = ((x * 29 + z * 17) >>> 0) % 13;
          if (hash <= 1) {
            g.set(x, y, z, pal.saltCrystal, 'translucent_crystal');
          }
        }
      }
    }
  }
}

/**
 * Helper to sculpt one split-halved broiled deep-sea lobster body (head carapace
 * with golden-orange roe, segmented crimson tail shell, plump broiled white
 * lobster meat with charred edges & flaky sea salt, and fanned tail flipper).
 */
function sculptLobsterHalf(g, pal, centerZ, sideSign) {
  // Lobster spans x from CX - 18 (head tip) to CX + 13 (tail end)
  for (let dx = -18; dx <= 13; dx++) {
    const x = CX + dx;
    const isHead = dx <= -5;
    const tTail = isHead ? 0 : (dx + 5) / 18;

    // Slight organic curve outward away from the split centerline
    const curveZ = centerZ + sideSign * (1.2 * Math.sin(((dx + 18) / 31) * Math.PI));

    // Half-width of this split lobster half
    let halfW;
    if (isHead) {
      const th = (dx + 18) / 13; // 0 = rostrum tip, 1 = thorax back
      halfW = 2.0 + Math.sin(th * Math.PI * 0.65) * 3.8;
    } else {
      halfW = 5.4 * (1 - tTail * 0.58);
    }

    const shellTopY = isHead ? 9 : Math.round(9 - tTail * 2.2);
    const izMax = Math.ceil(halfW);

    for (let dz = -izMax; dz <= izMax; dz++) {
      const z = Math.round(curveZ + dz);
      const fracW = Math.abs(dz) / Math.max(1.2, halfW);
      if (fracW > 1.0) continue;

      const isOuterShell = fracW >= 0.72 || dx === -18 || dx === 13;
      const isSegmentSeam = !isHead && ((dx + 4) % 4 === 0);

      for (let y = 3; y <= shellTopY; y++) {
        if (!inBounds(x, y, z)) continue;

        if (y <= 4 || isOuterShell) {
          // Glossy broiled crimson-vermilion lobster carapace & segmented tail shell
          let col = pal.shellCrimson;
          if (isSegmentSeam) col = pal.shellDeep;
          else if (y >= shellTopY - 1) col = pal.shellBright;
          else if ((x + z) % 3 === 0) col = pal.shellOrangeRed;
          g.set(x, y, z, col, 'glazed_ceramic');
        } else if (isHead && y >= 5 && y <= shellTopY - 1) {
          // Rich golden-orange lobster roe / tomalley nestled inside the split head carapace
          const hash = ((x * 19 + y * 13 + z * 23) >>> 0) % 9;
          const col = hash <= 2 ? pal.roeDeepOrange : (hash <= 5 ? pal.roeGold : pal.roeBright);
          g.set(x, y, z, col, 'matte_organic');
        } else if (!isHead && y >= 5) {
          // Plump broiled snow-white lobster tail meat rising slightly proud of the shell
          const meatTop = y === shellTopY;
          const hash = ((x * 17 + y * 29 + z * 11) >>> 0) % 15;
          if (meatTop && hash === 0) {
            g.set(x, y, z, pal.saltCrystal, 'translucent_crystal');
          } else if (meatTop && hash === 1) {
            g.set(x, y, z, pal.herbGreen, 'matte_organic');
          } else if (meatTop && (isSegmentSeam || hash === 2)) {
            // Caramelized broiler char edge & melted butter glaze
            g.set(x, y, z, isSegmentSeam ? pal.meatBroilChar : pal.butterGlaze, isSegmentSeam ? 'matte_organic' : 'glazed_ceramic');
          } else if (meatTop && hash >= 12) {
            g.set(x, y, z, pal.butterGlaze, 'glazed_ceramic');
          } else {
            g.set(x, y, z, meatTop ? pal.meatWhite : pal.meatCream, 'matte_organic');
          }
        }
      }
      // Crown the tail meat one voxel higher along the inner spine for plump relief
      if (!isHead && !isOuterShell && fracW < 0.55) {
        const yCrown = shellTopY + 1;
        if (inBounds(x, yCrown, z)) {
          const hash = ((x * 13 + z * 31) >>> 0) % 11;
          if (hash === 0) g.set(x, yCrown, z, pal.saltCrystal, 'translucent_crystal');
          else if (hash === 1) g.set(x, yCrown, z, pal.meatBroilChar, 'matte_organic');
          else if (hash === 2) g.set(x, yCrown, z, pal.herbGreen, 'matte_organic');
          else g.set(x, yCrown, z, pal.meatWhite, 'matte_organic');
        }
      }
    }
  }

  // Fanned scarlet tail flipper (uropods) at +X (dx = +13..+19)
  for (let step = 0; step <= 6; step++) {
    const spread = 2.0 + step * 0.65;
    const x = CX + 13 + step;
    for (let dz = -Math.ceil(spread); dz <= Math.ceil(spread); dz++) {
      const z = Math.round(centerZ + sideSign * 0.6 + dz);
      const y = 4 + (step >= 3 ? 1 : 0);
      if (!inBounds(x, y, z)) continue;
      const isEdge = Math.abs(dz) >= spread - 1.0 || step === 6;
      g.set(x, y, z, isEdge ? pal.shellDeep : pal.shellBright, 'glazed_ceramic');
    }
  }

  // Big scarlet broiled front claw extending forward-outward from the head (-X, sideSign * Z)
  const clawBaseX = CX - 17;
  const clawBaseZ = Math.round(centerZ + sideSign * 4.5);
  // Claw arm
  for (let s = 0; s <= 5; s++) {
    const x = clawBaseX - s;
    const z = clawBaseZ + sideSign * Math.round(s * 0.55);
    for (let dy = 0; dy <= 1; dy++) {
      if (inBounds(x, 4 + dy, z)) g.set(x, 4 + dy, z, pal.shellCrimson, 'glazed_ceramic');
    }
  }
  // Plump oval crusher/ripper claw pincer
  const pcX = clawBaseX - 7;
  const pcZ = clawBaseZ + sideSign * 4;
  for (let dx = -4; dx <= 3; dx++) {
    for (let dz = -2; dz <= 2; dz++) {
      if ((dx * dx) / 14 + (dz * dz) / 5.5 > 1.0) continue;
      // Pincer notch at tip (-X)
      if (dx <= -3 && dz === 0) continue;
      const x = pcX + dx;
      const z = pcZ + dz;
      for (let y = 4; y <= 6; y++) {
        if (!inBounds(x, y, z)) continue;
        const col = y === 6 ? pal.shellBright : (dx <= -2 ? pal.shellDeep : pal.shellCrimson);
        g.set(x, y, z, col, 'glazed_ceramic');
      }
    }
  }

  // Long sweeping lobster antenna curving backward along the outer flank
  for (let s = 0; s <= 16; s++) {
    const t = s / 16;
    const ax = Math.round(CX - 18 - Math.sin(t * Math.PI * 0.65) * 6.5 + t * 14.0);
    const az = Math.round(centerZ + sideSign * (2.5 + Math.sin(t * Math.PI * 0.85) * 8.5));
    const ay = 6 + (s >= 4 && s <= 11 ? 1 : 0);
    if (inBounds(ax, ay, az)) {
      g.set(ax, ay, az, s % 2 === 0 ? pal.shellOrangeRed : pal.shellDeep, 'glazed_ceramic');
    }
  }
}

/**
 * 2. Places the two split-halved broiled lobster halves symmetrically across
 * the oval platter, plus a charred grilled lemon half, copper melted-butter cup,
 * and a polished silver seafood pick-fork along the front edge.
 */
function buildLobsterAndAccompaniments(g, pal) {
  // Back lobster half (-Z) & front lobster half (+Z)
  sculptLobsterHalf(g, pal, CZ - 6, -1);
  sculptLobsterHalf(g, pal, CZ + 4, 1);

  // Charred grilled lemon half resting on the front-left of the platter (cx = CX - 18, cz = CZ + 10)
  const lx = CX - 18;
  const lz = CZ + 10;
  for (let dx = -4; dx <= 4; dx++) {
    for (let dz = -4; dz <= 4; dz++) {
      const r = Math.hypot(dx, dz);
      if (r > 4.2) continue;
      const topY = 7;
      const botY = Math.max(3, Math.round(7 - Math.sqrt(Math.max(0, 18 - r * r))));
      for (let y = botY; y <= topY; y++) {
        const x = lx + dx;
        const z = lz + dz;
        if (!inBounds(x, y, z)) continue;
        if (y === topY) {
          if (r >= 3.4) g.set(x, y, z, pal.lemonRind, 'matte_organic');
          else if (r >= 2.8 || (dx === 0 && dz === 0)) g.set(x, y, z, pal.lemonPith, 'matte_organic');
          else {
            const isChar = (dx + dz) % 4 === 0;
            g.set(x, y, z, isChar ? pal.meatBroilChar : pal.lemonPulp, 'matte_organic');
          }
        } else {
          g.set(x, y, z, pal.lemonRind, 'matte_organic');
        }
      }
    }
  }

  // Hammered copper melted-butter dipping cup on the front-right of the platter (cx = CX + 22, cz = CZ + 8)
  const bx = CX + 22;
  const bz = CZ + 8;
  for (let y = 3; y <= 8; y++) {
    const outerR = y === 3 ? 3.8 : (y <= 7 ? 4.4 : 4.7);
    const innerR = y <= 4 ? 0 : 3.3;
    for (let dx = -5; dx <= 5; dx++) {
      for (let dz = -5; dz <= 5; dz++) {
        const r = Math.hypot(dx, dz);
        if (r > outerR) continue;
        const x = bx + dx;
        const z = bz + dz;
        if (!inBounds(x, y, z)) continue;
        if (r >= innerR) {
          const col = y === 8 ? pal.copperBright : ((dx + dz) % 2 === 0 ? pal.copperMid : pal.copperDark);
          g.set(x, y, z, col, 'metallic_forged');
        } else if (y <= 7) {
          // Glossy melted golden lemon-herb butter pool
          const isHerb = y === 7 && ((x * 7 + z * 13) % 11 === 0);
          if (isHerb) g.set(x, y, z, pal.herbGreen, 'matte_organic');
          else g.set(x, y, z, y === 7 ? pal.butterBright : pal.butterGlaze, 'glazed_ceramic');
        }
      }
    }
  }

  // Slender polished silver lobster pick-fork resting along the front edge (gy = 0..1, z = CZ + 19)
  const fz = CZ + 19;
  for (let dx = -14; dx <= 15; dx++) {
    const x = CX + dx;
    if (!inBounds(x, 0, fz)) continue;
    if (dx <= -9) {
      // Flared handle finial
      g.set(x, 0, fz, pal.silverMid, 'metallic_forged');
      g.set(x, 1, fz, pal.silverBright, 'metallic_forged');
      if (dx <= -11) {
        g.set(x, 0, fz - 1, pal.silverMid, 'metallic_forged');
        g.set(x, 0, fz + 1, pal.silverMid, 'metallic_forged');
      }
    } else if (dx <= 9) {
      g.set(x, 0, fz, pal.silverMid, 'metallic_forged');
      g.set(x, 1, fz, dx % 2 === 0 ? pal.silverBright : pal.silverMid, 'metallic_forged');
    } else {
      // Twin slender silver lobster-pick prongs
      g.set(x, 1, fz - 1, pal.silverBright, 'metallic_forged');
      g.set(x, 1, fz + 1, pal.silverBright, 'metallic_forged');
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
    // White porcelain seafood platter (glazed_ceramic)
    porcelainFoot: paint('glaze', 0xc6c4bc),
    porcelainShade: paint('glaze', 0xe2e0d8),
    porcelainWhite: paint('glaze', 0xf3f2ec),
    porcelainBright: paint('glaze', 0xfcfcf8),
    // Glossy broiled crimson deep-sea lobster shell (glazed_ceramic)
    shellDeep: paint('glaze', 0x8f1814),
    shellCrimson: paint('glaze', 0xc9281e),
    shellOrangeRed: paint('glaze', 0xe04624),
    shellBright: paint('glaze', 0xf06234),
    // Melted lemon-herb butter glaze (glazed_ceramic)
    butterGlaze: paint('glaze', 0xe8b838),
    butterBright: paint('glaze', 0xf7d55e),
    // Broiled snow-white lobster meat, golden-orange roe, grilled lemon & herbs (matte_organic)
    meatWhite: paint('plaster', 0xf8f3e8),
    meatCream: paint('plaster', 0xeadec8),
    meatBroilChar: paint('timber', 0x7c3e1c),
    roeDeepOrange: paint('timber', 0xc44816),
    roeGold: paint('plaster', 0xe68422),
    roeBright: paint('plaster', 0xf2a634),
    lemonRind: paint('silk', 0xe6c42e),
    lemonPith: paint('plaster', 0xf4efd8),
    lemonPulp: paint('plaster', 0xf0da58),
    herbGreen: paint('silk', 0x3c8a38),
    // Coarse sparkling sea-salt crystals (translucent_crystal)
    saltCrystal: paint('glaze', 0xf4f8fc),
    // Hammered copper butter cup & polished silver seafood fork (metallic_forged)
    copperDark: paint('metal', 0x7d3f24),
    copperMid: paint('metal', 0xb8643a),
    copperBright: paint('metal', 0xdc8454),
    silverMid: paint('metal', 0xaab4c0),
    silverBright: paint('metal', 0xdde6f0),
  };

  // 1. Elongated oval white porcelain seafood platter grounded at gy = 0..1
  buildPorcelainSeafoodPlatter(g, pal);

  // 2. Split-halved broiled deep-sea lobster, grilled lemon, copper butter cup & silver fork
  buildLobsterAndAccompaniments(g, pal);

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
  min: Object.freeze({ x: -0.210, y: 0, z: -0.135 }),
  max: Object.freeze({ x: 0.210, y: 0.105, z: 0.135 }),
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
  name: '海盐炙龙虾',
  nameEn: 'Seasalt Butter Broiled Lobster',
  lore: '对半剖开的深海大龙虾铺满海盐粒与柠檬黄油炭炙，虾肉紧实弹牙微带焦香，虾膏金红馥郁鲜美无比。',
  category: 'dish_tableware',
  domain: 'flora',
  craftTier: MASTER,
  tags: Object.freeze(['culinary', 'tableware', 'lobster', 'seafood', 'broiled', 'orchard']),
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
    sharedMaterialKeys: Object.freeze(['glazed_ceramic', 'matte_organic', 'translucent_crystal', 'metallic_forged']),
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
