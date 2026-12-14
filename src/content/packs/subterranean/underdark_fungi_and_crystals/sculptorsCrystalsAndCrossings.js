/**
 * @file src/content/packs/subterranean/underdark_fungi_and_crystals/sculptorsCrystalsAndCrossings.js
 * Procedural 3D micro-voxel sculptors & specifications for:
 *   - Group 2 (10 items): Karst Stalactites & Subterranean Crystal Clusters (`SubterraneanStratumBiomeBase`)
 *   - Group 3 (10 items): Underground River Ferry Crossings & Cavern Ruins (`SubterraneanSparseEnclaveBase`)
 *
 * Every asset exposes >= 11 distinct material colors, rests grounded at y === 0,
 * and passes 6-BFS with 0 floating voxels.
 */

import {
  MAT_GLOW_CRYSTAL,
  MAT_ROCK,
  UDK_PALETTE,
  UnderdarkVoxelGrid,
} from './underdarkVoxelMesher.js';

// ============================================================================
// Group 2 Sculptors: 10 Karst Stalactites & Subterranean Crystal Clusters
// ============================================================================

function sculptCalciteDrapery() {
  const g = new UnderdarkVoxelGrid(22, 24, 18, 0.10);
  g.sculptCavernBedrock(11, 9, 9, 7, UDK_PALETTE.glowAquaMint, UDK_PALETTE.darkRiverDeep);
  // Cavern cliff wall + overhang ceiling (`z = 3..7, y = 3..22`) supporting folded calcite drapery curtains
  g.box(4, 3, 4, 18, 22, 6, MAT_ROCK, UDK_PALETTE.limestoneDark);
  g.box(4, 20, 6, 18, 22, 13, MAT_ROCK, UDK_PALETTE.limestoneWarm);
  const folds = [
    [6, 10, UDK_PALETTE.calciteIvory, UDK_PALETTE.moonWhiteCrystal],
    [9, 13, UDK_PALETTE.calciteCream, UDK_PALETTE.glowCyanBright],
    [12, 11, UDK_PALETTE.travertineGold, UDK_PALETTE.glowAquaMint],
    [15, 14, UDK_PALETTE.calciteIvory, UDK_PALETTE.gypsumFrost],
  ];
  for (const [fx, dropLen, bodyC, tipC] of folds) {
    g.box(fx, 20 - dropLen, 7, fx + 1, 20, 10, MAT_ROCK, bodyC);
    g.box(fx, 19 - dropLen, 8, fx, 20 - dropLen, 9, MAT_GLOW_CRYSTAL, tipC);
  }
  return g;
}

function sculptStalagmitePillar() {
  const g = new UnderdarkVoxelGrid(20, 24, 20, 0.11);
  g.sculptCavernBedrock(10, 10, 8, 8, UDK_PALETTE.glowEmeraldSpore, UDK_PALETTE.darkRiverRipple);
  // Tiered massive stalagmite terrace column with jade-mineral rimmed water pockets
  g.octagonalLayer(10, 10, 3, 6, 6, 6, 0, MAT_ROCK, UDK_PALETTE.limestoneWarm);
  g.octagonalLayer(10, 10, 7, 10, 5, 5, 0, MAT_ROCK, UDK_PALETTE.travertineGold);
  g.box(5, 7, 10, 7, 8, 12, MAT_GLOW_CRYSTAL, UDK_PALETTE.fluoriteTeal);
  g.octagonalLayer(10, 10, 11, 15, 4, 4, 0, MAT_ROCK, UDK_PALETTE.calciteCream);
  g.box(12, 11, 9, 13, 12, 11, MAT_GLOW_CRYSTAL, UDK_PALETTE.glowAquaMint);
  g.octagonalLayer(10, 10, 16, 19, 3, 3, 0, MAT_ROCK, UDK_PALETTE.calciteIvory);
  g.octagonalLayer(10, 10, 20, 22, 2, 2, 0, MAT_GLOW_CRYSTAL, UDK_PALETTE.moonWhiteCrystal);
  return g;
}

function sculptAmethystSlantCluster() {
  const g = new UnderdarkVoxelGrid(22, 22, 20, 0.09);
  g.sculptCavernBedrock(11, 10, 9, 8, UDK_PALETTE.glowAzureMoss, UDK_PALETTE.darkRiverDeep);
  g.octagonalLayer(11, 10, 3, 4, 6, 5, 0, MAT_ROCK, UDK_PALETTE.magnetiteBlack);
  g.box(7, 3, 6, 15, 5, 14, MAT_ROCK, UDK_PALETTE.limestoneDark);
  // Five slanting six-sided amethyst crystal spires radiating from dark matrix rock
  const spires = [
    [11, 5, 10, 11, 20, 10, 2, 2, UDK_PALETTE.amethystDeep, UDK_PALETTE.glowVioletBright],
    [9, 5, 10, 4, 16, 7, 1, 1, UDK_PALETTE.capVioletDark, UDK_PALETTE.amethystLight],
    [13, 5, 10, 18, 17, 8, 1, 1, UDK_PALETTE.amethystDeep, UDK_PALETTE.glowMagentaPink],
    [10, 5, 12, 6, 14, 16, 1, 1, UDK_PALETTE.capVioletMid, UDK_PALETTE.moonWhiteCrystal],
    [13, 5, 12, 16, 13, 15, 1, 1, UDK_PALETTE.amethystLight, UDK_PALETTE.gypsumFrost],
  ];
  for (const [x0, y0, z0, x1, y1, z1, px, pz, cA, cB] of spires) {
    g.steppedColumn6Connected(x0, y0, z0, x1, y1, z1, px, pz, MAT_GLOW_CRYSTAL, cA, cB);
  }
  return g;
}

function sculptFluoriteHexPrism() {
  const g = new UnderdarkVoxelGrid(20, 22, 20, 0.09);
  g.sculptCavernBedrock(10, 10, 8, 8, UDK_PALETTE.glowVioletBright, UDK_PALETTE.darkRiverDeep);
  g.box(5, 3, 6, 15, 5, 14, MAT_ROCK, UDK_PALETTE.limestoneWarm);
  // Straight-cleaved emerald & lake-teal fluorite hexagonal/stepped prisms of varying heights
  g.octagonalLayer(10, 10, 5, 14, 3, 3, 0, MAT_GLOW_CRYSTAL, UDK_PALETTE.fluoriteGreen);
  g.octagonalLayer(10, 10, 15, 19, 3, 3, 0, MAT_GLOW_CRYSTAL, UDK_PALETTE.glowAquaMint);
  g.octagonalLayer(6, 9, 5, 12, 2, 2, 0, MAT_GLOW_CRYSTAL, UDK_PALETTE.fluoriteTeal);
  g.octagonalLayer(6, 9, 13, 15, 2, 2, 0, MAT_GLOW_CRYSTAL, UDK_PALETTE.glowCyanBright);
  g.octagonalLayer(14, 11, 5, 11, 2, 2, 0, MAT_GLOW_CRYSTAL, UDK_PALETTE.glowEmeraldSpore);
  g.octagonalLayer(14, 11, 12, 14, 2, 2, 0, MAT_GLOW_CRYSTAL, UDK_PALETTE.moonWhiteCrystal);
  g.box(8, 5, 14, 11, 9, 16, MAT_ROCK, UDK_PALETTE.calciteCream);
  return g;
}

