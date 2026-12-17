/**
 * @file src/content/packs/quests_factions/living_world_story_props_and_clues/p5r_sty_veteran_iron_medal_case.js
 * Session 5 Phase 5 - Wave P5F22 Seat 4 (Scarred Frontier Iron Medal Display Case).
 *
 * Implements the V3.2 Mastercraft story clue relic
 * `c11_sty_veteran_iron_medal_case`
 * (`pack_c11_living_world_story_props_and_clues`):
 * - Weathered frontier oak presentation case grounded strictly flush at y = 0
 *   across both LOD0 and LOD1 (`matte_organic`), reinforced with aged brass
 *   corner guards, twin rear barrel hinges, and a front hook-and-loop latch
 *   (`metallic_forged`).
 * - Faded olive-drab military wool felt cushion (`matte_organic`) with a
 *   recessed bed carved via `g.clear()`, cradling a scarred black-iron
 *   cross-star medal (`metallic_forged`) whose upper-right arm bears a sharp
 *   battle-chipped notch (`g.clear()` + bright fractured-steel bevel).
 * - Washed-out, bleached regimental ribbon sculpted purely in solid
 *   micro-voxels (`matte_organic`, pure solid voxels) looping from the iron
 *   suspension eyelet and draping over the faded felt bed.
 * - Open hinged wooden lid tilted back at ~102 degrees, lined with faded wool
 *   and an inscribed fallen-comrades memorial plate & stitched roll recording
 *   the names etched onto the medal's reverse.
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { grid, paint, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c11_sty_veteran_iron_medal_case';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c11_living_world_story_props_and_clues';
export const VOXEL_SIZE = 0.004;

const VS = VOXEL_SIZE;
const GRID_W = 60;
const GRID_H = 44;
const GRID_D = 56;
const CX = 30;
const CZ = 28;
const BZ = CZ + 4; // Slight forward shift to center overall footprint with open tilted lid

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '老兵铁勋章',
  nameEn: 'Scarred Frontier Iron Medal Display Case',
  category: 'relic',
  subCategory: 'story_clue_military_medal_case',
  voxelSizeMeters: VOXEL_SIZE,
  clue: Object.freeze({ role: 'frontier_veteran_fallen_comrades_medal' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['medal_case', 'iron_medal', 'ribbon', 'veteran', 'clue', 'relic']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.215, 0.19, 0.195]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.215, 0.19, 0.195]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'inspect_fallen_comrades_inscription',
      kind: 'inspect',
      offset: Object.freeze([0, 0.09, 0.16]),
    }),
  ]),
});

export const kineticParts = Object.freeze([]);

function inBounds(x, y, z) {
  return x >= 1 && x < GRID_W - 1 && y >= 0 && y < GRID_H - 1 && z >= 1 && z < GRID_D - 1;
}

function setV(g, x, y, z, col, mat) {
  if (!inBounds(x, y, z)) return;
  const hex = typeof col === 'function' ? col(x, y, z) : col;
  if (hex) g.set(x, y, z, hex, mat);
}

/**
 * 1. Builds the weathered wooden presentation case base grounded strictly flush
 * at gy = 0..12, reinforced with forged brass corner guards, front latch clasp,
 * twin rear hinges, and lined with faded military wool felt.
 */
