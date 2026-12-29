/**
 * @file src/content/packs/weapons_tools/p3w_tool_blast_furnace_smith_hammer.js
 * Phase 3 Wave P3A14 Part B portable crafting tool module:
 * `c2_wep_tool_blast_furnace_smith_hammer` (鼓风炉锻铁匠锤 / Blast-Furnace Forging Hammer).
 *
 * High-detail 6mm voxel sculpt proportional to a 1.75m blacksmith (~0.426m tall):
 * - Heavy dual-face forged-steel hammer head (`metallic_forged`) combining a domed round
 *   forging face and a chamfered square flat striking face, finished with heat-tempered
 *   blue-violet sheen and inlaid brass cheek trim.
 * - Residual-heat glowing crimson-orange forged rune channels (`emissive_rune`) recessed
 *   along both cheeks and temper bands, clearly legible at LOD0 and LOD1.
 * - Hammered copper eye-collar hoop and steel overstrike neck guard securing a contoured,
 *   oiled-walnut ergonomic handle with leather palm wrap and pierced bronze-grommet lanyard
 *   hole grounded cleanly at y = 0 (no stand or base).
 * - Exports strict AtomicSpec v1 `item` metadata with `display`, `surface`, and `cargo` mounts.
 */

import { finish, grid, paint } from '../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'c2_wep_tool_blast_furnace_smith_hammer';
export const entryId = ITEM_ID;

const VOXEL_SIZE = 0.006; // 6mm high-detail portable tool standard (<= 0.008m)
const DIM_X = 44; // 0.264m
const DIM_Y = 76; // 0.456m
const DIM_Z = 24; // 0.144m

const CX = 22;
const CZ = 12;