function sculptGypsumBlossomWall() {
  const g = new UnderdarkVoxelGrid(20, 20, 16, 0.09);
  g.sculptCavernBedrock(10, 8, 8, 6, UDK_PALETTE.glowCyanDeep, UDK_PALETTE.darkRiverDeep);
  // Dry dark-limestone cavern wall (`z = 3..6`) blooming with frost-white radial gypsum crystal rosettes
  g.box(3, 3, 3, 17, 18, 6, MAT_ROCK, UDK_PALETTE.limestoneDark);
  g.box(5, 5, 6, 15, 16, 7, MAT_ROCK, UDK_PALETTE.magnetiteSilver);
  const petals = [
    [10, 11, 7, 10, 16, 11, UDK_PALETTE.calciteIvory, UDK_PALETTE.moonWhiteCrystal],
    [10, 11, 7, 5, 11, 11, UDK_PALETTE.gypsumFrost, UDK_PALETTE.moonWhiteCrystal],
    [10, 11, 7, 15, 11, 11, UDK_PALETTE.gypsumFrost, UDK_PALETTE.glowAquaMint],
    [10, 11, 7, 7, 7, 11, UDK_PALETTE.calciteCream, UDK_PALETTE.glowCyanBright],
    [10, 11, 7, 13, 7, 11, UDK_PALETTE.stemIvory, UDK_PALETTE.gypsumFrost],
  ];
  for (const [x0, y0, z0, x1, y1, z1, cA, cB] of petals) {
    g.steppedColumn6Connected(x0, y0, z0, x1, y1, z1, 0, 1, MAT_GLOW_CRYSTAL, cA, cB);
  }
  return g;
}

function sculptTravertineTerracePool() {
  const g = new UnderdarkVoxelGrid(24, 14, 22, 0.10);
  g.sculptCavernBedrock(12, 11, 10, 9, UDK_PALETTE.glowAzureMoss, UDK_PALETTE.darkRiverDeep);
  // Three ascending golden-ivory travertine rimmed dams filled with turquoise mineral spring water
  const basins = [
    { cx: 14, cz: 13, y0: 3, y1: 5, rx: 6, rz: 5, rim: UDK_PALETTE.calciteCream, water: UDK_PALETTE.fluoriteTeal },
    { cx: 11, cz: 10, y0: 5, y1: 8, rx: 5, rz: 5, rim: UDK_PALETTE.travertineGold, water: UDK_PALETTE.glowCyanBright },
    { cx: 8, cz: 8, y0: 8, y1: 11, rx: 4, rz: 4, rim: UDK_PALETTE.calciteIvory, water: UDK_PALETTE.glowAquaMint },
  ];
  for (const b of basins) {
    g.octagonalLayer(b.cx, b.cz, b.y0, b.y1, b.rx, b.rz, 0, MAT_ROCK, b.rim);
    g.octagonalLayer(b.cx, b.cz, b.y1, b.y1, Math.max(2, b.rx - 1), Math.max(2, b.rz - 1), 0, MAT_GLOW_CRYSTAL, b.water);
  }
  g.box(7, 11, 7, 9, 12, 9, MAT_GLOW_CRYSTAL, UDK_PALETTE.moonWhiteCrystal);
  g.set(16, 5, 15, MAT_ROCK, UDK_PALETTE.limestoneWarm);
  return g;
}

function sculptMagnetiteDarkSpire() {
  const g = new UnderdarkVoxelGrid(20, 24, 20, 0.10);
  g.sculptCavernBedrock(10, 10, 8, 8, UDK_PALETTE.glowCyanDeep, UDK_PALETTE.darkRiverDeep);
  // Lustrous pitch-black faceted magnetite basalt spire with lead-silver cleavage steps & iron-sand veins
  g.octagonalLayer(10, 10, 3, 8, 5, 5, 0, MAT_ROCK, UDK_PALETTE.magnetiteBlack);
  g.octagonalLayer(10, 10, 9, 15, 4, 4, 0, MAT_GLOW_CRYSTAL, UDK_PALETTE.drowWroughtIron);
  g.octagonalLayer(10, 10, 16, 20, 3, 3, 0, MAT_GLOW_CRYSTAL, UDK_PALETTE.magnetiteSilver);
  g.octagonalLayer(10, 10, 21, 22, 2, 2, 0, MAT_GLOW_CRYSTAL, UDK_PALETTE.gypsumFrost);
  // Secondary side magnetite cleats & bronze-ochre ore streaks
  g.box(5, 3, 9, 6, 11, 12, MAT_ROCK, UDK_PALETTE.duergarCastIron);
  g.box(14, 3, 8, 15, 13, 11, MAT_GLOW_CRYSTAL, UDK_PALETTE.agedBronze);
  g.box(9, 6, 14, 11, 14, 15, MAT_GLOW_CRYSTAL, UDK_PALETTE.glowAzureMoss);
  return g;
}

function sculptMoonwhiteRadialSpray() {
  const g = new UnderdarkVoxelGrid(22, 22, 22, 0.09);
  g.sculptCavernBedrock(11, 11, 9, 9, UDK_PALETTE.glowAzureMoss, UDK_PALETTE.darkRiverRipple);
  g.octagonalLayer(11, 11, 3, 5, 5, 5, 0, MAT_ROCK, UDK_PALETTE.fungalTimber);
  g.box(8, 3, 8, 14, 6, 14, MAT_ROCK, UDK_PALETTE.limestoneDark);
  // Fanning radial spray of moon-white & ice-blue quartz blades illuminating the cavern
  const rays = [
    [11, 6, 11, 11, 20, 11, 1, 1, UDK_PALETTE.gypsumFrost, UDK_PALETTE.moonWhiteCrystal],
    [10, 6, 11, 3, 16, 11, 1, 1, UDK_PALETTE.glowCyanBright, UDK_PALETTE.moonWhiteCrystal],
    [12, 6, 11, 19, 16, 11, 1, 1, UDK_PALETTE.glowAquaMint, UDK_PALETTE.moonWhiteCrystal],
    [11, 6, 10, 11, 15, 4, 1, 1, UDK_PALETTE.fluoriteTeal, UDK_PALETTE.gypsumFrost],
    [11, 6, 12, 11, 15, 18, 1, 1, UDK_PALETTE.glowCyanDeep, UDK_PALETTE.moonWhiteCrystal],
  ];
  for (const [x0, y0, z0, x1, y1, z1, px, pz, cA, cB] of rays) {
    g.steppedColumn6Connected(x0, y0, z0, x1, y1, z1, px, pz, MAT_GLOW_CRYSTAL, cA, cB);
  }
  return g;
}

