/**
 * @file src/content/packs/buildings_civic/megacity_epic_new/w24_curtain_wall_mural_kit_v2.js
 * Chronicles of the Cinder Crown (dod) Wave-25D MegaFacadeCraftV2.
 *
 * Asset: mc_curtain_wall_mural_kit_v2 (16m W x 24m H x 6m D, VS = 0.0625m)
 * Architecture: OPT4_CLASSICAL_COLONNADE_COFFERED
 * - Tier 0 (0..8m): Battered rusticated dark basalt plinth, stepped water-table cornice,
 *   3 deeply recessed (12 vox) lower blind-arcade niches, rear counterfort buttresses &
 *   postern arch, interlocking side buttress returns & arrow slits.
 * - Tier 1 (8..16m): Hero classical colonnade & coffered mural relief bays on FRONT (+Z)
 *   with fluted travertine pilasters, semicircular voussoir arches, 12-14 vox deep recesses,
 *   terracotta/slate coffers, sculpted bronze medallions; articulated BACK (-Z) buttressed
 *   curtain wall with ascending stone stair; matching SIDE (+X/-X) returns & arrow slits.
 * - Tier 2 (16..24m): Bronze medallion frieze band, overhanging corbeled/dentil cornice,
 *   vaulted rear parapet gallery & wall-walk, crenellated merlons with weathered slate coping,
 *   and 4 sculpted aged bronze lantern posts reaching 24.0m.
 *
 * Strict hygiene: ZERO three imports, ZERO top-level build(), integer hex only,
 * 1-based canonical semantic materials, strictly DRY, orthogonal masonry only.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'mc_curtain_wall_mural_kit_v2';
export const entryId = id;
export const name = 'Classical Colonnade Curtain Wall Mural Kit V2';
export const category = 'buildings_civic';

const VS = 0.0625;
const MATERIAL_KEYS = Object.freeze([
  'ashlar',
  'basalt',
  'stone',
  'plaster',
  'terracotta',
  'slate',
  'bronze',
  'iron',
  'moss',
]);

// Warm dressed travertine, dark basalt base, terracotta, aged bronze, weathered slate, moss (>= 5 hue buckets, zero blue)
const PAL = Object.freeze({
  travertineLight: 0xd8cab0,
  travertineMain: 0xc6b697,
  ashlarMid: 0xb2a182,
  ashlarDark: 0x94846b,
  basaltBase: 0x3b3d41,
  basaltMid: 0x4b4e53,
  mortarDark: 0x2c2e31,
  terracottaDeep: 0x964a32,
  terracottaWarm: 0xb05f42,
  slateDark: 0x565a5f,
  slateMid: 0x6b6f74,
  bronzeAged: 0x8b6b38,
  bronzeBright: 0xbd964c,
  bronzeDark: 0x574323,
  ironDark: 0x34312e,
  mossCrevice: 0x586946,
});

export const bounds = Object.freeze({
  min: Object.freeze({ x: -8.0, y: 0.0, z: -3.0 }),
  max: Object.freeze({ x: 8.0, y: 24.0, z: 3.0 }),
});

export const plinth = Object.freeze({
  groundedAtY: 0.0,
  skirtDepthM: 0.0,
  foundationKind: 'battered_rusticated_basalt_plinth',
  coversFullFootprint: true,
});

export const slopeBearing = Object.freeze({
  mode: 'battered_curtain_wall_footing',
  minSupportCoverage: 1.0,
  maxCantileverM: 0.0,
  batterHeightM: 2.8,
});

export const fluidContainers = Object.freeze([]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'postern_arch_rear',
      kind: 'door',
      at: Object.freeze([0.0, 0.0, -3.0]),
    }),
    Object.freeze({
      id: 'wall_walk_west',
      kind: 'passage',
      at: Object.freeze([-8.0, 18.8, -1.0]),
    }),
    Object.freeze({
      id: 'wall_walk_east',
      kind: 'passage',
      at: Object.freeze([8.0, 18.8, -1.0]),
    }),
  ]),
});

export const megacitySpec = Object.freeze({
  archetype: 'OPT4_CLASSICAL_COLONNADE_COFFERED',
  envelopeM: Object.freeze({ w: 16.0, d: 6.0, h: 24.0 }),
  bayCount: 3,
  bayPitchM: 4.5,
  recessDepthVoxels: 14,
  hasFrontColonnade: true,
  hasRearGallery: true,
  hasSideReturns: true,
  hasStaticWaterVoxels: false,
  hueBucketCount: 6,
});

// 4 main pier axes and 3 bay centers across 256-voxel (16m) width
const PIER_CENTERS = Object.freeze([20, 92, 164, 236]);
const BAY_CENTERS = Object.freeze([56, 128, 200]);

function makePainters() {
  return {
    travXY: paint('ashlar', PAL.travertineMain, { plane: 'xy', courseH: 10, blockW: 18, mortar: true, variance: 0.02 }),
    travZY: paint('ashlar', PAL.ashlarMid, { plane: 'zy', courseH: 10, blockD: 18, mortar: true, variance: 0.02 }),
    travXZ: paint('ashlar', PAL.travertineLight, { plane: 'xz', blockW: 16, blockD: 16, mortar: true, variance: 0.018 }),
    basaltXY: paint('ashlar', PAL.basaltBase, { plane: 'xy', courseH: 8, blockW: 16, mortar: true, variance: 0.018 }),
    basaltZY: paint('ashlar', PAL.basaltBase, { plane: 'zy', courseH: 8, blockD: 16, mortar: true, variance: 0.018 }),
  };
}

function carveSemicircleZ(g, cx, cy, z0, z1, radius) {
  for (let dx = -radius; dx <= radius; dx += 1) {
    const h = Math.floor(Math.sqrt(Math.max(0, radius * radius - dx * dx)));
    if (h >= 0) {
      g.clearBox(cx + dx, cy, z0, cx + dx, cy + h, z1);
    }
  }
}

function drawArchVoussoirsFront(g, cx, springY, zBack, zFront, innerR, outerR, stoneHex, accentHex, keystoneHex) {
  for (let dx = -outerR; dx <= outerR; dx += 1) {
    const inH = Math.abs(dx) < innerR ? Math.ceil(Math.sqrt(Math.max(0, innerR * innerR - dx * dx))) : 0;
    const outH = Math.round(Math.sqrt(Math.max(0, outerR * outerR - dx * dx)));
    for (let dy = inH; dy <= outH; dy += 1) {
      const ang = Math.atan2(dx, dy);
      const isKey = Math.abs(ang) < 0.11;
      const seg = Math.floor((ang + 1.6) / 0.28);
      const hex = isKey ? keystoneHex : (seg & 1) === 0 ? stoneHex : accentHex;
      const mat = isKey ? 'bronze' : (seg & 1) === 0 ? 'ashlar' : 'terracotta';
      const zOut = isKey ? Math.min(95, zFront + 2) : zFront;
      g.box(cx + dx, springY + dy, zBack, cx + dx, springY + dy, zOut, hex, mat);
    }
  }
}

function drawBronzeMedallionFront(g, cx, cy, zBack, zFront, radius) {
  for (let dy = -radius; dy <= radius; dy += 1) {
    for (let dx = -radius; dx <= radius; dx += 1) {
      const d = Math.hypot(dx, dy);
      if (d <= radius) {
        const isRim = d >= radius - 1.5;
        const isBoss = d <= 2.2;
        const hex = isBoss ? PAL.bronzeBright : isRim ? PAL.bronzeAged : PAL.bronzeDark;
        const zOut = isBoss ? Math.min(95, zFront + 1) : zFront;
        g.box(cx + dx, cy + dy, zBack, cx + dx, cy + dy, zOut, hex, 'bronze');
      }
    }
  }
}

function buildSideReturnsAndSlits(g, y0, y1, slitY0, slitY1, includeBaseBatter = false) {
  // Interlocking end-cap buttress returns on -X (0..11) and +X (244..255)
  g.box(0, y0, 12, 5, y1, 83, PAL.ashlarMid, 'ashlar');
  g.box(250, y0, 12, 255, y1, 83, PAL.ashlarMid, 'ashlar');
  // Quoins stepping cleanly on corners
  for (let y = y0; y <= y1 - 8; y += 16) {
    g.box(0, y, 10, 8, Math.min(y1, y + 7), 22, PAL.travertineLight, 'ashlar');
    g.box(0, y, 73, 8, Math.min(y1, y + 7), 85, PAL.travertineLight, 'ashlar');
    g.box(247, y, 10, 255, Math.min(y1, y + 7), 22, PAL.travertineLight, 'ashlar');
    g.box(247, y, 73, 255, Math.min(y1, y + 7), 85, PAL.travertineLight, 'ashlar');
  }
  // Vertical arrow slits framed in weathered slate
  if (slitY1 > slitY0) {
    // West (-X) slit
    g.box(0, slitY0 - 2, 43, 3, slitY1 + 2, 52, PAL.slateDark, 'slate');
    g.clearBox(0, slitY0, 46, 8, slitY1, 49);
    g.box(8, slitY0, 45, 10, slitY1, 50, PAL.basaltBase, 'basalt');
    // East (+X) slit
    g.box(252, slitY0 - 2, 43, 255, slitY1 + 2, 52, PAL.slateDark, 'slate');
    g.clearBox(247, slitY0, 46, 255, slitY1, 49);
    g.box(245, slitY0, 45, 247, slitY1, 50, PAL.basaltBase, 'basalt');
  }
  if (includeBaseBatter) {
    g.box(0, y0, 4, 6, y0 + 28, 91, PAL.basaltBase, 'basalt');
    g.box(249, y0, 4, 255, y0 + 28, 91, PAL.basaltBase, 'basalt');
  }
}

/**
 * Tier 0: 0..8m (256 x 128 x 96).
 * Battered rusticated dark basalt plinth + stepped water-table cornice +
 * 3 deeply recessed lower blind-arcade niches + rear counterforts & postern arch.
 */
