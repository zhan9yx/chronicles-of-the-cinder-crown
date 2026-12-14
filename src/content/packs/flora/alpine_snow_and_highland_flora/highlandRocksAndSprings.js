/**
 * @file src/content/packs/flora/alpine_snow_and_highland_flora/highlandRocksAndSprings.js
 * Group 3 (10 species/formations): Highland Crags, Icicle Pillars, Blue-Ice Crevasses,
 * Dwarven Boundary Cairns, Frozen Brook Cascades & Geothermal Hot-Spring Pools
 * (`fam_c10_highland_geology`) for `pack_c10_alpine_snow_and_highland_flora`.
 *
 * Every formation exposes >= 11 distinct weathered rock, moss, ice, snow, and mineral colors,
 * sits strictly at `bounds.min.y === 0`, and guarantees 6-BFS zero floating voxels.
 */

import {
  MAT_EMISSIVE,
  stampAlpineGroundPad,
  stampWeatheredRockBlock,
  createAlpineFloraDescriptor,
} from './alpineVoxelEngine.js';

function sculptRedMossBoulderPile(vol, pal) {
  stampAlpineGroundPad(vol, 9, 9, 7, 7, pal, 301);
  stampWeatheredRockBlock(vol, 4, 0, 5, 11, 6, 12, pal);
  stampWeatheredRockBlock(vol, 10, 0, 7, 15, 4, 13, pal);
  vol.box(5, 3, 4, 9, 5, 4, pal.mossRustRed);
  vol.box(11, 2, 6, 13, 3, 6, pal.mossGreen);
  vol.set(7, 2, 13, pal.barkDark);
}

function sculptWindErodedShaleOutcrop(vol, pal) {
  stampAlpineGroundPad(vol, 9, 9, 7, 6, pal, 302);
  // Horizontal wind-scoured sedimentary shale ledges with snow & lichen bands
  stampWeatheredRockBlock(vol, 3, 0, 6, 15, 3, 12, pal);
  stampWeatheredRockBlock(vol, 4, 4, 7, 13, 6, 11, pal);
  stampWeatheredRockBlock(vol, 5, 7, 7, 11, 9, 10, pal);
  vol.box(3, 4, 6, 4, 4, 11, pal.snowFresh);
  vol.set(14, 1, 8, pal.barkMid);
}

function sculptIcicleDrapedPillar(vol, pal) {
  stampAlpineGroundPad(vol, 10, 10, 7, 7, pal, 303);
  stampWeatheredRockBlock(vol, 7, 0, 7, 13, 19, 13, pal);
  // Overhanging upper rock shelf crowned with deep snow + hanging pale/deep-blue icicles
  stampWeatheredRockBlock(vol, 5, 15, 5, 15, 18, 15, pal);
  for (const [ix, iz, len] of [
    [5, 5, 5], [15, 5, 6], [5, 15, 6], [15, 15, 4],
    [10, 5, 5], [5, 10, 4], [15, 10, 5], [10, 15, 6],
  ]) {
    vol.box(ix, 15 - len, iz, ix, 14, iz, (len & 1) === 0 ? pal.icePale : pal.iceDeepBlue);
  }
  vol.box(6, 0, 6, 14, 1, 14, (vx, _y, vz) => (vol.get(vx, 1, vz) || pal.icePale));
}

function sculptBlueIceCrevasseDrift(vol, pal) {
  stampAlpineGroundPad(vol, 11, 10, 8, 7, pal, 304);
  // Twin wind-packed snowdrift flanks split by a deep luminous glacial blue-ice fault
  vol.box(4, 1, 5, 10, 7, 15, (vx, vy) => (vy >= 6 ? pal.snowFresh : ((vx & 1) === 0 ? pal.snowPacked : pal.frostRime)));
  vol.box(13, 1, 5, 18, 6, 15, (vx, vy) => (vy >= 5 ? pal.snowFresh : ((vx & 1) === 0 ? pal.snowPacked : pal.frostRime)));
  vol.box(9, 1, 6, 13, 4, 14, pal.iceDeepBlue);
  vol.box(10, 5, 8, 11, 10, 12, pal.icePale);
  vol.box(11, 5, 9, 12, 12, 11, pal.iceDeepBlue, MAT_EMISSIVE);
  stampWeatheredRockBlock(vol, 4, 0, 4, 7, 2, 6, pal);
}

