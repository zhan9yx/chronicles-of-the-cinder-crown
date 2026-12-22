/**
 * @file src/content/packs/quests_factions/living_world_story_props_and_clues/p5r_sty_pressed_flower_old_diary.js
 * Session 5 Phase 5 (Wave P5F21 / Seat neon03) standalone Relic V3.2 module:
 * `c11_sty_pressed_flower_old_diary` (pack_c11_living_world_story_props_and_clues).
 *
 * Sculpted Pressed-Blossom Linen Travel Diary
 * (`夹花旧日记` / `Pressed-Blossom Linen Travel Diary`):
 * - Open emerald-linen hardcover apothecary travel diary grounded flush at
 *   y = 0 across both LOD0 and LOD1, trimmed with tarnished forged-brass
 *   corner guards, a hinged brass book clasp, a brass cover pen clip, and a
 *   woven cream bookmark ribbon with brass charm (`cloth_linen` +
 *   `metallic_forged`).
 * - Gently arched cream-ivory journal pages separated by a recessed central
 *   spine gutter (`g.clear()`), featuring a sepia snow-mountain ridge sketch
 *   and neat herbalist diary entries on the left spread, and raised 3D
 *   micro-voxel pressed dried golden lotus (trollius) and purple heather
 *   botanical specimens pinned with parchment mounting strips on the right
 *   spread (`parchment_aged`).
 * - Companion writing accents: a walnut-and-emerald dip pen with forged-brass
 *   ferrule, clip, and split nib resting across the lower-right page, plus a
 *   small hollowed (`g.clear()`) faceted crystal sepia ink bottle with brass
 *   collar and glazed stopper (`metallic_forged` + `translucent_crystal` +
 *   `glazed_ceramic`).
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { grid, paint, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c11_sty_pressed_flower_old_diary';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c11_living_world_story_props_and_clues';
export const VOXEL_SIZE = 0.010;

const VS = VOXEL_SIZE;
const GRID_W = 54;
const GRID_H = 18;
const GRID_D = 42;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '夹花旧日记',
  nameEn: 'Pressed-Blossom Linen Travel Diary',
  category: 'relic',
  subCategory: 'story_clue_diary',
  voxelSizeMeters: VOXEL_SIZE,
  material: Object.freeze({
    primary: 'emerald_linen_and_pressed_botanicals',
    accent: 'forged_brass_clasp_dip_pen_and_crystal_inkwell',
  }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['relic', 'clue', 'diary', 'pressed_flowers', 'apothecary', 'story_prop']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.48, 0.12, 0.36]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.48, 0.12, 0.36]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'brass_book_clasp',
    mode: 'actuator',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([0.21, 0.02, 0.0]),
    description: 'Hinged forged-brass diary clasp along the right emerald-linen cover edge',
  }),
]);

/**
 * Sculpts the open emerald-linen hardcover boards, spine, bookmark ribbon,
 * forged-brass corner guards, hinged brass book clasp, and cover pen clip
 * grounded flush at y = 0..1.
 */
