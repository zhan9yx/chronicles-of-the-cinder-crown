/**
 * src/systems/CombatAndSkillVFX3D.js
 * Chronicles of the Cinder Crown (烬冠之门) - V16 Tactical Combat & Field-Item VFX Engine
 *
 * Core Subsystems:
 *   1. 25 Hostile Faction Tactical Unit Combat Skills & Differentiated 3D Particle/Geometry VFX
 *      (`HOSTILE_UNIT_TACTICAL_SKILLS_25`, covering all 5 Hostile Factions x 5 Specialized Units,
 *      with bidirectional alias resolution for both `HOSTILE_UNIT_ARCHETYPE_CATALOG` and
 *      `HOSTILE_TWENTY_FIVE_UNITS_LIST` unit identifiers).
 *   2. 32 Neutral Enclave & Field Utility Props Tactical Combat Linkage & Instant 3D VFX
 *      (`UTILITY_ITEM_COMBAT_SKILLS_32`, including Bronze Calming Bell curse/suppression cleanse
 *      & chant interrupt, Ancient Stone Golem Core Shard hexagonal rock-crystal aegis shield,
 *      Glowspore Mist Disperser, Frostfire Tempering Vial, Clockwork Geologist Pickhammer, etc.).
 *   3. Bactrian Pack Camel (`bactrian_pack_camel`) Battlefield Co-Screen Heavy Supply Passive
 *      (`BACTRIAN_PACK_CAMEL_BATTLE_SUPPORT` - 【驼峰重囊军需】: Round-1 team-wide Steppe Stamina
 *      Shield + Zero-Action Large Alchemical Potion Draw & 3D Amber-Gold Munitions VFX).
 *   4. Zero-GC Pooled Three.js 3D VFX Runtime (`CombatAndSkillVFXDirector3D` / `CombatAndSkillVFX3D`)
 *      using pre-allocated InstancedMesh particle pools and reusable procedural geometry actors.
 *
 * Strict Hygiene Contract:
 *   - Pure ES Module depending ONLY on 'three'.
 *   - ZERO Unicode Emoji characters and ZERO spaced middle-dots anywhere in this file.
 */

import * as THREE from 'three';

/* ============================================================================
 * 0. DETERMINISTIC MATH & COLOR UTILITIES
 * ========================================================================== */

function clamp(v, min, max) {
  return v < min ? min : v > max ? max : v;
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function smoothOutQuad(t) {
  const k = clamp(t, 0, 1);
  return 1 - (1 - k) * (1 - k);
}

function smoothOutCubic(t) {
  const k = clamp(t, 0, 1);
  return 1 - Math.pow(1 - k, 3);
}

function normalizeKey(raw) {
  return String(raw || '')
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, '_');
}

function toVec3(input, fallbackX = 0, fallbackY = 0, fallbackZ = 0) {
  if (!input) return new THREE.Vector3(fallbackX, fallbackY, fallbackZ);
  if (input.isVector3) return input.clone();
  if (Array.isArray(input)) {
    return new THREE.Vector3(
      Number(input[0]) || fallbackX,
      Number(input[1]) || fallbackY,
      Number(input[2]) || fallbackZ
    );
  }
  return new THREE.Vector3(
    Number(input.x) || fallbackX,
    Number(input.y) || fallbackY,
    Number(input.z) || fallbackZ
  );
}

/* ============================================================================
 * 1. VFX ARCHETYPE KINDS & 25 HOSTILE TACTICAL UNIT SKILLS CATALOG
 * ========================================================================== */

export const COMBAT_VFX_PATTERN_KINDS = Object.freeze({
  CHAIN_ARC_SWEEP: 'chain_arc_sweep',
  CRESCENT_CLEAVE_WAVE: 'crescent_cleave_wave',
  PROJECTILE_STREAK_BURST: 'projectile_streak_burst',
  RADIAL_QUAKE_SLAM: 'radial_quake_slam',
  TWIN_CROSS_LUNGE: 'twin_cross_lunge',
  PARABOLIC_KEG_BLAST: 'parabolic_keg_blast',
  SONIC_TOTEM_RINGS: 'sonic_totem_rings',
  GUILLOTINE_BELL_REAP: 'guillotine_bell_reap',
  SOUL_SIPHON_BEAM: 'soul_siphon_beam',
  MIASMA_FOG_NOVA: 'miasma_fog_nova',
  GLACIAL_FAULT_SHATTER: 'glacial_fault_shatter',
  HARPOON_TETHER_PULL: 'harpoon_tether_pull',
  RUNIC_VORTEX_STORM: 'runic_vortex_storm',
  GRAPESHOT_CONE_VOLLEY: 'grapeshot_cone_volley',
  WEIGHTED_NET_SNARE: 'weighted_net_snare',
  HARMONIC_MANDALA_CLEANSE: 'harmonic_mandala_cleanse',
  CRYSTAL_AEGIS_MATRIX: 'crystal_aegis_matrix',
  CAMEL_MUNITIONS_AURA: 'camel_munitions_aura',
  ALCHEMICAL_MIST_PURGE: 'alchemical_mist_purge',
  WEAPON_TEMPER_COATING: 'weapon_temper_coating',
  TRUE_EYE_HEXAGRAM_APPRAISAL: 'vfx_true_eye_hexagram_appraisal',
  DUNGEON_MESHI_HOTPOT_AROMA_BURST: 'vfx_dungeon_meshi_hotpot_aroma_burst',
  WORMWOOD_PACIFY_INCENSE_CLOUD: 'vfx_wormwood_pacify_incense_cloud',
  TOBIAS_SILVER_MIRROR_REFLECT_BEAM: 'vfx_tobias_silver_mirror_reflect_beam',
  SLIME_GEL_ELASTIC_SPLASH_NET: 'vfx_slime_gel_elastic_splash_net',
  HOLY_SWORD_DAWNLIGHT_EXCALIBUR_ARC: 'vfx_holy_sword_dawnlight_excalibur_arc',
  LAGRANGE_ASTROLABE_TIME_STASIS: 'vfx_lagrange_astrolabe_time_stasis',
  CRIMSON_DRAGON_FURNACE_BREATH: 'vfx_crimson_dragon_furnace_breath',
});

export const HOSTILE_UNIT_TACTICAL_SKILLS_25 = Object.freeze({
  // --- Faction 1: Cinder Crown Cult (烬冠火山拜火邪教, 5 Units) ---
  cinder_obsidian_inquisitor: Object.freeze({
    unitId: 'cinder_obsidian_inquisitor',
    loreUnitAlias: 'cinder_sulfur_censer_acolyte',
    factionId: 'cinder_crown_cult',
    unitNameZh: '黑曜铁冠审判祭司',
    skillId: 'skill_cinder_censer_chain_sweep',
    skillNameZh: '余烬香炉锁链挥击',
    skillNameEn: 'Ember Thurible Chain Sweep',
    vfxPattern: COMBAT_VFX_PATTERN_KINDS.CHAIN_ARC_SWEEP,
    primaryHex: 0xd94e28,
    secondaryHex: 0x3b2a28,
    emissiveHex: 0xff7b3a,
    durationSec: 0.92,
    rangeM: 4.8,
    arcDeg: 210,
    particleCount: 34,
    baseDamage: 24,
    damageType: 'fire_bludgeoning',
    inflictedDebuffs: Object.freeze(['cinder_conviction_burn', 'mental_suppression']),
    counteredByUtilityIds: Object.freeze([
      'prop_monastery_bronze_calming_bell',
      'prop_alchemist_glowspore_mist_disperser',
    ]),
    descZh: '甩动赤红铸铁锁链与燃烧硫火香炉横扫前方扇形区域，迸射余烬火星并施加灼烧与心智压抑。',
  }),

  cinder_hellforged_construct: Object.freeze({
    unitId: 'cinder_hellforged_construct',
    loreUnitAlias: 'cinder_magma_gargoyle_sentinel',
    factionId: 'cinder_crown_cult',
    unitNameZh: '炼狱铸铁魔像重卫',
    skillId: 'skill_cinder_furnace_earth_slam',
    skillNameZh: '熔炉震地冲击',
    skillNameEn: 'Hellfurnace Tectonic Slam',
    vfxPattern: COMBAT_VFX_PATTERN_KINDS.RADIAL_QUAKE_SLAM,
    primaryHex: 0xc83e1d,
    secondaryHex: 0x2c2524,
    emissiveHex: 0xff6a24,
    durationSec: 1.15,
    rangeM: 5.6,
    arcDeg: 360,
    particleCount: 44,
    baseDamage: 34,
    damageType: 'fire_bludgeoning',
    inflictedDebuffs: Object.freeze(['stagger_knockdown', 'slag_armor_melt']),
    counteredByUtilityIds: Object.freeze([
      'prop_clockwork_golem_core_shard',
      'prop_clockwork_geologist_pickhammer',
      'prop_alchemist_frostfire_tempering_vial',
    ]),
    descZh: '胸腔熔炉过载喷焰、双拳重砸大地，掀起环形黑曜岩裂隙与熔渣碎块冲击波。',
  }),

  cinder_magma_halberdier: Object.freeze({
    unitId: 'cinder_magma_halberdier',
    loreUnitAlias: 'cinder_cult_archpriest',
    factionId: 'cinder_crown_cult',
    unitNameZh: '裂冠重甲熔炉戟卫',
    skillId: 'skill_cinder_magma_halberd_cleave',
    skillNameZh: '赤熔戟焰破甲横斩',
    skillNameEn: 'Molten Halberd Armor-Rend Cleave',
    vfxPattern: COMBAT_VFX_PATTERN_KINDS.CRESCENT_CLEAVE_WAVE,
    primaryHex: 0xb8371c,
    secondaryHex: 0x47332e,
    emissiveHex: 0xff8533,
    durationSec: 0.78,
    rangeM: 3.9,
    arcDeg: 165,
    particleCount: 28,
    baseDamage: 27,
    damageType: 'fire_slashing',
    inflictedDebuffs: Object.freeze(['sundered_armor', 'cinder_burn']),
    counteredByUtilityIds: Object.freeze([
      'prop_alchemist_frostfire_tempering_vial',
      'prop_clockwork_golem_core_shard',
    ]),
    descZh: '挥舞烧至暗红的玄铁长戟划出炽烈熔岩弧光，飞溅铁水削弱目标护甲。',
  }),

  cinder_ash_arbalist: Object.freeze({
    unitId: 'cinder_ash_arbalist',
    loreUnitAlias: 'cinder_obsidian_hellhound_handler',
    factionId: 'cinder_crown_cult',
    unitNameZh: '火山灰风衣重弩手',
    skillId: 'skill_cinder_obsidian_explosive_bolt',
    skillNameZh: '黑曜爆燃破甲重矢',
    skillNameEn: 'Obsidian Detonating Arbalest Bolt',
    vfxPattern: COMBAT_VFX_PATTERN_KINDS.PROJECTILE_STREAK_BURST,
    primaryHex: 0x9e341e,
    secondaryHex: 0x362d2b,
    emissiveHex: 0xff6f2c,
    durationSec: 0.72,
    rangeM: 16.0,
    arcDeg: 24,
    particleCount: 24,
    baseDamage: 23,
    damageType: 'piercing_fire',
    inflictedDebuffs: Object.freeze(['ash_blindness']),
    counteredByUtilityIds: Object.freeze([
      'prop_nomad_felt_windbreak_screen',
      'prop_druid_beast_affinity_pinecone_sachet',
    ]),
    descZh: '射出裹挟火山硫粉的黑曜重弩矢，命中瞬间炸开灼热灰烬破片。',
  }),

  cinder_abyssal_cult_zealot: Object.freeze({
    unitId: 'cinder_abyssal_cult_zealot',
    loreUnitAlias: 'cinder_ashblade_zealot',
    factionId: 'cinder_crown_cult',
    unitNameZh: '赤纹双刃狂信刺客',
    skillId: 'skill_cinder_twinblade_ash_lunge',
    skillNameZh: '烙铁双刃余烬突袭',
    skillNameEn: 'Searing Twinblade Ash Lunge',
    vfxPattern: COMBAT_VFX_PATTERN_KINDS.TWIN_CROSS_LUNGE,
    primaryHex: 0xc93b22,
    secondaryHex: 0x2b2120,
    emissiveHex: 0xff5c26,
    durationSec: 0.64,
    rangeM: 5.2,
    arcDeg: 95,
    particleCount: 26,
    baseDamage: 22,
    damageType: 'slashing_fire',
    inflictedDebuffs: Object.freeze(['searing_wound', 'zealot_frenzy_mark']),
    counteredByUtilityIds: Object.freeze([
      'prop_monastery_bronze_calming_bell',
      'prop_druid_firefly_biolum_lantern',
    ]),
    descZh: '裹挟灰烬残影疾突贴身，以滚烫烙铁双刃交错斩出十字火痕。',
  }),

  // --- Faction 2: Redfang Orc Horde (赤牙兽人劫掠军团, 5 Units) ---
  redfang_siege_powder_sapper: Object.freeze({
    unitId: 'redfang_siege_powder_sapper',
    loreUnitAlias: 'redfang_ballista_sapper',
    factionId: 'redfang_orc_horde',
    unitNameZh: '赤牙攻城火药工兵',
    skillId: 'skill_redfang_hooped_powder_keg_blast',
    skillNameZh: '箍铁火药桶爆破',
    skillNameEn: 'Iron-Hooped Powder Keg Demolition',
    vfxPattern: COMBAT_VFX_PATTERN_KINDS.PARABOLIC_KEG_BLAST,
    primaryHex: 0xd45524,
    secondaryHex: 0x45352e,
    emissiveHex: 0xff9238,
    durationSec: 1.08,
    rangeM: 8.5,
    blastRadiusM: 3.8,
    particleCount: 46,
    baseDamage: 32,
    damageType: 'fire_force',
    inflictedDebuffs: Object.freeze(['concussive_ringing', 'charred_armor']),
    counteredByUtilityIds: Object.freeze([
      'prop_clockwork_mithril_gear_repair_kit',
      'prop_clockwork_golem_core_shard',
    ]),
    descZh: '点燃导火索掷出沉重箍铁火药桶，沿抛物线砸落轰然炸裂，掀起浓黑硝烟与铁箍破片。',
  }),

  redfang_ironjaw_warlord_brute: Object.freeze({
    unitId: 'redfang_ironjaw_warlord_brute',
    loreUnitAlias: 'crimson_fang_warchief',
    factionId: 'redfang_orc_horde',
    unitNameZh: '铁颚重甲督军巨汉',
    skillId: 'skill_redfang_skullcrusher_leap_slam',
    skillNameZh: '碎颅重斧裂地跳劈',
    skillNameEn: 'Skullcrusher Greataxe Leap Slam',
    vfxPattern: COMBAT_VFX_PATTERN_KINDS.RADIAL_QUAKE_SLAM,
    primaryHex: 0xa63a28,
    secondaryHex: 0x594238,
    emissiveHex: 0xe05a32,
    durationSec: 1.02,
    rangeM: 6.0,
    arcDeg: 360,
    particleCount: 38,
    baseDamage: 33,
    damageType: 'slashing_bludgeoning',
    inflictedDebuffs: Object.freeze(['armor_crack', 'bleeding_gash']),
    counteredByUtilityIds: Object.freeze([
      'prop_clockwork_golem_core_shard',
      'prop_clockwork_geologist_pickhammer',
    ]),
    descZh: '高跃半空双手抡下锯齿重铁斧，震碎地表的同时激起赤铁砂砾冲击环。',
  }),

  redfang_goblin_warg_lancer: Object.freeze({
    unitId: 'redfang_goblin_warg_lancer',
    loreUnitAlias: 'goblin_warg_raider',
    factionId: 'redfang_orc_horde',
    unitNameZh: '赤牙座狼突骑枪兵',
    skillId: 'skill_redfang_warg_lancer_charge',
    skillNameZh: '荒原恶狼奔袭穿刺',
    skillNameEn: 'Badlands Warg Lancer Impale Charge',
    vfxPattern: COMBAT_VFX_PATTERN_KINDS.HARPOON_TETHER_PULL,
    primaryHex: 0x9c4830,
    secondaryHex: 0x6e5846,
    emissiveHex: 0xd96b38,
    durationSec: 0.74,
    rangeM: 9.0,
    arcDeg: 45,
    particleCount: 28,
    baseDamage: 25,
    damageType: 'piercing',
    inflictedDebuffs: Object.freeze(['hamstrung_slow']),
    counteredByUtilityIds: Object.freeze([
      'prop_league_caravan_signal_flare_tube',
      'prop_druid_beast_affinity_pinecone_sachet',
    ]),
    descZh: '驱策荒原巨狼卷起漫天黄尘直线突刺，铁矛破风撕裂阵线。',
  }),

  redfang_blood_totem_shaman: Object.freeze({
    unitId: 'redfang_blood_totem_shaman',
    loreUnitAlias: 'redfang_bonehorn_shaman',
    factionId: 'redfang_orc_horde',
    unitNameZh: '荒原骨冠战鼓萨满',
    skillId: 'skill_redfang_blood_wardrum_pulse',
    skillNameZh: '嗜血骨鼓狂怒震波',
    skillNameEn: 'Blood-Totem Wardrum Fury Pulse',
    vfxPattern: COMBAT_VFX_PATTERN_KINDS.SONIC_TOTEM_RINGS,
    primaryHex: 0xb02e26,
    secondaryHex: 0x8c7862,
    emissiveHex: 0xe84838,
    durationSec: 1.10,
    rangeM: 7.5,
    arcDeg: 360,
    particleCount: 32,
    baseDamage: 18,
    damageType: 'thunder_psychic',
    inflictedDebuffs: Object.freeze(['wardrum_intimidation']),
    grantedEnemyBuffs: Object.freeze(['redfang_bloodlust_haste']),
    counteredByUtilityIds: Object.freeze([
      'prop_monastery_bronze_calming_bell',
      'prop_clockwork_brass_folding_spyglass',
    ]),
    descZh: '擂响兽骨血纹战鼓，释放层层暗红音波光环激励兽人狂暴并震慑敌军心神。',
  }),

  redfang_javelin_skirmisher: Object.freeze({
    unitId: 'redfang_javelin_skirmisher',
    loreUnitAlias: 'redfang_ironshield_cleaver',
    factionId: 'redfang_orc_horde',
    unitNameZh: '赤牙猎头标枪手',
    skillId: 'skill_redfang_barbed_javelin_volley',
    skillNameZh: '倒钩撕裂飞矛连掷',
    skillNameEn: 'Barbed Skirmish Javelin Volley',
    vfxPattern: COMBAT_VFX_PATTERN_KINDS.PROJECTILE_STREAK_BURST,
    primaryHex: 0x995238,
    secondaryHex: 0x4f433d,
    emissiveHex: 0xd17547,
    durationSec: 0.68,
    rangeM: 13.0,
    arcDeg: 35,
    particleCount: 22,
    baseDamage: 21,
    damageType: 'piercing',
    inflictedDebuffs: Object.freeze(['barbed_bleed']),
    counteredByUtilityIds: Object.freeze([
      'prop_druid_livingwood_healing_salve',
      'prop_nomad_felt_windbreak_screen',
    ]),
    descZh: '疾步连掷三支赤铁倒钩短矛，拔出时造成持续撕裂流血。',
  }),

  // --- Faction 3: Sunken Bell Scourge (沉钟腐沼死灵天灾, 5 Units) ---
  sunken_bell_executioner_knight: Object.freeze({
    unitId: 'sunken_bell_executioner_knight',
    loreUnitAlias: 'skeletal_dreadsteed',
    factionId: 'sunken_bell_scourge',
    unitNameZh: '沉钟断头台重装死骑',
    skillId: 'skill_sunken_toll_guillotine_reap',
    skillNameZh: '丧钟断头横扫',
    skillNameEn: 'Death-Knell Guillotine Reap',
    vfxPattern: COMBAT_VFX_PATTERN_KINDS.GUILLOTINE_BELL_REAP,
    primaryHex: 0x3b8c82,
    secondaryHex: 0x25302f,
    emissiveHex: 0x64dfd0,
    durationSec: 0.96,
    rangeM: 4.5,
    arcDeg: 270,
    particleCount: 38,
    baseDamage: 31,
    damageType: 'necrotic_slashing',
    inflictedDebuffs: Object.freeze(['death_knell_curse', 'healing_reduction']),
    counteredByUtilityIds: Object.freeze([
      'prop_monastery_bronze_calming_bell',
      'prop_clockwork_geologist_pickhammer',
    ]),
    descZh: '抡起青铜断头巨剑作270度幽冥满月横扫，伴随古墓丧钟虚影震鸣施加死咒。',
  }),

  sunken_spectral_lantern_wraith: Object.freeze({
    unitId: 'sunken_spectral_lantern_wraith',
    loreUnitAlias: 'sunken_bell_toller_wraith',
    factionId: 'sunken_bell_scourge',
    unitNameZh: '提灯引魂幽冥缚灵',
    skillId: 'skill_sunken_soul_lantern_tether_beam',
    skillNameZh: '冥火摄魂束',
    skillNameEn: 'Nether-Lantern Soul Siphon Beam',
    vfxPattern: COMBAT_VFX_PATTERN_KINDS.SOUL_SIPHON_BEAM,
    primaryHex: 0x43a69b,
    secondaryHex: 0x1e2c2e,
    emissiveHex: 0x7ef7e8,
    durationSec: 1.05,
    rangeM: 12.5,
    arcDeg: 18,
    particleCount: 36,
    baseDamage: 24,
    damageType: 'necrotic',
    inflictedDebuffs: Object.freeze(['soul_siphon_suppression', 'spirit_chill']),
    counteredByUtilityIds: Object.freeze([
      'prop_monastery_bronze_calming_bell',
      'prop_monastery_incense_ward_censer',
    ]),
    descZh: '高举青铜引魂冥灯射出螺旋惨青摄魂光束，抽取目标生命精元回哺自身。',
  }),

  sunken_bone_tower_phalanx: Object.freeze({
    unitId: 'sunken_bone_tower_phalanx',
    loreUnitAlias: 'sunken_mire_drowned_pikeman',
    factionId: 'sunken_bell_scourge',
    unitNameZh: '万骨塔盾骸骨重步兵',
    skillId: 'skill_sunken_bone_phalanx_thrust',
    skillNameZh: '万骨盾墙刺枪推进',
    skillNameEn: 'Ossuary Phalanx Pike Advance',
    vfxPattern: COMBAT_VFX_PATTERN_KINDS.CRESCENT_CLEAVE_WAVE,
    primaryHex: 0x6f857d,
    secondaryHex: 0x37403d,
    emissiveHex: 0x72c9b8,
    durationSec: 0.80,
    rangeM: 3.8,
    arcDeg: 110,
    particleCount: 24,
    baseDamage: 22,
    damageType: 'piercing_necrotic',
    inflictedDebuffs: Object.freeze(['mire_bog_pin']),
    counteredByUtilityIds: Object.freeze([
      'prop_alchemist_camphor_insect_oil',
      'prop_clockwork_geologist_pickhammer',
    ]),
    descZh: '扣合惨白万骨巨盾向前碾压推进，从盾隙连刺裹着腐泥的锈蚀长枪。',
  }),

  sunken_lich_bell_chanter: Object.freeze({
    unitId: 'sunken_lich_bell_chanter',
    loreUnitAlias: 'barrow_lich_warden',
    factionId: 'sunken_bell_scourge',
    unitNameZh: '丧钟死灵巫师',
    skillId: 'skill_sunken_knell_deathfog_chant',
    skillNameZh: '沉钟死雾哀鸣共鸣',
    skillNameEn: 'Sunken-Bell Deathfog Resonance',
    vfxPattern: COMBAT_VFX_PATTERN_KINDS.MIASMA_FOG_NOVA,
    primaryHex: 0x3b7873,
    secondaryHex: 0x232e2c,
    emissiveHex: 0x5ee6d4,
    durationSec: 1.25,
    rangeM: 7.0,
    arcDeg: 360,
    particleCount: 42,
    baseDamage: 28,
    damageType: 'necrotic_psychic',
    inflictedDebuffs: Object.freeze(['sunken_bell_curse', 'necrotic_fog_blind']),
    counteredByUtilityIds: Object.freeze([
      'prop_alchemist_glowspore_mist_disperser',
      'prop_monastery_bronze_calming_bell',
    ]),
    descZh: '敲响命匣古钟召唤弥漫全场的惨绿死雾与怨魂符印，持续侵蚀生者神智。',
  }),

  sunken_plague_censer_ghoul: Object.freeze({
    unitId: 'sunken_plague_censer_ghoul',
    loreUnitAlias: 'carrion_plague_hound',
    factionId: 'sunken_bell_scourge',
    unitNameZh: '黑沼瘟疫铁笼尸鬼',
    skillId: 'skill_sunken_plague_cage_miasma',
    skillNameZh: '腐沼尸瘴毒雾喷涌',
    skillNameEn: 'Blightmire Carrion Miasma Surge',
    vfxPattern: COMBAT_VFX_PATTERN_KINDS.MIASMA_FOG_NOVA,
    primaryHex: 0x5d7d47,
    secondaryHex: 0x343d2c,
    emissiveHex: 0x8cc959,
    durationSec: 1.00,
    rangeM: 4.8,
    arcDeg: 360,
    particleCount: 34,
    baseDamage: 20,
    damageType: 'poison_necrotic',
    inflictedDebuffs: Object.freeze(['carrion_plague_poison']),
    counteredByUtilityIds: Object.freeze([
      'prop_alchemist_salamander_antivenom_elixir',
      'prop_monastery_incense_ward_censer',
    ]),
    descZh: '背负腐沼铁笼喷涌黄绿尸瘴毒云，令近身敌手染上剧毒尸疫。',
  }),

  // --- Faction 4: Frostbone Giant & Troll Clan (霜骸巨魔与冰原氏族, 5 Units) ---
  frostbone_glacial_troll_crusher: Object.freeze({
    unitId: 'frostbone_glacial_troll_crusher',
    loreUnitAlias: 'frostbone_glacier_crusher_troll',
    factionId: 'frostbone_giant_clan',
    unitNameZh: '霜骸冰岩巨魔碎骨者',
    skillId: 'skill_frostbone_icecrag_maul_shatter',
    skillNameZh: '冰岩重锤裂地',
    skillNameEn: 'Glacial Ice-Crag Maul Shatter',
    vfxPattern: COMBAT_VFX_PATTERN_KINDS.GLACIAL_FAULT_SHATTER,
    primaryHex: 0x6ea8c9,
    secondaryHex: 0x415361,
    emissiveHex: 0x9ee4ff,
    durationSec: 1.12,
    rangeM: 6.4,
    arcDeg: 90,
    particleCount: 44,
    baseDamage: 35,
    damageType: 'cold_bludgeoning',
    inflictedDebuffs: Object.freeze(['frostbite_chill', 'glacial_stagger']),
    counteredByUtilityIds: Object.freeze([
      'prop_alchemist_frostfire_tempering_vial',
      'prop_clockwork_golem_core_shard',
      'prop_nomad_fermented_kumis_skin',
    ]),
    descZh: '抡起永冻冰岩巨锤猛砸地面，沿前方断层线连环迸出锯齿冰晶尖刺与寒雾。',
  }),

  frostbone_mammoth_harpooner: Object.freeze({
    unitId: 'frostbone_mammoth_harpooner',
    loreUnitAlias: 'frostbone_javelin_skirmisher',
    factionId: 'frostbone_giant_clan',
    unitNameZh: '猛犸骨矛猎鲸勇士',
    skillId: 'skill_frostbone_mammoth_harpoon_drag',
    skillNameZh: '猛犸骨叉贯体拖拽',
    skillNameEn: 'Mammoth-Bone Harpoon Impale & Drag',
    vfxPattern: COMBAT_VFX_PATTERN_KINDS.HARPOON_TETHER_PULL,
    primaryHex: 0x86b3cc,
    secondaryHex: 0xc9c2b2,
    emissiveHex: 0xaee8ff,
    durationSec: 0.86,
    rangeM: 11.0,
    arcDeg: 25,
    particleCount: 26,
    baseDamage: 26,
    damageType: 'piercing_cold',
    inflictedDebuffs: Object.freeze(['harpoon_tethered', 'frost_slow']),
    counteredByUtilityIds: Object.freeze([
      'prop_nomad_fermented_kumis_skin',
      'prop_clockwork_spring_grappling_winch',
    ]),
    descZh: '掷出拴有牛筋冻索的猛犸巨骨鱼叉，贯穿目标并将其强行拽向冰原战阵。',
  }),

  frostbone_blizzard_runewitch: Object.freeze({
    unitId: 'frostbone_blizzard_runewitch',
    loreUnitAlias: 'frostbone_tuskhorn_cryomancer',
    factionId: 'frostbone_giant_clan',
    unitNameZh: '极北寒霜符文女巫',
    skillId: 'skill_frostbone_runic_blizzard_vortex',
    skillNameZh: '凛冬霜环符文风暴',
    skillNameEn: 'Boreal Runic Blizzard Vortex',
    vfxPattern: COMBAT_VFX_PATTERN_KINDS.RUNIC_VORTEX_STORM,
    primaryHex: 0x5c9ec4,
    secondaryHex: 0x354857,
    emissiveHex: 0x99e6ff,
    durationSec: 1.22,
    rangeM: 7.2,
    arcDeg: 360,
    particleCount: 42,
    baseDamage: 27,
    damageType: 'cold',
    inflictedDebuffs: Object.freeze(['blizzard_hypothermia', 'frozen_footing']),
    counteredByUtilityIds: Object.freeze([
      'prop_nomad_fermented_kumis_skin',
      'prop_camp_flint_stormproof_tinderbox',
      'prop_clockwork_brass_folding_spyglass',
    ]),
    descZh: '以古猛犸角杖刻画旋转六角霜符阵，掀起急速盘旋的冰晶暴雪漩涡。',
  }),

  frostbone_ice_shield_marauder: Object.freeze({
    unitId: 'frostbone_ice_shield_marauder',
    loreUnitAlias: 'frostbone_troll_king',
    factionId: 'frostbone_giant_clan',
    unitNameZh: '冻土圆盾维京劫掠者',
    skillId: 'skill_frostbone_rime_shield_bash',
    skillNameZh: '寒铁圆盾破冰猛撞',
    skillNameEn: 'Rime-Iron Roundshield Icebreaker Bash',
    vfxPattern: COMBAT_VFX_PATTERN_KINDS.CRESCENT_CLEAVE_WAVE,
    primaryHex: 0x739eb8,
    secondaryHex: 0x4d5b66,
    emissiveHex: 0xa3def5,
    durationSec: 0.72,
    rangeM: 3.6,
    arcDeg: 130,
    particleCount: 26,
    baseDamage: 23,
    damageType: 'bludgeoning_cold',
    inflictedDebuffs: Object.freeze(['shield_daze']),
    counteredByUtilityIds: Object.freeze([
      'prop_clockwork_golem_core_shard',
      'prop_camp_flint_stormproof_tinderbox',
    ]),
    descZh: '裹挟厚重冰壳的寒铁包边圆盾全力撞击，迸裂飞散的冰片震晕当面之敌。',
  }),

  frostbone_wendigo_stalker: Object.freeze({
    unitId: 'frostbone_wendigo_stalker',
    loreUnitAlias: 'frostbone_winter_wolf_packmaster',
    factionId: 'frostbone_giant_clan',
    unitNameZh: '雪原长爪霜魇猎手',
    skillId: 'skill_frostbone_wendigo_frostclaw_rend',
    skillNameZh: '暴雪迷踪霜爪撕裂',
    skillNameEn: 'Whiteout Wendigo Frostclaw Rend',
    vfxPattern: COMBAT_VFX_PATTERN_KINDS.TWIN_CROSS_LUNGE,
    primaryHex: 0x7db7d4,
    secondaryHex: 0x394a54,
    emissiveHex: 0xb8f0ff,
    durationSec: 0.66,
    rangeM: 5.5,
    arcDeg: 105,
    particleCount: 28,
    baseDamage: 25,
    damageType: 'slashing_cold',
    inflictedDebuffs: Object.freeze(['frostclaw_bleed', 'chill_numbing']),
    counteredByUtilityIds: Object.freeze([
      'prop_camp_flint_stormproof_tinderbox',
      'prop_druid_firefly_biolum_lantern',
    ]),
    descZh: '借风雪白雾隐匿突袭，以寒冰长爪撕开三道森冷霜痕。',
  }),

  // --- Faction 5: Blacksail Corsair Syndicate (黑帆海盗私掠舰队, 5 Units) ---
  blacksail_swivel_cannoneer: Object.freeze({
    unitId: 'blacksail_swivel_cannoneer',
    loreUnitAlias: 'blacksail_powder_keg_bombardier',
    factionId: 'blacksail_corsair_syndicate',
    unitNameZh: '黑帆扛炮散弹重炮手',
    skillId: 'skill_blacksail_crouching_tiger_grapeshot',
    skillNameZh: '虎蹲霰弹齐射',
    skillNameEn: 'Crouching-Tiger Swivel Cannon Grapeshot Volley',
    vfxPattern: COMBAT_VFX_PATTERN_KINDS.GRAPESHOT_CONE_VOLLEY,
    primaryHex: 0xd97a2b,
    secondaryHex: 0x42484d,
    emissiveHex: 0xffad42,
    durationSec: 0.88,
    rangeM: 10.5,
    arcDeg: 55,
    particleCount: 44,
    baseDamage: 33,
    damageType: 'piercing_fire',
    inflictedDebuffs: Object.freeze(['grapeshot_shred', 'gunsmoke_cough']),
    counteredByUtilityIds: Object.freeze([
      'prop_clockwork_golem_core_shard',
      'prop_alchemist_glowspore_mist_disperser',
    ]),
    descZh: '半跪架稳船用黄铜虎蹲臼炮轰然齐射，55度扇面密集铅铁霰弹伴随滚滚硝烟撕碎前排。',
  }),

  blacksail_flintlock_captain: Object.freeze({
    unitId: 'blacksail_flintlock_captain',
    loreUnitAlias: 'blacksail_corsair_captain',
    factionId: 'blacksail_corsair_syndicate',
    unitNameZh: '黑帆三角帽燧发枪船长',
    skillId: 'skill_blacksail_twin_flintlock_broadside',
    skillNameZh: '双管燧发排铳号令',
    skillNameEn: 'Twin-Flintlock Broadside Flare Command',
    vfxPattern: COMBAT_VFX_PATTERN_KINDS.GRAPESHOT_CONE_VOLLEY,
    primaryHex: 0xc96b2c,
    secondaryHex: 0x2f3740,
    emissiveHex: 0xff9b3d,
    durationSec: 0.94,
    rangeM: 14.0,
    arcDeg: 36,
    particleCount: 34,
    baseDamage: 29,
    damageType: 'piercing_fire',
    inflictedDebuffs: Object.freeze(['broadside_target_flare']),
    counteredByUtilityIds: Object.freeze([
      'prop_alchemist_glowspore_mist_disperser',
      'prop_clockwork_golem_core_shard',
    ]),
    descZh: '双手交替击发精雕燧发短铳并抛射红烟信标，引导黑帆排铳火力覆盖。',
  }),

  blacksail_cutlass_boarder: Object.freeze({
    unitId: 'blacksail_cutlass_boarder',
    loreUnitAlias: 'blacksail_cutthroat',
    factionId: 'blacksail_corsair_syndicate',
    unitNameZh: '跳帮弯刀水手暴徒',
    skillId: 'skill_blacksail_boarding_cutlass_whirl',
    skillNameZh: '黑潮跳帮弯刀旋斩',
    skillNameEn: 'Blacktide Boarding Cutlass Whirl',
    vfxPattern: COMBAT_VFX_PATTERN_KINDS.CRESCENT_CLEAVE_WAVE,
    primaryHex: 0x4f7d82,
    secondaryHex: 0x353c40,
    emissiveHex: 0x76c7cf,
    durationSec: 0.70,
    rangeM: 3.5,
    arcDeg: 180,
    particleCount: 24,
    baseDamage: 21,
    damageType: 'slashing_poison',
    inflictedDebuffs: Object.freeze(['sea_serpent_venom']),
    counteredByUtilityIds: Object.freeze([
      'prop_alchemist_salamander_antivenom_elixir',
      'prop_druid_ancient_oakbark_talisman',
    ]),
    descZh: '借索具滑跃旋身挥砍淬有海蛇麻痹毒的厚背跳帮弯刀，激起咸腥水雾。',
  }),

  blacksail_abyssal_tide_siren: Object.freeze({
    unitId: 'blacksail_abyssal_tide_siren',
    loreUnitAlias: 'blacksail_flintlock_sharpshooter',
    factionId: 'blacksail_corsair_syndicate',
    unitNameZh: '暗礁海妖唤潮祭司',
    skillId: 'skill_blacksail_abyssal_maelstrom_hymn',
    skillNameZh: '暗礁涡流溺魂潮歌',
    skillNameEn: 'Reef-Abyss Maelstrom Siren Hymn',
    vfxPattern: COMBAT_VFX_PATTERN_KINDS.RUNIC_VORTEX_STORM,
    primaryHex: 0x2e7580,
    secondaryHex: 0x1d3138,
    emissiveHex: 0x57c9d9,
    durationSec: 1.18,
    rangeM: 6.8,
    arcDeg: 360,
    particleCount: 38,
    baseDamage: 26,
    damageType: 'cold_psychic',
    inflictedDebuffs: Object.freeze(['siren_drowning_trance', 'undertow_slow']),
    counteredByUtilityIds: Object.freeze([
      'prop_monastery_bronze_calming_bell',
      'prop_league_waterproof_oilcloth_tarpaulin',
    ]),
    descZh: '吟唱深渊海妖潮歌，在敌阵脚下卷起幽蓝咸水漩涡与迷魂声波。',
  }),

  blacksail_harpoon_netter: Object.freeze({
    unitId: 'blacksail_harpoon_netter',
    loreUnitAlias: 'blacksail_harpoon_netter',
    factionId: 'blacksail_corsair_syndicate',
    unitNameZh: '黑礁飞爪捕网手',
    skillId: 'skill_blacksail_weighted_grapple_net',
    skillNameZh: '黑礁铅坠飞爪铁网',
    skillNameEn: 'Blackreef Lead-Weighted Grapple Net',
    vfxPattern: COMBAT_VFX_PATTERN_KINDS.WEIGHTED_NET_SNARE,
    primaryHex: 0x6e7880,
    secondaryHex: 0x3a4045,
    emissiveHex: 0x99aeb8,
    durationSec: 0.84,
    rangeM: 9.5,
    arcDeg: 40,
    particleCount: 26,
    baseDamage: 19,
    damageType: 'piercing',
    inflictedDebuffs: Object.freeze(['ensnared_immobilized']),
    counteredByUtilityIds: Object.freeze([
      'prop_druid_ancient_oakbark_talisman',
      'prop_clockwork_spring_grappling_winch',
    ]),
    descZh: '抛撒挂满铅坠与倒钩铁爪的捕鲸绳网，张网罩落封锁目标闪避与移动。',
  }),
});

