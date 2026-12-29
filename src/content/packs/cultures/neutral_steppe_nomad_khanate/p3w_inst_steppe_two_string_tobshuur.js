/**
 * @file src/content/packs/cultures/neutral_steppe_nomad_khanate/p3w_inst_steppe_two_string_tobshuur.js
 * Phase 3 Wave P3A31 Part B portable instrument module:
 * `c3_sk_inst_steppe_two_string_tobshuur` (草原双弦托布秀尔 / Steppe Two-String Tobshuur).
 *
 * High-detail 6mm voxel sculpt proportional to a 1.75m musician (~0.83m tall nomadic lute):
 * - Trapezoid-shield birch and red-pine resonance box with genuinely hollow acoustic chamber
 *   and brass rim tacks (`metallic_forged`), grounded cleanly at y = 0 (no stand or base).
 * - Stretched rawhide soundboard adorned with traditional nomadic crimson and cobalt steppe
 *   cloud-scroll painting and two genuinely hollowed soundholes opening into the dark interior.
 * - Slender laminated birch neck with tied leather fret bands, carved steppe scroll headstock
 *   with brass medallion, twin turned wooden tuning pegs, carved bridge, and two taut horsehair
 *   strings.
 * - Festive multi-colored nomadic wool tassels (crimson, sky-blue, gold, cream) tied to both
 *   the lower tailpin and headstock scroll.
 * - Exports strict AtomicSpec v1 `item` metadata with `display`, `surface`, and `cargo` mounts.
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c3_sk_inst_steppe_two_string_tobshuur';
export const ITEM_ID = id;
export const entryId = id;

const VOXEL_SIZE = 0.006; // 6mm high-detail nomadic luthiery standard (<= 0.007m)
const DIM_X = 46; // 0.276m
const DIM_Y = 142; // 0.852m
const DIM_Z = 22; // 0.132m

const CX = 23;
const CZ = 10;

const SIZE_M = Object.freeze([0.234, 0.834, 0.078]);
const ZERO_POS = Object.freeze([0, 0, 0]);
const ID_QUAT = Object.freeze([0, 0, 0, 1]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'instrument',
      'tobshuur',
      'string',
      'steppe_khanate',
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

function coarsePaint(kind, base, step = 3) {
  const fn = paint(kind, base);
  return (x, y, z) =>
    fn(Math.floor(x / step) * step, Math.floor(y / step) * step, Math.floor(z / step) * step);
}

function shieldHalfWidth(y) {
  // Authentic nomadic trapezoid/shield tobshuur body (`y = 2..48`)
  if (y < 2 || y > 48) return 0;
  if (y <= 24) {
    // Broadens from flat bottom (hw=12) to wide shield shoulders (hw=18)
    const u = (y - 2) / 22;
    return Math.round(12 + Math.pow(Math.sin(u * Math.PI * 0.5), 0.9) * 6.0);
  }
  // Tapers cleanly from wide shoulders (hw=18) up to the neck heel (hw=6)
  const u = (y - 24) / 24;
  return Math.round(18 - Math.pow(u, 1.1) * 12.0);
}

export function build(idOrCtx = {}, maybeCtx) {
  const ctx = typeof idOrCtx === 'string' ? (maybeCtx || {}) : (idOrCtx || {});
  const lod = ctx.lodLevel ?? ctx.lod ?? 0;
  const finishOpts = { ...ctx, lodLevel: lod, lod, lodStep: lod >= 1 ? 2 : 1 };

  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);
  g.materialKeys = ['timber'];
  g._matIndexByKey = new Map([['timber', 1]]);

  const P = {
    // Silver-birch & red-pine resonance box and neck ('timber')
    birchPale: coarsePaint('timber', 0xd6ba8d, 3),
    birchWarm: coarsePaint('timber', 0xbd9b68, 3),
    pineRed: coarsePaint('timber', 0x8f3f26, 3),
    pineDeep: 0x5c2414,
    // Stretched rawhide face & traditional steppe cloud painting ('fur')
    rawhideLight: coarsePaint('plaster', 0xede0c5, 3),
    rawhideWarm: 0xdccaa4,
    rawhideRim: 0xb89e72,
    paintCrimson: 0xb32424,
    paintCobalt: 0x204b8c,
    paintSky: 0x3b82b8,
    paintGold: 0xdba42e,
    // Leather fret ties, bone nut, horsehair strings & hollow interior
    leatherDark: 0x362015,
    ivoryNut: 0xf5efe0,
    horsehair: 0xeae5d8,
    cavityBlack: 0x120e0c,
    // Nomadic colorful wool tassels ('fabric')
    woolCrimson: 0xc9262c,
    woolBlue: 0x2665ab,
    woolGold: 0xe6b437,
    woolCream: 0xf2ead8,
    // Brass rim tacks, peg bushings & headstock ornament ('brass')
    brassMid: coarsePaint('metal', 0xc79536, 3),
    brassBright: 0xf0d275,
  };

  // =========================================================================
  // 1. TRAPEZOID/SHIELD BIRCH & RED-PINE RESONANCE BOX (y = 0..48, z = 5..14)
  // =========================================================================
  // Compact red-pine bottom endpin/tail-foot grounded cleanly at y = 0..2 (no stand)
  clampBox(g, CX - 10, 0, CZ - 3, CX + 10, 1, CZ + 3, P.pineDeep, 'timber');
  clampBox(g, CX - 3, 0, CZ - 2, CX + 3, 2, CZ + 4, P.pineRed, 'timber');

  for (let y = 2; y <= 48; y += 1) {
    const hw = shieldHalfWidth(y);
    for (let dx = -hw; dx <= hw; dx += 1) {
      const px = CX + dx;
      const isOuterWall = Math.abs(dx) >= hw - 2 || y <= 4 || y >= 46;
      const isRimEdge = Math.abs(dx) === hw || y === 2 || y === 48;

      // Solid red-pine & birch back bowl (`z = 5..6`, interior floor darkened at `z = 6`)
      g.set(px, y, 5, isRimEdge ? P.pineDeep : (Math.abs(dx) % 5 === 0 ? P.pineRed : P.birchWarm), 'timber');
      g.set(px, y, 6, isOuterWall ? P.pineRed : P.cavityBlack, 'timber');

      // Outer birch & red-pine laminated side ribs (`z = 7..13`, hollow interior inside!)
      if (isOuterWall) {
        for (let z = 7; z <= 13; z += 1) {
          const isStripe = z === 7 || z === 13;
          g.set(px, y, z, isStripe ? P.pineRed : (y % 4 === 0 ? P.birchWarm : P.birchPale), 'timber');
        }
      }

      // Stretched rawhide soundboard (`z = 14`) with nomadic red & blue steppe cloud painting
      let faceCol = isRimEdge
        ? P.leatherDark
        : isOuterWall
          ? P.rawhideRim
          : ((px + y) % 5 === 0 ? P.rawhideWarm : P.rawhideLight);

      if (!isOuterWall) {
        // Painted red & blue steppe border framing the rawhide shield (`2 voxels inside rim`)
        const distRim = Math.min(hw - Math.abs(dx), y - 4, 46 - y);
        if (distRim === 3) {
          faceCol = (px + y) % 3 === 0 ? P.paintGold : P.paintCobalt;
        } else if (distRim === 4) {
          faceCol = P.paintCrimson;
        }

        // Traditional nomadic swirling cloud-scroll (`草原云纹`) across upper & lower rawhide face
        const cloudA = Math.sin(dx * 0.42) * 3.0 + (y - 36);
        const cloudB = Math.cos(dx * 0.38) * 2.8 + (y - 14);
        if (y >= 31 && y <= 41 && Math.abs(cloudA) < 1.15 && Math.abs(dx) <= 10) {
          faceCol = Math.abs(dx) % 4 < 2 ? P.paintCobalt : P.paintSky;
        }
        if (y >= 10 && y <= 19 && Math.abs(cloudB) < 1.15 && Math.abs(dx) <= 12) {
          faceCol = Math.abs(dx) % 4 < 2 ? P.paintCrimson : P.paintGold;
        }
        // Central steppe endless-knot medallion between the twin soundholes (`y = 22..29`)
        const mDist = Math.abs(dx) + Math.abs(y - 25);
        if (mDist === 4 || mDist === 2) {
          faceCol = mDist === 2 ? P.paintGold : P.paintCobalt;
        } else if (mDist === 3) {
          faceCol = P.paintCrimson;
        }
      }
      g.set(px, y, 14, faceCol, 'fur');
    }

    // Small brass upholstery tacks securing the rawhide edge along the left & right rims
    if (y >= 6 && y <= 44 && y % 6 === 0) {
      g.set(CX - hw, y, 14, P.brassBright, 'brass');
      g.set(CX + hw, y, 14, P.brassBright, 'brass');
    }
  }

  // =========================================================================
  // 2. TWIN GENUINELY HOLLOWED SOUNDHOLES (y = 31, x = CX +/- 7)
  // =========================================================================
  for (const sSide of [-1, 1]) {
    const hx = CX + sSide * 7;
    const hy = 30;
    for (let dx = -2; dx <= 2; dx += 1) {
      for (let dy = -2; dy <= 2; dy += 1) {
        const d = Math.abs(dx) + Math.abs(dy);
        if (d <= 2) {
          // Truly hollow opening straight into the dark acoustic chamber!
          g.clear(hx + dx, hy + dy, 14);
        } else if (d === 3) {
          g.set(hx + dx, hy + dy, 14, (dx + dy) % 2 === 0 ? P.paintCobalt : P.paintCrimson, 'fur');
        }
      }
    }
  }

  // Carved red-pine & bone bridge (`y = 16..17, z = 15..16`) and triangular tailpiece (`y = 3..7`)
  clampBox(g, CX - 4, 16, 15, CX + 4, 17, 16, P.pineDeep, 'timber');
  clampBox(g, CX - 3, 17, 16, CX + 3, 17, 16, P.ivoryNut, 'plaster');
  clampBox(g, CX - 3, 3, 15, CX + 3, 7, 15, P.pineRed, 'timber');
  clampBox(g, CX - 2, 6, 15, CX + 2, 7, 16, P.brassMid, 'brass');

  // =========================================================================
  // 3. SLENDER BIRCH NECK, CARVED HEADSTOCK & TWIN WOODEN PEGS (y = 48..138)
  // =========================================================================
  // Slender laminated silver-birch neck (`y = 48..122`) with red-pine rear spine
  clampBox(g, CX - 2, 48, 9, CX + 2, 122, 13, P.birchPale, 'timber');
  clampBox(g, CX - 1, 48, 8, CX + 1, 122, 9, P.pineRed, 'timber');
  clampBox(g, CX - 2, 48, 13, CX + 2, 122, 13, P.birchWarm, 'timber');
  // 7 tied nomadic leather fret bands spaced harmonically up the neck
  for (const fy of [58, 67, 76, 86, 95, 104, 113]) {
    clampBox(g, CX - 2, fy, 9, CX + 2, fy, 14, P.leatherDark, 'fur');
  }
  // Bone nut at the top of the fingerboard (`y = 122`)
  clampBox(g, CX - 2, 122, 13, CX + 2, 123, 15, P.ivoryNut, 'plaster');

  // Carved nomadic steppe crescent-scroll headstock (`y = 123..138`)
  clampBox(g, CX - 3, 123, 9, CX + 3, 134, 13, P.pineRed, 'timber');
  clampBox(g, CX - 4, 133, 9, CX + 4, 136, 13, P.birchWarm, 'timber');
  // Nomadic twin-horn / crescent crown finial at the apex (`y = 136..138`)
  clampBox(g, CX - 5, 136, 10, CX - 3, 138, 12, P.birchPale, 'timber');
  clampBox(g, CX + 3, 136, 10, CX + 5, 138, 12, P.birchPale, 'timber');
  clampBox(g, CX - 2, 135, 10, CX + 2, 137, 12, P.pineDeep, 'timber');
  // Inlaid brass steppe sun-medallion on the headstock face
  clampBox(g, CX - 1, 128, 14, CX + 1, 130, 14, P.brassBright, 'brass');

  // Twin turned wooden tuning pegs (`双木轴`, left at y = 126, right at y = 131)
  // Left peg (-X)
  clampBox(g, CX - 9, 126, 10, CX - 3, 127, 12, P.pineDeep, 'timber');
  clampBox(g, CX - 11, 125, 10, CX - 9, 128, 12, P.birchPale, 'timber');
  clampBox(g, CX - 4, 126, 10, CX - 3, 127, 12, P.brassMid, 'brass');
  // Right peg (+X)
  clampBox(g, CX + 3, 131, 10, CX + 9, 132, 12, P.pineDeep, 'timber');
  clampBox(g, CX + 9, 130, 10, CX + 11, 133, 12, P.birchPale, 'timber');
  clampBox(g, CX + 3, 131, 10, CX + 4, 132, 12, P.brassMid, 'brass');

  // =========================================================================
  // 4. TWO TAUT HORSEHAIR STRINGS (y = 7..131, x = CX-1 & CX+1)
  // =========================================================================
  // Two distinct parallel horsehair strings spanning tailpiece -> bridge -> nut -> pegs
  for (let y = 7; y <= 123; y += 1) {
    const zStr = y >= 16 && y <= 19 ? 17 : y < 16 ? 16 : 15;
    g.set(CX - 1, y, zStr, P.horsehair, 'fabric');
    g.set(CX + 1, y, zStr, P.horsehair, 'fabric');
  }
  // Upper string anchors into the two tuning peg shafts
  clampBox(g, CX - 2, 124, 13, CX - 1, 126, 14, P.horsehair, 'fabric');
  clampBox(g, CX + 1, 124, 13, CX + 2, 131, 14, P.horsehair, 'fabric');

  // =========================================================================
  // 5. COLORFUL NOMADIC WOOL TASSELS (headstock scroll + lower tailpin)
  // =========================================================================
  // A) Headstock festive wool tassel hanging down the right side (`x = CX+5..CX+8, y = 109..124`)
  clampBox(g, CX + 3, 122, 11, CX + 6, 124, 12, P.woolCrimson, 'fabric');
  clampBox(g, CX + 5, 120, 11, CX + 7, 122, 12, P.woolGold, 'fabric');
  for (let y = 109; y <= 119; y += 1) {
    const wCol = y % 4 === 0 ? P.woolCrimson : y % 4 === 1 ? P.woolBlue : y % 4 === 2 ? P.woolGold : P.woolCream;
    const spread = y < 114 ? 1 : 0;
    clampBox(g, CX + 5 - spread, y, 11, CX + 7 + spread, y, 12, wCol, 'fabric');
  }

  // B) Lower colorful wool tail-tassel tied to the right tailpin corner (`y = 0..12`, resting on y = 0)
  clampBox(g, CX + 10, 2, 10, CX + 13, 4, 12, P.woolCrimson, 'fabric');
  clampBox(g, CX + 12, 3, 10, CX + 14, 5, 12, P.woolGold, 'fabric');
  for (let i = 0; i <= 7; i += 1) {
    const tx = CX + 13 + i;
    const ty = Math.max(0, Math.round(3.5 - i * 0.5));
    const wCol = i % 4 === 0 ? P.woolCrimson : i % 4 === 1 ? P.woolBlue : i % 4 === 2 ? P.woolGold : P.woolCream;
    clampBox(g, tx, 0, 9, tx, ty, 13, wCol, 'fabric');
  }

  return finish(ITEM_ID, g, finishOpts, {
    spec: {
      id: ITEM_ID,
      name: '草原双弦托布秀尔',
      nameZh: '草原双弦托布秀尔',
      nameEn: 'Steppe Two-String Tobshuur',
      category: 'instrument',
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
