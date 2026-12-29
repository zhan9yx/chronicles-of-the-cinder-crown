/**
 * @file src/content/packs/weapons_tools/p3w_steppe_horn_cavalry_recurve_bow.js
 * Wave P3A14 - Portable Ranged Weapon (AtomicSpec v1 `item`):
 * `c2_wep_steppe_horn_cavalry_recurve_bow` - 草原筋角骑兵反曲弓
 * (Steppe Horn-and-Sinew Composite Cavalry Recurve Bow).
 *
 * Sculpted at 7mm voxel resolution (human 1.75m scale, ~1.15m strung height, resting on Y = 0
 * without any welded base):
 *  - Authentic M-curved double-recurve composite limbs: striated dark water-buffalo/argali horn
 *    belly, laminated timber core, pale birch-bark outer wrapping with dark lenticel flecks, and
 *    crimson silk/sinew splice bindings.
 *  - Silver-and-bronze engraved string bridge pads (`brass` / `forged_metal`) at both siyah knees,
 *    carved ivory/bone nock overlays (`plaster`) at upper & lower ear tips.
 *  - Crimson stitched leather grip (`fur`) with bone arrow-pass plate and gilt-bronze ferrules.
 *  - Continuous taut sinew bowstring (`silk`) with crimson center serving wrap & brass nocking collar
 *    (reinforced to 2x2 at LOD1+ so it never breaks under `lodStep: 2`).
 */

import {
  finish,
  grid,
  paint,
} from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c2_wep_steppe_horn_cavalry_recurve_bow';

const VS = 0.007; // 7mm crisp composite bowyer craft (<= 0.010m)
const DIM_X = 52; // 0.364m front-to-back grid span
const DIM_Y = 166; // 1.162m vertical grid span
const DIM_Z = 16; // 0.112m width grid span
const CY = 82;
const CZ = 8;

const MAT_BRASS = 'brass';
const MAT_STEEL = 'forged_metal';
const MAT_TIMBER = 'timber';
const MAT_HORN = 'plaster';
const MAT_LEATHER = 'fur';
const MAT_SILK = 'silk';

// Exact outer bounding dimensions in meters (aligned to measured build bounds)
const SIZE_M = Object.freeze([0.203, 1.155, 0.049]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'weapon',
      'recurve_bow',
      'bow',
      'ranged_weapon',
      'steppe_weapon',
    ]),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: SIZE_M,
      }),
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: SIZE_M,
      }),
      Object.freeze({
        kind: 'cargo',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: SIZE_M,
      }),
    ]),
  }),
});

/**
 * Computes the front-to-back X centerline of the strung double-recurve steppe bow
 * as a function of normalized distance u in [0, 1] from the grip center (y = 82).
 * Archer/string is on -X (x = 13), target/back of bow is on +X (x = 41).
 */
function bowCurveX(u) {
  if (u <= 0.12) {
    // Set-back riser grip (deflexed center at x = 35 -> fadeout x = 37)
    const t = u / 0.12;
    return 35 + 2.2 * t * t;
  }
  if (u <= 0.40) {
    // Forward-arching inner composite limb cresting at x = 40.5
    const t = (u - 0.12) / 0.28;
    return 37.2 + 3.3 * Math.sin(t * Math.PI * 0.5);
  }
  if (u <= 0.74) {
    // Sweeping outer working limb curving strongly backward toward siyah knee (x = 40.5 -> 21.5)
    const t = (u - 0.40) / 0.34;
    const ease = 0.5 - 0.5 * Math.cos(t * Math.PI);
    return 40.5 - 19.0 * ease;
  }
  // Rigid recurve siyah ear angled cleanly back to string nock at x = 13.5
  const t = (u - 0.74) / 0.26;
  return 21.5 - 8.0 * Math.pow(t, 0.92);
}

/**
 * Limb half-width along Z (wider flat composite limbs, tapering to narrow rigid siyahs).
 */
