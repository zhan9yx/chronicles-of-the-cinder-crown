/**
 * @file src/content/packs/maritime/carriages_ships_and_airships/skyAirshipsSculptors.js
 * Group 3 (8 Small Magitech Airships, Hot-Air Aerostats & Cloud-Berth Flyers)
 * for Round C11 `pack_c11_carriages_ships_and_airships`.
 *
 * Every airship/aerostat/glider/hoist rests on a grounded timber mooring cradle,
 * sandbag ballast anchor, launch rail, or stone cloud-berth pedestal at y = 0,
 * guaranteeing bounds.min.y === 0, 6-BFS 0 floating voxels, and >= 13 exposed colors.
 */

import { VehicleVoxelVolume } from './vehicleVoxelEngine.js';

export function sculptSkyAirshipOrAerostat(spec) {
  const maxChan = spec.category === 'vessel' ? 3 : 2;
  const vol = new VehicleVoxelVolume(
    spec.grid.sx,
    spec.grid.sy,
    spec.grid.sz,
    spec.voxelSizeMeters,
    maxChan,
    0
  );
  const p = spec.palette;
  const cx = vol.cx;
  const cz = vol.cz;
  const maxX = vol.sx - 1;
  const maxZ = vol.sz - 1;
  const arch = spec.sculptArchetype;

  if (arch === 'twinprop_magitech_dirigible') {
    // Grounded timber mooring cradle & sandbags (y = 0..2) + copper-bound gondola + twin outrigger propellers + faceted gasbag
    vol.box(3, 0, 6, maxX - 3, 1, maxZ - 6, [p.cradleWood, p.woodDark], 1, 1);
    vol.box(2, 1, 7, 3, 2, 10, p.sandbagHex, 1, 2);
    vol.box(maxX - 3, 1, maxZ - 10, maxX - 2, 2, maxZ - 7, p.sandbagHex, 1, 3);
    // Gondola hull & glazed pilot nose
    vol.box(cx - 2, 2, 7, cx + 2, 6, maxZ - 7, [p.woodMid, p.woodWarm], 1, 4);
    vol.box(cx - 2, 4, maxZ - 8, cx + 2, 6, maxZ - 7, p.glassCyan, 2, 5);
    // Twin brass outrigger struts + twin-blade brass propellers + veinsilver glow cores
    vol.box(1, 4, cz - 1, maxX - 1, 5, cz + 1, p.metalAccent, 2, 6);
    vol.box(1, 2, cz - 1, 2, 7, cz - 1, p.metalDark, 2, 7);
    vol.box(maxX - 2, 2, cz - 1, maxX - 1, 7, cz - 1, p.metalDark, 2, 8);
    vol.set(1, 4, cz, p.glowCore, maxChan);
    vol.set(maxX - 2, 4, cz, p.glowCore, maxChan);
    // Suspension rigging struts connecting gondola 6-way up to multi-faceted gasbag envelope
    for (const sz of [9, cz, maxZ - 9]) {
      vol.box(cx - 2, 6, sz, cx - 1, 10, sz, p.ropeHemp, 1, sz);
      vol.box(cx + 1, 6, sz, cx + 2, 10, sz, p.ropeHemp, 1, sz + 1);
    }
    vol.stampOctagonalEnvelopeZ(14, 2, maxZ - 2, 5, 4, [p.envA, p.envB, p.envC], 1, 20);
    // Tail rudder & elevator fins
    vol.box(cx, 12, 1, cx, 18, 4, p.bannerHex, 1, 21);
    vol.box(cx - 5, 14, 2, cx + 5, 14, 4, p.trimA, 1, 22);
    return vol;
  }

  if (arch === 'hot_air_aerostat') {
    // Grounded ballast pad + woven rattan gondola basket + 4 corner sandbags + brass burner + multi-faceted envelope
    vol.box(cx - 4, 0, cz - 4, cx + 4, 1, cz + 4, [p.cradleWood, p.sandbagHex], 1, 1);
    vol.box(cx - 3, 1, cz - 3, cx + 3, 5, cz + 3, [p.woodMid, p.woodWarm], 1, 2);
    vol.clearBox(cx - 2, 2, cz - 2, cx + 2, 5, cz + 2);
    // Brass instruments on basket rim + 4 corner suspension uprights + central burner flame
    vol.box(cx + 3, 3, cz - 1, cx + 4, 4, cz + 1, p.metalAccent, 2, 3);
    for (const [ox, oz] of [
      [-3, -3],
      [3, -3],
      [-3, 3],
      [3, 3],
    ]) {
      vol.box(cx + ox, 5, cz + oz, cx + ox, 9, cz + oz, p.metalDark, 2, 4);
    }
    vol.box(cx - 3, 8, cz - 3, cx + 3, 8, cz + 3, p.ropeHemp, 1, 5);
    vol.box(cx - 1, 5, cz - 1, cx + 1, 6, cz + 1, p.metalAccent, 2, 6);
    vol.box(cx, 6, cz, cx + 1, 7, cz + 1, p.glowCore, maxChan, 7);
    vol.set(cx - 3, 3, cz + 3, p.sandbagHex, 1);
    // Stepped octagonal striped silk aerostat canopy
    const tiers = [
      [9, 10, 3],
      [11, 13, 5],
      [14, 17, 6],
      [18, 19, 5],
      [20, 21, 3],
    ];
    for (const [y0, y1, r] of tiers) {
      vol.box(cx - r, y0, cz - r, cx + r, y1, cz + r, [p.envA, p.envB, p.envC, p.trimA], 1, y0);
    }
    vol.box(cx - 1, 22, cz - 1, cx + 1, 22, cz + 1, p.bannerHex, 1, 30);
    return vol;
  }

  if (arch === 'winged_glider_and_biplane') {
    // Grounded timber launch rail / landing skids (y = 0..2) + lightweight fuselage + swept/biplane wings + nose prop
    vol.box(cx - 3, 0, 4, cx + 3, 1, maxZ - 4, [p.cradleWood, p.metalDark], 1, 1);
    vol.box(cx - 2, 1, 6, cx - 2, 3, maxZ - 6, p.woodDark, 1, 2);
    vol.box(cx + 2, 1, 6, cx + 2, 3, maxZ - 6, p.woodDark, 1, 3);
    // Fuselage boat body + windscreen + tail rudder
    vol.box(cx - 2, 3, 3, cx + 2, 6, maxZ - 3, [p.woodMid, p.woodWarm], 1, 4);
    vol.box(cx - 1, 6, cz + 1, cx + 1, 7, cz + 3, p.glassCyan, 2, 5);
    vol.box(cx, 6, 2, cx, 10, 5, [p.bannerHex, p.trimA], 1, 6);
    // Lower bamboo-and-canvas wing + interplane struts + optional upper biplane wing
    vol.box(1, 4, cz - 3, maxX - 1, 5, cz + 2, [p.envA, p.envB], 1, 7);
    if (spec.isBiplane) {
      for (const sx of [3, cx - 2, cx + 2, maxX - 3]) {
        vol.box(sx, 5, cz - 2, sx, 9, cz + 1, p.woodDark, 1, sx);
      }
      vol.box(1, 9, cz - 3, maxX - 1, 10, cz + 2, [p.envA, p.envC], 1, 8);
    } else {
      vol.box(3, 5, cz - 2, maxX - 3, 6, cz, p.envC, 1, 8);
    }
    // Nose brass spinner & twin-blade wooden propeller + wingtip lanterns
    vol.box(cx - 1, 4, maxZ - 2, cx + 1, 6, maxZ - 1, p.metalAccent, 2, 9);
    vol.box(cx - 3, 4, maxZ - 1, cx + 3, 5, maxZ - 1, p.sandbagHex, 1, 10);
    vol.set(1, 5, cz, p.glowCore, maxChan);
    vol.set(maxX - 1, 5, cz, p.ropeHemp, 1);
    return vol;
  }

  if (arch === 'clockwork_and_skybarge') {
    // Stone/iron cloud-berth pedestal (y = 0..2) + ornate hull / riveted brass cabin + levitation fins or coaxial rotor
    vol.box(3, 0, 5, maxX - 3, 2, maxZ - 5, [p.cradleWood, p.sandbagHex], 1, 1);
    vol.box(2, 2, 3, maxX - 2, 6, maxZ - 3, [p.woodDark, p.woodMid, p.woodWarm], 1, 2);
    // Glowing arcane levitation side-crystal wings / brass gear vents
    vol.box(0, 4, 8, 2, 5, maxZ - 8, [p.metalAccent, p.glassCyan], 2, 3);
    vol.box(maxX - 2, 4, 8, maxX, 5, maxZ - 8, [p.metalAccent, p.glassCyan], 2, 4);
    vol.set(0, 5, cz, p.glowCore, maxChan);
    vol.set(maxX, 5, cz, p.glowCore, maxChan);
    // Upper pavilion canopy / clockwork rotor mast
    vol.box(3, 6, 7, maxX - 3, 10, maxZ - 7, [p.envA, p.envB], 1, 5);
    vol.box(2, 10, 6, maxX - 2, 11, maxZ - 6, [p.envC, p.trimA], 1, 6);
    vol.box(cx - 1, 11, cz - 1, cx + 1, 14, cz + 1, p.metalDark, 2, 7);
    vol.box(2, 13, cz, maxX - 2, 14, cz, p.metalAccent, 2, 8);
    vol.box(cx, 11, 4, cx, 14, 6, p.bannerHex, 1, 9);
    vol.set(cx, 7, maxZ - 4, p.ropeHemp, 1);
    return vol;
  }

  // 'vertical_shaft_hoist' (`深井垂直吊运舱`)
  // Heavy iron-shod shock-buffer base grounded on y = 0 + octagonal oak/iron elevator cage + top guide gears
  vol.box(2, 0, 2, maxX - 2, 2, maxZ - 2, [p.metalDark, p.cradleWood], 2, 1);
  vol.box(3, 2, 3, maxX - 3, 3, maxZ - 3, [p.woodDark, p.woodMid], 1, 2);
  // 4 corner iron-strapped oak pillars + protective waist railing + gated front
  for (const [px, pz] of [
    [3, 3],
    [maxX - 4, 3],
    [3, maxZ - 4],
    [maxX - 4, maxZ - 4],
  ]) {
    vol.box(px, 3, pz, px + 1, 13, pz + 1, [p.woodWarm, p.metalDark], 1, 3);
  }
  vol.box(3, 3, 3, maxX - 3, 7, 4, [p.envA, p.envB], 1, 4);
  vol.box(3, 3, 3, 4, 7, maxZ - 3, [p.envA, p.woodWarm], 1, 5);
  vol.box(maxX - 4, 3, 3, maxX - 3, 7, maxZ - 3, [p.envB, p.woodWarm], 1, 6);
  vol.box(5, 3, maxZ - 4, maxX - 5, 8, maxZ - 3, p.metalAccent, 2, 7);
  // Roof header beam + dual guide-gear assembly + miner signal lantern & cargo crate inside
  vol.box(2, 13, 2, maxX - 2, 14, maxZ - 2, [p.woodDark, p.envC], 1, 8);
  vol.box(cx - 3, 14, cz - 2, cx + 3, 17, cz + 2, [p.metalDark, p.metalAccent], 2, 9);
  vol.box(5, 3, 5, 8, 6, 8, [p.sandbagHex, p.trimA], 1, 10);
  vol.box(3, 9, maxZ - 3, 4, 11, maxZ - 2, p.glowCore, maxChan, 11);
  vol.set(cx, 17, cz, p.bannerHex, 1);
  vol.set(maxX - 5, 4, 6, p.ropeHemp, 1);
  return vol;
}

