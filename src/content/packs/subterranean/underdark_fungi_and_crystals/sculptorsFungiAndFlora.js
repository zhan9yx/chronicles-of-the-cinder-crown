/**
 * @file src/content/packs/subterranean/underdark_fungi_and_crystals/sculptorsFungiAndFlora.js
 * V2 sculpted 3D voxel sculptors & specifications for Group 1 (12 items):
 * Giant Bioluminescent Fungi & Spore Flora (`SubterraneanStratumBiomeBase`).
 *
 * Refined to 0.028-0.034m voxel precision with radial bioluminescent underside gills,
 * spotted curved mushroom domes, hanging spore vines, and 26-neighbor Baked Vertex AO.
 */

import {
  MAT_GLOW_CRYSTAL,
  MAT_ROCK,
  UDK_PALETTE,
  UnderdarkVoxelGrid,
} from './underdarkVoxelMesher.js';

function sculptCyanCanopyShroom() {
  const g = new UnderdarkVoxelGrid(46, 62, 46, 0.034);
  g.sculptCavernBedrock(23, 23, 17, 17, UDK_PALETTE.glowAzureMoss, UDK_PALETTE.darkRiverDeep);
  // Curved tapering ivory-taupe central stalk with mycelial buttress collar + radial cyan gill canopy
  g.sculptTaperedStalk(
    [
      { x: 23, y: 4, z: 23, r: 5.2 },
      { x: 22, y: 18, z: 23, r: 3.6 },
      { x: 23, y: 32, z: 22, r: 3.0 },
      { x: 24, y: 44, z: 23, r: 3.4 },
    ],
    MAT_ROCK,
    UDK_PALETTE.stemTaupe,
    UDK_PALETTE.stemIvory,
    UDK_PALETTE.calciteIvory
  );
  g.octagonalLayer(23, 22, 26, 28, 5, 5, 0, MAT_GLOW_CRYSTAL, UDK_PALETTE.glowAquaMint);
  g.sculptRadialGillMushroomCap(
    24,
    23,
    44,
    16,
    16,
    11,
    UDK_PALETTE.glowCyanBright,
    UDK_PALETTE.glowAquaMint,
    UDK_PALETTE.capIndigo,
    UDK_PALETTE.glowCyanDeep,
    UDK_PALETTE.moonWhiteCrystal,
    UDK_PALETTE.glowAquaMint
  );
  // Companion juvenile sprout mushrooms anchored at mossy root base
  g.sculptTaperedStalk(
    [{ x: 13, y: 4, z: 24, r: 2.0 }, { x: 11, y: 14, z: 25, r: 1.5 }],
    MAT_ROCK,
    UDK_PALETTE.stemTaupe,
    UDK_PALETTE.calciteCream,
    UDK_PALETTE.stemIvory
  );
  g.sculptRadialGillMushroomCap(
    11,
    25,
    14,
    6,
    6,
    4,
    UDK_PALETTE.glowEmeraldSpore,
    UDK_PALETTE.glowCyanBright,
    UDK_PALETTE.capIndigo,
    UDK_PALETTE.glowCyanDeep,
    UDK_PALETTE.glowEmeraldSpore,
    null
  );
  return g;
}

function sculptTwinVioletCapTree() {
  const g = new UnderdarkVoxelGrid(46, 68, 46, 0.034);
  g.sculptCavernBedrock(23, 23, 17, 17, UDK_PALETTE.glowVioletBright, UDK_PALETTE.darkRiverRipple);
  // Woody grey-ivory curved trunk rising through lower & upper radial-gilled violet canopies
  g.sculptTaperedStalk(
    [
      { x: 23, y: 4, z: 23, r: 5.4 },
      { x: 22, y: 18, z: 22, r: 3.8 },
      { x: 22, y: 30, z: 23, r: 3.5 },
    ],
    MAT_ROCK,
    UDK_PALETTE.fungalTimber,
    UDK_PALETTE.stemTaupe,
    UDK_PALETTE.stemIvory
  );
  g.sculptRadialGillMushroomCap(
    22,
    23,
    29,
    15,
    15,
    9,
    UDK_PALETTE.glowVioletBright,
    UDK_PALETTE.glowMagentaPink,
    UDK_PALETTE.capVioletDark,
    UDK_PALETTE.capVioletMid,
    UDK_PALETTE.amethystLight,
    UDK_PALETTE.glowMagentaPink
  );
  g.sculptTaperedStalk(
    [
      { x: 22, y: 36, z: 23, r: 3.0 },
      { x: 24, y: 46, z: 23, r: 2.5 },
      { x: 25, y: 54, z: 24, r: 2.4 },
    ],
    MAT_ROCK,
    UDK_PALETTE.stemTaupe,
    UDK_PALETTE.stemIvory,
    UDK_PALETTE.calciteIvory
  );
  g.sculptRadialGillMushroomCap(
    25,
    24,
    54,
    11,
    11,
    8,
    UDK_PALETTE.glowMagentaPink,
    UDK_PALETTE.glowGoldVein,
    UDK_PALETTE.capVioletDark,
    UDK_PALETTE.amethystDeep,
    UDK_PALETTE.moonWhiteCrystal,
    UDK_PALETTE.glowGoldVein
  );
  return g;
}

