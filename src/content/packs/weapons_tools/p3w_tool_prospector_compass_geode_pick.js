/**
 * @file src/content/packs/weapons_tools/p3w_tool_prospector_compass_geode_pick.js
 * Phase 3 Wave P3A17 Part B portable prospecting tool module:
 * `c5_wt_tool_prospector_compass_geode_pick` (勘探者罗盘晶洞地质锤 / Prospector Compass Geode Pick).
 *
 * High-detail 6mm voxel sculpt proportional to a 1.75m prospector (~0.414m tall):
 * - Dual-purpose forged-steel geology head (`metallic_forged`) pairing a curved geode-
 *   splitting tungsten-steel pick point with a flared flat rock-cleaving chisel blade.
 * - Brass-bezeled luminous mini north compass inlaid in the upper shaft and a faceted
 *   amethyst ore-resonance crystal set in a four-prong brass crown atop the socket
 *   (`emissive_rune`), clearly visible at both LOD0 and LOD1.
 * - Octagonal hardwood handle wrapped in ribbed expedition leather grip bands and grounded
 *   cleanly at y = 0 via its forged-brass butt ferrule (no stand or base).
 * - Exports strict AtomicSpec v1 `item` metadata with `display`, `surface`, and `cargo` mounts.
 */

import { finish, grid, paint } from '../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'c5_wt_tool_prospector_compass_geode_pick';
export const entryId = ITEM_ID;

const VOXEL_SIZE = 0.006; // 6mm high-detail portable tool standard (<= 0.008m)
const DIM_X = 44; // 0.264m
const DIM_Y = 72; // 0.432m
const DIM_Z = 20; // 0.120m

const CX = 22;
const CZ = 10;

const SIZE_M = Object.freeze([0.222, 0.414, 0.054]);
const ZERO_POS = Object.freeze([0, 0, 0]);
const ID_QUAT = Object.freeze([0, 0, 0, 1]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'tool',
      'pickaxe',
      'geology_pick',
      'gathering_tool',
      'small_prop',
    ]),
    mounts: Object.freeze([
      Object.freeze({ kind: 'display', at: ZERO_POS, rotation: ID_QUAT, sizeM: SIZE_M }),
      Object.freeze({ kind: 'surface', at: ZERO_POS, rotation: ID_QUAT, sizeM: SIZE_M }),
      Object.freeze({ kind: 'cargo', at: ZERO_POS, rotation: ID_QUAT, sizeM: SIZE_M }),
    ]),
  }),
});