export const SKY_AIRSHIPS_SPECS = Object.freeze([
  {
    id: 'c11_veh_twinprop_magitech_airship',
    name: '双桨魔导艇',
    nameEn: 'Twin-Propeller Magitech Airship',
    lore: '流线多棱气囊下方悬吊木铜混构驾驶舱，两侧脉银导流短翼带动双叶黄铜螺旋桨，停泊在稳固枕木托架上。',
    category: 'vessel',
    baseClass: 'SeafaringVesselArchetypeBase',
    sculptArchetype: 'twinprop_magitech_dirigible',
    propulsionRigType: 'paddlewheel_steam_craft',
    draftDepthM: 0.4,
    hullLengthM: 9.0,
    beamWidthM: 4.5,
    cruiseSpeedMps: 10.5,
    groundedMoored: true,
    rarityTier: 4,
    familyId: 'fam_c11_sky_airship',
    variantId: 'var_twinprop_magitech',
    appearanceSignature: 'sig_c11_twinprop_magitech_airship',
    biomeTags: ['cloud_dock', 'highland_observatory'],
    cultureTags: ['neutral_clockwork_relic_expedition', 'commonwealth_copperanvil'],
    voxelSizeMeters: 0.25,
    grid: { sx: 18, sy: 20, sz: 32 },
    declaredPrimitives: 46,
    declaredVertices: 5800,
    tags: ['c11', 'vehicle', 'airship', 'magitech', 'twin_propeller'],
    palette: {
      cradleWood: 0x4a3222,
      woodDark: 0x3b2314,
      woodMid: 0x6b4226,
      woodWarm: 0x8c5835,
      sandbagHex: 0xb49d75,
      glassCyan: 0x7dd3fc,
      metalDark: 0x334155,
      metalAccent: 0xd97706,
      glowCore: 0x38bdf8,
      ropeHemp: 0xfde68a,
      envA: 0xf1f5f9,
      envB: 0x1d4ed8,
      envC: 0xcbd5e1,
      trimA: 0xf59e0b,
      bannerHex: 0xdc2626,
    },
  },
  {
    id: 'c11_veh_striped_silk_aerostat',
    name: '彩绸热气球',
    nameEn: 'Striped Silk Hot-Air Aerostat',
    lore: '红黄蓝三色涂胶彩绸拼缝出饱满多棱气囊，黄铜喷火炉连接结实藤编吊篮，四角压着系留沙袋随时升空。',
    category: 'vessel',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    sculptArchetype: 'hot_air_aerostat',
    rarityTier: 3,
    guildRank: 'C',
    familyId: 'fam_c11_sky_aerostat',
    variantId: 'var_striped_silk_aerostat',
    appearanceSignature: 'sig_c11_tricolor_silk_aerostat',
    biomeTags: ['festival_meadow', 'cloud_dock'],
    cultureTags: ['kingdom_morningstar', 'neutral_clockwork_relic_expedition'],
    voxelSizeMeters: 0.25,
    grid: { sx: 16, sy: 24, sz: 16 },
    declaredPrimitives: 36,
    declaredVertices: 4600,
    tags: ['c11', 'vehicle', 'aerostat', 'hot_air_balloon', 'sky_travel'],
    palette: {
      cradleWood: 0x5c3a21,
      sandbagHex: 0xa89f91,
      woodMid: 0x92400e,
      woodWarm: 0xb45309,
      metalDark: 0x334155,
      metalAccent: 0xfacc15,
      ropeHemp: 0xfef3c7,
      glowCore: 0xff9f1c,
      envA: 0xdc2626,
      envB: 0xfacc15,
      envC: 0x2563eb,
      trimA: 0xf8fafc,
      bannerHex: 0x16a34a,
    },
  },
  {
    id: 'c11_veh_cliffcrosser_sail_glider',
    name: '风帆滑翔舟',
    nameEn: 'Cliff-Crosser Winged Sail Glider',
    lore: '超轻白木窄舟两侧展开竹骨帆布滑翔长翼，尾设方向风舵并停放于起飞斜木轨架上，借峡谷上升气流渡崖。',
    category: 'vessel',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    sculptArchetype: 'winged_glider_and_biplane',
    isBiplane: false,
    rarityTier: 2,
    guildRank: 'D',
    familyId: 'fam_c11_sky_glider',
    variantId: 'var_cliff_sail_glider',
    appearanceSignature: 'sig_c11_bamboowing_cliff_glider',
    biomeTags: ['canyon_cliff', 'wind_ridge'],
    cultureTags: ['concord_emerald_bough', 'neutral_steppe_nomad_khanate'],
    voxelSizeMeters: 0.22,
    grid: { sx: 24, sy: 12, sz: 22 },
    declaredPrimitives: 32,
    declaredVertices: 3800,
    tags: ['c11', 'vehicle', 'sail_glider', 'canyon_flyer', 'wind_craft'],
    palette: {
      cradleWood: 0x4a3222,
      woodDark: 0x5c3a21,
      woodMid: 0xd6c7ad,
      woodWarm: 0xe7dac6,
      sandbagHex: 0x92400e,
      glassCyan: 0xbae6fd,
      metalDark: 0x475569,
      metalAccent: 0xd97706,
      glowCore: 0xfacc15,
      ropeHemp: 0xa3e635,
      envA: 0xfef3c7,
      envB: 0x10b981,
      envC: 0x047857,
      trimA: 0xeab308,
      bannerHex: 0xe11d48,
    },
  },
  {
    id: 'c11_veh_copperanvil_gear_scoutcraft',
    name: '齿轮观测艇',
    nameEn: 'Copperanvil Clockwork Scout Craft',
    lore: '铆接黄铜外壳镶满散热百叶与发条齿轮组，顶部共轴旋翼配合前舱测绘望远镜，稳停在铁铆检修底座上。',
    category: 'vessel',
    baseClass: 'SeafaringVesselArchetypeBase',
    sculptArchetype: 'clockwork_and_skybarge',
    propulsionRigType: 'paddlewheel_steam_craft',
    draftDepthM: 0.4,
    hullLengthM: 6.6,
    beamWidthM: 3.6,
    cruiseSpeedMps: 8.8,
    groundedMoored: true,
    rarityTier: 3,
    familyId: 'fam_c11_sky_airship',
    variantId: 'var_clockwork_scout',
    appearanceSignature: 'sig_c11_brass_rotor_scoutcraft',
    biomeTags: ['forge_citadel', 'cloud_dock'],
    cultureTags: ['commonwealth_copperanvil', 'neutral_clockwork_relic_expedition'],
    voxelSizeMeters: 0.22,
    grid: { sx: 18, sy: 16, sz: 26 },
    declaredPrimitives: 34,
    declaredVertices: 4400,
    tags: ['c11', 'vehicle', 'airship', 'clockwork_rotor', 'scout_craft'],
    palette: {
      cradleWood: 0x334155,
      sandbagHex: 0x475569,
      woodDark: 0x78350f,
      woodMid: 0xb45309,
      woodWarm: 0xd97706,
      glassCyan: 0x38bdf8,
      metalDark: 0x1e293b,
      metalAccent: 0xfacc15,
      glowCore: 0x67e8f9,
      ropeHemp: 0xe2e8f0,
      envA: 0x92400e,
      envB: 0xf59e0b,
      envC: 0x64748b,
      trimA: 0xfef08a,
      bannerHex: 0xb91c1c,
    },
  },
  {
    id: 'c11_veh_biplane_balsa_patrolcraft',
    name: '双翼巡山艇',
    nameEn: 'Twin-Wing Balsa Mountain Flyer',
    lore: '上下双层绷布轻木机翼由斜撑木柱牢牢连结，机头安装双叶木螺旋桨与起落滑橇，专为林海防火巡查打造。',
    category: 'vessel',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    sculptArchetype: 'winged_glider_and_biplane',
    isBiplane: true,
    rarityTier: 3,
    guildRank: 'C',
    familyId: 'fam_c11_sky_glider',
    variantId: 'var_biplane_patrol',
    appearanceSignature: 'sig_c11_balsa_biplane_flyer',
    biomeTags: ['forest_lookout', 'highland_airfield'],
    cultureTags: ['concord_emerald_bough', 'kingdom_morningstar'],
    voxelSizeMeters: 0.22,
    grid: { sx: 24, sy: 14, sz: 24 },
    declaredPrimitives: 38,
    declaredVertices: 4500,
    tags: ['c11', 'vehicle', 'biplane', 'forest_patrol', 'sky_travel'],
    palette: {
      cradleWood: 0x443224,
      woodDark: 0x5c3820,
      woodMid: 0x9a3412,
      woodWarm: 0xc2410c,
      sandbagHex: 0x78350f,
      glassCyan: 0xe0f2fe,
      metalDark: 0x334155,
      metalAccent: 0xeab308,
      glowCore: 0xffb703,
      ropeHemp: 0xd6d3d1,
      envA: 0xfef3c7,
      envB: 0xfde68a,
      envC: 0x15803d,
      trimA: 0x166534,
      bannerHex: 0xdc2626,
    },
  },
  {
    id: 'c11_veh_highalt_sounding_aerostat',
    name: '探空气球篮',
    nameEn: 'High-Altitude Sounding Aerostat',
    lore: '耐寒银灰油绸气囊吊着加厚防风观测藤篮，篮壁挂载黄铜气压计与风速风杯，借绞盘缆绳与地面铁锚相连。',
    category: 'prop',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    sculptArchetype: 'hot_air_aerostat',
    rarityTier: 2,
    guildRank: 'D',
    familyId: 'fam_c11_sky_aerostat',
    variantId: 'var_sounding_aerostat',
    appearanceSignature: 'sig_c11_silver_sounding_aerostat',
    biomeTags: ['astral_observatory', 'alpine_peak'],
    cultureTags: ['neutral_astral_monastic_order', 'neutral_clockwork_relic_expedition'],
    voxelSizeMeters: 0.16,
    grid: { sx: 14, sy: 24, sz: 14 },
    declaredPrimitives: 34,
    declaredVertices: 2800,
    tags: ['c11', 'vehicle', 'aerostat', 'weather_sounding', 'observatory'],
    palette: {
      cradleWood: 0x334155,
      sandbagHex: 0x64748b,
      woodMid: 0x6b4226,
      woodWarm: 0x855231,
      metalDark: 0x1e293b,
      metalAccent: 0xd97706,
      ropeHemp: 0xe2e8f0,
      glowCore: 0x38bdf8,
      envA: 0xcbd5e1,
      envB: 0x94a3b8,
      envC: 0x475569,
      trimA: 0x0284c7,
      bannerHex: 0xf59e0b,
    },
  },
  {
    id: 'c11_veh_royal_ceremonial_skybarge',
    name: '礼宾浮空舫',
    nameEn: 'Royal Ceremonial Cloud Skybarge',
    lore: '白金镶边画舫船身两侧嵌装浮空魔晶侧翼，雕花敞轩悬着丝绸华盖与礼宾彩旗，安稳停靠在云泊石阶台座上。',
    category: 'vessel',
    baseClass: 'SeafaringVesselArchetypeBase',
    sculptArchetype: 'clockwork_and_skybarge',
    propulsionRigType: 'paddlewheel_steam_craft',
    draftDepthM: 0.4,
    hullLengthM: 9.6,
    beamWidthM: 4.8,
    cruiseSpeedMps: 9.2,
    groundedMoored: true,
    rarityTier: 4,
    familyId: 'fam_c11_sky_airship',
    variantId: 'var_royal_skybarge',
    appearanceSignature: 'sig_c11_platinum_crystal_skybarge',
    biomeTags: ['cloud_dock', 'royal_citadel'],
    cultureTags: ['kingdom_morningstar', 'neutral_astral_monastic_order'],
    voxelSizeMeters: 0.25,
    grid: { sx: 20, sy: 16, sz: 32 },
    declaredPrimitives: 36,
    declaredVertices: 4800,
    tags: ['c11', 'vehicle', 'airship', 'royal_skybarge', 'ceremonial'],
    palette: {
      cradleWood: 0x94a3b8,
      sandbagHex: 0xcbd5e1,
      woodDark: 0x1e3a8a,
      woodMid: 0xf8fafc,
      woodWarm: 0xe2e8f0,
      glassCyan: 0x38bdf8,
      metalDark: 0x475569,
      metalAccent: 0xfacc15,
      glowCore: 0x67e8f9,
      ropeHemp: 0xfef08a,
      envA: 0x7e22ce,
      envB: 0xfef3c7,
      envC: 0xd97706,
      trimA: 0xf59e0b,
      bannerHex: 0xe11d48,
    },
  },
  {
    id: 'c11_veh_deepwell_vertical_hoistpod',
    name: '垂直吊运舱',
    nameEn: 'Deep-Shaft Vertical Hoist Cabin',
    lore: '四角包铁的八角橡木升降吊舱设护栏铁门与防撞缓冲底座，顶梁咬合粗大导向齿轮组，专司地底深井客货升降。',
    category: 'prop',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    sculptArchetype: 'vertical_shaft_hoist',
    rarityTier: 2,
    guildRank: 'D',
    familyId: 'fam_c11_vertical_transit',
    variantId: 'var_deepwell_hoistpod',
    appearanceSignature: 'sig_c11_ironbound_shaft_elevator',
    biomeTags: ['deepforge_shaft', 'cliff_lift'],
    cultureTags: ['commonwealth_copperanvil', 'marches_ironthorn'],
    voxelSizeMeters: 0.16,
    grid: { sx: 14, sy: 19, sz: 14 },
    declaredPrimitives: 32,
    declaredVertices: 2800,
    tags: ['c11', 'vehicle', 'vertical_hoist', 'mine_elevator', 'transit'],
    palette: {
      cradleWood: 0x3f2d21,
      woodDark: 0x4a2e1b,
      woodMid: 0x6b4226,
      woodWarm: 0x855231,
      sandbagHex: 0xb45309,
      glassCyan: 0x7dd3fc,
      metalDark: 0x1e293b,
      metalAccent: 0xd97706,
      glowCore: 0xffb703,
      ropeHemp: 0xd6d3d1,
      envA: 0x78350f,
      envB: 0x92400e,
      envC: 0x475569,
      trimA: 0xfacc15,
      bannerHex: 0xdc2626,
    },
  },
]);
