/**
 * @file src/content/packs/weapons_tools/p3w_inst_copperanvil_brass_dulcimer.js
 * Phase 3 Wave P3A12 Part B portable musical instrument module:
 * `c2_wep_inst_copperanvil_brass_dulcimer` (铜砧黄铜扬琴 / Copperanvil Brass-Resonator Dulcimer).
 *
 * High-detail 8mm voxel sculpt proportional to a 1.75m bard:
 * - Trapezoidal rosewood acoustic resonance soundbox with hollow interior chamber,
 *   recessed honey-spruce soundboard, and grounded low brass corner foot pads at y = 0
 *   (no bulky stand or base).
 * - Dwarven geometric forged-copper and brass corner guards, angled pinblocks with brass
 *   tuning pins and steel hitch pins, twin brass-capped bridges, and 10 courses of taut
 *   steel and bronze strings (`metallic_forged`).
 * - Twin carved circular openwork rosette soundholes and a pair of slender bamboo/rosewood
 *   felt-tipped dulcimer mallets resting cleanly along the front rail.
 * - Exports strict AtomicSpec v1 `item` metadata with `display`, `surface`, and `cargo` mounts.
 */

import { finish, grid, paint } from '../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'c2_wep_inst_copperanvil_brass_dulcimer';
export const entryId = ITEM_ID;

const VOXEL_SIZE = 0.008; // 8mm high-detail portable instrument standard (<= 0.010m)
const DIM_X = 96; // 0.768m
const DIM_Y = 28; // 0.224m
const DIM_Z = 52; // 0.416m

const CX = 48;