function sculptAmberResinOutcrop() {
  const g = new UnderdarkVoxelGrid(20, 18, 20, 0.09);
  g.sculptCavernBedrock(10, 10, 8, 8, UDK_PALETTE.glowEmeraldSpore, UDK_PALETTE.darkRiverDeep);
  // Compressed shale strata sandwiching a massive fractured honey-gold fossil amber core
  g.box(4, 3, 5, 16, 6, 14, MAT_ROCK, UDK_PALETTE.limestoneDark);
  g.box(5, 12, 5, 15, 15, 12, MAT_ROCK, UDK_PALETTE.limestoneWarm);
  g.box(5, 6, 4, 15, 12, 7, MAT_ROCK, UDK_PALETTE.fungalTimber);
  // Exposed glowing amber core (`z = 7..14, y = 6..12`) with preserved green fern trace inside
  g.box(6, 6, 7, 14, 12, 13, MAT_GLOW_CRYSTAL, UDK_PALETTE.amberResinDeep);
  g.box(7, 7, 8, 13, 11, 14, MAT_GLOW_CRYSTAL, UDK_PALETTE.amberResinBright);
  g.box(9, 8, 14, 11, 10, 14, MAT_GLOW_CRYSTAL, UDK_PALETTE.glowGoldVein);
  g.box(8, 8, 14, 8, 10, 14, MAT_GLOW_CRYSTAL, UDK_PALETTE.fluoriteGreen);
  g.set(12, 9, 14, MAT_GLOW_CRYSTAL, UDK_PALETTE.glowLanternAmber);
  return g;
}

function sculptEchoLotusBasin() {
  const g = new UnderdarkVoxelGrid(22, 14, 22, 0.09);
  g.sculptCavernBedrock(11, 11, 9, 9, UDK_PALETTE.glowAzureMoss, UDK_PALETTE.darkRiverDeep);
  // Lotus-petal scalloped calcite rimmed basin filled with tranquil emerald echo-spring water
  g.octagonalLayer(11, 11, 3, 5, 7, 7, 0, MAT_ROCK, UDK_PALETTE.limestoneWarm);
  g.octagonalLayer(11, 11, 6, 8, 7, 7, 2, MAT_ROCK, UDK_PALETTE.calciteCream);
  // Raised lotus-petal cusps around the rim + glowing emerald water mirror inside
  for (const [px, pz] of [[4, 11], [18, 11], [11, 4], [11, 18], [6, 6], [16, 6], [6, 16], [16, 16]]) {
    g.box(px, 8, pz, px, 10, pz, MAT_ROCK, UDK_PALETTE.calciteIvory);
  }
  g.octagonalLayer(11, 11, 6, 7, 5, 5, 0, MAT_GLOW_CRYSTAL, UDK_PALETTE.fluoriteTeal);
  g.octagonalLayer(11, 11, 7, 7, 3, 3, 0, MAT_GLOW_CRYSTAL, UDK_PALETTE.glowAquaMint);
  g.box(11, 8, 11, 11, 9, 11, MAT_GLOW_CRYSTAL, UDK_PALETTE.moonWhiteCrystal);
  g.set(9, 8, 11, MAT_ROCK, UDK_PALETTE.travertineGold);
  return g;
}

// ============================================================================
// Group 3 Sculptors: 10 Underground River Ferry Crossings & Cavern Ruins
// ============================================================================

function sculptBluestoneFerrySteps() {
  const g = new UnderdarkVoxelGrid(22, 14, 22, 0.12);
  // Subterranean dark river floor (`z = 11..20`) + carved bluestone wharf steps descending from `z = 2..14`
  g.box(2, 0, 2, 19, 1, 20, MAT_ROCK, UDK_PALETTE.basaltDeep);
  g.box(2, 1, 12, 19, 2, 20, MAT_GLOW_CRYSTAL, UDK_PALETTE.darkRiverDeep);
  g.box(4, 2, 14, 17, 2, 19, MAT_GLOW_CRYSTAL, UDK_PALETTE.darkRiverRipple);
  for (let step = 0; step < 5; step += 1) {
    const vy = 2 + step * 2;
    const zEnd = 13 - step * 2;
    const stoneHex = (step & 1) === 0 ? UDK_PALETTE.slateWet : UDK_PALETTE.shaleGrey;
    g.box(3, 1, 2, 18, vy, zEnd, MAT_ROCK, stoneHex);
    // Anti-slip bronze strip inlaid along each step nosing
    g.box(5, vy, zEnd, 16, vy, zEnd, MAT_GLOW_CRYSTAL, UDK_PALETTE.agedBronze);
  }
  // Wet emerald waterline moss & stone mooring bollard with cyan lantern crystal
  g.box(3, 2, 12, 18, 3, 13, MAT_GLOW_CRYSTAL, UDK_PALETTE.glowEmeraldSpore);
  g.box(3, 10, 3, 5, 13, 5, MAT_ROCK, UDK_PALETTE.limestoneWarm);
  g.set(4, 13, 4, MAT_GLOW_CRYSTAL, UDK_PALETTE.glowCyanBright);
  g.set(17, 10, 4, MAT_ROCK, UDK_PALETTE.calciteCream);
  g.set(8, 2, 16, MAT_GLOW_CRYSTAL, UDK_PALETTE.glowAquaMint);
  return g;
}

function sculptDugoutMooringPost() {
  const g = new UnderdarkVoxelGrid(22, 18, 20, 0.10);
  g.sculptCavernBedrock(11, 10, 9, 8, UDK_PALETTE.glowEmeraldSpore, UDK_PALETTE.darkRiverDeep);
  // Shore reef + iron-banded petrified fungal-hardwood mooring post + moored half-dugout skiff
  g.box(5, 3, 6, 8, 15, 9, MAT_ROCK, UDK_PALETTE.fungalTimber);
  g.box(5, 12, 6, 8, 13, 9, MAT_ROCK, UDK_PALETTE.duergarCastIron);
  g.box(5, 15, 6, 8, 16, 9, MAT_ROCK, UDK_PALETTE.fungalPlank);
  g.set(6, 16, 7, MAT_GLOW_CRYSTAL, UDK_PALETTE.glowLanternAmber);
  // Oiled hemp mooring rope sloping down to a carved dugout boat prow in dark river water
  g.box(8, 1, 10, 18, 2, 16, MAT_GLOW_CRYSTAL, UDK_PALETTE.darkRiverRipple);
  g.steppedColumn6Connected(8, 11, 8, 13, 4, 12, 0, 0, MAT_ROCK, UDK_PALETTE.travertineGold, UDK_PALETTE.calciteCream);
  g.box(12, 2, 11, 18, 4, 15, MAT_ROCK, UDK_PALETTE.woodearBrown);
  g.box(13, 3, 12, 17, 4, 14, MAT_ROCK, UDK_PALETTE.fungalPlank);
  g.set(12, 5, 13, MAT_GLOW_CRYSTAL, UDK_PALETTE.glowCyanBright);
  return g;
}

