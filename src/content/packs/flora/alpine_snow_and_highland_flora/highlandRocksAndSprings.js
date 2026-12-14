/**
 * @file src/content/packs/flora/alpine_snow_and_highland_flora/highlandRocksAndSprings.js
 * Group 3 (10 V2 sculpted formations): Highland Crags, Icicle Pillars, Blue-Ice Crevasses,
 * Dwarven Boundary Cairns, Frozen Brook Cascades & Geothermal Hot-Spring Pools
 * (`fam_c10_highland_geology`, `voxelSize: 0.032-0.035m`, 26-neighbor Baked Vertex AO)
 * for `pack_c10_alpine_snow_and_highland_flora`.
 *
 * Strict hygiene: zero Unicode emoji, zero middle-dot chars, zero Mithril, zero smooth primitives.
 */

import {
  MAT_EMISSIVE,
  polishAlpineCraftGrid,
  stampAlpineGroundPad,
  stampWeatheredRockBlock,
  createAlpineFloraDescriptor,
} from './alpineVoxelEngine.js';

function sculptRedMossBoulderPile(vol, pal) {
  stampAlpineGroundPad(vol, 13, 13, 10, 10, pal, 301);
  stampWeatheredRockBlock(vol, 5, 0, 6, 16, 12, 16, pal);
  stampWeatheredRockBlock(vol, 13, 0, 9, 22, 8, 19, pal);
  stampWeatheredRockBlock(vol, 8, 0, 14, 15, 6, 21, pal);
  vol.box(7, 6, 6, 13, 9, 7, pal.mossRustRed);
  vol.box(15, 4, 9, 20, 6, 10, pal.mossGreen);
  polishAlpineCraftGrid(vol, { ySmoothStart: 2, passes: 1, shaveBurrs: false });
}

function sculptWindErodedShaleOutcrop(vol, pal) {
  stampAlpineGroundPad(vol, 13, 13, 10, 9, pal, 302);
  stampWeatheredRockBlock(vol, 4, 0, 7, 22, 6, 19, pal, { taperSteps: 1 });
  stampWeatheredRockBlock(vol, 6, 6, 8, 20, 11, 17, pal, { taperSteps: 1 });
  stampWeatheredRockBlock(vol, 8, 11, 9, 17, 16, 15, pal, { taperSteps: 1 });
  vol.box(4, 7, 8, 7, 7, 17, pal.snowFresh);
  vol.box(6, 12, 9, 9, 12, 15, pal.snowPacked);
  polishAlpineCraftGrid(vol, { ySmoothStart: 2, passes: 1, shaveBurrs: false });
}

function sculptIcicleDrapedPillar(vol, pal) {
  const cx = 15;
  const cz = 15;
  stampAlpineGroundPad(vol, cx, cz, 10, 10, pal, 303);
  stampWeatheredRockBlock(vol, 9, 0, 9, 21, 30, 21, pal, { taperSteps: 1, snowCap: false });
  stampWeatheredRockBlock(vol, 7, 25, 7, 23, 31, 23, pal, { taperSteps: 0, snowCap: true });
  vol.box(9, 32, 9, 21, 33, 21, pal.snowFresh);
  const icicles = [
    [7, 8, 10], [23, 8, 11], [7, 22, 11], [23, 22, 9],
    [15, 7, 12], [7, 15, 10], [23, 15, 11], [15, 23, 11],
  ];
  for (let i = 0; i < icicles.length; i += 1) {
    const [ix, iz, len] = icicles[i];
    const col = (i & 1) === 0 ? pal.icePale : pal.iceDeepBlue;
    vol.box(ix, 25 - len, iz, ix, 24, iz, col);
    vol.set(ix, 24, iz, pal.frostRime);
  }
  polishAlpineCraftGrid(vol, { ySmoothStart: 2, passes: 1, shaveBurrs: false });
}

function sculptBlueIceCrevasseDrift(vol, pal) {
  stampAlpineGroundPad(vol, 16, 15, 12, 10, pal, 304);
  // Twin wind-packed snowdrift flanks split by a deep luminous glacial blue-ice fault
  stampWeatheredRockBlock(vol, 5, 0, 7, 14, 11, 23, pal, { snowCap: true });
  vol.box(6, 3, 8, 13, 12, 22, (_x, vy) => (vy >= 10 ? pal.snowFresh : pal.snowPacked));
  vol.box(19, 1, 8, 26, 10, 22, (_x, vy) => (vy >= 8 ? pal.snowFresh : pal.frostRime));
  // Glacial blue-ice fault floor + oblique crystalline ice spires
  vol.box(12, 1, 8, 20, 6, 22, pal.iceDeepBlue);
  vol.sculptTaperedSpine(
    [
      { x: 15, y: 4, z: 12, r: 1.8, color: pal.iceDeepBlue },
      { x: 14, y: 18, z: 14, r: 0.85, color: pal.icePale },
    ],
    { stepsPerSeg: 14, matKey: 1 }
  );
  vol.sculptTaperedSpine(
    [
      { x: 17, y: 4, z: 17, r: 1.7, color: pal.iceDeepBlue },
      { x: 18, y: 20, z: 16, r: 0.85, color: pal.icePale },
    ],
    { stepsPerSeg: 16, matKey: MAT_EMISSIVE }
  );
  polishAlpineCraftGrid(vol, { ySmoothStart: 2, passes: 1, shaveBurrs: false });
}

