/**
 * @file src/content/packs/buildings_rural/farmlands_pastures_and_fences/p5p_stonepost_hitching_rail.js
 * Phase 5 Wave P5A33 Craft - c10_frm_stonepost_hitching_rail (石柱拴马桩横栏 / Stonepost Hitching Rail).
 * High-precision hard-surface micro-voxel rural homestead fixture sculpted at 0.03m grain:
 * continuous dressed bluestone threshold plinth supporting twin roughly chiseled octagonal
 * bluestone posts crowned with sculpted stone ball finials and hollowed forged-iron hitching rings
 * (`g.clear()` + `metallic_forged`), pierced horizontally by a burnished oak hitching beam banded
 * with forged-brass wear sleeves, and paired with a plank-built iron-strapped wooden feed trough
 * hollowed via `g.clear()` and filled with dry golden straw and oat fodder voxels (strictly zero
 * pure solid hard-surface micro-voxels), grounded stably at y = 0, groundOffsetY = 0.
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_frm_stonepost_hitching_rail';
export const id = entryId;

const VS = 0.03; // 3cm per voxel
const DIM_X = 96;
const DIM_Y = 56;
const DIM_Z = 38;

const CZ = 17;

const SIZE_M = Object.freeze([2.58, 1.53, 0.69]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'hitch_mount_rail',
      kind: 'control',
      socket: 'hitch_front_rail',
      at: Object.freeze([0, 1.02, 0.18]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'trough_fodder_inspect',
      kind: 'clue',
      socket: 'inspect_feed_trough',
      at: Object.freeze([-0.12, 0.45, 0.35]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

export const furnishingMeta = Object.freeze({
  category: 'rural_prop',
  style: 'stonepost_hitching_rail',
  portable: false,
  sizeM: SIZE_M,
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'hitch_front_rail',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.15 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.78 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.25 }) }),
    }),
    Object.freeze({
      id: 'inspect_feed_trough',
      approachLocal: Object.freeze({ position: Object.freeze({ x: -0.15, y: 0, z: 1.05 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: -0.15, y: 0, z: 0.72 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: -0.15, y: 0, z: 1.15 }) }),
    }),
  ]),
});

const PAL = Object.freeze({
  // Roughly chiseled bluestone posts, finials & threshold slab (matte_voxel)
  stoneVoid: 0x2d333b,
  stoneDeep: 0x454e59,
  stoneMid: 0x626e7a,
  stoneLight: 0x82909e,
  stoneChisel: 0xa3b0bd,

  // Polished oak hitching beam & plank feed trough (matte_voxel)
  oakDeep: 0x3b2416,
  oakDark: 0x593822,
  oakMid: 0x7d5132,
  oakPolished: 0xa67349,

  // Dry golden straw & oat fodder inside wooden trough (matte_voxel)
  hayShadow: 0x997332,
  hayGold: 0xcfa44e,
  hayPale: 0xebd084,

  // Forged-iron hitching rings, trough straps & wedge pins (metallic_forged)
  ironVoid: 0x1f2329,
  ironDark: 0x383f4a,
  ironSteel: 0x667282,
  ironHighlight: 0xa2b0c2,

  // Burnished brass/copper rail wear-sleeves & rivets (metallic_forged)
  copperDark: 0x7a4424,
  brassMid: 0xad7432,
  brassBright: 0xd9a14c,
  brassGleam: 0xf7d683,
});

function hash3(x, y, z) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  h = ((h ^ (h >> 13)) * 1274126177) | 0;
  return ((h ^ (h >> 16)) >>> 0) / 4294967295;
}

function setMat(g, x, y, z, color, mat = 'matte_voxel') {
  const xi = Math.round(x);
  const yi = Math.round(y);
  const zi = Math.round(z);
  if (xi < 0 || xi >= DIM_X || yi < 0 || yi >= DIM_Y || zi < 0 || zi >= DIM_Z) return;
  g.set(xi, yi, zi, color, mat);
}

function clearAt(g, x, y, z) {
  const xi = Math.round(x);
  const yi = Math.round(y);
  const zi = Math.round(z);
  if (xi < 0 || xi >= DIM_X || yi < 0 || yi >= DIM_Y || zi < 0 || zi >= DIM_Z) return;
  g.clear(xi, yi, zi);
}

/**
 * Long dressed bluestone threshold sleeper slab (y = 0..4) grounding both posts and the feed trough.
 */
