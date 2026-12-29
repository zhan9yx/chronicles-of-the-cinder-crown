/**
 * @file src/content/packs/weapons_tools/mh_mid_tier_forged_arsenal/p3w_hooktalon_vulture_longbow.js
 * Phase 3 Wave P3A20 Part B monster-forged weapon module:
 * `c11_mhg_hooktalon_vulture_longbow` (钩爪秃鹫骨翼长弓 / Hooktalon Vulture Longbow).
 *
 * High-detail 8mm voxel sculpt proportional to a 1.75m hunter (~1.480m tall):
 * - Composite recurve bow limbs spliced from weathered raptor wing bones and dark horn
 *   laminations, reinforced with riveted blackened-steel and bronze ferrules (`forged_metal` / `brass`).
 * - Sharp curved black-horn vulture talons crowning both upper and lower tips (lower talon
 *   heel grounded cleanly at y = 0, no stand or base).
 * - Layered dark-brown vulture flight-feather plume clusters bound with crimson sinew cord,
 *   leather-wrapped contoured grip with forged-steel arrow shelf, and a taut 2x2-voxel
 *   braided sinew bowstring guaranteed continuous across both LOD0 and LOD1.
 * - Exports strict AtomicSpec v1 `item` metadata with `display`, `surface`, and `cargo` mounts.
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'c11_mhg_hooktalon_vulture_longbow';
export const entryId = ITEM_ID;
export const id = entryId;

const VOXEL_SIZE = 0.008; // 8mm high-detail portable weapon standard (<= 0.010m)
const DIM_X = 60; // 0.480m
const DIM_Y = 188; // 1.504m
const DIM_Z = 20; // 0.160m

const CY = 92;
const CZ = 10;

const SIZE_M = Object.freeze([0.256, 1.480, 0.064]);
const ZERO_POS = Object.freeze([0, 0, 0]);
const ID_QUAT = Object.freeze([0, 0, 0, 1]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'weapon',
      'longbow',
      'bow',
      'ranged_weapon',
      'monster_forged',
    ]),
    mounts: Object.freeze([
      Object.freeze({ kind: 'display', at: ZERO_POS, rotation: ID_QUAT, sizeM: SIZE_M }),
      Object.freeze({ kind: 'surface', at: ZERO_POS, rotation: ID_QUAT, sizeM: SIZE_M }),
      Object.freeze({ kind: 'cargo', at: ZERO_POS, rotation: ID_QUAT, sizeM: SIZE_M }),
    ]),
  }),
});

function clampBox(g, x0, y0, z0, x1, y1, z1, color, mat = 'plaster') {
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

function recurveX(y) {
  // Composite recurve bow profile: grip at x=16, sweeping back to x=41 near limbs, recurving to x=38 at nocks
  const u = Math.min(1, Math.abs(y - CY) / 82);
  const bellyCurve = 16 + Math.pow(u, 1.55) * 26;
  const recurveTip = u > 0.72 ? Math.pow((u - 0.72) / 0.28, 1.7) * 5.0 : 0;
  return Math.round(bellyCurve - recurveTip);
}

function addFeatherCluster(g, baseX, baseY, dirY, P) {
  // Layered dark-brown vulture flight feathers fanning outward from limb collar
  for (let f = 0; f < 3; f += 1) {
    const fLen = 12 - f * 2;
    const zOff = f === 0 ? 0 : f === 1 ? -2 : 2;
    for (let i = 0; i <= fLen; i += 1) {
      const fx = baseX - 2 - Math.round(i * 0.65) - f;
      const fy = baseY + dirY * Math.round(i * 0.75);
      const col = i >= fLen - 2 ? P.featherTip : i % 3 === 0 ? P.featherUmber : P.featherDark;
      clampBox(g, fx - 1, fy, CZ + zOff, fx, fy, CZ + zOff + 1, col, 'feather');
    }
  }
  // Crimson sinew binding wrap securing feather quills to the wing-bone limb
  clampBox(g, baseX - 3, baseY - 1, CZ - 2, baseX + 2, baseY + 1, CZ + 2, P.sinewCrimson, 'silk');
}

export function build(idOrCtx = {}, maybeCtx) {
  const ctx = typeof idOrCtx === 'string' ? (maybeCtx || {}) : (idOrCtx || {});
  const lod = ctx.lodLevel ?? ctx.lod ?? 0;
  const finishOpts = { ...ctx, lodLevel: lod, lod, lodStep: lod >= 1 ? 2 : 1 };

  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);
  g.materialKeys = ['plaster'];
  g._matIndexByKey = new Map([['plaster', 1]]);

  const P = {
    boneIvory: coarsePaint('plaster', 0xe2d6bc, 4),
    boneWarm: 0xc9b896,
    boneDark: 0x998768,
    hornObsidian: 0x1e2024,
    hornSlate: 0x353940,
    hornTip: 0x525761,
    steelDark: coarsePaint('metal', 0x2d3238, 4),
    steelMid: 0x525a63,
    bronzeDark: 0x7a5c2c,
    bronzeMid: coarsePaint('metal', 0xb88b3d, 4),
    bronzeBright: 0xe3be64,
    featherDark: 0x36241b,
    featherUmber: 0x5c3d2c,
    featherTip: 0xcabaa0,
    leatherDark: 0x382016,
    leatherUmber: 0x633926,
    sinewCrimson: 0x8f2420,
    stringPale: 0xeae2cf,
  };

  // =========================================================================
  // 1. COMPOSITE RAPTOR WING-BONE RECURVE LIMBS (y = 10..174)
  // =========================================================================
  for (let y = 10; y <= 174; y += 1) {
    const cx = recurveX(y);
    const distFromGrip = Math.abs(y - CY);
    const isSiyah = distFromGrip >= 64;
    const thicknessX = isSiyah ? 2 : distFromGrip <= 18 ? 3 : 2;
    const thicknessZ = isSiyah ? 1 : distFromGrip <= 24 ? 2 : 2;

    // Outer pale wing-bone backing (-X side) + dark horn inner belly (+X side)
    clampBox(g, cx - thicknessX, y, CZ - thicknessZ, cx, y, CZ + thicknessZ, P.boneIvory, 'plaster');
    clampBox(g, cx + 1, y, CZ - thicknessZ, cx + thicknessX, y, CZ + thicknessZ, P.hornSlate, 'plaster');
    // Subtle bone joint ridges along outer spine
    if (y % 14 === 0 && !isSiyah) {
      clampBox(g, cx - thicknessX - 1, y, CZ - 1, cx - thicknessX, y + 1, CZ + 1, P.boneWarm, 'plaster');
    }
  }

  // Riveted forged-steel & bronze bone-splice ferrules clamping upper & lower limbs
  for (const fy of [14, 46, 136, 168]) {
    const fx = recurveX(fy);
    clampBox(g, fx - 3, fy - 2, CZ - 2, fx + 3, fy + 2, CZ + 2, P.steelDark, 'forged_metal');
    clampBox(g, fx - 3, fy, CZ - 2, fx + 3, fy, CZ + 2, P.bronzeMid, 'brass');
    clampBox(g, fx, fy - 1, CZ - 2, fx, fy + 1, CZ - 2, P.bronzeBright, 'brass');
    clampBox(g, fx, fy - 1, CZ + 2, fx, fy + 1, CZ + 2, P.bronzeBright, 'brass');
  }

  // =========================================================================
  // 2. SHARP BLACK-HORN HOOKED VULTURE TALONS AT BOTH TIPS (y=0..14 & 170..184)
  // =========================================================================
  const xLowBase = recurveX(12);
  // Lower vulture talon curving cleanly down to grounded heel at y = 0..2 (minY === 0)
  clampBox(g, xLowBase - 3, 9, CZ - 2, xLowBase + 2, 13, CZ + 2, P.steelDark, 'forged_metal');
  clampBox(g, xLowBase - 2, 6, CZ - 2, xLowBase + 2, 9, CZ + 2, P.hornObsidian, 'plaster');
  clampBox(g, xLowBase - 3, 3, CZ - 2, xLowBase + 1, 6, CZ + 2, P.hornSlate, 'plaster');
  // Grounded talon foot & hooked claw tip at y = 0..2
  clampBox(g, xLowBase - 4, 0, CZ - 2, xLowBase, 2, CZ + 2, P.hornObsidian, 'plaster');
  clampBox(g, xLowBase - 7, 1, CZ - 1, xLowBase - 4, 3, CZ + 1, P.hornTip, 'plaster');
  clampBox(g, xLowBase - 9, 2, CZ, xLowBase - 7, 3, CZ, P.hornTip, 'plaster');

  const xHighBase = recurveX(172);
  // Upper vulture talon sweeping upward and hooking sharply forward (-X)
  clampBox(g, xHighBase - 3, 171, CZ - 2, xHighBase + 2, 175, CZ + 2, P.steelDark, 'forged_metal');
  clampBox(g, xHighBase - 2, 175, CZ - 2, xHighBase + 2, 178, CZ + 2, P.hornObsidian, 'plaster');
  clampBox(g, xHighBase - 3, 178, CZ - 2, xHighBase + 1, 181, CZ + 2, P.hornSlate, 'plaster');
  clampBox(g, xHighBase - 5, 181, CZ - 2, xHighBase, 183, CZ + 2, P.hornObsidian, 'plaster');
  clampBox(g, xHighBase - 8, 182, CZ - 1, xHighBase - 5, 184, CZ + 1, P.hornTip, 'plaster');
  clampBox(g, xHighBase - 10, 181, CZ, xHighBase - 8, 183, CZ, P.hornTip, 'plaster');

  // =========================================================================
  // 3. LEATHER-WRAPPED GRIP, ARROW REST SHELF & FEATHER PLUMES
  // =========================================================================
  const gx = recurveX(CY);
  // Forged-bronze grip end collars
  clampBox(g, gx - 3, 77, CZ - 3, gx + 3, 79, CZ + 3, P.bronzeMid, 'brass');
  clampBox(g, gx - 3, 105, CZ - 3, gx + 3, 107, CZ + 3, P.bronzeMid, 'brass');
  // Ribbed dark leather & crimson sinew grip wrap (y = 80..104)
  for (let y = 80; y <= 104; y += 2) {
    const col = y % 6 === 0 ? P.sinewCrimson : y % 4 === 0 ? P.leatherUmber : P.leatherDark;
    clampBox(g, gx - 3, y, CZ - 2, gx + 3, Math.min(104, y + 1), CZ + 2, col, y % 6 === 0 ? 'silk' : 'fur');
  }
  // Forged-steel & bone arrow-rest shelf protruding neatly at upper grip (y = 97..101)
  clampBox(g, gx - 2, 97, CZ + 2, gx + 3, 99, CZ + 4, P.steelMid, 'forged_metal');
  clampBox(g, gx - 1, 100, CZ + 2, gx + 2, 100, CZ + 4, P.boneIvory, 'plaster');

  // Dark-brown vulture flight-feather plume clusters bound at both siyahs & upper grip
  addFeatherCluster(g, recurveX(26), 26, -1, P);
  addFeatherCluster(g, recurveX(158), 158, 1, P);
  addFeatherCluster(g, recurveX(112), 112, 1, P);

  // =========================================================================
  // 4. TAUT CONTINUOUS BRAIDED BOWSTRING (2x2 VOXELS -> SOLID AT LOD0 & LOD1!)
  // =========================================================================
  const strX = xLowBase + 1;
  // Horizontal string loops anchoring securely into both lower & upper nock notches
  clampBox(g, xLowBase - 1, 10, CZ, strX + 1, 11, CZ + 1, P.sinewCrimson, 'silk');
  clampBox(g, xHighBase - 1, 173, CZ, strX + 1, 174, CZ + 1, P.sinewCrimson, 'silk');
  // Straight continuous 2x2-voxel taut bowstring (y = 10..174)
  clampBox(g, strX, 10, CZ, strX + 1, 174, CZ + 1, P.stringPale, 'silk');
  // Central crimson serving wrap at arrow nocking point (y = 86..98)
  clampBox(g, strX, 86, CZ, strX + 1, 98, CZ + 1, P.sinewCrimson, 'silk');

  return finish(ITEM_ID, g, finishOpts, {
    spec: {
      id: ITEM_ID,
      name: '钩爪秃鹫骨翼长弓',
      nameZh: '钩爪秃鹫骨翼长弓',
      nameEn: 'Hooktalon Vulture Plume Longbow',
      category: 'weapon',
      polityId: 'neutral_monster_forge',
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
