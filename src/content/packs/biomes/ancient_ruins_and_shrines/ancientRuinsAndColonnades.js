/**
 * @file src/content/packs/biomes/ancient_ruins_and_shrines/ancientRuinsAndColonnades.js
 * Group 1 (12 landmarks): Ancient Architectural Ruins, Broken Colonnades, Sunken Gates,
 * Mosaic Courts, Amphitheater Tiers & Subterranean Stairwell Mouths (`fam_c10_first_age_ruins`).
 *
 * Strict hygiene:
 * - Zero Unicode emoji, zero middle-dot characters, zero Mithril, zero smooth primitives.
 */

import {
  MAT_EMISSIVE,
  hashRuin3,
  stampWildernessRuinGround,
  stampRuinBuildingSkirt,
  stampRuinedMasonryShell,
  carveRuinedPortal,
  stampBrokenFlutedPillar,
  createRuinOrShrineDescriptor,
} from './ruinVoxelEngine.js';
import { upgradePart1Entry } from './mastercraftPart1.js';
import { upgradePart2Entry } from './mastercraftPart2.js';

function sculptBrokenPillarColonnade(vol, pal) {
  const k = vol.k;
  stampWildernessRuinGround(vol, 13, 13, 10, 9, pal, 11);
  // Clean 2-stepped Doric stylobate platform + mossy corners + fallen fluted column drum
  vol.box(5, 1, 7, 21, 1, 19, pal.stoneDark);
  vol.box(6, 2, 8, 20, 2, 18, pal.stoneMid);
  vol.box(5, 1, 7, 8, 2, 10, pal.mossMid);
  vol.box(18, 1, 16, 21, 2, 19, pal.mossDeep);
  for (const [cx, cz, h] of [
    [7, 9, 15], [13, 9, 15], [19, 9, 9],
    [7, 17, 11], [13, 17, 7], [19, 17, 13],
  ]) {
    stampBrokenFlutedPillar(vol, cx, cz, 2, h, pal);
  }
  // Profiled Doric architrave & triglyph frieze beam spanning north intact columns + draping ivy
  vol.box(6, 15, 8, 15, 16, 10, pal.stonePale);
  vol.fineBox(6 * k, 16 * k, 8 * k - 1, 15 * k + k - 1, 16 * k + 1, 10 * k + k, pal.sandstoneWarm);
  vol.box(8, 13, 10, 11, 16, 10, pal.ivyLeaf);
  // Fallen fluted column drum resting diagonally on stylobate
  vol.fineBox(14 * k, 3 * k, 12 * k, 17 * k + 2, 4 * k + 1, 14 * k - 1, pal.stonePale);
  vol.set(17, 3, 13, pal.crystalGlow, MAT_EMISSIVE);
}

function sculptVineBrokenBelfry(vol, pal) {
  const k = vol.k;
  const bVy = vol.foundationVoxels;
  stampRuinBuildingSkirt(vol, 7, 7, 26, 26, pal);
  stampRuinedMasonryShell(vol, 8, bVy, 8, 25, bVy + 24, 25, pal, { wallThick: 2, jaggedTop: true });
  // Open arched bell-chamber louvers on all 4 upper walls + collapsed NE corner exposing hanging bell!
  vol.box(13, bVy + 14, 8, 20, bVy + 21, 9, 0);
  vol.box(13, bVy + 14, 24, 20, bVy + 21, 25, 0);
  vol.box(8, bVy + 14, 13, 9, bVy + 21, 20, 0);
  vol.box(24, bVy + 14, 13, 25, bVy + 21, 20, 0);
  vol.box(18, bVy + 18, 7, 26, bVy + 25, 15, 0);
  // Heavy oak cross-yoke beam + forged iron hanger + flared verdigris bronze bell & golden clapper
  vol.box(9, bVy + 20, 16, 24, bVy + 21, 17, pal.timberDark);
  vol.fineBox(16 * k, (bVy + 18) * k, 16 * k, 17 * k + 1, (bVy + 20) * k - 1, 17 * k + 1, pal.ironRusted);
  vol.fineBox(15 * k, (bVy + 15) * k, 15 * k, 18 * k + 1, (bVy + 18) * k - 1, 18 * k + 1, pal.bronzeVerdigris);
  vol.fineBox(14 * k + 1, (bVy + 14) * k, 14 * k + 1, 19 * k, (bVy + 15) * k - 1, 19 * k, pal.bronzeVerdigris);
  vol.fineClear(15 * k + 1, (bVy + 14) * k, 15 * k + 1, 18 * k, (bVy + 15) * k, 18 * k);
  vol.fineBox(16 * k + 1, (bVy + 13) * k + 1, 16 * k + 1, 17 * k, (bVy + 15) * k + 1, 17 * k, pal.brassTarnished);
  // Cascading climbing ivy & wildflowers along West & South walls
  vol.box(7, bVy + 3, 12, 7, bVy + 18, 15, pal.ivyLeaf);
  vol.box(11, bVy + 10, 26, 13, bVy + 21, 26, pal.ivyLeaf);
  vol.set(7, bVy + 10, 14, pal.flowerGold);
  vol.set(7, bVy + 14, 13, pal.flowerViolet);
  carveRuinedPortal(vol, 25, 2, 16, bVy, pal, 1);
}