function sculptHangingSporeVine() {
  const g = new UnderdarkVoxelGrid(46, 58, 40, 0.032);
  g.sculptCavernBedrock(23, 20, 18, 15, UDK_PALETTE.glowEmeraldSpore, UDK_PALETTE.darkRiverDeep);
  // Sweeping natural karst stone arch spanning left & right pillars (`y = 4..48`)
  g.sculptTaperedStalk(
    [
      { x: 9, y: 4, z: 20, r: 5.0 },
      { x: 11, y: 26, z: 20, r: 4.2 },
      { x: 17, y: 43, z: 20, r: 3.8 },
      { x: 23, y: 47, z: 20, r: 3.6 },
      { x: 29, y: 43, z: 20, r: 3.8 },
      { x: 35, y: 26, z: 20, r: 4.2 },
      { x: 37, y: 4, z: 20, r: 5.0 },
    ],
    MAT_ROCK,
    UDK_PALETTE.limestoneDark,
    UDK_PALETTE.limestoneWarm,
    UDK_PALETTE.calciteCream
  );
  g.sculptDomeMound(23, 50, 20, 7, 2.5, 4, MAT_ROCK, UDK_PALETTE.fungalTimber, UDK_PALETTE.calciteIvory);
  // Five hanging luminescent spore vines with glowing emerald/aqua/gold spore sacs
  const vines = [
    [16, 42, 22, UDK_PALETTE.glowEmeraldSpore],
    [20, 45, 17, UDK_PALETTE.glowAquaMint],
    [23, 46, 13, UDK_PALETTE.glowCyanBright],
    [26, 45, 20, UDK_PALETTE.glowGoldVein],
    [30, 41, 25, UDK_PALETTE.glowEmeraldSpore],
  ];
  for (const [vx, topY, botY, podHex] of vines) {
    g.box(vx, botY, 20, vx + 1, topY, 20, MAT_ROCK, UDK_PALETTE.fluoriteGreen);
    g.sculptDomeMound(vx + 0.5, botY + 1, 20, 2.4, 3.0, 2.4, MAT_GLOW_CRYSTAL, podHex, UDK_PALETTE.moonWhiteCrystal);
  }
  return g;
}

function sculptLanternGlowCluster() {
  const g = new UnderdarkVoxelGrid(44, 46, 44, 0.030);
  g.sculptCavernBedrock(22, 22, 17, 17, UDK_PALETTE.glowAzureMoss, UDK_PALETTE.darkRiverDeep);
  g.octagonalLayer(22, 22, 4, 7, 13, 12, 0, MAT_ROCK, UDK_PALETTE.limestoneDark);
  // Three openwork lattice-cage lantern fungi enclosing warm amber-gold glowing cores
  const pods = [
    { cx: 15, cz: 19, y0: 8, h: 16, r: 4, cage: UDK_PALETTE.woodearRusset, core: UDK_PALETTE.glowGoldVein },
    { cx: 26, cz: 20, y0: 8, h: 24, r: 5, cage: UDK_PALETTE.amberResinDeep, core: UDK_PALETTE.glowLanternAmber },
    { cx: 21, cz: 28, y0: 8, h: 14, r: 4, cage: UDK_PALETTE.travertineGold, core: UDK_PALETTE.amberResinBright },
  ];
  for (const p of pods) {
    g.octagonalLayer(p.cx, p.cz, 7, p.y0 + 3, 2, 2, 0, MAT_ROCK, UDK_PALETTE.stemIvory);
    g.sculptDomeMound(p.cx, p.y0 + Math.floor(p.h * 0.55), p.cz, p.r - 1, Math.floor(p.h * 0.42), p.r - 1, MAT_GLOW_CRYSTAL, p.core, UDK_PALETTE.moonWhiteCrystal);
    // Openwork four-pillar lattice ribs + apex lantern crown
    for (const [dx, dz] of [[-p.r, 0], [p.r, 0], [0, -p.r], [0, p.r]]) {
      g.box(p.cx + dx, p.y0 + 2, p.cz + dz, p.cx + dx, p.y0 + p.h, p.cz + dz, MAT_ROCK, p.cage);
      g.box(p.cx + Math.sign(dx), p.y0 + 1, p.cz + Math.sign(dz), p.cx + dx, p.y0 + 2, p.cz + dz, MAT_ROCK, p.cage);
      g.box(p.cx + Math.sign(dx), p.y0 + p.h, p.cz + Math.sign(dz), p.cx + dx, p.y0 + p.h + 1, p.cz + dz, MAT_ROCK, UDK_PALETTE.calciteIvory);
    }
    g.octagonalLayer(p.cx, p.cz, p.y0 + p.h + 1, p.y0 + p.h + 2, 2, 2, 0, MAT_ROCK, UDK_PALETTE.calciteIvory);
  }
  return g;
}