function buildEmeraldLinenCoverAndBrassClasp(g, pal) {
  const xMin = 4;
  const xMax = 46;
  const zMin = 6;
  const zMax = 34;

  // 1. Open emerald-linen boards grounded strictly flush at y = 0..1
  for (let z = zMin; z <= zMax; z += 1) {
    for (let x = xMin; x <= xMax; x += 1) {
      const isSpine = x >= 24 && x <= 26;
      const isOuterTrim = x === xMin || x === xMax || z === zMin || z === zMax;
      const isWeaveLight = ((x + z) % 2 === 0) && !isSpine;

      for (let y = 0; y <= 1; y += 1) {
        let col = isWeaveLight ? pal.linenLight(x, y, z) : pal.linenMain(x, y, z);
        if (isSpine) {
          col = (z % 5 === 0) ? pal.linenLight(x, y, z) : pal.linenDark(x, y, z);
        } else if (isOuterTrim) {
          col = pal.linenDark(x, y, z);
        }
        g.set(x, y, z, col, 'parchment_aged');
      }
    }
  }

  // 2. Forged-brass corner guards on all four outer corners (y = 0..2)
  const corners = [
    [xMin, zMin, 1, 1],
    [xMin, zMax, 1, -1],
    [xMax, zMin, -1, 1],
    [xMax, zMax, -1, -1],
  ];
  for (const [cx, cz, sx, sz] of corners) {
    for (let dx = 0; dx <= 3; dx += 1) {
      for (let dz = 0; dz <= 3; dz += 1) {
        if (dx + dz > 4) continue;
        const gx = cx + dx * sx;
        const gz = cz + dz * sz;
        g.set(gx, 0, gz, pal.brassDark(gx, 0, gz), 'metallic_forged');
        g.set(gx, 1, gz, pal.brassMain(gx, 1, gz), 'metallic_forged');
        if (dx <= 2 && dz <= 2) {
          g.set(gx, 2, gz, (dx === 1 && dz === 1) ? pal.brassBright(gx, 2, gz) : pal.brassMain(gx, 2, gz), 'metallic_forged');
        }
      }
    }
  }

  // 3. Hinged forged-brass book clasp on the right cover edge (x = 45..49, z = 18..22)
  for (let z = 18; z <= 22; z += 1) {
    for (let x = 45; x <= 49; x += 1) {
      if (x === 49 && (z === 18 || z === 22)) continue;
      g.set(x, 0, z, pal.brassDark(x, 0, z), 'metallic_forged');
      g.set(x, 1, z, pal.brassMain(x, 1, z), 'metallic_forged');
      if (x <= 48 && z >= 19 && z <= 21) {
        g.set(x, 2, z, pal.brassBright(x, 2, z), 'metallic_forged');
      }
    }
  }
  // Brass pen clip bracket clamped on upper-right cover edge (x = 45..47, z = 11..14)
  for (let z = 11; z <= 14; z += 1) {
    for (let x = 45; x <= 47; x += 1) {
      g.set(x, 1, z, pal.brassMain(x, 1, z), 'metallic_forged');
      g.set(x, 2, z, pal.brassBright(x, 2, z), 'metallic_forged');
    }
  }

  // 4. Cream-gold bookmark ribbon emerging from bottom spine (z = 34..39) with brass charm
  for (let z = 34; z <= 38; z += 1) {
    const rx = z >= 37 ? 26 : 25;
    g.set(rx, 0, z, pal.ribbonCream(rx, 0, z), 'cloth_linen');
    g.set(rx + 1, 0, z, pal.ribbonCream(rx + 1, 0, z), 'cloth_linen');
    if (z <= 36) {
      g.set(rx, 1, z, pal.ribbonCream(rx, 1, z), 'cloth_linen');
    }
  }
  // Small forged-brass botanical leaf charm at ribbon tip (x = 26..28, z = 38..40)
  for (let z = 38; z <= 40; z += 1) {
    for (let x = 26; x <= 28; x += 1) {
      if (z === 40 && (x === 26 || x === 28)) continue;
      g.set(x, 0, z, pal.brassMain(x, 0, z), 'metallic_forged');
      if (x === 27 && z === 39) {
        g.set(x, 1, z, pal.brassBright(x, 1, z), 'metallic_forged');
      }
    }
  }
}

/**
 * Sculpts the gently arched cream-ivory open diary pages, hollows the central
 * spine gutter via `g.clear()`, and paints the snow-mountain sketch, sepia
 * herbalist journal entries, and 3D raised pressed golden lotus & purple
 * heather botanical specimens.
 */
