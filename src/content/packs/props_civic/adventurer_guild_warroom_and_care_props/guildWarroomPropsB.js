/**
 * @file src/content/packs/props_civic/adventurer_guild_warroom_and_care_props/guildWarroomPropsB.js
 * Pure-JS 0.025m micro-voxel sculptors for adventurer guild war-room & care props 4-5:
 *   4. gld_sunspire_falcon_dispatch_lectern      [sunspire_sultanate, counter]
 *   5. gld_silverwoods_guild_rank_seal_cabinet   [concord_emerald_bough, display_shelf]
 *
 * Every asset is grounded at minY === 0, 6-connected with rawPruned === 0 at LOD0, LOD1,
 * and downsampled LOD1 grid, even-aligned for 0.000% bounds drift, drawCalls <= 12,
 * zero static fluids, zero matte fallback, and emissive_rune surviving LOD0 & LOD1.
 */

import {
  boxSafe,
  clearBoxSafe,
  drawCourierTube,
  drawEvenArcXY,
  drawEvenColumn,
  drawEvenEllipsoid,
  drawEvenOctagonSlab,
  drawEvenTube,
  finishGuildWarroomProp,
  makeGuildGrid,
  makeGuildPalettes,
  setSafe,
  stampEven2,
  zelligeDiamondColor,
} from './guildWarroomCraftHelpers.js';

// Helper: carved rank badge mounted vertically on emerald velvet easel backing
function drawRankBadge(g, P, bx, by, bz, tier) {
  const x = Math.floor(Math.round(bx) / 2) * 2;
  const y = Math.floor(Math.round(by) / 2) * 2;
  const z = Math.floor(Math.round(bz) / 2) * 2;

  if (tier === 'copper') {
    // Copper octagonal shield badge with crimson silk ribbon (2-vox glaze inset survives LOD1)
    boxSafe(g, x, y, z, x + 5, y + 7, z + 1, P.copperDark, 'brass');
    boxSafe(g, x, y + 2, z, x + 5, y + 5, z + 1, P.copperEnamel, 'glaze');
    boxSafe(g, x + 2, y + 2, z + 1, x + 3, y + 5, z + 1, P.copperBright, 'brass');
    boxSafe(g, x + 2, y + 6, z + 1, x + 3, y + 7, z + 1, P.crimsonRibbon, 'fabric');
  } else if (tier === 'silver') {
    // Burnished silver diamond kite badge with ivory enamel inset & sapphire tab
    boxSafe(g, x, y, z, x + 5, y + 7, z + 1, P.forgedSteelDark, 'iron');
    boxSafe(g, x, y + 2, z + 1, x + 5, y + 5, z + 1, P.silverBadge, 'iron');
    boxSafe(g, x + 2, y + 2, z, x + 3, y + 5, z + 1, P.ivoryEnamel, 'glaze');
    boxSafe(g, x + 2, y + 6, z + 1, x + 3, y + 7, z + 1, P.sapphireVelvet, 'silk');
    setSafe(g, x + 2, y + 3, z + 1, P.silverBadgeHi, 'iron');
  } else {
    // Grandmaster gold winged sunburst medallion with emerald-jade center jewel!
    boxSafe(g, x - 2, y + 2, z, x + 9, y + 7, z + 1, P.brassDark, 'brass');
    boxSafe(g, x, y, z, x + 7, y + 9, z + 1, P.brassBright, 'brass');
    boxSafe(g, x + 2, y + 2, z, x + 5, y + 7, z + 1, P.jadeEnamel, 'glaze');
    boxSafe(g, x + 2, y + 4, z + 1, x + 5, y + 5, z + 1, P.brassBright, 'brass');
    boxSafe(g, x + 2, y + 8, z + 1, x + 5, y + 9, z + 1, P.crimsonRibbon, 'fabric');
  }
}