function buildStoneThresholdPlinth(g) {
  for (let y = 0; y <= 4; y++) {
    const inset = y >= 4 ? 1 : 0;
    const x0 = 5 + inset;
    const x1 = 90 - inset;
    for (let x = x0; x <= x1; x++) {
      // Widened footing pads under the two stone posts (x=14, x=81) and forward apron under trough
      const underPost = Math.abs(x - 15) <= 9 || Math.abs(x - 80) <= 9;
      const underTrough = x >= 22 && x <= 66;
      const zMin = CZ - (underPost ? 9 : 7) + inset;
      const zMax = CZ + (underTrough ? 13 : underPost ? 9 : 7) - inset;

      const blockIdx = Math.floor(x / 14);
      const isJoint = x % 14 === 0 && x > x0 + 2 && x < x1 - 2;

      for (let z = zMin; z <= zMax; z++) {
        const isEdge = x === x0 || x === x1 || z === zMin || z === zMax;
        const n = hash3(x, y, z);
        if (y === 4 && isEdge && n < 0.16) continue;

        let col;
        if (y === 0) col = PAL.stoneVoid;
        else if (isJoint) col = PAL.stoneVoid;
        else if (y === 4 && isEdge) col = PAL.stoneChisel;
        else col = (blockIdx + (n > 0.65 ? 1 : 0)) % 2 === 0 ? PAL.stoneMid : PAL.stoneLight;

        setMat(g, x, y, z, col, 'matte_voxel');
      }
    }
  }
}

/**
 * Twin roughly chiseled octagonal bluestone posts (x = 15, x = 80, y = 4..51)
 * with stepped neck rings, sculpted spherical ball finials, and hollowed forged-iron hitching rings.
 */
function buildOctagonalStonePosts(g) {
  for (const px of [15, 80]) {
    // 1. Stepped octagonal base plinth collar (y = 4..8) & main chiseled octagonal shaft (y = 9..39)
    for (let y = 4; y <= 41; y++) {
      const isBaseCollar = y <= 7;
      const isNeckRing = y === 40 || y === 41;
      const r = isBaseCollar ? 5.6 - (y - 4) * 0.25 : isNeckRing ? 5.0 : 4.4;
      const cham = r * 1.44;

      for (let dx = -6; dx <= 6; dx++) {
        for (let dz = -6; dz <= 6; dz++) {
          const ax = Math.abs(dx);
          const az = Math.abs(dz);
          if (ax > r || az > r || ax + az > cham) continue;

          // Subtle chisel-dressed surface facet variation
          const n = hash3(px + dx, y, CZ + dz);
          const isFacetEdge = ax >= r - 0.8 || az >= r - 0.8 || ax + az >= cham - 0.8;
          if (!isBaseCollar && !isNeckRing && isFacetEdge && n < 0.08) continue;

          let col;
          if (isNeckRing) {
            col = y === 41 ? PAL.stoneChisel : PAL.stoneLight;
          } else if (isFacetEdge) {
            col = n > 0.55 ? PAL.stoneChisel : PAL.stoneLight;
          } else {
            col = n > 0.65 ? PAL.stoneLight : n > 0.25 ? PAL.stoneMid : PAL.stoneDeep;
          }
          setMat(g, px + dx, y, CZ + dz, col, 'matte_voxel');
        }
      }
    }

    // 2. Sculpted spherical bluestone ball finial on top (centered at y = 46.5, R = 4.6)
    for (let dx = -3; dx <= 3; dx++) {
      for (let dz = -3; dz <= 3; dz++) {
        if (Math.hypot(dx, dz) <= 3.0) setMat(g, px + dx, 42, CZ + dz, PAL.stoneMid, 'matte_voxel');
      }
    }
    const finY = 46.2;
    const finR = 4.8;
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        for (let dz = -5; dz <= 5; dz++) {
          const d = Math.hypot(dx, dy, dz);
          if (d > finR) continue;
          const n = hash3(px + dx, Math.round(finY + dy), CZ + dz);
          const col = dy > 2.2
            ? PAL.stoneChisel
            : dy > 0
              ? (n > 0.5 ? PAL.stoneChisel : PAL.stoneLight)
              : dy > -2.5
                ? PAL.stoneMid
                : PAL.stoneDeep;
          setMat(g, px + dx, finY + dy, CZ + dz, col, 'matte_voxel');
        }
      }
    }

    // 3. Forged-iron hitching ring staple & hanging circular ring (g.clear() hollow center) on front (+Z)
    const ringY = 26;
    const ringZ = CZ + 6;
    // Iron eye-bolt boss anchored into front of stone post
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        setMat(g, px + dx, ringY + 3 + dy, CZ + 5, dx === 0 && dy === 0 ? PAL.ironHighlight : PAL.ironDark, 'metallic_forged');
      }
    }
    setMat(g, px, ringY + 3, ringZ, PAL.ironSteel, 'metallic_forged');

    // Hanging circular forged-iron hitching ring (R_out = 3.2, R_in = 1.6 cleared via g.clear())
    for (let dx = -4; dx <= 4; dx++) {
      for (let dy = -4; dy <= 4; dy++) {
        const d = Math.hypot(dx, dy);
        if (d > 3.3) continue;
        if (d < 1.65) {
          clearAt(g, px + dx, ringY + dy, ringZ);
        } else {
          const col = dy > 1.2 ? PAL.ironHighlight : dy < -1.5 ? PAL.ironVoid : PAL.ironSteel;
          setMat(g, px + dx, ringY + dy, ringZ, col, 'metallic_forged');
        }
      }
    }
  }
}