export const HOSTILE_UNIT_TACTICAL_SKILLS_LIST = Object.freeze(
  Object.values(HOSTILE_UNIT_TACTICAL_SKILLS_25)
);

const _HOSTILE_SKILL_LOOKUP = (() => {
  const map = new Map();
  for (const entry of HOSTILE_UNIT_TACTICAL_SKILLS_LIST) {
    map.set(normalizeKey(entry.unitId), entry);
    map.set(normalizeKey(entry.skillId), entry);
    map.set(normalizeKey(entry.unitNameZh), entry);
    map.set(normalizeKey(entry.skillNameZh), entry);
    if (entry.loreUnitAlias) {
      map.set(normalizeKey(entry.loreUnitAlias), entry);
    }
  }
  // Additional friendly shorthand aliases from design docs
  map.set('obsidian_inquisitor', HOSTILE_UNIT_TACTICAL_SKILLS_25.cinder_obsidian_inquisitor);
  map.set('hellforged_iron_golem', HOSTILE_UNIT_TACTICAL_SKILLS_25.cinder_hellforged_construct);
  map.set('redfang_powder_sapper', HOSTILE_UNIT_TACTICAL_SKILLS_25.redfang_siege_powder_sapper);
  map.set('sunken_executioner_death_knight', HOSTILE_UNIT_TACTICAL_SKILLS_25.sunken_bell_executioner_knight);
  map.set('nether_lantern_wraith', HOSTILE_UNIT_TACTICAL_SKILLS_25.sunken_spectral_lantern_wraith);
  map.set('frostbone_bonecrusher_troll', HOSTILE_UNIT_TACTICAL_SKILLS_25.frostbone_glacial_troll_crusher);
  map.set('blacksail_heavy_cannoneer', HOSTILE_UNIT_TACTICAL_SKILLS_25.blacksail_swivel_cannoneer);
  return map;
})();

export function resolveHostileUnitTacticalSkill(unitOrSkillId) {
  if (!unitOrSkillId) return null;
  if (typeof unitOrSkillId === 'object') {
    return (
      resolveHostileUnitTacticalSkill(unitOrSkillId.skillId) ||
      resolveHostileUnitTacticalSkill(unitOrSkillId.unitId) ||
      resolveHostileUnitTacticalSkill(unitOrSkillId.archetypeId) ||
      resolveHostileUnitTacticalSkill(unitOrSkillId.id) ||
      null
    );
  }
  return _HOSTILE_SKILL_LOOKUP.get(normalizeKey(unitOrSkillId)) || null;
}

/* ============================================================================
 * 2. 32 NEUTRAL & FIELD UTILITY ITEMS TACTICAL COMBAT LINKAGE CATALOG
 * ========================================================================== */

function makeUtilityCombatSpec(spec) {
  return Object.freeze({
    actionCost: 'bonus_action',
    cooldownTurns: 2,
    durationSec: 0.90,
    particleCount: 28,
    cleansesTags: Object.freeze([]),
    interruptsChant: false,
    shieldHp: 0,
    healHp: 0,
    countersHostileUnits: Object.freeze([]),
    ...spec,
  });
}

export const UTILITY_ITEM_COMBAT_SKILLS_32 = Object.freeze({
  // --- 1..5: Steppe Nomad Khanate (苍风敕勒游牧帐邦) ---
  prop_nomad_fermented_kumis_skin: makeUtilityCombatSpec({
    itemId: 'prop_nomad_fermented_kumis_skin',
    factionId: 'neutral_steppe_nomad_khanate',
    nameZh: '敕勒发酵马奶酒囊',
    combatSkillNameZh: '烈酒驱寒战意昂扬',
    vfxPattern: COMBAT_VFX_PATTERN_KINDS.CAMEL_MUNITIONS_AURA,
    primaryHex: 0xd9a85b,
    emissiveHex: 0xffcf75,
    healHp: 14,
    cleansesTags: Object.freeze(['frostbite_chill', 'frost_slow', 'blizzard_hypothermia', 'frozen_footing']),
    grantedBuffId: 'buff_kumis_frost_immunity',
    countersHostileUnits: Object.freeze([
      'frostbone_glacial_troll_crusher',
      'frostbone_mammoth_harpooner',
      'frostbone_blizzard_runewitch',
    ]),
    descZh: '仰饮发酵马奶烈酒，驱散严寒减速并在3回合内免疫冰霜迟缓、恢复体力。',
  }),

  prop_nomad_falcon_bone_whistle: makeUtilityCombatSpec({
    itemId: 'prop_nomad_falcon_bone_whistle',
    factionId: 'neutral_steppe_nomad_khanate',
    nameZh: '游牧唤隼骨哨',
    combatSkillNameZh: '苍风猎隼破隐俯冲',
    vfxPattern: COMBAT_VFX_PATTERN_KINDS.PROJECTILE_STREAK_BURST,
    primaryHex: 0xc89b54,
    emissiveHex: 0xffe099,
    grantedBuffId: 'buff_falcon_true_sight_mark',
    countersHostileUnits: Object.freeze(['frostbone_wendigo_stalker', 'cinder_abyssal_cult_zealot']),
    descZh: '吹响雕翎骨哨唤来金翼草原猎隼盘旋俯冲，破除敌方风雪迷踪并标记暴击破绽。',
  }),

  prop_bactrian_persian_heavy_saddle: makeUtilityCombatSpec({
    itemId: 'prop_bactrian_persian_heavy_saddle',
    factionId: 'neutral_steppe_nomad_khanate',
    nameZh: '双峰驼波斯重装驮鞍',
    combatSkillNameZh: '重装驼鞍坚壁扩容',
    vfxPattern: COMBAT_VFX_PATTERN_KINDS.CAMEL_MUNITIONS_AURA,
    primaryHex: 0xb87b48,
    emissiveHex: 0xf2ba6b,
    shieldHp: 22,
    grantedBuffId: 'buff_persian_camel_heavy_munitions_plus',
    descZh: '加固双峰驮驼军需挂架，令【驼峰重囊军需】首回合荒原耐力护盾量提升35%，零动作取药次数+1。',
  }),

  prop_nomad_windhorse_prayer_charm: makeUtilityCombatSpec({
    itemId: 'prop_nomad_windhorse_prayer_charm',
    factionId: 'neutral_steppe_nomad_khanate',
    nameZh: '风马祈福护符',
    combatSkillNameZh: '长生天顺风迅捷祝祷',
    vfxPattern: COMBAT_VFX_PATTERN_KINDS.SONIC_TOTEM_RINGS,
    primaryHex: 0x7ab8a8,
    emissiveHex: 0xaef2df,
    grantedBuffId: 'buff_windhorse_evasion_stride',
    descZh: '风马经幡微光环绕全队，移动距离+2m且远程闪避率显著提升。',
  }),

  prop_nomad_felt_windbreak_screen: makeUtilityCombatSpec({
    itemId: 'prop_nomad_felt_windbreak_screen',
    factionId: 'neutral_steppe_nomad_khanate',
    nameZh: '敕勒羊毛防风毡屏',
    combatSkillNameZh: '厚毡御箭防风掩体',
    vfxPattern: COMBAT_VFX_PATTERN_KINDS.CRYSTAL_AEGIS_MATRIX,
    primaryHex: 0xcfc3ad,
    emissiveHex: 0xe8dec8,
    shieldHp: 20,
    countersHostileUnits: Object.freeze(['cinder_ash_arbalist', 'redfang_javelin_skirmisher']),
    descZh: '就地支起浸油厚羊毛毡屏，削减敌方重弩与投矛45%远程穿透伤害。',
  }),

  // --- 6..10: Ancient Oak Druidic Grove Circle (古橡翡翠德鲁伊环盟) ---
  prop_druid_livingwood_healing_salve: makeUtilityCombatSpec({
    itemId: 'prop_druid_livingwood_healing_salve',
    factionId: 'neutral_druidic_grove_circle',
    nameZh: '翡翠活木愈合药膏',
    combatSkillNameZh: '活木生机止血愈合',
    vfxPattern: COMBAT_VFX_PATTERN_KINDS.CAMEL_MUNITIONS_AURA,
    primaryHex: 0x569e62,
    emissiveHex: 0x8ce89b,
    healHp: 26,
    cleansesTags: Object.freeze(['bleeding_gash', 'barbed_bleed', 'frostclaw_bleed', 'searing_wound']),
    countersHostileUnits: Object.freeze(['redfang_javelin_skirmisher', 'frostbone_wendigo_stalker']),
    descZh: '涂抹翠绿树脂药膏，瞬间止住撕裂流血并立刻恢复可观生命值。',
  }),

  prop_druid_beast_affinity_pinecone_sachet: makeUtilityCombatSpec({
    itemId: 'prop_druid_beast_affinity_pinecone_sachet',
    factionId: 'neutral_druidic_grove_circle',
    nameZh: '百兽亲和松果香囊',
    combatSkillNameZh: '古林威仪驯兽安抚',
    vfxPattern: COMBAT_VFX_PATTERN_KINDS.HARMONIC_MANDALA_CLEANSE,
    primaryHex: 0x6b9452,
    emissiveHex: 0xa9db84,
    countersHostileUnits: Object.freeze([
      'redfang_goblin_warg_lancer',
      'cinder_obsidian_hellhound_handler',
      'frostbone_winter_wolf_packmaster',
    ]),
    descZh: '散发太古松脂气息安抚并震慑敌方座狼、冬狼与受缚冥犬，使其拒绝扑咬一回合。',
  }),

  prop_druid_ancient_oakbark_talisman: makeUtilityCombatSpec({
    itemId: 'prop_druid_ancient_oakbark_talisman',
    factionId: 'neutral_druidic_grove_circle',
    nameZh: '古橡树皮护身符',
    combatSkillNameZh: '千年橡皮坚韧挣脱',
    vfxPattern: COMBAT_VFX_PATTERN_KINDS.CRYSTAL_AEGIS_MATRIX,
    primaryHex: 0x6e5a42,
    emissiveHex: 0x9ec47c,
    shieldHp: 18,
    cleansesTags: Object.freeze(['ensnared_immobilized', 'harpoon_tethered', 'mire_bog_pin']),
    countersHostileUnits: Object.freeze(['blacksail_harpoon_netter', 'blacksail_cutlass_boarder']),
    descZh: '激发古橡树皮铁木护甲并震断铅坠捕网与鱼叉束缚。',
  }),

  prop_druid_firefly_biolum_lantern: makeUtilityCombatSpec({
    itemId: 'prop_druid_firefly_biolum_lantern',
    factionId: 'neutral_druidic_grove_circle',
    nameZh: '夜光萤火提灯',
    combatSkillNameZh: '森海流萤破暗显影',
    vfxPattern: COMBAT_VFX_PATTERN_KINDS.HARMONIC_MANDALA_CLEANSE,
    primaryHex: 0x8FBF6A,
    emissiveHex: 0xc9f598,
    cleansesTags: Object.freeze(['ash_blindness', 'necrotic_fog_blind']),
    countersHostileUnits: Object.freeze(['frostbone_wendigo_stalker', 'cinder_abyssal_cult_zealot']),
    descZh: '释放温润流萤光晕照亮暗域视野，解除致盲并揭示隐匿突袭敌人。',
  }),

  prop_druid_dewdrop_revival_nectar: makeUtilityCombatSpec({
    itemId: 'prop_druid_dewdrop_revival_nectar',
    factionId: 'neutral_druidic_grove_circle',
    nameZh: '晨露苏生花蜜饮',
    combatSkillNameZh: '圣湖晨露苏生甘霖',
    vfxPattern: COMBAT_VFX_PATTERN_KINDS.HARMONIC_MANDALA_CLEANSE,
    primaryHex: 0x64b59e,
    emissiveHex: 0xa6f7de,
    healHp: 38,
    cleansesTags: Object.freeze(['healing_reduction', 'spirit_chill']),
    descZh: '饮下凝聚月瓣晨露的甘露，大幅恢复生命与法力并破除禁疗枯萎。',
  }),

  // --- 11..15: Cloudcrest Astral Monastic Order (云顶星穹苦修隐修院) ---
  prop_monastery_cloudmist_zen_tea: makeUtilityCombatSpec({
    itemId: 'prop_monastery_cloudmist_zen_tea',
    factionId: 'neutral_astral_monastic_order',
    nameZh: '云雾高山禅茶',
    combatSkillNameZh: '云顶茗香澄明凝神',
    vfxPattern: COMBAT_VFX_PATTERN_KINDS.CAMEL_MUNITIONS_AURA,
    primaryHex: 0x7ea685,
    emissiveHex: 0xbbe6c1,
    grantedBuffId: 'buff_zen_tea_spell_focus',
    descZh: '茶香涤荡杂念，法术专注豁免与暴击精准率在3回合内大幅提升。',
  }),

  prop_monastery_bronze_calming_bell: makeUtilityCombatSpec({
    itemId: 'prop_monastery_bronze_calming_bell',
    factionId: 'neutral_astral_monastic_order',
    nameZh: '青铜静心梵铃',
    combatSkillNameZh: '梵音破妄清心涤咒',
    vfxPattern: COMBAT_VFX_PATTERN_KINDS.HARMONIC_MANDALA_CLEANSE,
    primaryHex: 0xc49a52,
    emissiveHex: 0xffe299,
    durationSec: 1.15,
    particleCount: 40,
    interruptsChant: true,
    cleansesTags: Object.freeze([
      'death_knell_curse',
      'sunken_bell_curse',
      'soul_siphon_suppression',
      'mental_suppression',
      'wardrum_intimidation',
      'siren_drowning_trance',
      'zealot_frenzy_mark',
    ]),
    grantedBuffId: 'buff_bronze_bell_mind_ward',
    countersHostileUnits: Object.freeze([
      'cinder_obsidian_inquisitor',
      'sunken_bell_executioner_knight',
      'sunken_spectral_lantern_wraith',
      'sunken_lich_bell_chanter',
      'redfang_blood_totem_shaman',
      'blacksail_abyssal_tide_siren',
    ]),
    descZh: '摇响云顶古青铜梵铃，荡开三重金色梵音涟漪，立即驱散全队诅咒与心智压抑减益，并震断死灵缚灵与邪祭吟唱！',
  }),

  prop_monastery_brass_astrolabe_compass: makeUtilityCombatSpec({
    itemId: 'prop_monastery_brass_astrolabe_compass',
    factionId: 'neutral_astral_monastic_order',
    nameZh: '黄铜观星罗盘',
    combatSkillNameZh: '星轨推演先机洞悉',
    vfxPattern: COMBAT_VFX_PATTERN_KINDS.SONIC_TOTEM_RINGS,
    primaryHex: 0xb89658,
    emissiveHex: 0xf5d996,
    grantedBuffId: 'buff_astrolabe_foresight',
    descZh: '转动黄铜星盘推演敌招轨迹，全队先攻与反应闪避豁免获得星辉加持。',
  }),

  prop_monastery_handcopied_sutra_scroll: makeUtilityCombatSpec({
    itemId: 'prop_monastery_handcopied_sutra_scroll',
    factionId: 'neutral_astral_monastic_order',
    nameZh: '抄经古卷',
    combatSkillNameZh: '星穹古卷护心真言',
    vfxPattern: COMBAT_VFX_PATTERN_KINDS.HARMONIC_MANDALA_CLEANSE,
    primaryHex: 0xd6c49e,
    emissiveHex: 0xfff0c7,
    shieldHp: 16,
    cleansesTags: Object.freeze(['mental_suppression', 'siren_drowning_trance']),
    descZh: '展开手抄梵文古卷化作微光字环，抵御死灵与暗渊精神侵蚀。',
  }),

  prop_monastery_incense_ward_censer: makeUtilityCombatSpec({
    itemId: 'prop_monastery_incense_ward_censer',
    factionId: 'neutral_astral_monastic_order',
    nameZh: '雪松破障香炉',
    combatSkillNameZh: '高山雪松净秽结界',
    vfxPattern: COMBAT_VFX_PATTERN_KINDS.ALCHEMICAL_MIST_PURGE,
    primaryHex: 0x8ea383,
    emissiveHex: 0xcbe3bd,
    cleansesTags: Object.freeze(['carrion_plague_poison', 'soul_siphon_suppression']),
    countersHostileUnits: Object.freeze(['sunken_plague_censer_ghoul', 'sunken_spectral_lantern_wraith']),
    descZh: '点燃高山雪松净香，驱退腐尸疫瘴与幽冥怨灵的近身纠缠。',
  }),

  // --- 16..20: Mistfen Apothecary Coven (迷雾草泽炼金药师泽寨) ---
  prop_alchemist_salamander_antivenom_elixir: makeUtilityCombatSpec({
    itemId: 'prop_alchemist_salamander_antivenom_elixir',
    factionId: 'neutral_mistfen_apothecary_coven',
    nameZh: '迷雾大鲵抗毒灵药',
    combatSkillNameZh: '泽鲵灵液百毒立解',
    vfxPattern: COMBAT_VFX_PATTERN_KINDS.CAMEL_MUNITIONS_AURA,
    primaryHex: 0x4ea88a,
    emissiveHex: 0x82f2cc,
    healHp: 18,
    cleansesTags: Object.freeze(['carrion_plague_poison', 'sea_serpent_venom']),
    grantedBuffId: 'buff_salamander_poison_immunity',
    countersHostileUnits: Object.freeze(['sunken_plague_censer_ghoul', 'blacksail_cutlass_boarder']),
    descZh: '服下大鲵腺体提纯灵药，瞬间净化尸疫与海蛇麻痹奇毒并获得毒瘴免疫。',
  }),

  prop_alchemist_copper_portable_alembic: makeUtilityCombatSpec({
    itemId: 'prop_alchemist_copper_portable_alembic',
    factionId: 'neutral_mistfen_apothecary_coven',
    nameZh: '炼金铜制便携蒸馏器',
    combatSkillNameZh: '战地急馏灵药倍增',
    vfxPattern: COMBAT_VFX_PATTERN_KINDS.WEAPON_TEMPER_COATING,
    primaryHex: 0xb87648,
    emissiveHex: 0x7ef2c9,
    grantedBuffId: 'buff_alembic_potion_potency',
    descZh: '快速蒸馏激化药效，使下一瓶治疗或增益炼金药剂效能提升50%。',
  }),

  prop_alchemist_glowspore_mist_disperser: makeUtilityCombatSpec({
    itemId: 'prop_alchemist_glowspore_mist_disperser',
    factionId: 'neutral_mistfen_apothecary_coven',
    nameZh: '幽光孢子驱雾瓶',
    combatSkillNameZh: '幽光孢风涤烟破雾',
    vfxPattern: COMBAT_VFX_PATTERN_KINDS.ALCHEMICAL_MIST_PURGE,
    primaryHex: 0x5cc4b8,
    emissiveHex: 0x99fff0,
    durationSec: 1.00,
    particleCount: 36,
    cleansesTags: Object.freeze(['necrotic_fog_blind', 'gunsmoke_cough', 'ash_blindness', 'broadside_target_flare']),
    countersHostileUnits: Object.freeze([
      'sunken_lich_bell_chanter',
      'blacksail_swivel_cannoneer',
      'blacksail_flintlock_captain',
      'cinder_obsidian_inquisitor',
    ]),
    descZh: '掷碎幽光孢子旋风瓶，一举吹散沉钟死雾、硫火毒烟与黑帆火药烟幕！',
  }),

  prop_alchemist_camphor_insect_oil: makeUtilityCombatSpec({
    itemId: 'prop_alchemist_camphor_insect_oil',
    factionId: 'neutral_mistfen_apothecary_coven',
    nameZh: '草泽樟脑驱虫油',
    combatSkillNameZh: '樟脑护膜涉沼轻身',
    vfxPattern: COMBAT_VFX_PATTERN_KINDS.WEAPON_TEMPER_COATING,
    primaryHex: 0x7ca668,
    emissiveHex: 0xb5e69c,
    cleansesTags: Object.freeze(['mire_bog_pin', 'undertow_slow']),
    countersHostileUnits: Object.freeze(['sunken_bone_tower_phalanx']),
    descZh: '涂抹辛香樟脑油膜，无视腐沼泥泞与暗礁水流减速限制。',
  }),

  prop_alchemist_frostfire_tempering_vial: makeUtilityCombatSpec({
    itemId: 'prop_alchemist_frostfire_tempering_vial',
    factionId: 'neutral_mistfen_apothecary_coven',
    nameZh: '霜火淬刃炼金涂剂',
    combatSkillNameZh: '霜火双态兵刃淬炼',
    vfxPattern: COMBAT_VFX_PATTERN_KINDS.WEAPON_TEMPER_COATING,
    primaryHex: 0xe0632d,
    emissiveHex: 0x6ce8ff,
    grantedBuffId: 'buff_frostfire_adaptive_edge',
    countersHostileUnits: Object.freeze([
      'frostbone_glacial_troll_crusher',
      'cinder_hellforged_construct',
      'cinder_magma_halberdier',
    ]),
    descZh: '为兵刃覆上炽火或寒霜炼金锋芒：炽火档位彻底灼封霜骸巨魔再生，寒霜档位脆化黑曜熔岩护甲！',
  }),

  // --- 21..25: Mithril Clockwork Relic Expedition (秘银发条考古勘探团) ---
  prop_clockwork_geologist_pickhammer: makeUtilityCombatSpec({
    itemId: 'prop_clockwork_geologist_pickhammer',
    factionId: 'neutral_clockwork_relic_expedition',
    nameZh: '发条勘探地质锤',
    combatSkillNameZh: '蓄力簧片震壳碎甲',
    vfxPattern: COMBAT_VFX_PATTERN_KINDS.RADIAL_QUAKE_SLAM,
    primaryHex: 0xb8965e,
    emissiveHex: 0xffd27d,
    countersHostileUnits: Object.freeze([
      'cinder_hellforged_construct',
      'redfang_ironjaw_warlord_brute',
      'sunken_bell_executioner_knight',
      'sunken_bone_tower_phalanx',
    ]),
    descZh: '扣动内置蓄力发条簧片猛击，对铁魔像、石像鬼、重盾兽人与骸骨护甲造成巨额破甲震裂。',
  }),

  prop_clockwork_brass_folding_spyglass: makeUtilityCombatSpec({
    itemId: 'prop_clockwork_brass_folding_spyglass',
    factionId: 'neutral_clockwork_relic_expedition',
    nameZh: '黄铜折叠望远镜',
    combatSkillNameZh: '精密测距弱点洞穿',
    vfxPattern: COMBAT_VFX_PATTERN_KINDS.SONIC_TOTEM_RINGS,
    primaryHex: 0xc29e59,
    emissiveHex: 0xffe59e,
    grantedBuffId: 'buff_spyglass_weakpoint_lock',
    countersHostileUnits: Object.freeze(['redfang_blood_totem_shaman', 'frostbone_blizzard_runewitch']),
    descZh: '远距锁定敌阵萨满与霜语女巫施法破绽，令下一次远程打击必中且附加破法硬直。',
  }),

  prop_clockwork_mithril_gear_repair_kit: makeUtilityCombatSpec({
    itemId: 'prop_clockwork_mithril_gear_repair_kit',
    factionId: 'neutral_clockwork_relic_expedition',
    nameZh: '秘银齿轮修补工具箱',
    combatSkillNameZh: '秘银铆接急修拆械',
    vfxPattern: COMBAT_VFX_PATTERN_KINDS.WEAPON_TEMPER_COATING,
    primaryHex: 0x9aa8b5,
    emissiveHex: 0xd4ecff,
    shieldHp: 18,
    cleansesTags: Object.freeze(['sundered_armor', 'armor_crack', 'charred_armor', 'slag_armor_melt']),
    countersHostileUnits: Object.freeze(['redfang_siege_powder_sapper']),
    descZh: '迅速修复破损护甲并可拆卸敌方攻城火药机关与床弩锁扣。',
  }),

  prop_clockwork_golem_core_shard: makeUtilityCombatSpec({
    itemId: 'prop_clockwork_golem_core_shard',
    factionId: 'neutral_clockwork_relic_expedition',
    nameZh: '古代石魔像核心残片',
    combatSkillNameZh: '太古岩晶矩阵护盾',
    vfxPattern: COMBAT_VFX_PATTERN_KINDS.CRYSTAL_AEGIS_MATRIX,
    primaryHex: 0xb88f56,
    emissiveHex: 0xffd480,
    durationSec: 1.25,
    particleCount: 40,
    shieldHp: 45,
    cleansesTags: Object.freeze(['stagger_knockdown', 'glacial_stagger', 'shield_daze']),
    grantedBuffId: 'buff_ancient_golem_rock_crystal_aegis',
    countersHostileUnits: Object.freeze([
      'cinder_hellforged_construct',
      'frostbone_glacial_troll_crusher',
      'blacksail_swivel_cannoneer',
      'redfang_ironjaw_warlord_brute',
      'blacksail_flintlock_captain',
    ]),
    descZh: '激活旧纪元魔像核心符文，在身周展开六角悬浮琥珀花岗岩晶护盾，正面硬接重锤裂地与虎蹲霰弹齐射！',
  }),

  prop_clockwork_spring_grappling_winch: makeUtilityCombatSpec({
    itemId: 'prop_clockwork_spring_grappling_winch',
    factionId: 'neutral_clockwork_relic_expedition',
    nameZh: '发条飞爪攀岩绞盘',
    combatSkillNameZh: '发条飞爪破网突进',
    vfxPattern: COMBAT_VFX_PATTERN_KINDS.HARPOON_TETHER_PULL,
    primaryHex: 0x8e99a3,
    emissiveHex: 0xc9e2f5,
    cleansesTags: Object.freeze(['ensnared_immobilized', 'harpoon_tethered']),
    countersHostileUnits: Object.freeze(['blacksail_harpoon_netter', 'frostbone_mammoth_harpooner']),
    descZh: '弹射精钢三爪钩锁扯断捕鲸网束缚，并高速牵引突入高台敌后。',
  }),

  // --- 26..32: Greysail Free Caravan & Harbor League (灰帆自由行商驿盟) ---
  prop_league_six_realms_taxfree_writ: makeUtilityCombatSpec({
    itemId: 'prop_league_six_realms_taxfree_writ',
    factionId: 'neutral_free_caravan_harbor_league',
    nameZh: '六国免税通关火漆文书',
    combatSkillNameZh: '自由盟约护商战令',
    vfxPattern: COMBAT_VFX_PATTERN_KINDS.SONIC_TOTEM_RINGS,
    primaryHex: 0xc49c64,
    emissiveHex: 0xffe0a6,
    grantedBuffId: 'buff_caravan_escort_morale',
    descZh: '出示六国火漆盟约激励随行护卫与同伴，全队攻击士气与格挡韧性提升。',
  }),

  prop_camp_folding_canvas_pavilion: makeUtilityCombatSpec({
    itemId: 'prop_camp_folding_canvas_pavilion',
    factionId: 'neutral_free_caravan_harbor_league',
    nameZh: '折叠行军帆布帐篷',
    combatSkillNameZh: '行军急驻整备休整',
    vfxPattern: COMBAT_VFX_PATTERN_KINDS.CAMEL_MUNITIONS_AURA,
    primaryHex: 0xc2b399,
    emissiveHex: 0xede0c7,
    healHp: 20,
    grantedBuffId: 'buff_camp_well_rested_stamina',
    descZh: '战地快速掩蔽整备，恢复队伍耐力并稳固阵脚。',
  }),

  prop_camp_castiron_tripod_cauldron: makeUtilityCombatSpec({
    itemId: 'prop_camp_castiron_tripod_cauldron',
    factionId: 'neutral_free_caravan_harbor_league',
    nameZh: '铸铁三脚野炊吊锅',
    combatSkillNameZh: '滚烫行军浓汤强体',
    vfxPattern: COMBAT_VFX_PATTERN_KINDS.CAMEL_MUNITIONS_AURA,
    primaryHex: 0xb86d3c,
    emissiveHex: 0xffb266,
    healHp: 24,
    grantedBuffId: 'buff_hot_ration_fortitude',
    descZh: '分发滚烫浓汤热食，恢复全队生命并提升强韧豁免。',
  }),

  prop_tack_forged_steel_horseshoes: makeUtilityCombatSpec({
    itemId: 'prop_tack_forged_steel_horseshoes',
    factionId: 'neutral_free_caravan_harbor_league',
    nameZh: '精锻马蹄铁',
    combatSkillNameZh: '铁蹄踏阵冲锋增幅',
    vfxPattern: COMBAT_VFX_PATTERN_KINDS.RADIAL_QUAKE_SLAM,
    primaryHex: 0x8d97a1,
    emissiveHex: 0xd2e6fa,
    grantedBuffId: 'buff_forged_horseshoe_trample',
    descZh: '强化坐骑与驮兽铁蹄抓地力，骑乘突击与机动脱离速度大幅提升。',
  }),

  prop_league_waterproof_oilcloth_tarpaulin: makeUtilityCombatSpec({
    itemId: 'prop_league_waterproof_oilcloth_tarpaulin',
    factionId: 'neutral_free_caravan_harbor_league',
    nameZh: '行商桐油防水苫布',
    combatSkillNameZh: '桐油披挂防潮御浪',
    vfxPattern: COMBAT_VFX_PATTERN_KINDS.CRYSTAL_AEGIS_MATRIX,
    primaryHex: 0x8f7c5c,
    emissiveHex: 0xc9b48d,
    shieldHp: 16,
    cleansesTags: Object.freeze(['undertow_slow', 'grapeshot_shred']),
    countersHostileUnits: Object.freeze(['blacksail_abyssal_tide_siren']),
    descZh: '披覆韧性桐油防水苫布，抵御海妖潮浪冲击并保护火药药剂不致受潮失效。',
  }),

  prop_camp_flint_stormproof_tinderbox: makeUtilityCombatSpec({
    itemId: 'prop_camp_flint_stormproof_tinderbox',
    factionId: 'neutral_free_caravan_harbor_league',
    nameZh: '防风燧石火绒匣',
    combatSkillNameZh: '烈焰火绒破冰驱狼',
    vfxPattern: COMBAT_VFX_PATTERN_KINDS.WEAPON_TEMPER_COATING,
    primaryHex: 0xd96528,
    emissiveHex: 0xffa347,
    cleansesTags: Object.freeze(['frostbite_chill', 'frozen_footing', 'blizzard_hypothermia']),
    countersHostileUnits: Object.freeze(['frostbone_wendigo_stalker', 'frostbone_blizzard_runewitch']),
    descZh: '暴雪中一击迸发炽烈火炬焰浪，惊退冬狼与霜魇猎手并瞬间融解冰封。',
  }),

  prop_league_caravan_signal_flare_tube: makeUtilityCombatSpec({
    itemId: 'prop_league_caravan_signal_flare_tube',
    factionId: 'neutral_free_caravan_harbor_league',
    nameZh: '驿盟求援响箭铜筒',
    combatSkillNameZh: '鸣镝强光震狼呼援',
    vfxPattern: COMBAT_VFX_PATTERN_KINDS.PROJECTILE_STREAK_BURST,
    primaryHex: 0xd95a2b,
    emissiveHex: 0xffc44d,
    interruptsChant: true,
    countersHostileUnits: Object.freeze(['redfang_goblin_warg_lancer']),
    grantedBuffId: 'buff_caravan_crossbow_covering_fire',
    descZh: '向天鸣放尖啸赤金响箭，强光爆鸣令赤牙座狼受惊失控并唤来驿盟弩手火力支援！',
  }),
});