function buildTier0PlinthArcade(P, options) {
  const g = new VoxelCraftGrid(256, 128, 96, {
    voxelSizeMeters: VS,
    materialKeys: MATERIAL_KEYS,
  });

  // Solid structural masonry core grounded flush at y = 0
  g.box(4, 0, 12, 251, 127, 83, P.travXY, 'ashlar');

  // Battered rusticated dark basalt plinth (y = 0..44 => 2.75m tall)
  g.box(0, 0, 2, 255, 18, 93, P.basaltXY, 'basalt');
  g.box(2, 19, 4, 253, 32, 91, PAL.basaltMid, 'basalt');
  g.box(3, 33, 6, 252, 44, 89, PAL.basaltBase, 'basalt');

  // Subtle moss crevices at ground contact
  for (let x = 8; x < 248; x += 36) {
    g.box(x, 0, 91, x + 14, 4, 93, PAL.mossCrevice, 'moss');
    g.box(x, 0, 2, x + 12, 4, 4, PAL.mossCrevice, 'moss');
  }

  // Stepped travertine & slate water-table cornice (y = 45..52)
  g.box(1, 45, 5, 254, 47, 90, PAL.slateMid, 'slate');
  g.box(0, 48, 3, 255, 52, 92, PAL.travertineLight, 'ashlar');

  // FRONT (+Z): 4 projecting pier bases + 3 deep blind-arcade niches (12 voxels deep!)
  for (const px of PIER_CENTERS) {
    g.box(px - 12, 53, 82, px + 12, 127, 92, PAL.travertineMain, 'ashlar');
    g.box(px - 10, 53, 92, px + 10, 127, 94, PAL.travertineLight, 'ashlar');
    // Rusticated plinth collar + impost cap
    g.box(px - 13, 53, 82, px + 13, 60, 95, PAL.slateDark, 'slate');
    g.box(px - 13, 120, 82, px + 13, 127, 95, PAL.travertineLight, 'ashlar');
  }
  for (const bx of BAY_CENTERS) {
    // Deep recessed blind arch opening (carve 12 vox deep: z = 72..83)
    g.clearBox(bx - 21, 56, 72, bx + 21, 92, 95);
    carveSemicircleZ(g, bx, 92, 72, 95, 21);
    // Dark basalt recessed back wall
    g.box(bx - 22, 55, 69, bx + 22, 114, 72, PAL.basaltBase, 'basalt');
    // Stone sill at bottom of niche
    g.box(bx - 22, 53, 72, bx + 22, 55, 86, PAL.travertineLight, 'ashlar');
    // Deep voussoir arch ring with bronze keystone
    drawArchVoussoirsFront(g, bx, 92, 72, 84, 21, 27, PAL.travertineLight, PAL.terracottaDeep, PAL.bronzeAged);
  }

  // BACK (-Z): 4 heavy counterfort buttresses + central postern arch doorway
  for (const px of PIER_CENTERS) {
    g.box(px - 9, 0, 2, px + 9, 127, 13, PAL.ashlarMid, 'ashlar');
    g.box(px - 10, 0, 0, px + 10, 44, 12, PAL.basaltBase, 'basalt');
    g.box(px - 11, 45, 0, px + 11, 51, 13, PAL.slateMid, 'slate');
  }
  // Postern arch doorway centered at x=128
  g.clearBox(112, 0, 2, 144, 58, 22);
  carveSemicircleZ(g, 128, 58, 2, 22, 16);
  g.box(110, 0, 19, 146, 74, 22, PAL.ironDark, 'iron');
  drawArchVoussoirsFront(g, 128, 58, 6, 12, 16, 21, PAL.travertineLight, PAL.slateMid, PAL.bronzeAged);

  // Ascending stone service stair tucked on rear west flank (x = 40..84)
  for (let s = 0; s < 14; s += 1) {
    const sx = 38 + s * 3;
    const sy = 52 + s * 4;
    g.box(sx, 50, 6, sx + 3, sy, 13, PAL.ashlarDark, 'ashlar');
    g.box(sx, sy, 6, sx + 3, sy + 1, 13, PAL.travertineLight, 'ashlar');
  }

  // Interlocking side buttress returns & arrow slits
  buildSideReturnsAndSlits(g, 0, 127, 68, 102, true);

  // Upper tier transition belt course
  g.box(1, 123, 6, 254, 127, 94, PAL.travertineLight, 'ashlar');

  if (options?.inspectGrid && !options._rootInspected) {
    options._rootInspected = true;
    options.inspectGrid(g, 'root');
  }
  return buildCraftAssetHandle(`${id}_tier0_plinth_arcade`, g, {
    lodLevel: options.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });
}