function sculptHotspringSteamPool(vol, pal) {
  stampAlpineGroundPad(vol, 12, 12, 9, 9, pal, 305);
  // Snow-rimmed basalt basin enclosing a warm turquoise geothermal pool & travertine ledges
  stampWeatheredRockBlock(vol, 4, 0, 4, 20, 3, 20, pal);
  vol.box(7, 2, 7, 17, 3, 17, pal.birchWhite); // travertine sinter rim
  vol.box(8, 2, 8, 16, 2, 16, pal.iceDeepBlue);
  vol.box(9, 2, 9, 15, 2, 15, pal.icePale, MAT_EMISSIVE);
  vol.set(12, 2, 12, pal.thermalGlow, MAT_EMISSIVE);
  // Connected rising white steam plumes anchored directly to pool surface (vy=3..8)
  for (const [sx, sz, h] of [[10, 10, 7], [13, 12, 8], [11, 14, 6]]) {
    for (let vy = 3; vy <= h; vy += 1) {
      vol.set(sx, vy, sz, (vy & 1) === 0 ? pal.steamMist : pal.snowFresh);
    }
  }
}

function sculptSulfurWarmMudSpring(vol, pal) {
  stampAlpineGroundPad(vol, 11, 11, 8, 8, pal, 306);
  stampWeatheredRockBlock(vol, 4, 0, 4, 18, 2, 18, pal, { snowCap: false });
  // Bright yellow sulfur crystalline collar + bubbling warm slate-brown mud vent
  vol.box(6, 2, 6, 16, 2, 16, (vx, _y, vz) => (((vx + vz) & 1) === 0 ? pal.sulfurGold : pal.lichenOchre));
  vol.box(8, 2, 8, 14, 2, 14, pal.barkMid);
  vol.box(10, 2, 10, 12, 3, 12, pal.thermalGlow, MAT_EMISSIVE);
  // Connected rising geothermal vapor wisp
  vol.box(11, 4, 11, 11, 7, 11, pal.steamMist);
  vol.box(4, 3, 4, 6, 3, 6, pal.snowFresh);
}

function sculptSnowcladGraniteMegalith(vol, pal) {
  stampAlpineGroundPad(vol, 9, 9, 7, 7, pal, 307);
  stampWeatheredRockBlock(vol, 4, 0, 5, 14, 8, 13, pal);
  stampWeatheredRockBlock(vol, 6, 8, 6, 12, 10, 11, pal);
  // Windward frost-rime crust on -X face & sheltered green moss pocket on +X base
  vol.box(4, 2, 6, 4, 7, 12, pal.frostRime);
  vol.box(14, 1, 7, 14, 3, 11, pal.mossTender);
  vol.set(13, 1, 13, pal.barkDark);
}

function sculptDwarvenBoundaryCairn(vol, pal) {
  stampAlpineGroundPad(vol, 8, 8, 6, 6, pal, 308);
  // Stepped Copperanvil basalt boundary cairn + bronze rune plaque + warm guide lantern
  stampWeatheredRockBlock(vol, 4, 0, 4, 12, 3, 12, pal);
  stampWeatheredRockBlock(vol, 5, 4, 5, 11, 7, 11, pal);
  stampWeatheredRockBlock(vol, 6, 8, 6, 10, 11, 10, pal);
  vol.box(7, 5, 11, 9, 6, 11, pal.larchGold); // bronze boundary plaque
  vol.box(7, 12, 7, 9, 13, 9, pal.rockBasalt);
  vol.set(8, 13, 8, pal.thermalGlow, MAT_EMISSIVE);
  vol.set(8, 14, 8, pal.snowFresh);
}