function sculptHalfCollapsedCloister(vol, pal) {
  const bVy = vol.foundationVoxels;
  stampRuinBuildingSkirt(vol, 6, 7, 31, 26, pal);
  stampRuinedMasonryShell(vol, 7, bVy, 8, 30, bVy + 16, 25, pal, { wallThick: 2, jaggedTop: true });
  // Partially collapsed Eastern vault revealing clean terracotta voussoir ribs & fallen rubble
  vol.box(21, bVy + 9, 10, 31, bVy + 17, 23, 0);
  vol.box(10, bVy + 15, 10, 20, bVy + 16, 23, pal.brickTerracotta);
  vol.box(12, bVy + 17, 11, 18, bVy + 17, 22, pal.mossMid);
  vol.box(23, bVy, 13, 27, bVy + 2, 19, pal.stoneMid);
  vol.set(25, bVy + 3, 16, pal.flowerGold);
  carveRuinedPortal(vol, 25, 2, 15, bVy, pal, 1);
}

function sculptWeatheredReliefWall(vol, pal) {
  stampWildernessRuinGround(vol, 13, 11, 10, 7, pal, 14);
  // Clean stratified mural wall with stepped broken skyline + inlaid brass/crystal star bas-relief
  vol.box(4, 1, 9, 22, 2, 12, pal.mossDeep);
  vol.box(4, 3, 9, 22, 6, 12, pal.stoneMid);
  vol.box(4, 7, 9, 22, 10, 12, pal.stonePale);
  vol.box(6, 11, 9, 19, 12, 12, pal.stoneMid);
  vol.box(9, 13, 9, 15, 13, 12, pal.stonePale);
  vol.box(14, 6, 12, 15, 11, 12, pal.crackShadow);
  // First-Age astral bas-relief on South face (z=12)
  vol.box(9, 5, 12, 17, 9, 12, pal.sandstoneWarm);
  vol.box(12, 6, 12, 14, 8, 12, pal.brassTarnished);
  vol.set(13, 7, 12, pal.crystalGlow, MAT_EMISSIVE);
  vol.box(6, 2, 13, 8, 10, 13, pal.ivyLeaf);
  vol.box(16, 1, 13, 19, 2, 15, pal.stoneDark);
}

function sculptMossySacredAltar(vol, pal) {
  stampWildernessRuinGround(vol, 12, 12, 9, 9, pal, 15);
  // Clean three-stepped octagonal moss-draped stone altar + central rainwater font
  vol.box(6, 1, 5, 18, 1, 19, pal.mossDeep);
  vol.box(5, 1, 6, 19, 1, 18, pal.stoneDark);
  vol.box(7, 2, 7, 17, 2, 17, pal.mossMid);
  vol.box(8, 3, 8, 16, 3, 16, pal.stoneMid);
  vol.box(8, 3, 15, 11, 3, 16, pal.mossLime);
  vol.box(10, 4, 10, 14, 5, 14, pal.stonePale);
  vol.box(11, 5, 11, 13, 5, 13, pal.waterClear);
  vol.set(12, 5, 12, pal.crystalGlow, MAT_EMISSIVE);
}

