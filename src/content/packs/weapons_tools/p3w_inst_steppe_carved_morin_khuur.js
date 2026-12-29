/**
 * @file src/content/packs/weapons_tools/p3w_inst_steppe_carved_morin_khuur.js
 * Phase 3 Wave P3A13 Part B portable musical instrument module:
 * `c2_wep_inst_steppe_carved_morin_khuur` (草原雕花马头琴 / Steppe Carved Morin Khuur).
 *
 * High-detail 8mm voxel sculpt proportional to a 1.75m steppe bard (~1.056m tall):
 * - Trapezoidal red-brown sandalwood acoustic soundbox grounded cleanly at y = 0 via
 *   its forged silver-bronze endpin shoe (no display stand or base).
 * - Taut parchment soundboard adorned with traditional steppe cloud-scrolls, twin carved
 *   f-holes, turquoise cabochon inlays, and forged silver-bronze corner brackets
 *   (`forged_metal`).
 * - Slender sandalwood neck with crimson leather grip wrap, twin lateral tuning pegs,
 *   paired taut horsehair strings, and a richly sculpted forward-gazing galloping horsehead
 *   with flowing dark mane, pointed ears, turquoise eyes, and bronze bridle rings.
 * - Curved rosewood-and-horsehair steppe bow resting naturally alongside the right flank.
 * - Exports strict AtomicSpec v1 `item` metadata with `display`, `surface`, and `cargo` mounts.
 */

import { finish, grid, paint } from '../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'c2_wep_inst_steppe_carved_morin_khuur';
export const entryId = ITEM_ID;

const VOXEL_SIZE = 0.008; // 8mm high-detail portable instrument standard (<= 0.010m)
const DIM_X = 60; // 0.480m
const DIM_Y = 136; // 1.088m
const DIM_Z = 32; // 0.256m

const CX = 26;
const CZ = 14;