function sculptFrozenCascadeBrookRock(vol, pal) {
  stampAlpineGroundPad(vol, 9, 9, 7, 7, pal, 309);
  stampWeatheredRockBlock(vol, 3, 0, 4, 15, 7, 10, pal);
  stampWeatheredRockBlock(vol, 4, 0, 10, 14, 3, 14, pal);
  // Stepped frozen blue-ice waterfall cascade tumbling from z=8 down to z=15
  vol.box(7, 7, 7, 11, 7, 10, pal.iceDeepBlue);
  vol.box(7, 4, 10, 11, 7, 11, pal.icePale);
  vol.box(7, 1, 11, 11, 4, 14, pal.iceDeepBlue);
  vol.box(8, 1, 14, 10, 1, 15, pal.snowFresh);
  vol.set(6, 2, 13, pal.mossTender);
}

function sculptCrowPerchWeatheredCrag(vol, pal) {
  stampAlpineGroundPad(vol, 9, 9, 7, 6, pal, 310);
  stampWeatheredRockBlock(vol, 5, 0, 6, 12, 11, 12, pal);
  // Cantilevered upper rock ledge + twig rook-perch nest trace & orange crustose lichen
  stampWeatheredRockBlock(vol, 5, 9, 8, 15, 11, 12, pal);
  vol.box(12, 12, 9, 14, 12, 11, pal.barkDark);
  vol.set(13, 12, 10, pal.tussockStraw);
  vol.box(5, 5, 12, 8, 7, 12, pal.lichenOchre);
}