function sculptCoralJadeTuft() {
  const g = new UnderdarkVoxelGrid(44, 46, 44, 0.030);
  g.sculptCavernBedrock(22, 22, 17, 17, UDK_PALETTE.glowCyanDeep, UDK_PALETTE.darkRiverRipple);
  g.octagonalLayer(22, 22, 4, 8, 10, 10, 0, MAT_ROCK, UDK_PALETTE.calciteCream);
  // Multi-forked white-jade coral fungus fronds tipped in aqua-mint & cyan glow
  const branches = [
    [[22, 7, 22, 3.0], [16, 20, 16, 2.2], [11, 35, 13, 1.5], UDK_PALETTE.calciteIvory, UDK_PALETTE.glowAquaMint],
    [[22, 7, 22, 3.0], [29, 22, 17, 2.2], [34, 38, 14, 1.5], UDK_PALETTE.stemIvory, UDK_PALETTE.glowCyanBright],
    [[22, 7, 22, 2.8], [15, 19, 28, 2.1], [12, 33, 32, 1.4], UDK_PALETTE.calciteIvory, UDK_PALETTE.moonWhiteCrystal],
    [[22, 7, 22, 2.8], [28, 21, 28, 2.1], [32, 36, 32, 1.4], UDK_PALETTE.gypsumFrost, UDK_PALETTE.glowEmeraldSpore],
    [[22, 7, 22, 3.2], [22, 25, 22, 2.4], [22, 41, 22, 1.6], UDK_PALETTE.calciteIvory, UDK_PALETTE.glowGoldVein],
  ];
  for (const [p0, p1, p2, baseC, tipC] of branches) {
    g.sculptTaperedStalk(
      [
        { x: p0[0], y: p0[1], z: p0[2], r: p0[3] },
        { x: p1[0], y: p1[1], z: p1[2], r: p1[3] },
        { x: p2[0], y: p2[1], z: p2[2], r: p2[3] },
      ],
      MAT_GLOW_CRYSTAL,
      baseC,
      UDK_PALETTE.gypsumFrost,
      tipC
    );
  }
  return g;
}

function sculptMistPuffballMound() {
  const g = new UnderdarkVoxelGrid(44, 46, 44, 0.030);
  g.sculptCavernBedrock(22, 22, 17, 17, UDK_PALETTE.glowEmeraldSpore, UDK_PALETTE.darkRiverDeep);
  // Swollen leathery puffball domes with glowing crater vents & ascending spore mist plume
  g.sculptDomeMound(20, 12, 22, 11, 9, 11, MAT_ROCK, UDK_PALETTE.fungalTimber, UDK_PALETTE.puffballAsh);
  g.octagonalLayer(20, 22, 20, 22, 5, 5, 2, MAT_ROCK, UDK_PALETTE.limestoneWarm);
  g.sculptTaperedStalk(
    [
      { x: 20, y: 19, z: 22, r: 2.8 },
      { x: 21, y: 30, z: 22, r: 3.4 },
      { x: 19, y: 40, z: 23, r: 4.5 },
    ],
    MAT_GLOW_CRYSTAL,
    UDK_PALETTE.glowLanternAmber,
    UDK_PALETTE.glowGoldVein,
    UDK_PALETTE.glowAquaMint
  );
  // Secondary side puffball dome
  g.sculptDomeMound(31, 8, 20, 5.5, 5.0, 5.5, MAT_ROCK, UDK_PALETTE.stemTaupe, UDK_PALETTE.limestoneWarm);
  g.box(30, 12, 19, 32, 15, 21, MAT_GLOW_CRYSTAL, UDK_PALETTE.amberResinBright);
  return g;
}

