/**
 * @file src/content/packs/quests_factions/living_world_story_props_and_clues/p5r_sty_waxdrip_cipher_parchment.js
 * Session 5 Phase 5 - Wave P5F23 (Tallow-Dripped Cipher Parchment Scroll).
 *
 * Implements the V3.2 Mastercraft story clue relic
 * `c11_sty_waxdrip_cipher_parchment`
 * (`pack_c11_living_world_story_props_and_clues`):
 * - Unfurled aged parchment cipher scroll grounded strictly flush at y = 0
 *   across both LOD0 and LOD1, with curled top and bottom scroll rolls whose
 *   hollow cores are cleanly carved via `g.clear()`, inked in grain-market
 *   jargon cipher rows (`matte_organic`).
 * - Glistening crimson sealing-wax splatters, cracked wax seal stamp, and
 *   dripping ivory tallow rivulets (`glazed_ceramic`).
 * - Half-burnt ivory tallow candle stub seated in a dished brass chamber
 *   candlestick with a pierced finger-ring handle (`metallic_forged`) and a
 *   small flickering warm amber candle flame (`emissive_glow`).
 * - Pierced square brass Cardan cipher grille plate weighing down the scroll
 *   with crisp `g.clear()` decoder windows revealing key cipher characters
 *   underneath (`metallic_forged`).
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { grid, paint, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c11_sty_waxdrip_cipher_parchment';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c11_living_world_story_props_and_clues';
export const VOXEL_SIZE = 0.004;

const VS = VOXEL_SIZE;
const GRID_W = 68;
const GRID_H = 30;
const GRID_D = 58;
const CX = 34;
const CZ = 29;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '滴蜡密信卷',
  nameEn: 'Tallow-Dripped Cipher Parchment Scroll',
  category: 'relic',
  subCategory: 'story_clue_cipher_scroll',
  voxelSizeMeters: VOXEL_SIZE,
  clue: Object.freeze({ role: 'grain_market_cipher_parchment' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['scroll', 'parchment', 'cipher', 'candle', 'wax', 'clue', 'relic']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.25, 0.11, 0.21]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.25, 0.11, 0.21]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'decipher_grain_scroll',
      kind: 'inspect',
      offset: Object.freeze([0, 0.06, 0.14]),
    }),
  ]),
});

export const kineticParts = Object.freeze([]);

function inBounds(x, y, z) {
  return x >= 1 && x < GRID_W - 1 && y >= 0 && y < GRID_H - 1 && z >= 1 && z < GRID_D - 1;
}

/**
 * 1. Builds the unfurled aged parchment scroll grounded strictly flush at
 * gy = 0..2 across both LOD0 and LOD1, with hollow curled top and bottom
 * scroll rolls (`g.clear()`), dark sepia grain-market cipher rows, red tally
 * marks, and scattered red/white wax drips.
 */