function sculptHalfSunkenStoneGate(vol, pal) {
  const k = vol.k;
  stampWildernessRuinGround(vol, 13, 11, 10, 7, pal, 16);
  // Marsh water seep around sunken threshold + chamfered monolithic jamb piers & rune-carved lintel
  vol.box(7, 1, 8, 19, 1, 14, pal.waterClear);
  vol.box(6, 1, 10, 9, 13, 12, pal.stoneDark);
  vol.box(17, 1, 10, 20, 12, 12, pal.stoneMid);
  // Fine inner jamb chamfers & sunken lintel inscription frieze
  vol.fineClear(9 * k - 1, 2 * k, 12 * k, 9 * k + k - 1, 12 * k - 1, 13 * k - 1);
  vol.fineClear(17 * k, 2 * k, 12 * k, 17 * k + 1, 12 * k - 1, 13 * k - 1);
  vol.box(5, 12, 9, 21, 14, 13, pal.stonePale);
  vol.box(6, 15, 9, 19, 15, 13, pal.mossMid);
  vol.fineBox(5 * k, 12 * k, 9 * k - 1, 22 * k - 1, 12 * k + 2, 13 * k + k, pal.sandstoneWarm);
  vol.box(11, 13, 13, 15, 14, 13, pal.bronzeVerdigris);
  vol.set(13, 13, 13, pal.crystalGlow, MAT_EMISSIVE);
  vol.box(6, 2, 13, 7, 11, 13, pal.ivyLeaf);
  vol.box(19, 2, 13, 20, 8, 13, pal.mossLime);
}

function sculptFallenSwordObelisk(vol, pal) {
  stampWildernessRuinGround(vol, 14, 11, 11, 7, pal, 17);
  // Broken square obelisk stump on West + toppled sword-engraved upper shaft lying East
  vol.box(4, 1, 9, 8, 7, 13, pal.stoneDark);
  vol.box(5, 7, 10, 7, 9, 12, pal.stoneMid);
  vol.box(10, 1, 9, 23, 4, 13, (vx, vy) => (vy === 4 ? pal.stonePale : pal.stoneMid));
  // Recessed bronze broadsword relief along fallen shaft top
  vol.box(12, 4, 11, 21, 4, 11, pal.bronzeVerdigris);
  vol.box(14, 4, 10, 14, 4, 12, pal.brassTarnished);
  vol.box(16, 1, 14, 19, 3, 14, pal.mossLime);
}

function sculptBrokenCheckerPavement(vol, pal) {
  stampWildernessRuinGround(vol, 12, 12, 9, 9, pal, 18);
  for (let bz = 0; bz < 4; bz += 1) {
    for (let bx = 0; bx < 4; bx += 1) {
      const x0 = 6 + bx * 3;
      const z0 = 6 + bz * 3;
      if (bx === 2 && bz === 2) {
        vol.box(x0, 1, z0, x0 + 2, 1, z0 + 2, pal.mossLime);
        vol.set(x0 + 1, 2, z0 + 1, pal.fruitAppleRed);
      } else {
        vol.box(x0, 1, z0, x0 + 2, 1, z0 + 2, ((bx + bz) & 1) === 0 ? pal.shellIvory : pal.stoneBasalt);
      }
    }
  }
  // Half-broken carved stone gaming pedestal & fallen knight piece
  vol.box(8, 2, 8, 10, 5, 10, pal.stonePale);
  vol.set(9, 6, 9, pal.brassTarnished);
  stampBrokenFlutedPillar(vol, 16, 15, 1, 8, pal);
}