function sculptAzureMossCarpet() {
  const g = new UnderdarkVoxelGrid(46, 46, 46, 0.018);
  g.sculptCavernBedrock(23, 23, 19, 19, UDK_PALETTE.glowAzureMoss, UDK_PALETTE.darkRiverDeep);
  // Undulating riverside basalt boulders blanketed in velvety azure-cyan bioluminescent moss cushions + tall pin-mushrooms
  g.sculptDomeMound(21, 9, 22, 13, 6.5, 11, MAT_ROCK, UDK_PALETTE.limestoneDark, UDK_PALETTE.slateWet);
  g.sculptDomeMound(21, 14, 22, 11, 4.5, 9.5, MAT_GLOW_CRYSTAL, UDK_PALETTE.glowCyanDeep, UDK_PALETTE.glowAzureMoss);
  g.sculptDomeMound(28, 12, 26, 7.5, 4.5, 7.0, MAT_GLOW_CRYSTAL, UDK_PALETTE.glowAzureMoss, UDK_PALETTE.glowCyanBright);
  // Slender violet & pearl pin-mushrooms rising above the moss boulder (`y up to 33 -> 0.99m > 0.8m`)
  g.sculptTaperedStalk(
    [{ x: 18, y: 16, z: 21, r: 1.8 }, { x: 17, y: 29, z: 21, r: 1.3 }],
    MAT_ROCK,
    UDK_PALETTE.stemTaupe,
    UDK_PALETTE.stemIvory,
    UDK_PALETTE.calciteIvory
  );
  g.sculptRadialGillMushroomCap(
    17,
    21,
    29,
    5,
    5,
    4,
    UDK_PALETTE.glowAquaMint,
    UDK_PALETTE.glowVioletBright,
    UDK_PALETTE.capVioletDark,
    UDK_PALETTE.glowVioletBright,
    UDK_PALETTE.moonWhiteCrystal,
    null
  );
  return g;
}

function sculptSpiralGoldveinShroom() {
  const g = new UnderdarkVoxelGrid(44, 60, 44, 0.032);
  g.sculptCavernBedrock(22, 22, 17, 17, UDK_PALETTE.glowCyanDeep, UDK_PALETTE.darkRiverDeep);
  g.sculptTaperedStalk(
    [
      { x: 22, y: 4, z: 22, r: 4.2 },
      { x: 22, y: 15, z: 22, r: 3.0 },
      { x: 22, y: 25, z: 22, r: 2.8 },
    ],
    MAT_ROCK,
    UDK_PALETTE.stemTaupe,
    UDK_PALETTE.stemIvory,
    UDK_PALETTE.travertineGold
  );
  // Radial golden-amber gill skirt + 6-tier pagoda indigo cap inlaid with spiraling golden veins
  g.sculptRadialGillMushroomCap(
    22,
    22,
    24,
    14,
    14,
    5,
    UDK_PALETTE.glowGoldVein,
    UDK_PALETTE.glowLanternAmber,
    UDK_PALETTE.capIndigo,
    UDK_PALETTE.capVioletDark,
    UDK_PALETTE.capIndigo,
    null
  );
  for (let tier = 0; tier < 7; tier += 1) {
    const vy = 29 + tier * 3;
    const rad = Math.max(3, 12 - tier * 1.4);
    const bodyHex = (tier & 1) === 0 ? UDK_PALETTE.capIndigo : UDK_PALETTE.capVioletDark;
    g.octagonalLayer(22, 22, vy, vy + 2, rad, rad, 0, MAT_ROCK, bodyHex);
    const ang = tier * 1.15;
    const vx = Math.round(22 + Math.cos(ang) * (rad - 1));
    const vz = Math.round(22 + Math.sin(ang) * (rad - 1));
    g.box(vx - 1, vy, vz - 1, vx + 1, vy + 2, vz + 1, MAT_GLOW_CRYSTAL, tier < 4 ? UDK_PALETTE.glowGoldVein : UDK_PALETTE.glowLanternAmber);
  }
  g.sculptDomeMound(22, 52, 22, 2.8, 3.2, 2.8, MAT_GLOW_CRYSTAL, UDK_PALETTE.amberResinBright, UDK_PALETTE.glowGoldVein);
  return g;
}

