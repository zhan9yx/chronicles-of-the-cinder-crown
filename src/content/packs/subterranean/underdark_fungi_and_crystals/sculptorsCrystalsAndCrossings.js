/**
 * @file src/content/packs/subterranean/underdark_fungi_and_crystals/sculptorsCrystalsAndCrossings.js
 * V2 sculpted 3D voxel sculptors & specifications for:
 *   - Group 2 (10 items): Karst Stalactites & Subterranean Crystal Clusters (`SubterraneanStratumBiomeBase`)
 *   - Group 3 (10 items): Underground River Ferry Crossings & Cavern Ruins (`SubterraneanSparseEnclaveBase`)
 *
 * Refined to 0.028-0.034m voxel precision with tapered stalactite/stalagmite spires,
 * slanted 6-sided faceted crystal clusters, darkriver ferry steps, and 26-neighbor Baked Vertex AO.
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
  const g = new UnderdarkVoxelGrid(46, 56, 38, 0.032);
  g.sculptCavernBedrock(23, 19, 18, 14, UDK_PALETTE.glowAquaMint, UDK_PALETTE.darkRiverDeep);
  // Cavern cliff wall + overhanging flowstone ceiling (`y = 4..50`) with 5 tapered calcite drapery curtains
  g.box(9, 4, 8, 37, 50, 14, MAT_ROCK, UDK_PALETTE.limestoneDark);
  g.octagonalLayer(23, 18, 45, 50, 15, 10, 0, MAT_ROCK, UDK_PALETTE.limestoneWarm);
  const folds = [
    [13, 24, UDK_PALETTE.calciteIvory, UDK_PALETTE.moonWhiteCrystal],
    [18, 30, UDK_PALETTE.calciteCream, UDK_PALETTE.glowCyanBright],
    [23, 26, UDK_PALETTE.travertineGold, UDK_PALETTE.glowAquaMint],
    [28, 32, UDK_PALETTE.calciteIvory, UDK_PALETTE.gypsumFrost],
    [33, 22, UDK_PALETTE.calciteCream, UDK_PALETTE.moonWhiteCrystal],
  ];
  for (const [fx, dropLen, bodyC, tipC] of folds) {
    g.sculptTaperedStalk(
      [
        { x: fx, y: 45, z: 18, r: 2.6 },
        { x: fx, y: 45 - Math.floor(dropLen * 0.55), z: 19, r: 1.9 },
        { x: fx, y: 45 - dropLen, z: 19, r: 1.0 },
      ],
      MAT_ROCK,
      UDK_PALETTE.limestoneWarm,
      bodyC,
      UDK_PALETTE.calciteIvory
    );
    g.box(fx, 43 - dropLen, 19, fx, 45 - dropLen, 19, MAT_GLOW_CRYSTAL, tipC);
  }
  return g;
}

function sculptStalagmitePillar() {
  const g = new UnderdarkVoxelGrid(44, 60, 44, 0.034);
  g.sculptCavernBedrock(22, 22, 17, 17, UDK_PALETTE.glowEmeraldSpore, UDK_PALETTE.darkRiverRipple);
  // Massive tapered karst stalagmite column with jade mineral-water rimmed waist pockets
  g.sculptTaperedStalk(
    [
      { x: 22, y: 4, z: 22, r: 11.5 },
      { x: 22, y: 18, z: 22, r: 8.5 },
      { x: 22, y: 34, z: 22, r: 6.2 },
      { x: 22, y: 48, z: 22, r: 4.0 },
      { x: 22, y: 55, z: 22, r: 2.2 },
    ],
    MAT_ROCK,
    UDK_PALETTE.limestoneWarm,
    UDK_PALETTE.travertineGold,
    UDK_PALETTE.calciteIvory
  );
  g.octagonalLayer(15, 22, 16, 18, 4, 4, 0, MAT_GLOW_CRYSTAL, UDK_PALETTE.fluoriteTeal);
  g.octagonalLayer(27, 21, 28, 30, 3, 3, 0, MAT_GLOW_CRYSTAL, UDK_PALETTE.glowAquaMint);
  g.sculptDomeMound(22, 55, 22, 2.4, 2.6, 2.4, MAT_GLOW_CRYSTAL, UDK_PALETTE.calciteIvory, UDK_PALETTE.moonWhiteCrystal);
  return g;
}

function sculptAmethystSlantCluster() {
  const g = new UnderdarkVoxelGrid(46, 54, 44, 0.032);
  g.sculptCavernBedrock(23, 22, 18, 17, UDK_PALETTE.glowAzureMoss, UDK_PALETTE.darkRiverDeep);
  g.sculptDomeMound(23, 8, 22, 11, 5, 10, MAT_ROCK, UDK_PALETTE.magnetiteBlack, UDK_PALETTE.limestoneDark);
  // Six slanted 6-sided faceted amethyst crystal spires radiating from dark geode matrix
  const spires = [
    [23, 22, 7, 49, 4.4, 0, 0, UDK_PALETTE.amethystDeep, UDK_PALETTE.amethystLight, UDK_PALETTE.glowVioletBright],
    [19, 21, 7, 40, 3.2, -9, -5, UDK_PALETTE.capVioletDark, UDK_PALETTE.amethystDeep, UDK_PALETTE.amethystLight],
    [27, 21, 7, 43, 3.4, 10, -4, UDK_PALETTE.amethystDeep, UDK_PALETTE.glowVioletBright, UDK_PALETTE.glowMagentaPink],
    [20, 25, 7, 35, 3.0, -8, 9, UDK_PALETTE.capVioletMid, UDK_PALETTE.amethystLight, UDK_PALETTE.moonWhiteCrystal],
    [26, 25, 7, 33, 2.8, 8, 8, UDK_PALETTE.amethystDeep, UDK_PALETTE.amethystLight, UDK_PALETTE.gypsumFrost],
    [23, 18, 7, 31, 2.6, 0, -9, UDK_PALETTE.capVioletDark, UDK_PALETTE.glowVioletBright, UDK_PALETTE.moonWhiteCrystal],
  ];
  for (const [cx, cz, y0, y1, r, tx, tz, c0, c1, c2] of spires) {
    g.sculptHexCrystalPrism(cx, cz, y0, y1, r, tx, tz, MAT_GLOW_CRYSTAL, c0, c1, c2);
  }
  return g;
}

function sculptFluoriteHexPrism() {
  const g = new UnderdarkVoxelGrid(44, 54, 44, 0.032);
  g.sculptCavernBedrock(22, 22, 17, 17, UDK_PALETTE.glowVioletBright, UDK_PALETTE.darkRiverDeep);
  g.sculptDomeMound(22, 7, 22, 11, 4.5, 10, MAT_ROCK, UDK_PALETTE.limestoneDark, UDK_PALETTE.limestoneWarm);
  // Cluster of 6 straight-cleaved emerald & lake-teal hexagonal fluorite columns
  const prisms = [
    [22, 21, 7, 48, 4.6, UDK_PALETTE.fluoriteGreen, UDK_PALETTE.glowEmeraldSpore, UDK_PALETTE.glowAquaMint],
    [14, 20, 7, 36, 3.6, UDK_PALETTE.fluoriteTeal, UDK_PALETTE.glowCyanBright, UDK_PALETTE.glowAquaMint],
    [30, 22, 7, 34, 3.6, UDK_PALETTE.fluoriteGreen, UDK_PALETTE.glowAquaMint, UDK_PALETTE.moonWhiteCrystal],
    [18, 28, 7, 27, 3.2, UDK_PALETTE.glowCyanDeep, UDK_PALETTE.fluoriteTeal, UDK_PALETTE.glowCyanBright],
    [27, 28, 7, 23, 3.0, UDK_PALETTE.fluoriteGreen, UDK_PALETTE.glowEmeraldSpore, UDK_PALETTE.gypsumFrost],
    [22, 14, 7, 29, 3.2, UDK_PALETTE.fluoriteTeal, UDK_PALETTE.glowAquaMint, UDK_PALETTE.moonWhiteCrystal],
  ];
  for (const [cx, cz, y0, y1, r, c0, c1, c2] of prisms) {
    g.sculptHexCrystalPrism(cx, cz, y0, y1, r, 0, 0, MAT_GLOW_CRYSTAL, c0, c1, c2);
  }
  g.sculptDomeMound(19, 10, 31, 3.5, 3.5, 3.0, MAT_ROCK, UDK_PALETTE.calciteCream, UDK_PALETTE.calciteIvory);
  return g;
}

function sculptGypsumBlossomWall() {
  const g = new UnderdarkVoxelGrid(44, 48, 36, 0.032);
  g.sculptCavernBedrock(22, 18, 17, 14, UDK_PALETTE.glowCyanDeep, UDK_PALETTE.darkRiverDeep);
  // Dry dark-limestone cavern wall (`z = 7..14`) blooming with radial frost-white gypsum crystal petals
  g.box(8, 4, 8, 36, 43, 14, MAT_ROCK, UDK_PALETTE.limestoneDark);
  g.box(12, 9, 14, 32, 38, 16, MAT_ROCK, UDK_PALETTE.magnetiteSilver);
  const petals = [
    [22, 24, 16, 22, 38, 25, UDK_PALETTE.calciteIvory, UDK_PALETTE.moonWhiteCrystal],
    [22, 24, 16, 11, 25, 25, UDK_PALETTE.gypsumFrost, UDK_PALETTE.moonWhiteCrystal],
    [22, 24, 16, 33, 25, 25, UDK_PALETTE.gypsumFrost, UDK_PALETTE.glowAquaMint],
    [22, 24, 16, 14, 14, 24, UDK_PALETTE.calciteCream, UDK_PALETTE.glowCyanBright],
    [22, 24, 16, 30, 14, 24, UDK_PALETTE.stemIvory, UDK_PALETTE.gypsumFrost],
    [22, 24, 16, 15, 34, 24, UDK_PALETTE.gypsumFrost, UDK_PALETTE.moonWhiteCrystal],
    [22, 24, 16, 29, 34, 24, UDK_PALETTE.calciteIvory, UDK_PALETTE.glowAquaMint],
  ];
  for (const [x0, y0, z0, x1, y1, z1, cA, cB] of petals) {
    g.sculptTaperedStalk(
      [
        { x: x0, y: y0, z: z0, r: 2.4 },
        { x: (x0 + x1) * 0.5, y: (y0 + y1) * 0.5, z: (z0 + z1) * 0.5, r: 1.8 },
        { x: x1, y: y1, z: z1, r: 1.0 },
      ],
      MAT_GLOW_CRYSTAL,
      cA,
      UDK_PALETTE.gypsumFrost,
      cB
    );
  }
  return g;
}

function sculptTravertineTerracePool() {
  const g = new UnderdarkVoxelGrid(50, 38, 46, 0.032);
  g.sculptCavernBedrock(25, 23, 20, 18, UDK_PALETTE.glowAzureMoss, UDK_PALETTE.darkRiverDeep);
  // Three ascending golden-ivory travertine rimstone dams + calcite source stalagmite (`y up to 34 -> 1.09m`)
  const basins = [
    { cx: 30, cz: 27, y0: 4, y1: 10, rx: 12, rz: 10, rim: UDK_PALETTE.calciteCream, water: UDK_PALETTE.fluoriteTeal },
    { cx: 24, cz: 22, y0: 10, y1: 17, rx: 10, rz: 10, rim: UDK_PALETTE.travertineGold, water: UDK_PALETTE.glowCyanBright },
    { cx: 18, cz: 17, y0: 17, y1: 24, rx: 8, rz: 8, rim: UDK_PALETTE.calciteIvory, water: UDK_PALETTE.glowAquaMint },
  ];
  for (const b of basins) {
    g.octagonalLayer(b.cx, b.cz, b.y0, b.y1, b.rx, b.rz, 0, MAT_ROCK, b.rim);
    g.octagonalLayer(b.cx, b.cz, b.y1, b.y1, Math.max(3, b.rx - 2), Math.max(3, b.rz - 2), 0, MAT_GLOW_CRYSTAL, b.water);
  }
  g.sculptTaperedStalk(
    [{ x: 15, y: 23, z: 15, r: 3.6 }, { x: 15, y: 34, z: 15, r: 1.5 }],
    MAT_GLOW_CRYSTAL,
    UDK_PALETTE.calciteIvory,
    UDK_PALETTE.gypsumFrost,
    UDK_PALETTE.moonWhiteCrystal
  );
  g.dabOnSurface(34, 10, 30, MAT_ROCK, UDK_PALETTE.limestoneWarm);
  return g;
}

function sculptMagnetiteDarkSpire() {
  const g = new UnderdarkVoxelGrid(44, 58, 44, 0.034);
  g.sculptCavernBedrock(22, 22, 17, 17, UDK_PALETTE.glowCyanDeep, UDK_PALETTE.darkRiverDeep);
  // Lustrous pitch-black faceted hexagonal magnetite basalt spire + side cleavage columns
  g.sculptHexCrystalPrism(
    22,
    22,
    4,
    53,
    6.8,
    0,
    0,
    MAT_ROCK,
    UDK_PALETTE.magnetiteBlack,
    UDK_PALETTE.drowWroughtIron,
    UDK_PALETTE.magnetiteSilver
  );
  g.sculptHexCrystalPrism(
    13,
    21,
    4,
    29,
    3.6,
    -2,
    0,
    MAT_ROCK,
    UDK_PALETTE.duergarCastIron,
    UDK_PALETTE.drowWroughtIron,
    UDK_PALETTE.magnetiteSilver
  );
  g.sculptHexCrystalPrism(
    30,
    20,
    4,
    33,
    3.4,
    2,
    0,
    MAT_GLOW_CRYSTAL,
    UDK_PALETTE.agedBronze,
    UDK_PALETTE.magnetiteSilver,
    UDK_PALETTE.gypsumFrost
  );
  g.box(21, 14, 28, 23, 35, 29, MAT_GLOW_CRYSTAL, UDK_PALETTE.glowAzureMoss);
  g.dabOnSurface(22, 54, 22, MAT_GLOW_CRYSTAL, UDK_PALETTE.moonWhiteCrystal);
  return g;
}

function sculptMoonwhiteRadialSpray() {
  const g = new UnderdarkVoxelGrid(46, 54, 46, 0.032);
  g.sculptCavernBedrock(23, 23, 18, 18, UDK_PALETTE.glowAzureMoss, UDK_PALETTE.darkRiverRipple);
  g.sculptDomeMound(23, 8, 23, 10, 5, 10, MAT_ROCK, UDK_PALETTE.fungalTimber, UDK_PALETTE.limestoneDark);
  // Radial fan spray of 6 moon-white & ice-blue hexagonal quartz blades
  const rays = [
    [23, 23, 8, 49, 4.0, 0, 0, UDK_PALETTE.gypsumFrost, UDK_PALETTE.moonWhiteCrystal],
    [20, 23, 8, 40, 3.2, -11, 0, UDK_PALETTE.glowCyanBright, UDK_PALETTE.moonWhiteCrystal],
    [26, 23, 8, 40, 3.2, 11, 0, UDK_PALETTE.glowAquaMint, UDK_PALETTE.moonWhiteCrystal],
    [23, 20, 8, 37, 3.0, 0, -11, UDK_PALETTE.fluoriteTeal, UDK_PALETTE.gypsumFrost],
    [23, 26, 8, 37, 3.0, 0, 11, UDK_PALETTE.glowCyanDeep, UDK_PALETTE.moonWhiteCrystal],
    [21, 21, 8, 33, 2.6, -8, -8, UDK_PALETTE.gypsumFrost, UDK_PALETTE.glowAquaMint],
  ];
  for (const [cx, cz, y0, y1, r, tx, tz, c0, c1] of rays) {
    g.sculptHexCrystalPrism(cx, cz, y0, y1, r, tx, tz, MAT_GLOW_CRYSTAL, c0, UDK_PALETTE.gypsumFrost, c1);
  }
  return g;
}

function sculptAmberResinOutcrop() {
  const g = new UnderdarkVoxelGrid(44, 44, 44, 0.032);
  g.sculptCavernBedrock(22, 22, 17, 17, UDK_PALETTE.glowEmeraldSpore, UDK_PALETTE.darkRiverDeep);
  // Compressed shale strata sandwiching a massive fractured honey-gold fossil amber mineral core
  g.sculptDomeMound(22, 10, 21, 13, 6.5, 11, MAT_ROCK, UDK_PALETTE.limestoneDark, UDK_PALETTE.fungalTimber);
  g.sculptDomeMound(22, 22, 23, 10, 9.0, 8.5, MAT_GLOW_CRYSTAL, UDK_PALETTE.amberResinDeep, UDK_PALETTE.amberResinBright);
  g.sculptDomeMound(22, 32, 20, 11, 5.5, 8.5, MAT_ROCK, UDK_PALETTE.limestoneWarm, UDK_PALETTE.calciteCream);
  // Preserved emerald prehistoric fern frond silhouette visible at fractured amber front face
  g.box(21, 18, 31, 23, 25, 31, MAT_GLOW_CRYSTAL, UDK_PALETTE.glowGoldVein);
  g.box(19, 20, 31, 21, 23, 31, MAT_GLOW_CRYSTAL, UDK_PALETTE.fluoriteGreen);
  g.dabOnSurface(24, 22, 31, MAT_GLOW_CRYSTAL, UDK_PALETTE.glowLanternAmber);
  return g;
}

function sculptEchoLotusBasin() {
  const g = new UnderdarkVoxelGrid(46, 38, 46, 0.032);
  g.sculptCavernBedrock(23, 23, 18, 18, UDK_PALETTE.glowAzureMoss, UDK_PALETTE.darkRiverDeep);
  // Scalloped lotus-petal calcite basin + tall central drip-column spire (`y up to 33 -> 1.06m`)
  g.octagonalLayer(23, 23, 4, 9, 14, 14, 0, MAT_ROCK, UDK_PALETTE.limestoneWarm);
  g.octagonalLayer(23, 23, 10, 16, 14, 14, 3, MAT_ROCK, UDK_PALETTE.calciteCream);
  for (let i = 0; i < 8; i += 1) {
    const ang = (i / 8) * Math.PI * 2;
    const px = Math.round(23 + Math.cos(ang) * 13);
    const pz = Math.round(23 + Math.sin(ang) * 13);
    g.box(px - 1, 16, pz - 1, px + 1, 20, pz + 1, MAT_ROCK, UDK_PALETTE.calciteIvory);
  }
  g.octagonalLayer(23, 23, 10, 14, 11, 11, 0, MAT_GLOW_CRYSTAL, UDK_PALETTE.fluoriteTeal);
  g.octagonalLayer(23, 23, 14, 14, 7, 7, 0, MAT_GLOW_CRYSTAL, UDK_PALETTE.glowAquaMint);
  g.sculptTaperedStalk(
    [{ x: 23, y: 14, z: 23, r: 3.2 }, { x: 23, y: 24, z: 23, r: 2.0 }, { x: 23, y: 33, z: 23, r: 1.2 }],
    MAT_GLOW_CRYSTAL,
    UDK_PALETTE.calciteIvory,
    UDK_PALETTE.gypsumFrost,
    UDK_PALETTE.moonWhiteCrystal
  );
  g.dabOnSurface(19, 15, 23, MAT_ROCK, UDK_PALETTE.travertineGold);
  return g;
}

// ============================================================================
// Group 3 Sculptors: 10 Underground River Ferry Crossings & Cavern Ruins
// ============================================================================

function sculptBluestoneFerrySteps() {
  const g = new UnderdarkVoxelGrid(48, 38, 48, 0.034);
  // Subterranean dark river floor + 6 carved bluestone wharf steps + tall cyan lantern bollard (`y = 35 -> 1.19m`)
  g.box(4, 0, 4, 43, 2, 43, MAT_ROCK, UDK_PALETTE.basaltDeep);
  g.box(4, 2, 26, 43, 5, 43, MAT_GLOW_CRYSTAL, UDK_PALETTE.darkRiverDeep);
  g.box(8, 5, 30, 39, 5, 41, MAT_GLOW_CRYSTAL, UDK_PALETTE.darkRiverRipple);
  for (let step = 0; step < 6; step += 1) {
    const vy = 5 + step * 3;
    const zEnd = 28 - step * 4;
    const stoneHex = (step & 1) === 0 ? UDK_PALETTE.slateWet : UDK_PALETTE.shaleGrey;
    g.box(6, 2, 5, 41, vy, zEnd, MAT_ROCK, stoneHex);
    g.box(10, vy, zEnd, 37, vy, zEnd, MAT_GLOW_CRYSTAL, UDK_PALETTE.agedBronze);
  }
  g.box(6, 5, 26, 41, 6, 28, MAT_GLOW_CRYSTAL, UDK_PALETTE.glowEmeraldSpore);
  // Carved stone mooring bollard with cyan beacon crystal on upper terrace
  g.box(8, 20, 6, 13, 31, 11, MAT_ROCK, UDK_PALETTE.limestoneWarm);
  g.octagonalLayer(10, 8, 31, 35, 2, 2, 0, MAT_GLOW_CRYSTAL, UDK_PALETTE.glowCyanBright);
  g.box(35, 20, 6, 39, 27, 10, MAT_ROCK, UDK_PALETTE.calciteCream);
  g.dabOnSurface(18, 5, 35, MAT_GLOW_CRYSTAL, UDK_PALETTE.glowAquaMint);
  return g;
}

function sculptDugoutMooringPost() {
  const g = new UnderdarkVoxelGrid(46, 44, 44, 0.032);
  g.sculptCavernBedrock(23, 22, 18, 17, UDK_PALETTE.glowEmeraldSpore, UDK_PALETTE.darkRiverDeep);
  // Iron-banded petrified fungal-hardwood mooring bollard (`y = 4..39`) + moored hollow dugout skiff
  g.sculptTaperedStalk(
    [{ x: 14, y: 4, z: 16, r: 4.0 }, { x: 14, y: 22, z: 16, r: 3.6 }, { x: 14, y: 38, z: 16, r: 3.4 }],
    MAT_ROCK,
    UDK_PALETTE.fungalTimber,
    UDK_PALETTE.fungalPlank,
    UDK_PALETTE.fungalTimber
  );
  g.octagonalLayer(14, 16, 27, 30, 4, 4, 0, MAT_ROCK, UDK_PALETTE.duergarCastIron);
  g.sculptDomeMound(14, 40, 16, 2.2, 2.2, 2.2, MAT_GLOW_CRYSTAL, UDK_PALETTE.glowLanternAmber, UDK_PALETTE.glowGoldVein);
  // Dark river water + taut mooring hawser sloping down to hollowed dugout skiff prow
  g.box(17, 2, 21, 39, 4, 35, MAT_GLOW_CRYSTAL, UDK_PALETTE.darkRiverRipple);
  g.sculptTaperedStalk(
    [{ x: 16, y: 28, z: 17, r: 1.2 }, { x: 21, y: 17, z: 22, r: 1.1 }, { x: 25, y: 9, z: 26, r: 1.1 }],
    MAT_ROCK,
    UDK_PALETTE.travertineGold,
    UDK_PALETTE.calciteCream,
    UDK_PALETTE.travertineGold
  );
  g.octagonalLayer(30, 28, 4, 9, 8, 4, 2, MAT_ROCK, UDK_PALETTE.woodearBrown);
  g.box(23, 4, 26, 37, 5, 30, MAT_ROCK, UDK_PALETTE.fungalPlank);
  g.dabOnSurface(24, 10, 28, MAT_GLOW_CRYSTAL, UDK_PALETTE.glowCyanBright);
  return g;
}

function sculptDrowWroughtWaylamp() {
  const g = new UnderdarkVoxelGrid(40, 64, 40, 0.032);
  g.sculptCavernBedrock(20, 20, 15, 15, UDK_PALETTE.glowVioletBright, UDK_PALETTE.darkRiverDeep);
  // Slender wrought-iron filigree lamp standard + curved overhanging swan-neck arm & hanging violet-cyan lantern
  g.octagonalLayer(20, 20, 4, 10, 6, 6, 0, MAT_ROCK, UDK_PALETTE.drowWroughtIron);
  g.box(19, 10, 19, 21, 53, 21, MAT_ROCK, UDK_PALETTE.drowWroughtIron);
  g.octagonalLayer(20, 20, 27, 29, 3, 3, 0, MAT_ROCK, UDK_PALETTE.magnetiteSilver);
  g.sculptTaperedStalk(
    [{ x: 20, y: 52, z: 20, r: 1.8 }, { x: 26, y: 57, z: 20, r: 1.5 }, { x: 31, y: 53, z: 20, r: 1.4 }],
    MAT_ROCK,
    UDK_PALETTE.duergarCastIron,
    UDK_PALETTE.drowWroughtIron,
    UDK_PALETTE.agedBronze
  );
  g.box(30, 48, 20, 31, 53, 20, MAT_ROCK, UDK_PALETTE.agedBronze);
  g.octagonalLayer(30, 20, 46, 48, 3, 3, 0, MAT_ROCK, UDK_PALETTE.drowWroughtIron);
  g.sculptDomeMound(30, 42, 20, 3.2, 4.5, 3.2, MAT_GLOW_CRYSTAL, UDK_PALETTE.glowVioletBright, UDK_PALETTE.glowCyanBright);
  g.octagonalLayer(30, 20, 36, 38, 3, 3, 0, MAT_ROCK, UDK_PALETTE.drowWroughtIron);
  g.dabOnSurface(30, 35, 20, MAT_GLOW_CRYSTAL, UDK_PALETTE.moonWhiteCrystal);
  return g;
}

function sculptDuergarRivetedMarker() {
  const g = new UnderdarkVoxelGrid(40, 52, 38, 0.032);
  g.sculptCavernBedrock(20, 19, 15, 14, UDK_PALETTE.glowCyanDeep, UDK_PALETTE.darkRiverDeep);
  // Stepped granite plinth + heavy cast-iron riveted Duergar mine marker with brass plate & red warning crystal
  g.box(10, 4, 12, 30, 10, 26, MAT_ROCK, UDK_PALETTE.limestoneWarm);
  g.box(12, 10, 14, 28, 41, 24, MAT_ROCK, UDK_PALETTE.duergarCastIron);
  g.box(10, 41, 12, 30, 44, 26, MAT_ROCK, UDK_PALETTE.drowWroughtIron);
  for (const [rx, ry] of [[13, 13], [27, 13], [13, 38], [27, 38]]) {
    g.box(rx, ry, 24, rx + 1, ry + 1, 25, MAT_GLOW_CRYSTAL, UDK_PALETTE.magnetiteSilver);
  }
  g.box(16, 19, 24, 24, 27, 25, MAT_GLOW_CRYSTAL, UDK_PALETTE.agedBronze);
  g.box(18, 31, 24, 22, 36, 25, MAT_GLOW_CRYSTAL, UDK_PALETTE.crimsonRuneLamp);
  g.sculptDomeMound(20, 46, 19, 2.8, 2.8, 2.8, MAT_GLOW_CRYSTAL, UDK_PALETTE.glowLanternAmber, UDK_PALETTE.glowGoldVein);
  return g;
}

function sculptNaturalChasmArch() {
  const g = new UnderdarkVoxelGrid(58, 44, 38, 0.034);
  // Twin chasm abutments grounded at y = 0 + rushing subterranean river + sweeping natural karst arch & parapets
  g.box(3, 0, 7, 16, 24, 30, MAT_ROCK, UDK_PALETTE.basaltDeep);
  g.box(41, 0, 7, 54, 24, 30, MAT_ROCK, UDK_PALETTE.basaltDeep);
  g.box(5, 8, 9, 18, 28, 28, MAT_ROCK, UDK_PALETTE.limestoneDark);
  g.box(39, 8, 9, 52, 28, 28, MAT_ROCK, UDK_PALETTE.limestoneDark);
  // Sweeping stone arch span & walkable deck (`y = 24..36`)
  g.box(14, 24, 9, 43, 31, 28, MAT_ROCK, UDK_PALETTE.slateWet);
  g.box(7, 31, 9, 50, 34, 28, MAT_ROCK, UDK_PALETTE.limestoneWarm);
  g.box(9, 34, 9, 48, 37, 11, MAT_ROCK, UDK_PALETTE.calciteCream);
  g.box(9, 34, 26, 48, 37, 28, MAT_ROCK, UDK_PALETTE.calciteCream);
  // Dark subterranean river beneath arch + blue-moss patches & glowing trail beacons
  g.box(16, 0, 9, 41, 3, 28, MAT_GLOW_CRYSTAL, UDK_PALETTE.darkRiverDeep);
  g.box(20, 3, 13, 37, 3, 24, MAT_GLOW_CRYSTAL, UDK_PALETTE.darkRiverRipple);
  g.box(19, 34, 12, 28, 35, 16, MAT_GLOW_CRYSTAL, UDK_PALETTE.glowAzureMoss);
  g.box(27, 37, 9, 29, 40, 11, MAT_GLOW_CRYSTAL, UDK_PALETTE.glowCyanBright);
  g.box(29, 37, 26, 31, 40, 28, MAT_GLOW_CRYSTAL, UDK_PALETTE.glowAquaMint);
  g.dabOnSurface(12, 34, 18, MAT_ROCK, UDK_PALETTE.shaleGrey);
  return g;
}

function sculptEddyCobbleShoal() {
  const g = new UnderdarkVoxelGrid(50, 36, 46, 0.032);
  // Curved dark-river cobble bar + stalagmite shoal beacon (`y up to 31 -> 0.99m > 0.8m`) + swirling foam eddy
  g.octagonalLayer(25, 23, 0, 2, 21, 19, 0, MAT_ROCK, UDK_PALETTE.basaltDeep);
  g.sculptDomeMound(17, 6, 20, 12, 5.5, 11, MAT_ROCK, UDK_PALETTE.slateWet, UDK_PALETTE.shaleGrey);
  g.sculptTaperedStalk(
    [{ x: 15, y: 8, z: 18, r: 4.5 }, { x: 15, y: 20, z: 18, r: 3.0 }, { x: 15, y: 31, z: 18, r: 1.5 }],
    MAT_ROCK,
    UDK_PALETTE.limestoneDark,
    UDK_PALETTE.limestoneWarm,
    UDK_PALETTE.calciteCream
  );
  // Swirling eddy pool around outer bend
  g.box(25, 2, 10, 42, 4, 37, MAT_GLOW_CRYSTAL, UDK_PALETTE.darkRiverDeep);
  g.box(28, 4, 14, 40, 4, 34, MAT_GLOW_CRYSTAL, UDK_PALETTE.darkRiverRipple);
  g.octagonalLayer(33, 24, 4, 5, 4, 4, 0, MAT_GLOW_CRYSTAL, UDK_PALETTE.gypsumFrost);
  g.octagonalLayer(27, 30, 4, 5, 3, 3, 0, MAT_GLOW_CRYSTAL, UDK_PALETTE.glowEmeraldSpore);
  g.dabOnSurface(14, 11, 16, MAT_GLOW_CRYSTAL, UDK_PALETTE.amethystLight);
  g.dabOnSurface(21, 10, 24, MAT_GLOW_CRYSTAL, UDK_PALETTE.glowCyanBright);
  g.dabOnSurface(17, 11, 21, MAT_GLOW_CRYSTAL, UDK_PALETTE.amberResinBright);
  return g;
}

function sculptVentColdFount() {
  const g = new UnderdarkVoxelGrid(44, 38, 44, 0.030);
  g.sculptCavernBedrock(22, 22, 17, 17, UDK_PALETTE.glowAzureMoss, UDK_PALETTE.darkRiverDeep);
  // Dry-laid rubble spring basin enclosing an artesian cold-draft water jet (`y up to 32 -> 0.96m > 0.8m`) & cyan mushrooms
  g.octagonalLayer(22, 22, 4, 13, 13, 13, 3, MAT_ROCK, UDK_PALETTE.limestoneDark);
  g.octagonalLayer(22, 22, 14, 16, 13, 13, 3, MAT_ROCK, UDK_PALETTE.limestoneWarm);
  g.octagonalLayer(22, 22, 4, 14, 10, 10, 0, MAT_GLOW_CRYSTAL, UDK_PALETTE.fluoriteTeal);
  g.sculptTaperedStalk(
    [{ x: 22, y: 14, z: 22, r: 3.6 }, { x: 22, y: 24, z: 22, r: 2.4 }, { x: 22, y: 32, z: 22, r: 1.4 }],
    MAT_GLOW_CRYSTAL,
    UDK_PALETTE.glowCyanBright,
    UDK_PALETTE.glowAquaMint,
    UDK_PALETTE.moonWhiteCrystal
  );
  // Oxygen-loving cyan & golden mini-mushrooms on the spring rim
  g.box(10, 16, 22, 11, 21, 23, MAT_ROCK, UDK_PALETTE.stemIvory);
  g.octagonalLayer(10, 22, 21, 22, 3, 3, 0, MAT_GLOW_CRYSTAL, UDK_PALETTE.glowAquaMint);
  g.box(33, 16, 22, 34, 20, 23, MAT_ROCK, UDK_PALETTE.calciteCream);
  g.octagonalLayer(33, 22, 20, 21, 3, 3, 0, MAT_GLOW_CRYSTAL, UDK_PALETTE.glowGoldVein);
  return g;
}

function sculptGlowstoneWaystele() {
  const g = new UnderdarkVoxelGrid(40, 58, 38, 0.032);
  g.sculptCavernBedrock(20, 19, 15, 14, UDK_PALETTE.glowEmeraldSpore, UDK_PALETTE.darkRiverDeep);
  // Chamfered black-basalt milestone obelisk inlaid with cyan-white luminescent distance runes
  g.box(10, 4, 12, 30, 10, 26, MAT_ROCK, UDK_PALETTE.limestoneDark);
  g.box(13, 10, 14, 27, 48, 24, MAT_ROCK, UDK_PALETTE.magnetiteBlack);
  g.octagonalLayer(20, 19, 48, 53, 6, 4, 0, MAT_ROCK, UDK_PALETTE.magnetiteSilver);
  // Recessed glowing cyan-white & gold distance rune bars on front face
  g.box(16, 36, 24, 24, 39, 24, MAT_GLOW_CRYSTAL, UDK_PALETTE.moonWhiteCrystal);
  g.box(19, 20, 24, 21, 36, 24, MAT_GLOW_CRYSTAL, UDK_PALETTE.glowCyanBright);
  g.box(16, 26, 24, 24, 29, 24, MAT_GLOW_CRYSTAL, UDK_PALETTE.glowAquaMint);
  g.box(19, 43, 24, 21, 45, 24, MAT_GLOW_CRYSTAL, UDK_PALETTE.glowGoldVein);
  g.box(10, 10, 18, 13, 15, 23, MAT_ROCK, UDK_PALETTE.calciteCream);
  return g;
}

function sculptCliffPlankCatwalk() {
  const g = new UnderdarkVoxelGrid(50, 48, 40, 0.034);
  // Sheer cavern rock cliff face (`z = 5..16, y = 0..45`) + dark river foot + cantilevered plank catwalk & chain rail
  g.box(5, 0, 5, 45, 45, 16, MAT_ROCK, UDK_PALETTE.limestoneDark);
  g.box(7, 0, 16, 43, 4, 35, MAT_ROCK, UDK_PALETTE.basaltDeep);
  g.box(9, 2, 20, 41, 4, 33, MAT_GLOW_CRYSTAL, UDK_PALETTE.darkRiverDeep);
  g.box(13, 4, 24, 37, 4, 31, MAT_GLOW_CRYSTAL, UDK_PALETTE.darkRiverRipple);
  for (const bx of [10, 20, 30, 40]) {
    g.box(bx, 19, 14, bx + 2, 23, 30, MAT_ROCK, UDK_PALETTE.fungalTimber);
    g.box(bx, 23, 28, bx + 1, 33, 30, MAT_ROCK, UDK_PALETTE.duergarCastIron);
  }
  g.box(8, 23, 16, 43, 25, 28, MAT_ROCK, UDK_PALETTE.fungalPlank);
  g.box(10, 30, 29, 41, 31, 30, MAT_GLOW_CRYSTAL, UDK_PALETTE.magnetiteSilver);
  g.box(14, 33, 16, 25, 38, 17, MAT_GLOW_CRYSTAL, UDK_PALETTE.glowAzureMoss);
  g.box(10, 33, 29, 11, 36, 30, MAT_GLOW_CRYSTAL, UDK_PALETTE.glowLanternAmber);
  g.box(40, 33, 29, 41, 36, 30, MAT_GLOW_CRYSTAL, UDK_PALETTE.glowCyanBright);
  g.dabOnSurface(32, 12, 17, MAT_ROCK, UDK_PALETTE.calciteCream);
  return g;
}

function sculptMirrorStillPool() {
  const g = new UnderdarkVoxelGrid(50, 38, 50, 0.032);
  // Ink-grey stalagmite enclosure cradling an obsidian-mirror subterranean pool reflecting crystals & nightcaps
  g.octagonalLayer(25, 25, 0, 3, 21, 21, 0, MAT_ROCK, UDK_PALETTE.basaltDeep);
  g.octagonalLayer(25, 25, 3, 8, 21, 21, 4, MAT_ROCK, UDK_PALETTE.slateWet);
  g.octagonalLayer(25, 25, 3, 6, 17, 17, 0, MAT_GLOW_CRYSTAL, UDK_PALETTE.magnetiteBlack);
  g.octagonalLayer(25, 25, 6, 6, 13, 13, 0, MAT_GLOW_CRYSTAL, UDK_PALETTE.darkRiverDeep);
  // Tall shore stalagmite spire (`y up to 34 -> 1.09m > 0.8m`), amethyst crystal cluster & cyan nightcap
  g.sculptTaperedStalk(
    [{ x: 11, y: 8, z: 14, r: 3.6 }, { x: 11, y: 22, z: 14, r: 2.4 }, { x: 11, y: 34, z: 14, r: 1.2 }],
    MAT_ROCK,
    UDK_PALETTE.limestoneDark,
    UDK_PALETTE.limestoneWarm,
    UDK_PALETTE.calciteCream
  );
  g.sculptHexCrystalPrism(
    37,
    16,
    8,
    29,
    3.2,
    2,
    -1,
    MAT_GLOW_CRYSTAL,
    UDK_PALETTE.amethystDeep,
    UDK_PALETTE.amethystLight,
    UDK_PALETTE.glowVioletBright
  );
  g.box(15, 8, 37, 17, 16, 39, MAT_ROCK, UDK_PALETTE.stemIvory);
  g.octagonalLayer(16, 38, 16, 18, 4, 4, 0, MAT_GLOW_CRYSTAL, UDK_PALETTE.glowCyanBright);
  // Mirror reflections on water surface
  g.dabOnSurface(31, 6, 19, MAT_GLOW_CRYSTAL, UDK_PALETTE.amethystLight);
  g.dabOnSurface(19, 6, 31, MAT_GLOW_CRYSTAL, UDK_PALETTE.glowAquaMint);
  g.dabOnSurface(25, 6, 25, MAT_GLOW_CRYSTAL, UDK_PALETTE.moonWhiteCrystal);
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
    voxelSizeMeters: 0.032,
    boundsHalfW: 0.74,
    boundsHalfD: 0.61,
    boundsHeight: 1.63,
    declaredPrimitives: 78,
    declaredVertices: 5400,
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
    voxelSizeMeters: 0.034,
    boundsHalfW: 0.75,
    boundsHalfD: 0.75,
    boundsHeight: 1.97,
    declaredPrimitives: 76,
    declaredVertices: 5400,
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
    voxelSizeMeters: 0.032,
    boundsHalfW: 0.74,
    boundsHalfD: 0.70,
    boundsHeight: 1.60,
    declaredPrimitives: 84,
    declaredVertices: 5600,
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
    voxelSizeMeters: 0.032,
    boundsHalfW: 0.70,
    boundsHalfD: 0.70,
    boundsHeight: 1.57,
    declaredPrimitives: 78,
    declaredVertices: 5400,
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
    voxelSizeMeters: 0.032,
    boundsHalfW: 0.70,
    boundsHalfD: 0.58,
    boundsHeight: 1.41,
    declaredPrimitives: 76,
    declaredVertices: 5400,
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
    voxelSizeMeters: 0.032,
    boundsHalfW: 0.80,
    boundsHalfD: 0.74,
    boundsHeight: 1.15,
    declaredPrimitives: 82,
    declaredVertices: 5400,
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
    voxelSizeMeters: 0.034,
    boundsHalfW: 0.75,
    boundsHalfD: 0.75,
    boundsHeight: 1.87,
    declaredPrimitives: 76,
    declaredVertices: 5400,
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
    voxelSizeMeters: 0.032,
    boundsHalfW: 0.74,
    boundsHalfD: 0.74,
    boundsHeight: 1.60,
    declaredPrimitives: 84,
    declaredVertices: 5600,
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
    voxelSizeMeters: 0.032,
    boundsHalfW: 0.70,
    boundsHalfD: 0.70,
    boundsHeight: 1.22,
    declaredPrimitives: 74,
    declaredVertices: 5200,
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
    voxelSizeMeters: 0.032,
    boundsHalfW: 0.74,
    boundsHalfD: 0.74,
    boundsHeight: 1.12,
    declaredPrimitives: 78,
    declaredVertices: 5200,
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
    voxelSizeMeters: 0.034,
    boundsHalfW: 0.82,
    boundsHalfD: 0.82,
    boundsHeight: 1.22,
    declaredPrimitives: 82,
    declaredVertices: 5400,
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
    voxelSizeMeters: 0.032,
    boundsHalfW: 0.74,
    boundsHalfD: 0.70,
    boundsHeight: 1.38,
    declaredPrimitives: 76,
    declaredVertices: 5200,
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
    voxelSizeMeters: 0.032,
    boundsHalfW: 0.64,
    boundsHalfD: 0.64,
    boundsHeight: 1.92,
    declaredPrimitives: 74,
    declaredVertices: 5200,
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
    voxelSizeMeters: 0.032,
    boundsHalfW: 0.64,
    boundsHalfD: 0.61,
    boundsHeight: 1.57,
    declaredPrimitives: 72,
    declaredVertices: 5200,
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
    voxelSizeMeters: 0.034,
    boundsHalfW: 0.99,
    boundsHalfD: 0.65,
    boundsHeight: 1.39,
    declaredPrimitives: 88,
    declaredVertices: 5600,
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
    voxelSizeMeters: 0.032,
    boundsHalfW: 0.80,
    boundsHalfD: 0.74,
    boundsHeight: 1.05,
    declaredPrimitives: 72,
    declaredVertices: 5200,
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
    voxelSizeMeters: 0.030,
    boundsHalfW: 0.66,
    boundsHalfD: 0.66,
    boundsHeight: 1.02,
    declaredPrimitives: 74,
    declaredVertices: 5200,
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
    voxelSizeMeters: 0.032,
    boundsHalfW: 0.64,
    boundsHalfD: 0.61,
    boundsHeight: 1.73,
    declaredPrimitives: 70,
    declaredVertices: 5200,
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
    voxelSizeMeters: 0.034,
    boundsHalfW: 0.85,
    boundsHalfD: 0.68,
    boundsHeight: 1.56,
    declaredPrimitives: 86,
    declaredVertices: 5600,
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
    voxelSizeMeters: 0.032,
    boundsHalfW: 0.80,
    boundsHalfD: 0.80,
    boundsHeight: 1.12,
    declaredPrimitives: 80,
    declaredVertices: 5400,
    tags: ['subterranean', 'c10_underdark', 'underground_river', 'mirror_pool', 'still_water'],
    sculptFn: sculptMirrorStillPool,
  },
];
