/**
 * @file src/content/packs/props_civic/healer_infirmary_and_sanctuary_props/healerPropsA.js
 * Pure-JS 0.025m micro-voxel sculptors for regional healer, infirmary & sanctuary props 1-3:
 *   1. hlr_morningstar_herbalist_poultice_cabinet  [kingdom_morningstar, display_shelf]
 *   2. hlr_silverwoods_moonblossom_healing_cradle  [concord_emerald_bough, bed_rest]
 *   3. hlr_sunspire_incense_distillery_table       [sunspire_sultanate, workbench_anvil]
 *
 * Every asset is grounded at minY === 0, 6-connected with rawPruned === 0 at LOD0, LOD1,
 * and downsampled LOD1 grid, even-aligned for 0.00% bounds drift, drawCalls <= 12,
 * zero static fluids, zero matte_voxel, and emissive_rune surviving LOD0 & LOD1.
 */

import {
  boxSafe,
  clearBoxSafe,
  drawBandageRoll,
  drawElixirPhial,
  drawEvenArcXY,
  drawEvenArcZY,
  drawEvenColumn,
  drawEvenEllipsoid,
  drawEvenOctagonSlab,
  drawEvenTube,
  finishHealerProp,
  makeHealerGrid,
  makeHealerPalettes,
  setSafe,
  stampEven2,
  zelligeDiamondColor,
} from './healerCraftHelpers.js';

// Helper: hanging dried lavender & sage herb bundle anchored directly to ceiling soffit yTop
function drawHangingLavenderBundle(g, P, cx, yTop, cz, shift = 0) {
  const bx = Math.floor(Math.round(cx) / 2) * 2;
  const bz = Math.floor(Math.round(cz) / 2) * 2;
  const bt = Math.floor(Math.round(yTop) / 2) * 2;
  // Brass S-hook lug embedded inside cornice soffit
  boxSafe(g, bx, bt - 1, bz, bx + 1, bt + 1, bz + 1, P.brassBright, 'brass');
  // Braided twine stem descending 4 voxels (even-aligned 2x2)
  boxSafe(g, bx, bt - 5, bz, bx + 1, bt - 2, bz + 1, P.parchmentEdge, 'fabric');
  // Tied knot collar + dried sage stem waist
  boxSafe(g, bx, bt - 7, bz, bx + 1, bt - 6, bz + 1, P.crimsonRibbon, 'fabric');
  boxSafe(g, bx, bt - 11, bz, bx + 1, bt - 8, bz + 1, P.sageLeaf, 'foliage');
  // Flared hanging dried lavender sprigs (6-connected downward cluster)
  boxSafe(g, bx - 2, bt - 13, bz - 1 + shift, bx + 3, bt - 10, bz + 2 + shift, P.sageLeaf, 'foliage');
  boxSafe(g, bx - 2, bt - 17, bz, bx + 3, bt - 14, bz + 1, P.lavenderFlower, 'foliage');
  boxSafe(g, bx, bt - 19, bz, bx + 1, bt - 16, bz + 1, P.lavenderBright, 'foliage');
  setSafe(g, bx - 2, bt - 18, bz + 1, P.lavenderBright, 'foliage');
  setSafe(g, bx + 3, bt - 18, bz, P.lavenderFlower, 'foliage');
}