function sculptMyceliumRootRock() {
  const g = new UnderdarkVoxelGrid(44, 46, 44, 0.032);
  g.sculptCavernBedrock(22, 22, 17, 17, UDK_PALETTE.glowAquaMint, UDK_PALETTE.darkRiverDeep);
  // Weathered karst monolith wrapped in glowing silver-cyan mycelial root cords & crimson mini-mushrooms
  g.sculptDomeMound(22, 17, 22, 12, 14, 10, MAT_ROCK, UDK_PALETTE.limestoneDark, UDK_PALETTE.limestoneWarm);
  g.sculptTaperedStalk(
    [{ x: 10, y: 4, z: 22, r: 2.0 }, { x: 15, y: 18, z: 27, r: 1.6 }, { x: 22, y: 31, z: 22, r: 1.4 }],
    MAT_GLOW_CRYSTAL,
    UDK_PALETTE.glowCyanBright,
    UDK_PALETTE.glowAquaMint,
    UDK_PALETTE.moonWhiteCrystal
  );
  g.sculptTaperedStalk(
    [{ x: 34, y: 4, z: 20, r: 2.0 }, { x: 29, y: 19, z: 16, r: 1.6 }, { x: 22, y: 31, z: 22, r: 1.4 }],
    MAT_GLOW_CRYSTAL,
    UDK_PALETTE.glowAquaMint,
    UDK_PALETTE.calciteIvory,
    UDK_PALETTE.moonWhiteCrystal
  );
  // Sprouting crimson & amber mini umbrella caps atop the karst boulder (`y up to 40`)
  g.box(17, 28, 24, 18, 35, 25, MAT_ROCK, UDK_PALETTE.stemIvory);
  g.sculptRadialGillMushroomCap(
    18,
    24,
    35,
    5,
    5,
    4,
    UDK_PALETTE.glowGoldVein,
    UDK_PALETTE.glowLanternAmber,
    UDK_PALETTE.woodearBrown,
    UDK_PALETTE.crimsonRuneLamp,
    UDK_PALETTE.glowLanternAmber,
    null
  );
  return g;
}

function sculptFanWoodearReef() {
  const g = new UnderdarkVoxelGrid(44, 48, 40, 0.032);
  g.sculptCavernBedrock(22, 20, 17, 15, UDK_PALETTE.glowCyanDeep, UDK_PALETTE.darkRiverRipple);
  // Damp vertical seepage cliff face (`z = 8..16, y = 4..44`) + 4 cascading fan-shelf woodear reefs with luminous white/aqua rims
  g.box(9, 4, 9, 35, 43, 15, MAT_ROCK, UDK_PALETTE.limestoneDark);
  g.box(13, 8, 15, 31, 40, 17, MAT_ROCK, UDK_PALETTE.limestoneWarm);
  const shelves = [
    { cx: 18, vy: 13, rx: 9, rz: 8, body: UDK_PALETTE.woodearBrown, rim: UDK_PALETTE.moonWhiteCrystal },
    { cx: 27, vy: 21, rx: 9, rz: 8, body: UDK_PALETTE.woodearRusset, rim: UDK_PALETTE.glowAquaMint },
    { cx: 19, vy: 29, rx: 8, rz: 7, body: UDK_PALETTE.capVioletMid, rim: UDK_PALETTE.glowMagentaPink },
    { cx: 25, vy: 36, rx: 7, rz: 6, body: UDK_PALETTE.woodearBrown, rim: UDK_PALETTE.glowCyanBright },
  ];
  for (const s of shelves) {
    g.octagonalLayer(s.cx, 17, s.vy, s.vy + 2, s.rx, s.rz, 0, MAT_ROCK, s.body);
    g.octagonalLayer(s.cx, 18, s.vy + 1, s.vy + 2, s.rx + 1, s.rz + 1, 2, MAT_GLOW_CRYSTAL, s.rim);
  }
  return g;
}

function sculptSpeckledJellyCap() {
  const g = new UnderdarkVoxelGrid(44, 46, 44, 0.030);
  g.sculptCavernBedrock(22, 22, 17, 17, UDK_PALETTE.glowVioletBright, UDK_PALETTE.darkRiverDeep);
  g.sculptDomeMound(13, 6, 28, 4.5, 3.0, 4.5, MAT_ROCK, UDK_PALETTE.limestoneDark, UDK_PALETTE.limestoneWarm);
  // Translucent frosty stalk + plump gelatinous ice-cyan dome studded with pink & gold crystal flecks
  g.sculptTaperedStalk(
    [{ x: 22, y: 4, z: 22, r: 5.2 }, { x: 22, y: 15, z: 22, r: 4.2 }, { x: 22, y: 24, z: 22, r: 4.5 }],
    MAT_GLOW_CRYSTAL,
    UDK_PALETTE.calciteCream,
    UDK_PALETTE.gypsumFrost,
    UDK_PALETTE.moonWhiteCrystal
  );
  g.sculptRadialGillMushroomCap(
    22,
    22,
    24,
    14,
    14,
    14,
    UDK_PALETTE.glowAquaMint,
    UDK_PALETTE.glowCyanBright,
    UDK_PALETTE.glowCyanDeep,
    UDK_PALETTE.glowCyanBright,
    UDK_PALETTE.moonWhiteCrystal,
    UDK_PALETTE.glowMagentaPink
  );
  for (const [sx, sy, sz, col] of [
    [14, 32, 22, UDK_PALETTE.glowGoldVein],
    [30, 32, 22, UDK_PALETTE.glowMagentaPink],
    [22, 32, 30, UDK_PALETTE.glowGoldVein],
    [22, 32, 14, UDK_PALETTE.amethystLight],
    [18, 36, 26, UDK_PALETTE.glowLanternAmber],
  ]) {
    g.dabOnSurface(sx, sy, sz, MAT_GLOW_CRYSTAL, col);
  }
  return g;
}