function clampBox(g, x0, y0, z0, x1, y1, z1, color, mat = 1) {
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

  const P = {
    steelDark: coarsePaint('metal', 0x303b3e, 4),
    steelMid: coarsePaint('metal', 0x4f6166, 4),
    steelLight: 0x859ca3,
    steelEdge: 0xc2d8de,
    brassDark: 0x8a6427,
    brassMid: coarsePaint('metal', 0xc7953c, 4),
    brassBright: 0xedd072,
    copperMid: 0xb55f33,
    woodDark: 0x452d1c,
    woodMid: coarsePaint('timber', 0x6e4a2f, 4),
    woodLight: 0x8f6441,
    leatherGreen: 0x355440,
    leatherDark: 0x1e3326,
    leatherTan: 0x6e4a2e,
    dialDark: 0x1c2529,
    compassCyan: 0x6ef2ff,
    compassGold: 0xffd15c,
    amethystDeep: 0x8f34d9,
    amethystBright: 0xd478ff,
  };

  // =========================================================================
  // 1. GROUNDED BRASS POMMEL & LEATHER-WRAPPED HARDWOOD HANDLE (y = 0..53)
  // =========================================================================
  // Flat forged-brass butt ferrule resting cleanly at y = 0..2 (minY === 0)
  clampBox(g, CX - 3, 0, CZ - 2, CX + 3, 2, CZ + 2, P.brassDark, 'metallic_forged');
  clampBox(g, CX - 2, 3, CZ - 2, CX + 2, 4, CZ + 2, P.brassMid, 'metallic_forged');

  // Octagonal hardwood handle shaft (y = 5..52)
  clampBox(g, CX - 2, 5, CZ - 2, CX + 2, 52, CZ + 2, P.woodMid);
  clampBox(g, CX, 30, CZ - 2, CX, 34, CZ - 2, P.woodLight);
  clampBox(g, CX, 30, CZ + 2, CX, 34, CZ + 2, P.woodDark);

  // Ribbed expedition leather palm grip wrap (y = 6..28) with brass bolsters
  clampBox(g, CX - 2, 5, CZ - 2, CX + 2, 5, CZ + 2, P.brassBright, 'metallic_forged');
  clampBox(g, CX - 2, 29, CZ - 2, CX + 2, 29, CZ + 2, P.brassBright, 'metallic_forged');
  for (let y = 6; y <= 28; y += 2) {
    const band = Math.floor((y - 6) / 2) % 3;
    const col = band === 0 ? P.leatherGreen : band === 1 ? P.leatherDark : P.leatherTan;
    clampBox(g, CX - 2, y, CZ - 2, CX + 2, Math.min(28, y + 1), CZ + 2, col);
  }

  // =========================================================================
  // 2. INLAID LUMINOUS BRASS MINI COMPASS HOUSING ON UPPER SHAFT (y = 35..44)
  // =========================================================================
  // Brass bezel collar wrapping upper shaft
  clampBox(g, CX - 4, 36, CZ - 3, CX + 4, 43, CZ + 3, P.brassMid, 'metallic_forged');
  clampBox(g, CX - 3, 35, CZ - 3, CX + 3, 44, CZ + 3, P.brassBright, 'metallic_forged');
  // Recessed dark compass dial wells on BOTH front (+Z) and back (-Z) faces
  clampBox(g, CX - 2, 37, CZ + 3, CX + 2, 42, CZ + 3, P.dialDark);
  clampBox(g, CX - 2, 37, CZ - 3, CX + 2, 42, CZ - 3, P.dialDark);
  // Luminous north needle & cardinal ticks (emissive_rune, 2v thick for LOD0/LOD1)
  clampBox(g, CX - 1, 39, CZ + 2, CX + 1, 41, CZ + 3, P.compassCyan, 'emissive_rune');
  clampBox(g, CX, 40, CZ + 3, CX, 42, CZ + 3, P.compassGold, 'emissive_rune');
  clampBox(g, CX - 1, 39, CZ - 3, CX + 1, 41, CZ - 2, P.compassCyan, 'emissive_rune');
  clampBox(g, CX, 40, CZ - 3, CX, 42, CZ - 3, P.compassGold, 'emissive_rune');

  // Forged-steel neck guard straps climbing from compass collar into hammer socket (y=45..53)
  clampBox(g, CX - 3, 45, CZ - 2, CX + 3, 52, CZ + 2, P.steelDark, 'metallic_forged');
  clampBox(g, CX, 47, CZ - 2, CX, 50, CZ - 2, P.copperMid, 'metallic_forged');
  clampBox(g, CX, 47, CZ + 2, CX, 50, CZ + 2, P.copperMid, 'metallic_forged');

  // =========================================================================
  // 3. FORGED-STEEL GEODE BREAKER HEAD: PICK POINT + FLAT CHISEL (y = 53..63)
  // =========================================================================
  // Central socket boss (x = 17..27, y = 53..63, z = 6..14)
  clampBox(g, CX - 5, 53, CZ - 4, CX + 5, 63, CZ + 4, P.steelDark, 'metallic_forged');
  clampBox(g, CX - 4, 54, CZ - 4, CX + 4, 62, CZ + 4, P.steelMid, 'metallic_forged');
  // Brass cheek trim & side rivets
  clampBox(g, CX - 4, 55, CZ - 4, CX + 4, 56, CZ - 4, P.brassMid, 'metallic_forged');
  clampBox(g, CX - 4, 55, CZ + 4, CX + 4, 56, CZ + 4, P.brassMid, 'metallic_forged');

  // Left Side (-X, x = 4..16): Curved Hardened Steel Geode-Splitting Pick Point
  for (let i = 1; i <= 13; i += 1) {
    const t = i / 13;
    const x = CX - 5 - i; // 16 down to 4
    const cy = Math.round(59 - t * t * 4); // slight downward geode-cracking curve (59 -> 55)
    const ry = Math.max(1, Math.round(3.6 * (1 - t * 0.80)));
    const rz = Math.max(1, Math.round(2.8 * (1 - t * 0.78)));
    const col = i >= 10 ? P.steelEdge : i >= 6 ? P.steelLight : P.steelMid;
    clampBox(g, x, cy - ry, CZ - rz, x, cy + ry, CZ + rz, col, 'metallic_forged');
    if (i <= 9) {
      clampBox(g, x, cy + ry, CZ - 1, x, cy + ry, CZ + 1, P.steelLight, 'metallic_forged');
    }
  }

  // Right Side (+X, x = 28..40): Flared Flat Rock-Cleaving Chisel Blade
  clampBox(g, CX + 6, 55, CZ - 3, CX + 7, 61, CZ + 3, P.brassMid, 'metallic_forged');
  for (let i = 3; i <= 13; i += 1) {
    const t = (i - 2) / 11;
    const x = CX + 5 + i; // 30 up to 40
    const cy = 58;
    const ry = Math.max(1, Math.round(3.4 * (1 - t * 0.82))); // thins to sharp flat chisel edge
    const rz = Math.min(4, Math.round(2.5 + t * 1.8)); // flares wider in Z (9 voxels = 0.054m)
    const col = i >= 11 ? P.steelEdge : i >= 7 ? P.steelLight : P.steelMid;
    clampBox(g, x, cy - ry, CZ - rz, x, cy + ry, CZ + rz, col, 'metallic_forged');
  }

  // =========================================================================
  // 4. TOP BRASS PRONG SETTING & GLOWING AMETHYST ORE-DETECTOR CRYSTAL (y=63..68)
  // =========================================================================
  // Stepped brass bezel pedestal crowning the hammer socket
  clampBox(g, CX - 4, 63, CZ - 3, CX + 4, 64, CZ + 3, P.brassMid, 'metallic_forged');
  // Four corner brass prongs gripping the amethyst crystal
  for (const px of [CX - 3, CX + 3]) {
    for (const pz of [CZ - 2, CZ + 2]) {
      clampBox(g, px, 64, pz, px, 66, pz, P.brassBright, 'metallic_forged');
    }
  }
  // Faceted glowing amethyst vein-detector crystal (thick 5x4x3 core -> vivid at LOD0 & LOD1)
  clampBox(g, CX - 2, 64, CZ - 2, CX + 2, 67, CZ + 2, P.amethystDeep, 'emissive_rune');
  clampBox(g, CX - 1, 65, CZ - 1, CX + 1, 68, CZ + 1, P.amethystBright, 'emissive_rune');

  return finish(ITEM_ID, g, finishOpts, {
    spec: {
      id: ITEM_ID,
      name: '勘探者罗盘晶洞地质锤',
      nameZh: '探矿师嵌罗盘破岩鹤嘴镐',
      nameEn: 'Prospector Compass-Inlaid Geode Breaker Pick',
      category: 'tool',
      polityId: 'neutral_clockwork_relic_expedition',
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
