/**
 * @file src/content/packs/flora/rare_crops_orchards_and_crafts/mastercraftBlueprintsCatalog.js
 * 12 mastercraft blueprint finished artisan props and relics for Round C9
 * (`category: 'relic' | 'prop'`, `baseClass: 'IsekaiRelicAndGuildArtifactBase'`,
 * `domain: 'flora'`, `discoveryMeta.blueprintEligible: true`).
 *
 * Every craft piece exposes >= 10 distinct RGB colors across 2 material channels
 * (matte wood/ceramic/textile + metallic brass/glass/glaze), grounded at y = 0 with 0 floating voxels.
 */

import { RareHarvestVoxelVolume } from './rareHarvestVoxelMesher.js';

export function sculptMastercraftBlueprint(spec) {
  const p = spec.palette;
  const vol = new RareHarvestVoxelVolume(spec.grid.sx, spec.grid.sy, spec.grid.sz, spec.voxelSizeMeters, 2);
  const cx = vol.cx;
  const cz = vol.cz;

  // Shared artisan felt/wood base plinth & brass corner feet grounded on y = 0
  vol.box(1, 0, 1, vol.sx - 2, 1, vol.sz - 2, [p.baseDark, p.baseMid], 1);
  vol.box(1, 0, 1, 2, 1, 2, p.brassMain, 2);
  vol.box(vol.sx - 3, 0, vol.sz - 3, vol.sx - 2, 1, vol.sz - 2, p.brassMain, 2);
  vol.box(2, 1, 2, vol.sx - 3, 1, vol.sz - 3, p.inlayTrim, 1);

  const arch = spec.sculptArchetype;

  if (arch === 'tea_and_decanter_tray') {
    // Ebony/celadon tray + central teapot/decanter + 4 small tasting cups
    vol.octagonalStack(cx - 2, cz, 3, 2, 7, [p.bodyMain, p.bodyAlt], 2);
    vol.box(cx - 6, 4, cz, cx - 5, 6, cz, p.brassLight, 2);
    vol.box(cx + 1, 5, cz, cx + 2, 7, cz, p.brassMain, 2);
    vol.box(cx - 3, 8, cz - 1, cx - 1, 9, cz + 1, p.accentTop, 2);
    // 4 cups on right half
    for (const [ox, oz, cHex] of [
      [2, -3, p.detailA],
      [4, -3, p.detailB],
      [2, 2, p.detailB],
      [4, 2, p.detailC],
    ]) {
      vol.box(cx + ox, 2, cz + oz, cx + ox + 1, 4, cz + oz + 1, p.bodyMain, 2);
      vol.set(cx + ox, 4, cz + oz, cHex, 1);
    }
  } else if (arch === 'horizontal_cask_and_box') {
    // Horizontal thermostat oak cask / tiered walnut box / rattan picnic hamper with brass straps
    vol.box(3, 2, 3, vol.sx - 4, 9, vol.sz - 4, [p.bodyMain, p.bodyAlt], 1);
    vol.box(4, 10, 4, vol.sx - 5, 11, vol.sz - 5, p.accentTop, 1);
    // Brass hoop straps & front spigot/clasp + top handle
    vol.box(4, 2, 2, 5, 9, vol.sz - 3, p.brassMain, 2);
    vol.box(vol.sx - 6, 2, 2, vol.sx - 5, 9, vol.sz - 3, p.brassMain, 2);
    vol.box(cx - 1, 4, vol.sz - 3, cx + 1, 6, vol.sz - 2, p.brassLight, 2);
    vol.box(cx - 3, 11, cz, cx + 3, 13, cz, p.detailA, 1);
    vol.box(cx - 1, 2, vol.sz - 2, cx + 1, 2, vol.sz - 1, p.detailB, 2);
    vol.set(3, 9, vol.sz - 3, p.detailC, 1);
  } else if (arch === 'terrarium_and_siphon') {
    // Frame pillars + translucent crystal/glass chamber + brass finial & glowing burner/sprouts
    vol.box(2, 2, 2, 3, 11, 3, p.brassMain, 2);
    vol.box(vol.sx - 4, 2, 2, vol.sx - 3, 11, 3, p.brassMain, 2);
    vol.box(2, 2, vol.sz - 4, 3, 11, vol.sz - 3, p.brassMain, 2);
    vol.box(vol.sx - 4, 2, vol.sz - 4, vol.sx - 3, 11, vol.sz - 3, p.brassMain, 2);
    vol.box(4, 2, 4, vol.sx - 5, 4, vol.sz - 5, [p.detailA, p.detailB], 1);
    vol.box(3, 5, 3, vol.sx - 4, 10, vol.sz - 4, [p.bodyMain, p.bodyAlt], 2);
    vol.box(4, 11, 4, vol.sx - 5, 12, vol.sz - 5, p.accentTop, 2);
    vol.box(cx - 1, 13, cz - 1, cx + 1, 14, cz + 1, p.brassLight, 2);
    vol.set(cx, 5, cz + 4, p.detailC, 1);
  } else if (arch === 'stove_and_mortar') {
    // Sculpted clay teastove / boat-shaped brass spice mortar + ember/roller + kettle/pestle
    vol.octagonalStack(cx, cz, 4, 2, 6, [p.bodyMain, p.bodyAlt], 1);
    vol.box(cx - 2, 3, vol.sz - 3, cx + 2, 4, vol.sz - 2, p.detailA, 2);
    vol.octagonalStack(cx, cz, 3, 7, 10, [p.accentTop, p.brassMain], 2);
    vol.box(cx + 3, 8, cz, cx + 5, 9, cz, p.brassLight, 2);
    vol.box(cx - 1, 11, cz - 1, cx + 1, 12, cz + 1, p.detailB, 2);
    vol.box(2, 2, 2, 4, 3, 4, p.detailC, 1);
  } else {
    // 'display_rack_and_tome' (painted porcelain plate rack / beeswax seal case / illustrated almanac tome)
    vol.box(2, 2, 3, vol.sx - 3, 4, vol.sz - 3, [p.bodyMain, p.bodyAlt], 1);
    vol.box(3, 5, 3, vol.sx - 4, 9, 5, [p.accentTop, p.detailA], 1);
    vol.box(4, 6, 5, cx - 1, 10, 7, p.detailB, 2);
    vol.box(cx + 1, 6, 5, vol.sx - 5, 10, 7, p.detailC, 2);
    vol.box(4, 4, 8, cx, 5, vol.sz - 4, p.brassMain, 2);
    vol.box(cx + 1, 4, 8, vol.sx - 4, 5, vol.sz - 4, p.brassLight, 2);
  }

  return vol;
}