function buildCipherParchmentScroll(g, pal) {
  const xMin = CX - 14;
  const xMax = CX + 27;
  const zMin = CZ - 20;
  const zMax = CZ + 20;

  // Flat unfurled parchment body (gy = 0..2)
  for (let x = xMin; x <= xMax; x++) {
    for (let z = zMin + 3; z <= zMax - 3; z++) {
      // Deckled slightly worn vertical parchment borders
      const edgeJitter = ((z * 13 + x * 7) >>> 0) % 5 === 0 ? 1 : 0;
      if ((x === xMin || x === xMax) && edgeJitter === 1) continue;
      if (!inBounds(x, 0, z)) continue;

      const distEdge = Math.min(x - xMin, xMax - x, z - (zMin + 3), (zMax - 3) - z);
      for (let y = 0; y <= 2; y++) {
        const hash = ((x * 23 + y * 17 + z * 31) >>> 0) % 19;
        let col = pal.parchmentBase;

        if (y === 0) {
          col = pal.parchmentEdge;
        } else if (y === 2) {
          // Grain-market cipher rows written across the interior parchment
          const localZ = z - (zMin + 6);
          const localX = x - (xMin + 3);
          const inTextBox = localZ >= 0 && localZ <= 27 && localX >= 0 && localX <= 34;
          const isLineRow = inTextBox && (localZ % 4 === 0 || localZ % 4 === 1);
          const glyphHash = ((localX * 37 + Math.floor(localZ / 4) * 53) >>> 0) % 11;
          const isWordGap = (localX % 7) === 6;

          if (isLineRow && !isWordGap && glyphHash <= 5) {
            if (localZ % 4 === 0 && localX <= 3 && glyphHash <= 3) {
              col = pal.redInk; // Red merchant grain-ledger tally marker
            } else {
              col = glyphHash <= 2 ? pal.inkDark : pal.inkFaded;
            }
          } else if (distEdge <= 2) {
            col = hash <= 9 ? pal.parchmentEdge : pal.parchmentFoxing;
          } else {
            col = hash <= 3 ? pal.parchmentWarm : (hash >= 17 ? pal.parchmentFoxing : pal.parchmentBase);
          }
        } else {
          col = pal.parchmentWarm;
        }

        g.set(x, y, z, col, 'matte_organic');
      }
    }
  }

  // Curled top & bottom scroll rolls with hollow inner cores carved via g.clear()
  const rollCentersZ = [zMin + 1, zMax - 1];
  for (const rcz of rollCentersZ) {
    const rcy = 3.2;
    const rOut = 3.3;
    const rIn = 1.5;
    for (let x = xMin - 1; x <= xMax + 1; x++) {
      for (let dz = -4; dz <= 4; dz++) {
        for (let y = 0; y <= 7; y++) {
          const z = rcz + dz;
          if (!inBounds(x, y, z)) continue;
          const r = Math.hypot(dz, y - rcy);
          if (r > rOut) continue;
          if (r < rIn) {
            g.clear(x, y, z);
            continue;
          }
          const isEndRim = x <= xMin || x >= xMax;
          const col = y >= 5
            ? pal.parchmentBase
            : (isEndRim || y <= 1 ? pal.parchmentEdge : pal.parchmentWarm);
          g.set(x, y, z, col, 'matte_organic');
        }
      }
    }
  }

  // Cracked crimson wax seal stamp on the lower-right corner of the parchment
  const sealX = CX + 19;
  const sealZ = CZ + 11;
  for (let dx = -4; dx <= 4; dx++) {
    for (let dz = -4; dz <= 4; dz++) {
      const r = Math.hypot(dx, dz);
      if (r > 4.2) continue;
      const x = sealX + dx;
      const z = sealZ + dz;
      const isRim = r >= 2.7 && r <= 4.0;
      const topY = isRim ? 4 : 3;
      for (let y = 3; y <= topY; y++) {
        if (!inBounds(x, y, z)) continue;
        const isCrack = dx === dz && Math.abs(dx) <= 2;
        if (isCrack && y === 4) continue;
        const col = y === 4 ? pal.waxRedBright : (isRim ? pal.waxRedMid : pal.waxRedDark);
        g.set(x, y, z, col, 'glazed_ceramic');
      }
    }
  }

  // Scattered red and white wax teardrops across the parchment
  const waxDrops = [
    { x: CX - 8, z: CZ - 9, r: 2.3, red: false },
    { x: CX - 11, z: CZ - 2, r: 2.8, red: false },
    { x: CX - 6, z: CZ + 6, r: 1.9, red: true },
    { x: CX + 2, z: CZ + 12, r: 2.2, red: true },
    { x: CX + 14, z: CZ - 13, r: 2.0, red: true },
    { x: CX + 22, z: CZ + 2, r: 1.8, red: false },
    { x: CX - 3, z: CZ - 14, r: 1.7, red: true },
  ];
  for (const drop of waxDrops) {
    const lim = Math.ceil(drop.r);
    for (let dx = -lim; dx <= lim; dx++) {
      for (let dz = -lim; dz <= lim; dz++) {
        const d = Math.hypot(dx, dz);
        if (d > drop.r) continue;
        const x = drop.x + dx;
        const z = drop.z + dz;
        const h = d < drop.r * 0.55 ? 4 : 3;
        for (let y = 3; y <= h; y++) {
          if (!inBounds(x, y, z)) continue;
          const col = drop.red
            ? (y === 4 ? pal.waxRedBright : pal.waxRedMid)
            : (y === 4 ? pal.waxWhiteBright : pal.waxWhiteMid);
          g.set(x, y, z, col, 'glazed_ceramic');
        }
      }
    }
  }
}