function buildArchedPagesAndPressedFlowers(g, pal) {
  const zMin = 8;
  const zMax = 32;

  // Helper to compute smooth page-arch topY for left (x = 6..24) and right (x = 26..44) spreads
  const pageTopY = (x) => {
    const dSpine = x <= 25 ? (25 - x) : (x - 25);
    if (dSpine <= 1) return 3;
    if (dSpine <= 3) return 4;
    if (dSpine <= 14) return 5;
    return 4;
  };

  // 1. Left & right cream-ivory journal page blocks (y = 2..pageTopY)
  for (let z = zMin; z <= zMax; z += 1) {
    for (let x = 6; x <= 44; x += 1) {
      if (x === 25) continue;
      const topY = pageTopY(x);
      for (let y = 2; y <= topY; y += 1) {
        const isEdge = x === 6 || x === 44 || z === zMin || z === zMax;
        let col = pal.pageMid(x, y, z);
        if (y === topY) {
          col = (x === 7 || x === 43 || z === zMin + 1 || z === zMax - 1)
            ? pal.pageMid(x, y, z)
            : pal.pageTop(x, y, z);
        } else if (isEdge) {
          col = (y % 2 === 0) ? pal.pageEdge(x, y, z) : pal.pageMid(x, y, z);
        }
        g.set(x, y, z, col, 'parchment_aged');
      }
    }
  }

  // 2. Carve clean recessed spine valley via g.clear() along x = 25 (y = 3..6)
  for (let y = 3; y <= 6; y += 1) {
    for (let z = zMin; z <= zMax; z += 1) {
      g.clear(25, y, z);
    }
  }
  // Stitched binding spine thread visible inside gutter at y = 2
  for (let z = zMin + 1; z <= zMax - 1; z += 1) {
    g.set(25, 2, z, (z % 4 === 0) ? pal.ribbonCream(25, 2, z) : pal.linenDark(25, 2, z), 'cloth_linen');
  }

  // 3. Left Spread: Snow-Mountain Ridge Sketch (z = 10..18, x = 9..22)
  for (let x = 9; x <= 22; x += 1) {
    const ty = pageTopY(x);
    // Two jagged alpine peaks sketched in slate-blue & snow-white ink
    const peak1 = 17 - Math.max(0, 6 - Math.abs(x - 13));
    const peak2 = 17 - Math.max(0, 5 - Math.abs(x - 18));
    const ridgeZ = Math.min(peak1, peak2);
    if (ridgeZ >= 10 && ridgeZ <= 17) {
      g.set(x, ty, ridgeZ, pal.inkMountain(x, ty, ridgeZ), 'parchment_aged');
      if (ridgeZ <= 13) {
        g.set(x, ty, ridgeZ + 1, pal.snowInk(x, ty, ridgeZ + 1), 'parchment_aged');
      }
    }
    // Baseline under mountain sketch
    g.set(x, ty, 18, pal.inkSepia(x, ty, 18), 'parchment_aged');
  }

  // 4. Left Spread: Neat Sepia Herbalist Diary Entries (z = 20..30, x = 9..22)
  for (let z = 20; z <= 30; z += 2) {
    for (let x = 9; x <= 21; x += 1) {
      if ((x + z) % 5 === 0) continue;
      const ty = pageTopY(x);
      g.set(x, ty, z, (z === 20 && x <= 15) ? pal.inkDark(x, ty, z) : pal.inkSepia(x, ty, z), 'parchment_aged');
    }
  }

  // 5. Left-Lower Pressed Purple Heather Sprig (dried lavender-plum florets on slender olive stem)
  const leftHeatherStem = [
    [10, 29], [11, 28], [12, 27], [13, 26], [14, 25], [15, 24],
  ];
  for (const [sx, sz] of leftHeatherStem) {
    const ty = pageTopY(sx);
    g.set(sx, ty + 1, sz, pal.stemOlive(sx, ty + 1, sz), 'foliage_moss');
  }
  const leftHeatherFlorets = [
    [11, 27], [12, 26], [12, 28], [13, 25], [13, 27], [14, 24], [14, 26], [15, 23], [16, 24],
  ];
  for (let i = 0; i < leftHeatherFlorets.length; i += 1) {
    const [fx, fz] = leftHeatherFlorets[i];
    const ty = pageTopY(fx);
    const col = i % 2 === 0 ? pal.heatherPurple(fx, ty + 1, fz) : pal.heatherLight(fx, ty + 1, fz);
    g.set(fx, ty + 1, fz, col, 'parchment_aged');
  }
  // Parchment mounting tape strip pinning the heather stem
  g.set(11, pageTopY(11) + 1, 29, pal.tapeCream(11, pageTopY(11) + 1, 29), 'parchment_aged');
  g.set(12, pageTopY(12) + 1, 28, pal.tapeCream(12, pageTopY(12) + 1, 28), 'parchment_aged');

  // 6. Right Spread Centerpiece: Pressed Dried Golden Lotus / Trollius Specimen (cx = 34, cz = 16)
  // Slender dried sage-olive stem & lobed basal leaves
  const lotusStem = [
    [34, 19], [34, 20], [33, 21], [33, 22], [32, 23], [32, 24], [31, 25],
  ];
  for (const [lx, lz] of lotusStem) {
    const ty = pageTopY(lx);
    g.set(lx, ty + 1, lz, pal.stemOlive(lx, ty + 1, lz), 'foliage_moss');
  }
  // Pressed sage-green basal leaves fanning out left and right
  const lotusLeaves = [
    [31, 21], [32, 21], [30, 22], [31, 22], [32, 22],
    [35, 20], [36, 20], [35, 21], [36, 21], [37, 21],
  ];
  for (const [lx, lz] of lotusLeaves) {
    const ty = pageTopY(lx);
    g.set(lx, ty + 1, lz, pal.leafSage(lx, ty + 1, lz), 'foliage_moss');
  }
  // Two cream specimen mounting tape strips crossing the lotus stem
  for (let dx = -1; dx <= 1; dx += 1) {
    const gx = 33 + dx;
    const ty = pageTopY(gx);
    g.set(gx, ty + 1, 22, pal.tapeCream(gx, ty + 1, 22), 'parchment_aged');
  }

  // Pressed Golden Lotus flower crown (3D layered petals at ty + 1 and ty + 2)
  const lotusCx = 34;
  const lotusCz = 15;
  for (let dz = -4; dz <= 4; dz += 1) {
    for (let dx = -4; dx <= 4; dx += 1) {
      const r = Math.hypot(dx, dz);
      const gx = lotusCx + dx;
      const gz = lotusCz + dz;
      const ty = pageTopY(gx);
      const angle = Math.atan2(dz, dx);
      const petalWave = 3.45 + Math.cos(angle * 6) * 0.75;
      if (r <= petalWave) {
        let col = pal.lotusGold(gx, ty + 1, gz);
        if (r <= 1.25) {
          col = pal.lotusCenter(gx, ty + 1, gz);
        } else if (r >= 2.75) {
          col = pal.lotusOchre(gx, ty + 1, gz);
        }
        g.set(gx, ty + 1, gz, col, 'parchment_aged');
        // Raised inner dried petal ring & stamen core at ty + 2
        if (r <= 2.15) {
          const topCol = r <= 1.05 ? pal.lotusCenter(gx, ty + 2, gz) : pal.lotusBright(gx, ty + 2, gz);
          g.set(gx, ty + 2, gz, topCol, 'parchment_aged');
        }
      }
    }
  }

  // 7. Right-Upper Pressed Purple Heather Sprig (x = 38..42, z = 10..19)
  const rightHeatherStem = [
    [39, 19], [39, 18], [40, 17], [40, 16], [41, 15], [41, 14], [41, 13], [42, 12],
  ];
  for (const [hx, hz] of rightHeatherStem) {
    const ty = pageTopY(hx);
    g.set(hx, ty + 1, hz, pal.stemOlive(hx, ty + 1, hz), 'foliage_moss');
  }
  const rightHeatherFlorets = [
    [39, 16], [41, 16], [39, 15], [42, 15], [40, 14], [42, 14],
    [40, 13], [42, 13], [41, 12], [43, 12], [42, 11],
  ];
  for (let i = 0; i < rightHeatherFlorets.length; i += 1) {
    const [fx, fz] = rightHeatherFlorets[i];
    const ty = pageTopY(fx);
    const col = i % 3 === 0
      ? pal.heatherDeep(fx, ty + 1, fz)
      : (i % 2 === 0 ? pal.heatherPurple(fx, ty + 1, fz) : pal.heatherLight(fx, ty + 1, fz));
    g.set(fx, ty + 1, fz, col, 'parchment_aged');
  }

  // 8. Right-Lower Botanical Notes in sepia ink (z = 27..30, x = 29..38)
  for (let z = 27; z <= 30; z += 2) {
    for (let x = 29; x <= 37; x += 1) {
      if ((x + z) % 4 === 0) continue;
      const ty = pageTopY(x);
      g.set(x, ty, z, pal.inkSepia(x, ty, z), 'parchment_aged');
    }
  }
}