/**
 * Heavy burnished oak hitching rail mortised through both stone posts (x = 7..88, y = 32..37, z = CZ),
 * wrapped with four forged-brass/copper wear sleeves and pinned with iron through-wedges.
 */
function buildBrassBoundOakRail(g) {
  const railY = 34.5;
  const railR = 2.65;

  for (let x = 7; x <= 88; x++) {
    // Four forged-brass/copper wear-sleeves flanking the stone posts and mid-span tying zones
    const isBrassBand =
      (x >= 21 && x <= 25) ||
      (x >= 44 && x <= 51) ||
      (x >= 70 && x <= 74) ||
      x === 8 || x === 9 || x === 86 || x === 87;
    const effR = isBrassBand ? railR + 0.45 : railR;
    const rb = Math.ceil(effR);

    for (let dy = -rb; dy <= rb; dy++) {
      for (let dz = -rb; dz <= rb; dz++) {
        const d = Math.hypot(dy, dz);
        if (d > effR) continue;
        const py = Math.round(railY + dy);
        const pz = CZ + dz;

        if (isBrassBand) {
          const isRivet = (x === 23 || x === 46 || x === 49 || x === 72) && (Math.abs(dz) >= 2 && dy === 0);
          const col = isRivet
            ? PAL.brassGleam
            : dy >= 2
              ? PAL.brassGleam
              : dy >= 0
                ? PAL.brassBright
                : dy >= -2
                  ? PAL.brassMid
                  : PAL.copperDark;
          setMat(g, x, py, pz, col, 'metallic_forged');
        } else {
          // Polished weathered oak beam with longitudinal wood-grain & bridle-wear variation
          const isEndCap = x === 7 || x === 88;
          const grain = hash3(x, py, pz);
          const streak = Math.sin(x * 0.55 + dy * 1.3 + dz * 0.8);
          let col;
          if (isEndCap) {
            col = (dy + dz) % 2 === 0 ? PAL.oakDeep : PAL.oakDark;
          } else if (dy >= 2) {
            col = grain > 0.38 || streak > 0.2 ? PAL.oakPolished : PAL.oakMid;
          } else if (dy >= 0) {
            col = grain > 0.72 ? PAL.oakPolished : (grain < 0.26 || streak < -0.55 ? PAL.oakDark : PAL.oakMid);
          } else if (dy >= -1) {
            col = grain > 0.65 ? PAL.oakMid : (grain < 0.25 ? PAL.oakDeep : PAL.oakDark);
          } else {
            col = grain > 0.7 ? PAL.oakDark : PAL.oakDeep;
          }
          setMat(g, x, py, pz, col, 'matte_voxel');
        }
      }
    }
  }

  // Forged-iron locking through-pins wedged vertically through the rail outside both posts (x = 9, x = 86)
  for (const wx of [9, 86]) {
    for (let y = 30; y <= 39; y++) {
      if (y >= 32 && y <= 37) continue;
      setMat(g, wx, y, CZ, y === 39 ? PAL.ironHighlight : PAL.ironDark, 'metallic_forged');
    }
  }
}

/**
 * Half-length trapezoidal plank-built wooden feed trough (x = 24..64, y = 4..18, z = CZ - 2 .. CZ + 11)
 * banded with forged-iron straps, hollowed cleanly via g.clear() and filled halfway with dry
 * golden straw & oat fodder voxels (strictly zero water/vegetation).
 */
