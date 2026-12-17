/**
 * @file src/content/packs/weapons_tools/p3w_copperanvil_runic_warhammer.js
 * Phase 3 Wave P3A11 Part B portable weapon module:
 * `c2_wep_copperanvil_runic_warhammer` (铜砧符文战锤 / Copperanvil Dwarven Brass-Runic Warhammer).
 *
 * High-detail 8mm voxel sculpt proportional to a 1.75m warrior (1.248m tall):
 * - Octagonal forged-steel stepped striking head (`metallic_forged`) with waffle-studded
 *   percussion face, rear armor-piercing crow's beak, and faceted top thrusting spike.
 * - Thick inlaid Copperanvil dwarven brass cheek plates with copper rivets and recessed
 *   glowing amber/orange shock-rune channels (`emissive_rune`) visible at LOD0 and LOD1.
 * - Ashwood long haft wrapped in dual-tone oxblood-and-tan leather grip bands, steel
 *   langet straps, and a grounded flat-bottomed octagonal counterweight pommel at y = 0
 *   (no bulky stand or base).
 * - Exports strict AtomicSpec v1 `item` metadata with `display`, `surface`, and `cargo` mounts.
 */

import { finish, grid, paint } from '../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'c2_wep_copperanvil_runic_warhammer';
export const entryId = ITEM_ID;

const VOXEL_SIZE = 0.008; // 8mm high-detail portable weapon standard (<= 0.010m)
const DIM_X = 64; // 0.512m
const DIM_Y = 160; // 1.280m
const DIM_Z = 32; // 0.256m

const CX = 32;
const CZ = 16;