function buildCaseBaseAndMilitaryFelt(g, pal) {
  const hw = 20;
  const hd = 14;

  // Weathered military oak/cedar lower case (gy = 0..12)
  for (let y = 0; y <= 12; y++) {
    const swell = y <= 2 ? 1 : 0;
    const xLim = hw + swell;
    const zLim = hd + swell;

    for (let dx = -xLim; dx <= xLim; dx++) {
      for (let dz = -zLim; dz <= zLim; dz++) {
        // Subtle chamfered outer corners
        if (Math.abs(dx) === xLim && Math.abs(dz) === zLim) continue;

        const x = CX + dx;
        const z = BZ + dz;
        if (!inBounds(x, y, z)) continue;

        const isOuterWall = Math.abs(dx) >= xLim - 2 || Math.abs(dz) >= zLim - 2;
        const isBottomFloor = y <= 3;

        if (isBottomFloor || isOuterWall) {
          // Aged brass corner reinforcement brackets at lower & upper box corners
          const isCornerGuard =
            Math.abs(dx) >= xLim - 3 &&
            Math.abs(dz) >= zLim - 3 &&
            (y === 2 || y === 3 || y === 10 || y === 11);

          // Recessed horizontal molding groove along outer walls at y = 6
          const isMoldingGroove =
            y === 6 &&
            (Math.abs(dx) === xLim || Math.abs(dz) === zLim) &&
            Math.abs(dx) < xLim - 3 &&
            Math.abs(dz) < zLim - 3;

          if (isCornerGuard) {
            const brassCol = y === 3 || y === 11 ? pal.brassBright : pal.brassMid;
            setV(g, x, y, z, brassCol, 'metallic_forged');
          } else {
            let col = pal.woodMid;
            if (y === 0) col = pal.woodDark;
            else if (y === 12) col = pal.woodRim;
            else if (isMoldingGroove) col = pal.woodDark;
            else if (((x * 7 + y * 5 + z * 11) >>> 0) % 13 === 0) col = pal.woodWear;
            else if (((x * 3 + y * 13 + z * 5) >>> 0) % 9 === 0) col = pal.woodDark;
            setV(g, x, y, z, col, 'matte_organic');
          }
        } else {
          // Cleanly carve interior cavity via g.clear() before laying military wool felt
          g.clear(x, y, z);
        }
      }
    }
  }

  // Front forged brass clasp escutcheon & catch loop (z = BZ + hd + 1, gy = 7..12)
  for (let dx = -3; dx <= 3; dx++) {
    for (let y = 7; y <= 12; y++) {
      if (Math.abs(dx) === 3 && (y === 7 || y === 12)) continue;
      const x = CX + dx;
      const z = BZ + hd + 1;
      const isCatchBar = Math.abs(dx) <= 1 && (y === 9 || y === 10);
      setV(g, x, y, z, isCatchBar ? pal.brassBright : pal.brassDark, 'metallic_forged');
      if (isCatchBar) {
        setV(g, x, y, z + 1, pal.brassBright, 'metallic_forged');
      }
    }
  }

  // Twin forged brass rear barrel hinges connecting base and open lid (z = BZ - hd - 1, gy = 10..14)
  for (const hx of [CX - 11, CX + 11]) {
    for (let dx = -2; dx <= 2; dx++) {
      for (let y = 10; y <= 14; y++) {
        const x = hx + dx;
        const z = BZ - hd - 1;
        const col = y === 12 ? pal.brassBright : (Math.abs(dx) === 2 ? pal.brassDark : pal.brassMid);
        setV(g, x, y, z, col, 'metallic_forged');
      }
    }
  }

  // Faded olive-drab military wool felt cushion inside the box cavity (gy = 4..9)
  // Gently sloped upward toward the rear (-z) to present the medal toward the viewer
  for (let dx = -17; dx <= 17; dx++) {
    for (let dz = -11; dz <= 11; dz++) {
      const x = CX + dx;
      const z = BZ + dz;
      const slopeBoost = dz < -3 ? 1 : 0;
      const topY = 8 + slopeBoost;

      // Subtle darker unfaded wool border near the inner wooden frame
      const nearWall = Math.abs(dx) >= 15 || Math.abs(dz) >= 9;

      for (let y = 4; y <= topY; y++) {
        const hash = ((x * 17 + y * 11 + z * 23) >>> 0) % 13;
        let col = pal.feltMid;
        if (nearWall) col = pal.feltUnfaded;
        else if (y === topY && hash <= 3) col = pal.feltFadedLight;
        else if (hash <= 2) col = pal.feltShadow;
        setV(g, x, y, z, col, 'matte_organic');
      }
    }
  }
}

/**
 * 2. Sculpts the washed-out, sun-bleached regimental ribbon purely in solid
 * micro-voxels (`matte_organic`, pure solid voxels), looping from the top of
 * the iron medal toward the left side of the felt bed with soft pleats and
 * faded crimson/cream/slate regimental stripes.
 */