export const MASTERCRAFT_BLUEPRINTS_SPECS = Object.freeze([
  {
    id: 'c9_har_cloisonne_tea_set',
    name: '掐釉茶具组',
    nameEn: 'Cloisonne Enamel Tea Service',
    lore: '铜胎掐丝填烧孔雀蓝与鎏金缠枝纹的一壶四杯，配乌木沥水茶盘，注水断水利落且握感温润不烫手。',
    category: 'relic',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    sculptArchetype: 'tea_and_decanter_tray',
    rarityTier: 4,
    guildRank: 'C',
    familyId: 'fam_c9_artisan_blueprint',
    variantId: 'var_cloisonne_teaset',
    appearanceSignature: 'sig_c9_peacock_cloisonne_tray',
    biomeTags: ['tea_pavilion', 'manor_parlor'],
    climateTags: ['all_season', 'indoor_hearth'],
    cultureTags: ['concord_emerald_bough', 'kingdom_morningstar'],
    voxelSizeMeters: 0.025,
    grid: { sx: 16, sy: 12, sz: 14 },
    declaredPrimitives: 24,
    declaredVertices: 1500,
    tags: ['c9', 'mastercraft', 'blueprint', 'tea_set', 'cloisonne', 'slow_life'],
    palette: {
      baseDark: 0x1e1b18,
      baseMid: 0x3b2f2f,
      inlayTrim: 0x78350f,
      brassMain: 0xd97706,
      brassLight: 0xfacc15,
      bodyMain: 0x0284c7,
      bodyAlt: 0x0369a1,
      accentTop: 0xf59e0b,
      detailA: 0x10b981,
      detailB: 0x38bdf8,
      detailC: 0xe11d48,
    },
  },
  {
    id: 'c9_har_thermostat_wine_cask',
    name: '恒温藏酒桶',
    nameEn: 'Frost-Core Thermostat Wine Cask',
    lore: '双层厚白橡木桶箍着锻铜箍带与冰晶夹层塞，龙头配有黄铜滴酒托盘，盛夏亦能长久锁住佳酿窖温。',
    category: 'prop',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    sculptArchetype: 'horizontal_cask_and_box',
    rarityTier: 3,
    guildRank: 'D',
    familyId: 'fam_c9_artisan_blueprint',
    variantId: 'var_thermostat_cask',
    appearanceSignature: 'sig_c9_copperhoop_chill_cask',
    biomeTags: ['wine_cellar', 'tavern_counter'],
    climateTags: ['cool_cellar', 'warm_summer'],
    cultureTags: ['commonwealth_copperanvil', 'kingdom_morningstar'],
    voxelSizeMeters: 0.035,
    grid: { sx: 16, sy: 15, sz: 16 },
    declaredPrimitives: 24,
    declaredVertices: 1850,
    tags: ['c9', 'mastercraft', 'blueprint', 'wine_cask', 'brewing_craft', 'slow_life'],
    palette: {
      baseDark: 0x3e2723,
      baseMid: 0x4e342e,
      inlayTrim: 0x6d4c41,
      brassMain: 0xb45309,
      brassLight: 0xf59e0b,
      bodyMain: 0x8d6e63,
      bodyAlt: 0x795548,
      accentTop: 0x5d4037,
      detailA: 0x38bdf8,
      detailB: 0xbae6fd,
      detailC: 0x991b1b,
    },
  },
  {
    id: 'c9_har_glass_seedling_terrarium',
    name: '玻璃育苗箱',
    nameEn: 'Beveled Glass Seedling Terrarium',
    lore: '榫卯红松底座镶嵌斜顶透光净玻璃窗格，箱内铺着保湿苔泥与铜制喷雾小壶，娇贵奇花异草四季皆可发芽。',
    category: 'prop',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    sculptArchetype: 'terrarium_and_siphon',
    rarityTier: 3,
    guildRank: 'D',
    familyId: 'fam_c9_artisan_blueprint',
    variantId: 'var_glass_terrarium',
    appearanceSignature: 'sig_c9_pine_glass_wardian_case',
    biomeTags: ['sunroom_garden', 'greenhouse_bench'],
    climateTags: ['humid_warm', 'all_season'],
    cultureTags: ['concord_emerald_bough', 'neutral_clockwork_relic_expedition'],
    voxelSizeMeters: 0.03,
    grid: { sx: 16, sy: 16, sz: 14 },
    declaredPrimitives: 24,
    declaredVertices: 1500,
    tags: ['c9', 'mastercraft', 'blueprint', 'terrarium', 'horticulture', 'slow_life'],
    palette: {
      baseDark: 0x5c341e,
      baseMid: 0x7c4728,
      inlayTrim: 0x3f2e21,
      brassMain: 0xb45309,
      brassLight: 0xfbbf24,
      bodyMain: 0xbae6fd,
      bodyAlt: 0xe0f2fe,
      accentTop: 0x7dd3fc,
      detailA: 0x15803d,
      detailB: 0x84cc16,
      detailC: 0xf43f5e,
    },
  },
  {
    id: 'c9_har_brass_siphon_coffeepot',
    name: '黄铜咖啡壶',
    nameEn: 'Hammered Brass Siphon Coffeepot',
    lore: '手工捶打黄铜支架托起上下双层耐热玻壶，底座酒精灯燃起幽蓝小火，萃出的深焙咖啡醇香浓郁无渣。',
    category: 'relic',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    sculptArchetype: 'terrarium_and_siphon',
    rarityTier: 3,
    guildRank: 'C',
    familyId: 'fam_c9_artisan_blueprint',
    variantId: 'var_siphon_coffeepot',
    appearanceSignature: 'sig_c9_brass_vacuum_siphon',
    biomeTags: ['study_desk', 'guild_salon'],
    climateTags: ['all_season', 'morning_mist'],
    cultureTags: ['neutral_clockwork_relic_expedition', 'kingdom_greyharbor_south'],
    voxelSizeMeters: 0.025,
    grid: { sx: 14, sy: 16, sz: 14 },
    declaredPrimitives: 24,
    declaredVertices: 1500,
    tags: ['c9', 'mastercraft', 'blueprint', 'coffeepot', 'brass_craft', 'slow_life'],
    palette: {
      baseDark: 0x3b2314,
      baseMid: 0x5c3820,
      inlayTrim: 0x784b2c,
      brassMain: 0xd97706,
      brassLight: 0xfacc15,
      bodyMain: 0x451a03,
      bodyAlt: 0xe0f2fe,
      accentTop: 0x92400e,
      detailA: 0x38bdf8,
      detailB: 0x2563eb,
      detailC: 0xf8fafc,
    },
  },
  {
    id: 'c9_har_walnut_tiered_lunchbox',
    name: '胡桃木食盒',
    nameEn: 'Black Walnut Three-Tier Food Box',
    lore: '油润黑胡桃木精制的三层提梁食盒，边角包嵌黄铜如意云片并设透气暗格，远足野餐仍能保持饭菜温热。',
    category: 'prop',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    sculptArchetype: 'horizontal_cask_and_box',
    rarityTier: 2,
    guildRank: 'E',
    familyId: 'fam_c9_artisan_blueprint',
    variantId: 'var_walnut_lunchbox',
    appearanceSignature: 'sig_c9_tiered_walnut_carrier',
    biomeTags: ['country_trail', 'courtyard_table'],
    climateTags: ['clear_spring', 'clear_autumn'],
    cultureTags: ['kingdom_morningstar', 'kingdom_greyharbor_south'],
    voxelSizeMeters: 0.025,
    grid: { sx: 14, sy: 15, sz: 14 },
    declaredPrimitives: 24,
    declaredVertices: 1850,
    tags: ['c9', 'mastercraft', 'blueprint', 'lunchbox', 'woodworking', 'slow_life'],
    palette: {
      baseDark: 0x291d16,
      baseMid: 0x3f2d21,
      inlayTrim: 0x5c4130,
      brassMain: 0xd97706,
      brassLight: 0xfde047,
      bodyMain: 0x4a3222,
      bodyAlt: 0x63442f,
      accentTop: 0x7c563c,
      detailA: 0x991b1b,
      detailB: 0xfef3c7,
      detailC: 0x15803d,
    },
  },
  {
    id: 'c9_har_celadon_wine_decanter',
    name: '青纹醒酒器',
    nameEn: 'Crackle-Celadon Crystal Decanter',
    lore: '高透吹制水晶宽腹醒酒瓶配青釉冰裂纹底座，修长斜口令陈年红酒顺壁舒展呼吸，单宁柔顺果香倍增。',
    category: 'relic',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    sculptArchetype: 'tea_and_decanter_tray',
    rarityTier: 3,
    guildRank: 'D',
    familyId: 'fam_c9_artisan_blueprint',
    variantId: 'var_celadon_decanter',
    appearanceSignature: 'sig_c9_crystal_celadon_carafe',
    biomeTags: ['banquet_table', 'wine_cellar'],
    climateTags: ['all_season', 'evening_feast'],
    cultureTags: ['concord_emerald_bough', 'kingdom_morningstar'],
    voxelSizeMeters: 0.025,
    grid: { sx: 16, sy: 12, sz: 14 },
    declaredPrimitives: 24,
    declaredVertices: 1500,
    tags: ['c9', 'mastercraft', 'blueprint', 'decanter', 'glass_celadon', 'slow_life'],
    palette: {
      baseDark: 0x134e4a,
      baseMid: 0x0f766e,
      inlayTrim: 0x5eead4,
      brassMain: 0xd4a348,
      brassLight: 0xfef08a,
      bodyMain: 0x9f1239,
      bodyAlt: 0xe0f2fe,
      accentTop: 0x99f6e4,
      detailA: 0xbe123c,
      detailB: 0xf43f5e,
      detailC: 0xf8fafc,
    },
  },
  {
    id: 'c9_har_rattan_picnic_hamper',
    name: '藤编野餐篮',
    nameEn: 'Woven Rattan Gingham Picnic Hamper',
    lore: '柔韧水藤细密编织的双开盖手提篮，内衬红白格棉麻餐布并扣紧刀叉瓷盘，装满果酱面包便可出门踏青。',
    category: 'prop',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    sculptArchetype: 'horizontal_cask_and_box',
    rarityTier: 2,
    guildRank: 'E',
    familyId: 'fam_c9_artisan_blueprint',
    variantId: 'var_picnic_hamper',
    appearanceSignature: 'sig_c9_rattan_gingham_hamper',
    biomeTags: ['meadow_lawn', 'lakeside_shade'],
    climateTags: ['sunny_spring', 'warm_breeze'],
    cultureTags: ['kingdom_morningstar', 'concord_emerald_bough'],
    voxelSizeMeters: 0.028,
    grid: { sx: 16, sy: 15, sz: 14 },
    declaredPrimitives: 24,
    declaredVertices: 1850,
    tags: ['c9', 'mastercraft', 'blueprint', 'picnic_hamper', 'basketry', 'slow_life'],
    palette: {
      baseDark: 0x78350f,
      baseMid: 0x92400e,
      inlayTrim: 0xfef2f2,
      brassMain: 0xb45309,
      brassLight: 0xfbbf24,
      bodyMain: 0xd97706,
      bodyAlt: 0xb45309,
      accentTop: 0xdc2626,
      detailA: 0x7c2d12,
      detailB: 0xf8fafc,
      detailC: 0x16a34a,
    },
  },
  {
    id: 'c9_har_zisha_charcoal_teastove',
    name: '紫砂小茶炉',
    nameEn: 'Crimson Zisha Olive-Coal Teastove',
    lore: '朱泥紫砂手工拍打的矮脚风炉与侧把砂铫，炉膛橄榄炭火微红无烟，慢煮山泉水声如松风阵阵。',
    category: 'relic',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    sculptArchetype: 'stove_and_mortar',
    rarityTier: 4,
    guildRank: 'C',
    familyId: 'fam_c9_artisan_blueprint',
    variantId: 'var_zisha_teastove',
    appearanceSignature: 'sig_c9_zisha_brazier_kettle',
    biomeTags: ['bamboo_courtyard', 'cloud_pavilion'],
    climateTags: ['cool_mist', 'winter_hearth'],
    cultureTags: ['neutral_astral_monastic_order', 'concord_emerald_bough'],
    voxelSizeMeters: 0.025,
    grid: { sx: 14, sy: 14, sz: 14 },
    declaredPrimitives: 22,
    declaredVertices: 1850,
    tags: ['c9', 'mastercraft', 'blueprint', 'zisha_stove', 'tea_ceremony', 'slow_life'],
    palette: {
      baseDark: 0x292524,
      baseMid: 0x44403c,
      inlayTrim: 0x78716c,
      brassMain: 0x9a3412,
      brassLight: 0xd97706,
      bodyMain: 0x7c2d12,
      bodyAlt: 0x991b1b,
      accentTop: 0x5c2415,
      detailA: 0xff5917,
      detailB: 0xfacc15,
      detailC: 0xa8a29e,
    },
  },
  {
    id: 'c9_har_painted_porcelain_rack',
    name: '彩瓷挂盘架',
    nameEn: 'Cherrywood Painted Porcelain Rack',
    lore: '深色樱桃木立式雕花架稳稳承托三面手绘釉下彩瓷盘，盘面绘有四季麦穗与果枝，点亮膳房温馨雅致气息。',
    category: 'prop',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    sculptArchetype: 'display_rack_and_tome',
    rarityTier: 2,
    guildRank: 'E',
    familyId: 'fam_c9_artisan_blueprint',
    variantId: 'var_porcelain_rack',
    appearanceSignature: 'sig_c9_cherrywood_plate_stand',
    biomeTags: ['homestead_kitchen', 'dining_sideboard'],
    climateTags: ['all_season', 'indoor_warmth'],
    cultureTags: ['kingdom_morningstar', 'kingdom_greyharbor_south'],
    voxelSizeMeters: 0.028,
    grid: { sx: 16, sy: 13, sz: 14 },
    declaredPrimitives: 22,
    declaredVertices: 1850,
    tags: ['c9', 'mastercraft', 'blueprint', 'porcelain_rack', 'ceramics', 'slow_life'],
    palette: {
      baseDark: 0x451a03,
      baseMid: 0x7c2d12,
      inlayTrim: 0x9a3412,
      brassMain: 0xd97706,
      brassLight: 0xfde047,
      bodyMain: 0x5c2b16,
      bodyAlt: 0x78350f,
      accentTop: 0xf8fafc,
      detailA: 0x1d4ed8,
      detailB: 0x38bdf8,
      detailC: 0xe11d48,
    },
  },
  {
    id: 'c9_har_brass_spice_mortar_mill',
    name: '香料铜药碾',
    nameEn: 'Cast-Brass Boat Spice Roller Mill',
    lore: '厚重铸铜船形碾槽配双柄铁芯滚轮与小铜杵，轻易将肉豆蔻与干花椒碾成细粉，槽底暗抽盒收粉不洒分毫。',
    category: 'prop',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    sculptArchetype: 'stove_and_mortar',
    rarityTier: 3,
    guildRank: 'D',
    familyId: 'fam_c9_artisan_blueprint',
    variantId: 'var_brass_spicemill',
    appearanceSignature: 'sig_c9_brass_trough_roller_mill',
    biomeTags: ['apothecary_bench', 'spice_pantry'],
    climateTags: ['dry_indoors', 'all_season'],
    cultureTags: ['neutral_mistfen_apothecary_coven', 'commonwealth_copperanvil'],
    voxelSizeMeters: 0.025,
    grid: { sx: 14, sy: 14, sz: 14 },
    declaredPrimitives: 22,
    declaredVertices: 1850,
    tags: ['c9', 'mastercraft', 'blueprint', 'spice_mill', 'apothecary_craft', 'slow_life'],
    palette: {
      baseDark: 0x3b281a,
      baseMid: 0x5c3f28,
      inlayTrim: 0x785336,
      brassMain: 0xb45309,
      brassLight: 0xf59e0b,
      bodyMain: 0xd97706,
      bodyAlt: 0x92400e,
      accentTop: 0x475569,
      detailA: 0xfbbf24,
      detailB: 0x7c2d12,
      detailC: 0xdc2626,
    },
  },
  {
    id: 'c9_har_beeswax_seal_stamp_kit',
    name: '蜜蜡封章组',
    nameEn: 'Sandalwood Beeswax Signet Casket',
    lore: '丝绒衬垫木匣内收齐檀柄黄铜火漆章、熔蜡小铜勺与三色蜂蜡条，为私酿酒瓶与礼盒钤盖专属庄园印记。',
    category: 'relic',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    sculptArchetype: 'display_rack_and_tome',
    rarityTier: 3,
    guildRank: 'D',
    familyId: 'fam_c9_artisan_blueprint',
    variantId: 'var_beeswax_sealkit',
    appearanceSignature: 'sig_c9_velvet_waxseal_casket',
    biomeTags: ['manor_study', 'cellar_workbench'],
    climateTags: ['all_season', 'indoor_hearth'],
    cultureTags: ['kingdom_morningstar', 'neutral_astral_monastic_order'],
    voxelSizeMeters: 0.024,
    grid: { sx: 16, sy: 13, sz: 14 },
    declaredPrimitives: 22,
    declaredVertices: 1850,
    tags: ['c9', 'mastercraft', 'blueprint', 'wax_seal', 'stationery_craft', 'slow_life'],
    palette: {
      baseDark: 0x3b1d14,
      baseMid: 0x5c2d1e,
      inlayTrim: 0x7f1d1d,
      brassMain: 0xd97706,
      brassLight: 0xfacc15,
      bodyMain: 0x4a2518,
      bodyAlt: 0x6b3522,
      accentTop: 0x991b1b,
      detailA: 0xe11d48,
      detailB: 0xf59e0b,
      detailC: 0x0284c7,
    },
  },
  {
    id: 'c9_har_illustrated_almanac_tome',
    name: '手绘农事书',
    nameEn: 'Embossed Leather Farming Almanac',
    lore: '压花牛皮硬壳装帧的厚实手抄农书，麻纸内页彩绘二十四节气嫁接秘法并夹着干花标本，翻阅墨香伴着草木气。',
    category: 'relic',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    sculptArchetype: 'display_rack_and_tome',
    rarityTier: 4,
    guildRank: 'C',
    familyId: 'fam_c9_artisan_blueprint',
    variantId: 'var_farming_almanac',
    appearanceSignature: 'sig_c9_pressed_flower_almanac',
    biomeTags: ['homestead_desk', 'monastery_library'],
    climateTags: ['all_season', 'quiet_study'],
    cultureTags: ['neutral_astral_monastic_order', 'concord_emerald_bough'],
    voxelSizeMeters: 0.025,
    grid: { sx: 16, sy: 13, sz: 14 },
    declaredPrimitives: 22,
    declaredVertices: 1850,
    tags: ['c9', 'mastercraft', 'blueprint', 'almanac_tome', 'agronomy_lore', 'slow_life'],
    palette: {
      baseDark: 0x3e2723,
      baseMid: 0x5d4037,
      inlayTrim: 0x8d6e63,
      brassMain: 0xd4a348,
      brassLight: 0xfef08a,
      bodyMain: 0x14532d,
      bodyAlt: 0x166534,
      accentTop: 0xfef3c7,
      detailA: 0xf5ebe0,
      detailB: 0x15803d,
      detailC: 0xe11d48,
    },
  },
]);