function sculptHotspringSteamPool(vol, pal) {
  const cx = 16;
  const cz = 16;
  stampAlpineGroundPad(vol, cx, cz, 12, 12, pal, 305);
  // Snow-rimmed basalt basin + cream travertine sinter terrace
  stampWeatheredRockBlock(vol, 5, 0, 5, 27, 5, 27, pal, { taperSteps: 1, snowCap: true });
  vol.box(8, 2, 8, 24, 5, 24, pal.birchCream);
  vol.carveBox(10, 3, 10, 22, 8, 22);
  // Warm turquoise geothermal water mirror & glowing spring vent
  vol.box(10, 2, 10, 22, 2, 22, pal.iceDeepBlue);
  vol.box(12, 2, 12, 20, 2, 20, pal.icePale, MAT_EMISSIVE);
  vol.box(15, 2, 15, 17, 3, 17, pal.thermalGlow, MAT_EMISSIVE);
  // Rising white steam plumes anchored directly to pool surface
  for (const [sx, sz, h, lean] of [[13, 14, 13, -1], [18, 16, 15, 1], [15, 19, 11, 1]]) {
    vol.sculptTaperedSpine(
      [
        { x: sx, y: 2, z: sz, r: 1.15, color: pal.steamMist },
        { x: sx + lean, y: h, z: sz, r: 0.85, color: pal.snowFresh },
      ],
      { stepsPerSeg: 12, matKey: 1 }
    );
  }
  vol.box(8, 5, 14, 9, 5, 18, pal.mossGreen);
  vol.box(23, 5, 13, 24, 5, 17, pal.lichenOchre);
  polishAlpineCraftGrid(vol, { ySmoothStart: 2, passes: 1, shaveBurrs: false });
}

function sculptSulfurWarmMudSpring(vol, pal) {
  const cx = 15;
  const cz = 15;
  stampAlpineGroundPad(vol, cx, cz, 11, 11, pal, 306);
  stampWeatheredRockBlock(vol, 5, 0, 5, 25, 4, 25, pal, { taperSteps: 1, snowCap: false });
  vol.box(8, 2, 8, 22, 4, 22, pal.sulfurGold);
  vol.box(8, 4, 8, 10, 4, 14, pal.lichenOchre);
  vol.carveBox(10, 3, 10, 20, 7, 20);
  vol.box(10, 2, 10, 20, 2, 20, pal.barkMid);
  vol.box(14, 2, 14, 16, 4, 16, pal.thermalGlow, MAT_EMISSIVE);
  vol.box(11, 2, 16, 12, 3, 17, pal.sulfurGold, MAT_EMISSIVE);
  vol.sculptTaperedSpine(
    [
      { x: cx, y: 3, z: cz, r: 1.1, color: pal.steamMist },
      { x: cx + 1, y: 13, z: cz, r: 0.85, color: pal.snowFresh },
    ],
    { stepsPerSeg: 12, matKey: 1 }
  );
  polishAlpineCraftGrid(vol, { ySmoothStart: 2, passes: 1, shaveBurrs: false });
}

function sculptSnowcladGraniteMegalith(vol, pal) {
  stampAlpineGroundPad(vol, 13, 13, 10, 10, pal, 307);
  stampWeatheredRockBlock(vol, 5, 0, 6, 21, 14, 20, pal, { taperSteps: 2 });
  stampWeatheredRockBlock(vol, 8, 13, 9, 17, 19, 17, pal, { taperSteps: 1 });
  vol.box(5, 3, 9, 6, 11, 17, pal.frostRime);
  vol.box(20, 2, 10, 21, 5, 16, pal.mossTender);
  polishAlpineCraftGrid(vol, { ySmoothStart: 2, passes: 1, shaveBurrs: false });
}