/**
 * 2. Builds the dished brass saucer candlestick (grounded flush at gy = 0..2),
 * pierced finger-loop handle (`g.clear()`), half-burnt ivory tallow candle
 * stub with cascading red/white wax drips, charred wick, and warm flickering
 * flame (`emissive_glow`).
 */
function buildTallowCandleAndSaucer(g, pal) {
  const sx = CX - 22;
  const sz = CZ - 4;
  const rSaucer = 8.4;

  // Dished brass saucer base grounded flush at gy = 0..2 with flared rim up to gy = 4
  for (let dx = -9; dx <= 9; dx++) {
    for (let dz = -9; dz <= 9; dz++) {
      const r = Math.hypot(dx, dz);
      if (r > rSaucer) continue;
      const x = sx + dx;
      const z = sz + dz;
      const isRim = r >= 6.8;
      const isCup = r <= 5.1;
      const topY = isRim ? 4 : (isCup ? 3 : 2);

      for (let y = 0; y <= topY; y++) {
        if (!inBounds(x, y, z)) continue;
        // Skip interior saucer wall recess so it reads as a true dish
        if (y === 3 && !isRim && !isCup) continue;
        const col = y >= 3
          ? pal.brassBright
          : (y === 0 ? pal.brassDark : pal.brassMid);
        g.set(x, y, z, col, 'metallic_forged');
      }
    }
  }

  // Pierced brass finger-ring handle on the outer-left edge (dx = -12..-8)
  for (let dx = -12; dx <= -8; dx++) {
    for (let dz = -3; dz <= 3; dz++) {
      const r = Math.hypot((dx + 10) * 1.1, dz * 0.9);
      if (r > 2.8) continue;
      const x = sx + dx;
      const z = sz + dz;
      for (let y = 2; y <= 4; y++) {
        if (!inBounds(x, y, z)) continue;
        if (r < 1.3) {
          g.clear(x, y, z);
          continue;
        }
        g.set(x, y, z, y === 4 ? pal.brassBright : pal.brassMid, 'metallic_forged');
      }
    }
  }

  // Pooled melted ivory tallow wax inside the brass saucer dish (gy = 3..4)
  for (let dx = -6; dx <= 6; dx++) {
    for (let dz = -6; dz <= 6; dz++) {
      const r = Math.hypot(dx, dz);
      if (r > 6.3 || r < 3.6) continue;
      const x = sx + dx;
      const z = sz + dz;
      if (!inBounds(x, 3, z)) continue;
      const hash = ((x * 19 + z * 23) >>> 0) % 9;
      if (hash <= 5) {
        g.set(x, 3, z, hash <= 1 ? pal.waxRedMid : pal.waxWhiteMid, 'glazed_ceramic');
      }
    }
  }

  // Half-burnt ivory tallow candle stub (r = 3.8, uneven melted crater gy = 3..15)
  for (let dx = -4; dx <= 4; dx++) {
    for (let dz = -4; dz <= 4; dz++) {
      const r = Math.hypot(dx, dz);
      if (r > 3.95) continue;
      const x = sx + dx;
      const z = sz + dz;
      const ang = Math.atan2(dz, dx);
      // Uneven melted lip higher on the back-left, dipped toward the front-right
      const lipH = Math.round(14.0 - Math.cos(ang - 0.5) * 1.5);
      const isCrater = r < 2.1;
      const topY = isCrater ? 12 : lipH;

      for (let y = 3; y <= topY; y++) {
        if (!inBounds(x, y, z)) continue;
        const hash = ((x * 13 + y * 17 + z * 29) >>> 0) % 13;
        // Cascading glistening tallow & red wax drip channels along the outside
        const isDripRidge = r >= 3.1 && Math.sin(ang * 5.0) > 0.52 && y >= 5;
        if (isDripRidge) {
          const isRedStreak = Math.sin(ang * 3.0) > 0.68;
          const col = isRedStreak
            ? (y >= topY - 2 ? pal.waxRedBright : pal.waxRedMid)
            : (y >= topY - 2 ? pal.waxWhiteBright : pal.waxWhiteMid);
          g.set(x, y, z, col, 'glazed_ceramic');
        } else if (isCrater && y === topY) {
          g.set(x, y, z, pal.waxWhiteBright, 'glazed_ceramic');
        } else {
          const col = y >= topY - 1
            ? pal.tallowBright
            : (hash <= 3 ? pal.tallowShade : pal.tallowMid);
          g.set(x, y, z, col, 'matte_organic');
        }
      }
    }
  }

  // Thick tallow drip spilling off the candle down onto the saucer edge
  for (let y = 4; y <= 12; y++) {
    const x = sx + 4;
    const z = sz + (y > 8 ? 0 : 1);
    if (!inBounds(x, y, z)) continue;
    g.set(x, y, z, y >= 10 ? pal.waxWhiteBright : pal.waxWhiteMid, 'glazed_ceramic');
  }

  // Charred black braided wick rising from the melted candle crater (gy = 13..17)
  for (let y = 13; y <= 17; y++) {
    const wx = sx + (y >= 16 ? 1 : 0);
    if (!inBounds(wx, y, sz)) continue;
    g.set(wx, y, sz, y === 17 ? pal.wickEmber : pal.wickChar, 'matte_organic');
  }

  // Small warm teardrop candle flame (`emissive_glow`, gy = 17..23)
  for (let y = 17; y <= 23; y++) {
    const t = (y - 17) / 6.0;
    const rFlame = t < 0.35 ? 1.55 : (1.55 * (1.0 - (t - 0.35) / 0.75));
    const lim = Math.ceil(rFlame);
    for (let dx = -lim; dx <= lim; dx++) {
      for (let dz = -lim; dz <= lim; dz++) {
        if (Math.hypot(dx, dz) > rFlame) continue;
        const x = sx + dx + (t > 0.6 ? 1 : 0);
        const z = sz + dz;
        if (!inBounds(x, y, z)) continue;
        let col = pal.flameMid;
        if (y <= 19 && Math.hypot(dx, dz) < 0.9) col = pal.flameCore;
        else if (y >= 22) col = pal.flameTip;
        g.set(x, y, z, col, 'emissive_glow');
      }
    }
  }
}