// ============================================================================
// 4. gld_sunspire_falcon_dispatch_lectern (sunspire_sultanate)
//    Inlaid desert-cedar & turquoise zellige courier dispatch lectern paired
//    with a leather-capped gilded falconry perch block, rolled wax-sealed
//    courier tubes, brass signal bell, feather quill, and glowing golden desk
//    lamp (emissive_rune).
//    Grid: 76 x 72 x 44 @ 0.025m -> 1.90m W x 1.80m H x 1.10m D (0.000% drift)
// ============================================================================
export function buildSunspireFalconDispatchLectern(ctx = {}) {
  const id = 'gld_sunspire_falcon_dispatch_lectern';
  const mats = [
    'ashlar', 'brass', 'emissive_rune', 'endgrain', 'fabric',
    'feather', 'fur', 'glass', 'glaze', 'iron', 'tile', 'timber',
  ];
  const g = makeGuildGrid(76, 72, 44, mats);
  const P = makeGuildPalettes();

  // --- Shared Stepped Sandstone & Zellige Dispatch Base Platform (y=0..7) ---
  // Spans exact full bounds x=0..75, z=0..43 for 0.000% drift!
  boxSafe(g, 0, 0, 0, 75, 3, 43, P.sandstoneXZ, 'ashlar');
  boxSafe(g, 0, 0, 0, 75, 1, 43, P.sandstoneDark, 'ashlar');
  // Brass corner sabot armor shoes capping platform corners
  for (const [cx, cz] of [[0, 0], [72, 0], [0, 40], [72, 40]]) {
    boxSafe(g, cx, 0, cz, cx + 3, 3, cz + 3, P.brassDark, 'brass');
  }
  // Stepped inner cedar & turquoise zellige riser deck (y=4..7)
  boxSafe(g, 4, 4, 4, 71, 7, 39, P.cedarDeep, 'timber');
  for (let x = 6; x <= 68; x += 2) {
    boxSafe(g, x, 6, 38, x + 1, 7, 39, zelligeDiamondColor(P, x, 6), 'glaze');
    boxSafe(g, x, 6, 4, x + 1, 7, 5, zelligeDiamondColor(P, x, 6), 'glaze');
  }

  // --- LEFT HERO: Gilded Falconry Perch Block & Leather Cap (x=6..27, y=8..55) ---
  // Flared octagonal sandstone & gilded-brass base collar
  drawEvenOctagonSlab(g, 16, 8, 11, 22, 8, 8, P.sandstoneXY, 'ashlar');
  drawEvenOctagonSlab(g, 16, 12, 13, 22, 7, 7, P.brassDark, 'brass');
  // Turned desert-cedar octagonal perch pillar banded with turquoise glaze & brass rings
  drawEvenOctagonSlab(g, 16, 14, 39, 22, 4, 4, P.cedarZY, 'timber');
  drawEvenOctagonSlab(g, 16, 20, 21, 22, 5, 5, P.zelligeTurqBright, 'glaze');
  drawEvenOctagonSlab(g, 16, 22, 23, 22, 5, 5, P.brass, 'brass');
  drawEvenOctagonSlab(g, 16, 32, 33, 22, 5, 5, P.zelligeCobalt, 'glaze');
  drawEvenOctagonSlab(g, 16, 34, 35, 22, 5, 5, P.brassBright, 'brass');
  // Wide flared gilded-brass falconry block bowl (y=40..45)
  drawEvenOctagonSlab(g, 16, 40, 41, 22, 6, 6, P.brassDark, 'brass');
  drawEvenOctagonSlab(g, 16, 42, 45, 22, 8, 8, P.brassBright, 'brass');
  // Heavy padded tooled-leather falconry perch crown cap (fur, y=46..51!)
  drawEvenOctagonSlab(g, 16, 46, 49, 22, 7, 7, P.leatherDark, 'fur');
  drawEvenOctagonSlab(g, 16, 50, 51, 22, 6, 6, P.leatherSaddle, 'fur');
  // Brass upholstery tacks & front tether ring + draped leather jess leash!
  boxSafe(g, 16, 42, 30, 17, 45, 31, P.darkIron, 'iron');
  drawEvenTube(g, [[16, 44, 30], [18, 36, 30], [20, 28, 28], [18, 22, 26]], P.leatherWarm, 'fur');
  // Iron falconer's gauntlet peg on left flank holding resting leather glove & feathers
  boxSafe(g, 6, 28, 20, 11, 29, 23, P.darkIron, 'iron');
  boxSafe(g, 6, 20, 18, 9, 29, 25, P.leatherWarm, 'fur');
  boxSafe(g, 6, 22, 18, 7, 25, 25, P.leatherSaddle, 'fur');
  // Two fallen banded falcon tail feathers laid neatly on plinth beside perch block
  boxSafe(g, 6, 8, 30, 13, 9, 31, P.featherIvory, 'feather');
  boxSafe(g, 10, 8, 30, 11, 9, 31, P.featherBronze, 'feather');
  boxSafe(g, 10, 8, 34, 17, 9, 35, P.featherSlate, 'feather');

  // --- RIGHT HERO: Inlaid Cedar & Turquoise Courier Dispatch Lectern (x=30..71, y=8..71) ---
  // Main desert-cedar lectern cabinet carcass with recessed zellige mosaic front & rear panels!
  boxSafe(g, 32, 8, 8, 69, 41, 35, P.cedarXY, 'timber');
  // Decorative corner turned cedar pilasters with brass caps
  for (const [px, pz] of [[32, 8], [66, 8], [32, 32], [66, 32]]) {
    boxSafe(g, px, 8, pz, px + 3, 41, pz + 3, P.cedarDeep, 'timber');
    boxSafe(g, px, 8, pz, px + 3, 11, pz + 3, P.brassDark, 'brass');
    boxSafe(g, px, 38, pz, px + 3, 41, pz + 3, P.brassBright, 'brass');
  }
  // Rear zellige diamond mosaic panel & brass guild emblem (360-degree craft!)
  for (let y = 12; y <= 35; y += 2) {
    for (let x = 38; x <= 62; x += 2) {
      boxSafe(g, x, y, 8, x + 1, y + 1, 9, zelligeDiamondColor(P, x, y), 'glaze');
    }
  }
  boxSafe(g, 48, 22, 7, 53, 27, 8, P.brassBright, 'brass');
  // Side turquoise zellige mosaic panels
  for (let y = 14; y <= 33; y += 2) {
    for (let z = 14; z <= 28; z += 2) {
      boxSafe(g, 32, y, z, 33, y + 1, z + 1, zelligeDiamondColor(P, z, y), 'glaze');
      boxSafe(g, 68, y, z, 69, y + 1, z + 1, zelligeDiamondColor(P, z, y), 'glaze');
    }
  }

  // Hollow front pigeonhole cubby compartment holding rolled wax-sealed courier tubes!
  clearBoxSafe(g, 38, 14, 20, 63, 35, 35);
  // Horizontal cedar divider shelf & vertical mail-slot partition
  boxSafe(g, 38, 24, 20, 63, 25, 33, P.cedarXZ, 'timber');
  boxSafe(g, 38, 24, 32, 63, 25, 33, P.brass, 'brass');
  boxSafe(g, 50, 14, 20, 51, 35, 33, P.cedarZY, 'timber');
  // Moorish horseshoe arch trim crowning front cubby opening
  drawEvenArcXY(g, 50, 32, 34, 12, 6, 0, Math.PI, P.brassDark, 'brass', 20);
  // Rolled parchment courier dispatch tubes stacked in both cubbies!
  drawCourierTube(g, P, 40, 14, 24, { axis: 'z', len: 10 });
  drawCourierTube(g, P, 44, 14, 24, { axis: 'z', len: 10, bodyCol: P.parchmentEdge });
  drawCourierTube(g, P, 54, 14, 24, { axis: 'z', len: 10 });
  drawCourierTube(g, P, 58, 14, 24, { axis: 'z', len: 10 });
  drawCourierTube(g, P, 40, 26, 24, { axis: 'z', len: 10, bodyCol: P.parchmentEdge });
  drawCourierTube(g, P, 54, 26, 24, { axis: 'z', len: 10 });

  // --- Angled Sloped Cedar Writing Desk & Gallery Shelf (y=40..49, z=6..39) ---
  boxSafe(g, 30, 40, 6, 71, 43, 39, P.cedarXZ, 'timber');
  // Exposed timber endgrain side edges & front brass scroll lip
  boxSafe(g, 30, 40, 8, 31, 43, 37, P.endgrainCedar, 'endgrain');
  boxSafe(g, 70, 40, 8, 71, 43, 37, P.endgrainCedar, 'endgrain');
  boxSafe(g, 30, 44, 38, 71, 45, 39, P.brass, 'brass'); // ledger catch lip!
  // Gently stepped angled reading slope rising toward back gallery
  boxSafe(g, 30, 44, 6, 71, 45, 29, P.cedarXZ, 'timber');
  boxSafe(g, 30, 46, 6, 71, 47, 21, P.cedarDeep, 'timber');
  // Rear upper gallery parapet rail with inlaid turquoise tile frieze
  boxSafe(g, 30, 48, 6, 71, 51, 9, P.cedarXY, 'timber');
  boxSafe(g, 34, 48, 8, 67, 49, 9, P.zelligeTurqBright, 'glaze');

  // --- Desktop Hero Dispatch Tableau ---
  // 1. Unrolled crimson-sealed courier dispatch manifest on front slope (x=36..55, z=26..37)
  boxSafe(g, 36, 44, 28, 53, 45, 37, P.parchment, 'fabric');
  boxSafe(g, 38, 45, 30, 51, 45, 31, P.parchmentEdge, 'fabric');
  boxSafe(g, 38, 45, 33, 49, 45, 34, P.parchmentEdge, 'fabric');
  boxSafe(g, 48, 45, 34, 51, 45, 36, P.crimsonRibbon, 'fabric'); // stamped crimson wax seal!
  // Brass corner paperweights pinning parchment
  boxSafe(g, 36, 46, 28, 37, 46, 29, P.brassBright, 'brass');
  boxSafe(g, 52, 46, 28, 53, 46, 29, P.brassBright, 'brass');

  // 2. Dark-iron inkwell & angled cream/bronze feathered dispatch quill!
  boxSafe(g, 54, 46, 22, 57, 49, 25, P.darkIron, 'iron');
  boxSafe(g, 55, 50, 23, 56, 51, 24, P.brass, 'brass');
  drawEvenTube(g, [[56, 50, 22], [58, 54, 20], [60, 58, 18]], P.featherIvory, 'feather');
  stampEven2(g, 60, 56, 18, P.featherBronze, 'feather');

  // 3. Terracotta-rimmed upright courier tube caddy on right rear gallery
  boxSafe(g, 58, 48, 10, 69, 51, 17, P.terraTray, 'tile');
  boxSafe(g, 58, 50, 10, 69, 51, 17, P.terraRim, 'tile');
  drawCourierTube(g, P, 60, 52, 12, { axis: 'y', len: 10 });
  drawCourierTube(g, P, 64, 52, 12, { axis: 'y', len: 8, bodyCol: P.parchmentEdge });

  // 4. Polished Brass Dispatch Signal Bell (front-right corner, x=58..67, z=28..37)
  drawEvenOctagonSlab(g, 62, 44, 45, 32, 4, 4, P.darkIronDeep, 'iron');
  drawEvenOctagonSlab(g, 62, 46, 49, 32, 4, 4, P.brass, 'brass');
  drawEvenOctagonSlab(g, 62, 50, 51, 32, 3, 3, P.brassBright, 'brass');
  boxSafe(g, 62, 52, 32, 63, 53, 33, P.brassBright, 'brass'); // tap plunger button!

  // 5. Glowing Golden Moorish Desk Lamp (peaking exact y=71 -> 1.80m!)
  drawEvenOctagonSlab(g, 38, 48, 49, 14, 4, 4, P.brassDark, 'brass');
  drawEvenColumn(g, 38, 50, 65, 14, P.brass, 'brass');
  drawEvenTube(g, [[38, 64, 14], [42, 68, 16], [46, 66, 20], [46, 62, 20]], P.brassBright, 'brass');
  // Ornate stepped gilded crown cap peaking cleanly at y=70..71!
  drawEvenOctagonSlab(g, 46, 68, 69, 20, 4, 4, P.brass, 'brass');
  boxSafe(g, 46, 70, 20, 47, 71, 21, P.brassBright, 'brass');
  // Bright 4x4x6 even-aligned warm golden emissive_rune core (100% LOD1 survival!)
  boxSafe(g, 44, 56, 18, 47, 61, 21, P.sconceAmberGlow, 'emissive_rune');
  // Corner protective brass lantern mullions & clear glass beads
  for (const [lx, lz] of [[42, 16], [50, 16], [42, 24], [50, 24]]) {
    boxSafe(g, lx, 54, lz, lx + 1, 63, lz + 1, P.brassDark, 'brass');
  }
  boxSafe(g, 42, 54, 16, 51, 55, 25, P.brass, 'brass');
  boxSafe(g, 42, 62, 16, 51, 63, 25, P.brassBright, 'brass');
  boxSafe(g, 44, 56, 24, 47, 61, 25, P.clearGlass, 'glass');
  boxSafe(g, 44, 56, 16, 47, 61, 17, P.clearGlass, 'glass');
  boxSafe(g, 50, 56, 18, 51, 61, 21, P.clearGlass, 'glass');
  boxSafe(g, 42, 56, 18, 43, 61, 21, P.clearGlass, 'glass');
  // Guarantee core remains unoccluded and centered
  boxSafe(g, 44, 56, 18, 47, 61, 21, P.sconceAmberGlow, 'emissive_rune');
  // Solidly join dome crown down to top cage ring so 0 floating voxels
  boxSafe(g, 44, 64, 18, 49, 67, 23, P.brass, 'brass');

  return finishGuildWarroomProp(id, g, ctx);
}