function buildWoodenFeedTrough(g) {
  const x0 = 24;
  const x1 = 64;
  const tzCenter = CZ + 5;

  // Four stout oak trestle legs resting solidly on the stone plinth (y = 4..9)
  for (const lx of [28, 30, 58, 60]) {
    for (let y = 4; y <= 9; y++) {
      for (let dz = -5; dz <= 5; dz++) {
        // Cross-leg A-frame taper
        const legSpan = 5 - Math.floor((y - 4) * 0.35);
        if (Math.abs(dz) < legSpan - 1 || Math.abs(dz) > legSpan) continue;
        setMat(g, lx, y, tzCenter + dz, y === 4 ? PAL.oakDeep : PAL.oakDark, 'matte_voxel');
      }
    }
    // Horizontal cross-stretcher joining front & rear trough legs (y = 6..7)
    for (let dz = -4; dz <= 4; dz++) {
      setMat(g, lx, 6, tzCenter + dz, PAL.oakDeep, 'matte_voxel');
      setMat(g, lx, 7, tzCenter + dz, PAL.oakMid, 'matte_voxel');
    }
  }

  // Trapezoidal plank-built trough box (y = 8..18, flaring wider toward top rim)
  for (let y = 8; y <= 18; y++) {
    const t = (y - 8) / 10;
    const halfZ = Math.round(4.2 + t * 2.2);
    const curX0 = x0 + Math.round((1 - t) * 1.5);
    const curX1 = x1 - Math.round((1 - t) * 1.5);

    for (let x = curX0; x <= curX1; x++) {
      for (let dz = -halfZ; dz <= halfZ; dz++) {
        const isWallX = x <= curX0 + 1 || x >= curX1 - 1;
        const isWallZ = Math.abs(dz) >= halfZ - 1;
        const isBottom = y <= 9;

        if (!isBottom && !isWallX && !isWallZ) {
          // Hollow trough basin via g.clear()
          clearAt(g, x, y, tzCenter + dz);
          continue;
        }

        // Forged-iron reinforcement straps at both trough ends and center
        const isIronStrap =
          (x === curX0 + 2 || x === curX1 - 2 || x === 44) &&
          (Math.abs(dz) === halfZ || y === 18);
        const isRim = y === 18;

        if (isIronStrap) {
          const col = y === 18 || y === 13 ? PAL.ironHighlight : PAL.ironDark;
          setMat(g, x, y, tzCenter + dz, col, 'metallic_forged');
        } else {
          const isPlankSeam = y === 11 || y === 15;
          const col = isPlankSeam
            ? PAL.oakDeep
            : isRim
              ? PAL.oakPolished
              : (x + y) % 5 === 0
                ? PAL.oakDark
                : PAL.oakMid;
          setMat(g, x, y, tzCenter + dz, col, 'matte_voxel');
        }
      }
    }
  }

  // Dry golden straw & oat fodder mounded inside the hollowed trough basin (y = 10..15)
  for (let x = x0 + 3; x <= x1 - 3; x++) {
    for (let dz = -4; dz <= 4; dz++) {
      const nx = (x - 44) / 18;
      const nz = dz / 4.2;
      const mound = 13.5 + (1 - nx * nx * 0.5) * 1.6 - nz * nz * 0.9 + Math.sin(x * 0.55 + dz * 0.8) * 0.85;
      const topH = Math.min(16, Math.round(mound));
      for (let y = 10; y <= topH; y++) {
        const n = hash3(x, y, tzCenter + dz);
        const col = y === topH
          ? (n > 0.55 ? PAL.hayPale : PAL.hayGold)
          : (n > 0.5 ? PAL.hayGold : PAL.hayShadow);
        setMat(g, x, y, tzCenter + dz, col, 'matte_voxel');
      }
    }
  }
}

/**
 * Dual-signature build entry point.
 */
export function build(idOrCtx = {}, maybeCtx) {
  const isStr = typeof idOrCtx === 'string';
  const resolvedId = isStr && idOrCtx.trim() ? idOrCtx : entryId;
  const ctx = (isStr ? maybeCtx : idOrCtx) || {};
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);

  buildStoneThresholdPlinth(g);
  buildOctagonalStonePosts(g);
  buildBrassBoundOakRail(g);
  buildWoodenFeedTrough(g);

  g.pruneFloatingVoxels({ policy: 'ground' });
  typeof ctx.inspectGrid === "function" && ctx.inspectGrid(g, 'root');

  return finish(resolvedId, g, ctx, {
    atomicSpec,
    furnishingMeta,
    groundOffsetY: 0,
  });
}

export const buildVisual = build;

export default Object.freeze({
  id,
  entryId,
  name: '石柱拴马桩横栏',
  nameEn: 'Stonepost Hitching Rail',
  build,
  buildVisual,
  atomicSpec,
  furnishingMeta,
});