function buildFadedMilitaryRibbon(g, pal) {
  // Upper folded ribbon loop behind/above the medal suspension ring (dx = -6..10, dz = -10..-3)
  for (let dx = -5; dx <= 5; dx++) {
    for (let dz = -10; dz <= -2; dz++) {
      const x = CX + 3 + dx;
      const z = BZ + dz;
      // Gentle draped ribbon pleat along Z
      const wave = Math.round(Math.sin(dz * 0.65) * 0.6);
      const baseY = 9 + (dz < -3 ? 1 : 0);
      const topY = baseY + 1 + (Math.abs(dx) <= 3 && dz <= -5 ? 1 : 0) + Math.max(0, wave);

      // Vertical regimental stripe pattern: faded pale crimson outer bands, bleached off-white center, thin slate edge
      const adx = Math.abs(dx);
      let col = pal.ribbonBleached;
      if (adx === 5) col = pal.ribbonSlate;
      else if (adx >= 3) col = pal.ribbonFadedRed;
      else if (adx === 2) col = pal.ribbonFadedPink;
      else if (((x * 5 + z * 7) >>> 0) % 7 === 0) col = pal.ribbonShadow;

      for (let y = baseY; y <= topY; y++) {
        setV(g, x, y, z, col, 'matte_organic');
      }
    }
  }

  // Trailing tail of the washed-out ribbon sweeping left across the felt bed (dx = -15..-2, dz = -7..5)
  for (let t = 0; t <= 16; t++) {
    const u = t / 16;
    const centerX = Math.round(CX + 1 - u * 15);
    const centerZ = Math.round(BZ - 6 + u * 10 + Math.sin(u * Math.PI) * 2.2);
    const rippleY = Math.round(Math.sin(u * Math.PI * 2.5) * 0.7);
    const halfSpan = t >= 14 ? 3 : 4;

    for (let s = -halfSpan; s <= halfSpan; s++) {
      // V-notched swallowtail / frayed ribbon end at t >= 15
      if (t >= 15 && Math.abs(s) <= 1) continue;

      const x = centerX + Math.round(s * 0.35);
      const z = centerZ + s;
      const baseY = 9 + (z < BZ - 3 ? 1 : 0);
      const topY = baseY + 1 + Math.max(0, rippleY);

      const as = Math.abs(s);
      let col = pal.ribbonBleached;
      if (as >= 4) col = pal.ribbonSlate;
      else if (as >= 2) col = pal.ribbonFadedRed;
      else if (as === 1) col = pal.ribbonFadedPink;

      for (let y = baseY; y <= topY; y++) {
        setV(g, x, y, z, col, 'matte_organic');
      }
    }
  }
}

/**
 * 3. Sculpts the scarred black-iron cross-star medal (`metallic_forged`)
 * resting on the faded military wool bed:
 * - Flared four-arm frontier iron cross with four shorter diagonal star rays
 *   and a raised central frontier-emblem boss.
 * - Upper-right arm cleanly chipped away via `g.clear()` leaving jagged bright
 *   fractured-steel facets along the battle-damaged edge.
 * - Forged iron suspension eyelet ring at the top (-z) with aperture cleared
 *   via `g.clear()`.
 */
function buildChippedIronCrossMedal(g, pal) {
  const mx = CX + 3;
  const mz = BZ + 3;
  const baseY = 9;

  // Slightly depress the felt directly under the medal silhouette for a nested fit
  for (let dx = -9; dx <= 9; dx++) {
    for (let dz = -9; dz <= 9; dz++) {
      const r = Math.hypot(dx, dz);
      if (r <= 8.5) {
        g.clear(mx + dx, baseY, mz + dz);
      }
    }
  }

  // Sculpt the black-iron cross-star body (gy = 9..12)
  for (let dx = -9; dx <= 9; dx++) {
    for (let dz = -9; dz <= 9; dz++) {
      const adx = Math.abs(dx);
      const adz = Math.abs(dz);
      const r = Math.hypot(dx, dz);

      // Flared Maltese/Iron Cross arm geometry (widens slightly toward tips)
      const inVertArm = adz <= 8 && adx <= 2.1 + adz * 0.22;
      const inHorizArm = adx <= 8 && adz <= 2.1 + adx * 0.22;
      // Four diagonal star rays tucked between the cross arms
      const inDiagRay = r <= 6.2 && Math.abs(adx - adz) <= 1.35;

      if (!inVertArm && !inHorizArm && !inDiagRay) continue;

      const x = mx + dx;
      const z = mz + dz;

      // Battle-chipped notch on the upper-right cross arm & ray (dx >= 4, dz <= -1, dx - dz >= 7)
      const isChippedAway = dx >= 4 && dz <= -1 && (dx - dz >= 7 || (dx >= 6 && dz <= -2));
      if (isChippedAway) {
        for (let y = baseY; y <= baseY + 4; y++) {
          g.clear(x, y, z);
        }
        continue;
      }

      // Check if adjacent to the chipped notch to paint exposed bright fractured steel
      const isFractureEdge = dx >= 3 && dz <= 0 && (dx - dz >= 5.5 && dx - dz < 7.2);

      // Raised bevel rim & central embossed frontier-star boss
      const isCenterBoss = r <= 2.7;
      const isOuterRim =
        (inVertArm && (adz >= 7 || adx >= 1.4 + adz * 0.22)) ||
        (inHorizArm && (adx >= 7 || adz >= 1.4 + adx * 0.22));

      let topY = baseY + 2;
      if (isCenterBoss) topY = baseY + 3;
      else if (isOuterRim) topY = baseY + 2;
      else if (inDiagRay && !inVertArm && !inHorizArm) topY = baseY + 1;

      for (let y = baseY; y <= topY; y++) {
        let col = pal.ironCore;
        if (isFractureEdge) {
          col = y === topY ? pal.steelChipBright : pal.steelChipMid;
        } else if (isCenterBoss && y === topY) {
          col = r <= 1.2 ? pal.ironSilverRim : pal.ironHighlight;
        } else if (isOuterRim && y === topY) {
          col = pal.ironSilverRim;
        } else if (y === baseY) {
          col = pal.ironDeep;
        } else if (((x * 11 + z * 7) >>> 0) % 9 === 0) {
          col = pal.ironDeep;
        }
        setV(g, x, y, z, col, 'metallic_forged');
      }
    }
  }

  // Forged iron suspension eyelet ring at top of cross (mz - 9 .. mz - 11, gy = 10..12)
  for (let dx = -2; dx <= 2; dx++) {
    for (let dz = -11; dz <= -8; dz++) {
      const dist = Math.hypot(dx, dz + 9.5);
      const x = mx + dx;
      const z = mz + dz;
      if (dist <= 0.9) {
        // Clear inner eyelet opening via g.clear()
        g.clear(x, baseY + 1, z);
        g.clear(x, baseY + 2, z);
      } else if (dist <= 2.1) {
        setV(g, x, baseY + 1, z, pal.ironHighlight, 'metallic_forged');
        if (dist <= 1.8) {
          setV(g, x, baseY + 2, z, pal.ironSilverRim, 'metallic_forged');
        }
      }
    }
  }
}