const SIZE_M = Object.freeze([0.304, 1.056, 0.144]);
const ZERO_POS = Object.freeze([0, 0, 0]);
const ID_QUAT = Object.freeze([0, 0, 0, 1]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'musical_instrument',
      'instrument',
      'morin_khuur',
      'steppe_instrument',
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

function bodyHalfWidth(y) {
  const t = Math.max(0, Math.min(1, (y - 4) / 40));
  return Math.round(14 - t * 4); // 14 at bottom (y=4) -> 10 at top shoulder (y=44)
}

export function build(idOrCtx = {}, maybeCtx) {
  const ctx = typeof idOrCtx === 'string' ? (maybeCtx || {}) : (idOrCtx || {});
  const lod = ctx.lodLevel ?? ctx.lod ?? 0;
  const finishOpts = { ...ctx, lodLevel: lod, lod, lodStep: lod >= 1 ? 2 : 1 };

  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);
  g.materialKeys = ['timber'];
  g._matIndexByKey = new Map([['timber', 1]]);

  const P = {
    sandalDark: coarsePaint('timber', 0x4a1d17, 4),
    sandalMid: coarsePaint('timber', 0x732c20, 4),
    sandalWarm: 0x96402c,
    ebonyDark: 0x241916,
    cavityDark: 0x1a110e,
    parchmentLight: coarsePaint('fur', 0xdfcba0, 4),
    parchmentWarm: 0xc9af7c,
    cloudGold: 0xdca73e,
    cloudCrimson: 0x9c2824,
    turquoiseBright: 0x35c2b0,
    turquoiseDeep: 0x1e857a,
    silverMid: coarsePaint('metal', 0xadb8c4, 4),
    silverBright: 0xdce5ef,
    bronzeMid: 0xb88639,
    bronzeBright: 0xe3b85d,
    leatherCrimson: 0x7a231e,
    leatherDark: 0x451411,
    hairIvory: 0xf0e9d8,
  };

  // =========================================================================
  // 1. GROUNDED SILVER-BRONZE ENDPIN SHOE (y = 0..4, minY === 0)
  // =========================================================================
  clampBox(g, CX - 3, 0, CZ - 2, CX + 3, 1, CZ + 2, P.silverMid, 'forged_metal');
  clampBox(g, CX - 2, 2, CZ - 2, CX + 2, 3, CZ + 2, P.bronzeMid, 'brass');

  // =========================================================================
  // 2. TRAPEZOIDAL SANDALWOOD SOUNDBOX, CLOUD SCROLLS & TURQUOISE INLAY (y=4..44)
  // =========================================================================
  for (let y = 4; y <= 44; y += 1) {
    const hw = bodyHalfWidth(y);
    const xL = CX - hw;
    const xR = CX + hw;
    if (y <= 6 || y >= 42) {
      // Thick bottom & top sandalwood end blocks
      clampBox(g, xL, y, CZ - 5, xR, y, CZ + 5, P.sandalMid, 'timber');
    } else {
      // Back soundboard (z = CZ-5..CZ-4) and side ribs (2 voxels thick)
      clampBox(g, xL, y, CZ - 5, xR, y, CZ - 4, P.sandalDark, 'timber');
      clampBox(g, xL, y, CZ - 4, xL + 2, y, CZ + 5, P.sandalMid, 'timber');
      clampBox(g, xR - 2, y, CZ - 4, xR, y, CZ + 5, P.sandalMid, 'timber');
      // Hollow interior acoustic chamber floor/backing
      clampBox(g, xL + 3, y, CZ - 3, xR - 3, y, CZ - 3, P.cavityDark, 'timber');
      // Taut parchment front soundboard (z = CZ+4) recessed inside raised lip (z = CZ+5)
      clampBox(g, xL + 3, y, CZ + 4, xR - 3, y, CZ + 4, y % 5 === 0 ? P.parchmentWarm : P.parchmentLight, 'fur');
    }
  }
  // Crimson inner purfling border around front soundboard
  clampBox(g, CX - 10, 7, CZ + 4, CX + 10, 7, CZ + 4, P.cloudCrimson, 'fabric');
  clampBox(g, CX - 7, 41, CZ + 4, CX + 7, 41, CZ + 4, P.cloudCrimson, 'fabric');

  // Traditional steppe cloud-scroll motif (云纹) painted on upper & lower soundboard
  // Upper cloud medallion (y = 33..39)
  clampBox(g, CX - 5, 36, CZ + 4, CX + 5, 37, CZ + 4, P.cloudGold, 'brass');
  clampBox(g, CX - 3, 38, CZ + 4, CX + 3, 39, CZ + 4, P.cloudGold, 'brass');
  clampBox(g, CX - 6, 34, CZ + 4, CX - 4, 35, CZ + 4, P.cloudCrimson, 'fabric');
  clampBox(g, CX + 4, 34, CZ + 4, CX + 6, 35, CZ + 4, P.cloudCrimson, 'fabric');
  clampBox(g, CX - 1, 35, CZ + 4, CX + 1, 37, CZ + 4, P.turquoiseBright, 'glaze');
  // Lower stepped cloud flourishes flanking bridge
  for (const side of [-1, 1]) {
    clampBox(g, CX + side * 6, 9, CZ + 4, CX + side * 9, 10, CZ + 4, P.cloudGold, 'brass');
    clampBox(g, CX + side * 8, 11, CZ + 4, CX + side * 9, 12, CZ + 4, P.cloudCrimson, 'fabric');
  }

  // Twin carved acoustic f-holes on front soundboard (left & right of center)
  for (const side of [-1, 1]) {
    const fx = CX + side * 6;
    g.clearBox(fx, 21, CZ + 4, fx, 29, CZ + 4);
    clampBox(g, fx - side, 20, CZ + 4, fx - side, 21, CZ + 4, P.cavityDark, 'timber');
    clampBox(g, fx + side, 29, CZ + 4, fx + side, 30, CZ + 4, P.cavityDark, 'timber');
  }

  // Forged silver-bronze corner brackets & turquoise cabochons (forged_metal / brass)
  for (const side of [-1, 1]) {
    // Lower corners (y = 4..10)
    const bx = CX + side * 14;
    const x0 = side < 0 ? bx : bx - 3;
    const x1 = side < 0 ? bx + 3 : bx;
    clampBox(g, x0, 4, CZ - 5, x1, 9, CZ + 5, P.silverMid, 'forged_metal');
    clampBox(g, side < 0 ? x0 + 1 : x1 - 1, 6, CZ + 5, side < 0 ? x0 + 1 : x1 - 1, 7, CZ + 5, P.turquoiseBright, 'glaze');
    // Upper shoulder corners (y = 39..44)
    const ux = CX + side * 10;
    const ux0 = side < 0 ? ux : ux - 2;
    const ux1 = side < 0 ? ux + 2 : ux;
    clampBox(g, ux0, 40, CZ - 5, ux1, 44, CZ + 5, P.bronzeMid, 'brass');
    clampBox(g, side < 0 ? ux0 + 1 : ux1 - 1, 42, CZ + 5, side < 0 ? ux0 + 1 : ux1 - 1, 42, CZ + 5, P.turquoiseDeep, 'glaze');
  }

  // Lower silver-bronze tailpiece anchor & carved hardwood string bridge
  clampBox(g, CX - 3, 5, CZ + 5, CX + 3, 8, CZ + 6, P.bronzeBright, 'brass');
  clampBox(g, CX - 4, 15, CZ + 5, CX + 4, 17, CZ + 7, P.ebonyDark, 'timber');
  clampBox(g, CX - 4, 16, CZ + 7, CX + 4, 16, CZ + 7, P.silverBright, 'forged_metal');

  // =========================================================================
  // 3. SLENDER SANDALWOOD NECK, EBONY FINGERBOARD & LEATHER WRAP (y=44..105)
  // =========================================================================
  // Neck heel & silver collar joining soundbox shoulder
  clampBox(g, CX - 3, 44, CZ - 3, CX + 3, 47, CZ + 3, P.silverMid, 'forged_metal');
  // Main slender sandalwood neck shaft
  clampBox(g, CX - 2, 48, CZ - 2, CX + 2, 105, CZ + 2, P.sandalMid, 'timber');
  // Dark ebony fingerboard along front of neck
  clampBox(g, CX - 2, 45, CZ + 2, CX + 2, 103, CZ + 3, P.ebonyDark, 'timber');
  // Mid-neck stitched crimson leather grip band with bronze trim collars
  clampBox(g, CX - 2, 65, CZ - 3, CX + 2, 66, CZ + 3, P.bronzeMid, 'brass');
  clampBox(g, CX - 2, 76, CZ - 3, CX + 2, 77, CZ + 3, P.bronzeMid, 'brass');
  for (let y = 67; y <= 75; y += 2) {
    clampBox(g, CX - 2, y, CZ - 3, CX + 2, Math.min(75, y + 1), CZ + 2, y % 4 === 1 ? P.leatherCrimson : P.leatherDark, 'fur');
  }
  // Upper ivory-and-silver string nut (y = 103..104)
  clampBox(g, CX - 2, 103, CZ + 3, CX + 2, 104, CZ + 4, P.silverBright, 'forged_metal');

  // =========================================================================
  // 4. PEGBOX, TWIN TUNING PEGS & SCULPTED GALLOPING HORSEHEAD (y=105..131)
  // =========================================================================
  // Pegbox frame (y = 105..116) with hollow front string slot
  clampBox(g, CX - 3, 105, CZ - 3, CX + 3, 116, CZ + 3, P.sandalDark, 'timber');
  g.clearBox(CX - 1, 106, CZ, CX + 1, 114, CZ + 3);

  // Twin lateral turned tuning pegs with silver finials & turquoise beads
  // Left peg (y = 108..110, extending -X)
  clampBox(g, CX - 9, 108, CZ, CX - 3, 110, CZ + 1, P.ebonyDark, 'timber');
  clampBox(g, CX - 11, 107, CZ - 1, CX - 9, 111, CZ + 2, P.silverBright, 'forged_metal');
  clampBox(g, CX - 11, 109, CZ, CX - 11, 109, CZ + 1, P.turquoiseBright, 'glaze');
  // Right peg (y = 112..114, extending +X)
  clampBox(g, CX + 3, 112, CZ, CX + 9, 114, CZ + 1, P.ebonyDark, 'timber');
  clampBox(g, CX + 9, 111, CZ - 1, CX + 11, 115, CZ + 2, P.silverBright, 'forged_metal');
  clampBox(g, CX + 11, 113, CZ, CX + 11, 113, CZ + 1, P.turquoiseBright, 'glaze');

  // Sculpted proud galloping horsehead finial (y = 116..131, facing forward +Z)
  // Arched equine neck
  clampBox(g, CX - 2, 116, CZ - 2, CX + 2, 122, CZ + 3, P.sandalMid, 'timber');
  clampBox(g, CX - 2, 121, CZ - 1, CX + 2, 126, CZ + 5, P.sandalWarm, 'timber');
  // Flowing carved ebony horse mane along back of neck
  clampBox(g, CX - 1, 115, CZ - 4, CX + 1, 127, CZ - 2, P.ebonyDark, 'timber');
  clampBox(g, CX - 1, 123, CZ - 5, CX + 1, 126, CZ - 4, P.ebonyDark, 'timber');
  // Sculpted equine cranium & brow
  clampBox(g, CX - 3, 123, CZ + 1, CX + 3, 128, CZ + 6, P.sandalMid, 'timber');
  // Forward-sloping chiseled horse muzzle & flared nostrils (z = CZ+6..CZ+12)
  clampBox(g, CX - 2, 121, CZ + 6, CX + 2, 126, CZ + 9, P.sandalWarm, 'timber');
  clampBox(g, CX - 2, 119, CZ + 9, CX + 2, 123, CZ + 12, P.sandalDark, 'timber');
  clampBox(g, CX - 1, 120, CZ + 12, CX + 1, 122, CZ + 12, P.ebonyDark, 'timber');
  // Twin alert pointed horse ears crowning the head (y = 129..131)
  clampBox(g, CX - 2, 129, CZ + 1, CX - 2, 131, CZ + 3, P.sandalWarm, 'timber');
  clampBox(g, CX + 2, 129, CZ + 1, CX + 2, 131, CZ + 3, P.sandalWarm, 'timber');
  // Turquoise spirit eyes on both sides of brow
  clampBox(g, CX - 3, 125, CZ + 5, CX - 3, 126, CZ + 5, P.turquoiseBright, 'glaze');
  clampBox(g, CX + 3, 125, CZ + 5, CX + 3, 126, CZ + 5, P.turquoiseBright, 'glaze');
  // Forged bronze bridle cheek straps & bit rings
  clampBox(g, CX - 3, 121, CZ + 7, CX - 3, 123, CZ + 9, P.bronzeBright, 'brass');
  clampBox(g, CX + 3, 121, CZ + 7, CX + 3, 123, CZ + 9, P.bronzeBright, 'brass');
  clampBox(g, CX - 2, 120, CZ + 8, CX + 2, 120, CZ + 9, P.bronzeMid, 'brass');

  // =========================================================================
  // 5. TWIN TAUT HORSEHAIR STRINGS (y = 8..113)
  // =========================================================================
  for (const sx of [CX - 1, CX + 1]) {
    // Lower section from tailpiece (y=8, z=CZ+6) to bridge (y=16, z=CZ+7)
    clampBox(g, sx, 8, CZ + 6, sx, 16, CZ + 7, P.hairIvory, 'silk');
    // Main playing length from bridge (y=16, z=CZ+7) tapering cleanly to nut (y=104, z=CZ+4)
    for (let y = 17; y <= 104; y += 2) {
      const t = (y - 16) / 88;
      const sz = Math.round(CZ + 7 - t * 3);
      clampBox(g, sx, y, sz, sx, Math.min(104, y + 1), sz, P.hairIvory, 'silk');
    }
    // Upper string anchor into pegbox
    clampBox(g, sx, 105, CZ + 1, sx, 113, CZ + 2, P.hairIvory, 'silk');
  }

  // =========================================================================
  // 6. CURVED STEPPE HORSEHAIR BOW RESTING ALONGSIDE RIGHT FLANK (y = 8..92)
  // =========================================================================
  const bowZ = CZ + 2;
  // Curved arched rosewood bow stick bowing gently outward (+X)
  for (let y = 10; y <= 90; y += 2) {
    const t = (y - 10) / 80;
    const archX = Math.round(CX + 15 + Math.sin(t * Math.PI) * 7);
    clampBox(g, archX, y, bowZ, archX + 1, Math.min(90, y + 1), bowZ + 1, P.sandalWarm, 'timber');
  }
  // Bow frog (bottom handle & crimson leather grip + silver ferrule, y = 8..18)
  clampBox(g, CX + 14, 8, bowZ, CX + 17, 11, bowZ + 1, P.silverBright, 'forged_metal');
  clampBox(g, CX + 15, 12, bowZ, CX + 17, 18, bowZ + 1, P.leatherCrimson, 'fur');
  // Upper bow tip ferrule & bronze hook (y = 89..92)
  clampBox(g, CX + 13, 89, bowZ, CX + 16, 92, bowZ + 1, P.bronzeBright, 'brass');
  // Taut straight ivory horsehair ribbon stretched from frog (y=11) to bow tip (y=90)
  clampBox(g, CX + 14, 11, bowZ, CX + 14, 90, bowZ, P.hairIvory, 'silk');

  return finish(ITEM_ID, g, finishOpts, {
    spec: {
      id: ITEM_ID,
      name: '草原雕花马头琴',
      nameZh: '金帐精雕檀木马头琴',
      nameEn: 'Golden-Steppe Carved Sandalwood Horsehead Morin Khuur',
      category: 'musical_instrument',
      polityId: 'neutral_steppe_nomad_khanate',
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