// ============================================================================
// 1. hlr_morningstar_herbalist_poultice_cabinet (kingdom_morningstar)
//    Carved oak apothecary hutch with cubby-shelf elixir phials (ruby/emerald/
//    amber glaze + glass necks), folded linen bandage rolls, brass mortar &
//    pestle, hanging dried lavender bundles, and warm beeswax vigil lamp.
//    Grid: 76 x 84 x 36 @ 0.025m -> 1.90m W x 2.10m H x 0.90m D (0.00% drift)
// ============================================================================
export function buildMorningstarHerbalistPoulticeCabinet(ctx = {}) {
  const id = 'hlr_morningstar_herbalist_poultice_cabinet';
  const mats = [
    'ashlar', 'brass', 'emissive_rune', 'endgrain', 'fabric',
    'foliage', 'glass', 'glaze', 'iron', 'plaster', 'timber',
  ];
  const g = makeHealerGrid(76, 84, 36, mats);
  const P = makeHealerPalettes();

  // --- Carved Oak Bun-Feet & Stepped Plinth Skirt (y=0..5, x=2..73, z=2..33) ---
  for (const fx of [2, 68]) {
    for (const fz of [2, 28]) {
      boxSafe(g, fx, 0, fz, fx + 5, 1, fz + 5, P.oakDeep, 'timber');
      boxSafe(g, fx, 2, fz, fx + 5, 3, fz + 5, P.oakXY, 'timber');
      boxSafe(g, fx, 2, fz + 4, fx + 5, 3, fz + 5, P.brassDark, 'brass');
    }
  }
  // Center plinth foot brace & continuous molded apron skirt
  boxSafe(g, 34, 0, 4, 41, 3, 31, P.oakDeep, 'timber');
  boxSafe(g, 2, 2, 2, 73, 5, 33, P.oakXY, 'timber');
  boxSafe(g, 2, 2, 32, 73, 3, 33, P.oakDeep, 'timber');
  boxSafe(g, 2, 2, 2, 73, 3, 3, P.oakDeep, 'timber');
  // Scalloped front kick-arch recess
  clearBoxSafe(g, 12, 2, 32, 31, 3, 33);
  clearBoxSafe(g, 44, 2, 32, 63, 3, 33);

  // --- Lower Apothecary Drawer Chest Body (y=6..31, x=2..73, z=2..33) ---
  boxSafe(g, 2, 6, 2, 73, 31, 31, P.oakXY, 'timber');
  // Corner carved oak pilasters with brass corner gussets
  for (const px of [2, 70]) {
    boxSafe(g, px, 6, 2, px + 3, 31, 33, P.oakDeep, 'timber');
    boxSafe(g, px, 6, 32, px + 3, 9, 33, P.brassDark, 'brass');
    boxSafe(g, px, 28, 32, px + 3, 31, 33, P.brassDark, 'brass');
  }
  // Wainscot paneled rear elevation (z=2..3) so back view reads like museum joinery
  for (const wx of [8, 28, 48]) {
    boxSafe(g, wx, 8, 2, wx + 17, 29, 2, P.oakCubbyBack, 'timber');
    boxSafe(g, wx + 2, 10, 2, wx + 15, 27, 2, P.oakZY, 'timber');
  }
  // Side framed inset panels & forged-iron carrying handles
  for (const [sx, outer] of [[2, 0], [72, 74]]) {
    boxSafe(g, sx, 10, 8, sx + 1, 27, 25, P.oakCubbyBack, 'timber');
    boxSafe(g, sx, 12, 10, sx + 1, 25, 23, P.oakZY, 'timber');
    // Iron side plate & bail handle reaching out to x=0 / x=75
    boxSafe(g, sx, 18, 14, sx + 1, 21, 19, P.darkIron, 'iron');
    boxSafe(g, outer, 18, 14, outer + 1, 19, 19, P.darkIronHi, 'iron');
  }

  // Two rows x three framed apothecary drawers on front (+Z face z=30..33)
  const drawerCols = [[8, 25], [29, 46], [50, 67]];
  const drawerRows = [[8, 17], [20, 29]];
  for (let r = 0; r < drawerRows.length; r += 1) {
    const [y0, y1] = drawerRows[r];
    for (let c = 0; c < drawerCols.length; c += 1) {
      const [x0, x1] = drawerCols[c];
      const ajar = r === 1 && c === 0;
      const fz = ajar ? 34 : 32;
      // Dark drawer frame reveal
      boxSafe(g, x0, y0, 30, x1, y1, 31, P.oakDeep, 'timber');
      // Drawer box front face (ajar drawer keeps a clean lip so linen rolls peek above)
      boxSafe(g, x0 + 1, y0 + 1, 31, x1 - 1, ajar ? y1 - 3 : y1 - 1, fz, P.oakHi, 'timber');
      if (ajar) {
        // Side drawer rails + neatly rolled white linen bandages peeking from open top!
        boxSafe(g, x0 + 1, y1 - 2, 32, x0 + 2, y1 - 1, 33, P.endgrainOak, 'endgrain');
        boxSafe(g, x1 - 2, y1 - 2, 32, x1 - 1, y1 - 1, 33, P.endgrainOak, 'endgrain');
        boxSafe(g, x0 + 3, y1 - 2, 31, x1 - 3, y1 - 1, 33, P.linenWhite, 'fabric');
        boxSafe(g, x0 + 9, y1 - 2, 31, x0 + 10, y1 - 1, 33, P.crimsonRibbon, 'fabric');
      }
      // Even-aligned brass apothecary label plate & handle pull surviving LOD1 cleanly
      const midX = Math.floor((x0 + x1) / 2);
      const midY = Math.floor((y0 + y1) / 2);
      const lz = ajar ? 34 : 33;
      boxSafe(g, midX - 2, midY - 2, fz, midX + 3, midY - 1, lz, P.brassBright, 'brass');
      if (!ajar) {
        boxSafe(g, midX - 3, midY + 1, fz, midX + 4, midY + 2, lz, P.brass, 'brass');
        boxSafe(g, midX - 1, midY + 1, lz, midX + 2, midY + 2, lz, P.parchment, 'fabric');
      } else {
        boxSafe(g, midX - 2, y0 + 2, 34, midX + 3, y0 + 3, 34, P.brass, 'brass');
      }
      // Iron corner strap rivets
      setSafe(g, x0 + 1, y0 + 1, fz, P.darkIron, 'iron');
      setSafe(g, x1 - 1, y0 + 1, fz, P.darkIron, 'iron');
    }
  }
  // Horizontal oak divider rail between drawer tiers
  boxSafe(g, 6, 18, 32, 69, 19, 33, P.oakDeep, 'timber');

  // --- Thick Cream-Limestone Work Counter Slab (y=32..35, full x=0..75, z=0..35) ---
  boxSafe(g, 0, 32, 0, 75, 33, 35, P.limeCounterEdge, 'ashlar');
  boxSafe(g, 0, 34, 0, 75, 35, 35, P.limeCounterXZ, 'ashlar');
  // Subtle carved brass edge bead on front corners
  boxSafe(g, 0, 32, 34, 3, 33, 35, P.brassDark, 'brass');
  boxSafe(g, 72, 32, 34, 75, 33, 35, P.brassDark, 'brass');
  // Low chamfered limestone backsplash ledge grounding the upper hutch to the slab
  boxSafe(g, 6, 36, 18, 69, 37, 20, P.limeCounterEdge, 'ashlar');

  // --- Upper Carved Oak Apothecary Cubby Hutch (y=36..77, x=4..71, z=2..19) ---
  // Back wainscot wall (z=2..5) with horizontal framing rails & brass pins
  boxSafe(g, 4, 36, 2, 71, 75, 5, P.oakXY, 'timber');
  for (let bx = 8; bx <= 66; bx += 6) {
    boxSafe(g, bx, 38, 2, bx + 1, 73, 2, P.oakDeep, 'timber');
  }
  for (const ry of [48, 62]) {
    boxSafe(g, 4, ry, 2, 71, ry + 1, 2, P.oakDeep, 'timber');
  }
  boxSafe(g, 34, 54, 2, 41, 57, 2, P.brassDark, 'brass');
  boxSafe(g, 36, 55, 2, 39, 56, 2, P.brass, 'brass');
  // Hutch solid outer side cheeks (x=4..7, x=68..71) with endgrain front edge accents
  boxSafe(g, 4, 36, 4, 7, 75, 19, P.oakZY, 'timber');
  boxSafe(g, 68, 36, 4, 71, 75, 19, P.oakZY, 'timber');
  // Scrolled side corbel brackets tying hutch sides smoothly onto the stone counter
  for (const sx of [4, 68]) {
    boxSafe(g, sx, 36, 20, sx + 3, 41, 25, P.oakZY, 'timber');
    boxSafe(g, sx, 42, 20, sx + 3, 47, 23, P.oakZY, 'timber');
    boxSafe(g, sx, 48, 20, sx + 3, 53, 21, P.endgrainOak, 'endgrain');
    boxSafe(g, sx, 36, 24, sx + 3, 37, 25, P.brass, 'brass');
  }
  // Dark recessed backplane inside cubbies
  boxSafe(g, 8, 36, 4, 67, 73, 5, P.oakCubbyBack, 'timber');
  // Interior shelf tiers (y=46..47, y=58..59, y=70..71) & vertical bay dividers
  for (const sy of [46, 58, 70]) {
    boxSafe(g, 8, sy, 6, 67, sy + 1, 19, P.oakXZ, 'timber');
    // Brass tiny shelf lip trim strip
    boxSafe(g, 8, sy, 18, 67, sy, 19, P.brassDark, 'brass');
  }
  for (const dx of [26, 48]) {
    boxSafe(g, dx, 36, 6, dx + 1, 73, 19, P.oakZY, 'timber');
  }
  // Small decorative scalloped arch valances inside top cubbies
  for (const [bx0, bx1] of [[8, 25], [28, 47], [50, 67]]) {
    boxSafe(g, bx0, 68, 18, bx0 + 3, 69, 19, P.oakDeep, 'timber');
    boxSafe(g, bx1 - 3, 68, 18, bx1, 69, 19, P.oakDeep, 'timber');
    boxSafe(g, bx0, 56, 18, bx0 + 1, 57, 19, P.oakDeep, 'timber');
    boxSafe(g, bx1 - 1, 56, 18, bx1, 57, 19, P.oakDeep, 'timber');
  }

  // --- Populate 3x3 Apothecary Cubby Shelves with Phials, Salve Jars & Bandages ---
  // Bottom tier (y=36, clear height 10)
  drawElixirPhial(g, P, 10, 36, 12, P.elixirRuby, { tall: true, label: true });
  drawElixirPhial(g, P, 14, 36, 10, P.elixirAmber, { wide: true, label: true });
  drawElixirPhial(g, P, 20, 36, 12, P.elixirEmerald, { tall: false });
  // White ceramic herb crocks in center bottom cubby
  boxSafe(g, 30, 36, 10, 35, 43, 15, P.ceramicIvory, 'plaster');
  boxSafe(g, 30, 42, 10, 35, 43, 15, P.ceramicRim, 'plaster');
  boxSafe(g, 31, 44, 11, 34, 44, 14, P.corkBrown, 'endgrain');
  boxSafe(g, 38, 36, 12, 43, 41, 15, P.ceramicIvory, 'plaster');
  boxSafe(g, 39, 42, 12, 42, 42, 15, P.brass, 'brass');
  // Folded linen rolls in right bottom cubby
  drawBandageRoll(g, P, 52, 36, 10, { len: 8, tieCol: P.crimsonRibbon });
  drawBandageRoll(g, P, 52, 39, 10, { len: 6, tieCol: P.sageLeaf, tieMat: 'foliage' });
  drawElixirPhial(g, P, 62, 36, 12, P.elixirCobalt, { tall: true });

  // Middle tier (y=48, clear height 10)
  drawBandageRoll(g, P, 10, 48, 10, { len: 6, tieCol: P.crimsonRibbon });
  drawElixirPhial(g, P, 18, 48, 12, P.elixirAmethyst, { tall: true, label: true });
  drawElixirPhial(g, P, 22, 48, 10, P.elixirRuby, { tall: false });
  drawElixirPhial(g, P, 30, 48, 12, P.elixirEmerald, { wide: true, label: true });
  drawElixirPhial(g, P, 36, 48, 12, P.elixirRuby, { tall: true });
  drawElixirPhial(g, P, 40, 48, 10, P.elixirAmber, { tall: false, label: true });
  drawElixirPhial(g, P, 44, 48, 12, P.elixirSeaGreen, { tall: true });
  drawElixirPhial(g, P, 52, 48, 12, P.elixirAmber, { tall: true, label: true });
  boxSafe(g, 56, 48, 10, 61, 53, 15, P.ceramicIvory, 'plaster');
  boxSafe(g, 57, 54, 11, 60, 54, 14, P.lavenderFlower, 'foliage');
  drawElixirPhial(g, P, 63, 48, 12, P.elixirRuby, { tall: false });

  // Upper tier (y=60, clear height 10)
  drawElixirPhial(g, P, 10, 60, 12, P.elixirAmber, { tall: false });
  drawElixirPhial(g, P, 14, 60, 10, P.elixirEmerald, { tall: true, label: true });
  boxSafe(g, 19, 60, 10, 24, 65, 15, P.ceramicIvory, 'plaster');
  boxSafe(g, 20, 66, 11, 23, 66, 14, P.brassDark, 'brass');
  drawElixirPhial(g, P, 30, 60, 12, P.elixirRuby, { tall: true });
  drawBandageRoll(g, P, 34, 60, 10, { len: 8, tieCol: P.crimsonRibbon });
  drawElixirPhial(g, P, 43, 60, 12, P.elixirCobalt, { tall: false });
  drawElixirPhial(g, P, 52, 60, 12, P.elixirEmerald, { tall: true, label: true });
  drawElixirPhial(g, P, 56, 60, 10, P.elixirRuby, { wide: true, label: true });
  drawElixirPhial(g, P, 62, 60, 12, P.elixirAmber, { tall: true });

  // --- Carved Cornice Crown & Sunburst Gable Pediment (y=72..83) ---
  boxSafe(g, 2, 72, 2, 73, 73, 21, P.oakDeep, 'timber');
  boxSafe(g, 0, 74, 0, 75, 77, 23, P.oakXZ, 'timber');
  boxSafe(g, 0, 74, 22, 75, 75, 23, P.oakDeep, 'timber');
  // Brass cornice bead molding
  boxSafe(g, 2, 72, 20, 73, 72, 21, P.brass, 'brass');
  // Stepped arched gable pediment crest (y=78..83)
  boxSafe(g, 14, 78, 4, 61, 79, 17, P.oakXY, 'timber');
  boxSafe(g, 22, 80, 4, 53, 81, 17, P.oakHi, 'timber');
  boxSafe(g, 30, 82, 6, 45, 83, 15, P.oakXY, 'timber');
  // Carved brass apothecary leaf-and-cross sunburst medallion on pediment
  boxSafe(g, 34, 78, 16, 41, 83, 18, P.brass, 'brass');
  boxSafe(g, 36, 79, 18, 39, 82, 19, P.brassBright, 'brass');
  boxSafe(g, 37, 78, 19, 38, 83, 19, P.brassBright, 'brass');
  boxSafe(g, 34, 80, 19, 41, 81, 19, P.brassBright, 'brass');
  // Decorative side cornice brass finials
  stampEven2(g, 2, 78, 20, P.brassBright, 'brass');
  stampEven2(g, 72, 78, 20, P.brassBright, 'brass');

  // --- Hanging Dried Lavender Bundles Framing Outer Cornice Eaves (leaving cubbies wide open!) ---
  drawHangingLavenderBundle(g, P, 6, 73, 21, 0);
  drawHangingLavenderBundle(g, P, 26, 73, 21, 0);
  drawHangingLavenderBundle(g, P, 48, 73, 21, 0);
  drawHangingLavenderBundle(g, P, 68, 73, 21, 1);

  // --- Countertop Hero Tableau (y=36..56, front workspace z=20..33) ---
  // 1. Left: Flared Brass Mortar & Angled Pestle filled with crushed sage herbs
  drawEvenOctagonSlab(g, 16, 36, 37, 26, 4, 4, P.brassDark, 'brass');
  drawEvenOctagonSlab(g, 16, 38, 41, 26, 5, 5, P.brass, 'brass');
  drawEvenOctagonSlab(g, 16, 42, 43, 26, 6, 6, P.brassBright, 'brass');
  clearBoxSafe(g, 14, 42, 24, 19, 43, 29);
  boxSafe(g, 14, 42, 24, 19, 42, 29, P.sageLeaf, 'foliage');
  // Angled brass pestle rising cleanly out of crushed herbs
  drawEvenTube(g, [[16, 42, 26], [18, 46, 26], [20, 48, 24]], P.brassBright, 'brass');

  // Scattered dried herb sprig beside mortar + ceramic salve crock
  boxSafe(g, 6, 36, 24, 10, 39, 28, P.ceramicIvory, 'plaster');
  boxSafe(g, 6, 38, 24, 10, 39, 28, P.ceramicRim, 'plaster');
  boxSafe(g, 7, 40, 25, 9, 40, 27, P.sageLeaf, 'foliage');
  boxSafe(g, 22, 36, 28, 25, 37, 31, P.lavenderFlower, 'foliage');
  setSafe(g, 26, 36, 29, P.sageLeaf, 'foliage');

  // 2. Center: Neatly Folded Linen Bandage Rolls & Open Parchment Prescription
  drawBandageRoll(g, P, 30, 36, 24, { len: 8, tieCol: P.crimsonRibbon });
  drawBandageRoll(g, P, 38, 36, 24, { len: 6, tieCol: P.crimsonRibbon });
  drawBandageRoll(g, P, 32, 39, 24, { len: 8, tieCol: P.sageLeaf, tieMat: 'foliage' });
  // Small open parchment herbal sheet & tiny glass bottle
  boxSafe(g, 28, 36, 30, 43, 36, 33, P.parchment, 'fabric');
  boxSafe(g, 30, 36, 31, 41, 36, 31, P.oakDeep, 'timber');
  drawElixirPhial(g, P, 46, 36, 26, P.elixirRuby, { tall: true, label: true });

  // 3. Right: Warm Beeswax Vigil Lamp in Brass Chamberstick + Glass Hurricane Chimney
  drawEvenOctagonSlab(g, 58, 36, 37, 26, 6, 6, P.brassDark, 'brass');
  drawEvenOctagonSlab(g, 58, 38, 39, 26, 5, 5, P.brass, 'brass');
  // Chamberstick loop finger-handle (+X side)
  boxSafe(g, 64, 36, 26, 66, 39, 27, P.brassBright, 'brass');
  boxSafe(g, 66, 37, 26, 67, 39, 27, P.brassBright, 'brass');
  // Thick sculpted beeswax candle pillar with melted wax collar drips
  boxSafe(g, 56, 40, 24, 61, 47, 29, P.beeswax, 'plaster');
  boxSafe(g, 56, 40, 29, 57, 45, 29, P.beeswaxShade, 'plaster');
  boxSafe(g, 60, 40, 24, 61, 44, 24, P.beeswaxShade, 'plaster');
  // Glowing golden-amber vigil flame core (4x4x6 even-aligned emissive_rune!)
  boxSafe(g, 56, 48, 24, 59, 53, 27, P.vigilAmberGlow, 'emissive_rune');
  boxSafe(g, 58, 48, 26, 61, 51, 29, P.vigilAmberGlow, 'emissive_rune');
  // Corner clear-glass hurricane chimney beads seated cleanly on brass saucer
  for (const gx of [54, 62]) {
    for (const gz of [22, 30]) {
      boxSafe(g, gx, 40, gz, gx + 1, 53, gz + 1, P.clearGlass, 'glass');
    }
  }
  // Stepped brass rim ring locking the glass chimney corners cleanly
  boxSafe(g, 54, 38, 22, 63, 39, 31, P.brass, 'brass');
  boxSafe(g, 54, 54, 22, 63, 55, 23, P.brassDark, 'brass');
  boxSafe(g, 54, 54, 30, 63, 55, 31, P.brassDark, 'brass');
  boxSafe(g, 54, 54, 22, 55, 55, 31, P.brassDark, 'brass');
  boxSafe(g, 62, 54, 22, 63, 55, 31, P.brassDark, 'brass');
  // Ensure glowing flame core remains bright and unburied inside chimney
  boxSafe(g, 56, 48, 24, 59, 53, 27, P.vigilAmberGlow, 'emissive_rune');

  return finishHealerProp(id, g, ctx);
}