function sculptCastleTurretRuin(vol, pal) {
  const bVy = vol.foundationVoxels;
  stampRuinBuildingSkirt(vol, 7, 7, 28, 28, pal);
  stampRuinedMasonryShell(vol, 8, bVy, 8, 27, bVy + 20, 27, pal, { wallThick: 2, jaggedTop: true });
  // Internal broken spiral stone stair flights hugging walls + crimson virginia creeper vines
  vol.box(10, bVy, 10, 15, bVy + 4, 13, pal.stoneDark);
  vol.box(10, bVy + 4, 13, 13, bVy + 8, 20, pal.stoneMid);
  vol.box(27, bVy + 2, 13, 28, bVy + 14, 18, (vx, vy) => ((vy & 1) === 0 ? pal.ribbonCrimson : pal.ivyLeaf));
  carveRuinedPortal(vol, 27, 2, 17, bVy, pal, 1);
}

function sculptCrackedMosaicCourt(vol, pal) {
  stampWildernessRuinGround(vol, 12, 12, 9, 9, pal, 20);
  // Colorful First-Age sun-emblem tesserae mosaic floor split by mossy root fissures
  for (let dz = -6; dz <= 6; dz += 1) {
    for (let dx = -6; dx <= 6; dx += 1) {
      if (dx === dz || dx === -dz + 1) {
        vol.set(12 + dx, 1, 12 + dz, (dx & 1) === 0 ? pal.crackShadow : pal.mossMid);
        continue;
      }
      const dist = Math.abs(dx) + Math.abs(dz);
      const col =
        dist <= 2 ? pal.brassTarnished : dist <= 4 ? pal.brickTerracotta : dist <= 6 ? pal.waterClear : pal.sandstoneWarm;
      vol.set(12 + dx, 1, 12 + dz, col);
    }
  }
  stampBrokenFlutedPillar(vol, 7, 7, 1, 9, pal);
  stampBrokenFlutedPillar(vol, 17, 7, 1, 7, pal);
}

function sculptAncientTheaterTiers(vol, pal) {
  stampWildernessRuinGround(vol, 14, 13, 11, 10, pal, 21);
  // Clean stepped amphitheater stone seating tiers embracing sunken orchestra floor
  vol.box(4, 1, 4, 24, 4, 7, pal.stonePale);
  vol.box(4, 1, 7, 7, 4, 15, pal.stonePale);
  vol.box(21, 1, 7, 24, 4, 15, pal.stonePale);
  vol.box(6, 1, 7, 22, 3, 9, pal.stoneMid);
  vol.box(7, 1, 9, 9, 3, 15, pal.stoneMid);
  vol.box(19, 1, 9, 21, 3, 15, pal.stoneMid);
  vol.box(8, 1, 9, 20, 2, 11, pal.sandstoneWarm);
  vol.box(5, 4, 5, 9, 4, 6, pal.mossMid);
  vol.box(19, 4, 5, 23, 4, 6, pal.mossLime);
  // Toppled proscenium column across stage front
  vol.box(9, 1, 17, 18, 2, 18, pal.stoneMid);
  vol.set(14, 1, 14, pal.stonePale);
  vol.set(14, 2, 14, pal.candleGlow, MAT_EMISSIVE);
}

function sculptSunkenStairwellMouth(vol, pal) {
  const bVy = vol.foundationVoxels;
  stampRuinBuildingSkirt(vol, 7, 7, 26, 28, pal);
  stampRuinedMasonryShell(vol, 8, bVy, 8, 25, bVy + 15, 25, pal, { wallThick: 2, jaggedTop: true });
  // Descending stepped dark stairwell interior + glowing blue waystone above lintel
  for (let step = 0; step < 5; step += 1) {
    vol.box(12, bVy - step, 22 - step * 2, 21, bVy, 23 - step * 2, step >= 3 ? pal.crackShadow : pal.stoneDark);
  }
  carveRuinedPortal(vol, 25, 2, 16, bVy, pal, 1);
  vol.box(15, bVy + 13, 26, 17, bVy + 14, 26, pal.crystalGlow, MAT_EMISSIVE);
}