export const UTILITY_ITEM_COMBAT_SKILLS_LIST = Object.freeze(
  Object.values(UTILITY_ITEM_COMBAT_SKILLS_32)
);

const _UTILITY_SKILL_LOOKUP = (() => {
  const map = new Map();
  for (const item of UTILITY_ITEM_COMBAT_SKILLS_LIST) {
    map.set(normalizeKey(item.itemId), item);
    map.set(normalizeKey(item.nameZh), item);
    map.set(normalizeKey(item.combatSkillNameZh), item);
  }
  map.set('bronze_calming_bell', UTILITY_ITEM_COMBAT_SKILLS_32.prop_monastery_bronze_calming_bell);
  map.set('ancient_stone_golem_core_shard', UTILITY_ITEM_COMBAT_SKILLS_32.prop_clockwork_golem_core_shard);
  map.set('golem_core_shard', UTILITY_ITEM_COMBAT_SKILLS_32.prop_clockwork_golem_core_shard);
  return map;
})();

export function resolveUtilityItemCombatSkill(itemIdOrName) {
  if (!itemIdOrName) return null;
  if (typeof itemIdOrName === 'object') {
    return (
      resolveUtilityItemCombatSkill(itemIdOrName.itemId) ||
      resolveUtilityItemCombatSkill(itemIdOrName.propId) ||
      resolveUtilityItemCombatSkill(itemIdOrName.id) ||
      resolveUtilityItemCombatSkill(itemIdOrName.nameZh) ||
      null
    );
  }
  return _UTILITY_SKILL_LOOKUP.get(normalizeKey(itemIdOrName)) || null;
}

/* ============================================================================
 * 3. BACTRIAN PACK CAMEL (`bactrian_pack_camel`) BATTLEFIELD SUPPLY PASSIVE
 *    【驼峰重囊军需】: Round-1 Team Steppe Stamina Shield + 0-Action Large Potion
 * ========================================================================== */

export const BACTRIAN_PACK_CAMEL_BATTLE_SUPPORT = Object.freeze({
  companionSpeciesId: 'bactrian_pack_camel',
  companionNameZh: '荒原双峰驮驼',
  passiveId: 'passive_bactrian_camel_heavy_munitions',
  passiveNameZh: '驼峰重囊军需',
  passiveNameEn: 'Twin-Hump Heavy Munitions Supply',
  vfxPattern: COMBAT_VFX_PATTERN_KINDS.CAMEL_MUNITIONS_AURA,
  primaryHex: 0xc8964b,
  secondaryHex: 0x7d5c38,
  emissiveHex: 0xffd27a,
  round1ShieldBaseHp: 28,
  round1ShieldPerPartyLevel: 4,
  persianSaddleShieldMultiplier: 1.35,
  staminaRegenBonusPct: 25,
  knockbackResistPct: 40,
  baseFreeActionLargePotionDrawsPerTurn: 1,
  persianSaddleBonusPotionDraws: 1,
  eligibleLargePotionTags: Object.freeze([
    'large_potion',
    'alchemical_elixir',
    'healing_draught',
    'antivenom_elixir',
    'tempering_vial',
    'revival_nectar',
  ]),
  descZh: '荒原双峰驮驼随行入战时自动触发【驼峰重囊军需】：首回合为全队展开荒原耐力护盾，且每回合允许零动作直接从驼鞍重囊取用大型炼金药剂。',
});

export function evaluateBactrianCamelRoundStartSupport(partyMembers = [], options = {}) {
  const hasCamel =
    options.hasBactrianPackCamel !== false &&
    (Boolean(options.hasBactrianPackCamel) ||
      options.companionMountId === 'bactrian_pack_camel' ||
      options.activePackBeastId === 'bactrian_pack_camel' ||
      true);

  if (!hasCamel) {
    return { triggered: false, reason: 'camel_not_present' };
  }

  const partyLevel = Math.max(1, Number(options.partyLevel) || 3);
  const hasPersianHeavySaddle = Boolean(
    options.hasPersianHeavySaddle ||
      options.equippedSaddleId === 'prop_bactrian_persian_heavy_saddle'
  );
  const rawShield =
    BACTRIAN_PACK_CAMEL_BATTLE_SUPPORT.round1ShieldBaseHp +
    partyLevel * BACTRIAN_PACK_CAMEL_BATTLE_SUPPORT.round1ShieldPerPartyLevel;
  const shieldHpPerMember = Math.round(
    rawShield *
      (hasPersianHeavySaddle
        ? BACTRIAN_PACK_CAMEL_BATTLE_SUPPORT.persianSaddleShieldMultiplier
        : 1.0)
  );
  const freePotionDrawsPerTurn =
    BACTRIAN_PACK_CAMEL_BATTLE_SUPPORT.baseFreeActionLargePotionDrawsPerTurn +
    (hasPersianHeavySaddle ? BACTRIAN_PACK_CAMEL_BATTLE_SUPPORT.persianSaddleBonusPotionDraws : 0);

  const normalizedParty = Array.isArray(partyMembers) && partyMembers.length > 0
    ? partyMembers
    : [{ id: 'player_hero', nameZh: '领队冒险者' }];

  const shieldedMembers = normalizedParty.map((member, idx) => {
    const mId = member?.id || `party_member_${idx + 1}`;
    if (member && typeof member === 'object' && !Object.isFrozen(member)) {
      member.tempShieldHp = Math.max(Number(member.tempShieldHp) || 0, shieldHpPerMember);
      member.freeLargePotionDrawsRemaining = freePotionDrawsPerTurn;
    }
    return {
      memberId: mId,
      nameZh: member?.nameZh || member?.name || mId,
      grantedShieldHp: shieldHpPerMember,
      staminaRegenBonusPct: BACTRIAN_PACK_CAMEL_BATTLE_SUPPORT.staminaRegenBonusPct,
      freeLargePotionDrawsRemaining: freePotionDrawsPerTurn,
    };
  });

  return {
    triggered: true,
    companionSpeciesId: BACTRIAN_PACK_CAMEL_BATTLE_SUPPORT.companionSpeciesId,
    passiveId: BACTRIAN_PACK_CAMEL_BATTLE_SUPPORT.passiveId,
    passiveNameZh: BACTRIAN_PACK_CAMEL_BATTLE_SUPPORT.passiveNameZh,
    hasPersianHeavySaddle,
    shieldHpPerMember,
    totalPartyShieldHp: shieldHpPerMember * shieldedMembers.length,
    freeActionLargePotionDrawsPerTurn: freePotionDrawsPerTurn,
    staminaRegenBonusPct: BACTRIAN_PACK_CAMEL_BATTLE_SUPPORT.staminaRegenBonusPct,
    knockbackResistPct: BACTRIAN_PACK_CAMEL_BATTLE_SUPPORT.knockbackResistPct,
    shieldedMembers,
    messageZh: `荒原双峰驮驼触发【驼峰重囊军需】：全队获得 ${shieldHpPerMember} 点荒原耐力护盾，每回合可零动作取用大型炼金药剂 ${freePotionDrawsPerTurn} 次！`,
  };
}

export function consumeCamelFreeActionLargePotion(actorState = {}, potionSpec = {}) {
  const remaining = Number(actorState?.freeLargePotionDrawsRemaining ?? 1);
  if (remaining <= 0) {
    return {
      ok: false,
      reason: 'free_camel_potion_quota_exhausted',
      actionCostUsed: 'action',
      messageZh: '本回合【驼峰重囊军需】零动作取药次数已用尽，需消耗常规动作取药。',
    };
  }
  const nextRemaining = Math.max(0, remaining - 1);
  if (actorState && typeof actorState === 'object' && !Object.isFrozen(actorState)) {
    actorState.freeLargePotionDrawsRemaining = nextRemaining;
    if (Number(potionSpec.healHp) > 0 && typeof actorState.hp === 'number') {
      const maxHp = Number(actorState.maxHp) || actorState.hp + Number(potionSpec.healHp);
      actorState.hp = Math.min(maxHp, actorState.hp + Number(potionSpec.healHp));
    }
  }
  const potionNameZh = potionSpec?.nameZh || potionSpec?.id || '大型炼金药剂';
  return {
    ok: true,
    passiveId: BACTRIAN_PACK_CAMEL_BATTLE_SUPPORT.passiveId,
    actionCostUsed: 'zero_action_free',
    consumedActionPoints: 0,
    consumedBonusActionPoints: 0,
    potionId: potionSpec?.id || 'item_large_alchemical_potion',
    potionNameZh,
    healApplied: Number(potionSpec?.healHp) || 32,
    remainingFreeDrawsThisTurn: nextRemaining,
    messageZh: `借【驼峰重囊军需】从双峰驮驼侧囊零动作顺手取饮【${potionNameZh}】，不消耗任何回合动作！`,
  };
}

export function resolveTacticalCounterInteraction(utilityItemId, hostileUnitOrSkillId, targetDebuffs = []) {
  const util = resolveUtilityItemCombatSkill(utilityItemId);
  const hostile = resolveHostileUnitTacticalSkill(hostileUnitOrSkillId);
  if (!util) {
    return { ok: false, reason: 'unknown_utility_item' };
  }

  const activeDebuffs = Array.isArray(targetDebuffs) ? targetDebuffs : [];
  const cleansedDebuffs = activeDebuffs.filter((d) => util.cleansesTags.includes(d));
  const isDirectCounter = Boolean(
    hostile &&
      (util.countersHostileUnits.includes(hostile.unitId) ||
        (hostile.loreUnitAlias && util.countersHostileUnits.includes(hostile.loreUnitAlias)) ||
        hostile.counteredByUtilityIds.includes(util.itemId))
  );
  const interruptedSkillId =
    Boolean(hostile && util.interruptsChant && isDirectCounter) ? hostile.skillId : null;

  return {
    ok: true,
    utilityItemId: util.itemId,
    utilityNameZh: util.nameZh,
    combatSkillNameZh: util.combatSkillNameZh,
    isDirectCounter,
    interruptedSkillId,
    cleansedDebuffs,
    grantedShieldHp: isDirectCounter && util.shieldHp > 0 ? Math.round(util.shieldHp * 1.25) : util.shieldHp,
    grantedHealHp: util.healHp,
    grantedBuffId: util.grantedBuffId || null,
    summaryZh: isDirectCounter
      ? `【${util.nameZh}】精准克制【${hostile.unitNameZh}】的【${hostile.skillNameZh}】！`
      : `已施展【${util.nameZh}】（${util.combatSkillNameZh}）。`,
  };
}

/* ============================================================================
 * 3B. V18 ISEKAI & DUNGEON MESHI 8 MICRO-VOXEL 3D VFX CATALOG & GEOMETRY BANK
 *     (ZERO Smooth Sphere / Ring / Cylinder / Cone Primitives Added!)
 * ========================================================================== */

export const ISEKAI_AND_CULINARY_VFX_CATALOG_8 = Object.freeze([
  'vfx_true_eye_hexagram_appraisal',
  'vfx_dungeon_meshi_hotpot_aroma_burst',
  'vfx_wormwood_pacify_incense_cloud',
  'vfx_tobias_silver_mirror_reflect_beam',
  'vfx_slime_gel_elastic_splash_net',
  'vfx_holy_sword_dawnlight_excalibur_arc',
  'vfx_lagrange_astrolabe_time_stasis',
  'vfx_crimson_dragon_furnace_breath',
]);

export const ISEKAI_AND_CULINARY_VFX_SPECS_8 = Object.freeze({
  vfx_true_eye_hexagram_appraisal: Object.freeze({
    vfxId: 'vfx_true_eye_hexagram_appraisal',
    vfxPattern: COMBAT_VFX_PATTERN_KINDS.TRUE_EYE_HEXAGRAM_APPRAISAL,
    nameZh: '真眼鉴定金色六芒星立体旋转法阵',
    category: 'isekai_appraisal',
    primaryHex: 0xf59e0b,
    secondaryHex: 0x38bdf8,
    emissiveHex: 0xfef08a,
    durationSec: 0.92,
    rangeM: 2.8,
    particleCount: 34,
    gameplayEffectZh: '双层反向旋转微体素鎏金六芒星环与上升真眼符文光粒，揭示魔物生态弱点与遗物真名。',
  }),
  vfx_dungeon_meshi_hotpot_aroma_burst: Object.freeze({
    vfxId: 'vfx_dungeon_meshi_hotpot_aroma_burst',
    vfxPattern: COMBAT_VFX_PATTERN_KINDS.DUNGEON_MESHI_HOTPOT_AROMA_BURST,
    nameZh: '营火铁锅浓汤蒸汽星芒',
    category: 'dungeon_meshi_culinary',
    primaryHex: 0xfff8eb,
    secondaryHex: 0xf59e0b,
    emissiveHex: 0xffd166,
    durationSec: 1.12,
    rangeM: 3.2,
    particleCount: 36,
    gameplayEffectZh: '铸铁大锅上方升腾温润奶白微体素蒸汽团与闪烁琥珀美食星芒，驱散寒颤并回复全队生命与饱食度。',
  }),
  vfx_wormwood_pacify_incense_cloud: Object.freeze({
    vfxId: 'vfx_wormwood_pacify_incense_cloud',
    vfxPattern: COMBAT_VFX_PATTERN_KINDS.WORMWOOD_PACIFY_INCENSE_CLOUD,
    nameZh: '苦艾驱虫草绿安魂烟雾场',
    category: 'ecological_counter',
    primaryHex: 0x4ade80,
    secondaryHex: 0x15803d,
    emissiveHex: 0xbbf7d0,
    durationSec: 1.04,
    rangeM: 3.8,
    particleCount: 40,
    countersArchetype: 'living_armor_colony',
    gameplayEffectZh: '苦艾草绿微体素安魂烟雾与八角镇魂方框扩散，令活动铠甲内寄生的软体虫群瞬间麻痹失能。',
  }),
  vfx_tobias_silver_mirror_reflect_beam: Object.freeze({
    vfxId: 'vfx_tobias_silver_mirror_reflect_beam',
    vfxPattern: COMBAT_VFX_PATTERN_KINDS.TOBIAS_SILVER_MIRROR_REFLECT_BEAM,
    nameZh: '托比亚斯水银镜盾反折石化银白棱光束',
    category: 'isekai_relic_counter',
    primaryHex: 0xe2e8f0,
    secondaryHex: 0x94a3b8,
    emissiveHex: 0xf8fafc,
    durationSec: 0.76,
    rangeM: 8.5,
    particleCount: 30,
    countersArchetype: 'cockatrice_petrify_gaze',
    gameplayEffectZh: '展开微体素凹面水银镜盾并将石化凝视折射为高亮度银白方棱微体素光束反击施术魔物。',
  }),
  vfx_slime_gel_elastic_splash_net: Object.freeze({
    vfxId: 'vfx_slime_gel_elastic_splash_net',
    vfxPattern: COMBAT_VFX_PATTERN_KINDS.SLIME_GEL_ELASTIC_SPLASH_NET,
    nameZh: '苍蓝史莱姆果冻飞溅与高弹凝胶束缚网',
    category: 'ecological_control',
    primaryHex: 0x38bdf8,
    secondaryHex: 0x0284c7,
    emissiveHex: 0x7dd3fc,
    durationSec: 0.88,
    rangeM: 3.4,
    particleCount: 34,
    gameplayEffectZh: '苍蓝微体素果冻方块弹跳飞溅并织成高弹性微体素穹窿凝胶束缚网，封锁目标闪避与冲锋。',
  }),
  vfx_holy_sword_dawnlight_excalibur_arc: Object.freeze({
    vfxId: 'vfx_holy_sword_dawnlight_excalibur_arc',
    vfxPattern: COMBAT_VFX_PATTERN_KINDS.HOLY_SWORD_DAWNLIGHT_EXCALIBUR_ARC,
    nameZh: '勇者圣剑晓光十字金蓝破邪剑气弧',
    category: 'isekai_heroic_art',
    primaryHex: 0xfbbf24,
    secondaryHex: 0x2563eb,
    emissiveHex: 0xfef9c3,
    durationSec: 0.80,
    rangeM: 6.4,
    particleCount: 48,
    gameplayEffectZh: '圣金与苍蓝双层阶梯微体素破邪剑气弧携晓光十字圣剑光柱坠落，对暗域与魔王军造成破邪重创。',
  }),
  vfx_lagrange_astrolabe_time_stasis: Object.freeze({
    vfxId: 'vfx_lagrange_astrolabe_time_stasis',
    vfxPattern: COMBAT_VFX_PATTERN_KINDS.LAGRANGE_ASTROLABE_TIME_STASIS,
    nameZh: '星盘齿轮时空阻尼穹顶',
    category: 'isekai_chronomancy',
    primaryHex: 0xd97706,
    secondaryHex: 0x2dd4bf,
    emissiveHex: 0xfde68a,
    durationSec: 1.16,
    rangeM: 4.4,
    particleCount: 42,
    gameplayEffectZh: '十九齿微体素黄铜擒纵星盘齿轮与反向六芒微积分刻度阵啮合，撑开八棱多面微体素时空阻尼力场穹顶。',
  }),
  vfx_crimson_dragon_furnace_breath: Object.freeze({
    vfxId: 'vfx_crimson_dragon_furnace_breath',
    vfxPattern: COMBAT_VFX_PATTERN_KINDS.CRIMSON_DRAGON_FURNACE_BREATH,
    nameZh: '深渊炎龙熔金烈焰吐息锥与余烬爆裂',
    category: 'abyssal_draconic_breath',
    primaryHex: 0xea580c,
    secondaryHex: 0x991b1b,
    emissiveHex: 0xfacc15,
    durationSec: 0.96,
    rangeM: 7.6,
    particleCount: 54,
    gameplayEffectZh: '深渊炎龙喷吐阶梯棱柱微体素熔金赤焰楔形洪流，在落点掀起微体素熔岩焦石簇与余烬二次爆裂。',
  }),
});

export const ISEKAI_AND_CULINARY_VFX_LIST = Object.freeze(
  Object.values(ISEKAI_AND_CULINARY_VFX_SPECS_8)
);

const _ISEKAI_VFX_ALIAS_MAP = Object.freeze({
  vfx_true_eye_hexagram_appraisal: 'vfx_true_eye_hexagram_appraisal',
  true_eye_hexagram_appraisal: 'vfx_true_eye_hexagram_appraisal',
  true_eye_appraisal: 'vfx_true_eye_hexagram_appraisal',
  hexagram_appraisal: 'vfx_true_eye_hexagram_appraisal',
  isekai_appraisal: 'vfx_true_eye_hexagram_appraisal',
  vfx_dungeon_meshi_hotpot_aroma_burst: 'vfx_dungeon_meshi_hotpot_aroma_burst',
  dungeon_meshi_hotpot_aroma_burst: 'vfx_dungeon_meshi_hotpot_aroma_burst',
  dungeon_meshi_hotpot: 'vfx_dungeon_meshi_hotpot_aroma_burst',
  hotpot_aroma_burst: 'vfx_dungeon_meshi_hotpot_aroma_burst',
  monster_hotpot_steam: 'vfx_dungeon_meshi_hotpot_aroma_burst',
  vfx_wormwood_pacify_incense_cloud: 'vfx_wormwood_pacify_incense_cloud',
  wormwood_pacify_incense_cloud: 'vfx_wormwood_pacify_incense_cloud',
  wormwood_incense_cloud: 'vfx_wormwood_pacify_incense_cloud',
  wormwood_pacify_incense: 'vfx_wormwood_pacify_incense_cloud',
  living_armor_pacify_incense: 'vfx_wormwood_pacify_incense_cloud',
  vfx_tobias_silver_mirror_reflect_beam: 'vfx_tobias_silver_mirror_reflect_beam',
  tobias_silver_mirror_reflect_beam: 'vfx_tobias_silver_mirror_reflect_beam',
  tobias_mirror_reflect_beam: 'vfx_tobias_silver_mirror_reflect_beam',
  silver_mirror_reflect_beam: 'vfx_tobias_silver_mirror_reflect_beam',
  petrify_mirror_reflect: 'vfx_tobias_silver_mirror_reflect_beam',
  vfx_slime_gel_elastic_splash_net: 'vfx_slime_gel_elastic_splash_net',
  slime_gel_elastic_splash_net: 'vfx_slime_gel_elastic_splash_net',
  slime_gel_splash_net: 'vfx_slime_gel_elastic_splash_net',
  slime_elastic_net: 'vfx_slime_gel_elastic_splash_net',
  azure_slime_gel_snare: 'vfx_slime_gel_elastic_splash_net',
  vfx_holy_sword_dawnlight_excalibur_arc: 'vfx_holy_sword_dawnlight_excalibur_arc',
  holy_sword_dawnlight_excalibur_arc: 'vfx_holy_sword_dawnlight_excalibur_arc',
  dawnlight_excalibur_arc: 'vfx_holy_sword_dawnlight_excalibur_arc',
  holy_sword_excalibur_arc: 'vfx_holy_sword_dawnlight_excalibur_arc',
  excalibur_dawn_cross: 'vfx_holy_sword_dawnlight_excalibur_arc',
  vfx_lagrange_astrolabe_time_stasis: 'vfx_lagrange_astrolabe_time_stasis',
  lagrange_astrolabe_time_stasis: 'vfx_lagrange_astrolabe_time_stasis',
  astrolabe_time_stasis: 'vfx_lagrange_astrolabe_time_stasis',
  hoshino_astrolabe_stasis: 'vfx_lagrange_astrolabe_time_stasis',
  lagrange_time_stasis_dome: 'vfx_lagrange_astrolabe_time_stasis',
  vfx_crimson_dragon_furnace_breath: 'vfx_crimson_dragon_furnace_breath',
  crimson_dragon_furnace_breath: 'vfx_crimson_dragon_furnace_breath',
  dragon_furnace_breath: 'vfx_crimson_dragon_furnace_breath',
  abyssal_dragon_furnace_breath: 'vfx_crimson_dragon_furnace_breath',
});

export function resolveIsekaiOrCulinaryVfxKind(actionOrId) {
  if (!actionOrId) return null;
  if (typeof actionOrId === 'object') {
    return (
      resolveIsekaiOrCulinaryVfxKind(actionOrId.vfxId) ||
      resolveIsekaiOrCulinaryVfxKind(actionOrId.vfxPattern) ||
      resolveIsekaiOrCulinaryVfxKind(actionOrId.id) ||
      resolveIsekaiOrCulinaryVfxKind(actionOrId.nameZh) ||
      null
    );
  }
  const key = normalizeKey(actionOrId);
  if (_ISEKAI_VFX_ALIAS_MAP[key]) return _ISEKAI_VFX_ALIAS_MAP[key];
  for (const spec of ISEKAI_AND_CULINARY_VFX_LIST) {
    if (normalizeKey(spec.nameZh) === key) return spec.vfxId;
  }
  return null;
}

function pushTacticalMicroVoxelBox(positions, x0, y0, z0, x1, y1, z1) {
  const faces = [
    [x0, y0, z1, x1, y0, z1, x1, y1, z1, x0, y1, z1],
    [x1, y0, z0, x0, y0, z0, x0, y1, z0, x1, y1, z0],
    [x0, y1, z1, x1, y1, z1, x1, y1, z0, x0, y1, z0],
    [x0, y0, z0, x1, y0, z0, x1, y0, z1, x0, y0, z1],
    [x1, y0, z1, x1, y0, z0, x1, y1, z0, x1, y1, z1],
    [x0, y0, z0, x0, y0, z1, x0, y1, z1, x0, y1, z0],
  ];
  for (let i = 0; i < faces.length; i++) {
    const f = faces[i];
    positions.push(
      f[0], f[1], f[2], f[3], f[4], f[5], f[6], f[7], f[8],
      f[0], f[1], f[2], f[6], f[7], f[8], f[9], f[10], f[11]
    );
  }
}

function pushTacticalOrientedVoxelBar(positions, ax, ay, az, bx, by, bz, halfW = 0.032, halfH = 0.032) {
  const dx = bx - ax;
  const dy = by - ay;
  const dz = bz - az;
  const len = Math.hypot(dx, dy, dz);
  if (len < 1e-5) return;
  const fx = dx / len;
  const fy = dy / len;
  const fz = dz / len;
  let ux = 0;
  let uy = 1;
  let uz = 0;
  if (Math.abs(fy) > 0.92) {
    ux = 1;
    uy = 0;
  }
  let sx = uy * fz - uz * fy;
  let sy = uz * fx - ux * fz;
  let sz = ux * fy - uy * fx;
  const sLen = Math.max(1e-5, Math.hypot(sx, sy, sz));
  sx = (sx / sLen) * halfW;
  sy = (sy / sLen) * halfW;
  sz = (sz / sLen) * halfW;

  const vx = (fy * (sz / halfW) - fz * (sy / halfW)) * halfH;
  const vy = (fz * (sx / halfW) - fx * (sz / halfW)) * halfH;
  const vz = (fx * (sy / halfW) - fy * (sx / halfW)) * halfH;

  const p0 = [ax - sx - vx, ay - sy - vy, az - sz - vz];
  const p1 = [ax + sx - vx, ay + sy - vy, az + sz - vz];
  const p2 = [ax + sx + vx, ay + sy + vy, az + sz + vz];
  const p3 = [ax - sx + vx, ay - sy + vy, az - sz + vz];
  const p4 = [bx - sx - vx, by - sy - vy, bz - sz - vz];
  const p5 = [bx + sx - vx, by + sy - vy, bz + sz - vz];
  const p6 = [bx + sx + vx, by + sy + vy, bz + sz + vz];
  const p7 = [bx - sx + vx, by - sy + vy, bz - sz + vz];

  const quads = [
    [p0, p3, p2, p1],
    [p4, p5, p6, p7],
    [p0, p1, p5, p4],
    [p3, p7, p6, p2],
    [p1, p2, p6, p5],
    [p0, p4, p7, p3],
  ];
  for (let q = 0; q < quads.length; q++) {
    const [a, b, c, d] = quads[q];
    positions.push(
      a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2],
      a[0], a[1], a[2], c[0], c[1], c[2], d[0], d[1], d[2]
    );
  }
}

function makeVoxelBufferGeo(positions) {
  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geom.computeVertexNormals();
  geom.computeBoundingSphere();
  return geom;
}


function buildUnitMicroVoxelCubeGeo(edge = 0.11) {
  const h = edge * 0.5;
  const pos = [];
  pushTacticalMicroVoxelBox(pos, -h, -h, -h, h, h, h);
  return makeVoxelBufferGeo(pos);
}

function buildSteppedMicroVoxelCrossCrystalGeo(armHalf = 0.11) {
  const c = armHalf * 0.52;
  const t = armHalf * 0.30;
  const pos = [];
  pushTacticalMicroVoxelBox(pos, -c, -c, -c, c, c, c);
  pushTacticalMicroVoxelBox(pos, -armHalf, -t, -t, armHalf, t, t);
  pushTacticalMicroVoxelBox(pos, -t, -armHalf, -t, t, armHalf, t);
  pushTacticalMicroVoxelBox(pos, -t, -t, -armHalf, t, t, armHalf);
  return makeVoxelBufferGeo(pos);
}

function buildSteppedMicroVoxelSphereClusterGeo(radius = 0.5, halfSteps = 3) {
  const pos = [];
  const n = Math.max(2, halfSteps | 0);
  const step = radius / (n + 0.35);
  const rSq = radius * radius;
  for (let iy = -n; iy <= n; iy++) {
    const yc = iy * step;
    for (let iz = -n; iz <= n; iz++) {
      const zc = iz * step;
      let runStart = null;
      for (let ix = -n; ix <= n; ix++) {
        const xc = ix * step;
        const inside = (xc * xc + yc * yc + zc * zc) <= rSq;
        if (inside && runStart === null) {
          runStart = ix;
        } else if (!inside && runStart !== null) {
          pushTacticalMicroVoxelBox(
            pos,
            (runStart - 0.5) * step,
            (iy - 0.5) * step,
            (iz - 0.5) * step,
            (ix - 0.5) * step,
            (iy + 0.5) * step,
            (iz + 0.5) * step
          );
          runStart = null;
        }
      }
      if (runStart !== null) {
        pushTacticalMicroVoxelBox(
          pos,
          (runStart - 0.5) * step,
          (iy - 0.5) * step,
          (iz - 0.5) * step,
          (n + 0.5) * step,
          (iy + 0.5) * step,
          (iz + 0.5) * step
        );
      }
    }
  }
  return makeVoxelBufferGeo(pos);
}

function buildSteppedMicroVoxelAnnularRingXZGeo(
  rInner = 0.72,
  rOuter = 1.0,
  segments = 20,
  halfH = 0.026,
  startYaw = 0,
  spanYaw = Math.PI * 2
) {
  const pos = [];
  const rMid = (rInner + rOuter) * 0.5;
  const halfRadial = Math.max(0.018, (rOuter - rInner) * 0.5);
  for (let i = 0; i < segments; i++) {
    const a0 = startYaw + (i / segments) * spanYaw;
    const a1 = startYaw + ((i + 1) / segments) * spanYaw;
    const yStep = (i % 2 === 0 ? 1 : -1) * halfH * 0.16;
    pushTacticalOrientedVoxelBar(
      pos,
      Math.sin(a0) * rMid,
      yStep,
      Math.cos(a0) * rMid,
      Math.sin(a1) * rMid,
      yStep,
      Math.cos(a1) * rMid,
      halfRadial,
      halfH
    );
    if (i % 3 === 0) {
      const am = (a0 + a1) * 0.5;
      const tx = Math.sin(am) * (rOuter + halfRadial * 0.35);
      const tz = Math.cos(am) * (rOuter + halfRadial * 0.35);
      pushTacticalMicroVoxelBox(
        pos,
        tx - halfRadial * 0.45,
        -halfH * 1.25,
        tz - halfRadial * 0.45,
        tx + halfRadial * 0.45,
        halfH * 1.25,
        tz + halfRadial * 0.45
      );
    }
  }
  return makeVoxelBufferGeo(pos);
}

function buildSteppedMicroVoxelBeamZGeo(radius = 0.125, length = 1.0) {
  const pos = [];
  const z0 = -length * 0.5;
  const z1 = length * 0.5;
  const c = radius * 0.68;
  const fin = radius * 1.05;
  const finT = radius * 0.28;
  pushTacticalMicroVoxelBox(pos, -c, -c, z0, c, c, z1);
  pushTacticalMicroVoxelBox(pos, -fin, -finT, z0 + 0.03, fin, finT, z1 - 0.03);
  pushTacticalMicroVoxelBox(pos, -finT, -fin, z0 + 0.03, finT, fin, z1 - 0.03);
  for (let k = 0; k < 4; k++) {
    const zc = z0 + ((k + 0.5) / 4) * length;
    pushTacticalMicroVoxelBox(pos, -fin * 1.15, -fin * 1.15, zc - 0.025, fin * 1.15, fin * 1.15, zc + 0.025);
  }
  return makeVoxelBufferGeo(pos);
}

function buildSteppedMicroVoxelHexWallShieldGeo(radius = 1.0, height = 1.25) {
  const pos = [];
  const y0 = -height * 0.5;
  const y1 = height * 0.5;
  const sides = 6;
  for (let i = 0; i < sides; i++) {
    const a0 = (i / sides) * Math.PI * 2;
    const a1 = ((i + 1) / sides) * Math.PI * 2;
    const x0 = Math.cos(a0) * radius;
    const z0 = Math.sin(a0) * radius;
    const x1 = Math.cos(a1) * radius;
    const z1 = Math.sin(a1) * radius;
    for (let tier = 0; tier < 3; tier++) {
      const ty = y0 + ((tier + 0.5) / 3) * height;
      pushTacticalOrientedVoxelBar(pos, x0, ty, z0, x1, ty, z1, 0.045, height / 6.4);
    }
    pushTacticalMicroVoxelBox(pos, x0 - 0.085, y0, z0 - 0.085, x0 + 0.085, y1 + 0.10, z0 + 0.085);
  }
  return makeVoxelBufferGeo(pos);
}

function buildSteppedMicroVoxelIceSpireGeo(baseRadius = 0.25, height = 1.18) {
  const pos = [];
  const tiers = 5;
  for (let t = 0; t < tiers; t++) {
    const f0 = t / tiers;
    const f1 = (t + 1) / tiers;
    const w = baseRadius * (1.0 - f0 * 0.78);
    const ox = (t % 2 === 0 ? 1 : -1) * baseRadius * 0.06 * (1 - f0);
    pushTacticalMicroVoxelBox(pos, ox - w, f0 * height, -w * 0.88, ox + w, f1 * height, w * 0.88);
  }
  pushTacticalMicroVoxelBox(pos, -baseRadius * 1.35, 0.0, -baseRadius * 0.48, -baseRadius * 0.55, height * 0.44, baseRadius * 0.48);
  pushTacticalMicroVoxelBox(pos, baseRadius * 0.55, 0.0, -baseRadius * 0.44, baseRadius * 1.32, height * 0.38, baseRadius * 0.52);
  pushTacticalMicroVoxelBox(pos, -baseRadius * 0.42, 0.0, baseRadius * 0.52, baseRadius * 0.42, height * 0.32, baseRadius * 1.24);
  return makeVoxelBufferGeo(pos);
}