function sculptDrowWroughtWaylamp() {
  const g = new UnderdarkVoxelGrid(18, 26, 18, 0.09);
  g.sculptCavernBedrock(9, 9, 7, 7, UDK_PALETTE.glowVioletBright, UDK_PALETTE.darkRiverDeep);
  // Slender twisted dark-iron spiderweb-filigree lamp post suspending a violet-cyan cold crystal lantern
  g.octagonalLayer(9, 9, 3, 5, 3, 3, 0, MAT_ROCK, UDK_PALETTE.drowWroughtIron);
  g.box(8, 5, 8, 9, 22, 9, MAT_ROCK, UDK_PALETTE.drowWroughtIron);
  g.box(7, 11, 8, 10, 12, 9, MAT_ROCK, UDK_PALETTE.magnetiteSilver);
  // Overhanging curved wrought-iron arm (`x = 8..14, y = 21..23`) + hanging cage & violet-cyan crystal
  g.box(8, 22, 8, 14, 23, 9, MAT_ROCK, UDK_PALETTE.duergarCastIron);
  g.box(13, 20, 8, 14, 22, 9, MAT_ROCK, UDK_PALETTE.agedBronze);
  g.box(12, 16, 7, 15, 20, 10, MAT_GLOW_CRYSTAL, UDK_PALETTE.glowVioletBright);
  g.box(13, 17, 8, 14, 19, 9, MAT_GLOW_CRYSTAL, UDK_PALETTE.glowCyanBright);
  g.box(12, 15, 7, 15, 16, 10, MAT_ROCK, UDK_PALETTE.drowWroughtIron);
  g.set(13, 14, 8, MAT_GLOW_CRYSTAL, UDK_PALETTE.moonWhiteCrystal);
  return g;
}

function sculptDuergarRivetedMarker() {
  const g = new UnderdarkVoxelGrid(18, 20, 16, 0.09);
  g.sculptCavernBedrock(9, 8, 7, 6, UDK_PALETTE.glowCyanDeep, UDK_PALETTE.darkRiverDeep);
  // Granite plinth + heavy cast-iron riveted Duergar shaft marker with brass tunnel plate & red warning crystal
  g.box(4, 3, 5, 13, 5, 11, MAT_ROCK, UDK_PALETTE.limestoneWarm);
  g.box(5, 5, 6, 12, 16, 10, MAT_ROCK, UDK_PALETTE.duergarCastIron);
  g.box(4, 16, 5, 13, 17, 11, MAT_ROCK, UDK_PALETTE.drowWroughtIron);
  // Corner iron rivets, engraved brass tunnel number plaque & glowing crimson beacon crystal
  for (const [rx, ry] of [[5, 6], [12, 6], [5, 14], [12, 14]]) {
    g.set(rx, ry, 10, MAT_GLOW_CRYSTAL, UDK_PALETTE.magnetiteSilver);
  }
  g.box(7, 8, 10, 10, 11, 11, MAT_GLOW_CRYSTAL, UDK_PALETTE.agedBronze);
  g.box(8, 13, 10, 9, 15, 11, MAT_GLOW_CRYSTAL, UDK_PALETTE.crimsonRuneLamp);
  g.box(8, 17, 7, 9, 18, 9, MAT_GLOW_CRYSTAL, UDK_PALETTE.glowLanternAmber);
  return g;
}

function sculptNaturalChasmArch() {
  const g = new UnderdarkVoxelGrid(26, 18, 16, 0.14);
  // Twin chasm abutments grounded at y = 0 bridged by a rugged natural karst arch & low parapet walls
  g.box(1, 0, 3, 7, 10, 12, MAT_ROCK, UDK_PALETTE.basaltDeep);
  g.box(18, 0, 3, 24, 10, 12, MAT_ROCK, UDK_PALETTE.basaltDeep);
  g.box(2, 3, 4, 8, 12, 11, MAT_ROCK, UDK_PALETTE.limestoneDark);
  g.box(17, 3, 4, 23, 12, 11, MAT_ROCK, UDK_PALETTE.limestoneDark);
  // Arch span (`x = 6..19, y = 10..14`) + walkable deck & low stone parapets (`y = 15`)
  g.box(6, 10, 4, 19, 13, 11, MAT_ROCK, UDK_PALETTE.slateWet);
  g.box(3, 13, 4, 22, 14, 11, MAT_ROCK, UDK_PALETTE.limestoneWarm);
  g.box(4, 15, 4, 21, 15, 4, MAT_ROCK, UDK_PALETTE.calciteCream);
  g.box(4, 15, 11, 21, 15, 11, MAT_ROCK, UDK_PALETTE.calciteCream);
  // Subterranean river rushing beneath abutments + blue-moss patches & trail crystal markers
  g.box(7, 0, 4, 18, 1, 11, MAT_GLOW_CRYSTAL, UDK_PALETTE.darkRiverDeep);
  g.box(9, 1, 6, 16, 1, 9, MAT_GLOW_CRYSTAL, UDK_PALETTE.darkRiverRipple);
  g.box(8, 14, 5, 12, 14, 6, MAT_GLOW_CRYSTAL, UDK_PALETTE.glowAzureMoss);
  g.set(12, 16, 4, MAT_GLOW_CRYSTAL, UDK_PALETTE.glowCyanBright);
  g.set(13, 16, 11, MAT_GLOW_CRYSTAL, UDK_PALETTE.glowAquaMint);
  g.set(5, 14, 8, MAT_ROCK, UDK_PALETTE.shaleGrey);
  return g;
}

function sculptEddyCobbleShoal() {
  const g = new UnderdarkVoxelGrid(24, 10, 22, 0.11);
  // Curved dark-river cobble point-bar with swirling whitewater foam, phosphor algae & washed crystal gravel
  g.octagonalLayer(12, 11, 0, 1, 10, 9, 0, MAT_ROCK, UDK_PALETTE.basaltDeep);
  g.box(3, 1, 4, 13, 3, 15, MAT_ROCK, UDK_PALETTE.slateWet);
  g.box(5, 3, 6, 11, 4, 13, MAT_ROCK, UDK_PALETTE.shaleGrey);
  g.box(7, 4, 8, 9, 5, 11, MAT_ROCK, UDK_PALETTE.limestoneWarm);
  // Swirling eddy pool around outer bend (`x = 12..20, z = 5..18`)
  g.box(12, 1, 5, 20, 2, 18, MAT_GLOW_CRYSTAL, UDK_PALETTE.darkRiverDeep);
  g.box(14, 2, 7, 19, 2, 16, MAT_GLOW_CRYSTAL, UDK_PALETTE.darkRiverRipple);
  g.box(15, 2, 10, 17, 3, 13, MAT_GLOW_CRYSTAL, UDK_PALETTE.gypsumFrost);
  g.box(12, 2, 14, 14, 3, 16, MAT_GLOW_CRYSTAL, UDK_PALETTE.glowEmeraldSpore);
  // Washed crystal pebbles scattered across the cobble bar
  g.set(6, 4, 7, MAT_GLOW_CRYSTAL, UDK_PALETTE.amethystLight);
  g.set(10, 4, 12, MAT_GLOW_CRYSTAL, UDK_PALETTE.glowCyanBright);
  g.set(8, 5, 9, MAT_GLOW_CRYSTAL, UDK_PALETTE.amberResinBright);
  g.set(4, 3, 10, MAT_ROCK, UDK_PALETTE.calciteCream);
  return g;
}