// ============================================================================
// 5. gld_silverwoods_guild_rank_seal_cabinet (concord_emerald_bough)
//    Pale-silverwood adventurer guild registry cabinet showcasing copper,
//    silver, and gold rank insignia badges on deep emerald velvet shelves,
//    wax-seal heating brazier (emissive_rune), open leather ledger, and
//    glowing jade verification orb (emissive_rune).
//    Grid: 80 x 88 x 40 @ 0.025m -> 2.00m W x 2.20m H x 1.00m D (0.000% drift)
// ============================================================================
export function buildSilverwoodsGuildRankSealCabinet(ctx = {}) {
  const id = 'gld_silverwoods_guild_rank_seal_cabinet';
  const mats = [
    'ashlar', 'brass', 'emissive_rune', 'endgrain', 'fabric',
    'foliage', 'fur', 'glass', 'glaze', 'iron', 'silk', 'timber',
  ];
  const g = makeGuildGrid(80, 88, 40, mats);
  const P = makeGuildPalettes();

  // --- Mossy Pale-Ashlar Base Pads & Carved Silverwood Root-Scroll Feet (y=0..5) ---
  for (const fx of [2, 70]) {
    for (const fz of [2, 30]) {
      boxSafe(g, fx - 2, 0, fz - 2, fx + 9, 1, fz + 9, P.limestoneXZ, 'ashlar');
      boxSafe(g, fx, 2, fz, fx + 7, 5, fz + 7, P.silverWoodDeep, 'timber');
    }
  }
  // Exact full width/depth anchor caps (0..79, 0..39 -> 0.000% drift!)
  boxSafe(g, 0, 0, 0, 9, 1, 9, P.limestoneXZ, 'ashlar');
  boxSafe(g, 70, 0, 0, 79, 1, 9, P.limestoneXZ, 'ashlar');
  boxSafe(g, 0, 0, 30, 9, 1, 39, P.limestoneXZ, 'ashlar');
  boxSafe(g, 70, 0, 30, 79, 1, 39, P.limestoneXZ, 'ashlar');

  // --- Lower Silverwood Registry Credenza Cabinet (y=6..33, x=2..77, z=2..37) ---
  boxSafe(g, 2, 6, 2, 77, 31, 35, P.silverWoodXY, 'timber');
  // Carved outer pilasters with endgrain collar rings & brass gussets
  for (const px of [2, 74]) {
    boxSafe(g, px, 6, 2, px + 3, 31, 37, P.silverWoodDeep, 'timber');
    boxSafe(g, px, 16, 2, px + 3, 17, 37, P.endgrainSilver, 'endgrain');
    boxSafe(g, px, 6, 36, px + 3, 9, 37, P.brassDark, 'brass');
    boxSafe(g, px, 28, 36, px + 3, 31, 37, P.brassBright, 'brass');
  }
  // Paneled rear credenza elevation with brass guild seal plaque (360-degree craft!)
  for (const wx of [10, 32, 54]) {
    boxSafe(g, wx, 10, 2, wx + 17, 27, 2, P.silverWoodDeep, 'timber');
    boxSafe(g, wx + 2, 12, 2, wx + 15, 25, 2, P.silverWoodZY, 'timber');
  }
  boxSafe(g, 34, 16, 1, 45, 21, 2, P.brass, 'brass');
  boxSafe(g, 36, 17, 1, 43, 20, 1, P.silverWoodDeep, 'timber');

  // Front double cabinet doors framed with emerald velvet panels & iron lockplates!
  for (const [dx0, dx1] of [[10, 37], [42, 69]]) {
    boxSafe(g, dx0, 8, 34, dx1, 29, 35, P.silverWoodDeep, 'timber');
    boxSafe(g, dx0 + 2, 10, 34, dx1 - 2, 27, 35, P.emeraldVelvetDeep, 'silk');
    boxSafe(g, dx0 + 4, 12, 34, dx1 - 4, 25, 35, P.emeraldVelvet, 'silk');
    // Brass corner leaf accents
    stampEven2(g, dx0 + 2, 10, 36, P.brass, 'brass');
    stampEven2(g, dx1 - 3, 10, 36, P.brass, 'brass');
    stampEven2(g, dx0 + 2, 26, 36, P.brass, 'brass');
    stampEven2(g, dx1 - 3, 26, 36, P.brass, 'brass');
  }
  // Central iron warded keyhole escutcheon & twin brass pull handles
  boxSafe(g, 38, 16, 36, 41, 21, 37, P.darkIron, 'iron');
  boxSafe(g, 34, 18, 36, 35, 21, 37, P.brassBright, 'brass');
  boxSafe(g, 44, 18, 36, 45, 21, 37, P.brassBright, 'brass');

  // Thick projecting pale-silverwood scribe counter slab (y=32..35, full x=0..79, z=0..39)
  boxSafe(g, 0, 32, 0, 79, 33, 39, P.silverWoodDeep, 'timber');
  boxSafe(g, 0, 34, 0, 79, 35, 39, P.silverWoodXZ, 'timber');
  boxSafe(g, 0, 32, 4, 1, 35, 35, P.endgrainSilver, 'endgrain');
  boxSafe(g, 78, 32, 4, 79, 35, 35, P.endgrainSilver, 'endgrain');
  // Subtle recessed emerald velvet runner strip across counter center
  boxSafe(g, 24, 35, 22, 55, 35, 37, P.emeraldVelvet, 'silk');
  boxSafe(g, 24, 35, 36, 55, 35, 37, P.brass, 'brass');

  // --- Upper Arched Silverwood Rank-Insignia Showcase Hutch (y=36..87, x=4..75, z=2..21) ---
  // Back wainscot shell with exterior carved vertical rails
  boxSafe(g, 4, 36, 2, 75, 77, 5, P.silverWoodXY, 'timber');
  for (let bx = 10; bx <= 68; bx += 12) {
    boxSafe(g, bx, 38, 2, bx + 1, 75, 2, P.silverWoodDeep, 'timber');
  }
  // Lush deep emerald velvet showcase backing lining entire interior wall!
  boxSafe(g, 8, 36, 5, 71, 75, 6, P.emeraldVelvetDeep, 'silk');
  boxSafe(g, 8, 38, 6, 71, 73, 6, P.emeraldVelvet, 'silk');

  // Outer carved side cheeks & clear-glass showcase side accent beads
  boxSafe(g, 4, 36, 4, 7, 77, 21, P.silverWoodZY, 'timber');
  boxSafe(g, 72, 36, 4, 75, 77, 21, P.silverWoodZY, 'timber');
  // Scrolled side corbels anchoring hutch sides gracefully onto counter
  for (const sx of [4, 72]) {
    boxSafe(g, sx, 36, 22, sx + 3, 41, 25, P.silverWoodHi, 'timber');
    boxSafe(g, sx, 42, 22, sx + 3, 47, 23, P.silverWoodHi, 'timber');
    boxSafe(g, sx, 36, 24, sx + 3, 37, 25, P.brassBright, 'brass');
  }

  // Framing clear-glass mullion edge strips (leaving velvet badge shelves totally unobstructed!)
  for (const gx of [8, 70]) {
    boxSafe(g, gx, 36, 18, gx + 1, 73, 19, P.clearGlass, 'glass');
    boxSafe(g, gx, 46, 20, gx + 1, 47, 21, P.brassBright, 'brass');
    boxSafe(g, gx, 62, 20, gx + 1, 63, 21, P.brassBright, 'brass');
  }

  // --- Three Velvet-Lined Rank Insignia Display Shelves ---
  for (const sy of [48, 62]) {
    boxSafe(g, 8, sy, 6, 71, sy + 1, 19, P.silverWoodXZ, 'timber');
    boxSafe(g, 8, sy + 1, 7, 71, sy + 1, 18, P.emeraldVelvetHi, 'silk');
    boxSafe(g, 8, sy, 18, 71, sy, 19, P.brass, 'brass');
  }
  // Stepped velvet easel risers backing each tier of badges
  boxSafe(g, 10, 36, 6, 69, 37, 13, P.emeraldVelvetHi, 'silk');
  boxSafe(g, 10, 50, 6, 69, 51, 13, P.emeraldVelvetHi, 'silk');
  boxSafe(g, 10, 64, 6, 69, 65, 13, P.emeraldVelvetHi, 'silk');

  // TIER 1 (Bottom Shelf, y=38..45): 4 Hammered Copper Adventurer Badges!
  for (const bx of [14, 28, 44, 58]) {
    drawRankBadge(g, P, bx, 38, 8, 'copper');
    boxSafe(g, bx + 1, 36, 14, bx + 4, 36, 15, P.parchment, 'fabric'); // nameplate
  }
  // TIER 2 (Middle Shelf, y=52..59): 4 Burnished Silver Veteran Badges!
  for (const bx of [14, 28, 44, 58]) {
    drawRankBadge(g, P, bx, 52, 8, 'silver');
    boxSafe(g, bx + 1, 50, 14, bx + 4, 50, 15, P.parchment, 'fabric');
  }
  // TIER 3 (Top Shelf, y=64..73): 3 Grandmaster Gold Rank Medallions!
  for (const bx of [16, 36, 56]) {
    drawRankBadge(g, P, bx, 64, 8, 'gold');
    boxSafe(g, bx + 2, 64, 14, bx + 5, 64, 15, P.parchment, 'fabric');
  }

  // --- Carved Arched Silverwood Crown Pediment & Ivy Vines (y=74..87 exact 2.20m!) ---
  boxSafe(g, 2, 74, 2, 77, 77, 23, P.silverWoodXZ, 'timber');
  boxSafe(g, 2, 74, 22, 77, 75, 23, P.brass, 'brass');
  boxSafe(g, 12, 78, 4, 67, 81, 19, P.silverWoodHi, 'timber');
  boxSafe(g, 24, 82, 4, 55, 85, 19, P.silverWoodXY, 'timber');
  boxSafe(g, 34, 84, 6, 45, 87, 17, P.brassBright, 'brass'); // guild crown finial peaking exact y=87!
  // Carved ivy foliage vines framing upper cornice & posts gracefully!
  drawEvenTube(g, [[4, 56, 20], [6, 68, 20], [10, 76, 20], [20, 80, 20], [30, 84, 18]], P.leafMid, 'foliage');
  drawEvenTube(g, [[74, 56, 20], [72, 68, 20], [68, 76, 20], [58, 80, 20], [48, 84, 18]], P.leafMid, 'foliage');
  for (const [vx, vy, vz] of [
    [6, 62, 20], [14, 78, 20], [26, 82, 20],
    [72, 62, 20], [64, 78, 20], [52, 82, 20],
  ]) {
    stampEven2(g, vx, vy, vz, P.leafBright, 'foliage');
  }
  stampEven2(g, 4, 78, 20, P.brassBright, 'brass');
  stampEven2(g, 74, 78, 20, P.brassBright, 'brass');

  // --- Projecting Scribe Counter Hero Tableau (y=36..57, z=22..37) ---
  // 1. LEFT: Wax-Seal Heating Brazier (warm orange emissive_rune ember cup!)
  drawEvenOctagonSlab(g, 14, 36, 37, 30, 6, 6, P.limestoneDark, 'ashlar');
  drawEvenOctagonSlab(g, 14, 38, 41, 30, 5, 5, P.brassDark, 'brass');
  // 4 forged-iron feet & flared brass brazier bowl
  for (const [fx, fz] of [[10, 26], [18, 26], [10, 34], [18, 34]]) {
    boxSafe(g, fx, 38, fz, fx + 1, 41, fz + 1, P.darkIron, 'iron');
  }
  boxSafe(g, 10, 42, 26, 19, 43, 35, P.brass, 'brass');
  // Bright 4x4x4 even-aligned glowing amber wax-heating coals!
  boxSafe(g, 12, 44, 28, 17, 47, 33, P.forgeOrangeGlow, 'emissive_rune');
  // Brass melting spoon ladle propped into coals & sealing-wax sticks + signet stamp
  drawEvenTube(g, [[16, 46, 30], [20, 48, 32], [22, 44, 36]], P.brassBright, 'brass');
  boxSafe(g, 4, 36, 32, 9, 37, 33, P.crimsonRibbon, 'fabric'); // sealing wax stick
  boxSafe(g, 4, 36, 35, 9, 37, 36, P.crimsonRibbon, 'fabric');
  boxSafe(g, 20, 36, 26, 23, 37, 29, P.brass, 'brass'); // turned brass signet stamp
  boxSafe(g, 21, 38, 27, 22, 41, 28, P.silverWoodDeep, 'timber');

  // 2. CENTER: Open Tooled-Leather Guild Registry Ledger (x=28..51, z=24..37)
  boxSafe(g, 28, 36, 24, 51, 37, 37, P.leatherDark, 'fur');
  boxSafe(g, 29, 38, 25, 38, 39, 36, P.parchment, 'fabric');
  boxSafe(g, 41, 38, 25, 50, 39, 36, P.parchment, 'fabric');
  // Crimson ribbon bookmark draping smoothly over front counter edge!
  boxSafe(g, 39, 36, 25, 40, 39, 39, P.crimsonRibbon, 'fabric');
  boxSafe(g, 39, 31, 38, 40, 37, 39, P.crimsonRibbon, 'fabric');
  // Crisp faint registry ledger ink lines
  for (const lz of [27, 30, 33]) {
    boxSafe(g, 31, 39, lz, 36, 39, lz, P.parchmentEdge, 'fabric');
    boxSafe(g, 43, 39, lz, 48, 39, lz, P.parchmentEdge, 'fabric');
  }
  setSafe(g, 31, 39, 27, P.inkDark, 'iron');
  setSafe(g, 47, 39, 33, P.crimsonRibbon, 'fabric'); // stamped seal mark in ledger!

  // 3. RIGHT: Glowing Jade Verification Orb in Gilded Lotus Cradle (x=56..73, y=36..57!)
  drawEvenOctagonSlab(g, 64, 36, 37, 30, 6, 6, P.silverWoodDeep, 'timber');
  drawEvenOctagonSlab(g, 64, 38, 41, 30, 5, 5, P.brassDark, 'brass');
  drawEvenOctagonSlab(g, 64, 42, 43, 30, 6, 6, P.brassBright, 'brass');
  // Four upright curved brass cradle prongs embracing glowing jade orb
  for (const [px, pz] of [[60, 30], [68, 30], [64, 26], [64, 34]]) {
    boxSafe(g, px, 42, pz, px + 1, 49, pz + 1, P.brassBright, 'brass');
  }
  // Prominent luminous jade verification orb core (8x8x8 rounded even-aligned emissive_rune!)
  drawEvenEllipsoid(g, 64, 49, 30, 4, 4, 4, P.jadeOrbGlow, 'emissive_rune');
  boxSafe(g, 62, 46, 28, 67, 53, 33, P.jadeOrbGlow, 'emissive_rune');
  // Subtle faceted dew-glass halo corners strictly on outer diagonal tips
  for (const gx of [62, 67]) {
    for (const gz of [28, 33]) {
      setSafe(g, gx, 46, gz, P.dewGlass, 'glass');
      setSafe(g, gx, 53, gz, P.dewGlass, 'glass');
    }
  }
  // Tiny crowning brass verification needle finial at orb pole (y=54..57)
  boxSafe(g, 64, 54, 30, 65, 57, 31, P.brassBright, 'brass');

  return finishGuildWarroomProp(id, g, ctx);
}