/**
 * Tier 1: 8..16m (256 x 128 x 96).
 * Hero OPT4_CLASSICAL_COLONNADE_COFFERED facade:
 * - 3 deeply recessed (14 vox) arched colonnade & coffered mural relief bays on FRONT (+Z)
 * - Fluted travertine pilasters with molded bases & stepped capitals
 * - Recessed geometric coffers with terracotta/slate backing & sculpted bronze medallions
 * - Articulated BACK (-Z) wall with counterfort buttresses & ascending stair gallery
 * - SIDE (+X/-X) end-cap buttress returns & arrow slits.
 */
function buildTier1ColonnadeMural(P, options) {
  const g = new VoxelCraftGrid(256, 128, 96, {
    voxelSizeMeters: VS,
    materialKeys: MATERIAL_KEYS,
  });

  // Solid structural masonry wall core
  g.box(4, 0, 14, 251, 127, 81, P.travXY, 'ashlar');

  // Stylobate sill base course wrapping all 4 sides
  g.box(1, 0, 10, 254, 7, 92, PAL.slateMid, 'slate');
  g.box(0, 8, 9, 255, 13, 93, PAL.travertineLight, 'ashlar');

  // FRONT (+Z): 4 fluted classical pilasters with bases & Corinthian stepped capitals
  for (const px of PIER_CENTERS) {
    g.box(px - 12, 14, 80, px + 12, 114, 91, PAL.travertineMain, 'ashlar');
    // Fluted pilaster ribs projecting out to z = 94
    g.box(px - 10, 18, 91, px - 6, 104, 94, PAL.travertineLight, 'ashlar');
    g.box(px - 2, 18, 91, px + 2, 104, 94, PAL.travertineLight, 'ashlar');
    g.box(px + 6, 18, 91, px + 10, 104, 94, PAL.travertineLight, 'ashlar');
    // Molded base
    g.box(px - 13, 14, 80, px + 13, 19, 95, PAL.travertineLight, 'ashlar');
    // Stepped classical capital with bronze necking ring
    g.box(px - 12, 103, 82, px + 12, 105, 95, PAL.bronzeAged, 'bronze');
    g.box(px - 13, 106, 81, px + 13, 110, 95, PAL.travertineLight, 'ashlar');
    g.box(px - 14, 111, 80, px + 14, 115, 95, PAL.travertineLight, 'ashlar');
  }

  // FRONT (+Z): 3 deeply recessed (14 vox: z = 68..81) coffered mural relief bays
  for (const bx of BAY_CENTERS) {
    g.clearBox(bx - 22, 16, 68, bx + 22, 82, 95);
    carveSemicircleZ(g, bx, 82, 68, 95, 22);

    // Coffered mural backing inside the 14-voxel deep recess (z = 65..67)
    g.box(bx - 22, 16, 65, bx + 22, 106, 67, PAL.ashlarDark, 'ashlar');

    // 2 columns x 2 rows of sculpted coffered panels + terracotta/slate backing + bronze medallions
    const cofferCols = [bx - 11, bx + 11];
    const cofferRows = [34, 62];
    for (let r = 0; r < cofferRows.length; r += 1) {
      for (let c = 0; c < cofferCols.length; c += 1) {
        const cx = cofferCols[c];
        const cy = cofferRows[r];
        const isTerra = (r + c) % 2 === 0;
        // Coffer recessed frame
        g.box(cx - 9, cy - 11, 67, cx + 9, cy + 11, 69, PAL.travertineLight, 'ashlar');
        g.box(cx - 7, cy - 9, 66, cx + 7, cy + 9, 68, isTerra ? PAL.terracottaDeep : PAL.slateDark, isTerra ? 'terracotta' : 'slate');
        // Sculpted central bronze frieze medallion
        drawBronzeMedallionFront(g, cx, cy, 67, 70, 5);
      }
    }

    // Semicircular classical arch ring with radiating voussoirs & projecting bronze keystone
    drawArchVoussoirsFront(g, bx, 82, 68, 86, 22, 28, PAL.travertineLight, PAL.terracottaWarm, PAL.bronzeBright);
    // Flanking spandrel bronze medallions
    drawBronzeMedallionFront(g, bx - 19, 104, 80, 84, 3);
    drawBronzeMedallionFront(g, bx + 19, 104, 80, 84, 3);

    // Flanking recessed classical colonnette shafts inside bay jambs
    g.box(bx - 22, 16, 73, bx - 18, 81, 77, PAL.travertineLight, 'ashlar');
    g.box(bx + 18, 16, 73, bx + 22, 81, 77, PAL.travertineLight, 'ashlar');
  }

  // Classical entablature architrave & projecting cornice capping Tier 1
  g.box(0, 115, 8, 255, 119, 93, PAL.travertineMain, 'ashlar');
  g.box(0, 120, 7, 255, 123, 94, PAL.terracottaDeep, 'terracotta');
  g.box(0, 124, 5, 255, 127, 95, PAL.travertineLight, 'ashlar');

  // BACK (-Z): Continuing counterfort buttresses + recessed vaulted arrow-slit bays + service stair
  for (const px of PIER_CENTERS) {
    g.box(px - 8, 0, 4, px + 8, 127, 14, PAL.ashlarMid, 'ashlar');
    g.box(px - 9, 112, 2, px + 9, 127, 14, PAL.travertineLight, 'ashlar');
  }
  for (const bx of BAY_CENTERS) {
    // Deep recessed arrow-slit gallery bay on rear
    g.clearBox(bx - 16, 28, 10, bx + 16, 86, 18);
    carveSemicircleZ(g, bx, 86, 10, 18, 16);
    g.box(bx - 16, 28, 18, bx + 16, 102, 20, PAL.basaltBase, 'basalt');
    // Arrow slit in weathered slate surround
    g.box(bx - 4, 42, 14, bx + 4, 80, 18, PAL.slateDark, 'slate');
    g.clearBox(bx - 1, 46, 12, bx + 1, 76, 20);
  }
  // Upper rear stair continuation
  for (let s = 0; s < 14; s += 1) {
    const sx = 86 + s * 6;
    const sy = 14 + s * 7;
    if (sy < 114) {
      g.box(sx, 12, 8, sx + 5, sy, 14, PAL.ashlarDark, 'ashlar');
      g.box(sx, sy, 8, sx + 5, sy + 1, 14, PAL.travertineLight, 'ashlar');
    }
  }

  // Interlocking side buttress returns & arrow slits
  buildSideReturnsAndSlits(g, 0, 127, 36, 88, false);

  if (options?.inspectGrid && !options._rootInspected) {
    options._rootInspected = true;
    options.inspectGrid(g, 'root');
  }
  return buildCraftAssetHandle(`${id}_tier1_colonnade_mural`, g, {
    lodLevel: options.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });
}