function sculptVentColdFount() {
  const g = new UnderdarkVoxelGrid(20, 14, 20, 0.09);
  g.sculptCavernBedrock(10, 10, 8, 8, UDK_PALETTE.glowAzureMoss, UDK_PALETTE.darkRiverDeep);
  // Dry-laid rubble basin enclosing a bubbling cold-draft subterranean spring & oxygen-loving cyan mushrooms
  g.octagonalLayer(10, 10, 3, 6, 6, 6, 2, MAT_ROCK, UDK_PALETTE.limestoneDark);
  g.octagonalLayer(10, 10, 7, 7, 6, 6, 2, MAT_ROCK, UDK_PALETTE.limestoneWarm);
  g.octagonalLayer(10, 10, 3, 6, 4, 4, 0, MAT_GLOW_CRYSTAL, UDK_PALETTE.fluoriteTeal);
  g.box(9, 6, 9, 11, 9, 11, MAT_GLOW_CRYSTAL, UDK_PALETTE.glowCyanBright);
  g.box(10, 9, 10, 10, 11, 10, MAT_GLOW_CRYSTAL, UDK_PALETTE.moonWhiteCrystal);
  // Bright cyan & gold mini-mushrooms thriving around the oxygenated spring rim
  g.box(4, 7, 10, 4, 9, 10, MAT_ROCK, UDK_PALETTE.stemIvory);
  g.box(3, 9, 9, 5, 9, 11, MAT_GLOW_CRYSTAL, UDK_PALETTE.glowAquaMint);
  g.box(15, 7, 10, 15, 8, 10, MAT_ROCK, UDK_PALETTE.calciteCream);
  g.box(14, 8, 9, 16, 8, 11, MAT_GLOW_CRYSTAL, UDK_PALETTE.glowGoldVein);
  return g;
}

function sculptGlowstoneWaystele() {
  const g = new UnderdarkVoxelGrid(18, 24, 16, 0.09);
  g.sculptCavernBedrock(9, 8, 7, 6, UDK_PALETTE.glowEmeraldSpore, UDK_PALETTE.darkRiverDeep);
  // Chamfered black-basalt milestone stele inlaid with cyan-white luminescent mineral distance runes
  g.box(4, 3, 5, 13, 5, 11, MAT_ROCK, UDK_PALETTE.limestoneDark);
  g.box(5, 5, 6, 12, 20, 10, MAT_ROCK, UDK_PALETTE.magnetiteBlack);
  g.box(6, 20, 6, 11, 22, 10, MAT_ROCK, UDK_PALETTE.magnetiteSilver);
  // Glowing cyan-white & gold distance rune bars inlaid on front & back stele faces
  g.box(7, 15, 10, 10, 16, 10, MAT_GLOW_CRYSTAL, UDK_PALETTE.moonWhiteCrystal);
  g.box(8, 9, 10, 9, 15, 10, MAT_GLOW_CRYSTAL, UDK_PALETTE.glowCyanBright);
  g.box(7, 11, 10, 10, 12, 10, MAT_GLOW_CRYSTAL, UDK_PALETTE.glowAquaMint);
  g.set(8, 18, 10, MAT_GLOW_CRYSTAL, UDK_PALETTE.glowGoldVein);
  g.box(4, 5, 8, 5, 7, 10, MAT_ROCK, UDK_PALETTE.calciteCream);
  return g;
}

function sculptCliffPlankCatwalk() {
  const g = new UnderdarkVoxelGrid(24, 20, 18, 0.11);
  // Steep cavern rock cliff face (`z = 2..7, y = 0..19`) + river foot (`z = 8..16, y = 0..2`)
  g.box(2, 0, 2, 21, 19, 7, MAT_ROCK, UDK_PALETTE.limestoneDark);
  g.box(3, 0, 7, 20, 2, 16, MAT_ROCK, UDK_PALETTE.basaltDeep);
  g.box(4, 1, 9, 19, 2, 15, MAT_GLOW_CRYSTAL, UDK_PALETTE.darkRiverDeep);
  g.box(6, 2, 11, 17, 2, 14, MAT_GLOW_CRYSTAL, UDK_PALETTE.darkRiverRipple);
  // Cantilevered hardwood beams socketed into rock wall at `y = 9..10` + plank deck & chain railing
  for (const bx of [4, 9, 14, 19]) {
    g.box(bx, 8, 6, bx + 1, 10, 14, MAT_ROCK, UDK_PALETTE.fungalTimber);
    g.box(bx, 10, 13, bx, 14, 14, MAT_ROCK, UDK_PALETTE.duergarCastIron);
  }
  g.box(3, 10, 7, 20, 11, 13, MAT_ROCK, UDK_PALETTE.fungalPlank);
  g.box(4, 13, 13, 19, 13, 14, MAT_GLOW_CRYSTAL, UDK_PALETTE.magnetiteSilver);
  // Cliffside glowing cyan moss & bronze lantern hanging on end post
  g.box(6, 14, 7, 11, 16, 8, MAT_GLOW_CRYSTAL, UDK_PALETTE.glowAzureMoss);
  g.set(4, 15, 14, MAT_GLOW_CRYSTAL, UDK_PALETTE.glowLanternAmber);
  g.set(19, 15, 14, MAT_GLOW_CRYSTAL, UDK_PALETTE.glowCyanBright);
  g.set(15, 5, 8, MAT_ROCK, UDK_PALETTE.calciteCream);
  return g;
}

function sculptMirrorStillPool() {
  const g = new UnderdarkVoxelGrid(24, 14, 24, 0.10);
  // Ink-grey stalagmite enclosure cradling a windless obsidian-mirror subterranean pool reflecting crystals & shrooms
  g.octagonalLayer(12, 12, 0, 2, 10, 10, 0, MAT_ROCK, UDK_PALETTE.basaltDeep);
  g.octagonalLayer(12, 12, 2, 4, 10, 10, 2, MAT_ROCK, UDK_PALETTE.slateWet);
  g.octagonalLayer(12, 12, 2, 3, 8, 8, 0, MAT_GLOW_CRYSTAL, UDK_PALETTE.magnetiteBlack);
  g.octagonalLayer(12, 12, 3, 3, 6, 6, 0, MAT_GLOW_CRYSTAL, UDK_PALETTE.darkRiverDeep);
  // Surrounding stalagmite pillars, violet crystal clusters & cyan nightcaps mirrored along shore
  g.box(4, 4, 6, 6, 11, 8, MAT_ROCK, UDK_PALETTE.limestoneDark);
  g.box(5, 11, 7, 5, 13, 7, MAT_ROCK, UDK_PALETTE.calciteCream);
  g.box(17, 4, 7, 19, 9, 9, MAT_GLOW_CRYSTAL, UDK_PALETTE.amethystDeep);
  g.box(18, 9, 8, 18, 12, 8, MAT_GLOW_CRYSTAL, UDK_PALETTE.glowVioletBright);
  g.box(7, 4, 18, 8, 7, 19, MAT_ROCK, UDK_PALETTE.stemIvory);
  g.box(6, 7, 17, 9, 8, 20, MAT_GLOW_CRYSTAL, UDK_PALETTE.glowCyanBright);
  // Subtle star-like crystal reflection pixels on the glassy water surface (`y = 3`)
  g.set(15, 3, 9, MAT_GLOW_CRYSTAL, UDK_PALETTE.amethystLight);
  g.set(9, 3, 15, MAT_GLOW_CRYSTAL, UDK_PALETTE.glowAquaMint);
  g.set(12, 3, 12, MAT_GLOW_CRYSTAL, UDK_PALETTE.moonWhiteCrystal);
  return g;
}