function sculptDwarvenBoundaryCairn(vol, pal) {
  const cx = 12;
  const cz = 12;
  stampAlpineGroundPad(vol, cx, cz, 9, 9, pal, 308);
  stampWeatheredRockBlock(vol, 5, 0, 5, 19, 6, 19, pal, { taperSteps: 1 });
  stampWeatheredRockBlock(vol, 7, 6, 7, 17, 12, 17, pal, { taperSteps: 1 });
  stampWeatheredRockBlock(vol, 9, 12, 9, 15, 18, 15, pal, { taperSteps: 0 });
  // Recessed bronze boundary rune plaque on +Z face
  vol.box(10, 8, 16, 14, 11, 17, pal.larchGold);
  vol.box(11, 9, 17, 13, 10, 17, pal.larchSunGold);
  // Iron-framed dwarven guide lantern housing + glowing amber core + snow cap
  vol.box(10, 18, 10, 14, 22, 14, pal.rockBasalt);
  vol.box(11, 19, 10, 13, 21, 14, pal.thermalGlow, MAT_EMISSIVE);
  vol.box(10, 19, 11, 14, 21, 13, pal.thermalGlow, MAT_EMISSIVE);
  vol.box(9, 22, 9, 15, 22, 15, pal.rockGranite);
  vol.box(10, 23, 10, 14, 24, 14, pal.snowFresh);
  polishAlpineCraftGrid(vol, { ySmoothStart: 2, passes: 1, shaveBurrs: false });
}

function sculptFrozenCascadeBrookRock(vol, pal) {
  stampAlpineGroundPad(vol, 13, 13, 10, 10, pal, 309);
  stampWeatheredRockBlock(vol, 4, 0, 5, 22, 12, 14, pal, { taperSteps: 1 });
  stampWeatheredRockBlock(vol, 6, 0, 13, 20, 6, 20, pal, { taperSteps: 1 });
  // Stepped frozen blue-ice waterfall cascade tumbling down +Z ledges
  vol.box(10, 11, 10, 16, 12, 14, pal.iceDeepBlue);
  vol.box(10, 6, 13, 16, 11, 15, pal.icePale);
  vol.box(10, 1, 15, 16, 6, 20, pal.iceDeepBlue);
  vol.box(11, 1, 20, 15, 2, 22, pal.snowFresh);
  vol.box(7, 2, 17, 9, 4, 19, pal.mossTender);
  vol.box(17, 2, 17, 19, 4, 19, pal.mossGreen);
  polishAlpineCraftGrid(vol, { ySmoothStart: 2, passes: 1, shaveBurrs: false });
}

function sculptCrowPerchWeatheredCrag(vol, pal) {
  stampAlpineGroundPad(vol, 13, 13, 10, 9, pal, 310);
  stampWeatheredRockBlock(vol, 6, 0, 7, 17, 18, 18, pal, { taperSteps: 1 });
  stampWeatheredRockBlock(vol, 9, 14, 9, 22, 19, 17, pal, { taperSteps: 0 });
  vol.box(17, 20, 11, 21, 20, 15, pal.barkDark);
  vol.box(18, 21, 12, 20, 21, 14, pal.tussockStraw);
  vol.box(7, 7, 17, 13, 11, 18, pal.lichenOchre);
  polishAlpineCraftGrid(vol, { ySmoothStart: 2, passes: 1, shaveBurrs: false });
}

const HIGHLAND_ROCK_AND_SPRING_SPECS = [
  {
    id: 'c10_alp_red_moss_boulder_pile',
    name: '红苔高原岩',
    nameEn: 'Rust-Moss Highland Granite Cluster',
    lore: '棱角分明的灰黑高原花岗岩块层叠相倚，背风岩面爬满铁锈红与黄绿苔藓，顶积皑皑新雪。',
    category: 'prop',
    isSolid: true,
    voxelSize: 0.034,
    sx: 26, sy: 16, sz: 26,
    declaredPrimitives: 46,
    declaredVertices: 3200,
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
    voxelSize: 0.034,
    sx: 26, sy: 18, sz: 26,
    declaredPrimitives: 48,
    declaredVertices: 3200,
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
    voxelSize: 0.035,
    sx: 30, sy: 36, sz: 30,
    declaredPrimitives: 110,
    declaredVertices: 4800,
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
    usesEmissive: true,
    voxelSize: 0.035,
    sx: 32, sy: 24, sz: 30,
    declaredPrimitives: 105,
    declaredVertices: 4800,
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
    usesEmissive: true,
    voxelSize: 0.035,
    sx: 32, sy: 18, sz: 32,
    declaredPrimitives: 120,
    declaredVertices: 4800,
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
    usesEmissive: true,
    voxelSize: 0.035,
    sx: 30, sy: 16, sz: 30,
    declaredPrimitives: 110,
    declaredVertices: 4800,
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
    voxelSize: 0.034,
    sx: 26, sy: 22, sz: 26,
    declaredPrimitives: 48,
    declaredVertices: 3200,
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
    usesEmissive: true,
    voxelSize: 0.032,
    sx: 24, sy: 26, sz: 24,
    declaredPrimitives: 52,
    declaredVertices: 3200,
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
    voxelSize: 0.034,
    sx: 26, sy: 16, sz: 26,
    declaredPrimitives: 50,
    declaredVertices: 3200,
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
    voxelSize: 0.034,
    sx: 26, sy: 24, sz: 26,
    declaredPrimitives: 50,
    declaredVertices: 3200,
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