function limbHalfZ(u) {
  if (u <= 0.11) return 2; // compact ergonomic wrapped grip
  if (u <= 0.58) return 3; // broad flat horn-and-birch working limb
  if (u <= 0.78) return 2; // siyah splice transition
  return 1; // sleek narrow horn/bone siyah ear
}

function alignFloorToZero(handle) {
  if (!handle || !handle.object3D) return;
  const buffers = handle.object3D.buffers;
  let minY = Infinity;
  if (Array.isArray(buffers)) {
    for (let i = 0; i < buffers.length; i += 1) {
      const pos = buffers[i]?.positions;
      if (!pos) continue;
      for (let k = 0; k < pos.length; k += 3) {
        if (pos[k + 1] < minY) minY = pos[k + 1];
      }
    }
  }
  if (Number.isFinite(minY) && Math.abs(minY) > 1e-6) {
    const shift = -minY;
    for (let i = 0; i < buffers.length; i += 1) {
      const buf = buffers[i];
      if (!buf || !buf.positions) continue;
      const pos = buf.positions;
      for (let k = 0; k < pos.length; k += 3) {
        pos[k + 1] += shift;
      }
      if (buf.bounds && buf.bounds.min && buf.bounds.max) {
        buf.bounds.min.y = +(buf.bounds.min.y + shift).toFixed(4);
        buf.bounds.max.y = +(buf.bounds.max.y + shift).toFixed(4);
      }
    }
    if (handle.bounds && handle.bounds.min && handle.bounds.max) {
      handle.bounds.min.y = +(handle.bounds.min.y + shift).toFixed(4);
      handle.bounds.max.y = +(handle.bounds.max.y + shift).toFixed(4);
    }
    if (handle.object3D.bounds && handle.object3D.bounds !== handle.bounds && handle.object3D.bounds.min && handle.object3D.bounds.max) {
      handle.object3D.bounds.min.y = +(handle.object3D.bounds.min.y + shift).toFixed(4);
      handle.object3D.bounds.max.y = +(handle.object3D.bounds.max.y + shift).toFixed(4);
    }
  }
  handle.groundOffsetY = 0;
}