const SIZE_M = Object.freeze([0.424, 1.248, 0.184]);
const ZERO_POS = Object.freeze([0, 0, 0]);
const ID_QUAT = Object.freeze([0, 0, 0, 1]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'weapon',
      'warhammer',
      'two_handed_weapon',
      'smith_hammer',
      'copperanvil_weapon',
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

function fillOctaColumn(g, cx, cz, y0, y1, radius, cut, col, mat = 1) {
  const r = Math.round(radius);
  for (let dz = -r; dz <= r; dz += 1) {
    for (let dx = -r; dx <= r; dx += 1) {
      if (Math.abs(dx) + Math.abs(dz) <= 2 * r - cut) {
        clampBox(g, cx + dx, y0, cz + dz, cx + dx, y1, cz + dz, col, mat);
      }
    }
  }
}

function fillOctaSliceX(g, x0, x1, cy, cz, ry, rz, cut, col, mat = 1) {
  for (let dz = -rz; dz <= rz; dz += 1) {
    for (let dy = -ry; dy <= ry; dy += 1) {
      if (Math.abs(dy) + Math.abs(dz) <= ry + rz - cut) {
        clampBox(g, x0, cy + dy, cz + dz, x1, cy + dy, cz + dz, col, mat);
      }
    }
  }
}

function carveCheekRune(g, zFace, zDir, P) {
  // Bold dwarven anvil-and-lightning shock rune (2-3 voxels thick for LOD0 & LOD1 clarity)
  const z0 = zDir > 0 ? zFace - 1 : zFace;
  const z1 = zDir > 0 ? zFace : zFace + 1;
  // Upper anvil bar
  clampBox(g, CX - 6, 136, z0, CX + 6, 138, z1, P.runeAmber, 'emissive_rune');
  // Central vertical lightning spine
  clampBox(g, CX - 1, 124, z0, CX + 1, 136, z1, P.runeGold, 'emissive_rune');
  // Mid stepped rune arms
  clampBox(g, CX - 5, 130, z0, CX - 2, 132, z1, P.runeOrange, 'emissive_rune');
  clampBox(g, CX + 2, 130, z0, CX + 5, 132, z1, P.runeOrange, 'emissive_rune');
  // Lower anvil base bar
  clampBox(g, CX - 5, 122, z0, CX + 5, 124, z1, P.runeAmber, 'emissive_rune');
  // Four recessed copper corner rivets framing the brass cheek plate
  for (const rx of [CX - 7, CX + 7]) {
    for (const ry of [120, 140]) {
      clampBox(g, rx, ry, zFace, rx, ry + 1, zFace, P.copperBright, 'metallic_forged');
    }
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const ctx = typeof idOrCtx === 'string' ? (maybeCtx || {}) : (idOrCtx || {});
  const lod = ctx.lodLevel ?? ctx.lod ?? 0;
  const finishOpts = { ...ctx, lodLevel: lod, lod, lodStep: lod >= 1 ? 2 : 1 };

  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);

  const P = {
    steelDark: coarsePaint('metal', 0x303640, 4),
    steelMid: coarsePaint('metal', 0x4c5563, 4),
    steelLight: 0x7c8796,
    steelEdge: 0xa4b0bf,
    brassDark: 0x8f6626,
    brassMid: coarsePaint('metal', 0xc4943b, 4),
    brassBright: 0xe8c160,
    copperMid: 0xb55e34,
    copperBright: 0xd97d4a,
    ashDark: 0x462d1c,
    ashMid: coarsePaint('timber', 0x6b472d, 4),
    ashLight: 0x8a5f3d,
    leatherOxblood: 0x6e2521,
    leatherDark: 0x3d1614,
    leatherTan: 0x8c5530,
    runeOrange: 0xff5a0a,
    runeAmber: 0xff8c1a,
    runeGold: 0xffc838,
  };

  // =========================================================================
  // 1. GROUNDED OCTAGONAL COUNTERWEIGHT POMMEL (y = 0..15, minY === 0)
  // =========================================================================
  // Flat octagonal steel base cap touching y = 0..2 cleanly at LOD0 & LOD1
  fillOctaColumn(g, CX, CZ, 0, 2, 3, 1, P.steelDark, 'metallic_forged');
  // Main faceted counterweight pommel body (y = 3..11)
  fillOctaColumn(g, CX, CZ, 3, 5, 4, 2, P.steelMid, 'metallic_forged');
  fillOctaColumn(g, CX, CZ, 6, 8, 5, 2, P.brassMid, 'metallic_forged');
  fillOctaColumn(g, CX, CZ, 9, 11, 4, 2, P.steelMid, 'metallic_forged');
  // Copper studs around pommel equator
  clampBox(g, CX - 5, 7, CZ - 1, CX - 5, 7, CZ + 1, P.copperBright, 'metallic_forged');
  clampBox(g, CX + 5, 7, CZ - 1, CX + 5, 7, CZ + 1, P.copperBright, 'metallic_forged');
  clampBox(g, CX - 1, 7, CZ - 5, CX + 1, 7, CZ - 5, P.copperBright, 'metallic_forged');
  clampBox(g, CX - 1, 7, CZ + 5, CX + 1, 7, CZ + 5, P.copperBright, 'metallic_forged');
  // Tapered brass pommel ferrule transitioning to haft
  fillOctaColumn(g, CX, CZ, 12, 15, 3, 1, P.brassDark, 'metallic_forged');

  // =========================================================================
  // 2. ASHWOOD LONG HAFT, DUAL-TONE LEATHER GRIPS & STEEL LANGETS (y=15..116)
  // =========================================================================
  // Core octagonal ashwood shaft (y = 15..116)
  fillOctaColumn(g, CX, CZ, 15, 116, 2, 0, P.ashMid);
  // Subtle wood grain accent strips
  clampBox(g, CX, 50, CZ - 2, CX, 60, CZ - 2, P.ashLight);
  clampBox(g, CX, 50, CZ + 2, CX, 60, CZ + 2, P.ashDark);

  // Lower & upper dual-tone oxblood-and-tan leather grip wraps with brass bolsters
  for (const [yStart, yEnd] of [
    [20, 48],
    [62, 88],
  ]) {
    fillOctaColumn(g, CX, CZ, yStart - 2, yStart - 1, 3, 2, P.brassMid, 'metallic_forged');
    fillOctaColumn(g, CX, CZ, yEnd + 1, yEnd + 2, 3, 2, P.brassMid, 'metallic_forged');
    for (let y = yStart; y <= yEnd; y += 2) {
      const band = Math.floor((y - yStart) / 2) % 3;
      const col = band === 0 ? P.leatherOxblood : band === 1 ? P.leatherDark : P.leatherTan;
      fillOctaColumn(g, CX, CZ, y, Math.min(yEnd, y + 1), 3, 2, col);
    }
  }

  // Forged-steel reinforcing langet straps climbing upper haft (y = 92..114)
  clampBox(g, CX - 1, 92, CZ - 3, CX + 1, 114, CZ - 3, P.steelMid, 'metallic_forged');
  clampBox(g, CX - 1, 92, CZ + 3, CX + 1, 114, CZ + 3, P.steelMid, 'metallic_forged');
  clampBox(g, CX - 3, 96, CZ - 1, CX - 3, 114, CZ + 1, P.steelDark, 'metallic_forged');
  clampBox(g, CX + 3, 96, CZ - 1, CX + 3, 114, CZ + 1, P.steelDark, 'metallic_forged');
  // Copper rivets locking the langet straps into the ashwood
  for (const ry of [95, 101, 107]) {
    clampBox(g, CX, ry, CZ - 3, CX, ry, CZ - 3, P.copperBright, 'metallic_forged');
    clampBox(g, CX, ry, CZ + 3, CX, ry, CZ + 3, P.copperBright, 'metallic_forged');
  }

  // Flared octagonal steel-and-brass socket neck collar (y = 109..116)
  fillOctaColumn(g, CX, CZ, 109, 111, 4, 2, P.brassMid, 'metallic_forged');
  fillOctaColumn(g, CX, CZ, 112, 116, 5, 2, P.steelDark, 'metallic_forged');

  // =========================================================================
  // 3. OCTAGONAL DWARVEN HAMMER HEAD, STEPPED FACE & ARMOR-PIERCING BEAK
  // =========================================================================
  const HY = 130; // vertical centerline of hammer head

  // Central heavy octagonal forged-steel socket block (x = 22..42, y = 117..143, z = 8..24)
  fillOctaSliceX(g, 22, 42, HY, CZ, 13, 8, 4, P.steelDark, 'metallic_forged');
  // Top and bottom stepped steel crown ribs framing the central block
  clampBox(g, 23, 143, CZ - 5, 41, 144, CZ + 5, P.steelMid, 'metallic_forged');
  clampBox(g, 23, 116, CZ - 5, 41, 117, CZ + 5, P.steelMid, 'metallic_forged');

  // Inlaid thick Copperanvil dwarven brass relief cheek plates (+Z and -Z faces)
  clampBox(g, 24, 119, CZ + 8, 40, 141, CZ + 9, P.brassMid, 'metallic_forged');
  clampBox(g, 25, 120, CZ + 10, 39, 140, CZ + 10, P.brassBright, 'metallic_forged');
  clampBox(g, 24, 119, CZ - 9, 40, 141, CZ - 8, P.brassMid, 'metallic_forged');
  clampBox(g, 25, 120, CZ - 10, 39, 140, CZ - 10, P.brassBright, 'metallic_forged');
  // Carve glowing shock-rune inlays into BOTH cheek plates
  carveCheekRune(g, CZ + 10, 1, P);
  carveCheekRune(g, CZ - 10, -1, P);

  // Front Hammer Waist (-X, x = 16..21) with glowing recessed rune collar ring
  fillOctaSliceX(g, 18, 21, HY, CZ, 11, 7, 4, P.steelMid, 'metallic_forged');
  fillOctaSliceX(g, 16, 17, HY, CZ, 12, 8, 4, P.brassDark, 'metallic_forged');
  // Glowing amber rune ring wrapped around the hammer neck waist
  clampBox(g, 16, 125, CZ - 8, 17, 135, CZ - 7, P.runeAmber, 'emissive_rune');
  clampBox(g, 16, 125, CZ + 7, 17, 135, CZ + 8, P.runeAmber, 'emissive_rune');
  clampBox(g, 16, 141, CZ - 4, 17, 142, CZ + 4, P.runeOrange, 'emissive_rune');
  clampBox(g, 16, 118, CZ - 4, 17, 119, CZ + 4, P.runeOrange, 'emissive_rune');

  // Heavy Stepped Octagonal Striking Head (-X, x = 8..15, y = 115..145, z = 5..27)
  fillOctaSliceX(g, 12, 15, HY, CZ, 14, 10, 6, P.steelMid, 'metallic_forged');
  fillOctaSliceX(g, 8, 11, HY, CZ, 15, 11, 7, P.steelLight, 'metallic_forged');
  // Brass reinforcement straps & copper corner studs on striking head
  clampBox(g, 12, 116, CZ - 7, 14, 117, CZ + 7, P.brassMid, 'metallic_forged');
  clampBox(g, 12, 143, CZ - 7, 14, 144, CZ + 7, P.brassMid, 'metallic_forged');
  for (const sy of [121, 139]) {
    for (const sz of [CZ - 9, CZ + 9]) {
      clampBox(g, 10, sy, sz, 11, sy + 1, sz, P.copperMid, 'metallic_forged');
    }
  }
  // Waffle-studded armor-crushing percussion face (x = 6..7)
  for (const py of [120, 126, 132, 138]) {
    for (const pz of [CZ - 7, CZ - 2, CZ + 3, CZ + 7]) {
      if (Math.abs(py - HY) + Math.abs(pz - CZ) <= 15) {
        clampBox(g, 6, py, pz, 7, py + 2, pz + 2, P.steelEdge, 'metallic_forged');
      }
    }
  }

  // Rear Swept Armor-Piercing Crow's Beak (+X, x = 42..58)
  fillOctaSliceX(g, 42, 44, HY + 1, CZ, 10, 6, 3, P.brassMid, 'metallic_forged');
  for (let i = 0; i <= 14; i += 1) {
    const t = i / 14;
    const x = 44 + i;
    const cy = Math.round(HY + 2 - t * t * 9); // graceful downward armor-piercing sweep
    const ry = Math.max(1, Math.round(8 * (1 - t * 0.85)));
    const rz = Math.max(1, Math.round(5 * (1 - t * 0.82)));
    const col = i >= 10 ? P.steelEdge : i % 3 === 0 ? P.steelLight : P.steelMid;
    fillOctaSliceX(g, x, x, cy, CZ, ry, rz, Math.min(2, Math.floor(rz / 2)), col, 'metallic_forged');
    // Raised central dorsal fuller ridge along beak spine
    if (i <= 11) {
      clampBox(g, x, cy + ry, CZ - 1, x, cy + ry + 1, CZ + 1, P.steelLight, 'metallic_forged');
    }
  }

  // =========================================================================
  // 4. TOP BRASS CROWN PEDESTAL, RUNE KEYSTONE & THRUSTING SPIKE (y=144..155)
  // =========================================================================
  fillOctaColumn(g, CX, CZ, 144, 146, 5, 2, P.brassMid, 'metallic_forged');
  // Glowing runic keystone core nested in the top crown
  clampBox(g, CX - 2, 145, CZ - 5, CX + 2, 147, CZ + 5, P.runeGold, 'emissive_rune');
  clampBox(g, CX - 5, 145, CZ - 2, CX + 5, 147, CZ + 2, P.runeAmber, 'emissive_rune');
  // Four-sided tapered forged-steel thrusting finial spike (y = 147..155)
  fillOctaColumn(g, CX, CZ, 147, 149, 3, 1, P.steelMid, 'metallic_forged');
  fillOctaColumn(g, CX, CZ, 150, 152, 2, 1, P.steelLight, 'metallic_forged');
  clampBox(g, CX - 1, 153, CZ - 1, CX + 1, 154, CZ + 1, P.steelEdge, 'metallic_forged');
  clampBox(g, CX, 155, CZ, CX, 155, CZ, P.steelEdge, 'metallic_forged');

  return finish(ITEM_ID, g, finishOpts, {
    spec: {
      id: ITEM_ID,
      name: '铜砧符文战锤',
      nameZh: '铜砧矮人黄铜符文战锤',
      nameEn: 'Copperanvil Dwarven Brass-Runic Warhammer',
      category: 'weapon',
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