/**
 * Sculpts the walnut-and-emerald dip pen with forged-brass ferrule, pocket clip,
 * and split steel-brass nib resting diagonally across the lower-right page,
 * plus a compact faceted crystal sepia inkwell at the back-right corner.
 */
function buildDipPenAndCrystalInkwell(g, pal) {
  // 1. Dip pen resting diagonally from nib (33, 29, y = 6) to tail (49, 36, y = 2)
  for (let t = 0; t <= 16; t += 1) {
    const px = 33 + t;
    const pz = Math.round(29 + t * 0.44);
    const py = t <= 9 ? 6 : (t <= 12 ? 5 : (t <= 14 ? 4 : 3));

    if (t <= 3) {
      // Pointed forged-brass dip nib with fine ink-stained tip
      const col = t === 0 ? pal.inkDark(px, py, pz) : pal.brassBright(px, py, pz);
      g.set(px, py, pz, col, t === 0 ? 'parchment_aged' : 'metallic_forged');
    } else if (t <= 5) {
      // Brass collar ferrule
      g.set(px, py, pz, pal.brassMain(px, py, pz), 'metallic_forged');
      g.set(px, py + 1, pz, pal.brassBright(px, py + 1, pz), 'metallic_forged');
    } else {
      // Turned walnut & emerald lacquer pen barrel
      const isEmeraldBand = t >= 7 && t <= 9;
      const isBrassClip = t >= 10 && t <= 13;
      const barrelCol = isEmeraldBand ? pal.linenMain(px, py, pz) : pal.woodWalnut(px, py, pz);
      g.set(px, py, pz, barrelCol, 'parchment_aged');
      g.set(px, py, pz + 1, pal.woodDark(px, py, pz + 1), 'timber_oak');
      g.set(px, py + 1, pz, isBrassClip ? pal.brassBright(px, py + 1, pz) : barrelCol, isBrassClip ? 'metallic_forged' : 'parchment_aged');
    }
  }

  // 2. Small faceted crystal sepia ink bottle grounded flush at y = 0..8 (cx = 49, cz = 9)
  const ix = 49;
  const iz = 9;
  for (let y = 0; y <= 5; y += 1) {
    for (let dz = -2; dz <= 2; dz += 1) {
      for (let dx = -2; dx <= 2; dx += 1) {
        if (Math.abs(dx) === 2 && Math.abs(dz) === 2) continue;
        const gx = ix + dx;
        const gz = iz + dz;
        if (y === 5 && (Math.abs(dx) === 2 || Math.abs(dz) === 2)) continue;
        g.set(gx, y, gz, (y === 0 || y === 5) ? pal.glassRim(gx, y, gz) : pal.glassClear(gx, y, gz), 'translucent_crystal');
      }
    }
  }
  // Hollow the interior of the glass inkwell via g.clear() and fill lower chamber with dark sepia ink
  for (let y = 1; y <= 4; y += 1) {
    for (let dz = -1; dz <= 1; dz += 1) {
      for (let dx = -1; dx <= 1; dx += 1) {
        g.clear(ix + dx, y, iz + dz);
        if (y <= 3) {
          g.set(ix + dx, y, iz + dz, pal.inkDark(ix + dx, y, iz + dz), 'parchment_aged');
        }
      }
    }
  }
  // Forged-brass neck collar (y = 6) & glossy glazed ceramic stopper (y = 7..8)
  for (let dz = -1; dz <= 1; dz += 1) {
    for (let dx = -1; dx <= 1; dx += 1) {
      if (Math.abs(dx) + Math.abs(dz) > 1) continue;
      g.set(ix + dx, 6, iz + dz, pal.brassMain(ix + dx, 6, iz + dz), 'metallic_forged');
      g.set(ix + dx, 7, iz + dz, pal.stopperGlaze(ix + dx, 7, iz + dz), 'glazed_ceramic');
    }
  }
  g.set(ix, 8, iz, pal.stopperHighlight(ix, 8, iz), 'glazed_ceramic');
}