// ============================================================================
// 2. hlr_silverwoods_moonblossom_healing_cradle (concord_emerald_bough)
//    Curved pale-silverwood canopy recovery cot draped in soft sage-and-ivory
//    silk curtains, tufted moss-green linen mattress, flowering vine arch,
//    and glowing jade soothing-orb overhead.
//    Grid: 56 x 96 x 88 @ 0.025m -> 1.40m W x 2.40m H x 2.20m D (0.00% drift)
// ============================================================================
export function buildSilverwoodsMoonblossomHealingCradle(ctx = {}) {
  const id = 'hlr_silverwoods_moonblossom_healing_cradle';
  const mats = [
    'brass', 'emissive_rune', 'endgrain', 'fabric', 'foliage',
    'glass', 'glaze', 'silk', 'timber',
  ];
  const g = makeHealerGrid(56, 96, 88, mats);
  const P = makeHealerPalettes();

  // --- Curved Pale-Silverwood Crescent Sleigh Runners & Root Feet (y=0..7) ---
  // Left & Right carved sleigh runners spanning full z=0..87 (even-aligned 6-connected)
  for (const rx of [2, 50]) {
    boxSafe(g, rx, 0, 2, rx + 3, 3, 85, P.silverWoodDeep, 'timber');
    // Outer flared root scroll shoes reaching x=0..1 and x=54..55 for exact 0.00% width
    boxSafe(g, rx === 2 ? 0 : 54, 0, 4, rx === 2 ? 1 : 55, 5, 13, P.silverWoodXY, 'timber');
    boxSafe(g, rx === 2 ? 0 : 54, 0, 74, rx === 2 ? 1 : 55, 5, 83, P.silverWoodXY, 'timber');
    // Brass runner toe-caps at head (z=0..1) and foot (z=86..87)
    boxSafe(g, rx, 2, 0, rx + 3, 7, 3, P.brassWarm, 'brass');
    boxSafe(g, rx, 2, 84, rx + 3, 7, 87, P.brassWarm, 'brass');
    // Sweeping scalloped clearance under mid-bed belly so cot looks buoyant
    clearBoxSafe(g, rx, 0, 22, rx + 3, 1, 65);
    // Mid-side stabilizer feet grounded solidly at y=0..1
    boxSafe(g, rx, 0, 40, rx + 3, 3, 47, P.silverWoodDeep, 'timber');
  }

  // --- Raised Carved Silverwood Cot Side Rails & Slatted Platform (y=8..17) ---
  // Solid mortised box rails holding mattress
  boxSafe(g, 2, 8, 4, 53, 15, 83, P.silverWoodXY, 'timber');
  // Hollow deep center underneath so view from low angle shows graceful arches
  clearBoxSafe(g, 6, 8, 10, 49, 11, 77);
  // Decorative carved brass vine-inlay rail trim along both side aprons
  for (const sx of [2, 52]) {
    boxSafe(g, sx, 12, 10, sx + 1, 13, 77, P.brass, 'brass');
    for (let z = 14; z <= 70; z += 12) {
      boxSafe(g, sx, 10, z, sx + 1, 15, z + 3, P.silverWoodHi, 'timber');
    }
  }
  // Curved bed platform deck directly supporting the mattress
  boxSafe(g, 4, 12, 6, 51, 15, 81, P.silverWoodXZ, 'timber');

  // --- Integrated Small Bedside Root-Shelf on Right Side (x=52..55, z=12..25) ---
  boxSafe(g, 52, 14, 12, 55, 19, 25, P.silverWoodDeep, 'timber');
  boxSafe(g, 52, 20, 12, 55, 21, 25, P.silverWoodHi, 'timber');
  // Tiny celadon glazed dew-cup seated on the bedside shelf
  boxSafe(g, 52, 22, 16, 55, 25, 19, P.elixirSeaGreen, 'glaze');
  boxSafe(g, 52, 24, 16, 55, 25, 19, P.clearGlass, 'glass');

  // --- Four Sculpted Leaf-Turned Silverwood Corner Posts (y=4..71) ---
  const posts = [[2, 4], [50, 4], [2, 80], [50, 80]];
  for (const [px, pz] of posts) {
    boxSafe(g, px, 4, pz, px + 3, 69, pz + 3, P.silverWoodZY, 'timber');
    // Endgrain turned bead rings along posts
    for (const ry of [18, 34, 52, 66]) {
      boxSafe(g, px, ry, pz, px + 3, ry + 1, pz + 3, P.endgrainSilver, 'endgrain');
    }
    boxSafe(g, px, 68, pz, px + 3, 69, pz + 3, P.brassBright, 'brass');
  }

  // --- Scrolled Headboard (-Z, z=4..9) & Low Footboard (+Z, z=80..85) ---
  // Tall carved headboard arch with open pierced trefoil crest
  boxSafe(g, 6, 16, 4, 49, 39, 7, P.silverWoodXY, 'timber');
  boxSafe(g, 10, 40, 4, 45, 47, 7, P.silverWoodHi, 'timber');
  boxSafe(g, 18, 48, 4, 37, 53, 7, P.silverWoodXY, 'timber');
  // Rear headboard relief molding with carved silverwood Gothic arch & brass moon motif
  boxSafe(g, 10, 18, 4, 45, 37, 4, P.silverWoodDeep, 'timber');
  boxSafe(g, 14, 22, 4, 41, 35, 4, P.sageSilkDark, 'silk');
  boxSafe(g, 20, 22, 4, 35, 45, 4, P.silverWoodHi, 'timber');
  boxSafe(g, 24, 30, 4, 31, 41, 4, P.brass, 'brass');
  boxSafe(g, 26, 32, 4, 29, 39, 4, P.silverWoodDeep, 'timber');
  // Pierced brass crescent moon medallion inset on headboard inner face
  boxSafe(g, 22, 38, 6, 33, 47, 8, P.brassBright, 'brass');
  clearBoxSafe(g, 26, 40, 6, 31, 45, 8);
  boxSafe(g, 24, 40, 4, 31, 45, 5, P.silverWoodDeep, 'timber');
  // Low graceful scalloped footboard
  boxSafe(g, 6, 16, 80, 49, 27, 83, P.silverWoodXY, 'timber');
  boxSafe(g, 14, 28, 80, 41, 31, 83, P.silverWoodHi, 'timber');
  boxSafe(g, 22, 28, 82, 33, 31, 83, P.brass, 'brass');

  // --- Tufted Moss-Green Linen Mattress, Twin Pillows & Folded Ivory Throw ---
  boxSafe(g, 6, 16, 8, 49, 25, 79, P.mossMattress, 'fabric');
  // Gently crowned top surface with crisp golden piped trim border
  boxSafe(g, 8, 26, 10, 47, 27, 77, P.mossMattressHi, 'fabric');
  boxSafe(g, 6, 24, 8, 49, 25, 9, P.brassWarm, 'brass');
  boxSafe(g, 6, 24, 78, 49, 25, 79, P.brassWarm, 'brass');
  boxSafe(g, 6, 24, 8, 7, 25, 79, P.brassWarm, 'brass');
  boxSafe(g, 48, 24, 8, 49, 25, 79, P.brassWarm, 'brass');
  // Recessed mattress quilt tuft dimples (even-aligned 2x2 grid)
  for (let tx = 14; tx <= 40; tx += 8) {
    for (let tz = 30; tz <= 52; tz += 10) {
      boxSafe(g, tx, 26, tz, tx + 1, 27, tz + 1, P.mossMattressTuft, 'fabric');
    }
  }
  // Folded creamy ivory silk throw-blanket draped softly across lower cot (z=50..79)
  boxSafe(g, 6, 26, 52, 49, 29, 77, P.ivorySilk, 'silk');
  boxSafe(g, 4, 20, 56, 5, 29, 75, P.ivorySilkShade, 'silk'); // soft overhang folds on sides
  boxSafe(g, 50, 20, 56, 51, 29, 75, P.ivorySilkShade, 'silk');
  // Rolled bolster edge & decorative sage-green woven stripe
  boxSafe(g, 6, 28, 50, 49, 31, 53, P.sageSilkLight, 'silk');
  boxSafe(g, 6, 29, 64, 49, 29, 67, P.sageSilkDark, 'silk');

  // Plump twin embroidered pillows propped softly against the headboard
  for (const px of [10, 30]) {
    boxSafe(g, px, 28, 10, px + 15, 34, 23, P.ivorySilk, 'silk');
    boxSafe(g, px + 2, 35, 10, px + 13, 37, 20, P.ivorySilk, 'silk');
    boxSafe(g, px, 28, 22, px + 15, 29, 23, P.sageSilk, 'silk');
    boxSafe(g, px + 6, 36, 14, px + 9, 37, 15, P.brassBright, 'brass');
  }

  // --- Curved Botanical Silverwood Canopy Vault Ribs (y=68..95) ---
  // Top perimeter eaves ring connecting all 4 corner posts cleanly
  boxSafe(g, 2, 68, 4, 53, 71, 7, P.silverWoodXZ, 'timber');
  boxSafe(g, 2, 68, 80, 53, 71, 83, P.silverWoodXZ, 'timber');
  boxSafe(g, 2, 68, 4, 5, 71, 83, P.silverWoodXZ, 'timber');
  boxSafe(g, 50, 68, 4, 53, 71, 83, P.silverWoodXZ, 'timber');

  // Arched front & rear gable ribs peaking smoothly at y=94..95
  drawEvenArcXY(g, 26, 68, 4, 24, 24, 0, Math.PI, P.silverWoodHi, 'timber', 36);
  drawEvenArcXY(g, 26, 68, 80, 24, 24, 0, Math.PI, P.silverWoodHi, 'timber', 36);
  // Sweeping side vault arches along Z meeting central ridge beam
  drawEvenArcZY(g, 2, 68, 42, 38, 14, 0, Math.PI, P.silverWoodHi, 'timber', 40);
  drawEvenArcZY(g, 50, 68, 42, 38, 14, 0, Math.PI, P.silverWoodHi, 'timber', 40);
  // Central arched ridge spine joining head arch, vault apex & foot arch
  drawEvenTube(g, [
    [26, 92, 4],
    [26, 94, 22],
    [26, 94, 42],
    [26, 94, 62],
    [26, 92, 80],
  ], P.silverWoodHi, 'timber');
  // Cross vault ribs curving directly from corner posts up to the center apex (26, 94, 42)
  drawEvenTube(g, [[2, 70, 4], [10, 82, 18], [18, 90, 30], [26, 94, 42]], P.silverWoodXY, 'timber');
  drawEvenTube(g, [[50, 70, 4], [42, 82, 18], [34, 90, 30], [26, 94, 42]], P.silverWoodXY, 'timber');
  drawEvenTube(g, [[2, 70, 80], [10, 82, 66], [18, 90, 54], [26, 94, 42]], P.silverWoodXY, 'timber');
  drawEvenTube(g, [[50, 70, 80], [42, 82, 66], [34, 90, 54], [26, 94, 42]], P.silverWoodXY, 'timber');
  // Crown apex finial cap reaching y=95 (exact 2.40m height!)
  boxSafe(g, 26, 92, 42, 29, 95, 45, P.brassBright, 'brass');

  // --- Soft Sage-and-Ivory Silk Canopy Curtains & Serene Swagged Valance Drapes ---
  // Graceful wide-bay ivory silk swags bordered with sage trim & gold hem (zero busy zebra stripes!)
  for (let x = 6; x <= 48; x += 2) {
    const u = ((x - 6) / 42) * Math.PI * 2;
    const drop = Math.round(Math.abs(Math.sin(u)) * 4) + 2;
    boxSafe(g, x, 68 - drop, 4, x + 1, 67, 5, P.ivorySilk, 'silk');
    boxSafe(g, x, 68 - drop, 82, x + 1, 67, 83, P.ivorySilk, 'silk');
    boxSafe(g, x, 68 - drop, 4, x + 1, 69 - drop, 5, P.sageSilkDark, 'silk');
    boxSafe(g, x, 68 - drop, 82, x + 1, 69 - drop, 83, P.sageSilkDark, 'silk');
  }
  for (let z = 8; z <= 78; z += 2) {
    const u = ((z - 8) / 70) * Math.PI * 3;
    const drop = Math.round(Math.abs(Math.sin(u)) * 4) + 2;
    boxSafe(g, 2, 68 - drop, z, 3, 67, z + 1, P.ivorySilk, 'silk');
    boxSafe(g, 52, 68 - drop, z, 53, 67, z + 1, P.ivorySilk, 'silk');
    boxSafe(g, 2, 68 - drop, z, 3, 69 - drop, z + 1, P.sageSilkDark, 'silk');
    boxSafe(g, 52, 68 - drop, z, 53, 69 - drop, z + 1, P.sageSilkDark, 'silk');
  }
  // Golden brass swag medallion tassels seated directly at the lowest swag dips
  stampEven2(g, 16, 62, 4, P.brassBright, 'brass');
  stampEven2(g, 36, 62, 4, P.brassBright, 'brass');
  stampEven2(g, 16, 62, 82, P.brassBright, 'brass');
  stampEven2(g, 36, 62, 82, P.brassBright, 'brass');
  // Four corner gathered silk curtains sweeping inward slightly and tied with brass bands
  const curtainCorners = [
    { px: 4, pz: 6, dx: 2, dz: 2 },
    { px: 46, pz: 6, dx: -2, dz: 2 },
    { px: 4, pz: 76, dx: 2, dz: -2 },
    { px: 46, pz: 76, dx: -2, dz: -2 },
  ];
  for (const c of curtainCorners) {
    // Upper flowing curtain fold fanning out below valance
    for (let y = 66; y >= 18; y -= 2) {
      const pinch = Math.abs(y - 38) < 4 ? 0 : (y > 38 ? 2 : 1);
      const col = y % 4 === 0 ? P.sageSilkLight : (y % 4 === 2 ? P.sageSilk : P.ivorySilk);
      const cx0 = c.px + (c.dx > 0 ? 0 : -pinch * 2);
      const cx1 = c.px + 5 + (c.dx > 0 ? pinch * 2 : 0);
      const cz0 = c.pz + (c.dz > 0 ? 0 : -pinch * 2);
      const cz1 = c.pz + 5 + (c.dz > 0 ? pinch * 2 : 0);
      boxSafe(g, cx0, y, cz0, cx1, y + 1, cz1, col, 'silk');
      // Soft ivory inner lining pleat
      boxSafe(g, c.px + 2, y, c.pz + 2, c.px + 3, y + 1, c.pz + 3, P.ivorySilk, 'silk');
    }
    // Golden brass tieback cinch band wrapping gathered waist at y=36..39
    boxSafe(g, c.px, 36, c.pz, c.px + 5, 39, c.pz + 5, P.brassBright, 'brass');
  }

  // --- Flowering Moonblossom Vine Arch Climbing Ribs & Headboard ---
  const vinePaths = [
    [[4, 18, 4], [4, 34, 4], [6, 52, 6], [10, 68, 8], [18, 82, 8], [26, 92, 6]],
    [[50, 18, 4], [50, 34, 4], [48, 52, 6], [44, 68, 8], [36, 82, 8], [28, 92, 6]],
    [[4, 68, 78], [12, 82, 78], [20, 90, 80], [26, 92, 80]],
    [[50, 68, 78], [42, 82, 78], [34, 90, 80], [28, 92, 80]],
    [[4, 70, 22], [10, 74, 32], [4, 72, 46], [10, 76, 62]],
    [[50, 70, 22], [44, 74, 32], [50, 72, 46], [44, 76, 62]],
    [[4, 68, 14], [12, 76, 20], [18, 86, 30]],
    [[50, 68, 14], [42, 76, 20], [34, 86, 30]],
  ];
  for (const vp of vinePaths) {
    drawEvenTube(g, vp, P.leafMid, 'foliage');
  }
  // Lush flowering moonblossom clusters (white/lilac petals + golden stamens)
  const blooms = [
    [6, 54, 6, P.moonPetal], [8, 60, 4, P.moonLilac], [10, 68, 8, P.moonLilac],
    [14, 78, 6, P.moonPetal], [18, 84, 6, P.moonPetal], [24, 90, 6, P.blossomGold],
    [46, 54, 6, P.moonLilac], [44, 60, 4, P.moonPetal], [42, 68, 8, P.moonPetal],
    [38, 78, 6, P.moonLilac], [34, 84, 6, P.moonLilac], [30, 88, 6, P.moonPetal],
    [12, 82, 80, P.moonPetal], [22, 90, 80, P.moonLilac], [18, 86, 80, P.moonPetal],
    [40, 82, 80, P.moonPetal], [30, 88, 80, P.blossomGold], [36, 86, 80, P.moonLilac],
    [8, 74, 32, P.moonPetal], [46, 74, 32, P.moonLilac],
    [8, 76, 62, P.moonLilac], [46, 76, 62, P.moonPetal],
    [6, 72, 14, P.moonPetal], [48, 72, 14, P.moonLilac],
    [6, 72, 46, P.blossomGold], [48, 72, 46, P.blossomGold],
  ];
  for (const [bx, by, bz, col] of blooms) {
    stampEven2(g, bx, by, bz, P.leafBright, 'foliage');
    stampEven2(g, bx, by + 2, bz, col, 'foliage');
  }

  // --- Prominent Hanging Glowing Jade Soothing-Orb Suspended Beneath Vault Apex ---
  // Solid brass stem-chain welded into ridge spine (x=26..29, z=42..45)
  drawEvenColumn(g, 26, 70, 93, 42, P.brassBright, 'brass');
  drawEvenOctagonSlab(g, 26, 68, 69, 42, 5, 5, P.brass, 'brass');
  // Filigree brass crescent cradle ring & corner straps framing orb cleanly
  drawEvenOctagonSlab(g, 26, 56, 57, 42, 5, 5, P.brassBright, 'brass');
  for (const [mx, mz] of [[22, 42], [30, 42], [26, 38], [26, 46]]) {
    boxSafe(g, mx, 56, mz, mx + 1, 67, mz + 1, P.brass, 'brass');
  }
  // Large luminous jade soothing-orb core (8x8x8 rounded even-aligned emissive_rune!)
  drawEvenEllipsoid(g, 26, 62, 42, 4, 4, 4, P.jadeSoothingGlow, 'emissive_rune');
  boxSafe(g, 24, 58, 40, 29, 65, 45, P.jadeSoothingGlow, 'emissive_rune');
  // Faceted clear dew-glass corner halo tips welded flush against jade orb faces
  for (const gx of [24, 29]) {
    for (const gz of [40, 45]) {
      setSafe(g, gx, 58, gz, P.dewGlass, 'glass');
      setSafe(g, gx, 65, gz, P.dewGlass, 'glass');
    }
  }
  // Small teardrop brass finial under orb cradle
  boxSafe(g, 26, 52, 42, 27, 55, 43, P.brassBright, 'brass');

  return finishHealerProp(id, g, ctx);
}

