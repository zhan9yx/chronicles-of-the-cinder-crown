/**
 * @file scripts/visual/scenarios.mjs
 * WP-04-07 Canonical 17 Visual Regression Scenarios (Title + 16 Core Gameplay Scenes)
 * and Multi-Resolution / HiDPI / UI-Scale Matrix Definitions.
 *
 * Strictly zero Unicode emojis and zero spaced middle-dots.
 */

export const CANONICAL_VIEWPORT_MATRIX = Object.freeze([
  Object.freeze({
    id: '1280x800',
    width: 1280,
    height: 800,
    devicePixelRatio: 1,
    uiScale: 1.0,
    tier: 'baseline_min_desktop',
  }),
  Object.freeze({
    id: '1440x900',
    width: 1440,
    height: 900,
    devicePixelRatio: 1,
    uiScale: 1.0,
    tier: 'baseline_laptop_16_10',
  }),
  Object.freeze({
    id: '1920x1080',
    width: 1920,
    height: 1080,
    devicePixelRatio: 1,
    uiScale: 1.0,
    tier: 'baseline_full_hd',
  }),
  Object.freeze({
    id: '1440x900@dpr2',
    width: 1440,
    height: 900,
    devicePixelRatio: 2,
    uiScale: 1.0,
    tier: 'hidpi_retina',
  }),
  Object.freeze({
    id: '1280x800@scale1.25',
    width: 1280,
    height: 800,
    devicePixelRatio: 1,
    uiScale: 1.25,
    tier: 'accessibility_ui_scale',
  }),
]);

export function parseViewportConfig(rawInput = '1280x800') {
  if (typeof rawInput === 'string') {
    const preset = CANONICAL_VIEWPORT_MATRIX.find((v) => v.id === rawInput.trim());
    if (preset) return { ...preset };
    const m = rawInput.trim().match(/^(\d+)x(\d+)(?:@dpr([\d.]+))?(?:@scale([\d.]+))?$/i);
    if (!m) {
      const err = new Error(`Invalid viewport string "${rawInput}"`);
      err.code = 'INVALID_VIEWPORT_CONFIG';
      throw err;
    }
    const width = Number(m[1]);
    const height = Number(m[2]);
    const dpr = m[3] ? Number(m[3]) : 1;
    const uiScale = m[4] ? Number(m[4]) : 1.0;
    const id = `${width}x${height}${dpr !== 1 ? `@dpr${dpr}` : ''}${uiScale !== 1 ? `@scale${uiScale}` : ''}`;
    return { id, width, height, devicePixelRatio: dpr, uiScale };
  }
  if (rawInput && typeof rawInput === 'object') {
    const width = Math.max(640, Math.round(Number(rawInput.width) || 1280));
    const height = Math.max(480, Math.round(Number(rawInput.height) || 800));
    const devicePixelRatio = Math.max(1, Math.min(4, Number(rawInput.devicePixelRatio ?? rawInput.dpr ?? 1)));
    const uiScale = Math.max(0.75, Math.min(2.0, Number(rawInput.uiScale ?? 1.0)));
    const id =
      rawInput.id ||
      `${width}x${height}${devicePixelRatio !== 1 ? `@dpr${devicePixelRatio}` : ''}${uiScale !== 1 ? `@scale${uiScale}` : ''}`;
    return { id, width, height, devicePixelRatio, uiScale };
  }
  return { ...CANONICAL_VIEWPORT_MATRIX[0] };
}

/**
 * Authoritative 17 Visual Scenarios (00_title_menu + 16 core gameplay scenarios).
 *
 * Normalized dynamicMasks ([nx0, ny0, nx1, ny1] in [0, 1]) cover ONLY background 3D
 * dynamic water shimmer, weather particle curtains, or hearth embers -- NEVER overlapping
 * HUD chrome, minimaps, modals, buttons, or text readouts.
 */