/**
 * Tier 2: 16..24m (256 x 128 x 96).
 * Sculpted bronze medallion frieze band + overhanging corbeled/dentil cornice +
 * vaulted rear parapet gallery/walkway + crenellated merlons with slate coping +
 * 4 sculpted aged bronze lantern posts peaking at y = 24.0m.
 */
function buildTier2ParapetGallery(P, options) {
  const g = new VoxelCraftGrid(256, 128, 96, {
    voxelSizeMeters: VS,
    materialKeys: MATERIAL_KEYS,
  });

  // Lower solid entablature core (y = 0..44 => 16.0..18.75m)
  g.box(2, 0, 12, 253, 44, 84, P.travXY, 'ashlar');

  // Sculpted frieze band with terracotta metopes & raised bronze medallions (y = 4..26)
  g.box(1, 4, 11, 254, 26, 85, PAL.terracottaDeep, 'terracotta');
  for (const px of PIER_CENTERS) {
    // Triglyph-like travertine divider blocks
    g.box(px - 10, 2, 85, px + 10, 28, 89, PAL.travertineLight, 'ashlar');
    g.box(px - 10, 2, 7, px + 10, 28, 11, PAL.travertineLight, 'ashlar');
  }
  for (const bx of BAY_CENTERS) {
    drawBronzeMedallionFront(g, bx - 16, 15, 84, 88, 6);
    drawBronzeMedallionFront(g, bx + 16, 15, 84, 88, 6);
    // Matching rear bronze accents
    g.box(bx - 12, 10, 8, bx + 12, 20, 11, PAL.bronzeAged, 'bronze');
  }

  // Deep overhanging classical cornice supported by corbel brackets/dentils (y = 27..44)
  for (let x = 4; x <= 251; x += 12) {
    // Front (+Z) stepped corbels
    g.box(x, 27, 84, x + 5, 31, 89, PAL.travertineLight, 'ashlar');
    g.box(x, 32, 84, x + 5, 36, 92, PAL.travertineLight, 'ashlar');
    // Rear (-Z) stepped corbels
    g.box(x, 27, 7, x + 5, 31, 12, PAL.travertineLight, 'ashlar');
    g.box(x, 32, 4, x + 5, 36, 12, PAL.travertineLight, 'ashlar');
  }
  // Overhanging cornice slab + weathered slate drip cap
  g.box(0, 37, 2, 255, 41, 94, PAL.travertineLight, 'ashlar');
  g.box(0, 42, 1, 255, 44, 95, PAL.slateMid, 'slate');

  // Vaulted wall-walk deck at y = 45 (18.8m)
  g.box(2, 45, 2, 253, 46, 94, P.travXZ, 'ashlar');

  // FRONT (+Z): Crenellated parapet (y = 47..92) with stepped merlons & slate coping
  g.box(0, 47, 78, 255, 64, 92, PAL.travertineMain, 'ashlar');
  g.box(0, 47, 92, 255, 51, 93, PAL.basaltMid, 'basalt');
  // 5 merlons separated by recessed embrasures
  const merlons = [
    [0, 36],
    [54, 90],
    [108, 148],
    [166, 202],
    [220, 255],
  ];
  for (const [mx0, mx1] of merlons) {
    g.box(mx0, 65, 78, mx1, 88, 92, PAL.travertineMain, 'ashlar');
    // Weathered slate gabled coping cap on each merlon
    g.box(mx0, 89, 77, mx1, 91, 93, PAL.slateDark, 'slate');
    g.box(mx0 + 2, 92, 79, mx1 - 2, 94, 91, PAL.slateMid, 'slate');
  }
  // Terracotta accent panel centered inside each merlon
  for (const [mx0, mx1] of merlons) {
    const cx = Math.floor((mx0 + mx1) / 2);
    g.box(cx - 5, 70, 91, cx + 5, 82, 93, PAL.terracottaDeep, 'terracotta');
  }

  // BACK (-Z): Articulated vaulted parapet gallery / corbeled rear parapet
  g.box(0, 47, 4, 255, 72, 16, PAL.travertineMain, 'ashlar');
  for (const bx of BAY_CENTERS) {
    // Open vaulted gallery arches along the rear wall-walk
    g.clearBox(bx - 16, 47, 4, bx + 16, 60, 18);
    carveSemicircleZ(g, bx, 60, 4, 18, 14);
  }
  g.box(0, 73, 3, 255, 76, 17, PAL.slateMid, 'slate');

  // SIDE (+X/-X) parapet end-cap returns closing the walkway
  g.box(0, 47, 16, 12, 82, 78, PAL.ashlarMid, 'ashlar');
  g.box(0, 83, 15, 13, 86, 79, PAL.slateDark, 'slate');
  g.box(243, 47, 16, 255, 82, 78, PAL.ashlarMid, 'ashlar');
  g.box(242, 83, 15, 255, 86, 79, PAL.slateDark, 'slate');

  // 4 Sculpted Aged Bronze Lantern Posts / Finials crowning the main pier axes (reaching y = 127 => 24.0m)
  for (const px of PIER_CENTERS) {
    // Stone pedestal base resting solidly on front parapet
    g.box(px - 8, 47, 78, px + 8, 94, 92, PAL.travertineLight, 'ashlar');
    g.box(px - 9, 95, 77, px + 9, 98, 93, PAL.slateDark, 'slate');
    // Iron neck & aged bronze lantern shaft
    g.box(px - 4, 99, 82, px + 4, 106, 88, PAL.ironDark, 'iron');
    g.box(px - 6, 107, 80, px + 6, 118, 90, PAL.bronzeAged, 'bronze');
    // Inner glowing warm terracotta/amber lantern core
    g.box(px - 4, 109, 82, px + 4, 116, 88, PAL.terracottaWarm, 'terracotta');
    // Bronze pyramidal finial cap peaking cleanly at y = 127
    g.box(px - 7, 119, 79, px + 7, 121, 91, PAL.bronzeBright, 'bronze');
    g.box(px - 4, 122, 82, px + 4, 124, 88, PAL.bronzeAged, 'bronze');
    g.box(px - 2, 125, 84, px + 2, 127, 86, PAL.bronzeBright, 'bronze');
  }

  if (options?.inspectGrid && !options._rootInspected) {
    options._rootInspected = true;
    options.inspectGrid(g, 'root');
  }
  return buildCraftAssetHandle(`${id}_tier2_parapet_gallery`, g, {
    lodLevel: options.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });
}