const SIZE_M = Object.freeze([0.696, 0.144, 0.328]);
const ZERO_POS = Object.freeze([0, 0, 0]);
const ID_QUAT = Object.freeze([0, 0, 0, 1]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'musical_instrument',
      'instrument',
      'dulcimer',
      'copperanvil_instrument',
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

function trapHalfWidth(z) {
  const t = Math.max(0, Math.min(1, (z - 6) / 38));
  return Math.round(25 + t * 18); // 25 at back (z=6) -> 43 at front (z=44)
}

function addRosetteSoundhole(g, rcx, rcz, P) {
  const R = 5;
  // Carve circular openwork hole through spruce soundboard into dark resonance cavity
  for (let dz = -R; dz <= R; dz += 1) {
    for (let dx = -R; dx <= R; dx += 1) {
      const d = Math.hypot(dx, dz);
      if (d <= R - 0.5) {
        g.clearBox(rcx + dx, 11, rcz + dz, rcx + dx, 12, rcz + dz);
        clampBox(g, rcx + dx, 5, rcz + dz, rcx + dx, 5, rcz + dz, P.cavityDark);
      } else if (d <= R + 1.2) {
        // Inlaid brass rosette collar ring
        clampBox(g, rcx + dx, 12, rcz + dz, rcx + dx, 12, rcz + dz, P.brassBright, 'metallic_forged');
      }
    }
  }
  // Dwarven geometric brass openwork cross-rosette lattice inside soundhole
  clampBox(g, rcx - 4, 11, rcz, rcx + 4, 11, rcz, P.brassMid, 'metallic_forged');
  clampBox(g, rcx, 11, rcz - 4, rcx, 11, rcz + 4, P.brassMid, 'metallic_forged');
  clampBox(g, rcx - 2, 11, rcz - 2, rcx + 2, 11, rcz + 2, P.copperBright, 'metallic_forged');
  g.clearBox(rcx - 1, 11, rcz - 1, rcx + 1, 11, rcz + 1);
  clampBox(g, rcx, 11, rcz, rcx, 11, rcz, P.brassBright, 'metallic_forged');
}

function addDulcimerMallet(g, xStart, xEnd, zPos, headSide, P) {
  const x0 = Math.min(xStart, xEnd);
  const x1 = Math.max(xStart, xEnd);
  // Slender bamboo/rosewood shaft resting cleanly on front rail (y = 14..15)
  clampBox(g, x0, 14, zPos, x1, 14, zPos, P.bambooLight);
  // Handle leather grip wrap & brass balance ring
  const gripX0 = headSide < 0 ? x1 - 10 : x0;
  const gripX1 = headSide < 0 ? x1 : x0 + 10;
  clampBox(g, gripX0, 14, zPos, gripX1, 15, zPos + 1, P.leatherOxblood);
  const collarX = headSide < 0 ? gripX0 - 1 : gripX1 + 1;
  clampBox(g, collarX, 14, zPos, collarX, 15, zPos + 1, P.brassBright, 'metallic_forged');
  // Curved striking head with cream felt hammer pad
  const hx = headSide < 0 ? x0 : x1;
  clampBox(g, hx - 1, 14, zPos - 1, hx + 1, 15, zPos + 1, P.rosewoodMid);
  clampBox(g, hx - 1, 15, zPos - 2, hx + 1, 16, zPos - 1, P.feltCream);
}

export function build(idOrCtx = {}, maybeCtx) {
  const ctx = typeof idOrCtx === 'string' ? (maybeCtx || {}) : (idOrCtx || {});
  const lod = ctx.lodLevel ?? ctx.lod ?? 0;
  const finishOpts = { ...ctx, lodLevel: lod, lod, lodStep: lod >= 1 ? 2 : 1 };

  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);

  const P = {
    rosewoodDark: coarsePaint('timber', 0x451c16, 4),
    rosewoodMid: coarsePaint('timber', 0x6b2c20, 4),
    rosewoodWarm: 0x8a3d2b,
    walnutDark: 0x382018,
    soundboardLight: coarsePaint('timber', 0xd6b078, 4),
    soundboardWarm: 0xc2985d,
    purflingDark: 0x2a1812,
    cavityDark: 0x1a120f,
    brassDark: 0x8f6626,
    brassMid: coarsePaint('metal', 0xc9983e, 4),
    brassBright: 0xefd076,
    copperMid: 0xb35b32,
    copperBright: 0xdc7d48,
    steelMid: 0x9aa6b5,
    steelBright: 0xdce4ee,
    bambooLight: 0xd9be82,
    leatherOxblood: 0x5c201c,
    feltCream: 0xf2e9d8,
  };

  // =========================================================================
  // 1. GROUNDED LOW BRASS INSTRUMENT FOOT PADS (y = 0..1, minY === 0)
  // =========================================================================
  const rearHW = trapHalfWidth(6);
  const frontHW = trapHalfWidth(44);
  for (const [fx, fz] of [
    [CX - rearHW + 2, 8],
    [CX + rearHW - 2, 8],
    [CX - frontHW + 2, 42],
    [CX + frontHW - 2, 42],
  ]) {
    clampBox(g, fx - 2, 0, fz - 2, fx + 2, 1, fz + 2, P.brassDark, 'metallic_forged');
  }

  // =========================================================================
  // 2. TRAPEZOIDAL ROSEWOOD RESONANCE SOUNDBOX & SPRUCE SOUNDBOARD (y=2..13)
  // =========================================================================
  for (let z = 6; z <= 44; z += 1) {
    const hw = trapHalfWidth(z);
    const xL = CX - hw;
    const xR = CX + hw;
    // Solid rosewood bottom board (y = 2..3)
    clampBox(g, xL, 2, z, xR, 3, z, P.rosewoodDark);
    if (z <= 8 || z >= 42) {
      // Thick front & rear rosewood end rails (y = 4..13)
      clampBox(g, xL, 4, z, xR, 12, z, P.rosewoodMid);
      clampBox(g, xL, 13, z, xR, 13, z, P.rosewoodWarm);
    } else {
      // Slanted rosewood side walls (left & right, 4 voxels thick)
      clampBox(g, xL, 4, z, xL + 4, 12, z, P.rosewoodMid);
      clampBox(g, xR - 4, 4, z, xR, 12, z, P.rosewoodMid);
      clampBox(g, xL, 13, z, xL + 4, 13, z, P.rosewoodWarm);
      clampBox(g, xR - 4, 13, z, xR, 13, z, P.rosewoodWarm);
      // Hollow acoustic resonance chamber interior floor (y = 4)
      clampBox(g, xL + 5, 4, z, xR - 5, 4, z, P.cavityDark);
      // Recessed honey-spruce soundboard (y = 11..12) with dark purfling border
      clampBox(g, xL + 5, 11, z, xR - 5, 12, z, z % 4 === 0 ? P.soundboardWarm : P.soundboardLight);
      clampBox(g, xL + 5, 12, z, xL + 5, 12, z, P.purflingDark);
      clampBox(g, xR - 5, 12, z, xR - 5, 12, z, P.purflingDark);
    }
  }
  // Front & rear dark purfling lines along soundboard edges
  clampBox(g, CX - trapHalfWidth(9) + 5, 12, 9, CX + trapHalfWidth(9) - 5, 12, 9, P.purflingDark);
  clampBox(g, CX - trapHalfWidth(41) + 5, 12, 41, CX + trapHalfWidth(41) - 5, 12, 41, P.purflingDark);

  // =========================================================================
  // 3. DWARVEN GEOMETRIC FORGED-COPPER & BRASS CORNER GUARDS (metallic_forged)
  // =========================================================================
  // Rear corners (z = 5..12)
  for (const side of [-1, 1]) {
    const cxCorner = CX + side * (rearHW - 1);
    const x0 = side < 0 ? cxCorner - 1 : cxCorner - 5;
    const x1 = side < 0 ? cxCorner + 5 : cxCorner + 1;
    clampBox(g, x0, 2, 5, x1, 13, 9, P.brassMid, 'metallic_forged');
    clampBox(g, x0, 12, 5, x1, 14, 10, P.copperMid, 'metallic_forged');
    clampBox(g, side < 0 ? x0 + 1 : x1 - 1, 14, 7, side < 0 ? x0 + 1 : x1 - 1, 14, 7, P.brassBright, 'metallic_forged');
  }
  // Front corners (z = 39..45)
  for (const side of [-1, 1]) {
    const cxCorner = CX + side * (frontHW - 1);
    const x0 = side < 0 ? cxCorner - 1 : cxCorner - 6;
    const x1 = side < 0 ? cxCorner + 6 : cxCorner + 1;
    clampBox(g, x0, 2, 41, x1, 13, 45, P.brassMid, 'metallic_forged');
    clampBox(g, x0, 12, 40, x1, 14, 45, P.copperMid, 'metallic_forged');
    clampBox(g, side < 0 ? x0 + 1 : x1 - 1, 14, 43, side < 0 ? x0 + 1 : x1 - 1, 14, 43, P.brassBright, 'metallic_forged');
  }
  // Decorative dwarven brass front medallion plaque (center front rail)
  clampBox(g, CX - 6, 5, 45, CX + 6, 10, 45, P.brassMid, 'metallic_forged');
  clampBox(g, CX - 4, 6, 45, CX + 4, 9, 45, P.copperBright, 'metallic_forged');
  clampBox(g, CX - 1, 7, 45, CX + 1, 8, 45, P.brassBright, 'metallic_forged');

  // =========================================================================
  // 4. TWIN CARVED OPENWORK ROSETTE SOUNDHOLES (z = 26)
  // =========================================================================
  addRosetteSoundhole(g, CX - 18, 27, P);
  addRosetteSoundhole(g, CX + 19, 27, P);

  // =========================================================================
  // 5. SLANTED BRASS PINBLOCKS, DUAL BRIDGES & 10 COURSES OF TAUT STRINGS
  // =========================================================================
  // Left & right angled brass pinblock plates along the slanted rails
  for (let z = 11; z <= 39; z += 1) {
    const hw = trapHalfWidth(z);
    clampBox(g, CX - hw + 1, 13, z, CX - hw + 4, 14, z, P.brassDark, 'metallic_forged');
    clampBox(g, CX + hw - 4, 13, z, CX + hw - 1, 14, z, P.brassDark, 'metallic_forged');
  }

  // Treble bridge (left-center, x = CX - 6) & Bass bridge (right-center, x = CX + 8)
  clampBox(g, CX - 7, 13, 11, CX - 5, 15, 39, P.walnutDark);
  clampBox(g, CX - 6, 16, 11, CX - 6, 16, 39, P.brassBright, 'metallic_forged');
  clampBox(g, CX + 7, 13, 12, CX + 9, 15, 39, P.walnutDark);
  clampBox(g, CX + 8, 16, 12, CX + 8, 16, 39, P.brassBright, 'metallic_forged');
  // Scalloped acoustic arches cut through bridge bases
  for (let az = 14; az <= 36; az += 6) {
    g.clearBox(CX - 7, 13, az, CX - 5, 14, az + 2);
    g.clearBox(CX + 7, 13, az, CX + 9, 14, az + 2);
  }

  // 10 crisp courses of taut metal strings + hitch pins (left) & brass tuning pins (right)
  for (let i = 0; i < 10; i += 1) {
    const z = 12 + i * 3;
    const hw = trapHalfWidth(z);
    const xLeftPin = CX - hw + 3;
    const xRightPin = CX + hw - 3;
    // Left steel hitch pin & right brass zither tuning pin
    clampBox(g, xLeftPin, 14, z, xLeftPin, 16, z, P.steelMid, 'metallic_forged');
    clampBox(g, xRightPin, 14, z, xRightPin, 17, z, P.brassBright, 'metallic_forged');
    // Taut gleaming metal string course spanning across both brass-capped bridges
    const stringCol = i % 2 === 0 ? P.steelBright : P.copperBright;
    clampBox(g, xLeftPin + 1, 16, z, xRightPin - 1, 16, z, stringCol, 'metallic_forged');
  }

  // =========================================================================
  // 6. PAIRED SLENDER BAMBOO/ROSEWOOD DULCIMER MALLETS RESTING ON FRONT RAIL
  // =========================================================================
  addDulcimerMallet(g, CX - 29, CX - 5, 42, 1, P);
  addDulcimerMallet(g, CX + 5, CX + 29, 42, -1, P);

  return finish(ITEM_ID, g, finishOpts, {
    spec: {
      id: ITEM_ID,
      name: '铜砧黄铜扬琴',
      nameZh: '铜砧黄铜共鸣箱双槌扬琴',
      nameEn: 'Copperanvil Brass-Resonator Twin-Mallet Hammered Dulcimer',
      category: 'musical_instrument',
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