export const VISUAL_SCENARIOS_17 = Object.freeze([
  Object.freeze({
    id: '00_title_menu',
    index: 0,
    titleZh: '标准标题主菜单与暗化遮罩',
    hudMode: 'title',
    spatialDomain: null,
    fixedSeed: 'cinder_v19_vis_00_title',
    fixedTimeSec: 0,
    maxHudCoverageRatio: 0.36,
    showMinimap: false,
    palette: Object.freeze({ sky: [22, 26, 38], ground: [14, 16, 24], panel: [30, 25, 22], accent: [212, 168, 78] }),
    widgets: Object.freeze([
      Object.freeze({ id: 'title_crest_header', anchor: 'center', w: 420, h: 86, offsetX: 0, offsetY: -130, scalable: true }),
      Object.freeze({ id: 'title_primary_menu_stack', anchor: 'center', w: 320, h: 210, offsetX: 0, offsetY: 50, scalable: true }),
      Object.freeze({ id: 'title_build_version_tag', anchor: 'bottom_right', w: 180, h: 28, marginX: 20, marginY: 16, scalable: false }),
    ]),
    dynamicMasks: Object.freeze([
      Object.freeze({ id: 'title_ambient_ember_band', kind: 'particles', rectNorm: [0.04, 0.72, 0.28, 0.90] }),
    ]),
  }),

  Object.freeze({
    id: '01_creator_wizard',
    index: 1,
    titleZh: '四步统一精细创角工坊',
    hudMode: 'creator',
    spatialDomain: null,
    fixedSeed: 'cinder_v19_vis_01_creator',
    fixedTimeSec: 12.0,
    maxHudCoverageRatio: 0.52,
    showMinimap: false,
    actorSample: Object.freeze({
      id: 'creator_preview_hero',
      name: '艾尔文',
      raceId: 'elf',
      classId: 'wizard',
      appearanceMorph: Object.freeze({ hairColorId: 'hair_col_08_moon_silver', skinToneId: 'skin_02_ivory_peach', bodyBuildId: 'slender', heightScale: 1.02 }),
      equipped: Object.freeze({ headwear_hat: 'hat_starleaf_circlet', upper_outfit: 'robe_archmage_indigo' }),
    }),
    palette: Object.freeze({ sky: [24, 28, 40], ground: [18, 20, 28], panel: [34, 28, 23], accent: [204, 160, 74] }),
    widgets: Object.freeze([
      Object.freeze({ id: 'creator_step_stepper', anchor: 'top_center', w: 540, h: 48, marginY: 18, scalable: true }),
      Object.freeze({ id: 'creator_turntable_controls', anchor: 'bottom_left', w: 260, h: 48, marginX: 36, marginY: 24, scalable: true }),
      Object.freeze({ id: 'creator_inspector_form', anchor: 'right_center', w: 410, h: 470, marginX: 28, offsetY: -10, scalable: true }),
      Object.freeze({ id: 'creator_footer_nav', anchor: 'bottom_right', w: 410, h: 52, marginX: 28, marginY: 22, scalable: true }),
    ]),
    dynamicMasks: Object.freeze([
      Object.freeze({ id: 'turntable_rim_dust_motes', kind: 'particles', rectNorm: [0.12, 0.18, 0.38, 0.72] }),
    ]),
  }),

  Object.freeze({
    id: '02_gorge_overworld_hud',
    index: 2,
    titleZh: '碎石水车峡谷地表探索与压缩水体高光',
    hudMode: 'exploration',
    spatialDomain: 'overworld',
    fixedSeed: 'cinder_v19_vis_02_gorge',
    fixedTimeSec: 45.0,
    maxHudCoverageRatio: 0.15,
    showMinimap: true,
    domainContext: Object.freeze({
      domainId: 'overworld',
      regionName: '碎石水车峡谷',
      playerPos: Object.freeze({ x: 14, y: 6, z: 8 }),
      locations: Object.freeze([
        Object.freeze({ id: 'mill_gorge', nameZh: '碎石水车村', x: 18, z: 12 }),
        Object.freeze({ id: 'ravencrown', nameZh: '鸦冠边城', x: 168, z: -118 }),
      ]),
    }),
    palette: Object.freeze({ sky: [88, 126, 162], ground: [74, 96, 62], panel: [28, 23, 18], accent: [216, 174, 86] }),
    widgets: Object.freeze([
      Object.freeze({ id: 'hud_party_portrait_strip', anchor: 'top_left', w: 220, h: 64, marginX: 18, marginY: 18, scalable: true }),
      Object.freeze({ id: 'hud_live_minimap', anchor: 'top_right', w: 176, h: 196, marginX: 18, marginY: 18, scalable: false }),
      Object.freeze({ id: 'hud_explore_quickbar', anchor: 'bottom_center', w: 360, h: 48, marginY: 18, scalable: true }),
    ]),
    dynamicMasks: Object.freeze([
      Object.freeze({ id: 'gorge_waterfall_plume', kind: 'water', rectNorm: [0.34, 0.20, 0.64, 0.68] }),
    ]),
  }),

  Object.freeze({
    id: '03_settlement_interior_cutaway',
    index: 3,
    titleZh: '城镇建筑室内自动剖切与楼层平面小地图',
    hudMode: 'exploration',
    spatialDomain: 'interior',
    fixedSeed: 'cinder_v19_vis_03_interior',
    fixedTimeSec: 60.0,
    maxHudCoverageRatio: 0.15,
    showMinimap: true,
    domainContext: Object.freeze({
      domainId: 'interior',
      inInterior: true,
      floorIndex: 0,
      buildingNameZh: '橡木麦穗酒馆',
      playerPos: Object.freeze({ x: 4, y: 0, z: -2 }),
    }),
    palette: Object.freeze({ sky: [26, 22, 18], ground: [68, 52, 36], panel: [32, 26, 20], accent: [212, 168, 84] }),
    widgets: Object.freeze([
      Object.freeze({ id: 'hud_party_portrait_strip', anchor: 'top_left', w: 220, h: 64, marginX: 18, marginY: 18, scalable: true }),
      Object.freeze({ id: 'hud_live_minimap', anchor: 'top_right', w: 176, h: 196, marginX: 18, marginY: 18, scalable: false }),
      Object.freeze({ id: 'hud_explore_quickbar', anchor: 'bottom_center', w: 360, h: 48, marginY: 18, scalable: true }),
    ]),
    dynamicMasks: Object.freeze([
      Object.freeze({ id: 'tavern_hearth_flame', kind: 'particles', rectNorm: [0.42, 0.30, 0.58, 0.54] }),
    ]),
  }),

  Object.freeze({
    id: '04_tactical_combat_hud',
    index: 4,
    titleZh: '战术回合战斗界面与顺位行动栏',
    hudMode: 'combat',
    spatialDomain: 'overworld',
    fixedSeed: 'cinder_v19_vis_04_combat',
    fixedTimeSec: 82.0,
    maxHudCoverageRatio: 0.25,
    showMinimap: true,
    actorSample: Object.freeze({ id: 'combat_paladin', name: '凯兰', raceId: 'human', classId: 'paladin' }),
    domainContext: Object.freeze({
      domainId: 'overworld',
      regionName: '断桥古战场',
      playerPos: Object.freeze({ x: -42, y: 4, z: 64 }),
    }),
    palette: Object.freeze({ sky: [52, 64, 84], ground: [64, 68, 58], panel: [30, 24, 22], accent: [224, 152, 68] }),
    widgets: Object.freeze([
      Object.freeze({ id: 'combat_initiative_ribbon', anchor: 'top_center', w: 460, h: 56, marginY: 16, scalable: true }),
      Object.freeze({ id: 'hud_party_portrait_strip', anchor: 'top_left', w: 200, h: 64, marginX: 18, marginY: 18, scalable: true }),
      Object.freeze({ id: 'hud_live_minimap', anchor: 'top_right', w: 176, h: 196, marginX: 18, marginY: 18, scalable: false }),
      Object.freeze({ id: 'combat_action_hotbar', anchor: 'bottom_center', w: 560, h: 78, marginY: 16, scalable: true }),
    ]),
    dynamicMasks: Object.freeze([
      Object.freeze({ id: 'spell_telegraph_particles', kind: 'particles', rectNorm: [0.35, 0.28, 0.65, 0.64] }),
    ]),
  }),

  Object.freeze({
    id: '05_ots_dialogue_modal',
    index: 5,
    titleZh: '过肩镜头 NPC 叙事对话独立界面',
    hudMode: 'dialogue',
    spatialDomain: 'overworld',
    fixedSeed: 'cinder_v19_vis_05_dialogue',
    fixedTimeSec: 95.0,
    maxHudCoverageRatio: 0.28,
    showMinimap: false,
    actorSample: Object.freeze({ id: 'npc_senshi_rockhearth', name: '森西', raceId: 'hearth_dwarf_gourmet_smith', classId: 'fighter' }),
    palette: Object.freeze({ sky: [46, 54, 68], ground: [58, 52, 42], panel: [28, 23, 19], accent: [214, 172, 88] }),
    widgets: Object.freeze([
      Object.freeze({ id: 'dialogue_speaker_portrait', anchor: 'bottom_left', w: 112, h: 112, marginX: 110, marginY: 42, scalable: true }),
      Object.freeze({ id: 'dialogue_choice_panel', anchor: 'bottom_center', w: 620, h: 168, marginY: 24, offsetX: 54, scalable: true }),
    ]),
    dynamicMasks: Object.freeze([
      Object.freeze({ id: 'campfire_background_sparks', kind: 'particles', rectNorm: [0.38, 0.18, 0.62, 0.52] }),
    ]),
  }),

  Object.freeze({
    id: '06_guild_cooking_inventory',
    index: 6,
    titleZh: '魔物料理餐桌与规范物品名录面板',
    hudMode: 'modal',
    spatialDomain: 'interior',
    fixedSeed: 'cinder_v19_vis_06_cooking',
    fixedTimeSec: 110.0,
    maxHudCoverageRatio: 0.54,
    showMinimap: false,
    domainContext: Object.freeze({ domainId: 'interior', inInterior: true, floorIndex: 0, buildingNameZh: '灰星公会食堂' }),
    palette: Object.freeze({ sky: [34, 28, 22], ground: [62, 48, 34], panel: [36, 29, 22], accent: [218, 168, 76] }),
    widgets: Object.freeze([
      Object.freeze({ id: 'culinary_banquet_modal', anchor: 'center', w: 720, h: 440, offsetX: 0, offsetY: 0, scalable: true }),
    ]),
    dynamicMasks: Object.freeze([
      Object.freeze({ id: 'soup_cauldron_steam', kind: 'particles', rectNorm: [0.04, 0.22, 0.14, 0.68] }),
    ]),
  }),

  Object.freeze({
    id: '07_wardrobe_140_atlas',
    index: 7,
    titleZh: '独立试衣舞台与 140 款真实剪裁衣橱',
    hudMode: 'modal',
    spatialDomain: null,
    fixedSeed: 'cinder_v19_vis_07_wardrobe',
    fixedTimeSec: 125.0,
    maxHudCoverageRatio: 0.52,
    showMinimap: false,
    actorSample: Object.freeze({
      id: 'wardrobe_model',
      name: '瑟拉菲娜',
      raceId: 'aasimar',
      classId: 'cleric',
      primaryDyeId: 'dye_royal_indigo',
      accentDyeId: 'dye_sun_gold',
      equipped: Object.freeze({ headwear_hat: 'hat_sunspire_mitre', upper_outfit: 'coat_cavalier_brocade' }),
    }),
    palette: Object.freeze({ sky: [26, 30, 42], ground: [20, 22, 30], panel: [33, 27, 23], accent: [216, 174, 88] }),
    widgets: Object.freeze([
      Object.freeze({ id: 'wardrobe_slot_tabs', anchor: 'top_left', w: 340, h: 46, marginX: 32, marginY: 24, scalable: true }),
      Object.freeze({ id: 'wardrobe_garment_grid_panel', anchor: 'right_center', w: 430, h: 480, marginX: 28, offsetY: 0, scalable: true }),
      Object.freeze({ id: 'wardrobe_stage_rotate_bar', anchor: 'bottom_left', w: 260, h: 44, marginX: 56, marginY: 26, scalable: true }),
    ]),
    dynamicMasks: Object.freeze([
      Object.freeze({ id: 'dressing_stage_keylight_motes', kind: 'particles', rectNorm: [0.14, 0.20, 0.40, 0.74] }),
    ]),
  }),

  Object.freeze({
    id: '08_homestead_farming',
    index: 8,
    titleZh: '庄园农耕灌溉与畜牧照料探索界面',
    hudMode: 'exploration',
    spatialDomain: 'overworld',
    fixedSeed: 'cinder_v19_vis_08_farming',
    fixedTimeSec: 140.0,
    maxHudCoverageRatio: 0.15,
    showMinimap: true,
    domainContext: Object.freeze({
      domainId: 'overworld',
      regionName: '河谷晴耕农庄',
      playerPos: Object.freeze({ x: 86, y: 5, z: -42 }),
    }),
    palette: Object.freeze({ sky: [96, 138, 172], ground: [86, 112, 58], panel: [30, 25, 19], accent: [206, 168, 78] }),
    widgets: Object.freeze([
      Object.freeze({ id: 'hud_party_portrait_strip', anchor: 'top_left', w: 220, h: 64, marginX: 18, marginY: 18, scalable: true }),
      Object.freeze({ id: 'hud_live_minimap', anchor: 'top_right', w: 176, h: 196, marginX: 18, marginY: 18, scalable: false }),
      Object.freeze({ id: 'hud_explore_quickbar', anchor: 'bottom_center', w: 360, h: 48, marginY: 18, scalable: true }),
    ]),
    dynamicMasks: Object.freeze([
      Object.freeze({ id: 'irrigation_canal_ripples', kind: 'water', rectNorm: [0.28, 0.34, 0.68, 0.70] }),
    ]),
  }),

  Object.freeze({
    id: '09_smithing_alchemy',
    index: 9,
    titleZh: '冶金锻打与炼金研磨分级配方工坊',
    hudMode: 'modal',
    spatialDomain: 'interior',
    fixedSeed: 'cinder_v19_vis_09_smithing',
    fixedTimeSec: 155.0,
    maxHudCoverageRatio: 0.54,
    showMinimap: false,
    domainContext: Object.freeze({ domainId: 'interior', inInterior: true, floorIndex: 0, buildingNameZh: '冷铁匠师锻坊' }),
    palette: Object.freeze({ sky: [36, 24, 20], ground: [48, 36, 30], panel: [34, 26, 22], accent: [228, 146, 62] }),
    widgets: Object.freeze([
      Object.freeze({ id: 'craft_recipe_workbench_modal', anchor: 'center', w: 700, h: 430, offsetX: 0, offsetY: 0, scalable: true }),
    ]),
    dynamicMasks: Object.freeze([
      Object.freeze({ id: 'furnace_bellows_sparks', kind: 'particles', rectNorm: [0.03, 0.24, 0.14, 0.74] }),
    ]),
  }),

  Object.freeze({
    id: '10_subterranean_dungeon_fog_map',
    index: 10,
    titleZh: '幽暗地域地下城战争迷雾楼层小地图',
    hudMode: 'exploration',
    spatialDomain: 'subterranean',
    fixedSeed: 'cinder_v19_vis_10_dungeon',
    fixedTimeSec: 175.0,
    maxHudCoverageRatio: 0.15,
    showMinimap: true,
    domainContext: Object.freeze({
      domainId: 'subterranean',
      inDungeon: true,
      dungeonId: 'aincrad_b2_crypt',
      dungeonNameZh: '灰烬石窟迷宫',
      floorIndex: -2,
      playerPos: Object.freeze({ x: 0, y: -24, z: 0 }),
      seed: 'cinder_v19_vis_10_dungeon',
    }),
    palette: Object.freeze({ sky: [12, 15, 24], ground: [26, 30, 42], panel: [20, 24, 34], accent: [138, 168, 212] }),
    widgets: Object.freeze([
      Object.freeze({ id: 'hud_party_portrait_strip', anchor: 'top_left', w: 220, h: 64, marginX: 18, marginY: 18, scalable: true }),
      Object.freeze({ id: 'hud_live_minimap', anchor: 'top_right', w: 176, h: 196, marginX: 18, marginY: 18, scalable: false }),
      Object.freeze({ id: 'hud_explore_quickbar', anchor: 'bottom_center', w: 360, h: 48, marginY: 18, scalable: true }),
    ]),
    dynamicMasks: Object.freeze([
      Object.freeze({ id: 'subterranean_spore_drift', kind: 'particles', rectNorm: [0.30, 0.26, 0.64, 0.68] }),
    ]),
  }),

  Object.freeze({
    id: '11_maritime_seafaring_map',
    index: 11,
    titleZh: '远洋航海掌舵罗盘与等深线海图',
    hudMode: 'maritime',
    spatialDomain: 'maritime',
    fixedSeed: 'cinder_v19_vis_11_maritime',
    fixedTimeSec: 195.0,
    maxHudCoverageRatio: 0.18,
    showMinimap: true,
    domainContext: Object.freeze({
      domainId: 'maritime',
      isAtSea: true,
      activeVesselId: 'sloop_dawn_gull',
      vesselNameZh: '晨鸥号单桅帆船',
      speedKnots: 7.8,
      keelDepthMeters: -32,
      playerPos: Object.freeze({ x: -320, y: 0, z: 540 }),
    }),
    palette: Object.freeze({ sky: [76, 122, 168], ground: [20, 62, 102], panel: [20, 34, 52], accent: [240, 196, 92] }),
    widgets: Object.freeze([
      Object.freeze({ id: 'maritime_wind_compass_bar', anchor: 'top_center', w: 340, h: 48, marginY: 16, scalable: true }),
      Object.freeze({ id: 'hud_live_minimap', anchor: 'top_right', w: 176, h: 196, marginX: 18, marginY: 18, scalable: false }),
      Object.freeze({ id: 'maritime_helm_controls', anchor: 'bottom_center', w: 380, h: 52, marginY: 18, scalable: true }),
    ]),
    dynamicMasks: Object.freeze([
      Object.freeze({ id: 'ocean_swell_specular_zone', kind: 'water', rectNorm: [0.22, 0.30, 0.72, 0.74] }),
    ]),
  }),

  Object.freeze({
    id: '12_floating_island_griffon',
    index: 12,
    titleZh: '高空浮空群岛与狮鹫骑乘专属界面',
    hudMode: 'mounted',
    spatialDomain: 'floating_island',
    fixedSeed: 'cinder_v19_vis_12_sky',
    fixedTimeSec: 210.0,
    maxHudCoverageRatio: 0.16,
    showMinimap: true,
    domainContext: Object.freeze({
      domainId: 'floating_island',
      onFloatingIsland: true,
      altitudeMeters: 292,
      playerPos: Object.freeze({ x: 240, y: 292, z: -180 }),
    }),
    palette: Object.freeze({ sky: [64, 98, 158], ground: [58, 74, 102], panel: [24, 32, 52], accent: [148, 206, 250] }),
    widgets: Object.freeze([
      Object.freeze({ id: 'hud_party_portrait_strip', anchor: 'top_left', w: 210, h: 62, marginX: 18, marginY: 18, scalable: true }),
      Object.freeze({ id: 'hud_live_minimap', anchor: 'top_right', w: 176, h: 196, marginX: 18, marginY: 18, scalable: false }),
      Object.freeze({ id: 'mounted_flight_stamina_bar', anchor: 'bottom_center', w: 350, h: 50, marginY: 18, scalable: true }),
    ]),
    dynamicMasks: Object.freeze([
      Object.freeze({ id: 'cloud_sea_mist_band', kind: 'weather', rectNorm: [0.26, 0.32, 0.70, 0.70] }),
    ]),
  }),

  Object.freeze({
    id: '13_world_atlas_four_kingdoms',
    index: 13,
    titleZh: '剑湾四国山河大舆图全屏检视',
    hudMode: 'modal',
    spatialDomain: 'overworld',
    fixedSeed: 'cinder_v19_vis_13_atlas',
    fixedTimeSec: 225.0,
    maxHudCoverageRatio: 0.86,
    showMinimap: false,
    domainContext: Object.freeze({
      domainId: 'overworld',
      regionName: '晨辉王都',
      playerPos: Object.freeze({ x: 420, y: 12, z: 44 }),
    }),
    palette: Object.freeze({ sky: [34, 26, 18], ground: [46, 36, 24], panel: [232, 214, 174], accent: [140, 44, 34] }),
    widgets: Object.freeze([
      Object.freeze({ id: 'grand_atlas_codex_modal', anchor: 'center', w: 860, h: 520, offsetX: 0, offsetY: 0, scalable: true }),
    ]),
    dynamicMasks: Object.freeze([]),
  }),

  Object.freeze({
    id: '14_shopkeeping_auction',
    index: 14,
    titleZh: '商铺租赁经营与公会拍卖成交单层面板',
    hudMode: 'modal',
    spatialDomain: 'interior',
    fixedSeed: 'cinder_v19_vis_14_shop',
    fixedTimeSec: 240.0,
    maxHudCoverageRatio: 0.56,
    showMinimap: false,
    domainContext: Object.freeze({ domainId: 'interior', inInterior: true, floorIndex: 0, buildingNameZh: '白鸥港商会拍卖行' }),
    palette: Object.freeze({ sky: [32, 26, 20], ground: [54, 42, 30], panel: [36, 29, 22], accent: [222, 178, 82] }),
    widgets: Object.freeze([
      Object.freeze({ id: 'shop_auction_single_modal', anchor: 'center', w: 720, h: 450, offsetX: 0, offsetY: 0, scalable: true }),
    ]),
    dynamicMasks: Object.freeze([]),
  }),

  Object.freeze({
    id: '15_bardic_performance',
    index: 15,
    titleZh: '吟游乐器分组键位独立演奏界面',
    hudMode: 'bardic',
    spatialDomain: 'overworld',
    fixedSeed: 'cinder_v19_vis_15_bardic',
    fixedTimeSec: 255.0,
    maxHudCoverageRatio: 0.22,
    showMinimap: false,
    palette: Object.freeze({ sky: [44, 48, 72], ground: [52, 46, 40], panel: [32, 25, 34], accent: [234, 184, 92] }),
    widgets: Object.freeze([
      Object.freeze({ id: 'bardic_song_header', anchor: 'top_center', w: 360, h: 44, marginY: 18, scalable: true }),
      Object.freeze({ id: 'bardic_grouped_octave_bar', anchor: 'bottom_center', w: 600, h: 82, marginY: 20, scalable: true }),
    ]),
    dynamicMasks: Object.freeze([
      Object.freeze({ id: 'acoustic_note_shimmer', kind: 'particles', rectNorm: [0.34, 0.24, 0.66, 0.62] }),
    ]),
  }),

  Object.freeze({
    id: '16_multiplayer_lobby_honest_state',
    index: 16,
    titleZh: '联机大厅真实连接状态与远端名条校验',
    hudMode: 'modal',
    spatialDomain: null,
    fixedSeed: 'cinder_v19_vis_16_multiplayer',
    fixedTimeSec: 270.0,
    maxHudCoverageRatio: 0.50,
    showMinimap: false,
    connectionState: 'DISCONNECTED',
    actorSample: Object.freeze({ id: 'host_leader', name: '雷恩哈特', raceId: 'human', classId: 'fighter' }),
    palette: Object.freeze({ sky: [22, 28, 38], ground: [16, 20, 28], panel: [28, 34, 46], accent: [122, 178, 224] }),
    widgets: Object.freeze([
      Object.freeze({ id: 'multiplayer_honest_lobby_modal', anchor: 'center', w: 660, h: 400, offsetX: 0, offsetY: 0, scalable: true }),
    ]),
    dynamicMasks: Object.freeze([]),
  }),
]);

export const VISUAL_SCENARIO_BY_ID = Object.freeze(
  Object.fromEntries(VISUAL_SCENARIOS_17.map((s) => [s.id, s]))
);

export const VISUAL_SCENARIO_IDS = Object.freeze(
  VISUAL_SCENARIOS_17.map((s) => s.id)
);
