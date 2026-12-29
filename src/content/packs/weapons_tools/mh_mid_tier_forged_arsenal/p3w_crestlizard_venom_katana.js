/**
 * @file src/content/packs/weapons_tools/mh_mid_tier_forged_arsenal/p3w_crestlizard_venom_katana.js
 * Phase 3 Wave P3A19 Part B monster-forged weapon module:
 * `c11_mhg_crestlizard_venom_katana` (冠蜥剧毒太刀 / Crestlizard Venom Katana).
 *
 * High-detail 8mm voxel sculpt proportional to a 1.75m hunter (~1.384m tall):
 * - Slender curved single-edged forged-steel katana blade (`forged_metal`) with razor
 *   convex edge, dark tempered fuller, and backward-raked serrated dorsal venom barbs.
 * - Continuous glowing emerald-lime venom-gland channels (`emissive_rune`) recessed along
 *   the serrated spine and twin venom jewels on the openwork crestlizard-frill tsuba guard,
 *   vividly legible at both LOD0 and LOD1.
 * - Scaled lizard-hide and diamond-laced silk long tsuka hilt grounded cleanly at y = 0
 *   via its bone-spiked forged-iron kashira pommel (no stand or base).
 * - Exports strict AtomicSpec v1 `item` metadata with `display`, `surface`, and `cargo` mounts.
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'c11_mhg_crestlizard_venom_katana';
export const entryId = ITEM_ID;

const VOXEL_SIZE = 0.008; // 8mm high-detail portable weapon standard (<= 0.010m)
const DIM_X = 48; // 0.384m
const DIM_Y = 176; // 1.408m
const DIM_Z = 24; // 0.192m

const CX = 24;
const CZ = 12;

const SIZE_M = Object.freeze([0.200, 1.384, 0.120]);
const ZERO_POS = Object.freeze([0, 0, 0]);
const ID_QUAT = Object.freeze([0, 0, 0, 1]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'weapon',
      'katana',
      'forged_blade',
      'two_handed_weapon',
      'monster_forged',
    ]),
    mounts: Object.freeze([
      Object.freeze({ kind: 'display', at: ZERO_POS, rotation: ID_QUAT, sizeM: SIZE_M }),
      Object.freeze({ kind: 'surface', at: ZERO_POS, rotation: ID_QUAT, sizeM: SIZE_M }),
      Object.freeze({ kind: 'cargo', at: ZERO_POS, rotation: ID_QUAT, sizeM: SIZE_M }),
    ]),
  }),
});

function clampBox(g, x0, y0, z0, x1, y1, z1, color, mat = 'forged_metal') {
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
  g.materialKeys = ['forged_metal'];
  g._matIndexByKey = new Map([['forged_metal', 1]]);

  const P = {
    steelDark: coarsePaint('metal', 0x2a3236, 4),
    steelMid: coarsePaint('metal', 0x4b595e, 4),
    steelLight: 0x8799a1,
    steelEdge: 0xd4e2e8,
    bronzeDark: 0x6b582c,
    bronzeMid: coarsePaint('metal', 0x9e843e, 4),
    bronzeBright: 0xd4b65c,
    scaleDark: 0x26422c,
    scaleMid: coarsePaint('plaster', 0x3b6640, 4),
    scaleLight: 0x568c54,
    silkPlum: 0x4a2342,
    silkDark: 0x261524,
    boneIvory: 0xe6dec5,
    boneShade: 0xbab093,
    venomDeep: 0x16b848,
    venomBright: 0x4dff6b,
    venomCore: 0xb8ff70,
  };

  // =========================================================================
  // 1. GROUNDED BONE-SPIKED KASHIRA POMMEL (y = 0..10, minY === 0)
  // =========================================================================
  // Flat forged-iron kashira base resting cleanly at y = 0..2
  clampBox(g, CX - 2, 0, CZ - 2, CX + 2, 2, CZ + 2, P.steelDark, 'forged_metal');
  clampBox(g, CX - 3, 3, CZ - 2, CX + 3, 6, CZ + 2, P.steelMid, 'forged_metal');
  clampBox(g, CX - 2, 7, CZ - 2, CX + 2, 9, CZ + 2, P.bronzeMid, 'brass');
  // Curved ivory-bone pommel tail spurs jutting backward (-X) & forward (+X) above y = 2
  clampBox(g, CX - 6, 3, CZ - 1, CX - 3, 5, CZ + 1, P.boneShade, 'plaster');
  clampBox(g, CX - 8, 2, CZ, CX - 6, 4, CZ, P.boneIvory, 'plaster');
  clampBox(g, CX + 3, 4, CZ - 1, CX + 5, 6, CZ + 1, P.boneIvory, 'plaster');

  // =========================================================================
  // 2. SCALED LIZARD-HIDE & SILK-WRAPPED LONG TSUKA HILT (y = 10..45)
  // =========================================================================
  // Core scaled crestlizard-hide hilt oval
  clampBox(g, CX - 2, 10, CZ - 2, CX + 2, 42, CZ + 2, P.scaleMid, 'scale');
  // Alternating diamond-laced silk cord wraps (tsuka-ito) exposing emerald lizard scales
  for (let y = 11; y <= 41; y += 3) {
    clampBox(g, CX - 2, y, CZ - 2, CX + 2, y + 1, CZ + 2, y % 6 === 1 ? P.silkPlum : P.silkDark, 'silk');
    // Exposed emerald-scale diamond lozenge on both cheeks
    clampBox(g, CX - 1, y + 2, CZ - 2, CX + 1, y + 2, CZ - 2, P.scaleLight, 'scale');
    clampBox(g, CX - 1, y + 2, CZ + 2, CX + 1, y + 2, CZ + 2, P.scaleLight, 'scale');
  }
  // Bronze menuki crest ornaments tucked into grip sides
  clampBox(g, CX - 1, 22, CZ + 2, CX + 1, 25, CZ + 2, P.bronzeBright, 'brass');
  clampBox(g, CX - 1, 31, CZ - 2, CX + 1, 34, CZ - 2, P.bronzeBright, 'brass');
  // Forged-iron fuchi collar joining grip to tsuba guard (y = 43..45)
  clampBox(g, CX - 3, 43, CZ - 2, CX + 3, 45, CZ + 2, P.steelDark, 'forged_metal');
  clampBox(g, CX - 3, 44, CZ - 2, CX + 3, 44, CZ + 2, P.bronzeMid, 'brass');

  // =========================================================================
  // 3. CRESTLIZARD HEAD-CREST OPENWORK TSUBA GUARD (y = 46..51)
  // =========================================================================
  // Main flared lizard-frill steel guard disc (x = CX-10..CX+10, z = CZ-6..CZ+6)
  for (let dz = -6; dz <= 6; dz += 1) {
    for (let dx = -10; dx <= 10; dx += 1) {
      const ell = (dx * dx) / 100 + (dz * dz) / 36;
      if (ell <= 1.0) {
        const col = ell > 0.72 ? P.bronzeMid : ell > 0.45 ? P.steelMid : P.steelDark;
        clampBox(g, CX + dx, 46, CZ + dz, CX + dx, 49, CZ + dz, col, ell > 0.72 ? 'brass' : 'forged_metal');
      }
    }
  }
  // Openwork pierced crest cutouts through the tsuba wings
  g.clearBox(CX - 7, 46, CZ - 2, CX - 5, 49, CZ + 2);
  g.clearBox(CX + 5, 46, CZ - 2, CX + 7, 49, CZ + 2);
  // Sculpted upturned crestlizard horn-spines flaring off the tsuba rim
  clampBox(g, CX - 12, 48, CZ - 1, CX - 9, 52, CZ + 1, P.boneIvory, 'plaster');
  clampBox(g, CX + 9, 48, CZ - 1, CX + 12, 53, CZ + 1, P.boneIvory, 'plaster');
  clampBox(g, CX - 8, 48, CZ - 7, CX - 5, 51, CZ - 5, P.boneShade, 'plaster');
  clampBox(g, CX - 8, 48, CZ + 5, CX - 5, 51, CZ + 7, P.boneShade, 'plaster');
  clampBox(g, CX + 5, 48, CZ - 7, CX + 8, 51, CZ - 5, P.boneShade, 'plaster');
  clampBox(g, CX + 5, 48, CZ + 5, CX + 8, 51, CZ + 7, P.boneShade, 'plaster');
  // Twin glowing emerald venom eye-jewels set into the tsuba cheeks
  clampBox(g, CX - 3, 47, CZ + 4, CX - 1, 49, CZ + 5, P.venomBright, 'emissive_rune');
  clampBox(g, CX - 3, 47, CZ - 5, CX - 1, 49, CZ - 4, P.venomBright, 'emissive_rune');

  // =========================================================================
  // 4. CURVED SINGLE-EDGED KATANA BLADE & SERRATED VENOM SPINE (y = 50..172)
  // =========================================================================
  // Bronze-and-steel habaki blade collar (y = 50..56)
  clampBox(g, CX - 3, 50, CZ - 2, CX + 4, 56, CZ + 2, P.bronzeBright, 'brass');
  clampBox(g, CX - 2, 52, CZ - 2, CX + 3, 55, CZ + 2, P.steelDark, 'forged_metal');

  // Curved single-edged katana blade sweeping gracefully backward (-X)
  for (let y = 57; y <= 172; y += 1) {
    const t = (y - 57) / 115; // 0 at habaki -> 1 at kissaki tip
    // Authentic katana sori curvature sweeping toward -X
    const curveX = Math.round(-t * t * 11);
    // Blade width tapers gently toward kissaki point at top 14 voxels
    const isKissaki = y >= 159;
    const tipT = isKissaki ? (y - 159) / 13 : 0;
    const widthBack = isKissaki ? Math.max(0, Math.round(2 * (1 - tipT))) : 2;
    const widthEdge = isKissaki ? Math.max(1, Math.round(4 * (1 - tipT * 0.85))) : 4;

    const xSpine = CX + curveX - widthBack;
    const xEdge = CX + curveX + widthEdge;

    // Dorsal steel spine (thickest part, 3 voxels in Z)
    clampBox(g, xSpine, y, CZ - 1, xSpine + 1, y, CZ + 1, P.steelDark, 'forged_metal');
    // Tempered mid-blade shinogi flat
    if (xSpine + 2 <= xEdge - 2) {
      clampBox(g, xSpine + 2, y, CZ - 1, xEdge - 2, y, CZ + 1, P.steelMid, 'forged_metal');
    }
    // Gleaming razor-sharp convex cutting edge (+X side, thin in Z)
    clampBox(g, Math.max(xSpine + 1, xEdge - 1), y, CZ, xEdge, y, CZ, P.steelEdge, 'forged_metal');
    if (!isKissaki && xEdge - 2 >= xSpine + 1) {
      clampBox(g, xEdge - 2, y, CZ, xEdge - 2, y, CZ, P.steelLight, 'forged_metal');
    }

    // Continuous glowing emerald venom-gland fuller groove along BOTH faces of dorsal spine
    // Kept 2 voxels wide in X (xSpine..xSpine+1) and 3 voxels deep in Z so LOD0 & LOD1 both glow!
    if (y >= 60 && y <= 156) {
      const isPulse = y % 12 >= 5 && y % 12 <= 8;
      const vCol = isPulse ? P.venomCore : y % 4 === 0 ? P.venomDeep : P.venomBright;
      clampBox(g, xSpine + 1, y, CZ - 1, xSpine + 2, y, CZ - 1, vCol, 'emissive_rune');
      clampBox(g, xSpine + 1, y, CZ + 1, xSpine + 2, y, CZ + 1, vCol, 'emissive_rune');
    }

    // Eight backward-raked serrated crestlizard venom barbs along dorsal spine (-X)
    const barbPhase = (y - 64) % 12;
    if (y >= 64 && y <= 152 && barbPhase >= 0 && barbPhase <= 4) {
      const barbReach = barbPhase <= 2 ? barbPhase + 1 : 5 - barbPhase;
      const bx0 = xSpine - barbReach;
      clampBox(g, bx0, y, CZ, xSpine - 1, y, CZ, barbPhase === 2 ? P.boneIvory : P.steelDark, barbPhase === 2 ? 'plaster' : 'forged_metal');
      // Glowing venom droplet lining the base notch of each dorsal barb
      if (barbPhase === 1 || barbPhase === 2) {
        clampBox(g, xSpine - 1, y, CZ, xSpine, y, CZ, P.venomBright, 'emissive_rune');
      }
    }
  }

  return finish(ITEM_ID, g, finishOpts, {
    spec: {
      id: ITEM_ID,
      name: '冠蜥剧毒太刀',
      nameZh: '冠蜥剧毒太刀',
      nameEn: 'Crestlizard Venomthorn Longblade',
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
