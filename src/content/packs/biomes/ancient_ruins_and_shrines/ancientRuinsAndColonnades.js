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

function sculptBrokenPillarColonnade(vol, pal) {
  stampWildernessRuinGround(vol, 13, 13, 10, 9, pal, 11);
  // Broken stepped stylobate + 6 fluted columns of varying fractured heights + ivy-draped architrave
  vol.box(5, 1, 7, 21, 2, 19, (vx, _y, vz) => (((vx + vz) % 4 === 0) ? pal.mossMid : pal.stoneMid));
  for (const [cx, cz, h] of [
    [7, 9, 15], [13, 9, 15], [19, 9, 9],
    [7, 17, 11], [13, 17, 7], [19, 17, 13],
  ]) {
    stampBrokenFlutedPillar(vol, cx, cz, 2, h, pal);
  }
  vol.box(6, 15, 8, 15, 16, 10, pal.stonePale);
  vol.box(8, 14, 10, 12, 16, 10, pal.ivyLeaf);
  vol.set(17, 3, 13, pal.crystalGlow, MAT_EMISSIVE);
}

function sculptVineBrokenBelfry(vol, pal) {
  const bVy = vol.foundationVoxels;
  stampRuinBuildingSkirt(vol, 7, 7, 26, 26, pal);
  stampRuinedMasonryShell(vol, 8, bVy, 8, 25, bVy + 24, 25, pal, { wallThick: 2, jaggedTop: true });
  // Collapsed North-East upper corner & verdigris bronze bell hung from oak yoke beam
  vol.box(19, bVy + 20, 7, 26, bVy + 25, 14, 0);
  vol.box(9, bVy + 19, 16, 23, bVy + 19, 17, pal.timberDark);
  vol.box(15, bVy + 15, 15, 18, bVy + 18, 18, pal.bronzeVerdigris);
  // Cascading ivy & blossoms along West & South walls
  vol.box(7, bVy + 3, 12, 7, bVy + 18, 15, pal.ivyLeaf);
  vol.set(7, bVy + 10, 14, pal.flowerGold);
  vol.set(7, bVy + 14, 13, pal.flowerViolet);
  carveRuinedPortal(vol, 25, 2, 16, bVy, pal, 1);
}

function sculptHalfCollapsedCloister(vol, pal) {
  const bVy = vol.foundationVoxels;
  stampRuinBuildingSkirt(vol, 6, 7, 31, 26, pal);
  stampRuinedMasonryShell(vol, 7, bVy, 8, 30, bVy + 16, 25, pal, { wallThick: 2, jaggedTop: true });
  // Partially collapsed Eastern vault revealing terracotta voussoir ribs & fallen rubble
  vol.box(21, bVy + 9, 10, 31, bVy + 17, 23, 0);
  vol.box(10, bVy + 15, 10, 20, bVy + 17, 23, (vx, _y, vz) =>
    ((vx + vz) % 3 === 0 ? pal.mossMid : pal.brickTerracotta)
  );
  vol.box(23, bVy, 13, 27, bVy + 2, 19, pal.stoneMid);
  vol.set(25, bVy + 3, 16, pal.flowerGold);
  carveRuinedPortal(vol, 25, 2, 15, bVy, pal, 1);
}

function sculptWeatheredReliefWall(vol, pal) {
  stampWildernessRuinGround(vol, 13, 11, 10, 7, pal, 14);
  // Thick ancient mural wall with stepped broken skyline + inlaid brass/lapis star relief
  vol.box(4, 1, 9, 22, 13, 12, (vx, vy, vz) => {
    if (vy >= 10 && ((vx * 3 + vz) % 5 <= 1)) return 0;
    const h = hashRuin3(vx, vy, vz, 14);
    if (h % 8 === 0) return pal.crackShadow;
    if (vy <= 3 && (h & 1) === 0) return pal.mossMid;
    return (h & 1) === 0 ? pal.stonePale : pal.stoneMid;
  });
  // First-Age astral bas-relief on South face (z=12)
  vol.box(9, 5, 12, 17, 9, 12, pal.sandstoneWarm);
  vol.box(12, 6, 12, 14, 8, 12, pal.brassTarnished);
  vol.set(13, 7, 12, pal.crystalGlow, MAT_EMISSIVE);
  vol.box(6, 2, 13, 8, 10, 13, pal.ivyLeaf);
  vol.box(16, 1, 13, 19, 2, 15, pal.stoneDark);
}