// ============================================================================
// Exported 20 Specs (Groups 2 & 3)
// ============================================================================

export const CRYSTALS_AND_CROSSINGS_SPECS = [
  // Group 2: 10 Karst Stalactites & Subterranean Crystal Clusters (`SubterraneanStratumBiomeBase`)
  {
    id: 'c10_udk_karst_calcite_drapery',
    name: '层叠碳酸钟乳',
    nameEn: 'Folded Calcite Flowstone Drapery',
    lore: '富含碳酸钙的岩顶裂隙渗水经千年沉积出的折褶钟乳石帘，表面湿润泛着象牙与浅褐条带光泽，尖端水珠欲滴。',
    baseClass: 'SubterraneanStratumBiomeBase',
    stratumIndex: 2,
    rarityTier: 1,
    familyId: 'fam_c10_udk_calcite_drapery',
    voxelSizeMeters: 0.10,
    boundsHalfW: 1.10,
    boundsHalfD: 0.90,
    boundsHeight: 2.40,
    declaredPrimitives: 78,
    declaredVertices: 3200,
    tags: ['subterranean', 'c10_underdark', 'karst_formation', 'calcite_drapery', 'stalactite'],
    sculptFn: sculptCalciteDrapery,
  },
  {
    id: 'c10_udk_karst_stalagmite_pillar',
    name: '粗壮石笋迎台',
    nameEn: 'Terraced Karst Stalagmite Pillar',
    lore: '溶洞大厅底部拔地而起的层状黄白巨型石笋台，腰部积聚一圈圈翠绿矿水浅洼，在荧光映照下温润如雕玉。',
    baseClass: 'SubterraneanStratumBiomeBase',
    stratumIndex: 2,
    rarityTier: 2,
    familyId: 'fam_c10_udk_stalagmite_pillar',
    voxelSizeMeters: 0.11,
    boundsHalfW: 1.10,
    boundsHalfD: 1.10,
    boundsHeight: 2.64,
    declaredPrimitives: 76,
    declaredVertices: 3100,
    tags: ['subterranean', 'c10_underdark', 'karst_formation', 'stalagmite', 'mineral_pool'],
    sculptFn: sculptStalagmitePillar,
  },
  {
    id: 'c10_udk_cryst_amethyst_slant_cluster',
    name: '紫晶斜生晶簇',
    nameEn: 'Slanted Amethyst Geode Spire Cluster',
    lore: '自黑灰母岩裂口斜向迸出的六棱紫晶粗柱群，晶尖由浓紫渐变为清透淡紫切面，内蕴细微星点折光。',
    baseClass: 'SubterraneanStratumBiomeBase',
    stratumIndex: 5,
    rarityTier: 3,
    familyId: 'fam_c10_udk_amethyst_cluster',
    voxelSizeMeters: 0.09,
    boundsHalfW: 0.99,
    boundsHalfD: 0.90,
    boundsHeight: 1.98,
    declaredPrimitives: 84,
    declaredVertices: 3500,
    tags: ['subterranean', 'c10_underdark', 'crystal_cavern', 'amethyst_cluster', 'prism_spires'],
    sculptFn: sculptAmethystSlantCluster,
  },
  {
    id: 'c10_udk_cryst_fluorite_hex_prism',
    name: '翠萤石六方柱',
    nameEn: 'Emerald Fluorite Hexagonal Prisms',
    lore: '成簇挺立的半透明翠绿与湖蓝双色萤石方柱，棱角平直如刀削，幽暗环境下自带柔和冷翠余晖，敲击声若编钟。',
    baseClass: 'SubterraneanStratumBiomeBase',
    stratumIndex: 5,
    rarityTier: 2,
    familyId: 'fam_c10_udk_fluorite_prisms',
    voxelSizeMeters: 0.09,
    boundsHalfW: 0.90,
    boundsHalfD: 0.90,
    boundsHeight: 1.98,
    declaredPrimitives: 78,
    declaredVertices: 3200,
    tags: ['subterranean', 'c10_underdark', 'crystal_cavern', 'emerald_fluorite', 'hex_prism'],
    sculptFn: sculptFluoriteHexPrism,
  },
  {
    id: 'c10_udk_cryst_gypsum_blossom_wall',
    name: '石膏雪花晶壁',
    nameEn: 'Frost-White Gypsum Rosette Wall',
    lore: '幽暗溶洞干燥侧壁凝结出的放射状洁白石膏晶花簇，花瓣棱面纤薄剔透且覆有霜银微芒，恰似岩壁盛开冰花。',
    baseClass: 'SubterraneanStratumBiomeBase',
    stratumIndex: 5,
    rarityTier: 2,
    familyId: 'fam_c10_udk_gypsum_blossom',
    voxelSizeMeters: 0.09,
    boundsHalfW: 0.90,
    boundsHalfD: 0.72,
    boundsHeight: 1.80,
    declaredPrimitives: 76,
    declaredVertices: 3100,
    tags: ['subterranean', 'c10_underdark', 'crystal_cavern', 'gypsum_flower', 'cavern_wall'],
    sculptFn: sculptGypsumBlossomWall,
  },
  {
    id: 'c10_udk_karst_travertine_terrace_pool',
    name: '钙华梯田水池',
    nameEn: 'Subterranean Travertine Terrace Pools',
    lore: '矿泉漫流筑起的米白与浅金阶梯状钙华小池群，每级池水皆澄澈呈现松石碧色，池沿沉积细密珊瑚纹边石坝。',
    baseClass: 'SubterraneanStratumBiomeBase',
    stratumIndex: 2,
    rarityTier: 3,
    familyId: 'fam_c10_udk_travertine_terrace',
    voxelSizeMeters: 0.10,
    boundsHalfW: 1.20,
    boundsHalfD: 1.10,
    boundsHeight: 1.40,
    declaredPrimitives: 82,
    declaredVertices: 3400,
    tags: ['subterranean', 'c10_underdark', 'karst_formation', 'travertine_pools', 'turquoise_water'],
    sculptFn: sculptTravertineTerracePool,
  },
  {
    id: 'c10_udk_cryst_magnetite_dark_spire',
    name: '磁铁黑亮岩柱',
    nameEn: 'Lustrous Magnetite Basalt Spire',
    lore: '富含天然磁铁矿的乌黑多棱玄武岩柱，断口闪烁冷冽铅银金属光泽并吸附细碎铁砂，靠近时罗盘指针随之偏转。',
    baseClass: 'SubterraneanStratumBiomeBase',
    stratumIndex: 5,
    rarityTier: 2,
    familyId: 'fam_c10_udk_magnetite_spire',
    voxelSizeMeters: 0.10,
    boundsHalfW: 1.00,
    boundsHalfD: 1.00,
    boundsHeight: 2.40,
    declaredPrimitives: 76,
    declaredVertices: 3100,
    tags: ['subterranean', 'c10_underdark', 'crystal_cavern', 'magnetite_ore', 'basalt_spire'],
    sculptFn: sculptMagnetiteDarkSpire,
  },
  {
    id: 'c10_udk_cryst_moonwhite_radial_spray',
    name: '月白晶放射簇',
    nameEn: 'Moon-White Radial Quartz Spray',
    lore: '以暗褐燧石为基座向四周呈扇面刺出的修长月白水晶柱，通体洁净半透并泛冰蓝冷晕，可照亮整座狭窄洞室。',
    baseClass: 'SubterraneanStratumBiomeBase',
    stratumIndex: 5,
    rarityTier: 3,
    familyId: 'fam_c10_udk_moonwhite_spray',
    voxelSizeMeters: 0.09,
    boundsHalfW: 0.99,
    boundsHalfD: 0.99,
    boundsHeight: 1.98,
    declaredPrimitives: 84,
    declaredVertices: 3500,
    tags: ['subterranean', 'c10_underdark', 'crystal_cavern', 'moonwhite_quartz', 'radial_spray'],
    sculptFn: sculptMoonwhiteRadialSpray,
  },
  {
    id: 'c10_udk_cryst_amber_resin_outcrop',
    name: '琥珀封脂岩块',
    nameEn: 'Fossil-Amber Seam Shale Outcrop',
    lore: '远古地层挤压形成的页岩夹层中裸露出大块蜜金透亮琥珀矿核，破损切面流淌橘红折光，内封古老蕨叶残影。',
    baseClass: 'SubterraneanStratumBiomeBase',
    stratumIndex: 3,
    rarityTier: 3,
    familyId: 'fam_c10_udk_amber_outcrop',
    voxelSizeMeters: 0.09,
    boundsHalfW: 0.90,
    boundsHalfD: 0.90,
    boundsHeight: 1.62,
    declaredPrimitives: 74,
    declaredVertices: 2900,
    tags: ['subterranean', 'c10_underdark', 'crystal_cavern', 'fossil_amber', 'shale_seam'],
    sculptFn: sculptAmberResinOutcrop,
  },
  {
    id: 'c10_udk_karst_echo_lotus_basin',
    name: '滴水石莲音盆',
    nameEn: 'Echo-Drip Calcite Lotus Basin',
    lore: '钟乳滴水长年冲刷凝成的莲瓣边沿浅石盆，盆心蓄满幽绿冷泉，每逢顶壁水珠坠落便在空旷深窟荡开清脆回响。',
    baseClass: 'SubterraneanStratumBiomeBase',
    stratumIndex: 2,
    rarityTier: 2,
    familyId: 'fam_c10_udk_echo_lotus_basin',
    voxelSizeMeters: 0.09,
    boundsHalfW: 0.99,
    boundsHalfD: 0.99,
    boundsHeight: 1.26,
    declaredPrimitives: 78,
    declaredVertices: 3100,
    tags: ['subterranean', 'c10_underdark', 'karst_formation', 'lotus_basin', 'echo_pool'],
    sculptFn: sculptEchoLotusBasin,
  },

  // Group 3: 10 Underground River Ferry Crossings & Cavern Ruins (`SubterraneanSparseEnclaveBase`)
  {
    id: 'c10_udk_ruin_bluestone_ferry_steps',
    name: '暗河青石渡阶',
    nameEn: 'Dark-River Bluestone Ferry Steps',
    lore: '伸入地下黑亮暗河水面的凿纹青石台阶，水线附近覆满莹绿湿苔并嵌有防滑铜条，方便平底渡船靠岸装卸矿篓。',
    baseClass: 'SubterraneanSparseEnclaveBase',
    subterraneanFactionId: 'shadow_caravan_free_delvers',
    causalInfrastructureType: 'underground_river_wharf',
    targetStratumIndices: [2, 3, 4],
    rarityTier: 2,
    familyId: 'fam_c10_udk_bluestone_ferry',
    voxelSizeMeters: 0.12,
    boundsHalfW: 1.32,
    boundsHalfD: 1.32,
    boundsHeight: 1.68,
    declaredPrimitives: 82,
    declaredVertices: 3400,
    tags: ['subterranean', 'c10_underdark', 'underground_river', 'ferry_wharf', 'bluestone_steps'],
    sculptFn: sculptBluestoneFerrySteps,
  },
  {
    id: 'c10_udk_ruin_dugout_mooring_post',
    name: '地底系船木桩',
    nameEn: 'Iron-Banded Fungal-Timber Mooring Post',
    lore: '以耐腐铁化巨蕈硬木削成并打入河滩礁岩的粗壮系船桩，桩顶箍有防裂熟铁箍与浸油麻缆，旁停半截窄身独木舟。',
    baseClass: 'SubterraneanSparseEnclaveBase',
    subterraneanFactionId: 'sporelight_myconid_commune',
    causalInfrastructureType: 'underground_river_wharf',
    targetStratumIndices: [2, 4],
    rarityTier: 1,
    familyId: 'fam_c10_udk_mooring_post',
    voxelSizeMeters: 0.10,
    boundsHalfW: 1.10,
    boundsHalfD: 1.00,
    boundsHeight: 1.80,
    declaredPrimitives: 76,
    declaredVertices: 3000,
    tags: ['subterranean', 'c10_underdark', 'underground_river', 'mooring_post', 'dugout_skiff'],
    sculptFn: sculptDugoutMooringPost,
  },
  {
    id: 'c10_udk_ruin_drow_wrought_waylamp',
    name: '卓尔铁引路灯',
    nameEn: 'Drow Wrought-Iron Crystal Waylamp',
    lore: '纤细扭纹乌铁锻出的高脚蛛网镂空路灯柱，灯笼内悬一枚恒亮紫青冷晶石，常立于下界深窟岔道指引商旅方向。',
    baseClass: 'SubterraneanSparseEnclaveBase',
    subterraneanFactionId: 'shadow_caravan_free_delvers',
    causalInfrastructureType: 'karst_cistern_crossing',
    targetStratumIndices: [3, 4, 5],
    rarityTier: 2,
    familyId: 'fam_c10_udk_drow_waylamp',
    voxelSizeMeters: 0.09,
    boundsHalfW: 0.81,
    boundsHalfD: 0.81,
    boundsHeight: 2.34,
    declaredPrimitives: 74,
    declaredVertices: 2900,
    tags: ['subterranean', 'c10_underdark', 'drow_craft', 'waylamp', 'crystal_lantern'],
    sculptFn: sculptDrowWroughtWaylamp,
  },
  {
    id: 'c10_udk_ruin_duergar_riveted_marker',
    name: '灰矮铆钉矿标',
    nameEn: 'Duergar Riveted Cast-Iron Mine Marker',
    lore: '灰矮人工匠以厚重铸铁板铆合在花岗岩座上的方形矿脉界碑，正面嵌有黄铜坑道编号牌与红晶警示小灯，坚固无比。',
    baseClass: 'SubterraneanSparseEnclaveBase',
    subterraneanFactionId: 'deep_forge_dwarven_guild',
    causalInfrastructureType: 'geothermal_mine_rail',
    targetStratumIndices: [4, 5, 6],
    rarityTier: 2,
    familyId: 'fam_c10_udk_duergar_marker',
    voxelSizeMeters: 0.09,
    boundsHalfW: 0.81,
    boundsHalfD: 0.72,
    boundsHeight: 1.80,
    declaredPrimitives: 72,
    declaredVertices: 2800,
    tags: ['subterranean', 'c10_underdark', 'duergar_forge', 'mine_marker', 'riveted_iron'],
    sculptFn: sculptDuergarRivetedMarker,
  },
  {
    id: 'c10_udk_ruin_natural_chasm_arch',
    name: '跨渊天然石拱',
    nameEn: 'Chasm-Spanning Natural Karst Archway',
    lore: '地下急流掏空下部软岩后留存的粗犷灰岩天生石拱桥，拱背长满点点微光蓝苔，两侧垒有矮石护栏供旅队通行。',
    baseClass: 'SubterraneanSparseEnclaveBase',
    subterraneanFactionId: 'sunken_crown_remnant_wardens',
    causalInfrastructureType: 'karst_cistern_crossing',
    targetStratumIndices: [2, 3, 5],
    rarityTier: 3,
    familyId: 'fam_c10_udk_chasm_arch',
    voxelSizeMeters: 0.14,
    boundsHalfW: 1.82,
    boundsHalfD: 1.12,
    boundsHeight: 2.52,
    declaredPrimitives: 88,
    declaredVertices: 3600,
    tags: ['subterranean', 'c10_underdark', 'underground_river', 'natural_arch', 'chasm_bridge'],
    sculptFn: sculptNaturalChasmArch,
  },
  {
    id: 'c10_udk_ruin_eddy_cobble_shoal',
    name: '暗流漩涡卵滩',
    nameEn: 'Swirling Eddy Cobble Shoal',
    lore: '暗河转弯处冲积出的黑灰圆润鹅卵石浅滩，外侧深水回流卷起细白水沫与荧光浮藻，滩头散落冲刷磨光的碎晶砾。',
    baseClass: 'SubterraneanSparseEnclaveBase',
    subterraneanFactionId: 'sporelight_myconid_commune',
    causalInfrastructureType: 'underground_river_wharf',
    targetStratumIndices: [2, 3],
    rarityTier: 1,
    familyId: 'fam_c10_udk_eddy_shoal',
    voxelSizeMeters: 0.11,
    boundsHalfW: 1.32,
    boundsHalfD: 1.21,
    boundsHeight: 1.10,
    declaredPrimitives: 72,
    declaredVertices: 2800,
    tags: ['subterranean', 'c10_underdark', 'underground_river', 'cobble_shoal', 'eddy_current'],
    sculptFn: sculptEddyCobbleShoal,
  },
  {
    id: 'c10_udk_ruin_vent_cold_fount',
    name: '深窟冷泉风口',
    nameEn: 'Deep-Cavern Draft Cold Fount',
    lore: '连通上层裂隙的圈砌乱石冷泉涌口，清冽泉水咕嘟翻涌并携来微弱新鲜冷风，泉眼四周簇拥着喜氧的亮青小蘑菇。',
    baseClass: 'SubterraneanSparseEnclaveBase',
    subterraneanFactionId: 'sunken_crown_remnant_wardens',
    causalInfrastructureType: 'karst_cistern_crossing',
    targetStratumIndices: [2, 3, 4],
    rarityTier: 2,
    familyId: 'fam_c10_udk_cold_fount',
    voxelSizeMeters: 0.09,
    boundsHalfW: 0.90,
    boundsHalfD: 0.90,
    boundsHeight: 1.26,
    declaredPrimitives: 74,
    declaredVertices: 2900,
    tags: ['subterranean', 'c10_underdark', 'karst_cistern', 'cold_fount', 'fresh_draft'],
    sculptFn: sculptVentColdFount,
  },
  {
    id: 'c10_udk_ruin_glowstone_waystele',
    name: '荧光镶嵌路碑',
    nameEn: 'Glowstone-Inlaid Basalt Milestone',
    lore: '竖立在菌林古道旁的切角黑玄武岩方碑，碑身凹槽内嵌青白荧光矿条拼出渡口里程符号，百步之外亦清晰可辨。',
    baseClass: 'SubterraneanSparseEnclaveBase',
    subterraneanFactionId: 'sunken_crown_remnant_wardens',
    causalInfrastructureType: 'karst_cistern_crossing',
    targetStratumIndices: [3, 4],
    rarityTier: 1,
    familyId: 'fam_c10_udk_glowstone_stele',
    voxelSizeMeters: 0.09,
    boundsHalfW: 0.81,
    boundsHalfD: 0.72,
    boundsHeight: 2.16,
    declaredPrimitives: 70,
    declaredVertices: 2700,
    tags: ['subterranean', 'c10_underdark', 'wayfinding_stele', 'glowstone_inlay', 'cavern_trail'],
    sculptFn: sculptGlowstoneWaystele,
  },
  {
    id: 'c10_udk_ruin_cliff_plank_catwalk',
    name: '岩壁凿刻栈道',
    nameEn: 'Cliff-Socketed Hardwood Catwalk',
    lore: '贴着陡峭溶洞岩壁凿出石槽并插横梁铺就的硬木悬挑栈道，外侧立有铁链木桩护栏，下方岩脚暗河水声潺潺。',
    baseClass: 'SubterraneanSparseEnclaveBase',
    subterraneanFactionId: 'deep_forge_dwarven_guild',
    causalInfrastructureType: 'geothermal_mine_rail',
    targetStratumIndices: [2, 3, 4],
    rarityTier: 2,
    familyId: 'fam_c10_udk_cliff_catwalk',
    voxelSizeMeters: 0.11,
    boundsHalfW: 1.32,
    boundsHalfD: 0.99,
    boundsHeight: 2.20,
    declaredPrimitives: 86,
    declaredVertices: 3500,
    tags: ['subterranean', 'c10_underdark', 'underground_river', 'cliff_catwalk', 'plank_walkway'],
    sculptFn: sculptCliffPlankCatwalk,
  },
  {
    id: 'c10_udk_ruin_mirror_still_pool',
    name: '地下静水镜潭',
    nameEn: 'Windless Obsidian-Mirror Cavern Pool',
    lore: '四壁墨灰钟乳围拢的无风地下深水静潭，水面平整漆黑如打磨墨玉，倒映潭边点点紫青晶簇与微光夜蕈毫发不乱。',
    baseClass: 'SubterraneanSparseEnclaveBase',
    subterraneanFactionId: 'sporelight_myconid_commune',
    causalInfrastructureType: 'karst_cistern_crossing',
    targetStratumIndices: [3, 4, 5],
    rarityTier: 3,
    familyId: 'fam_c10_udk_mirror_pool',
    voxelSizeMeters: 0.10,
    boundsHalfW: 1.20,
    boundsHalfD: 1.20,
    boundsHeight: 1.40,
    declaredPrimitives: 80,
    declaredVertices: 3300,
    tags: ['subterranean', 'c10_underdark', 'underground_river', 'mirror_pool', 'still_water'],
    sculptFn: sculptMirrorStillPool,
  },
];
