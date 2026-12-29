/**
 * @file src/content/packs/weapons_tools/p3w_tool_baker_carved_oak_oven_peel.js
 * Phase 3 Wave P3A16 Part B portable culinary tool module:
 * `c5_wt_tool_baker_carved_oak_oven_peel` (面包师雕花橡木烤炉铲 / Baker's Carved Oak Oven Peel).
 *
 * High-detail 8mm voxel sculpt proportional to a 1.75m baker (~1.200m tall):
 * - Broad flat white-oak oven peel paddle with load-bearing rear spine rib, thinned
 *   chisel-beveled leading edge with authentic hearth-scorched toasted rim, organic
 *   flour-dusting smudges, and a recessed golden wheat-sheaf relief carving.
 * - Turned round oak long handle with dual heat-insulated leather grip sleeves, riveted
 *   forged-brass anti-scald collar rings and neck ferrule (`forged_metal`), and a
 *   grounded handle butt at y = 0 with a brass-grommet hanging leather loop (no base).
 * - Exports strict AtomicSpec v1 `item` metadata with `display`, `surface`, and `cargo` mounts.
 */

import { finish, grid, paint } from '../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'c5_wt_tool_baker_carved_oak_oven_peel';
export const entryId = ITEM_ID;

const VOXEL_SIZE = 0.008; // 8mm high-detail portable tool standard (<= 0.010m)
const DIM_X = 56; // 0.448m
const DIM_Y = 152; // 1.216m
const DIM_Z = 16; // 0.128m

const CX = 28;
const CZ = 8;

const SIZE_M = Object.freeze([0.360, 1.200, 0.048]);
const ZERO_POS = Object.freeze([0, 0, 0]);
const ID_QUAT = Object.freeze([0, 0, 0, 1]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'tool',
      'cooking_tool',
      'oven_peel',
      'crafting_tool',
      'small_prop',
    ]),
    mounts: Object.freeze([
      Object.freeze({ kind: 'display', at: ZERO_POS, rotation: ID_QUAT, sizeM: SIZE_M }),
      Object.freeze({ kind: 'surface', at: ZERO_POS, rotation: ID_QUAT, sizeM: SIZE_M }),
      Object.freeze({ kind: 'cargo', at: ZERO_POS, rotation: ID_QUAT, sizeM: SIZE_M }),
    ]),
  }),
});

function clampBox(g, x0, y0, z0, x1, y1, z1, color, mat = 'timber') {
  const ax = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.min(x0, x1))));
  const bx = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.max(x0, x1))));
  const ay = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.min(y0, y1))));
  const by = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.max(y0, y1))));
  const az = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.min(z0, z1))));
  const bz = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1))));
  g.box(ax, ay, az, bx, by, bz, color, mat);
}

function coarsePaint(kind, base, step = 4) {
  const fn = paint(kind, base);
  return (x, y, z) =>
    fn(Math.floor(x / step) * step, Math.floor(y / step) * step, Math.floor(z / step) * step);
}

