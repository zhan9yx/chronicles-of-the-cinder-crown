/**
 * @file src/content/packs/weapons_tools/mh_mid_tier_forged_arsenal/p3w_sickletail_scorpion_saber.js
 * Phase 3 Wave P3A22 Part B monster-forged weapon module:
 * `c11_mhg_sickletail_scorpion_saber` (镰尾蝎弯刀 / Sickletail Scorpion Saber).
 *
 * High-detail 8mm voxel sculpt proportional to a 1.75m hunter (~1.13m long):
 * - Sweeping curved saber blade backed by 7 overlapping purple-black chitinous scorpion-tail
 *   carapace segments (`iridescent_scale`) with serrated dorsal crests.
 * - Honed dark-forged steel cutting edge (`metallic_forged`) paired with a recessed emerald
 *   venom-crystal duct culminating in a barbed emerald crystal stinger tip (`translucent_crystal`).
 * - Burnished brass twin-pincer handguard (`metallic_forged`) with inlaid chitin plates and
 *   central emerald crystal eye, dark-brown sand-lizard leather wrapped hilt, and a brass
 *   counterweight tail-stinger pommel grounded cleanly at y = 0 (no stand or base).
 * - Exports strict AtomicSpec v1 `item` metadata with `display`, `surface`, and `cargo` mounts.
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c11_mhg_sickletail_scorpion_saber';
export const ITEM_ID = id;
export const entryId = id;

const VOXEL_SIZE = 0.008; // 8mm high-detail portable weapon standard (<= 0.010m)
const DIM_X = 48; // 0.384m
const DIM_Y = 148; // 1.184m
const DIM_Z = 20; // 0.160m

const CX = 24;
const CZ = 10;

const SIZE_M = Object.freeze([0.296, 1.136, 0.072]);
const ZERO_POS = Object.freeze([0, 0, 0]);
const ID_QUAT = Object.freeze([0, 0, 0, 1]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'weapon',
      'saber',
      'sword',
      'mh_forged',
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

function bladeSpineX(y) {
  // Sweeping scorpion-tail curve: rises from guard (x=24, y=42), bows slightly back to x=28,
  // then hooks dramatically forward toward x=14 at the sickle tip (y=138)
  const u = Math.max(0, Math.min(1, (y - 42) / 96));
  const backBow = Math.sin(u * Math.PI) * 4.8;
  const forwardHook = Math.pow(u, 2.35) * 14.5;
  return Math.round(CX + backBow - forwardHook);
}

export function build(idOrCtx = {}, maybeCtx) {
  const ctx = typeof idOrCtx === 'string' ? (maybeCtx || {}) : (idOrCtx || {});
  const lod = ctx.lodLevel ?? ctx.lod ?? 0;
  const finishOpts = { ...ctx, lodLevel: lod, lod, lodStep: lod >= 1 ? 2 : 1 };

  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);

  const P = {
    // Sand-lizard leather grip (`matte_voxel`)
    lizardDark: coarsePaint('scale', 0x3b2618, 4),
    lizardMid: coarsePaint('scale', 0x5c3c24, 4),
    lizardTan: 0x8c643c,
    cordOchre: 0xb38246,
    // Purple-black scorpion chitin (`iridescent_scale`)
    chitinObsidian: 0x1a1224,
    chitinDeep: coarsePaint('scale', 0x2c1b3d, 4),
    chitinViolet: 0x4b2b66,
    chitinRidge: 0x6f4391,
    // Burnished brass & honed dark steel (`metallic_forged`)
    brassDark: 0x73521e,
    brassMid: coarsePaint('metal', 0xb88932, 4),
    brassBright: 0xe3b859,
    steelDark: coarsePaint('metal', 0x2b3138, 4),
    steelMid: 0x58636e,
    steelEdge: 0x9aa6b2,
    // Emerald venom crystal (`translucent_crystal`)
    venomDeep: 0x0f753c,
    venomCore: 0x22c764,
    venomBright: 0x78ffa8,
  };

  // =========================================================================
  // 1. BRASS COUNTERWEIGHT TAIL-STINGER POMMEL (y = 0..10, grounded at y = 0)
  // =========================================================================
  // Compact brass pommel heel resting cleanly at y = 0 (no display stand)
  clampBox(g, CX - 2, 0, CZ - 2, CX + 2, 2, CZ + 2, P.brassDark, 'metallic_forged');
  clampBox(g, CX - 3, 2, CZ - 2, CX + 3, 6, CZ + 2, P.brassMid, 'metallic_forged');
  clampBox(g, CX - 2, 7, CZ - 2, CX + 2, 9, CZ + 2, P.brassBright, 'metallic_forged');
  // Curled rear counterweight stinger barb curving backward (+X)
  clampBox(g, CX + 3, 3, CZ - 1, CX + 6, 5, CZ + 1, P.brassMid, 'metallic_forged');
  clampBox(g, CX + 6, 4, CZ - 1, CX + 8, 7, CZ + 1, P.brassBright, 'metallic_forged');
  clampBox(g, CX + 7, 7, CZ, CX + 9, 9, CZ, P.venomCore, 'translucent_crystal');
  // Recessed emerald venom gem in pommel sides
  clampBox(g, CX - 1, 4, CZ - 3, CX + 1, 5, CZ - 3, P.venomCore, 'translucent_crystal');
  clampBox(g, CX - 1, 4, CZ + 3, CX + 1, 5, CZ + 3, P.venomCore, 'translucent_crystal');

  // =========================================================================
  // 2. DARK-BROWN SAND-LIZARD LEATHER HILT (y = 10..34)
  // =========================================================================
  for (let y = 10; y <= 34; y += 1) {
    // Gentle ergonomic curve leaning slightly forward toward the guard
    const hx = CX - Math.round(Math.sin(((y - 10) / 24) * Math.PI) * 1.2);
    const col = y % 4 === 0 ? P.lizardDark : P.lizardMid;
    clampBox(g, hx - 2, y, CZ - 2, hx + 2, y, CZ + 2, col);
    // Diagonal ochre wrapping cord ribs every 5 voxels
    if (y >= 13 && y <= 31 && (y - 13) % 5 === 0) {
      clampBox(g, hx - 2, y, CZ - 2, hx + 2, y, CZ + 2, P.cordOchre);
      clampBox(g, hx - 3, y, CZ - 1, hx + 3, y, CZ + 1, P.lizardTan);
    }
  }
  // Upper & lower brass grip ferrule bands
  clampBox(g, CX - 3, 10, CZ - 2, CX + 3, 11, CZ + 2, P.brassMid, 'metallic_forged');
  clampBox(g, CX - 3, 32, CZ - 2, CX + 3, 34, CZ + 2, P.brassMid, 'metallic_forged');

  // =========================================================================
  // 3. BURNISHED BRASS TWIN-PINCER HANDGUARD (y = 33..48)
  // =========================================================================
  // Central sculpted brass guard block with inlaid purple chitin knuckle cap
  clampBox(g, CX - 5, 34, CZ - 3, CX + 5, 40, CZ + 3, P.brassMid, 'metallic_forged');
  clampBox(g, CX - 4, 40, CZ - 3, CX + 4, 42, CZ + 3, P.brassBright, 'metallic_forged');
  clampBox(g, CX - 3, 35, CZ - 4, CX + 3, 39, CZ - 4, P.chitinDeep, 'iridescent_scale');
  clampBox(g, CX - 3, 35, CZ + 4, CX + 3, 39, CZ + 4, P.chitinDeep, 'iridescent_scale');
  // Central emerald crystal eye gem on both guard faces
  clampBox(g, CX - 1, 36, CZ - 4, CX + 1, 38, CZ - 4, P.venomBright, 'translucent_crystal');
  clampBox(g, CX - 1, 36, CZ + 4, CX + 1, 38, CZ + 4, P.venomBright, 'translucent_crystal');

  // Left (-X, forward-edge) and Right (+X, spine-side) curved scorpion pincer arms
  for (const side of [-1, 1]) {
    for (let i = 0; i <= 10; i += 1) {
      const t = i / 10;
      const px = Math.round(CX + side * (5 + Math.sin(t * Math.PI * 0.85) * 7.5));
      const py = Math.round(36 + Math.pow(t, 1.25) * 11.5);
      const thickZ = t < 0.6 ? 2 : 1;
      const col = t > 0.7 ? P.brassBright : t > 0.3 ? P.brassMid : P.brassDark;
      clampBox(g, px - 1, py - 1, CZ - thickZ, px + 1, py + 1, CZ + thickZ, col, 'metallic_forged');
      // Inner pincer tooth serration
      if (i === 5 || i === 8) {
        clampBox(g, px - side * 2, py, CZ - 1, px - side, py + 1, CZ + 1, P.brassBright, 'metallic_forged');
      }
    }
  }

  // =========================================================================
  // 4. SEGMENTED CHITIN SCORPION-TAIL CURVED SABER BLADE (y = 42..126)
  // =========================================================================
  for (let y = 42; y <= 126; y += 1) {
    const u = (y - 42) / 84;
    const sx = bladeSpineX(y);
    // Blade broadens gracefully toward the upper belly (falchion/scimitar weight), then narrows to stinger
    const bladeW = Math.round(6.5 + Math.sin(u * Math.PI * 0.92) * 3.5);
    const segPhase = (y - 42) % 12; // 7 distinct overlapping chitinous tail segments
    const segFlare = segPhase >= 9 ? 2 : segPhase >= 6 ? 1 : 0;

    // A) Purple-black overlapping chitin carapace spine (`iridescent_scale`)
    const spineCol = segPhase >= 10
      ? P.chitinRidge
      : segPhase >= 7
        ? P.chitinViolet
        : segPhase <= 2
          ? P.chitinObsidian
          : P.chitinDeep;
    const spineHalfZ = segPhase >= 8 ? 2 : 1;
    clampBox(g, sx - 1, y, CZ - spineHalfZ, sx + 2 + segFlare, y, CZ + spineHalfZ, spineCol, 'iridescent_scale');

    // Dorsal chitin crest spike at the top lip of each scorpion-tail segment
    if (segPhase === 11) {
      clampBox(g, sx + 2, y, CZ - 1, sx + 4, y + 1, CZ + 1, P.chitinRidge, 'iridescent_scale');
    }

    // B) Recessed emerald venom-crystal fuller channel (`translucent_crystal`)
    const ductX = sx - 2;
    const venomCol = segPhase % 4 === 0 ? P.venomBright : segPhase % 2 === 0 ? P.venomCore : P.venomDeep;
    clampBox(g, ductX - 1, y, CZ - 1, ductX, y, CZ + 1, venomCol, 'translucent_crystal');

    // C) Honed dark-forged steel cutting blade & bright razor bevel (`metallic_forged`)
    const edgeX = sx - bladeW;
    clampBox(g, edgeX + 2, y, CZ - 1, ductX - 2, y, CZ + 1, P.steelDark, 'metallic_forged');
    clampBox(g, edgeX + 1, y, CZ - 1, edgeX + 1, y, CZ + 1, P.steelMid, 'metallic_forged');
    clampBox(g, edgeX, y, CZ, edgeX, y, CZ, P.steelEdge, 'metallic_forged');
  }

  // =========================================================================
  // 5. EMERALD VENOM-CRYSTAL BARBED STINGER TIP (y = 124..141)
  // =========================================================================
  // Final chitinous telson cap sheathing the base of the crystalline stinger
  for (let y = 124; y <= 133; y += 1) {
    const t = (y - 124) / 9;
    const sx = bladeSpineX(y);
    const col = t > 0.6 ? P.chitinRidge : P.chitinViolet;
    clampBox(g, sx - 1, y, CZ - 2, sx + 3 - Math.round(t * 2), y, CZ + 2, col, 'iridescent_scale');
  }

  // Sweeping hooked emerald venom-crystal stinger apex (`translucent_crystal`)
  for (let i = 0; i <= 15; i += 1) {
    const t = i / 15;
    const sy = Math.round(126 + Math.sin(t * Math.PI * 0.72) * 14.5);
    const sx = Math.round(bladeSpineX(126) - 2 - Math.pow(t, 1.15) * 12.0);
    const halfW = t < 0.45 ? 2 : t < 0.8 ? 1 : 0;
    const halfZ = t < 0.55 ? 2 : 1;
    const vCol = t > 0.7 ? P.venomBright : t > 0.3 ? P.venomCore : P.venomDeep;
    clampBox(g, sx - halfW, sy - 1, CZ - halfZ, sx + halfW, sy + 1, CZ + halfZ, vCol, 'translucent_crystal');
  }

  // Vicious downward-hooking inner crystal barb beneath the sickle apex
  clampBox(g, 8, 128, CZ - 1, 11, 132, CZ + 1, P.venomCore, 'translucent_crystal');
  clampBox(g, 9, 125, CZ - 1, 11, 128, CZ + 1, P.venomBright, 'translucent_crystal');
  clampBox(g, 10, 123, CZ, 11, 125, CZ, P.venomBright, 'translucent_crystal');

  return finish(ITEM_ID, g, finishOpts, {
    spec: {
      id: ITEM_ID,
      name: '镰尾蝎弯刀',
      nameZh: '镰尾蝎弯刀',
      nameEn: 'Sickletail Scorpion Saber',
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