function buildSteppedMicroVoxelHoopedKegGeo(radius = 0.22, height = 0.48) {
  const pos = [];
  const hy = height * 0.5;
  pushTacticalMicroVoxelBox(pos, -radius * 0.86, -hy, -radius * 0.86, radius * 0.86, hy, radius * 0.86);
  pushTacticalMicroVoxelBox(pos, -radius, -hy * 0.58, -radius * 0.72, radius, hy * 0.58, radius * 0.72);
  pushTacticalMicroVoxelBox(pos, -radius * 0.72, -hy * 0.58, -radius, radius * 0.72, hy * 0.58, radius);
  pushTacticalMicroVoxelBox(pos, -radius * 1.06, hy * 0.46, -radius * 1.06, radius * 1.06, hy * 0.64, radius * 1.06);
  pushTacticalMicroVoxelBox(pos, -radius * 1.06, -hy * 0.64, -radius * 1.06, radius * 1.06, -hy * 0.46, radius * 1.06);
  return makeVoxelBufferGeo(pos);
}

function createEightSchoolMicroVoxelGeometryBank() {
  // 1. Fire / Cinder School
  const fireSigilPos = [];
  for (let i = 0; i < 16; i++) {
    const a0 = (i / 16) * Math.PI * 2;
    const a1 = ((i + 1) / 16) * Math.PI * 2;
    pushTacticalOrientedVoxelBar(
      fireSigilPos,
      Math.cos(a0) * 0.94, 0.02, Math.sin(a0) * 0.94,
      Math.cos(a1) * 0.94, 0.02, Math.sin(a1) * 0.94,
      0.042, 0.024
    );
    if (i % 2 === 0) {
      const am = (a0 + a1) * 0.5;
      pushTacticalOrientedVoxelBar(
        fireSigilPos,
        Math.cos(am) * 0.56, 0.03, Math.sin(am) * 0.56,
        Math.cos(am) * 1.08, 0.05, Math.sin(am) * 1.08,
        0.032, 0.024
      );
    }
  }
  for (let i = 0; i < 8; i++) {
    const a0 = (i / 8) * Math.PI * 2;
    const a1 = ((i + 1) / 8) * Math.PI * 2;
    pushTacticalOrientedVoxelBar(
      fireSigilPos,
      Math.cos(a0) * 0.54, 0.035, Math.sin(a0) * 0.54,
      Math.cos(a1) * 0.54, 0.035, Math.sin(a1) * 0.54,
      0.034, 0.022
    );
  }

  const fireEmberBedPos = [];
  for (let i = 0; i < 18; i++) {
    const ang = i * 2.39996;
    const r = 0.14 + Math.sqrt((i + 0.5) / 18) * 0.84;
    const cx = Math.cos(ang) * r;
    const cz = Math.sin(ang) * r;
    const hw = 0.055 + (i % 3) * 0.026;
    const hh = 0.016 + (i % 4) * 0.010;
    pushTacticalMicroVoxelBox(fireEmberBedPos, cx - hw, 0.0, cz - hw, cx + hw, hh * 2.0, cz + hw);
  }

  // 2. Frost / Glacier School
  const snowPos = [];
  for (let arm = 0; arm < 6; arm++) {
    const ang = (arm / 6) * Math.PI * 2;
    const ca = Math.cos(ang);
    const sa = Math.sin(ang);
    pushTacticalOrientedVoxelBar(snowPos, 0, 0.025, 0, ca * 1.02, 0.025, sa * 1.02, 0.032, 0.022);
    for (const branchR of [0.46, 0.74]) {
      const bx = ca * branchR;
      const bz = sa * branchR;
      const la = ang + Math.PI / 3;
      const ra = ang - Math.PI / 3;
      pushTacticalOrientedVoxelBar(snowPos, bx, 0.03, bz, bx + Math.cos(la) * 0.24, 0.03, bz + Math.sin(la) * 0.24, 0.024, 0.020);
      pushTacticalOrientedVoxelBar(snowPos, bx, 0.03, bz, bx + Math.cos(ra) * 0.24, 0.03, bz + Math.sin(ra) * 0.24, 0.024, 0.020);
    }
    const nextAng = ((arm + 1) / 6) * Math.PI * 2;
    pushTacticalOrientedVoxelBar(
      snowPos,
      ca * 0.86, 0.02, sa * 0.86,
      Math.cos(nextAng) * 0.86, 0.02, Math.sin(nextAng) * 0.86,
      0.026, 0.018
    );
  }

  const frostRimePos = [];
  for (let i = 0; i < 6; i++) {
    const a0 = (i / 6) * Math.PI * 2;
    const a1 = ((i + 1) / 6) * Math.PI * 2;
    pushTacticalOrientedVoxelBar(
      frostRimePos,
      Math.cos(a0) * 0.82, 0.012, Math.sin(a0) * 0.82,
      Math.cos(a1) * 0.82, 0.012, Math.sin(a1) * 0.82,
      0.09, 0.012
    );
    const sx = Math.cos(a0) * (0.32 + (i % 2) * 0.34);
    const sz = Math.sin(a0) * (0.32 + (i % 2) * 0.34);
    const sh = 0.11 + (i % 3) * 0.045;
    pushTacticalMicroVoxelBox(frostRimePos, sx - 0.048, 0.0, sz - 0.048, sx + 0.048, sh * 0.55, sz + 0.048);
    pushTacticalMicroVoxelBox(frostRimePos, sx - 0.026, sh * 0.55, sz - 0.026, sx + 0.026, sh, sz + 0.026);
  }
  pushTacticalMicroVoxelBox(frostRimePos, -0.36, 0.0, -0.36, 0.36, 0.020, 0.36);

  // 3. Storm / Lightning School (Volumetric Zig-Zag Branched Bolt + Vitrified Scar)
  const boltPos = [];
  const zigNodes = [
    [0.0, 0.0, 0.0],
    [0.14, 0.09, 0.16],
    [-0.16, -0.07, 0.33],
    [0.18, 0.12, 0.51],
    [-0.13, -0.10, 0.68],
    [0.11, 0.06, 0.84],
    [0.0, 0.0, 1.0],
  ];
  for (let i = 0; i < zigNodes.length - 1; i++) {
    const a = zigNodes[i];
    const b = zigNodes[i + 1];
    pushTacticalOrientedVoxelBar(boltPos, a[0], a[1], a[2], b[0], b[1], b[2], 0.036, 0.036);
    if (i === 1 || i === 3 || i === 4) {
      const side = i % 2 === 0 ? -1 : 1;
      pushTacticalOrientedVoxelBar(
        boltPos,
        b[0], b[1], b[2],
        b[0] + side * 0.28, b[1] - 0.18, b[2] + 0.13,
        0.020, 0.020
      );
    }
  }

  const scarPos = [];
  for (let arm = 0; arm < 7; arm++) {
    const ang = (arm / 7) * Math.PI * 2 + 0.2;
    const midX = Math.cos(ang + 0.18) * 0.48;
    const midZ = Math.sin(ang + 0.18) * 0.48;
    const endX = Math.cos(ang - 0.14) * 0.96;
    const endZ = Math.sin(ang - 0.14) * 0.96;
    pushTacticalOrientedVoxelBar(scarPos, 0, 0.015, 0, midX, 0.018, midZ, 0.034, 0.016);
    pushTacticalOrientedVoxelBar(scarPos, midX, 0.018, midZ, endX, 0.012, endZ, 0.022, 0.014);
  }
  pushTacticalMicroVoxelBox(scarPos, -0.16, 0.0, -0.16, 0.16, 0.042, 0.16);

  // 4. Arcane / Astral School (Floating Polyhedral Crystal Ring + Star Residue)
  const polyRingPos = [];
  for (let i = 0; i < 8; i++) {
    const ang = (i / 8) * Math.PI * 2;
    const nextAng = ((i + 1) / 8) * Math.PI * 2;
    const cx = Math.cos(ang) * 0.88;
    const cz = Math.sin(ang) * 0.88;
    const cy = (i % 2 === 0 ? 1 : -1) * 0.06;
    pushTacticalMicroVoxelBox(polyRingPos, cx - 0.075, cy - 0.075, cz - 0.075, cx + 0.075, cy + 0.075, cz + 0.075);
    pushTacticalMicroVoxelBox(polyRingPos, cx - 0.042, cy - 0.13, cz - 0.042, cx + 0.042, cy + 0.13, cz + 0.042);
    pushTacticalOrientedVoxelBar(
      polyRingPos,
      cx, cy, cz,
      Math.cos(nextAng) * 0.88, -cy, Math.sin(nextAng) * 0.88,
      0.022, 0.022
    );
  }

  const starResiduePos = [];
  for (let i = 0; i < 8; i++) {
    const ang = (i / 8) * Math.PI * 2;
    const rTip = i % 2 === 0 ? 0.96 : 0.58;
    pushTacticalOrientedVoxelBar(starResiduePos, 0, 0.016, 0, Math.cos(ang) * rTip, 0.016, Math.sin(ang) * rTip, 0.028, 0.014);
  }

  // 5. Radiant / Holy School (Stepped Pillar + Light Feather + Golden Cross Seal)
  const holyPillarPos = [];
  for (let tier = 0; tier < 4; tier++) {
    const y0 = tier * 0.25;
    const y1 = (tier + 1) * 0.25;
    const w = 0.42 - tier * 0.03;
    pushTacticalMicroVoxelBox(holyPillarPos, -w, y0, -w * 0.48, w, y1, w * 0.48);
    pushTacticalMicroVoxelBox(holyPillarPos, -w * 0.48, y0, -w, w * 0.48, y1, w);
  }

  const featherPos = [];
  pushTacticalMicroVoxelBox(featherPos, -0.016, -0.18, -0.012, 0.016, 0.20, 0.012);
  pushTacticalMicroVoxelBox(featherPos, -0.065, -0.06, -0.008, 0.065, 0.14, 0.008);
  pushTacticalMicroVoxelBox(featherPos, -0.042, 0.14, -0.008, 0.042, 0.24, 0.008);

  const crossSealPos = [];
  pushTacticalMicroVoxelBox(crossSealPos, -0.13, 0.0, -0.94, 0.13, 0.034, 0.94);
  pushTacticalMicroVoxelBox(crossSealPos, -0.78, 0.0, -0.13, 0.78, 0.034, 0.13);
  for (let i = 0; i < 12; i++) {
    const a0 = (i / 12) * Math.PI * 2;
    const a1 = ((i + 1) / 12) * Math.PI * 2;
    pushTacticalOrientedVoxelBar(
      crossSealPos,
      Math.cos(a0) * 0.84, 0.02, Math.sin(a0) * 0.84,
      Math.cos(a1) * 0.84, 0.02, Math.sin(a1) * 0.84,
      0.030, 0.018
    );
  }

  // 6. Nature / Sylvan School (Coiling Thorn Vine + Flower Petal + Mossy Roots)
  const vinePos = [];
  const vineSteps = 10;
  for (let i = 0; i < vineSteps; i++) {
    const f0 = i / vineSteps;
    const f1 = (i + 1) / vineSteps;
    const a0 = f0 * Math.PI * 2.6;
    const a1 = f1 * Math.PI * 2.6;
    const r0 = 0.26 * (1 - f0 * 0.55);
    const r1 = 0.26 * (1 - f1 * 0.55);
    const x0 = Math.cos(a0) * r0;
    const z0 = Math.sin(a0) * r0;
    const x1 = Math.cos(a1) * r1;
    const z1 = Math.sin(a1) * r1;
    pushTacticalOrientedVoxelBar(vinePos, x0, f0, z0, x1, f1, z1, 0.048 * (1 - f0 * 0.35), 0.048 * (1 - f0 * 0.35));
    if (i % 2 === 1) {
      pushTacticalMicroVoxelBox(vinePos, x1 - 0.075, f1 - 0.025, z1 - 0.025, x1 + 0.075, f1 + 0.035, z1 + 0.025);
    }
  }

  const petalPos = [];
  pushTacticalMicroVoxelBox(petalPos, -0.055, -0.012, -0.075, 0.055, 0.012, 0.075);
  pushTacticalMicroVoxelBox(petalPos, -0.085, -0.010, -0.035, 0.085, 0.014, 0.045);

  const mossRootPos = [];
  for (let i = 0; i < 6; i++) {
    const ang = (i / 6) * Math.PI * 2;
    pushTacticalOrientedVoxelBar(
      mossRootPos,
      0, 0.022, 0,
      Math.cos(ang) * 0.92, 0.010, Math.sin(ang) * 0.92,
      0.038, 0.018
    );
    const mx = Math.cos(ang + 0.32) * 0.54;
    const mz = Math.sin(ang + 0.32) * 0.54;
    pushTacticalMicroVoxelBox(mossRootPos, mx - 0.09, 0.0, mz - 0.09, mx + 0.09, 0.028, mz + 0.09);
  }

  // 7. Shadow / Necrotic School (Soul Vortex + Stepped Bone Spike + Necrotic Ash)
  const soulVortexPos = [];
  for (let i = 0; i < 10; i++) {
    const a0 = (i / 10) * Math.PI * 2;
    const a1 = ((i + 1) / 10) * Math.PI * 2;
    pushTacticalOrientedVoxelBar(
      soulVortexPos,
      Math.cos(a0) * 0.88, 0.05, Math.sin(a0) * 0.88,
      Math.cos(a1) * 0.72, 0.38, Math.sin(a1) * 0.72,
      0.040, 0.028
    );
  }

  const boneSpikePos = [];
  pushTacticalMicroVoxelBox(boneSpikePos, -0.13, 0.0, -0.13, 0.13, 0.30, 0.13);
  pushTacticalMicroVoxelBox(boneSpikePos, -0.10, 0.30, -0.09, 0.10, 0.62, 0.11);
  pushTacticalMicroVoxelBox(boneSpikePos, -0.065, 0.62, -0.05, 0.065, 0.88, 0.09);
  pushTacticalMicroVoxelBox(boneSpikePos, -0.032, 0.88, -0.02, 0.032, 1.06, 0.06);
  pushTacticalMicroVoxelBox(boneSpikePos, -0.20, 0.18, -0.04, 0.20, 0.25, 0.04);

  const necroticAshPos = [];
  for (let i = 0; i < 14; i++) {
    const ang = i * 2.15;
    const r = 0.16 + ((i * 0.618) % 1) * 0.78;
    const ax = Math.cos(ang) * r;
    const az = Math.sin(ang) * r;
    pushTacticalMicroVoxelBox(necroticAshPos, ax - 0.08, 0.0, az - 0.08, ax + 0.08, 0.022 + (i % 3) * 0.01, az + 0.08);
  }

  // 8. Martial Steel School (Multi-Layer Crescent Qi + Wind Shock Ring + Wooden Arrow + Cleave Furrow)
  const crescentQiPos = [];
  const cHalf = Math.PI * 0.46;
  for (let i = 0; i < 15; i++) {
    const u = (i + 0.5) / 15;
    const ang = -cHalf + u * cHalf * 2.0;
    const prof = Math.sin(u * Math.PI);
    const rMid = 0.74 + 0.26 * prof;
    const thick = 0.09 + 0.22 * prof;
    const hh = 0.024 + 0.055 * prof;
    const cx = Math.sin(ang) * rMid;
    const cz = Math.cos(ang) * rMid - 0.54;
    pushTacticalMicroVoxelBox(crescentQiPos, cx - 0.086, -hh, cz - thick * 0.45, cx + 0.086, hh, cz + thick * 0.55);
    if (i % 2 === 1) {
      const tx = Math.sin(ang) * (rMid + thick * 0.58);
      const tz = Math.cos(ang) * (rMid + thick * 0.58) - 0.54;
      pushTacticalMicroVoxelBox(crescentQiPos, tx - 0.040, -hh * 0.55, tz - 0.036, tx + 0.040, hh * 0.55, tz + 0.074);
    }
  }

  const woodenArrowPos = [];
  pushTacticalMicroVoxelBox(woodenArrowPos, -0.016, -0.016, -0.38, 0.016, 0.016, 0.34);
  pushTacticalMicroVoxelBox(woodenArrowPos, -0.044, -0.018, 0.34, 0.044, 0.018, 0.41);
  pushTacticalMicroVoxelBox(woodenArrowPos, -0.026, -0.014, 0.41, 0.026, 0.014, 0.47);
  pushTacticalMicroVoxelBox(woodenArrowPos, -0.012, -0.010, 0.47, 0.012, 0.010, 0.52);
  pushTacticalMicroVoxelBox(woodenArrowPos, -0.008, 0.016, -0.36, 0.008, 0.072, -0.20);
  pushTacticalMicroVoxelBox(woodenArrowPos, 0.016, -0.044, -0.36, 0.064, -0.010, -0.20);
  pushTacticalMicroVoxelBox(woodenArrowPos, -0.064, -0.044, -0.36, -0.016, -0.010, -0.20);

  const furrowPos = [];
  pushTacticalMicroVoxelBox(furrowPos, -0.09, 0.0, -0.92, 0.09, 0.026, 0.92);
  for (let i = 0; i < 10; i++) {
    const side = i % 2 === 0 ? 1 : -1;
    const zc = -0.78 + (i / 9) * 1.56;
    const xc = side * (0.15 + (i % 3) * 0.06);
    pushTacticalMicroVoxelBox(furrowPos, xc - 0.048, 0.0, zc - 0.048, xc + 0.048, 0.058, zc + 0.048);
  }

  return {
    voxelFireballSphere: buildSteppedMicroVoxelSphereClusterGeo(0.42, 3),
    fireSigilDualRing: makeVoxelBufferGeo(fireSigilPos),
    fireEmberGroundBed: makeVoxelBufferGeo(fireEmberBedPos),
    frostSnowflakeArray: makeVoxelBufferGeo(snowPos),
    frostRimeGroundCluster: makeVoxelBufferGeo(frostRimePos),
    lightningZigZagCore: makeVoxelBufferGeo(boltPos),
    lightningVitrifiedScar: makeVoxelBufferGeo(scarPos),
    arcanePolyhedralRing: makeVoxelBufferGeo(polyRingPos),
    arcaneStarResidue: makeVoxelBufferGeo(starResiduePos),
    radiantSteppedPillar: makeVoxelBufferGeo(holyPillarPos),
    radiantLightFeather: makeVoxelBufferGeo(featherPos),
    radiantGoldenCrossSeal: makeVoxelBufferGeo(crossSealPos),
    natureCoilingThornVine: makeVoxelBufferGeo(vinePos),
    natureFlowerPetal: makeVoxelBufferGeo(petalPos),
    natureMossRootPatch: makeVoxelBufferGeo(mossRootPos),
    shadowSoulVortexRing: makeVoxelBufferGeo(soulVortexPos),
    shadowBoneSpike: makeVoxelBufferGeo(boneSpikePos),
    shadowNecroticAshPatch: makeVoxelBufferGeo(necroticAshPos),
    martialLayeredCrescentQi: makeVoxelBufferGeo(crescentQiPos),
    martialWindShockRing: buildSteppedMicroVoxelAnnularRingXZGeo(0.82, 1.0, 18, 0.028),
    martialWoodenVoxelArrow: makeVoxelBufferGeo(woodenArrowPos),
    martialCleaveFurrowPatch: makeVoxelBufferGeo(furrowPos),
  };
}

function createIsekaiMicroVoxelGeometryBank() {
  // 1. Hexagram Star Ring
  const hexPos = [];
  const rStar = 0.78;
  for (let tri = 0; tri < 2; tri++) {
    const off = tri * (Math.PI / 3);
    const yLift = tri === 0 ? 0.018 : -0.018;
    for (let v = 0; v < 3; v++) {
      const a0 = off + (v / 3) * Math.PI * 2;
      const a1 = off + ((v + 1) / 3) * Math.PI * 2;
      const x0 = Math.cos(a0) * rStar;
      const z0 = Math.sin(a0) * rStar;
      const x1 = Math.cos(a1) * rStar;
      const z1 = Math.sin(a1) * rStar;
      pushTacticalOrientedVoxelBar(hexPos, x0, yLift, z0, x1, yLift, z1, 0.036, 0.022);
      pushTacticalMicroVoxelBox(hexPos, x0 - 0.055, -0.06, z0 - 0.055, x0 + 0.055, 0.07, z0 + 0.055);
    }
  }
  for (let i = 0; i < 12; i++) {
    const a0 = (i / 12) * Math.PI * 2;
    const a1 = ((i + 1) / 12) * Math.PI * 2;
    pushTacticalOrientedVoxelBar(
      hexPos,
      Math.cos(a0) * 0.96, 0, Math.sin(a0) * 0.96,
      Math.cos(a1) * 0.96, 0, Math.sin(a1) * 0.96,
      0.030, 0.024
    );
  }

  // 2. Steam Cloudlet Puff (7 micro-voxel blocks)
  const steamPos = [];
  pushTacticalMicroVoxelBox(steamPos, -0.24, -0.18, -0.22, 0.24, 0.20, 0.22);
  pushTacticalMicroVoxelBox(steamPos, -0.38, -0.10, -0.14, -0.14, 0.14, 0.15);
  pushTacticalMicroVoxelBox(steamPos, 0.14, -0.12, -0.15, 0.37, 0.13, 0.14);
  pushTacticalMicroVoxelBox(steamPos, -0.15, 0.12, -0.15, 0.16, 0.34, 0.15);
  pushTacticalMicroVoxelBox(steamPos, -0.16, -0.11, 0.14, 0.15, 0.13, 0.36);
  pushTacticalMicroVoxelBox(steamPos, -0.15, -0.11, -0.35, 0.14, 0.12, -0.14);

  // 3. Gourmet 6-Point Voxel Star
  const starPos = [];
  pushTacticalMicroVoxelBox(starPos, -0.09, -0.09, -0.09, 0.09, 0.09, 0.09);
  pushTacticalMicroVoxelBox(starPos, -0.34, -0.04, -0.04, 0.34, 0.04, 0.04);
  pushTacticalMicroVoxelBox(starPos, -0.04, -0.38, -0.04, 0.04, 0.38, 0.04);
  pushTacticalMicroVoxelBox(starPos, -0.04, -0.04, -0.34, 0.04, 0.04, 0.34);

  // 4. Wormwood Octagonal Incense Ward Frame
  const wardPos = [];
  for (let i = 0; i < 8; i++) {
    const a0 = (i / 8) * Math.PI * 2;
    const a1 = ((i + 1) / 8) * Math.PI * 2;
    const x0 = Math.cos(a0);
    const z0 = Math.sin(a0);
    pushTacticalOrientedVoxelBar(wardPos, x0, 0.03, z0, Math.cos(a1), 0.03, Math.sin(a1), 0.042, 0.028);
    pushTacticalMicroVoxelBox(wardPos, x0 - 0.055, 0.0, z0 - 0.055, x0 + 0.055, 0.16, z0 + 0.055);
  }

  // 5. Tobias Mirror Shield & Refracted Rectangular Voxel Prism Beam (+Z 0..1)
  const shieldPos = [];
  pushTacticalMicroVoxelBox(shieldPos, -0.44, -0.56, -0.03, 0.44, 0.56, 0.03);
  pushTacticalMicroVoxelBox(shieldPos, -0.56, -0.40, -0.02, -0.42, 0.40, 0.08);
  pushTacticalMicroVoxelBox(shieldPos, 0.42, -0.40, -0.02, 0.56, 0.40, 0.08);
  pushTacticalMicroVoxelBox(shieldPos, -0.40, 0.52, -0.02, 0.40, 0.66, 0.08);
  pushTacticalMicroVoxelBox(shieldPos, -0.36, -0.68, -0.02, 0.36, -0.52, 0.08);
  pushTacticalMicroVoxelBox(shieldPos, -0.14, -0.18, 0.03, 0.14, 0.18, 0.10);

  const beamPos = [];
  pushTacticalMicroVoxelBox(beamPos, -0.075, -0.075, 0.0, 0.075, 0.075, 1.0);
  pushTacticalMicroVoxelBox(beamPos, -0.115, -0.028, 0.04, 0.115, 0.028, 0.96);
  pushTacticalMicroVoxelBox(beamPos, -0.028, -0.115, 0.04, 0.028, 0.115, 0.96);
  for (let k = 0; k < 5; k++) {
    const zc = 0.12 + k * 0.18;
    pushTacticalMicroVoxelBox(beamPos, -0.16, -0.16, zc - 0.022, 0.16, 0.16, zc + 0.022);
  }

  // 6. Azure Slime Vaulted Elastic Gel Lattice Net
  const netPos = [];
  for (let i = 0; i < 6; i++) {
    const ang = (i / 6) * Math.PI * 2;
    const ca = Math.cos(ang);
    const sa = Math.sin(ang);
    pushTacticalOrientedVoxelBar(netPos, 0, 0.92, 0, ca * 0.52, 0.74, sa * 0.52, 0.032, 0.032);
    pushTacticalOrientedVoxelBar(netPos, ca * 0.52, 0.74, sa * 0.52, ca * 0.88, 0.38, sa * 0.88, 0.034, 0.034);
    pushTacticalOrientedVoxelBar(netPos, ca * 0.88, 0.38, sa * 0.88, ca * 1.02, 0.02, sa * 1.02, 0.036, 0.036);
    pushTacticalMicroVoxelBox(netPos, ca * 1.02 - 0.075, 0.0, sa * 1.02 - 0.075, ca * 1.02 + 0.075, 0.15, sa * 1.02 + 0.075);
  }
  for (const [rHoop, yHoop] of [[0.54, 0.72], [0.90, 0.36]]) {
    for (let i = 0; i < 6; i++) {
      const a0 = (i / 6) * Math.PI * 2;
      const a1 = ((i + 1) / 6) * Math.PI * 2;
      pushTacticalOrientedVoxelBar(
        netPos,
        Math.cos(a0) * rHoop, yHoop, Math.sin(a0) * rHoop,
        Math.cos(a1) * rHoop, yHoop, Math.sin(a1) * rHoop,
        0.028, 0.028
      );
    }
  }

  // 7. Dawnlight Excalibur Cross Crescent Arc
  const excalPos = [];
  const halfSpan = Math.PI * 0.48;
  for (let i = 0; i < 17; i++) {
    const u = (i + 0.5) / 17;
    const ang = -halfSpan + u * halfSpan * 2.0;
    const profile = Math.sin(u * Math.PI);
    const rMid = 0.78 + 0.28 * profile;
    const thick = 0.10 + 0.24 * profile;
    const halfH = 0.030 + 0.065 * profile;
    const cx = Math.sin(ang) * rMid;
    const cz = Math.cos(ang) * rMid - 0.52;
    pushTacticalMicroVoxelBox(excalPos, cx - 0.09, -halfH, cz - thick * 0.45, cx + 0.09, halfH, cz + thick * 0.55);
  }
  pushTacticalMicroVoxelBox(excalPos, -0.065, -0.58, 0.42, 0.065, 0.58, 0.56);
  pushTacticalMicroVoxelBox(excalPos, -0.46, -0.065, 0.40, 0.46, 0.065, 0.54);

  // 8. 19-Jewel Astrolabe Clockwork Gear & Faceted Voxel Stasis Dome
  const gearPos = [];
  const teeth = 19;
  for (let i = 0; i < teeth; i++) {
    const a0 = (i / teeth) * Math.PI * 2;
    const a1 = ((i + 1) / teeth) * Math.PI * 2;
    const am = (a0 + a1) * 0.5;
    pushTacticalOrientedVoxelBar(gearPos, Math.cos(a0) * 0.84, 0, Math.sin(a0) * 0.84, Math.cos(a1) * 0.84, 0, Math.sin(a1) * 0.84, 0.048, 0.032);
    const tx = Math.cos(am) * 0.95;
    const tz = Math.sin(am) * 0.95;
    pushTacticalMicroVoxelBox(gearPos, tx - 0.044, -0.036, tz - 0.044, tx + 0.044, 0.036, tz + 0.044);
    const jx = Math.cos(am) * 0.64;
    const jz = Math.sin(am) * 0.64;
    pushTacticalMicroVoxelBox(gearPos, jx - 0.028, -0.045, jz - 0.028, jx + 0.028, 0.045, jz + 0.028);
  }
  for (let s = 0; s < 6; s++) {
    const ang = (s / 6) * Math.PI * 2;
    pushTacticalOrientedVoxelBar(gearPos, Math.cos(ang) * 0.34, 0, Math.sin(ang) * 0.34, Math.cos(ang) * 0.84, 0, Math.sin(ang) * 0.84, 0.028, 0.024);
  }

  const domePos = [];
  const domeTiers = [[1.00, 0.02], [0.86, 0.44], [0.52, 0.78], [0.00, 0.98]];
  for (let t = 0; t < domeTiers.length - 1; t++) {
    const [r0, y0] = domeTiers[t];
    const [r1, y1] = domeTiers[t + 1];
    for (let i = 0; i < 8; i++) {
      const a0 = (i / 8) * Math.PI * 2;
      const a1 = ((i + 1) / 8) * Math.PI * 2;
      pushTacticalOrientedVoxelBar(domePos, Math.cos(a0) * r0, y0, Math.sin(a0) * r0, Math.cos(a0) * r1, y1, Math.sin(a0) * r1, 0.024, 0.024);
      if (r0 > 0.01) {
        pushTacticalOrientedVoxelBar(domePos, Math.cos(a0) * r0, y0, Math.sin(a0) * r0, Math.cos(a1) * r0, y0, Math.sin(a1) * r0, 0.024, 0.024);
      }
    }
  }

  // 9. Crimson Dragon Furnace Breath Wedge & Molten Magma Voxel Crag
  const breathPos = [];
  for (let s = 0; s < 6; s++) {
    const f0 = s / 6;
    const f1 = (s + 1) / 6;
    const halfW = 0.09 + f1 * 0.46;
    const halfH = 0.08 + f1 * 0.34;
    pushTacticalMicroVoxelBox(breathPos, -halfW * 0.68, -halfH * 0.68, f0, halfW * 0.68, halfH * 0.68, f1);
    const off = halfW * 0.72;
    const sz = 0.05 + f1 * 0.11;
    pushTacticalMicroVoxelBox(breathPos, off - sz, -sz, f0 + 0.02, off + sz, sz, f1);
    pushTacticalMicroVoxelBox(breathPos, -off - sz, -sz, f0 + 0.02, -off + sz, sz, f1);
  }

  const cragPos = [];
  pushTacticalMicroVoxelBox(cragPos, -0.18, 0.0, -0.18, 0.18, 0.44, 0.18);
  pushTacticalMicroVoxelBox(cragPos, -0.13, 0.44, -0.13, 0.14, 0.80, 0.12);
  pushTacticalMicroVoxelBox(cragPos, -0.07, 0.80, -0.06, 0.08, 1.05, 0.07);
  pushTacticalMicroVoxelBox(cragPos, -0.28, 0.0, -0.08, -0.12, 0.50, 0.14);
  pushTacticalMicroVoxelBox(cragPos, 0.12, 0.0, -0.14, 0.28, 0.46, 0.10);

  return {
    unitVoxelCube: buildUnitMicroVoxelCubeGeo(0.11),
    hexagramArray: makeVoxelBufferGeo(hexPos),
    steamPuff: makeVoxelBufferGeo(steamPos),
    gourmetStar: makeVoxelBufferGeo(starPos),
    incenseWardFrame: makeVoxelBufferGeo(wardPos),
    mirrorShield: makeVoxelBufferGeo(shieldPos),
    prismBeam: makeVoxelBufferGeo(beamPos),
    slimeElasticNet: makeVoxelBufferGeo(netPos),
    excaliburCrossArc: makeVoxelBufferGeo(excalPos),
    astrolabeGear19: makeVoxelBufferGeo(gearPos),
    stasisDome: makeVoxelBufferGeo(domePos),
    dragonBreathWedge: makeVoxelBufferGeo(breathPos),
    magmaVoxelCrag: makeVoxelBufferGeo(cragPos),
  };
}

/* ============================================================================
 * 3B. V19 EIGHT ELEMENTAL & MARTIAL SCHOOLS 4-STAGE MICRO-VOXEL SPECIFICATION
 * ========================================================================== */

export const EIGHT_VFX_SCHOOL_IDS = Object.freeze([
  'fire_cinder',
  'frost_glacier',
  'storm_lightning',
  'arcane_astral',
  'radiant_holy',
  'nature_sylvan',
  'shadow_necrotic',
  'martial_steel',
]);