// ============================================================================
// 3. hlr_sunspire_incense_distillery_table (sunspire_sultanate)
//    Cedar-and-turquoise zellige apothecary table bearing a dry hammered-copper
//    coiled alembic still (ZERO static liquid!), stacked saffron spice jars,
//    pierced brass incense censer with glowing ember core, and rolled parchment
//    recipe scrolls.
//    Grid: 84 x 72 x 44 @ 0.025m -> 2.10m W x 1.80m H x 1.10m D (0.00% drift)
// ============================================================================
export function buildSunspireIncenseDistilleryTable(ctx = {}) {
  const id = 'hlr_sunspire_incense_distillery_table';
  const mats = [
    'ashlar', 'brass', 'emissive_rune', 'endgrain', 'fabric',
    'glass', 'glaze', 'iron', 'plaster', 'tile', 'timber',
  ];
  const g = makeHealerGrid(84, 72, 44, mats);
  const P = makeHealerPalettes();

  // --- Brass-Shod Turned Cedar Legs & Moorish Horseshoe-Arch Skirt (y=0..29) ---
  const legPos = [[2, 2], [76, 2], [2, 36], [76, 36]];
  for (const [lx, lz] of legPos) {
    // Dressed sandstone pad foot + brass sabot boot (y=0..3)
    boxSafe(g, lx, 0, lz, lx + 5, 1, lz + 5, P.sandstoneDark, 'ashlar');
    boxSafe(g, lx, 2, lz, lx + 5, 5, lz + 5, P.brassDark, 'brass');
    // Sturdy carved cedar leg shaft (y=6..25)
    boxSafe(g, lx + 1, 6, lz + 1, lx + 4, 25, lz + 4, P.cedarZY, 'timber');
    boxSafe(g, lx, 14, lz, lx + 5, 15, lz + 5, P.brass, 'brass');
    boxSafe(g, lx, 22, lz, lx + 5, 25, lz + 5, P.cedarDeep, 'timber');
  }

  // Lower cedar stretcher cross-shelf (y=8..11) holding spare dry amphorae
  boxSafe(g, 4, 8, 4, 79, 9, 39, P.cedarDeep, 'timber');
  boxSafe(g, 4, 10, 4, 79, 11, 39, P.cedarXZ, 'timber');
  boxSafe(g, 2, 10, 4, 3, 11, 39, P.endgrainCedar, 'endgrain');
  boxSafe(g, 80, 10, 4, 81, 11, 39, P.endgrainCedar, 'endgrain');

  // Sculpted horseshoe-arch front & rear stretcher corbels connecting legs cleanly
  for (const az of [4, 38]) {
    boxSafe(g, 8, 22, az, 75, 25, az + 1, P.cedarXY, 'timber');
    drawEvenArcXY(g, 24, 16, az, 12, 8, 0, Math.PI, P.cedarDeep, 'timber', 20);
    drawEvenArcXY(g, 58, 16, az, 12, 8, 0, Math.PI, P.cedarDeep, 'timber', 20);
  }

  // Lower-shelf dry amphorae, stacked terracotta tray & herb crate
  drawEvenOctagonSlab(g, 18, 12, 21, 20, 4, 4, P.terraTray, 'tile');
  drawEvenOctagonSlab(g, 18, 22, 23, 20, 2, 2, P.terraRim, 'tile');
  drawEvenOctagonSlab(g, 18, 24, 25, 20, 3, 3, P.brassDark, 'brass');
  drawEvenOctagonSlab(g, 32, 12, 19, 24, 3, 3, P.zelligeCobalt, 'glaze');
  boxSafe(g, 30, 20, 22, 33, 21, 25, P.brass, 'brass');
  // Folded saffron textile stack on right lower shelf
  boxSafe(g, 50, 12, 14, 67, 15, 29, P.saffronRunner, 'fabric');
  boxSafe(g, 52, 16, 16, 65, 19, 27, P.linenCream, 'fabric');
  boxSafe(g, 54, 16, 16, 55, 19, 27, P.crimsonRibbon, 'fabric');

  // --- Turquoise, Cobalt, Ivory & Gold Zellige Glazed-Tile Table Apron (y=26..31) ---
  boxSafe(g, 2, 26, 2, 81, 31, 41, P.sandstoneXY, 'ashlar');
  for (let y = 26; y <= 31; y += 2) {
    for (let x = 2; x <= 80; x += 2) {
      boxSafe(g, x, y, 40, x + 1, y + 1, 41, zelligeDiamondColor(P, x, y), 'glaze');
      boxSafe(g, x, y, 2, x + 1, y + 1, 3, zelligeDiamondColor(P, x, y), 'glaze');
    }
    for (let z = 4; z <= 38; z += 2) {
      boxSafe(g, 2, y, z, 3, y + 1, z + 1, zelligeDiamondColor(P, z, y), 'glaze');
      boxSafe(g, 80, y, z, 81, y + 1, z + 1, zelligeDiamondColor(P, z, y), 'glaze');
    }
  }
  // Brass corner straps framing zellige apron
  for (const [cx, cz] of [[2, 2], [80, 2], [2, 40], [80, 40]]) {
    boxSafe(g, cx, 26, cz, cx + 1, 31, cz + 1, P.brassBright, 'brass');
  }

  // --- Carved Cedar Tabletop Slab with Inlaid Zellige Border (y=32..35, full x=0..83, z=0..43) ---
  boxSafe(g, 0, 32, 0, 83, 33, 43, P.cedarDeep, 'timber');
  boxSafe(g, 0, 34, 0, 83, 35, 43, P.cedarXZ, 'timber');
  // Exposed endgrain front/rear plank ends
  boxSafe(g, 0, 32, 4, 1, 35, 39, P.endgrainCedar, 'endgrain');
  boxSafe(g, 82, 32, 4, 83, 35, 39, P.endgrainCedar, 'endgrain');
  // Turquoise zellige inlay perimeter border on top surface
  boxSafe(g, 2, 34, 2, 81, 35, 3, P.zelligeTurquoise, 'glaze');
  boxSafe(g, 2, 34, 40, 81, 35, 41, P.zelligeTurquoise, 'glaze');
  boxSafe(g, 2, 34, 4, 3, 35, 39, P.zelligeTurqBright, 'glaze');
  boxSafe(g, 80, 34, 4, 81, 35, 39, P.zelligeTurqBright, 'glaze');
  // Woven saffron & crimson cloth runner draping gracefully over front & rear lips
  boxSafe(g, 46, 35, 2, 77, 35, 41, P.saffronRunner, 'fabric');
  boxSafe(g, 46, 35, 8, 77, 35, 9, P.crimsonRibbon, 'fabric');
  boxSafe(g, 46, 35, 34, 77, 35, 35, P.crimsonRibbon, 'fabric');
  boxSafe(g, 50, 32, 42, 73, 35, 43, P.saffronRunner, 'fabric');
  boxSafe(g, 50, 32, 42, 73, 33, 43, P.crimsonRibbon, 'fabric');
  boxSafe(g, 50, 32, 0, 73, 35, 1, P.saffronRunner, 'fabric');
  boxSafe(g, 50, 32, 0, 73, 33, 1, P.crimsonRibbon, 'fabric');

  // --- LEFT HERO: Dry Hammered-Copper Coiled Alembic Still (x=6..45, ZERO static liquid!) ---
  // Chamfered terracotta heat-resistant hearth tray under burner (y=36..37)
  boxSafe(g, 10, 36, 14, 27, 37, 31, P.terraTray, 'tile');
  boxSafe(g, 8, 36, 16, 29, 37, 29, P.terraTray, 'tile');
  boxSafe(g, 12, 36, 12, 25, 37, 33, P.terraTray, 'tile');
  // Wrought-iron tripod legs bolted squarely onto terracotta tray (zero floating voxels!)
  for (const [lx, lz] of [[12, 16], [24, 16], [12, 28], [24, 28]]) {
    drawEvenColumn(g, lx, 38, 45, lz, P.darkIron, 'iron');
  }
  drawEvenOctagonSlab(g, 18, 42, 43, 22, 8, 8, P.darkIronHi, 'iron');
  // Glowing dry charcoal ember coals inside tripod hearth (even-aligned emissive_rune!)
  boxSafe(g, 14, 38, 18, 23, 41, 27, P.emberCoreGlow, 'emissive_rune');
  // Dry hollow hammered-copper cucurbit boiler resting on grate (y=44..55)
  drawEvenOctagonSlab(g, 18, 44, 45, 22, 7, 7, P.copperDark, 'brass');
  drawEvenOctagonSlab(g, 18, 46, 51, 22, 8, 8, P.copper, 'brass');
  drawEvenOctagonSlab(g, 18, 52, 53, 22, 7, 7, P.copperBright, 'brass');
  // Riveted flanged brass waist collar & patina accent
  drawEvenOctagonSlab(g, 18, 54, 55, 22, 6, 6, P.brassBright, 'brass');
  setSafe(g, 12, 48, 28, P.copperPatina, 'brass');
  setSafe(g, 24, 50, 16, P.copperPatina, 'brass');
  // Domed onion-shaped copper alembic helm (y=56..63)
  drawEvenOctagonSlab(g, 18, 56, 59, 22, 5, 5, P.copperBright, 'brass');
  drawEvenOctagonSlab(g, 18, 60, 61, 22, 4, 4, P.copper, 'brass');
  drawEvenOctagonSlab(g, 18, 62, 63, 22, 2, 2, P.copperBright, 'brass');

  // Sweeping arched swan-neck vapor pipe arcing from helm apex (y=71 exact 1.80m peak!)
  drawEvenTube(g, [
    [18, 64, 22],
    [18, 68, 22],
    [22, 70, 22],
    [26, 70, 22],
    [30, 68, 22],
    [34, 64, 22],
    [36, 58, 22],
  ], P.copperBright, 'brass');
  // Vertical brass condenser stanchion grounded solidly on tabletop (y=36..60)
  drawEvenColumn(g, 36, 36, 59, 22, P.brassDark, 'brass');
  drawEvenOctagonSlab(g, 36, 36, 37, 22, 4, 4, P.brass, 'brass');
  // Helical coiled hammered-copper condenser tube wrapping cleanly around stanchion
  const coilPts = [
    [36, 58, 22], [40, 58, 22], [40, 56, 26], [36, 56, 26], [32, 54, 26], [32, 54, 20],
    [34, 52, 18], [40, 52, 18], [40, 50, 24], [36, 50, 26], [32, 48, 26], [32, 48, 20],
    [36, 46, 18], [40, 46, 22], [40, 44, 26], [40, 44, 28],
  ];
  drawEvenTube(g, coilPts, P.copper, 'brass');
  // Brass ring stand & DRY empty clear-glass alembic receiver flask (ZERO static liquid!)
  drawEvenOctagonSlab(g, 40, 36, 37, 28, 4, 4, P.brassDark, 'brass');
  drawEvenOctagonSlab(g, 40, 38, 41, 28, 3, 3, P.clearGlass, 'glass');
  clearBoxSafe(g, 40, 38, 28, 41, 41, 29); // truly hollow empty glass bulb!
  boxSafe(g, 38, 42, 26, 41, 43, 29, P.clearGlass, 'glass');
  boxSafe(g, 38, 44, 26, 41, 45, 29, P.brassBright, 'brass'); // flared brass funnel collar

  // Carved alabaster-plaster incense mortar bowl (ensuring 'plaster' emitted richly!)
  drawEvenOctagonSlab(g, 46, 36, 37, 22, 3, 3, P.ceramicRim, 'plaster');
  boxSafe(g, 44, 38, 20, 47, 39, 23, P.ceramicIvory, 'plaster');
  boxSafe(g, 45, 40, 21, 46, 40, 22, P.spiceSaffron, 'glaze');

  // --- CENTER-RIGHT: Stepped Cedar Spice Riser & Saffron Spice Jars ---
  boxSafe(g, 48, 36, 8, 75, 39, 17, P.cedarXY, 'timber');
  boxSafe(g, 48, 40, 8, 75, 43, 13, P.cedarDeep, 'timber');
  // Back tier tall glazed spice jars (y=44..53)
  const backJars = [
    [50, P.spiceSaffron],
    [56, P.zelligeTurquoise],
    [62, P.spiceSumac],
    [68, P.zelligeCobalt],
  ];
  for (const [jx, col] of backJars) {
    boxSafe(g, jx, 44, 8, jx + 3, 49, 11, col, 'glaze');
    boxSafe(g, jx + 1, 46, 11, jx + 2, 47, 11, P.parchment, 'fabric');
    boxSafe(g, jx, 50, 8, jx + 3, 51, 11, P.brass, 'brass');
    boxSafe(g, jx + 1, 52, 9, jx + 2, 52, 10, P.brassBright, 'brass');
  }
  // Front spice dish of dry golden saffron powder + terracotta saucer
  boxSafe(g, 50, 36, 18, 57, 37, 25, P.terraRim, 'tile');
  boxSafe(g, 52, 38, 20, 55, 38, 23, P.spiceSaffron, 'glaze');
  // Extra squat saffron jar beside riser
  drawElixirPhial(g, P, 60, 36, 20, P.elixirAmber, { wide: true, label: true, stopperCol: P.brassBright, stopperMat: 'brass' });

  // --- RIGHT FRONT: Ornate Pierced-Brass Incense Censer with Glowing Ember Core ---
  drawEvenOctagonSlab(g, 70, 36, 37, 26, 5, 5, P.sandstoneDark, 'ashlar');
  drawEvenOctagonSlab(g, 70, 38, 39, 26, 4, 4, P.brassDark, 'brass');
  drawEvenOctagonSlab(g, 70, 40, 41, 26, 5, 5, P.brass, 'brass');
  // Glowing ember core (4x4x4 even-aligned emissive_rune shines through all 4 grilles!)
  boxSafe(g, 68, 42, 24, 73, 47, 29, P.emberCoreGlow, 'emissive_rune');
  // Four corner pierced brass cage mullions framing ember cleanly
  for (const cx of [66, 74]) {
    for (const cz of [22, 30]) {
      boxSafe(g, cx, 42, cz, cx + 1, 47, cz + 1, P.brassBright, 'brass');
    }
  }
  // Lock mullions solidly to base bowl (y=40..41) & dome canopy (y=48..49)
  boxSafe(g, 66, 40, 22, 75, 41, 31, P.brass, 'brass');
  boxSafe(g, 66, 48, 22, 75, 49, 31, P.brassBright, 'brass');
  drawEvenOctagonSlab(g, 70, 50, 51, 26, 4, 4, P.brass, 'brass');
  drawEvenOctagonSlab(g, 70, 52, 53, 26, 2, 2, P.brassBright, 'brass');
  boxSafe(g, 70, 54, 26, 71, 55, 27, P.brassBright, 'brass');
  // Re-stamp ember core so nothing occludes open 4-face glow
  boxSafe(g, 68, 42, 24, 73, 47, 29, P.emberCoreGlow, 'emissive_rune');

  // --- FRONT CENTER-RIGHT: Rolled Parchment Recipe Scrolls & Inkstand ---
  boxSafe(g, 48, 36, 30, 61, 37, 33, P.parchment, 'fabric');
  boxSafe(g, 54, 36, 30, 55, 37, 33, P.crimsonRibbon, 'fabric');
  boxSafe(g, 46, 36, 35, 59, 37, 38, P.parchmentEdge, 'fabric');
  boxSafe(g, 52, 36, 35, 53, 37, 38, P.crimsonRibbon, 'fabric');
  boxSafe(g, 50, 38, 32, 60, 39, 35, P.parchment, 'fabric');
  boxSafe(g, 55, 38, 32, 56, 39, 35, P.brassBright, 'brass');
  // Small dark glass inkpot beside scrolls
  boxSafe(g, 64, 36, 34, 67, 38, 37, P.darkIron, 'iron');
  boxSafe(g, 65, 39, 35, 66, 39, 36, P.clearGlass, 'glass');

  return finishHealerProp(id, g, ctx);
}