export function build(id = ASSET_ID, ctx = {}) {
  if (id && typeof id === 'object') {
    ctx = id;
    id = ASSET_ID;
  }
  const lodLevel = Number(ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1 ? 1 : 0;
  const g = grid(GRID_W, GRID_H, GRID_D, VS);

  const pal = {
    linenDark: paint('silk', 0x1e4d3a),
    linenMain: paint('silk', 0x2f7054),
    linenLight: paint('silk', 0x458c6c),
    ribbonCream: paint('silk', 0xe2d4b4),

    pageTop: paint('plaster', 0xf0e4c8),
    pageMid: paint('plaster', 0xdfd0ad),
    pageEdge: paint('plaster', 0xc2b08a),
    tapeCream: paint('plaster', 0xf6eedb),

    inkSepia: paint('plaster', 0x5c4836),
    inkDark: paint('ashlar', 0x26211d),
    inkMountain: paint('plaster', 0x546e82),
    snowInk: paint('plaster', 0xfaf7f0),

    lotusBright: paint('silk', 0xf2c94c),
    lotusGold: paint('silk', 0xdca028),
    lotusOchre: paint('silk', 0xb3741d),
    lotusCenter: paint('silk', 0x8f4318),

    heatherLight: paint('silk', 0xb582c4),
    heatherPurple: paint('silk', 0x864c9c),
    heatherDeep: paint('silk', 0x5d2e6e),

    stemOlive: paint('timber', 0x5b6338),
    leafSage: paint('silk', 0x6f7d49),

    woodWalnut: paint('timber', 0x6b442a),
    woodDark: paint('timber', 0x422919),

    brassDark: paint('metal', 0x735626),
    brassMain: paint('metal', 0xb88f3d),
    brassBright: paint('metal', 0xe8c46d),

    glassClear: paint('glaze', 0xdbf0f5),
    glassRim: paint('glaze', 0xb0d5e0),

    stopperGlaze: paint('glaze', 0x8c3c27),
    stopperHighlight: paint('glaze', 0xb8593e),
  };

  // 1. Open emerald-linen covers, brass corner guards, clasp, pen clip & bookmark
  buildEmeraldLinenCoverAndBrassClasp(g, pal);

  // 2. Arched cream-ivory pages, snow-mountain sketch, sepia notes & pressed flowers
  buildArchedPagesAndPressedFlowers(g, pal);

  // 3. Walnut-and-emerald dip pen with brass nib & faceted crystal sepia inkwell
  buildDipPenAndCrystalInkwell(g, pal);

  const handle = finish(id, g, { ...ctx, lodLevel, lod: lodLevel }, {
    spec,
    atomicSpec,
    groundOffsetY: 0,
    kineticParts,
  });
  handle.spec = spec;
  handle.atomicSpec = atomicSpec;
  handle.furnishingMeta = furnishingMeta;
  handle.groundOffsetY = 0;
  handle.lodLevel = lodLevel;
  handle.kineticParts = kineticParts;
  return handle;
}

export function buildVisual(ctx = {}) {
  return build(ASSET_ID, ctx);
}

export function createInstance(ctx = {}) {
  return buildVisual(ctx);
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.24, y: 0, z: -0.175 }),
  max: Object.freeze({ x: 0.24, y: 0.09, z: 0.175 }),
});