export const EIGHT_VFX_SCHOOLS_SPEC = Object.freeze({
  fire_cinder: Object.freeze({
    schoolId: 'fire_cinder',
    nameZh: '烈焰余烬系',
    chantHex: 0xff6b18,
    coreHex: 0xfff8dc,
    outerHex: 0xff4500,
    decalHex: 0x9e1b12,
    lightHex: 0xff6e1a,
    decalDurationSec: 3.0,
    stagesZh: Object.freeze([
      '脚下双环微体素火印旋转',
      '白炽内核与赤橙外焰阶梯体素火球及黑烟火星尾迹',
      '命中抛物线弹跳火花体素与升腾蘑菇火云',
      '3.0秒地面明暗呼吸暗红余烬体素层',
    ]),
  }),
  frost_glacier: Object.freeze({
    schoolId: 'frost_glacier',
    nameZh: '凛冬霜晶系',
    chantHex: 0x7dd3fc,
    coreHex: 0xf0f9ff,
    outerHex: 0x38bdf8,
    decalHex: 0xbae6fd,
    lightHex: 0x7dd3fc,
    decalDurationSec: 3.5,
    stagesZh: Object.freeze([
      '六角冰蓝微体素雪花阵',
      '沿弹道地面逐级拔地突刺阶梯微体素尖锐冰锥群',
      '碎裂清脆冰晶块与冷白寒雾',
      '3.5秒地面薄霜与微型冰晶簇残留',
    ]),
  }),
  storm_lightning: Object.freeze({
    schoolId: 'storm_lightning',
    nameZh: '雷霆风暴系',
    chantHex: 0x64dfdf,
    coreHex: 0xffffff,
    outerHex: 0x48cae4,
    decalHex: 0x1e293b,
    lightHex: 0xa5f3fc,
    decalDurationSec: 3.0,
    stagesZh: Object.freeze([
      '脚下高频雷纹八角微体素线圈',
      '多段折线分叉微体素闪电链与青白强光核心残影',
      '短促高强度青白闪光脉冲与噼啪跳动电弧',
      '3.0秒焦黑玻璃化树枝状雷击地面烙印',
    ]),
  }),
  arcane_astral: Object.freeze({
    schoolId: 'arcane_astral',
    nameZh: '星辉奥术系',
    chantHex: 0xc084fc,
    coreHex: 0xf5d0fe,
    outerHex: 0x9333ea,
    decalHex: 0xa855f7,
    lightHex: 0xd946ef,
    decalDurationSec: 3.0,
    stagesZh: Object.freeze([
      '悬浮三维阶梯微体素多面体晶环',
      '多发螺旋追踪奥术飞弹与星尘体素绶带尾迹',
      '多面奥术棱晶迸裂星爆',
      '3.0秒星辉几何星芒残印',
    ]),
  }),
  radiant_holy: Object.freeze({
    schoolId: 'radiant_holy',
    nameZh: '圣光神恩系',
    chantHex: 0xfbbf24,
    coreHex: 0xfffbeb,
    outerHex: 0xfde047,
    decalHex: 0xf59e0b,
    lightHex: 0xffe066,
    decalDurationSec: 3.0,
    stagesZh: Object.freeze([
      '脚下神圣金环微体素圣印',
      '垂直天降阶梯微体素鎏金光柱',
      '盘旋飘浮暖白微体素光羽与圣剑光辉',
      '3.0秒金色十字神圣地印',
    ]),
  }),
  nature_sylvan: Object.freeze({
    schoolId: 'nature_sylvan',
    nameZh: '自然荆棘系',
    chantHex: 0x34d399,
    coreHex: 0xa7f3d0,
    outerHex: 0x10b981,
    decalHex: 0x059669,
    lightHex: 0x34d399,
    decalDurationSec: 3.0,
    stagesZh: Object.freeze([
      '脚下翡翠莲叶微体素阵',
      '地面破土盘绕阶梯微体素翠绿藤蔓与荆棘突进',
      '荆棘缠绕绽放与立体微体素花瓣粒子纷飞',
      '3.0秒苔藓根须与落瓣残迹',
    ]),
  }),
  shadow_necrotic: Object.freeze({
    schoolId: 'shadow_necrotic',
    nameZh: '幽影死灵系',
    chantHex: 0x9333ea,
    coreHex: 0xe9d5ff,
    outerHex: 0x4c1d95,
    decalHex: 0x3b0764,
    lightHex: 0xa855f7,
    decalDurationSec: 3.0,
    stagesZh: Object.freeze([
      '脚下沉降紫黑冥火咒印',
      '紫黑微体素魂火漩涡与死灵尾迹',
      '地面突刺阶梯白骨尖刺群与内吸冥爆',
      '3.0秒枯萎骨灰与魂烬地表残层',
    ]),
  }),
  martial_steel: Object.freeze({
    schoolId: 'martial_steel',
    nameZh: '百兵武技系',
    chantHex: 0xf4b942,
    coreHex: 0xfffbeb,
    outerHex: 0x38bdf8,
    decalHex: 0x78716c,
    lightHex: 0xfbbf24,
    decalDurationSec: 3.0,
    stagesZh: Object.freeze([
      '踏步震地微体素尘环或弓弦聚风涡环',
      '重劈多层渐变阶梯微体素新月剑气弧或破风白环木质微体素箭矢',
      '地面碎石体素块弹跳飞溅与金铁火星',
      '3.0秒剑痕裂槽碎石或目标处物理木质微体素箭矢插地滞留',
    ]),
  }),
});

export function resolveEightSchoolVfxId(rawInput) {
  const k = normalizeKey(rawInput);
  if (!k) return 'arcane_astral';
  if (EIGHT_VFX_SCHOOLS_SPEC[k]) return k;
  if (k.includes('fire') || k.includes('cinder') || k.includes('flame') || k.includes('blaze') || k.includes('烈焰') || k.includes('火')) {
    return 'fire_cinder';
  }
  if (k.includes('frost') || k.includes('ice') || k.includes('cold') || k.includes('glacier') || k.includes('凛冬') || k.includes('霜') || k.includes('冰')) {
    return 'frost_glacier';
  }
  if (k.includes('storm') || k.includes('lightning') || k.includes('thunder') || k.includes('雷') || k.includes('电')) {
    return 'storm_lightning';
  }
  if (k.includes('holy') || k.includes('radiant') || k.includes('sacred') || k.includes('smite') || k.includes('divine') || k.includes('圣光') || k.includes('神圣')) {
    return 'radiant_holy';
  }
  if (k.includes('nature') || k.includes('sylvan') || k.includes('thorn') || k.includes('vine') || k.includes('heal') || k.includes('lotus') || k.includes('自然') || k.includes('荆棘')) {
    return 'nature_sylvan';
  }
  if (k.includes('shadow') || k.includes('necrotic') || k.includes('void') || k.includes('eldritch') || k.includes('hadar') || k.includes('hex') || k.includes('幽影') || k.includes('死灵')) {
    return 'shadow_necrotic';
  }
  if (
    k.includes('martial') ||
    k.includes('steel') ||
    k.includes('cleave') ||
    k.includes('slash') ||
    k.includes('arrow') ||
    k.includes('bow') ||
    k.includes('crossbow') ||
    k.includes('sunder') ||
    k.includes('iaido') ||
    k.includes('武技') ||
    k.includes('百兵') ||
    k.includes('剑') ||
    k.includes('箭')
  ) {
    return 'martial_steel';
  }
  return 'arcane_astral';
}

/* ============================================================================
 * 3C. V19 R8-05 8-SCHOOL CHROMATIC CALIBRATION & ANTI-OVEREXPOSURE POINT-LIGHT RIG
 * ========================================================================== */

export const EIGHT_VFX_SCHOOL_LIGHT_CALIBRATION_V19 = Object.freeze({
  fire_cinder: Object.freeze({
    schoolId: 'fire_cinder',
    temperature: 'warm',
    chantColorHex: 0xff6a1a,
    flightColorHex: 0xff7b22,
    impactColorHex: 0xff5a14,
    chantIntensity: 4.2,
    flightIntensity: 6.8,
    impactIntensity: 8.6,
    distanceM: 10.8,
    decay: 2.0,
  }),
  frost_glacier: Object.freeze({
    schoolId: 'frost_glacier',
    temperature: 'cool',
    chantColorHex: 0x38bdf8,
    flightColorHex: 0x56ccf2,
    impactColorHex: 0x4cc9f0,
    chantIntensity: 3.8,
    flightIntensity: 6.0,
    impactIntensity: 7.6,
    distanceM: 10.4,
    decay: 2.0,
  }),
  storm_lightning: Object.freeze({
    schoolId: 'storm_lightning',
    temperature: 'cool',
    chantColorHex: 0x22d3ee,
    flightColorHex: 0x48cae4,
    impactColorHex: 0x38bdf8,
    chantIntensity: 4.0,
    flightIntensity: 6.6,
    impactIntensity: 9.0,
    distanceM: 11.4,
    decay: 2.0,
  }),
  arcane_astral: Object.freeze({
    schoolId: 'arcane_astral',
    temperature: 'chromatic',
    chantColorHex: 0xa855f7,
    flightColorHex: 0xc048f8,
    impactColorHex: 0xd946ef,
    chantIntensity: 3.8,
    flightIntensity: 5.8,
    impactIntensity: 7.4,
    distanceM: 10.2,
    decay: 2.0,
  }),
  radiant_holy: Object.freeze({
    schoolId: 'radiant_holy',
    temperature: 'warm',
    chantColorHex: 0xf59e0b,
    flightColorHex: 0xfbbf24,
    impactColorHex: 0xf5b700,
    chantIntensity: 4.1,
    flightIntensity: 6.4,
    impactIntensity: 8.4,
    distanceM: 10.8,
    decay: 2.0,
  }),
  nature_sylvan: Object.freeze({
    schoolId: 'nature_sylvan',
    temperature: 'cool',
    chantColorHex: 0x10b981,
    flightColorHex: 0x2ec4b6,
    impactColorHex: 0x22c55e,
    chantIntensity: 3.6,
    flightIntensity: 5.6,
    impactIntensity: 7.2,
    distanceM: 10.0,
    decay: 2.0,
  }),
  shadow_necrotic: Object.freeze({
    schoolId: 'shadow_necrotic',
    temperature: 'cool',
    chantColorHex: 0x7e22ce,
    flightColorHex: 0x9333ea,
    impactColorHex: 0x6d28d9,
    chantIntensity: 3.4,
    flightIntensity: 5.2,
    impactIntensity: 6.8,
    distanceM: 9.6,
    decay: 2.0,
  }),
  martial_steel: Object.freeze({
    schoolId: 'martial_steel',
    temperature: 'warm',
    chantColorHex: 0xd97706,
    flightColorHex: 0xf59e0b,
    impactColorHex: 0xea580c,
    chantIntensity: 3.5,
    flightIntensity: 5.4,
    impactIntensity: 7.2,
    distanceM: 9.4,
    decay: 2.0,
  }),
});

export const SPELL_LIGHT_ENCLOSURE_PROFILES_V19 = Object.freeze({
  open_field: Object.freeze({
    mode: 'open_field',
    intensityScale: 1.0,
    distanceScale: 1.0,
    singleLightCeiling: 9.4,
    maxClusterIlluminance: 12.2,
  }),
  narrow_alley: Object.freeze({
    mode: 'narrow_alley',
    intensityScale: 0.78,
    distanceScale: 0.86,
    singleLightCeiling: 7.4,
    maxClusterIlluminance: 9.4,
  }),
  indoor_hall: Object.freeze({
    mode: 'indoor_hall',
    intensityScale: 0.74,
    distanceScale: 0.82,
    singleLightCeiling: 7.0,
    maxClusterIlluminance: 8.8,
  }),
  subterranean_cavern: Object.freeze({
    mode: 'subterranean_cavern',
    intensityScale: 0.80,
    distanceScale: 0.88,
    singleLightCeiling: 7.6,
    maxClusterIlluminance: 9.6,
  }),
});

const _scratchHsl = { h: 0, s: 0, l: 0 };

/**
 * Preserves vivid warm/cool chromatic saturation for stone-wall and water reflections
 * while preventing near-white washed-out RGB tints from bleaching character faces & garments.
 */
export function sanitizeSpellLightChromaColor(colorHex, outColor = null) {
  const c = outColor || new THREE.Color();
  c.setHex(Number(colorHex) || 0xff7b24);
  c.getHSL(_scratchHsl);
  const sat = _scratchHsl.s < 0.06 ? 0.36 : clamp(Math.max(_scratchHsl.s, 0.46), 0.36, 0.96);
  const lum = clamp(_scratchHsl.l, 0.38, 0.62);
  c.setHSL(_scratchHsl.h, sat, lum);
  return c;
}

export class PooledSpellPointLightRig3D {
  constructor(mountTarget = null, options = {}) {
    this.maxLights = clamp(Number(options.maxLights) || 8, 1, 8);
    this.mountTarget = mountTarget;
    this._leaseSeq = 0;
    this.enclosureMode = SPELL_LIGHT_ENCLOSURE_PROFILES_V19[options.enclosureMode]
      ? options.enclosureMode
      : 'open_field';
    this._lastPeakClusterIlluminance = 0;

    this._dummySinkLight = {
      position: new THREE.Vector3(0, -9999, 0),
      color: new THREE.Color(0x000000),
      intensity: 0,
      distance: 10.0,
      decay: 2.0,
    };

    this.slots = [];
    for (let i = 0; i < this.maxLights; i++) {
      const light = new THREE.PointLight(0xffaa44, 0, 10.8, 2.0);
      light.name = `pooled_spell_point_light_${i}`;
      light.castShadow = false;
      light.decay = 2.0;
      light.position.set(0, -9999, 0);
      if (this.mountTarget && typeof this.mountTarget.add === 'function') {
        this.mountTarget.add(light);
      }
      this.slots.push({
        index: i,
        light,
        busy: false,
        leaseId: 0,
        ownerLease: null,
        priority: 0,
        age: 0,
        duration: 0,
        autoDecay: false,
        peakIntensity: 0,
        uncompressedIntensity: 0,
        dampingGain: 1.0,
        flickerAmp: 0,
        followActor: null,
        followLiftY: 0,
        activeMeta: null,
      });
    }
  }

  setEnclosureMode(mode = 'open_field') {
    this.enclosureMode = SPELL_LIGHT_ENCLOSURE_PROFILES_V19[mode] ? mode : 'open_field';
    this.rebalanceClusterExposure();
    return this.enclosureMode;
  }

  _compressSingleLightIntensity(rawIntensity) {
    const raw = Math.max(0, Number(rawIntensity) || 0);
    if (raw <= 0) return 0;
    const prof =
      SPELL_LIGHT_ENCLOSURE_PROFILES_V19[this.enclosureMode] ||
      SPELL_LIGHT_ENCLOSURE_PROFILES_V19.open_field;
    // Calibrate legacy candela values (14..36) and V19 physical values (3.4..9.0) onto a unified soft-knee curve
    const normalized = raw > 11.0 ? 6.2 + (raw - 11.0) * 0.22 : raw;
    const scaled = normalized * prof.intensityScale;
    const ceiling = prof.singleLightCeiling;
    return ceiling * Math.tanh(scaled / Math.max(0.5, ceiling));
  }

  /**
   * Computes real-time spatial multi-light overlap illuminance across all active PointLights
   * and applies C^1 soft-ceiling damping so overlapping multi-dart / 8-school bursts in narrow alleys
   * or indoor halls never blow out character faces or micro-voxel garments into whiteout.
   */
  rebalanceClusterExposure() {
    const prof =
      SPELL_LIGHT_ENCLOSURE_PROFILES_V19[this.enclosureMode] ||
      SPELL_LIGHT_ENCLOSURE_PROFILES_V19.open_field;
    const maxLux = prof.maxClusterIlluminance;
    const faceKernelSq = 0.72; // Reference character face/garment proximity kernel (0.85m^2)
    let peakClusterLux = 0;

    for (let i = 0; i < this.slots.length; i++) {
      const si = this.slots[i];
      if (!si.busy || si.uncompressedIntensity <= 1e-5) {
        si.dampingGain = 1.0;
        if (si.busy) si.light.intensity = 0;
        continue;
      }

      const px = si.light.position.x;
      const py = si.light.position.y;
      const pz = si.light.position.z;
      let localRawLux = 0;

      for (let j = 0; j < this.slots.length; j++) {
        const sj = this.slots[j];
        if (!sj.busy || sj.uncompressedIntensity <= 1e-5) continue;
        const dx = px - sj.light.position.x;
        const dy = py - sj.light.position.y;
        const dz = pz - sj.light.position.z;
        const distSq = dx * dx + dy * dy + dz * dz;
        const dist = Math.sqrt(distSq);
        const cutoff = Math.max(1.0, sj.light.distance);
        if (dist >= cutoff) continue;
        const ratio2 = (dist * dist) / (cutoff * cutoff);
        const win = Math.max(0, 1 - ratio2 * ratio2);
        const attenWindow = win * win;
        localRawLux += (sj.uncompressedIntensity * attenWindow) / (0.52 + 0.28 * distSq);
      }

      if (localRawLux > peakClusterLux) peakClusterLux = localRawLux;
      const gain =
        localRawLux > 1e-5
          ? Math.min(1.0, (maxLux * Math.tanh(localRawLux / maxLux)) / localRawLux)
          : 1.0;
      si.dampingGain = gain;
      si.light.intensity = si.uncompressedIntensity * gain;
    }

    this._lastPeakClusterIlluminance = peakClusterLux;
    return peakClusterLux;
  }

  /**
   * Evaluates combined physical PointLight illuminance and chromatic RGB irradiance at any world probe position
   * (e.g., character face at y+1.55m, outfit torso at y+1.05m, or adjacent alley stone wall / water surface).
   */
  evaluateIlluminanceAtPoint(probePos, options = {}) {
    const px = Number(probePos?.x) || 0;
    const py = Number(probePos?.y) || 0;
    const pz = Number(probePos?.z) || 0;
    const minDistSq = Math.max(0.20, Number(options.minDistanceSq) || 0.56);
    let totalIlluminance = 0;
    let rAcc = 0;
    let gAcc = 0;
    let bAcc = 0;
    let contributingLights = 0;

    for (let i = 0; i < this.slots.length; i++) {
      const s = this.slots[i];
      if (!s.busy || s.light.intensity <= 1e-5) continue;
      const dx = px - s.light.position.x;
      const dy = py - s.light.position.y;
      const dz = pz - s.light.position.z;
      const distSq = dx * dx + dy * dy + dz * dz;
      const dist = Math.sqrt(distSq);
      const cutoff = Math.max(1.0, s.light.distance);
      if (dist >= cutoff) continue;
      const ratio2 = (dist * dist) / (cutoff * cutoff);
      const win = Math.max(0, 1 - ratio2 * ratio2);
      const irr = (s.light.intensity * win * win) / Math.max(minDistSq, distSq);
      if (irr > 1e-5) {
        totalIlluminance += irr;
        rAcc += s.light.color.r * irr;
        gAcc += s.light.color.g * irr;
        bAcc += s.light.color.b * irr;
        contributingLights++;
      }
    }

    const maxChannel = Math.max(rAcc, gAcc, bAcc);
    const minChannel = Math.min(rAcc, gAcc, bAcc);
    const chromaContrast = maxChannel > 1e-5 ? (maxChannel - minChannel) / maxChannel : 0;

    return {
      totalIlluminance: Number(totalIlluminance.toFixed(4)),
      rgbIrradiance: {
        r: Number(rAcc.toFixed(4)),
        g: Number(gAcc.toFixed(4)),
        b: Number(bAcc.toFixed(4)),
      },
      chromaContrast: Number(chromaContrast.toFixed(4)),
      contributingLights,
      enclosureMode: this.enclosureMode,
    };
  }

  acquire(options = {}) {
    const colorHex = options.colorHex ?? 0xff7b24;
    const rawPeakIntensity = Math.max(0, Number(options.intensity ?? options.peakIntensity ?? 7.2));
    const prof =
      SPELL_LIGHT_ENCLOSURE_PROFILES_V19[this.enclosureMode] ||
      SPELL_LIGHT_ENCLOSURE_PROFILES_V19.open_field;
    const distance = clamp((Number(options.distance) || 10.6) * prof.distanceScale, 5.5, 15.0);
    const decay = 2.0;
    const priority = Number(options.priority ?? 1);

    let chosen = null;
    for (let i = 0; i < this.slots.length; i++) {
      if (!this.slots[i].busy) {
        chosen = this.slots[i];
        break;
      }
    }

    if (!chosen) {
      let lowestScore = Infinity;
      for (let i = 0; i < this.slots.length; i++) {
        const s = this.slots[i];
        const remRatio = s.duration > 0 ? clamp(1 - s.age / s.duration, 0, 1) : 0.5;
        const score = s.priority * 100 + s.light.intensity * remRatio;
        if (score < lowestScore) {
          lowestScore = score;
          chosen = s;
        }
      }
      if (!chosen) chosen = this.slots[0];
      if (chosen.ownerLease) {
        chosen.ownerLease._detached = true;
        chosen.ownerLease.busy = false;
        chosen.ownerLease.light = this._dummySinkLight;
        chosen.ownerLease = null;
      }
    }

    const leaseId = ++this._leaseSeq;
    const compressedPeak = this._compressSingleLightIntensity(rawPeakIntensity);
    chosen.busy = true;
    chosen.leaseId = leaseId;
    chosen.priority = priority;
    chosen.age = 0;
    chosen.duration = Math.max(0, Number(options.duration) || 0);
    chosen.autoDecay = Boolean(options.autoDecay && chosen.duration > 0);
    chosen.peakIntensity = rawPeakIntensity;
    chosen.uncompressedIntensity = compressedPeak;
    chosen.dampingGain = 1.0;
    chosen.flickerAmp = clamp(Number(options.flickerAmp ?? 0.10), 0, 0.32);
    chosen.followActor = options.followActor || null;
    chosen.followLiftY = Number(options.followLiftY ?? 0);

    sanitizeSpellLightChromaColor(colorHex, chosen.light.color);
    chosen.light.distance = distance;
    chosen.light.decay = decay;

    if (options.position) {
      const p = options.position;
      chosen.light.position.set(
        Number(p.x) || 0,
        (Number(p.y) || 0) + Number(options.liftY || 0),
        Number(p.z) || 0
      );
    } else if (chosen.followActor && chosen.followActor.startPos) {
      chosen.light.position.set(
        chosen.followActor.startPos.x,
        chosen.followActor.startPos.y + chosen.followLiftY,
        chosen.followActor.startPos.z
      );
    }

    this.rebalanceClusterExposure();

    const lease = {
      _slot: chosen,
      _leaseId: leaseId,
      _detached: false,
      busy: true,
      light: chosen.light,
      activeMeta: null,
    };
    chosen.ownerLease = lease;
    return lease;
  }

  pulse(position, options = {}) {
    return this.acquire({
      ...options,
      position,
      duration: clamp(Number(options.duration) || 0.52, 0.16, 1.55),
      autoDecay: true,
    });
  }

  release(leaseOrSlot) {
    if (!leaseOrSlot) return;
    if (leaseOrSlot._slot) {
      const slot = leaseOrSlot._slot;
      if (leaseOrSlot._detached || slot.leaseId !== leaseOrSlot._leaseId) {
        leaseOrSlot.busy = false;
        return;
      }
      leaseOrSlot._detached = true;
      leaseOrSlot.busy = false;
      leaseOrSlot.light = this._dummySinkLight;
      this._resetSlot(slot);
      this.rebalanceClusterExposure();
      return;
    }
    if (typeof leaseOrSlot.index === 'number' && this.slots[leaseOrSlot.index] === leaseOrSlot) {
      this._resetSlot(leaseOrSlot);
      this.rebalanceClusterExposure();
    }
  }

  _resetSlot(slot) {
    if (slot.ownerLease) {
      slot.ownerLease._detached = true;
      slot.ownerLease.busy = false;
      slot.ownerLease.light = this._dummySinkLight;
      slot.ownerLease = null;
    }
    slot.busy = false;
    slot.autoDecay = false;
    slot.age = 0;
    slot.duration = 0;
    slot.peakIntensity = 0;
    slot.uncompressedIntensity = 0;
    slot.dampingGain = 1.0;
    slot.followActor = null;
    slot.activeMeta = null;
    slot.light.intensity = 0;
    slot.light.position.set(0, -9999, 0);
  }

  update(dt = 0.016) {
    const step = clamp(Number(dt) || 0.016, 0.0001, 0.25);
    for (let i = 0; i < this.slots.length; i++) {
      const s = this.slots[i];
      if (!s.busy) continue;
      if (s.followActor && s.followActor.mesh && s.followActor.active) {
        s.light.position.set(
          s.followActor.mesh.position.x,
          s.followActor.mesh.position.y + s.followLiftY,
          s.followActor.mesh.position.z
        );
      }
      if (!s.autoDecay) {
        s.uncompressedIntensity = this._compressSingleLightIntensity(s.peakIntensity);
        continue;
      }
      s.age += step;
      if (s.age >= s.duration) {
        this._resetSlot(s);
        continue;
      }
      const t = clamp(s.age / s.duration, 0, 1);
      const smoothDecay = (1 - t) * (1 - t);
      const flicker = 1.0 + s.flickerAmp * Math.sin(s.age * 58.0 + s.index * 1.7) * (1 - t);
      s.uncompressedIntensity = this._compressSingleLightIntensity(
        Math.max(0, s.peakIntensity * smoothDecay * flicker)
      );
    }
    this.rebalanceClusterExposure();
  }

  getActiveCount() {
    let count = 0;
    for (let i = 0; i < this.slots.length; i++) {
      if (this.slots[i].busy && this.slots[i].light.intensity > 0) count++;
    }
    return count;
  }

  getBusyCount() {
    let count = 0;
    for (let i = 0; i < this.slots.length; i++) {
      if (this.slots[i].busy) count++;
    }
    return count;
  }

  getSnapshot() {
    const out = [];
    for (let i = 0; i < this.slots.length; i++) {
      const s = this.slots[i];
      if (s.busy && s.light.intensity > 0) {
        out.push({
          slotIndex: i,
          intensity: Number(s.light.intensity.toFixed(3)),
          dampingGain: Number(s.dampingGain.toFixed(3)),
          distance: s.light.distance,
          decay: s.light.decay,
          colorHex: s.light.color.getHex(),
          enclosureMode: this.enclosureMode,
          position: {
            x: Number(s.light.position.x.toFixed(3)),
            y: Number(s.light.position.y.toFixed(3)),
            z: Number(s.light.position.z.toFixed(3)),
          },
        });
      }
    }
    return out;
  }

  clearAll() {
    for (let i = 0; i < this.slots.length; i++) {
      this._resetSlot(this.slots[i]);
    }
  }

  dispose() {
    this.clearAll();
    for (let i = 0; i < this.slots.length; i++) {
      const light = this.slots[i].light;
      if (light.parent) {
        light.parent.remove(light);
      }
    }
  }
}

/* ============================================================================
 * 4. ZERO-GC POOLED THREE.JS 3D COMBAT & SKILL VFX DIRECTOR
 * ========================================================================== */

const MAX_POOLED_PARTICLES = 1024;
const MAX_POOLED_VOXEL_PARTICLES = 1280;
const MAX_POOLED_ACTORS = 384;

export class CombatAndSkillVFXDirector3D {
  constructor(sceneOrParent = null, options = {}) {
    this.maxParticles = clamp(Number(options.maxParticles) || MAX_POOLED_PARTICLES, 128, 4096);
    this.maxActors = clamp(Number(options.maxActors) || MAX_POOLED_ACTORS, 32, 768);

    this.rootGroup = new THREE.Group();
    this.rootGroup.name = 'combat_and_skill_vfx_3d_root';
    if (sceneOrParent && typeof sceneOrParent.add === 'function') {
      sceneOrParent.add(this.rootGroup);
    }

    this._dummy = new THREE.Object3D();
    this._tmpColor = new THREE.Color();
    this._upVec = new THREE.Vector3(0, 1, 0);
    this._dirVec = new THREE.Vector3();

    this.maxVoxelParticles = clamp(
      Number(options.maxVoxelParticles) || MAX_POOLED_VOXEL_PARTICLES,
      128,
      4096
    );
    this._initParticleInstancedPool();
    this._initMicroVoxelParticleInstancedPool();
    this._initGeometryActorPool();

    this.pointLightRig = new PooledSpellPointLightRig3D(sceneOrParent || this.rootGroup, {
      maxLights: options.maxLights ?? 8,
      enclosureMode: options.enclosureMode || 'open_field',
    });

    this._activeSequences = [];
    this._seqCounter = 0;
  }