function sculptMossySacredAltar(vol, pal) {
  stampWildernessRuinGround(vol, 12, 12, 9, 9, pal, 15);
  // Three-stepped octagonal moss-draped stone altar + central rainwater font
  for (const [vy, r] of [[1, 7], [2, 5], [3, 4]]) {
    for (let dz = -r; dz <= r; dz += 1) {
      for (let dx = -r; dx <= r; dx += 1) {
        if (Math.abs(dx) + Math.abs(dz) > r + Math.floor(r * 0.45)) continue;
        const h = hashRuin3(12 + dx, vy, 12 + dz, 15) % 4;
        vol.set(12 + dx, vy, 12 + dz, h === 0 ? pal.mossDeep : h === 1 ? pal.mossLime : pal.stoneMid);
      }
    }
  }
  vol.box(10, 4, 10, 14, 5, 14, pal.stonePale);
  vol.box(11, 5, 11, 13, 5, 13, pal.waterClear);
  vol.set(12, 5, 12, pal.crystalGlow, MAT_EMISSIVE);
}

function sculptHalfSunkenStoneGate(vol, pal) {
  stampWildernessRuinGround(vol, 13, 11, 10, 7, pal, 16);
  // Marsh water seep at base + tilted half-submerged monolithic trilithon portal
  vol.box(7, 1, 8, 19, 1, 14, pal.waterClear);
  vol.box(6, 1, 10, 9, 13, 12, pal.stoneDark);
  vol.box(17, 1, 10, 20, 12, 12, pal.stoneMid);
  vol.box(5, 12, 9, 21, 15, 13, (vx, vy) => (vy === 15 ? pal.mossMid : ((vx & 1) === 0 ? pal.stonePale : pal.sandstoneWarm)));
  vol.box(11, 13, 13, 15, 14, 13, pal.bronzeVerdigris);
  vol.set(13, 13, 13, pal.crystalGlow, MAT_EMISSIVE);
  vol.box(6, 2, 13, 7, 11, 13, pal.ivyLeaf);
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
  for (let dz = -6; dz <= 6; dz += 1) {
    for (let dx = -6; dx <= 6; dx += 1) {
      const h = hashRuin3(12 + dx, 1, 12 + dz, 18);
      if (h % 7 === 0) {
        vol.set(12 + dx, 1, 12 + dz, pal.mossLime);
        if (h % 14 === 0) vol.set(12 + dx, 2, 12 + dz, pal.flowerAppleRed ?? pal.fruitAppleRed);
        continue;
      }
      const checker = (((dx + 6) >> 1) + ((dz + 6) >> 1)) & 1;
      vol.set(12 + dx, 1, 12 + dz, checker === 0 ? pal.shellIvory : pal.stoneBasalt);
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
  // Stepped semicircular amphitheater stone seating tiers embracing sunken orchestra floor
  for (let tier = 0; tier < 4; tier += 1) {
    const rOuter = 10 - tier * 2;
    const vy = 4 - tier;
    for (let dz = -rOuter; dz <= 2; dz += 1) {
      for (let dx = -rOuter; dx <= rOuter; dx += 1) {
        const d = Math.abs(dx) + Math.abs(dz);
        if (d >= rOuter - 1 && d <= rOuter + 2) {
          const h = hashRuin3(14 + dx, vy, 13 + dz, 21) % 5;
          vol.box(14 + dx, 1, 13 + dz, 14 + dx, vy, 13 + dz, h === 0 ? pal.mossMid : pal.stonePale);
        }
      }
    }
  }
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
  ANCIENT_RUIN_AND_COLONNADE_SPECS.map((spec) => createRuinOrShrineDescriptor(spec))
);