function computeAssembledBounds(parts) {
  let minX = Infinity;
  let minY = Infinity;
  let minZ = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  let maxZ = -Infinity;
  for (const part of parts) {
    const b = part.bounds;
    if (!b) continue;
    const [ox, oy, oz] = part.localOffset;
    if (b.min.x + ox < minX) minX = b.min.x + ox;
    if (b.min.y + oy < minY) minY = b.min.y + oy;
    if (b.min.z + oz < minZ) minZ = b.min.z + oz;
    if (b.max.x + ox > maxX) maxX = b.max.x + ox;
    if (b.max.y + oy > maxY) maxY = b.max.y + oy;
    if (b.max.z + oz > maxZ) maxZ = b.max.z + oz;
  }
  return {
    min: { x: +minX.toFixed(4), y: +minY.toFixed(4), z: +minZ.toFixed(4) },
    max: { x: +maxX.toFixed(4), y: +maxY.toFixed(4), z: +maxZ.toFixed(4) },
  };
}

export function build(ctx = {}) {
  const options = (ctx && typeof ctx === 'object') ? { ...ctx, _rootInspected: false } : { _rootInspected: false };
  const P = makePainters();

  const tier0 = buildTier0PlinthArcade(P, options);
  const tier1 = buildTier1ColonnadeMural(P, options);
  const tier2 = buildTier2ParapetGallery(P, options);

  const specs = [
    { name: 'tier0_plinth_arcade', localOffset: [0, 0, 0], handle: tier0 },
    { name: 'tier1_colonnade_mural', localOffset: [0, 8, 0], handle: tier1 },
    { name: 'tier2_parapet_gallery', localOffset: [0, 16, 0], handle: tier2 },
  ];

  const parts = specs.map((s) => ({
    name: s.name,
    localOffset: s.localOffset,
    isKinetic: false,
    bounds: s.handle.bounds,
    stats: s.handle.stats,
    handle: s.handle,
  }));

  const children = specs.map((s) => ({
    name: s.name,
    position: { x: s.localOffset[0], y: s.localOffset[1], z: s.localOffset[2] },
    localOffset: s.localOffset,
    rotation: [0, 0, 0],
    scale: [1, 1, 1],
    buffers: s.handle.object3D.buffers || [],
    children: s.handle.object3D.children || [],
  }));

  const assembledBounds = computeAssembledBounds(parts);
  let vertexCount = 0;
  let triangleCount = 0;
  let solidVoxels = 0;
  for (const p of parts) {
    vertexCount += p.stats?.vertexCount || 0;
    triangleCount += p.stats?.triangleCount || 0;
    solidVoxels += p.stats?.solidVoxels || 0;
  }

  let disposed = false;
  const object3D = {
    isObject3D: true,
    type: 'Group',
    name: id,
    assetId: id,
    bounds: assembledBounds,
    buffers: [],
    children,
    userData: {
      assetId: id,
      voxelSizeMeters: VS,
      plinth,
      slopeBearing,
      megacitySpec,
    },
    dispose() {
      for (const s of specs) s.handle.dispose?.();
      this.children.length = 0;
    },
  };

  return {
    id,
    entryId,
    assetId: id,
    name,
    category,
    voxelSizeMeters: VS,
    object3D,
    parts,
    bounds: assembledBounds,
    stats: Object.freeze({
      vertexCount,
      triangleCount,
      solidVoxels,
      partCount: parts.length,
      voxelSizeMeters: VS,
    }),
    plinth,
    slopeBearing,
    fluidContainers,
    atomicSpec,
    megacitySpec,
    glassPanes: [],
    clothParts: [],
    get disposed() {
      return disposed;
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      object3D.dispose();
    },
  };
}

export const buildVisual = build;
export default build;

export const entry = Object.freeze({
  id,
  entryId,
  name,
  category,
  voxelSizeMeters: VS,
  bounds,
  plinth,
  slopeBearing,
  fluidContainers,
  atomicSpec,
  megacitySpec,
  buildVisual,
  build,
});

export const entries = Object.freeze([entry]);