  _initParticleInstancedPool() {
    this._particleGeo = buildSteppedMicroVoxelCrossCrystalGeo(0.11);
    this._particleMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.92,
      depthWrite: false,
    });

    this.particleMesh = new THREE.InstancedMesh(
      this._particleGeo,
      this._particleMat,
      this.maxParticles
    );
    this.particleMesh.name = 'vfx_pooled_tactical_particles';
    this.particleMesh.frustumCulled = false;
    this.particleMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);

    this._dummy.position.set(0, -9999, 0);
    this._dummy.scale.set(0.0001, 0.0001, 0.0001);
    this._dummy.updateMatrix();
    this._tmpColor.setHex(0xffffff);

    this._particles = new Array(this.maxParticles);
    for (let i = 0; i < this.maxParticles; i++) {
      this.particleMesh.setMatrixAt(i, this._dummy.matrix);
      this.particleMesh.setColorAt(i, this._tmpColor);
      this._particles[i] = {
        active: false,
        index: i,
        delay: 0,
        age: 0,
        life: 0.6,
        px: 0,
        py: -9999,
        pz: 0,
        vx: 0,
        vy: 0,
        vz: 0,
        gravity: 0,
        drag: 0.96,
        floorY: -1e6,
        bounce: 0.45,
        scale0: 1.0,
        scale1: 0.1,
        spinSpeed: 2.5,
        colorHex: 0xffffff,
      };
    }
    this.particleMesh.instanceMatrix.needsUpdate = true;
    if (this.particleMesh.instanceColor) {
      this.particleMesh.instanceColor.needsUpdate = true;
    }
    this._particleCursor = 0;
    this.rootGroup.add(this.particleMesh);
  }

  _initMicroVoxelParticleInstancedPool() {
    this._isekaiVoxelGeos = createIsekaiMicroVoxelGeometryBank();
    this._schoolVoxelGeos = createEightSchoolMicroVoxelGeometryBank();
    this._voxelParticleMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.94,
      depthWrite: false,
    });

    this.voxelParticleMesh = new THREE.InstancedMesh(
      this._isekaiVoxelGeos.unitVoxelCube,
      this._voxelParticleMat,
      this.maxVoxelParticles
    );
    this.voxelParticleMesh.name = 'vfx_pooled_micro_voxel_cubes';
    this.voxelParticleMesh.frustumCulled = false;
    this.voxelParticleMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);

    this._dummy.position.set(0, -9999, 0);
    this._dummy.scale.set(0.0001, 0.0001, 0.0001);
    this._dummy.updateMatrix();
    this._tmpColor.setHex(0xffffff);

    this._voxelParticles = new Array(this.maxVoxelParticles);
    for (let i = 0; i < this.maxVoxelParticles; i++) {
      this.voxelParticleMesh.setMatrixAt(i, this._dummy.matrix);
      this.voxelParticleMesh.setColorAt(i, this._tmpColor);
      this._voxelParticles[i] = {
        active: false,
        index: i,
        delay: 0,
        age: 0,
        life: 0.65,
        px: 0,
        py: -9999,
        pz: 0,
        vx: 0,
        vy: 0,
        vz: 0,
        gravity: 0,
        drag: 0.96,
        floorY: -1e6,
        bounce: 0.5,
        scale0: 1.0,
        scale1: 0.1,
        spinSpeed: 2.2,
        colorHex: 0xffffff,
      };
    }
    this.voxelParticleMesh.instanceMatrix.needsUpdate = true;
    if (this.voxelParticleMesh.instanceColor) {
      this.voxelParticleMesh.instanceColor.needsUpdate = true;
    }
    this._voxelParticleCursor = 0;
    this.rootGroup.add(this.voxelParticleMesh);
  }

  _spawnVoxelParticle(spec) {
    let slot = null;
    for (let step = 0; step < this.maxVoxelParticles; step++) {
      const idx = (this._voxelParticleCursor + step) % this.maxVoxelParticles;
      if (!this._voxelParticles[idx].active) {
        slot = this._voxelParticles[idx];
        slot.index = idx;
        this._voxelParticleCursor = (idx + 1) % this.maxVoxelParticles;
        break;
      }
    }
    if (!slot) {
      const idx = this._voxelParticleCursor;
      slot = this._voxelParticles[idx];
      slot.index = idx;
      this._voxelParticleCursor = (idx + 1) % this.maxVoxelParticles;
    }

    slot.active = true;
    slot.delay = Math.max(0, Number(spec.delay) || 0);
    slot.age = 0;
    slot.life = Math.max(0.12, Number(spec.life) || 0.65);
    slot.px = spec.px || 0;
    slot.py = spec.py || 0;
    slot.pz = spec.pz || 0;
    slot.vx = spec.vx || 0;
    slot.vy = spec.vy || 0;
    slot.vz = spec.vz || 0;
    slot.gravity = spec.gravity ?? -5.5;
    slot.drag = spec.drag ?? 0.96;
    slot.floorY = spec.floorY !== undefined ? Number(spec.floorY) : -1e6;
    slot.bounce = spec.bounce ?? 0.52;
    slot.scale0 = spec.scale0 ?? 1.0;
    slot.scale1 = spec.scale1 ?? 0.08;
    slot.spinSpeed = spec.spinSpeed ?? 2.8;
    slot.colorHex = spec.colorHex ?? 0xffd166;

    this._tmpColor.setHex(slot.colorHex);
    this.voxelParticleMesh.setColorAt(slot.index, this._tmpColor);
    if (this.voxelParticleMesh.instanceColor) {
      this.voxelParticleMesh.instanceColor.needsUpdate = true;
    }
    if (slot.delay > 0) {
      this._dummy.position.set(0, -9999, 0);
      this._dummy.scale.set(0.0001, 0.0001, 0.0001);
      this._dummy.updateMatrix();
      this.voxelParticleMesh.setMatrixAt(slot.index, this._dummy.matrix);
      this.voxelParticleMesh.instanceMatrix.needsUpdate = true;
    }
    return slot;
  }

  _initGeometryActorPool() {
    this._sharedRingGeo = buildSteppedMicroVoxelAnnularRingXZGeo(0.72, 1.0, 20, 0.026);
    this._sharedArcGeo = buildSteppedMicroVoxelAnnularRingXZGeo(
      0.58,
      1.0,
      18,
      0.032,
      -Math.PI * 0.62,
      Math.PI * 1.24
    );
    this._sharedBeamGeo = buildSteppedMicroVoxelBeamZGeo(0.125, 1.0);
    this._sharedCrystalShieldGeo = buildSteppedMicroVoxelHexWallShieldGeo(1.0, 1.25);
    this._sharedSpikeGeo = buildSteppedMicroVoxelIceSpireGeo(0.24, 1.15);
    this._sharedKegGeo = buildSteppedMicroVoxelHoopedKegGeo(0.22, 0.48);

    this._actorCursor = 0;
    this._actorPool = [];
    for (let i = 0; i < this.maxActors; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.85,
        side: THREE.DoubleSide,
        depthWrite: false,
        wireframe: false,
      });
      const mesh = new THREE.Mesh(this._sharedRingGeo, mat);
      mesh.visible = false;
      mesh.frustumCulled = false;
      mesh.name = `vfx_pooled_actor_${i}`;
      this.rootGroup.add(mesh);
      this._actorPool.push({
        mesh,
        mat,
        active: false,
        delay: 0,
        mode: 'ring_expand',
        age: 0,
        life: 0.6,
        startPos: new THREE.Vector3(),
        endPos: new THREE.Vector3(),
        ctrlPos: new THREE.Vector3(),
        startScale: 0.4,
        endScale: 3.2,
        spinY: 0,
        baseYaw: 0,
        arcHeight: 1.4,
        flightRatio: 0.25,
        baseOpacity: 0.90,
      });
    }
  }

  _spawnParticle(spec) {
    let slot = null;
    for (let step = 0; step < this.maxParticles; step++) {
      const idx = (this._particleCursor + step) % this.maxParticles;
      if (!this._particles[idx].active) {
        slot = this._particles[idx];
        slot.index = idx;
        this._particleCursor = (idx + 1) % this.maxParticles;
        break;
      }
    }
    if (!slot) {
      const idx = this._particleCursor;
      slot = this._particles[idx];
      slot.index = idx;
      this._particleCursor = (idx + 1) % this.maxParticles;
    }

    slot.active = true;
    slot.delay = Math.max(0, Number(spec.delay) || 0);
    slot.age = 0;
    slot.life = Math.max(0.12, Number(spec.life) || 0.65);
    slot.px = spec.px || 0;
    slot.py = spec.py || 0;
    slot.pz = spec.pz || 0;
    slot.vx = spec.vx || 0;
    slot.vy = spec.vy || 0;
    slot.vz = spec.vz || 0;
    slot.gravity = spec.gravity ?? -6.5;
    slot.drag = spec.drag ?? 0.96;
    slot.floorY = spec.floorY !== undefined ? Number(spec.floorY) : -1e6;
    slot.bounce = spec.bounce ?? 0.48;
    slot.scale0 = spec.scale0 ?? 1.0;
    slot.scale1 = spec.scale1 ?? 0.08;
    slot.spinSpeed = spec.spinSpeed ?? 3.2;
    slot.colorHex = spec.colorHex ?? 0xffaa44;

    this._tmpColor.setHex(slot.colorHex);
    this.particleMesh.setColorAt(slot.index, this._tmpColor);
    if (this.particleMesh.instanceColor) {
      this.particleMesh.instanceColor.needsUpdate = true;
    }
    return slot;
  }

  _acquireActor(geometry, colorHex, lifeSec, mode, wireframe = false, delaySec = 0) {
    let chosen = null;
    for (let step = 0; step < this._actorPool.length; step++) {
      const idx = (this._actorCursor + step) % this._actorPool.length;
      if (!this._actorPool[idx].active) {
        chosen = this._actorPool[idx];
        this._actorCursor = (idx + 1) % this._actorPool.length;
        break;
      }
    }
    if (!chosen) {
      chosen = this._actorPool[this._actorCursor];
      this._actorCursor = (this._actorCursor + 1) % this._actorPool.length;
    }

    chosen.active = true;
    chosen.delay = Math.max(0, Number(delaySec) || 0);
    chosen.age = 0;
    chosen.life = Math.max(0.12, lifeSec);
    chosen.mode = mode;
    chosen.spinY = 0;
    chosen.baseYaw = 0;
    chosen.arcHeight = 1.2;
    chosen.flightRatio = 0.22;
    chosen.baseOpacity = 0.92;
    chosen.mesh.geometry = geometry;
    chosen.mat.color.setHex(colorHex);
    chosen.mat.opacity = 0.88;
    chosen.mat.wireframe = Boolean(wireframe);
    chosen.mesh.rotation.set(0, 0, 0);
    chosen.mesh.scale.set(1, 1, 1);
    chosen.mesh.visible = chosen.delay <= 0;
    return chosen;
  }

  /**
   * Triggers the V19 4-Stage Micro-Voxel Spell & Martial Choreography for any of the 8 canonical schools:
   *   Stage 1: Foot-level chanting micro-voxel rune array + chanting dynamic point light
   *   Stage 2: 3D stepped micro-voxel trajectory & wake + real-time wall/water-illuminating projectile light
   *   Stage 3: Multi-layered impact crystal/ember/petal/gravel burst + flash light pulse
   *   Stage 4: Ground elemental ember / frost / vitrified scar / wooden arrow dwell decal (3.0s - 3.5s)
   */
  triggerSchoolFourStageVFX(schoolOrAlias, originInput, targetInput, options = {}) {
    const schoolId = resolveEightSchoolVfxId(schoolOrAlias);
    const spec = EIGHT_VFX_SCHOOLS_SPEC[schoolId];
    const sg = this._schoolVoxelGeos;
    const origin = toVec3(originInput, 0, 0, 0);
    const target = targetInput
      ? toVec3(targetInput, origin.x, origin.y, origin.z + 4.5)
      : new THREE.Vector3(origin.x, origin.y, origin.z + 4.5);

    this._dirVec.subVectors(target, origin);
    this._dirVec.y = 0;
    const flatDist = this._dirVec.length();
    if (flatDist > 0.001) {
      this._dirVec.divideScalar(flatDist);
    } else {
      this._dirVec.set(0, 0, 1);
    }
    const yaw = Math.atan2(this._dirVec.x, this._dirVec.z);
    const rawKey = normalizeKey(options.variant || schoolOrAlias);
    const isRangedArrow =
      schoolId === 'martial_steel' &&
      (rawKey.includes('arrow') ||
        rawKey.includes('bow') ||
        rawKey.includes('crossbow') ||
        rawKey.includes('ranged') ||
        rawKey.includes('箭') ||
        rawKey.includes('弓'));

    const chantTime = clamp(Number(options.chantDurationSec) || 0.36, 0.16, 0.75);
    const flightTime = clamp(Number(options.flightDurationSec) || Math.max(0.22, flatDist / 15.0), 0.16, 0.68);
    const impactAt = chantTime * 0.45 + flightTime;
    const decalLife = clamp(
      Number(options.decalDurationSec) || spec.decalDurationSec,
      0.5,
      5.0
    );

    let spawnedActors = 0;
    let spawnedParticles = 0;

    const lightCal =
      EIGHT_VFX_SCHOOL_LIGHT_CALIBRATION_V19[schoolId] ||
      EIGHT_VFX_SCHOOL_LIGHT_CALIBRATION_V19.arcane_astral;

    // Stage 1 Dynamic Point Light: Calibrated caster foot chanting illumination (decay = 2.0)
    this.pointLightRig.pulse(
      { x: origin.x, y: origin.y + 0.55, z: origin.z },
      {
        colorHex: lightCal.chantColorHex,
        peakIntensity: lightCal.chantIntensity,
        distance: lightCal.distanceM * 0.92,
        duration: chantTime + 0.18,
        priority: 1,
      }
    );

    if (schoolId === 'fire_cinder') {
      const outerSigil = this._acquireActor(sg.fireSigilDualRing, spec.chantHex, chantTime + 0.18, 'hexagram_spin');
      outerSigil.startPos.set(origin.x, origin.y + 0.04, origin.z);
      outerSigil.mesh.position.copy(outerSigil.startPos);
      outerSigil.startScale = 0.35;
      outerSigil.endScale = 1.38;
      outerSigil.spinY = 3.8;
      spawnedActors++;

      const innerSigil = this._acquireActor(sg.fireSigilDualRing, spec.coreHex, chantTime + 0.16, 'hexagram_spin');
      innerSigil.startPos.set(origin.x, origin.y + 0.06, origin.z);
      innerSigil.mesh.position.copy(innerSigil.startPos);
      innerSigil.startScale = 0.22;
      innerSigil.endScale = 0.86;
      innerSigil.spinY = -5.2;
      spawnedActors++;

      const coreBall = this._acquireActor(sg.voxelFireballSphere, spec.coreHex, flightTime, 'parabolic_lob', false, chantTime * 0.45);
      coreBall.startPos.set(origin.x, origin.y + 1.15, origin.z);
      coreBall.endPos.set(target.x, target.y + 0.65, target.z);
      coreBall.arcHeight = Math.min(2.2, 0.55 + flatDist * 0.15);
      coreBall.startScale = 0.48;
      coreBall.endScale = 0.56;
      coreBall.spinY = 9.0;
      spawnedActors++;

      const outerBall = this._acquireActor(sg.voxelFireballSphere, spec.outerHex, flightTime, 'parabolic_lob', false, chantTime * 0.45);
      outerBall.startPos.copy(coreBall.startPos);
      outerBall.endPos.copy(coreBall.endPos);
      outerBall.arcHeight = coreBall.arcHeight;
      outerBall.startScale = 0.88;
      outerBall.endScale = 1.04;
      outerBall.spinY = -7.5;
      spawnedActors++;

      this.pointLightRig.acquire({
        colorHex: lightCal.flightColorHex,
        peakIntensity: lightCal.flightIntensity,
        distance: lightCal.distanceM,
        duration: chantTime * 0.45 + flightTime + 0.15,
        autoDecay: true,
        followActor: outerBall,
        followLiftY: 0.25,
        priority: 2,
      });
      this.pointLightRig.pulse(
        { x: target.x, y: target.y + 0.85, z: target.z },
        {
          colorHex: lightCal.impactColorHex,
          peakIntensity: lightCal.impactIntensity,
          distance: lightCal.distanceM,
          duration: 0.52,
          priority: 2,
        }
      );

      for (let w = 0; w < 10; w++) {
        const u = (w + 1) / 11;
        const wx = lerp(coreBall.startPos.x, coreBall.endPos.x, u);
        const wz = lerp(coreBall.startPos.z, coreBall.endPos.z, u);
        const wy = lerp(coreBall.startPos.y, coreBall.endPos.y, u) + Math.sin(u * Math.PI) * coreBall.arcHeight;
        this._spawnVoxelParticle({
          delay: chantTime * 0.45 + u * flightTime,
          px: wx,
          py: wy,
          pz: wz,
          vx: -this._dirVec.x * 1.4 + (w % 2 === 0 ? 0.45 : -0.45),
          vy: 1.15 + (w % 3) * 0.35,
          vz: -this._dirVec.z * 1.4,
          gravity: 1.2,
          life: 0.42,
          scale0: w % 2 === 0 ? 1.35 : 0.85,
          scale1: 0.18,
          colorHex: w % 2 === 0 ? 0x2f2624 : 0xff7b00,
        });
        spawnedParticles++;
      }

      for (let m = 0; m < 3; m++) {
        const cloud = this._acquireActor(
          m === 0 ? sg.voxelFireballSphere : this._isekaiVoxelGeos.steamPuff,
          m === 0 ? 0xff7b00 : 0xc92a2a,
          0.68,
          'parabolic_rise',
          false,
          impactAt
        );
        const ang = (m / 3) * Math.PI * 2;
        const rad = m === 0 ? 0 : 0.42;
        cloud.startPos.set(target.x + Math.cos(ang) * rad, target.y + 0.35, target.z + Math.sin(ang) * rad);
        cloud.endPos.set(target.x + Math.cos(ang) * (rad * 1.8), target.y + 2.45 + m * 0.15, target.z + Math.sin(ang) * (rad * 1.8));
        cloud.startScale = 0.65;
        cloud.endScale = 1.85;
        cloud.spinY = 2.4;
        spawnedActors++;
      }

      for (let i = 0; i < 18; i++) {
        const ang = (i / 18) * Math.PI * 2;
        const spd = 2.8 + (i % 5) * 1.15;
        this._spawnVoxelParticle({
          delay: impactAt,
          px: target.x,
          py: target.y + 0.38,
          pz: target.z,
          vx: Math.cos(ang) * spd,
          vy: 3.4 + (i % 4) * 0.85,
          vz: Math.sin(ang) * spd,
          gravity: -13.5,
          floorY: target.y + 0.04,
          bounce: 0.58,
          life: 0.78,
          scale0: 1.15,
          scale1: 0.10,
          colorHex: i % 3 === 0 ? 0xfff3b0 : i % 2 === 0 ? 0xff6b00 : 0xd90429,
        });
        spawnedParticles++;
      }

      const emberDecal = this._acquireActor(
        sg.fireEmberGroundBed,
        spec.decalHex,
        decalLife,
        'ground_ember_pulse',
        false,
        impactAt
      );
      emberDecal.startPos.set(target.x, target.y + 0.02, target.z);
      emberDecal.mesh.position.copy(emberDecal.startPos);
      emberDecal.startScale = 1.55;
      emberDecal.endScale = 1.68;
      spawnedActors++;
    } else if (schoolId === 'frost_glacier') {
      const snowRune = this._acquireActor(sg.frostSnowflakeArray, spec.chantHex, chantTime + 0.22, 'hexagram_spin');
      snowRune.startPos.set(origin.x, origin.y + 0.04, origin.z);
      snowRune.mesh.position.copy(snowRune.startPos);
      snowRune.startScale = 0.32;
      snowRune.endScale = 1.42;
      snowRune.spinY = 2.6;
      spawnedActors++;

      const spireCount = 6;
      let leadSpire = null;
      for (let s = 0; s < spireCount; s++) {
        const f = (s + 1) / spireCount;
        const lateral = (s % 2 === 0 ? 1 : -1) * 0.18 * (1 - f * 0.5);
        const sx = lerp(origin.x, target.x, f) - this._dirVec.z * lateral;
        const sz = lerp(origin.z, target.z, f) + this._dirVec.x * lateral;
        const spire = this._acquireActor(
          this._sharedSpikeGeo,
          s % 2 === 0 ? spec.coreHex : spec.outerHex,
          0.62,
          'spike_erupt',
          false,
          chantTime * 0.35 + f * flightTime
        );
        spire.startPos.set(sx, lerp(origin.y, target.y, f), sz);
        spire.mesh.position.copy(spire.startPos);
        spire.mesh.rotation.y = yaw + lateral;
        spire.startScale = 0.18;
        spire.endScale = 0.95 + f * 0.58;
        leadSpire = spire;
        spawnedActors++;
      }

      this.pointLightRig.acquire({
        colorHex: lightCal.flightColorHex,
        peakIntensity: lightCal.flightIntensity,
        distance: lightCal.distanceM,
        duration: impactAt + 0.35,
        autoDecay: true,
        followActor: leadSpire,
        followLiftY: 0.75,
        priority: 2,
      });

      const mist = this._acquireActor(this._isekaiVoxelGeos.steamPuff, 0xe0f7ff, 0.66, 'parabolic_rise', false, impactAt);
      mist.startPos.set(target.x, target.y + 0.32, target.z);
      mist.endPos.set(target.x, target.y + 1.25, target.z);
      mist.startScale = 0.75;
      mist.endScale = 1.95;
      mist.spinY = -1.6;
      spawnedActors++;

      for (let i = 0; i < 16; i++) {
        const ang = (i / 16) * Math.PI * 2;
        const spd = 2.4 + (i % 4) * 0.95;
        this._spawnVoxelParticle({
          delay: impactAt,
          px: target.x,
          py: target.y + 0.48,
          pz: target.z,
          vx: Math.cos(ang) * spd,
          vy: 2.8 + (i % 3) * 0.75,
          vz: Math.sin(ang) * spd,
          gravity: -12.0,
          floorY: target.y + 0.03,
          bounce: 0.46,
          life: 0.68,
          scale0: 1.08,
          scale1: 0.12,
          colorHex: i % 2 === 0 ? 0xffffff : 0x7dd3fc,
        });
        spawnedParticles++;
      }

      const rimeDecal = this._acquireActor(
        sg.frostRimeGroundCluster,
        spec.decalHex,
        decalLife,
        'frost_rime_decal',
        false,
        impactAt
      );
      rimeDecal.startPos.set(target.x, target.y + 0.015, target.z);
      rimeDecal.mesh.position.copy(rimeDecal.startPos);
      rimeDecal.startScale = 1.48;
      rimeDecal.endScale = 1.62;
      spawnedActors++;
    } else if (schoolId === 'storm_lightning') {
      const stormCoil = this._acquireActor(this._isekaiVoxelGeos.incenseWardFrame, spec.chantHex, chantTime + 0.16, 'hexagram_spin');
      stormCoil.startPos.set(origin.x, origin.y + 0.04, origin.z);
      stormCoil.mesh.position.copy(stormCoil.startPos);
      stormCoil.startScale = 0.35;
      stormCoil.endScale = 1.25;
      stormCoil.spinY = 7.5;
      spawnedActors++;

      const boltSpan = Math.max(1.2, origin.distanceTo(target));
      const coreBolt = this._acquireActor(
        sg.lightningZigZagCore,
        spec.coreHex,
        0.38,
        'lightning_zigzag_arc',
        false,
        chantTime * 0.35
      );
      coreBolt.startPos.set(origin.x, origin.y + 1.15, origin.z);
      coreBolt.endPos.set(target.x, target.y + 0.85, target.z);
      coreBolt.mesh.position.copy(coreBolt.startPos);
      coreBolt.mesh.lookAt(coreBolt.endPos);
      coreBolt.mesh.scale.set(1.0, 1.0, boltSpan);
      coreBolt.startScale = 1.15;
      coreBolt.endScale = 0.35;
      spawnedActors++;

      const afterBolt = this._acquireActor(
        sg.lightningZigZagCore,
        spec.outerHex,
        0.46,
        'lightning_zigzag_arc',
        false,
        chantTime * 0.35 + 0.03
      );
      afterBolt.startPos.copy(coreBolt.startPos);
      afterBolt.endPos.copy(coreBolt.endPos);
      afterBolt.mesh.position.copy(afterBolt.startPos);
      afterBolt.mesh.lookAt(afterBolt.endPos);
      afterBolt.mesh.scale.set(1.45, 1.45, boltSpan);
      afterBolt.startScale = 1.45;
      afterBolt.endScale = 0.45;
      spawnedActors++;

      this.pointLightRig.pulse(
        { x: target.x, y: target.y + 1.05, z: target.z },
        {
          colorHex: lightCal.impactColorHex,
          peakIntensity: lightCal.impactIntensity,
          distance: lightCal.distanceM,
          duration: 0.48,
          flickerAmp: 0.24,
          priority: 3,
        }
      );

      for (let i = 0; i < 16; i++) {
        const ang = (i / 16) * Math.PI * 2;
        const spd = 3.6 + (i % 5) * 1.25;
        this._spawnVoxelParticle({
          delay: chantTime * 0.35 + 0.04,
          px: target.x,
          py: target.y + 0.55,
          pz: target.z,
          vx: Math.cos(ang) * spd,
          vy: 2.6 + (i % 4) * 0.85,
          vz: Math.sin(ang) * spd,
          gravity: -14.0,
          floorY: target.y + 0.03,
          bounce: 0.62,
          life: 0.48,
          scale0: 1.05,
          scale1: 0.08,
          colorHex: i % 2 === 0 ? 0xffffff : 0x48cae4,
        });
        spawnedParticles++;
      }

      const scarDecal = this._acquireActor(
        sg.lightningVitrifiedScar,
        0x38bdf8,
        decalLife,
        'vitrified_scar_decal',
        false,
        chantTime * 0.35 + 0.05
      );
      scarDecal.startPos.set(target.x, target.y + 0.015, target.z);
      scarDecal.mesh.position.copy(scarDecal.startPos);
      scarDecal.startScale = 1.45;
      scarDecal.endScale = 1.52;
      spawnedActors++;
    } else if (schoolId === 'arcane_astral') {
      const polyRing = this._acquireActor(sg.arcanePolyhedralRing, spec.chantHex, chantTime + 0.28, 'polyhedral_ring_float');
      polyRing.startPos.set(origin.x, origin.y + 1.05, origin.z);
      polyRing.mesh.position.copy(polyRing.startPos);
      polyRing.startScale = 0.45;
      polyRing.endScale = 1.18;
      polyRing.spinY = 4.6;
      spawnedActors++;

      let leadDart = null;
      for (let d = 0; d < 3; d++) {
        const dart = this._acquireActor(
          this._isekaiVoxelGeos.gourmetStar,
          d % 2 === 0 ? spec.coreHex : spec.chantHex,
          flightTime,
          'helical_arcane_dart',
          false,
          chantTime * 0.4 + d * 0.04
        );
        dart.startPos.set(origin.x, origin.y + 1.18, origin.z);
        dart.endPos.set(target.x, target.y + 0.88, target.z);
        dart.arcHeight = 0.55 + d * 0.25;
        dart.baseYaw = (d / 3) * Math.PI * 2;
        dart.startScale = 0.62;
        dart.endScale = 0.72;
        dart.spinY = 8.5;
        leadDart = dart;
        spawnedActors++;
      }

      this.pointLightRig.acquire({
        colorHex: lightCal.flightColorHex,
        peakIntensity: lightCal.flightIntensity,
        distance: lightCal.distanceM,
        duration: impactAt + 0.32,
        autoDecay: true,
        followActor: leadDart,
        followLiftY: 0.2,
        priority: 2,
      });

      for (let i = 0; i < 16; i++) {
        const ang = (i / 16) * Math.PI * 2;
        this._spawnVoxelParticle({
          delay: impactAt,
          px: target.x,
          py: target.y + 0.85,
          pz: target.z,
          vx: Math.cos(ang) * (2.2 + (i % 4) * 0.8),
          vy: 1.8 + (i % 3) * 0.65,
          vz: Math.sin(ang) * (2.2 + (i % 4) * 0.8),
          gravity: -3.5,
          life: 0.62,
          scale0: 1.05,
          scale1: 0.08,
          colorHex: i % 3 === 0 ? 0x38bdf8 : i % 2 === 0 ? 0xf5d0fe : 0xa855f7,
        });
        spawnedParticles++;
      }

      const starDecal = this._acquireActor(
        sg.arcaneStarResidue,
        spec.decalHex,
        decalLife,
        'frost_rime_decal',
        false,
        impactAt
      );
      starDecal.startPos.set(target.x, target.y + 0.02, target.z);
      starDecal.mesh.position.copy(starDecal.startPos);
      starDecal.startScale = 1.38;
      starDecal.endScale = 1.48;
      starDecal.spinY = 0.45;
      spawnedActors++;
    } else if (schoolId === 'radiant_holy') {
      const halo = this._acquireActor(this._isekaiVoxelGeos.hexagramArray, spec.chantHex, chantTime + 0.24, 'hexagram_spin');
      halo.startPos.set(origin.x, origin.y + 0.04, origin.z);
      halo.mesh.position.copy(halo.startPos);
      halo.startScale = 0.4;
      halo.endScale = 1.35;
      halo.spinY = 3.0;
      spawnedActors++;

      const outerPillar = this._acquireActor(
        sg.radiantSteppedPillar,
        spec.outerHex,
        0.72,
        'holy_pillar_descend',
        false,
        chantTime * 0.4
      );
      outerPillar.startPos.set(target.x, target.y, target.z);
      outerPillar.mesh.position.copy(outerPillar.startPos);
      outerPillar.startScale = 1.35;
      outerPillar.endScale = 0.55;
      spawnedActors++;

      for (let f = 0; f < 5; f++) {
        const feather = this._acquireActor(
          sg.radiantLightFeather,
          f % 2 === 0 ? spec.coreHex : spec.outerHex,
          0.92,
          'feather_spiral_float',
          false,
          chantTime * 0.45 + f * 0.04
        );
        const ang = (f / 5) * Math.PI * 2;
        feather.startPos.set(target.x + Math.cos(ang) * 0.95, target.y + 2.2, target.z + Math.sin(ang) * 0.95);
        feather.endPos.set(target.x + Math.cos(ang + 1.8) * 0.55, target.y + 0.35, target.z + Math.sin(ang + 1.8) * 0.55);
        feather.startScale = 1.15;
        feather.endScale = 0.85;
        feather.spinY = 3.4;
        spawnedActors++;
      }

      this.pointLightRig.pulse(
        { x: target.x, y: target.y + 1.45, z: target.z },
        {
          colorHex: lightCal.impactColorHex,
          peakIntensity: lightCal.impactIntensity,
          distance: lightCal.distanceM,
          duration: 0.68,
          priority: 2,
        }
      );

      for (let i = 0; i < 14; i++) {
        const ang = (i / 14) * Math.PI * 2;
        this._spawnVoxelParticle({
          delay: chantTime * 0.45,
          px: target.x + Math.cos(ang) * 0.65,
          py: target.y + 0.25,
          pz: target.z + Math.sin(ang) * 0.65,
          vx: -Math.sin(ang) * 1.1,
          vy: 2.2 + (i % 4) * 0.5,
          vz: Math.cos(ang) * 1.1,
          gravity: 0.4,
          life: 0.72,
          scale0: 1.0,
          scale1: 0.12,
          colorHex: i % 2 === 0 ? 0xfffbeb : 0xfbbf24,
        });
        spawnedParticles++;
      }

      const crossSeal = this._acquireActor(
        sg.radiantGoldenCrossSeal,
        spec.decalHex,
        decalLife,
        'golden_cross_seal',
        false,
        chantTime * 0.45
      );
      crossSeal.startPos.set(target.x, target.y + 0.02, target.z);
      crossSeal.mesh.position.copy(crossSeal.startPos);
      crossSeal.startScale = 1.52;
      crossSeal.endScale = 1.62;
      spawnedActors++;
    } else if (schoolId === 'nature_sylvan') {
      const leafRing = this._acquireActor(this._sharedRingGeo, spec.chantHex, chantTime + 0.2, 'ring_expand');
      leafRing.startPos.set(origin.x, origin.y + 0.04, origin.z);
      leafRing.mesh.position.copy(leafRing.startPos);
      leafRing.startScale = 0.35;
      leafRing.endScale = 1.45;
      spawnedActors++;

      for (let v = 0; v < 4; v++) {
        const f = (v + 1) / 4;
        const vine = this._acquireActor(
          sg.natureCoilingThornVine,
          v % 2 === 0 ? spec.outerHex : spec.chantHex,
          0.76,
          'vine_coil_erupt',
          false,
          chantTime * 0.35 + f * flightTime * 0.85
        );
        const ang = (v / 4) * Math.PI * 2;
        const vx = v < 2 ? lerp(origin.x, target.x, f) : target.x + Math.cos(ang) * 0.58;
        const vz = v < 2 ? lerp(origin.z, target.z, f) : target.z + Math.sin(ang) * 0.58;
        vine.startPos.set(vx, target.y, vz);
        vine.mesh.position.copy(vine.startPos);
        vine.startScale = 0.25;
        vine.endScale = 1.45;
        vine.spinY = 3.2;
        spawnedActors++;
      }

      const petalPalette = [0xfda4af, 0xfef08a, 0x6ee7b7, 0xf9a8d4];
      for (let p = 0; p < 5; p++) {
        const petal = this._acquireActor(
          sg.natureFlowerPetal,
          petalPalette[p % petalPalette.length],
          0.88,
          'feather_spiral_float',
          false,
          impactAt + p * 0.03
        );
        const ang = (p / 5) * Math.PI * 2;
        petal.startPos.set(target.x + Math.cos(ang) * 0.25, target.y + 1.05, target.z + Math.sin(ang) * 0.25);
        petal.endPos.set(target.x + Math.cos(ang + 1.4) * 1.15, target.y + 0.18, target.z + Math.sin(ang + 1.4) * 1.15);
        petal.startScale = 1.15;
        petal.endScale = 0.82;
        petal.spinY = 4.5;
        spawnedActors++;
      }

      this.pointLightRig.pulse(
        { x: target.x, y: target.y + 0.95, z: target.z },
        {
          colorHex: lightCal.impactColorHex,
          peakIntensity: lightCal.impactIntensity,
          distance: lightCal.distanceM,
          duration: 0.62,
          priority: 2,
        }
      );

      for (let i = 0; i < 16; i++) {
        const ang = (i / 16) * Math.PI * 2;
        this._spawnVoxelParticle({
          delay: impactAt,
          px: target.x,
          py: target.y + 0.65,
          pz: target.z,
          vx: Math.cos(ang) * (1.8 + (i % 3) * 0.65),
          vy: 2.1 + (i % 4) * 0.45,
          vz: Math.sin(ang) * (1.8 + (i % 3) * 0.65),
          gravity: -3.2,
          floorY: target.y + 0.03,
          bounce: 0.25,
          life: 0.78,
          scale0: 0.95,
          scale1: 0.15,
          colorHex: petalPalette[i % petalPalette.length],
        });
        spawnedParticles++;
      }

      const mossDecal = this._acquireActor(
        sg.natureMossRootPatch,
        spec.decalHex,
        decalLife,
        'frost_rime_decal',
        false,
        impactAt
      );
      mossDecal.startPos.set(target.x, target.y + 0.015, target.z);
      mossDecal.mesh.position.copy(mossDecal.startPos);
      mossDecal.startScale = 1.42;
      mossDecal.endScale = 1.55;
      spawnedActors++;
    } else if (schoolId === 'shadow_necrotic') {
      const hex = this._acquireActor(this._isekaiVoxelGeos.hexagramArray, spec.chantHex, chantTime + 0.22, 'hexagram_spin');
      hex.startPos.set(origin.x, origin.y + 0.04, origin.z);
      hex.mesh.position.copy(hex.startPos);
      hex.startScale = 0.38;
      hex.endScale = 1.32;
      hex.spinY = -4.2;
      spawnedActors++;

      const vortex = this._acquireActor(
        sg.shadowSoulVortexRing,
        spec.chantHex,
        flightTime + 0.32,
        'necrotic_vortex_spin',
        false,
        chantTime * 0.35
      );
      vortex.startPos.set(origin.x, origin.y + 0.35, origin.z);
      vortex.endPos.set(target.x, target.y + 0.15, target.z);
      vortex.startScale = 0.55;
      vortex.endScale = 1.45;
      vortex.spinY = -6.8;
      spawnedActors++;

      this.pointLightRig.acquire({
        colorHex: lightCal.flightColorHex,
        peakIntensity: lightCal.flightIntensity,
        distance: lightCal.distanceM,
        duration: impactAt + 0.42,
        autoDecay: true,
        followActor: vortex,
        followLiftY: 0.65,
        priority: 2,
      });

      for (let b = 0; b < 5; b++) {
        const ang = (b / 5) * Math.PI * 2;
        const rad = b === 0 ? 0.0 : 0.62;
        const bone = this._acquireActor(
          sg.shadowBoneSpike,
          b % 2 === 0 ? 0xe2e8f0 : 0xc4b5fd,
          0.74,
          'bone_spike_erupt',
          false,
          impactAt + b * 0.025
        );
        bone.startPos.set(target.x + Math.cos(ang) * rad, target.y, target.z + Math.sin(ang) * rad);
        bone.mesh.position.copy(bone.startPos);
        bone.mesh.rotation.y = ang;
        bone.startScale = 0.18;
        bone.endScale = b === 0 ? 1.42 : 1.08;
        spawnedActors++;
      }

      for (let i = 0; i < 16; i++) {
        const ang = (i / 16) * Math.PI * 2;
        this._spawnVoxelParticle({
          delay: impactAt,
          px: target.x + Math.cos(ang) * 0.45,
          py: target.y + 0.45,
          pz: target.z + Math.sin(ang) * 0.45,
          vx: Math.cos(ang) * 2.2 - Math.sin(ang) * 1.8,
          vy: 2.4 + (i % 3) * 0.6,
          vz: Math.sin(ang) * 2.2 + Math.cos(ang) * 1.8,
          gravity: -4.2,
          life: 0.68,
          scale0: 1.1,
          scale1: 0.08,
          colorHex: i % 2 === 0 ? 0xa855f7 : 0x22d3ee,
        });
        spawnedParticles++;
      }

      const ashDecal = this._acquireActor(
        sg.shadowNecroticAshPatch,
        spec.decalHex,
        decalLife,
        'ground_ember_pulse',
        false,
        impactAt
      );
      ashDecal.startPos.set(target.x, target.y + 0.015, target.z);
      ashDecal.mesh.position.copy(ashDecal.startPos);
      ashDecal.startScale = 1.48;
      ashDecal.endScale = 1.56;
      spawnedActors++;
    } else {
      if (isRangedArrow) {
        for (let r = 0; r < 2; r++) {
          const frac = r === 0 ? 0.12 : 0.55;
          const shock = this._acquireActor(
            sg.martialWindShockRing,
            0xf8fafc,
            0.34,
            'wind_shock_ring',
            false,
            chantTime * 0.25 + frac * flightTime
          );
          shock.startPos.set(
            lerp(origin.x, target.x, frac),
            lerp(origin.y + 1.15, target.y + 0.88, frac),
            lerp(origin.z, target.z, frac)
          );
          shock.mesh.position.copy(shock.startPos);
          shock.mesh.lookAt(target.x, target.y + 0.88, target.z);
          shock.mesh.rotateX(Math.PI * 0.5);
          shock.startScale = 0.24;
          shock.endScale = 1.18;
          spawnedActors++;
        }

        const arrowTotalLife = flightTime + decalLife;
        const arrowActor = this._acquireActor(
          sg.martialWoodenVoxelArrow,
          0xd6a87c,
          arrowTotalLife,
          'wooden_arrow_flight_dwell',
          false,
          chantTime * 0.25
        );
        arrowActor.startPos.set(origin.x, origin.y + 1.18, origin.z);
        arrowActor.endPos.set(target.x, target.y + 0.82, target.z);
        arrowActor.arcHeight = Math.min(1.1, 0.16 + flatDist * 0.08);
        arrowActor.flightRatio = flightTime / arrowTotalLife;
        arrowActor.baseYaw = yaw;
        arrowActor.startScale = 1.15;
        arrowActor.endScale = 1.15;
        spawnedActors++;

        this.pointLightRig.pulse(
          { x: target.x, y: target.y + 0.9, z: target.z },
          {
            colorHex: lightCal.flightColorHex,
            peakIntensity: lightCal.flightIntensity,
            distance: lightCal.distanceM,
            duration: 0.36,
            priority: 1,
          }
        );

        for (let i = 0; i < 12; i++) {
          const ang = (i / 12) * Math.PI * 2;
          this._spawnVoxelParticle({
            delay: chantTime * 0.25 + flightTime,
            px: target.x,
            py: target.y + 0.82,
            pz: target.z,
            vx: Math.cos(ang) * 2.4,
            vy: 1.6 + (i % 3) * 0.5,
            vz: Math.sin(ang) * 2.4,
            gravity: -11.0,
            floorY: target.y + 0.03,
            bounce: 0.45,
            life: 0.46,
            scale0: 0.85,
            scale1: 0.08,
            colorHex: i % 2 === 0 ? 0xffffff : 0xd6a87c,
          });
          spawnedParticles++;
        }
      } else {
        const stanceRing = this._acquireActor(this._sharedRingGeo, spec.chantHex, 0.32, 'ring_expand');
        stanceRing.startPos.set(origin.x, origin.y + 0.05, origin.z);
        stanceRing.mesh.position.copy(stanceRing.startPos);
        stanceRing.startScale = 0.35;
        stanceRing.endScale = 1.55;
        spawnedActors++;

        const qiPalette = [0xfffbeb, 0xfbbf24, 0x38bdf8];
        for (let layer = 0; layer < 3; layer++) {
          const qi = this._acquireActor(
            sg.martialLayeredCrescentQi,
            qiPalette[layer],
            flightTime + 0.16,
            'crescent_qi_surge',
            false,
            chantTime * 0.25 + layer * 0.035
          );
          qi.startPos.set(origin.x, origin.y + 0.98 + (layer - 1) * 0.06, origin.z);
          qi.endPos.set(target.x, target.y + 0.88 + (layer - 1) * 0.05, target.z);
          qi.baseYaw = yaw;
          qi.startScale = 0.95 + layer * 0.16;
          qi.endScale = 1.45 + layer * 0.22;
          spawnedActors++;
        }

        this.pointLightRig.pulse(
          { x: target.x, y: target.y + 0.85, z: target.z },
          {
            colorHex: lightCal.impactColorHex,
            peakIntensity: lightCal.impactIntensity,
            distance: lightCal.distanceM,
            duration: 0.44,
            priority: 2,
          }
        );

        for (let i = 0; i < 18; i++) {
          const ang = yaw + ((i / 18) - 0.5) * 2.2;
          const spd = 2.8 + (i % 5) * 1.1;
          this._spawnVoxelParticle({
            delay: chantTime * 0.25 + flightTime * 0.85,
            px: target.x,
            py: target.y + 0.18,
            pz: target.z,
            vx: Math.sin(ang) * spd,
            vy: 3.1 + (i % 4) * 0.75,
            vz: Math.cos(ang) * spd,
            gravity: -14.8,
            floorY: target.y + 0.04,
            bounce: 0.52,
            life: 0.72,
            scale0: 1.25,
            scale1: 0.16,
            colorHex: i % 4 === 0 ? 0xfbbf24 : i % 2 === 0 ? 0x78716c : 0x57534e,
          });
          spawnedParticles++;
        }

        const furrow = this._acquireActor(
          sg.martialCleaveFurrowPatch,
          spec.decalHex,
          decalLife,
          'frost_rime_decal',
          false,
          chantTime * 0.25 + flightTime
        );
        furrow.startPos.set(target.x, target.y + 0.015, target.z);
        furrow.mesh.position.copy(furrow.startPos);
        furrow.mesh.rotation.y = yaw;
        furrow.startScale = 1.38;
        furrow.endScale = 1.44;
        spawnedActors++;
      }
    }

    const totalDuration = impactAt + decalLife;
    const seq = {
      sequenceId: `vfx_school_${++this._seqCounter}`,
      schoolId,
      nameZh: spec.nameZh,
      variant: isRangedArrow ? 'ranged_arrow' : 'standard',
      age: 0,
      duration: totalDuration,
      spawnedActors,
      spawnedParticles,
    };
    this._activeSequences.push(seq);
    return {
      ok: true,
      ...seq,
    };
  }

  spawnFourStageSchoolSpellVFX(schoolOrAlias, originInput, targetInput, options = {}) {
    return this.triggerSchoolFourStageVFX(schoolOrAlias, originInput, targetInput, options);
  }

  _emitPatternVFX(pattern, origin, target, cfg) {
    const primaryHex = cfg.primaryHex ?? 0xd96528;
    const secondaryHex = cfg.secondaryHex ?? 0x454545;
    const emissiveHex = cfg.emissiveHex ?? 0xffb347;
    const duration = cfg.durationSec ?? 0.85;
    const count = clamp(cfg.particleCount ?? 28, 8, 64);

    this._dirVec.subVectors(target, origin);
    this._dirVec.y = 0;
    const flatDist = this._dirVec.length();
    if (flatDist > 0.001) {
      this._dirVec.divideScalar(flatDist);
    } else {
      this._dirVec.set(0, 0, 1);
    }
    const yaw = Math.atan2(this._dirVec.x, this._dirVec.z);

    this.pointLightRig.pulse(
      flatDist > 0.4 ? target : origin,
      {
        colorHex: emissiveHex,
        peakIntensity: 18,
        distance: 11.2,
        liftY: 0.85,
        duration: clamp(duration * 0.65, 0.25, 0.85),
        priority: 1,
      }
    );

    let spawnedActors = 0;
    let spawnedParticles = 0;

    switch (pattern) {
      case COMBAT_VFX_PATTERN_KINDS.CHAIN_ARC_SWEEP:
      case COMBAT_VFX_PATTERN_KINDS.CRESCENT_CLEAVE_WAVE:
      case COMBAT_VFX_PATTERN_KINDS.GUILLOTINE_BELL_REAP: {
        const arc = this._acquireActor(this._sharedArcGeo, emissiveHex, duration * 0.72, 'arc_sweep');
        arc.startPos.set(origin.x, origin.y + 1.05, origin.z);
        arc.mesh.position.copy(arc.startPos);
        arc.mesh.rotation.y = yaw;
        arc.startScale = 0.85;
        arc.endScale = clamp(cfg.rangeM || 4.2, 2.5, 5.5);
        arc.spinY = pattern === COMBAT_VFX_PATTERN_KINDS.GUILLOTINE_BELL_REAP ? 4.4 : 2.8;
        spawnedActors++;

        const ring = this._acquireActor(this._sharedRingGeo, primaryHex, duration * 0.9, 'ring_expand');
        ring.startPos.set(origin.x, origin.y + 0.08, origin.z);
        ring.mesh.position.copy(ring.startPos);
        ring.startScale = 0.5;
        ring.endScale = clamp(cfg.rangeM || 4.2, 2.4, 5.6);
        spawnedActors++;

        for (let i = 0; i < count; i++) {
          const a = yaw + ((i / count) - 0.5) * Math.PI * 1.35;
          const spd = 2.8 + (i % 5) * 0.85;
          this._spawnParticle({
            px: origin.x + Math.sin(a) * 1.1,
            py: origin.y + 0.9 + (i % 3) * 0.18,
            pz: origin.z + Math.cos(a) * 1.1,
            vx: Math.sin(a) * spd,
            vy: 1.4 + (i % 4) * 0.45,
            vz: Math.cos(a) * spd,
            gravity: -4.2,
            life: duration * (0.55 + (i % 4) * 0.12),
            scale0: 1.15,
            scale1: 0.08,
            colorHex: i % 3 === 0 ? emissiveHex : primaryHex,
          });
          spawnedParticles++;
        }
        break;
      }

      case COMBAT_VFX_PATTERN_KINDS.RADIAL_QUAKE_SLAM:
      case COMBAT_VFX_PATTERN_KINDS.GLACIAL_FAULT_SHATTER: {
        const impactCenter = flatDist > 0.6 && pattern === COMBAT_VFX_PATTERN_KINDS.GLACIAL_FAULT_SHATTER
          ? target
          : origin;
        const ring = this._acquireActor(this._sharedRingGeo, emissiveHex, duration * 0.95, 'ring_expand');
        ring.startPos.set(impactCenter.x, impactCenter.y + 0.08, impactCenter.z);
        ring.mesh.position.copy(ring.startPos);
        ring.startScale = 0.45;
        ring.endScale = clamp(cfg.rangeM || 5.4, 3.2, 6.8);
        spawnedActors++;

        const spikeCount = pattern === COMBAT_VFX_PATTERN_KINDS.GLACIAL_FAULT_SHATTER ? 5 : 3;
        for (let s = 0; s < spikeCount; s++) {
          const sp = this._acquireActor(this._sharedSpikeGeo, s % 2 === 0 ? primaryHex : emissiveHex, duration * 0.92, 'spike_erupt');
          const distStep = 1.2 + s * 1.05;
          const lateral = ((s % 2 === 0 ? 1 : -1) * (s * 0.18));
          const sx = origin.x + this._dirVec.x * distStep - this._dirVec.z * lateral;
          const sz = origin.z + this._dirVec.z * distStep + this._dirVec.x * lateral;
          sp.startPos.set(sx, origin.y, sz);
          sp.mesh.position.copy(sp.startPos);
          sp.startScale = 0.25;
          sp.endScale = 1.15 + (s % 3) * 0.25;
          spawnedActors++;
        }

        for (let i = 0; i < count; i++) {
          const ang = (i / count) * Math.PI * 2;
          const spd = 2.4 + (i % 6) * 0.75;
          this._spawnParticle({
            px: impactCenter.x + Math.cos(ang) * 0.5,
            py: impactCenter.y + 0.25,
            pz: impactCenter.z + Math.sin(ang) * 0.5,
            vx: Math.cos(ang) * spd,
            vy: 3.2 + (i % 5) * 0.65,
            vz: Math.sin(ang) * spd,
            gravity: -9.2,
            life: duration * 0.85,
            scale0: 1.35,
            scale1: 0.15,
            colorHex: i % 3 === 0 ? emissiveHex : i % 2 === 0 ? primaryHex : secondaryHex,
          });
          spawnedParticles++;
        }
        break;
      }

      case COMBAT_VFX_PATTERN_KINDS.PARABOLIC_KEG_BLAST: {
        const keg = this._acquireActor(this._sharedKegGeo, secondaryHex, duration * 0.52, 'parabolic_lob');
        keg.startPos.set(origin.x, origin.y + 1.35, origin.z);
        keg.endPos.set(target.x, target.y + 0.25, target.z);
        keg.mesh.position.copy(keg.startPos);
        keg.startScale = 1.0;
        keg.endScale = 1.05;
        keg.spinY = 8.5;
        spawnedActors++;

        const blastRing = this._acquireActor(this._sharedRingGeo, emissiveHex, duration, 'ring_expand');
        blastRing.startPos.set(target.x, target.y + 0.10, target.z);
        blastRing.mesh.position.copy(blastRing.startPos);
        blastRing.startScale = 0.25;
        blastRing.endScale = cfg.blastRadiusM || 4.0;
        spawnedActors++;

        for (let i = 0; i < count; i++) {
          const ang = (i / count) * Math.PI * 2;
          const elev = 0.35 + (i % 5) * 0.22;
          const spd = 3.2 + (i % 6) * 0.85;
          this._spawnParticle({
            px: target.x,
            py: target.y + 0.35,
            pz: target.z,
            vx: Math.cos(ang) * spd * Math.cos(elev),
            vy: 3.8 + Math.sin(elev) * spd,
            vz: Math.sin(ang) * spd * Math.cos(elev),
            gravity: i % 3 === 0 ? -1.2 : -8.8,
            life: duration * 0.92,
            scale0: i % 3 === 0 ? 1.8 : 1.15,
            scale1: 0.12,
            colorHex: i % 3 === 0 ? secondaryHex : i % 2 === 0 ? emissiveHex : primaryHex,
          });
          spawnedParticles++;
        }
        break;
      }

      case COMBAT_VFX_PATTERN_KINDS.SOUL_SIPHON_BEAM:
      case COMBAT_VFX_PATTERN_KINDS.HARPOON_TETHER_PULL:
      case COMBAT_VFX_PATTERN_KINDS.PROJECTILE_STREAK_BURST: {
        const beamLen = Math.max(1.2, origin.distanceTo(target));
        const beam = this._acquireActor(this._sharedBeamGeo, emissiveHex, duration * 0.82, 'tether_beam');
        beam.startPos.set(
          (origin.x + target.x) * 0.5,
          (origin.y + target.y) * 0.5 + 1.05,
          (origin.z + target.z) * 0.5
        );
        beam.mesh.position.copy(beam.startPos);
        beam.mesh.lookAt(target.x, target.y + 1.05, target.z);
        beam.mesh.scale.set(1.0, 1.0, beamLen);
        beam.startScale = 1.15;
        beam.endScale = 0.25;
        spawnedActors++;

        const siphonInward = pattern === COMBAT_VFX_PATTERN_KINDS.SOUL_SIPHON_BEAM;
        for (let i = 0; i < count; i++) {
          const t = i / count;
          const px = lerp(origin.x, target.x, t);
          const py = lerp(origin.y, target.y, t) + 1.05 + Math.sin(t * Math.PI * 4) * 0.22;
          const pz = lerp(origin.z, target.z, t);
          const flowSign = siphonInward ? -1 : 1;
          this._spawnParticle({
            px,
            py,
            pz,
            vx: this._dirVec.x * flowSign * 3.4 + (Math.cos(i * 2.1) * 0.65),
            vy: 0.45 + Math.sin(i * 1.7) * 0.5,
            vz: this._dirVec.z * flowSign * 3.4 + (Math.sin(i * 2.1) * 0.65),
            gravity: 0,
            life: duration * 0.78,
            scale0: 0.95,
            scale1: 0.08,
            colorHex: i % 2 === 0 ? emissiveHex : primaryHex,
          });
          spawnedParticles++;
        }
        break;
      }

      case COMBAT_VFX_PATTERN_KINDS.GRAPESHOT_CONE_VOLLEY: {
        const muzzleRing = this._acquireActor(this._sharedRingGeo, emissiveHex, duration * 0.45, 'ring_expand');
        muzzleRing.startPos.set(
          origin.x + this._dirVec.x * 0.85,
          origin.y + 1.0,
          origin.z + this._dirVec.z * 0.85
        );
        muzzleRing.mesh.position.copy(muzzleRing.startPos);
        muzzleRing.startScale = 0.2;
        muzzleRing.endScale = 1.85;
        spawnedActors++;

        const halfConeRad = ((cfg.arcDeg || 55) * 0.5 * Math.PI) / 180;
        for (let i = 0; i < count; i++) {
          const isSmoke = i >= count * 0.62;
          const spread = ((i / count) - 0.5) * 2.0 * halfConeRad;
          const shotAng = yaw + spread;
          const spd = isSmoke ? 2.2 + (i % 4) * 0.6 : 11.5 + (i % 5) * 1.8;
          this._spawnParticle({
            px: origin.x + this._dirVec.x * 0.8,
            py: origin.y + 0.95 + ((i % 3) - 1) * 0.12,
            pz: origin.z + this._dirVec.z * 0.8,
            vx: Math.sin(shotAng) * spd,
            vy: isSmoke ? 1.1 + (i % 3) * 0.35 : ((i % 5) - 2) * 0.35,
            vz: Math.cos(shotAng) * spd,
            gravity: isSmoke ? 0.8 : -2.2,
            drag: isSmoke ? 0.90 : 0.98,
            life: isSmoke ? duration * 0.95 : duration * 0.58,
            scale0: isSmoke ? 1.75 : 0.85,
            scale1: isSmoke ? 2.4 : 0.15,
            colorHex: isSmoke ? secondaryHex : i % 2 === 0 ? emissiveHex : primaryHex,
          });
          spawnedParticles++;
        }
        break;
      }

      case COMBAT_VFX_PATTERN_KINDS.CRYSTAL_AEGIS_MATRIX:
      case COMBAT_VFX_PATTERN_KINDS.WEIGHTED_NET_SNARE: {
        const isNet = pattern === COMBAT_VFX_PATTERN_KINDS.WEIGHTED_NET_SNARE;
        const center = isNet ? target : origin;
        const aegis = this._acquireActor(
          this._sharedCrystalShieldGeo,
          isNet ? primaryHex : emissiveHex,
          duration,
          'crystal_shield_orbit',
          isNet
        );
        aegis.startPos.set(center.x, center.y + 0.95, center.z);
        aegis.mesh.position.copy(aegis.startPos);
        aegis.startScale = isNet ? 1.9 : 0.65;
        aegis.endScale = isNet ? 1.05 : 1.45;
        aegis.spinY = isNet ? -1.8 : 2.6;
        spawnedActors++;

        const baseRing = this._acquireActor(this._sharedRingGeo, primaryHex, duration * 0.95, 'ring_expand');
        baseRing.startPos.set(center.x, center.y + 0.08, center.z);
        baseRing.mesh.position.copy(baseRing.startPos);
        baseRing.startScale = 0.6;
        baseRing.endScale = 2.4;
        spawnedActors++;

        for (let i = 0; i < count; i++) {
          const ang = (i / count) * Math.PI * 2;
          const r = 1.25;
          this._spawnParticle({
            px: center.x + Math.cos(ang) * r,
            py: center.y + 0.35 + (i % 5) * 0.32,
            pz: center.z + Math.sin(ang) * r,
            vx: -Math.sin(ang) * 1.6,
            vy: isNet ? -1.2 : 0.85,
            vz: Math.cos(ang) * 1.6,
            gravity: isNet ? -3.5 : 0.2,
            life: duration * 0.88,
            scale0: 1.05,
            scale1: 0.12,
            colorHex: i % 2 === 0 ? emissiveHex : primaryHex,
          });
          spawnedParticles++;
        }
        break;
      }

      case COMBAT_VFX_PATTERN_KINDS.TRUE_EYE_HEXAGRAM_APPRAISAL: {
        const vg = this._isekaiVoxelGeos;
        const outerHex = this._acquireActor(vg.hexagramArray, primaryHex, duration, 'hexagram_spin');
        outerHex.startPos.set(target.x, target.y + 0.10, target.z);
        outerHex.mesh.position.copy(outerHex.startPos);
        outerHex.startScale = 0.45;
        outerHex.endScale = 1.95;
        outerHex.spinY = 2.8;
        spawnedActors++;

        const innerHex = this._acquireActor(vg.hexagramArray, emissiveHex, duration * 0.95, 'hexagram_rise_spin');
        innerHex.startPos.set(target.x, target.y + 0.42, target.z);
        innerHex.endPos.set(target.x, target.y + 1.35, target.z);
        innerHex.mesh.position.copy(innerHex.startPos);
        innerHex.startScale = 0.35;
        innerHex.endScale = 1.25;
        innerHex.spinY = -4.2;
        spawnedActors++;

        for (let i = 0; i < count; i++) {
          const ang = (i / count) * Math.PI * 2;
          const rad = 0.45 + (i % 4) * 0.35;
          this._spawnVoxelParticle({
            px: target.x + Math.cos(ang) * rad,
            py: target.y + 0.15 + (i % 5) * 0.22,
            pz: target.z + Math.sin(ang) * rad,
            vx: -Math.sin(ang) * 0.9,
            vy: 1.95 + (i % 4) * 0.42,
            vz: Math.cos(ang) * 0.9,
            gravity: 0.35,
            life: duration * 0.88,
            scale0: 1.15,
            scale1: 0.12,
            colorHex: i % 3 === 0 ? secondaryHex : i % 2 === 0 ? emissiveHex : primaryHex,
          });
          spawnedParticles++;
        }
        break;
      }

      case COMBAT_VFX_PATTERN_KINDS.DUNGEON_MESHI_HOTPOT_AROMA_BURST: {
        const vg = this._isekaiVoxelGeos;
        const potPos = target;
        for (let p = 0; p < 4; p++) {
          const puff = this._acquireActor(vg.steamPuff, primaryHex, duration * (0.78 + p * 0.06), 'parabolic_rise');
          const ang = (p / 4) * Math.PI * 2;
          puff.startPos.set(potPos.x + Math.cos(ang) * 0.22, potPos.y + 0.45, potPos.z + Math.sin(ang) * 0.22);
          puff.endPos.set(potPos.x + Math.cos(ang) * 0.85, potPos.y + 2.15 + p * 0.18, potPos.z + Math.sin(ang) * 0.85);
          puff.mesh.position.copy(puff.startPos);
          puff.startScale = 0.45;
          puff.endScale = 1.35;
          puff.spinY = 1.2;
          spawnedActors++;
        }
        for (let s = 0; s < 3; s++) {
          const star = this._acquireActor(vg.gourmetStar, emissiveHex, duration * 0.9, 'parabolic_rise');
          const ang = (s / 3) * Math.PI * 2 + 0.5;
          star.startPos.set(potPos.x + Math.cos(ang) * 0.35, potPos.y + 0.75, potPos.z + Math.sin(ang) * 0.35);
          star.endPos.set(potPos.x + Math.cos(ang) * 1.05, potPos.y + 2.35, potPos.z + Math.sin(ang) * 1.05);
          star.mesh.position.copy(star.startPos);
          star.startScale = 0.55;
          star.endScale = 0.95;
          star.spinY = 4.6;
          spawnedActors++;
        }
        for (let i = 0; i < count; i++) {
          const ang = (i / count) * Math.PI * 2;
          this._spawnVoxelParticle({
            px: potPos.x + Math.cos(ang) * 0.35,
            py: potPos.y + 0.55,
            pz: potPos.z + Math.sin(ang) * 0.35,
            vx: Math.cos(ang) * (0.7 + (i % 3) * 0.35),
            vy: 1.8 + (i % 4) * 0.45,
            vz: Math.sin(ang) * (0.7 + (i % 3) * 0.35),
            gravity: 0.45,
            life: duration * 0.92,
            scale0: 1.2,
            scale1: 0.15,
            colorHex: i % 2 === 0 ? emissiveHex : primaryHex,
          });
          spawnedParticles++;
        }
        break;
      }

      case COMBAT_VFX_PATTERN_KINDS.WORMWOOD_PACIFY_INCENSE_CLOUD: {
        const vg = this._isekaiVoxelGeos;
        const ward = this._acquireActor(vg.incenseWardFrame, primaryHex, duration, 'hexagram_spin');
        ward.startPos.set(target.x, target.y + 0.08, target.z);
        ward.mesh.position.copy(ward.startPos);
        ward.startScale = 0.6;
        ward.endScale = 3.2;
        ward.spinY = 1.1;
        spawnedActors++;

        for (let c = 0; c < 4; c++) {
          const cl = this._acquireActor(vg.steamPuff, c % 2 === 0 ? primaryHex : emissiveHex, duration * 0.92, 'parabolic_rise');
          const ang = (c / 4) * Math.PI * 2;
          cl.startPos.set(target.x + Math.cos(ang) * 0.65, target.y + 0.35, target.z + Math.sin(ang) * 0.65);
          cl.endPos.set(target.x + Math.cos(ang) * 1.65, target.y + 1.45, target.z + Math.sin(ang) * 1.65);
          cl.mesh.position.copy(cl.startPos);
          cl.startScale = 0.65;
          cl.endScale = 1.55;
          cl.spinY = -1.4;
          spawnedActors++;
        }

        for (let i = 0; i < count; i++) {
          const ang = (i / count) * Math.PI * 2;
          const r = 0.5 + (i % 5) * 0.35;
          this._spawnVoxelParticle({
            px: target.x + Math.cos(ang) * r,
            py: target.y + 0.25 + (i % 3) * 0.2,
            pz: target.z + Math.sin(ang) * r,
            vx: Math.cos(ang) * 1.4 - Math.sin(ang) * 1.6,
            vy: 1.1 + (i % 3) * 0.35,
            vz: Math.sin(ang) * 1.4 + Math.cos(ang) * 1.6,
            gravity: 0.15,
            life: duration * 0.9,
            scale0: 1.25,
            scale1: 0.14,
            colorHex: i % 3 === 0 ? emissiveHex : i % 2 === 0 ? primaryHex : secondaryHex,
          });
          spawnedParticles++;
        }
        break;
      }

      case COMBAT_VFX_PATTERN_KINDS.TOBIAS_SILVER_MIRROR_REFLECT_BEAM: {
        const vg = this._isekaiVoxelGeos;
        const shield = this._acquireActor(vg.mirrorShield, primaryHex, duration * 0.92, 'static_pulse');
        shield.startPos.set(
          origin.x + this._dirVec.x * 0.65,
          origin.y + 1.05,
          origin.z + this._dirVec.z * 0.65
        );
        shield.mesh.position.copy(shield.startPos);
        shield.mesh.rotation.y = yaw;
        shield.startScale = 0.95;
        shield.endScale = 1.28;
        spawnedActors++;

        const beamLen = Math.max(1.4, origin.distanceTo(target));
        const beam = this._acquireActor(vg.prismBeam, emissiveHex, duration * 0.85, 'voxel_prism_beam');
        beam.startPos.copy(shield.startPos);
        beam.mesh.position.copy(beam.startPos);
        beam.mesh.lookAt(target.x, target.y + 1.05, target.z);
        beam.mesh.scale.set(1.15, 1.15, beamLen);
        beam.startScale = 1.25;
        beam.endScale = 0.22;
        spawnedActors++;

        for (let i = 0; i < count; i++) {
          const t = i / count;
          this._spawnVoxelParticle({
            px: lerp(shield.startPos.x, target.x, t),
            py: lerp(shield.startPos.y, target.y + 1.05, t),
            pz: lerp(shield.startPos.z, target.z, t),
            vx: this._dirVec.x * 4.5 + Math.cos(i * 2.3) * 0.8,
            vy: Math.sin(i * 1.9) * 0.8,
            vz: this._dirVec.z * 4.5 + Math.sin(i * 2.3) * 0.8,
            gravity: -1.5,
            life: duration * 0.76,
            scale0: 1.0,
            scale1: 0.1,
            colorHex: i % 2 === 0 ? emissiveHex : primaryHex,
          });
          spawnedParticles++;
        }
        break;
      }

      case COMBAT_VFX_PATTERN_KINDS.SLIME_GEL_ELASTIC_SPLASH_NET: {
        const vg = this._isekaiVoxelGeos;
        const net = this._acquireActor(vg.slimeElasticNet, primaryHex, duration, 'slime_net_elastic');
        net.startPos.set(target.x, target.y + 0.04, target.z);
        net.mesh.position.copy(net.startPos);
        net.startScale = 0.65;
        net.endScale = 1.52;
        net.spinY = 0.8;
        spawnedActors++;

        for (let i = 0; i < count; i++) {
          const ang = (i / count) * Math.PI * 2;
          const spd = 2.0 + (i % 5) * 0.65;
          this._spawnVoxelParticle({
            px: target.x + Math.cos(ang) * 0.4,
            py: target.y + 0.55,
            pz: target.z + Math.sin(ang) * 0.4,
            vx: Math.cos(ang) * spd,
            vy: 2.8 + (i % 4) * 0.55,
            vz: Math.sin(ang) * spd,
            gravity: -9.8,
            life: duration * 0.88,
            scale0: 1.45,
            scale1: 0.22,
            colorHex: i % 3 === 0 ? emissiveHex : i % 2 === 0 ? primaryHex : secondaryHex,
          });
          spawnedParticles++;
        }
        break;
      }

      case COMBAT_VFX_PATTERN_KINDS.HOLY_SWORD_DAWNLIGHT_EXCALIBUR_ARC: {
        const vg = this._isekaiVoxelGeos;
        const goldWave = this._acquireActor(vg.excaliburCrossArc, primaryHex, duration * 0.85, 'linear_surge');
        goldWave.startPos.set(origin.x, origin.y + 1.05, origin.z);
        goldWave.endPos.set(target.x, target.y + 1.05, target.z);
        goldWave.mesh.position.copy(goldWave.startPos);
        goldWave.mesh.rotation.y = yaw;
        goldWave.startScale = 1.25;
        goldWave.endScale = 2.05;
        spawnedActors++;

        const blueWave = this._acquireActor(vg.excaliburCrossArc, secondaryHex, duration * 0.88, 'linear_surge');
        blueWave.startPos.set(origin.x - this._dirVec.x * 0.25, origin.y + 1.05, origin.z - this._dirVec.z * 0.25);
        blueWave.endPos.set(target.x, target.y + 1.05, target.z);
        blueWave.mesh.position.copy(blueWave.startPos);
        blueWave.mesh.rotation.y = yaw;
        blueWave.startScale = 1.45;
        blueWave.endScale = 2.25;
        spawnedActors++;

        const sealHex = this._acquireActor(vg.hexagramArray, emissiveHex, duration, 'hexagram_spin');
        sealHex.startPos.set(target.x, target.y + 0.08, target.z);
        sealHex.mesh.position.copy(sealHex.startPos);
        sealHex.startScale = 0.5;
        sealHex.endScale = 2.85;
        sealHex.spinY = 3.2;
        spawnedActors++;

        for (let i = 0; i < count; i++) {
          const a = yaw + ((i / count) - 0.5) * Math.PI * 1.1;
          const spd = 3.5 + (i % 6) * 0.95;
          this._spawnVoxelParticle({
            px: target.x + Math.sin(a) * 0.6,
            py: target.y + 0.75 + (i % 3) * 0.25,
            pz: target.z + Math.cos(a) * 0.6,
            vx: Math.sin(a) * spd,
            vy: 2.2 + (i % 4) * 0.6,
            vz: Math.cos(a) * spd,
            gravity: -6.5,
            life: duration * 0.85,
            scale0: 1.3,
            scale1: 0.1,
            colorHex: i % 3 === 0 ? secondaryHex : i % 2 === 0 ? emissiveHex : primaryHex,
          });
          spawnedParticles++;
        }
        break;
      }

      case COMBAT_VFX_PATTERN_KINDS.LAGRANGE_ASTROLABE_TIME_STASIS: {
        const vg = this._isekaiVoxelGeos;
        const gear = this._acquireActor(vg.astrolabeGear19, primaryHex, duration, 'astrolabe_gear_tick');
        gear.startPos.set(target.x, target.y + 0.10, target.z);
        gear.mesh.position.copy(gear.startPos);
        gear.startScale = 0.65;
        gear.endScale = 2.35;
        gear.spinY = 2.2;
        spawnedActors++;

        const hex = this._acquireActor(vg.hexagramArray, secondaryHex, duration, 'hexagram_spin');
        hex.startPos.set(target.x, target.y + 0.16, target.z);
        hex.mesh.position.copy(hex.startPos);
        hex.startScale = 0.55;
        hex.endScale = 2.10;
        hex.spinY = -2.4;
        spawnedActors++;

        const dome = this._acquireActor(vg.stasisDome, emissiveHex, duration, 'crystal_shield_orbit');
        dome.startPos.set(target.x, target.y + 0.04, target.z);
        dome.mesh.position.copy(dome.startPos);
        dome.startScale = 0.5;
        dome.endScale = 2.4;
        dome.spinY = 0.75;
        spawnedActors++;

        for (let i = 0; i < count; i++) {
          const ang = (i / count) * Math.PI * 2;
          const r = 1.65;
          this._spawnVoxelParticle({
            px: target.x + Math.cos(ang) * r,
            py: target.y + 0.35 + (i % 5) * 0.36,
            pz: target.z + Math.sin(ang) * r,
            vx: -Math.sin(ang) * 0.85,
            vy: 0.35,
            vz: Math.cos(ang) * 0.85,
            gravity: 0.0,
            life: duration * 0.92,
            scale0: 1.1,
            scale1: 0.12,
            colorHex: i % 3 === 0 ? secondaryHex : i % 2 === 0 ? emissiveHex : primaryHex,
          });
          spawnedParticles++;
        }
        break;
      }

      case COMBAT_VFX_PATTERN_KINDS.CRIMSON_DRAGON_FURNACE_BREATH: {
        const vg = this._isekaiVoxelGeos;
        const coneDist = Math.max(2.4, origin.distanceTo(target));
        const breathCore = this._acquireActor(vg.dragonBreathWedge, emissiveHex, duration * 0.86, 'dragon_breath_cone');
        breathCore.startPos.set(
          origin.x + this._dirVec.x * 0.55,
          origin.y + 1.15,
          origin.z + this._dirVec.z * 0.55
        );
        breathCore.mesh.position.copy(breathCore.startPos);
        breathCore.mesh.lookAt(target.x, target.y + 0.65, target.z);
        breathCore.mesh.scale.set(1.25, 1.15, coneDist);
        breathCore.startScale = 1.25;
        breathCore.endScale = 1.65;
        spawnedActors++;

        for (let c = 0; c < 3; c++) {
          const crag = this._acquireActor(vg.magmaVoxelCrag, c % 2 === 0 ? primaryHex : secondaryHex, duration * 0.92, 'spike_erupt');
          const ang = yaw + (c - 1) * 0.65;
          crag.startPos.set(target.x + Math.sin(ang) * 0.85, target.y, target.z + Math.cos(ang) * 0.85);
          crag.mesh.position.copy(crag.startPos);
          crag.startScale = 0.25;
          crag.endScale = 1.35;
          spawnedActors++;
        }

        for (let i = 0; i < count; i++) {
          const spread = ((i / count) - 0.5) * 0.72;
          const shotAng = yaw + spread;
          const spd = 6.2 + (i % 6) * 1.45;
          this._spawnVoxelParticle({
            px: origin.x + this._dirVec.x * 0.65,
            py: origin.y + 1.1 + ((i % 3) - 1) * 0.14,
            pz: origin.z + this._dirVec.z * 0.65,
            vx: Math.sin(shotAng) * spd,
            vy: -0.4 + (i % 4) * 0.55,
            vz: Math.cos(shotAng) * spd,
            gravity: -4.8,
            life: duration * 0.86,
            scale0: 1.4,
            scale1: 0.14,
            colorHex: i % 3 === 0 ? emissiveHex : i % 2 === 0 ? primaryHex : secondaryHex,
          });
          spawnedParticles++;
        }
        break;
      }

      case COMBAT_VFX_PATTERN_KINDS.HARMONIC_MANDALA_CLEANSE:
      case COMBAT_VFX_PATTERN_KINDS.SONIC_TOTEM_RINGS:
      case COMBAT_VFX_PATTERN_KINDS.CAMEL_MUNITIONS_AURA:
      case COMBAT_VFX_PATTERN_KINDS.MIASMA_FOG_NOVA:
      case COMBAT_VFX_PATTERN_KINDS.RUNIC_VORTEX_STORM:
      case COMBAT_VFX_PATTERN_KINDS.ALCHEMICAL_MIST_PURGE:
      default: {
        const ringCount = pattern === COMBAT_VFX_PATTERN_KINDS.HARMONIC_MANDALA_CLEANSE ? 3 : 2;
        for (let rIdx = 0; rIdx < ringCount; rIdx++) {
          const ring = this._acquireActor(
            this._sharedRingGeo,
            rIdx % 2 === 0 ? emissiveHex : primaryHex,
            duration * (0.72 + rIdx * 0.16),
            'ring_expand'
          );
          ring.startPos.set(origin.x, origin.y + 0.12 + rIdx * 0.38, origin.z);
          ring.mesh.position.copy(ring.startPos);
          ring.startScale = 0.35 + rIdx * 0.25;
          ring.endScale = (cfg.rangeM ? Math.min(cfg.rangeM, 6.5) : 4.2) + rIdx * 0.6;
          spawnedActors++;
        }

        for (let i = 0; i < count; i++) {
          const ang = (i / count) * Math.PI * 2;
          const rad = 0.6 + (i % 4) * 0.45;
          const swirl =
            pattern === COMBAT_VFX_PATTERN_KINDS.RUNIC_VORTEX_STORM ||
            pattern === COMBAT_VFX_PATTERN_KINDS.ALCHEMICAL_MIST_PURGE
              ? 3.6
              : 1.4;
          this._spawnParticle({
            px: origin.x + Math.cos(ang) * rad,
            py: origin.y + 0.25 + (i % 4) * 0.28,
            pz: origin.z + Math.sin(ang) * rad,
            vx: Math.cos(ang) * 2.2 - Math.sin(ang) * swirl,
            vy: 1.6 + (i % 3) * 0.55,
            vz: Math.sin(ang) * 2.2 + Math.cos(ang) * swirl,
            gravity: -0.6,
            life: duration * 0.88,
            scale0: 1.1,
            scale1: 0.08,
            colorHex: i % 2 === 0 ? emissiveHex : primaryHex,
          });
          spawnedParticles++;
        }
        break;
      }
    }

    const seq = {
      sequenceId: `vfx_seq_${++this._seqCounter}`,
      pattern,
      age: 0,
      duration,
      spawnedActors,
      spawnedParticles,
    };
    this._activeSequences.push(seq);
    return seq;
  }

  triggerHostileUnitSkillVFX(unitOrSkillId, originInput, targetInput, options = {}) {
    const skill = resolveHostileUnitTacticalSkill(unitOrSkillId);
    if (!skill) {
      return { ok: false, reason: `unknown_hostile_unit_or_skill:${String(unitOrSkillId)}` };
    }
    const origin = toVec3(originInput, 0, 0, 0);
    const target = toVec3(targetInput, origin.x, origin.y, origin.z + 3.5);
    const seq = this._emitPatternVFX(skill.vfxPattern, origin, target, {
      ...skill,
      ...options,
    });
    return {
      ok: true,
      sequenceId: seq.sequenceId,
      unitId: skill.unitId,
      factionId: skill.factionId,
      unitNameZh: skill.unitNameZh,
      skillId: skill.skillId,
      skillNameZh: skill.skillNameZh,
      vfxPattern: skill.vfxPattern,
      spawnedActors: seq.spawnedActors,
      spawnedParticles: seq.spawnedParticles,
      inflictedDebuffs: skill.inflictedDebuffs,
      counteredByUtilityIds: skill.counteredByUtilityIds,
    };
  }

  triggerUtilityItemCombatVFX(itemIdOrName, originInput, targetInput, options = {}) {
    const isekaiVfxId = resolveIsekaiOrCulinaryVfxKind(itemIdOrName);
    if (isekaiVfxId) {
      return this.spawnIsekaiAndCulinaryVfx3D(isekaiVfxId, originInput, targetInput, options);
    }
    const util = resolveUtilityItemCombatSkill(itemIdOrName);
    if (!util) {
      return { ok: false, reason: `unknown_utility_item:${String(itemIdOrName)}` };
    }
    const origin = toVec3(originInput, 0, 0, 0);
    const target = toVec3(targetInput, origin.x, origin.y, origin.z + 2.5);
    const seq = this._emitPatternVFX(util.vfxPattern, origin, target, {
      ...util,
      ...options,
    });
    const counterReport = options.againstHostileUnitOrSkill
      ? resolveTacticalCounterInteraction(
          util.itemId,
          options.againstHostileUnitOrSkill,
          options.activeDebuffs
        )
      : null;

    return {
      ok: true,
      sequenceId: seq.sequenceId,
      itemId: util.itemId,
      nameZh: util.nameZh,
      combatSkillNameZh: util.combatSkillNameZh,
      vfxPattern: util.vfxPattern,
      spawnedActors: seq.spawnedActors,
      spawnedParticles: seq.spawnedParticles,
      cleansesTags: util.cleansesTags,
      interruptsChant: util.interruptsChant,
      shieldHp: util.shieldHp,
      healHp: util.healHp,
      counterReport,
    };
  }

  spawnIsekaiAndCulinaryVfx3D(vfxIdOrAlias, originInput, targetInput, options = {}) {
    const resolvedId = resolveIsekaiOrCulinaryVfxKind(vfxIdOrAlias);
    if (!resolvedId) {
      return { ok: false, reason: `unknown_isekai_or_culinary_vfx:${String(vfxIdOrAlias)}` };
    }
    const spec = ISEKAI_AND_CULINARY_VFX_SPECS_8[resolvedId];
    const origin = toVec3(originInput, 0, 0, 0);
    const target = targetInput
      ? toVec3(targetInput, origin.x, origin.y, origin.z + 2.5)
      : origin.clone();
    const seq = this._emitPatternVFX(spec.vfxPattern, origin, target, {
      ...spec,
      ...options,
    });
    return {
      ok: true,
      sequenceId: seq.sequenceId,
      vfxId: spec.vfxId,
      nameZh: spec.nameZh,
      category: spec.category,
      vfxPattern: spec.vfxPattern,
      spawnedActors: seq.spawnedActors,
      spawnedParticles: seq.spawnedParticles,
      gameplayEffectZh: spec.gameplayEffectZh,
    };
  }

  triggerIsekaiAndCulinaryVFX(vfxIdOrAlias, originInput, targetInput, options = {}) {
    return this.spawnIsekaiAndCulinaryVfx3D(vfxIdOrAlias, originInput, targetInput, options);
  }

  /**
   * Consumes a structured PresentationPlan or vfxCue from CombatPresentationDirector
   * (src/combat/CombatPresentationDirector.js), dispatching truthful 3D micro-voxel
   * movement dust, miss/mitigation sparks, ranged projectiles, 8-school spells, or
   * weapon-family melee impacts without ever falling back to fake steel slashes on non-melee actions.
   */
  playPresentationCue(planOrCue, options = {}) {
    if (!planOrCue || typeof planOrCue !== 'object') {
      return { ok: false, reason: 'invalid_presentation_cue' };
    }
    if (planOrCue.duplicateSkipped === true) {
      return {
        ok: true,
        skipped: true,
        reason: 'duplicate_event_skipped',
        vfxKind: 'none',
        spawnedActors: 0,
        spawnedParticles: 0,
      };
    }

    const cue = planOrCue.vfxCue && typeof planOrCue.vfxCue === 'object' ? planOrCue.vfxCue : planOrCue;
    const eventType = String(planOrCue.type || cue.eventType || '');
    const cueTag = normalizeKey(cue.vfxCue);
    const actionCat = normalizeKey(cue.actionCategory);

    if (eventType === 'turnEnded' || cueTag === 'none') {
      return {
        ok: true,
        skipped: true,
        reason: eventType === 'turnEnded' ? 'turn_ended_no_vfx' : 'plain_miss_no_vfx',
        vfxKind: 'none',
        spawnedActors: 0,
        spawnedParticles: 0,
      };
    }

    const origin = toVec3(options.origin || cue.origin, 0, 0, 0);
    const target = options.target || cue.target
      ? toVec3(options.target || cue.target, origin.x, origin.y, origin.z + 2.5)
      : origin.clone();

    // 1. Movement-only footstep micro-voxel dust (never emits sword slashes or spell flashes)
    if (actionCat === 'movement' || cueTag === 'footstep_dust') {
      let spawnedParticles = 0;
      const puffCount = 6;
      for (let i = 0; i < puffCount; i++) {
        const frac = i / Math.max(1, puffCount - 1);
        const px = lerp(origin.x, target.x, frac) + ((i % 2 === 0 ? 1 : -1) * 0.14);
        const py = lerp(origin.y, target.y, frac) + 0.06;
        const pz = lerp(origin.z, target.z, frac);
        this._spawnVoxelParticle({
          px,
          py,
          pz,
          vx: (i % 2 === 0 ? 0.45 : -0.45),
          vy: 0.55 + (i % 3) * 0.18,
          vz: 0.25,
          gravity: -2.4,
          life: 0.36,
          scale0: 0.55,
          scale1: 0.08,
          colorHex: 0xb8ad9c,
        });
        spawnedParticles++;
      }
      return {
        ok: true,
        skipped: false,
        vfxKind: 'movement_footstep_dust',
        actionCategory: 'movement',
        spawnedActors: 0,
        spawnedParticles,
      };
    }

    // 2. Distinct non-hit mitigation cues (dodge, cover_blocked, shield_blocked, save_succeeded, immune)
    if (
      cueTag === 'afterimage_step' ||
      cueTag === 'cover_chip_sparks' ||
      cueTag === 'shield_deflect_sparks' ||
      cueTag === 'ward_ring_flash' ||
      cueTag === 'nullify_ripple'
    ) {
      let spawnedActors = 0;
      let spawnedParticles = 0;
      const colorMap = {
        afterimage_step: 0x93c5fd,
        cover_chip_sparks: 0xd6b88d,
        shield_deflect_sparks: 0xfbbf24,
        ward_ring_flash: 0x6ee7b7,
        nullify_ripple: 0x94a3b8,
      };
      const tintHex = colorMap[cueTag] || 0xe2e8f0;
      if (cueTag === 'ward_ring_flash' || cueTag === 'nullify_ripple' || cueTag === 'shield_deflect_sparks') {
        const ring = this._acquireActor(this._sharedRingGeo, tintHex, 0.42, 'ring_expand');
        ring.startPos.set(target.x, target.y + 0.9, target.z);
        ring.mesh.position.copy(ring.startPos);
        ring.startScale = 0.28;
        ring.endScale = 1.25;
        spawnedActors++;
      }
      for (let i = 0; i < 10; i++) {
        const ang = (i / 10) * Math.PI * 2;
        this._spawnVoxelParticle({
          px: target.x + Math.cos(ang) * 0.25,
          py: target.y + 0.85 + (i % 3) * 0.16,
          pz: target.z + Math.sin(ang) * 0.25,
          vx: Math.cos(ang) * 2.1,
          vy: 1.2 + (i % 3) * 0.4,
          vz: Math.sin(ang) * 2.1,
          gravity: -4.8,
          life: 0.38,
          scale0: 0.75,
          scale1: 0.08,
          colorHex: tintHex,
        });
        spawnedParticles++;
      }
      return {
        ok: true,
        skipped: false,
        vfxKind: cueTag,
        actionCategory: 'mitigation',
        spawnedActors,
        spawnedParticles,
      };
    }

    // 3. Utility field item or named hostile unit signature skill
    if (cue.utilityItemId) {
      const utilRes = this.triggerUtilityItemCombatVFX(cue.utilityItemId, origin, target, options);
      if (utilRes.ok) {
        return { ...utilRes, vfxKind: 'utility_item', actionCategory: actionCat || 'item' };
      }
    }
    if (cue.hostileSkillId) {
      const hostRes = this.triggerHostileUnitSkillVFX(cue.hostileSkillId, origin, target, options);
      if (hostRes.ok) {
        return { ...hostRes, vfxKind: 'hostile_unit_skill', actionCategory: actionCat || 'skill' };
      }
    }

    // 4. Ranged bow / crossbow / thrown projectile
    if (actionCat === 'ranged_attack' || normalizeKey(cue.vfxVariant) === 'ranged_arrow') {
      const arrowRes = this.triggerSchoolFourStageVFX('martial_steel', origin, target, {
        ...options,
        variant: 'ranged_arrow',
        chantDurationSec: 0.18,
      });
      return {
        ...arrowRes,
        vfxKind: 'ranged_projectile',
        actionCategory: 'ranged_attack',
      };
    }

    // 5. Spell casting across the 8 canonical schools (Grease -> nature_sylvan, Fireball -> fire_cinder, etc.)
    if (actionCat === 'spell' || (cue.vfxSchoolId && cue.vfxSchoolId !== 'martial_steel')) {
      const schoolRes = this.triggerSchoolFourStageVFX(
        cue.vfxSchoolId || 'arcane_astral',
        origin,
        target,
        options
      );
      return {
        ...schoolRes,
        vfxKind: 'spell_school',
        actionCategory: 'spell',
      };
    }

    // 6. Melee weapon strike differentiated by weapon family (heavy cleave / blunt slam / piercing thrust / blade slash)
    const variant = normalizeKey(cue.vfxVariant);
    let meleePattern = COMBAT_VFX_PATTERN_KINDS.CRESCENT_CLEAVE_WAVE;
    let primaryHex = 0xdbe4ee;
    let emissiveHex = 0xf8fafc;
    if (variant === 'blunt_slam') {
      meleePattern = COMBAT_VFX_PATTERN_KINDS.RADIAL_QUAKE_SLAM;
      primaryHex = 0xcbd5e1;
      emissiveHex = 0xfef08a;
    } else if (variant === 'piercing_thrust') {
      meleePattern = COMBAT_VFX_PATTERN_KINDS.TWIN_CROSS_LUNGE;
      primaryHex = 0xe2e8f0;
      emissiveHex = 0xbae6fd;
    } else if (variant === 'heavy_cleave') {
      meleePattern = COMBAT_VFX_PATTERN_KINDS.CRESCENT_CLEAVE_WAVE;
      primaryHex = 0xf59e0b;
      emissiveHex = 0xfde68a;
    }

    const seq = this._emitPatternVFX(meleePattern, origin, target, {
      primaryHex,
      secondaryHex: 0x475569,
      emissiveHex,
      durationSec: clamp(Number(cue.durationSec) || 0.45, 0.25, 1.2),
      particleCount: variant === 'heavy_cleave' ? 28 : 18,
      ...options,
    });
    return {
      ok: true,
      skipped: false,
      sequenceId: seq.sequenceId,
      vfxKind: 'melee_' + (variant || 'blade_slash'),
      vfxPattern: meleePattern,
      actionCategory: 'melee_attack',
      spawnedActors: seq.spawnedActors,
      spawnedParticles: seq.spawnedParticles,
    };
  }

  playPresentationBatch(batchOrPlans, options = {}) {
    const list = Array.isArray(batchOrPlans)
      ? batchOrPlans
      : Array.isArray(batchOrPlans?.plans)
        ? batchOrPlans.plans
        : [];
    const results = [];
    for (const item of list) {
      results.push(this.playPresentationCue(item, options));
    }
    return {
      ok: true,
      totalPlans: list.length,
      playedCount: results.filter((r) => r.ok && !r.skipped).length,
      results,
    };
  }

  triggerBactrianCamelSupportVFX(camelOriginInput, partyPositions = [], options = {}) {
    const camelOrigin = toVec3(camelOriginInput, 0, 0, 0);
    const supportReport = evaluateBactrianCamelRoundStartSupport(
      options.partyMembers || [],
      options
    );
    const seq = this._emitPatternVFX(
      BACTRIAN_PACK_CAMEL_BATTLE_SUPPORT.vfxPattern,
      camelOrigin,
      camelOrigin,
      {
        primaryHex: BACTRIAN_PACK_CAMEL_BATTLE_SUPPORT.primaryHex,
        secondaryHex: BACTRIAN_PACK_CAMEL_BATTLE_SUPPORT.secondaryHex,
        emissiveHex: BACTRIAN_PACK_CAMEL_BATTLE_SUPPORT.emissiveHex,
        durationSec: 1.15,
        rangeM: 5.5,
        particleCount: 32,
      }
    );

    if (Array.isArray(partyPositions)) {
      for (let i = 0; i < partyPositions.length; i++) {
        const allyPos = toVec3(partyPositions[i], camelOrigin.x + 2, camelOrigin.y, camelOrigin.z);
        for (let k = 0; k < 4; k++) {
          const t = (k + 1) / 5;
          this._spawnParticle({
            px: lerp(camelOrigin.x, allyPos.x, t),
            py: lerp(camelOrigin.y, allyPos.y, t) + 1.2 + Math.sin(t * Math.PI) * 0.65,
            pz: lerp(camelOrigin.z, allyPos.z, t),
            vx: (allyPos.x - camelOrigin.x) * 0.8,
            vy: 0.9,
            vz: (allyPos.z - camelOrigin.z) * 0.8,
            gravity: -0.8,
            life: 0.85,
            scale0: 1.0,
            scale1: 0.1,
            colorHex: k % 2 === 0 ? 0xffd27a : 0x7ef2c9,
          });
        }
      }
    }

    return {
      ok: true,
      sequenceId: seq.sequenceId,
      ...supportReport,
    };
  }

  update(dt = 0.016) {
    const step = clamp(Number(dt) || 0.016, 0.0005, 0.25);
    let dirtyMatrices = false;

    for (let i = 0; i < this.maxParticles; i++) {
      const p = this._particles[i];
      if (!p.active) continue;
      if (p.delay > 0) {
        p.delay -= step;
        if (p.delay > 0) continue;
      }
      dirtyMatrices = true;
      p.age += step;
      if (p.age >= p.life) {
        p.active = false;
        this._dummy.position.set(0, -9999, 0);
        this._dummy.scale.set(0.0001, 0.0001, 0.0001);
        this._dummy.updateMatrix();
        this.particleMesh.setMatrixAt(i, this._dummy.matrix);
        continue;
      }

      const t = p.age / p.life;
      p.vy += p.gravity * step;
      p.vx *= p.drag;
      p.vz *= p.drag;
      p.px += p.vx * step;
      p.py += p.vy * step;
      p.pz += p.vz * step;
      if (p.py < p.floorY) {
        p.py = p.floorY;
        p.vy = Math.abs(p.vy) * p.bounce;
        p.vx *= 0.76;
        p.vz *= 0.76;
      }

      const s = Math.max(0.001, lerp(p.scale0, p.scale1, smoothOutQuad(t)));
      this._dummy.position.set(p.px, p.py, p.pz);
      this._dummy.rotation.set(p.age * p.spinSpeed, p.age * p.spinSpeed * 1.3, 0);
      this._dummy.scale.set(s, s, s);
      this._dummy.updateMatrix();
      this.particleMesh.setMatrixAt(i, this._dummy.matrix);
    }

    if (dirtyMatrices) {
      this.particleMesh.instanceMatrix.needsUpdate = true;
    }

    let dirtyVoxelMatrices = false;
    for (let i = 0; i < this.maxVoxelParticles; i++) {
      const vp = this._voxelParticles[i];
      if (!vp.active) continue;
      if (vp.delay > 0) {
        vp.delay -= step;
        if (vp.delay > 0) continue;
      }
      dirtyVoxelMatrices = true;
      vp.age += step;
      if (vp.age >= vp.life) {
        vp.active = false;
        this._dummy.position.set(0, -9999, 0);
        this._dummy.scale.set(0.0001, 0.0001, 0.0001);
        this._dummy.updateMatrix();
        this.voxelParticleMesh.setMatrixAt(i, this._dummy.matrix);
        continue;
      }

      const vt = vp.age / vp.life;
      vp.vy += vp.gravity * step;
      vp.vx *= vp.drag;
      vp.vz *= vp.drag;
      vp.px += vp.vx * step;
      vp.py += vp.vy * step;
      vp.pz += vp.vz * step;
      if (vp.py < vp.floorY) {
        vp.py = vp.floorY;
        vp.vy = Math.abs(vp.vy) * vp.bounce;
        vp.vx *= 0.74;
        vp.vz *= 0.74;
      }

      const vs = Math.max(0.001, lerp(vp.scale0, vp.scale1, smoothOutQuad(vt)));
      this._dummy.position.set(vp.px, vp.py, vp.pz);
      this._dummy.rotation.set(vp.age * vp.spinSpeed, vp.age * vp.spinSpeed * 1.15, 0);
      this._dummy.scale.set(vs, vs, vs);
      this._dummy.updateMatrix();
      this.voxelParticleMesh.setMatrixAt(i, this._dummy.matrix);
    }

    if (dirtyVoxelMatrices) {
      this.voxelParticleMesh.instanceMatrix.needsUpdate = true;
    }

    for (let i = 0; i < this._actorPool.length; i++) {
      const a = this._actorPool[i];
      if (!a.active) continue;
      if (a.delay > 0) {
        a.delay -= step;
        if (a.delay > 0) continue;
        a.mesh.visible = true;
      }
      a.age += step;
      if (a.age >= a.life) {
        a.active = false;
        a.mesh.visible = false;
        continue;
      }

      const t = clamp(a.age / a.life, 0, 1);
      const eased = smoothOutCubic(t);
      a.mat.opacity = clamp((1 - t) * 0.95, 0.02, 0.95);

      if (a.mode === 'parabolic_lob') {
        const px = lerp(a.startPos.x, a.endPos.x, t);
        const pz = lerp(a.startPos.z, a.endPos.z, t);
        const py = lerp(a.startPos.y, a.endPos.y, t) + Math.sin(t * Math.PI) * (a.arcHeight || 2.0);
        a.mesh.position.set(px, py, pz);
        const s = lerp(a.startScale, a.endScale, t);
        a.mesh.scale.set(s, s, s);
        a.mesh.rotation.x += step * a.spinY;
        a.mesh.rotation.z += step * a.spinY * 0.6;
      } else if (a.mode === 'tether_beam') {
        const w = lerp(a.startScale, a.endScale, t);
        a.mesh.scale.x = w;
        a.mesh.scale.y = w;
      } else if (a.mode === 'spike_erupt' || a.mode === 'bone_spike_erupt') {
        const h = lerp(a.startScale, a.endScale, smoothOutCubic(Math.min(1, t * 2.8)));
        a.mesh.scale.set(h * 0.78, h, h * 0.78);
        a.mat.opacity = t > 0.72 ? clamp(((1 - t) / 0.28) * 0.92, 0.01, 0.92) : 0.92;
      } else if (a.mode === 'crystal_shield_orbit') {
        const s = lerp(a.startScale, a.endScale, eased);
        a.mesh.scale.set(s, s, s);
        a.mesh.rotation.y += step * a.spinY;
      } else if (a.mode === 'hexagram_spin') {
        const s = lerp(a.startScale, a.endScale, eased);
        a.mesh.scale.set(s, 1.0, s);
        a.mesh.rotation.y += step * a.spinY;
      } else if (a.mode === 'hexagram_rise_spin') {
        const s = lerp(a.startScale, a.endScale, eased);
        a.mesh.position.set(
          lerp(a.startPos.x, a.endPos.x, eased),
          lerp(a.startPos.y, a.endPos.y, eased),
          lerp(a.startPos.z, a.endPos.z, eased)
        );
        a.mesh.scale.set(s, 1.0, s);
        a.mesh.rotation.y += step * a.spinY;
      } else if (a.mode === 'parabolic_rise') {
        const s = lerp(a.startScale, a.endScale, eased);
        a.mesh.position.set(
          lerp(a.startPos.x, a.endPos.x, t),
          lerp(a.startPos.y, a.endPos.y, eased),
          lerp(a.startPos.z, a.endPos.z, t)
        );
        a.mesh.scale.set(s, s, s);
        a.mesh.rotation.y += step * a.spinY;
      } else if (a.mode === 'voxel_prism_beam') {
        const w = lerp(a.startScale, a.endScale, t);
        a.mesh.scale.x = w;
        a.mesh.scale.y = w;
      } else if (a.mode === 'slime_net_elastic') {
        const wobble = 1.0 + Math.exp(-t * 5.0) * Math.sin(t * 22.0) * 0.22;
        const s = lerp(a.startScale, a.endScale, eased);
        a.mesh.scale.set(s * wobble, s / wobble, s * wobble);
      } else if (a.mode === 'linear_surge') {
        const s = lerp(a.startScale, a.endScale, eased);
        a.mesh.position.set(
          lerp(a.startPos.x, a.endPos.x, eased),
          lerp(a.startPos.y, a.endPos.y, eased),
          lerp(a.startPos.z, a.endPos.z, eased)
        );
        a.mesh.scale.set(s, s, s);
      } else if (a.mode === 'astrolabe_gear_tick') {
        const s = lerp(a.startScale, a.endScale, eased);
        a.mesh.scale.set(s, 1.1, s);
        const tickIdx = Math.floor(a.age * 14.0);
        a.mesh.rotation.y = tickIdx * ((Math.PI * 2) / 38);
      } else if (a.mode === 'dragon_breath_cone') {
        const pulse = 1.0 + 0.14 * Math.sin(a.age * 42.0);
        const s = lerp(a.startScale, a.endScale, eased) * pulse;
        a.mesh.scale.x = s;
        a.mesh.scale.y = s * 0.92;
      } else if (a.mode === 'ground_ember_pulse') {
        const breath = 0.72 + 0.28 * Math.sin(a.age * 7.5);
        const fade = t > 0.70 ? (1 - t) / 0.30 : 1.0;
        const s = lerp(a.startScale, a.endScale, t * 0.35);
        a.mesh.scale.set(s, 1.0 + 0.15 * breath, s);
        a.mat.opacity = clamp(0.92 * breath * fade, 0.01, 0.95);
      } else if (a.mode === 'frost_rime_decal' || a.mode === 'vitrified_scar_decal' || a.mode === 'golden_cross_seal') {
        const pop = smoothOutCubic(Math.min(1, t * 5.0));
        const fade = t > 0.74 ? (1 - t) / 0.26 : 1.0;
        const s = lerp(a.startScale * 0.75, a.endScale, pop);
        a.mesh.scale.set(s, pop, s);
        if (a.spinY !== 0) a.mesh.rotation.y += step * a.spinY;
        a.mat.opacity = clamp(0.90 * fade, 0.01, 0.92);
      } else if (a.mode === 'lightning_zigzag_arc') {
        const w = lerp(a.startScale, a.endScale, t);
        const jitterRoll = Math.floor(a.age * 36.0) * 1.15;
        a.mesh.position.copy(a.startPos);
        a.mesh.lookAt(a.endPos);
        a.mesh.rotateZ(jitterRoll);
        a.mesh.scale.x = w;
        a.mesh.scale.y = w;
        a.mat.opacity = clamp((1 - t * t) * (0.72 + 0.28 * Math.sin(a.age * 90.0)), 0.02, 0.98);
      } else if (a.mode === 'polyhedral_ring_float') {
        const s = lerp(a.startScale, a.endScale, smoothOutCubic(Math.min(1, t * 2.4)));
        a.mesh.position.set(a.startPos.x, a.startPos.y + Math.sin(a.age * 6.0) * 0.08, a.startPos.z);
        a.mesh.scale.set(s, s, s);
        a.mesh.rotation.y += step * a.spinY;
        a.mesh.rotation.x = Math.sin(a.age * 3.2) * 0.18;
      } else if (a.mode === 'helical_arcane_dart') {
        const helixAng = a.baseYaw + t * Math.PI * 3.5;
        const helixR = Math.sin(t * Math.PI) * a.arcHeight;
        const bx = lerp(a.startPos.x, a.endPos.x, t) + Math.cos(helixAng) * helixR * 0.45;
        const by = lerp(a.startPos.y, a.endPos.y, t) + Math.abs(Math.sin(helixAng)) * helixR;
        const bz = lerp(a.startPos.z, a.endPos.z, t) + Math.sin(helixAng) * helixR * 0.45;
        a.mesh.position.set(bx, by, bz);
        a.mesh.rotation.x += step * a.spinY;
        a.mesh.rotation.y += step * a.spinY * 1.2;
        const s = lerp(a.startScale, a.endScale, t);
        a.mesh.scale.set(s, s, s);
      } else if (a.mode === 'holy_pillar_descend') {
        const w = lerp(a.startScale, a.endScale, eased);
        const h = 7.8 * smoothOutCubic(Math.min(1, t * 4.5));
        a.mesh.position.set(a.startPos.x, a.startPos.y, a.startPos.z);
        a.mesh.scale.set(w, h, w);
        a.mesh.rotation.y += step * 2.4;
      } else if (a.mode === 'feather_spiral_float') {
        const sway = Math.sin(a.age * 8.5) * 0.24;
        a.mesh.position.set(
          lerp(a.startPos.x, a.endPos.x, t) + sway,
          lerp(a.startPos.y, a.endPos.y, t),
          lerp(a.startPos.z, a.endPos.z, t) + Math.cos(a.age * 7.0) * 0.20
        );
        a.mesh.rotation.set(Math.sin(a.age * 5.0) * 0.45, a.age * a.spinY, Math.cos(a.age * 6.0) * 0.35);
        const s = lerp(a.startScale, a.endScale, t);
        a.mesh.scale.set(s, s, s);
      } else if (a.mode === 'vine_coil_erupt') {
        const grow = smoothOutCubic(Math.min(1, t * 2.8));
        const s = lerp(a.startScale, a.endScale, grow);
        a.mesh.scale.set(s * 0.9, s * 1.25, s * 0.9);
        a.mesh.rotation.y += step * a.spinY * (1 - t * 0.7);
      } else if (a.mode === 'necrotic_vortex_spin') {
        const moveT = smoothOutCubic(Math.min(1, t * 1.45));
        a.mesh.position.set(
          lerp(a.startPos.x, a.endPos.x, moveT),
          lerp(a.startPos.y, a.endPos.y, moveT),
          lerp(a.startPos.z, a.endPos.z, moveT)
        );
        const s = lerp(a.startScale, a.endScale, Math.sin(t * Math.PI * 0.85));
        a.mesh.scale.set(Math.max(0.15, s), 1.15, Math.max(0.15, s));
        a.mesh.rotation.y += step * a.spinY;
      } else if (a.mode === 'crescent_qi_surge') {
        a.mesh.position.set(
          lerp(a.startPos.x, a.endPos.x, eased),
          lerp(a.startPos.y, a.endPos.y, eased),
          lerp(a.startPos.z, a.endPos.z, eased)
        );
        a.mesh.rotation.set(0.06, a.baseYaw, -0.22);
        const s = lerp(a.startScale, a.endScale, eased);
        a.mesh.scale.set(s, s * 0.92, s);
      } else if (a.mode === 'wind_shock_ring') {
        const s = lerp(a.startScale, a.endScale, eased);
        a.mesh.scale.set(s, 1.0, s);
      } else if (a.mode === 'wooden_arrow_flight_dwell') {
        const fRatio = clamp(a.flightRatio || 0.15, 0.04, 0.85);
        if (t < fRatio) {
          const ft = t / fRatio;
          const nextFt = Math.min(1, ft + 0.04);
          const px = lerp(a.startPos.x, a.endPos.x, ft);
          const pz = lerp(a.startPos.z, a.endPos.z, ft);
          const py = lerp(a.startPos.y, a.endPos.y, ft) + Math.sin(ft * Math.PI) * a.arcHeight;
          const nx = lerp(a.startPos.x, a.endPos.x, nextFt);
          const nz = lerp(a.startPos.z, a.endPos.z, nextFt);
          const ny = lerp(a.startPos.y, a.endPos.y, nextFt) + Math.sin(nextFt * Math.PI) * a.arcHeight;
          a.mesh.position.set(px, py, pz);
          if (Math.hypot(nx - px, ny - py, nz - pz) > 1e-4) {
            a.mesh.lookAt(nx, ny, nz);
          }
          a.mat.opacity = 0.98;
        } else {
          const dwellT = (t - fRatio) / Math.max(0.01, 1 - fRatio);
          const quiver = Math.exp(-dwellT * 10.0) * Math.sin(dwellT * 55.0) * 0.08;
          a.mesh.position.copy(a.endPos);
          a.mesh.rotation.set(0.24 + quiver, a.baseYaw, quiver * 0.6);
          const fade = dwellT > 0.76 ? (1 - dwellT) / 0.24 : 1.0;
          a.mat.opacity = clamp(0.98 * fade, 0.01, 0.98);
        }
        a.mesh.scale.set(a.startScale, a.startScale, a.startScale);
      } else {
        const s = lerp(a.startScale, a.endScale, eased);
        a.mesh.scale.set(s, s, s);
        if (a.spinY !== 0) a.mesh.rotation.y += step * a.spinY;
      }
    }

    this.pointLightRig.update(step);

    for (let i = this._activeSequences.length - 1; i >= 0; i--) {
      this._activeSequences[i].age += step;
      if (this._activeSequences[i].age >= this._activeSequences[i].duration) {
        this._activeSequences.splice(i, 1);
      }
    }
  }

  setEnvironmentEnclosureMode(mode = 'open_field') {
    return this.pointLightRig.setEnclosureMode(mode);
  }

  evaluateSpellIlluminanceAtPoint(probePos, options = {}) {
    return this.pointLightRig.evaluateIlluminanceAtPoint(probePos, options);
  }

  getActiveVfxSnapshot() {
    let activeParticles = 0;
    for (let i = 0; i < this.maxParticles; i++) {
      if (this._particles[i].active) activeParticles++;
    }
    let activeVoxelParticles = 0;
    for (let i = 0; i < this.maxVoxelParticles; i++) {
      if (this._voxelParticles[i].active) activeVoxelParticles++;
    }
    let activeActors = 0;
    for (let i = 0; i < this._actorPool.length; i++) {
      if (this._actorPool[i].active) activeActors++;
    }
    return {
      activeParticles,
      activeVoxelParticles,
      activeActors,
      activeLights: this.pointLightRig.getBusyCount(),
      maxPooledLights: this.pointLightRig.maxLights,
      activeSequenceCount: this._activeSequences.length,
    };
  }

  clearAllActiveVFX() {
    this._dummy.position.set(0, -9999, 0);
    this._dummy.scale.set(0.0001, 0.0001, 0.0001);
    this._dummy.updateMatrix();
    for (let i = 0; i < this.maxParticles; i++) {
      this._particles[i].active = false;
      this._particles[i].delay = 0;
      this.particleMesh.setMatrixAt(i, this._dummy.matrix);
    }
    this.particleMesh.instanceMatrix.needsUpdate = true;

    for (let i = 0; i < this.maxVoxelParticles; i++) {
      this._voxelParticles[i].active = false;
      this._voxelParticles[i].delay = 0;
      this.voxelParticleMesh.setMatrixAt(i, this._dummy.matrix);
    }
    this.voxelParticleMesh.instanceMatrix.needsUpdate = true;

    for (let i = 0; i < this._actorPool.length; i++) {
      this._actorPool[i].active = false;
      this._actorPool[i].delay = 0;
      this._actorPool[i].mesh.visible = false;
    }
    this.pointLightRig.clearAll();
    this._activeSequences.length = 0;
  }

  dispose() {
    this.clearAllActiveVFX();
    this.pointLightRig.dispose();
    this._particleGeo.dispose();
    this._particleMat.dispose();
    this._voxelParticleMat.dispose();
    if (this._isekaiVoxelGeos) {
      for (const g of Object.values(this._isekaiVoxelGeos)) {
        if (g && typeof g.dispose === 'function') g.dispose();
      }
    }
    if (this._schoolVoxelGeos) {
      for (const g of Object.values(this._schoolVoxelGeos)) {
        if (g && typeof g.dispose === 'function') g.dispose();
      }
    }
    this._sharedRingGeo.dispose();
    this._sharedArcGeo.dispose();
    this._sharedBeamGeo.dispose();
    this._sharedCrystalShieldGeo.dispose();
    this._sharedSpikeGeo.dispose();
    this._sharedKegGeo.dispose();
    for (const a of this._actorPool) {
      a.mat.dispose();
    }
    if (this.rootGroup.parent) {
      this.rootGroup.parent.remove(this.rootGroup);
    }
  }
}

export function spawnIsekaiAndCulinaryVfx3D(
  director,
  vfxIdOrAlias,
  originInput,
  targetInput,
  options = {}
) {
  if (director && typeof director.spawnIsekaiAndCulinaryVfx3D === 'function') {
    return director.spawnIsekaiAndCulinaryVfx3D(vfxIdOrAlias, originInput, targetInput, options);
  }
  return { ok: false, reason: 'invalid_vfx_director' };
}

export function playCombatPresentationCue3D(director, planOrCue, options = {}) {
  if (director && typeof director.playPresentationCue === 'function') {
    return director.playPresentationCue(planOrCue, options);
  }
  return { ok: false, reason: 'invalid_vfx_director' };
}

export function playCombatPresentationBatch3D(director, batchOrPlans, options = {}) {
  if (director && typeof director.playPresentationBatch === 'function') {
    return director.playPresentationBatch(batchOrPlans, options);
  }
  return { ok: false, reason: 'invalid_vfx_director' };
}

export const CombatAndSkillVFX3D = CombatAndSkillVFXDirector3D;
export default CombatAndSkillVFXDirector3D;