const COLLIDERS = Object.freeze([
  Object.freeze({
    id: `col_${ASSET_ID}`,
    kind: 'aabb',
    layerMask: 2,
    isTrigger: false,
    ownerId: ASSET_ID,
    floorId: 0,
    revision: 1,
    tag: 'prop_relic_diary',
    bounds: DEFAULT_BOUNDS,
  }),
]);

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  itemId: ASSET_ID,
  entryId: ASSET_ID,
  packId: PACK_ID,
  name: '夹花旧日记',
  nameEn: 'Pressed-Blossom Linen Travel Diary',
  lore: '翠绿粗布封皮的年轻药师手账摊开在案，左页绘有雪山寻药草图与褐色手记，右页以纸条贴压着干枯的金莲与紫石楠标本，旁置黄铜尖蘸水笔与玻璃墨水瓶。',
  category: 'relic',
  domain: 'living_world_story_props_and_clues',
  craftTier: MASTER,
  tags: Object.freeze(['relic', 'clue', 'diary', 'pressed_flowers', 'apothecary', 'story_prop']),
  units: CANONICAL_UNITS.length,
  upAxis: CANONICAL_COORDINATES.up,
  forwardAxis: CANONICAL_COORDINATES.characterForward,
  pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
  pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
  bounds: DEFAULT_BOUNDS,
  colliders: COLLIDERS,
  budget: Object.freeze({
    category: 'relic',
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: 64,
    declaredPrimitives: 4,
    maxVertices: 48000,
    declaredVertices: 24000,
    maxDrawCalls: 4,
    declaredDrawCalls: 4,
    sharedMaterialKeys: Object.freeze(['parchment_aged', 'metallic_forged', 'translucent_crystal', 'glazed_ceramic']),
    instanced: true,
    voxelSizeMeters: VOXEL_SIZE,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze(['greedy_voxel_quads']),
  }),
  spec,
  atomicSpec,
  furnishingMeta,
  kineticParts,
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