const HIGHLAND_ROCK_AND_SPRING_SPECS = [
  {
    id: 'c10_alp_red_moss_boulder_pile',
    name: '红苔高原岩',
    nameEn: 'Rust-Moss Highland Granite Cluster',
    lore: '棱角分明的灰黑高原花岗岩块层叠相倚，背风岩面爬满铁锈红与黄绿苔藓，顶积皑皑新雪。',
    category: 'prop',
    isSolid: true,
    voxelSize: 0.14,
    sx: 19, sy: 10, sz: 19,
    declaredPrimitives: 46,
    declaredVertices: 2600,
    rarityTier: 0,
    familyId: 'fam_c10_highland_geology',
    appearanceSignature: 'angular_granite_boulders_rust_moss_snow_cap',
    interactionPurpose: 'highland_boulder_cover',
    tags: ['alpine_flora', 'highland_rock', 'red_moss_boulder', 'granite'],
    sculptFn: sculptRedMossBoulderPile,
  },
  {
    id: 'c10_alp_wind_eroded_shale_outcrop',
    name: '风蚀层页岩',
    nameEn: 'Wind-Scoured Stratified Shale Outcrop',
    lore: '经年山风砂砾雕琢出深浅交错的水平页岩层理，阶状岩台积留薄雪，岩脚生长耐旱灰绿地衣。',
    category: 'prop',
    isSolid: true,
    voxelSize: 0.14,
    sx: 19, sy: 12, sz: 19,
    declaredPrimitives: 48,
    declaredVertices: 2700,
    rarityTier: 0,
    familyId: 'fam_c10_highland_geology',
    appearanceSignature: 'horizontal_shale_ledges_with_snow_shelves',
    interactionPurpose: 'stratified_rock_landmark',
    tags: ['alpine_flora', 'highland_rock', 'shale_outcrop', 'wind_eroded'],
    sculptFn: sculptWindErodedShaleOutcrop,
  },
  {
    id: 'c10_alp_icicle_draped_pillar',
    name: '冰棱垂石柱',
    nameEn: 'Icicle-Curtained Basalt Pillar',
    lore: '高耸青灰玄武石柱顶冠厚雪，四壁岩檐垂挂长短错落的透亮蓝白冰棱，柱底凝结光滑冰壳。',
    category: 'biome_wonder',
    isSolid: true,
    voxelSize: 0.16,
    sx: 21, sy: 22, sz: 21,
    declaredPrimitives: 110,
    declaredVertices: 7200,
    rarityTier: 1,
    familyId: 'fam_c10_highland_geology',
    appearanceSignature: 'basalt_monolith_draped_in_translucent_icicles',
    interactionPurpose: 'frost_pass_pillar_landmark',
    tags: ['alpine_flora', 'highland_rock', 'icicle_pillar', 'frost_crag'],
    sculptFn: sculptIcicleDrapedPillar,
  },
  {
    id: 'c10_alp_blue_ice_crevasse_drift',
    name: '蓝冰裂雪堆',
    nameEn: 'Glacial Blue-Ice Fault Snowdrift',
    lore: '风积厚雪堆裂开深邃幽蓝的万年古冰断层，晶莹冰棱自裂口斜指天空，底座嵌有冻裂碎岩。',
    category: 'biome_wonder',
    isSolid: true,
    voxelSize: 0.16,
    sx: 23, sy: 15, sz: 21,
    declaredPrimitives: 105,
    declaredVertices: 6800,
    rarityTier: 2,
    familyId: 'fam_c10_highland_geology',
    appearanceSignature: 'split_snowdrift_revealing_deep_azure_glacier_ice',
    interactionPurpose: 'glacial_ice_harvest_node',
    tags: ['alpine_flora', 'blue_ice', 'snowdrift_crevasse', 'glacier'],
    sculptFn: sculptBlueIceCrevasseDrift,
  },
  {
    id: 'c10_alp_hotspring_steam_pool',
    name: '温泉蒸汽池',
    nameEn: 'Snow-Rimmed Travertine Hot-Spring Pool',
    lore: '覆雪山岩围拢一汪碧蓝微泛暖光的地热温泉，池壁凝结奶白钙华与绿苔，水面升腾袅袅白汽。',
    category: 'biome_wonder',
    isSolid: true,
    voxelSize: 0.16,
    sx: 25, sy: 11, sz: 25,
    declaredPrimitives: 120,
    declaredVertices: 7600,
    rarityTier: 2,
    familyId: 'fam_c10_highland_geology',
    appearanceSignature: 'turquoise_thermal_pool_white_travertine_steam',
    interactionPurpose: 'geothermal_cold_recovery',
    tags: ['alpine_flora', 'hotspring_pool', 'geothermal_steam', 'travertine'],
    sculptFn: sculptHotspringSteamPool,
  },
  {
    id: 'c10_alp_sulfur_warm_mud_spring',
    name: '硫磺暖泥泉',
    nameEn: 'Sulfur-Rimmed Geothermal Mud Vent',
    lore: '灰褐火山岩环绕咕嘟冒气的暖灰泥浆泉眼，泉沿沉积明黄硫磺结晶与赭红矿斑，外圈积雪消融。',
    category: 'biome_wonder',
    isSolid: true,
    voxelSize: 0.15,
    sx: 23, sy: 10, sz: 23,
    declaredPrimitives: 110,
    declaredVertices: 6800,
    rarityTier: 2,
    familyId: 'fam_c10_highland_geology',
    appearanceSignature: 'crystalline_yellow_sulfur_collar_warm_mud_vent',
    interactionPurpose: 'sulfur_mineral_gathering',
    tags: ['alpine_flora', 'sulfur_spring', 'geothermal_mud', 'mineral_vent'],
    sculptFn: sculptSulfurWarmMudSpring,
  },
  {
    id: 'c10_alp_snowclad_granite_megalith',
    name: '覆雪花岗砾',
    nameEn: 'Glacial Erratic Snowclad Megalith',
    lore: '冰川搬运遗留的斑驳灰白花岗巨砾稳卧冻土，迎风面结满白霜硬雪，背阴岩窝藏着翠绿寒苔。',
    category: 'prop',
    isSolid: true,
    voxelSize: 0.15,
    sx: 19, sy: 13, sz: 19,
    declaredPrimitives: 48,
    declaredVertices: 2800,
    rarityTier: 0,
    familyId: 'fam_c10_highland_geology',
    appearanceSignature: 'rime_crusted_erratic_granite_boulder_moss_hollow',
    interactionPurpose: 'highland_windbreak_boulder',
    tags: ['alpine_flora', 'highland_rock', 'granite_megalith', 'glacial_erratic'],
    sculptFn: sculptSnowcladGraniteMegalith,
  },
  {
    id: 'c10_alp_dwarven_boundary_cairn',
    name: '古矮人界石',
    nameEn: 'Copperanvil Ancient Boundary Cairn',
    lore: '铜砧山国先民垒砌的阶梯状玄武界石堆，中嵌青铜铭牌与微亮引路矿灯，石缝积满风雪黄苔。',
    category: 'prop',
    isSolid: true,
    voxelSize: 0.13,
    sx: 17, sy: 16, sz: 17,
    declaredPrimitives: 52,
    declaredVertices: 2800,
    rarityTier: 1,
    familyId: 'fam_c10_highland_geology',
    appearanceSignature: 'stepped_basalt_cairn_bronze_plaque_guide_lamp',
    interactionPurpose: 'mountain_pass_waystone',
    tags: ['alpine_flora', 'dwarven_cairn', 'boundary_stone', 'copperanvil'],
    sculptFn: sculptDwarvenBoundaryCairn,
  },
  {
    id: 'c10_alp_frozen_cascade_brook_rock',
    name: '山涧冰跌石',
    nameEn: 'Frozen Brook Cascade Ledge Rock',
    lore: '阶状溪涧青石间凝结着半冻幽蓝冰瀑与洁白雪沫，石畔湿苔犹带暗绿生机，重现寒山涧景。',
    category: 'prop',
    isSolid: true,
    voxelSize: 0.14,
    sx: 19, sy: 10, sz: 19,
    declaredPrimitives: 50,
    declaredVertices: 2800,
    rarityTier: 1,
    familyId: 'fam_c10_highland_geology',
    appearanceSignature: 'frozen_blue_waterfall_over_mossy_brook_ledges',
    interactionPurpose: 'frozen_stream_scenery',
    tags: ['alpine_flora', 'frozen_cascade', 'brook_rock', 'ice_ledge'],
    sculptFn: sculptFrozenCascadeBrookRock,
  },
  {
    id: 'c10_alp_crow_perch_weathered_crag',
    name: '栖鸦风化岩',
    nameEn: 'Rook-Perch Overhanging Weathered Crag',
    lore: '孤立山道的嶙峋风化褐岩探出平缓石檐，顶覆残雪与枯枝鸟巢痕迹，岩腰点缀橙黄壳状地衣。',
    category: 'prop',
    isSolid: true,
    voxelSize: 0.14,
    sx: 19, sy: 14, sz: 19,
    declaredPrimitives: 50,
    declaredVertices: 2800,
    rarityTier: 1,
    familyId: 'fam_c10_highland_geology',
    appearanceSignature: 'overhanging_crag_orange_lichen_twig_eyrie',
    interactionPurpose: 'mountain_trail_perch_rock',
    tags: ['alpine_flora', 'weathered_crag', 'orange_lichen', 'highland_rock'],
    sculptFn: sculptCrowPerchWeatheredCrag,
  },
];

export const HIGHLAND_ROCK_AND_SPRING_ENTRIES = Object.freeze(
  HIGHLAND_ROCK_AND_SPRING_SPECS.map((spec) => createAlpineFloraDescriptor(spec))
);
