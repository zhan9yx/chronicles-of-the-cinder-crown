/**
 * @file src/content/packs/subterranean/underdark_fungi_and_crystals/sculptorsFungiAndFlora.js
 * Procedural 3D micro-voxel sculptors & specifications for Group 1 (12 items):
 * Giant Bioluminescent Fungi & Spore Flora (`SubterraneanStratumBiomeBase`).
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

function sculptCyanCanopyShroom() {
  const g = new UnderdarkVoxelGrid(22, 24, 22, 0.12);
  g.sculptCavernBedrock(11, 11, 8, 8, UDK_PALETTE.glowAzureMoss, UDK_PALETTE.darkRiverDeep);
  // Ribbed ivory/taupe central stalk + side juvenile shroom + broad glowing cyan gill canopy
  g.octagonalLayer(11, 11, 3, 7, 3, 3, 0, MAT_ROCK, UDK_PALETTE.stemTaupe);
  g.octagonalLayer(11, 11, 8, 15, 2, 2, 0, MAT_ROCK, UDK_PALETTE.stemIvory);
  g.sculptGlowingMushroomCap(
    11,
    11,
    16,
    8,
    8,
    UDK_PALETTE.glowCyanBright,
    UDK_PALETTE.glowAquaMint,
    UDK_PALETTE.capIndigo,
    UDK_PALETTE.glowCyanDeep,
    UDK_PALETTE.moonWhiteCrystal
  );
  // Companion sprout mushroom anchored at root base (x = 5..7, y = 3..6)
  g.box(5, 3, 11, 6, 5, 12, MAT_ROCK, UDK_PALETTE.calciteCream);
  g.box(4, 6, 10, 7, 6, 13, MAT_GLOW_CRYSTAL, UDK_PALETTE.glowEmeraldSpore);
  return g;
}

function sculptTwinVioletCapTree() {
  const g = new UnderdarkVoxelGrid(22, 26, 22, 0.12);
  g.sculptCavernBedrock(11, 11, 8, 8, UDK_PALETTE.glowVioletBright, UDK_PALETTE.darkRiverRipple);
  // Woody grey-ivory trunk rising through lower & upper purple canopies
  g.octagonalLayer(11, 11, 3, 10, 3, 3, 0, MAT_ROCK, UDK_PALETTE.stemTaupe);
  g.sculptGlowingMushroomCap(
    11,
    11,
    11,
    7,
    7,
    UDK_PALETTE.glowVioletBright,
    UDK_PALETTE.glowMagentaPink,
    UDK_PALETTE.capVioletDark,
    UDK_PALETTE.capVioletMid,
    UDK_PALETTE.amethystLight
  );
  g.octagonalLayer(11, 11, 15, 19, 2, 2, 0, MAT_ROCK, UDK_PALETTE.stemIvory);
  g.sculptGlowingMushroomCap(
    11,
    11,
    20,
    5,
    5,
    UDK_PALETTE.glowMagentaPink,
    UDK_PALETTE.glowGoldVein,
    UDK_PALETTE.capVioletDark,
    UDK_PALETTE.amethystDeep,
    UDK_PALETTE.moonWhiteCrystal
  );
  return g;
}

function sculptHangingSporeVine() {
  const g = new UnderdarkVoxelGrid(20, 24, 18, 0.10);
  g.sculptCavernBedrock(10, 9, 8, 7, UDK_PALETTE.glowEmeraldSpore, UDK_PALETTE.darkRiverDeep);
  // Natural karst stone arch rising from left & right pillars (`y = 3..21`)
  g.box(3, 3, 7, 6, 19, 11, MAT_ROCK, UDK_PALETTE.limestoneDark);
  g.box(14, 3, 7, 17, 19, 11, MAT_ROCK, UDK_PALETTE.limestoneWarm);
  g.box(4, 18, 7, 16, 21, 11, MAT_ROCK, UDK_PALETTE.calciteCream);
  g.box(6, 21, 8, 14, 22, 10, MAT_ROCK, UDK_PALETTE.fungalTimber);
  // Hanging glowing spore vines & luminous emerald/gold spore pods dangling from arch underside
  for (const [vx, len, podHex] of [
    [7, 10, UDK_PALETTE.glowEmeraldSpore],
    [10, 13, UDK_PALETTE.glowAquaMint],
    [13, 9, UDK_PALETTE.glowGoldVein],
  ]) {
    g.box(vx, 18 - len, 9, vx, 18, 9, MAT_ROCK, UDK_PALETTE.fluoriteGreen);
    g.box(vx - 1, 18 - len, 8, vx + 1, 19 - len, 10, MAT_GLOW_CRYSTAL, podHex);
  }
  return g;
}

function sculptLanternGlowCluster() {
  const g = new UnderdarkVoxelGrid(20, 18, 20, 0.08);
  g.sculptCavernBedrock(10, 10, 8, 8, UDK_PALETTE.glowAzureMoss, UDK_PALETTE.darkRiverDeep);
  // Stepped shale terrace + cluster of three openwork amber-lantern fungi enclosing bright golden cores
  g.box(5, 3, 5, 15, 4, 14, MAT_ROCK, UDK_PALETTE.limestoneDark);
  const pods = [
    { cx: 7, cz: 8, y0: 5, h: 6, cage: UDK_PALETTE.woodearRusset, core: UDK_PALETTE.glowGoldVein },
    { cx: 12, cz: 9, y0: 5, h: 8, cage: UDK_PALETTE.amberResinDeep, core: UDK_PALETTE.glowLanternAmber },
    { cx: 9, cz: 12, y0: 5, h: 5, cage: UDK_PALETTE.travertineGold, core: UDK_PALETTE.amberResinBright },
  ];
  for (const p of pods) {
    g.box(p.cx, 4, p.cz, p.cx + 1, p.y0 + 1, p.cz + 1, MAT_ROCK, UDK_PALETTE.stemIvory);
    g.box(p.cx - 1, p.y0 + 1, p.cz - 1, p.cx + 2, p.y0 + p.h, p.cz + 2, MAT_GLOW_CRYSTAL, p.core);
    // Lattice ribs on four corners
    for (const [dx, dz] of [[-1, -1], [2, -1], [-1, 2], [2, 2]]) {
      g.box(p.cx + dx, p.y0 + 1, p.cz + dz, p.cx + dx, p.y0 + p.h + 1, p.cz + dz, MAT_ROCK, p.cage);
    }
    g.box(p.cx - 1, p.y0 + p.h, p.cz - 1, p.cx + 2, p.y0 + p.h + 1, p.cz + 2, MAT_ROCK, UDK_PALETTE.calciteIvory);
  }
  return g;
}

function sculptCoralJadeTuft() {
  const g = new UnderdarkVoxelGrid(20, 18, 20, 0.08);
  g.sculptCavernBedrock(10, 10, 8, 8, UDK_PALETTE.glowCyanDeep, UDK_PALETTE.darkRiverRipple);
  g.octagonalLayer(10, 10, 3, 4, 5, 5, 0, MAT_ROCK, UDK_PALETTE.calciteCream);
  // Branching white-jade coral fungus fronds tipped in aqua-mint & pale-cyan luminescence
  const branches = [
    [10, 4, 10, 5, 14, 6, UDK_PALETTE.calciteIvory, UDK_PALETTE.glowAquaMint],
    [10, 4, 10, 15, 15, 7, UDK_PALETTE.stemIvory, UDK_PALETTE.glowCyanBright],
    [10, 4, 10, 6, 13, 14, UDK_PALETTE.calciteIvory, UDK_PALETTE.moonWhiteCrystal],
    [10, 4, 10, 14, 14, 14, UDK_PALETTE.gypsumFrost, UDK_PALETTE.glowEmeraldSpore],
    [10, 4, 10, 10, 16, 10, UDK_PALETTE.calciteIvory, UDK_PALETTE.glowGoldVein],
  ];
  for (const [x0, y0, z0, x1, y1, z1, baseC, tipC] of branches) {
    g.steppedColumn6Connected(x0, y0, z0, x1, y1, z1, 1, 1, MAT_GLOW_CRYSTAL, baseC, tipC);
  }
  return g;
}

function sculptMistPuffballMound() {
  const g = new UnderdarkVoxelGrid(20, 18, 20, 0.08);
  g.sculptCavernBedrock(10, 10, 8, 8, UDK_PALETTE.glowEmeraldSpore, UDK_PALETTE.darkRiverDeep);
  // Swollen leathery grey-brown puffball domes with glowing crater vents & attached spore plume
  g.octagonalLayer(9, 10, 3, 5, 6, 6, 0, MAT_ROCK, UDK_PALETTE.fungalTimber);
  g.octagonalLayer(9, 10, 6, 8, 6, 6, 0, MAT_ROCK, UDK_PALETTE.puffballAsh);
  g.octagonalLayer(9, 10, 9, 10, 4, 4, 0, MAT_ROCK, UDK_PALETTE.limestoneWarm);
  // Crater rim + continuous ascending golden-green spore mist column
  g.box(8, 9, 9, 10, 11, 11, MAT_GLOW_CRYSTAL, UDK_PALETTE.glowLanternAmber);
  g.box(8, 11, 9, 10, 14, 11, MAT_GLOW_CRYSTAL, UDK_PALETTE.glowGoldVein);
  g.box(7, 14, 8, 11, 16, 12, MAT_GLOW_CRYSTAL, UDK_PALETTE.glowAquaMint);
  // Secondary side puffball anchored at x = 14..16
  g.box(13, 3, 8, 16, 6, 12, MAT_ROCK, UDK_PALETTE.stemTaupe);
  g.box(14, 6, 9, 15, 7, 11, MAT_GLOW_CRYSTAL, UDK_PALETTE.amberResinBright);
  return g;
}

function sculptAzureMossCarpet() {
  const g = new UnderdarkVoxelGrid(22, 12, 22, 0.09);
  g.sculptCavernBedrock(11, 11, 9, 9, UDK_PALETTE.glowAzureMoss, UDK_PALETTE.darkRiverDeep);
  // Undulating basalt boulders draped in multi-tone velvety azure & cyan bioluminescent moss
  g.box(4, 3, 5, 17, 4, 16, MAT_ROCK, UDK_PALETTE.limestoneDark);
  g.box(5, 4, 6, 16, 5, 15, MAT_GLOW_CRYSTAL, UDK_PALETTE.glowCyanDeep);
  g.box(6, 5, 7, 13, 6, 13, MAT_GLOW_CRYSTAL, UDK_PALETTE.glowAzureMoss);
  g.box(8, 6, 8, 12, 7, 11, MAT_GLOW_CRYSTAL, UDK_PALETTE.glowCyanBright);
  g.box(13, 5, 11, 16, 6, 14, MAT_GLOW_CRYSTAL, UDK_PALETTE.glowAquaMint);
  // Tiny dewy pearl & violet pin-mushrooms sprouting on the moss cushion
  g.box(7, 7, 9, 7, 9, 9, MAT_ROCK, UDK_PALETTE.stemIvory);
  g.box(6, 9, 8, 8, 9, 10, MAT_GLOW_CRYSTAL, UDK_PALETTE.glowVioletBright);
  g.set(14, 7, 12, MAT_GLOW_CRYSTAL, UDK_PALETTE.moonWhiteCrystal);
  return g;
}

function sculptSpiralGoldveinShroom() {
  const g = new UnderdarkVoxelGrid(20, 24, 20, 0.10);
  g.sculptCavernBedrock(10, 10, 8, 8, UDK_PALETTE.glowCyanDeep, UDK_PALETTE.darkRiverDeep);
  g.octagonalLayer(10, 10, 3, 9, 2, 2, 0, MAT_ROCK, UDK_PALETTE.stemIvory);
  g.octagonalLayer(10, 10, 6, 7, 3, 3, 0, MAT_ROCK, UDK_PALETTE.travertineGold);
  // Pagoda-like deep-indigo cap (`y = 10..21`) inlaid with spiraling golden bioluminescent veins
  for (let tier = 0; tier < 6; tier += 1) {
    const vy = 10 + tier * 2;
    const rad = Math.max(2, 7 - tier);
    const bodyHex = (tier & 1) === 0 ? UDK_PALETTE.capIndigo : UDK_PALETTE.capVioletDark;
    g.octagonalLayer(10, 10, vy, vy + 1, rad, rad, 0, MAT_ROCK, bodyHex);
    const angleIdx = tier & 3;
    const vx = angleIdx === 0 ? 10 + rad : angleIdx === 2 ? 10 - rad : 10;
    const vz = angleIdx === 1 ? 10 + rad : angleIdx === 3 ? 10 - rad : 10;
    g.box(
      Math.max(0, vx - 1),
      vy,
      Math.max(0, vz - 1),
      Math.min(19, vx + 1),
      vy + 1,
      Math.min(19, vz + 1),
      MAT_GLOW_CRYSTAL,
      tier < 3 ? UDK_PALETTE.glowGoldVein : UDK_PALETTE.glowLanternAmber
    );
  }
  g.box(9, 22, 9, 11, 23, 11, MAT_GLOW_CRYSTAL, UDK_PALETTE.amberResinBright);
  return g;
}

function sculptMyceliumRootRock() {
  const g = new UnderdarkVoxelGrid(20, 18, 20, 0.09);
  g.sculptCavernBedrock(10, 10, 8, 8, UDK_PALETTE.glowAquaMint, UDK_PALETTE.darkRiverDeep);
  // Weathered karst boulder wrapped in silver-cyan glowing mycelium cords & crimson mini-caps
  g.octagonalLayer(10, 10, 3, 10, 6, 5, 0, MAT_ROCK, UDK_PALETTE.limestoneDark);
  g.octagonalLayer(10, 10, 11, 13, 4, 4, 0, MAT_ROCK, UDK_PALETTE.limestoneWarm);
  // Criss-crossing silver-cyan mycelium veins climbing up the rock faces
  g.steppedColumn6Connected(4, 3, 10, 10, 14, 10, 0, 1, MAT_GLOW_CRYSTAL, UDK_PALETTE.glowCyanBright, UDK_PALETTE.moonWhiteCrystal);
  g.steppedColumn6Connected(15, 3, 9, 10, 14, 10, 0, 1, MAT_GLOW_CRYSTAL, UDK_PALETTE.glowAquaMint, UDK_PALETTE.calciteIvory);
  // Sprouting crimson-capped mini mushrooms on rock ledges
  g.box(6, 11, 12, 6, 13, 12, MAT_ROCK, UDK_PALETTE.stemIvory);
  g.box(5, 14, 11, 7, 14, 13, MAT_GLOW_CRYSTAL, UDK_PALETTE.crimsonRuneLamp);
  g.box(13, 11, 7, 13, 12, 7, MAT_ROCK, UDK_PALETTE.stemTaupe);
  g.box(12, 13, 6, 14, 13, 8, MAT_GLOW_CRYSTAL, UDK_PALETTE.glowLanternAmber);
  return g;
}

function sculptFanWoodearReef() {
  const g = new UnderdarkVoxelGrid(20, 20, 18, 0.09);
  g.sculptCavernBedrock(10, 9, 8, 7, UDK_PALETTE.glowCyanDeep, UDK_PALETTE.darkRiverRipple);
  // Damp vertical cliff wall at rear (`z = 4..7, y = 3..18`) + cascading fan-shaped woodear shelves
  g.box(4, 3, 4, 16, 18, 7, MAT_ROCK, UDK_PALETTE.limestoneDark);
  g.box(6, 5, 7, 14, 17, 8, MAT_ROCK, UDK_PALETTE.limestoneWarm);
  const shelves = [
    { cx: 8, vy: 6, rx: 5, rz: 4, body: UDK_PALETTE.woodearBrown, rim: UDK_PALETTE.moonWhiteCrystal },
    { cx: 12, vy: 10, rx: 5, rz: 4, body: UDK_PALETTE.woodearRusset, rim: UDK_PALETTE.glowAquaMint },
    { cx: 9, vy: 14, rx: 4, rz: 3, body: UDK_PALETTE.capVioletMid, rim: UDK_PALETTE.glowMagentaPink },
  ];
  for (const s of shelves) {
    g.box(s.cx - s.rx + 1, s.vy, 7, s.cx + s.rx - 1, s.vy + 1, 7 + s.rz, MAT_ROCK, s.body);
    g.box(s.cx - s.rx + 1, s.vy + 1, 7 + s.rz, s.cx + s.rx - 1, s.vy + 1, 8 + s.rz, MAT_GLOW_CRYSTAL, s.rim);
  }
  return g;
}

function sculptSpeckledJellyCap() {
  const g = new UnderdarkVoxelGrid(20, 18, 20, 0.08);
  g.sculptCavernBedrock(10, 10, 8, 8, UDK_PALETTE.glowVioletBright, UDK_PALETTE.darkRiverDeep);
  // Plump translucent ice-cyan gelatinous mushroom with embedded pink & gold crystal flecks
  g.octagonalLayer(10, 10, 3, 7, 3, 3, 0, MAT_GLOW_CRYSTAL, UDK_PALETTE.gypsumFrost);
  g.octagonalLayer(10, 10, 8, 11, 7, 7, 0, MAT_GLOW_CRYSTAL, UDK_PALETTE.glowCyanBright);
  g.octagonalLayer(10, 10, 12, 14, 5, 5, 0, MAT_GLOW_CRYSTAL, UDK_PALETTE.glowAquaMint);
  g.octagonalLayer(10, 10, 15, 15, 3, 3, 0, MAT_GLOW_CRYSTAL, UDK_PALETTE.moonWhiteCrystal);
  // Exposed embedded pink, gold & violet crystal speckles on outer jelly surface
  for (const [sx, sy, sz, col] of [
    [4, 10, 10, UDK_PALETTE.glowMagentaPink],
    [16, 10, 10, UDK_PALETTE.glowGoldVein],
    [10, 10, 16, UDK_PALETTE.glowMagentaPink],
    [10, 13, 14, UDK_PALETTE.glowGoldVein],
    [7, 13, 10, UDK_PALETTE.amethystLight],
    [13, 13, 10, UDK_PALETTE.glowLanternAmber],
  ]) {
    g.set(sx, sy, sz, MAT_GLOW_CRYSTAL, col);
  }
  g.box(5, 3, 13, 7, 4, 15, MAT_ROCK, UDK_PALETTE.limestoneWarm);
  return g;
}

function sculptDarkriverGlowAlgae() {
  const g = new UnderdarkVoxelGrid(22, 10, 22, 0.10);
  // Black river cobble bed (`vy = 0..1`) + dark subterranean river bay (`vy = 1..2`) + luminous floating algae mats
  g.octagonalLayer(11, 11, 0, 1, 9, 9, 0, MAT_ROCK, UDK_PALETTE.magnetiteBlack);
  g.box(3, 1, 3, 7, 3, 18, MAT_ROCK, UDK_PALETTE.basaltBase);
  g.box(4, 3, 5, 6, 4, 15, MAT_ROCK, UDK_PALETTE.slateWet);
  g.box(7, 1, 4, 18, 2, 18, MAT_GLOW_CRYSTAL, UDK_PALETTE.darkRiverDeep);
  g.box(9, 2, 6, 17, 2, 16, MAT_GLOW_CRYSTAL, UDK_PALETTE.darkRiverRipple);
  // Bioluminescent emerald, aqua-mint, silver-phosphor & gold algae pads anchored to riverbed roots
  g.box(8, 2, 7, 12, 3, 10, MAT_GLOW_CRYSTAL, UDK_PALETTE.glowEmeraldSpore);
  g.box(13, 2, 11, 16, 3, 15, MAT_GLOW_CRYSTAL, UDK_PALETTE.glowAquaMint);
  g.box(10, 3, 12, 12, 3, 14, MAT_GLOW_CRYSTAL, UDK_PALETTE.fluoriteGreen);
  g.set(11, 3, 9, MAT_GLOW_CRYSTAL, UDK_PALETTE.moonWhiteCrystal);
  g.set(14, 3, 13, MAT_GLOW_CRYSTAL, UDK_PALETTE.glowGoldVein);
  g.set(5, 4, 8, MAT_ROCK, UDK_PALETTE.limestoneWarm);
  g.set(5, 4, 12, MAT_GLOW_CRYSTAL, UDK_PALETTE.glowAzureMoss);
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
    voxelSizeMeters: 0.12,
    boundsHalfW: 1.32,
    boundsHalfD: 1.32,
    boundsHeight: 2.88,
    declaredPrimitives: 84,
    declaredVertices: 3600,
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
    voxelSizeMeters: 0.12,
    boundsHalfW: 1.32,
    boundsHalfD: 1.32,
    boundsHeight: 3.12,
    declaredPrimitives: 92,
    declaredVertices: 4200,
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
    voxelSizeMeters: 0.10,
    boundsHalfW: 1.00,
    boundsHalfD: 0.90,
    boundsHeight: 2.40,
    declaredPrimitives: 76,
    declaredVertices: 3200,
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
    voxelSizeMeters: 0.08,
    boundsHalfW: 0.80,
    boundsHalfD: 0.80,
    boundsHeight: 1.44,
    declaredPrimitives: 78,
    declaredVertices: 3100,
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
    voxelSizeMeters: 0.08,
    boundsHalfW: 0.80,
    boundsHalfD: 0.80,
    boundsHeight: 1.44,
    declaredPrimitives: 80,
    declaredVertices: 3200,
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
    voxelSizeMeters: 0.08,
    boundsHalfW: 0.80,
    boundsHalfD: 0.80,
    boundsHeight: 1.44,
    declaredPrimitives: 74,
    declaredVertices: 2900,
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
    voxelSizeMeters: 0.09,
    boundsHalfW: 0.99,
    boundsHalfD: 0.99,
    boundsHeight: 1.08,
    declaredPrimitives: 68,
    declaredVertices: 2600,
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
    voxelSizeMeters: 0.10,
    boundsHalfW: 1.00,
    boundsHalfD: 1.00,
    boundsHeight: 2.40,
    declaredPrimitives: 86,
    declaredVertices: 3500,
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
    voxelSizeMeters: 0.09,
    boundsHalfW: 0.90,
    boundsHalfD: 0.90,
    boundsHeight: 1.62,
    declaredPrimitives: 74,
    declaredVertices: 2900,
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
    voxelSizeMeters: 0.09,
    boundsHalfW: 0.90,
    boundsHalfD: 0.81,
    boundsHeight: 1.80,
    declaredPrimitives: 76,
    declaredVertices: 3000,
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
    voxelSizeMeters: 0.08,
    boundsHalfW: 0.80,
    boundsHalfD: 0.80,
    boundsHeight: 1.44,
    declaredPrimitives: 76,
    declaredVertices: 3100,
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
    voxelSizeMeters: 0.10,
    boundsHalfW: 1.10,
    boundsHalfD: 1.10,
    boundsHeight: 1.00,
    declaredPrimitives: 70,
    declaredVertices: 2700,
    tags: ['subterranean', 'c10_underdark', 'bioluminescent_fungi', 'phosphor_algae', 'underground_river'],
    sculptFn: sculptDarkriverGlowAlgae,
  },
];