const ANCIENT_RUIN_AND_COLONNADE_SPECS = [
  {
    ownerNum: 1001,
    id: 'c10_run_broken_pillar_colonnade',
    name: '断壁石柱阵',
    nameEn: 'Vine-Draped Broken Pillar Colonnade',
    lore: '高低参差的刻槽白石断柱斜立荒草之间，残存石梁爬满深绿常春藤，柱础积着青苔与野花。',
    category: 'biome_wonder',
    baseClass: 'BiomeAndLandformBase',
    voxelSize: 0.18,
    sx: 27, sy: 18, sz: 27,
    declaredPrimitives: 120,
    declaredVertices: 8500,
    rarityTier: 2,
    familyId: 'fam_c10_first_age_ruins',
    appearanceSignature: 'fluted_limestone_broken_columns_ivy_architrave',
    interactionPurpose: 'inspect_first_age_inscriptions',
    tags: ['ancient_ruins', 'colonnade', 'broken_pillars', 'climbing_ivy'],
    sculptFn: sculptBrokenPillarColonnade,
  },
  {
    ownerNum: 1002,
    id: 'c10_run_vine_broken_belfry',
    name: '藤蔓残钟楼',
    nameEn: 'Ivy-Wrapped Collapsed Stone Belfry',
    lore: '半边坍塌的旧纪元石砌钟楼被粗藤缠裹，豁口处悬着锈绿残钟，石缝盛开金黄与紫白野花。',
    category: 'building',
    baseClass: 'ArchitecturalMassingAndDecayBase',
    massingTopology: 'turret_gable',
    stories: 2,
    doorClearWidthM: 2.0,
    sx: 34, sy: 36, sz: 34,
    declaredPrimitives: 220,
    declaredVertices: 18000,
    rarityTier: 2,
    familyId: 'fam_c10_first_age_ruins',
    appearanceSignature: 'collapsed_stone_belfry_verdigris_bell_ivy',
    interactionPurpose: 'explore_ruined_belfry_shelter',
    tags: ['ancient_ruins', 'ruined_belfry', 'verdigris_bell', 'wildflowers'],
    sculptFn: sculptVineBrokenBelfry,
  },
  {
    ownerNum: 1003,
    id: 'c10_run_half_collapsed_cloister',
    name: '半塌拱回廊',
    nameEn: 'Half-Collapsed Vaulted Stone Cloister',
    lore: '连绵砂岩拱券仅存半壁残廊，倾颓拱顶裸露楔形老砖，阴湿墙根铺满厚绒青苔与碎瓦。',
    category: 'building',
    baseClass: 'ArchitecturalMassingAndDecayBase',
    massingTopology: 'L_wing',
    stories: 1,
    doorClearWidthM: 2.0,
    sx: 38, sy: 29, sz: 34,
    declaredPrimitives: 220,
    declaredVertices: 18500,
    rarityTier: 2,
    familyId: 'fam_c10_first_age_ruins',
    appearanceSignature: 'sandstone_ribbed_cloister_exposed_voussoir_brick',
    interactionPurpose: 'traverse_shaded_ruin_cloister',
    tags: ['ancient_ruins', 'vaulted_cloister', 'moss_masonry', 'sandstone'],
    sculptFn: sculptHalfCollapsedCloister,
  },
  {
    ownerNum: 1004,
    id: 'c10_run_weathered_relief_wall',
    name: '风化浮雕墙',
    nameEn: 'Astral Bas-Relief Fractured Wall',
    lore: '厚重灰岩断墙刻有模糊的初纪元先民星辰壁画，裂纹间垂落翠藤，墙脚散落风化剥落的雕石。',
    category: 'biome_wonder',
    baseClass: 'BiomeAndLandformBase',
    voxelSize: 0.16,
    sx: 27, sy: 15, sz: 23,
    declaredPrimitives: 100,
    declaredVertices: 6800,
    rarityTier: 2,
    familyId: 'fam_c10_first_age_ruins',
    appearanceSignature: 'weathered_mural_wall_brass_astral_inlay',
    interactionPurpose: 'decipher_ancient_mural_relief',
    tags: ['ancient_ruins', 'relief_wall', 'astral_mural', 'weathered_stone'],
    sculptFn: sculptWeatheredReliefWall,
  },
  {
    ownerNum: 1005,
    id: 'c10_run_mossy_sacred_altar',
    name: '青苔古祭台',
    nameEn: 'Moss-Overgrown Stepped Sacred Altar',
    lore: '三层八角阶梯石祭台早已被深浅青苔吞没，台心凹槽蓄着清澈雨水，四周散生蓝紫林间小花。',
    category: 'biome_wonder',
    baseClass: 'BiomeAndLandformBase',
    voxelSize: 0.15,
    sx: 25, sy: 9, sz: 25,
    declaredPrimitives: 95,
    declaredVertices: 6200,
    rarityTier: 2,
    familyId: 'fam_c10_first_age_ruins',
    appearanceSignature: 'three_tier_moss_altar_rainwater_basin',
    interactionPurpose: 'commune_at_rainwater_altar',
    tags: ['ancient_ruins', 'sacred_altar', 'moss_gradient', 'forest_clearing'],
    sculptFn: sculptMossySacredAltar,
  },
  {
    ownerNum: 1006,
    id: 'c10_run_half_sunken_stone_gate',
    name: '半沉古石门',
    nameEn: 'Half-Sunken Meadow Trilithon Gate',
    lore: '半截没入泥沼草甸的巨型门楣刻满古老铭文，倾斜门柱缠绕老藤，门下暗石泛着潮湿水光。',
    category: 'biome_wonder',
    baseClass: 'BiomeAndLandformBase',
    voxelSize: 0.18,
    sx: 27, sy: 17, sz: 23,
    declaredPrimitives: 110,
    declaredVertices: 7200,
    rarityTier: 2,
    familyId: 'fam_c10_first_age_ruins',
    appearanceSignature: 'tilted_runed_lintel_half_submerged_in_fen',
    interactionPurpose: 'pass_ancient_threshold_gate',
    tags: ['ancient_ruins', 'sunken_gate', 'trilithon', 'marsh_meadow'],
    sculptFn: sculptHalfSunkenStoneGate,
  },
  {
    ownerNum: 1007,
    id: 'c10_run_fallen_sword_obelisk',
    name: '倒塌剑尖碑',
    nameEn: 'Toppled Broadsword-Carved Obelisk',
    lore: '断裂成两截的剑纹方尖石碑横卧荒原，碑身剑槽嵌有残存青铜饰片，断口覆满黄绿壳状地衣。',
    category: 'biome_wonder',
    baseClass: 'BiomeAndLandformBase',
    voxelSize: 0.16,
    sx: 29, sy: 11, sz: 23,
    declaredPrimitives: 100,
    declaredVertices: 6600,
    rarityTier: 2,
    familyId: 'fam_c10_first_age_ruins',
    appearanceSignature: 'fractured_two_piece_obelisk_bronze_sword_groove',
    interactionPurpose: 'study_fallen_knight_obelisk',
    tags: ['ancient_ruins', 'fallen_obelisk', 'bronze_sword_relief', 'lichen'],
    sculptFn: sculptFallenSwordObelisk,
  },
  {
    ownerNum: 1008,
    id: 'c10_run_broken_checker_pavement',
    name: '残缺棋盘坪',
    nameEn: 'Cracked Marble Checkerboard Court',
    lore: '黑白双色大理石方砖残缺交错，塌陷砖缝间钻出茂密青草与小红花，角落尚留半截石雕棋座。',
    category: 'biome_wonder',
    baseClass: 'BiomeAndLandformBase',
    voxelSize: 0.16,
    sx: 25, sy: 10, sz: 25,
    declaredPrimitives: 95,
    declaredVertices: 6400,
    rarityTier: 1,
    familyId: 'fam_c10_first_age_ruins',
    appearanceSignature: 'ivory_basalt_checker_tiles_sprouting_wildflowers',
    interactionPurpose: 'solve_ancient_board_remnant',
    tags: ['ancient_ruins', 'checker_pavement', 'marble_tiles', 'wildflowers'],
    sculptFn: sculptBrokenCheckerPavement,
  },
  {
    ownerNum: 1009,
    id: 'c10_run_castle_turret_ruin',
    name: '古堡角楼基',
    nameEn: 'Creeper-Clad Bastion Turret Base',
    lore: '残存两层厚壁花岗岩角楼地基，螺旋残阶通向坍塌垛口，外墙裂隙攀满红叶爬山虎与苍绿苔斑。',
    category: 'building',
    baseClass: 'ArchitecturalMassingAndDecayBase',
    massingTopology: 'turret_gable',
    stories: 2,
    doorClearWidthM: 2.0,
    sx: 36, sy: 32, sz: 36,
    declaredPrimitives: 220,
    declaredVertices: 18500,
    rarityTier: 2,
    familyId: 'fam_c10_first_age_ruins',
    appearanceSignature: 'granite_turret_stump_crimson_creeper_spiral_stairs',
    interactionPurpose: 'climb_ruined_bastion_lookout',
    tags: ['ancient_ruins', 'castle_turret', 'crimson_creeper', 'granite_ruin'],
    sculptFn: sculptCastleTurretRuin,
  },
  {
    ownerNum: 1010,
    id: 'c10_run_cracked_mosaic_court',
    name: '碎彩镶石庭',
    nameEn: 'Faded Sun-Emblem Mosaic Courtyard',
    lore: '褪色蓝金与赭红碎石拼出古老太阳纹章庭院，裂缝涌出嫩草野花，残存矮柱见证昔日繁华。',
    category: 'biome_wonder',
    baseClass: 'BiomeAndLandformBase',
    voxelSize: 0.16,
    sx: 25, sy: 11, sz: 25,
    declaredPrimitives: 100,
    declaredVertices: 6600,
    rarityTier: 2,
    familyId: 'fam_c10_first_age_ruins',
    appearanceSignature: 'terracotta_turquoise_gold_mosaic_fissured_by_moss',
    interactionPurpose: 'examine_sun_mosaic_medallion',
    tags: ['ancient_ruins', 'mosaic_court', 'sun_emblem', 'tesserae'],
    sculptFn: sculptCrackedMosaicCourt,
  },
  {
    ownerNum: 1011,
    id: 'c10_run_ancient_theater_tiers',
    name: '古剧场石阶',
    nameEn: 'Ancient Stepped Amphitheater Tiers',
    lore: '依坡垒砌的扇形阶梯石座层层环抱残破乐池，石阶缝隙长满苔草，几截倒伏白石柱横陈台前。',
    category: 'biome_wonder',
    baseClass: 'BiomeAndLandformBase',
    voxelSize: 0.18,
    sx: 29, sy: 9, sz: 27,
    declaredPrimitives: 120,
    declaredVertices: 7800,
    rarityTier: 3,
    familyId: 'fam_c10_first_age_ruins',
    appearanceSignature: 'fan_stepped_limestone_seating_toppled_proscenium',
    interactionPurpose: 'perform_at_ancient_orchestra',
    tags: ['ancient_ruins', 'amphitheater', 'stepped_tiers', 'acoustic_ruin'],
    sculptFn: sculptAncientTheaterTiers,
  },
  {
    ownerNum: 1012,
    id: 'c10_run_sunken_stairwell_mouth',
    name: '地阶残入口',
    nameEn: 'Overgrown Subterranean Stairwell Mouth',
    lore: '荒草掩映的石拱门廊向下延伸出幽暗青石阶梯，门楣残存微光引路晶石，两侧护墙爬满老藤。',
    category: 'building',
    baseClass: 'ArchitecturalMassingAndDecayBase',
    massingTopology: 'courtyard_compound',
    stories: 1,
    doorClearWidthM: 2.0,
    sx: 34, sy: 27, sz: 36,
    declaredPrimitives: 210,
    declaredVertices: 17500,
    rarityTier: 3,
    familyId: 'fam_c10_first_age_ruins',
    appearanceSignature: 'vine_hidden_vault_mouth_descending_bluestone_stairs',
    interactionPurpose: 'descend_hidden_ruin_stairwell',
    tags: ['ancient_ruins', 'sunken_stairwell', 'waystone_crystal', 'vault_entrance'],
    sculptFn: sculptSunkenStairwellMouth,
  },
];

export const ANCIENT_RUIN_AND_COLONNADE_ENTRIES = Object.freeze(
  ANCIENT_RUIN_AND_COLONNADE_SPECS.map((spec) => upgradePart2Entry(upgradePart1Entry(createRuinOrShrineDescriptor(spec))))
);