function buildSteppeRecurveBow(g, lodLevel) {
  const coarse = (fn, step = 2) => (x, y, z) => fn(
    Math.floor(x / step) * step,
    Math.floor(y / step) * step,
    Math.floor(z / step) * step
  );

  // Authentic steppe composite bow palette (>= 12 distinct tones)
  const hornDark = 0x221e1d;
  const hornStreak = 0x4a3b2e;
  const woodCore = coarse(paint('timber', 0x7d4c2b), 2);
  const siyahWood = coarse(paint('timber', 0x5c301c), 2);
  const birchLight = coarse(paint('timber', 0xe4d5b7), 2);
  const birchWarm = 0xcbb68e;
  const birchFleck = 0x6b5138;
  const crimsonLeather = 0x9c221e;
  const crimsonDark = 0x6e1513;
  const crimsonStitch = 0xc93b32;
  const boneIvory = 0xf0e6d0;
  const boneShade = 0xd6c7a8;
  const sinewCord = 0xe8dcc2;
  const sinewTwist = 0xcfc0a0;

  const silverBright = 0xd6dfe8;
  const silverShade = 0x9aa6b5;
  const bronzeGilt = 0xd9a845;
  const bronzeDark = 0x8f6628;

  // ---------------------------------------------------------------------------
  // 1. Double-recurve composite bow limbs, grip, birch bark back & horn belly
  // ---------------------------------------------------------------------------
  for (let y = 0; y <= 164; y++) {
    const dy = y - CY;
    const u = Math.min(1, Math.abs(dy) / 82);
    const cx = Math.round(bowCurveX(u));
    const hz = limbHalfZ(u);
    const isGrip = u <= 0.11;
    const isFade = u > 0.11 && u <= 0.15;
    const isSplice = u >= 0.70 && u <= 0.76;
    const isSiyah = u > 0.76 && u < 0.94;
    const isNockTip = u >= 0.94;

    // Cross-sectional depth along X: thicker at grip & siyahs, sleeker through flexing limbs
    const thickBack = isGrip ? 2 : isSiyah ? 2 : 1;
    const thickBelly = isGrip ? 2 : isSiyah ? 1 : 1;

    for (let dz = -hz; dz <= hz; dz++) {
      const z = CZ + dz;
      const isEdgeZ = Math.abs(dz) === hz;

      if (isGrip) {
        // Crimson stitched leather riser grip with bone arrow-pass plate on +Z side
        const ribBand = (y % 3 === 0) ? crimsonDark : crimsonLeather;
        g.box(cx - thickBelly, y, z, cx + thickBack, y, z, ribBand, MAT_LEATHER);
        if (lodLevel === 0 && dz === 0 && y % 2 === 0) {
          g.set(cx + thickBack, y, z, crimsonStitch, MAT_SILK);
        }
        // White bone arrow-pass inlay just above grip center (y = 85..90)
        if (y >= 85 && y <= 90 && dz === hz) {
          g.box(cx - 1, y, z, cx + 1, y, z, boneIvory, MAT_HORN);
        }
      } else if (isFade) {
        // Engraved silver & gilt-bronze grip ferrule collars
        const isGold = Math.abs(dy) === 10 || Math.abs(dy) === 11;
        g.box(cx - 1, y, z, cx + 2, y, z, isGold ? bronzeGilt : silverBright, isGold ? MAT_BRASS : MAT_STEEL);
      } else if (isSplice) {
        // Crimson sinew/silk lashing binding where composite limb meets rigid siyah
        const lashCol = (y % 2 === 0) ? crimsonLeather : crimsonDark;
        g.box(cx - 1, y, z, cx + 2, y, z, lashCol, MAT_SILK);
        if (lodLevel === 0 && (Math.abs(dy) === 59 || Math.abs(dy) === 61)) {
          g.box(cx - 1, y, z, cx + 2, y, z, bronzeGilt, MAT_BRASS);
        }
      } else if (isNockTip) {
        // Carved ivory/bone nock ear overlay with nock notch
        const col = (y === 0 || y === 164 || isEdgeZ) ? boneShade : boneIvory;
        g.box(cx - 1, y, z, cx + 1, y, z, col, MAT_HORN);
      } else if (isSiyah) {
        // Rigid lacquered hardwood siyah with horn front reinforcement
        g.box(cx, y, z, cx + thickBack, y, z, siyahWood, MAT_TIMBER);
        g.set(cx - 1, y, z, hornDark, MAT_HORN);
        if (lodLevel === 0 && dz === 0 && y % 4 === 0) {
          g.set(cx + thickBack, y, z, bronzeDark, MAT_BRASS);
        }
      } else {
        // Working composite limb:
        // Inner belly (-X): dark striated buffalo/argali horn
        const hornCol = (lodLevel === 0 && ((y + dz * 3) % 7 === 0)) ? hornStreak : hornDark;
        g.set(cx - 1, y, z, hornCol, MAT_HORN);
        // Laminated wood core (center X)
        g.set(cx, y, z, woodCore, MAT_TIMBER);
        // Outer back (+X): pale birch bark wrapping with horizontal lenticel flecks
        let barkCol = (y % 5 === 0) ? birchWarm : birchLight;
        if (lodLevel === 0 && ((y % 9 === 0 && Math.abs(dz) <= 1) || (y % 13 === 0 && dz === 0))) {
          barkCol = birchFleck;
        }
        g.set(cx + 1, y, z, barkCol, MAT_TIMBER);
        // Decorative silver-bronze inlaid band at mid-limb crest (u ~ 0.40)
        if (Math.abs(u - 0.40) < 0.025) {
          const isGold = Math.abs(u - 0.40) < 0.01;
          g.box(cx - 1, y, z, cx + 1, y, z, isGold ? bronzeGilt : silverShade, isGold ? MAT_BRASS : MAT_STEEL);
        }
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 2. Silver-and-bronze engraved string bridge pads (`brass` / `forged_metal`)
  // ---------------------------------------------------------------------------
  // Mounted on the belly (-X) side of both siyah knees (y = 21..26 & y = 138..143)
  for (const sy of [23, 141]) {
    const u = Math.abs(sy - CY) / 82;
    const kneeX = Math.round(bowCurveX(u));
    // Ornate silver-bronze bracket extending inward to cushion the taut sinew string
    g.box(14, sy - 2, CZ - 2, kneeX - 1, sy + 2, CZ + 2, silverBright, MAT_STEEL);
    // Engraved gilt-bronze center rib & saddle groove
    g.box(14, sy - 1, CZ - 2, kneeX - 1, sy + 1, CZ - 2, bronzeGilt, MAT_BRASS);
    g.box(14, sy - 1, CZ + 2, kneeX - 1, sy + 1, CZ + 2, bronzeGilt, MAT_BRASS);
    g.box(15, sy, CZ - 1, kneeX - 2, sy, CZ + 1, bronzeDark, MAT_BRASS);
    // Hollow string-rest groove on outer edge of bridge pad
    g.clear(14, sy, CZ);
  }

  // ---------------------------------------------------------------------------
  // 3. Continuous taut sinew bowstring (guaranteed unbroken in LOD0, LOD1, LOD2)
  // ---------------------------------------------------------------------------
  // Runs vertically from bottom nock (y = 2) to top nock (y = 162) at x = 13..14.
  // At LOD1+ we reinforce width to 2x2 voxels in X/Z so `lodStep: 2` never skips a voxel!
  const z0Str = lodLevel === 0 ? CZ : CZ;
  const z1Str = lodLevel === 0 ? CZ : CZ + 1;
  for (let y = 2; y <= 162; y++) {
    const isCenterServing = y >= CY - 8 && y <= CY + 8;
    const isNockPoint = y === CY + 2 || y === CY + 3;
    const isLoopWrap = y <= 7 || y >= 157;
    if (isNockPoint) {
      g.box(13, y, CZ - 1, 14, y, CZ + 1, bronzeGilt, MAT_BRASS);
    } else if (isCenterServing) {
      const col = (y % 2 === 0) ? crimsonLeather : crimsonStitch;
      g.box(13, y, CZ - 1, 14, y, CZ + 1, col, MAT_SILK);
    } else if (isLoopWrap) {
      g.box(13, y, CZ - 1, 14, y, CZ + 1, crimsonDark, MAT_SILK);
    } else {
      const col = (y % 3 === 0) ? sinewTwist : sinewCord;
      g.box(13, y, z0Str, 14, y, z1Str, col, MAT_SILK);
    }
  }
  // Nock string-loop collars clasping upper & lower bone ear tips
  g.box(13, 2, CZ - 1, 15, 4, CZ + 1, crimsonLeather, MAT_LEATHER);
  g.box(13, 160, CZ - 1, 15, 162, CZ + 1, crimsonLeather, MAT_LEATHER);
}

export function build(idOrCtx = {}, maybeCtx) {
  const id = typeof idOrCtx === 'string' ? idOrCtx : entryId;
  const ctx = (typeof idOrCtx === 'string' ? maybeCtx : idOrCtx) || {};
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;

  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  g.materialKeys = [MAT_TIMBER];
  g._matIndexByKey = new Map([[MAT_TIMBER, 1]]);
  buildSteppeRecurveBow(g, lodLevel);
  ctx.inspectGrid?.(g, 'root');

  const handle = finish(id, g, { ...ctx, lodLevel, lodStep: lodLevel >= 1 ? 2 : 1 }, {
    spec,
    atomicSpec,
    groundOffsetY: 0,
  });

  alignFloorToZero(handle);
  handle.spec = spec;
  handle.atomicSpec = atomicSpec;
  return handle;
}

export const spec = Object.freeze({
  id: entryId,
  groundOffsetY: 0,
  atomicSpec,
  build,
});

export default spec;