/**
 * 4. Builds the open hinged weathered oak lid tilted back at ~102 degrees from
 * the rear brass hinges (`gy = 12..37`), lined inside with faded wool felt and
 * a crisp brass-and-linen memorial plaque recording the fallen comrades' names
 * engraved on the medal's reverse.
 */
function buildOpenLidWithComradesInscription(g, pal) {
  const hingeY = 12.5;
  const hingeZ = BZ - 14;
  const backTilt = 0.21; // ~12 degrees past vertical for clean display angle
  const sinT = Math.sin(backTilt);
  const cosT = Math.cos(backTilt);

  const hw = 20;
  const lidLen = 25;

  for (let u = -hw; u <= hw; u++) {
    for (let v = 0; v <= lidLen; v++) {
      // Chamfered lid corners
      if (Math.abs(u) === hw && (v === 0 || v === lidLen)) continue;

      const isRim = Math.abs(u) >= hw - 2 || v <= 2 || v >= lidLen - 2;
      const maxThick = isRim ? 4 : 3;

      for (let w = 0; w < maxThick; w++) {
        const x = CX + u;
        const y = Math.round(hingeY + v * cosT - w * sinT);
        const z = Math.round(hingeZ - v * sinT - w * cosT);
        if (!inBounds(x, y, z)) continue;

        // Inner face of the open lid (w === 0): faded felt framing the fallen-comrades memorial inscription plate
        if (w === 0 && !isRim) {
          const inPlaque = Math.abs(u) <= 13 && v >= 5 && v <= 19;
          if (inPlaque) {
            const isFrameBorder = Math.abs(u) === 13 || v === 5 || v === 19;
            const isCornerRivet =
              Math.abs(u) === 12 && (v === 6 || v === 18);
            // Four crisp horizontal engraved rows of fallen comrades' names
            const isNameRow =
              (v === 16 || v === 13 || v === 10 || v === 8) &&
              Math.abs(u) <= 10 &&
              ((u + v * 3) % 4 !== 0);
            // Tiny iron-cross crest centered at top of the memorial plate
            const isTopCrest =
              (Math.abs(u) <= 1 && v === 17) || (u === 0 && v >= 16 && v <= 18);

            if (isCornerRivet || isFrameBorder) {
              setV(g, x, y, z, isCornerRivet ? pal.brassBright : pal.brassMid, 'metallic_forged');
            } else if (isTopCrest) {
              setV(g, x, y, z, pal.ironSilverRim, 'metallic_forged');
            } else if (isNameRow) {
              setV(g, x, y, z, pal.engravedInk, 'matte_organic');
            } else {
              const isInnerEdge = Math.abs(u) === 12 || v === 6 || v === 18;
              setV(g, x, y, z, isInnerEdge ? pal.linenAged : pal.linenPale, 'matte_organic');
            }
          } else {
            const feltCol = ((x * 13 + y * 7) >>> 0) % 5 === 0 ? pal.feltUnfaded : pal.feltMid;
            setV(g, x, y, z, feltCol, 'matte_organic');
          }
          continue;
        }

        // Exterior lid face: weathered oak with a horizontal brass frontier-corps inlay bar
        const isExteriorInlay =
          w === maxThick - 1 &&
          ((Math.abs(u) <= 11 && (v === 11 || v === 13)) ||
            (Math.abs(u) <= 2 && v >= 9 && v <= 15));
        if (isExteriorInlay) {
          setV(g, x, y, z, pal.brassMid, 'metallic_forged');
        } else {
          let col = pal.woodMid;
          if (isRim && w === 0) col = pal.woodRim;
          else if (((x * 5 + y * 3 + z * 7) >>> 0) % 11 === 0) col = pal.woodDark;
          else if (((x * 7 + v * 13) >>> 0) % 17 === 0) col = pal.woodWear;
          setV(g, x, y, z, col, 'matte_organic');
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

  const pal = {
    // Weathered military oak display case (`matte_organic`)
    woodDark: paint('timber', 0x2f2118),
    woodMid: paint('timber', 0x4c3626),
    woodRim: paint('timber', 0x644934),
    woodWear: paint('timber', 0x7b5d44),
    // Faded olive-drab military wool felt lining (`matte_organic`)
    feltShadow: paint('silk', 0x373c2e),
    feltUnfaded: paint('silk', 0x48503c),
    feltMid: paint('silk', 0x626b54),
    feltFadedLight: paint('silk', 0x7d866e),
    // Washed-out bleached regimental ribbon (`matte_organic`, pure solid micro-voxels)
    ribbonBleached: paint('silk', 0xdcd6c8),
    ribbonShadow: paint('silk', 0xbab3a4),
    ribbonFadedPink: paint('silk', 0xc9a39b),
    ribbonFadedRed: paint('silk', 0xa6746e),
    ribbonSlate: paint('silk', 0x787e82),
    // Memorial inscription linen & dark etched name lettering (`matte_organic`)
    linenPale: paint('plaster', 0xe6decb),
    linenAged: paint('plaster', 0xc8bca2),
    engravedInk: paint('timber', 0x2a241e),
    // Scarred black-iron cross medal & fractured steel chip (`metallic_forged`)
    ironDeep: paint('metal', 0x1e2228),
    ironCore: paint('metal', 0x30363f),
    ironHighlight: paint('metal', 0x4a525e),
    ironSilverRim: paint('metal', 0x7a8492),
    steelChipMid: paint('metal', 0x9aa6b4),
    steelChipBright: paint('metal', 0xcfd9e4),
    // Aged brass hinges, corner guards, clasp & memorial frame (`metallic_forged`)
    brassDark: paint('metal', 0x7e5f28),
    brassMid: paint('metal', 0xb2893b),
    brassBright: paint('metal', 0xd8b15a),
  };

  // 1. Weathered wooden presentation box base, brass hardware & faded army-wool lining
  buildCaseBaseAndMilitaryFelt(g, pal);

  // 2. Washed-out regimental ribbon sculpted in solid micro-voxels
  buildFadedMilitaryRibbon(g, pal);

  // 3. Chipped black-iron cross-star medal with bright steel fracture & eyelet
  buildChippedIronCrossMedal(g, pal);

  // 4. Open hinged wooden lid with fallen-comrades memorial inscription plate
  buildOpenLidWithComradesInscription(g, pal);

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
  min: Object.freeze({ x: -0.108, y: 0, z: -0.098 }),
  max: Object.freeze({ x: 0.108, y: 0.19, z: 0.098 }),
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
  name: '老兵铁勋章',
  nameEn: 'Scarred Frontier Iron Medal Display Case',
  lore: '褪色军呢衬底木盒内躺着一枚崩角黑铁十字星勋章，绶带虽已洗得发白，背面阵亡同袍刻名依旧清晰。',
  category: 'relic',
  domain: 'quests_factions',
  craftTier: MASTER,
  tags: Object.freeze(['relic', 'medal_case', 'iron_medal', 'ribbon', 'veteran', 'story_prop']),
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
    declaredPrimitives: 2,
    maxVertices: 40000,
    declaredVertices: 24000,
    maxDrawCalls: 4,
    declaredDrawCalls: 2,
    sharedMaterialKeys: Object.freeze(['matte_organic', 'metallic_forged']),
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