function sculptDarkriverGlowAlgae() {
  const g = new UnderdarkVoxelGrid(48, 38, 48, 0.032);
  // Magnetite cobble riverbed + tall overhanging basalt river bank (`y up to 34 -> 1.09m > 0.8m`) + phosphor algae pads
  g.octagonalLayer(24, 24, 0, 2, 20, 20, 0, MAT_ROCK, UDK_PALETTE.magnetiteBlack);
  g.sculptDomeMound(12, 16, 22, 6.5, 17, 14, MAT_ROCK, UDK_PALETTE.basaltBase, UDK_PALETTE.slateWet);
  g.sculptDomeMound(12, 31, 22, 4.0, 3.5, 8.0, MAT_ROCK, UDK_PALETTE.limestoneDark, UDK_PALETTE.limestoneWarm);
  g.box(16, 2, 9, 40, 4, 39, MAT_GLOW_CRYSTAL, UDK_PALETTE.darkRiverDeep);
  g.box(19, 4, 12, 38, 4, 36, MAT_GLOW_CRYSTAL, UDK_PALETTE.darkRiverRipple);
  // Luminous emerald, aqua-mint & silver-phosphor floating algae mats
  g.octagonalLayer(24, 19, 4, 5, 6, 5, 0, MAT_GLOW_CRYSTAL, UDK_PALETTE.glowEmeraldSpore);
  g.octagonalLayer(32, 29, 4, 5, 5, 5, 0, MAT_GLOW_CRYSTAL, UDK_PALETTE.glowAquaMint);
  g.octagonalLayer(26, 29, 5, 5, 3, 3, 0, MAT_GLOW_CRYSTAL, UDK_PALETTE.fluoriteGreen);
  g.dabOnSurface(24, 6, 19, MAT_GLOW_CRYSTAL, UDK_PALETTE.moonWhiteCrystal);
  g.dabOnSurface(32, 6, 29, MAT_GLOW_CRYSTAL, UDK_PALETTE.glowGoldVein);
  g.dabOnSurface(14, 18, 26, MAT_GLOW_CRYSTAL, UDK_PALETTE.glowAzureMoss);
  g.dabOnSurface(14, 10, 18, MAT_ROCK, UDK_PALETTE.calciteCream);
  return g;
}