const SIZE_M = Object.freeze([0.210, 0.426, 0.090]);
const ZERO_POS = Object.freeze([0, 0, 0]);
const ID_QUAT = Object.freeze([0, 0, 0, 1]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'tool',
      'smith_hammer',
      'crafting_tool',
      'weapon',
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

function fillRoundSliceX(g, x0, x1, cy, cz, radius, col, mat = 'forged_metal') {
  const r = Math.ceil(radius);
  for (let dz = -r; dz <= r; dz += 1) {
    for (let dy = -r; dy <= r; dy += 1) {
      if (dy * dy + dz * dz <= radius * radius) {
        clampBox(g, x0, cy + dy, cz + dz, x1, cy + dy, cz + dz, col, mat);
      }
    }
  }
}

function fillChamferSquareX(g, x0, x1, cy, cz, ry, rz, cut, col, mat = 'forged_metal') {
  for (let dz = -rz; dz <= rz; dz += 1) {
    for (let dy = -ry; dy <= ry; dy += 1) {
      if (Math.abs(dy) + Math.abs(dz) <= ry + rz - cut) {
        clampBox(g, x0, cy + dy, cz + dz, x1, cy + dy, cz + dz, col, mat);
      }
    }
  }
}

function carveCheekTemperRune(g, zFace, zDir, P) {
  const z0 = zDir > 0 ? zFace - 1 : zFace;
  const z1 = zDir > 0 ? zFace : zFace + 1;
  // Brass maker's border framing the heat-tempered rune recess
  clampBox(g, CX - 6, 56, zFace, CX + 6, 56, zFace, P.brassMid, 'brass');
  clampBox(g, CX - 6, 66, zFace, CX + 6, 66, zFace, P.brassMid, 'brass');
  // Residual-heat dark-red & ember-orange hammer-anvil rune (2 voxels thick for LOD0/LOD1)
  clampBox(g, CX - 5, 63, z0, CX + 5, 64, z1, P.emberCrimson, 'emissive_rune');
  clampBox(g, CX - 1, 58, z0, CX + 1, 64, z1, P.emberOrange, 'emissive_rune');
  clampBox(g, CX - 4, 58, z0, CX + 4, 59, z1, P.emberCrimson, 'emissive_rune');
  clampBox(g, CX, 60, z0, CX, 62, z1, P.emberGold, 'emissive_rune');
}

export function build(idOrCtx = {}, maybeCtx) {
  const ctx = typeof idOrCtx === 'string' ? (maybeCtx || {}) : (idOrCtx || {});
  const lod = ctx.lodLevel ?? ctx.lod ?? 0;
  const finishOpts = { ...ctx, lodLevel: lod, lod, lodStep: lod >= 1 ? 2 : 1 };

  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);
  g.materialKeys = ['timber'];
  g._matIndexByKey = new Map([['timber', 1]]);

  const P = {
    steelDark: coarsePaint('metal', 0x2d323b, 4),
    steelMid: coarsePaint('metal', 0x48505e, 4),
    steelLight: 0x7a8596,
    steelEdge: 0xaab5c4,
    temperBlue: 0x3c4b75,
    temperViolet: 0x573f6e,
    copperDark: 0x8f4324,
    copperMid: coarsePaint('metal', 0xc46434, 4),
    copperBright: 0xe6844e,
    brassMid: 0xc9963c,
    brassBright: 0xebd06e,
    walnutDark: 0x3b2214,
    walnutMid: coarsePaint('timber', 0x5c3620, 4),
    walnutLight: 0x7d4c2d,
    leatherDark: 0x2e1812,
    leatherBrown: 0x633322,
    emberCrimson: 0xd9260a,
    emberOrange: 0xff5a12,
    emberGold: 0xff9a28,
  };

  // =========================================================================
  // 1. OILED WALNUT ERGONOMIC HANDLE & LANYARD HOLE (y = 0..53, minY === 0)
  // =========================================================================
  // Flat grounded walnut handle butt at y = 0..2
  clampBox(g, CX - 3, 0, CZ - 2, CX + 3, 2, CZ + 2, P.walnutDark, 'timber');
  // Contoured ergonomic walnut shaft with subtle palm swell & shock-absorbing neck
  for (let y = 3; y <= 52; y += 1) {
    const t = y / 52;
    // Slight natural forward ergonomic curve along X
    const curveX = Math.round(Math.sin(t * Math.PI * 1.15) * 1.2);
    const rx = y <= 10 ? 3 : y <= 24 ? 3 : y <= 42 ? 2 : 2;
    const rz = y <= 24 ? 2 : 2;
    const col = y % 7 === 0 ? P.walnutLight : P.walnutMid;
    clampBox(g, CX + curveX - rx, y, CZ - rz, CX + curveX + rx, y, CZ + rz, col, 'timber');
  }
  // Pierced lanyard hole near handle butt (y = 5..7) framed by bronze grommet
  clampBox(g, CX - 2, 4, CZ - 2, CX + 2, 8, CZ + 2, P.brassMid, 'brass');
  g.clearBox(CX - 1, 5, CZ - 2, CX + 1, 7, CZ + 2);
  // Short dark-leather lanyard cord loop tucked neatly on +X side above y = 1
  clampBox(g, CX + 3, 5, CZ, CX + 5, 6, CZ, P.leatherDark, 'fur');
  clampBox(g, CX + 5, 2, CZ, CX + 6, 5, CZ, P.leatherBrown, 'fur');
  clampBox(g, CX + 4, 2, CZ, CX + 5, 2, CZ, P.leatherDark, 'fur');

  // Heat-insulated ribbed leather palm grip wrap (y = 12..28)
  for (let y = 12; y <= 28; y += 2) {
    const t = y / 52;
    const curveX = Math.round(Math.sin(t * Math.PI * 1.15) * 1.2);
    const col = (y / 2) % 2 === 0 ? P.leatherBrown : P.leatherDark;
    clampBox(g, CX + curveX - 3, y, CZ - 2, CX + curveX + 3, Math.min(28, y + 1), CZ + 2, col, 'fur');
  }

  // =========================================================================
  // 2. STEEL OVERSTRIKE NECK GUARD & HAMMERED COPPER EYE COLLAR (y = 43..53)
  // =========================================================================
  clampBox(g, CX - 3, 43, CZ - 3, CX + 3, 48, CZ + 3, P.steelDark, 'forged_metal');
  clampBox(g, CX - 4, 49, CZ - 3, CX + 4, 52, CZ + 3, P.copperMid, 'brass');
  clampBox(g, CX - 4, 50, CZ - 3, CX + 4, 51, CZ - 3, P.copperBright, 'brass');
  clampBox(g, CX - 4, 50, CZ + 3, CX + 4, 51, CZ + 3, P.copperBright, 'brass');
  // Brass rivets locking copper hoop to handle eye
  clampBox(g, CX, 50, CZ - 3, CX, 51, CZ - 3, P.brassBright, 'brass');
  clampBox(g, CX, 50, CZ + 3, CX, 51, CZ + 3, P.brassBright, 'brass');

  // =========================================================================
  // 3. DUAL-FACE HEAT-TEMPERED FORGED-STEEL HAMMER HEAD (y = 53..70)
  // =========================================================================
  const HY = 61; // vertical centerline of hammer head

  // Central eye boss (x = 14..30, y = 53..69, z = 6..18)
  fillChamferSquareX(g, 14, 30, HY, CZ, 8, 6, 3, P.steelDark, 'forged_metal');
  // Top steel handle wedge crowning the eye (y = 69..70)
  clampBox(g, CX - 3, 69, CZ - 2, CX + 3, 69, CZ + 2, P.copperDark, 'brass');
  clampBox(g, CX - 2, 70, CZ - 1, CX + 2, 70, CZ + 1, P.steelEdge, 'forged_metal');

  // Heat-tempered blue-violet collars flanking the eye boss
  fillChamferSquareX(g, 11, 13, HY, CZ, 7, 5, 2, P.temperBlue, 'forged_metal');
  fillChamferSquareX(g, 31, 33, HY, CZ, 7, 6, 2, P.temperViolet, 'forged_metal');

  // Subtle glowing residual-heat temper veins on top/bottom of both collars
  clampBox(g, 12, 67, CZ - 2, 13, 68, CZ + 2, P.emberOrange, 'emissive_rune');
  clampBox(g, 31, 67, CZ - 2, 32, 68, CZ + 2, P.emberOrange, 'emissive_rune');

  // Left Face (-X, x = 5..10): Domed Round Fullering/Forging Face
  fillRoundSliceX(g, 8, 10, HY, CZ, 6.8, P.steelMid, 'forged_metal');
  fillRoundSliceX(g, 6, 7, HY, CZ, 6.2, P.steelLight, 'forged_metal');
  fillRoundSliceX(g, 5, 5, HY, CZ, 4.6, P.steelEdge, 'forged_metal');

  // Right Face (+X, x = 34..39): Heavy Chamfered Square Striking Face
  fillChamferSquareX(g, 34, 36, HY, CZ, 8, 7, 3, P.steelMid, 'forged_metal');
  fillChamferSquareX(g, 37, 38, HY, CZ, 7, 6, 2, P.steelLight, 'forged_metal');
  fillChamferSquareX(g, 39, 39, HY, CZ, 6, 5, 2, P.steelEdge, 'forged_metal');

  // Carve glowing residual-heat temper runes into BOTH front (+Z) and back (-Z) cheeks
  carveCheekTemperRune(g, CZ + 6, 1, P);
  carveCheekTemperRune(g, CZ - 6, -1, P);

  return finish(ITEM_ID, g, finishOpts, {
    spec: {
      id: ITEM_ID,
      name: '鼓风炉锻铁匠锤',
      nameZh: '高炉宗师耐热锻铁手锤',
      nameEn: 'Blast-Furnace Grandmaster Heat-Tempered Forging Hammer',
      category: 'tool',
      polityId: 'commonwealth_copperanvil',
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
