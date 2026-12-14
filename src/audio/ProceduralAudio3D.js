import { AudioService } from './AudioService.js';
// src/audio/ProceduralAudio3D.js
// Synthesized WebAudio dark-fantasy adaptive chamber score, culinary utensil physics,
// blacksmith anvil-quench acoustics, waterfall-wind ambience & heavy tactical Foley (zero external sound files)

// D-Dorian scale frequencies (D - E - F - G - A - B - C) across octaves 1..6
const NOTE = {
  A1: 55.0,
  Bb1: 58.27,
  C2: 65.41,
  D2: 73.42,
  Eb2: 77.78,
  E2: 82.41,
  F2: 87.31,
  G2: 98.0,
  A2: 110.0,
  B2: 123.47,
  C3: 130.81,
  D3: 146.83,
  E3: 164.81,
  F3: 174.61,
  Fs3: 185.0,
  G3: 196.0,
  Ab3: 207.65,
  A3: 220.0,
  Bb3: 233.08,
  B3: 246.94,
  C4: 261.63,
  Cs4: 277.18,
  D4: 293.66,
  Eb4: 311.13,
  E4: 329.63,
  F4: 349.23,
  Fs4: 369.99,
  G4: 392.0,
  Ab4: 415.3,
  A4: 440.0,
  Bb4: 466.16,
  B4: 493.88,
  C5: 523.25,
  D5: 587.33,
  E5: 659.25,
  F5: 698.46,
  Fs5: 739.99,
  G5: 783.99,
  A5: 880.0,
  Bb4_ALT: 466.16,
  Cs5: 554.37,
  Eb5: 622.25,
  Ab5: 830.61,
  Bb5: 932.33,
  B5: 987.77,
  C6: 1046.5,
  Cs6: 1108.73,
  D6: 1174.66,
  E6: 1318.51,
  F6: 1396.91,
  Fs6: 1479.98,
  G6: 1567.98,
  A6: 1760.0,
};

const VALID_MOODS = new Set(['title', 'explore', 'combat', 'camp', 'sanctum']);

function clamp01(v) {
  const n = Number(v);
  if (!Number.isFinite(n)) return 0;
  return Math.max(0, Math.min(1, n));
}

function clampFreq(hz, minHz = 20, maxHz = 16000) {
  const n = Number(hz);
  if (!Number.isFinite(n)) return minHz;
  return Math.max(minHz, Math.min(maxHz, n));
}

function normalizeUtensilAudioKey(rawInput) {
  const raw =
    rawInput && typeof rawInput === 'object'
      ? String(rawInput.utensilId || rawInput.technique || rawInput.id || '')
      : String(rawInput || '');
  const k = raw.toLowerCase().trim();
  if (!k) return 'cast_iron_pot';
  if (
    k.includes('copper_skillet') ||
    k.includes('skillet') ||
    k.includes('pan_seared') ||
    k.includes('pan') ||
    k.includes('sear') ||
    k.includes('wok')
  ) {
    return 'copper_skillet';
  }
  if (
    k.includes('charcoal_grill') ||
    k.includes('campfire_grill') ||
    k.includes('grill') ||
    k.includes('charcoal') ||
    k.includes('roast') ||
    k.includes('bbq')
  ) {
    return 'charcoal_grill';
  }
  if (
    k.includes('stone_oven') ||
    k.includes('oven') ||
    k.includes('hearth_bake') ||
    k.includes('bake') ||
    k.includes('kiln')
  ) {
    return 'stone_oven';
  }
  return 'cast_iron_pot';
}

function isExplicitCookingHint(rawInput) {
  if (!rawInput) return false;
  if (typeof rawInput === 'object') {
    return Boolean(rawInput.utensilId || rawInput.cookingTechnique);
  }
  const k = String(rawInput).toLowerCase().trim();
  return (
    k.includes('cast_iron_pot') ||
    k.includes('charcoal_grill') ||
    k.includes('stone_oven') ||
    k.includes('copper_skillet') ||
    k.includes('hearth_stew') ||
    k.includes('campfire_grill') ||
    k.includes('hearth_bake') ||
    k.includes('pan_seared') ||
    k.includes('camp_skillet') ||
    k.includes('cauldron') ||
    k.includes('skillet') ||
    k.includes('sizzle') ||
    k.startsWith('cook:') ||
    k.startsWith('utensil:')
  );
}


// ============================================================================
// V17 Wave 11 (W11-09): 18 Regional Cultural Symphonic/Folk Score Themes,
// 5 Surface-Material Footstep/Hoof/Camel Foley Profiles & 3D Spatial Acoustics
// ============================================================================

export const REGIONAL_CULTURAL_SCORE_THEMES = Object.freeze({
  // --- 4 Kingdoms + Maritime Harbor City (5 Civilized Polity Themes) ---
  morningstar_royal_capital: Object.freeze({
    id: 'morningstar_royal_capital',
    category: 'kingdom',
    polityId: 'kingdom_morningstar',
    nameZh: '晨辉王都庄严管弦鲁特琴',
    modeName: 'D-Ionian Ceremonial Chamber Orchestra',
    stepDurationSec: 0.36,
    stepsPerBar: 16,
    leadTimbre: 'lute',
    windInstrument: 'horn',
    anchorX: 238,
    anchorZ: 396,
    radius: 310,
    defaultSurface: 'flagstone_polychrome',
    ambientSignature: 'royal_strings_lute_brass'
  }),
  emeraldbough_sylvan_court: Object.freeze({
    id: 'emeraldbough_sylvan_court',
    category: 'kingdom',
    polityId: 'concord_emerald_bough',
    nameZh: '白桦银月王都室内弦乐与长笛',
    modeName: 'E-Dorian Silver-Birch Pastorale',
    stepDurationSec: 0.38,
    stepsPerBar: 16,
    leadTimbre: 'harp',
    windInstrument: 'flute',
    anchorX: 922,
    anchorZ: 79,
    radius: 290,
    defaultSurface: 'flagstone_polychrome',
    ambientSignature: 'birch_flute_chamber_harp'
  }),
  copperanvil_dwarven_forge: Object.freeze({
    id: 'copperanvil_dwarven_forge',
    category: 'kingdom',
    polityId: 'commonwealth_copperanvil',
    nameZh: '矮人锻炉低沉战鼓与风箱打铁交响',
    modeName: 'D-Aeolian Foundry Anvil & War-Drum',
    stepDurationSec: 0.34,
    stepsPerBar: 16,
    leadTimbre: 'lute',
    windInstrument: 'horn',
    anchorX: -631,
    anchorZ: 100,
    radius: 300,
    defaultSurface: 'flagstone_polychrome',
    ambientSignature: 'dwarven_drums_bellows_anvil'
  }),
  ironthorn_frostgate_keep: Object.freeze({
    id: 'ironthorn_frostgate_keep',
    category: 'kingdom',
    polityId: 'marches_ironthorn',
    nameZh: '铁荆霜关北境苍凉号角与寒风弦乐',
    modeName: 'A-Aeolian Northern Sentinel Horn',
    stepDurationSec: 0.40,
    stepsPerBar: 16,
    leadTimbre: 'lute',
    windInstrument: 'horn',
    anchorX: -84,
    anchorZ: -730,
    radius: 290,
    defaultSurface: 'snowpack',
    ambientSignature: 'frostgate_horn_polar_strings'
  }),
  maritime_harbor_port: Object.freeze({
    id: 'maritime_harbor_port',
    category: 'kingdom_harbor',
    polityId: 'kingdom_morningstar_harbor',
    nameZh: '海港城海浪鸥鸣与船索吱呀鲁特曲',
    modeName: 'G-Mixolydian Quayside Maritime Ballad',
    stepDurationSec: 0.35,
    stepsPerBar: 16,
    leadTimbre: 'lute',
    windInstrument: 'flute',
    anchorX: 403,
    anchorZ: 705,
    radius: 320,
    defaultSurface: 'timber_boardwalk',
    ambientSignature: 'ocean_surf_seagull_rigging_creak'
  }),

  // --- 6 Neutral Faction Enclaves (6 Ethnic / Monastic / Guild Themes) ---
  chile_steppe_nomad: Object.freeze({
    id: 'chile_steppe_nomad',
    category: 'neutral_faction',
    factionId: 'neutral_steppe_nomad_khanate',
    nameZh: '敕勒游牧草原五声音阶马头琴长调与浑厚铜驼铃',
    modeName: 'G-Pentatonic Morin Khuur Long-Song & Bronze Camel Bell',
    stepDurationSec: 0.42,
    stepsPerBar: 16,
    leadTimbre: 'morin_khuur',
    windInstrument: 'flute',
    anchorX: -690,
    anchorZ: -310,
    radius: 250,
    defaultSurface: 'crushed_gravel',
    ambientSignature: 'morin_khuur_throat_drone_camel_bell'
  }),
  druidic_ancient_grove: Object.freeze({
    id: 'druidic_ancient_grove',
    category: 'neutral_faction',
    factionId: 'neutral_druidic_grove_circle',
    nameZh: '德鲁伊古林竖琴溪流与林鸟清鸣',
    modeName: 'G-Lydian Emerald Harp, Brook & Songbirds',
    stepDurationSec: 0.40,
    stepsPerBar: 16,
    leadTimbre: 'harp',
    windInstrument: 'flute',
    anchorX: 235,
    anchorZ: 35,
    radius: 235,
    defaultSurface: 'muddy_rut',
    ambientSignature: 'druid_harp_brook_birdsong'
  }),
  cloudpeak_astral_monastery: Object.freeze({
    id: 'cloudpeak_astral_monastery',
    category: 'neutral_faction',
    factionId: 'neutral_astral_monastic_order',
    nameZh: '云顶隐修院空灵铜磬泛音与悬崖风铃',
    modeName: 'Quartile Suspended Bronze Singing-Bowl & Wind Chimes',
    stepDurationSec: 0.52,
    stepsPerBar: 16,
    leadTimbre: 'harp',
    windInstrument: 'flute',
    anchorX: -118,
    anchorZ: -565,
    radius: 235,
    defaultSurface: 'flagstone_polychrome',
    ambientSignature: 'astral_singing_bowl_cliff_windbell'
  }),
  greysail_free_caravanserai: Object.freeze({
    id: 'greysail_free_caravanserai',
    category: 'neutral_faction',
    factionId: 'neutral_free_caravan_harbor_league',
    nameZh: '灰帆自由驿盟丝路乌德琴与商队驼铃',
    modeName: 'D-Mixolydian Silk-Road Oud & Caravan Bell',
    stepDurationSec: 0.34,
    stepsPerBar: 16,
    leadTimbre: 'lute',
    windInstrument: 'flute',
    anchorX: -215,
    anchorZ: -28,
    radius: 225,
    defaultSurface: 'crushed_gravel',
    ambientSignature: 'silkroad_oud_caravan_camel_bell'
  }),
  mistfen_apothecary_marsh: Object.freeze({
    id: 'mistfen_apothecary_marsh',
    category: 'neutral_faction',
    factionId: 'neutral_mistfen_apothecary_coven',
    nameZh: '迷雾草泽药庐栈桥水滴与蒸馏釜轻吟',
    modeName: 'F-Lydian Marsh Water-Drop & Copper Alembic',
    stepDurationSec: 0.44,
    stepsPerBar: 16,
    leadTimbre: 'harp',
    windInstrument: 'flute',
    anchorX: -320,
    anchorZ: 340,
    radius: 220,
    defaultSurface: 'timber_boardwalk',
    ambientSignature: 'marsh_waterdrop_alembic_reed'
  }),
  mithril_clockwork_expedition: Object.freeze({
    id: 'mithril_clockwork_expedition',
    category: 'neutral_faction',
    factionId: 'neutral_clockwork_relic_expedition',
    nameZh: '秘银发条考古营黄铜擒纵齿轮与古键琴',
    modeName: 'D-Dorian Escapement Clockwork Harpsichord',
    stepDurationSec: 0.31,
    stepsPerBar: 16,
    leadTimbre: 'harpsichord',
    windInstrument: 'flute',
    anchorX: 310,
    anchorZ: -260,
    radius: 220,
    defaultSurface: 'crushed_gravel',
    ambientSignature: 'brass_escapement_tick_harpsichord'
  }),

  // --- 5 Hostile Dark Domains (5 Oppressive Dark Symphonic Themes) ---
  cinder_abyss_cult: Object.freeze({
    id: 'cinder_abyss_cult',
    category: 'hostile_domain',
    factionId: 'cinder_crown_cult',
    nameZh: '烬冠深渊火山教团弗里吉亚暗黑弦乐与熔岩脉动',
    modeName: 'D-Phrygian Volcanic Cult Ritual',
    stepDurationSec: 0.34,
    stepsPerBar: 16,
    leadTimbre: 'cello_dark',
    windInstrument: 'horn',
    anchorX: 865,
    anchorZ: -594,
    radius: 280,
    defaultSurface: 'crushed_gravel',
    ambientSignature: 'phrygian_cello_magma_pulse'
  }),
  redfang_orc_wastes: Object.freeze({
    id: 'redfang_orc_wastes',
    category: 'hostile_domain',
    factionId: 'redfang_orc_horde',
    nameZh: '赤牙兽人焦土军团三全音重战鼓与骨号',
    modeName: 'D-Tritone Iron-Horde War-Drums',
    stepDurationSec: 0.28,
    stepsPerBar: 16,
    leadTimbre: 'cello_dark',
    windInstrument: 'horn',
    anchorX: -540,
    anchorZ: -480,
    radius: 265,
    defaultSurface: 'muddy_rut',
    ambientSignature: 'orc_tritone_wardrum_bonehorn'
  }),
  sunken_bell_mire: Object.freeze({
    id: 'sunken_bell_mire',
    category: 'hostile_domain',
    factionId: 'sunken_bell_scourge',
    nameZh: '沉钟亡灵腐泽裂纹丧钟与寒雾大提琴',
    modeName: 'Locrian Cracked Funeral Knell & Miasma',
    stepDurationSec: 0.46,
    stepsPerBar: 16,
    leadTimbre: 'cello_dark',
    windInstrument: 'flute',
    anchorX: -152,
    anchorZ: 123,
    radius: 250,
    defaultSurface: 'muddy_rut',
    ambientSignature: 'sunken_funeral_bell_ghost_strings'
  }),
  frostbone_troll_glacier: Object.freeze({
    id: 'frostbone_troll_glacier',
    category: 'hostile_domain',
    factionId: 'frostbone_giant_clan',
    nameZh: '霜骸巨魔极寒冰川低音号与冰裂战槌',
    modeName: 'Sub-Arctic Glacier Drone & Bone-Club',
    stepDurationSec: 0.42,
    stepsPerBar: 16,
    leadTimbre: 'cello_dark',
    windInstrument: 'horn',
    anchorX: 185,
    anchorZ: -685,
    radius: 265,
    defaultSurface: 'snowpack',
    ambientSignature: 'polar_glacier_drone_ice_crack'
  }),
  blacksail_pirate_reef: Object.freeze({
    id: 'blacksail_pirate_reef',
    category: 'hostile_domain',
    factionId: 'blacksail_corsair_syndicate',
    nameZh: '黑帆海盗暗礁绞架哀歌与风暴船木低吟',
    modeName: 'Gallows Minor-Second Squall Dirge',
    stepDurationSec: 0.36,
    stepsPerBar: 16,
    leadTimbre: 'cello_dark',
    windInstrument: 'horn',
    anchorX: -295,
    anchorZ: 520,
    radius: 260,
    defaultSurface: 'timber_boardwalk',
    ambientSignature: 'gallows_dirge_squall_hull_groan'
  }),

  // --- 2 Tactical Combat & Dungeon Modes ---
  tactical_combat: Object.freeze({
    id: 'tactical_combat',
    category: 'combat',
    nameZh: '五拍子战术交锋定音鼓与铜管急奏',
    modeName: '5/4 Tactical Ostinato & Brass Assault',
    stepDurationSec: 0.22,
    stepsPerBar: 10,
    leadTimbre: 'cello_staccato',
    windInstrument: 'horn',
    anchorX: 0,
    anchorZ: 0,
    radius: 0,
    defaultSurface: 'crushed_gravel',
    ambientSignature: 'combat_5_4_timpani_brass'
  }),
  aincrad_labyrinth_dungeon: Object.freeze({
    id: 'aincrad_labyrinth_dungeon',
    category: 'dungeon',
    nameZh: '艾恩葛朗特地下迷宫幽邃石窟水滴与古机关脉动',
    modeName: 'Subterranean Labyrinth Cavern & Stone Gear',
    stepDurationSec: 0.48,
    stepsPerBar: 16,
    leadTimbre: 'harp',
    windInstrument: 'horn',
    anchorX: 0,
    anchorZ: 0,
    radius: 0,
    defaultSurface: 'flagstone_polychrome',
    ambientSignature: 'cavern_drip_stone_gear_drone'
  }),

  // --- V18 R3-08: 6 New Dungeon-Meshi Subterranean Ecology & Isekai Guild Score Themes (19..24) ---
  isekai_adventurers_guild_morning: Object.freeze({
    id: 'isekai_adventurers_guild_morning',
    category: 'isekai_guild',
    isV18IsekaiTheme: true,
    nameZh: '《冒险者公会晨曲：青铜铭牌与麦酒杯》',
    modeName: 'G-Ionian Lively Lute, Piccolo & Frame-Tambourine',
    stepDurationSec: 0.29,
    stepsPerBar: 16,
    leadTimbre: 'lute',
    windInstrument: 'piccolo',
    anchorX: 0,
    anchorZ: 0,
    radius: 0,
    defaultSurface: 'timber_boardwalk',
    ambientSignature: 'isekai_guild_lute_piccolo_tambourine'
  }),
  subterranean_myconid_walking_shroom_waltz: Object.freeze({
    id: 'subterranean_myconid_walking_shroom_waltz',
    category: 'subterranean_stratum',
    isV18IsekaiTheme: true,
    dungeonStratumFloor: 1,
    stratumId: 'stratum_01_sunlit_sunken_catacombs',
    nameZh: '《地下巨蕈溪谷：走路菇的圆舞曲》',
    modeName: 'F-Lydian 3/4 Pizzicato Strings, Rosewood Xylophone & Waterdrop Harmonics',
    stepDurationSec: 0.31,
    stepsPerBar: 12,
    leadTimbre: 'pizzicato',
    windInstrument: 'xylophone',
    anchorX: 0,
    anchorZ: 0,
    radius: 0,
    defaultSurface: 'mycelium_moss_turf',
    ambientSignature: 'walking_shroom_pizzicato_xylophone_waterdrop'
  }),
  three_legged_ironpot_campfire_march: Object.freeze({
    id: 'three_legged_ironpot_campfire_march',
    category: 'dungeon_culinary',
    isV18IsekaiTheme: true,
    dungeonStratumFloor: 2,
    stratumId: 'stratum_02_underground_aqueduct_watermill',
    nameZh: '《三脚黑铁锅的欢歌：迷宫篝火料理进行曲》',
    modeName: 'D-Major Warm Cello Pizzicato, Pastoral Flute & Iron-Pot Hearth March',
    stepDurationSec: 0.30,
    stepsPerBar: 16,
    leadTimbre: 'cello_pizzicato',
    windInstrument: 'flute',
    anchorX: 0,
    anchorZ: 0,
    radius: 0,
    defaultSurface: 'damp_mossy_flagstone',
    ambientSignature: 'ironpot_cello_pizz_flute_simmer'
  }),
  sunken_golden_country_pastorale: Object.freeze({
    id: 'sunken_golden_country_pastorale',
    category: 'subterranean_stratum',
    isV18IsekaiTheme: true,
    dungeonStratumFloor: 5,
    stratumId: 'stratum_05_sunken_golden_country_and_sealed_chapel',
    nameZh: '《沉没黄金乡的牧歌：不落魔导日轮》',
    modeName: 'Bb-Lydian Ethereal Concert Harp & Classical Oboe Pastorale',
    stepDurationSec: 0.42,
    stepsPerBar: 16,
    leadTimbre: 'harp',
    windInstrument: 'oboe',
    anchorX: 0,
    anchorZ: 0,
    radius: 0,
    defaultSurface: 'mycelium_moss_turf',
    ambientSignature: 'golden_country_harp_oboe_sunwell'
  }),
  hoshino_nineteen_jewel_pocketwatch: Object.freeze({
    id: 'hoshino_nineteen_jewel_pocketwatch',
    category: 'isekai_saga',
    isV18IsekaiTheme: true,
    dungeonStratumFloor: 6,
    sagaThreadId: 'saga_02_otherworlder_hoshino_pocketwatch',
    stratumId: 'stratum_06_primordial_mana_summoning_core',
    nameZh: '《星野的十九石怀表：三百年六芒星轨》',
    modeName: 'A-Dorian 19-Jewel Music-Box Escapement & Glass Armonica Chords',
    stepDurationSec: 0.28,
    stepsPerBar: 16,
    leadTimbre: 'music_box',
    windInstrument: 'glass_armonica',
    anchorX: 0,
    anchorZ: 0,
    radius: 0,
    defaultSurface: 'damp_mossy_flagstone',
    ambientSignature: 'pocketwatch_musicbox_glass_armonica'
  }),
  demon_eclipse_and_dullahan_vespers: Object.freeze({
    id: 'demon_eclipse_and_dullahan_vespers',
    category: 'eclipse_calamity',
    isV18IsekaiTheme: true,
    dungeonStratumFloor: 4,
    sagaThreadId: 'saga_06_dullahan_seventh_general_oath',
    stratumId: 'stratum_04_dwarven_masonry_and_sunken_garrison',
    nameZh: '《魔王蚀日与无头骑士的晚钟》',
    modeName: 'D-Harmonic-Minor Gothic Pipe Organ, Vespers Knell & Urgent Strings',
    stepDurationSec: 0.27,
    stepsPerBar: 16,
    leadTimbre: 'pipe_organ',
    windInstrument: 'horn',
    anchorX: 0,
    anchorZ: 0,
    radius: 0,
    defaultSurface: 'damp_mossy_flagstone',
    ambientSignature: 'gothic_pipe_organ_dullahan_vespers_bell'
  })
});

export const V18_ISEKAI_AND_DUNGEON_SCORE_THEMES = Object.freeze(
  Object.fromEntries(
    Object.entries(REGIONAL_CULTURAL_SCORE_THEMES).filter(([, v]) => Boolean(v.isV18IsekaiTheme))
  )
);

const REGIONAL_THEME_ALIASES = Object.freeze({
  // Kingdoms & Harbor
  morningstar: 'morningstar_royal_capital',
  kingdom_morningstar: 'morningstar_royal_capital',
  capital_morningstar_dawncrest: 'morningstar_royal_capital',
  royal_capital: 'morningstar_royal_capital',
  emeraldbough: 'emeraldbough_sylvan_court',
  concord_emerald_bough: 'emeraldbough_sylvan_court',
  capital_emeraldbough_whitebirch: 'emeraldbough_sylvan_court',
  copperanvil: 'copperanvil_dwarven_forge',
  commonwealth_copperanvil: 'copperanvil_dwarven_forge',
  capital_copperanvil_ironvein: 'copperanvil_dwarven_forge',
  dwarven_forge: 'copperanvil_dwarven_forge',
  ironthorn: 'ironthorn_frostgate_keep',
  marches_ironthorn: 'ironthorn_frostgate_keep',
  capital_ironthorn_frostgate: 'ironthorn_frostgate_keep',
  harbor: 'maritime_harbor_port',
  ocean_coast: 'maritime_harbor_port',
  town_seagull_estuary_harbor: 'maritime_harbor_port',
  settlement_greyhaven_port: 'maritime_harbor_port',
  // 6 Neutral Factions
  neutral_steppe_nomad_khanate: 'chile_steppe_nomad',
  neutral_chile_nomad_horde: 'chile_steppe_nomad',
  enclave_chile_nomad_camp: 'chile_steppe_nomad',
  steppe_nomad: 'chile_steppe_nomad',
  neutral_druidic_grove_circle: 'druidic_ancient_grove',
  neutral_emerald_druid_circle: 'druidic_ancient_grove',
  enclave_emerald_druid_ring: 'druidic_ancient_grove',
  druid_grove: 'druidic_ancient_grove',
  neutral_astral_monastic_order: 'cloudpeak_astral_monastery',
  neutral_astral_cloud_monastery: 'cloudpeak_astral_monastery',
  enclave_astral_cloud_monastery: 'cloudpeak_astral_monastery',
  astral_monastery: 'cloudpeak_astral_monastery',
  neutral_free_caravan_harbor_league: 'greysail_free_caravanserai',
  neutral_free_caravanserai_league: 'greysail_free_caravanserai',
  enclave_free_caravanserai_hub: 'greysail_free_caravanserai',
  caravanserai: 'greysail_free_caravanserai',
  neutral_mistfen_apothecary_coven: 'mistfen_apothecary_marsh',
  neutral_fen_alchemist_apothecaries: 'mistfen_apothecary_marsh',
  enclave_mistfen_alchemist_lodge: 'mistfen_apothecary_marsh',
  mistfen_apothecary: 'mistfen_apothecary_marsh',
  neutral_clockwork_relic_expedition: 'mithril_clockwork_expedition',
  neutral_mithril_clockwork_expedition: 'mithril_clockwork_expedition',
  enclave_clockwork_quarry_camp: 'mithril_clockwork_expedition',
  clockwork_expedition: 'mithril_clockwork_expedition',
  // 5 Hostile Dark Domains
  cinder_crown_cult: 'cinder_abyss_cult',
  faction_cinder_abyss_cult: 'cinder_abyss_cult',
  domain_cinder_abyss_cult: 'cinder_abyss_cult',
  redfang_orc_horde: 'redfang_orc_wastes',
  faction_redfang_orc_legion: 'redfang_orc_wastes',
  domain_redfang_orc_legion: 'redfang_orc_wastes',
  sunken_bell_scourge: 'sunken_bell_mire',
  faction_sunken_bell_scourge: 'sunken_bell_mire',
  domain_sunken_bell_scourge: 'sunken_bell_mire',
  frostbone_giant_clan: 'frostbone_troll_glacier',
  faction_frostbone_troll_clan: 'frostbone_troll_glacier',
  domain_frostbone_troll_clan: 'frostbone_troll_glacier',
  blacksail_corsair_syndicate: 'blacksail_pirate_reef',
  faction_blacksail_pirate_fleet: 'blacksail_pirate_reef',
  domain_blacksail_pirate_fleet: 'blacksail_pirate_reef',
  // Combat & Dungeon + V18 6 Isekai / Subterranean Ecology Themes
  combat: 'tactical_combat',
  dungeon: 'aincrad_labyrinth_dungeon',
  labyrinth: 'aincrad_labyrinth_dungeon',
  sanctum: 'aincrad_labyrinth_dungeon',
  adventurers_guild: 'isekai_adventurers_guild_morning',
  guild_hall: 'isekai_adventurers_guild_morning',
  guild_morning: 'isekai_adventurers_guild_morning',
  walking_shroom_waltz: 'subterranean_myconid_walking_shroom_waltz',
  myconid_valley: 'subterranean_myconid_walking_shroom_waltz',
  stratum_01: 'subterranean_myconid_walking_shroom_waltz',
  stratum_01_sunlit_sunken_catacombs: 'subterranean_myconid_walking_shroom_waltz',
  ironpot_march: 'three_legged_ironpot_campfire_march',
  dungeon_cooking: 'three_legged_ironpot_campfire_march',
  safe_room_cooking: 'three_legged_ironpot_campfire_march',
  stratum_02: 'three_legged_ironpot_campfire_march',
  stratum_02_underground_aqueduct_watermill: 'three_legged_ironpot_campfire_march',
  golden_country: 'sunken_golden_country_pastorale',
  golden_country_pastorale: 'sunken_golden_country_pastorale',
  stratum_05: 'sunken_golden_country_pastorale',
  stratum_05_sunken_golden_country_and_sealed_chapel: 'sunken_golden_country_pastorale',
  hoshino_pocketwatch: 'hoshino_nineteen_jewel_pocketwatch',
  saga_02: 'hoshino_nineteen_jewel_pocketwatch',
  saga_02_otherworlder_hoshino_pocketwatch: 'hoshino_nineteen_jewel_pocketwatch',
  stratum_06: 'hoshino_nineteen_jewel_pocketwatch',
  stratum_06_primordial_mana_summoning_core: 'hoshino_nineteen_jewel_pocketwatch',
  dullahan_vespers: 'demon_eclipse_and_dullahan_vespers',
  eclipse_crimson_miasma: 'demon_eclipse_and_dullahan_vespers',
  saga_06: 'demon_eclipse_and_dullahan_vespers',
  stratum_04: 'demon_eclipse_and_dullahan_vespers',
  stratum_04_dwarven_masonry_and_sunken_garrison: 'demon_eclipse_and_dullahan_vespers'
});

export function resolveRegionalCulturalThemeId(rawKey = '') {
  if (!rawKey) return 'morningstar_royal_capital';
  if (typeof rawKey === 'object') {
    const candidate =
      rawKey.themeId ||
      rawKey.regionalThemeId ||
      rawKey.neutralFactionId ||
      rawKey.hostileFactionId ||
      rawKey.factionId ||
      rawKey.polityId ||
      rawKey.settlementId ||
      rawKey.landformType ||
      rawKey.id ||
      '';
    return resolveRegionalCulturalThemeId(candidate);
  }
  const k = String(rawKey).trim().toLowerCase();
  if (REGIONAL_CULTURAL_SCORE_THEMES[k]) return k;
  if (REGIONAL_THEME_ALIASES[k]) return REGIONAL_THEME_ALIASES[k];
  if (k.includes('nomad') || k.includes('steppe') || k.includes('chile') || k.includes('敕勒') || k.includes('游牧') || k.includes('草原')) return 'chile_steppe_nomad';
  if (k.includes('druid') || k.includes('grove') || k.includes('德鲁伊') || k.includes('古橡') || k.includes('古林')) return 'druidic_ancient_grove';
  if (k.includes('astral') || k.includes('monast') || k.includes('cloister') || k.includes('云顶') || k.includes('隐修')) return 'cloudpeak_astral_monastery';
  if (k.includes('caravan') || k.includes('greysail') || k.includes('灰帆') || k.includes('驿盟')) return 'greysail_free_caravanserai';
  if (k.includes('mistfen') || k.includes('apothecary') || k.includes('草泽') || k.includes('药庐')) return 'mistfen_apothecary_marsh';
  if (k.includes('clockwork') || k.includes('mithril') || k.includes('发条') || k.includes('考古')) return 'mithril_clockwork_expedition';
  if (k.includes('harbor') || k.includes('port') || k.includes('coast') || k.includes('ocean') || k.includes('海港') || k.includes('码头')) return 'maritime_harbor_port';
  if (k.includes('dwarf') || k.includes('copperanvil') || k.includes('foundry') || k.includes('forge') || k.includes('矮人') || k.includes('铜砧') || k.includes('锻炉')) return 'copperanvil_dwarven_forge';
  if (k.includes('emerald') || k.includes('whitebirch') || k.includes('白桦') || k.includes('银月')) return 'emeraldbough_sylvan_court';
  if (k.includes('ironthorn') || k.includes('frostgate') || k.includes('铁荆') || k.includes('霜关')) return 'ironthorn_frostgate_keep';
  if (k.includes('cinder') || k.includes('volcan') || k.includes('caldera') || k.includes('烬冠') || k.includes('火山')) return 'cinder_abyss_cult';
  if (k.includes('redfang') || k.includes('orc') || k.includes('赤牙') || k.includes('兽人')) return 'redfang_orc_wastes';
  if (k.includes('sunken') || k.includes('bell') || k.includes('undead') || k.includes('沉钟') || k.includes('亡灵')) return 'sunken_bell_mire';
  if (k.includes('frostbone') || k.includes('troll') || k.includes('giant') || k.includes('snow') || k.includes('霜骸') || k.includes('雪山')) return 'frostbone_troll_glacier';
  if (k.includes('blacksail') || k.includes('pirate') || k.includes('corsair') || k.includes('黑帆') || k.includes('海盗')) return 'blacksail_pirate_reef';
  if (k.includes('guild') || k.includes('公会') || k.includes('铭牌') || k.includes('麦酒')) return 'isekai_adventurers_guild_morning';
  if (k.includes('shroom') || k.includes('waltz') || k.includes('走路菇') || k.includes('巨蕈') || k.includes('圆舞曲')) return 'subterranean_myconid_walking_shroom_waltz';
  if (k.includes('ironpot') || k.includes('hotpot') || k.includes('cooking') || k.includes('黑铁锅') || k.includes('料理')) return 'three_legged_ironpot_campfire_march';
  if (k.includes('golden_country') || k.includes('pastorale') || k.includes('黄金乡') || k.includes('牧歌')) return 'sunken_golden_country_pastorale';
  if (k.includes('hoshino') || k.includes('pocketwatch') || k.includes('星野') || k.includes('怀表') || k.includes('六芒')) return 'hoshino_nineteen_jewel_pocketwatch';
  if (k.includes('dullahan') || k.includes('eclipse') || k.includes('vespers') || k.includes('蚀日') || k.includes('无头骑士') || k.includes('晚钟')) return 'demon_eclipse_and_dullahan_vespers';
  if (k.includes('labyrinth') || k.includes('dungeon') || k.includes('aincrad') || k.includes('迷宫') || k.includes('地城')) return 'aincrad_labyrinth_dungeon';
  if (k.includes('combat') || k.includes('battle') || k.includes('战斗')) return 'tactical_combat';
  return 'morningstar_royal_capital';
}

export function resolveRegionalScoreThemeAt(x = 0, z = 0, context = {}) {
  if (context && typeof context === 'object') {
    if (context.inCombat || context.mood === 'combat') {
      return REGIONAL_CULTURAL_SCORE_THEMES.tactical_combat;
    }
    if (context.inSafeRoomCooking || context.isCookingInDungeon) {
      return REGIONAL_CULTURAL_SCORE_THEMES.three_legged_ironpot_campfire_march;
    }
    if (context.inAdventurersGuild || context.buildingType === 'adventurers_guild') {
      return REGIONAL_CULTURAL_SCORE_THEMES.isekai_adventurers_guild_morning;
    }
    if (context.weatherId === 'eclipse_crimson_miasma' && !context.themeId) {
      return REGIONAL_CULTURAL_SCORE_THEMES.demon_eclipse_and_dullahan_vespers;
    }
    const floorNum = Number(context.dungeonStratumFloor ?? context.dungeonFloor ?? 0);
    if (floorNum >= 1 && !context.themeId) {
      if (floorNum === 1) return REGIONAL_CULTURAL_SCORE_THEMES.subterranean_myconid_walking_shroom_waltz;
      if (floorNum === 2) return REGIONAL_CULTURAL_SCORE_THEMES.three_legged_ironpot_campfire_march;
      if (floorNum === 4) return REGIONAL_CULTURAL_SCORE_THEMES.demon_eclipse_and_dullahan_vespers;
      if (floorNum === 5) return REGIONAL_CULTURAL_SCORE_THEMES.sunken_golden_country_pastorale;
      if (floorNum >= 6) return REGIONAL_CULTURAL_SCORE_THEMES.hoshino_nineteen_jewel_pocketwatch;
      return REGIONAL_CULTURAL_SCORE_THEMES.aincrad_labyrinth_dungeon;
    }
    if ((context.inDungeon || context.inLabyrinth || context.mood === 'sanctum') && !context.themeId) {
      return REGIONAL_CULTURAL_SCORE_THEMES.aincrad_labyrinth_dungeon;
    }
    const explicitKey =
      context.themeId ||
      context.neutralFactionId ||
      (Number(context.hostileWeight || 0) > 0.25 ? context.hostileFactionId : '') ||
      context.settlementId ||
      context.polityId ||
      '';
    if (explicitKey) {
      const resolvedId = resolveRegionalCulturalThemeId(explicitKey);
      if (REGIONAL_CULTURAL_SCORE_THEMES[resolvedId]) {
        return REGIONAL_CULTURAL_SCORE_THEMES[resolvedId];
      }
    }
  }

  const wx = Number(x) || 0;
  const wz = Number(z) || 0;
  let bestTheme = REGIONAL_CULTURAL_SCORE_THEMES.morningstar_royal_capital;
  let bestScore = Infinity;

  for (const theme of Object.values(REGIONAL_CULTURAL_SCORE_THEMES)) {
    if (theme.radius <= 0) continue;
    const dist = Math.hypot(wx - theme.anchorX, wz - theme.anchorZ);
    const normalized = dist / Math.max(80, theme.radius);
    if (normalized < bestScore) {
      bestScore = normalized;
      bestTheme = theme;
    }
  }
  return bestTheme;
}

export const SURFACE_FOLEY_PROFILES = Object.freeze({
  flagstone_polychrome: Object.freeze({
    id: 'flagstone_polychrome',
    nameZh: '青石拼花街面清脆声',
    heelClickHz: 1540,
    slabBodyHz: 285,
    slabEndHz: 138,
    noiseBandHz: 2450,
    noiseQ: 3.4,
    durSec: 0.068,
    reverbSend: 0.28,
    hoofClopMul: 1.24
  }),
  crushed_gravel: Object.freeze({
    id: 'crushed_gravel',
    nameZh: '碎砾沙沙声',
    heelClickHz: 920,
    slabBodyHz: 175,
    slabEndHz: 84,
    noiseBandHz: 3150,
    noiseQ: 1.45,
    durSec: 0.095,
    reverbSend: 0.10,
    hoofClopMul: 1.02
  }),
  timber_boardwalk: Object.freeze({
    id: 'timber_boardwalk',
    nameZh: '木栈桥咚咚声',
    heelClickHz: 460,
    slabBodyHz: 146,
    slabEndHz: 76,
    noiseBandHz: 780,
    noiseQ: 2.8,
    durSec: 0.088,
    reverbSend: 0.22,
    hoofClopMul: 0.88
  }),
  muddy_rut: Object.freeze({
    id: 'muddy_rut',
    nameZh: '泥泞车辙声',
    heelClickHz: 340,
    slabBodyHz: 112,
    slabEndHz: 58,
    noiseBandHz: 620,
    noiseQ: 2.3,
    durSec: 0.112,
    reverbSend: 0.08,
    hoofClopMul: 0.74
  }),
  snowpack: Object.freeze({
    id: 'snowpack',
    nameZh: '雪地踩踏声',
    heelClickHz: 1280,
    slabBodyHz: 126,
    slabEndHz: 54,
    noiseBandHz: 1760,
    noiseQ: 1.9,
    durSec: 0.108,
    reverbSend: 0.12,
    hoofClopMul: 0.78
  }),
  damp_mossy_flagstone: Object.freeze({
    id: 'damp_mossy_flagstone',
    nameZh: '潮湿地下青苔石板回响声',
    heelClickHz: 1380,
    slabBodyHz: 248,
    slabEndHz: 118,
    noiseBandHz: 2780,
    noiseQ: 3.1,
    durSec: 0.082,
    reverbSend: 0.56,
    hoofClopMul: 1.14,
    isSubterranean: true
  }),
  mycelium_moss_turf: Object.freeze({
    id: 'mycelium_moss_turf',
    nameZh: '地下菌毯草坡绵软孢音',
    heelClickHz: 520,
    slabBodyHz: 134,
    slabEndHz: 62,
    noiseBandHz: 1420,
    noiseQ: 2.2,
    durSec: 0.104,
    reverbSend: 0.38,
    hoofClopMul: 0.82,
    isSubterranean: true
  })
});

export const V18_WEATHER_ACOUSTIC_PROFILES = Object.freeze({
  clear_radiant_breeze: Object.freeze({
    id: 'clear_radiant_breeze',
    nameZh: '晴空微风原野声场',
    rainLeafDrizzleWeight: 0.0,
    downpourStormWeight: 0.0,
    thunderRollProbability: 0.0,
    blizzardHowlWeight: 0.0,
    auroraCrystalChimeWeight: 0.0,
    eclipseOrganDroneWeight: 0.0,
    windLayerGain: 0.095,
    airCutoffHz: 13600,
    reverbWetDelta: 0.0
  }),
  spring_blossom_petal_gust: Object.freeze({
    id: 'spring_blossom_petal_gust',
    nameZh: '异界春樱灵花漫舞风声场',
    rainLeafDrizzleWeight: 0.0,
    downpourStormWeight: 0.0,
    thunderRollProbability: 0.0,
    blizzardHowlWeight: 0.0,
    auroraCrystalChimeWeight: 0.38,
    eclipseOrganDroneWeight: 0.0,
    windLayerGain: 0.145,
    airCutoffHz: 13200,
    reverbWetDelta: 0.04
  }),
  summer_sunshower_rainbow_mist: Object.freeze({
    id: 'summer_sunshower_rainbow_mist',
    nameZh: '仲夏太阳雨细雨打叶声场',
    rainLeafDrizzleWeight: 0.78,
    downpourStormWeight: 0.12,
    thunderRollProbability: 0.0,
    blizzardHowlWeight: 0.0,
    auroraCrystalChimeWeight: 0.16,
    eclipseOrganDroneWeight: 0.0,
    windLayerGain: 0.105,
    airCutoffHz: 11200,
    reverbWetDelta: 0.05
  }),
  monsoon_downpour_storm: Object.freeze({
    id: 'monsoon_downpour_storm',
    nameZh: '季风急雨倾盆白噪滤波声场',
    rainLeafDrizzleWeight: 0.45,
    downpourStormWeight: 0.88,
    thunderRollProbability: 0.22,
    blizzardHowlWeight: 0.0,
    auroraCrystalChimeWeight: 0.0,
    eclipseOrganDroneWeight: 0.0,
    windLayerGain: 0.19,
    airCutoffHz: 8400,
    reverbWetDelta: 0.08
  }),
  thunder_tempest_lightning: Object.freeze({
    id: 'thunder_tempest_lightning',
    nameZh: '雷暴天象暴雨与远空滚雷轰鸣声场',
    rainLeafDrizzleWeight: 0.52,
    downpourStormWeight: 1.0,
    thunderRollProbability: 0.85,
    blizzardHowlWeight: 0.15,
    auroraCrystalChimeWeight: 0.0,
    eclipseOrganDroneWeight: 0.0,
    windLayerGain: 0.24,
    airCutoffHz: 7900,
    reverbWetDelta: 0.12
  }),
  autumn_amber_leaf_gale: Object.freeze({
    id: 'autumn_amber_leaf_gale',
    nameZh: '金秋落叶疾风林涛声场',
    rainLeafDrizzleWeight: 0.18,
    downpourStormWeight: 0.0,
    thunderRollProbability: 0.0,
    blizzardHowlWeight: 0.18,
    auroraCrystalChimeWeight: 0.0,
    eclipseOrganDroneWeight: 0.0,
    windLayerGain: 0.185,
    airCutoffHz: 12400,
    reverbWetDelta: 0.02
  }),
  dense_valley_spirit_fog: Object.freeze({
    id: 'dense_valley_spirit_fog',
    nameZh: '幽谷灵雾高频吸收与水铃声场',
    rainLeafDrizzleWeight: 0.24,
    downpourStormWeight: 0.0,
    thunderRollProbability: 0.0,
    blizzardHowlWeight: 0.0,
    auroraCrystalChimeWeight: 0.28,
    eclipseOrganDroneWeight: 0.0,
    windLayerGain: 0.075,
    airCutoffHz: 6200,
    reverbWetDelta: 0.14
  }),
  winter_snowfall_flurry: Object.freeze({
    id: 'winter_snowfall_flurry',
    nameZh: '凛冬瑞雪静音吸声与寒风声场',
    rainLeafDrizzleWeight: 0.0,
    downpourStormWeight: 0.0,
    thunderRollProbability: 0.0,
    blizzardHowlWeight: 0.34,
    auroraCrystalChimeWeight: 0.12,
    eclipseOrganDroneWeight: 0.0,
    windLayerGain: 0.13,
    airCutoffHz: 7400,
    reverbWetDelta: -0.06
  }),
  howling_alpine_blizzard: Object.freeze({
    id: 'howling_alpine_blizzard',
    nameZh: '极寒高山暴风雪呼啸风洞声场',
    rainLeafDrizzleWeight: 0.0,
    downpourStormWeight: 0.0,
    thunderRollProbability: 0.0,
    blizzardHowlWeight: 1.0,
    auroraCrystalChimeWeight: 0.0,
    eclipseOrganDroneWeight: 0.0,
    windLayerGain: 0.28,
    airCutoffHz: 6800,
    reverbWetDelta: -0.04
  }),
  volcanic_cinder_ashfall: Object.freeze({
    id: 'volcanic_cinder_ashfall',
    nameZh: '火山灰烬飘落与地脉低鸣声场',
    rainLeafDrizzleWeight: 0.0,
    downpourStormWeight: 0.0,
    thunderRollProbability: 0.16,
    blizzardHowlWeight: 0.12,
    auroraCrystalChimeWeight: 0.0,
    eclipseOrganDroneWeight: 0.25,
    windLayerGain: 0.15,
    airCutoffHz: 7600,
    reverbWetDelta: 0.03
  }),
  isekai_mana_aurora_spore_tide: Object.freeze({
    id: 'isekai_mana_aurora_spore_tide',
    nameZh: '魔素极光孢子潮空灵风铃晶音声场',
    rainLeafDrizzleWeight: 0.0,
    downpourStormWeight: 0.0,
    thunderRollProbability: 0.0,
    blizzardHowlWeight: 0.0,
    auroraCrystalChimeWeight: 1.0,
    eclipseOrganDroneWeight: 0.0,
    windLayerGain: 0.09,
    airCutoffHz: 14200,
    reverbWetDelta: 0.18
  }),
  eclipse_crimson_miasma: Object.freeze({
    id: 'eclipse_crimson_miasma',
    nameZh: '魔王蚀日绯红瘴雾管风琴低鸣与晚钟声场',
    rainLeafDrizzleWeight: 0.0,
    downpourStormWeight: 0.0,
    thunderRollProbability: 0.28,
    blizzardHowlWeight: 0.22,
    auroraCrystalChimeWeight: 0.0,
    eclipseOrganDroneWeight: 1.0,
    windLayerGain: 0.16,
    airCutoffHz: 6500,
    reverbWetDelta: 0.20
  })
});

export const SUBTERRANEAN_STRATUM_ACOUSTIC_PROFILES = Object.freeze({
  1: Object.freeze({
    floor: 1,
    stratumId: 'stratum_01_sunlit_sunken_catacombs',
    nameZh: 'F1 采光天井坍塌墓廊与行走菇草坡声学',
    reverbPreDelaySec: 0.036,
    reverbWetGain: 0.50,
    reverbCutoffHz: 2450,
    cavernDripRateWeight: 0.55,
    waterwheelStreamWeight: 0.20,
    defaultSurface: 'mycelium_moss_turf',
    recommendedThemeId: 'subterranean_myconid_walking_shroom_waltz'
  }),
  2: Object.freeze({
    floor: 2,
    stratumId: 'stratum_02_underground_aqueduct_watermill',
    nameZh: 'F2 地下暗河古渠与半沉水车屋声学',
    reverbPreDelaySec: 0.044,
    reverbWetGain: 0.62,
    reverbCutoffHz: 2150,
    cavernDripRateWeight: 0.78,
    waterwheelStreamWeight: 1.0,
    defaultSurface: 'damp_mossy_flagstone',
    recommendedThemeId: 'three_legged_ironpot_campfire_march'
  }),
  3: Object.freeze({
    floor: 3,
    stratumId: 'stratum_03_geothermal_conservatory_and_ice_vent',
    nameZh: 'F3 恒温玻璃花房与雪崩冰窟过渡带声学',
    reverbPreDelaySec: 0.048,
    reverbWetGain: 0.58,
    reverbCutoffHz: 2550,
    cavernDripRateWeight: 0.68,
    waterwheelStreamWeight: 0.35,
    defaultSurface: 'mycelium_moss_turf',
    recommendedThemeId: 'aincrad_labyrinth_dungeon'
  }),
  4: Object.freeze({
    floor: 4,
    stratumId: 'stratum_04_dwarven_masonry_and_sunken_garrison',
    nameZh: 'F4 矮人自愈石廊与沉陷北关营房声学',
    reverbPreDelaySec: 0.058,
    reverbWetGain: 0.68,
    reverbCutoffHz: 1850,
    cavernDripRateWeight: 0.48,
    waterwheelStreamWeight: 0.18,
    defaultSurface: 'damp_mossy_flagstone',
    recommendedThemeId: 'demon_eclipse_and_dullahan_vespers'
  }),
  5: Object.freeze({
    floor: 5,
    stratumId: 'stratum_05_sunken_golden_country_and_sealed_chapel',
    nameZh: 'F5 沉没黄金乡田庄与不落魔导日轮声学',
    reverbPreDelaySec: 0.062,
    reverbWetGain: 0.60,
    reverbCutoffHz: 2850,
    cavernDripRateWeight: 0.36,
    waterwheelStreamWeight: 0.52,
    defaultSurface: 'mycelium_moss_turf',
    recommendedThemeId: 'sunken_golden_country_pastorale'
  }),
  6: Object.freeze({
    floor: 6,
    stratumId: 'stratum_06_primordial_mana_summoning_core',
    nameZh: 'F6 魔晶地幔裂隙与初代六芒召唤尖塔声学',
    reverbPreDelaySec: 0.075,
    reverbWetGain: 0.76,
    reverbCutoffHz: 3200,
    cavernDripRateWeight: 0.62,
    waterwheelStreamWeight: 0.25,
    defaultSurface: 'damp_mossy_flagstone',
    recommendedThemeId: 'hoshino_nineteen_jewel_pocketwatch'
  })
});

export function resolveV18WeatherAcousticProfile(rawWeather = 'clear_radiant_breeze') {
  const k = String(rawWeather || 'clear_radiant_breeze').trim().toLowerCase();
  if (V18_WEATHER_ACOUSTIC_PROFILES[k]) return V18_WEATHER_ACOUSTIC_PROFILES[k];
  if (k.includes('sakura') || k.includes('blossom') || k.includes('petal') || k.includes('樱')) {
    return V18_WEATHER_ACOUSTIC_PROFILES.spring_blossom_petal_gust;
  }
  if (k.includes('sunshower') || k.includes('drizzle') || k.includes('细雨') || k.includes('太阳雨')) {
    return V18_WEATHER_ACOUSTIC_PROFILES.summer_sunshower_rainbow_mist;
  }
  if (k.includes('thunder') || k.includes('tempest') || k.includes('lightning') || k.includes('雷')) {
    return V18_WEATHER_ACOUSTIC_PROFILES.thunder_tempest_lightning;
  }
  if (k.includes('rain') || k.includes('downpour') || k.includes('monsoon') || k.includes('暴雨') || k.includes('雨')) {
    return V18_WEATHER_ACOUSTIC_PROFILES.monsoon_downpour_storm;
  }
  if (k.includes('blizzard') || k.includes('暴风雪') || k.includes('白灾')) {
    return V18_WEATHER_ACOUSTIC_PROFILES.howling_alpine_blizzard;
  }
  if (k.includes('snow') || k.includes('frost') || k.includes('雪')) {
    return V18_WEATHER_ACOUSTIC_PROFILES.winter_snowfall_flurry;
  }
  if (k.includes('aurora') || k.includes('spore') || k.includes('firefl') || k.includes('极光')) {
    return V18_WEATHER_ACOUSTIC_PROFILES.isekai_mana_aurora_spore_tide;
  }
  if (k.includes('eclipse') || k.includes('crimson') || k.includes('miasma') || k.includes('necro') || k.includes('蚀日')) {
    return V18_WEATHER_ACOUSTIC_PROFILES.eclipse_crimson_miasma;
  }
  if (k.includes('ash') || k.includes('cinder') || k.includes('volcan') || k.includes('火山灰')) {
    return V18_WEATHER_ACOUSTIC_PROFILES.volcanic_cinder_ashfall;
  }
  if (k.includes('fog') || k.includes('mist') || k.includes('雾')) {
    return V18_WEATHER_ACOUSTIC_PROFILES.dense_valley_spirit_fog;
  }
  if (k.includes('leaf') || k.includes('leaves') || k.includes('autumn') || k.includes('gale') || k.includes('落叶')) {
    return V18_WEATHER_ACOUSTIC_PROFILES.autumn_amber_leaf_gale;
  }
  return V18_WEATHER_ACOUSTIC_PROFILES.clear_radiant_breeze;
}

export function resolveSurfaceFoleyProfile(rawSurface = '') {
  const k = String(
    rawSurface && typeof rawSurface === 'object'
      ? rawSurface.surfaceMaterial || rawSurface.surfaceType || rawSurface.roadTier || rawSurface.landformType || rawSurface.id || ''
      : rawSurface || ''
  )
    .trim()
    .toLowerCase();

  if (SURFACE_FOLEY_PROFILES[k]) return SURFACE_FOLEY_PROFILES[k];
  if (
    k.includes('mycelium') ||
    k.includes('fungal') ||
    k.includes('spore_turf') ||
    k.includes('mushroom_slope') ||
    k.includes('菌毯') ||
    k.includes('草坡') ||
    k.includes('行走菇')
  ) {
    return SURFACE_FOLEY_PROFILES.mycelium_moss_turf;
  }
  if (
    k.includes('damp_moss') ||
    k.includes('mossy_flagstone') ||
    k.includes('wet_stone') ||
    k.includes('dungeon_stone') ||
    k.includes('cavern_slab') ||
    k.includes('青苔石板') ||
    k.includes('潮湿石板')
  ) {
    return SURFACE_FOLEY_PROFILES.damp_mossy_flagstone;
  }
  if (
    k.includes('flagstone') ||
    k.includes('polychrome') ||
    k.includes('cobble') ||
    k.includes('stone') ||
    k.includes('plaza') ||
    k.includes('tier_1') ||
    k.includes('royal_highway') ||
    k.includes('high_planned') ||
    k.includes('青石') ||
    k.includes('石板') ||
    k.includes('官道')
  ) {
    return SURFACE_FOLEY_PROFILES.flagstone_polychrome;
  }
  if (
    k.includes('timber') ||
    k.includes('boardwalk') ||
    k.includes('wood') ||
    k.includes('pier') ||
    k.includes('dock') ||
    k.includes('bridge') ||
    k.includes('plank') ||
    k.includes('栈桥') ||
    k.includes('木桥') ||
    k.includes('码头')
  ) {
    return SURFACE_FOLEY_PROFILES.timber_boardwalk;
  }
  if (
    k.includes('mud') ||
    k.includes('rut') ||
    k.includes('mire') ||
    k.includes('swamp') ||
    k.includes('marsh') ||
    k.includes('tier_4') ||
    k.includes('underdeveloped') ||
    k.includes('泥') ||
    k.includes('车辙') ||
    k.includes('沼')
  ) {
    return SURFACE_FOLEY_PROFILES.muddy_rut;
  }
  if (
    k.includes('snow') ||
    k.includes('ice') ||
    k.includes('frost') ||
    k.includes('alpine') ||
    k.includes('glacier') ||
    k.includes('雪') ||
    k.includes('冰')
  ) {
    return SURFACE_FOLEY_PROFILES.snowpack;
  }
  return SURFACE_FOLEY_PROFILES.crushed_gravel;
}

export function computeSpatial3DAttenuationAndPan(sourcePos = {}, listenerPos = {}, options = {}) {
  const sx = Number(sourcePos?.x ?? 0) || 0;
  const sy = Number(sourcePos?.y ?? listenerPos?.y ?? 0) || 0;
  const sz = Number(sourcePos?.z ?? 0) || 0;
  const lx = Number(listenerPos?.x ?? 0) || 0;
  const ly = Number(listenerPos?.y ?? 0) || 0;
  const lz = Number(listenerPos?.z ?? 0) || 0;

  const dx = sx - lx;
  const dy = sy - ly;
  const dz = sz - lz;
  const distanceMeters = Math.hypot(dx, dy * 0.65, dz);

  const refDistance = Math.max(1.0, Number(options.refDistance ?? 6.0));
  const maxDistance = Math.max(refDistance + 4.0, Number(options.maxDistance ?? 96.0));
  const rolloff = Math.max(0.25, Number(options.rolloffFactor ?? 1.15));

  let gain = 1.0;
  if (distanceMeters >= maxDistance) {
    gain = 0.0;
  } else if (distanceMeters > refDistance) {
    const norm = (distanceMeters - refDistance) / (maxDistance - refDistance);
    const inv = refDistance / (refDistance + rolloff * (distanceMeters - refDistance));
    gain = clamp01(inv * (1.0 - norm * norm * 0.65));
  }

  const listenerYaw = Number(options.listenerYaw ?? listenerPos?.yaw ?? 0) || 0;
  const cosYaw = Math.cos(-listenerYaw);
  const sinYaw = Math.sin(-listenerYaw);
  const relRight = dx * cosYaw - dz * sinYaw;
  const horizDist = Math.max(1.5, Math.hypot(dx, dz));
  const pan = Math.max(-0.92, Math.min(0.92, (relRight / horizDist) * 0.88));

  const airAbsorptionHz = Math.round(
    clampFreq(13800 - clamp01(distanceMeters / maxDistance) * 12400, 1150, 14500)
  );

  return {
    distanceMeters: Number(distanceMeters.toFixed(2)),
    gain: Number(gain.toFixed(4)),
    pan: Number(pan.toFixed(3)),
    airAbsorptionHz,
    audible: gain > 0.008
  };
}

function safeAudioFinite(val, fallback = 0) {
  const n = Number(val);
  return Number.isFinite(n) ? n : fallback;
}

function safeAudioFreq(hz, minHz = 12, maxHz = 20000, fallback = 440) {
  const n = Number(hz);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(minHz, Math.min(maxHz, n));
}

function safeAudioTime(t, minT = 0) {
  const n = Number(t);
  if (!Number.isFinite(n)) return Math.max(0, minT);
  return Math.max(0, minT, n);
}

function safeAudioPositive(val, floor = 0.0001) {
  const n = Number(val);
  if (!Number.isFinite(n) || n <= floor) return floor;
  return n;
}

export const V19_SIXTEEN_NATURE_SOUNDSCAPE_SOURCES = Object.freeze({
  pebble_brook_babble: Object.freeze({
    id: 'pebble_brook_babble',
    index: 1,
    category: 'water_maritime',
    nameZh: '浅溪鹅卵石潺潺流水声',
    synthesisModel: 'dual_bandpass_bubble_lfo_and_droplet_pings',
    outdoorRouted: true,
  }),
  high_drop_waterfall_roar: Object.freeze({
    id: 'high_drop_waterfall_roar',
    index: 2,
    category: 'water_maritime',
    nameZh: '高落差大瀑布轰鸣与水雾飞溅声',
    synthesisModel: 'low_plunge_resonator_plus_inverse_square_3d_mist',
    outdoorRouted: true,
  }),
  coastal_tidal_sand_surf: Object.freeze({
    id: 'coastal_tidal_sand_surf',
    index: 3,
    category: 'water_maritime',
    nameZh: '海岸沙滩6至9秒涨潮涌浪与退潮碎贝细沙声',
    synthesisModel: 'asymmetric_7s_flood_swell_and_receding_shingle_hiss',
    outdoorRouted: true,
  }),
  voyage_hull_wave_and_rigging: Object.freeze({
    id: 'voyage_hull_wave_and_rigging',
    index: 4,
    category: 'water_maritime',
    nameZh: '远洋木船船壳拍浪与桅杆风帆绳索吱呀声',
    synthesisModel: 'oak_hull_cavity_slap_and_stick_slip_rigging_creak',
    outdoorRouted: true,
  }),
  alpine_conifer_pine_sough: Object.freeze({
    id: 'alpine_conifer_pine_sough',
    index: 5,
    category: 'vegetation_wind',
    nameZh: '高山针叶松林低沉松涛声',
    synthesisModel: 'low_mid_needle_vortex_sough_bandpass',
    outdoorRouted: true,
  }),
  broadleaf_canopy_leaf_rustle: Object.freeze({
    id: 'broadleaf_canopy_leaf_rustle',
    index: 6,
    category: 'vegetation_wind',
    nameZh: '阔叶林树叶沙沙摩挲声',
    synthesisModel: 'mid_high_broadleaf_friction_flutter',
    outdoorRouted: true,
  }),
  plains_tallgrass_wheat_breeze: Object.freeze({
    id: 'plains_tallgrass_wheat_breeze',
    index: 7,
    category: 'vegetation_wind',
    nameZh: '平原高草麦浪拂风声',
    synthesisModel: 'silky_wide_q_meadow_wave_sweep',
    outdoorRouted: true,
  }),
  dawn_songbird_lark_robin: Object.freeze({
    id: 'dawn_songbird_lark_robin',
    index: 8,
    category: 'diurnal_wildlife',
    nameZh: '破晓清脆林鸟云雀与知更鸟婉转啼鸣',
    synthesisModel: 'dual_oscillator_syrinx_glissando_warble',
    outdoorRouted: true,
  }),
  distant_forest_woodpecker_drum: Object.freeze({
    id: 'distant_forest_woodpecker_drum',
    index: 9,
    category: 'diurnal_wildlife',
    nameZh: '森林远处笃笃啄木鸟声',
    synthesisModel: '16hz_hollow_timber_pulse_train_with_woods_reverb',
    outdoorRouted: true,
  }),
  summer_noon_canopy_cicada: Object.freeze({
    id: 'summer_noon_canopy_cicada',
    index: 10,
    category: 'diurnal_wildlife',
    nameZh: '盛夏午后树冠蝉鸣起伏',
    synthesisModel: '4khz_tymbal_am_carrier_with_canopy_breathing_lfo',
    outdoorRouted: true,
  }),
  evening_cricket_and_meadow_insects: Object.freeze({
    id: 'evening_cricket_and_meadow_insects',
    index: 11,
    category: 'diurnal_wildlife',
    nameZh: '黄昏至夜晚草丛秋虫蟋蟀轻鸣',
    synthesisModel: '4280hz_four_pulse_stridulation_chirp',
    outdoorRouted: true,
  }),
  riverbend_nocturnal_frog_chorus: Object.freeze({
    id: 'riverbend_nocturnal_frog_chorus',
    index: 12,
    category: 'diurnal_wildlife',
    nameZh: '河湾夜色蛙声一片',
    synthesisModel: 'vocal_sac_formant_double_croak_resonator',
    outdoorRouted: true,
  }),
  deep_forest_owl_and_coastal_seagull: Object.freeze({
    id: 'deep_forest_owl_and_coastal_seagull',
    index: 13,
    category: 'diurnal_wildlife',
    nameZh: '深林空灵夜枭低鸣与海港远洋海鸥悠长鸣叫',
    synthesisModel: 'ocarina_owl_pitch_droop_and_formant_seagull_glide',
    outdoorRouted: true,
  }),
  blacksmith_distant_anvil_clink: Object.freeze({
    id: 'blacksmith_distant_anvil_clink',
    index: 14,
    category: 'human_hearth',
    nameZh: '铁匠铺邻近断续清脆叮当打铁声',
    synthesisModel: 'inharmonic_steel_anvil_modal_double_strike',
    outdoorRouted: true,
  }),
  market_teastall_murmur_and_hearth: Object.freeze({
    id: 'market_teastall_murmur_and_hearth',
    index: 15,
    category: 'human_hearth',
    nameZh: '市集茶棚温暖微弱人语与炉火噼啪声',
    synthesisModel: 'vowel_formant_murmur_cloud_and_charcoal_crackle',
    outdoorRouted: true,
  }),
  companion_hound_pant_and_cat_purr: Object.freeze({
    id: 'companion_hound_pant_and_cat_purr',
    index: 16,
    category: 'human_hearth',
    nameZh: '随行宠物猎犬轻快喘息与家猫呼噜声',
    synthesisModel: 'rhythmic_breath_bandpass_pant_and_25hz_feline_purr',
    outdoorRouted: false,
  }),
});

export const V19_SPATIAL_FOLEY_AND_AMBIENCE_14 = Object.freeze({
  summer_night_firefly_cricket_chorus: Object.freeze({
    id: 'summer_night_firefly_cricket_chorus',
    index: 17,
    category: 'nature_pelagic',
    nameZh: '夏夜草甸流萤秋虫低吟与微风拂草声',
    synthesisModel: 'clear_night_meadow_breeze_and_soft_dual_stridulation_duet',
    methodName: 'playSummerNightFireflyCricketChorus',
    outdoorRouted: true,
    clearNightOnly: true,
    refDistanceM: 18.0,
    maxDistanceM: 140.0,
  }),
  seafaring_wooden_hull_wave_creak: Object.freeze({
    id: 'seafaring_wooden_hull_wave_creak',
    index: 18,
    category: 'nature_pelagic',
    nameZh: '航行帆船橡木船壳随海浪起伏木纹吱呀与船首破浪白沫声',
    synthesisModel: 'oak_rib_torsional_stick_slip_and_bow_cutwater_foam_wash',
    methodName: 'playSeafaringWoodenHullWaveCreak',
    outdoorRouted: true,
    refDistanceM: 12.0,
    maxDistanceM: 96.0,
  }),
  canvas_sail_wind_snap: Object.freeze({
    id: 'canvas_sail_wind_snap',
    index: 19,
    category: 'nature_pelagic',
    nameZh: '升降三角帆与横帆迎风吃满帆布鼓风猎猎声',
    synthesisModel: 'taut_flax_belly_membrane_thump_and_luffing_cloth_snap',
    methodName: 'playCanvasSailWindSnap',
    outdoorRouted: true,
    refDistanceM: 14.0,
    maxDistanceM: 110.0,
  }),
  distant_baleen_whale_spout_and_call: Object.freeze({
    id: 'distant_baleen_whale_spout_and_call',
    index: 20,
    category: 'nature_pelagic',
    nameZh: '远洋须鲸浮出海面低沉悠远水柱喷气与深海鲸歌共鸣',
    synthesisModel: 'pressurized_blowhole_mist_column_and_sub_harmonic_pelagic_glissando',
    methodName: 'playDistantBaleenWhaleSpoutAndCall',
    outdoorRouted: true,
    refDistanceM: 36.0,
    maxDistanceM: 320.0,
  }),
  subterranean_dark_river_drip_echo: Object.freeze({
    id: 'subterranean_dark_river_drip_echo',
    index: 21,
    category: 'nature_pelagic',
    nameZh: '稀疏地下溶洞钟乳石空灵滴水与暗河远处低频轰鸣混响',
    synthesisModel: 'stalactite_helmholtz_multi_tap_drip_and_abyssal_river_vault_rumble',
    methodName: 'playSubterraneanDarkRiverDripEcho',
    outdoorRouted: false,
    refDistanceM: 16.0,
    maxDistanceM: 150.0,
  }),
  mining_pickaxe_ore_crystal_strike: Object.freeze({
    id: 'mining_pickaxe_ore_crystal_strike',
    index: 22,
    category: 'artisan_civic',
    nameZh: '挥镐采矿岩石沉闷撞击与矿脉晶簇清脆高频泛音反馈',
    synthesisModel: 'basalt_thud_forged_pick_transient_and_inharmonic_crystal_partials',
    methodName: 'playMiningPickaxeOreCrystalStrike',
    outdoorRouted: false,
    refDistanceM: 9.0,
    maxDistanceM: 76.0,
  }),
  blast_furnace_bellows_and_roar: Object.freeze({
    id: 'blast_furnace_bellows_and_roar',
    index: 23,
    category: 'artisan_civic',
    nameZh: '高炉皮革风箱呼哧鼓风与1380摄氏度炉膛烈火轰鸣',
    synthesisModel: 'cowhide_bellows_double_stroke_valve_and_1380c_coke_draft_roar',
    methodName: 'playBlastFurnaceBellowsAndRoar',
    outdoorRouted: true,
    refDistanceM: 12.0,
    maxDistanceM: 95.0,
  }),
  molten_crucible_sand_mold_sizzle: Object.freeze({
    id: 'molten_crucible_sand_mold_sizzle',
    index: 24,
    category: 'artisan_civic',
    nameZh: '炽热铁水倾入砂模低频沸腾嘶嘶声与热浪蒸汽',
    synthesisModel: 'molten_iron_thermal_boil_and_silica_sand_steam_sear',
    methodName: 'playMoltenCrucibleSandMoldSizzle',
    outdoorRouted: true,
    refDistanceM: 10.0,
    maxDistanceM: 80.0,
  }),
  bluestone_mortar_herb_grind: Object.freeze({
    id: 'bluestone_mortar_herb_grind',
    index: 25,
    category: 'artisan_civic',
    nameZh: '青石药臼研磨花瓣草药细腻沙沙石磨声',
    synthesisModel: 'circular_bluestone_pestle_friction_sweep_and_botanical_fiber_crunch',
    methodName: 'playBluestoneMortarHerbGrind',
    outdoorRouted: false,
    refDistanceM: 7.0,
    maxDistanceM: 48.0,
  }),
  alembic_retort_simmer_bubble: Object.freeze({
    id: 'alembic_retort_simmer_bubble',
    index: 26,
    category: 'artisan_civic',
    nameZh: '玻璃曲颈甑文火蒸馏咕嘟气泡与冷凝滴落声',
    synthesisModel: 'borosilicate_neck_helmholtz_bubble_train_and_condenser_ping',
    methodName: 'playAlembicRetortSimmerBubble',
    outdoorRouted: false,
    refDistanceM: 7.0,
    maxDistanceM: 48.0,
  }),
  dye_vat_cloth_dip_splash: Object.freeze({
    id: 'dye_vat_cloth_dip_splash',
    index: 27,
    category: 'artisan_civic',
    nameZh: '成衣坊石染缸浸布搅动水声与拧干滴水声',
    synthesisModel: 'stone_indigo_vat_fabric_agitation_slosh_and_linen_drip_plinks',
    methodName: 'playDyeVatClothDipSplash',
    outdoorRouted: true,
    refDistanceM: 8.5,
    maxDistanceM: 60.0,
  }),
  restaurant_sizzling_skillet_and_clatter: Object.freeze({
    id: 'restaurant_sizzling_skillet_and_clatter',
    index: 28,
    category: 'artisan_civic',
    nameZh: '大酒楼黑铸铁牛排盘滋滋冒油香声与青花瓷碗筷清脆轻碰',
    synthesisModel: 'cast_iron_butter_sear_micro_pops_and_glazed_porcelain_cutlery_clink',
    methodName: 'playRestaurantSizzlingSkilletAndClatter',
    outdoorRouted: false,
    refDistanceM: 10.0,
    maxDistanceM: 72.0,
  }),
  tavern_goblet_toast_clink: Object.freeze({
    id: 'tavern_goblet_toast_clink',
    index: 29,
    category: 'artisan_civic',
    nameZh: '酒馆银高脚杯与铁箍橡木扎啤杯欢聚碰杯清响',
    synthesisModel: 'silver_goblet_inharmonic_bell_modes_and_iron_hooped_oak_tankard_thud',
    methodName: 'playTavernGobletToastClink',
    outdoorRouted: false,
    refDistanceM: 9.5,
    maxDistanceM: 68.0,
  }),
  auction_gavel_strike_and_murmur: Object.freeze({
    id: 'auction_gavel_strike_and_murmur',
    index: 30,
    category: 'artisan_civic',
    nameZh: '皇家大拍卖行紫檀木槌清脆落槌定音与席间赞叹低语',
    synthesisModel: 'rosewood_soundblock_crack_brass_overtone_and_formant_crowd_murmur',
    methodName: 'playAuctionGavelStrikeAndMurmur',
    outdoorRouted: false,
    refDistanceM: 12.0,
    maxDistanceM: 88.0,
  }),
});

export const V19_ALL_THIRTY_SPATIAL_SOUNDSCAPE_SOURCES = Object.freeze({
  ...V19_SIXTEEN_NATURE_SOUNDSCAPE_SOURCES,
  ...V19_SPATIAL_FOLEY_AND_AMBIENCE_14,
});

export const BARDIC_BGM_DUCKING_SPEC = Object.freeze({
  attenuationDb: -11.5,
  duckLinearGain: Number(Math.pow(10, -11.5 / 20).toFixed(7)),
  unityLinearGain: 1.0,
  attackSec: 0.4,
  releaseSec: 0.8,
  tavernBardTriggerRadiusM: 10.0,
  preservesHearthAndOceanAmbience: true,
});

export const INDOOR_ROOF_ACOUSTIC_PROFILES = Object.freeze({
  clay_tile: Object.freeze({
    id: 'clay_tile',
    nameZh: '陶瓦斜顶租屋',
    closedCutoffHz: 480,
    openWindowCutoffHz: 660,
    closedAttenuationDb: -9.0,
    openWindowAttenuationDb: -5.2,
    roofRainResonanceHz: 365,
    roofRainGainWeight: 0.85,
  }),
  slate_stone: Object.freeze({
    id: 'slate_stone',
    nameZh: '青石板岩厚墙石屋',
    closedCutoffHz: 420,
    openWindowCutoffHz: 620,
    closedAttenuationDb: -9.5,
    openWindowAttenuationDb: -5.8,
    roofRainResonanceHz: 295,
    roofRainGainWeight: 0.65,
  }),
  thatch_cottage: Object.freeze({
    id: 'thatch_cottage',
    nameZh: '茅草木梁田园农舍',
    closedCutoffHz: 530,
    openWindowCutoffHz: 680,
    closedAttenuationDb: -8.6,
    openWindowAttenuationDb: -4.8,
    roofRainResonanceHz: 250,
    roofRainGainWeight: 0.78,
  }),
  timber_tavern: Object.freeze({
    id: 'timber_tavern',
    nameZh: '橡木酒馆与公会厅堂',
    closedCutoffHz: 460,
    openWindowCutoffHz: 650,
    closedAttenuationDb: -9.0,
    openWindowAttenuationDb: -5.4,
    roofRainResonanceHz: 340,
    roofRainGainWeight: 0.74,
  }),
  ship_cabin: Object.freeze({
    id: 'ship_cabin',
    nameZh: '远洋木船船舱内部',
    closedCutoffHz: 445,
    openWindowCutoffHz: 640,
    closedAttenuationDb: -9.0,
    openWindowAttenuationDb: -5.0,
    roofRainResonanceHz: 315,
    roofRainGainWeight: 0.82,
  }),
});

export function resolveIndoorRoofAcousticProfile(rawRoofMaterial = 'clay_tile') {
  const key = String(rawRoofMaterial || 'clay_tile').toLowerCase().trim();
  if (INDOOR_ROOF_ACOUSTIC_PROFILES[key]) return INDOOR_ROOF_ACOUSTIC_PROFILES[key];
  if (key.includes('ship') || key.includes('cabin') || key.includes('hull')) return INDOOR_ROOF_ACOUSTIC_PROFILES.ship_cabin;
  if (key.includes('slate') || key.includes('stone') || key.includes('castle')) return INDOOR_ROOF_ACOUSTIC_PROFILES.slate_stone;
  if (key.includes('thatch') || key.includes('straw')) return INDOOR_ROOF_ACOUSTIC_PROFILES.thatch_cottage;
  if (key.includes('tavern') || key.includes('inn') || key.includes('wood')) return INDOOR_ROOF_ACOUSTIC_PROFILES.timber_tavern;
  return INDOOR_ROOF_ACOUSTIC_PROFILES.clay_tile;
}

export function computeInverseSquare3DWaterGain(distanceMeters, refDistMeters = 14.0, maxDistMeters = 190.0) {
  const d = Math.max(0, safeAudioFinite(distanceMeters, maxDistMeters));
  const ref = Math.max(1.0, safeAudioFinite(refDistMeters, 14.0));
  const maxD = Math.max(ref * 2.0, safeAudioFinite(maxDistMeters, 190.0));
  if (d >= maxD) return 0.0;
  const invSq = (ref * ref) / (ref * ref + d * d);
  const edgeT = Math.max(0, Math.min(1, (d - maxD * 0.72) / (maxD * 0.28)));
  const windowFade = 0.5 * (1 + Math.cos(edgeT * Math.PI));
  return Number(Math.max(0, Math.min(1, invSq * windowFade)).toFixed(5));
}

export class ProceduralAudio3D {
  constructor(options = {}) {
    this.ctx = null;
    this.muted = false;
    this.unlocked = false;
    this._injectedAudioContext = options?.audioContext || null;
    this._ownsAudioContext = !this._injectedAudioContext;
    this._attachedAudioService = null;
    this.dialogueGain = null;
    this.instrumentGain = null;

    this.masterVolume = 0.48;
    this.musicVolume = 0.75;
    this.sfxVolume = 0.85;
    this.currentMood = 'explore';

    // Spatial listener hint (used for subtle blacksmith hammer chime near (0, 0) in 'explore')
    this.listenerPos = { x: 0, y: 6, z: 0 };

    // Audio routing buses
    this.masterGain = null;
    this.musicGain = null;
    this.bgmScoreBus = null;
    this.sfxGain = null;
    this.ambientGain = null;
    this.reverbConvolver = null;
    this.reverbWetGain = null;
    this.reverbPreDelay = null;

    // Continuous ambient layers (crossfaded per mood)
    this.ambientNodes = [];
    this._layers = null;
    this._sharedNoiseBuffer = null;
    this._sharedWhiteNoiseBuffer = null;
    this._ksCache = new Map();

    // Lookahead chamber score scheduler state
    this._schedulerTimer = null;
    this._nextStepTime = 0;
    this._stepIndex = 0;
    this._barCount = 0;
    this._nextBlacksmithChimeTime = 0;
    this._nextCampCrackleTime = 0;
    this._nextRegionalAccentTime = 0;

    this._stepCooldown = 0;
    this._camelBellCooldown = 0;

    // V17 Regional Cultural Theme & Surface Material Foley State
    this.activeRegionalThemeId = 'morningstar_royal_capital';
    this.autoRegionalThemeEnabled = true;
    this.currentSurfaceMaterial = 'flagstone_polychrome';
    this._regionalContextHint = {};
    this._lastFootstepReport = null;
    this._lastSpatialSfxReport = null;
    this._spatialEventCounter = 0;
    this.reverbToneFilter = null;
    this._weatherAcousticState = {
      weatherId: 'clear_radiant_breeze',
      intensity: 0.65,
      dungeonStratumFloor: 0,
      inSafeRoomCooking: false
    };
    this._v18FoleyCounters = {
      monsterHotpotSizzles: 0,
      trueEyeCrystalChimes: 0,
      mandrakeMuffledSqueaks: 0,
      mimicSnapWarnings: 0,
      sagaEchoChords: 0,
      cavernDripEchoes: 0,
      waterwheelSplashes: 0,
      thunderRumbles: 0,
      auroraCrystalChimes: 0
    };

    // V19 Dynamics Mastering, Indoor Low-Pass Acoustic Occlusion & 16-Source Nature State
    this.masterCompressor = null;
    this.exteriorAmbienceBus = null;
    this.exteriorOcclusionFilter = null;
    this.exteriorOcclusionGain = null;
    this.interiorRoomBus = null;
    this._interiorLayers = null;
    this._indoorEnclosureState = {
      isIndoors: false,
      roofMaterial: 'clay_tile',
      windowOpen: false,
      hasFireplace: true,
      hasWallClock: true,
      activeCutoffHz: 16500,
      activeAttenuationDb: 0.0,
      activeExteriorGain: 1.0,
      interiorHearthGain: 0.0,
      roofTileRainGain: 0.0,
    };
    this._v19NatureCounters = {
      pebbleBrookBubbles: 0,
      tidalWaveCycles: 0,
      hullWaveSlaps: 0,
      riggingTimberCreaks: 0,
      dawnSongbirdCalls: 0,
      woodpeckerDrums: 0,
      cicadaSwells: 0,
      cricketChirps: 0,
      riverbendFrogCroaks: 0,
      forestOwlHoots: 0,
      blacksmithAnvilClinks: 0,
      marketTeastallMurmurs: 0,
      houndHappyPants: 0,
      catWarmPurrs: 0,
      indoorFireplaceCrackles: 0,
      indoorClockTicks: 0,
      indoorRoofRainPatters: 0,
    };
    this._v19SpatialFoleyCounters = Object.fromEntries(
      Object.keys(V19_SPATIAL_FOLEY_AND_AMBIENCE_14).map((k) => [k, 0])
    );
    this._bardicDuckingState = {
      active: false,
      isPlayerPerforming: false,
      freePlayActive: false,
      autoRepertoirePlaying: false,
      nearTavernBard: false,
      nearbyBardDistanceM: null,
      instrumentId: null,
      songId: null,
      targetAttenuationDb: 0.0,
      targetLinearGain: BARDIC_BGM_DUCKING_SPEC.unityLinearGain,
      rampDurationSec: 0.0,
      transitionCount: 0,
    };

    if (options?.audioService instanceof AudioService) {
      this.attachToAudioService(options.audioService);
    } else if (!this._injectedAudioContext && options?.standaloneLegacyContext !== true) {
      this.attachToAudioService(AudioService.getShared(options?.appInstanceId || 'default'));
    }
  }

  attachToAudioService(audioService) {
    if (!(audioService instanceof AudioService)) return null;
    this._attachedAudioService = audioService;
    this._injectedAudioContext = audioService.audioContext;
    this._ownsAudioContext = false;
    this.dialogueGain = audioService.getBusNode('dialogue');
    this.instrumentGain = audioService.getBusNode('instrument');
    return audioService;
  }

  getAudioService() {
    return this._attachedAudioService;
  }

  transitionSceneMusic(trackId, fadeMs = 600, options = {}) {
    if (this._attachedAudioService) {
      return this._attachedAudioService.transitionSceneMusic(trackId, fadeMs, options);
    }
    this.setMusicMood(trackId);
    return { ok: true, trackId, activeBgmCount: 1 };
  }

  _isSfxReady() {
    if (this.muted || !this.unlocked || !this.ctx) return false;
    if (this.ctx.state === 'closed') return false;
    return true;
  }

  _getBgmScoreDestination() {
    return this.bgmScoreBus || this.musicGain;
  }

  unlock(customAudioContext = null) {
    if (customAudioContext) {
      this._injectedAudioContext = customAudioContext;
      this._ownsAudioContext = false;
    }
    if (this._attachedAudioService) {
      this._attachedAudioService.unlockOnUserGesture();
      this._injectedAudioContext = this._attachedAudioService.audioContext;
      this._ownsAudioContext = false;
    }
    if (this.muted) return;
    try {
      const g = typeof globalThis !== 'undefined' ? globalThis : {};
      const AudioCtx = g.AudioContext || g.webkitAudioContext;
      if (!this._injectedAudioContext && !AudioCtx) return;

      if (!this.ctx) {
        this.ctx = this._injectedAudioContext || new AudioCtx();
        const sharedBus = this._attachedAudioService ? this._attachedAudioService.busGraph : null;

        // Master output bus routed into unified SoundBusGraph master when attached
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = this.masterVolume;
        if (sharedBus && !sharedBus.disposed) {
          this.masterGain.connect(sharedBus.getBusNode('master'));
          this.dialogueGain = sharedBus.getBusNode('dialogue');
          this.instrumentGain = sharedBus.getBusNode('instrument');
        } else {
          this._connectMasterWithDynamicsProtection();
        }

        // Dedicated Music & SFX buses + V19 Smart Bardic Ducking BGM Score Sub-Bus (-11.5 dB)
        this.musicGain = this.ctx.createGain();
        this.musicGain.gain.value = this.musicVolume;
        this.musicGain.connect(this.masterGain);

        this.bgmScoreBus = this.ctx.createGain();
        this.bgmScoreBus.gain.value = this._bardicDuckingState?.active
          ? BARDIC_BGM_DUCKING_SPEC.duckLinearGain
          : BARDIC_BGM_DUCKING_SPEC.unityLinearGain;
        this.bgmScoreBus.connect(this.musicGain);

        this.sfxGain = this.ctx.createGain();
        this.sfxGain.gain.value = this.sfxVolume;
        this.sfxGain.connect(this.masterGain);

        // V19 Outdoor Low-Pass Occlusion Bus & Warm Indoor Room Bus
        this._setupIndoorOcclusionAndHearthBuses();

        // Backwards-compatible ambientGain routed through exteriorAmbienceBus so indoor walls muffle outdoor waterfalls
        this.ambientGain = this.ctx.createGain();
        this.ambientGain.gain.value = 0.14;
        this.ambientGain.connect(this.exteriorAmbienceBus || this.musicGain);

        // Synthetic chamber / gothic hall convolution reverb with 26ms pre-delay
        this._setupHallReverb();

        // Continuous mood-adaptive environmental waterfall, alpine wind & drone layers
        this._initAdaptiveLayers();
        this._applyMoodLayerGains(this.currentMood, true);

        // When attached to unified AudioService, AudioService owns the single active BGM voice
        if (!this._attachedAudioService) {
          this._startScoreScheduler();
        }
      }

      if (this.ctx.state === 'suspended' && typeof this.ctx.resume === 'function') {
        const resumePromise = this.ctx.resume();
        if (resumePromise && typeof resumePromise.catch === 'function') {
          resumePromise.catch(() => {});
        }
      }
      this.unlocked = true;
    } catch (_e) {
      // Audio blocked or unavailable in headless environment
    }
  }

  setMuted(flag) {
    this.muted = Boolean(flag);
    if (this.masterGain && this.ctx && this.ctx.state !== 'closed') {
      try {
        this.masterGain.gain.setTargetAtTime(
          this.muted ? 0.0 : this.masterVolume,
          this.ctx.currentTime,
          0.06
        );
      } catch (_e) {
        // Ignore before audio context stabilizes
      }
    }
  }

  toggleMute() {
    this.setMuted(!this.muted);
    if (!this.muted) this.unlock();
    return this.muted;
  }

  setMusicVolume(v) {
    this.musicVolume = clamp01(v);
    if (this.musicGain && this.ctx && this.ctx.state !== 'closed') {
      try {
        this.musicGain.gain.setTargetAtTime(this.musicVolume, this.ctx.currentTime, 0.08);
      } catch (_e) {
        // Ignore
      }
    }
    return this.musicVolume;
  }

  getMusicVolume() {
    return this.musicVolume;
  }

  setSfxVolume(v) {
    this.sfxVolume = clamp01(v);
    if (this.sfxGain && this.ctx && this.ctx.state !== 'closed') {
      try {
        this.sfxGain.gain.setTargetAtTime(this.sfxVolume, this.ctx.currentTime, 0.05);
      } catch (_e) {
        // Ignore
      }
    }
    return this.sfxVolume;
  }

  getSfxVolume() {
    return this.sfxVolume;
  }

  setListenerPosition(x, y = 0, z = 0, yaw = undefined) {
    if (x && typeof x === 'object') {
      this.listenerPos.x = Number(x.x) || 0;
      this.listenerPos.y = Number(x.y) || 0;
      this.listenerPos.z = Number(x.z) || 0;
      if (Number.isFinite(Number(x.yaw))) {
        this.listenerPos.yaw = Number(x.yaw);
      }
    } else {
      this.listenerPos.x = Number(x) || 0;
      this.listenerPos.y = Number(y) || 0;
      this.listenerPos.z = Number(z) || 0;
      if (Number.isFinite(Number(yaw))) {
        this.listenerPos.yaw = Number(yaw);
      }
    }
    if (this.autoRegionalThemeEnabled && this.currentMood === 'explore') {
      const resolved = resolveRegionalScoreThemeAt(
        this.listenerPos.x,
        this.listenerPos.z,
        this._regionalContextHint
      );
      if (resolved && resolved.id) {
        this.activeRegionalThemeId = resolved.id;
      }
    }
  }

  /**
   * Switches the procedural Forgotten-Realms / Baldur's Gate chamber score mood:
   * 'title' | 'explore' | 'combat' | 'camp' | 'sanctum'
   */
  setMusicMood(mood) {
    const normalized = String(mood || '').toLowerCase().trim();
    const targetMood = VALID_MOODS.has(normalized) ? normalized : 'explore';
    const changed = targetMood !== this.currentMood;
    this.currentMood = targetMood;

    if (!this.ctx || !this.unlocked || this.ctx.state === 'closed') return this.currentMood;

    this._applyMoodLayerGains(targetMood, false);

    if (changed) {
      const now = this.ctx.currentTime;
      this._stepIndex = 0;
      this._barCount = 0;
      this._nextStepTime = Math.max(now + 0.08, Math.min(this._nextStepTime, now + 0.22));
      if (targetMood === 'explore') {
        this._nextBlacksmithChimeTime = now + 4.5;
      } else if (targetMood === 'camp') {
        this._nextCampCrackleTime = now + 0.15;
      }
    }
    return this.currentMood;
  }

  getMusicMood() {
    return this.currentMood;
  }

  // =========================================================================
  // Reverb, Shared Noise & Continuous Multi-Band Waterfall / Wind / Drone Layers
  // =========================================================================

  _setupHallReverb() {
    if (!this.ctx) return;
    const sr = this.ctx.sampleRate;
    const duration = 2.25;
    const length = Math.floor(sr * duration);
    const ir = this.ctx.createBuffer(2, length, sr);
    const left = ir.getChannelData(0);
    const right = ir.getChannelData(1);

    // Discrete early stone/timber chamber reflections (ms)
    const earlyTaps = [
      { ms: 17, l: 0.42, r: 0.24 },
      { ms: 29, l: 0.22, r: 0.39 },
      { ms: 46, l: 0.31, r: 0.28 },
      { ms: 67, l: 0.19, r: 0.26 },
      { ms: 93, l: 0.16, r: 0.15 },
    ];
    for (const tap of earlyTaps) {
      const idx = Math.min(length - 1, Math.floor((tap.ms / 1000) * sr));
      left[idx] += tap.l;
      right[idx] += tap.r;
    }

    // Warm low-passed diffuse velvet-pink tail (damped highs like a timbered hall)
    let lpL = 0;
    let lpR = 0;
    let seed = 0x51f3a9d;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return (seed / 0xffffffff) * 2 - 1;
    };

    const tailStart = Math.floor(0.022 * sr);
    for (let i = tailStart; i < length; i++) {
      const t = i / length;
      const env = Math.pow(1 - t, 2.85) * (1 - Math.exp(-(i - tailStart) / (0.018 * sr)));
      const damp = 0.24 - 0.13 * t;
      lpL += damp * (rand() - lpL);
      lpR += damp * (rand() - lpR);
      left[i] += lpL * env * 0.48;
      right[i] += lpR * env * 0.48;
    }

    this.reverbPreDelay = this.ctx.createDelay(0.16);
    this.reverbPreDelay.delayTime.value = 0.026;

    const reverbTone = this.ctx.createBiquadFilter();
    reverbTone.type = 'lowpass';
    reverbTone.frequency.value = 2650;
    this.reverbToneFilter = reverbTone;

    this.reverbConvolver = this.ctx.createConvolver();
    this.reverbConvolver.buffer = ir;

    this.reverbWetGain = this.ctx.createGain();
    this.reverbWetGain.gain.value = 0.36;

    this.reverbPreDelay.connect(reverbTone);
    reverbTone.connect(this.reverbConvolver);
    this.reverbConvolver.connect(this.reverbWetGain);
    this.reverbWetGain.connect(this.masterGain);
  }

  _getPinkNoiseBuffer() {
    if (this._sharedNoiseBuffer || !this.ctx) return this._sharedNoiseBuffer;
    const sr = this.ctx.sampleRate;
    const len = sr * 4;
    const buf = this.ctx.createBuffer(1, len, sr);
    const data = buf.getChannelData(0);
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    let seed = 0x2f6e2b1;
    for (let i = 0; i < len; i++) {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      const white = (seed / 0xffffffff) * 2 - 1;
      b0 = 0.997 * b0 + white * 0.029;
      b1 = 0.985 * b1 + white * 0.032;
      b2 = 0.95 * b2 + white * 0.048;
      data[i] = (b0 + b1 + b2) * 0.36;
    }
    this._sharedNoiseBuffer = buf;
    return buf;
  }

  _getWhiteNoiseBuffer() {
    if (this._sharedWhiteNoiseBuffer || !this.ctx) return this._sharedWhiteNoiseBuffer;
    const sr = this.ctx.sampleRate;
    const len = sr * 2;
    const buf = this.ctx.createBuffer(1, len, sr);
    const data = buf.getChannelData(0);
    let seed = 0x7a41d39;
    for (let i = 0; i < len; i++) {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      data[i] = ((seed / 0xffffffff) * 2 - 1) * 0.55;
    }
    this._sharedWhiteNoiseBuffer = buf;
    return buf;
  }

  /**
   * Physical multi-band Stone-Mill Gorge waterfall synthesis:
   *  - Plunge-pool deep hydro-rumble (155 Hz lowpass)
   *  - Mid-cascade turbulent water rush (360 Hz bandpass with slow 0.16 Hz surge LFO)
   *  - Fine gorge spray & foam mist shimmer (2200 Hz high-bandpass)
   */
  _startGorgeWaterfallAmbience() {
    if (!this.ctx || !this.ambientGain) return [];
    const pinkBuf = this._getPinkNoiseBuffer();
    const whiteBuf = this._getWhiteNoiseBuffer();

    // Layer A: Plunge-pool deep hydro mass + turbulent mid cascade
    const cascadeSrc = this.ctx.createBufferSource();
    cascadeSrc.buffer = pinkBuf;
    cascadeSrc.loop = true;
    cascadeSrc.playbackRate.value = 0.92;

    const plungeLow = this.ctx.createBiquadFilter();
    plungeLow.type = 'lowpass';
    plungeLow.frequency.value = 155;

    const plungeGain = this.ctx.createGain();
    plungeGain.gain.value = 0.52;

    const rushBand = this.ctx.createBiquadFilter();
    rushBand.type = 'bandpass';
    rushBand.frequency.value = 365;
    rushBand.Q.value = 0.72;

    const rushLfo = this.ctx.createOscillator();
    const rushLfoGain = this.ctx.createGain();
    rushLfo.type = 'sine';
    rushLfo.frequency.value = 0.16;
    rushLfoGain.gain.value = 55;
    rushLfo.connect(rushLfoGain);
    rushLfoGain.connect(rushBand.frequency);

    const rushGain = this.ctx.createGain();
    rushGain.gain.value = 0.78;

    cascadeSrc.connect(plungeLow);
    plungeLow.connect(plungeGain);
    plungeGain.connect(this.ambientGain);

    cascadeSrc.connect(rushBand);
    rushBand.connect(rushGain);
    rushGain.connect(this.ambientGain);

    // Layer B: Fine mist & splash foam shimmer
    const mistSrc = this.ctx.createBufferSource();
    mistSrc.buffer = whiteBuf;
    mistSrc.loop = true;
    mistSrc.playbackRate.value = 0.86;

    const mistFilter = this.ctx.createBiquadFilter();
    mistFilter.type = 'bandpass';
    mistFilter.frequency.value = 2250;
    mistFilter.Q.value = 1.15;

    const mistGain = this.ctx.createGain();
    mistGain.gain.value = 0.14;

    mistSrc.connect(mistFilter);
    mistFilter.connect(mistGain);
    mistGain.connect(this.ambientGain);

    cascadeSrc.start(0);
    rushLfo.start(0);
    mistSrc.start(0);

    this.ambientNodes.push(cascadeSrc, plungeLow, rushBand, mistSrc, mistFilter);
    return [cascadeSrc, rushLfo, mistSrc];
  }

  _initAdaptiveLayers() {
    if (!this.ctx || !this.musicGain) return;

    // 1. Multi-band gorge waterfall rush (via ambientGain for legacy compatibility)
    const waterfallSources = this._startGorgeWaterfallAmbience();

    const noiseBuf = this._getPinkNoiseBuffer();

    // 2. Dual-Gust Alpine Canyon Wind layer (valley draft + high ridge whistling harmonic sweep)
    const windSrc = this.ctx.createBufferSource();
    windSrc.buffer = noiseBuf;
    windSrc.loop = true;
    windSrc.playbackRate.value = 0.78;

    const windFilter = this.ctx.createBiquadFilter();
    windFilter.type = 'bandpass';
    windFilter.frequency.value = 510;
    windFilter.Q.value = 2.45;

    const windLfo = this.ctx.createOscillator();
    const windLfoGain = this.ctx.createGain();
    windLfo.type = 'sine';
    windLfo.frequency.value = 0.11;
    windLfoGain.gain.value = 185;
    windLfo.connect(windLfoGain);
    windLfoGain.connect(windFilter.frequency);

    const ridgeWhistleFilter = this.ctx.createBiquadFilter();
    ridgeWhistleFilter.type = 'bandpass';
    ridgeWhistleFilter.frequency.value = 980;
    ridgeWhistleFilter.Q.value = 4.4;

    const ridgeLfo = this.ctx.createOscillator();
    const ridgeLfoGain = this.ctx.createGain();
    ridgeLfo.type = 'sine';
    ridgeLfo.frequency.value = 0.073;
    ridgeLfoGain.gain.value = 260;
    ridgeLfo.connect(ridgeLfoGain);
    ridgeLfoGain.connect(ridgeWhistleFilter.frequency);

    const ridgeSubGain = this.ctx.createGain();
    ridgeSubGain.gain.value = 0.34;

    const windGain = this.ctx.createGain();
    windGain.gain.value = 0.0;

    windSrc.connect(windFilter);
    windFilter.connect(windGain);

    windSrc.connect(ridgeWhistleFilter);
    ridgeWhistleFilter.connect(ridgeSubGain);
    ridgeSubGain.connect(windGain);

    windGain.connect(this.exteriorAmbienceBus || this.musicGain);
    windSrc.start(0);
    windLfo.start(0);
    ridgeLfo.start(0);

    // 3. Warm Campfire Hearth Bed (low ember warmth; crackles triggered stochastically)
    const fireSrc = this.ctx.createBufferSource();
    fireSrc.buffer = noiseBuf;
    fireSrc.loop = true;
    fireSrc.playbackRate.value = 0.55;

    const fireFilter = this.ctx.createBiquadFilter();
    fireFilter.type = 'lowpass';
    fireFilter.frequency.value = 260;

    const fireGain = this.ctx.createGain();
    fireGain.gain.value = 0.0;
    fireSrc.connect(fireFilter);
    fireFilter.connect(fireGain);
    fireGain.connect(this.musicGain);
    fireSrc.start(0);

    // 4. Deep Abyssal Sanctum Choir Drone (formant-filtered D2 + A2 + F3 monastic cluster)
    const choirGain = this.ctx.createGain();
    choirGain.gain.value = 0.0;

    const formant1 = this.ctx.createBiquadFilter();
    formant1.type = 'bandpass';
    formant1.frequency.value = 580;
    formant1.Q.value = 3.2;

    const formant2 = this.ctx.createBiquadFilter();
    formant2.type = 'bandpass';
    formant2.frequency.value = 1040;
    formant2.Q.value = 4.0;

    const subLowpass = this.ctx.createBiquadFilter();
    subLowpass.type = 'lowpass';
    subLowpass.frequency.value = 195;

    const choirBus = this.ctx.createGain();
    choirBus.gain.value = 0.42;

    choirBus.connect(formant1);
    choirBus.connect(formant2);
    choirBus.connect(subLowpass);
    formant1.connect(choirGain);
    formant2.connect(choirGain);
    subLowpass.connect(choirGain);

    choirGain.connect(this._getBgmScoreDestination());
    if (this.reverbPreDelay) {
      const choirRevSend = this.ctx.createGain();
      choirRevSend.gain.value = 0.65;
      choirGain.connect(choirRevSend);
      choirRevSend.connect(this.reverbPreDelay);
    }

    const choirFreqs = [
      { f: NOTE.D2 * 0.5, type: 'sine', detune: 0, gain: 0.48 },
      { f: NOTE.D2, type: 'sawtooth', detune: -5, gain: 0.34 },
      { f: NOTE.D2, type: 'sawtooth', detune: 6, gain: 0.34 },
      { f: NOTE.A2, type: 'sawtooth', detune: -4, gain: 0.26 },
      { f: NOTE.F3, type: 'triangle', detune: 5, gain: 0.18 },
    ];
    const choirOscs = [];
    for (const v of choirFreqs) {
      const o = this.ctx.createOscillator();
      const og = this.ctx.createGain();
      o.type = v.type;
      o.frequency.value = v.f;
      o.detune.value = v.detune;
      og.gain.value = v.gain;
      o.connect(og);
      og.connect(choirBus);
      o.start(0);
      choirOscs.push(o);
    }

    const choirLfo = this.ctx.createOscillator();
    const choirLfoGain = this.ctx.createGain();
    choirLfo.type = 'sine';
    choirLfo.frequency.value = 0.09;
    choirLfoGain.gain.value = 95;
    choirLfo.connect(choirLfoGain);
    choirLfoGain.connect(formant1.frequency);
    choirLfo.start(0);

    this._layers = {
      windGain,
      fireGain,
      choirGain,
      sources: [
        ...waterfallSources,
        windSrc,
        windLfo,
        ridgeLfo,
        fireSrc,
        choirLfo,
        ...choirOscs,
      ],
    };
    this.ambientNodes.push(windSrc, windFilter, ridgeWhistleFilter, fireSrc, fireFilter, choirGain);
  }

  _applyMoodLayerGains(mood, immediate = false) {
    if (!this.ctx || !this._layers || !this.ambientGain || this.ctx.state === 'closed') return;
    const now = this.ctx.currentTime;
    const tau = immediate ? 0.01 : 0.65;

    const presets = {
      title: { waterfall: 0.04, wind: 0.075, fire: 0.0, choir: 0.05 },
      explore: { waterfall: 0.135, wind: 0.115, fire: 0.0, choir: 0.0 },
      combat: { waterfall: 0.03, wind: 0.045, fire: 0.0, choir: 0.03 },
      camp: { waterfall: 0.04, wind: 0.055, fire: 0.18, choir: 0.0 },
      sanctum: { waterfall: 0.015, wind: 0.065, fire: 0.0, choir: 0.24 },
    };
    const p = presets[mood] || presets.explore;

    if (immediate) {
      this.ambientGain.gain.setValueAtTime(p.waterfall, now);
      this._layers.windGain.gain.setValueAtTime(p.wind, now);
      this._layers.fireGain.gain.setValueAtTime(p.fire, now);
      this._layers.choirGain.gain.setValueAtTime(p.choir, now);
    } else {
      this.ambientGain.gain.setTargetAtTime(p.waterfall, now, tau);
      this._layers.windGain.gain.setTargetAtTime(p.wind, now, tau);
      this._layers.fireGain.gain.setTargetAtTime(p.fire, now, tau);
      this._layers.choirGain.gain.setTargetAtTime(p.choir, now, tau);
    }
  }

  // =========================================================================
  // Procedural Chamber Instruments (Karplus-Strong Lute/Harp, Cello, Flute, Horn, Timpani, Bells)
  // =========================================================================

  _getKarplusStrongBuffer(freq, timbre = 'lute') {
    if (!this.ctx) return null;
    const quantized = Math.round(freq * 10);
    const key = `${timbre}:${quantized}`;
    const cached = this._ksCache.get(key);
    if (cached) return cached;

    if (this._ksCache.size > 96) {
      const oldestKey = this._ksCache.keys().next().value;
      this._ksCache.delete(oldestKey);
    }

    const sr = this.ctx.sampleRate;
    const dur = timbre === 'harp' ? 2.4 : 1.65;
    const totalSamples = Math.floor(sr * dur);
    const period = Math.max(8, Math.round(sr / Math.max(45, freq)));

    const buf = this.ctx.createBuffer(1, totalSamples, sr);
    const out = buf.getChannelData(0);
    const ring = new Float32Array(period);

    let prev = 0;
    const smoothAlpha = timbre === 'harp' ? 0.52 : 0.36;
    let seed = (quantized * 2654435761) >>> 0;
    for (let i = 0; i < period; i++) {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      const white = (seed / 0xffffffff) * 2 - 1;
      const windowEnv = Math.sin((Math.PI * i) / period);
      prev += smoothAlpha * (white * windowEnv - prev);
      ring[i] = prev;
    }

    const decay = timbre === 'harp' ? 0.9962 : 0.9928;
    const blend = timbre === 'harp' ? 0.32 : 0.46;
    let idx = 0;
    for (let i = 0; i < totalSamples; i++) {
      const cur = ring[idx];
      const nextIdx = (idx + 1) % period;
      const nxt = ring[nextIdx];
      out[i] = cur;
      ring[idx] = (cur * (1 - blend) + nxt * blend) * decay;
      idx = nextIdx;
    }

    this._ksCache.set(key, buf);
    return buf;
  }

  _playPluckedString(freq, time, dur = 1.4, vel = 0.2, timbre = 'lute') {
    if (!this.ctx || !this.musicGain) return;
    const buf = this._getKarplusStrongBuffer(freq, timbre);
    if (!buf) return;

    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    if (src.detune) src.detune.value = (Math.random() - 0.5) * 5;

    const bodyResonance = this.ctx.createBiquadFilter();
    bodyResonance.type = 'peaking';
    bodyResonance.frequency.value = timbre === 'harp' ? 340 : 235;
    bodyResonance.Q.value = 1.4;
    bodyResonance.gain.value = 3.5;

    const env = this.ctx.createGain();
    env.gain.setValueAtTime(vel, time);
    env.gain.setValueAtTime(vel, time + Math.max(0.05, dur * 0.65));
    env.gain.exponentialRampToValueAtTime(0.0008, time + dur);

    src.connect(bodyResonance);
    bodyResonance.connect(env);
    env.connect(this._getBgmScoreDestination());

    if (this.reverbPreDelay) {
      const send = this.ctx.createGain();
      send.gain.value = timbre === 'harp' ? 0.55 : 0.36;
      env.connect(send);
      send.connect(this.reverbPreDelay);
    }

    src.start(time);
    src.stop(time + dur + 0.04);
  }

  _playBowedStrings(freq, time, dur = 1.2, vel = 0.16, style = 'legato') {
    if (!this.ctx || !this.musicGain) return;
    const isStaccato = style === 'staccato';
    const attack = isStaccato ? 0.024 : Math.min(0.38, dur * 0.35);
    const release = isStaccato ? 0.09 : Math.min(0.55, dur * 0.35);

    const oscA = this.ctx.createOscillator();
    const oscB = this.ctx.createOscillator();
    oscA.type = 'sawtooth';
    oscB.type = 'sawtooth';
    oscA.frequency.setValueAtTime(freq, time);
    oscB.frequency.setValueAtTime(freq, time);
    oscA.detune.value = -4.2;
    oscB.detune.value = 4.2;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    const baseCut = isStaccato ? freq * 4.4 : freq * 3.1;
    filter.frequency.setValueAtTime(Math.min(1800, baseCut * 0.7), time);
    filter.frequency.linearRampToValueAtTime(Math.min(2200, baseCut * 1.25), time + attack);
    filter.frequency.exponentialRampToValueAtTime(Math.max(120, baseCut * 0.65), time + dur);
    filter.Q.value = 1.1;

    const env = this.ctx.createGain();
    env.gain.setValueAtTime(0.0008, time);
    env.gain.linearRampToValueAtTime(vel, time + attack);
    env.gain.setValueAtTime(
      vel * (isStaccato ? 0.65 : 0.88),
      Math.max(time + attack, time + dur - release)
    );
    env.gain.exponentialRampToValueAtTime(0.0008, time + dur);

    oscA.connect(filter);
    oscB.connect(filter);
    filter.connect(env);
    env.connect(this._getBgmScoreDestination());

    if (this.reverbPreDelay) {
      const send = this.ctx.createGain();
      send.gain.value = isStaccato ? 0.25 : 0.45;
      env.connect(send);
      send.connect(this.reverbPreDelay);
    }

    oscA.start(time);
    oscB.start(time);
    oscA.stop(time + dur + 0.04);
    oscB.stop(time + dur + 0.04);
  }

  _playWindPhraseNote(freq, time, dur = 0.9, vel = 0.14, instrument = 'flute') {
    if (!this.ctx || !this.musicGain) return;
    const isHorn = instrument === 'horn';

    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    osc1.type = isHorn ? 'sawtooth' : 'sine';
    osc2.type = 'triangle';
    osc1.frequency.setValueAtTime(freq, time);
    osc2.frequency.setValueAtTime(isHorn ? freq * 0.5 : freq * 2.0, time);

    const mix2 = this.ctx.createGain();
    mix2.gain.value = isHorn ? 0.35 : 0.14;

    const vib = this.ctx.createOscillator();
    const vibGain = this.ctx.createGain();
    vib.type = 'sine';
    vib.frequency.value = isHorn ? 4.3 : 5.1;
    vibGain.gain.setValueAtTime(0.0, time);
    vibGain.gain.linearRampToValueAtTime(
      freq * (isHorn ? 0.005 : 0.008),
      time + Math.min(0.32, dur * 0.5)
    );
    vib.connect(vibGain);
    vibGain.connect(osc1.frequency);

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    const peakCutoff = isHorn ? Math.min(1900, freq * 3.8) : Math.min(2800, freq * 3.2);
    filter.frequency.setValueAtTime(peakCutoff * 0.55, time);
    filter.frequency.linearRampToValueAtTime(peakCutoff, time + Math.min(0.18, dur * 0.3));
    filter.frequency.exponentialRampToValueAtTime(peakCutoff * 0.65, time + dur);

    const env = this.ctx.createGain();
    const atk = isHorn ? 0.085 : 0.065;
    env.gain.setValueAtTime(0.0008, time);
    env.gain.linearRampToValueAtTime(vel, time + atk);
    env.gain.setValueAtTime(vel * 0.85, Math.max(time + atk, time + dur - 0.16));
    env.gain.exponentialRampToValueAtTime(0.0008, time + dur);

    osc1.connect(filter);
    osc2.connect(mix2);
    mix2.connect(filter);
    filter.connect(env);
    env.connect(this._getBgmScoreDestination());

    if (!isHorn && this._sharedNoiseBuffer) {
      const chiff = this.ctx.createBufferSource();
      chiff.buffer = this._sharedNoiseBuffer;
      const chiffBp = this.ctx.createBiquadFilter();
      chiffBp.type = 'bandpass';
      chiffBp.frequency.value = Math.min(3400, freq * 2.5);
      chiffBp.Q.value = 3.0;
      const chiffEnv = this.ctx.createGain();
      chiffEnv.gain.setValueAtTime(vel * 0.22, time);
      chiffEnv.gain.exponentialRampToValueAtTime(0.0008, time + 0.065);
      chiff.connect(chiffBp);
      chiffBp.connect(chiffEnv);
      chiffEnv.connect(this._getBgmScoreDestination());
      chiff.start(time, Math.random() * 2.0, 0.08);
    }

    if (this.reverbPreDelay) {
      const send = this.ctx.createGain();
      send.gain.value = 0.58;
      env.connect(send);
      send.connect(this.reverbPreDelay);
    }

    osc1.start(time);
    osc2.start(time);
    vib.start(time);
    osc1.stop(time + dur + 0.04);
    osc2.stop(time + dur + 0.04);
    vib.stop(time + dur + 0.04);
  }

  _playWarDrum(kind, time, vel = 0.24, pitchHz = NOTE.D2) {
    if (!this.ctx || !this.musicGain) return;
    if (kind === 'timpani') {
      const osc = this.ctx.createOscillator();
      const body = this.ctx.createOscillator();
      osc.type = 'sine';
      body.type = 'triangle';

      osc.frequency.setValueAtTime(pitchHz * 1.48, time);
      osc.frequency.exponentialRampToValueAtTime(pitchHz, time + 0.055);
      osc.frequency.exponentialRampToValueAtTime(pitchHz * 0.86, time + 0.42);

      body.frequency.setValueAtTime(pitchHz * 2.02, time);
      body.frequency.exponentialRampToValueAtTime(pitchHz * 1.0, time + 0.14);

      const gMain = this.ctx.createGain();
      gMain.gain.setValueAtTime(vel, time);
      gMain.gain.exponentialRampToValueAtTime(0.001, time + 0.46);

      const gBody = this.ctx.createGain();
      gBody.gain.setValueAtTime(vel * 0.35, time);
      gBody.gain.exponentialRampToValueAtTime(0.001, time + 0.16);

      osc.connect(gMain);
      body.connect(gBody);
      gMain.connect(this._getBgmScoreDestination());
      gBody.connect(this._getBgmScoreDestination());

      if (this.reverbPreDelay) {
        const send = this.ctx.createGain();
        send.gain.value = 0.28;
        gMain.connect(send);
        send.connect(this.reverbPreDelay);
      }

      osc.start(time);
      body.start(time);
      osc.stop(time + 0.48);
      body.stop(time + 0.18);
    } else {
      const osc = this.ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(420, time);
      osc.frequency.exponentialRampToValueAtTime(165, time + 0.045);

      const g = this.ctx.createGain();
      g.gain.setValueAtTime(vel * 0.65, time);
      g.gain.exponentialRampToValueAtTime(0.001, time + 0.055);
      osc.connect(g);
      g.connect(this._getBgmScoreDestination());
      osc.start(time);
      osc.stop(time + 0.06);

      if (this._sharedNoiseBuffer) {
        const snap = this.ctx.createBufferSource();
        snap.buffer = this._sharedNoiseBuffer;
        const bp = this.ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.value = 1650;
        bp.Q.value = 2.2;
        const ng = this.ctx.createGain();
        ng.gain.setValueAtTime(vel * 0.48, time);
        ng.gain.exponentialRampToValueAtTime(0.001, time + 0.05);
        snap.connect(bp);
        bp.connect(ng);
        ng.connect(this._getBgmScoreDestination());
        snap.start(time, Math.random() * 2.0, 0.06);
      }
    }
  }

  _playSanctumBell(freq, time, dur = 3.8, vel = 0.13) {
    if (!this.ctx || !this.musicGain) return;
    const partials = [
      { ratio: 0.5, amp: 0.35, decay: 1.0 },
      { ratio: 1.0, amp: 1.0, decay: 0.92 },
      { ratio: 1.2, amp: 0.48, decay: 0.72 },
      { ratio: 1.504, amp: 0.52, decay: 0.65 },
      { ratio: 2.01, amp: 0.4, decay: 0.5 },
      { ratio: 2.51, amp: 0.22, decay: 0.36 },
    ];

    const bus = this.ctx.createGain();
    bus.gain.value = vel;
    bus.connect(this._getBgmScoreDestination());

    if (this.reverbPreDelay) {
      const send = this.ctx.createGain();
      send.gain.value = 0.72;
      bus.connect(send);
      send.connect(this.reverbPreDelay);
    }

    for (const p of partials) {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq * p.ratio, time);
      const pDur = dur * p.decay;
      g.gain.setValueAtTime(p.amp, time);
      g.gain.exponentialRampToValueAtTime(0.0008, time + pDur);
      osc.connect(g);
      g.connect(bus);
      osc.start(time);
      osc.stop(time + pDur + 0.04);
    }
  }

  _playDistantForgeChime(time, attenuation = 1.0) {
    if (!this.ctx || !this.musicGain || attenuation <= 0.03) return;
    const vol = 0.065 * attenuation;
    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    osc1.type = 'triangle';
    osc2.type = 'sine';
    osc1.frequency.setValueAtTime(1174.66, time);
    osc1.frequency.exponentialRampToValueAtTime(1168, time + 0.42);
    osc2.frequency.setValueAtTime(1760.0, time);

    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 1600 + 1400 * attenuation;

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(vol, time);
    g.gain.exponentialRampToValueAtTime(0.0006, time + 0.48);

    osc1.connect(lp);
    osc2.connect(lp);
    lp.connect(g);
    g.connect(this.musicGain);

    if (this.reverbPreDelay) {
      const send = this.ctx.createGain();
      send.gain.value = 0.65;
      g.connect(send);
      send.connect(this.reverbPreDelay);
    }

    osc1.start(time);
    osc2.start(time);
    osc1.stop(time + 0.5);
    osc2.stop(time + 0.35);
  }

  _playCampfireCracklePop(time) {
    if (!this.ctx || !this.musicGain || !this._sharedNoiseBuffer) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this._sharedNoiseBuffer;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 1400 + Math.random() * 2200;
    bp.Q.value = 4.5;

    const g = this.ctx.createGain();
    const amp = 0.045 + Math.random() * 0.065;
    g.gain.setValueAtTime(amp, time);
    g.gain.exponentialRampToValueAtTime(0.0008, time + 0.028);

    src.connect(bp);
    bp.connect(g);
    g.connect(this.musicGain);
    src.start(time, Math.random() * 2.5, 0.035);
  }

  // =========================================================================
  // Lookahead Adaptive Chamber Score Sequencer
  // =========================================================================

  _startScoreScheduler() {
    if (!this.ctx || this._schedulerTimer) return;
    const now = this.ctx.currentTime;
    this._nextStepTime = now + 0.12;
    this._nextBlacksmithChimeTime = now + 5.5;
    this._nextCampCrackleTime = now + 0.25;
    this._stepIndex = 0;
    this._barCount = 0;

    this._nextRegionalAccentTime = now + 1.8;
    this._schedulerTimer = setInterval(() => {
      this._tickScheduler();
    }, 95);
    if (this._schedulerTimer && typeof this._schedulerTimer.unref === 'function') {
      this._schedulerTimer.unref();
    }
  }

  _getStepDurationForMood(mood) {
    switch (mood) {
      case 'title':
        return 0.42;
      case 'combat':
        return 0.22;
      case 'camp':
        return 0.48;
      case 'sanctum':
        return 0.50;
      case 'explore':
      default: {
        const theme = REGIONAL_CULTURAL_SCORE_THEMES[this.activeRegionalThemeId];
        return theme ? theme.stepDurationSec : 0.36;
      }
    }
  }

  _tickScheduler() {
    if (!this.ctx || this.muted || !this.unlocked || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    const horizon = now + 0.24;

    if (this._nextStepTime < now - 0.1) {
      this._nextStepTime = now + 0.04;
    }

    while (this._nextStepTime < horizon) {
      this._scheduleMoodStep(this.currentMood, this._stepIndex, this._barCount, this._nextStepTime);
      const stepDur = this._getStepDurationForMood(this.currentMood);
      this._nextStepTime += stepDur;

      const activeExploreTheme =
        this.currentMood === 'explore' ? REGIONAL_CULTURAL_SCORE_THEMES[this.activeRegionalThemeId] : null;
      const stepsPerBar =
        this.currentMood === 'combat' ? 10 : Number(activeExploreTheme?.stepsPerBar || 16);
      this._stepIndex += 1;
      if (this._stepIndex >= stepsPerBar) {
        this._stepIndex = 0;
        this._barCount = (this._barCount + 1) % 64;
      }
    }

    if (this.currentMood === 'explore' && now >= this._nextBlacksmithChimeTime) {
      const distXZ = Math.hypot(this.listenerPos.x, this.listenerPos.z);
      if (distXZ < 72) {
        const atten = Math.max(0, 1 - distXZ / 72);
        const t = now + 0.06;
        this._playDistantForgeChime(t, atten);
        if (Math.random() < 0.62) {
          this._playDistantForgeChime(t + 0.56, atten * 0.76);
        }
      }
      this._nextBlacksmithChimeTime = now + 11.0 + Math.random() * 8.5;
    }

    if (this.currentMood === 'explore' && now >= (this._nextRegionalAccentTime || 0)) {
      this._triggerRegionalCulturalAmbientAccent(now + 0.04);
      this._nextRegionalAccentTime = now + 2.4 + Math.random() * 3.1;
    }

    if (this.currentMood === 'camp' && now >= this._nextCampCrackleTime) {
      this._playCampfireCracklePop(now + 0.03);
      if (Math.random() < 0.35) {
        this._playCampfireCracklePop(now + 0.11);
      }
      this._nextCampCrackleTime = now + 0.18 + Math.random() * 0.58;
    }
  }

  _scheduleMoodStep(mood, step, bar, t) {
    if (mood === 'title') {
      this._scheduleTitleStep(step, bar, t);
    } else if (mood === 'explore') {
      this._scheduleRegionalCulturalExploreStep(this.activeRegionalThemeId, step, bar, t);
    } else if (mood === 'combat') {
      this._scheduleCombat54Step(step, bar, t);
    } else if (mood === 'camp') {
      this._scheduleCampStep(step, bar, t);
    } else if (mood === 'sanctum') {
      this._scheduleSanctumStep(step, bar, t);
    }
  }

  _scheduleTitleStep(step, bar, t) {
    const phraseBar = bar % 4;
    if (step === 0) {
      const bassRoot = phraseBar === 2 ? NOTE.G2 : phraseBar === 3 ? NOTE.A2 : NOTE.D2;
      const fifth = phraseBar === 2 ? NOTE.D3 : phraseBar === 3 ? NOTE.E3 : NOTE.A2;
      this._playBowedStrings(bassRoot, t, 3.2, 0.14, 'legato');
      this._playBowedStrings(fifth, t + 0.04, 3.0, 0.1, 'legato');
      if (phraseBar === 0) {
        this._playSanctumBell(NOTE.D4, t, 3.4, 0.07);
      }
    }

    const luteBars = [
      [NOTE.D3, null, NOTE.A3, NOTE.D4, NOTE.F4, null, NOTE.A3, NOTE.D4, NOTE.E4, null, NOTE.A3, NOTE.F4, null, NOTE.E4, NOTE.D4, null],
      [NOTE.D3, null, NOTE.B3, NOTE.D4, NOTE.G4, null, NOTE.D4, NOTE.B3, NOTE.F4, null, NOTE.C4, NOTE.E4, null, NOTE.D4, NOTE.A3, null],
      [NOTE.G3, null, NOTE.D4, NOTE.G4, NOTE.B4, null, NOTE.G4, NOTE.D4, NOTE.F4, null, NOTE.C4, NOTE.F4, null, NOTE.E4, NOTE.C4, null],
      [NOTE.A3, null, NOTE.E4, NOTE.A4, null, NOTE.G4, NOTE.F4, null, NOTE.E4, null, NOTE.D4, null, NOTE.A3, null, null, null],
    ];
    const luteNote = luteBars[phraseBar][step];
    if (luteNote) {
      this._playPluckedString(luteNote, t, 1.5, 0.14, 'lute');
    }

    const hornPhrases = [
      { 0: [NOTE.D4, 1.2], 4: [NOTE.A4, 1.2], 8: [NOTE.G4, 0.78], 10: [NOTE.F4, 0.78], 12: [NOTE.E4, 1.4] },
      { 0: [NOTE.F4, 1.2], 4: [NOTE.C5, 1.2], 8: [NOTE.B4, 1.15], 12: [NOTE.A4, 1.5] },
      { 0: [NOTE.B4, 1.2], 4: [NOTE.G4, 1.1], 8: [NOTE.F4, 0.78], 10: [NOTE.E4, 0.78], 12: [NOTE.D4, 1.5] },
      { 2: [NOTE.E4, 0.85], 4: [NOTE.F4, 0.85], 6: [NOTE.G4, 0.85], 8: [NOTE.A4, 2.2] },
    ];
    const hornHit = hornPhrases[phraseBar][step];
    if (hornHit) {
      this._playWindPhraseNote(hornHit[0], t, hornHit[1], 0.14, 'horn');
    }
  }

  _scheduleExploreStep(step, bar, t) {
    const cycleBar = bar % 4;

    if (step === 0 && (cycleBar === 0 || cycleBar === 2)) {
      const root = cycleBar === 0 ? NOTE.D2 : NOTE.G2;
      const fifth = cycleBar === 0 ? NOTE.A2 : NOTE.D3;
      this._playBowedStrings(root, t, 2.7, 0.095, 'legato');
      this._playBowedStrings(fifth, t + 0.06, 2.5, 0.065, 'legato');
    }

    const arpeggios = [
      [NOTE.D3, NOTE.A3, NOTE.D4, NOTE.F4, NOTE.E4, NOTE.A3, NOTE.D4, null, NOTE.D3, NOTE.A3, NOTE.F4, NOTE.A4, NOTE.G4, NOTE.F4, NOTE.E4, NOTE.A3],
      [NOTE.D3, NOTE.B3, NOTE.D4, NOTE.G4, null, NOTE.D4, NOTE.B3, NOTE.G3, NOTE.D3, NOTE.B3, NOTE.G4, NOTE.B4, NOTE.A4, NOTE.G4, NOTE.D4, null],
      [NOTE.F3, NOTE.C4, NOTE.F4, NOTE.A4, NOTE.G4, NOTE.C4, NOTE.E4, null, NOTE.C3, NOTE.G3, NOTE.C4, NOTE.E4, NOTE.G4, NOTE.E4, NOTE.C4, null],
      [NOTE.E3, NOTE.B3, NOTE.E4, NOTE.G4, null, NOTE.D4, NOTE.B3, null, NOTE.A2, NOTE.E3, NOTE.A3, NOTE.D4, NOTE.E4, NOTE.D4, NOTE.A3, null],
    ];
    const note = arpeggios[cycleBar][step];
    if (note) {
      const accent = step === 0 || step === 8 ? 0.17 : 0.125;
      this._playPluckedString(note, t, 1.45, accent, 'lute');
    }

    if (cycleBar === 1) {
      const flute1 = { 2: [NOTE.A4, 0.72], 4: [NOTE.B4, 0.72], 6: [NOTE.D5, 1.05], 10: [NOTE.C5, 0.7], 12: [NOTE.A4, 1.15] };
      if (flute1[step]) {
        this._playWindPhraseNote(flute1[step][0], t, flute1[step][1], 0.115, 'flute');
      }
    } else if (cycleBar === 3 && bar % 8 >= 4) {
      const flute2 = { 0: [NOTE.G4, 0.68], 2: [NOTE.F4, 0.68], 4: [NOTE.E4, 0.95], 8: [NOTE.D4, 1.45] };
      if (flute2[step]) {
        this._playWindPhraseNote(flute2[step][0], t, flute2[step][1], 0.11, 'flute');
      }
    }
  }

  _scheduleCombat54Step(step, bar, t) {
    const cycleBar = bar % 4;

    if (step === 0) {
      this._playWarDrum('timpani', t, 0.27, NOTE.D2);
    } else if (step === 6) {
      this._playWarDrum('timpani', t, 0.24, cycleBar % 2 === 0 ? NOTE.A1 : NOTE.C3 * 0.5);
    } else if (step === 3 && cycleBar === 3) {
      this._playWarDrum('timpani', t, 0.19, NOTE.G2);
    }

    if (step === 2 || step === 4 || step === 8 || (step === 9 && cycleBar % 2 === 1)) {
      this._playWarDrum('rim', t, step === 4 || step === 8 ? 0.21 : 0.15);
    }

    const ostinatoBars = [
      [NOTE.D2, NOTE.D3, NOTE.A2, NOTE.D2, NOTE.C3, NOTE.B2, NOTE.A2, NOTE.D2, NOTE.F2, NOTE.G2],
      [NOTE.D2, NOTE.D3, NOTE.A2, NOTE.D2, NOTE.F3, NOTE.E3, NOTE.C3, NOTE.A2, NOTE.B2, NOTE.C3],
      [NOTE.G2, NOTE.G3, NOTE.D3, NOTE.G2, NOTE.F3, NOTE.E3, NOTE.D3, NOTE.B2, NOTE.C3, NOTE.A2],
      [NOTE.A2, NOTE.E3, NOTE.C3, NOTE.A2, NOTE.B2, NOTE.C3, NOTE.D3, NOTE.A2, NOTE.G2, NOTE.A2],
    ];
    const celloPitch = ostinatoBars[cycleBar][step];
    if (celloPitch) {
      const vel = step === 0 || step === 6 ? 0.18 : 0.13;
      this._playBowedStrings(celloPitch, t, 0.19, vel, 'staccato');
    }

    if (step === 0 && cycleBar === 0) {
      this._playWindPhraseNote(NOTE.D4, t, 0.42, 0.15, 'horn');
      this._playWindPhraseNote(NOTE.A4, t, 0.42, 0.12, 'horn');
    } else if (step === 6 && cycleBar === 1) {
      this._playWindPhraseNote(NOTE.F4, t, 0.38, 0.14, 'horn');
      this._playWindPhraseNote(NOTE.C5, t, 0.38, 0.11, 'horn');
    } else if (step === 0 && cycleBar === 2) {
      this._playWindPhraseNote(NOTE.B3, t, 0.45, 0.14, 'horn');
      this._playWindPhraseNote(NOTE.G4, t, 0.45, 0.13, 'horn');
    } else if (step === 6 && cycleBar === 3) {
      this._playWindPhraseNote(NOTE.E4, t, 0.36, 0.14, 'horn');
      this._playWindPhraseNote(NOTE.A4, t, 0.36, 0.13, 'horn');
    }
  }

  _scheduleCampStep(step, bar, t) {
    const cycleBar = bar % 4;
    const harpLullaby = [
      [NOTE.D3, null, NOTE.A3, null, NOTE.D4, null, NOTE.F4, null, NOTE.A4, null, NOTE.B4, null, NOTE.A4, null, NOTE.F4, null],
      [NOTE.G3, null, NOTE.D4, null, NOTE.G4, null, NOTE.B4, null, NOTE.D5, null, NOTE.B4, null, NOTE.A4, null, null, null],
      [NOTE.F3, null, NOTE.C4, null, NOTE.F4, null, NOTE.A4, null, NOTE.C5, null, NOTE.A4, null, NOTE.G4, null, NOTE.E4, null],
      [NOTE.A3, null, NOTE.E4, null, NOTE.G4, null, NOTE.F4, null, NOTE.E4, null, NOTE.D4, null, null, null, null, null],
    ];
    const pitch = harpLullaby[cycleBar][step];
    if (pitch) {
      this._playPluckedString(pitch, t, 2.2, step === 0 ? 0.165 : 0.13, 'harp');
    }

    if (cycleBar === 2 && step === 4) {
      this._playWindPhraseNote(NOTE.A4, t, 1.6, 0.085, 'flute');
    } else if (cycleBar === 3 && step === 8) {
      this._playWindPhraseNote(NOTE.D4, t, 1.9, 0.08, 'flute');
    }
  }

  _scheduleSanctumStep(step, bar, t) {
    const cycleBar = bar % 4;
    if (step === 0) {
      const bellNotes = [NOTE.D4, NOTE.B4, NOTE.F4, NOTE.Ab4];
      this._playSanctumBell(bellNotes[cycleBar], t, 4.2, 0.125);
    } else if (step === 8 && cycleBar % 2 === 1) {
      this._playSanctumBell(cycleBar === 1 ? NOTE.A4 : NOTE.E4, t, 3.6, 0.095);
    }

    if (step === 4 && cycleBar === 0) {
      this._playBowedStrings(NOTE.D2, t, 3.4, 0.12, 'legato');
    } else if (step === 10 && cycleBar === 2) {
      this._playBowedStrings(NOTE.Ab3 * 0.5, t, 2.8, 0.1, 'legato');
    }
  }

  // =========================================================================
  // Culinary 4-Utensil Physical Acoustics & Armory Anvil-Quench Synthesis
  // =========================================================================

  /**
   * Differentiated real-time WebAudio physical synthesis for the 4 3D campfire cooking utensils:
   *  - 'cast_iron_pot'  : Gentle hearth simmer + viscous broth Helmholtz bubble pops ('gudu' boiling)
   *  - 'charcoal_grill' : High-density searing oil sizzle + rendered-fat micro-pops & fruitwood coal snaps
   *  - 'stone_oven'     : Vaulted terracotta-brick chimney draft roar + sub-hearth flame whoosh & ember crackle
   *  - 'copper_skillet' : Crisp mithril-copper pan toss metallic ring + flash-fire butter flare sear
   */
  playCookingSizzle(utensilId = 'cast_iron_pot') {
    if (!this._isSfxReady()) return;
    const canonical = normalizeUtensilAudioKey(utensilId);

    if (canonical === 'charcoal_grill') {
      this._synthCharcoalGrillSizzle();
    } else if (canonical === 'stone_oven') {
      this._synthStoneOvenDraftRoar();
    } else if (canonical === 'copper_skillet') {
      this._synthCopperSkilletTossAndSear();
    } else {
      this._synthCastIronPotSimmer();
    }
  }

  _synthCastIronPotSimmer() {
    if (!this._isSfxReady()) return;
    // 1. Warm cast-iron kettle convection rumble bed
    this._shapedNoise({
      dur: 0.68,
      filterType: 'lowpass',
      fStart: 195,
      fEnd: 155,
      q: 1.1,
      vol: 0.17,
      attack: 0.08,
      delay: 0,
      white: false,
      sendReverb: false,
    });
    // Hollow iron cauldron belly resonance
    this._shapedNoise({
      dur: 0.56,
      filterType: 'bandpass',
      fStart: 285,
      fEnd: 330,
      q: 3.4,
      vol: 0.11,
      attack: 0.06,
      delay: 0.02,
      white: false,
      sendReverb: true,
    });

    // 2. Viscous golden-broth Helmholtz bubble pops ('gudu-gudu' rising pitch cavities)
    const bubbles = [
      { delay: 0.02, f0: 108, f1: 256, dur: 0.058, vol: 0.15 },
      { delay: 0.10, f0: 134, f1: 318, dur: 0.052, vol: 0.13 },
      { delay: 0.19, f0: 96, f1: 232, dur: 0.064, vol: 0.16 },
      { delay: 0.28, f0: 146, f1: 344, dur: 0.048, vol: 0.12 },
      { delay: 0.37, f0: 114, f1: 278, dur: 0.058, vol: 0.14 },
      { delay: 0.47, f0: 126, f1: 298, dur: 0.054, vol: 0.12 },
    ];
    for (const b of bubbles) {
      this._tone(b.f0, b.f1, b.dur, 'sine', b.vol, b.delay, false);
      this._tone(b.f0 * 1.5, b.f1 * 1.35, b.dur * 0.65, 'triangle', b.vol * 0.36, b.delay + 0.006, false);
      this._shapedNoise({
        dur: 0.022,
        filterType: 'bandpass',
        fStart: 880,
        fEnd: 1260,
        q: 3.2,
        vol: b.vol * 0.28,
        attack: 0.003,
        delay: b.delay + b.dur * 0.62,
        white: false,
      });
    }

    // 3. Gentle aromatic broth steam sigh
    this._shapedNoise({
      dur: 0.46,
      filterType: 'bandpass',
      fStart: 1250,
      fEnd: 1680,
      q: 1.8,
      vol: 0.055,
      attack: 0.09,
      delay: 0.08,
      white: true,
    });
  }

  _synthCharcoalGrillSizzle() {
    if (!this._isSfxReady()) return;
    // 1. High-density rendered fat-on-grate sear bed
    this._shapedNoise({
      dur: 0.62,
      filterType: 'bandpass',
      fStart: 2850,
      fEnd: 3900,
      q: 1.05,
      vol: 0.16,
      attack: 0.018,
      delay: 0,
      white: true,
    });
    this._shapedNoise({
      dur: 0.54,
      filterType: 'highpass',
      fStart: 4800,
      fEnd: 5600,
      q: 0.8,
      vol: 0.11,
      attack: 0.02,
      delay: 0.01,
      white: true,
    });
    // Low fruitwood ember thermal bed
    this._shapedNoise({
      dur: 0.48,
      filterType: 'lowpass',
      fStart: 240,
      fEnd: 170,
      q: 0.9,
      vol: 0.12,
      attack: 0.03,
      delay: 0,
      white: false,
    });

    // 2. Crisp fat-droplet micro-explosions & fruitwood charcoal cell snaps
    const pops = [0.015, 0.065, 0.115, 0.175, 0.23, 0.295, 0.36, 0.435, 0.505];
    for (let i = 0; i < pops.length; i++) {
      const d = pops[i];
      const center = 2600 + ((i * 673) % 3400);
      this._shapedNoise({
        dur: 0.019,
        filterType: 'bandpass',
        fStart: center,
        fEnd: center * 0.85,
        q: 5.2,
        vol: 0.15 - i * 0.008,
        attack: 0.001,
        delay: d,
        white: true,
      });
      if (i % 2 === 0) {
        const snapF = 520 + (i % 3) * 140;
        this._tone(snapF, 145, 0.018, 'triangle', 0.09, d + 0.002, false);
      }
    }
  }

  _synthStoneOvenDraftRoar() {
    if (!this._isSfxReady()) return;
    // 1. Sub-hearth fire chamber pressure throb
    this._tone(78, 46, 0.58, 'triangle', 0.18, 0, false);
    this._tone(56, 38, 0.64, 'sine', 0.2, 0.02, false);

    // 2. Vaulted terracotta-dome low combustion roar
    this._shapedNoise({
      dur: 0.74,
      filterType: 'bandpass',
      fStart: 135,
      fMiddle: 255,
      fEnd: 148,
      q: 1.75,
      vol: 0.24,
      attack: 0.09,
      delay: 0,
      white: false,
      sendReverb: true,
    });

    // 3. Arched granite oven-mouth chimney air-draw whoosh
    this._shapedNoise({
      dur: 0.68,
      filterType: 'bandpass',
      fStart: 360,
      fMiddle: 820,
      fEnd: 410,
      q: 2.35,
      vol: 0.17,
      attack: 0.11,
      delay: 0.02,
      white: false,
      sendReverb: true,
    });

    // 4. Dry oak hearthwood ember crackles inside stone dome
    const crackles = [0.12, 0.29, 0.46];
    for (let i = 0; i < crackles.length; i++) {
      this._shapedNoise({
        dur: 0.024,
        filterType: 'bandpass',
        fStart: 1850 + i * 480,
        fEnd: 1400,
        q: 4.4,
        vol: 0.09,
        attack: 0.002,
        delay: crackles[i],
        white: true,
        sendReverb: true,
      });
    }
  }

  _synthCopperSkilletTossAndSear() {
    if (!this._isSfxReady()) return;
    // 1. Primary high-flame toss crisp hammered mithril-copper pan toss & spatula metallic ring
    const copperModes = [
      { f0: 1510, f1: 1488, dur: 0.26, amp: 0.14, type: 'triangle' },
      { f0: 2345, f1: 2315, dur: 0.22, amp: 0.11, type: 'sine' },
      { f0: 3590, f1: 3540, dur: 0.17, amp: 0.085, type: 'sine' },
      { f0: 5140, f1: 5060, dur: 0.13, amp: 0.06, type: 'sine' },
    ];
    for (const m of copperModes) {
      this._tone(m.f0, m.f1, m.dur, m.type, m.amp, 0, true);
      // Quick wrist-catch return toss clink at +125ms
      this._tone(m.f0 * 1.045, m.f1 * 1.04, m.dur * 0.72, m.type, m.amp * 0.68, 0.125, true);
    }
    // Crisp metallic rim contact transient
    this._shapedNoise({
      dur: 0.016,
      filterType: 'highpass',
      fStart: 3200,
      fEnd: 3200,
      q: 1.2,
      vol: 0.14,
      attack: 0.001,
      delay: 0,
      white: true,
    });
    this._shapedNoise({
      dur: 0.014,
      filterType: 'highpass',
      fStart: 3600,
      fEnd: 3600,
      q: 1.2,
      vol: 0.1,
      attack: 0.001,
      delay: 0.125,
      white: true,
    });

    // 2. Flash-fire skillet flame flare + sizzling golden butter glaze
    this._shapedNoise({
      dur: 0.36,
      filterType: 'bandpass',
      fStart: 340,
      fMiddle: 1120,
      fEnd: 460,
      q: 1.6,
      vol: 0.18,
      attack: 0.028,
      delay: 0.02,
      white: false,
    });
    this._shapedNoise({
      dur: 0.44,
      filterType: 'bandpass',
      fStart: 4200,
      fEnd: 5100,
      q: 1.25,
      vol: 0.13,
      attack: 0.022,
      delay: 0.035,
      white: true,
    });
  }

  /**
   * Armory weapon-out-of-furnace master blacksmith sequence:
   *  - Multi-strike ringing hammer-on-anvil cadence (modal steel partials + heavy hammer mass knock)
   *  - Red-hot steel plunge into water/oil trough + billowing white-steam quench hiss
   */
  playAnvilForgeStrike(weaponKind = 'sword') {
    if (!this._isSfxReady()) return;
    const k = String(weaponKind || 'sword').toLowerCase();
    const pitchScale =
      k.includes('axe') || k.includes('hammer') || k.includes('mace') || k.includes('greatsword')
        ? 0.92
        : k.includes('dagger') || k.includes('rapier') || k.includes('bow')
          ? 1.07
          : 1.0;

    // 3-beat blacksmith forging hammer cadence
    const strikes = [
      { delay: 0.0, gainScale: 1.0, pitchMul: 1.0 * pitchScale },
      { delay: 0.18, gainScale: 0.72, pitchMul: 1.035 * pitchScale },
      { delay: 0.35, gainScale: 1.08, pitchMul: 0.985 * pitchScale },
    ];

    for (const s of strikes) {
      this._synthSingleAnvilHammerBlow(s.delay, s.gainScale, s.pitchMul);
    }

    // Quenching plunge cavitation at t = 0.49s
    this._tone(295, 84, 0.22, 'triangle', 0.17, 0.49, false);
    this._shapedNoise({
      dur: 0.24,
      filterType: 'bandpass',
      fStart: 620,
      fEnd: 260,
      q: 2.1,
      vol: 0.18,
      attack: 0.01,
      delay: 0.49,
      white: false,
    });

    // Billowing high-pressure white-steam hiss (t = 0.50s .. 1.24s)
    this._shapedNoise({
      dur: 0.74,
      filterType: 'bandpass',
      fStart: 1550,
      fMiddle: 4650,
      fEnd: 2350,
      q: 1.15,
      vol: 0.21,
      attack: 0.045,
      delay: 0.5,
      white: true,
      sendReverb: true,
    });
    this._shapedNoise({
      dur: 0.62,
      filterType: 'highpass',
      fStart: 4200,
      fEnd: 5400,
      q: 0.85,
      vol: 0.13,
      attack: 0.04,
      delay: 0.52,
      white: true,
    });
  }

  _synthSingleAnvilHammerBlow(delay = 0, gainScale = 1.0, pitchMul = 1.0) {
    if (!this._isSfxReady()) return;
    // Heavy iron hammer mass thud
    this._tone(205 * pitchMul, 56, 0.095, 'triangle', 0.2 * gainScale, delay, false);
    // Hardened steel contact transient ping
    this._shapedNoise({
      dur: 0.018,
      filterType: 'highpass',
      fStart: 2700,
      fEnd: 2700,
      q: 1.3,
      vol: 0.16 * gainScale,
      attack: 0.001,
      delay,
      white: true,
    });
    // Modal forged-steel anvil harmonics (D6 fundamental + inharmonic steel overtones)
    const partials = [
      { f0: 1174.66, f1: 1158, dur: 0.34, vol: 0.2, type: 'triangle' },
      { f0: 1764.0, f1: 1742, dur: 0.27, vol: 0.13, type: 'sine' },
      { f0: 2688.0, f1: 2645, dur: 0.21, vol: 0.095, type: 'sine' },
      { f0: 4120.0, f1: 4050, dur: 0.15, vol: 0.065, type: 'sine' },
    ];
    for (const p of partials) {
      this._tone(
        p.f0 * pitchMul,
        p.f1 * pitchMul,
        p.dur,
        p.type,
        p.vol * gainScale,
        delay,
        true
      );
    }
  }

  // =========================================================================
  // Combat Poise BREAK! Shatter, Heavy Weapon Arts & Tactical Foley / Stingers
  // =========================================================================

  /**
   * Heavy Poise BREAK! Armor Shatter Stinger:
   *  - Chest-thumping sub-bass stagger collapse (148 Hz -> 26 Hz) + low-mid iron punch
   *  - Fracturing steel plate crack + cascading high-Q crystalline/armor shards
   */
  playPoiseBreak() {
    if (!this._isSfxReady()) return;
    // 1. Sub-bass poise-collapse shockwave
    this._tone(148, 26, 0.44, 'sine', 0.35, 0, true);
    this._lowImpactPunch(102, 30, 0.34, 0.26, 0.005);

    // 2. Cracking iron breastplate transient
    this._tone(780, 265, 0.13, 'square', 0.13, 0.004, false);
    this._shapedNoise({
      dur: 0.24,
      filterType: 'bandpass',
      fStart: 2650,
      fEnd: 1350,
      q: 1.5,
      vol: 0.24,
      attack: 0.002,
      delay: 0,
      white: true,
      sendReverb: true,
    });

    // 3. Cascading shattered armor & poise-crystal shards
    const shards = [
      { delay: 0.015, f0: 1740, f1: 1390, dur: 0.2, vol: 0.14 },
      { delay: 0.055, f0: 2580, f1: 2060, dur: 0.18, vol: 0.12 },
      { delay: 0.105, f0: 3690, f1: 2980, dur: 0.16, vol: 0.1 },
      { delay: 0.165, f0: 4880, f1: 3820, dur: 0.15, vol: 0.085 },
    ];
    for (const sh of shards) {
      this._tone(sh.f0, sh.f1, sh.dur, 'triangle', sh.vol, sh.delay, true);
      this._shapedNoise({
        dur: 0.022,
        filterType: 'bandpass',
        fStart: sh.f0,
        fEnd: sh.f1,
        q: 5.0,
        vol: sh.vol * 0.75,
        attack: 0.001,
        delay: sh.delay,
        white: true,
      });
    }
  }

  _synthCrescentSwordWave() {
    if (!this._isSfxReady()) return;
    // 1. Deep air-cleaving sub-bass vacuum punch for heavy physical blade presence
    this._tone(134, 34, 0.34, 'sine', 0.3, 0, true);
    this._lowImpactPunch(195, 54, 0.26, 0.22, 0.008);

    // 2. Razor crescent wind-shear arc
    this._shapedNoise({
      dur: 0.32,
      filterType: 'bandpass',
      fStart: 640,
      fMiddle: 2780,
      fEnd: 920,
      q: 2.3,
      vol: 0.22,
      attack: 0.024,
      delay: 0,
      white: true,
      sendReverb: true,
    });

    // 3. Singing tempered-steel crescent blade harmonics
    this._tone(1174.66, 1760.0, 0.26, 'sine', 0.13, 0.015, true);
    this._tone(2349.32, 1975.5, 0.22, 'triangle', 0.08, 0.03, true);
  }

  _synthEarthShatterHeavySlam() {
    if (!this._isSfxReady()) return;
    // 1. Tectonic two-stage sub-bass ground slam
    this._tone(162, 23, 0.5, 'sine', 0.36, 0, true);
    this._lowImpactPunch(94, 27, 0.42, 0.27, 0.008);

    // 2. Bedrock fracture crunch & low stone rumble
    this._shapedNoise({
      dur: 0.42,
      filterType: 'lowpass',
      fStart: 275,
      fEnd: 110,
      q: 1.25,
      vol: 0.28,
      attack: 0.004,
      delay: 0,
      white: false,
      sendReverb: true,
    });
    this._shapedNoise({
      dur: 0.19,
      filterType: 'bandpass',
      fStart: 820,
      fEnd: 380,
      q: 1.7,
      vol: 0.21,
      attack: 0.002,
      delay: 0.005,
      white: true,
    });

    // 3. Ejected stone & gravel debris clatter
    const rocks = [
      { delay: 0.065, f0: 520, f1: 165, vol: 0.11 },
      { delay: 0.135, f0: 760, f1: 220, vol: 0.095 },
      { delay: 0.21, f0: 980, f1: 275, vol: 0.08 },
    ];
    for (const r of rocks) {
      this._tone(r.f0, r.f1, 0.052, 'triangle', r.vol, r.delay, false);
    }
  }

  playFootstep(isClimbing = false, surfaceHint = null) {
    const surfaceId = surfaceHint
      ? resolveSurfaceFoleyProfile(surfaceHint).id
      : this._inferActiveSurfaceMaterial();
    return this.playSurfaceFootstep(surfaceId, { isClimbing });
  }

  playUiClick(hint = null) {
    if (!this._isSfxReady()) return;
    this._tone(520, 380, 0.045, 'triangle', 0.09);

    if (hint && (typeof hint === 'string' || typeof hint === 'object')) {
      if (isExplicitCookingHint(hint)) {
        this.playCookingSizzle(hint);
      } else if (typeof hint === 'string') {
        const hk = hint.toLowerCase().trim();
        if (hk === 'forge' || hk === 'anvil_forge' || hk === 'smithing') {
          this.playAnvilForgeStrike();
        }
      }
    }
  }

  playDiceRoll() {
    if (!this._isSfxReady()) return;
    for (let i = 0; i < 6; i++) {
      const delay = i * 0.062;
      this._tone(340 + i * 58, 220 + i * 30, 0.04, 'triangle', 0.11, delay);
    }
  }

  playDiceVerdict(success) {
    if (!this._isSfxReady()) return;
    if (success) {
      this._tone(440, 440, 0.14, 'triangle', 0.16, 0);
      this._tone(554.37, 554.37, 0.16, 'triangle', 0.16, 0.08);
      this._tone(659.25, 659.25, 0.28, 'sine', 0.18, 0.16);
    } else {
      this._tone(311, 277, 0.18, 'sawtooth', 0.12, 0);
      this._tone(233, 185, 0.3, 'sawtooth', 0.14, 0.14);
    }
  }

  playSpellOrAttack(kind = 'sword') {
    if (!this._isSfxReady()) return;
    if (isExplicitCookingHint(kind)) {
      this.playCookingSizzle(kind);
      return;
    }

    const k = String(kind || 'sword').toLowerCase();

    if (k.includes('anvil_forge') || k.includes('forge_strike') || k.includes('quench') || k === 'forge') {
      this.playAnvilForgeStrike(k);
    } else if (
      k.includes('break') ||
      k.includes('poise') ||
      k.includes('armor_rend') ||
      k.includes('shieldbreaker') ||
      k.includes('bonecrusher') ||
      k.includes('joint_breaker')
    ) {
      this.playPoiseBreak();
    } else if (
      k.includes('earthsplitter') ||
      k.includes('earth_shatter') ||
      k.includes('mountain_sunder') ||
      k.includes('pillar_slam') ||
      k.includes('cleave') ||
      k.includes('slam') ||
      k.includes('quake') ||
      k.includes('bell_crush') ||
      k.includes('fortress_ram')
    ) {
      this._synthEarthShatterHeavySlam();
    } else if (
      k.includes('crescent') ||
      k.includes('sword_wave') ||
      k.includes('blade_wave') ||
      k.includes('froststar_aura') ||
      k.includes('iai') ||
      k.includes('swallow_slash') ||
      k.includes('whirlwind')
    ) {
      this._synthCrescentSwordWave();
    } else if (
      k.includes('fire') ||
      k.includes('burning') ||
      k.includes('scorching') ||
      k.includes('flame') ||
      k.includes('hellish')
    ) {
      this._tone(132, 34, 0.36, 'sine', 0.25, 0, true);
      this._noiseBurst(0.36, 480, 0.24);
      this._tone(165, 50, 0.34, 'sawtooth', 0.19);
    } else if (
      k.includes('frost') ||
      k.includes('cold') ||
      k.includes('ice') ||
      k.includes('cryo')
    ) {
      this._tone(118, 48, 0.22, 'sine', 0.16, 0);
      this._shapedNoise({
        dur: 0.28,
        filterType: 'bandpass',
        fStart: 1950,
        fEnd: 680,
        q: 2.2,
        vol: 0.18,
        attack: 0.012,
        delay: 0,
        white: true,
        sendReverb: true,
      });
      this._tone(1760, 2349.32, 0.18, 'triangle', 0.11, 0.015, true);
    } else if (
      k.includes('light') ||
      k.includes('thunder') ||
      k.includes('shatter') ||
      k.includes('astral_lance')
    ) {
      this._tone(148, 29, 0.34, 'sine', 0.28, 0, true);
      this._noiseBurst(0.28, 1250, 0.24);
      this._tone(280, 62, 0.26, 'square', 0.16);
    } else if (
      k.includes('heal') ||
      k.includes('cure') ||
      k.includes('sacred') ||
      k.includes('guiding') ||
      k.includes('divine') ||
      k.includes('sunbeam') ||
      k.includes('smite') ||
      k.includes('censer') ||
      k.includes('aegis') ||
      k.includes('verdant') ||
      k.includes('second_wind')
    ) {
      this._tone(523.25, 783.99, 0.28, 'sine', 0.18, 0, true);
      this._tone(659.25, 1046.5, 0.32, 'triangle', 0.13, 0.07, true);
    } else if (
      k.includes('bow') ||
      k.includes('ranged') ||
      k.includes('pinning') ||
      k.includes('volley') ||
      k.includes('bodkin') ||
      k.includes('arrow') ||
      k.includes('arbalest') ||
      k.includes('harpoon') ||
      k.includes('repeating')
    ) {
      this._tone(142, 60, 0.085, 'sine', 0.15, 0);
      this._tone(620, 190, 0.095, 'triangle', 0.16, 0);
      this._shapedNoise({
        dur: 0.08,
        filterType: 'bandpass',
        fStart: 2400,
        fEnd: 1100,
        q: 2.6,
        vol: 0.11,
        attack: 0.002,
        delay: 0.01,
        white: true,
      });
    } else if (k.includes('shove') || k.includes('buckler') || k.includes('parry')) {
      this._tone(146, 36, 0.24, 'sine', 0.26, 0);
      this._lowImpactPunch(135, 44, 0.2, 0.22, 0);
    } else if (
      k.includes('misty') ||
      k.includes('eldritch') ||
      k.includes('missile') ||
      k.includes('arcane') ||
      k.includes('blink') ||
      k.includes('star_ray') ||
      k.includes('umbral')
    ) {
      this._tone(110, 52, 0.18, 'sine', 0.14, 0);
      this._tone(380, 860, 0.2, 'sine', 0.17, 0, true);
    } else {
      // Weighted tactical melee strike (low-end body thump + crisp steel slash + blade ring)
      this._tone(168, 48, 0.16, 'sine', 0.22, 0);
      this._noiseBurst(0.095, 1950, 0.16);
      this._tone(245, 84, 0.14, 'sawtooth', 0.17);
      this._tone(1180, 880, 0.11, 'triangle', 0.075, 0.008, true);
    }
  }

  playAnvilStrike() {
    if (!this._isSfxReady()) return;
    this._synthSingleAnvilHammerBlow(0, 1.0, 1.0);
    // Subtle hot-forge steam/ember tail
    this._shapedNoise({
      dur: 0.22,
      filterType: 'bandpass',
      fStart: 2400,
      fEnd: 1650,
      q: 1.6,
      vol: 0.075,
      attack: 0.015,
      delay: 0.04,
      white: true,
    });
  }

  /**
   * Steam-1.0 Achievement Unlock Stinger:
   * Crystalline heraldic harp glissando (D5 -> F#5 -> A5 -> D6) + resonant gilded bell shimmer.
   */
  playAchievementUnlock() {
    if (!this._isSfxReady()) return;
    const now = this.ctx.currentTime;
    const arpeggio = [NOTE.D5, NOTE.Fs5, NOTE.A5, NOTE.D6];
    for (let i = 0; i < arpeggio.length; i++) {
      const t = i * 0.065;
      this._tone(arpeggio[i], arpeggio[i], 0.45, 'triangle', 0.15, t, true);
      this._tone(arpeggio[i] * 2, arpeggio[i] * 2, 0.28, 'sine', 0.06, t + 0.01, true);
    }
    if (this.musicGain) {
      this._playPluckedString(NOTE.D5, now, 1.4, 0.16, 'harp');
      this._playPluckedString(NOTE.A5, now + 0.13, 1.6, 0.18, 'harp');
    }
  }

  /**
   * D&D 5e Level-Up Fanfare:
   * Timpani roll swell + noble French horn heroic cadence resolving to radiant D-major Picardy chord.
   */
  playLevelUpFanfare() {
    if (!this._isSfxReady()) return;
    const now = this.ctx.currentTime;

    this._playWarDrum('timpani', now, 0.2, NOTE.A2);
    this._playWarDrum('timpani', now + 0.18, 0.28, NOTE.D2);
    this._playWarDrum('timpani', now + 0.72, 0.3, NOTE.D2);

    const notes = [
      { f: NOTE.D4, delay: 0.0, dur: 0.22, vol: 0.16 },
      { f: NOTE.A4, delay: 0.18, dur: 0.28, vol: 0.18 },
      { f: NOTE.B4, delay: 0.46, dur: 0.24, vol: 0.17 },
      { f: NOTE.D5, delay: 0.72, dur: 1.15, vol: 0.2 },
      { f: NOTE.Fs4, delay: 0.72, dur: 1.1, vol: 0.14 },
      { f: NOTE.A4, delay: 0.72, dur: 1.1, vol: 0.15 },
    ];
    for (const n of notes) {
      this._playSfxBrassNote(n.f, now + n.delay, n.dur, n.vol);
    }

    this._tone(NOTE.D6, NOTE.D6, 0.85, 'sine', 0.11, 0.74, true);
    this._tone(NOTE.A5, NOTE.A5, 0.75, 'triangle', 0.09, 0.8, true);
  }

  /**
   * Tactical Black-Powder / Oil Barrel Explosion:
   * Sub-bass concussive shockwave + fiery mid-band roar + wooden stave splinters.
   */
  playBarrelExplosion() {
    if (!this._isSfxReady()) return;
    this._tone(142, 24, 0.54, 'sine', 0.36, 0, true);
    this._lowImpactPunch(98, 28, 0.4, 0.25, 0.01);
    this._noiseBurst(0.62, 290, 0.32, 0);
    this._noiseBurst(0.38, 920, 0.22, 0.03);
    for (let i = 0; i < 4; i++) {
      const d = 0.09 + i * 0.065;
      this._tone(680 + i * 140, 210 + i * 40, 0.055, 'square', 0.09, d, false);
    }
  }

  /**
   * Heavy Iron-Bound Treasure Chest Open:
   * Metallic lock latch clack -> creaking oak hinge -> warm golden loot shimmer.
   */
  playChestOpen() {
    if (!this._isSfxReady()) return;
    this._tone(980, 620, 0.055, 'triangle', 0.16, 0);
    this._noiseBurst(0.045, 2400, 0.12, 0.01);

    this._tone(165, 248, 0.24, 'sawtooth', 0.09, 0.09);
    this._tone(248, 212, 0.16, 'triangle', 0.07, 0.31);

    this._tone(NOTE.D5, NOTE.D5, 0.42, 'sine', 0.13, 0.34, true);
    this._tone(NOTE.A5, NOTE.A5, 0.48, 'triangle', 0.12, 0.42, true);
    this._tone(NOTE.B5, NOTE.B5, 0.56, 'sine', 0.11, 0.5, true);
  }

  _playSfxBrassNote(freq, startTime, dur, vol) {
    if (!this._isSfxReady()) return;
    const outBus = this.sfxGain || this.masterGain;
    const osc = this.ctx.createOscillator();
    const sub = this.ctx.createOscillator();
    osc.type = 'sawtooth';
    sub.type = 'triangle';
    osc.frequency.setValueAtTime(freq, startTime);
    sub.frequency.setValueAtTime(freq * 0.5, startTime);

    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(freq * 1.8, startTime);
    lp.frequency.linearRampToValueAtTime(Math.min(2600, freq * 4.2), startTime + 0.06);
    lp.frequency.exponentialRampToValueAtTime(freq * 2.0, startTime + dur);

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.001, startTime);
    g.gain.linearRampToValueAtTime(vol, startTime + 0.045);
    g.gain.setValueAtTime(vol * 0.85, Math.max(startTime + 0.05, startTime + dur - 0.12));
    g.gain.exponentialRampToValueAtTime(0.0008, startTime + dur);

    const subGain = this.ctx.createGain();
    subGain.gain.value = 0.35;

    osc.connect(lp);
    sub.connect(subGain);
    subGain.connect(lp);
    lp.connect(g);
    g.connect(outBus);

    if (this.reverbPreDelay) {
      const send = this.ctx.createGain();
      send.gain.value = 0.5;
      g.connect(send);
      send.connect(this.reverbPreDelay);
    }

    osc.start(startTime);
    sub.start(startTime);
    osc.stop(startTime + dur + 0.03);
    sub.stop(startTime + dur + 0.03);
  }

  _lowImpactPunch(fStart, fEnd, dur, vol = 0.22, delay = 0) {
    if (!this._isSfxReady()) return;
    const outBus = this.sfxGain || this.masterGain;
    const d = Math.max(0.02, Number(dur) || 0.2);
    const t0 = this.ctx.currentTime + Math.max(0, Number(delay) || 0);

    const osc = this.ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(clampFreq(fStart, 20, 2000), t0);
    osc.frequency.exponentialRampToValueAtTime(clampFreq(fEnd, 20, 2000), t0 + d);

    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(310, t0);
    lp.frequency.exponentialRampToValueAtTime(85, t0 + d);
    lp.Q.value = 1.35;

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(Math.max(0.001, vol), t0);
    g.gain.exponentialRampToValueAtTime(0.0008, t0 + d);

    osc.connect(lp);
    lp.connect(g);
    g.connect(outBus);

    osc.start(t0);
    osc.stop(t0 + d + 0.02);
  }

  _shapedNoise(opts = {}) {
    if (!this._isSfxReady()) return;
    const outBus = this.sfxGain || this.masterGain;
    const buf = opts.white ? this._getWhiteNoiseBuffer() : this._getPinkNoiseBuffer();
    if (!buf) return;

    const dur = Math.max(0.012, Number(opts.dur) || 0.2);
    const delay = Math.max(0, Number(opts.delay) || 0);
    const vol = Math.max(0.001, Number(opts.vol) || 0.12);
    const attack = Math.min(dur * 0.45, Math.max(0.001, Number(opts.attack) || 0.008));
    const t0 = this.ctx.currentTime + delay;

    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = opts.filterType || 'bandpass';
    filter.Q.value = Math.max(0.2, Number(opts.q) || 1.2);

    const fStart = clampFreq(opts.fStart ?? 800);
    const fEnd = clampFreq(opts.fEnd ?? fStart);
    filter.frequency.setValueAtTime(fStart, t0);
    if (opts.fMiddle) {
      const fMid = clampFreq(opts.fMiddle);
      filter.frequency.exponentialRampToValueAtTime(fMid, t0 + dur * 0.42);
      filter.frequency.exponentialRampToValueAtTime(fEnd, t0 + dur);
    } else if (Math.abs(fEnd - fStart) > 1) {
      filter.frequency.exponentialRampToValueAtTime(fEnd, t0 + dur);
    }

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0008, t0);
    g.gain.linearRampToValueAtTime(vol, t0 + attack);
    g.gain.exponentialRampToValueAtTime(0.0008, t0 + dur);

    src.connect(filter);
    filter.connect(g);
    g.connect(outBus);

    if (opts.sendReverb && this.reverbPreDelay) {
      const send = this.ctx.createGain();
      send.gain.value = 0.34;
      g.connect(send);
      send.connect(this.reverbPreDelay);
    }

    const maxOffset = Math.max(0.05, buf.duration - 0.1);
    src.start(t0, Math.random() * maxOffset);
    src.stop(t0 + dur + 0.02);
  }

  _tone(fStart, fEnd, dur, type = 'sine', vol = 0.15, delay = 0, sendReverb = false) {
    if (!this._isSfxReady()) return;
    const outBus = this.sfxGain || this.masterGain;
    const d = Math.max(0.01, Number(dur) || 0.1);
    const t0 = this.ctx.currentTime + Math.max(0, Number(delay) || 0);
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(clampFreq(fStart), t0);
    osc.frequency.exponentialRampToValueAtTime(clampFreq(fEnd), t0 + d);
    g.gain.setValueAtTime(Math.max(0.001, vol), t0);
    g.gain.exponentialRampToValueAtTime(0.0008, t0 + d);
    osc.connect(g);
    g.connect(outBus);

    if (sendReverb && this.reverbPreDelay) {
      const send = this.ctx.createGain();
      send.gain.value = 0.42;
      g.connect(send);
      send.connect(this.reverbPreDelay);
    }

    osc.start(t0);
    osc.stop(t0 + d + 0.02);
  }

  _noiseBurst(dur = 0.2, centerFreq = 800, vol = 0.18, delay = 0) {
    if (!this._isSfxReady()) return;
    const outBus = this.sfxGain || this.masterGain;
    const d = Math.max(0.01, Number(dur) || 0.2);
    const sr = this.ctx.sampleRate;
    const len = Math.max(1, Math.floor(sr * d));
    const buf = this.ctx.createBuffer(1, len, sr);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      ch[i] = (Math.random() * 2 - 1) * (1 - i / len);
    }
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = clampFreq(centerFreq);
    const g = this.ctx.createGain();
    const t0 = this.ctx.currentTime + Math.max(0, Number(delay) || 0);
    g.gain.setValueAtTime(Math.max(0.001, vol), t0);
    g.gain.exponentialRampToValueAtTime(0.0008, t0 + d);
    src.connect(filter);
    filter.connect(g);
    g.connect(outBus);
    src.start(t0);
  }


  // =========================================================================
  // V17 Regional Cultural Score Themes, Ethnic Instruments & 3D Spatial Foley
  // =========================================================================

  setRegionalCulturalTheme(themeIdOrContext, options = {}) {
    const resolvedId = resolveRegionalCulturalThemeId(themeIdOrContext);
    const theme =
      REGIONAL_CULTURAL_SCORE_THEMES[resolvedId] ||
      REGIONAL_CULTURAL_SCORE_THEMES.morningstar_royal_capital;
    this.activeRegionalThemeId = theme.id;
    if (options && typeof options === 'object') {
      if (typeof options.autoRegionalTheme === 'boolean') {
        this.autoRegionalThemeEnabled = options.autoRegionalTheme;
      } else if (options.lock === true) {
        this.autoRegionalThemeEnabled = false;
      }
      if (options.surfaceMaterial) {
        this.setSurfaceMaterial(options.surfaceMaterial);
      } else if (options.syncDefaultSurface !== false && !this._manualSurfaceLocked) {
        this.currentSurfaceMaterial = theme.defaultSurface || 'flagstone_polychrome';
      }
    }
    return theme;
  }

  getRegionalCulturalTheme() {
    return (
      REGIONAL_CULTURAL_SCORE_THEMES[this.activeRegionalThemeId] ||
      REGIONAL_CULTURAL_SCORE_THEMES.morningstar_royal_capital
    );
  }

  updateRegionalCulturalContext(context = {}) {
    if (context && typeof context === 'object') {
      this._regionalContextHint = { ...this._regionalContextHint, ...context };
      if (context.surfaceMaterial || context.roadTier || context.surfaceType) {
        this.setSurfaceMaterial(
          context.surfaceMaterial || context.surfaceType || context.roadTier,
          { lock: Boolean(context.lockSurface) }
        );
      }
    }
    const theme = resolveRegionalScoreThemeAt(
      context?.x ?? this.listenerPos.x,
      context?.z ?? this.listenerPos.z,
      this._regionalContextHint
    );
    if (theme && (this.autoRegionalThemeEnabled || context?.force)) {
      this.activeRegionalThemeId = theme.id;
    }
    return this.getRegionalCulturalTheme();
  }

  setSurfaceMaterial(surfaceType, options = {}) {
    const profile = resolveSurfaceFoleyProfile(surfaceType);
    this.currentSurfaceMaterial = profile.id;
    if (options && typeof options.lock === 'boolean') {
      this._manualSurfaceLocked = options.lock;
    }
    return profile;
  }

  getSurfaceMaterial() {
    return resolveSurfaceFoleyProfile(this.currentSurfaceMaterial);
  }

  _inferActiveSurfaceMaterial() {
    if (this._manualSurfaceLocked && SURFACE_FOLEY_PROFILES[this.currentSurfaceMaterial]) {
      return this.currentSurfaceMaterial;
    }
    if (this._regionalContextHint?.surfaceMaterial || this._regionalContextHint?.roadTier) {
      return resolveSurfaceFoleyProfile(
        this._regionalContextHint.surfaceMaterial || this._regionalContextHint.roadTier
      ).id;
    }
    const theme = this.getRegionalCulturalTheme();
    return theme?.defaultSurface || this.currentSurfaceMaterial || 'flagstone_polychrome';
  }

  /**
   * Steppe Morin Khuur (horsehead fiddle) bowed long-song voice with expressive
   * portamento pitch-glide, horsehair rosin formant, and warm vibrato.
   */
  _playMorinKhuurLongSong(freq, time, dur = 1.35, vel = 0.15, slideFromRatio = 0.94) {
    if (!this.ctx || !this.musicGain) return;
    const saw = this.ctx.createOscillator();
    const body = this.ctx.createOscillator();
    saw.type = 'sawtooth';
    body.type = 'triangle';

    const startHz = clampFreq(freq * slideFromRatio);
    const targetHz = clampFreq(freq);
    const glideTime = Math.min(0.22, dur * 0.28);

    saw.frequency.setValueAtTime(startHz, time);
    saw.frequency.exponentialRampToValueAtTime(targetHz, time + glideTime);
    body.frequency.setValueAtTime(startHz * 0.5, time);
    body.frequency.exponentialRampToValueAtTime(targetHz * 0.5, time + glideTime);

    const vib = this.ctx.createOscillator();
    const vibGain = this.ctx.createGain();
    vib.type = 'sine';
    vib.frequency.value = 4.6;
    vibGain.gain.setValueAtTime(0.0001, time);
    vibGain.gain.linearRampToValueAtTime(targetHz * 0.011, time + Math.min(0.42, dur * 0.45));
    vib.connect(vibGain);
    vibGain.connect(saw.frequency);

    // Wooden trapezoidal soundbox formant filter
    const formant = this.ctx.createBiquadFilter();
    formant.type = 'bandpass';
    formant.frequency.setValueAtTime(Math.min(1850, targetHz * 2.4), time);
    formant.Q.value = 1.65;

    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(2150, time);

    const env = this.ctx.createGain();
    env.gain.setValueAtTime(0.0008, time);
    env.gain.linearRampToValueAtTime(vel, time + Math.min(0.18, dur * 0.25));
    env.gain.setValueAtTime(vel * 0.86, Math.max(time + 0.2, time + dur - 0.22));
    env.gain.exponentialRampToValueAtTime(0.0008, time + dur);

    const subMix = this.ctx.createGain();
    subMix.gain.value = 0.38;

    saw.connect(formant);
    body.connect(subMix);
    subMix.connect(lp);
    formant.connect(lp);
    lp.connect(env);
    env.connect(this._getBgmScoreDestination());

    if (this.reverbPreDelay) {
      const send = this.ctx.createGain();
      send.gain.value = 0.52;
      env.connect(send);
      send.connect(this.reverbPreDelay);
    }

    saw.start(time);
    body.start(time);
    vib.start(time);
    saw.stop(time + dur + 0.05);
    body.stop(time + dur + 0.05);
    vib.stop(time + dur + 0.05);
  }

  /**
   * Deep cast-bronze Bactrian camel bell (lower, warmer, thicker wall resonance than donkey jingle).
   */
  _playBronzeCamelBell(time, baseHz = 392.0, vel = 0.095, outNode = null) {
    if (!this.ctx) return;
    const dest = outNode || this.musicGain || this.sfxGain || this.masterGain;
    if (!dest) return;

    const partials = [
      { ratio: 1.0, amp: 1.0, decay: 1.35, type: 'sine' },
      { ratio: 1.506, amp: 0.58, decay: 1.05, type: 'triangle' },
      { ratio: 2.41, amp: 0.32, decay: 0.72, type: 'sine' },
      { ratio: 3.18, amp: 0.16, decay: 0.45, type: 'sine' }
    ];
    for (const p of partials) {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = p.type;
      osc.frequency.setValueAtTime(clampFreq(baseHz * p.ratio), time);
      osc.frequency.exponentialRampToValueAtTime(clampFreq(baseHz * p.ratio * 0.994), time + p.decay);
      g.gain.setValueAtTime(Math.max(0.0008, vel * p.amp), time);
      g.gain.exponentialRampToValueAtTime(0.0008, time + p.decay);
      osc.connect(g);
      g.connect(dest);
      osc.start(time);
      osc.stop(time + p.decay + 0.04);
    }
    // Wooden/iron clapper strike transient inside bronze bell belly
    const clapper = this.ctx.createOscillator();
    const cg = this.ctx.createGain();
    clapper.type = 'triangle';
    clapper.frequency.setValueAtTime(640, time);
    clapper.frequency.exponentialRampToValueAtTime(240, time + 0.032);
    cg.gain.setValueAtTime(vel * 0.42, time);
    cg.gain.exponentialRampToValueAtTime(0.0008, time + 0.036);
    clapper.connect(cg);
    cg.connect(dest);
    clapper.start(time);
    clapper.stop(time + 0.045);
  }

  /**
   * Cloudcrest Astral Monastery bronze singing-bowl & cliff wind-chimes.
   */
  _playAstralBronzeSingingBowl(freq, time, dur = 4.4, vel = 0.11) {
    if (!this.ctx || !this.musicGain) return;
    const modes = [
      { ratio: 1.0, beatHz: 0.0, amp: 1.0, decay: 1.0 },
      { ratio: 1.0035, beatHz: 0.8, amp: 0.65, decay: 0.96 },
      { ratio: 2.76, beatHz: 1.4, amp: 0.34, decay: 0.72 },
      { ratio: 5.18, beatHz: 0.0, amp: 0.14, decay: 0.48 }
    ];
    const bus = this.ctx.createGain();
    bus.gain.value = vel;
    bus.connect(this._getBgmScoreDestination());

    if (this.reverbPreDelay) {
      const send = this.ctx.createGain();
      send.gain.value = 0.78;
      bus.connect(send);
      send.connect(this.reverbPreDelay);
    }

    for (const m of modes) {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(clampFreq(freq * m.ratio + m.beatHz), time);
      const d = dur * m.decay;
      g.gain.setValueAtTime(0.0008, time);
      g.gain.linearRampToValueAtTime(m.amp, time + 0.055);
      g.gain.exponentialRampToValueAtTime(0.0008, time + d);
      osc.connect(g);
      g.connect(bus);
      osc.start(time);
      osc.stop(time + d + 0.05);
    }
  }

  _playCliffWindChimes(time, vel = 0.055) {
    if (!this.ctx || !this.musicGain) return;
    const chimeSet = [NOTE.A5, NOTE.C6, NOTE.D6, NOTE.E5 * 2];
    const count = 2 + Math.floor(Math.random() * 2);
    for (let i = 0; i < count; i++) {
      const f = chimeSet[(i + Math.floor(Math.random() * chimeSet.length)) % chimeSet.length];
      const t0 = time + i * (0.09 + Math.random() * 0.08);
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(clampFreq(f), t0);
      g.gain.setValueAtTime(vel * (1 - i * 0.18), t0);
      g.gain.exponentialRampToValueAtTime(0.0007, t0 + 0.95);
      osc.connect(g);
      g.connect(this.musicGain);
      osc.start(t0);
      osc.stop(t0 + 1.0);
    }
  }

  _playForestBirdsongChirp(time, vel = 0.055) {
    if (!this.ctx || !this.musicGain) return;
    const base = 1950 + Math.random() * 680;
    const syllables = [
      { dt: 0.0, f0: base, f1: base * 1.28, dur: 0.065 },
      { dt: 0.095, f0: base * 1.22, f1: base * 0.94, dur: 0.085 },
      { dt: 0.21, f0: base * 1.08, f1: base * 1.36, dur: 0.075 }
    ];
    for (const s of syllables) {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(clampFreq(s.f0), time + s.dt);
      osc.frequency.exponentialRampToValueAtTime(clampFreq(s.f1), time + s.dt + s.dur);
      g.gain.setValueAtTime(0.0008, time + s.dt);
      g.gain.linearRampToValueAtTime(vel, time + s.dt + 0.014);
      g.gain.exponentialRampToValueAtTime(0.0008, time + s.dt + s.dur);
      osc.connect(g);
      g.connect(this.musicGain);
      osc.start(time + s.dt);
      osc.stop(time + s.dt + s.dur + 0.02);
    }
  }

  _playBabblingBrookRipple(time, vel = 0.048) {
    if (!this.ctx || !this.musicGain) return;
    const drops = [0, 0.07, 0.16];
    for (let i = 0; i < drops.length; i++) {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      const f0 = 620 + ((i * 230 + Math.floor(Math.random() * 180)) % 560);
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f0, time + drops[i]);
      osc.frequency.exponentialRampToValueAtTime(f0 * 1.55, time + drops[i] + 0.048);
      g.gain.setValueAtTime(vel * 0.75, time + drops[i]);
      g.gain.exponentialRampToValueAtTime(0.0007, time + drops[i] + 0.055);
      osc.connect(g);
      g.connect(this.musicGain);
      osc.start(time + drops[i]);
      osc.stop(time + drops[i] + 0.065);
    }
  }

  _playHarborRiggingCreak(time, vel = 0.06) {
    if (!this.ctx || !this.musicGain) return;
    const pulses = [0, 0.055, 0.115, 0.18];
    for (let i = 0; i < pulses.length; i++) {
      const osc = this.ctx.createOscillator();
      const lp = this.ctx.createBiquadFilter();
      const g = this.ctx.createGain();
      osc.type = 'sawtooth';
      const f = 195 + i * 22 + (Math.random() - 0.5) * 14;
      osc.frequency.setValueAtTime(f, time + pulses[i]);
      osc.frequency.exponentialRampToValueAtTime(f * 0.84, time + pulses[i] + 0.045);
      lp.type = 'bandpass';
      lp.frequency.value = 540;
      lp.Q.value = 3.2;
      g.gain.setValueAtTime(vel, time + pulses[i]);
      g.gain.exponentialRampToValueAtTime(0.0008, time + pulses[i] + 0.05);
      osc.connect(lp);
      lp.connect(g);
      g.connect(this.musicGain);
      osc.start(time + pulses[i]);
      osc.stop(time + pulses[i] + 0.06);
    }
  }

  _playForgeBellowsBreath(time, vel = 0.085, outNode = null) {
    if (!this.ctx) return;
    const buf = this._getPinkNoiseBuffer();
    const dest = outNode || this.musicGain || this.sfxGain;
    if (!buf || !dest) return;

    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;

    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(240, time);
    bp.frequency.exponentialRampToValueAtTime(620, time + 0.26);
    bp.frequency.exponentialRampToValueAtTime(280, time + 0.58);
    bp.Q.value = 1.8;

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0008, time);
    g.gain.linearRampToValueAtTime(vel, time + 0.18);
    g.gain.exponentialRampToValueAtTime(0.0008, time + 0.62);

    src.connect(bp);
    bp.connect(g);
    g.connect(dest);
    src.start(time, Math.random() * Math.max(0.1, buf.duration - 0.7));
    src.stop(time + 0.65);
  }

  _playClockworkEscapementTick(time, highTick = true, vel = 0.05) {
    if (!this.ctx || !this.musicGain) return;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'triangle';
    const f0 = highTick ? 2480 : 1960;
    osc.frequency.setValueAtTime(f0, time);
    osc.frequency.exponentialRampToValueAtTime(f0 * 0.62, time + 0.022);
    g.gain.setValueAtTime(vel, time);
    g.gain.exponentialRampToValueAtTime(0.0007, time + 0.026);
    osc.connect(g);
    g.connect(this.musicGain);
    osc.start(time);
    osc.stop(time + 0.032);
  }

  _triggerRegionalCulturalAmbientAccent(t) {
    const themeId = this.activeRegionalThemeId || 'morningstar_royal_capital';
    if (themeId === 'chile_steppe_nomad' || themeId === 'greysail_free_caravanserai') {
      this._playBronzeCamelBell(t, themeId === 'chile_steppe_nomad' ? NOTE.G4 : NOTE.A4, 0.075);
    } else if (themeId === 'druidic_ancient_grove') {
      if (Math.random() < 0.6) this._playForestBirdsongChirp(t, 0.05);
      else this._playBabblingBrookRipple(t, 0.045);
    } else if (themeId === 'cloudpeak_astral_monastery') {
      this._playCliffWindChimes(t, 0.052);
    } else if (themeId === 'maritime_harbor_port' || themeId === 'blacksail_pirate_reef') {
      this._playHarborRiggingCreak(t, 0.055);
    } else if (themeId === 'copperanvil_dwarven_forge') {
      this._playForgeBellowsBreath(t, 0.08);
      this._playDistantForgeChime(t + 0.34, 0.85);
    } else if (themeId === 'mistfen_apothecary_marsh' || themeId === 'aincrad_labyrinth_dungeon') {
      this._playBabblingBrookRipple(t, 0.04);
    } else if (themeId === 'isekai_adventurers_guild_morning') {
      this._playHandFrameDrum(t, true, 0.055);
    } else if (themeId === 'subterranean_myconid_walking_shroom_waltz') {
      this._playCavernWaterdropHarmonic(t, NOTE.C6, 0.052);
    } else if (themeId === 'three_legged_ironpot_campfire_march') {
      this._playCampfireCracklePop(t);
    } else if (themeId === 'hoshino_nineteen_jewel_pocketwatch') {
      this._playClockworkEscapementTick(t, true, 0.048);
      this._playClockworkEscapementTick(t + 0.14, false, 0.042);
    } else if (themeId === 'demon_eclipse_and_dullahan_vespers') {
      this._playSanctumBell(NOTE.D3, t, 3.8, 0.075);
    }
  }

  // --- V18 New Synthesized Instruments (Piccolo, Pizzicato, Xylophone, Classical Oboe, Music-Box, Glass Armonica, Gothic Pipe Organ) ---

  _playPiccoloDanceNote(freq, time, dur = 0.26, vel = 0.115) {
    if (!this.ctx || !this.musicGain) return;
    const osc = this.ctx.createOscillator();
    const harmonic = this.ctx.createOscillator();
    osc.type = 'sine';
    harmonic.type = 'triangle';
    osc.frequency.setValueAtTime(clampFreq(freq), time);
    harmonic.frequency.setValueAtTime(clampFreq(freq * 2.0), time);
    const hg = this.ctx.createGain();
    hg.gain.value = 0.22;
    const env = this.ctx.createGain();
    env.gain.setValueAtTime(0.0008, time);
    env.gain.linearRampToValueAtTime(vel, time + 0.022);
    env.gain.exponentialRampToValueAtTime(0.0008, time + dur);
    osc.connect(env);
    harmonic.connect(hg);
    hg.connect(env);
    env.connect(this._getBgmScoreDestination());
    if (this.reverbPreDelay) {
      const send = this.ctx.createGain();
      send.gain.value = 0.34;
      env.connect(send);
      send.connect(this.reverbPreDelay);
    }
    osc.start(time);
    harmonic.start(time);
    osc.stop(time + dur + 0.03);
    harmonic.stop(time + dur + 0.03);
  }

  _playHandFrameDrum(time, withTambourineJingle = true, vel = 0.13) {
    if (!this.ctx || !this.musicGain) return;
    const body = this.ctx.createOscillator();
    const bg = this.ctx.createGain();
    body.type = 'sine';
    body.frequency.setValueAtTime(205, time);
    body.frequency.exponentialRampToValueAtTime(96, time + 0.095);
    bg.gain.setValueAtTime(vel, time);
    bg.gain.exponentialRampToValueAtTime(0.0008, time + 0.11);
    body.connect(bg);
    bg.connect(this._getBgmScoreDestination());
    body.start(time);
    body.stop(time + 0.12);

    if (withTambourineJingle && this._sharedWhiteNoiseBuffer) {
      const src = this.ctx.createBufferSource();
      src.buffer = this._sharedWhiteNoiseBuffer;
      const hp = this.ctx.createBiquadFilter();
      hp.type = 'bandpass';
      hp.frequency.value = 5200;
      hp.Q.value = 3.2;
      const jg = this.ctx.createGain();
      jg.gain.setValueAtTime(vel * 0.38, time);
      jg.gain.exponentialRampToValueAtTime(0.0007, time + 0.055);
      src.connect(hp);
      hp.connect(jg);
      jg.connect(this._getBgmScoreDestination());
      src.start(time, Math.random() * 0.8, 0.065);
    }
  }

  _playPizzicatoStrings(freq, time, dur = 0.34, vel = 0.145, isCello = false) {
    if (!this.ctx || !this.musicGain) return;
    const osc = this.ctx.createOscillator();
    const sub = this.ctx.createOscillator();
    osc.type = 'triangle';
    sub.type = 'sine';
    const f = clampFreq(freq);
    osc.frequency.setValueAtTime(f * 1.008, time);
    osc.frequency.exponentialRampToValueAtTime(f, time + 0.025);
    sub.frequency.setValueAtTime(f, time);

    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(isCello ? f * 4.2 : f * 5.2, time);
    lp.frequency.exponentialRampToValueAtTime(Math.max(110, f * 1.35), time + dur);
    lp.Q.value = 1.45;

    const env = this.ctx.createGain();
    env.gain.setValueAtTime(0.001, time);
    env.gain.linearRampToValueAtTime(vel, time + 0.006);
    env.gain.exponentialRampToValueAtTime(0.0008, time + dur);

    osc.connect(lp);
    sub.connect(lp);
    lp.connect(env);
    env.connect(this._getBgmScoreDestination());
    if (this.reverbPreDelay) {
      const send = this.ctx.createGain();
      send.gain.value = 0.42;
      env.connect(send);
      send.connect(this.reverbPreDelay);
    }
    osc.start(time);
    sub.start(time);
    osc.stop(time + dur + 0.03);
    sub.stop(time + dur + 0.03);
  }

  _playWoodXylophoneMallet(freq, time, dur = 0.32, vel = 0.12) {
    if (!this.ctx || !this.musicGain) return;
    const f0 = clampFreq(freq);
    const partials = [
      { ratio: 1.0, amp: 1.0, dec: dur },
      { ratio: 3.0, amp: 0.34, dec: dur * 0.38 },
      { ratio: 5.8, amp: 0.12, dec: dur * 0.16 }
    ];
    for (const p of partials) {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(clampFreq(f0 * p.ratio), time);
      g.gain.setValueAtTime(0.001, time);
      g.gain.linearRampToValueAtTime(vel * p.amp, time + 0.003);
      g.gain.exponentialRampToValueAtTime(0.0007, time + p.dec);
      osc.connect(g);
      g.connect(this._getBgmScoreDestination());
      if (this.reverbPreDelay && p.ratio === 1.0) {
        const send = this.ctx.createGain();
        send.gain.value = 0.46;
        g.connect(send);
        send.connect(this.reverbPreDelay);
      }
      osc.start(time);
      osc.stop(time + p.dec + 0.02);
    }
  }

  _playCavernWaterdropHarmonic(time, baseHz = 980, vel = 0.065, outNode = null) {
    if (!this.ctx) return;
    const dest = outNode || this.musicGain || this.sfxGain;
    if (!dest) return;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    const f0 = clampFreq(baseHz * (0.88 + Math.random() * 0.24));
    osc.frequency.setValueAtTime(f0 * 0.72, time);
    osc.frequency.exponentialRampToValueAtTime(f0 * 1.48, time + 0.058);
    g.gain.setValueAtTime(0.0008, time);
    g.gain.linearRampToValueAtTime(vel, time + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0007, time + 0.095);
    osc.connect(g);
    g.connect(dest);
    if (this.reverbPreDelay) {
      const send = this.ctx.createGain();
      send.gain.value = 0.75;
      g.connect(send);
      send.connect(this.reverbPreDelay);
    }
    osc.start(time);
    osc.stop(time + 0.11);
  }

  _playClassicalOboeNote(freq, time, dur = 1.25, vel = 0.115) {
    if (!this.ctx || !this.musicGain) return;
    const osc = this.ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(clampFreq(freq), time);

    const vib = this.ctx.createOscillator();
    const vibG = this.ctx.createGain();
    vib.type = 'sine';
    vib.frequency.value = 5.2;
    vibG.gain.setValueAtTime(0.0001, time);
    vibG.gain.linearRampToValueAtTime(freq * 0.0075, time + Math.min(0.35, dur * 0.45));
    vib.connect(vibG);
    vibG.connect(osc.frequency);

    // Double-reed nasal formant pair (~1150 Hz & ~2550 Hz)
    const f1 = this.ctx.createBiquadFilter();
    f1.type = 'bandpass';
    f1.frequency.value = 1180;
    f1.Q.value = 2.6;

    const f2 = this.ctx.createBiquadFilter();
    f2.type = 'bandpass';
    f2.frequency.value = 2520;
    f2.Q.value = 3.1;

    const env = this.ctx.createGain();
    env.gain.setValueAtTime(0.0008, time);
    env.gain.linearRampToValueAtTime(vel, time + 0.075);
    env.gain.setValueAtTime(vel * 0.86, Math.max(time + 0.09, time + dur - 0.16));
    env.gain.exponentialRampToValueAtTime(0.0008, time + dur);

    osc.connect(f1);
    osc.connect(f2);
    f1.connect(env);
    f2.connect(env);
    env.connect(this._getBgmScoreDestination());
    if (this.reverbPreDelay) {
      const send = this.ctx.createGain();
      send.gain.value = 0.56;
      env.connect(send);
      send.connect(this.reverbPreDelay);
    }
    osc.start(time);
    vib.start(time);
    osc.stop(time + dur + 0.04);
    vib.stop(time + dur + 0.04);
  }

  _playMusicBoxTine(freq, time, dur = 1.15, vel = 0.115) {
    if (!this.ctx || !this.musicGain) return;
    const f0 = clampFreq(freq);
    const tine = this.ctx.createOscillator();
    const overtone = this.ctx.createOscillator();
    tine.type = 'sine';
    overtone.type = 'triangle';
    tine.frequency.setValueAtTime(f0, time);
    overtone.frequency.setValueAtTime(clampFreq(f0 * 4.08), time);

    const gMain = this.ctx.createGain();
    gMain.gain.setValueAtTime(0.001, time);
    gMain.gain.linearRampToValueAtTime(vel, time + 0.0025);
    gMain.gain.exponentialRampToValueAtTime(0.0007, time + dur);

    const gOver = this.ctx.createGain();
    gOver.gain.setValueAtTime(vel * 0.28, time);
    gOver.gain.exponentialRampToValueAtTime(0.0007, time + 0.085);

    tine.connect(gMain);
    overtone.connect(gOver);
    gMain.connect(this._getBgmScoreDestination());
    gOver.connect(this._getBgmScoreDestination());
    if (this.reverbPreDelay) {
      const send = this.ctx.createGain();
      send.gain.value = 0.54;
      gMain.connect(send);
      send.connect(this.reverbPreDelay);
    }
    tine.start(time);
    overtone.start(time);
    tine.stop(time + dur + 0.03);
    overtone.stop(time + 0.1);
  }

  _playGlassArmonicaChord(freqs = [], time, dur = 2.6, vel = 0.075) {
    if (!this.ctx || !this.musicGain || !Array.isArray(freqs)) return;
    for (const f of freqs) {
      const oscA = this.ctx.createOscillator();
      const oscB = this.ctx.createOscillator();
      oscA.type = 'sine';
      oscB.type = 'sine';
      oscA.frequency.setValueAtTime(clampFreq(f), time);
      oscB.frequency.setValueAtTime(clampFreq(f * 2.002), time);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.0008, time);
      g.gain.linearRampToValueAtTime(vel, time + Math.min(0.55, dur * 0.35));
      g.gain.exponentialRampToValueAtTime(0.0008, time + dur);
      const g2 = this.ctx.createGain();
      g2.gain.value = 0.26;
      oscA.connect(g);
      oscB.connect(g2);
      g2.connect(g);
      g.connect(this._getBgmScoreDestination());
      if (this.reverbPreDelay) {
        const send = this.ctx.createGain();
        send.gain.value = 0.68;
        g.connect(send);
        send.connect(this.reverbPreDelay);
      }
      oscA.start(time);
      oscB.start(time);
      oscA.stop(time + dur + 0.05);
      oscB.stop(time + dur + 0.05);
    }
  }

  _playGothicPipeOrganChord(freqs = [], time, dur = 1.9, vel = 0.095) {
    if (!this.ctx || !this.musicGain || !Array.isArray(freqs)) return;
    const bus = this.ctx.createGain();
    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 2150;
    bus.gain.setValueAtTime(0.0008, time);
    bus.gain.linearRampToValueAtTime(vel, time + 0.09);
    bus.gain.setValueAtTime(vel * 0.9, Math.max(time + 0.12, time + dur - 0.2));
    bus.gain.exponentialRampToValueAtTime(0.0008, time + dur);
    lp.connect(bus);
    bus.connect(this._getBgmScoreDestination());
    if (this.reverbPreDelay) {
      const send = this.ctx.createGain();
      send.gain.value = 0.72;
      bus.connect(send);
      send.connect(this.reverbPreDelay);
    }

    // 16' Sub-Bourdon + 8' Principal + 4' Octave + 2-2/3' Quint ranks
    const ranks = [
      { mul: 0.5, amp: 0.52, type: 'sine' },
      { mul: 1.0, amp: 0.78, type: 'sawtooth' },
      { mul: 2.0, amp: 0.40, type: 'triangle' },
      { mul: 2.997, amp: 0.18, type: 'sine' }
    ];
    for (const baseHz of freqs) {
      for (const r of ranks) {
        const osc = this.ctx.createOscillator();
        const rg = this.ctx.createGain();
        osc.type = r.type;
        osc.frequency.setValueAtTime(clampFreq(baseHz * r.mul), time);
        rg.gain.value = r.amp / Math.max(1, freqs.length);
        osc.connect(rg);
        rg.connect(lp);
        osc.start(time);
        osc.stop(time + dur + 0.04);
      }
    }
  }

  _scheduleRegionalCulturalExploreStep(themeId, step, bar, t) {
    const cycleBar = bar % 4;
    switch (themeId) {
      case 'morningstar_royal_capital': {
        // Solemn D-Ionian / Lydian Royal Chamber Strings + Renaissance Lute + Noble Horn
        if (step === 0) {
          const roots = [NOTE.D2, NOTE.A2, NOTE.G2, NOTE.A2];
          const thirds = [NOTE.Fs3, NOTE.Cs4, NOTE.B3, NOTE.E3];
          this._playBowedStrings(roots[cycleBar], t, 2.9, 0.115, 'legato');
          this._playBowedStrings(thirds[cycleBar], t + 0.05, 2.7, 0.075, 'legato');
        }
        const royalLute = [
          [NOTE.D3, null, NOTE.A3, NOTE.D4, NOTE.Fs4, null, NOTE.A4, NOTE.Fs4, NOTE.E4, null, NOTE.D4, NOTE.A3, NOTE.B3, null, NOTE.A3, null],
          [NOTE.A2, null, NOTE.E3, NOTE.A3, NOTE.Cs4, null, NOTE.E4, NOTE.A4, NOTE.Gs4 || NOTE.Ab4, null, NOTE.Fs4, NOTE.E4, NOTE.D4, null, NOTE.Cs4, null],
          [NOTE.G2, null, NOTE.D3, NOTE.G3, NOTE.B3, null, NOTE.D4, NOTE.G4, NOTE.Fs4, null, NOTE.E4, NOTE.D4, NOTE.B3, null, NOTE.A3, null],
          [NOTE.A2, null, NOTE.E3, NOTE.A3, NOTE.D4, null, NOTE.Cs4, NOTE.A3, NOTE.E4, null, NOTE.Fs4, null, NOTE.D4, null, null, null]
        ];
        const ln = royalLute[cycleBar][step];
        if (ln) this._playPluckedString(ln, t, 1.55, step % 8 === 0 ? 0.165 : 0.125, 'lute');
        if (cycleBar === 0 && step === 4) this._playWindPhraseNote(NOTE.A4, t, 1.25, 0.115, 'horn');
        if (cycleBar === 2 && step === 8) this._playWindPhraseNote(NOTE.Fs4, t, 1.35, 0.11, 'horn');
        break;
      }

      case 'chile_steppe_nomad': {
        // Pentatonic Morin Khuur Horsehead-Fiddle Long-Song + Khoomei Drone + Bronze Camel Bell
        if (step === 0 && cycleBar % 2 === 0) {
          this._playBowedStrings(NOTE.G2, t, 3.4, 0.11, 'legato');
          this._playBowedStrings(NOTE.D3, t + 0.04, 3.3, 0.08, 'legato');
        }
        if (step === 0 || step === 8) {
          if (cycleBar % 2 === 1 && step === 8) {
            this._playBronzeCamelBell(t, NOTE.G4, 0.082);
          }
        }
        const morinPhrases = [
          { 0: [NOTE.D4, 1.45, 0.92], 6: [NOTE.E4, 0.85, 0.96], 10: [NOTE.G4, 1.65, 0.93] },
          { 0: [NOTE.A4, 1.55, 0.94], 6: [NOTE.B4, 0.85, 0.97], 10: [NOTE.G4, 1.5, 1.06] },
          { 0: [NOTE.E4, 1.35, 0.93], 6: [NOTE.G4, 0.95, 0.95], 10: [NOTE.D5, 1.75, 0.91] },
          { 0: [NOTE.B4, 1.25, 1.05], 6: [NOTE.A4, 1.15, 1.04], 10: [NOTE.G4, 1.8, 0.95] }
        ];
        const hit = morinPhrases[cycleBar][step];
        if (hit) {
          this._playMorinKhuurLongSong(hit[0], t, hit[1], 0.145, hit[2]);
        }
        break;
      }

      case 'druidic_ancient_grove': {
        // Celtic Ancient Harp + Babbling Brook + Forest Flute & Songbirds
        const groveHarp = [
          [NOTE.G3, null, NOTE.D4, NOTE.G4, NOTE.A4, null, NOTE.B4, null, NOTE.D5, null, NOTE.B4, NOTE.A4, NOTE.G4, null, NOTE.D4, null],
          [NOTE.E3, null, NOTE.B3, NOTE.E4, NOTE.Fs4, null, NOTE.G4, null, NOTE.B4, null, NOTE.A4, NOTE.G4, NOTE.Fs4, null, NOTE.E4, null],
          [NOTE.C3, null, NOTE.G3, NOTE.C4, NOTE.D4, null, NOTE.E4, null, NOTE.Fs4, null, NOTE.G4, null, NOTE.E4, null, NOTE.C4, null],
          [NOTE.D3, null, NOTE.A3, NOTE.D4, NOTE.Fs4, null, NOTE.A4, null, NOTE.G4, null, NOTE.Fs4, null, NOTE.D4, null, null, null]
        ];
        const hn = groveHarp[cycleBar][step];
        if (hn) this._playPluckedString(hn, t, 2.15, step === 0 ? 0.16 : 0.12, 'harp');
        if (cycleBar === 1 && step === 4) this._playWindPhraseNote(NOTE.B4, t, 1.35, 0.095, 'flute');
        if (cycleBar === 3 && step === 10) this._playBabblingBrookRipple(t, 0.042);
        break;
      }

      case 'cloudpeak_astral_monastery': {
        // Ethereal Bronze Singing-Bowl & Cliff Wind-Bells
        if (step === 0) {
          const bowls = [NOTE.D4, NOTE.A4, NOTE.G4, NOTE.E4];
          this._playAstralBronzeSingingBowl(bowls[cycleBar], t, 4.5, 0.105);
        }
        if (step === 8 && cycleBar % 2 === 0) {
          this._playPluckedString(cycleBar === 0 ? NOTE.A4 : NOTE.D5, t, 2.6, 0.11, 'harp');
        }
        if (step === 12 && cycleBar === 1) {
          this._playCliffWindChimes(t, 0.048);
        }
        break;
      }

      case 'maritime_harbor_port': {
        // Quayside Mixolydian Lute Shanty + Flute + Rigging Creak
        if (step === 0 || step === 8) {
          const bass = cycleBar === 2 ? NOTE.C3 : cycleBar === 3 ? NOTE.D3 : NOTE.G2;
          this._playBowedStrings(bass, t, 1.4, 0.095, 'legato');
        }
        const shanty = [
          [NOTE.G3, null, NOTE.D4, NOTE.G4, null, NOTE.A4, NOTE.B4, null, NOTE.G4, null, NOTE.F4, NOTE.E4, NOTE.D4, null, NOTE.B3, null],
          [NOTE.C3, null, NOTE.G3, NOTE.C4, null, NOTE.D4, NOTE.E4, null, NOTE.G4, null, NOTE.E4, NOTE.D4, NOTE.C4, null, NOTE.G3, null],
          [NOTE.G3, null, NOTE.B3, NOTE.D4, null, NOTE.G4, NOTE.A4, null, NOTE.B4, null, NOTE.A4, NOTE.G4, NOTE.E4, null, NOTE.D4, null],
          [NOTE.D3, null, NOTE.A3, NOTE.D4, null, NOTE.F4, NOTE.E4, null, NOTE.D4, null, NOTE.C4, null, NOTE.B3, null, NOTE.A3, null]
        ];
        const sn = shanty[cycleBar][step];
        if (sn) this._playPluckedString(sn, t, 1.3, 0.135, 'lute');
        if (cycleBar === 1 && step === 2) this._playWindPhraseNote(NOTE.G4, t, 1.0, 0.1, 'flute');
        break;
      }

      case 'copperanvil_dwarven_forge': {
        // Dwarven Forge Deep War-Drums + Bellows + Hammer-on-Anvil Clangs + Low Brass
        if (step === 0 || step === 8) {
          this._playWarDrum('timpani', t, step === 0 ? 0.22 : 0.17, cycleBar === 2 ? NOTE.G2 : NOTE.D2);
        }
        if (step === 4 && cycleBar % 2 === 0) {
          this._playDistantForgeChime(t, 0.92);
        }
        if (step === 12 && cycleBar === 1) {
          this._playForgeBellowsBreath(t, 0.085);
        }
        if (step === 0 && cycleBar % 2 === 0) {
          this._playWindPhraseNote(cycleBar === 0 ? NOTE.D3 : NOTE.A3, t, 1.5, 0.125, 'horn');
        }
        const forgeOstinato = [NOTE.D3, null, NOTE.A2, null, NOTE.D3, null, NOTE.F3, null, NOTE.G3, null, NOTE.F3, null, NOTE.E3, null, NOTE.A2, null];
        if (forgeOstinato[step]) {
          this._playPluckedString(forgeOstinato[step], t, 1.1, 0.13, 'lute');
        }
        break;
      }

      case 'greysail_free_caravanserai': {
        // Silk-Road Oud/Lute + Frame Drum + Bronze Camel Bell
        if (step === 0 || step === 6 || step === 12) {
          this._playWarDrum('rim', t, step === 0 ? 0.16 : 0.11);
        }
        if (step === 8 && cycleBar === 2) {
          this._playBronzeCamelBell(t, NOTE.A4, 0.075);
        }
        const oudLine = [NOTE.D3, NOTE.A3, null, NOTE.Eb4, NOTE.Fs4, null, NOTE.G4, NOTE.Fs4, NOTE.Eb4, null, NOTE.D4, NOTE.C4, NOTE.A3, null, NOTE.G3, null];
        if (oudLine[step]) {
          this._playPluckedString(oudLine[step], t, 1.15, 0.135, 'lute');
        }
        break;
      }

      case 'mistfen_apothecary_marsh': {
        if (step === 0) {
          this._playBowedStrings(cycleBar % 2 === 0 ? NOTE.F2 : NOTE.C3, t, 3.0, 0.085, 'legato');
        }
        const marshHarp = [NOTE.F3, null, null, NOTE.C4, null, NOTE.G4, null, null, NOTE.A4, null, NOTE.B4, null, NOTE.G4, null, null, null];
        if (marshHarp[step]) this._playPluckedString(marshHarp[step], t, 2.0, 0.12, 'harp');
        if (step === 6 && cycleBar === 1) this._playWindPhraseNote(NOTE.A4, t, 1.4, 0.085, 'flute');
        break;
      }

      case 'mithril_clockwork_expedition': {
        if (step % 4 === 0) {
          this._playClockworkEscapementTick(t, step % 8 === 0, 0.048);
        }
        const clockArp = [NOTE.D4, NOTE.A3, NOTE.F4, NOTE.D4, NOTE.E4, NOTE.A3, NOTE.G4, NOTE.E4, NOTE.F4, NOTE.D4, NOTE.A4, NOTE.F4, NOTE.E4, NOTE.C4, NOTE.D4, null];
        if (clockArp[step]) {
          this._playPluckedString(clockArp[step], t, 0.85, 0.115, 'harpsichord');
        }
        break;
      }

      case 'emeraldbough_sylvan_court':
      case 'ironthorn_frostgate_keep': {
        const isNorth = themeId === 'ironthorn_frostgate_keep';
        if (step === 0) {
          this._playBowedStrings(isNorth ? NOTE.A1 : NOTE.E2, t, 3.1, 0.11, 'legato');
          this._playBowedStrings(isNorth ? NOTE.E2 : NOTE.B2, t + 0.05, 2.9, 0.08, 'legato');
        }
        if (step === 4 && cycleBar % 2 === 0) {
          this._playWindPhraseNote(
            isNorth ? NOTE.E4 : NOTE.B4,
            t,
            1.5,
            0.115,
            isNorth ? 'horn' : 'flute'
          );
        }
        const arp = isNorth
          ? [NOTE.A2, null, NOTE.E3, null, NOTE.A3, null, NOTE.C4, null, NOTE.B3, null, NOTE.A3, null, NOTE.G3, null, NOTE.E3, null]
          : [NOTE.E3, null, NOTE.B3, NOTE.E4, NOTE.Fs4, null, NOTE.G4, NOTE.B4, NOTE.A4, null, NOTE.G4, NOTE.Fs4, NOTE.E4, null, NOTE.B3, null];
        if (arp[step]) this._playPluckedString(arp[step], t, 1.6, 0.125, isNorth ? 'lute' : 'harp');
        break;
      }

      case 'cinder_abyss_cult':
      case 'redfang_orc_wastes':
      case 'sunken_bell_mire':
      case 'frostbone_troll_glacier':
      case 'blacksail_pirate_reef': {
        // 5 Hostile Dark Domains oppressive contrabass/cello & faction percussion/knell
        if (step === 0) {
          const darkRoot =
            themeId === 'cinder_abyss_cult'
              ? NOTE.D2
              : themeId === 'redfang_orc_wastes'
                ? NOTE.D2
                : themeId === 'sunken_bell_mire'
                  ? NOTE.C2
                  : themeId === 'frostbone_troll_glacier'
                    ? NOTE.A1
                    : NOTE.E2;
          const dissonance =
            themeId === 'cinder_abyss_cult'
              ? NOTE.Eb2
              : themeId === 'redfang_orc_wastes'
                ? NOTE.Ab3 * 0.5
                : themeId === 'sunken_bell_mire'
                  ? NOTE.Fs3 * 0.5
                  : NOTE.Bb1;
          this._playBowedStrings(darkRoot, t, 2.8, 0.135, 'legato');
          if (cycleBar % 2 === 1) {
            this._playBowedStrings(dissonance, t + 0.12, 2.2, 0.085, 'legato');
          }
        }
        if (themeId === 'redfang_orc_wastes' && (step === 0 || step === 4 || step === 10 || step === 12)) {
          this._playWarDrum('timpani', t, step === 0 ? 0.25 : 0.18, NOTE.D2);
        } else if (themeId === 'sunken_bell_mire' && step === 0 && cycleBar % 2 === 0) {
          this._playSanctumBell(NOTE.C4, t, 4.2, 0.11);
        } else if (themeId === 'cinder_abyss_cult' && (step === 2 || step === 10)) {
          this._playBowedStrings(step === 2 ? NOTE.Eb4 * 0.5 : NOTE.Fs3, t, 0.35, 0.11, 'staccato');
        } else if (themeId === 'frostbone_troll_glacier' && step === 8 && cycleBar % 2 === 0) {
          this._playWindPhraseNote(NOTE.A2, t, 1.6, 0.12, 'horn');
        } else if (themeId === 'blacksail_pirate_reef' && (step === 0 || step === 8)) {
          this._playBowedStrings(step === 0 ? NOTE.E2 : NOTE.F2, t, 0.45, 0.12, 'staccato');
        }
        break;
      }

      case 'aincrad_labyrinth_dungeon': {
        this._scheduleSanctumStep(step, bar, t);
        if (step === 12 && cycleBar % 2 === 1) {
          this._playClockworkEscapementTick(t, false, 0.04);
        }
        break;
      }

      case 'tactical_combat': {
        this._scheduleCombat54Step(step % 10, bar, t);
        break;
      }

      case 'isekai_adventurers_guild_morning': {
        // 19) 《冒险者公会晨曲：青铜铭牌与麦酒杯》 — Lively G-Ionian Lute, Piccolo & Frame-Tambourine
        if (step === 0 || step === 4 || step === 8 || step === 12) {
          this._playHandFrameDrum(t, step === 4 || step === 12, step === 0 ? 0.145 : 0.105);
        }
        const guildLute = [
          [NOTE.G3, NOTE.D4, NOTE.G4, NOTE.B4, NOTE.A4, NOTE.D4, NOTE.G4, null, NOTE.C3, NOTE.G3, NOTE.C4, NOTE.E4, NOTE.D4, NOTE.B3, NOTE.G3, null],
          [NOTE.G3, NOTE.B3, NOTE.D4, NOTE.G4, NOTE.Fs4, NOTE.D4, NOTE.A4, null, NOTE.D3, NOTE.A3, NOTE.D4, NOTE.Fs4, NOTE.G4, NOTE.A4, NOTE.B4, null],
          [NOTE.E3, NOTE.B3, NOTE.E4, NOTE.G4, NOTE.Fs4, NOTE.E4, NOTE.D4, null, NOTE.C3, NOTE.G3, NOTE.C4, NOTE.E4, NOTE.G4, NOTE.Fs4, NOTE.E4, null],
          [NOTE.D3, NOTE.A3, NOTE.D4, NOTE.Fs4, NOTE.A4, NOTE.G4, NOTE.Fs4, NOTE.E4, NOTE.G3, NOTE.D4, NOTE.B4, NOTE.A4, NOTE.G4, null, null, null]
        ];
        const gl = guildLute[cycleBar][step];
        if (gl) this._playPluckedString(gl, t, 1.05, step % 8 === 0 ? 0.165 : 0.125, 'lute');
        const piccoloLead = [
          { 2: NOTE.D5, 4: NOTE.E5, 6: NOTE.G5, 10: NOTE.E5, 12: NOTE.D5 },
          { 0: NOTE.B5, 2: NOTE.A5, 4: NOTE.G5, 8: NOTE.Fs5, 12: NOTE.A5 },
          { 2: NOTE.G5, 4: NOTE.A5, 6: NOTE.B5, 10: NOTE.G5, 12: NOTE.E5 },
          { 0: NOTE.Fs5, 2: NOTE.G5, 4: NOTE.A5, 8: NOTE.G5 }
        ];
        if (piccoloLead[cycleBar][step]) {
          this._playPiccoloDanceNote(piccoloLead[cycleBar][step], t, 0.36, 0.115);
        }
        break;
      }

      case 'subterranean_myconid_walking_shroom_waltz': {
        // 20) 《地下巨蕈溪谷：走路菇的圆舞曲》 — Playful 3/4 (12-step) Pizzicato, Xylophone & Waterdrop Harmonics
        const wStep = step % 12;
        if (wStep === 0) {
          const bassRoots = [NOTE.F2, NOTE.C3, NOTE.G2, NOTE.C3];
          this._playPizzicatoStrings(bassRoots[cycleBar], t, 0.46, 0.16, true);
        } else if (wStep === 4 || wStep === 8) {
          const chordChucks = [NOTE.A3, NOTE.G3, NOTE.B3, NOTE.E4];
          this._playPizzicatoStrings(chordChucks[cycleBar], t, 0.24, 0.115, false);
        }
        const xyloWaltz = [
          [NOTE.C5, null, NOTE.A4, null, NOTE.F4, null, NOTE.G4, null, NOTE.A4, null, NOTE.C5, null],
          [NOTE.D5, null, NOTE.C5, null, NOTE.B4, null, NOTE.G4, null, NOTE.A4, null, null, null],
          [NOTE.B4, null, NOTE.D5, null, NOTE.G5, null, NOTE.E5, null, NOTE.C5, null, NOTE.A4, null],
          [NOTE.G4, null, NOTE.A4, null, NOTE.B4, null, NOTE.F4, null, null, null, null, null]
        ];
        if (xyloWaltz[cycleBar][wStep]) {
          this._playWoodXylophoneMallet(xyloWaltz[cycleBar][wStep], t, 0.34, 0.12);
        }
        if (wStep === 10 && cycleBar % 2 === 1) {
          this._playCavernWaterdropHarmonic(t, cycleBar === 1 ? NOTE.C6 : NOTE.A5, 0.058);
        }
        break;
      }

      case 'three_legged_ironpot_campfire_march': {
        // 21) 《三脚黑铁锅的欢歌：迷宫篝火料理进行曲》 — Warm Cello Pizzicato Walking Bass & Pastoral Flute
        const celloWalk = [
          [NOTE.D2, null, null, null, NOTE.A2, null, null, null, NOTE.B2, null, null, null, NOTE.A2, null, null, null],
          [NOTE.G2, null, null, null, NOTE.D3, null, null, null, NOTE.A2, null, null, null, NOTE.D2, null, null, null],
          [NOTE.G2, null, null, null, NOTE.B2, null, null, null, NOTE.D3, null, null, null, NOTE.A2, null, null, null],
          [NOTE.E2, null, null, null, NOTE.A2, null, null, null, NOTE.D3, null, null, null, NOTE.D2, null, null, null]
        ];
        if (celloWalk[cycleBar][step]) {
          this._playPizzicatoStrings(celloWalk[cycleBar][step], t, 0.48, 0.165, true);
        }
        if (step === 2 || step === 6 || step === 10 || step === 14) {
          this._playPluckedString(step % 8 === 2 ? NOTE.Fs4 : NOTE.A4, t, 0.85, 0.105, 'lute');
        }
        const fluteMelody = [
          { 0: [NOTE.Fs4, 0.55], 4: [NOTE.A4, 0.55], 8: [NOTE.B4, 0.58], 12: [NOTE.A4, 0.55] },
          { 0: [NOTE.B4, 0.55], 4: [NOTE.D5, 0.72], 10: [NOTE.A4, 0.85] },
          { 0: [NOTE.B4, 0.52], 4: [NOTE.A4, 0.52], 8: [NOTE.Fs4, 0.55], 12: [NOTE.E4, 0.55] },
          { 0: [NOTE.Fs4, 0.55], 4: [NOTE.E4, 0.55], 8: [NOTE.D4, 1.05] }
        ];
        const fh = fluteMelody[cycleBar][step];
        if (fh) {
          this._playWindPhraseNote(fh[0], t, fh[1], 0.125, 'flute');
        }
        break;
      }

      case 'sunken_golden_country_pastorale': {
        // 22) 《沉没黄金乡的牧歌：不落魔导日轮》 — Ethereal Concert Harp & Classical Pastoral Oboe
        const goldenHarp = [
          [NOTE.Bb3, null, NOTE.F4, NOTE.Bb4, NOTE.D5, null, NOTE.C5, null, NOTE.Bb4, null, NOTE.F4, null, NOTE.D4, null, null, null],
          [NOTE.Eb3 || NOTE.Eb2 * 2, null, NOTE.Bb3, NOTE.F4, NOTE.G4, null, NOTE.A4, null, NOTE.Bb4, null, NOTE.G4, null, NOTE.F4, null, null, null],
          [NOTE.F3, null, NOTE.C4, NOTE.F4, NOTE.A4, null, NOTE.C5, null, NOTE.Bb4, null, NOTE.A4, null, NOTE.F4, null, null, null],
          [NOTE.Bb2 || NOTE.Bb1 * 2, null, NOTE.F3, NOTE.Bb3, NOTE.D4, null, NOTE.F4, null, NOTE.Bb4, null, null, null, null, null, null, null]
        ];
        if (goldenHarp[cycleBar][step]) {
          this._playPluckedString(goldenHarp[cycleBar][step], t, 2.3, step === 0 ? 0.155 : 0.12, 'harp');
        }
        const oboeCantabile = [
          { 4: [NOTE.D5, 1.45], 12: [NOTE.C5, 0.95] },
          { 2: [NOTE.Bb4, 1.25], 10: [NOTE.A4, 1.25] },
          { 4: [NOTE.C5, 1.35], 12: [NOTE.D5, 0.95] },
          { 2: [NOTE.F4, 1.85] }
        ];
        const ob = oboeCantabile[cycleBar][step];
        if (ob) {
          this._playClassicalOboeNote(ob[0], t, ob[1], 0.115);
        }
        break;
      }

      case 'hoshino_nineteen_jewel_pocketwatch': {
        // 23) 《星野的十九石怀表：三百年六芒星轨》 — 19-Jewel Pocketwatch Escapement, Music-Box & Glass Armonica
        if (step % 2 === 0) {
          this._playClockworkEscapementTick(t, step % 4 === 0, 0.044);
        }
        if (step === 0) {
          const glassChords = [
            [NOTE.A4, NOTE.C5, NOTE.E5],
            [NOTE.F4, NOTE.A4, NOTE.C5],
            [NOTE.D4, NOTE.Fs4, NOTE.A4],
            [NOTE.E4, NOTE.B4, NOTE.E5]
          ];
          this._playGlassArmonicaChord(glassChords[cycleBar], t, 2.5, 0.062);
        }
        const musicBoxMelody = [
          [NOTE.E5, null, NOTE.A5, null, NOTE.B5, null, NOTE.C6, null, NOTE.B5, null, NOTE.A5, null, NOTE.E5, null, null, null],
          [NOTE.F5, null, NOTE.A5, null, NOTE.C6, null, NOTE.E6, null, NOTE.D6, null, NOTE.C6, null, NOTE.A5, null, null, null],
          [NOTE.Fs5, null, NOTE.A5, null, NOTE.D6, null, NOTE.A5, null, NOTE.Fs5, null, NOTE.E5, null, NOTE.D5, null, null, null],
          [NOTE.E5, null, NOTE.Ab5, null, NOTE.B5, null, NOTE.E6, null, null, null, NOTE.B5, null, NOTE.A5, null, null, null]
        ];
        if (musicBoxMelody[cycleBar][step]) {
          this._playMusicBoxTine(musicBoxMelody[cycleBar][step], t, 1.25, 0.118);
        }
        break;
      }

      case 'demon_eclipse_and_dullahan_vespers': {
        // 24) 《魔王蚀日与无头骑士的晚钟》 — Gothic Pipe Organ, Vespers Funeral Bell & Urgent Spiccato Strings
        if (step === 0) {
          const organChords = [
            [NOTE.D2, NOTE.D3, NOTE.F3, NOTE.A3],
            [NOTE.Bb1, NOTE.D3, NOTE.F3, NOTE.Bb3],
            [NOTE.G2, NOTE.Bb3 * 0.5, NOTE.D3, NOTE.G3],
            [NOTE.A1, NOTE.Cs4 * 0.5, NOTE.E3, NOTE.A3]
          ];
          this._playGothicPipeOrganChord(organChords[cycleBar], t, 2.1, 0.105);
          if (cycleBar % 2 === 0) {
            this._playSanctumBell(cycleBar === 0 ? NOTE.D4 : NOTE.A3, t, 3.9, 0.115);
          }
        }
        const urgentOstinato = [
          NOTE.D3, NOTE.D3, NOTE.F3, NOTE.D3, NOTE.A3, NOTE.D3, NOTE.Bb3, NOTE.A3,
          NOTE.D3, NOTE.D3, NOTE.G3, NOTE.F3, NOTE.E3, NOTE.D3, NOTE.Cs4 * 0.5, NOTE.A2
        ];
        if (urgentOstinato[step]) {
          this._playBowedStrings(urgentOstinato[step], t, 0.21, step % 4 === 0 ? 0.145 : 0.105, 'staccato');
        }
        break;
      }

      default: {
        this._scheduleExploreStep(step, bar, t);
        break;
      }
    }
  }

  /**
   * Differentiated Physical Surface-Material Footstep Synthesis:
   * - flagstone_polychrome : Crisp青石拼花街面 heel click + stone slab knock
   * - crushed_gravel       : Multi-grain碎砾沙沙 shifting grit crunch
   * - timber_boardwalk     : Hollow木栈桥咚咚 oak plank double-mode thud
   * - muddy_rut            : Viscous泥泞车辙 wet suction bubble & slurp
   * - snowpack             : Crystalline雪地踩踏 dry snow compression crunch
   */
  playSurfaceFootstep(surfaceType = null, options = {}) {
    const profile = resolveSurfaceFoleyProfile(surfaceType || this._inferActiveSurfaceMaterial());
    const isClimbing = Boolean(options?.isClimbing);
    const report = {
      surfaceId: profile.id,
      surfaceNameZh: profile.nameZh,
      isClimbing,
      synthesized: false
    };
    this._lastFootstepReport = report;

    if (!this._isSfxReady()) return report;
    const now = this.ctx.currentTime;
    if (!options?.ignoreCooldown && now < this._stepCooldown) return report;
    this._stepCooldown = now + (isClimbing ? 0.24 : 0.19);

    const volMul = clamp01(Number(options?.volume ?? 1.0)) || 1.0;

    if (profile.id === 'flagstone_polychrome') {
      // Crisp stone heel click + dense slate body
      this._tone(
        profile.slabBodyHz * (0.96 + Math.random() * 0.08),
        profile.slabEndHz,
        0.058,
        'triangle',
        0.13 * volMul,
        0,
        false
      );
      this._tone(
        profile.heelClickHz * (0.95 + Math.random() * 0.1),
        profile.heelClickHz * 0.62,
        0.024,
        'sine',
        0.085 * volMul,
        0.002,
        true
      );
      this._shapedNoise({
        dur: 0.032,
        filterType: 'bandpass',
        fStart: profile.noiseBandHz,
        fEnd: profile.noiseBandHz * 0.72,
        q: profile.noiseQ,
        vol: 0.095 * volMul,
        attack: 0.001,
        white: true,
        sendReverb: true
      });
    } else if (profile.id === 'crushed_gravel') {
      // Multi-grain gravel grit bursts
      this._tone(168, 72, 0.062, 'sine', 0.105 * volMul, 0, false);
      const grains = [0.0, 0.022, 0.046];
      for (let i = 0; i < grains.length; i++) {
        this._shapedNoise({
          dur: 0.038,
          filterType: 'bandpass',
          fStart: 2400 + i * 520,
          fEnd: 1850 + i * 310,
          q: 1.7,
          vol: (0.11 - i * 0.022) * volMul,
          attack: 0.002,
          delay: grains[i],
          white: true
        });
      }
    } else if (profile.id === 'timber_boardwalk') {
      // Hollow wooden plank 'dong-dong' cavity resonance + subtle board creak
      this._tone(148, 76, 0.088, 'triangle', 0.16 * volMul, 0, true);
      this._tone(292, 184, 0.064, 'sine', 0.105 * volMul, 0.004, false);
      this._shapedNoise({
        dur: 0.044,
        filterType: 'bandpass',
        fStart: 760,
        fEnd: 520,
        q: 3.0,
        vol: 0.075 * volMul,
        attack: 0.002,
        white: false
      });
    } else if (profile.id === 'muddy_rut') {
      // Wet mud suction thud + upward bubble squelch
      this._tone(112, 48, 0.085, 'sine', 0.125 * volMul, 0, false);
      this._tone(215, 510, 0.056, 'sine', 0.085 * volMul, 0.024, false);
      this._shapedNoise({
        dur: 0.095,
        filterType: 'bandpass',
        fStart: 880,
        fEnd: 410,
        q: 2.5,
        vol: 0.105 * volMul,
        attack: 0.008,
        delay: 0.01,
        white: false
      });
    } else if (profile.id === 'damp_mossy_flagstone') {
      // Wet subterranean mossy slate slap + thin water-film splash + cavern reflection drip tail
      this._tone(246, 114, 0.072, 'triangle', 0.135 * volMul, 0, true);
      this._tone(1380, 880, 0.028, 'sine', 0.078 * volMul, 0.002, true);
      this._shapedNoise({
        dur: 0.048,
        filterType: 'bandpass',
        fStart: 2850,
        fEnd: 1720,
        q: 2.9,
        vol: 0.092 * volMul,
        attack: 0.002,
        white: true,
        sendReverb: true
      });
    } else if (profile.id === 'mycelium_moss_turf') {
      // Spongy bioluminescent fungal carpet thud + fine spore-moss cushion rustle
      this._tone(134, 58, 0.094, 'sine', 0.125 * volMul, 0, true);
      this._tone(420, 265, 0.055, 'triangle', 0.068 * volMul, 0.012, false);
      this._shapedNoise({
        dur: 0.082,
        filterType: 'bandpass',
        fStart: 1460,
        fEnd: 920,
        q: 2.1,
        vol: 0.088 * volMul,
        attack: 0.01,
        white: false,
        sendReverb: true
      });
    } else {
      // Snowpack crystalline compression crunch
      this._tone(124, 52, 0.082, 'sine', 0.11 * volMul, 0, false);
      this._shapedNoise({
        dur: 0.098,
        filterType: 'bandpass',
        fStart: 1880,
        fEnd: 1180,
        q: 1.95,
        vol: 0.115 * volMul,
        attack: 0.014,
        white: true
      });
    }

    report.synthesized = true;
    return report;
  }

  /**
   * Bactrian Pack Camel heavy cushioned footpad + deep resonant bronze camel bell Foley.
   */
  playCamelStepAndBellFoley(options = {}) {
    const surfaceProfile = resolveSurfaceFoleyProfile(
      options?.surfaceMaterial || this._inferActiveSurfaceMaterial()
    );
    const report = {
      mountId: 'bactrian_pack_camel',
      surfaceId: surfaceProfile.id,
      bellPitchHz: Number(options?.bellPitchHz || 392.0),
      synthesized: false
    };
    if (!this._isSfxReady()) return report;

    const now = this.ctx.currentTime;
    if (!options?.ignoreCooldown && now < this._camelBellCooldown) return report;
    this._camelBellCooldown = now + 0.34;

    const vol = clamp01(Number(options?.volume ?? 0.85)) || 0.85;
    // Cushioned two-toed camel pad low thud + surface grit
    this._tone(88, 36, 0.095, 'sine', 0.15 * vol, 0, false);
    this._shapedNoise({
      dur: 0.065,
      filterType: 'bandpass',
      fStart: surfaceProfile.noiseBandHz * 0.78,
      fEnd: surfaceProfile.noiseBandHz * 0.56,
      q: 1.8,
      vol: 0.075 * vol,
      attack: 0.006,
      white: surfaceProfile.id !== 'muddy_rut'
    });

    // Deep bronze camel bell swing on alternate/weighted strides
    this._playBronzeCamelBell(
      now + 0.025,
      report.bellPitchHz,
      0.095 * vol,
      this.sfxGain || this.masterGain
    );
    report.synthesized = true;
    return report;
  }

  /**
   * Creates a 3D distance-attenuated + air-absorption lowpass + stereo-panned WebAudio bus.
   */
  _createSpatial3DOutputBus(sourcePos = {}, options = {}) {
    const spatial = computeSpatial3DAttenuationAndPan(
      sourcePos,
      options?.listenerPos || this.listenerPos,
      options
    );
    if (!this._isSfxReady() || !spatial.audible) {
      return { bus: null, spatial };
    }

    const outTarget = this.sfxGain || this.masterGain;
    const distGain = this.ctx.createGain();
    distGain.gain.value = spatial.gain;

    const airFilter = this.ctx.createBiquadFilter();
    airFilter.type = 'lowpass';
    airFilter.frequency.value = spatial.airAbsorptionHz;

    distGain.connect(airFilter);

    if (typeof this.ctx.createStereoPanner === 'function') {
      const panner = this.ctx.createStereoPanner();
      panner.pan.value = spatial.pan;
      airFilter.connect(panner);
      panner.connect(outTarget);
    } else {
      airFilter.connect(outTarget);
    }

    return { bus: distGain, spatial };
  }

  /**
   * 3D Spatial Distance-Attenuated Blacksmith Anvil + Bellows + Quench SFX.
   */
  playSpatialBlacksmithFoley(sourcePos = { x: 0, y: 6, z: 0 }, options = {}) {
    const { bus, spatial } = this._createSpatial3DOutputBus(sourcePos, {
      refDistance: 7,
      maxDistance: 92,
      ...options
    });
    this._spatialEventCounter += 1;
    const report = {
      category: 'blacksmith',
      ...spatial,
      synthesized: false
    };
    this._lastSpatialSfxReport = report;
    if (!bus) return report;

    const prevSfxGain = this.sfxGain;
    try {
      this.sfxGain = bus;
      this._synthSingleAnvilHammerBlow(0, 0.95, Number(options?.pitchMul || 1.0));
      if (options?.includeBellows !== false) {
        this._playForgeBellowsBreath(this.ctx.currentTime + 0.14, 0.09, bus);
      }
      report.synthesized = true;
    } finally {
      this.sfxGain = prevSfxGain;
    }
    return report;
  }

  /**
   * 3D Spatial Distance-Attenuated Combat Skill / Weapon Art / Spell SFX.
   */
  playSpatialCombatSkill3D(kind = 'sword', sourcePos = { x: 0, y: 6, z: 0 }, options = {}) {
    const { bus, spatial } = this._createSpatial3DOutputBus(sourcePos, {
      refDistance: 8,
      maxDistance: 110,
      ...options
    });
    this._spatialEventCounter += 1;
    const report = {
      category: 'combat_skill',
      kind: String(kind || 'sword'),
      ...spatial,
      synthesized: false
    };
    this._lastSpatialSfxReport = report;
    if (!bus) return report;

    const prevSfxGain = this.sfxGain;
    try {
      this.sfxGain = bus;
      this.playSpellOrAttack(kind);
      report.synthesized = true;
    } finally {
      this.sfxGain = prevSfxGain;
    }
    return report;
  }

  /**
   * 3D Spatial Distance-Attenuated Dungeon Mechanism Trigger SFX
   * ('stone_gate' | 'gear_latch' | 'pressure_plate' | 'rune_obelisk').
   */
  playSpatialDungeonMechanism3D(
    mechanismKind = 'stone_gate',
    sourcePos = { x: 0, y: 6, z: 0 },
    options = {}
  ) {
    const { bus, spatial } = this._createSpatial3DOutputBus(sourcePos, {
      refDistance: 6.5,
      maxDistance: 88,
      ...options
    });
    this._spatialEventCounter += 1;
    const mk = String(mechanismKind || 'stone_gate').toLowerCase();
    const report = {
      category: 'dungeon_mechanism',
      mechanismKind: mk,
      ...spatial,
      synthesized: false
    };
    this._lastSpatialSfxReport = report;
    if (!bus) return report;

    const prevSfxGain = this.sfxGain;
    try {
      this.sfxGain = bus;
      if (mk.includes('rune') || mk.includes('obelisk') || mk.includes('portal')) {
        this._tone(110, 220, 0.55, 'sine', 0.2, 0, true);
        this._tone(440, 659.25, 0.48, 'triangle', 0.14, 0.06, true);
      } else if (mk.includes('gear') || mk.includes('latch') || mk.includes('lock')) {
        this._tone(840, 420, 0.06, 'triangle', 0.18, 0, false);
        this._tone(620, 310, 0.075, 'square', 0.14, 0.11, false);
        this._tone(1180, 960, 0.12, 'sine', 0.12, 0.22, true);
      } else if (mk.includes('plate') || mk.includes('trap')) {
        this._tone(260, 92, 0.09, 'triangle', 0.2, 0, false);
        this._shapedNoise({
          dur: 0.12,
          filterType: 'bandpass',
          fStart: 1450,
          fEnd: 680,
          q: 2.4,
          vol: 0.14,
          attack: 0.002,
          white: true
        });
      } else {
        // Heavy dungeon stone portcullis grinding rumble + final iron thud
        this._shapedNoise({
          dur: 0.68,
          filterType: 'lowpass',
          fStart: 260,
          fEnd: 135,
          q: 1.4,
          vol: 0.24,
          attack: 0.05,
          white: false,
          sendReverb: true
        });
        this._lowImpactPunch(118, 34, 0.32, 0.24, 0.54);
      }
      report.synthesized = true;
    } finally {
      this.sfxGain = prevSfxGain;
    }
    return report;
  }

  /**
   * Unified 3D spatial sound dispatcher with silent headless fallback.
   */
  playSpatial3DSound(category = 'blacksmith', sourcePos = { x: 0, y: 6, z: 0 }, options = {}) {
    const cat = String(category || 'blacksmith').toLowerCase();
    if (cat.includes('smith') || cat.includes('anvil') || cat.includes('forge')) {
      return this.playSpatialBlacksmithFoley(sourcePos, options);
    }
    if (cat.includes('mech') || cat.includes('gate') || cat.includes('gear') || cat.includes('trap') || cat.includes('rune')) {
      return this.playSpatialDungeonMechanism3D(options?.mechanismKind || cat, sourcePos, options);
    }
    if (cat.includes('camel')) {
      const { bus, spatial } = this._createSpatial3DOutputBus(sourcePos, options);
      this._spatialEventCounter += 1;
      if (!bus) return { category: 'camel_bell', ...spatial, synthesized: false };
      const prev = this.sfxGain;
      try {
        this.sfxGain = bus;
        const r = this.playCamelStepAndBellFoley({ ...options, ignoreCooldown: true });
        return { category: 'camel_bell', ...spatial, synthesized: r.synthesized };
      } finally {
        this.sfxGain = prev;
      }
    }
    return this.playSpatialCombatSkill3D(options?.skillKind || cat, sourcePos, options);
  }

  // =========================================================================
  // V18 R3-08: Dungeon-Meshi Culinary Foley, True-Eye Crystal Appraisal,
  // Earmuff-Occluded Mandrake Squeak, Mimic Warning & Saga Echo Guqin/Chimes
  // =========================================================================

  /**
   * 1) 《迷宫饭》猛火下锅滋啦煎烤声 + 浓汤咕嘟冒泡声 + 开锅清脆金属盖音
   */
  playMonsterHotpotSizzleAndBubble(options = {}) {
    this._v18FoleyCounters.monsterHotpotSizzles += 1;
    const report = {
      eventType: 'monster_hotpot_sizzle_and_bubble',
      count: this._v18FoleyCounters.monsterHotpotSizzles,
      stages: ['high_heat_oil_sear', 'viscous_broth_bubble', 'cast_iron_lid_chime'],
      played: false
    };
    if (!this._isSfxReady()) return report;

    const vol = clamp01(Number(options.volume ?? 0.85)) || 0.85;
    // Stage A: Fierce cast-iron oil sear burst + fat micro-pops
    this._shapedNoise({
      dur: 0.46,
      filterType: 'bandpass',
      fStart: 2150,
      fMiddle: 3650,
      fEnd: 1480,
      q: 1.15,
      vol: 0.22 * vol,
      attack: 0.014,
      white: true,
      sendReverb: false
    });
    for (let i = 0; i < 6; i++) {
      this._shapedNoise({
        dur: 0.022,
        filterType: 'highpass',
        fStart: 3200 + i * 240,
        fEnd: 2600,
        q: 2.2,
        vol: 0.095 * vol,
        attack: 0.001,
        delay: 0.03 + i * 0.055,
        white: true
      });
    }

    // Stage B: Thick monster-stock Helmholtz 'gudu-gudu' boiling bubbles
    this._shapedNoise({
      dur: 0.62,
      filterType: 'lowpass',
      fStart: 190,
      fEnd: 145,
      q: 1.5,
      vol: 0.16 * vol,
      attack: 0.06,
      delay: 0.24,
      white: false
    });
    const bubbleOffsets = [0.26, 0.33, 0.41, 0.48, 0.56, 0.63, 0.71];
    for (let b = 0; b < bubbleOffsets.length; b++) {
      const baseB = 185 + ((b * 47) % 130);
      this._tone(baseB, baseB * 2.15, 0.055, 'sine', 0.105 * vol, bubbleOffsets[b], false);
    }

    // Stage C: Crisp forged black-iron lid lift clink & aromatic steam whoosh
    this._tone(940, 912, 0.22, 'triangle', 0.14 * vol, 0.76, true);
    this._tone(1895, 1860, 0.18, 'sine', 0.105 * vol, 0.765, true);
    this._tone(3120, 3040, 0.11, 'sine', 0.065 * vol, 0.768, false);
    this._shapedNoise({
      dur: 0.32,
      filterType: 'bandpass',
      fStart: 1250,
      fEnd: 680,
      q: 0.9,
      vol: 0.11 * vol,
      attack: 0.03,
      delay: 0.78,
      white: true,
      sendReverb: true
    });

    report.played = true;
    return report;
  }

  /**
   * 2) 真眼鉴定水晶球共鸣泛音与传奇秘宝揭晓琶音
   */
  playTrueEyeAppraisalCrystalChime(options = {}) {
    this._v18FoleyCounters.trueEyeCrystalChimes += 1;
    const rarity = String(options.rarity || 'legendary').toLowerCase();
    const report = {
      eventType: 'true_eye_appraisal_crystal_chime',
      rarity,
      count: this._v18FoleyCounters.trueEyeCrystalChimes,
      played: false
    };
    if (!this._isSfxReady()) return report;

    const vol = clamp01(Number(options.volume ?? 0.82)) || 0.82;
    const now = this.ctx.currentTime;

    // Stage A: Quartz crystal sphere dual-beat singing resonance
    this._tone(880.0, 882.0, 0.72, 'sine', 0.13 * vol, 0.0, true);
    this._tone(883.6, 885.0, 0.72, 'sine', 0.095 * vol, 0.01, true);
    this._tone(1760.0, 1764.0, 0.58, 'triangle', 0.07 * vol, 0.02, true);

    // Stage B: Ascending Lydian legendary reveal arpeggio (D5 - F#5 - A5 - B5 - D6 - F#6)
    const arp =
      rarity === 'common'
        ? [NOTE.D5, NOTE.Fs5, NOTE.A5]
        : [NOTE.D5, NOTE.Fs5, NOTE.A5, NOTE.B5, NOTE.D6, NOTE.Fs6];
    for (let i = 0; i < arp.length; i++) {
      this._playMusicBoxTine(arp[i], now + 0.16 + i * 0.068, 1.05, 0.125 * vol);
    }
    if (rarity === 'legendary' || rarity === 'sss' || rarity === 'artifact') {
      this._tone(NOTE.A6, NOTE.A6 * 1.002, 1.15, 'sine', 0.09 * vol, 0.58, true);
    }

    report.played = true;
    return report;
  }

  /**
   * 3) 隔音绒耳罩下的闷声曼德拉草拔出音效
   */
  playMandrakeMuffledSqueak(options = {}) {
    this._v18FoleyCounters.mandrakeMuffledSqueaks += 1;
    const earmuffsEquipped = options.earmuffsEquipped !== false;
    const report = {
      eventType: 'mandrake_muffled_squeak',
      earmuffsEquipped,
      occlusionCutoffHz: earmuffsEquipped ? 420 : 2800,
      count: this._v18FoleyCounters.mandrakeMuffledSqueaks,
      played: false
    };
    if (!this._isSfxReady()) return report;

    const vol = clamp01(Number(options.volume ?? 0.8)) || 0.8;
    const now = this.ctx.currentTime;
    const outBus = this.sfxGain || this.masterGain;

    // 1. Peat-soil root pop & fibrous soil release
    this._tone(128, 285, 0.075, 'sine', 0.16 * vol, 0, false);
    this._shapedNoise({
      dur: 0.09,
      filterType: 'bandpass',
      fStart: 640,
      fEnd: 320,
      q: 2.0,
      vol: 0.12 * vol,
      attack: 0.005,
      white: false
    });

    // 2. Earmuff-occluded frantic root-spirit vibrato squeak ('mmmph-wee-ooo!')
    const squeakOsc = this.ctx.createOscillator();
    const vibOsc = this.ctx.createOscillator();
    const vibGain = this.ctx.createGain();
    const earmuffFilter = this.ctx.createBiquadFilter();
    const env = this.ctx.createGain();

    squeakOsc.type = 'sawtooth';
    squeakOsc.frequency.setValueAtTime(980, now + 0.07);
    squeakOsc.frequency.exponentialRampToValueAtTime(1620, now + 0.19);
    squeakOsc.frequency.exponentialRampToValueAtTime(690, now + 0.44);

    vibOsc.type = 'sine';
    vibOsc.frequency.value = 18.5;
    vibGain.gain.value = 85;
    vibOsc.connect(vibGain);
    vibGain.connect(squeakOsc.frequency);

    earmuffFilter.type = 'lowpass';
    earmuffFilter.frequency.setValueAtTime(report.occlusionCutoffHz, now + 0.07);
    earmuffFilter.Q.value = earmuffsEquipped ? 2.4 : 1.1;

    const peakAmp = earmuffsEquipped ? 0.145 * vol : 0.24 * vol;
    env.gain.setValueAtTime(0.0008, now + 0.07);
    env.gain.linearRampToValueAtTime(peakAmp, now + 0.11);
    env.gain.exponentialRampToValueAtTime(0.0008, now + 0.46);

    squeakOsc.connect(earmuffFilter);
    earmuffFilter.connect(env);
    env.connect(outBus);

    squeakOsc.start(now + 0.07);
    vibOsc.start(now + 0.07);
    squeakOsc.stop(now + 0.48);
    vibOsc.stop(now + 0.48);

    report.played = true;
    return report;
  }

  /**
   * 4) 宝箱怪樟木盖弹响与寄居蟹巨螯咔哒警戒音效
   */
  playMimicChestSnapWarning(options = {}) {
    this._v18FoleyCounters.mimicSnapWarnings += 1;
    const report = {
      eventType: 'mimic_chest_snap_warning',
      count: this._v18FoleyCounters.mimicSnapWarnings,
      played: false
    };
    if (!this._isSfxReady()) return report;

    const vol = clamp01(Number(options.volume ?? 0.85)) || 0.85;
    // 1. Hollow camphor chest lid snap + iron hasp clack
    this._lowImpactPunch(260, 84, 0.13, 0.24 * vol, 0.0);
    this._tone(2180, 1340, 0.038, 'square', 0.12 * vol, 0.008, false);

    // 2. Rapid chitinous hermit-crab pincer clicks & claw scuttle
    const clawTimes = [0.09, 0.16, 0.25, 0.32];
    const clawFreqs = [1460, 1820, 1540, 1960];
    for (let i = 0; i < clawTimes.length; i++) {
      this._tone(clawFreqs[i], clawFreqs[i] * 0.54, 0.032, 'triangle', 0.15 * vol, clawTimes[i], true);
      this._shapedNoise({
        dur: 0.026,
        filterType: 'bandpass',
        fStart: 2650,
        fEnd: 1850,
        q: 3.4,
        vol: 0.11 * vol,
        attack: 0.001,
        delay: clawTimes[i],
        white: true
      });
    }

    report.played = true;
    return report;
  }

  /**
   * 5) 触发跨地域群像因果回响（R1-09 / R2-08 Saga Echo）时的古琴泛音与空灵风铃余韵
   */
  playSagaEchoResonanceChord(options = {}) {
    this._v18FoleyCounters.sagaEchoChords += 1;
    const report = {
      eventType: 'saga_echo_resonance_chord',
      sagaThreadId: options.sagaThreadId || null,
      count: this._v18FoleyCounters.sagaEchoChords,
      played: false
    };
    if (!this._isSfxReady()) return report;

    const vol = clamp01(Number(options.volume ?? 0.82)) || 0.82;
    const now = this.ctx.currentTime;

    // Deep silk-wood Guqin pentatonic chord & harmonic overtone (D3 - A3 - D4 - E4 - A4)
    const guqinNotes = [NOTE.D3, NOTE.A3, NOTE.D4, NOTE.E4, NOTE.A4];
    for (let i = 0; i < guqinNotes.length; i++) {
      this._playPluckedString(guqinNotes[i], now + i * 0.075, 2.45, (0.16 - i * 0.015) * vol, 'harp');
    }
    // High ethereal wind-chime tail
    const chimes = [NOTE.A5, NOTE.B5, NOTE.D6, NOTE.E6];
    for (let c = 0; c < chimes.length; c++) {
      this._tone(
        chimes[c],
        chimes[c] * 0.998,
        1.35,
        'sine',
        0.068 * vol,
        0.34 + c * 0.11,
        true
      );
    }

    report.played = true;
    return report;
  }

  /**
   * Base 12-State Volumetric Weather & Subterranean F1~F6 Acoustics Synchronizer
   * (Extended with continuous environmental WebAudio buses in `ProceduralFantasyAudio`).
   */
  syncWeatherAndSubterraneanAcoustics(params = {}) {
    const weatherProfile = resolveV18WeatherAcousticProfile(
      params.weatherId ?? this._weatherAcousticState.weatherId
    );
    const intensity = clamp01(
      params.intensity !== undefined ? Number(params.intensity) : this._weatherAcousticState.intensity
    );
    const rawFloor = Number(
      params.dungeonStratumFloor ?? params.dungeonFloor ?? this._weatherAcousticState.dungeonStratumFloor ?? 0
    );
    const floor = Number.isFinite(rawFloor) && rawFloor >= 1 ? Math.min(6, Math.max(1, Math.round(rawFloor))) : 0;
    const stratumProfile = floor >= 1 ? SUBTERRANEAN_STRATUM_ACOUSTIC_PROFILES[floor] : null;
    const inSafeRoomCooking = Boolean(params.inSafeRoomCooking ?? params.isCookingInDungeon ?? false);

    this._weatherAcousticState = {
      weatherId: weatherProfile.id,
      weatherNameZh: weatherProfile.nameZh,
      intensity,
      dungeonStratumFloor: floor,
      stratumId: stratumProfile ? stratumProfile.stratumId : null,
      stratumNameZh: stratumProfile ? stratumProfile.nameZh : '地表开放世界声场',
      inSafeRoomCooking
    };

    // Dynamically reconfigure Hall/Cavern Reverb pre-delay, damping cutoff & wet send
    const targetPreDelay = stratumProfile ? stratumProfile.reverbPreDelaySec : 0.026;
    const targetWet = stratumProfile
      ? stratumProfile.reverbWetGain
      : Math.max(0.18, Math.min(0.68, 0.36 + weatherProfile.reverbWetDelta * intensity));
    const targetCutoff = stratumProfile
      ? stratumProfile.reverbCutoffHz
      : Math.min(4200, Math.max(1650, weatherProfile.airCutoffHz * 0.25));

    if (this.ctx && this.unlocked && this.ctx.state !== 'closed') {
      const now = this.ctx.currentTime;
      const immediate = Boolean(params.immediate);
      try {
        if (this.reverbPreDelay) {
          if (immediate) this.reverbPreDelay.delayTime.setValueAtTime(targetPreDelay, now);
          else this.reverbPreDelay.delayTime.setTargetAtTime(targetPreDelay, now, 0.25);
        }
        if (this.reverbWetGain) {
          if (immediate) this.reverbWetGain.gain.setValueAtTime(targetWet, now);
          else this.reverbWetGain.gain.setTargetAtTime(targetWet, now, 0.3);
        }
        if (this.reverbToneFilter) {
          if (immediate) this.reverbToneFilter.frequency.setValueAtTime(targetCutoff, now);
          else this.reverbToneFilter.frequency.setTargetAtTime(targetCutoff, now, 0.3);
        }
        if (this._layers?.windGain && floor === 0) {
          const wGain = weatherProfile.windLayerGain * (0.45 + 0.55 * intensity);
          if (immediate) this._layers.windGain.gain.setValueAtTime(wGain, now);
          else this._layers.windGain.gain.setTargetAtTime(wGain, now, 0.45);
        }
      } catch (_e) {
        // Ignore partial mock AudioParam scheduling differences
      }
    }

    // Automatically switch footstep foley surface & regional/subterranean theme when appropriate
    if (stratumProfile) {
      if (!this._manualSurfaceLocked) {
        this.currentSurfaceMaterial = stratumProfile.defaultSurface;
      }
      if (this.autoRegionalThemeEnabled || params.syncTheme !== false) {
        this.activeRegionalThemeId = inSafeRoomCooking
          ? 'three_legged_ironpot_campfire_march'
          : stratumProfile.recommendedThemeId;
      }
    } else if (inSafeRoomCooking) {
      this.activeRegionalThemeId = 'three_legged_ironpot_campfire_march';
    } else if (weatherProfile.id === 'eclipse_crimson_miasma' && params.syncTheme !== false && this.autoRegionalThemeEnabled) {
      this.activeRegionalThemeId = 'demon_eclipse_and_dullahan_vespers';
    }

    return {
      ...this._weatherAcousticState,
      reverbPreDelaySec: targetPreDelay,
      reverbWetGain: Number(targetWet.toFixed(3)),
      reverbCutoffHz: Math.round(targetCutoff),
      activeSurfaceMaterial: this.currentSurfaceMaterial,
      activeRegionalThemeId: this.activeRegionalThemeId
    };
  }

  getWeatherAndSubterraneanAcousticsState() {
    return {
      ...this._weatherAcousticState,
      activeSurfaceMaterial: this.currentSurfaceMaterial,
      activeRegionalThemeId: this.activeRegionalThemeId,
      v18FoleyCounters: { ...this._v18FoleyCounters }
    };
  }

  getRegionalAudioTelemetry() {
    const theme = this.getRegionalCulturalTheme();
    const surface = this.getSurfaceMaterial();
    return {
      unlocked: Boolean(this.unlocked && this.ctx),
      currentMood: this.currentMood,
      activeRegionalThemeId: theme.id,
      activeRegionalThemeNameZh: theme.nameZh,
      activeRegionalCategory: theme.category,
      totalRegionalThemesCount: Object.keys(REGIONAL_CULTURAL_SCORE_THEMES).length,
      currentSurfaceMaterial: surface.id,
      currentSurfaceNameZh: surface.nameZh,
      totalSurfaceProfilesCount: Object.keys(SURFACE_FOLEY_PROFILES).length,
      listenerPos: { ...this.listenerPos },
      lastFootstepReport: this._lastFootstepReport ? { ...this._lastFootstepReport } : null,
      lastSpatialSfxReport: this._lastSpatialSfxReport ? { ...this._lastSpatialSfxReport } : null,
      spatialEventCounter: this._spatialEventCounter,
      weatherAndSubterraneanAcoustics: this.getWeatherAndSubterraneanAcousticsState()
    };
  }

  // =========================================================================
  // V19 Dynamics Mastering Protection, Indoor Door/Window Low-Pass Occlusion
  // & 16 Physically-Modeled Spatial Nature / Human-Hearth Synthesis Primitives
  // =========================================================================

  _connectMasterWithDynamicsProtection() {
    if (!this.ctx || !this.masterGain) return;
    if (typeof this.ctx.createDynamicsCompressor === 'function') {
      try {
        const comp = this.ctx.createDynamicsCompressor();
        if (comp.threshold) comp.threshold.value = -14.0;
        if (comp.knee) comp.knee.value = 18.0;
        if (comp.ratio) comp.ratio.value = 3.5;
        if (comp.attack) comp.attack.value = 0.008;
        if (comp.release) comp.release.value = 0.22;
        this.masterGain.connect(comp);
        comp.connect(this.ctx.destination);
        this.masterCompressor = comp;
        return;
      } catch (_e) {
        this.masterCompressor = null;
      }
    }
    this.masterGain.connect(this.ctx.destination);
  }

  _setupIndoorOcclusionAndHearthBuses() {
    if (!this.ctx || !this.musicGain || this.exteriorAmbienceBus) return;
    this.exteriorAmbienceBus = this.ctx.createGain();
    this.exteriorAmbienceBus.gain.value = 1.0;

    this.exteriorOcclusionFilter = this.ctx.createBiquadFilter();
    this.exteriorOcclusionFilter.type = 'lowpass';
    this.exteriorOcclusionFilter.frequency.value = 16500;
    this.exteriorOcclusionFilter.Q.value = 0.65;

    this.exteriorOcclusionGain = this.ctx.createGain();
    this.exteriorOcclusionGain.gain.value = 1.0;

    this.exteriorAmbienceBus.connect(this.exteriorOcclusionFilter);
    this.exteriorOcclusionFilter.connect(this.exteriorOcclusionGain);
    this.exteriorOcclusionGain.connect(this.musicGain);

    this.interiorRoomBus = this.ctx.createGain();
    this.interiorRoomBus.gain.value = 0.0;
    this.interiorRoomBus.connect(this.musicGain);

    try {
      const pinkBuf = this._getPinkNoiseBuffer();
      if (pinkBuf) {
        const sources = [];
        // Warm indoor fireplace ember bed
        const hearthSrc = this.ctx.createBufferSource();
        hearthSrc.buffer = pinkBuf;
        hearthSrc.loop = true;
        hearthSrc.playbackRate.value = 0.58;

        const hearthLp = this.ctx.createBiquadFilter();
        hearthLp.type = 'lowpass';
        hearthLp.frequency.value = 310;

        const hearthBedGain = this.ctx.createGain();
        hearthBedGain.gain.value = 0.22;

        hearthSrc.connect(hearthLp);
        hearthLp.connect(hearthBedGain);
        hearthBedGain.connect(this.interiorRoomBus);
        hearthSrc.start(0);
        sources.push(hearthSrc);

        // Warm muffled rain-on-roof-tiles overhead resonance layer
        const roofRainSrc = this.ctx.createBufferSource();
        roofRainSrc.buffer = pinkBuf;
        roofRainSrc.loop = true;
        roofRainSrc.playbackRate.value = 0.86;

        const roofTileBand = this.ctx.createBiquadFilter();
        roofTileBand.type = 'bandpass';
        roofTileBand.frequency.value = 365;
        roofTileBand.Q.value = 1.45;

        const roofTileLow = this.ctx.createBiquadFilter();
        roofTileLow.type = 'lowpass';
        roofTileLow.frequency.value = 620;

        const roofRainGain = this.ctx.createGain();
        roofRainGain.gain.value = 0.0;

        roofRainSrc.connect(roofTileBand);
        roofTileBand.connect(roofTileLow);
        roofTileLow.connect(roofRainGain);
        roofRainGain.connect(this.interiorRoomBus);
        roofRainSrc.start(0);
        sources.push(roofRainSrc);

        this._interiorLayers = {
          hearthBedGain,
          roofTileBand,
          roofRainGain,
          sources,
        };
      }
    } catch (_e) {
      this._interiorLayers = null;
    }
  }

  _safeScheduleParam(param, targetValue, now, tau = 0.25, immediate = false) {
    if (!param) return;
    const v = safeAudioFinite(targetValue, 0);
    const t0 = safeAudioTime(now, 0);
    const safeTau = Math.max(0.012, safeAudioFinite(tau, 0.25));
    if (immediate || typeof param.setTargetAtTime !== 'function') {
      if (typeof param.setValueAtTime === 'function') {
        param.setValueAtTime(v, t0);
      } else {
        param.value = v;
      }
    } else {
      param.setTargetAtTime(v, t0, safeTau);
    }
  }

  /**
   * Smoothly applies door/window low-pass acoustic occlusion (420Hz ~ 680Hz, -9dB)
   * to all outdoor wind/rain/thunder/market buses while bringing up warm indoor
   * fireplace crackle, wooden pendulum clock tick-tock, and warm muffled rain on roof tiles.
   */
  setListenerIndoorEnclosureState(state = {}) {
    const isIndoors = Boolean(state.isIndoors);
    const profile = resolveIndoorRoofAcousticProfile(state.roofMaterial || this._indoorEnclosureState.roofMaterial);
    const windowOpen = Boolean(state.windowOpen);
    const hasFireplace = state.hasFireplace !== undefined ? Boolean(state.hasFireplace) : true;
    const hasWallClock = state.hasWallClock !== undefined ? Boolean(state.hasWallClock) : profile.id !== 'ship_cabin';
    const immediate = Boolean(state.immediate);

    const targetCutoffHz = isIndoors
      ? safeAudioFreq(windowOpen ? profile.openWindowCutoffHz : profile.closedCutoffHz, 420, 680, 480)
      : 16500;
    const targetAttenDb = isIndoors
      ? (windowOpen ? profile.openWindowAttenuationDb : profile.closedAttenuationDb)
      : 0.0;
    const targetExtGain = Number(Math.pow(10, targetAttenDb / 20).toFixed(4));

    const wp = resolveV18WeatherAcousticProfile(this._weatherAcousticState?.weatherId);
    const rainFactor = Math.max(wp.rainLeafDrizzleWeight, wp.downpourStormWeight) * clamp01(this._weatherAcousticState?.intensity ?? 0.65);
    const targetInteriorMaster = isIndoors ? 0.88 : 0.0;
    const targetHearthGain = isIndoors && hasFireplace ? 0.24 : 0.0;
    const targetRoofRainGain = isIndoors ? Number((rainFactor * profile.roofRainGainWeight * 0.34).toFixed(4)) : 0.0;

    this._indoorEnclosureState = {
      isIndoors,
      roofMaterial: profile.id,
      roofNameZh: profile.nameZh,
      windowOpen,
      hasFireplace,
      hasWallClock,
      activeCutoffHz: targetCutoffHz,
      activeAttenuationDb: Number(targetAttenDb.toFixed(2)),
      activeExteriorGain: targetExtGain,
      interiorHearthGain: targetHearthGain,
      roofTileRainGain: targetRoofRainGain,
    };

    if (this.ctx && this.ctx.state !== 'closed') {
      const now = safeAudioTime(this.ctx.currentTime, 0);
      const tau = immediate ? 0.015 : 0.28;
      this._safeScheduleParam(this.exteriorOcclusionFilter?.frequency, targetCutoffHz, now, tau, immediate);
      this._safeScheduleParam(this.exteriorOcclusionGain?.gain, targetExtGain, now, tau, immediate);
      this._safeScheduleParam(this.interiorRoomBus?.gain, targetInteriorMaster, now, tau, immediate);
      if (this._interiorLayers) {
        this._safeScheduleParam(this._interiorLayers.hearthBedGain?.gain, targetHearthGain, now, tau, immediate);
        this._safeScheduleParam(this._interiorLayers.roofTileBand?.frequency, profile.roofRainResonanceHz, now, tau, immediate);
        this._safeScheduleParam(this._interiorLayers.roofRainGain?.gain, targetRoofRainGain, now, tau, immediate);
      }

      if (isIndoors && this._isSfxReady() && state.triggerIndoorWelcomeAccents !== false) {
        if (hasFireplace) this.playIndoorFireplaceCrackle({ volume: 0.09 });
        if (hasWallClock) this.playIndoorWoodenClockTickTock({ volume: 0.065 });
        if (rainFactor > 0.15) this.playIndoorRoofTileRainPatter({ roofMaterial: profile.id, volume: 0.10 });
      }
    }

    return this.getListenerIndoorEnclosureState();
  }

  getListenerIndoorEnclosureState() {
    return { ...this._indoorEnclosureState };
  }

  _createSpatialOutNode(pan = 0, busOverride = null) {
    const destBus = busOverride || this.exteriorAmbienceBus || this.sfxGain || this.masterGain;
    if (!this.ctx || !destBus) return null;
    const safePan = Math.max(-1, Math.min(1, safeAudioFinite(pan, 0)));
    if (Math.abs(safePan) > 0.01 && typeof this.ctx.createStereoPanner === 'function') {
      try {
        const panner = this.ctx.createStereoPanner();
        panner.pan.value = safePan;
        panner.connect(destBus);
        return panner;
      } catch (_e) {
        return destBus;
      }
    }
    return destBus;
  }

  // [1] Shallow Pebble Brook Babble Droplet & Air-Bubble Ping
  playPebbleBrookBabbleAccent(options = {}) {
    this._v19NatureCounters.pebbleBrookBubbles += 1;
    if (!this._isSfxReady()) return { played: false, count: this._v19NatureCounters.pebbleBrookBubbles };
    const now = safeAudioTime(this.ctx.currentTime, 0);
    const vol = Math.max(0.005, Math.min(0.28, safeAudioFinite(options.volume, 0.075)));
    const out = this._createSpatialOutNode(options.pan || 0, this.exteriorAmbienceBus || this.sfxGain);

    for (let i = 0; i < 3; i++) {
      const t0 = now + i * 0.065;
      const f0 = safeAudioFreq(780 + ((i * 317) % 620), 400, 3200, 1100);
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f0, t0);
      osc.frequency.exponentialRampToValueAtTime(safeAudioFreq(f0 * 1.48, 500, 4600, 1500), t0 + 0.048);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(vol * (0.85 - i * 0.2), t0 + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.058);
      osc.connect(g);
      g.connect(out);
      osc.start(t0);
      osc.stop(t0 + 0.065);
    }
    return { played: true, count: this._v19NatureCounters.pebbleBrookBubbles };
  }

  // [3] Coastal Tidal Sand Surf (6~9s Flood Swell Push + Receding Crushed-Shell Fine-Sand Shimmer)
  triggerCoastalTidalWaveCycle(options = {}) {
    this._v19NatureCounters.tidalWaveCycles += 1;
    if (!this._isSfxReady()) return { played: false, count: this._v19NatureCounters.tidalWaveCycles };
    const periodSec = Math.max(6.0, Math.min(9.0, safeAudioFinite(options.periodSec, 7.4)));
    const vol = Math.max(0.01, Math.min(0.32, safeAudioFinite(options.volume, 0.11)));
    const now = safeAudioTime(this.ctx.currentTime, 0);
    const out = this._createSpatialOutNode(options.pan || 0, this.exteriorAmbienceBus || this.sfxGain);
    const pink = this._getPinkNoiseBuffer();
    const white = this._getWhiteNoiseBuffer();
    if (!pink || !white) return { played: false, count: this._v19NatureCounters.tidalWaveCycles };

    // Phase A: Rising tidal flood swell pushing up wet sand
    const floodDur = periodSec * 0.44;
    const floodSrc = this.ctx.createBufferSource();
    floodSrc.buffer = pink;
    floodSrc.loop = true;
    const floodBp = this.ctx.createBiquadFilter();
    floodBp.type = 'bandpass';
    floodBp.frequency.setValueAtTime(240, now);
    floodBp.frequency.linearRampToValueAtTime(760, now + floodDur * 0.75);
    floodBp.frequency.linearRampToValueAtTime(360, now + floodDur);
    floodBp.Q.value = 0.85;
    const floodG = this.ctx.createGain();
    floodG.gain.setValueAtTime(0.0001, now);
    floodG.gain.linearRampToValueAtTime(vol, now + floodDur * 0.68);
    floodG.gain.exponentialRampToValueAtTime(0.0001, now + floodDur + 0.35);
    floodSrc.connect(floodBp);
    floodBp.connect(floodG);
    floodG.connect(out);
    floodSrc.start(now);
    floodSrc.stop(now + floodDur + 0.4);

    // Phase B: Receding wash over crushed seashells & fine sand grains
    const ebbStart = now + floodDur * 0.72;
    const ebbDur = periodSec * 0.52;
    const ebbSrc = this.ctx.createBufferSource();
    ebbSrc.buffer = white;
    ebbSrc.loop = true;
    const ebbHp = this.ctx.createBiquadFilter();
    ebbHp.type = 'highpass';
    ebbHp.frequency.setValueAtTime(2350, ebbStart);
    const ebbG = this.ctx.createGain();
    ebbG.gain.setValueAtTime(0.0001, ebbStart);
    ebbG.gain.linearRampToValueAtTime(vol * 0.52, ebbStart + ebbDur * 0.28);
    ebbG.gain.exponentialRampToValueAtTime(0.0001, ebbStart + ebbDur);
    ebbSrc.connect(ebbHp);
    ebbHp.connect(ebbG);
    ebbG.connect(out);
    ebbSrc.start(ebbStart);
    ebbSrc.stop(ebbStart + ebbDur + 0.05);

    return { played: true, periodSec, count: this._v19NatureCounters.tidalWaveCycles };
  }

  // [4A] Open-Ocean Voyage: Wave Slapping Wooden Ship Hull Planks (`hull_wave_slap`)
  playVoyageHullWaveSlap(options = {}) {
    this._v19NatureCounters.hullWaveSlaps += 1;
    if (!this._isSfxReady()) return { played: false, count: this._v19NatureCounters.hullWaveSlaps };
    const now = safeAudioTime(this.ctx.currentTime, 0);
    const vol = Math.max(0.01, Math.min(0.35, safeAudioFinite(options.volume, 0.13)));
    const out = this._createSpatialOutNode(options.pan || 0, this.exteriorAmbienceBus || this.sfxGain);
    const pink = this._getPinkNoiseBuffer();
    if (pink) {
      const src = this.ctx.createBufferSource();
      src.buffer = pink;
      const hullCavity = this.ctx.createBiquadFilter();
      hullCavity.type = 'bandpass';
      hullCavity.frequency.setValueAtTime(225, now);
      hullCavity.frequency.exponentialRampToValueAtTime(145, now + 0.26);
      hullCavity.Q.value = 3.1;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(vol, now + 0.018);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.34);
      src.connect(hullCavity);
      hullCavity.connect(g);
      g.connect(out);
      src.start(now);
      src.stop(now + 0.36);
    }
    return { played: true, cue: 'hull_wave_slap', count: this._v19NatureCounters.hullWaveSlaps };
  }

  // [4B] Open-Ocean Voyage: Mast Sail & Hemp Rigging Stick-Slip Creak (`rigging_timber_creak`)
  playVoyageRiggingTimberCreak(options = {}) {
    this._v19NatureCounters.riggingTimberCreaks += 1;
    if (!this._isSfxReady()) return { played: false, count: this._v19NatureCounters.riggingTimberCreaks };
    const now = safeAudioTime(this.ctx.currentTime, 0);
    const vol = Math.max(0.008, Math.min(0.28, safeAudioFinite(options.volume, 0.085)));
    const out = this._createSpatialOutNode(options.pan || 0, this.exteriorAmbienceBus || this.sfxGain);

    const stickSlipOsc = this.ctx.createOscillator();
    stickSlipOsc.type = 'sawtooth';
    stickSlipOsc.frequency.setValueAtTime(48, now);
    stickSlipOsc.frequency.linearRampToValueAtTime(82, now + 0.24);
    stickSlipOsc.frequency.linearRampToValueAtTime(41, now + 0.52);

    const woodFormant = this.ctx.createBiquadFilter();
    woodFormant.type = 'bandpass';
    woodFormant.frequency.setValueAtTime(640, now);
    woodFormant.frequency.linearRampToValueAtTime(910, now + 0.28);
    woodFormant.Q.value = 6.5;

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(vol, now + 0.09);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.55);

    stickSlipOsc.connect(woodFormant);
    woodFormant.connect(g);
    g.connect(out);
    stickSlipOsc.start(now);
    stickSlipOsc.stop(now + 0.58);
    return { played: true, cue: 'rigging_timber_creak', count: this._v19NatureCounters.riggingTimberCreaks };
  }

  // [8] Dawn Forest Songbird (Skylark / Robin Dual-Oscillator Syrinx Glissando Phrase)
  playDawnSongbirdCall(options = {}) {
    this._v19NatureCounters.dawnSongbirdCalls += 1;
    if (!this._isSfxReady()) return { played: false, count: this._v19NatureCounters.dawnSongbirdCalls };
    const now = safeAudioTime(this.ctx.currentTime, 0);
    const vol = Math.max(0.006, Math.min(0.22, safeAudioFinite(options.volume, 0.065)));
    const out = this._createSpatialOutNode(options.pan ?? -0.25, this.exteriorAmbienceBus || this.sfxGain);

    const notes = [
      { dt: 0.0, f1: 2450, f2: 3120, dur: 0.085 },
      { dt: 0.105, f1: 3180, f2: 2720, dur: 0.075 },
      { dt: 0.195, f1: 2860, f2: 3780, dur: 0.115 },
      { dt: 0.33, f1: 3560, f2: 3040, dur: 0.13 },
    ];
    for (const n of notes) {
      const t0 = now + n.dt;
      const carrier = this.ctx.createOscillator();
      const mod = this.ctx.createOscillator();
      const modGain = this.ctx.createGain();
      const env = this.ctx.createGain();

      carrier.type = 'sine';
      carrier.frequency.setValueAtTime(safeAudioFreq(n.f1), t0);
      carrier.frequency.exponentialRampToValueAtTime(safeAudioFreq(n.f2), t0 + n.dur);

      mod.type = 'sine';
      mod.frequency.setValueAtTime(28, t0);
      modGain.gain.setValueAtTime(140, t0);

      env.gain.setValueAtTime(0.0001, t0);
      env.gain.linearRampToValueAtTime(vol, t0 + 0.014);
      env.gain.exponentialRampToValueAtTime(0.0001, t0 + n.dur);

      mod.connect(modGain);
      modGain.connect(carrier.frequency);
      carrier.connect(env);
      env.connect(out);
      mod.start(t0);
      carrier.start(t0);
      mod.stop(t0 + n.dur + 0.01);
      carrier.stop(t0 + n.dur + 0.01);
    }
    return { played: true, count: this._v19NatureCounters.dawnSongbirdCalls };
  }

  // [9] Distant Forest Woodpecker Hollow-Trunk Drumming (`16Hz` rapid tap burst)
  playDistantForestWoodpeckerDrum(options = {}) {
    this._v19NatureCounters.woodpeckerDrums += 1;
    if (!this._isSfxReady()) return { played: false, count: this._v19NatureCounters.woodpeckerDrums };
    const now = safeAudioTime(this.ctx.currentTime, 0);
    const vol = Math.max(0.005, Math.min(0.20, safeAudioFinite(options.volume, 0.055)));
    const out = this._createSpatialOutNode(options.pan ?? 0.42, this.exteriorAmbienceBus || this.sfxGain);
    const taps = 7;
    for (let k = 0; k < taps; k++) {
      const t0 = now + k * 0.058;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(940 - k * 14, t0);
      osc.frequency.exponentialRampToValueAtTime(410, t0 + 0.026);
      const tapAmp = vol * (1.0 - k * 0.08);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(Math.max(0.001, tapAmp), t0 + 0.003);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.034);
      osc.connect(g);
      g.connect(out);
      if (this.reverbPreDelay) g.connect(this.reverbPreDelay);
      osc.start(t0);
      osc.stop(t0 + 0.038);
    }
    return { played: true, count: this._v19NatureCounters.woodpeckerDrums };
  }

  // [10] Summer Noon Canopy Cicada Chorus Swell
  playSummerCicadaChorusSwell(options = {}) {
    this._v19NatureCounters.cicadaSwells += 1;
    if (!this._isSfxReady()) return { played: false, count: this._v19NatureCounters.cicadaSwells };
    const now = safeAudioTime(this.ctx.currentTime, 0);
    const vol = Math.max(0.005, Math.min(0.18, safeAudioFinite(options.volume, 0.048)));
    const dur = Math.max(0.8, Math.min(3.5, safeAudioFinite(options.durationSec, 1.65)));
    const white = this._getWhiteNoiseBuffer();
    if (!white) return { played: false, count: this._v19NatureCounters.cicadaSwells };
    const out = this._createSpatialOutNode(options.pan || 0, this.exteriorAmbienceBus || this.sfxGain);

    const src = this.ctx.createBufferSource();
    src.buffer = white;
    src.loop = true;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(4220, now);
    bp.Q.value = 5.4;

    const tymbalLfo = this.ctx.createOscillator();
    tymbalLfo.type = 'sine';
    tymbalLfo.frequency.setValueAtTime(19.5, now);
    const lfoDepth = this.ctx.createGain();
    lfoDepth.gain.setValueAtTime(vol * 0.35, now);

    const env = this.ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(vol, now + dur * 0.45);
    env.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    tymbalLfo.connect(lfoDepth);
    lfoDepth.connect(env.gain);
    src.connect(bp);
    bp.connect(env);
    env.connect(out);
    tymbalLfo.start(now);
    src.start(now);
    tymbalLfo.stop(now + dur + 0.04);
    src.stop(now + dur + 0.04);
    return { played: true, count: this._v19NatureCounters.cicadaSwells };
  }

  // [11] Dusk & Night Grass Cricket Stridulation
  playEveningCricketStridulation(options = {}) {
    this._v19NatureCounters.cricketChirps += 1;
    if (!this._isSfxReady()) return { played: false, count: this._v19NatureCounters.cricketChirps };
    const now = safeAudioTime(this.ctx.currentTime, 0);
    const vol = Math.max(0.004, Math.min(0.16, safeAudioFinite(options.volume, 0.042)));
    const out = this._createSpatialOutNode(options.pan ?? 0.3, this.exteriorAmbienceBus || this.sfxGain);

    for (let p = 0; p < 4; p++) {
      const t0 = now + p * 0.042;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(4280 + (p % 2) * 45, t0);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(vol, t0 + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.028);
      osc.connect(g);
      g.connect(out);
      osc.start(t0);
      osc.stop(t0 + 0.032);
    }
    return { played: true, count: this._v19NatureCounters.cricketChirps };
  }

  // [12] Riverbend Evening Frog Chorus Double-Croak
  playRiverbendFrogCroak(options = {}) {
    this._v19NatureCounters.riverbendFrogCroaks += 1;
    if (!this._isSfxReady()) return { played: false, count: this._v19NatureCounters.riverbendFrogCroaks };
    const now = safeAudioTime(this.ctx.currentTime, 0);
    const vol = Math.max(0.006, Math.min(0.22, safeAudioFinite(options.volume, 0.062)));
    const out = this._createSpatialOutNode(options.pan ?? -0.35, this.exteriorAmbienceBus || this.sfxGain);

    for (let c = 0; c < 2; c++) {
      const t0 = now + c * 0.19;
      const osc = this.ctx.createOscillator();
      const bp = this.ctx.createBiquadFilter();
      const g = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(128, t0);
      osc.frequency.linearRampToValueAtTime(172, t0 + 0.09);
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(340, t0);
      bp.frequency.linearRampToValueAtTime(520, t0 + 0.11);
      bp.Q.value = 3.8;
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(vol, t0 + 0.025);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.14);
      osc.connect(bp);
      bp.connect(g);
      g.connect(out);
      osc.start(t0);
      osc.stop(t0 + 0.15);
    }
    return { played: true, count: this._v19NatureCounters.riverbendFrogCroaks };
  }

  // [13] Deep Woods Ethereal Nocturnal Owl Hoot
  playNocturnalForestOwlHoot(options = {}) {
    this._v19NatureCounters.forestOwlHoots += 1;
    if (!this._isSfxReady()) return { played: false, count: this._v19NatureCounters.forestOwlHoots };
    const now = safeAudioTime(this.ctx.currentTime, 0);
    const vol = Math.max(0.008, Math.min(0.24, safeAudioFinite(options.volume, 0.07)));
    const out = this._createSpatialOutNode(options.pan ?? -0.45, this.exteriorAmbienceBus || this.sfxGain);

    const phrases = [
      { dt: 0.0, fStart: 415, fEnd: 382, dur: 0.24 },
      { dt: 0.36, fStart: 392, fEnd: 328, dur: 0.52 },
    ];
    for (const ph of phrases) {
      const t0 = now + ph.dt;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(ph.fStart, t0);
      osc.frequency.exponentialRampToValueAtTime(ph.fEnd, t0 + ph.dur);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(vol, t0 + 0.055);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + ph.dur);
      osc.connect(g);
      g.connect(out);
      if (this.reverbPreDelay) g.connect(this.reverbPreDelay);
      osc.start(t0);
      osc.stop(t0 + ph.dur + 0.02);
    }
    return { played: true, count: this._v19NatureCounters.forestOwlHoots };
  }

  // [14] Nearby Blacksmith Intermittent Crisp Hammer-on-Anvil Clink
  playNearbyBlacksmithAnvilClink(options = {}) {
    this._v19NatureCounters.blacksmithAnvilClinks += 1;
    if (!this._isSfxReady()) return { played: false, count: this._v19NatureCounters.blacksmithAnvilClinks };
    const distM = Math.max(1, safeAudioFinite(options.distanceMeters, 14));
    const atten = computeInverseSquare3DWaterGain(distM, 11.0, 95.0);
    if (atten <= 0.002) return { played: false, attenuatedOut: true, count: this._v19NatureCounters.blacksmithAnvilClinks };

    const now = safeAudioTime(this.ctx.currentTime, 0);
    const vol = Math.max(0.005, Math.min(0.28, safeAudioFinite(options.volume, 0.12) * atten));
    const out = this._createSpatialOutNode(options.pan || 0, this.exteriorAmbienceBus || this.sfxGain);

    for (const [dt, scale] of [[0, 1.0], [0.22, 0.56]]) {
      const t0 = now + dt;
      for (const [freq, ratio] of [[1860, 1.0], [2985, 0.58], [4420, 0.34]]) {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, t0);
        g.gain.setValueAtTime(0.0001, t0);
        g.gain.linearRampToValueAtTime(Math.max(0.0005, vol * scale * ratio), t0 + 0.002);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.19);
        osc.connect(g);
        g.connect(out);
        osc.start(t0);
        osc.stop(t0 + 0.21);
      }
    }
    return { played: true, attenuation: atten, count: this._v19NatureCounters.blacksmithAnvilClinks };
  }

  // [15] Market Teastall Warm Soft Human Murmur & Hearth Crackle
  playMarketTeastallMurmurAndHearth(options = {}) {
    this._v19NatureCounters.marketTeastallMurmurs += 1;
    if (!this._isSfxReady()) return { played: false, count: this._v19NatureCounters.marketTeastallMurmurs };
    const now = safeAudioTime(this.ctx.currentTime, 0);
    const vol = Math.max(0.004, Math.min(0.20, safeAudioFinite(options.volume, 0.055)));
    const pink = this._getPinkNoiseBuffer();
    if (!pink) return { played: false, count: this._v19NatureCounters.marketTeastallMurmurs };
    const out = this._createSpatialOutNode(options.pan || 0, this.exteriorAmbienceBus || this.sfxGain);

    // Warm low-mid human vocal formant cloud + tiny charcoal pop
    const src = this.ctx.createBufferSource();
    src.buffer = pink;
    const f1 = this.ctx.createBiquadFilter();
    f1.type = 'bandpass';
    f1.frequency.setValueAtTime(470, now);
    f1.Q.value = 3.2;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(vol, now + 0.18);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.72);
    src.connect(f1);
    f1.connect(g);
    g.connect(out);
    src.start(now);
    src.stop(now + 0.75);
    return { played: true, count: this._v19NatureCounters.marketTeastallMurmurs };
  }

  // [16A] Companion Pet Hunting Hound Light Happy Pant
  playCompanionHoundHappyPant(options = {}) {
    this._v19NatureCounters.houndHappyPants += 1;
    if (!this._isSfxReady()) return { played: false, count: this._v19NatureCounters.houndHappyPants };
    const now = safeAudioTime(this.ctx.currentTime, 0);
    const vol = Math.max(0.004, Math.min(0.16, safeAudioFinite(options.volume, 0.045)));
    const white = this._getWhiteNoiseBuffer();
    if (!white) return { played: false, count: this._v19NatureCounters.houndHappyPants };
    const out = this._createSpatialOutNode(options.pan || 0.15, this.sfxGain || this.masterGain);

    for (let b = 0; b < 3; b++) {
      const t0 = now + b * 0.21;
      const src = this.ctx.createBufferSource();
      src.buffer = white;
      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(b % 2 === 0 ? 680 : 860, t0);
      bp.Q.value = 2.1;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(vol, t0 + 0.035);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.13);
      src.connect(bp);
      bp.connect(g);
      g.connect(out);
      src.start(t0);
      src.stop(t0 + 0.14);
    }
    return { played: true, count: this._v19NatureCounters.houndHappyPants };
  }

  // [16B] Companion Domestic Cat Warm Rhythmic Purr
  playCompanionCatWarmPurr(options = {}) {
    this._v19NatureCounters.catWarmPurrs += 1;
    if (!this._isSfxReady()) return { played: false, count: this._v19NatureCounters.catWarmPurrs };
    const now = safeAudioTime(this.ctx.currentTime, 0);
    const vol = Math.max(0.005, Math.min(0.18, safeAudioFinite(options.volume, 0.052)));
    const dur = 0.85;
    const out = this._createSpatialOutNode(options.pan || -0.1, this.sfxGain || this.masterGain);

    const osc = this.ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(26.5, now);

    const warmTone = this.ctx.createOscillator();
    warmTone.type = 'sine';
    warmTone.frequency.setValueAtTime(108, now);

    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(210, now);

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(vol, now + 0.16);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    osc.connect(lp);
    warmTone.connect(lp);
    lp.connect(g);
    g.connect(out);
    osc.start(now);
    warmTone.start(now);
    osc.stop(now + dur + 0.02);
    warmTone.stop(now + dur + 0.02);
    return { played: true, count: this._v19NatureCounters.catWarmPurrs };
  }

  // Indoor Hearth Firewood Snap & Crackle
  playIndoorFireplaceCrackle(options = {}) {
    this._v19NatureCounters.indoorFireplaceCrackles += 1;
    if (!this._isSfxReady()) return { played: false, count: this._v19NatureCounters.indoorFireplaceCrackles };
    const now = safeAudioTime(this.ctx.currentTime, 0);
    const vol = Math.max(0.006, Math.min(0.22, safeAudioFinite(options.volume, 0.08)));
    const white = this._getWhiteNoiseBuffer();
    const out = this.interiorRoomBus || this.sfxGain || this.masterGain;
    if (white && out) {
      for (let i = 0; i < 2; i++) {
        const t0 = now + i * 0.09;
        const src = this.ctx.createBufferSource();
        src.buffer = white;
        const bp = this.ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(1650 + i * 740, t0);
        bp.Q.value = 3.0;
        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.0001, t0);
        g.gain.linearRampToValueAtTime(vol * (1 - i * 0.3), t0 + 0.003);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.036);
        src.connect(bp);
        bp.connect(g);
        g.connect(out);
        src.start(t0);
        src.stop(t0 + 0.042);
      }
    }
    return { played: true, count: this._v19NatureCounters.indoorFireplaceCrackles };
  }

  // Indoor Wooden Wall-Clock Escapement Tick-Tock
  playIndoorWoodenClockTickTock(options = {}) {
    this._v19NatureCounters.indoorClockTicks += 1;
    if (!this._isSfxReady()) return { played: false, count: this._v19NatureCounters.indoorClockTicks };
    const now = safeAudioTime(this.ctx.currentTime, 0);
    const vol = Math.max(0.004, Math.min(0.18, safeAudioFinite(options.volume, 0.055)));
    const out = this.interiorRoomBus || this.sfxGain || this.masterGain;
    for (const [dt, hz] of [[0.0, 1180], [0.5, 910]]) {
      const t0 = now + dt;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(hz, t0);
      osc.frequency.exponentialRampToValueAtTime(hz * 0.55, t0 + 0.018);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(vol, t0 + 0.002);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.025);
      osc.connect(g);
      g.connect(out);
      osc.start(t0);
      osc.stop(t0 + 0.03);
    }
    return { played: true, count: this._v19NatureCounters.indoorClockTicks };
  }

  // Indoor Warm Muffled Raindrop Patter on Overhead Clay/Slate Roof Tiles
  playIndoorRoofTileRainPatter(options = {}) {
    this._v19NatureCounters.indoorRoofRainPatters += 1;
    if (!this._isSfxReady()) return { played: false, count: this._v19NatureCounters.indoorRoofRainPatters };
    const prof = resolveIndoorRoofAcousticProfile(options.roofMaterial || this._indoorEnclosureState.roofMaterial);
    const now = safeAudioTime(this.ctx.currentTime, 0);
    const vol = Math.max(0.006, Math.min(0.24, safeAudioFinite(options.volume, 0.085)));
    const pink = this._getPinkNoiseBuffer();
    const out = this.interiorRoomBus || this.sfxGain || this.masterGain;
    if (pink && out) {
      for (let k = 0; k < 4; k++) {
        const t0 = now + k * 0.075;
        const src = this.ctx.createBufferSource();
        src.buffer = pink;
        const bp = this.ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(safeAudioFreq(prof.roofRainResonanceHz + ((k * 43) % 90)), t0);
        bp.Q.value = 2.6;
        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.0001, t0);
        g.gain.linearRampToValueAtTime(vol * (0.9 - k * 0.12), t0 + 0.006);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.068);
        src.connect(bp);
        bp.connect(g);
        g.connect(out);
        src.start(t0);
        src.stop(t0 + 0.075);
      }
    }
    return { played: true, roofMaterial: prof.id, count: this._v19NatureCounters.indoorRoofRainPatters };
  }

  // =========================================================================
  // V19 Smart Bardic Live Performance BGM Ducking (-11.5 dB / 0.4s -> 0.8s)
  // & 14 Expanded Spatial Ambience / Pelagic / Artisan Trade Foley Synthesizers
  // =========================================================================

  /**
   * Smartly ducks ONLY the global BGM score bus by -11.5 dB (linear ~0.2660725)
   * along a 0.4s exponential curve whenever the player free-plays any of the 12
   * instruments ([B]), auto-performs any of the 36 bardic repertoire songs, or
   * stands within <= 10m of a tavern resident bard — while preserving warm indoor
   * fireplace crackle and outdoor ocean surf / gentle night breeze beds un-ducked.
   * Restores global BGM along a 0.8s smooth exponential curve when stopped / > 10m.
   */
  setBardicLivePerformanceDucking(stateOrActive = false, extraOptions = {}) {
    const rawObj =
      stateOrActive && typeof stateOrActive === 'object'
        ? stateOrActive
        : extraOptions && typeof extraOptions === 'object'
          ? extraOptions
          : {};

    const immediate = Boolean(rawObj.immediate);
    const rawDist =
      rawObj.nearbyBardDistanceM ??
      rawObj.distanceToTavernBardM ??
      rawObj.bardDistanceMeters ??
      rawObj.distanceMeters;
    const parsedDist =
      rawDist !== undefined && rawDist !== null && Number.isFinite(Number(rawDist))
        ? Math.max(0, Number(rawDist))
        : null;
    const nearTavernBard =
      parsedDist !== null && parsedDist <= BARDIC_BGM_DUCKING_SPEC.tavernBardTriggerRadiusM;

    const freePlayActive = Boolean(rawObj.freePlayActive);
    const autoRepertoirePlaying = Boolean(rawObj.autoRepertoirePlaying);
    const isPlayerPerforming =
      typeof stateOrActive === 'boolean'
        ? stateOrActive
        : Boolean(
            rawObj.isPlayerPerforming ||
              freePlayActive ||
              autoRepertoirePlaying ||
              rawObj.active
          );

    const shouldDuck = Boolean(isPlayerPerforming || nearTavernBard);
    const wasActive = Boolean(this._bardicDuckingState?.active);

    const targetAttenuationDb = shouldDuck ? BARDIC_BGM_DUCKING_SPEC.attenuationDb : 0.0;
    const targetLinearGain = shouldDuck
      ? BARDIC_BGM_DUCKING_SPEC.duckLinearGain
      : BARDIC_BGM_DUCKING_SPEC.unityLinearGain;
    const rampDurationSec = immediate
      ? 0.0
      : shouldDuck
        ? BARDIC_BGM_DUCKING_SPEC.attackSec
        : BARDIC_BGM_DUCKING_SPEC.releaseSec;

    this._bardicDuckingState = {
      active: shouldDuck,
      isPlayerPerforming,
      freePlayActive,
      autoRepertoirePlaying,
      nearTavernBard,
      nearbyBardDistanceM: parsedDist,
      instrumentId: rawObj.instrumentId ? String(rawObj.instrumentId) : null,
      songId: rawObj.songId ? String(rawObj.songId) : null,
      targetAttenuationDb,
      targetLinearGain,
      rampDurationSec,
      preservesHearthAndOceanAmbience: true,
      transitionCount:
        (this._bardicDuckingState?.transitionCount || 0) + (wasActive !== shouldDuck ? 1 : 0),
    };

    if (this.bgmScoreBus?.gain && this.ctx && this.ctx.state !== 'closed') {
      const gParam = this.bgmScoreBus.gain;
      const now = safeAudioTime(this.ctx.currentTime, 0);
      const startVal = safeAudioPositive(
        gParam.value,
        shouldDuck ? BARDIC_BGM_DUCKING_SPEC.unityLinearGain : BARDIC_BGM_DUCKING_SPEC.duckLinearGain
      );
      const safeTarget = safeAudioPositive(targetLinearGain, 0.0001);

      if (typeof gParam.cancelScheduledValues === 'function') {
        gParam.cancelScheduledValues(now);
      }
      if (
        immediate ||
        rampDurationSec <= 0.001 ||
        typeof gParam.exponentialRampToValueAtTime !== 'function'
      ) {
        if (typeof gParam.setValueAtTime === 'function') {
          gParam.setValueAtTime(safeTarget, now);
        }
        gParam.value = safeTarget;
      } else {
        if (typeof gParam.setValueAtTime === 'function') {
          gParam.setValueAtTime(startVal, now);
        }
        gParam.exponentialRampToValueAtTime(
          safeTarget,
          safeAudioTime(now + rampDurationSec, now + 0.01)
        );
      }
    }

    return this.getBardicLivePerformanceDuckingState();
  }

  getBardicLivePerformanceDuckingState() {
    return {
      ...this._bardicDuckingState,
      currentBusLinearGain: this.bgmScoreBus?.gain
        ? safeAudioFinite(this.bgmScoreBus.gain.value, this._bardicDuckingState.targetLinearGain)
        : this._bardicDuckingState.targetLinearGain,
      hearthBusPreserved: Boolean(this.interiorRoomBus || this._layers?.fireGain),
      exteriorOceanBusPreserved: Boolean(this.exteriorAmbienceBus),
    };
  }

  _resolveSpatialFoleyOutAndGain(options = {}, defaultVol = 0.09, refDistM = 12.0, maxDistM = 95.0, preferOutdoorBus = true) {
    let atten = 1.0;
    let pan = safeAudioFinite(options.pan, 0);

    if (options.sourcePos && (options.listenerPos || this.listenerPos)) {
      const sp = computeSpatial3DAttenuationAndPan(
        options.sourcePos,
        options.listenerPos || this.listenerPos,
        {
          refDistance: refDistM,
          maxDistance: maxDistM,
          listenerYaw: options.listenerYaw ?? this.listenerPos?.yaw ?? 0,
        }
      );
      atten = safeAudioFinite(sp.gain, 1.0);
      if (options.pan === undefined) pan = safeAudioFinite(sp.pan, 0);
    } else if (options.distanceMeters !== undefined && options.distanceMeters !== null) {
      atten = computeInverseSquare3DWaterGain(
        safeAudioFinite(options.distanceMeters, 0),
        refDistM,
        maxDistM
      );
    }

    const baseVol = Math.max(0.002, Math.min(0.45, safeAudioFinite(options.volume, defaultVol)));
    const effectiveVol = Number((baseVol * atten).toFixed(6));
    const targetBus = preferOutdoorBus
      ? (this.exteriorAmbienceBus || this.sfxGain || this.masterGain)
      : (this.sfxGain || this.exteriorAmbienceBus || this.masterGain);
    const out = this._createSpatialOutNode(pan, targetBus);
    return {
      out,
      vol: effectiveVol,
      attenuation: Number(atten.toFixed(5)),
      pan: Number(Math.max(-1, Math.min(1, pan)).toFixed(3)),
      audible: effectiveVol >= 0.0008 && Boolean(out),
    };
  }

  // [17] Summer Night Firefly Meadow Cricket Soft Chorus & Grass Breeze (Clear Night Only)
  playSummerNightFireflyCricketChorus(options = {}) {
    this._v19SpatialFoleyCounters.summer_night_firefly_cricket_chorus += 1;
    const count = this._v19SpatialFoleyCounters.summer_night_firefly_cricket_chorus;
    if (!this._isSfxReady()) return { played: false, cueId: 'summer_night_firefly_cricket_chorus', count };

    if (options.enforceClearNightGate) {
      const hour = safeAudioFinite(options.hourOfDay, 21.5);
      const isNight = hour >= 18.0 || hour <= 5.0;
      const wp = resolveV18WeatherAcousticProfile(options.weatherId ?? this._weatherAcousticState?.weatherId);
      const isFairClear = wp.downpourStormWeight < 0.25 && wp.rainLeafDrizzleWeight < 0.3 && wp.blizzardHowlWeight < 0.2;
      if (!isNight || !isFairClear) {
        return { played: false, gatedByWeatherOrDaylight: true, cueId: 'summer_night_firefly_cricket_chorus', count };
      }
    }

    const sp = this._resolveSpatialFoleyOutAndGain(options, 0.052, 18.0, 140.0, true);
    if (!sp.audible) return { played: false, attenuatedOut: true, cueId: 'summer_night_firefly_cricket_chorus', count };

    const now = safeAudioTime(this.ctx.currentTime, 0);
    const white = this._getWhiteNoiseBuffer();

    // Layer A: Silky warm meadow tallgrass night breeze sigh
    if (white) {
      const breezeSrc = this.ctx.createBufferSource();
      breezeSrc.buffer = white;
      breezeSrc.loop = true;
      const breezeBp = this.ctx.createBiquadFilter();
      breezeBp.type = 'bandpass';
      breezeBp.frequency.setValueAtTime(690, now);
      breezeBp.frequency.linearRampToValueAtTime(930, now + 0.48);
      breezeBp.frequency.linearRampToValueAtTime(640, now + 1.05);
      breezeBp.Q.value = 1.35;
      const breezeG = this.ctx.createGain();
      breezeG.gain.setValueAtTime(0.0001, now);
      breezeG.gain.linearRampToValueAtTime(safeAudioPositive(sp.vol * 0.42), now + 0.34);
      breezeG.gain.exponentialRampToValueAtTime(0.0001, now + 1.12);
      breezeSrc.connect(breezeBp);
      breezeBp.connect(breezeG);
      breezeG.connect(sp.out);
      breezeSrc.start(now);
      breezeSrc.stop(now + 1.15);
    }

    // Layer B: Soft stereo duet of meadow firefly-grass autumn crickets (3920 Hz & 4440 Hz gentle pulses)
    const voices = [
      { baseOffset: 0.04, carrierHz: 3920, pulses: 4, pulseStep: 0.046, ampScale: 0.86 },
      { baseOffset: 0.38, carrierHz: 4440, pulses: 3, pulseStep: 0.052, ampScale: 0.64 },
    ];
    for (const v of voices) {
      for (let p = 0; p < v.pulses; p++) {
        const t0 = safeAudioTime(now + v.baseOffset + p * v.pulseStep);
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(safeAudioFreq(v.carrierHz + (p % 2) * 32), t0);
        g.gain.setValueAtTime(0.0001, t0);
        g.gain.linearRampToValueAtTime(safeAudioPositive(sp.vol * v.ampScale), t0 + 0.011);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.038);
        osc.connect(g);
        g.connect(sp.out);
        osc.start(t0);
        osc.stop(t0 + 0.042);
      }
    }

    return { played: true, cueId: 'summer_night_firefly_cricket_chorus', attenuation: sp.attenuation, count };
  }

  // [18] Seafaring Oak Hull Wave-Swell Woodgrain Creak & Bow Cutwater White-Foam Wash
  playSeafaringWoodenHullWaveCreak(options = {}) {
    this._v19SpatialFoleyCounters.seafaring_wooden_hull_wave_creak += 1;
    const count = this._v19SpatialFoleyCounters.seafaring_wooden_hull_wave_creak;
    if (!this._isSfxReady()) return { played: false, cueId: 'seafaring_wooden_hull_wave_creak', count };

    const sp = this._resolveSpatialFoleyOutAndGain(options, 0.105, 12.0, 96.0, true);
    if (!sp.audible) return { played: false, attenuatedOut: true, cueId: 'seafaring_wooden_hull_wave_creak', count };

    const now = safeAudioTime(this.ctx.currentTime, 0);
    const pink = this._getPinkNoiseBuffer();
    const white = this._getWhiteNoiseBuffer();

    // Layer A: Oak hull ribs torsional stick-slip woodgrain groan across dual timber formants
    const grainOsc = this.ctx.createOscillator();
    grainOsc.type = 'sawtooth';
    grainOsc.frequency.setValueAtTime(38, now);
    grainOsc.frequency.linearRampToValueAtTime(66, now + 0.28);
    grainOsc.frequency.linearRampToValueAtTime(43, now + 0.68);

    const formantA = this.ctx.createBiquadFilter();
    formantA.type = 'bandpass';
    formantA.frequency.setValueAtTime(485, now);
    formantA.frequency.linearRampToValueAtTime(620, now + 0.34);
    formantA.Q.value = 5.8;

    const formantB = this.ctx.createBiquadFilter();
    formantB.type = 'bandpass';
    formantB.frequency.setValueAtTime(835, now);
    formantB.Q.value = 6.4;

    const creakG = this.ctx.createGain();
    creakG.gain.setValueAtTime(0.0001, now);
    creakG.gain.linearRampToValueAtTime(safeAudioPositive(sp.vol * 0.78), now + 0.12);
    creakG.gain.exponentialRampToValueAtTime(0.0001, now + 0.72);

    grainOsc.connect(formantA);
    grainOsc.connect(formantB);
    formantA.connect(creakG);
    formantB.connect(creakG);
    creakG.connect(sp.out);
    grainOsc.start(now);
    grainOsc.stop(now + 0.75);

    // Layer B: Bow cutwater parting ocean swell + whitewater foam hiss
    if (pink && white) {
      const waveSrc = this.ctx.createBufferSource();
      waveSrc.buffer = pink;
      waveSrc.loop = true;
      const waveBp = this.ctx.createBiquadFilter();
      waveBp.type = 'bandpass';
      waveBp.frequency.setValueAtTime(195, now + 0.04);
      waveBp.frequency.linearRampToValueAtTime(450, now + 0.26);
      waveBp.frequency.exponentialRampToValueAtTime(180, now + 0.74);
      waveBp.Q.value = 1.4;
      const waveG = this.ctx.createGain();
      waveG.gain.setValueAtTime(0.0001, now + 0.04);
      waveG.gain.linearRampToValueAtTime(safeAudioPositive(sp.vol * 0.85), now + 0.16);
      waveG.gain.exponentialRampToValueAtTime(0.0001, now + 0.78);
      waveSrc.connect(waveBp);
      waveBp.connect(waveG);
      waveG.connect(sp.out);
      waveSrc.start(now + 0.04);
      waveSrc.stop(now + 0.81);

      const foamSrc = this.ctx.createBufferSource();
      foamSrc.buffer = white;
      foamSrc.loop = true;
      const foamHp = this.ctx.createBiquadFilter();
      foamHp.type = 'highpass';
      foamHp.frequency.setValueAtTime(1860, now + 0.12);
      const foamG = this.ctx.createGain();
      foamG.gain.setValueAtTime(0.0001, now + 0.12);
      foamG.gain.linearRampToValueAtTime(safeAudioPositive(sp.vol * 0.42), now + 0.22);
      foamG.gain.exponentialRampToValueAtTime(0.0001, now + 0.76);
      foamSrc.connect(foamHp);
      foamHp.connect(foamG);
      foamG.connect(sp.out);
      foamSrc.start(now + 0.12);
      foamSrc.stop(now + 0.79);
    }

    return { played: true, cueId: 'seafaring_wooden_hull_wave_creak', attenuation: sp.attenuation, count };
  }

  // [19] Lateen / Square Canvas Sail Catching Wind & Luffing Snap
  playCanvasSailWindSnap(options = {}) {
    this._v19SpatialFoleyCounters.canvas_sail_wind_snap += 1;
    const count = this._v19SpatialFoleyCounters.canvas_sail_wind_snap;
    if (!this._isSfxReady()) return { played: false, cueId: 'canvas_sail_wind_snap', count };

    const sp = this._resolveSpatialFoleyOutAndGain(options, 0.115, 14.0, 110.0, true);
    if (!sp.audible) return { played: false, attenuatedOut: true, cueId: 'canvas_sail_wind_snap', count };

    const now = safeAudioTime(this.ctx.currentTime, 0);
    const pink = this._getPinkNoiseBuffer();
    const white = this._getWhiteNoiseBuffer();

    // Layer A: Heavy flax-canvas belly tautness membrane thump as wind fills the sail
    const bellyOsc = this.ctx.createOscillator();
    bellyOsc.type = 'triangle';
    bellyOsc.frequency.setValueAtTime(94, now + 0.08);
    bellyOsc.frequency.exponentialRampToValueAtTime(44, now + 0.32);
    const bellyG = this.ctx.createGain();
    bellyG.gain.setValueAtTime(0.0001, now + 0.08);
    bellyG.gain.linearRampToValueAtTime(safeAudioPositive(sp.vol * 0.95), now + 0.105);
    bellyG.gain.exponentialRampToValueAtTime(0.0001, now + 0.36);
    bellyOsc.connect(bellyG);
    bellyG.connect(sp.out);
    bellyOsc.start(now + 0.08);
    bellyOsc.stop(now + 0.39);

    // Layer B: Rapid 3-pulse luffing canvas cloth snap + wind-rush sweep
    if (white && pink) {
      for (let k = 0; k < 3; k++) {
        const t0 = safeAudioTime(now + k * 0.068);
        const snapSrc = this.ctx.createBufferSource();
        snapSrc.buffer = white;
        const bp = this.ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(safeAudioFreq(1080 + k * 280), t0);
        bp.Q.value = 2.4;
        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.0001, t0);
        g.gain.linearRampToValueAtTime(safeAudioPositive(sp.vol * (0.72 + k * 0.12)), t0 + 0.006);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.058);
        snapSrc.connect(bp);
        bp.connect(g);
        g.connect(sp.out);
        snapSrc.start(t0);
        snapSrc.stop(t0 + 0.064);
      }

      const gustSrc = this.ctx.createBufferSource();
      gustSrc.buffer = pink;
      gustSrc.loop = true;
      const gustBp = this.ctx.createBiquadFilter();
      gustBp.type = 'bandpass';
      gustBp.frequency.setValueAtTime(420, now);
      gustBp.frequency.exponentialRampToValueAtTime(1180, now + 0.18);
      gustBp.frequency.exponentialRampToValueAtTime(380, now + 0.56);
      gustBp.Q.value = 1.65;
      const gustG = this.ctx.createGain();
      gustG.gain.setValueAtTime(0.0001, now);
      gustG.gain.linearRampToValueAtTime(safeAudioPositive(sp.vol * 0.65), now + 0.14);
      gustG.gain.exponentialRampToValueAtTime(0.0001, now + 0.58);
      gustSrc.connect(gustBp);
      gustBp.connect(gustG);
      gustG.connect(sp.out);
      gustSrc.start(now);
      gustSrc.stop(now + 0.61);
    }

    return { played: true, cueId: 'canvas_sail_wind_snap', attenuation: sp.attenuation, count };
  }

  // [20] Distant Pelagic Baleen Whale Surfacing Blowhole Spout & Deep-Sea Song Resonance
  playDistantBaleenWhaleSpoutAndCall(options = {}) {
    this._v19SpatialFoleyCounters.distant_baleen_whale_spout_and_call += 1;
    const count = this._v19SpatialFoleyCounters.distant_baleen_whale_spout_and_call;
    if (!this._isSfxReady()) return { played: false, cueId: 'distant_baleen_whale_spout_and_call', count };

    const sp = this._resolveSpatialFoleyOutAndGain(options, 0.092, 36.0, 320.0, true);
    if (!sp.audible) return { played: false, attenuatedOut: true, cueId: 'distant_baleen_whale_spout_and_call', count };

    const now = safeAudioTime(this.ctx.currentTime, 0);
    const pink = this._getPinkNoiseBuffer();

    // Phase 1: Surfacing pressurized blowhole water-column mist exhale
    if (pink) {
      const spoutSrc = this.ctx.createBufferSource();
      spoutSrc.buffer = pink;
      spoutSrc.loop = true;
      const spoutBp = this.ctx.createBiquadFilter();
      spoutBp.type = 'bandpass';
      spoutBp.frequency.setValueAtTime(310, now);
      spoutBp.frequency.exponentialRampToValueAtTime(1420, now + 0.16);
      spoutBp.frequency.exponentialRampToValueAtTime(480, now + 0.68);
      spoutBp.Q.value = 2.1;
      const spoutG = this.ctx.createGain();
      spoutG.gain.setValueAtTime(0.0001, now);
      spoutG.gain.linearRampToValueAtTime(safeAudioPositive(sp.vol * 0.62), now + 0.09);
      spoutG.gain.exponentialRampToValueAtTime(0.0001, now + 0.72);
      spoutSrc.connect(spoutBp);
      spoutBp.connect(spoutG);
      spoutG.connect(sp.out);
      spoutSrc.start(now);
      spoutSrc.stop(now + 0.75);
    }

    // Phase 2: Long haunting baleen whale pelagic glissando call with sub-chest harmonic & reverb
    const callStart = safeAudioTime(now + 0.42);
    const callDur = 1.95;
    const fundOsc = this.ctx.createOscillator();
    const subOsc = this.ctx.createOscillator();
    const overtoneOsc = this.ctx.createOscillator();

    fundOsc.type = 'sawtooth';
    subOsc.type = 'sine';
    overtoneOsc.type = 'triangle';

    fundOsc.frequency.setValueAtTime(158, callStart);
    fundOsc.frequency.exponentialRampToValueAtTime(236, callStart + 0.58);
    fundOsc.frequency.exponentialRampToValueAtTime(116, callStart + 1.42);
    fundOsc.frequency.exponentialRampToValueAtTime(88, callStart + callDur);

    subOsc.frequency.setValueAtTime(79, callStart);
    subOsc.frequency.exponentialRampToValueAtTime(118, callStart + 0.58);
    subOsc.frequency.exponentialRampToValueAtTime(58, callStart + callDur);

    overtoneOsc.frequency.setValueAtTime(316, callStart);
    overtoneOsc.frequency.exponentialRampToValueAtTime(472, callStart + 0.58);
    overtoneOsc.frequency.exponentialRampToValueAtTime(176, callStart + callDur);

    const oceanLp = this.ctx.createBiquadFilter();
    oceanLp.type = 'lowpass';
    oceanLp.frequency.setValueAtTime(440, callStart);
    oceanLp.frequency.linearRampToValueAtTime(680, callStart + 0.62);
    oceanLp.frequency.exponentialRampToValueAtTime(290, callStart + callDur);
    oceanLp.Q.value = 2.4;

    const overMix = this.ctx.createGain();
    overMix.gain.value = 0.28;
    const callEnv = this.ctx.createGain();
    callEnv.gain.setValueAtTime(0.0001, callStart);
    callEnv.gain.linearRampToValueAtTime(safeAudioPositive(sp.vol), callStart + 0.36);
    callEnv.gain.setValueAtTime(safeAudioPositive(sp.vol * 0.82), callStart + 1.15);
    callEnv.gain.exponentialRampToValueAtTime(0.0001, callStart + callDur);

    fundOsc.connect(oceanLp);
    subOsc.connect(oceanLp);
    overtoneOsc.connect(overMix);
    overMix.connect(oceanLp);
    oceanLp.connect(callEnv);
    callEnv.connect(sp.out);
    if (this.reverbPreDelay) {
      const revSend = this.ctx.createGain();
      revSend.gain.value = 0.76;
      callEnv.connect(revSend);
      revSend.connect(this.reverbPreDelay);
    }

    fundOsc.start(callStart);
    subOsc.start(callStart);
    overtoneOsc.start(callStart);
    fundOsc.stop(callStart + callDur + 0.05);
    subOsc.stop(callStart + callDur + 0.05);
    overtoneOsc.stop(callStart + callDur + 0.05);

    return { played: true, cueId: 'distant_baleen_whale_spout_and_call', attenuation: sp.attenuation, count };
  }

  // [21] Sparse Subterranean Cavern Stalactite Drip Multi-Echo & Distant Dark-River Rumble
  playSubterraneanDarkRiverDripEcho(options = {}) {
    this._v19SpatialFoleyCounters.subterranean_dark_river_drip_echo += 1;
    const count = this._v19SpatialFoleyCounters.subterranean_dark_river_drip_echo;
    if (!this._isSfxReady()) return { played: false, cueId: 'subterranean_dark_river_drip_echo', count };

    const sp = this._resolveSpatialFoleyOutAndGain(options, 0.088, 16.0, 150.0, false);
    if (!sp.audible) return { played: false, attenuatedOut: true, cueId: 'subterranean_dark_river_drip_echo', count };

    const now = safeAudioTime(this.ctx.currentTime, 0);
    const pink = this._getPinkNoiseBuffer();

    // Layer A: Distant subterranean dark-river low-frequency cavern rumble
    if (pink) {
      const riverSrc = this.ctx.createBufferSource();
      riverSrc.buffer = pink;
      riverSrc.loop = true;
      const riverLp = this.ctx.createBiquadFilter();
      riverLp.type = 'lowpass';
      riverLp.frequency.setValueAtTime(125, now);
      riverLp.Q.value = 1.85;
      const riverG = this.ctx.createGain();
      riverG.gain.setValueAtTime(0.0001, now);
      riverG.gain.linearRampToValueAtTime(safeAudioPositive(sp.vol * 0.58), now + 0.28);
      riverG.gain.exponentialRampToValueAtTime(0.0001, now + 1.18);
      riverSrc.connect(riverLp);
      riverLp.connect(riverG);
      riverG.connect(sp.out);
      riverSrc.start(now);
      riverSrc.stop(now + 1.22);
    }

    // Layer B: Primary stalactite Helmholtz waterdrop + 3 decaying limestone vault slapback echoes
    const taps = [
      { dt: 0.0, f0: 910, f1: 1490, gainMul: 1.0 },
      { dt: 0.19, f0: 895, f1: 1450, gainMul: 0.46 },
      { dt: 0.41, f0: 875, f1: 1410, gainMul: 0.24 },
      { dt: 0.66, f0: 850, f1: 1360, gainMul: 0.12 },
    ];
    for (const tap of taps) {
      const t0 = safeAudioTime(now + tap.dt);
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(safeAudioFreq(tap.f0), t0);
      osc.frequency.exponentialRampToValueAtTime(safeAudioFreq(tap.f1), t0 + 0.056);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(safeAudioPositive(sp.vol * tap.gainMul), t0 + 0.005);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.095);
      osc.connect(g);
      g.connect(sp.out);
      if (this.reverbPreDelay && tap.dt === 0.0) {
        const send = this.ctx.createGain();
        send.gain.value = 0.82;
        g.connect(send);
        send.connect(this.reverbPreDelay);
      }
      osc.start(t0);
      osc.stop(t0 + 0.105);
    }

    return { played: true, cueId: 'subterranean_dark_river_drip_echo', attenuation: sp.attenuation, count };
  }

  // [22] Mining Pickaxe Heavy Rock Impact & Ore-Crystal High-Frequency Harmonic Feedback
  playMiningPickaxeOreCrystalStrike(options = {}) {
    this._v19SpatialFoleyCounters.mining_pickaxe_ore_crystal_strike += 1;
    const count = this._v19SpatialFoleyCounters.mining_pickaxe_ore_crystal_strike;
    if (!this._isSfxReady()) return { played: false, cueId: 'mining_pickaxe_ore_crystal_strike', count };

    const sp = this._resolveSpatialFoleyOutAndGain(options, 0.145, 9.0, 76.0, false);
    if (!sp.audible) return { played: false, attenuatedOut: true, cueId: 'mining_pickaxe_ore_crystal_strike', count };

    const now = safeAudioTime(this.ctx.currentTime, 0);
    const white = this._getWhiteNoiseBuffer();

    // Layer A: Heavy basalt/granite rock thud + crushed stone grit transient
    const rockOsc = this.ctx.createOscillator();
    rockOsc.type = 'triangle';
    rockOsc.frequency.setValueAtTime(146, now);
    rockOsc.frequency.exponentialRampToValueAtTime(48, now + 0.11);
    const rockG = this.ctx.createGain();
    rockG.gain.setValueAtTime(0.0001, now);
    rockG.gain.linearRampToValueAtTime(safeAudioPositive(sp.vol * 0.95), now + 0.004);
    rockG.gain.exponentialRampToValueAtTime(0.0001, now + 0.13);
    rockOsc.connect(rockG);
    rockG.connect(sp.out);
    rockOsc.start(now);
    rockOsc.stop(now + 0.14);

    if (white) {
      const gritSrc = this.ctx.createBufferSource();
      gritSrc.buffer = white;
      const gritBp = this.ctx.createBiquadFilter();
      gritBp.type = 'bandpass';
      gritBp.frequency.setValueAtTime(1480, now);
      gritBp.Q.value = 1.9;
      const gritG = this.ctx.createGain();
      gritG.gain.setValueAtTime(0.0001, now);
      gritG.gain.linearRampToValueAtTime(safeAudioPositive(sp.vol * 0.65), now + 0.003);
      gritG.gain.exponentialRampToValueAtTime(0.0001, now + 0.075);
      gritSrc.connect(gritBp);
      gritBp.connect(gritG);
      gritG.connect(sp.out);
      gritSrc.start(now);
      gritSrc.stop(now + 0.082);
    }

    // Layer B: Forged steel pick-head metallic clang + Layer C: Ore crystal cluster shimmering partials
    const crystalPartials = [
      { freq: 1720, ratio: 0.55, dur: 0.16, delay: 0.002, type: 'triangle' },
      { freq: 2637.02, ratio: 0.62, dur: 0.42, delay: 0.012, type: 'sine' },
      { freq: 3520.0, ratio: 0.46, dur: 0.48, delay: 0.022, type: 'sine' },
      { freq: 4698.63, ratio: 0.34, dur: 0.52, delay: 0.034, type: 'sine' },
      { freq: 5873.3, ratio: 0.22, dur: 0.38, delay: 0.045, type: 'sine' },
    ];
    for (const p of crystalPartials) {
      const t0 = safeAudioTime(now + p.delay);
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = p.type;
      osc.frequency.setValueAtTime(safeAudioFreq(p.freq), t0);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(safeAudioPositive(sp.vol * p.ratio), t0 + 0.003);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + p.dur);
      osc.connect(g);
      g.connect(sp.out);
      if (this.reverbPreDelay && p.type === 'sine') {
        const send = this.ctx.createGain();
        send.gain.value = 0.42;
        g.connect(send);
        send.connect(this.reverbPreDelay);
      }
      osc.start(t0);
      osc.stop(t0 + p.dur + 0.02);
    }

    return { played: true, cueId: 'mining_pickaxe_ore_crystal_strike', attenuation: sp.attenuation, count };
  }

  // [23] Blast Furnace Cowhide Bellows Double-Stroke Breath & 1380C Coke-Flame Roar
  playBlastFurnaceBellowsAndRoar(options = {}) {
    this._v19SpatialFoleyCounters.blast_furnace_bellows_and_roar += 1;
    const count = this._v19SpatialFoleyCounters.blast_furnace_bellows_and_roar;
    if (!this._isSfxReady()) return { played: false, cueId: 'blast_furnace_bellows_and_roar', count };

    const sp = this._resolveSpatialFoleyOutAndGain(options, 0.135, 12.0, 95.0, true);
    if (!sp.audible) return { played: false, attenuatedOut: true, cueId: 'blast_furnace_bellows_and_roar', count };

    const now = safeAudioTime(this.ctx.currentTime, 0);
    const pink = this._getPinkNoiseBuffer();

    // Layer A: Leather bellows wooden hinge creak + forceful air-blast stroke
    const hingeOsc = this.ctx.createOscillator();
    hingeOsc.type = 'sawtooth';
    hingeOsc.frequency.setValueAtTime(144, now);
    hingeOsc.frequency.linearRampToValueAtTime(106, now + 0.22);
    const hingeBp = this.ctx.createBiquadFilter();
    hingeBp.type = 'bandpass';
    hingeBp.frequency.setValueAtTime(520, now);
    hingeBp.Q.value = 4.2;
    const hingeG = this.ctx.createGain();
    hingeG.gain.setValueAtTime(0.0001, now);
    hingeG.gain.linearRampToValueAtTime(safeAudioPositive(sp.vol * 0.36), now + 0.05);
    hingeG.gain.exponentialRampToValueAtTime(0.0001, now + 0.24);
    hingeOsc.connect(hingeBp);
    hingeBp.connect(hingeG);
    hingeG.connect(sp.out);
    hingeOsc.start(now);
    hingeOsc.stop(now + 0.26);

    if (pink) {
      // Bellows air-jet whoosh
      const airSrc = this.ctx.createBufferSource();
      airSrc.buffer = pink;
      airSrc.loop = true;
      const airBp = this.ctx.createBiquadFilter();
      airBp.type = 'bandpass';
      airBp.frequency.setValueAtTime(250, now);
      airBp.frequency.exponentialRampToValueAtTime(790, now + 0.28);
      airBp.frequency.exponentialRampToValueAtTime(290, now + 0.68);
      airBp.Q.value = 1.75;
      const airG = this.ctx.createGain();
      airG.gain.setValueAtTime(0.0001, now);
      airG.gain.linearRampToValueAtTime(safeAudioPositive(sp.vol * 0.74), now + 0.2);
      airG.gain.exponentialRampToValueAtTime(0.0001, now + 0.72);
      airSrc.connect(airBp);
      airBp.connect(airG);
      airG.connect(sp.out);
      airSrc.start(now);
      airSrc.stop(now + 0.75);

      // Layer B: 1380C refractory furnace chamber deep combustion surge
      const roarSrc = this.ctx.createBufferSource();
      roarSrc.buffer = pink;
      roarSrc.loop = true;
      const roarLp = this.ctx.createBiquadFilter();
      roarLp.type = 'lowpass';
      roarLp.frequency.setValueAtTime(165, now + 0.1);
      roarLp.frequency.linearRampToValueAtTime(340, now + 0.42);
      roarLp.frequency.exponentialRampToValueAtTime(140, now + 0.96);
      roarLp.Q.value = 1.9;
      const roarG = this.ctx.createGain();
      roarG.gain.setValueAtTime(0.0001, now + 0.1);
      roarG.gain.linearRampToValueAtTime(safeAudioPositive(sp.vol * 0.96), now + 0.36);
      roarG.gain.exponentialRampToValueAtTime(0.0001, now + 1.0);
      roarSrc.connect(roarLp);
      roarLp.connect(roarG);
      roarG.connect(sp.out);
      roarSrc.start(now + 0.1);
      roarSrc.stop(now + 1.04);
    }

    return { played: true, cueId: 'blast_furnace_bellows_and_roar', attenuation: sp.attenuation, count };
  }

  // [24] Red-Hot Molten Crucible Iron Pouring into Green-Sand Mold Low Boil & Sear Hiss
  playMoltenCrucibleSandMoldSizzle(options = {}) {
    this._v19SpatialFoleyCounters.molten_crucible_sand_mold_sizzle += 1;
    const count = this._v19SpatialFoleyCounters.molten_crucible_sand_mold_sizzle;
    if (!this._isSfxReady()) return { played: false, cueId: 'molten_crucible_sand_mold_sizzle', count };

    const sp = this._resolveSpatialFoleyOutAndGain(options, 0.13, 10.0, 80.0, true);
    if (!sp.audible) return { played: false, attenuatedOut: true, cueId: 'molten_crucible_sand_mold_sizzle', count };

    const now = safeAudioTime(this.ctx.currentTime, 0);
    const pink = this._getPinkNoiseBuffer();
    const white = this._getWhiteNoiseBuffer();

    // Layer A: Dense molten-metal low-frequency thermal boil rumble
    const boilOsc = this.ctx.createOscillator();
    boilOsc.type = 'triangle';
    boilOsc.frequency.setValueAtTime(86, now);
    boilOsc.frequency.linearRampToValueAtTime(124, now + 0.25);
    boilOsc.frequency.exponentialRampToValueAtTime(62, now + 0.88);
    const boilG = this.ctx.createGain();
    boilG.gain.setValueAtTime(0.0001, now);
    boilG.gain.linearRampToValueAtTime(safeAudioPositive(sp.vol * 0.68), now + 0.12);
    boilG.gain.exponentialRampToValueAtTime(0.0001, now + 0.9);
    boilOsc.connect(boilG);
    boilG.connect(sp.out);
    boilOsc.start(now);
    boilOsc.stop(now + 0.93);

    // Layer B: Intense silica-sand moisture vaporizing sear hiss
    if (pink && white) {
      const searSrc = this.ctx.createBufferSource();
      searSrc.buffer = white;
      searSrc.loop = true;
      const searBp = this.ctx.createBiquadFilter();
      searBp.type = 'bandpass';
      searBp.frequency.setValueAtTime(1750, now);
      searBp.frequency.exponentialRampToValueAtTime(3850, now + 0.18);
      searBp.frequency.exponentialRampToValueAtTime(2050, now + 0.86);
      searBp.Q.value = 1.15;
      const searG = this.ctx.createGain();
      searG.gain.setValueAtTime(0.0001, now);
      searG.gain.linearRampToValueAtTime(safeAudioPositive(sp.vol * 0.88), now + 0.06);
      searG.gain.exponentialRampToValueAtTime(0.0001, now + 0.9);
      searSrc.connect(searBp);
      searBp.connect(searG);
      searG.connect(sp.out);
      searSrc.start(now);
      searSrc.stop(now + 0.93);
    }

    return { played: true, cueId: 'molten_crucible_sand_mold_sizzle', attenuation: sp.attenuation, count };
  }

  // [25] Bluestone Apothecary Mortar & Pestle Grinding Petals and Herbs
  playBluestoneMortarHerbGrind(options = {}) {
    this._v19SpatialFoleyCounters.bluestone_mortar_herb_grind += 1;
    const count = this._v19SpatialFoleyCounters.bluestone_mortar_herb_grind;
    if (!this._isSfxReady()) return { played: false, cueId: 'bluestone_mortar_herb_grind', count };

    const sp = this._resolveSpatialFoleyOutAndGain(options, 0.095, 7.0, 48.0, false);
    if (!sp.audible) return { played: false, attenuatedOut: true, cueId: 'bluestone_mortar_herb_grind', count };

    const now = safeAudioTime(this.ctx.currentTime, 0);
    const white = this._getWhiteNoiseBuffer();
    const pink = this._getPinkNoiseBuffer();

    // Two rhythmic circular bluestone grinding strokes + crisp dried-herb stem crunches
    if (white && pink) {
      for (let stroke = 0; stroke < 2; stroke++) {
        const t0 = safeAudioTime(now + stroke * 0.34);
        const stoneSrc = this.ctx.createBufferSource();
        stoneSrc.buffer = pink;
        stoneSrc.loop = true;
        const stoneBp = this.ctx.createBiquadFilter();
        stoneBp.type = 'bandpass';
        stoneBp.frequency.setValueAtTime(1180, t0);
        stoneBp.frequency.linearRampToValueAtTime(1960, t0 + 0.14);
        stoneBp.frequency.linearRampToValueAtTime(1260, t0 + 0.29);
        stoneBp.Q.value = 2.65;
        const stoneG = this.ctx.createGain();
        stoneG.gain.setValueAtTime(0.0001, t0);
        stoneG.gain.linearRampToValueAtTime(safeAudioPositive(sp.vol * 0.86), t0 + 0.08);
        stoneG.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.3);
        stoneSrc.connect(stoneBp);
        stoneBp.connect(stoneG);
        stoneG.connect(sp.out);
        stoneSrc.start(t0);
        stoneSrc.stop(t0 + 0.32);

        const herbSrc = this.ctx.createBufferSource();
        herbSrc.buffer = white;
        const herbBp = this.ctx.createBiquadFilter();
        herbBp.type = 'bandpass';
        herbBp.frequency.setValueAtTime(3250 + stroke * 380, t0 + 0.06);
        herbBp.Q.value = 3.8;
        const herbG = this.ctx.createGain();
        herbG.gain.setValueAtTime(0.0001, t0 + 0.06);
        herbG.gain.linearRampToValueAtTime(safeAudioPositive(sp.vol * 0.48), t0 + 0.07);
        herbG.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.125);
        herbSrc.connect(herbBp);
        herbBp.connect(herbG);
        herbG.connect(sp.out);
        herbSrc.start(t0 + 0.06);
        herbSrc.stop(t0 + 0.135);
      }
    }

    return { played: true, cueId: 'bluestone_mortar_herb_grind', attenuation: sp.attenuation, count };
  }

  // [26] Glass Alembic Retort Gentle Simmer Bubbles & Condenser Distillate Ping
  playAlembicRetortSimmerBubble(options = {}) {
    this._v19SpatialFoleyCounters.alembic_retort_simmer_bubble += 1;
    const count = this._v19SpatialFoleyCounters.alembic_retort_simmer_bubble;
    if (!this._isSfxReady()) return { played: false, cueId: 'alembic_retort_simmer_bubble', count };

    const sp = this._resolveSpatialFoleyOutAndGain(options, 0.088, 7.0, 48.0, false);
    if (!sp.audible) return { played: false, attenuatedOut: true, cueId: 'alembic_retort_simmer_bubble', count };

    const now = safeAudioTime(this.ctx.currentTime, 0);

    // 5 rising Helmholtz borosilicate-flask liquid bubbles ('gudu-gudu')
    const bubbles = [
      { dt: 0.0, f0: 255, f1: 540, dur: 0.052, mul: 0.85 },
      { dt: 0.085, f0: 310, f1: 680, dur: 0.046, mul: 0.76 },
      { dt: 0.18, f0: 235, f1: 495, dur: 0.056, mul: 0.92 },
      { dt: 0.29, f0: 345, f1: 760, dur: 0.044, mul: 0.72 },
      { dt: 0.40, f0: 285, f1: 615, dur: 0.05, mul: 0.80 },
    ];
    for (const b of bubbles) {
      const t0 = safeAudioTime(now + b.dt);
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(safeAudioFreq(b.f0), t0);
      osc.frequency.exponentialRampToValueAtTime(safeAudioFreq(b.f1), t0 + b.dur);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(safeAudioPositive(sp.vol * b.mul), t0 + 0.007);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + b.dur + 0.008);
      osc.connect(g);
      g.connect(sp.out);
      osc.start(t0);
      osc.stop(t0 + b.dur + 0.015);
    }

    // Delicate glass condenser distillate drop ping into receiving phial
    const pingT = safeAudioTime(now + 0.5);
    const glassOsc = this.ctx.createOscillator();
    const glassG = this.ctx.createGain();
    glassOsc.type = 'sine';
    glassOsc.frequency.setValueAtTime(2240, pingT);
    glassOsc.frequency.exponentialRampToValueAtTime(2310, pingT + 0.09);
    glassG.gain.setValueAtTime(0.0001, pingT);
    glassG.gain.linearRampToValueAtTime(safeAudioPositive(sp.vol * 0.44), pingT + 0.003);
    glassG.gain.exponentialRampToValueAtTime(0.0001, pingT + 0.14);
    glassOsc.connect(glassG);
    glassG.connect(sp.out);
    glassOsc.start(pingT);
    glassOsc.stop(pingT + 0.15);

    return { played: true, cueId: 'alembic_retort_simmer_bubble', attenuation: sp.attenuation, count };
  }

  // [27] Tailor Dye-Workshop Stone Indigo Vat Cloth Dip, Swirl & Wringing Droplets
  playDyeVatClothDipSplash(options = {}) {
    this._v19SpatialFoleyCounters.dye_vat_cloth_dip_splash += 1;
    const count = this._v19SpatialFoleyCounters.dye_vat_cloth_dip_splash;
    if (!this._isSfxReady()) return { played: false, cueId: 'dye_vat_cloth_dip_splash', count };

    const sp = this._resolveSpatialFoleyOutAndGain(options, 0.105, 8.5, 60.0, true);
    if (!sp.audible) return { played: false, attenuatedOut: true, cueId: 'dye_vat_cloth_dip_splash', count };

    const now = safeAudioTime(this.ctx.currentTime, 0);
    const pink = this._getPinkNoiseBuffer();

    // Layer A: Wet silk/linen bolt plunging and swirling inside stone dye vat
    if (pink) {
      const sloshSrc = this.ctx.createBufferSource();
      sloshSrc.buffer = pink;
      sloshSrc.loop = true;
      const sloshBp = this.ctx.createBiquadFilter();
      sloshBp.type = 'bandpass';
      sloshBp.frequency.setValueAtTime(240, now);
      sloshBp.frequency.exponentialRampToValueAtTime(660, now + 0.18);
      sloshBp.frequency.exponentialRampToValueAtTime(275, now + 0.54);
      sloshBp.Q.value = 1.85;
      const sloshG = this.ctx.createGain();
      sloshG.gain.setValueAtTime(0.0001, now);
      sloshG.gain.linearRampToValueAtTime(safeAudioPositive(sp.vol * 0.92), now + 0.09);
      sloshG.gain.exponentialRampToValueAtTime(0.0001, now + 0.56);
      sloshSrc.connect(sloshBp);
      sloshBp.connect(sloshG);
      sloshG.connect(sp.out);
      sloshSrc.start(now);
      sloshSrc.stop(now + 0.59);
    }

    // Layer B: Lifted dyed cloth liquid drips back into vat surface
    for (let d = 0; d < 3; d++) {
      const t0 = safeAudioTime(now + 0.44 + d * 0.095);
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      const f0 = 710 + d * 95;
      osc.frequency.setValueAtTime(safeAudioFreq(f0), t0);
      osc.frequency.exponentialRampToValueAtTime(safeAudioFreq(f0 * 1.52), t0 + 0.044);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(safeAudioPositive(sp.vol * (0.58 - d * 0.12)), t0 + 0.005);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.056);
      osc.connect(g);
      g.connect(sp.out);
      osc.start(t0);
      osc.stop(t0 + 0.062);
    }

    return { played: true, cueId: 'dye_vat_cloth_dip_splash', attenuation: sp.attenuation, count };
  }

  // [28] Grand Restaurant Sizzling Black Cast-Iron Steak Platter & Blue-White Porcelain Clatter
  playRestaurantSizzlingSkilletAndClatter(options = {}) {
    this._v19SpatialFoleyCounters.restaurant_sizzling_skillet_and_clatter += 1;
    const count = this._v19SpatialFoleyCounters.restaurant_sizzling_skillet_and_clatter;
    if (!this._isSfxReady()) return { played: false, cueId: 'restaurant_sizzling_skillet_and_clatter', count };

    const sp = this._resolveSpatialFoleyOutAndGain(options, 0.11, 10.0, 72.0, false);
    if (!sp.audible) return { played: false, attenuatedOut: true, cueId: 'restaurant_sizzling_skillet_and_clatter', count };

    const now = safeAudioTime(this.ctx.currentTime, 0);
    const white = this._getWhiteNoiseBuffer();

    // Layer A: Black cast-iron steak platter sizzling butter & gravy aroma sear + oil micro-pops
    if (white) {
      const searSrc = this.ctx.createBufferSource();
      searSrc.buffer = white;
      searSrc.loop = true;
      const searBp = this.ctx.createBiquadFilter();
      searBp.type = 'bandpass';
      searBp.frequency.setValueAtTime(2950, now);
      searBp.frequency.linearRampToValueAtTime(4250, now + 0.24);
      searBp.frequency.linearRampToValueAtTime(3100, now + 0.72);
      searBp.Q.value = 1.1;
      const searG = this.ctx.createGain();
      searG.gain.setValueAtTime(0.0001, now);
      searG.gain.linearRampToValueAtTime(safeAudioPositive(sp.vol * 0.76), now + 0.05);
      searG.gain.exponentialRampToValueAtTime(0.0001, now + 0.76);
      searSrc.connect(searBp);
      searBp.connect(searG);
      searG.connect(sp.out);
      searSrc.start(now);
      searSrc.stop(now + 0.79);

      for (let p = 0; p < 5; p++) {
        const tp = safeAudioTime(now + 0.04 + p * 0.12);
        const popSrc = this.ctx.createBufferSource();
        popSrc.buffer = white;
        const popBp = this.ctx.createBiquadFilter();
        popBp.type = 'bandpass';
        popBp.frequency.setValueAtTime(safeAudioFreq(3100 + ((p * 617) % 2100)), tp);
        popBp.Q.value = 4.8;
        const popG = this.ctx.createGain();
        popG.gain.setValueAtTime(0.0001, tp);
        popG.gain.linearRampToValueAtTime(safeAudioPositive(sp.vol * 0.54), tp + 0.002);
        popG.gain.exponentialRampToValueAtTime(0.0001, tp + 0.022);
        popSrc.connect(popBp);
        popBp.connect(popG);
        popG.connect(sp.out);
        popSrc.start(tp);
        popSrc.stop(tp + 0.028);
      }
    }

    // Layer B: Crisp blue-and-white glazed porcelain bowl & chopsticks/cutlery light double-clink
    const clinks = [
      { dt: 0.16, freqs: [2380, 3890], dur: 0.095, mul: 0.62 },
      { dt: 0.31, freqs: [2620, 4180], dur: 0.082, mul: 0.48 },
    ];
    for (const c of clinks) {
      const tc = safeAudioTime(now + c.dt);
      for (let idx = 0; idx < c.freqs.length; idx++) {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = idx === 0 ? 'sine' : 'triangle';
        osc.frequency.setValueAtTime(safeAudioFreq(c.freqs[idx]), tc);
        g.gain.setValueAtTime(0.0001, tc);
        g.gain.linearRampToValueAtTime(safeAudioPositive(sp.vol * c.mul * (idx === 0 ? 1.0 : 0.45)), tc + 0.002);
        g.gain.exponentialRampToValueAtTime(0.0001, tc + c.dur);
        osc.connect(g);
        g.connect(sp.out);
        osc.start(tc);
        osc.stop(tc + c.dur + 0.015);
      }
    }

    return { played: true, cueId: 'restaurant_sizzling_skillet_and_clatter', attenuation: sp.attenuation, count };
  }

  // [29] Tavern Silver Goblet & Iron-Hooped Oak Ale Tankard Convivial Toast Clink
  playTavernGobletToastClink(options = {}) {
    this._v19SpatialFoleyCounters.tavern_goblet_toast_clink += 1;
    const count = this._v19SpatialFoleyCounters.tavern_goblet_toast_clink;
    if (!this._isSfxReady()) return { played: false, cueId: 'tavern_goblet_toast_clink', count };

    const sp = this._resolveSpatialFoleyOutAndGain(options, 0.115, 9.5, 68.0, false);
    if (!sp.audible) return { played: false, attenuatedOut: true, cueId: 'tavern_goblet_toast_clink', count };

    const now = safeAudioTime(this.ctx.currentTime, 0);
    const style = String(options.vesselStyle || 'mixed').toLowerCase();

    // Layer A: Iron-hooped oak ale tankard hearty wooden thud + frothy ale slosh
    if (style !== 'silver_goblet') {
      const oakOsc = this.ctx.createOscillator();
      oakOsc.type = 'triangle';
      oakOsc.frequency.setValueAtTime(292, now);
      oakOsc.frequency.exponentialRampToValueAtTime(168, now + 0.085);
      const oakG = this.ctx.createGain();
      oakG.gain.setValueAtTime(0.0001, now);
      oakG.gain.linearRampToValueAtTime(safeAudioPositive(sp.vol * 0.82), now + 0.003);
      oakG.gain.exponentialRampToValueAtTime(0.0001, now + 0.105);
      oakOsc.connect(oakG);
      oakG.connect(sp.out);
      oakOsc.start(now);
      oakOsc.stop(now + 0.115);
    }

    // Layer B: Silver chalice / crystal goblet bright celebratory modal chime
    if (style !== 'oak_tankard') {
      const gobletModes = [
        { freq: 2485, amp: 0.76, dur: 0.44 },
        { freq: 2488.5, amp: 0.42, dur: 0.42 },
        { freq: 3718, amp: 0.46, dur: 0.34 },
        { freq: 5260, amp: 0.25, dur: 0.24 },
      ];
      const tBell = safeAudioTime(now + (style === 'mixed' ? 0.018 : 0.0));
      for (const m of gobletModes) {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(safeAudioFreq(m.freq), tBell);
        g.gain.setValueAtTime(0.0001, tBell);
        g.gain.linearRampToValueAtTime(safeAudioPositive(sp.vol * m.amp), tBell + 0.0025);
        g.gain.exponentialRampToValueAtTime(0.0001, tBell + m.dur);
        osc.connect(g);
        g.connect(sp.out);
        if (this.reverbPreDelay && m.freq === 2485) {
          const send = this.ctx.createGain();
          send.gain.value = 0.38;
          g.connect(send);
          send.connect(this.reverbPreDelay);
        }
        osc.start(tBell);
        osc.stop(tBell + m.dur + 0.02);
      }
    }

    return { played: true, cueId: 'tavern_goblet_toast_clink', vesselStyle: style, attenuation: sp.attenuation, count };
  }

  // [30] Royal Grand Auction House Rosewood Gavel Strike & Hall Bidder Murmur
  playAuctionGavelStrikeAndMurmur(options = {}) {
    this._v19SpatialFoleyCounters.auction_gavel_strike_and_murmur += 1;
    const count = this._v19SpatialFoleyCounters.auction_gavel_strike_and_murmur;
    if (!this._isSfxReady()) return { played: false, cueId: 'auction_gavel_strike_and_murmur', count };

    const sp = this._resolveSpatialFoleyOutAndGain(options, 0.13, 12.0, 88.0, false);
    if (!sp.audible) return { played: false, attenuatedOut: true, cueId: 'auction_gavel_strike_and_murmur', count };

    const now = safeAudioTime(this.ctx.currentTime, 0);
    const pink = this._getPinkNoiseBuffer();

    // Layer A: Crisp double or authoritative single rosewood gavel strike on soundblock
    const strikes = options.doubleTap === false ? [[0.0, 1.0]] : [[0.0, 0.72], [0.16, 1.0]];
    for (const [dt, strength] of strikes) {
      const t0 = safeAudioTime(now + dt);
      const blockOsc = this.ctx.createOscillator();
      blockOsc.type = 'triangle';
      blockOsc.frequency.setValueAtTime(210, t0);
      blockOsc.frequency.exponentialRampToValueAtTime(88, t0 + 0.068);
      const blockG = this.ctx.createGain();
      blockG.gain.setValueAtTime(0.0001, t0);
      blockG.gain.linearRampToValueAtTime(safeAudioPositive(sp.vol * strength), t0 + 0.0025);
      blockG.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.085);
      blockOsc.connect(blockG);
      blockG.connect(sp.out);
      blockOsc.start(t0);
      blockOsc.stop(t0 + 0.095);

      const crackOsc = this.ctx.createOscillator();
      crackOsc.type = 'sine';
      crackOsc.frequency.setValueAtTime(1460, t0);
      crackOsc.frequency.exponentialRampToValueAtTime(780, t0 + 0.032);
      const crackG = this.ctx.createGain();
      crackG.gain.setValueAtTime(0.0001, t0);
      crackG.gain.linearRampToValueAtTime(safeAudioPositive(sp.vol * 0.65 * strength), t0 + 0.0018);
      crackG.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.042);
      crackOsc.connect(crackG);
      crackG.connect(sp.out);
      if (this.reverbPreDelay && strength >= 0.95) {
        const send = this.ctx.createGain();
        send.gain.value = 0.56;
        crackG.connect(send);
        send.connect(this.reverbPreDelay);
      }
      crackOsc.start(t0);
      crackOsc.stop(t0 + 0.05);
    }

    // Layer B: Appreciative bidder gallery vowel-formant murmur swell after gavel settles
    if (pink) {
      const mStart = safeAudioTime(now + 0.22);
      const murmurSrc = this.ctx.createBufferSource();
      murmurSrc.buffer = pink;
      murmurSrc.loop = true;
      const formant = this.ctx.createBiquadFilter();
      formant.type = 'bandpass';
      formant.frequency.setValueAtTime(445, mStart);
      formant.frequency.linearRampToValueAtTime(610, mStart + 0.24);
      formant.Q.value = 2.8;
      const murmurG = this.ctx.createGain();
      murmurG.gain.setValueAtTime(0.0001, mStart);
      murmurG.gain.linearRampToValueAtTime(safeAudioPositive(sp.vol * 0.34), mStart + 0.16);
      murmurG.gain.exponentialRampToValueAtTime(0.0001, mStart + 0.68);
      murmurSrc.connect(formant);
      formant.connect(murmurG);
      murmurG.connect(sp.out);
      murmurSrc.start(mStart);
      murmurSrc.stop(mStart + 0.72);
    }

    return { played: true, cueId: 'auction_gavel_strike_and_murmur', attenuation: sp.attenuation, count };
  }

  /**
   * Unified dispatcher for all 30 (16 base nature/hearth + 14 expanded pelagic/artisan/civic)
   * spatial soundscape & Foley sources by canonical source ID.
   */
  triggerV19SpatialFoleyOrAmbience(sourceId, options = {}) {
    const id = String(sourceId || '').trim();
    switch (id) {
      // Base 16 Nature & Human-Hearth Sources
      case 'pebble_brook_babble':
        return this.playPebbleBrookBabbleAccent(options);
      case 'high_drop_waterfall_roar': {
        if (!this._isSfxReady()) return { played: false, cueId: id };
        const sp = this._resolveSpatialFoleyOutAndGain(options, 0.12, 18.0, 210.0, true);
        if (!sp.audible) return { played: false, attenuatedOut: true, cueId: id };
        const now = safeAudioTime(this.ctx.currentTime, 0);
        const pink = this._getPinkNoiseBuffer();
        if (pink) {
          const src = this.ctx.createBufferSource();
          src.buffer = pink;
          src.loop = true;
          const lp = this.ctx.createBiquadFilter();
          lp.type = 'lowpass';
          lp.frequency.setValueAtTime(135, now);
          const g = this.ctx.createGain();
          g.gain.setValueAtTime(0.0001, now);
          g.gain.linearRampToValueAtTime(safeAudioPositive(sp.vol), now + 0.12);
          g.gain.exponentialRampToValueAtTime(0.0001, now + 0.65);
          src.connect(lp);
          lp.connect(g);
          g.connect(sp.out);
          src.start(now);
          src.stop(now + 0.68);
        }
        return { played: true, cueId: id, attenuation: sp.attenuation };
      }
      case 'coastal_tidal_sand_surf':
        return this.triggerCoastalTidalWaveCycle(options);
      case 'voyage_hull_wave_and_rigging': {
        const a = this.playVoyageHullWaveSlap(options);
        const b = this.playVoyageRiggingTimberCreak(options);
        return { played: Boolean(a?.played || b?.played), cueId: id };
      }
      case 'alpine_conifer_pine_sough':
      case 'broadleaf_canopy_leaf_rustle':
      case 'plains_tallgrass_wheat_breeze': {
        if (!this._isSfxReady()) return { played: false, cueId: id };
        const sp = this._resolveSpatialFoleyOutAndGain(options, 0.065, 16.0, 140.0, true);
        if (!sp.audible) return { played: false, attenuatedOut: true, cueId: id };
        const now = safeAudioTime(this.ctx.currentTime, 0);
        const buf = id === 'alpine_conifer_pine_sough' ? this._getPinkNoiseBuffer() : this._getWhiteNoiseBuffer();
        if (buf) {
          const src = this.ctx.createBufferSource();
          src.buffer = buf;
          src.loop = true;
          const bp = this.ctx.createBiquadFilter();
          bp.type = 'bandpass';
          const centerHz = id === 'alpine_conifer_pine_sough' ? 345 : id === 'broadleaf_canopy_leaf_rustle' ? 1820 : 910;
          bp.frequency.setValueAtTime(centerHz, now);
          bp.frequency.linearRampToValueAtTime(centerHz * 1.24, now + 0.35);
          bp.Q.value = 1.65;
          const g = this.ctx.createGain();
          g.gain.setValueAtTime(0.0001, now);
          g.gain.linearRampToValueAtTime(safeAudioPositive(sp.vol), now + 0.22);
          g.gain.exponentialRampToValueAtTime(0.0001, now + 0.78);
          src.connect(bp);
          bp.connect(g);
          g.connect(sp.out);
          src.start(now);
          src.stop(now + 0.82);
        }
        return { played: true, cueId: id, attenuation: sp.attenuation };
      }
      case 'dawn_songbird_lark_robin':
        return this.playDawnSongbirdCall(options);
      case 'distant_forest_woodpecker_drum':
        return this.playDistantForestWoodpeckerDrum(options);
      case 'summer_noon_canopy_cicada':
        return this.playSummerCicadaChorusSwell(options);
      case 'evening_cricket_and_meadow_insects':
        return this.playEveningCricketStridulation(options);
      case 'riverbend_nocturnal_frog_chorus':
        return this.playRiverbendFrogCroak(options);
      case 'deep_forest_owl_and_coastal_seagull':
        return this.playNocturnalForestOwlHoot(options);
      case 'blacksmith_distant_anvil_clink':
        return this.playNearbyBlacksmithAnvilClink(options);
      case 'market_teastall_murmur_and_hearth':
        return this.playMarketTeastallMurmurAndHearth(options);
      case 'companion_hound_pant_and_cat_purr': {
        const p1 = this.playCompanionHoundHappyPant(options);
        const p2 = this.playCompanionCatWarmPurr(options);
        return { played: Boolean(p1?.played || p2?.played), cueId: id };
      }
      // Expanded 14 Pelagic, Subterranean, Artisan & Civic Spatial Foley Sources
      case 'summer_night_firefly_cricket_chorus':
        return this.playSummerNightFireflyCricketChorus(options);
      case 'seafaring_wooden_hull_wave_creak':
        return this.playSeafaringWoodenHullWaveCreak(options);
      case 'canvas_sail_wind_snap':
        return this.playCanvasSailWindSnap(options);
      case 'distant_baleen_whale_spout_and_call':
        return this.playDistantBaleenWhaleSpoutAndCall(options);
      case 'subterranean_dark_river_drip_echo':
        return this.playSubterraneanDarkRiverDripEcho(options);
      case 'mining_pickaxe_ore_crystal_strike':
        return this.playMiningPickaxeOreCrystalStrike(options);
      case 'blast_furnace_bellows_and_roar':
        return this.playBlastFurnaceBellowsAndRoar(options);
      case 'molten_crucible_sand_mold_sizzle':
        return this.playMoltenCrucibleSandMoldSizzle(options);
      case 'bluestone_mortar_herb_grind':
        return this.playBluestoneMortarHerbGrind(options);
      case 'alembic_retort_simmer_bubble':
        return this.playAlembicRetortSimmerBubble(options);
      case 'dye_vat_cloth_dip_splash':
        return this.playDyeVatClothDipSplash(options);
      case 'restaurant_sizzling_skillet_and_clatter':
        return this.playRestaurantSizzlingSkilletAndClatter(options);
      case 'tavern_goblet_toast_clink':
        return this.playTavernGobletToastClink(options);
      case 'auction_gavel_strike_and_murmur':
        return this.playAuctionGavelStrikeAndMurmur(options);
      default:
        return { played: false, unknownCueId: id };
    }
  }

  playV19SpatialSoundscapeCue(sourceId, options = {}) {
    return this.triggerV19SpatialFoleyOrAmbience(sourceId, options);
  }

  dispose() {
    if (this._schedulerTimer) {
      clearInterval(this._schedulerTimer);
      this._schedulerTimer = null;
    }
    if (this._interiorLayers?.sources) {
      for (const s of this._interiorLayers.sources) {
        try { s.stop(); } catch (_e) {}
      }
    }
    this._interiorLayers = null;
    if (this._layers?.sources) {
      for (const s of this._layers.sources) {
        try {
          s.stop();
        } catch (_e) {
          // ignore already stopped
        }
      }
    }
    if (this.ctx) {
      if (this._ownsAudioContext) {
        try {
          this.ctx.close();
        } catch (_e) {
          // ignore
        }
      }
      this.ctx = null;
    }
    this._layers = null;
    this.ambientNodes = [];
    this._sharedNoiseBuffer = null;
    this._sharedWhiteNoiseBuffer = null;
    this.bgmScoreBus = null;
    this._ksCache.clear();
    this.unlocked = false;
  }
}

export default ProceduralAudio3D;