export const FUNGI_AND_FLORA_SPECS = [
  {
    id: 'c10_udk_fungi_cyan_canopy_shroom',
    name: '巨伞青光蘑菇',
    nameEn: 'Giant Cyan-Gill Canopy Mushroom',
    lore: '伞盖宽逾数步的下界深窟巨蕈，背部菌褶渗出冷青荧光孢粉，潮湿岩根处伴生一圈微光幼菇，夜行无需举火。',
    baseClass: 'SubterraneanStratumBiomeBase',
    stratumIndex: 4,
    rarityTier: 2,
    familyId: 'fam_c10_udk_cyan_canopy_shroom',
    voxelSizeMeters: 0.034,
    boundsHalfW: 0.78,
    boundsHalfD: 0.78,
    boundsHeight: 1.94,
    declaredPrimitives: 84,
    declaredVertices: 5400,
    tags: ['subterranean', 'c10_underdark', 'bioluminescent_fungi', 'giant_mushroom', 'spore_canopy'],
    sculptFn: sculptCyanCanopyShroom,
  },
  {
    id: 'c10_udk_fungi_twin_violet_cap_tree',
    name: '双层紫盖菌树',
    nameEn: 'Twin-Tiered Violet Cap Mushroom Tree',
    lore: '木质化灰白粗柄上下撑开两层深紫厚菌伞，伞缘垂落亮紫发光液滴，滴入苔藓岩缝时激起细碎星芒。',
    baseClass: 'SubterraneanStratumBiomeBase',
    stratumIndex: 4,
    rarityTier: 2,
    familyId: 'fam_c10_udk_violet_cap_tree',
    voxelSizeMeters: 0.034,
    boundsHalfW: 0.78,
    boundsHalfD: 0.78,
    boundsHeight: 2.18,
    declaredPrimitives: 92,
    declaredVertices: 5600,
    tags: ['subterranean', 'c10_underdark', 'bioluminescent_fungi', 'violet_shroom', 'fungal_tree'],
    sculptFn: sculptTwinVioletCapTree,
  },
  {
    id: 'c10_udk_fungi_hanging_spore_vine',
    name: '垂挂光孢子藤',
    nameEn: 'Arch-Draped Luminous Spore Vine',
    lore: '攀附钟乳石拱向下悬垂的湿润菌藤，藤节结满莹绿微光孢囊，洞风掠过便轻晃洒下雾状柔光磷粉。',
    baseClass: 'SubterraneanStratumBiomeBase',
    stratumIndex: 3,
    rarityTier: 2,
    familyId: 'fam_c10_udk_hanging_spore_vine',
    voxelSizeMeters: 0.032,
    boundsHalfW: 0.74,
    boundsHalfD: 0.64,
    boundsHeight: 1.72,
    declaredPrimitives: 76,
    declaredVertices: 5200,
    tags: ['subterranean', 'c10_underdark', 'bioluminescent_fungi', 'spore_vine', 'karst_arch'],
    sculptFn: sculptHangingSporeVine,
  },
  {
    id: 'c10_udk_fungi_lantern_glow_cluster',
    name: '灯笼微光菌簇',
    nameEn: 'Lattice-Cage Lantern Fungus Cluster',
    lore: '丛生在潮湿页岩台阶上的镂空橘黄灯笼菌群，格网状菌罩内包裹暖金发光芯体，远望宛如地底引路灯火。',
    baseClass: 'SubterraneanStratumBiomeBase',
    stratumIndex: 3,
    rarityTier: 1,
    familyId: 'fam_c10_udk_lantern_cluster',
    voxelSizeMeters: 0.030,
    boundsHalfW: 0.66,
    boundsHalfD: 0.66,
    boundsHeight: 1.08,
    declaredPrimitives: 78,
    declaredVertices: 5200,
    tags: ['subterranean', 'c10_underdark', 'bioluminescent_fungi', 'lantern_fungus', 'warm_glow'],
    sculptFn: sculptLanternGlowCluster,
  },
  {
    id: 'c10_udk_fungi_coral_jade_tuft',
    name: '珊瑚状白玉菌',
    nameEn: 'Branching White-Jade Coral Fungus',
    lore: '在钙化潮湿岩面分枝生长的乳白脆嫩菌丛，顶端泛着淡青玉泽荧光，折断面清脆多汁且散出清冽草木气息。',
    baseClass: 'SubterraneanStratumBiomeBase',
    stratumIndex: 2,
    rarityTier: 2,
    familyId: 'fam_c10_udk_coral_jade_fungus',
    voxelSizeMeters: 0.030,
    boundsHalfW: 0.66,
    boundsHalfD: 0.66,
    boundsHeight: 1.32,
    declaredPrimitives: 80,
    declaredVertices: 5200,
    tags: ['subterranean', 'c10_underdark', 'bioluminescent_fungi', 'coral_fungus', 'white_jade'],
    sculptFn: sculptCoralJadeTuft,
  },
  {
    id: 'c10_udk_fungi_mist_puffball_mound',
    name: '喷雾灰马勃菌',
    nameEn: 'Spore-Plume Gray Puffball Mound',
    lore: '贴地鼓起的灰褐皮质巨型马勃菌包，顶部裂口随气压起伏间歇喷出淡金荧光孢雾，踩踏岩边即可听见噗嗤闷响。',
    baseClass: 'SubterraneanStratumBiomeBase',
    stratumIndex: 4,
    rarityTier: 1,
    familyId: 'fam_c10_udk_puffball_mound',
    voxelSizeMeters: 0.030,
    boundsHalfW: 0.66,
    boundsHalfD: 0.66,
    boundsHeight: 1.35,
    declaredPrimitives: 74,
    declaredVertices: 5200,
    tags: ['subterranean', 'c10_underdark', 'bioluminescent_fungi', 'puffball', 'spore_mist'],
    sculptFn: sculptMistPuffballMound,
  },
  {
    id: 'c10_udk_fungi_azure_moss_carpet',
    name: '幽蓝苔藓岩毯',
    nameEn: 'Velvet Azure-Glow Moss Boulder',
    lore: '厚铺在暗河岸边玄武岩上的绒毛状幽蓝发光水苔，吸饱水汽后呈现深浅交织的天鹅绒色泽，触感绵软湿凉。',
    baseClass: 'SubterraneanStratumBiomeBase',
    stratumIndex: 2,
    rarityTier: 1,
    familyId: 'fam_c10_udk_azure_moss_carpet',
    voxelSizeMeters: 0.018,
    boundsHalfW: 0.40,
    boundsHalfD: 0.40,
    boundsHeight: 0.84,
    declaredPrimitives: 68,
    declaredVertices: 4500,
    tags: ['subterranean', 'c10_underdark', 'bioluminescent_fungi', 'azure_moss', 'riverbank'],
    sculptFn: sculptAzureMossCarpet,
  },
  {
    id: 'c10_udk_fungi_spiral_goldvein_shroom',
    name: '金纹螺旋夜蕈',
    nameEn: 'Gold-Veined Spiral Pagoda Nightcap',
    lore: '深靛色塔状菌盖表面盘绕金黄自发光脉络，菌褶间凝结琥珀色甜香露珠，是地底采药人竞相寻觅的珍稀夜蕈。',
    baseClass: 'SubterraneanStratumBiomeBase',
    stratumIndex: 4,
    rarityTier: 3,
    familyId: 'fam_c10_udk_spiral_goldvein',
    voxelSizeMeters: 0.032,
    boundsHalfW: 0.70,
    boundsHalfD: 0.70,
    boundsHeight: 1.79,
    declaredPrimitives: 86,
    declaredVertices: 5400,
    tags: ['subterranean', 'c10_underdark', 'bioluminescent_fungi', 'goldvein_nightcap', 'rare_flora'],
    sculptFn: sculptSpiralGoldveinShroom,
  },
  {
    id: 'c10_udk_fungi_mycelium_root_rock',
    name: '盘根菌丝腐岩',
    nameEn: 'Mycelium-Wrapped Weathering Rock',
    lore: '被粗壮银青色发光菌丝网层层包裹的风化灰岩块，菌索深入岩隙汲取矿质，表面错落萌发数朵朱红小伞蕈。',
    baseClass: 'SubterraneanStratumBiomeBase',
    stratumIndex: 3,
    rarityTier: 1,
    familyId: 'fam_c10_udk_mycelium_rock',
    voxelSizeMeters: 0.032,
    boundsHalfW: 0.70,
    boundsHalfD: 0.70,
    boundsHeight: 1.28,
    declaredPrimitives: 74,
    declaredVertices: 5200,
    tags: ['subterranean', 'c10_underdark', 'bioluminescent_fungi', 'mycelium_web', 'karst_rock'],
    sculptFn: sculptMyceliumRootRock,
  },
  {
    id: 'c10_udk_fungi_fan_woodear_reef',
    name: '叠生扇木耳礁',
    nameEn: 'Tiered Fan-Shelf Woodear Reef',
    lore: '沿地下渗水岩壁层层向外叠出的半透紫褐扇形菌礁，外缘滚有一线莹白亮边，雨水滑落时如梯田般逐级滴淌。',
    baseClass: 'SubterraneanStratumBiomeBase',
    stratumIndex: 3,
    rarityTier: 2,
    familyId: 'fam_c10_udk_woodear_reef',
    voxelSizeMeters: 0.032,
    boundsHalfW: 0.70,
    boundsHalfD: 0.64,
    boundsHeight: 1.40,
    declaredPrimitives: 76,
    declaredVertices: 5200,
    tags: ['subterranean', 'c10_underdark', 'bioluminescent_fungi', 'shelf_fungus', 'seepage_cliff'],
    sculptFn: sculptFanWoodearReef,
  },
  {
    id: 'c10_udk_fungi_speckled_jelly_cap',
    name: '晶斑透果冻菌',
    nameEn: 'Crystal-Speckled Translucent Jelly Fungus',
    lore: '胶质半透明冰青色肥厚菌朵，菌肉内部悬浮点点粉色与金黄荧光晶斑，轻触即微微颤动并折射四周晶洞冷光。',
    baseClass: 'SubterraneanStratumBiomeBase',
    stratumIndex: 4,
    rarityTier: 3,
    familyId: 'fam_c10_udk_speckled_jelly',
    voxelSizeMeters: 0.030,
    boundsHalfW: 0.66,
    boundsHalfD: 0.66,
    boundsHeight: 1.20,
    declaredPrimitives: 76,
    declaredVertices: 5200,
    tags: ['subterranean', 'c10_underdark', 'bioluminescent_fungi', 'jelly_fungus', 'translucent'],
    sculptFn: sculptSpeckledJellyCap,
  },
  {
    id: 'c10_udk_fungi_darkriver_glow_algae',
    name: '暗河夜光浮藻',
    nameEn: 'Subterranean River Phosphor Algae Shoal',
    lore: '聚拢在地下暗河缓湾浅滩上的碧绿夜光浮萍藻席，根须垂入黑亮河床卵石之间，水波推涌时泛起碎银般磷光。',
    baseClass: 'SubterraneanStratumBiomeBase',
    stratumIndex: 2,
    rarityTier: 2,
    familyId: 'fam_c10_udk_darkriver_algae',
    voxelSizeMeters: 0.032,
    boundsHalfW: 0.77,
    boundsHalfD: 0.77,
    boundsHeight: 1.12,
    declaredPrimitives: 70,
    declaredVertices: 5200,
    tags: ['subterranean', 'c10_underdark', 'bioluminescent_fungi', 'phosphor_algae', 'underground_river'],
    sculptFn: sculptDarkriverGlowAlgae,
  },
];