/**
 * 3. Builds the pierced square brass Cardan cipher grille plate weighing down
 * the right-center of the parchment scroll (`metallic_forged`), with six crisp
 * decoder windows cleanly carved through gy = 3..5 via `g.clear()` so the
 * grain-market cipher characters beneath remain visible.
 */
function buildBrassCipherPlate(g, pal) {
  const px = CX + 8;
  const pz = CZ - 3;
  const half = 8; // 17 x 17 voxel square plate

  // Six asymmetric Cardan grille decoder peepholes (local dx, dz rectangles)
  const windows = [
    { x0: -6, x1: -4, z0: -5, z1: -4 },
    { x0: 1, x1: 4, z0: -6, z1: -5 },
    { x0: -5, x1: -2, z0: 0, z1: 1 },
    { x0: 3, x1: 5, z0: -1, z1: 0 },
    { x0: -4, x1: -2, z0: 4, z1: 5 },
    { x0: 2, x1: 5, z0: 4, z1: 5 },
  ];

  const inWindow = (dx, dz) =>
    windows.some((w) => dx >= w.x0 && dx <= w.x1 && dz >= w.z0 && dz <= w.z1);

  for (let dx = -half; dx <= half; dx++) {
    for (let dz = -half; dz <= half; dz++) {
      // Chamfer the four outer corners of the brass square plate
      if (Math.abs(dx) === half && Math.abs(dz) === half) continue;

      const x = px + dx;
      const z = pz + dz;
      if (!inBounds(x, 3, z)) continue;

      if (inWindow(dx, dz)) {
        // Carve crisp decoder window without erasing parchment at gy = 0..2
        g.clear(x, 3, z);
        g.clear(x, 4, z);
        continue;
      }

      const isBorder = Math.abs(dx) >= half - 1 || Math.abs(dz) >= half - 1;
      const isCornerBoss = Math.abs(dx) === half - 1 && Math.abs(dz) === half - 1;
      const isIndexNotch = (dx === 0 && Math.abs(dz) === half) || (dz === 0 && Math.abs(dx) === half);
      const topY = isCornerBoss ? 5 : 4;

      for (let y = 3; y <= topY; y++) {
        if (!inBounds(x, y, z)) continue;
        let col = pal.brassMid;
        if (isCornerBoss && y === 5) col = pal.brassBright;
        else if (isIndexNotch) col = pal.brassDark;
        else if (isBorder && y === 4) col = pal.brassBright;
        else if (y === 3) col = pal.brassDark;
        else col = ((dx + dz) & 3) === 0 ? pal.brassPatina : pal.brassMid;
        g.set(x, y, z, col, 'metallic_forged');
      }
    }
  }

  // Small raised brass lifting tab on the top edge of the cipher grille
  for (let dx = -2; dx <= 2; dx++) {
    for (let dz = -half - 2; dz <= -half - 1; dz++) {
      const x = px + dx;
      const z = pz + dz;
      for (let y = 3; y <= 4; y++) {
        if (!inBounds(x, y, z)) continue;
        g.set(x, y, z, y === 4 ? pal.brassBright : pal.brassDark, 'metallic_forged');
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
  g.set = (x, y, z, color, mat) => _rawSet(x, y, z, typeof color === 'function' ? color(x, y, z) : color, mat);

  const pal = {
    // Aged parchment scroll & grain-market cipher ink (matte_organic)
    parchmentBase: paint('plaster', 0xdccaa4),
    parchmentWarm: paint('plaster', 0xc9b084),
    parchmentEdge: paint('plaster', 0x9c7f54),
    parchmentFoxing: paint('plaster', 0xb39366),
    inkDark: paint('ashlar', 0x2a2018),
    inkFaded: paint('ashlar', 0x4f3e30),
    redInk: paint('plaster', 0x8e2a22),
    // Ivory tallow candle body & charred wick (matte_organic)
    tallowBright: paint('plaster', 0xeee5cf),
    tallowMid: paint('plaster', 0xd8ccb2),
    tallowShade: paint('plaster', 0xb8a88c),
    wickChar: paint('ashlar', 0x201c1a),
    wickEmber: paint('ashlar', 0x7c3418),
    // Glistening crimson sealing wax & melted ivory tallow drips (glazed_ceramic)
    waxRedDark: paint('glaze', 0x6b141a),
    waxRedMid: paint('glaze', 0x9e1d24),
    waxRedBright: paint('glaze', 0xcc2c30),
    waxWhiteMid: paint('glaze', 0xe5dac2),
    waxWhiteBright: paint('glaze', 0xf6f0e2),
    // Tarnished brass saucer & pierced Cardan cipher plate (metallic_forged)
    brassDark: paint('metal', 0x6e511c),
    brassMid: paint('metal', 0xb48832),
    brassBright: paint('metal', 0xe2bc62),
    brassPatina: paint('metal', 0x787648),
    // Warm flickering candle flame (emissive_glow)
    flameCore: paint('glaze', 0xfff6d2),
    flameMid: paint('glaze', 0xffb844),
    flameTip: paint('glaze', 0xe8641c),
  };

  // 1. Unfurled cipher parchment scroll with hollow curled rolls & wax drips
  buildCipherParchmentScroll(g, pal);

  // 2. Dished brass candlestick, half-burnt tallow stub & warm candle flame
  buildTallowCandleAndSaucer(g, pal);

  // 3. Pierced square brass Cardan cipher grille weighing down the scroll
  buildBrassCipherPlate(g, pal);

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
  min: Object.freeze({ x: -0.132, y: 0, z: -0.092 }),
  max: Object.freeze({ x: 0.132, y: 0.096, z: 0.092 }),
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
    tag: 'prop_relic',
    bounds: DEFAULT_BOUNDS,
  }),
]);

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  itemId: ASSET_ID,
  entryId: ASSET_ID,
  packId: PACK_ID,
  name: '滴蜡密信卷',
  nameEn: 'Tallow-Dripped Cipher Parchment Scroll',
  lore: '半截残烛旁摊着滴满红白蜡泪的羊皮密卷，字句皆以粮市行话暗码写成，压着一枚黄铜译码方片。',
  category: 'relic',
  domain: 'quests_factions',
  craftTier: MASTER,
  tags: Object.freeze(['relic', 'scroll', 'parchment', 'cipher', 'candle', 'story_prop']),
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
    declaredVertices: 22000,
    maxDrawCalls: 4,
    declaredDrawCalls: 4,
    sharedMaterialKeys: Object.freeze([
      'matte_organic',
      'glazed_ceramic',
      'metallic_forged',
      'emissive_glow',
    ]),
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