export function build(idOrCtx = {}, maybeCtx) {
  const ctx = typeof idOrCtx === 'string' ? (maybeCtx || {}) : (idOrCtx || {});
  const lod = ctx.lodLevel ?? ctx.lod ?? 0;
  const finishOpts = { ...ctx, lodLevel: lod, lod, lodStep: lod >= 1 ? 2 : 1 };

  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);
  g.materialKeys = ['timber'];
  g._matIndexByKey = new Map([['timber', 1]]);

  const P = {
    oakLight: coarsePaint('timber', 0xb08452, 4),
    oakMid: coarsePaint('timber', 0x8f6438, 4),
    oakDark: 0x634122,
    oakToast: 0x523118,
    oakScorch: 0x361e0f,
    wheatGold: 0xd9a84e,
    wheatShade: 0xa6762c,
    flourDust: 0xefe8d8,
    flourPale: 0xdccfb4,
    leatherDark: 0x3b2216,
    leatherWarm: 0x6b3e26,
    leatherTan: 0x8c5938,
    brassDark: 0x8f6626,
    brassMid: coarsePaint('metal', 0xc9963a, 4),
    brassBright: 0xebd06e,
    copperMid: 0xb86234,
  };

  // =========================================================================
  // 1. GROUNDED HANDLE BUTT, BRASS GROMMET & HANGING LEATHER LOOP (y = 0..14)
  // =========================================================================
  // Flat rounded oak butt resting cleanly on y = 0..2 (minY === 0)
  clampBox(g, CX - 2, 0, CZ - 2, CX + 2, 2, CZ + 2, P.oakDark, 'timber');
  // Main turned round oak handle shaft (y = 3..94)
  for (let dz = -2; dz <= 2; dz += 1) {
    for (let dx = -2; dx <= 2; dx += 1) {
      if (Math.abs(dx) + Math.abs(dz) <= 3) {
        clampBox(g, CX + dx, 3, CZ + dz, CX + dx, 94, CZ + dz, P.oakMid, 'timber');
      }
    }
  }
  // Pierced hanging loop hole with forged brass grommet (y = 5..8)
  clampBox(g, CX - 2, 4, CZ - 2, CX + 2, 9, CZ + 2, P.brassMid, 'brass');
  g.clearBox(CX - 1, 5, CZ - 2, CX + 1, 7, CZ + 2);
  // Looped hanging leather strap curving cleanly on +X side (above y = 2)
  clampBox(g, CX + 2, 6, CZ, CX + 6, 7, CZ, P.leatherWarm, 'fur');
  clampBox(g, CX + 6, 3, CZ, CX + 7, 6, CZ, P.leatherDark, 'fur');
  clampBox(g, CX + 3, 2, CZ, CX + 6, 3, CZ, P.leatherWarm, 'fur');

  // =========================================================================
  // 2. DUAL HEAT-INSULATED LEATHER GRIPS & BRASS ANTI-SCALD COLLARS (y=16..96)
  // =========================================================================
  for (const [y0, y1] of [
    [18, 36],
    [58, 76],
  ]) {
    // Brass anti-scald heat-shield collars at both ends of each grip
    clampBox(g, CX - 2, y0 - 2, CZ - 2, CX + 2, y0 - 1, CZ + 2, P.brassBright, 'brass');
    clampBox(g, CX - 2, y1 + 1, CZ - 2, CX + 2, y1 + 2, CZ + 2, P.brassBright, 'brass');
    for (let y = y0; y <= y1; y += 2) {
      const col = Math.floor((y - y0) / 2) % 2 === 0 ? P.leatherTan : P.leatherWarm;
      clampBox(g, CX - 2, y, CZ - 2, CX + 2, Math.min(y1, y + 1), CZ + 2, col, 'fur');
    }
  }

  // Heavy forged-brass neck reinforcement ferrule locking handle to peel blade (y = 89..96)
  clampBox(g, CX - 3, 89, CZ - 2, CX + 3, 95, CZ + 2, P.brassMid, 'brass');
  clampBox(g, CX - 4, 94, CZ - 2, CX + 4, 96, CZ + 2, P.brassBright, 'brass');
  clampBox(g, CX, 91, CZ - 2, CX, 92, CZ - 2, P.copperMid, 'brass');
  clampBox(g, CX, 91, CZ + 2, CX, 92, CZ + 2, P.copperMid, 'brass');

  // =========================================================================
  // 3. WIDE FLAT BEVELED SCORCHED-OAK OVEN PEEL BLADE (y = 95..149)
  // =========================================================================
  for (let y = 95; y <= 149; y += 1) {
    let halfW;
    if (y <= 108) {
      // Graceful curved flare from handle neck (halfW = 4) to full peel width (halfW = 22)
      const t = (y - 95) / 13;
      halfW = Math.round(4 + Math.sin(t * Math.PI * 0.5) * 18);
    } else if (y <= 141) {
      halfW = 22;
    } else {
      // Gently rounded leading corners approaching beveled tip
      const t = (y - 141) / 8;
      halfW = Math.round(22 - t * t * 7);
    }

    // Chisel-beveled thinning along the front leading edge (y = 144..149)
    const zBack = y >= 147 ? CZ : y >= 144 ? CZ - 1 : CZ - 1;
    const zFront = y >= 147 ? CZ : y >= 144 ? CZ : CZ + 1;

    // Hearth-scorched toasted rim around front edge & outer side borders
    const isFrontScorch = y >= 147;
    const isFrontToast = y >= 143 && y < 147;
    const baseCol = isFrontScorch ? P.oakScorch : isFrontToast ? P.oakToast : P.oakLight;

    clampBox(g, CX - halfW, y, zBack, CX + halfW, y, zFront, baseCol, 'timber');

    // Subtle toasted/scorched side edges along paddle flanks
    if (y >= 106 && y < 147) {
      clampBox(g, CX - halfW, y, zBack, CX - halfW + 1, y, zFront, P.oakToast, 'timber');
      clampBox(g, CX + halfW - 1, y, zBack, CX + halfW, y, zFront, P.oakToast, 'timber');
    }
  }

  // Raised dorsal load-bearing oak spine rib on back (-Z) side of blade (y = 95..128)
  for (let y = 95; y <= 128; y += 1) {
    const t = (y - 95) / 33;
    const rx = Math.max(1, Math.round(4 * (1 - t * 0.72)));
    const zExt = y <= 116 ? CZ - 3 : CZ - 2;
    clampBox(g, CX - rx, y, zExt, CX + rx, y, CZ - 2, P.oakDark, 'timber');
  }
  // Forged-brass neck rivets securing blade shoulder
  clampBox(g, CX - 5, 97, CZ - 1, CX - 4, 98, CZ + 1, P.brassBright, 'brass');
  clampBox(g, CX + 4, 97, CZ - 1, CX + 5, 98, CZ + 1, P.brassBright, 'brass');

  // =========================================================================
  // 4. CARVED WHEAT-SHEAF RELIEF & ORGANIC FLOUR-DUSTING SMUDGES (+Z FACE)
  // =========================================================================
  // Carved artisan wheat-sheaf emblem (麦穗浮雕) on lower-center front face (y=107..127)
  // Central stem
  clampBox(g, CX, 107, CZ + 1, CX, 126, CZ + 2, P.wheatGold, 'endgrain');
  // Symmetrical paired wheat-ear grains climbing the stalk
  for (const wy of [111, 115, 119, 123]) {
    clampBox(g, CX - 4, wy, CZ + 1, CX - 2, wy + 1, CZ + 2, P.wheatGold, 'endgrain');
    clampBox(g, CX + 2, wy, CZ + 1, CX + 4, wy + 1, CZ + 2, P.wheatGold, 'endgrain');
    clampBox(g, CX - 5, wy + 1, CZ + 1, CX - 5, wy + 1, CZ + 1, P.wheatShade, 'endgrain');
    clampBox(g, CX + 5, wy + 1, CZ + 1, CX + 5, wy + 1, CZ + 1, P.wheatShade, 'endgrain');
  }
  // Curved basal wheat leaves flanking stem base
  clampBox(g, CX - 7, 108, CZ + 1, CX - 2, 109, CZ + 1, P.wheatShade, 'endgrain');
  clampBox(g, CX + 2, 108, CZ + 1, CX + 7, 109, CZ + 1, P.wheatShade, 'endgrain');

  // Organic light flour-dusting smudges across working upper peel surface (y = 128..143)
  for (const [fx0, fy0, fx1, fy1, col] of [
    [CX - 14, 130, CX + 12, 141, P.flourPale],
    [CX - 10, 132, CX + 8, 139, P.flourDust],
    [CX - 17, 124, CX - 11, 133, P.flourPale],
    [CX + 10, 127, CX + 17, 137, P.flourPale],
    [CX - 4, 134, CX + 5, 138, P.flourDust],
  ]) {
    clampBox(g, fx0, fy0, CZ + 1, fx1, fy1, CZ + 1, col, 'sand');
  }

  return finish(ITEM_ID, g, finishOpts, {
    spec: {
      id: ITEM_ID,
      name: '面包师雕花橡木烤炉铲',
      nameZh: '烘焙坊刻纹橡木出炉长铲',
      nameEn: 'Artisan Bakery Wheat-Carved Oak Hearth Oven Peel',
      category: 'tool',
      polityId: 'kingdom_morningstar',
      voxelSize: VOXEL_SIZE,
      voxelSizeMeters: VOXEL_SIZE,
      gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
    },
    atomicSpec,
    kineticParts: Object.freeze([]),
    groundOffsetY: 0,
  });
}

export const spec = Object.freeze({
  id: ITEM_ID,
  groundOffsetY: 0,
  atomicSpec,
  build,
});

export default spec;
