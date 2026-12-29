import * as THREE from 'three';

/**
 * src/engine/KinematicCombatAndSpellVfx3D.js
 * Next-Gen 3D Action Kinematics, Crescent Slash Ribbons, 22 Multi-Stage Pooled Spell VFX,
 * and Catenary Fishing Line & Bobber Renderer.
 *
 * Architecture Guarantees:
 * - Zero per-frame BufferGeometry or Material allocations (100% pre-allocated Object Pools & InstancedMesh).
 * - Non-invasive 5-joint rig control compatible with HeroicMiniatureSculptor3D (torsoMesh, headPivot,
 *   leftArmPivot, rightArmPivot, leftLegPivot, rightLegPivot) with delta-accumulated root motion
 *   guaranteeing zero positional drift.
 * - Zero Unicode emojis anywhere in file.
 */

export const SPELL_VFX_CATALOG_22 = Object.freeze([
  'fireball',
  'firebolt',
  'chain_lightning',
  'lightning_bolt',
  'call_lightning',
  'cone_of_cold',
  'ice_storm',
  'ray_of_frost',
  'sacred_flame',
  'spirit_guardians',
  'divine_smite',
  'eldritch_blast',
  'arms_of_hadar',
  'hex',
  'magic_missile',
  'healing_word',
  'cure_wounds',
  'mass_healing_word',
  'shatter',
  'thunderwave',
  'misty_step',
  'break_burst',
]);

export const NINE_CANONICAL_SPELL_SCHOOLS = Object.freeze([
  'fire',
  'frost',
  'lightning',
  'water',
  'arcane',
  'earth',
  'nature',
  'shadow',
  'holy',
]);

export const SEVEN_CANONICAL_MELEE_STYLES = Object.freeze([
  '1h_sword',
  '2h_greatsword',
  '2h_hammer',
  'polearm',
  'dual_blades',
  'sword_shield_parry',
  'bow',
]);

export const VFX_INTENSITY_TIERS = Object.freeze({
  GROUNDED_BASIC: 1,
  ADVENTURER_SKILL: 2,
  EPIC_SUPER_TIER: 3,
});

/**
 * Resolves explicit 3-tier VFX intensity ladder:
 *   1 = grounded_basic (Grimgar x BotW everyday restraint)
 *   2 = adventurer_skill (SAO x D&D crisp active skill)
 *   3 = epic_super_tier (Overlord x BG3 x Teardown spectacle)
 */
export function resolveVfxTier(optionsOrTier, defaultTier = 2) {
  const raw =
    optionsOrTier && typeof optionsOrTier === 'object'
      ? (optionsOrTier.vfxTier ?? optionsOrTier.tier)
      : optionsOrTier;
  if (raw === undefined || raw === null || raw === '') {
    return defaultTier === 1 || defaultTier === 3 ? defaultTier : 2;
  }
  if (typeof raw === 'number' && Number.isFinite(raw)) {
    if (raw <= 1) return 1;
    if (raw >= 3) return 3;
    return 2;
  }
  const s = String(raw).toLowerCase().trim().replace(/[\s-]+/g, '_');
  if (s === '1' || s === 'tier1' || s === 'tier_1' || s === 'basic' || s === 'grounded_basic' || s === 'grounded' || s === 'cantrip') {
    return 1;
  }
  if (s === '3' || s === 'tier3' || s === 'tier_3' || s === 'epic' || s === 'epic_super_tier' || s === 'super_tier' || s === 'ultimate') {
    return 3;
  }
  if (s === '2' || s === 'tier2' || s === 'tier_2' || s === 'skill' || s === 'adventurer_skill' || s === 'adventurer') {
    return 2;
  }
  return defaultTier === 1 || defaultTier === 3 ? defaultTier : 2;
}

export const WEAPON_ART_VFX_CATALOG_7 = Object.freeze([
  'slash_gale',
  'iaido_flash',
  'earth_shatter',
  'sunder_shockwave',
  'arcane_blade_wave',
  'thunder_lance',
  'crimson_whirlwind',
]);

export const HOSTILE_DARK_DOMAIN_VFX_CATALOG_5 = Object.freeze([
  'cinder_obsidian_fissure',
  'redfang_bloodlust_wardrum',
  'sunken_bell_soul_deathfog',
  'frostbone_glacial_shatter',
  'blackwake_buckshot_grapple',
]);

export const MOUNT_TACTICAL_VFX_CATALOG_4 = Object.freeze([
  'mount_warhorse_charge_shockwave',
  'mount_road_breakout_dust',
  'mount_pack_donkey_supply',
  'mount_griffon_sky_wingblast',
]);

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
    nameZh: '真眼鉴定金色六芒星立体旋转法阵',
    category: 'isekai_appraisal',
    primaryHex: 0xf59e0b,
    secondaryHex: 0x38bdf8,
    emissiveHex: 0xfef08a,
    durationSec: 0.92,
    rangeM: 2.8,
  }),
  vfx_dungeon_meshi_hotpot_aroma_burst: Object.freeze({
    vfxId: 'vfx_dungeon_meshi_hotpot_aroma_burst',
    nameZh: '开锅蒸汽与金色星芒',
    category: 'dungeon_meshi_culinary',
    primaryHex: 0xfff8eb,
    secondaryHex: 0xf59e0b,
    emissiveHex: 0xffd166,
    durationSec: 1.12,
    rangeM: 3.2,
  }),
  vfx_wormwood_pacify_incense_cloud: Object.freeze({
    vfxId: 'vfx_wormwood_pacify_incense_cloud',
    nameZh: '苦艾驱虫草绿安魂烟雾场',
    category: 'ecological_counter',
    primaryHex: 0x4ade80,
    secondaryHex: 0x15803d,
    emissiveHex: 0xbbf7d0,
    durationSec: 1.04,
    rangeM: 3.8,
  }),
  vfx_tobias_silver_mirror_reflect_beam: Object.freeze({
    vfxId: 'vfx_tobias_silver_mirror_reflect_beam',
    nameZh: '托比亚斯水银镜盾反折石化银白棱光束',
    category: 'isekai_relic_counter',
    primaryHex: 0xe2e8f0,
    secondaryHex: 0x94a3b8,
    emissiveHex: 0xf8fafc,
    durationSec: 0.74,
    rangeM: 8.5,
  }),
  vfx_slime_gel_elastic_splash_net: Object.freeze({
    vfxId: 'vfx_slime_gel_elastic_splash_net',
    nameZh: '苍蓝史莱姆果冻飞溅与高弹凝胶束缚网',
    category: 'ecological_control',
    primaryHex: 0x38bdf8,
    secondaryHex: 0x0284c7,
    emissiveHex: 0x7dd3fc,
    durationSec: 0.88,
    rangeM: 3.4,
  }),
  vfx_holy_sword_dawnlight_excalibur_arc: Object.freeze({
    vfxId: 'vfx_holy_sword_dawnlight_excalibur_arc',
    nameZh: '勇者圣剑晓光十字金蓝破邪剑气弧',
    category: 'isekai_heroic_art',
    primaryHex: 0xfbbf24,
    secondaryHex: 0x2563eb,
    emissiveHex: 0xfef9c3,
    durationSec: 0.78,
    rangeM: 6.4,
  }),
  vfx_lagrange_astrolabe_time_stasis: Object.freeze({
    vfxId: 'vfx_lagrange_astrolabe_time_stasis',
    nameZh: '星野十九石齿轮与六芒微积分时空阻尼力场穹顶',
    category: 'isekai_chronomancy',
    primaryHex: 0xd97706,
    secondaryHex: 0x2dd4bf,
    emissiveHex: 0xfde68a,
    durationSec: 1.16,
    rangeM: 4.4,
  }),
  vfx_crimson_dragon_furnace_breath: Object.freeze({
    vfxId: 'vfx_crimson_dragon_furnace_breath',
    nameZh: '深渊炎龙熔金烈焰吐息锥与余烬爆裂',
    category: 'abyssal_draconic_breath',
    primaryHex: 0xea580c,
    secondaryHex: 0x991b1b,
    emissiveHex: 0xfacc15,
    durationSec: 0.96,
    rangeM: 7.6,
  }),
});

const ISEKAI_AND_CULINARY_VFX_ALIAS_MAP = Object.freeze({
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
  if (actionOrId && typeof actionOrId === 'object') {
    return (
      resolveIsekaiOrCulinaryVfxKind(actionOrId.vfxId) ||
      resolveIsekaiOrCulinaryVfxKind(actionOrId.vfxKey) ||
      resolveIsekaiOrCulinaryVfxKind(actionOrId.vfxKind) ||
      resolveIsekaiOrCulinaryVfxKind(actionOrId.id) ||
      null
    );
  }
  const key = String(actionOrId || '')
    .toLowerCase()
    .trim()
    .replace(/[\s-]+/g, '_');
  if (!key) return null;
  return ISEKAI_AND_CULINARY_VFX_ALIAS_MAP[key] || null;
}

const TACTICAL_OR_DARK_ACTION_TO_VFX_MAP = Object.freeze({
  hostile_cinder_obsidian_fissure: 'cinder_obsidian_fissure',
  cinder_obsidian_fissure: 'cinder_obsidian_fissure',
  hostile_redfang_bloodlust_wardrum: 'redfang_bloodlust_wardrum',
  redfang_bloodlust_wardrum: 'redfang_bloodlust_wardrum',
  hostile_sunken_bell_soul_deathfog: 'sunken_bell_soul_deathfog',
  sunken_bell_soul_deathfog: 'sunken_bell_soul_deathfog',
  hostile_frostbone_glacial_shatter: 'frostbone_glacial_shatter',
  frostbone_glacial_shatter: 'frostbone_glacial_shatter',
  hostile_blackwake_buckshot_grapple: 'blackwake_buckshot_grapple',
  blackwake_buckshot_grapple: 'blackwake_buckshot_grapple',
  act_warhorse_cavalry_charge: 'mount_warhorse_charge_shockwave',
  mount_warhorse_charge_shockwave: 'mount_warhorse_charge_shockwave',
  act_mounted_road_breakout: 'mount_road_breakout_dust',
  mount_road_breakout_dust: 'mount_road_breakout_dust',
  act_pack_donkey_pannier_supply: 'mount_pack_donkey_supply',
  mount_pack_donkey_supply: 'mount_pack_donkey_supply',
  act_aerial_raptor_wingblast: 'mount_griffon_sky_wingblast',
  mount_griffon_sky_wingblast: 'mount_griffon_sky_wingblast',
});

export function resolveHostileOrMountTacticalVfxKind(actionOrId) {
  if (actionOrId && typeof actionOrId === 'object') {
    return resolveHostileOrMountTacticalVfxKind(actionOrId.vfxKey || actionOrId.vfxKind || actionOrId.id || '');
  }
  const key = String(actionOrId || '')
    .toLowerCase()
    .trim()
    .replace(/[\s-]+/g, '_');
  return TACTICAL_OR_DARK_ACTION_TO_VFX_MAP[key] || null;
}

const WEAPON_ART_ID_TO_VFX_MAP = Object.freeze({
  // 1. Agile Build (迅捷流: slash_gale / iaido_flash)
  ws_swallow_slash: 'slash_gale',
  ws_iai_mist_sever: 'iaido_flash',
  ws_gliding_lunge: 'iaido_flash',
  ws_shadow_cross_flash: 'iaido_flash',
  ws_leaping_tomahawk: 'slash_gale',
  ws_raven_beak_strike: 'slash_gale',
  ws_crescent_sweep: 'slash_gale',
  ws_rapid_volley_shot: 'slash_gale',
  ws_repeating_burst: 'slash_gale',
  ws_verdant_gale_pulse: 'slash_gale',
  ws_buckler_parry_riposte: 'slash_gale',
  // 2. Heavy Sundering Build (破甲流: earth_shatter / sunder_shockwave)
  ws_armor_rend_cleave: 'earth_shatter',
  ws_mountain_sunder: 'earth_shatter',
  ws_estoc_impale: 'sunder_shockwave',
  ws_joint_breaker: 'sunder_shockwave',
  ws_earthsplitter_cleave: 'earth_shatter',
  ws_shieldbreaker_quake: 'earth_shatter',
  ws_pike_charge_impale: 'sunder_shockwave',
  ws_bodkin_pierce_shot: 'sunder_shockwave',
  ws_siege_arbalest_bolt: 'sunder_shockwave',
  ws_obsidian_pillar_slam: 'earth_shatter',
  ws_thurible_bell_crush: 'sunder_shockwave',
  ws_tower_fortress_ram: 'sunder_shockwave',
  // 3. Runic Conduit Build (导魔流: arcane_blade_wave / thunder_lance)
  ws_froststar_aura: 'arcane_blade_wave',
  ws_blazing_sword_wave: 'arcane_blade_wave',
  ws_arcane_blink_thrust: 'arcane_blade_wave',
  ws_umbral_ambush: 'arcane_blade_wave',
  ws_thunder_crash_axe: 'thunder_lance',
  ws_dawnfire_smite_blow: 'arcane_blade_wave',
  ws_astral_lance_dive: 'thunder_lance',
  ws_thundercloud_arrow: 'thunder_lance',
  ws_cryo_rail_shot: 'arcane_blade_wave',
  ws_astral_arcane_surge: 'arcane_blade_wave',
  ws_quick_star_ray: 'arcane_blade_wave',
  ws_sacred_censer_wave: 'arcane_blade_wave',
  ws_runic_aegis_pulse: 'arcane_blade_wave',
  // 4. Serrated Crimson Build (泣血流: crimson_whirlwind)
  ws_crimson_flurry: 'crimson_whirlwind',
  ws_flamberge_whirlwind: 'crimson_whirlwind',
  ws_venom_throat_reap: 'crimson_whirlwind',
  ws_hamstring_rampage: 'crimson_whirlwind',
  ws_bonecrusher_shock: 'crimson_whirlwind',
  ws_billhook_reap_pull: 'crimson_whirlwind',
  ws_barbed_pinning_arrow: 'crimson_whirlwind',
  ws_harpoon_bleed_bolt: 'crimson_whirlwind',
});

export function resolveWeaponArtVfxKind(actionOrId, buildType = '') {
  if (actionOrId && typeof actionOrId === 'object') {
    if (actionOrId.vfxKind) {
      const vk = String(actionOrId.vfxKind).toLowerCase().trim().replace(/[\s-]+/g, '_');
      if (WEAPON_ART_VFX_CATALOG_7.includes(vk)) return vk;
    }
    return resolveWeaponArtVfxKind(actionOrId.id || '', actionOrId.buildType || buildType);
  }
  const key = String(actionOrId || '')
    .toLowerCase()
    .trim()
    .replace(/[\s-]+/g, '_');

  if (WEAPON_ART_VFX_CATALOG_7.includes(key)) return key;
  if (WEAPON_ART_ID_TO_VFX_MAP[key]) return WEAPON_ART_ID_TO_VFX_MAP[key];

  if (key.includes('iaido_flash') || key.includes('iai_mist')) return 'iaido_flash';
  if (key.includes('slash_gale')) return 'slash_gale';
  if (key.includes('earth_shatter')) return 'earth_shatter';
  if (key.includes('sunder_shockwave')) return 'sunder_shockwave';
  if (key.includes('arcane_blade_wave')) return 'arcane_blade_wave';
  if (key.includes('thunder_lance')) return 'thunder_lance';
  if (key.includes('crimson_whirlwind')) return 'crimson_whirlwind';

  const b = String(buildType || '').toLowerCase().trim();
  if (key.startsWith('ws_')) {
    if (b === 'agile') return key.includes('iai') || key.includes('lunge') || key.includes('flash') ? 'iaido_flash' : 'slash_gale';
    if (b === 'heavy') return key.includes('impale') || key.includes('bolt') || key.includes('shot') || key.includes('ram') ? 'sunder_shockwave' : 'earth_shatter';
    if (b === 'runic') return key.includes('thunder') || key.includes('lance') ? 'thunder_lance' : 'arcane_blade_wave';
    if (b === 'serrated') return 'crimson_whirlwind';
  }
  return null;
}

/* ============================================================================
 * 0. Adaptive Boss Footprint, Anti-Clipping Standoff & 3D Telegraph Scaling
 * ========================================================================== */

export const BOSS_TELEGRAPH_TIER_PROFILES_3D = Object.freeze({
  standard: Object.freeze({
    id: 'standard',
    labelZh: '标准人形',
    telegraphMultiplier: 1.0,
    defaultArenaRadius: 14.0,
    calloutFontScale: 1.0,
    calloutFontSizePx: 18,
    calloutOffsetY: 1.85,
  }),
  large_elite: Object.freeze({
    id: 'large_elite',
    labelZh: '大型精英',
    telegraphMultiplier: 1.8,
    defaultArenaRadius: 24.0,
    calloutFontScale: 1.34,
    calloutFontSizePx: 24,
    calloutOffsetY: 3.15,
  }),
  huge_boss: Object.freeze({
    id: 'huge_boss',
    labelZh: '巨兽领主',
    telegraphMultiplier: 2.8,
    defaultArenaRadius: 34.0,
    calloutFontScale: 1.72,
    calloutFontSizePx: 31,
    calloutOffsetY: 4.85,
  }),
  colossal_titan: Object.freeze({
    id: 'colossal_titan',
    labelZh: '巨神古龙',
    telegraphMultiplier: 4.0,
    defaultArenaRadius: 44.0,
    calloutFontScale: 2.18,
    calloutFontSizePx: 39,
    calloutOffsetY: 6.65,
  }),
});

function _pickPositiveFinite(...candidates) {
  for (let i = 0; i < candidates.length; i++) {
    const v = Number(candidates[i]);
    if (Number.isFinite(v) && v > 0.05) return v;
  }
  return null;
}

/**
 * Dynamically extracts entity/group collision footprint radius:
 * Reads hitRadius || footprintRadius || bossRadius from unit records, Object3D.userData, or spatialProfile.
 * Humanoid default: 0.65m | Large elite: 1.8m~2.8m | Behemoth/Titan/Ancient Dragon: 3.6m~6.8m+.
 */
export function resolveActorFootprintRadius3D(entityOrGroup, fallbackRadius = 0.65) {
  if (typeof entityOrGroup === 'number' && Number.isFinite(entityOrGroup) && entityOrGroup > 0) {
    return Number(Math.max(0.25, entityOrGroup).toFixed(3));
  }
  if (!entityOrGroup || typeof entityOrGroup !== 'object') {
    return Number(Math.max(0.25, Number(fallbackRadius) || 0.65).toFixed(3));
  }

  const ud = entityOrGroup.userData || null;
  const sp = entityOrGroup.spatialProfile || ud?.spatialProfile || null;
  const unit = entityOrGroup.unit || ud?.unit || null;

  const explicit = _pickPositiveFinite(
    entityOrGroup.hitRadius,
    entityOrGroup.footprintRadius,
    entityOrGroup.bossRadius,
    entityOrGroup.collisionRadius,
    sp?.footprintRadius,
    sp?.hitRadius,
    ud?.hitRadius,
    ud?.footprintRadius,
    ud?.bossRadius,
    unit?.hitRadius,
    unit?.footprintRadius,
    unit?.bossRadius,
    entityOrGroup.capsuleRadius,
    sp?.capsuleRadius
  );
  if (explicit !== null) {
    return Number(Math.max(0.25, explicit).toFixed(3));
  }

  const sizeHint = String(
    entityOrGroup.sizeCategory ||
      entityOrGroup.scaleClass ||
      ud?.scaleClass ||
      sp?.scaleClass ||
      unit?.sizeCategory ||
      entityOrGroup.creatureArchetype ||
      unit?.creatureArchetype ||
      ''
  )
    .toLowerCase()
    .trim();

  const meshScale =
    _pickPositiveFinite(
      entityOrGroup.isObject3D ? Math.max(entityOrGroup.scale?.x || 1, entityOrGroup.scale?.z || 1) : null,
      typeof entityOrGroup.scale === 'number' ? entityOrGroup.scale : null,
      ud?.scale,
      unit?.scale
    ) || 1.0;

  if (
    sizeHint.includes('colossal') ||
    sizeHint.includes('gargantuan') ||
    sizeHint.includes('titan') ||
    sizeHint.includes('ancient_dragon') ||
    sizeHint.includes('dragon') ||
    sizeHint.includes('wyrm')
  ) {
    return Number(Math.max(3.6, Math.min(8.5, 5.8 * (meshScale >= 2.0 ? meshScale / 2.4 : 1.0))).toFixed(3));
  }
  if (sizeHint.includes('huge') || sizeHint.includes('behemoth') || sizeHint.includes('leviathan')) {
    return Number(Math.max(3.6, Math.min(6.8, 4.1 * (meshScale >= 1.7 ? meshScale / 2.0 : 1.0))).toFixed(3));
  }
  if (
    sizeHint.includes('large') ||
    sizeHint.includes('alpha_elite') ||
    sizeHint.includes('elite') ||
    sizeHint.includes('golem') ||
    sizeHint.includes('troll')
  ) {
    return Number(Math.max(1.8, Math.min(2.8, 2.15 * (meshScale >= 1.3 ? meshScale / 1.5 : 1.0))).toFixed(3));
  }
  if (sizeHint === 'tiny' || sizeHint === 'small' || sizeHint === 'critter') {
    return 0.48;
  }
  if (entityOrGroup.isBoss || unit?.isBoss || sizeHint === 'boss') {
    return Number(Math.max(1.8, Math.min(6.8, 1.85 * Math.max(1.0, meshScale))).toFixed(3));
  }
  if (meshScale >= 2.25) return Number(Math.min(6.8, 2.2 * meshScale).toFixed(3));
  if (meshScale >= 1.45) return Number(Math.min(2.8, 1.35 * meshScale).toFixed(3));

  return Number(Math.max(0.25, Number(fallbackRadius) || 0.65).toFixed(3));
}

function _extractWorldXZ(obj) {
  if (!obj) return { x: 0, y: 0, z: 0 };
  if (obj.position && typeof obj.position === 'object') {
    return {
      x: Number(obj.position.x) || 0,
      y: Number(obj.position.y) || 0,
      z: Number(obj.position.z) || 0,
    };
  }
  return {
    x: Number(obj.x) || 0,
    y: Number(obj.y) || 0,
    z: Number(obj.z) || 0,
  };
}

/**
 * 3D Kinematic Melee Engagement Standoff & Outer-Contour Anti-Clipping Solver.
 * Ensures melee rush, basic strike, and weapon-art lunges stop cleanly at:
 *   standoffDistance = attackerRadius + targetFootprintRadius + weaponReachMargin
 * preventing 100% of hero torso penetration into large/colossal Bosses.
 */
export function computeKinematicMeleeStandoff3D(attackerOrPos, targetOrGroup, options = {}) {
  const aPos = _extractWorldXZ(attackerOrPos);
  const tPos = _extractWorldXZ(targetOrGroup);

  const attackerRadius =
    _pickPositiveFinite(options.attackerRadius) ?? resolveActorFootprintRadius3D(attackerOrPos, 0.65);
  const targetFootprintRadius =
    _pickPositiveFinite(options.targetFootprintRadius, options.targetRadius) ??
    resolveActorFootprintRadius3D(targetOrGroup, 0.65);

  const baseWeaponRange = _pickPositiveFinite(options.weaponRange) ?? 1.8;
  const weaponReachMargin =
    options.weaponReachMargin !== undefined && options.weaponReachMargin !== null
      ? Math.max(0.18, Number(options.weaponReachMargin) || 0.42)
      : Number(Math.max(0.36, Math.min(1.1, 0.42 + Math.max(0, baseWeaponRange - 1.8) * 0.45)).toFixed(3));

  const minNonClippingDistance = Number((attackerRadius + targetFootprintRadius).toFixed(3));
  const standoffDistance = Number((minNonClippingDistance + weaponReachMargin).toFixed(3));
  const effectiveWeaponReach = Number(
    (Math.max(1.8, baseWeaponRange) + targetFootprintRadius + Math.max(0, attackerRadius - 0.65)).toFixed(3)
  );

  let dx = aPos.x - tPos.x;
  let dz = aPos.z - tPos.z;
  const currentCenterDistance = Math.hypot(dx, dz);
  if (currentCenterDistance < 1e-4) {
    const yaw = Number(options.approachYaw || 0);
    dx = Math.sin(yaw) || 0;
    dz = Math.cos(yaw) || 1;
    const len = Math.hypot(dx, dz) || 1;
    dx /= len;
    dz /= len;
  } else {
    dx /= currentCenterDistance;
    dz /= currentCenterDistance;
  }

  const stopPosition = {
    x: Number((tPos.x + dx * standoffDistance).toFixed(3)),
    y: Number((options.elevationY ?? aPos.y ?? tPos.y ?? 0).toFixed(3)),
    z: Number((tPos.z + dz * standoffDistance).toFixed(3)),
  };

  // Maximum forward kinematic lunge step allowed from current position without crossing outer contour
  const minKinematicBuffer = minNonClippingDistance + Math.min(0.18, weaponReachMargin * 0.4);
  const maxSafeLungeForward = Number(Math.max(0, currentCenterDistance - minKinematicBuffer).toFixed(3));
  const finalCenterDistance = Math.hypot(stopPosition.x - tPos.x, stopPosition.z - tPos.z);

  return {
    attackerRadius,
    targetFootprintRadius,
    weaponReachMargin,
    minNonClippingDistance,
    standoffDistance,
    effectiveWeaponReach,
    currentCenterDistance: Number(currentCenterDistance.toFixed(3)),
    finalCenterDistance: Number(finalCenterDistance.toFixed(3)),
    maxSafeLungeForward,
    torsoPenetrationMeters: Number(Math.max(0, minNonClippingDistance - finalCenterDistance).toFixed(4)),
    stopPosition,
  };
}

/**
 * Computes Boss-size adaptive 3D telegraph geometry dimensions (1.0x -> 1.8x -> 2.8x -> 4.0x)
 * matched to 60m~96m (arenaRadius 30m~48m) monumental Boss arenas + adaptive hit typography scale.
 */
export function resolveAdaptiveBossTelegraphProfile3D(bossEntityOrGroup, skillOptions = {}) {
  const bossRadius =
    _pickPositiveFinite(skillOptions.bossRadius, skillOptions.footprintRadius) ??
    resolveActorFootprintRadius3D(bossEntityOrGroup, 0.65);

  let tier = BOSS_TELEGRAPH_TIER_PROFILES_3D.standard;
  if (bossRadius >= 5.0) {
    tier = BOSS_TELEGRAPH_TIER_PROFILES_3D.colossal_titan;
  } else if (bossRadius >= 3.0) {
    tier = BOSS_TELEGRAPH_TIER_PROFILES_3D.huge_boss;
  } else if (bossRadius >= 1.5) {
    tier = BOSS_TELEGRAPH_TIER_PROFILES_3D.large_elite;
  }

  const ud = bossEntityOrGroup?.userData || null;
  const sp = bossEntityOrGroup?.spatialProfile || ud?.spatialProfile || null;
  const arenaDiameterInput = _pickPositiveFinite(skillOptions.arenaDiameter, bossEntityOrGroup?.arenaDiameter);
  const arenaRadius = Number(
    Math.max(
      tier.defaultArenaRadius,
      _pickPositiveFinite(
        skillOptions.arenaRadius,
        arenaDiameterInput ? arenaDiameterInput * 0.5 : null,
        bossEntityOrGroup?.arenaRadius,
        sp?.requiredArenaRadius,
        ud?.arenaRadius
      ) || Math.max(tier.defaultArenaRadius, bossRadius * 6.5)
    ).toFixed(2)
  );

  const rawPattern = String(skillOptions.pattern || skillOptions.shape || 'meteor_stomp')
    .toLowerCase()
    .trim();
  let pattern = 'meteor_stomp';
  if (rawPattern.includes('cone') || rawPattern.includes('breath')) {
    pattern = 'breath_cone';
  } else if (rawPattern.includes('cleave') || rawPattern.includes('sweep')) {
    pattern = 'cleave';
  } else if (rawPattern.includes('ring') || rawPattern.includes('annular') || rawPattern.includes('shockwave')) {
    pattern = 'shockwave_ring';
  }

  const mult = tier.telegraphMultiplier;
  const arenaMaxExtent = Math.max(8.0, arenaRadius * 0.84);
  const bossPos = _extractWorldXZ(skillOptions.origin || bossEntityOrGroup);
  const targetPos = skillOptions.targetPos || skillOptions.targetPoint || null;

  let yaw = Number(skillOptions.yaw);
  if (!Number.isFinite(yaw)) {
    if (targetPos) {
      const t = _extractWorldXZ(targetPos);
      const dx = t.x - bossPos.x;
      const dz = t.z - bossPos.z;
      yaw = dx * dx + dz * dz > 1e-5 ? Math.atan2(dx, dz) : Number(bossEntityOrGroup?.rotation?.y || 0);
    } else {
      yaw = Number(bossEntityOrGroup?.rotation?.y ?? bossEntityOrGroup?.facingAngleRad ?? 0);
    }
  }

  const fwdX = Math.sin(yaw);
  const fwdZ = Math.cos(yaw);

  let innerRadius = 0;
  let outerRadius = 3.6;
  let coneLength = 0;
  let angleDeg = 360;
  let anchorPos = { ...bossPos };

  if (pattern === 'breath_cone') {
    const baseLen = _pickPositiveFinite(skillOptions.baseLength, skillOptions.baseRadius) ?? 6.5;
    angleDeg = THREE.MathUtils.clamp(_pickPositiveFinite(skillOptions.angleDeg) ?? 72, 25, 150);
    const muzzleAdvance = bossRadius * 0.72;
    anchorPos = {
      x: Number((bossPos.x + fwdX * muzzleAdvance).toFixed(3)),
      y: bossPos.y,
      z: Number((bossPos.z + fwdZ * muzzleAdvance).toFixed(3)),
    };
    coneLength = Number(Math.min(arenaMaxExtent, Math.max(bossRadius * 1.65, baseLen * mult)).toFixed(3));
    outerRadius = coneLength;
  } else if (pattern === 'cleave') {
    const baseR = _pickPositiveFinite(skillOptions.baseRadius, skillOptions.baseLength) ?? 3.2;
    angleDeg = THREE.MathUtils.clamp(_pickPositiveFinite(skillOptions.angleDeg) ?? 150, 90, 220);
    outerRadius = Number(
      Math.min(arenaMaxExtent, Math.max(bossRadius + 1.8 * mult, baseR * mult + bossRadius * 0.45)).toFixed(3)
    );
    coneLength = outerRadius;
  } else if (pattern === 'shockwave_ring') {
    const baseBand = _pickPositiveFinite(skillOptions.bandWidth, skillOptions.baseRadius) ?? 2.8;
    innerRadius = Number(Math.max(1.2, bossRadius + 0.95).toFixed(3));
    outerRadius = Number(Math.min(arenaMaxExtent, innerRadius + baseBand * mult).toFixed(3));
  } else {
    const baseR = _pickPositiveFinite(skillOptions.baseRadius, skillOptions.radius) ?? 3.6;
    if (targetPos && skillOptions.anchorAtTarget) {
      anchorPos = _extractWorldXZ(targetPos);
    }
    outerRadius = Number(Math.min(arenaMaxExtent, Math.max(bossRadius * 1.45, baseR * mult)).toFixed(3));
  }

  return {
    pattern,
    tierId: tier.id,
    tierLabelZh: tier.labelZh,
    bossFootprintRadius: bossRadius,
    telegraphMultiplier: mult,
    arenaRadius,
    arenaDiameter: Number((arenaRadius * 2).toFixed(2)),
    anchorPos,
    yaw: Number(yaw.toFixed(4)),
    innerRadius,
    outerRadius,
    coneLength: coneLength || outerRadius,
    angleDeg,
    calloutFontScale: tier.calloutFontScale,
    calloutFontSizePx: tier.calloutFontSizePx,
    calloutOffsetY: Number(Math.max(tier.calloutOffsetY, bossRadius * 1.08 + 0.65).toFixed(2)),
  };
}

/**
 * Adaptive 3D floating damage & status callout typography scale helper for large/colossal Bosses.
 */
export function computeAdaptiveCombatCalloutStyle3D(targetEntityOrGroup, hitContext = {}) {
  const prof = resolveAdaptiveBossTelegraphProfile3D(targetEntityOrGroup);
  const emphasis = hitContext.isBreak ? 1.28 : hitContext.isCrit ? 1.16 : 1.0;
  const fontScale = Number((prof.calloutFontScale * emphasis).toFixed(3));
  return {
    tierId: prof.tierId,
    targetFootprintRadius: prof.bossFootprintRadius,
    fontScale,
    fontSizePx: Math.round(prof.calloutFontSizePx * emphasis),
    worldOffsetY: prof.calloutOffsetY,
  };
}

// Scratch math objects to eliminate temporary garbage collection inside hot update loops
const _v0 = new THREE.Vector3();
const _v1 = new THREE.Vector3();
const _v2 = new THREE.Vector3();
const _v3 = new THREE.Vector3();
const _v4 = new THREE.Vector3();
const _up = new THREE.Vector3(0, 1, 0);
const _fwdZ = new THREE.Vector3(0, 0, 1);
const _q0 = new THREE.Quaternion();
const _q1 = new THREE.Quaternion();
const _m0 = new THREE.Matrix4();
const _e0 = new THREE.Euler();
const _c0 = new THREE.Color();
const _c1 = new THREE.Color();
const _scaleVec = new THREE.Vector3();

function copyVec3(out, input, fallbackY = 0) {
  if (!input) {
    return out.set(0, fallbackY, 0);
  }
  if (input.isVector3) {
    return out.copy(input);
  }
  if (Array.isArray(input)) {
    return out.set(input[0] ?? 0, input[1] ?? fallbackY, input[2] ?? 0);
  }
  return out.set(input.x ?? 0, input.y ?? fallbackY, input.z ?? 0);
}

function toVec3Clone(input, fallbackY = 0) {
  return copyVec3(new THREE.Vector3(), input, fallbackY);
}

function easeOutCubic(t) {
  const u = 1 - THREE.MathUtils.clamp(t, 0, 1);
  return 1 - u * u * u;
}

function easeInCubic(t) {
  const u = THREE.MathUtils.clamp(t, 0, 1);
  return u * u * u;
}

function easeInOutSine(t) {
  const u = THREE.MathUtils.clamp(t, 0, 1);
  return -(Math.cos(Math.PI * u) - 1) * 0.5;
}

function easeOutBack(t, overshoot = 1.45) {
  const u = THREE.MathUtils.clamp(t, 0, 1) - 1;
  return 1 + u * u * ((overshoot + 1) * u + overshoot);
}

function quadraticBezierVec3(out, p0, p1, p2, t) {
  const omt = 1 - t;
  const c0 = omt * omt;
  const c1 = 2 * omt * t;
  const c2 = t * t;
  out.set(
    c0 * p0.x + c1 * p1.x + c2 * p2.x,
    c0 * p0.y + c1 * p1.y + c2 * p2.y,
    c0 * p0.z + c1 * p1.z + c2 * p2.z
  );
  return out;
}

/* ============================================================================
 * 1. Shared Static Procedural Micro-Voxel & Crystal Geometries (Allocated Once)
 * ========================================================================== */

function buildHexCrystalSpikeGeometry() {
  // 5-tier stepped 3D micro-voxel sharp ice spire + 3 flanking stepped ice crystal spurs (base y = 0, tip y = 1.04)
  const positions = [];
  const tiers = 5;
  const baseW = 0.22;
  for (let t = 0; t < tiers; t++) {
    const f0 = t / tiers;
    const f1 = (t + 1) / tiers;
    const w = baseW * (1.0 - f0 * 0.78);
    const ox = (t % 2 === 0 ? 1 : -1) * 0.016 * (1 - f0);
    pushMicroVoxelBox(positions, ox - w, f0, -w * 0.88, ox + w, f1, w * 0.88);
    if (t < 3) {
      pushMicroVoxelBox(positions, ox - w * 1.25, f0, -w * 0.36, ox + w * 1.25, f1 * 0.96, w * 0.36);
    }
  }
  pushMicroVoxelBox(positions, -0.31, 0.0, -0.10, -0.13, 0.42, 0.11);
  pushMicroVoxelBox(positions, 0.13, 0.0, -0.11, 0.30, 0.38, 0.10);
  pushMicroVoxelBox(positions, -0.10, 0.0, 0.12, 0.10, 0.32, 0.28);
  return finalizeMicroVoxelGeometry(positions);
}

function buildShieldGlassShardGeometry() {
  // 3-tier stepped micro-voxel glass-aegis shard plate on XY plane for BREAK burst
  const positions = [];
  pushMicroVoxelBox(positions, -0.15, -0.11, -0.018, 0.15, 0.08, 0.018);
  pushMicroVoxelBox(positions, -0.10, 0.08, -0.015, 0.09, 0.19, 0.015);
  pushMicroVoxelBox(positions, -0.08, -0.21, -0.015, 0.07, -0.11, 0.015);
  return finalizeMicroVoxelGeometry(positions);
}

function buildSacredRuneSwordGeometry() {
  // Merged 3D rune greatsword silhouette: blade + fuller tip + crossguard + pommel
  const positions = [];
  const pushBox = (x0, y0, z0, x1, y1, z1) => {
    const faces = [
      [x0, y0, z1, x1, y0, z1, x1, y1, z1, x0, y1, z1],
      [x1, y0, z0, x0, y0, z0, x0, y1, z0, x1, y1, z0],
      [x0, y1, z1, x1, y1, z1, x1, y1, z0, x0, y1, z0],
      [x0, y0, z0, x1, y0, z0, x1, y0, z1, x0, y0, z1],
      [x1, y0, z1, x1, y0, z0, x1, y1, z0, x1, y1, z1],
      [x0, y0, z0, x0, y0, z1, x0, y1, z1, x0, y1, z0],
    ];
    for (const f of faces) {
      positions.push(
        f[0], f[1], f[2], f[3], f[4], f[5], f[6], f[7], f[8],
        f[0], f[1], f[2], f[6], f[7], f[8], f[9], f[10], f[11]
      );
    }
  };

  // Pommel & grip
  pushBox(-0.045, -0.34, -0.025, 0.045, -0.26, 0.025);
  pushBox(-0.025, -0.26, -0.02, 0.025, -0.08, 0.02);
  // Winged crossguard
  pushBox(-0.19, -0.08, -0.028, 0.19, -0.025, 0.028);
  // Glowing rune blade + tapered crown
  pushBox(-0.055, -0.025, -0.016, 0.055, 0.56, 0.016);
  pushBox(-0.032, 0.56, -0.012, 0.032, 0.72, 0.012);

  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geom.computeVertexNormals();
  geom.computeBoundingSphere();
  return geom;
}

function buildArcaneMagicCircleOuterGeometry() {
  // 3D Outer Ring + 12 Radial Rune Teeth on XZ plane
  const positions = [];
  const pushFlatQuadXZ = (ax, az, bx, bz, cx, cz, dx, dz, y = 0) => {
    positions.push(
      ax, y, az, bx, y, bz, cx, y, cz,
      ax, y, az, cx, y, cz, dx, y, dz
    );
  };

  const segs = 48;
  const rIn = 0.88;
  const rOut = 1.0;
  for (let i = 0; i < segs; i++) {
    const a0 = (i / segs) * Math.PI * 2;
    const a1 = ((i + 1) / segs) * Math.PI * 2;
    pushFlatQuadXZ(
      Math.cos(a0) * rIn, Math.sin(a0) * rIn,
      Math.cos(a0) * rOut, Math.sin(a0) * rOut,
      Math.cos(a1) * rOut, Math.sin(a1) * rOut,
      Math.cos(a1) * rIn, Math.sin(a1) * rIn,
      0.01
    );
  }

  // Secondary inner rune band + 12 radial glyph ticks
  const r2In = 0.68;
  const r2Out = 0.73;
  for (let i = 0; i < segs; i++) {
    if (i % 4 === 3) continue; // Dashed rune segments
    const a0 = (i / segs) * Math.PI * 2;
    const a1 = ((i + 1) / segs) * Math.PI * 2;
    pushFlatQuadXZ(
      Math.cos(a0) * r2In, Math.sin(a0) * r2In,
      Math.cos(a0) * r2Out, Math.sin(a0) * r2Out,
      Math.cos(a1) * r2Out, Math.sin(a1) * r2Out,
      Math.cos(a1) * r2In, Math.sin(a1) * r2In,
      0.015
    );
  }

  for (let k = 0; k < 12; k++) {
    const ang = (k / 12) * Math.PI * 2;
    const w = 0.035;
    const ca = Math.cos(ang);
    const sa = Math.sin(ang);
    const px = -sa * w;
    const pz = ca * w;
    pushFlatQuadXZ(
      ca * 0.74 - px, sa * 0.74 - pz,
      ca * 0.87 - px, sa * 0.87 - pz,
      ca * 0.87 + px, sa * 0.87 + pz,
      ca * 0.74 + px, sa * 0.74 + pz,
      0.018
    );
  }

  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geom.computeBoundingSphere();
  return geom;
}

function buildArcaneMagicCircleInnerHexagramGeometry() {
  // Inscribed Dual-Triangle Hexagram Star + Inner Core Ring on XZ plane
  const positions = [];
  const pushBarXZ = (x0, z0, x1, z1, halfW, y = 0.024) => {
    const dx = x1 - x0;
    const dz = z1 - z0;
    const len = Math.max(1e-5, Math.hypot(dx, dz));
    const nx = (-dz / len) * halfW;
    const nz = (dx / len) * halfW;
    positions.push(
      x0 - nx, y, z0 - nz,
      x1 - nx, y, z1 - nz,
      x1 + nx, y, z1 + nz,
      x0 - nx, y, z0 - nz,
      x1 + nx, y, z1 + nz,
      x0 + nx, y, z0 + nz
    );
  };

  const rStar = 0.67;
  for (let tri = 0; tri < 2; tri++) {
    const offset = tri * (Math.PI / 3);
    for (let v = 0; v < 3; v++) {
      const a0 = offset + (v / 3) * Math.PI * 2;
      const a1 = offset + ((v + 1) / 3) * Math.PI * 2;
      pushBarXZ(
        Math.cos(a0) * rStar,
        Math.sin(a0) * rStar,
        Math.cos(a1) * rStar,
        Math.sin(a1) * rStar,
        0.026,
        0.024 + tri * 0.004
      );
    }
  }

  const segs = 24;
  for (let i = 0; i < segs; i++) {
    const a0 = (i / segs) * Math.PI * 2;
    const a1 = ((i + 1) / segs) * Math.PI * 2;
    pushBarXZ(
      Math.cos(a0) * 0.28,
      Math.sin(a0) * 0.28,
      Math.cos(a1) * 0.28,
      Math.sin(a1) * 0.28,
      0.022,
      0.028
    );
  }

  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geom.computeBoundingSphere();
  return geom;
}

function buildLotusMandalaGeometry() {
  // 8-Petal 3D Sacred Lotus Flower Ring gently curving upward at petal tips
  const positions = [];
  const petals = 8;
  for (let p = 0; p < petals; p++) {
    const baseAng = (p / petals) * Math.PI * 2;
    const leftAng = baseAng - 0.24;
    const rightAng = baseAng + 0.24;

    const r0 = 0.24;
    const rMid = 0.68;
    const rTip = 1.0;

    const bx = Math.cos(baseAng) * r0;
    const bz = Math.sin(baseAng) * r0;
    const lx = Math.cos(leftAng) * rMid;
    const lz = Math.sin(leftAng) * rMid;
    const rx = Math.cos(rightAng) * rMid;
    const rz = Math.sin(rightAng) * rMid;
    const tx = Math.cos(baseAng) * rTip;
    const tz = Math.sin(baseAng) * rTip;

    // Two triangles forming each 3D curved lotus petal
    positions.push(
      bx, 0.02, bz,
      lx, 0.08, lz,
      tx, 0.22, tz,
      bx, 0.02, bz,
      tx, 0.22, tz,
      rx, 0.08, rz
    );
  }
  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geom.computeVertexNormals();
  geom.computeBoundingSphere();
  return geom;
}

function pushMicroVoxelBox(positions, x0, y0, z0, x1, y1, z1) {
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

function buildMicroVoxelCrescentWaveGeometry() {
  // 3D volumetric stepped micro-voxel crescent sword-aura wave facing +Z on XZ plane
  const positions = [];
  const segs = 15;
  const halfSpan = Math.PI * 0.44;
  for (let i = 0; i < segs; i++) {
    const u = (i + 0.5) / segs;
    const ang = -halfSpan + u * halfSpan * 2.0;
    const profile = Math.sin(u * Math.PI);
    const rMid = 0.72 + 0.24 * profile;
    const radialThick = 0.08 + 0.22 * profile;
    const halfH = 0.022 + 0.052 * profile;
    const segW = 0.085;

    const cx = Math.sin(ang) * rMid;
    const cz = Math.cos(ang) * rMid - 0.55;

    // Main stepped micro-voxel crescent blade block
    pushMicroVoxelBox(
      positions,
      cx - segW,
      -halfH,
      cz - radialThick * 0.45,
      cx + segW,
      halfH,
      cz + radialThick * 0.55
    );

    // Leading razor micro-voxel crest tooth
    if (i % 2 === 1) {
      const tx = Math.sin(ang) * (rMid + radialThick * 0.56);
      const tz = Math.cos(ang) * (rMid + radialThick * 0.56) - 0.55;
      pushMicroVoxelBox(
        positions,
        tx - 0.042,
        -halfH * 0.55,
        tz - 0.042,
        tx + 0.042,
        halfH * 0.55,
        tz + 0.072
      );
    }
  }

  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geom.computeVertexNormals();
  geom.computeBoundingSphere();
  return geom;
}

function buildMicroVoxelCragClusterGeometry() {
  // 5-column stepped 3D micro-voxel fractured stone cluster erupting upward from y = 0..1.0
  const positions = [];
  // Central main bedrock monolith (3 stepped tiers)
  pushMicroVoxelBox(positions, -0.18, 0.0, -0.18, 0.18, 0.42, 0.18);
  pushMicroVoxelBox(positions, -0.13, 0.42, -0.13, 0.14, 0.76, 0.12);
  pushMicroVoxelBox(positions, -0.07, 0.76, -0.06, 0.08, 1.0, 0.07);
  // Flanking asymmetric micro-voxel rock blocks
  pushMicroVoxelBox(positions, -0.30, 0.0, -0.08, -0.12, 0.52, 0.14);
  pushMicroVoxelBox(positions, 0.12, 0.0, -0.15, 0.29, 0.46, 0.09);
  pushMicroVoxelBox(positions, -0.10, 0.0, 0.13, 0.15, 0.36, 0.30);
  pushMicroVoxelBox(positions, -0.14, 0.0, -0.29, 0.09, 0.31, -0.12);

  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geom.computeVertexNormals();
  geom.computeBoundingSphere();
  return geom;
}

function buildMicroVoxelRunicLanceGeometry() {
  // 3D stepped micro-voxel spiral dragon-lance oriented along +Z (-0.48..+0.96)
  const positions = [];
  // Rear grip shaft & octagonal micro-voxel vamplate hand-guard
  pushMicroVoxelBox(positions, -0.035, -0.035, -0.48, 0.035, 0.035, -0.12);
  pushMicroVoxelBox(positions, -0.20, -0.20, -0.12, 0.20, 0.20, -0.05);
  pushMicroVoxelBox(positions, -0.14, -0.14, -0.05, 0.14, 0.14, 0.03);

  // Tapered forward lance core + 8 spiral-stepped micro-voxel rune fins
  const tiers = 8;
  for (let i = 0; i < tiers; i++) {
    const f0 = i / tiers;
    const f1 = (i + 1) / tiers;
    const z0 = 0.03 + f0 * 0.78;
    const z1 = 0.03 + f1 * 0.78;
    const halfW = 0.105 * (1 - f0 * 0.72);
    pushMicroVoxelBox(positions, -halfW, -halfW, z0, halfW, halfW, z1);

    const spiralAng = i * 0.92;
    const fx = Math.cos(spiralAng) * (halfW + 0.055);
    const fy = Math.sin(spiralAng) * (halfW + 0.055);
    pushMicroVoxelBox(
      positions,
      fx - 0.032,
      fy - 0.032,
      z0,
      fx + 0.032,
      fy + 0.032,
      z1 + 0.02
    );
  }
  // Razor micro-voxel spearhead point
  pushMicroVoxelBox(positions, -0.022, -0.022, 0.81, 0.022, 0.022, 0.98);

  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geom.computeVertexNormals();
  geom.computeBoundingSphere();
  return geom;
}

function buildMicroVoxelBreakStarGeometry() {
  // 3D volumetric 8-point micro-voxel execution star-cross on XY plane
  const positions = [];
  // Central diamond voxel core
  pushMicroVoxelBox(positions, -0.14, -0.14, -0.07, 0.14, 0.14, 0.07);
  // 4 stepped cardinal razor rays (horizontal & vertical)
  const steps = 5;
  for (let s = 0; s < steps; s++) {
    const t0 = 0.14 + (s / steps) * 0.86;
    const t1 = 0.14 + ((s + 1) / steps) * 0.86;
    const w = 0.075 * (1 - (s / steps) * 0.74);
    const d = 0.048 * (1 - (s / steps) * 0.68);
    pushMicroVoxelBox(positions, t0, -w, -d, t1, w, d);
    pushMicroVoxelBox(positions, -t1, -w, -d, -t0, w, d);
    pushMicroVoxelBox(positions, -w, t0, -d, w, t1, d);
    pushMicroVoxelBox(positions, -w, -t1, -d, w, -t0, d);
  }
  // 4 diagonal stepped micro-voxel barbs
  for (let k = 1; k <= 3; k++) {
    const off = 0.13 * k;
    const sz = 0.052 * (1 - k * 0.2);
    pushMicroVoxelBox(positions, off - sz, off - sz, -sz, off + sz, off + sz, sz);
    pushMicroVoxelBox(positions, -off - sz, off - sz, -sz, -off + sz, off + sz, sz);
    pushMicroVoxelBox(positions, off - sz, -off - sz, -sz, off + sz, -off + sz, sz);
    pushMicroVoxelBox(positions, -off - sz, -off - sz, -sz, -off + sz, -off + sz, sz);
  }

  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geom.computeVertexNormals();
  geom.computeBoundingSphere();
  return geom;
}

function pushOrientedMicroVoxelBar3D(positions, ax, ay, az, bx, by, bz, halfW = 0.032, halfH = 0.032) {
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
    uz = 0;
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

function finalizeMicroVoxelGeometry(positions) {
  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geom.computeVertexNormals();
  geom.computeBoundingSphere();
  return geom;
}

function buildMicroVoxelHexagramArrayGeometry() {
  const positions = [];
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
      pushOrientedMicroVoxelBar3D(positions, x0, yLift, z0, x1, yLift, z1, 0.036, 0.022);
      pushMicroVoxelBox(positions, x0 - 0.055, -0.065, z0 - 0.055, x0 + 0.055, 0.075, z0 + 0.055);
    }
  }
  const segs = 12;
  for (let i = 0; i < segs; i++) {
    const a0 = (i / segs) * Math.PI * 2;
    const a1 = ((i + 1) / segs) * Math.PI * 2;
    pushOrientedMicroVoxelBar3D(
      positions,
      Math.cos(a0) * 0.96, 0, Math.sin(a0) * 0.96,
      Math.cos(a1) * 0.96, 0, Math.sin(a1) * 0.96,
      0.030, 0.024
    );
  }
  return finalizeMicroVoxelGeometry(positions);
}

function buildMicroVoxelRuneGlyphGeometry() {
  const positions = [];
  pushMicroVoxelBox(positions, -0.14, -0.22, -0.025, -0.09, 0.22, 0.025);
  pushMicroVoxelBox(positions, 0.09, -0.22, -0.025, 0.14, 0.22, 0.025);
  pushMicroVoxelBox(positions, -0.14, 0.17, -0.025, 0.14, 0.22, 0.025);
  pushMicroVoxelBox(positions, -0.14, -0.22, -0.025, 0.14, -0.17, 0.025);
  pushMicroVoxelBox(positions, -0.045, -0.055, -0.035, 0.045, 0.055, 0.035);
  pushMicroVoxelBox(positions, -0.09, -0.018, -0.02, 0.09, 0.018, 0.02);
  return finalizeMicroVoxelGeometry(positions);
}

function buildMicroVoxelSteamPuffGeometry() {
  const positions = [];
  pushMicroVoxelBox(positions, -0.24, -0.18, -0.22, 0.24, 0.20, 0.22);
  pushMicroVoxelBox(positions, -0.38, -0.10, -0.14, -0.14, 0.14, 0.15);
  pushMicroVoxelBox(positions, 0.14, -0.12, -0.15, 0.37, 0.13, 0.14);
  pushMicroVoxelBox(positions, -0.15, 0.12, -0.15, 0.16, 0.34, 0.15);
  pushMicroVoxelBox(positions, -0.16, -0.11, 0.14, 0.15, 0.13, 0.36);
  pushMicroVoxelBox(positions, -0.15, -0.11, -0.35, 0.14, 0.12, -0.14);
  pushMicroVoxelBox(positions, -0.12, -0.28, -0.12, 0.12, -0.14, 0.12);
  return finalizeMicroVoxelGeometry(positions);
}

function buildMicroVoxelGourmetStarGeometry() {
  const positions = [];
  pushMicroVoxelBox(positions, -0.09, -0.09, -0.09, 0.09, 0.09, 0.09);
  pushMicroVoxelBox(positions, -0.34, -0.04, -0.04, 0.34, 0.04, 0.04);
  pushMicroVoxelBox(positions, -0.04, -0.38, -0.04, 0.04, 0.38, 0.04);
  pushMicroVoxelBox(positions, -0.04, -0.04, -0.34, 0.04, 0.04, 0.34);
  return finalizeMicroVoxelGeometry(positions);
}

function buildMicroVoxelIncenseWardFrameGeometry() {
  const positions = [];
  const sides = 8;
  for (let i = 0; i < sides; i++) {
    const a0 = (i / sides) * Math.PI * 2;
    const a1 = ((i + 1) / sides) * Math.PI * 2;
    const x0 = Math.cos(a0);
    const z0 = Math.sin(a0);
    const x1 = Math.cos(a1);
    const z1 = Math.sin(a1);
    pushOrientedMicroVoxelBar3D(positions, x0, 0.03, z0, x1, 0.03, z1, 0.042, 0.028);
    pushMicroVoxelBox(positions, x0 - 0.055, 0.0, z0 - 0.055, x0 + 0.055, 0.16, z0 + 0.055);
  }
  return finalizeMicroVoxelGeometry(positions);
}

function buildMicroVoxelMirrorShieldGeometry() {
  const positions = [];
  pushMicroVoxelBox(positions, -0.44, -0.56, -0.03, 0.44, 0.56, 0.03);
  pushMicroVoxelBox(positions, -0.56, -0.40, -0.02, -0.42, 0.40, 0.08);
  pushMicroVoxelBox(positions, 0.42, -0.40, -0.02, 0.56, 0.40, 0.08);
  pushMicroVoxelBox(positions, -0.40, 0.52, -0.02, 0.40, 0.66, 0.08);
  pushMicroVoxelBox(positions, -0.36, -0.68, -0.02, 0.36, -0.52, 0.08);
  pushMicroVoxelBox(positions, -0.14, -0.18, 0.03, 0.14, 0.18, 0.10);
  return finalizeMicroVoxelGeometry(positions);
}

function buildMicroVoxelRefractBeamGeometry() {
  const positions = [];
  pushMicroVoxelBox(positions, -0.075, -0.075, 0.0, 0.075, 0.075, 1.0);
  pushMicroVoxelBox(positions, -0.115, -0.028, 0.04, 0.115, 0.028, 0.96);
  pushMicroVoxelBox(positions, -0.028, -0.115, 0.04, 0.028, 0.115, 0.96);
  for (let k = 0; k < 5; k++) {
    const zc = 0.12 + k * 0.18;
    pushMicroVoxelBox(positions, -0.16, -0.16, zc - 0.022, 0.16, 0.16, zc + 0.022);
  }
  return finalizeMicroVoxelGeometry(positions);
}

function buildMicroVoxelSlimeElasticNetGeometry() {
  const positions = [];
  const ribs = 6;
  for (let i = 0; i < ribs; i++) {
    const ang = (i / ribs) * Math.PI * 2;
    const ca = Math.cos(ang);
    const sa = Math.sin(ang);
    pushOrientedMicroVoxelBar3D(positions, 0, 0.92, 0, ca * 0.52, 0.74, sa * 0.52, 0.032, 0.032);
    pushOrientedMicroVoxelBar3D(positions, ca * 0.52, 0.74, sa * 0.52, ca * 0.88, 0.38, sa * 0.88, 0.034, 0.034);
    pushOrientedMicroVoxelBar3D(positions, ca * 0.88, 0.38, sa * 0.88, ca * 1.02, 0.02, sa * 1.02, 0.036, 0.036);
    pushMicroVoxelBox(
      positions,
      ca * 1.02 - 0.075, 0.0, sa * 1.02 - 0.075,
      ca * 1.02 + 0.075, 0.15, sa * 1.02 + 0.075
    );
  }
  for (const [rHoop, yHoop] of [[0.54, 0.72], [0.90, 0.36]]) {
    for (let i = 0; i < ribs; i++) {
      const a0 = (i / ribs) * Math.PI * 2;
      const a1 = ((i + 1) / ribs) * Math.PI * 2;
      pushOrientedMicroVoxelBar3D(
        positions,
        Math.cos(a0) * rHoop, yHoop, Math.sin(a0) * rHoop,
        Math.cos(a1) * rHoop, yHoop, Math.sin(a1) * rHoop,
        0.028, 0.028
      );
    }
  }
  return finalizeMicroVoxelGeometry(positions);
}

function buildMicroVoxelExcaliburCrossArcGeometry() {
  const positions = [];
  const segs = 17;
  const halfSpan = Math.PI * 0.48;
  for (let i = 0; i < segs; i++) {
    const u = (i + 0.5) / segs;
    const ang = -halfSpan + u * halfSpan * 2.0;
    const profile = Math.sin(u * Math.PI);
    const rMid = 0.78 + 0.28 * profile;
    const thick = 0.10 + 0.24 * profile;
    const halfH = 0.030 + 0.065 * profile;
    const cx = Math.sin(ang) * rMid;
    const cz = Math.cos(ang) * rMid - 0.52;
    pushMicroVoxelBox(positions, cx - 0.09, -halfH, cz - thick * 0.45, cx + 0.09, halfH, cz + thick * 0.55);
  }
  pushMicroVoxelBox(positions, -0.065, -0.58, 0.42, 0.065, 0.58, 0.56);
  pushMicroVoxelBox(positions, -0.46, -0.065, 0.40, 0.46, 0.065, 0.54);
  return finalizeMicroVoxelGeometry(positions);
}

function buildMicroVoxelAstrolabeGear19Geometry() {
  const positions = [];
  const teeth = 19;
  const rRim = 0.84;
  const rInner = 0.34;
  for (let i = 0; i < teeth; i++) {
    const a0 = (i / teeth) * Math.PI * 2;
    const a1 = ((i + 1) / teeth) * Math.PI * 2;
    const am = (a0 + a1) * 0.5;
    pushOrientedMicroVoxelBar3D(
      positions,
      Math.cos(a0) * rRim, 0, Math.sin(a0) * rRim,
      Math.cos(a1) * rRim, 0, Math.sin(a1) * rRim,
      0.048, 0.032
    );
    const tx = Math.cos(am) * (rRim + 0.11);
    const tz = Math.sin(am) * (rRim + 0.11);
    pushMicroVoxelBox(positions, tx - 0.044, -0.036, tz - 0.044, tx + 0.044, 0.036, tz + 0.044);
    const jx = Math.cos(am) * 0.64;
    const jz = Math.sin(am) * 0.64;
    pushMicroVoxelBox(positions, jx - 0.028, -0.045, jz - 0.028, jx + 0.028, 0.045, jz + 0.028);
  }
  for (let s = 0; s < 6; s++) {
    const ang = (s / 6) * Math.PI * 2;
    pushOrientedMicroVoxelBar3D(
      positions,
      Math.cos(ang) * rInner, 0, Math.sin(ang) * rInner,
      Math.cos(ang) * rRim, 0, Math.sin(ang) * rRim,
      0.028, 0.024
    );
  }
  return finalizeMicroVoxelGeometry(positions);
}

function buildMicroVoxelFacetedStasisDomeGeometry() {
  const positions = [];
  const sides = 8;
  const tiers = [
    [1.00, 0.02],
    [0.86, 0.44],
    [0.52, 0.78],
    [0.00, 0.98],
  ];
  for (let t = 0; t < tiers.length - 1; t++) {
    const [r0, y0] = tiers[t];
    const [r1, y1] = tiers[t + 1];
    for (let i = 0; i < sides; i++) {
      const a0 = (i / sides) * Math.PI * 2;
      const a1 = ((i + 1) / sides) * Math.PI * 2;
      pushOrientedMicroVoxelBar3D(
        positions,
        Math.cos(a0) * r0, y0, Math.sin(a0) * r0,
        Math.cos(a0) * r1, y1, Math.sin(a0) * r1,
        0.024, 0.024
      );
      if (r0 > 0.01) {
        pushOrientedMicroVoxelBar3D(
          positions,
          Math.cos(a0) * r0, y0, Math.sin(a0) * r0,
          Math.cos(a1) * r0, y0, Math.sin(a1) * r0,
          0.024, 0.024
        );
      }
    }
  }
  return finalizeMicroVoxelGeometry(positions);
}

function buildMicroVoxelDragonBreathWedgeGeometry() {
  const positions = [];
  const slices = 6;
  for (let s = 0; s < slices; s++) {
    const f0 = s / slices;
    const f1 = (s + 1) / slices;
    const z0 = f0;
    const z1 = f1;
    const halfW = 0.09 + f1 * 0.46;
    const halfH = 0.08 + f1 * 0.34;
    pushMicroVoxelBox(positions, -halfW * 0.68, -halfH * 0.68, z0, halfW * 0.68, halfH * 0.68, z1);
    const off = halfW * 0.72;
    const sz = 0.05 + f1 * 0.11;
    pushMicroVoxelBox(positions, off - sz, -sz, z0 + 0.02, off + sz, sz, z1);
    pushMicroVoxelBox(positions, -off - sz, -sz, z0 + 0.02, -off + sz, sz, z1);
    pushMicroVoxelBox(positions, -sz, halfH * 0.68 - sz, z0 + 0.02, sz, halfH * 0.68 + sz, z1);
  }
  return finalizeMicroVoxelGeometry(positions);
}

function buildMicroVoxelBoxGeo(wx = 0.12, wy = 0.12, wz = 0.12) {
  const positions = [];
  pushMicroVoxelBox(positions, -wx * 0.5, -wy * 0.5, -wz * 0.5, wx * 0.5, wy * 0.5, wz * 0.5);
  return finalizeMicroVoxelGeometry(positions);
}

function buildMicroVoxelCrossCrystalGeo(radius = 1.0) {
  const positions = [];
  const c = radius * 0.52;
  const t = radius * 0.30;
  pushMicroVoxelBox(positions, -c, -c, -c, c, c, c);
  pushMicroVoxelBox(positions, -radius, -t, -t, radius, t, t);
  pushMicroVoxelBox(positions, -t, -radius, -t, t, radius, t);
  pushMicroVoxelBox(positions, -t, -t, -radius, t, t, radius);
  return finalizeMicroVoxelGeometry(positions);
}

function buildSteppedMicroVoxelSphereGeo(radius = 1.0, halfSteps = 3) {
  const positions = [];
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
          pushMicroVoxelBox(
            positions,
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
        pushMicroVoxelBox(
          positions,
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
  return finalizeMicroVoxelGeometry(positions);
}

function buildSteppedMicroVoxelRingXZGeo(
  rInner = 0.76,
  rOuter = 1.0,
  segments = 24,
  halfH = 0.024,
  startYaw = 0,
  spanYaw = Math.PI * 2
) {
  const positions = [];
  const rMid = (rInner + rOuter) * 0.5;
  const halfRadial = Math.max(0.015, (rOuter - rInner) * 0.5);
  for (let i = 0; i < segments; i++) {
    const a0 = startYaw + (i / segments) * spanYaw;
    const a1 = startYaw + ((i + 1) / segments) * spanYaw;
    const yStep = (i % 2 === 0 ? 1 : -1) * halfH * 0.14;
    pushOrientedMicroVoxelBar3D(
      positions,
      Math.sin(a0) * rMid,
      yStep,
      Math.cos(a0) * rMid,
      Math.sin(a1) * rMid,
      yStep,
      Math.cos(a1) * rMid,
      halfRadial,
      halfH
    );
  }
  return finalizeMicroVoxelGeometry(positions);
}

function buildSteppedMicroVoxelSectorFillXZGeo(spanRad = Math.PI * 2, halfGrid = 7, halfH = 0.012) {
  const positions = [];
  const n = Math.max(4, halfGrid | 0);
  const step = 1.0 / n;
  const fullCircle = spanRad >= Math.PI * 1.999;
  const cosLimit = fullCircle ? -2.0 : Math.cos(spanRad * 0.5);
  for (let iz = -n; iz < n; iz++) {
    const zc = (iz + 0.5) * step;
    let runStart = null;
    for (let ix = -n; ix < n; ix++) {
      const xc = (ix + 0.5) * step;
      const dist = Math.hypot(xc, zc);
      const inSector =
        dist <= 1.0 &&
        (fullCircle || (dist < 1e-5 ? true : zc / dist >= cosLimit));
      if (inSector && runStart === null) {
        runStart = ix;
      } else if (!inSector && runStart !== null) {
        pushMicroVoxelBox(
          positions,
          runStart * step,
          -halfH,
          iz * step,
          ix * step,
          halfH,
          (iz + 1) * step
        );
        runStart = null;
      }
    }
    if (runStart !== null) {
      pushMicroVoxelBox(
        positions,
        runStart * step,
        -halfH,
        iz * step,
        n * step,
        halfH,
        (iz + 1) * step
      );
    }
  }
  return finalizeMicroVoxelGeometry(positions);
}

function buildSteppedMicroVoxelHollowPillarYGeo(radius = 1.0, height = 1.0, sides = 14, wallHalf = 0.048) {
  const positions = [];
  const y0 = -height * 0.5;
  const tiers = 3;
  const tierH = height / tiers;
  for (let i = 0; i < sides; i++) {
    const a0 = (i / sides) * Math.PI * 2;
    const a1 = ((i + 1) / sides) * Math.PI * 2;
    const x0 = Math.cos(a0) * radius;
    const z0 = Math.sin(a0) * radius;
    const x1 = Math.cos(a1) * radius;
    const z1 = Math.sin(a1) * radius;
    for (let t = 0; t < tiers; t++) {
      const yc = y0 + (t + 0.5) * tierH;
      pushOrientedMicroVoxelBar3D(positions, x0, yc, z0, x1, yc, z1, wallHalf, tierH * 0.48);
    }
  }
  return finalizeMicroVoxelGeometry(positions);
}

function buildSteppedMicroVoxelFlutedColumnYGeo(radius = 1.0, height = 1.0) {
  const positions = [];
  const hy = height * 0.5;
  const c = radius * 0.72;
  const fin = radius * 1.0;
  const finT = radius * 0.34;
  pushMicroVoxelBox(positions, -c, -hy, -c, c, hy, c);
  pushMicroVoxelBox(positions, -fin, -hy * 0.96, -finT, fin, hy * 0.96, finT);
  pushMicroVoxelBox(positions, -finT, -hy * 0.96, -fin, finT, hy * 0.96, fin);
  return finalizeMicroVoxelGeometry(positions);
}

function buildV19EightSchoolVoxelGeometries() {
  // 1. Fire sigil & ember bed
  const fireSigil = [];
  for (let i = 0; i < 16; i++) {
    const a0 = (i / 16) * Math.PI * 2;
    const a1 = ((i + 1) / 16) * Math.PI * 2;
    pushOrientedMicroVoxelBar3D(
      fireSigil,
      Math.cos(a0) * 0.94, 0.02, Math.sin(a0) * 0.94,
      Math.cos(a1) * 0.94, 0.02, Math.sin(a1) * 0.94,
      0.042, 0.024
    );
    if (i % 2 === 0) {
      const am = (a0 + a1) * 0.5;
      pushOrientedMicroVoxelBar3D(
        fireSigil,
        Math.cos(am) * 0.56, 0.03, Math.sin(am) * 0.56,
        Math.cos(am) * 1.08, 0.05, Math.sin(am) * 1.08,
        0.032, 0.022
      );
    }
  }
  const emberBed = [];
  for (let i = 0; i < 18; i++) {
    const ang = i * 2.39996;
    const r = 0.14 + Math.sqrt((i + 0.5) / 18) * 0.84;
    const cx = Math.cos(ang) * r;
    const cz = Math.sin(ang) * r;
    const hw = 0.056 + (i % 3) * 0.026;
    const hh = 0.016 + (i % 4) * 0.010;
    pushMicroVoxelBox(emberBed, cx - hw, 0.0, cz - hw, cx + hw, hh * 2.0, cz + hw);
  }

  // 2. Frost snowflake & rime crust
  const snow = [];
  for (let arm = 0; arm < 6; arm++) {
    const ang = (arm / 6) * Math.PI * 2;
    const ca = Math.cos(ang);
    const sa = Math.sin(ang);
    pushOrientedMicroVoxelBar3D(snow, 0, 0.024, 0, ca * 1.02, 0.024, sa * 1.02, 0.032, 0.020);
    for (const br of [0.46, 0.74]) {
      const bx = ca * br;
      const bz = sa * br;
      pushOrientedMicroVoxelBar3D(snow, bx, 0.028, bz, bx + Math.cos(ang + Math.PI / 3) * 0.24, 0.028, bz + Math.sin(ang + Math.PI / 3) * 0.24, 0.024, 0.018);
      pushOrientedMicroVoxelBar3D(snow, bx, 0.028, bz, bx + Math.cos(ang - Math.PI / 3) * 0.24, 0.028, bz + Math.sin(ang - Math.PI / 3) * 0.24, 0.024, 0.018);
    }
    const nextAng = ((arm + 1) / 6) * Math.PI * 2;
    pushOrientedMicroVoxelBar3D(snow, ca * 0.86, 0.02, sa * 0.86, Math.cos(nextAng) * 0.86, 0.02, Math.sin(nextAng) * 0.86, 0.026, 0.018);
  }

  const rime = [];
  for (let i = 0; i < 6; i++) {
    const a0 = (i / 6) * Math.PI * 2;
    const a1 = ((i + 1) / 6) * Math.PI * 2;
    pushOrientedMicroVoxelBar3D(rime, Math.cos(a0) * 0.82, 0.012, Math.sin(a0) * 0.82, Math.cos(a1) * 0.82, 0.012, Math.sin(a1) * 0.82, 0.09, 0.012);
    const sx = Math.cos(a0) * (0.32 + (i % 2) * 0.34);
    const sz = Math.sin(a0) * (0.32 + (i % 2) * 0.34);
    const sh = 0.12 + (i % 3) * 0.045;
    pushMicroVoxelBox(rime, sx - 0.048, 0.0, sz - 0.048, sx + 0.048, sh * 0.55, sz + 0.048);
    pushMicroVoxelBox(rime, sx - 0.026, sh * 0.55, sz - 0.026, sx + 0.026, sh, sz + 0.026);
  }
  pushMicroVoxelBox(rime, -0.36, 0.0, -0.36, 0.36, 0.018, 0.36);

  // 3. Storm volumetric zig-zag branched voxel bolt (+Z 0..1) & vitrified scar
  const zigBolt = [];
  const zigNodes = [
    [0.0, 0.0, 0.0],
    [0.13, 0.08, 0.16],
    [-0.15, -0.07, 0.33],
    [0.17, 0.11, 0.51],
    [-0.12, -0.09, 0.68],
    [0.10, 0.06, 0.84],
    [0.0, 0.0, 1.0],
  ];
  for (let i = 0; i < zigNodes.length - 1; i++) {
    const a = zigNodes[i];
    const b = zigNodes[i + 1];
    pushOrientedMicroVoxelBar3D(zigBolt, a[0], a[1], a[2], b[0], b[1], b[2], 0.032, 0.032);
    if (i === 1 || i === 3 || i === 4) {
      const side = i % 2 === 0 ? -1 : 1;
      pushOrientedMicroVoxelBar3D(zigBolt, b[0], b[1], b[2], b[0] + side * 0.26, b[1] - 0.16, b[2] + 0.12, 0.018, 0.018);
    }
  }

  const scar = [];
  for (let arm = 0; arm < 7; arm++) {
    const ang = (arm / 7) * Math.PI * 2 + 0.2;
    const mx = Math.cos(ang + 0.18) * 0.48;
    const mz = Math.sin(ang + 0.18) * 0.48;
    const ex = Math.cos(ang - 0.14) * 0.96;
    const ez = Math.sin(ang - 0.14) * 0.96;
    pushOrientedMicroVoxelBar3D(scar, 0, 0.014, 0, mx, 0.018, mz, 0.034, 0.016);
    pushOrientedMicroVoxelBar3D(scar, mx, 0.018, mz, ex, 0.012, ez, 0.022, 0.014);
  }
  pushMicroVoxelBox(scar, -0.15, 0.0, -0.15, 0.15, 0.04, 0.15);

  // 4. Arcane polyhedral crystal ring & star residue
  const polyRing = [];
  for (let i = 0; i < 8; i++) {
    const ang = (i / 8) * Math.PI * 2;
    const nextAng = ((i + 1) / 8) * Math.PI * 2;
    const cx = Math.cos(ang) * 0.88;
    const cz = Math.sin(ang) * 0.88;
    const cy = (i % 2 === 0 ? 1 : -1) * 0.06;
    pushMicroVoxelBox(polyRing, cx - 0.075, cy - 0.075, cz - 0.075, cx + 0.075, cy + 0.075, cz + 0.075);
    pushMicroVoxelBox(polyRing, cx - 0.042, cy - 0.13, cz - 0.042, cx + 0.042, cy + 0.13, cz + 0.042);
    pushOrientedMicroVoxelBar3D(polyRing, cx, cy, cz, Math.cos(nextAng) * 0.88, -cy, Math.sin(nextAng) * 0.88, 0.022, 0.022);
  }

  const starResidue = [];
  for (let i = 0; i < 8; i++) {
    const ang = (i / 8) * Math.PI * 2;
    const rTip = i % 2 === 0 ? 0.96 : 0.58;
    pushOrientedMicroVoxelBar3D(starResidue, 0, 0.016, 0, Math.cos(ang) * rTip, 0.016, Math.sin(ang) * rTip, 0.028, 0.014);
  }

  // 5. Radiant light feather & golden cross ground seal
  const feather = [];
  pushMicroVoxelBox(feather, -0.016, -0.18, -0.012, 0.016, 0.20, 0.012);
  pushMicroVoxelBox(feather, -0.065, -0.06, -0.008, 0.065, 0.14, 0.008);
  pushMicroVoxelBox(feather, -0.042, 0.14, -0.008, 0.042, 0.24, 0.008);

  const crossSeal = [];
  pushMicroVoxelBox(crossSeal, -0.13, 0.0, -0.94, 0.13, 0.032, 0.94);
  pushMicroVoxelBox(crossSeal, -0.78, 0.0, -0.13, 0.78, 0.032, 0.13);
  for (let i = 0; i < 12; i++) {
    const a0 = (i / 12) * Math.PI * 2;
    const a1 = ((i + 1) / 12) * Math.PI * 2;
    pushOrientedMicroVoxelBar3D(crossSeal, Math.cos(a0) * 0.84, 0.02, Math.sin(a0) * 0.84, Math.cos(a1) * 0.84, 0.02, Math.sin(a1) * 0.84, 0.030, 0.018);
  }

  // 6. Nature coiling thorn vine, flower petal & mossy roots
  const vine = [];
  for (let i = 0; i < 10; i++) {
    const f0 = i / 10;
    const f1 = (i + 1) / 10;
    const a0 = f0 * Math.PI * 2.6;
    const a1 = f1 * Math.PI * 2.6;
    const r0 = 0.26 * (1 - f0 * 0.55);
    const r1 = 0.26 * (1 - f1 * 0.55);
    const x1 = Math.cos(a1) * r1;
    const z1 = Math.sin(a1) * r1;
    pushOrientedMicroVoxelBar3D(vine, Math.cos(a0) * r0, f0, Math.sin(a0) * r0, x1, f1, z1, 0.046 * (1 - f0 * 0.35), 0.046 * (1 - f0 * 0.35));
    if (i % 2 === 1) {
      pushMicroVoxelBox(vine, x1 - 0.075, f1 - 0.025, z1 - 0.025, x1 + 0.075, f1 + 0.035, z1 + 0.025);
    }
  }

  const petal = [];
  pushMicroVoxelBox(petal, -0.055, -0.012, -0.075, 0.055, 0.012, 0.075);
  pushMicroVoxelBox(petal, -0.085, -0.010, -0.035, 0.085, 0.014, 0.045);

  const moss = [];
  for (let i = 0; i < 6; i++) {
    const ang = (i / 6) * Math.PI * 2;
    pushOrientedMicroVoxelBar3D(moss, 0, 0.02, 0, Math.cos(ang) * 0.92, 0.01, Math.sin(ang) * 0.92, 0.038, 0.018);
    const mx = Math.cos(ang + 0.32) * 0.54;
    const mz = Math.sin(ang + 0.32) * 0.54;
    pushMicroVoxelBox(moss, mx - 0.09, 0.0, mz - 0.09, mx + 0.09, 0.028, mz + 0.09);
  }

  // 7. Shadow soul vortex, stepped bone spike & necrotic ash
  const vortex = [];
  for (let i = 0; i < 10; i++) {
    const a0 = (i / 10) * Math.PI * 2;
    const a1 = ((i + 1) / 10) * Math.PI * 2;
    pushOrientedMicroVoxelBar3D(vortex, Math.cos(a0) * 0.88, 0.05, Math.sin(a0) * 0.88, Math.cos(a1) * 0.72, 0.38, Math.sin(a1) * 0.72, 0.040, 0.028);
  }

  const bone = [];
  pushMicroVoxelBox(bone, -0.13, 0.0, -0.13, 0.13, 0.30, 0.13);
  pushMicroVoxelBox(bone, -0.10, 0.30, -0.09, 0.10, 0.62, 0.11);
  pushMicroVoxelBox(bone, -0.065, 0.62, -0.05, 0.065, 0.88, 0.09);
  pushMicroVoxelBox(bone, -0.032, 0.88, -0.02, 0.032, 1.06, 0.06);
  pushMicroVoxelBox(bone, -0.20, 0.18, -0.04, 0.20, 0.25, 0.04);

  const ash = [];
  for (let i = 0; i < 14; i++) {
    const ang = i * 2.15;
    const r = 0.16 + ((i * 0.618) % 1) * 0.78;
    const ax = Math.cos(ang) * r;
    const az = Math.sin(ang) * r;
    pushMicroVoxelBox(ash, ax - 0.08, 0.0, az - 0.08, ax + 0.08, 0.022 + (i % 3) * 0.01, az + 0.08);
  }

  // 8. Martial wooden voxel arrow & cleave stone furrow
  const arrow = [];
  pushMicroVoxelBox(arrow, -0.016, -0.016, -0.38, 0.016, 0.016, 0.34);
  pushMicroVoxelBox(arrow, -0.044, -0.018, 0.34, 0.044, 0.018, 0.41);
  pushMicroVoxelBox(arrow, -0.026, -0.014, 0.41, 0.026, 0.014, 0.47);
  pushMicroVoxelBox(arrow, -0.012, -0.010, 0.47, 0.012, 0.010, 0.52);
  pushMicroVoxelBox(arrow, -0.008, 0.016, -0.36, 0.008, 0.072, -0.20);
  pushMicroVoxelBox(arrow, 0.016, -0.044, -0.36, 0.064, -0.010, -0.20);
  pushMicroVoxelBox(arrow, -0.064, -0.044, -0.36, -0.016, -0.010, -0.20);

  const furrow = [];
  pushMicroVoxelBox(furrow, -0.09, 0.0, -0.92, 0.09, 0.026, 0.92);
  for (let i = 0; i < 10; i++) {
    const side = i % 2 === 0 ? 1 : -1;
    const zc = -0.78 + (i / 9) * 1.56;
    const xc = side * (0.15 + (i % 3) * 0.06);
    pushMicroVoxelBox(furrow, xc - 0.048, 0.0, zc - 0.048, xc + 0.048, 0.058, zc + 0.048);
  }

  return {
    fireSigilDualRing: finalizeMicroVoxelGeometry(fireSigil),
    fireEmberGroundBed: finalizeMicroVoxelGeometry(emberBed),
    frostSnowflakeArray: finalizeMicroVoxelGeometry(snow),
    frostRimeGroundCluster: finalizeMicroVoxelGeometry(rime),
    lightningZigZagVoxelBolt: finalizeMicroVoxelGeometry(zigBolt),
    lightningVitrifiedScar: finalizeMicroVoxelGeometry(scar),
    arcanePolyhedralRing: finalizeMicroVoxelGeometry(polyRing),
    arcaneStarResidue: finalizeMicroVoxelGeometry(starResidue),
    radiantLightFeather: finalizeMicroVoxelGeometry(feather),
    radiantGoldenCrossSeal: finalizeMicroVoxelGeometry(crossSeal),
    natureCoilingThornVine: finalizeMicroVoxelGeometry(vine),
    natureFlowerPetal: finalizeMicroVoxelGeometry(petal),
    natureMossRootPatch: finalizeMicroVoxelGeometry(moss),
    shadowSoulVortexRing: finalizeMicroVoxelGeometry(vortex),
    shadowBoneSpike: finalizeMicroVoxelGeometry(bone),
    shadowNecroticAshPatch: finalizeMicroVoxelGeometry(ash),
    martialWoodenVoxelArrow: finalizeMicroVoxelGeometry(arrow),
    martialCleaveFurrowPatch: finalizeMicroVoxelGeometry(furrow),
  };
}

class SharedVfxGeometryBank {
  constructor() {
    this.fineVoxel = buildMicroVoxelBoxGeo(0.05, 0.05, 0.05);
    this.unitVoxel = buildMicroVoxelBoxGeo(0.12, 0.12, 0.12);
    this.facetedShard = buildMicroVoxelCrossCrystalGeo(0.09);
    this.sphereSmooth = buildSteppedMicroVoxelSphereGeo(1.0, 4);
    this.sphereFaceted = buildSteppedMicroVoxelSphereGeo(1.0, 3);
    this.octaCrystal = buildMicroVoxelCrossCrystalGeo(1.0);

    this.ringXZ = buildSteppedMicroVoxelRingXZGeo(0.76, 1.0, 24, 0.026);
    this.thinRingXZ = buildSteppedMicroVoxelRingXZGeo(0.90, 1.0, 24, 0.020);
    this.discXZ = buildSteppedMicroVoxelSectorFillXZGeo(Math.PI * 2, 7, 0.016);

    this.openPillar = buildSteppedMicroVoxelHollowPillarYGeo(1.0, 1.0, 14, 0.048);
    this.solidBeam = buildSteppedMicroVoxelFlutedColumnYGeo(1.0, 1.0);
    this.sonicTorusXZ = buildSteppedMicroVoxelRingXZGeo(0.91, 1.0, 24, 0.042);

    this.hexIceSpike = buildHexCrystalSpikeGeometry();
    this.shieldShard = buildShieldGlassShardGeometry();
    this.sacredSword = buildSacredRuneSwordGeometry();
    this.arcaneCircleOuter = buildArcaneMagicCircleOuterGeometry();
    this.arcaneCircleInner = buildArcaneMagicCircleInnerHexagramGeometry();
    this.lotusMandala = buildLotusMandalaGeometry();
    this.crescentWave = buildMicroVoxelCrescentWaveGeometry();
    this.voxelCrag = buildMicroVoxelCragClusterGeometry();
    this.runicLance = buildMicroVoxelRunicLanceGeometry();
    this.breakStar = buildMicroVoxelBreakStarGeometry();
    this.voxelHexagramArray = buildMicroVoxelHexagramArrayGeometry();
    this.voxelRuneGlyph = buildMicroVoxelRuneGlyphGeometry();
    this.voxelSteamPuff = buildMicroVoxelSteamPuffGeometry();
    this.voxelGourmetStar = buildMicroVoxelGourmetStarGeometry();
    this.voxelIncenseWardFrame = buildMicroVoxelIncenseWardFrameGeometry();
    this.voxelMirrorShield = buildMicroVoxelMirrorShieldGeometry();
    this.voxelPrismBeam = buildMicroVoxelRefractBeamGeometry();
    this.voxelSlimeElasticNet = buildMicroVoxelSlimeElasticNetGeometry();
    this.voxelExcaliburCrossArc = buildMicroVoxelExcaliburCrossArcGeometry();
    this.voxelAstrolabeGear19 = buildMicroVoxelAstrolabeGear19Geometry();
    this.voxelStasisDome = buildMicroVoxelFacetedStasisDomeGeometry();
    this.voxelDragonBreathWedge = buildMicroVoxelDragonBreathWedgeGeometry();
    this.crossStar4 = buildAnisotropicCrossStar4Geometry();
    this.chamferDebris = buildChamferedDebrisShardGeometry();
    this.taperedLanceCone = buildTaperedLanceStreakGeometry();
    this.supersonicCollarRing = buildSupersonicShockCollarGeometry();
    this.curvedHexBuckler = buildCurvedHexParryBucklerGeometry();
    this.polygonalCraterFissure = buildPolygonalCraterFissureGeometry();

    // UV-mapped geometries for the 4 WebGL2 GLSL ShaderMaterial VFX pools (allocated once)
    this.polarDiscXZ = new THREE.PlaneGeometry(2.0, 2.0, 1, 1);
    this.polarDiscXZ.rotateX(-Math.PI * 0.5);
    this.runeCylinderY = new THREE.CylinderGeometry(1.0, 1.0, 1.0, 48, 1, true);
    this.volumeCloudGeo = buildUvMicroVoxelBillowGeometry();
    this.hexDomeGeo = new THREE.SphereGeometry(1.0, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.58);
    this.lightShaftConeGeo = new THREE.CylinderGeometry(0.64, 1.0, 1.0, 32, 1, true);
    this.helicalThrustConeGeo = new THREE.CylinderGeometry(0.03, 0.42, 1.6, 24, 4, true);
    this.helicalThrustConeGeo.rotateX(Math.PI * 0.5);
    this.helicalThrustConeGeo.translate(0, 0, 0.22);
    this.crystalSpireGeo = buildUvFacetedCrystalSpireGeometry();
    this.waterWaveRibbonGeo = buildUvCurvedHydroRibbonGeometry();
    this.beamCrossRibbonGeo = buildUvCrossedBeamRibbonGeometry();
    this.bucklerDishGeo = buildUvCurvedHexDishGeometry();
    this.spiderwebSnareGeo = buildMicroVoxelSpiderwebSnareGeometry();

    const schoolBank = buildV19EightSchoolVoxelGeometries();
    Object.assign(this, schoolBank);
  }

  dispose() {
    for (const val of Object.values(this)) {
      if (val && typeof val.dispose === 'function') {
        val.dispose();
      }
    }
  }
}

/* ============================================================================
 * 2. WeaponSlashRibbon3D — Pooled 3D Curved Crescent Blade Trail Mesh
 * ========================================================================== */

function buildAnisotropicCrossStar4Geometry() {
  // Razor-tapered 4-point anisotropic cross-star hitspark (XY plane + thin Z bevel)
  const positions = [];
  const makeArm = (dirX, dirY, len, baseW, halfZ) => {
    const px = -dirY * baseW;
    const py = dirX * baseW;
    const tx = dirX * len;
    const ty = dirY * len;
    const cx = dirX * (len * 0.14);
    const cy = dirY * (len * 0.14);
    // Front diamond bevel
    positions.push(
      0, 0, halfZ, px, py, 0, tx, ty, 0,
      0, 0, halfZ, tx, ty, 0, -px, -py, 0,
      0, 0, -halfZ, tx, ty, 0, px, py, 0,
      0, 0, -halfZ, -px, -py, 0, tx, ty, 0,
      cx, cy, halfZ * 0.65, -px, -py, 0, px, py, 0
    );
  };
  makeArm(1, 0, 1.35, 0.16, 0.045);
  makeArm(-1, 0, 1.35, 0.16, 0.045);
  makeArm(0, 1, 0.88, 0.12, 0.038);
  makeArm(0, -1, 0.88, 0.12, 0.038);
  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geom.computeVertexNormals();
  geom.computeBoundingSphere();
  return geom;
}

function buildChamferedDebrisShardGeometry() {
  // Octagonal beveled micro-voxel rock/crystal shard (zero flat billboards)
  const g = new THREE.OctahedronGeometry(0.11, 0);
  g.scale(0.85, 1.45, 0.62);
  g.computeVertexNormals();
  return g;
}

function buildTaperedLanceStreakGeometry() {
  // Faceted 8-sided supersonic thrust lance / wind-ribbon cone oriented along +Z (-1.20 .. +1.28)
  const positions = [];
  const sides = 8;
  const zTail = -1.20;
  const zShoulder = 0.28;
  const zTip = 1.28;
  const rShoulder = 0.28;
  const rTail = 0.025;

  const pushTri = (ax, ay, az, bx, by, bz, cx, cy, cz) => {
    positions.push(ax, ay, az, bx, by, bz, cx, cy, cz);
  };

  for (let i = 0; i < sides; i++) {
    const a0 = (i / sides) * Math.PI * 2;
    const a1 = ((i + 1) / sides) * Math.PI * 2;
    const c0 = Math.cos(a0);
    const s0 = Math.sin(a0);
    const c1 = Math.cos(a1);
    const s1 = Math.sin(a1);
    // Forward piercing pyramid facet
    pushTri(c0 * rShoulder, s0 * rShoulder, zShoulder, c1 * rShoulder, s1 * rShoulder, zShoulder, 0, 0, zTip);
    // Rear tapered wind streak tail
    pushTri(c1 * rShoulder, s1 * rShoulder, zShoulder, c0 * rShoulder, s0 * rShoulder, zShoulder, c0 * rTail, s0 * rTail, zTail);
    pushTri(c1 * rShoulder, s1 * rShoulder, zShoulder, c0 * rTail, s0 * rTail, zTail, c1 * rTail, s1 * rTail, zTail);
  }

  // 4 cardinal razor wind-shear vane fins
  for (let k = 0; k < 4; k++) {
    const ang = k * Math.PI * 0.5 + Math.PI * 0.25;
    const dx = Math.cos(ang);
    const dy = Math.sin(ang);
    const px = -dy * 0.024;
    const py = dx * 0.024;
    const finR = 0.28;
    pushTri(dx * finR, dy * finR, 0.06, px, py, zShoulder + 0.32, px, py, -0.78);
    pushTri(dx * finR, dy * finR, 0.06, -px, -py, -0.78, -px, -py, zShoulder + 0.32);
  }

  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geom.computeVertexNormals();
  geom.computeBoundingSphere();
  return geom;
}

function buildSupersonicShockCollarGeometry() {
  // Crisp faceted 16-sided shock-ring collar in XY plane (axis along +Z) so lookAt aligns perpendicular to flight
  const positions = [];
  const segs = 16;
  const rIn = 0.56;
  const rMid = 0.68;
  const rOut = 0.78;
  const hz = 0.055;

  const pushTri = (ax, ay, az, bx, by, bz, cx, cy, cz) => {
    positions.push(ax, ay, az, bx, by, bz, cx, cy, cz);
  };
  const pushQuad = (a, b, c, d) => {
    pushTri(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]);
    pushTri(a[0], a[1], a[2], c[0], c[1], c[2], d[0], d[1], d[2]);
  };

  for (let i = 0; i < segs; i++) {
    const a0 = (i / segs) * Math.PI * 2;
    const a1 = ((i + 1) / segs) * Math.PI * 2;
    const c0 = Math.cos(a0);
    const s0 = Math.sin(a0);
    const c1 = Math.cos(a1);
    const s1 = Math.sin(a1);

    const i0 = [c0 * rIn, s0 * rIn, 0];
    const i1 = [c1 * rIn, s1 * rIn, 0];
    const f0 = [c0 * rMid, s0 * rMid, hz];
    const f1 = [c1 * rMid, s1 * rMid, hz];
    const b0 = [c0 * rMid, s0 * rMid, -hz];
    const b1 = [c1 * rMid, s1 * rMid, -hz];
    const o0 = [c0 * rOut, s0 * rOut, 0];
    const o1 = [c1 * rOut, s1 * rOut, 0];

    pushQuad(i0, f0, f1, i1);
    pushQuad(f0, o0, o1, f1);
    pushQuad(o0, b0, b1, o1);
    pushQuad(b0, i0, i1, b1);
  }

  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geom.computeVertexNormals();
  geom.computeBoundingSphere();
  return geom;
}

function buildCurvedHexParryBucklerGeometry() {
  // Stylized curved hexagonal parry buckler arc facing +Z (convex toward incoming strike)
  const positions = [];
  const hexVerts = (radius, zCurve) => {
    const pts = [];
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + Math.PI / 6;
      pts.push([Math.cos(a) * radius, Math.sin(a) * radius, zCurve]);
    }
    return pts;
  };
  const outer = hexVerts(0.92, -0.22);
  const mid = hexVerts(0.68, -0.04);
  const inner = hexVerts(0.32, 0.14);

  for (let i = 0; i < 6; i++) {
    const j = (i + 1) % 6;
    // Bold faceted outer hex rim bars curved back like a buckler dish
    pushOrientedMicroVoxelBar3D(
      positions,
      outer[i][0], outer[i][1], outer[i][2],
      outer[j][0], outer[j][1], outer[j][2],
      0.072, 0.048
    );
    // Crisp inner hex frame
    pushOrientedMicroVoxelBar3D(
      positions,
      mid[i][0], mid[i][1], mid[i][2],
      mid[j][0], mid[j][1], mid[j][2],
      0.042, 0.036
    );
    // Radial deflection spoke ribs linking center boss to outer corners
    pushOrientedMicroVoxelBar3D(
      positions,
      inner[i][0], inner[i][1], inner[i][2],
      outer[i][0], outer[i][1], outer[i][2],
      0.032, 0.028
    );
  }
  // Curved boss facets (6 triangular dish plates from center apex)
  for (let i = 0; i < 6; i++) {
    const j = (i + 1) % 6;
    positions.push(
      0, 0, 0.22, inner[i][0], inner[i][1], inner[i][2], inner[j][0], inner[j][1], inner[j][2],
      inner[i][0], inner[i][1], inner[i][2], mid[i][0], mid[i][1], mid[i][2], mid[j][0], mid[j][1], mid[j][2],
      inner[i][0], inner[i][1], inner[i][2], mid[j][0], mid[j][1], mid[j][2], inner[j][0], inner[j][1], inner[j][2]
    );
  }

  return finalizeMicroVoxelGeometry(positions);
}

function buildPolygonalCraterFissureGeometry() {
  // Ground-plane (XZ) polygonal impact crater rim + 8 jagged radial fissures
  const positions = [];
  const sides = 8;
  for (let i = 0; i < sides; i++) {
    const a0 = (i / sides) * Math.PI * 2;
    const a1 = ((i + 1) / sides) * Math.PI * 2;
    const rRim0 = 0.56 + (i % 2) * 0.12;
    const rRim1 = 0.56 + ((i + 1) % 2) * 0.12;
    // Upturned chamfered crater lip bar
    pushOrientedMicroVoxelBar3D(
      positions,
      Math.cos(a0) * rRim0, 0.055, Math.sin(a0) * rRim0,
      Math.cos(a1) * rRim1, 0.048, Math.sin(a1) * rRim1,
      0.088, 0.048
    );
    // Jagged radial fissure crack extending outward along XZ
    const aMid = a0 + (i % 2 === 0 ? 0.14 : -0.13);
    const aTip = aMid + (i % 2 === 0 ? -0.18 : 0.16);
    const lenMid = 0.92 + (i % 3) * 0.11;
    const lenTip = 1.38 + ((i + 1) % 3) * 0.18;
    pushOrientedMicroVoxelBar3D(
      positions,
      Math.cos(a0) * 0.24, 0.025, Math.sin(a0) * 0.24,
      Math.cos(aMid) * lenMid, 0.022, Math.sin(aMid) * lenMid,
      0.052, 0.024
    );
    pushOrientedMicroVoxelBar3D(
      positions,
      Math.cos(aMid) * lenMid, 0.020, Math.sin(aMid) * lenMid,
      Math.cos(aTip) * lenTip, 0.015, Math.sin(aTip) * lenTip,
      0.028, 0.018
    );
    // Inner star fracture wedge
    pushOrientedMicroVoxelBar3D(
      positions,
      0, 0.028, 0,
      Math.cos(a0) * rRim0, 0.036, Math.sin(a0) * rRim0,
      0.042, 0.022
    );
  }
  return finalizeMicroVoxelGeometry(positions);
}

function buildUvFacetedCrystalSpireGeometry() {
  // Sharp 6-sided faceted crystal spire + 2 asymmetric crystal spurs with clean flat normals & UVs (y = 0..1.05)
  const positions = [];
  const uvs = [];
  const pushTriUv = (a, b, c, ua, ub, uc) => {
    positions.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]);
    uvs.push(ua[0], ua[1], ub[0], ub[1], uc[0], uc[1]);
  };
  const addHexSpire = (ox, oz, baseR, midR, midY, tipY, tiltX = 0, tiltZ = 0) => {
    const sides = 6;
    const tip = [ox + tiltX * tipY, tipY, oz + tiltZ * tipY];
    for (let i = 0; i < sides; i++) {
      const a0 = (i / sides) * Math.PI * 2;
      const a1 = ((i + 1) / sides) * Math.PI * 2;
      const u0 = i / sides;
      const u1 = (i + 1) / sides;
      const b0 = [ox + Math.cos(a0) * baseR, 0.0, oz + Math.sin(a0) * baseR];
      const b1 = [ox + Math.cos(a1) * baseR, 0.0, oz + Math.sin(a1) * baseR];
      const m0 = [ox + tiltX * midY + Math.cos(a0) * midR, midY, oz + tiltZ * midY + Math.sin(a0) * midR];
      const m1 = [ox + tiltX * midY + Math.cos(a1) * midR, midY, oz + tiltZ * midY + Math.sin(a1) * midR];
      pushTriUv(b0, b1, m1, [u0, 0.0], [u1, 0.0], [u1, 0.62]);
      pushTriUv(b0, m1, m0, [u0, 0.0], [u1, 0.62], [u0, 0.62]);
      pushTriUv(m0, m1, tip, [u0, 0.62], [u1, 0.62], [(u0 + u1) * 0.5, 1.0]);
    }
  };
  addHexSpire(0.0, 0.0, 0.24, 0.17, 0.62, 1.06, 0.0, 0.0);
  addHexSpire(-0.18, 0.06, 0.13, 0.09, 0.34, 0.58, -0.26, 0.08);
  addHexSpire(0.17, -0.07, 0.12, 0.08, 0.30, 0.52, 0.24, -0.14);

  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geom.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geom.computeVertexNormals();
  geom.computeBoundingSphere();
  return geom;
}

function buildUvMicroVoxelBillowGeometry() {
  // Sculpted Teardown multi-lobe stepped micro-voxel cluster with flat cube face normals & clean bottom-to-top UVs
  const positions = [];
  const uvs = [];
  const pushVert = (x, y, z) => {
    positions.push(x, y, z);
    const u = Math.atan2(z, x) / (Math.PI * 2) + 0.5;
    const v = THREE.MathUtils.clamp((y + 1.02) / 2.04, 0.0, 1.0);
    uvs.push(u, v);
  };
  const pushFace = (a, b, c, d) => {
    pushVert(a[0], a[1], a[2]);
    pushVert(b[0], b[1], b[2]);
    pushVert(c[0], c[1], c[2]);
    pushVert(a[0], a[1], a[2]);
    pushVert(c[0], c[1], c[2]);
    pushVert(d[0], d[1], d[2]);
  };
  const pushUvBox = (cx, cy, cz, hx, hy, hz) => {
    const x0 = cx - hx;
    const x1 = cx + hx;
    const y0 = cy - hy;
    const y1 = cy + hy;
    const z0 = cz - hz;
    const z1 = cz + hz;
    pushFace([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]); // +Z
    pushFace([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]); // -Z
    pushFace([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]); // +X
    pushFace([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]); // -X
    pushFace([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]); // +Y
    pushFace([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]); // -Y
  };

  // Core block + stepped Teardown micro-voxel cloud/flame/obsidian lobes
  const lobes = [
    [0.0, 0.0, 0.0, 0.50, 0.48, 0.50],
    [0.44, 0.14, 0.10, 0.34, 0.32, 0.34],
    [-0.44, -0.06, 0.14, 0.36, 0.32, 0.32],
    [0.12, 0.18, -0.44, 0.32, 0.34, 0.32],
    [-0.14, -0.10, 0.46, 0.34, 0.30, 0.30],
    [0.08, 0.50, 0.06, 0.34, 0.30, 0.34],
    [-0.10, -0.46, -0.08, 0.34, 0.28, 0.32],
    [0.36, 0.44, -0.26, 0.24, 0.24, 0.24],
    [-0.36, 0.42, 0.26, 0.24, 0.24, 0.24],
    [0.42, -0.28, 0.32, 0.24, 0.22, 0.24],
    [-0.38, -0.32, -0.34, 0.24, 0.22, 0.24],
    [0.64, -0.04, -0.16, 0.20, 0.20, 0.20],
    [-0.62, 0.18, -0.18, 0.20, 0.20, 0.20],
    [-0.08, 0.72, -0.12, 0.22, 0.20, 0.22],
    [0.24, 0.62, 0.30, 0.18, 0.18, 0.18],
  ];
  for (let i = 0; i < lobes.length; i++) {
    const l = lobes[i];
    pushUvBox(l[0], l[1], l[2], l[3], l[4], l[5]);
  }

  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geom.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geom.computeVertexNormals();
  geom.computeBoundingSphere();
  return geom;
}

function buildUvCurvedHydroRibbonGeometry() {
  // Open-backed dynamic crashing anime wave crest ribbon (NEVER a closed dome)
  const segU = 28;
  const segV = 8;
  const vertCount = (segU + 1) * (segV + 1);
  const positions = new Float32Array(vertCount * 3);
  const uvs = new Float32Array(vertCount * 2);
  const indices = [];
  let p = 0;
  let t = 0;
  for (let iv = 0; iv <= segV; iv++) {
    const v = iv / segV;
    for (let iu = 0; iu <= segU; iu++) {
      const u = iu / segU;
      const angle = (u - 0.5) * Math.PI * 0.96;
      const env = Math.pow(Math.sin(u * Math.PI), 0.72);
      const crestJag = Math.sin(u * Math.PI * 5.0) * 0.08 * v * env;
      const curl = Math.pow(v, 2.0) * 0.36 * env;
      const radius = 0.80 + 0.18 * env - curl + Math.sin(v * Math.PI) * 0.10;
      const y = v * (0.16 + 0.56 * env) + crestJag - Math.pow(Math.max(0, v - 0.76), 1.5) * 0.16;
      positions[p++] = Math.sin(angle) * radius;
      positions[p++] = y;
      positions[p++] = Math.cos(angle) * radius - 0.24;
      uvs[t++] = u;
      uvs[t++] = v;
    }
  }
  const stride = segU + 1;
  for (let iv = 0; iv < segV; iv++) {
    for (let iu = 0; iu < segU; iu++) {
      const a = iv * stride + iu;
      const b = a + 1;
      const c = a + stride;
      const d = c + 1;
      indices.push(a, c, b, b, c, d);
    }
  }
  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geom.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geom.setIndex(indices);
  geom.computeVertexNormals();
  geom.computeBoundingSphere();
  return geom;
}

function buildUvCrossedBeamRibbonGeometry() {
  // 3 intersecting planes (0 deg, 60 deg, 120 deg) along +Z (0..1) so beams & jagged lightning bolts read wide from ANY camera angle
  const positions = [];
  const uvs = [];
  const indices = [];
  const segZ = 16;
  const halfW = 0.5;
  let baseVert = 0;
  const angles = [0, Math.PI / 3, (Math.PI * 2) / 3];
  for (let pIdx = 0; pIdx < angles.length; pIdx++) {
    const ca = Math.cos(angles[pIdx]);
    const sa = Math.sin(angles[pIdx]);
    for (let iz = 0; iz <= segZ; iz++) {
      const u = iz / segZ;
      const z = u;
      positions.push(-ca * halfW, -sa * halfW, z, ca * halfW, sa * halfW, z);
      uvs.push(u, 0.0, u, 1.0);
    }
    for (let iz = 0; iz < segZ; iz++) {
      const a = baseVert + iz * 2;
      const b = a + 1;
      const c = a + 2;
      const d = a + 3;
      indices.push(a, c, b, b, c, d);
    }
    baseVert += (segZ + 1) * 2;
  }
  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geom.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geom.setIndex(indices);
  geom.computeVertexNormals();
  geom.computeBoundingSphere();
  return geom;
}

function buildMicroVoxelSpiderwebSnareGeometry() {
  // 3D stepped micro-voxel 8-spoke radial spiderweb snare + 3 catenary sagging rings + anchor pegs on XZ plane
  const positions = [];
  const spokes = 8;
  for (let i = 0; i < spokes; i++) {
    const a0 = (i / spokes) * Math.PI * 2;
    const a1 = ((i + 1) / spokes) * Math.PI * 2;
    const c0 = Math.cos(a0);
    const s0 = Math.sin(a0);
    const c1 = Math.cos(a1);
    const s1 = Math.sin(a1);
    // Radial tension spoke
    pushOrientedMicroVoxelBar3D(positions, c0 * 0.08, 0.025, s0 * 0.08, c0 * 0.98, 0.055, s0 * 0.98, 0.016, 0.012);
    // Raised silk anchor peg at outer rim
    pushMicroVoxelBox(positions, c0 * 0.94 - 0.03, 0.0, s0 * 0.94 - 0.03, c0 * 0.94 + 0.03, 0.12, s0 * 0.94 + 0.03);
    // 3 concentric catenary sagging silk rings between spokes
    for (const rRing of [0.34, 0.60, 0.85]) {
      const am = (a0 + a1) * 0.5;
      const rMid = rRing * 0.87;
      const mx = Math.cos(am) * rMid;
      const mz = Math.sin(am) * rMid;
      pushOrientedMicroVoxelBar3D(positions, c0 * rRing, 0.042, s0 * rRing, mx, 0.024, mz, 0.013, 0.010);
      pushOrientedMicroVoxelBar3D(positions, mx, 0.024, mz, c1 * rRing, 0.042, s1 * rRing, 0.013, 0.010);
    }
  }
  return finalizeMicroVoxelGeometry(positions);
}

function buildUvCurvedHexDishGeometry() {
  // Gently convex circular-hex parry buckler dish facing +Z with planar UVs [0,1]x[0,1] for crisp SDF hex barrier shading
  const rings = 3;
  const segs = 24;
  const positions = [0, 0, 0.20];
  const uvs = [0.5, 0.5];
  const indices = [];
  for (let r = 1; r <= rings; r++) {
    const frac = r / rings;
    const rad = frac;
    const zCurve = 0.20 - frac * frac * 0.34;
    for (let s = 0; s < segs; s++) {
      const a = (s / segs) * Math.PI * 2;
      const x = Math.cos(a) * rad;
      const y = Math.sin(a) * rad;
      positions.push(x, y, zCurve);
      uvs.push(0.5 + x * 0.5, 0.5 + y * 0.5);
    }
  }
  for (let s = 0; s < segs; s++) {
    const next = (s + 1) % segs;
    indices.push(0, 1 + s, 1 + next);
  }
  for (let r = 1; r < rings; r++) {
    const row0 = 1 + (r - 1) * segs;
    const row1 = 1 + r * segs;
    for (let s = 0; s < segs; s++) {
      const next = (s + 1) % segs;
      indices.push(row0 + s, row1 + s, row1 + next);
      indices.push(row0 + s, row1 + next, row0 + next);
    }
  }
  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geom.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geom.setIndex(indices);
  geom.computeVertexNormals();
  geom.computeBoundingSphere();
  return geom;
}

/* ============================================================================
 * 1.5. Four WebGL2 GLSL Procedural VFX Shaders (Zero White Blowout, 100% Pooled)
 *   - VFX_SIGIL_SHADER: Overlord/BG3 10-school SDF magic circles + rising rune walls
 *   - VFX_VOLUME_SHADER: Teardown fire/smoke, faceted crystal ice/basalt, swirling hydro,
 *                        obsidian shadow void, translucent hex dome, cathedral light shaft
 *   - VFX_BEAM_BOLT_SHADER: Helical arcane beams, jagged lightning ribbons, thrust cones, arrow wakes
 *   - SLASH_RIBBON_FRAG: SAO/Grimgar/BG3 cel-stepped ink + razor HDR edge blade arc
 * ========================================================================== */

export const VFX_SIGIL_VERT = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vWorldNormal;
  varying vec3 vViewDir;

  void main() {
    vUv = uv;
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    vViewDir = normalize(cameraPosition - worldPos.xyz);
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

export const VFX_SIGIL_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uProgress;
  uniform float uSigilKind;
  uniform float uTierMode;
  uniform float uSpinSpeed;
  uniform vec3 uPrimaryColor;
  uniform vec3 uSecondaryColor;
  uniform vec3 uCoreColor;
  uniform vec3 uInkColor;
  uniform float uOpacity;
  uniform float uHdrBoost;

  varying vec2 vUv;
  varying vec3 vWorldNormal;
  varying vec3 vViewDir;

  const float PI = 3.14159265359;
  const float TAU = 6.28318530718;

  mat2 rot2(float a) {
    float c = cos(a);
    float s = sin(a);
    return mat2(c, -s, s, c);
  }

  float sdRing(float r, float rad, float halfW) {
    return smoothstep(halfW + 0.012, halfW * 0.35, abs(r - rad));
  }

  float sdPolygonEdge(vec2 p, float n, float rad, float halfW) {
    float an = TAU / n;
    float a = atan(p.y, p.x);
    float sector = mod(a + PI / n, an) - an * 0.5;
    float d = cos(sector) * length(p) - rad;
    return smoothstep(halfW + 0.012, halfW * 0.32, abs(d));
  }

  float sdStarEdge(vec2 p, float n, float rOut, float rIn, float halfW) {
    float an = TAU / n;
    float a = atan(p.y, p.x);
    float sec = abs(mod(a + an * 0.5, an) - an * 0.5);
    vec2 pt = vec2(cos(sec), sin(sec)) * length(p);
    vec2 aPt = vec2(rOut, 0.0);
    vec2 bPt = vec2(cos(an * 0.5) * rIn, sin(an * 0.5) * rIn);
    vec2 pa = pt - aPt;
    vec2 ba = bPt - aPt;
    float h = clamp(dot(pa, ba) / max(1e-5, dot(ba, ba)), 0.0, 1.0);
    float d = length(pa - ba * h);
    return smoothstep(halfW + 0.012, halfW * 0.30, d);
  }

  float glyphBand(float a, float r, float r0, float r1, float count, float seed) {
    if (r < r0 || r > r1) return 0.0;
    float idx = floor((a + PI) / TAU * count);
    float fA = fract((a + PI) / TAU * count);
    float fR = (r - r0) / max(1e-4, r1 - r0);
    float h = fract(sin(idx * 12.9898 + seed * 78.233) * 43758.5453);
    float barA = step(0.18, fA) * step(fA, 0.82);
    float stroke = 0.0;
    if (h < 0.33) {
      stroke = max(smoothstep(0.16, 0.06, abs(fA - 0.5)), smoothstep(0.18, 0.06, abs(fR - 0.5)));
    } else if (h < 0.66) {
      stroke = smoothstep(0.16, 0.05, abs(fA - fR));
      stroke = max(stroke, smoothstep(0.16, 0.05, abs(fR - 0.18)));
    } else {
      stroke = max(smoothstep(0.16, 0.05, abs(fA - 0.28)), smoothstep(0.16, 0.05, abs(fA - 0.72)));
      stroke = max(stroke, smoothstep(0.15, 0.05, abs(fR - 0.78)));
    }
    float radialTrim = smoothstep(0.0, 0.14, fR) * (1.0 - smoothstep(0.86, 1.0, fR));
    return clamp(stroke * barA * radialTrim, 0.0, 1.0);
  }

  float hexDist(vec2 p) {
    p = abs(p);
    return max(dot(p, normalize(vec2(1.0, 1.7320508))), p.x);
  }

  float hexGridLines(vec2 uv, float scale, float width) {
    vec2 p = uv * scale;
    vec2 r = vec2(1.0, 1.7320508);
    vec2 h = r * 0.5;
    vec2 a = mod(p, r) - h;
    vec2 b = mod(p - h, r) - h;
    vec2 gv = dot(a, a) < dot(b, b) ? a : b;
    float edgeDist = 0.5 - hexDist(gv);
    return smoothstep(width + 0.025, width * 0.25, edgeDist);
  }

  void main() {
    float lifeIn = smoothstep(0.0, 0.10, uProgress + 0.03);
    float lifeOut = 1.0 - smoothstep(0.76, 1.0, uProgress);
    float life = lifeIn * lifeOut;
    if (life < 0.01) discard;

    // Tier Mode 1: Vertical rising Overlord rune-light cylinder wall
    if (uTierMode > 0.5) {
      float yFade = smoothstep(0.0, 0.14, vUv.y) * (1.0 - smoothstep(0.68, 1.0, vUv.y));
      float fresnel = pow(1.0 - abs(dot(normalize(vWorldNormal), normalize(vViewDir))), 1.35);

      float band1 = smoothstep(0.045, 0.012, abs(vUv.y - 0.22));
      float band2 = smoothstep(0.040, 0.012, abs(vUv.y - 0.58));
      float glyph1 = glyphBand(vUv.x * TAU + uTime * 1.6, vUv.y, 0.14, 0.30, 28.0, uSigilKind + 1.0);
      float glyph2 = glyphBand(vUv.x * TAU - uTime * 2.1, vUv.y, 0.50, 0.66, 24.0, uSigilKind + 7.0);

      float colAngle = fract(vUv.x * 12.0 + uTime * 0.12);
      float colBar = smoothstep(0.14, 0.03, abs(colAngle - 0.5));
      float colScroll = fract(vUv.y * 5.0 - uTime * 1.45);
      float colDash = smoothstep(0.12, 0.25, colScroll) * (1.0 - smoothstep(0.68, 0.84, colScroll));
      float streams = colBar * colDash * 0.72;

      float lineSignal = clamp(max(max(band1, band2) * 0.85, max(glyph1, glyph2)) + streams * 0.65, 0.0, 1.0);
      vec3 col = mix(uPrimaryColor, uSecondaryColor, clamp(vUv.y * 1.15, 0.0, 1.0));
      col = mix(col, uCoreColor * uHdrBoost, clamp(lineSignal * 0.72 + fresnel * 0.35, 0.0, 1.0));

      float alpha = clamp((lineSignal * 0.72 + fresnel * 0.32) * yFade * uOpacity * life, 0.0, 0.90);
      if (alpha < 0.02) discard;
      gl_FragColor = vec4(col, alpha);
      return;
    }

    // Tier Mode 0: Crisp planar SDF magic circle on XZ or buckler plane
    vec2 p = (vUv - 0.5) * 2.0;
    float r = length(p);
    if (r > 1.0) discard;

    float a = atan(p.y, p.x);
    int kind = int(floor(uSigilKind + 0.5));
    float spin = uTime * uSpinSpeed;

    float primaryLine = 0.0;
    float secondaryLine = 0.0;
    float coreMask = 0.0;
    float darkFill = 0.0;
    float bodyTint = 0.0;

    if (kind == 0) {
      // 0: Arcane Overlord triple-nested tier-magic astrolabe
      vec2 pFwd = rot2(spin) * p;
      vec2 pRev = rot2(-spin * 1.35) * p;
      float rOuter = sdRing(r, 0.94, 0.022) + sdRing(r, 0.78, 0.018) + sdRing(r, 0.40, 0.015);
      float ticks = smoothstep(0.04, 0.01, abs(fract((a + spin) / TAU * 24.0) - 0.5)) * step(0.88, r) * step(r, 0.96);
      float glyphs = glyphBand(a + spin * 0.85, r, 0.79, 0.91, 24.0, 3.0);
      float triA = sdPolygonEdge(pRev, 3.0, 0.39, 0.018);
      float triB = sdPolygonEdge(rot2(PI / 3.0) * pRev, 3.0, 0.39, 0.018);
      float innerStar = sdStarEdge(pFwd, 8.0, 0.36, 0.14, 0.014);
      primaryLine = clamp(rOuter + ticks * 0.85 + glyphs * 0.92, 0.0, 1.0);
      secondaryLine = clamp(max(triA, triB) + innerStar, 0.0, 1.0);
      coreMask = smoothstep(0.16, 0.02, r);
      bodyTint = smoothstep(0.95, 0.35, r) * 0.16;
      darkFill = smoothstep(0.99, 0.72, r) * 0.34;
    } else if (kind == 1) {
      // 1: Holy cathedral rose-window mandala
      vec2 pFwd = rot2(spin * 0.7) * p;
      vec2 pRev = rot2(-spin * 0.9) * p;
      float halos = sdRing(r, 0.94, 0.026) + sdRing(r, 0.76, 0.020) + sdRing(r, 0.44, 0.016);
      float starburst = sdStarEdge(pFwd, 8.0, 0.74, 0.36, 0.018);
      float crossArms = max(
        smoothstep(0.055, 0.02, abs(pRev.x)) * step(abs(pRev.y), 0.84),
        smoothstep(0.055, 0.02, abs(pRev.y)) * step(abs(pRev.x), 0.84)
      ) * step(0.16, r);
      float glyphs = glyphBand(a - spin * 0.6, r, 0.78, 0.91, 16.0, 11.0);
      float studs = smoothstep(0.055, 0.015, abs(r - 0.65)) * smoothstep(0.12, 0.02, abs(fract((a + spin * 0.7) / TAU * 8.0) - 0.5));
      primaryLine = clamp(halos + glyphs * 0.88 + studs, 0.0, 1.0);
      secondaryLine = clamp(starburst + crossArms * 0.85, 0.0, 1.0);
      coreMask = smoothstep(0.22, 0.03, r);
      bodyTint = smoothstep(0.94, 0.25, r) * 0.20;
      darkFill = smoothstep(0.98, 0.68, r) * 0.26;
    } else if (kind == 2) {
      // 2: Hexagonal / Runic energy barrier shield
      vec2 pRot = rot2(spin * 0.35) * p;
      float hexPerim = sdPolygonEdge(pRot, 6.0, 0.78, 0.030);
      float innerHex = sdPolygonEdge(pRot, 6.0, 0.54, 0.016);
      float lattice = hexGridLines(pRot, 3.6, 0.036) * smoothstep(0.92, 0.74, r);
      float wave = 0.5 + 0.5 * sin(r * 13.0 - uTime * 6.5);
      float outerHalo = sdRing(r, 0.93, 0.022);
      primaryLine = clamp(hexPerim + outerHalo * 0.85, 0.0, 1.0);
      secondaryLine = clamp(innerHex + lattice * (0.55 + 0.45 * wave), 0.0, 1.0);
      coreMask = smoothstep(0.22, 0.04, r) * 0.55;
      bodyTint = smoothstep(0.94, 0.12, r) * (0.24 + 0.14 * wave);
      darkFill = smoothstep(0.96, 0.80, r) * 0.28;
    } else if (kind == 3) {
      // 3: Frost 6-fold crystalline snowflake mandala
      vec2 pFwd = rot2(spin * 0.5) * p;
      float ang6 = abs(mod(atan(pFwd.y, pFwd.x) + PI / 6.0, PI / 3.0) - PI / 6.0);
      vec2 fp = vec2(cos(ang6), sin(ang6)) * r;
      float spine = smoothstep(0.032, 0.008, abs(fp.y)) * step(0.08, fp.x) * step(fp.x, 0.94);
      float barb1 = smoothstep(0.026, 0.007, abs((fp.y) - (fp.x - 0.42) * 0.85)) * step(0.42, fp.x) * step(fp.x, 0.66);
      float barb2 = smoothstep(0.024, 0.007, abs((fp.y) - (fp.x - 0.68) * 0.85)) * step(0.68, fp.x) * step(fp.x, 0.86);
      float hexFrame = sdPolygonEdge(pFwd, 6.0, 0.72, 0.020) + sdRing(r, 0.92, 0.016);
      primaryLine = clamp(spine + barb1 + barb2, 0.0, 1.0);
      secondaryLine = clamp(hexFrame, 0.0, 1.0);
      coreMask = smoothstep(0.18, 0.03, r);
      bodyTint = smoothstep(0.92, 0.20, r) * 0.22;
      darkFill = smoothstep(0.96, 0.62, r) * 0.30;
    } else if (kind == 4) {
      // 4: Polygonal shockwave / ground fracture crater ring
      vec2 pRot = rot2(spin * 0.25) * p;
      float polyOuter = sdPolygonEdge(pRot, 8.0, 0.78, 0.038);
      float polyInner = sdPolygonEdge(rot2(PI / 8.0) * pRot, 8.0, 0.48, 0.024);
      float crackAng = mod(atan(pRot.y, pRot.x) + PI, TAU / 8.0) - PI / 8.0;
      float jag = sin(r * 19.0 + floor((atan(pRot.y, pRot.x) + PI) / (TAU / 8.0)) * 2.7) * 0.08;
      float crack = smoothstep(0.042, 0.010, abs(crackAng * r - jag)) * step(0.12, r) * step(r, 0.95);
      primaryLine = clamp(polyOuter + crack * 0.92, 0.0, 1.0);
      secondaryLine = clamp(polyInner, 0.0, 1.0);
      coreMask = smoothstep(0.24, 0.04, r) * 0.65;
      bodyTint = smoothstep(0.75, 0.12, r) * 0.14;
      darkFill = smoothstep(0.86, 0.18, r) * 0.62;
    } else if (kind == 5) {
      // 5: Fire solar hexagram
      vec2 pFwd = rot2(spin) * p;
      vec2 pRev = rot2(-spin * 0.8) * p;
      float flareRad = 0.88 + 0.06 * abs(sin(a * 12.0 + spin * 3.0));
      float outerCrown = sdRing(r, flareRad, 0.026) + sdRing(r, 0.70, 0.018);
      float solarStar = sdStarEdge(pFwd, 6.0, 0.69, 0.36, 0.020);
      float glyphs = glyphBand(a - spin, r, 0.72, 0.84, 18.0, 5.0);
      float scorchCore = sdPolygonEdge(pRev, 6.0, 0.30, 0.016);
      primaryLine = clamp(outerCrown + glyphs * 0.85, 0.0, 1.0);
      secondaryLine = clamp(solarStar + scorchCore, 0.0, 1.0);
      coreMask = smoothstep(0.24, 0.03, r);
      bodyTint = smoothstep(0.88, 0.15, r) * 0.22;
      darkFill = smoothstep(0.95, 0.45, r) * 0.44;
    } else if (kind == 6) {
      // 6: Shadow fractured eclipse (dark obsidian center disc + razor broken rings)
      vec2 pFwd = rot2(spin * 0.9) * p;
      vec2 pRev = rot2(-spin * 1.4) * p;
      float eclipseDark = smoothstep(0.56, 0.44, r);
      float jaggedRing = sdRing(r + sin(a * 10.0 + spin * 2.0) * 0.028, 0.62, 0.026);
      float crescentA = sdRing(r, 0.86, 0.024) * smoothstep(-0.1, 0.45, sin(a + spin * 1.2));
      float crescentB = sdRing(r, 0.76, 0.018) * smoothstep(-0.1, 0.45, sin(a * 2.0 - spin * 1.6));
      float starCrack = sdStarEdge(pRev, 6.0, 0.82, 0.48, 0.016) * step(0.46, r);
      primaryLine = clamp(jaggedRing + crescentA, 0.0, 1.0);
      secondaryLine = clamp(crescentB + starCrack * 0.85, 0.0, 1.0);
      coreMask = 0.0;
      bodyTint = 0.0;
      darkFill = clamp(eclipseDark * 0.92 + smoothstep(0.96, 0.56, r) * 0.32, 0.0, 0.95);
    } else if (kind == 7) {
      // 7: Lightning storm octagram
      vec2 pFwd = rot2(spin * 1.3) * p;
      float zigR = 0.86 + 0.055 * sin(a * 24.0 + uTime * 16.0);
      float outerVolt = sdRing(r, zigR, 0.024) + sdRing(r, 0.66, 0.016);
      float sqA = sdPolygonEdge(pFwd, 4.0, 0.52, 0.020);
      float sqB = sdPolygonEdge(rot2(PI * 0.25) * pFwd, 4.0, 0.52, 0.020);
      float bolts = smoothstep(0.05, 0.012, abs(fract((a - spin * 1.5) / TAU * 8.0) - 0.5)) * step(0.22, r) * step(r, 0.82);
      primaryLine = clamp(outerVolt + bolts * 0.88, 0.0, 1.0);
      secondaryLine = clamp(max(sqA, sqB), 0.0, 1.0);
      coreMask = smoothstep(0.20, 0.03, r);
      bodyTint = smoothstep(0.90, 0.22, r) * 0.18;
      darkFill = smoothstep(0.96, 0.62, r) * 0.32;
    } else if (kind == 8) {
      // 8: Hydro swirling tidal seal
      float spiral1 = 0.5 + 0.5 * sin(a * 3.0 - r * 11.5 + uTime * 4.5);
      float spiral2 = 0.5 + 0.5 * sin(a * 3.0 + r * 8.5 - uTime * 3.4);
      float curlArms = smoothstep(0.76, 0.94, spiral1) * step(0.16, r) * smoothstep(0.96, 0.72, r);
      float ripples = sdRing(r, 0.92, 0.022) + sdRing(r, 0.68, 0.018) + sdRing(r, 0.42, 0.016);
      primaryLine = clamp(ripples + curlArms * 0.88, 0.0, 1.0);
      secondaryLine = clamp(smoothstep(0.80, 0.96, spiral2) * step(0.20, r) * smoothstep(0.86, 0.55, r), 0.0, 1.0);
      coreMask = smoothstep(0.18, 0.03, r) * 0.65;
      bodyTint = smoothstep(0.94, 0.15, r) * 0.26;
      darkFill = smoothstep(0.98, 0.62, r) * 0.26;
    } else if (kind == 9) {
      // 9: Healing / Nature sacred 8-petal lotus mandala
      vec2 pFwd = rot2(spin * 0.55) * p;
      float lotusWave = 0.48 + 0.26 * abs(cos(atan(pFwd.y, pFwd.x) * 4.0));
      float petalEdge = smoothstep(0.030, 0.008, abs(r - lotusWave));
      float innerPetal = smoothstep(0.024, 0.008, abs(r - (lotusWave * 0.64)));
      float outerRings = sdRing(r, 0.93, 0.022) + sdRing(r, 0.80, 0.015);
      float dots = smoothstep(0.042, 0.012, abs(r - 0.865)) * smoothstep(0.16, 0.03, abs(fract((a - spin) / TAU * 12.0) - 0.5));
      primaryLine = clamp(petalEdge + outerRings + dots, 0.0, 1.0);
      secondaryLine = clamp(innerPetal, 0.0, 1.0);
      coreMask = smoothstep(0.22, 0.03, r);
      bodyTint = smoothstep(lotusWave + 0.02, 0.14, r) * 0.24;
      darkFill = smoothstep(0.97, 0.66, r) * 0.24;
    } else if (kind == 10) {
      // 10: Radial Spiderweb Snare SDF (8 crisp spokes + 4 catenary sagging silk rings + dewy nodes)
      float sectorA = abs(mod(a + PI / 8.0, PI / 4.0) - PI / 8.0);
      float spokeDist = sin(sectorA) * r;
      float spokes = smoothstep(0.022, 0.006, spokeDist) * step(0.06, r) * step(r, 0.97);
      float sag = 1.0 - 0.16 * (1.0 - cos(sectorA * 4.0));
      float rSag = r / max(0.70, sag);
      float webRings =
        sdRing(rSag, 0.26, 0.014) +
        sdRing(rSag, 0.48, 0.015) +
        sdRing(rSag, 0.70, 0.016) +
        sdRing(rSag, 0.91, 0.018);
      float dewNodes = spokes * webRings;
      primaryLine = clamp(spokes + webRings * 0.92, 0.0, 1.0);
      secondaryLine = clamp(dewNodes * 1.15, 0.0, 1.0);
      coreMask = smoothstep(0.12, 0.02, r) * 0.75;
      bodyTint = smoothstep(0.92, 0.12, r) * 0.06;
      darkFill = smoothstep(0.96, 0.28, r) * 0.20;
    } else {
      // 11: Toxic Acidic Venom Puddle SDF (undulating organic acid pool + fizz rings + chartreuse bubbles)
      float edgeWave = 0.84 + 0.075 * sin(a * 5.0 + uTime * 1.4) + 0.045 * cos(a * 9.0 - uTime * 2.1);
      float poolMask = smoothstep(edgeWave + 0.04, edgeWave - 0.05, r);
      float outerAcidRim = smoothstep(0.045, 0.012, abs(r - edgeWave));
      float fizzRing = sdRing(r + 0.03 * sin(a * 7.0 + uTime * 3.0), 0.54, 0.024);
      vec2 bp = p * 5.2;
      vec2 bCell = fract(bp) - 0.5;
      float bHash = fract(sin(dot(floor(bp), vec2(127.1, 311.7))) * 43758.5453);
      float bPhase = fract(uTime * 1.6 + bHash * 4.0);
      float bRad = 0.08 + bPhase * 0.24;
      float bubble = smoothstep(0.055, 0.012, abs(length(bCell) - bRad)) * (1.0 - bPhase) * poolMask;
      primaryLine = clamp(outerAcidRim + fizzRing * 0.82, 0.0, 1.0);
      secondaryLine = clamp(bubble * 1.15, 0.0, 1.0);
      coreMask = smoothstep(0.32, 0.04, r) * 0.55;
      bodyTint = poolMask * 0.34;
      darkFill = poolMask * 0.68;
    }

    float linePeak = clamp(max(primaryLine, secondaryLine), 0.0, 1.0);
    vec3 baseRgb = mix(uInkColor, uPrimaryColor, clamp(bodyTint * 2.2, 0.0, 1.0));
    vec3 lineRgb = mix(uPrimaryColor, uSecondaryColor, clamp(secondaryLine * 0.85, 0.0, 1.0));
    vec3 finalRgb = mix(baseRgb, lineRgb * (0.95 + 0.35 * uHdrBoost), linePeak);
    finalRgb = mix(finalRgb, uCoreColor * min(1.55, uHdrBoost), clamp(coreMask * 0.78 + primaryLine * secondaryLine * 0.62, 0.0, 1.0));

    float alpha = clamp(max(max(darkFill, bodyTint), max(linePeak * 0.94, coreMask * 0.85)) * uOpacity * life, 0.0, 0.96);
    if (alpha < 0.018) discard;
    gl_FragColor = vec4(finalRgb, alpha);
  }
`;

export const VFX_VOLUME_VERT = /* glsl */ `
  uniform float uTime;
  uniform float uVolumeKind;
  uniform float uDisplaceAmp;

  varying vec2 vUv;
  varying vec3 vNormalW;
  varying vec3 vViewDir;
  varying vec3 vLocalPos;

  void main() {
    vUv = uv;
    vLocalPos = position;
    vec3 displaced = position;

    if (uDisplaceAmp > 0.001 && (uVolumeKind < 1.5 || abs(uVolumeKind - 3.0) < 0.5)) {
      float waveA = sin(position.x * 4.4 + uTime * 3.8) * cos(position.y * 4.1 - uTime * 3.2);
      float waveB = sin(position.z * 5.2 - uTime * 4.3 + position.y * 2.6);
      displaced += normal * (waveA * 0.6 + waveB * 0.4) * (uDisplaceAmp * 0.34);
    }

    vec4 worldPos = modelMatrix * vec4(displaced, 1.0);
    vNormalW = normalize(mat3(modelMatrix) * normal);
    vViewDir = normalize(cameraPosition - worldPos.xyz);
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

export const VFX_VOLUME_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uProgress;
  uniform float uVolumeKind;
  uniform vec3 uShadowColor;
  uniform vec3 uMidColor;
  uniform vec3 uRimColor;
  uniform vec3 uInternalGlowColor;
  uniform float uInternalGlowStrength;
  uniform float uOpacity;
  uniform vec3 uLightDir;

  varying vec2 vUv;
  varying vec3 vNormalW;
  varying vec3 vViewDir;
  varying vec3 vLocalPos;

  float vfxHash(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
  }

  float vfxNoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(vfxHash(i), vfxHash(i + vec2(1.0, 0.0)), u.x),
      mix(vfxHash(i + vec2(0.0, 1.0)), vfxHash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  float vfxFbm(vec2 p) {
    float v = 0.56 * vfxNoise(p);
    v += 0.30 * vfxNoise(p * 2.07 + vec2(17.1, 9.4));
    v += 0.14 * vfxNoise(p * 4.19 + vec2(5.2, 23.8));
    return v;
  }

  float hexDistVol(vec2 p) {
    p = abs(p);
    return max(dot(p, normalize(vec2(1.0, 1.7320508))), p.x);
  }

  float hexGridVol(vec2 uv, float scale, float lineW) {
    vec2 p = uv * scale;
    vec2 r = vec2(1.0, 1.7320508);
    vec2 h = r * 0.5;
    vec2 a = mod(p, r) - h;
    vec2 b = mod(p - h, r) - h;
    vec2 gv = dot(a, a) < dot(b, b) ? a : b;
    return smoothstep(lineW + 0.025, lineW * 0.25, 0.5 - hexDistVol(gv));
  }

  void main() {
    vec3 N = normalize(vNormalW);
    vec3 V = normalize(vViewDir);
    vec3 L = normalize(uLightDir);
    float ndotv = abs(dot(N, V));
    float fresnel = pow(clamp(1.0 - ndotv, 0.0, 1.0), 2.1);
    float ndotl = dot(N, L) * 0.5 + 0.5;
    int kind = int(floor(uVolumeKind + 0.5));
    float p = clamp(uProgress, 0.0, 1.0);

    if (kind == 0) {
      // 0: Layered Turbulent Stepped Micro-Voxel Flame (blistering white-gold core -> vermilion/orange -> crimson tips)
      float n = vfxFbm(vec2(vUv.x * 6.5 + vLocalPos.x * 1.4, vUv.y * 5.2 - uTime * 5.8));
      float erode = smoothstep(0.14 + p * 0.40, 0.46 + p * 0.34, n + ndotv * 0.52);
      float facetStep = smoothstep(0.28, 0.36, ndotl) * 0.14 + smoothstep(0.68, 0.76, ndotl) * 0.12;
      float heat = clamp(ndotv * 0.62 + (1.0 - vUv.y) * 0.30 + (n - 0.44) * 0.38 + facetStep, 0.0, 1.0);
      vec3 col = mix(uShadowColor, uMidColor, smoothstep(0.18, 0.50, heat));
      col = mix(col, uRimColor, smoothstep(0.50, 0.74, heat));
      col = mix(col, uInternalGlowColor * 1.62, smoothstep(0.72, 0.90, heat));
      float alpha = clamp(erode * uOpacity * (1.0 - smoothstep(0.74, 1.0, p)), 0.0, 0.97);
      if (alpha < 0.03) discard;
      gl_FragColor = vec4(col, alpha);
      return;
    }

    if (kind == 1) {
      // 1: Teardown Billowing Charcoal-Amber Micro-Voxel Smoke (crisp 3-band flat-voxel cel soot + hot amber cracks)
      float n = vfxFbm(vec2(vUv.x * 5.6 + vLocalPos.x * 1.6, vUv.y * 5.0 - uTime * 1.45));
      float shade = clamp(ndotl * 0.84 + (n - 0.5) * 0.24, 0.0, 1.0);
      float band1 = smoothstep(0.32, 0.38, shade);
      float band2 = smoothstep(0.68, 0.74, shade);
      vec3 smokeRgb = mix(uShadowColor, uMidColor, band1);
      smokeRgb = mix(smokeRgb, uRimColor, band2 * 0.58);

      float coreSubsurface = (1.0 - smoothstep(0.06, 0.72, vUv.y + (n - 0.5) * 0.22)) * (0.48 + 0.52 * (1.0 - ndotl));
      float crackVeins = pow(clamp(1.0 - abs(n * 2.0 - 1.0), 0.0, 1.0), 3.6) * (1.0 - smoothstep(0.14, 0.82, vUv.y));
      float glowAmt = clamp((coreSubsurface * 0.72 + crackVeins * 0.95) * uInternalGlowStrength, 0.0, 1.38);
      smokeRgb += uInternalGlowColor * glowAmt;

      float puffMask = smoothstep(0.10 + p * 0.54, 0.34 + p * 0.42, n + 0.40);
      float alpha = clamp(puffMask * uOpacity * (1.0 - smoothstep(0.72, 1.0, p)), 0.0, 0.96);
      if (alpha < 0.04) discard;
      gl_FragColor = vec4(smokeRgb, alpha);
      return;
    }

    if (kind == 2) {
      // 2: Sculpted Translucent Swirling Hydro Ribbon (deep cerulean -> turquoise caustics -> crisp foamy white crest)
      float swirl = vfxFbm(vec2(vUv.x * 7.0 - uTime * 2.8, vUv.y * 4.2 + sin(vUv.x * 6.28318) * 0.45));
      float caustic = smoothstep(0.50, 0.76, swirl);
      float crestFoam = smoothstep(0.72, 0.92, vUv.y + (swirl - 0.5) * 0.24);
      float tailErode = smoothstep(0.0, 0.16, vUv.x) * (1.0 - smoothstep(0.86, 1.0, vUv.x));
      float bottomFade = smoothstep(0.0, 0.18, vUv.y);

      vec3 waterRgb = mix(uShadowColor, uMidColor, clamp(ndotl * 0.55 + caustic * 0.65, 0.0, 1.0));
      waterRgb = mix(waterRgb, uInternalGlowColor, clamp(caustic * 0.45 + fresnel * 0.42, 0.0, 1.0));
      waterRgb = mix(waterRgb, uRimColor * 1.18, clamp(crestFoam * 0.92 + fresnel * 0.30, 0.0, 1.0));

      float alpha = clamp((0.52 + caustic * 0.24 + crestFoam * 0.22 + fresnel * 0.18) * tailErode * bottomFade * uOpacity * (1.0 - smoothstep(0.75, 1.0, p)), 0.0, 0.94);
      if (alpha < 0.03) discard;
      gl_FragColor = vec4(waterRgb, alpha);
      return;
    }

    if (kind == 3) {
      // 3: Stylized Earth / Frost Mist Dust Plume
      float n = vfxFbm(vec2(vUv.x * 4.6 + uTime * 0.6, vUv.y * 4.2 - uTime * 0.9));
      float shade = clamp(ndotl * 0.8 + (n - 0.5) * 0.3, 0.0, 1.0);
      vec3 dustRgb = mix(uShadowColor, uMidColor, smoothstep(0.30, 0.46, shade));
      dustRgb = mix(dustRgb, uRimColor, smoothstep(0.66, 0.82, shade) * 0.75);
      dustRgb += uInternalGlowColor * uInternalGlowStrength * fresnel * 0.4;
      float alpha = clamp(smoothstep(0.16 + p * 0.45, 0.42 + p * 0.35, n + 0.35) * uOpacity * (1.0 - smoothstep(0.68, 1.0, p)), 0.0, 0.92);
      if (alpha < 0.03) discard;
      gl_FragColor = vec4(dustRgb, alpha);
      return;
    }

    if (kind == 4) {
      // 4: Jagged Stepped Micro-Voxel Obsidian Shadow Void Rift (abyssal pitch-black faces + sharp violet fracture veins)
      float n = vfxFbm(vec2(vUv.x * 8.2 + uTime * 1.2 + vLocalPos.x * 1.4, vUv.y * 7.2 - uTime * 1.8));
      float ridge = pow(clamp(1.0 - abs(n * 2.0 - 1.0), 0.0, 1.0), 6.2);
      float facetEdge = smoothstep(0.62, 0.94, fresnel);
      vec3 voidRgb = uShadowColor * (0.72 + 0.28 * smoothstep(0.45, 0.55, ndotl));
      voidRgb = mix(voidRgb, uMidColor * 1.05, clamp(ridge * 0.78 + facetEdge * 0.48, 0.0, 1.0));
      voidRgb += uInternalGlowColor * (ridge * 1.15 + smoothstep(0.72, 0.96, fresnel) * 0.92) * max(0.6, uInternalGlowStrength);
      float alpha = clamp((0.95 * smoothstep(0.0, 0.22, ndotv) + facetEdge * 0.92) * uOpacity * (1.0 - smoothstep(0.78, 1.0, p)), 0.0, 0.98);
      if (alpha < 0.03) discard;
      gl_FragColor = vec4(voidRgb, alpha);
      return;
    }

    if (kind == 5) {
      // 5: Faceted Crystalline Ice / Molten Basalt (3-band normal-quantized crystal facets)
      float facetLight = clamp(ndotl, 0.0, 1.0);
      float bandMid = smoothstep(0.30, 0.38, facetLight);
      float bandSpec = smoothstep(0.72, 0.80, facetLight);
      float ridgeSpec = pow(clamp(dot(reflect(-L, N), V), 0.0, 1.0), 10.0);
      float nCrevice = vfxFbm(vec2(vUv.x * 6.0, vUv.y * 5.0));

      vec3 crystalRgb = mix(uShadowColor, uMidColor, bandMid);
      crystalRgb = mix(crystalRgb, uRimColor, clamp(bandSpec * 0.65 + fresnel * 0.58 + ridgeSpec * 0.45, 0.0, 1.0));
      float baseGlow = (1.0 - smoothstep(0.05, 0.62, vUv.y)) * smoothstep(0.40, 0.72, nCrevice);
      crystalRgb += uInternalGlowColor * (baseGlow * 0.95 + fresnel * 0.25) * uInternalGlowStrength;

      float alpha = clamp(uOpacity * (1.0 - smoothstep(0.78, 1.0, p)), 0.0, 0.98);
      if (alpha < 0.03) discard;
      gl_FragColor = vec4(crystalRgb, alpha);
      return;
    }

    if (kind == 6) {
      // 6: Faceted Translucent Hexagonal Barrier Dome
      float hexLines = hexGridVol(vec2(vUv.x * 3.0, vUv.y * 1.8), 6.2, 0.042);
      float sweep = 0.5 + 0.5 * sin(vUv.y * 16.0 - uTime * 5.2);
      float baseRim = smoothstep(0.14, 0.0, vUv.y);
      vec3 domeRgb = mix(uShadowColor, uMidColor, clamp(fresnel * 0.75 + hexLines * 0.65, 0.0, 1.0));
      domeRgb = mix(domeRgb, uRimColor * 1.25, clamp(hexLines * (0.55 + 0.45 * sweep) + pow(fresnel, 1.6) * 0.72 + baseRim * 0.65, 0.0, 1.0));
      float alpha = clamp((0.14 + fresnel * 0.58 + hexLines * 0.44 + baseRim * 0.45) * uOpacity * (1.0 - smoothstep(0.80, 1.0, p)), 0.0, 0.90);
      if (alpha < 0.02) discard;
      gl_FragColor = vec4(domeRgb, alpha);
      return;
    }

    if (kind == 7) {
      // 7: Cathedral Light Pillar / Vertical Fluted Shaft
      float flutes = pow(0.5 + 0.5 * sin(vUv.x * 6.28318 * 7.0 + uTime * 1.5), 2.2);
      float helixA = pow(0.5 + 0.5 * sin(vUv.x * 6.28318 * 2.0 - vUv.y * 13.0 + uTime * 5.8), 4.0);
      float helixB = pow(0.5 + 0.5 * sin(vUv.x * 6.28318 * 3.0 + vUv.y * 9.5 - uTime * 4.4), 4.0);
      float radialSoft = pow(clamp(ndotv, 0.0, 1.0), 0.85);
      float vFade = smoothstep(0.0, 0.09, vUv.y) * (1.0 - smoothstep(0.58, 1.0, vUv.y));

      float shaftStrength = clamp(flutes * 0.62 + helixA * 0.55 + helixB * 0.40, 0.0, 1.0);
      vec3 pillarRgb = mix(uShadowColor, uMidColor, clamp(flutes * 0.75 + 0.25, 0.0, 1.0));
      pillarRgb = mix(pillarRgb, uRimColor * 1.28, clamp(helixA * 0.75 + radialSoft * flutes * 0.48, 0.0, 1.0));
      float alpha = clamp((0.16 + shaftStrength * 0.56) * radialSoft * vFade * uOpacity * (1.0 - smoothstep(0.74, 1.0, p)), 0.0, 0.86);
      if (alpha < 0.02) discard;
      gl_FragColor = vec4(pillarRgb, alpha);
      return;
    }

    if (kind == 8) {
      // 8: Bubbling Acidic Poison Cloud / Venom Glob (plum-obsidian shadow -> emerald acid -> chartreuse bubbles)
      float n = vfxFbm(vec2(vUv.x * 6.2 + vLocalPos.x * 1.5, vUv.y * 5.4 - uTime * 2.1));
      float cellN = vfxNoise(vec2(vUv.x * 11.5 - uTime * 1.8, vUv.y * 10.5 - uTime * 2.6));
      float bubbles = smoothstep(0.62, 0.86, cellN);
      float shade = clamp(ndotl * 0.72 + (n - 0.45) * 0.36, 0.0, 1.0);
      vec3 venomRgb = mix(uShadowColor, uMidColor, smoothstep(0.24, 0.56, shade));
      venomRgb = mix(venomRgb, uRimColor * 1.18, clamp(bubbles * 0.82 + fresnel * 0.65, 0.0, 1.0));
      venomRgb += uInternalGlowColor * (bubbles * 0.75 + smoothstep(0.55, 0.92, fresnel) * 0.65) * max(0.5, uInternalGlowStrength);
      float mask = smoothstep(0.12 + p * 0.46, 0.36 + p * 0.38, n + 0.42);
      float alpha = clamp(mask * uOpacity * (1.0 - smoothstep(0.72, 1.0, p)), 0.0, 0.95);
      if (alpha < 0.03) discard;
      gl_FragColor = vec4(venomRgb, alpha);
      return;
    }

    // 9: Pearlescent Spider-Silk Cocoon / Binding Strands (translucent ivory with fibrous cross-sheen)
    float fiberA = pow(0.5 + 0.5 * sin(vUv.x * 42.0 + vUv.y * 24.0 - uTime * 1.2), 3.0);
    float fiberB = pow(0.5 + 0.5 * sin(vUv.x * 34.0 - vUv.y * 28.0 + uTime * 0.9), 3.0);
    float fibers = clamp(fiberA * 0.72 + fiberB * 0.62, 0.0, 1.0);
    float vEdge = smoothstep(0.0, 0.14, vUv.y) * (1.0 - smoothstep(0.84, 1.0, vUv.y));
    vec3 silkRgb = mix(uShadowColor, uMidColor, clamp(ndotl * 0.6 + fibers * 0.55, 0.0, 1.0));
    silkRgb = mix(silkRgb, uRimColor * 1.16, clamp(fibers * 0.68 + fresnel * 0.72, 0.0, 1.0));
    float alpha = clamp((0.26 + fibers * 0.52 + fresnel * 0.45) * vEdge * uOpacity * (1.0 - smoothstep(0.78, 1.0, p)), 0.0, 0.90);
    if (alpha < 0.025) discard;
    gl_FragColor = vec4(silkRgb, alpha);
  }
`;

export const VFX_BEAM_BOLT_VERT = /* glsl */ `
  varying vec2 vUv;

  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const VFX_BEAM_BOLT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uProgress;
  uniform float uVariant;
  uniform vec3 uCoreColor;
  uniform vec3 uMidColor;
  uniform vec3 uOuterColor;
  uniform float uOpacity;
  uniform float uHdrBoost;

  varying vec2 vUv;

  float boltHash(float n) {
    return fract(sin(n * 127.1) * 43758.5453123);
  }

  float boltNoise1(float x) {
    float i = floor(x);
    float f = fract(x);
    return mix(boltHash(i), boltHash(i + 1.0), f);
  }

  void main() {
    float p = clamp(uProgress, 0.0, 1.0);
    float fadeOut = 1.0 - smoothstep(0.68, 1.0, p);
    if (fadeOut < 0.01) discard;

    int variant = int(floor(uVariant + 0.5));
    float dCenter = abs(vUv.y - 0.5) * 2.0;

    if (variant == 0) {
      // 0: Piercing Arcane / Holy / Shadow Beam with counter-rotating helical plasma ribbons
      float endTaper = smoothstep(0.0, 0.06, vUv.x) * (1.0 - smoothstep(0.94, 1.0, vUv.x));
      float coreBeam = smoothstep(0.24, 0.04, dCenter);
      float midSheath = smoothstep(0.56, 0.16, dCenter);
      float helixY1 = 0.5 + sin(vUv.x * 20.0 - uTime * 16.0) * 0.28;
      float helixY2 = 0.5 - sin(vUv.x * 15.0 - uTime * 12.0 + 1.4) * 0.34;
      float ribbon1 = smoothstep(0.11, 0.025, abs(vUv.y - helixY1));
      float ribbon2 = smoothstep(0.09, 0.020, abs(vUv.y - helixY2));
      float pulse = 0.85 + 0.15 * sin(vUv.x * 32.0 - uTime * 28.0);

      vec3 col = mix(uOuterColor, uMidColor, clamp(midSheath * 0.78 + ribbon1 * 0.85, 0.0, 1.0));
      col = mix(col, uCoreColor * min(1.55, uHdrBoost), clamp(coreBeam * 0.92 + ribbon2 * 0.55, 0.0, 1.0));
      float alpha = clamp((coreBeam * 0.95 + midSheath * 0.44 + max(ribbon1, ribbon2) * 0.82) * pulse * endTaper * uOpacity * fadeOut, 0.0, 0.96);
      if (alpha < 0.02) discard;
      gl_FragColor = vec4(col, alpha);
      return;
    }

    if (variant == 1) {
      // 1: Multi-Branch Jagged Electric Lightning Ribbon
      float stepTime = floor(uTime * 26.0);
      float env = sin(clamp(vUv.x, 0.0, 1.0) * 3.14159265);
      float jag1 = (boltNoise1(vUv.x * 11.0 + stepTime * 3.7) - 0.5) * 0.52 * env;
      float jag2 = (boltNoise1(vUv.x * 23.0 - stepTime * 5.3) - 0.5) * 0.18 * env;
      float mainCenter = 0.5 + jag1 + jag2;
      float dMain = abs(vUv.y - mainCenter);

      float forkCenterA = mainCenter + (vUv.x - 0.28) * 0.75 + (boltNoise1(vUv.x * 17.0 + stepTime * 2.1) - 0.5) * 0.14;
      float forkMaskA = smoothstep(0.24, 0.30, vUv.x) * (1.0 - smoothstep(0.62, 0.72, vUv.x));
      float dForkA = abs(vUv.y - forkCenterA);

      float forkCenterB = mainCenter - (vUv.x - 0.50) * 0.72 + (boltNoise1(vUv.x * 19.0 + stepTime * 4.1) - 0.5) * 0.14;
      float forkMaskB = smoothstep(0.46, 0.52, vUv.x) * (1.0 - smoothstep(0.84, 0.94, vUv.x));
      float dForkB = abs(vUv.y - forkCenterB);

      float mainCore = smoothstep(0.065, 0.014, dMain);
      float mainCorona = smoothstep(0.24, 0.04, dMain);
      float forkCore = max(smoothstep(0.045, 0.010, dForkA) * forkMaskA, smoothstep(0.045, 0.010, dForkB) * forkMaskB);
      float forkCorona = max(smoothstep(0.15, 0.03, dForkA) * forkMaskA, smoothstep(0.15, 0.03, dForkB) * forkMaskB);

      float core = clamp(mainCore + forkCore * 0.85, 0.0, 1.0);
      float corona = clamp(mainCorona + forkCorona * 0.72, 0.0, 1.0);
      vec3 col = mix(uOuterColor, uMidColor, clamp(corona, 0.0, 1.0));
      col = mix(col, uCoreColor * min(1.60, uHdrBoost), core);
      float alpha = clamp((corona * 0.68 + core * 0.96) * uOpacity * fadeOut, 0.0, 0.98);
      if (alpha < 0.025) discard;
      gl_FragColor = vec4(col, alpha);
      return;
    }

    if (variant == 2) {
      // 2: Helical Piercing Spear / Polearm Thrust Cone
      float helixA = pow(0.5 + 0.5 * sin(vUv.x * 6.28318 * 3.0 - vUv.y * 18.0 + uTime * 20.0), 3.0);
      float helixB = pow(0.5 + 0.5 * sin(vUv.x * 6.28318 * 5.0 + vUv.y * 12.0 - uTime * 16.0), 3.0);
      float chevron = smoothstep(0.14, 0.03, abs(fract(vUv.y * 3.2 - uTime * 4.5) - 0.5));
      float needleTip = smoothstep(0.68, 0.96, vUv.y);
      float tailFade = smoothstep(0.0, 0.20, vUv.y) * (1.0 - smoothstep(0.95, 1.0, vUv.y));

      float streaks = clamp(helixA * 0.82 + helixB * 0.48 + chevron * 0.45, 0.0, 1.0);
      vec3 col = mix(uOuterColor, uMidColor, clamp(streaks * 0.85 + 0.15, 0.0, 1.0));
      col = mix(col, uCoreColor * min(1.42, uHdrBoost), clamp(needleTip * 0.88 + helixA * chevron * 0.65, 0.0, 1.0));
      float alpha = clamp((0.20 + streaks * 0.68 + needleTip * 0.55) * tailFade * uOpacity * fadeOut, 0.0, 0.92);
      if (alpha < 0.025) discard;
      gl_FragColor = vec4(col, alpha);
      return;
    }

    if (variant == 3) {
      // 3: Aerodynamic Bow / Crossbow Fletch-Wake Ribbon
      float tailTaper = smoothstep(0.0, 0.35, vUv.x) * (1.0 - smoothstep(0.94, 1.0, vUv.x));
      float coreNeedle = smoothstep(0.14, 0.02, dCenter);
      float twinShear = smoothstep(0.11, 0.02, abs(dCenter - (0.34 + 0.18 * (1.0 - vUv.x))));
      float slipScroll = 0.62 + 0.38 * sin(vUv.x * 24.0 - uTime * 26.0);
      vec3 col = mix(uOuterColor, uMidColor, clamp(twinShear * 0.9 + coreNeedle * 0.5, 0.0, 1.0));
      col = mix(col, uCoreColor * min(1.40, uHdrBoost), coreNeedle);
      float alpha = clamp((coreNeedle * 0.92 + twinShear * 0.68) * slipScroll * tailTaper * uOpacity * fadeOut, 0.0, 0.92);
      if (alpha < 0.02) discard;
      gl_FragColor = vec4(col, alpha);
      return;
    }

    if (variant == 4) {
      // 4: Stretched Pearlescent Spider-Silk Strand Projectile (braided multi-strand silk + sticky beads)
      float endTaper = smoothstep(0.0, 0.08, vUv.x) * (1.0 - smoothstep(0.95, 1.0, vUv.x));
      float s1 = smoothstep(0.09, 0.02, abs(vUv.y - (0.5 + sin(vUv.x * 16.0 - uTime * 14.0) * 0.14)));
      float s2 = smoothstep(0.08, 0.018, abs(vUv.y - (0.5 - sin(vUv.x * 12.0 - uTime * 11.0 + 1.2) * 0.22)));
      float s3 = smoothstep(0.07, 0.016, abs(vUv.y - (0.5 + cos(vUv.x * 19.0 - uTime * 16.0) * 0.26)));
      float beadPhase = fract(vUv.x * 7.0 - uTime * 3.5);
      float bead = smoothstep(0.14, 0.03, length(vec2((beadPhase - 0.5) * 0.65, vUv.y - 0.5)));
      float strands = clamp(max(s1, max(s2 * 0.88, s3 * 0.78)) + bead * 0.9, 0.0, 1.0);
      vec3 col = mix(uOuterColor, uMidColor, strands);
      col = mix(col, uCoreColor * min(1.28, uHdrBoost), clamp(s1 * 0.72 + bead * 0.85, 0.0, 1.0));
      float alpha = clamp(strands * endTaper * uOpacity * fadeOut, 0.0, 0.94);
      if (alpha < 0.02) discard;
      gl_FragColor = vec4(col, alpha);
      return;
    }

    // 5: Acidic Venom Sting / Spit Stream (corrosive emerald-violet stinger jet with sizzling notches)
    float endTaper = smoothstep(0.0, 0.08, vUv.x) * (1.0 - smoothstep(0.93, 1.0, vUv.x));
    float jag = (boltNoise1(vUv.x * 14.0 - uTime * 18.0) - 0.5) * 0.24;
    float dAcid = abs(vUv.y - (0.5 + jag));
    float acidCore = smoothstep(0.14, 0.025, dAcid);
    float acidAura = smoothstep(0.42, 0.10, dAcid);
    float dripNotch = smoothstep(0.55, 0.85, boltNoise1(vUv.x * 26.0 - uTime * 22.0));
    vec3 col = mix(uOuterColor, uMidColor, clamp(acidAura + dripNotch * 0.35, 0.0, 1.0));
    col = mix(col, uCoreColor * min(1.42, uHdrBoost), clamp(acidCore + dripNotch * acidAura * 0.45, 0.0, 1.0));
    float alpha = clamp((acidAura * 0.62 + acidCore * 0.95) * endTaper * uOpacity * fadeOut, 0.0, 0.95);
    if (alpha < 0.02) discard;
    gl_FragColor = vec4(col, alpha);
  }
`;

const SLASH_RIBBON_VERT = /* glsl */ `
  uniform float uProgress;
  uniform float uArcSpan;
  uniform float uInnerRadius;
  uniform float uOuterRadius;
  uniform float uHelixRise;
  uniform float uBladeCrown;
  uniform float uIsInkPass;

  varying vec2 vUv;

  void main() {
    vUv = uv;
    float headT = clamp(uProgress * 2.15, 0.0, 1.0);
    float tailT = clamp((uProgress - 0.50) * 2.05, 0.0, 1.0);
    float sweepT = mix(tailT, headT, uv.x);
    float angle = mix(-0.5 * uArcSpan, 0.5 * uArcSpan, sweepT);

    float crescentProfile = sin(pow(clamp(uv.x, 0.0, 1.0), 0.62) * 3.14159265);
    float inkExpand = uIsInkPass > 0.5 ? 0.072 : 0.0;
    float dynamicInner = mix(uOuterRadius * 0.88, max(0.08, uInnerRadius - inkExpand * 0.95), crescentProfile);
    float dynamicOuter = uOuterRadius + inkExpand * (0.72 + 0.58 * crescentProfile);
    float r = mix(dynamicInner, dynamicOuter, uv.y);

    float yLift = (sweepT - 0.5) * uHelixRise + sin(uv.y * 3.14159265) * uBladeCrown * crescentProfile;
    if (uIsInkPass > 0.5) {
      yLift -= 0.024;
    }
    vec3 localPos = vec3(sin(angle) * r, yLift, cos(angle) * r);

    gl_Position = projectionMatrix * modelViewMatrix * vec4(localPos, 1.0);
  }
`;

const SLASH_RIBBON_FRAG = /* glsl */ `
  uniform float uProgress;
  uniform float uOpacity;
  uniform float uHdrBoost;
  uniform float uIsInkPass;
  uniform float uVfxTier;
  uniform float uNoiseScale;
  uniform float uCelSteps;
  uniform vec3 uInkColor;
  uniform vec3 uWakeColor;
  uniform vec3 uBodyColor;
  uniform vec3 uEdgeColor;

  varying vec2 vUv;

  float slashHash21(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
  }

  float slashValueNoise(vec2 uv) {
    vec2 i = floor(uv);
    vec2 f = fract(uv);
    vec2 u = f * f * (3.0 - 2.0 * f);
    float a = slashHash21(i);
    float b = slashHash21(i + vec2(1.0, 0.0));
    float c = slashHash21(i + vec2(0.0, 1.0));
    float d = slashHash21(i + vec2(1.0, 1.0));
    return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
  }

  float slashFbm2(vec2 p) {
    float v = 0.58 * slashValueNoise(p);
    v += 0.42 * slashValueNoise(p * 2.13 + vec2(13.7, 5.9));
    return v;
  }

  void main() {
    float p = clamp(uProgress, 0.0, 1.0);
    float nScale = max(2.0, uNoiseScale);
    float noise = slashFbm2(vec2(vUv.x * nScale - p * 3.8, vUv.y * nScale * 0.65));

    // Crisp noise-eroded trailing wake (BotW/Hytale/Genshin tongue dissolve)
    float erodeCut = clamp((p - 0.34) * 1.48, 0.0, 0.96);
    float wakeMask = smoothstep(erodeCut - 0.07, erodeCut + 0.06, vUv.x + (noise - 0.5) * 0.32);
    float tipCap = 1.0 - smoothstep(0.93, 1.0, vUv.x);
    float tailTaper = smoothstep(0.0, 0.11, vUv.x);

    // Sharp cel-stepped radial striations + silky elongated SAO aerodynamic speed-lines
    float radial = clamp(vUv.y, 0.0, 1.0);
    float groove = slashValueNoise(vec2(vUv.x * 10.0 - p * 6.4, radial * 5.2));
    float speedLineA = smoothstep(0.58, 0.86, slashValueNoise(vec2(vUv.x * 3.0 - p * 10.5, radial * 28.0)));
    float speedLineB = smoothstep(0.68, 0.92, slashValueNoise(vec2(vUv.x * 4.4 - p * 14.0 + 7.1, radial * 46.0)));
    float speedLine = clamp(speedLineA * 0.72 + speedLineB * 0.46, 0.0, 1.0) * smoothstep(0.14, 0.42, radial);
    float innerMask = smoothstep(0.05, 0.22, radial + (groove - 0.5) * 0.14);
    float outerClip = 1.0 - smoothstep(0.95, 1.0, radial);

    // Life curve: instant punch-in, bold hold across peak, snappy tail dissipation
    float lifeIn = smoothstep(0.0, 0.08, p + 0.04);
    float lifeOut = 1.0 - smoothstep(0.70, 1.0, p);
    float lifeFade = lifeIn * lifeOut;

    if (uIsInkPass > 0.5) {
      if (uVfxTier < 1.5) discard;
      float inkMask = wakeMask * tipCap * tailTaper * smoothstep(0.02, 0.15, radial) * outerClip;
      float inkAlpha = smoothstep(0.24, 0.40, inkMask) * 0.84 * uOpacity * lifeFade;
      if (inkAlpha < 0.02) discard;
      gl_FragColor = vec4(uInkColor, clamp(inkAlpha, 0.0, 0.90));
      return;
    }

    // Tier 1 (Grimgar x BotW Grounded Basic): restrained translucent silver-grey steel wind-streak (ZERO neon glow)
    if (uVfxTier < 1.5) {
      float thinBand = smoothstep(0.16, 0.46, radial) * outerClip;
      float razorSteel = smoothstep(0.76, 0.92, radial) * outerClip;
      float airStreak = 0.76 + 0.24 * speedLine;
      vec3 steelRgb = mix(uWakeColor, uBodyColor, smoothstep(0.20, 0.80, radial));
      steelRgb = mix(steelRgb, uEdgeColor, razorSteel * 0.58);
      float steelAlpha = clamp((thinBand * 0.62 + razorSteel * 0.55) * airStreak * wakeMask * tipCap * tailTaper * uOpacity * lifeFade, 0.0, 0.44);
      if (steelAlpha < 0.015) discard;
      gl_FragColor = vec4(steelRgb, steelAlpha);
      return;
    }

    // Smooth 3-band cel body + silky SAO speed-lines + razor white-hot leading 14% blade edge
    float bandSignal = clamp(radial * 0.90 + (groove - 0.46) * 0.14 + speedLine * 0.16 + vUv.x * 0.12, 0.0, 1.0);
    float midBand = smoothstep(0.28, 0.36, bandSignal);
    float brightBand = smoothstep(0.58, 0.66, bandSignal);
    float celLevel = uCelSteps > 2.5
      ? (0.5 * midBand + 0.5 * brightBand)
      : step(0.45, bandSignal);
    vec3 quantizedColor = mix(uWakeColor, uBodyColor, mix(midBand, celLevel, 0.88));

    float tierCrestMul = uVfxTier > 2.5 ? 1.18 : 1.0;
    float razorOuter = smoothstep(0.84, 0.93, radial) * outerClip;
    float leadingCrest = smoothstep(0.78, 0.94, vUv.x) * tipCap * smoothstep(0.40, 0.72, radial);
    float tailZone = (1.0 - smoothstep(0.12, 0.28, vUv.x)) * wakeMask * smoothstep(0.14, 0.32, radial);
    float sparkFleck = step(0.91, slashHash21(floor(vec2(vUv.x * 92.0 - p * 16.0, radial * 44.0)))) * tailZone;
    float razorWhite = clamp(razorOuter + leadingCrest * 0.84 + speedLine * 0.22 + sparkFleck * 0.55, 0.0, 1.0);

    vec3 finalRgb = quantizedColor * (0.94 + 0.26 * brightBand + 0.22 * speedLine) + uEdgeColor * (min(2.15, uHdrBoost) * 0.56 * tierCrestMul) * razorWhite;
    float bodyAlpha = smoothstep(0.18, 0.32, wakeMask * innerMask * tailTaper) * tipCap * outerClip;
    float alpha = clamp((bodyAlpha * 0.86 + razorWhite * 0.56) * uOpacity * lifeFade, 0.0, 1.0);

    if (alpha < 0.015) discard;
    gl_FragColor = vec4(finalRgb, alpha);
  }
`;

export const SLASH_STYLE_PRESETS = Object.freeze({
  steel: {
    wakeColor: 0x6488a8,
    bodyColor: 0xcbe4f8,
    edgeColor: 0xffffff,
    hdrBoost: 2.15,
    arcSpan: THREE.MathUtils.degToRad(142),
    innerRadius: 0.48,
    outerRadius: 1.24,
    duration: 0.25,
    tiltZ: -0.24,
    helixRise: -0.18,
    bladeCrown: 0.05,
  },
  flame: {
    wakeColor: 0x7f1d1d,
    bodyColor: 0xff5a00,
    edgeColor: 0xfff3b0,
    hdrBoost: 2.65,
    arcSpan: THREE.MathUtils.degToRad(152),
    innerRadius: 0.44,
    outerRadius: 1.38,
    duration: 0.30,
    tiltZ: -0.28,
    helixRise: -0.22,
    bladeCrown: 0.075,
  },
  divine_smite: {
    wakeColor: 0xb45309,
    bodyColor: 0xfbbf24,
    edgeColor: 0xfffbeb,
    hdrBoost: 2.95,
    arcSpan: THREE.MathUtils.degToRad(168),
    innerRadius: 0.42,
    outerRadius: 1.72,
    duration: 0.36,
    tiltZ: -0.35,
    helixRise: -0.32,
    bladeCrown: 0.095,
  },
  shadow: {
    wakeColor: 0x0f051d,
    bodyColor: 0x581c87,
    edgeColor: 0xe879f9,
    hdrBoost: 2.45,
    arcSpan: THREE.MathUtils.degToRad(146),
    innerRadius: 0.46,
    outerRadius: 1.28,
    duration: 0.27,
    tiltZ: -0.44,
    helixRise: -0.16,
    bladeCrown: 0.055,
    twinCross: true,
  },
  whirlwind: {
    wakeColor: 0x475569,
    bodyColor: 0x93c5fd,
    edgeColor: 0xffffff,
    hdrBoost: 2.35,
    arcSpan: THREE.MathUtils.degToRad(338),
    innerRadius: 0.56,
    outerRadius: 1.56,
    duration: 0.38,
    tiltZ: 0.06,
    helixRise: 0.14,
    bladeCrown: 0.07,
  },
  crit: {
    wakeColor: 0x881337,
    bodyColor: 0xf59e0b,
    edgeColor: 0xffffff,
    hdrBoost: 2.85,
    arcSpan: THREE.MathUtils.degToRad(160),
    innerRadius: 0.42,
    outerRadius: 1.54,
    duration: 0.32,
    tiltZ: -0.32,
    helixRise: -0.26,
    bladeCrown: 0.08,
  },
  slash_gale: {
    wakeColor: 0x0e7490,
    bodyColor: 0x7dd3fc,
    edgeColor: 0xf8fafc,
    hdrBoost: 2.75,
    arcSpan: THREE.MathUtils.degToRad(166),
    innerRadius: 0.46,
    outerRadius: 1.56,
    duration: 0.28,
    tiltZ: -0.20,
    helixRise: -0.14,
    bladeCrown: 0.068,
    twinCross: true,
  },
  iaido_flash: {
    wakeColor: 0x1e3a8a,
    bodyColor: 0xbae6fd,
    edgeColor: 0xffffff,
    hdrBoost: 3.05,
    arcSpan: THREE.MathUtils.degToRad(178),
    innerRadius: 0.52,
    outerRadius: 1.82,
    duration: 0.24,
    tiltZ: -0.12,
    helixRise: -0.06,
    bladeCrown: 0.045,
    twinCross: true,
  },
  sunder_gold: {
    wakeColor: 0x78350f,
    bodyColor: 0xd97706,
    edgeColor: 0xfef08a,
    hdrBoost: 2.8,
    arcSpan: THREE.MathUtils.degToRad(162),
    innerRadius: 0.40,
    outerRadius: 1.68,
    duration: 0.35,
    tiltZ: -0.40,
    helixRise: -0.28,
    bladeCrown: 0.09,
  },
  crimson_whirlwind: {
    inkColor: 0x1e0305,
    wakeColor: 0x450a0a,
    bodyColor: 0xdc2626,
    edgeColor: 0xffe4e6,
    hdrBoost: 2.9,
    arcSpan: THREE.MathUtils.degToRad(348),
    innerRadius: 0.54,
    outerRadius: 1.78,
    duration: 0.42,
    tiltZ: 0.08,
    helixRise: 0.18,
    bladeCrown: 0.085,
    twinCross: true,
  },
  '1h_sword': {
    inkColor: 0x0b1726,
    wakeColor: 0x1e40af,
    bodyColor: 0x38bdf8,
    edgeColor: 0xf8fafc,
    hdrBoost: 1.85,
    arcSpan: THREE.MathUtils.degToRad(168),
    innerRadius: 0.72,
    outerRadius: 1.82,
    width: 1.10,
    duration: 0.34,
    tiltZ: 0.42,
    roll: 0.42,
    pitch: 0.06,
    helixRise: -0.24,
    bladeCrown: 0.09,
  },
  '2h_greatsword': {
    inkColor: 0x260904,
    wakeColor: 0x9a3412,
    bodyColor: 0xf59e0b,
    edgeColor: 0xfef3c7,
    secondaryInkColor: 0x2a0505,
    secondaryWakeColor: 0x7f1d1d,
    secondaryBodyColor: 0xea580c,
    secondaryEdgeColor: 0xfbbf24,
    doubleBand: true,
    hdrBoost: 1.90,
    arcSpan: THREE.MathUtils.degToRad(196),
    innerRadius: 0.60,
    outerRadius: 2.12,
    width: 1.52,
    duration: 0.40,
    tiltZ: 0.36,
    roll: 0.36,
    pitch: 0.10,
    helixRise: -0.34,
    bladeCrown: 0.12,
  },
  '2h_hammer': {
    inkColor: 0x1c1208,
    wakeColor: 0x92400e,
    bodyColor: 0xf59e0b,
    edgeColor: 0xfef3c7,
    hdrBoost: 1.85,
    arcSpan: THREE.MathUtils.degToRad(164),
    innerRadius: 0.56,
    outerRadius: 1.98,
    width: 1.42,
    duration: 0.42,
    tiltZ: Math.PI * 0.42,
    roll: Math.PI * 0.42,
    pitch: 0.14,
    helixRise: -0.36,
    bladeCrown: 0.13,
  },
  polearm: {
    inkColor: 0x071f24,
    wakeColor: 0x0e7490,
    bodyColor: 0x22d3ee,
    edgeColor: 0xf0f9ff,
    hdrBoost: 1.80,
    arcSpan: THREE.MathUtils.degToRad(148),
    innerRadius: 0.72,
    outerRadius: 2.18,
    width: 1.46,
    duration: 0.34,
    tiltZ: 0.24,
    roll: 0.24,
    pitch: 0.08,
    helixRise: -0.10,
    bladeCrown: 0.06,
  },
  dual_blades: {
    inkColor: 0x2e0521,
    wakeColor: 0xbe185d,
    bodyColor: 0xf43f5e,
    edgeColor: 0xfff1f2,
    secondaryInkColor: 0x082f49,
    secondaryWakeColor: 0x0284c7,
    secondaryBodyColor: 0x22d3ee,
    secondaryEdgeColor: 0xecfeff,
    hdrBoost: 1.55,
    arcSpan: THREE.MathUtils.degToRad(86),
    innerRadius: 1.24,
    outerRadius: 1.72,
    width: 0.48,
    duration: 0.38,
    tiltZ: 0.663,
    roll: 0.663,
    pitch: 0.08,
    secondaryRoll: Math.PI - 0.663,
    secondaryDelay: 0.015,
    helixRise: -0.04,
    bladeCrown: 0.06,
    twinCross: true,
    dualCross: true,
    crossMode: 'x_cross',
  },
  sword_shield_parry: {
    inkColor: 0x2c1b04,
    wakeColor: 0xb45309,
    bodyColor: 0xfbbf24,
    edgeColor: 0xfef9c3,
    hdrBoost: 1.80,
    arcSpan: THREE.MathUtils.degToRad(210),
    innerRadius: 0.56,
    outerRadius: 1.38,
    width: 0.82,
    duration: 0.34,
    tiltZ: 0.38,
    roll: 0.38,
    pitch: 0.06,
    helixRise: 0.06,
    bladeCrown: 0.11,
  },
  bow: {
    inkColor: 0x062c22,
    wakeColor: 0x0f766e,
    bodyColor: 0x34d399,
    edgeColor: 0xecfdf5,
    hdrBoost: 1.75,
    arcSpan: THREE.MathUtils.degToRad(92),
    innerRadius: 0.68,
    outerRadius: 1.24,
    width: 0.56,
    duration: 0.28,
    tiltZ: 0.22,
    roll: 0.22,
    pitch: 0.0,
    helixRise: 0.0,
    bladeCrown: 0.04,
  },
  basic_sword: {
    vfxTier: 1,
    inkColor: 0x1e293b,
    wakeColor: 0x94a3b8,
    bodyColor: 0xe2e8f0,
    edgeColor: 0xf8fafc,
    opacity: 0.56,
    hdrBoost: 0.45,
    arcSpan: THREE.MathUtils.degToRad(126),
    innerRadius: 1.38,
    outerRadius: 1.88,
    width: 0.48,
    duration: 0.26,
    tiltZ: 0.38,
    roll: 0.38,
    pitch: 0.06,
    helixRise: -0.06,
    bladeCrown: 0.02,
  },
  basic_axe: {
    vfxTier: 1,
    inkColor: 0x1e293b,
    wakeColor: 0x64748b,
    bodyColor: 0xd1d5db,
    edgeColor: 0xf8fafc,
    opacity: 0.34,
    hdrBoost: 0.48,
    arcSpan: THREE.MathUtils.degToRad(128),
    innerRadius: 0.78,
    outerRadius: 1.56,
    width: 0.72,
    duration: 0.25,
    tiltZ: 0.32,
    roll: 0.32,
    pitch: 0.08,
    helixRise: -0.08,
    bladeCrown: 0.03,
  },
  basic_bow: {
    vfxTier: 1,
    inkColor: 0x1e293b,
    wakeColor: 0x64748b,
    bodyColor: 0xcbd5e1,
    edgeColor: 0xf8fafc,
    opacity: 0.28,
    hdrBoost: 0.42,
    arcSpan: THREE.MathUtils.degToRad(72),
    innerRadius: 0.84,
    outerRadius: 1.24,
    width: 0.36,
    duration: 0.20,
    tiltZ: 0.16,
    roll: 0.16,
    pitch: 0.0,
    helixRise: 0.0,
    bladeCrown: 0.02,
  },
});

function buildParametricRibbonUnitGeometry(segU = 30, segV = 5) {
  const vertCount = (segU + 1) * (segV + 1);
  const positions = new Float32Array(vertCount * 3);
  const uvs = new Float32Array(vertCount * 2);
  const indices = [];

  let pIdx = 0;
  let uvIdx = 0;
  for (let iv = 0; iv <= segV; iv++) {
    const v = iv / segV;
    for (let iu = 0; iu <= segU; iu++) {
      const u = iu / segU;
      positions[pIdx++] = u;
      positions[pIdx++] = 0;
      positions[pIdx++] = v;
      uvs[uvIdx++] = u;
      uvs[uvIdx++] = v;
    }
  }

  const rowStride = segU + 1;
  for (let iv = 0; iv < segV; iv++) {
    for (let iu = 0; iu < segU; iu++) {
      const a = iv * rowStride + iu;
      const b = a + 1;
      const c = a + rowStride;
      const d = c + 1;
      indices.push(a, c, b, b, c, d);
    }
  }

  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geom.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geom.setIndex(indices);
  geom.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0, 0), 4.0);
  return geom;
}

export class WeaponSlashRibbon3D {
  constructor(parentGroup, options = {}) {
    this.parent = parentGroup;
    this.poolSize = options.poolSize ?? 18;
    this.particleEmitter = options.particleEmitter || null;

    this.group = new THREE.Group();
    this.group.name = 'weapon_slash_ribbons_3d';
    if (this.parent) {
      this.parent.add(this.group);
    }

    this._ribbonGeom = buildParametricRibbonUnitGeometry(32, 5);
    this._slots = [];

    for (let i = 0; i < this.poolSize; i++) {
      const uniforms = {
        uProgress: { value: 0 },
        uArcSpan: { value: 2.48 },
        uInnerRadius: { value: 0.48 },
        uOuterRadius: { value: 1.24 },
        uHelixRise: { value: -0.18 },
        uBladeCrown: { value: 0.05 },
        uOpacity: { value: 0.95 },
        uHdrBoost: { value: 2.2 },
        uIsInkPass: { value: 0.0 },
        uVfxTier: { value: 2.0 },
        uNoiseScale: { value: 6.5 },
        uCelSteps: { value: 3.0 },
        uInkColor: { value: new THREE.Color(0x0b1726) },
        uWakeColor: { value: new THREE.Color(0x6488a8) },
        uBodyColor: { value: new THREE.Color(0xcbe4f8) },
        uEdgeColor: { value: new THREE.Color(0xffffff) },
      };

      const inkUniforms = {
        uProgress: uniforms.uProgress,
        uArcSpan: uniforms.uArcSpan,
        uInnerRadius: uniforms.uInnerRadius,
        uOuterRadius: uniforms.uOuterRadius,
        uHelixRise: uniforms.uHelixRise,
        uBladeCrown: uniforms.uBladeCrown,
        uOpacity: uniforms.uOpacity,
        uHdrBoost: uniforms.uHdrBoost,
        uIsInkPass: { value: 1.0 },
        uVfxTier: uniforms.uVfxTier,
        uNoiseScale: uniforms.uNoiseScale,
        uCelSteps: uniforms.uCelSteps,
        uInkColor: uniforms.uInkColor,
        uWakeColor: uniforms.uWakeColor,
        uBodyColor: uniforms.uBodyColor,
        uEdgeColor: uniforms.uEdgeColor,
      };

      const inkMat = new THREE.ShaderMaterial({
        uniforms: inkUniforms,
        vertexShader: SLASH_RIBBON_VERT,
        fragmentShader: SLASH_RIBBON_FRAG,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.NormalBlending,
      });

      const inkMesh = new THREE.Mesh(this._ribbonGeom, inkMat);
      inkMesh.visible = false;
      inkMesh.frustumCulled = false;
      inkMesh.renderOrder = 1;
      this.group.add(inkMesh);

      const mat = new THREE.ShaderMaterial({
        uniforms,
        vertexShader: SLASH_RIBBON_VERT,
        fragmentShader: SLASH_RIBBON_FRAG,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
      });

      const mesh = new THREE.Mesh(this._ribbonGeom, mat);
      mesh.visible = false;
      mesh.frustumCulled = false;
      mesh.renderOrder = 2;
      this.group.add(mesh);

      this._slots.push({
        active: false,
        age: 0,
        delay: 0,
        duration: 0.26,
        vfxTier: 2,
        mesh,
        mat,
        inkMesh,
        inkMat,
        uniforms,
        followActor: null,
        heightOffset: 0.98,
      });
    }
  }

  _acquireSlot() {
    for (let i = 0; i < this._slots.length; i++) {
      if (!this._slots[i].active) return this._slots[i];
    }
    return this._slots[0];
  }

  /**
   * Spawns a 3D curved crescent blade ribbon in front of an actor or world position.
   * @param {THREE.Object3D | {x:number,y:number,z:number}} actorOrOrigin
   * @param {'steel'|'flame'|'divine_smite'|'shadow'|'whirlwind'|'crit'} [style='steel']
   * @param {object} [options]
   */
  spawnSlash(actorOrOrigin, style = 'steel', options = {}) {
    const normStyle = String(style || 'steel').toLowerCase();
    let presetKey = 'steel';
    if (SLASH_STYLE_PRESETS[normStyle]) {
      presetKey = normStyle;
    } else if (normStyle.includes('iaido') || normStyle.includes('iai_')) {
      presetKey = 'iaido_flash';
    } else if (normStyle.includes('gale')) {
      presetKey = 'slash_gale';
    } else if (normStyle.includes('crimson')) {
      presetKey = 'crimson_whirlwind';
    } else if (normStyle.includes('sunder') || normStyle.includes('earth_shatter')) {
      presetKey = 'sunder_gold';
    } else if (normStyle.includes('smite') || normStyle.includes('holy') || normStyle.includes('divine')) {
      presetKey = 'divine_smite';
    } else if (normStyle.includes('flame') || normStyle.includes('fire')) {
      presetKey = 'flame';
    } else if (normStyle.includes('shadow') || normStyle.includes('sneak') || normStyle.includes('twin')) {
      presetKey = 'shadow';
    } else if (normStyle.includes('whirl') || normStyle.includes('spin')) {
      presetKey = 'whirlwind';
    } else if (normStyle.includes('crit') || normStyle.includes('cleave')) {
      presetKey = 'crit';
    }

    const preset = SLASH_STYLE_PRESETS[presetKey];
    const vfxTier = resolveVfxTier(options.vfxTier ?? preset.vfxTier, 2);
    const isTier1 = vfxTier === 1;
    const isActorObj = Boolean(actorOrOrigin && actorOrOrigin.isObject3D);
    const basePos = isActorObj
      ? copyVec3(_v0, actorOrOrigin.position, 0).clone()
      : toVec3Clone(actorOrOrigin, 0);

    let yaw = options.yaw;
    if (typeof yaw !== 'number') {
      if (options.targetPos) {
        copyVec3(_v1, options.targetPos, basePos.y);
        yaw = Math.atan2(_v1.x - basePos.x, _v1.z - basePos.z);
      } else if (isActorObj) {
        yaw = actorOrOrigin.rotation.y;
      } else {
        yaw = 0;
      }
    }

    const heightOffset = options.heightOffset ?? (isActorObj ? 0.96 : 0.15);
    const scale = options.scale ?? 1.0;

    const resolvedOuter = options.outerRadius ?? options.radius ?? preset.outerRadius ?? preset.radius ?? 1.24;
    const resolvedWidth = options.width ?? preset.width;
    const resolvedInner =
      options.innerRadius !== undefined
        ? options.innerRadius
        : resolvedWidth !== undefined
          ? Math.max(0.08, resolvedOuter - resolvedWidth)
          : (preset.innerRadius ?? 0.48);

    const resolveColors = (useSecondary) => ({
      inkColor: useSecondary
        ? (options.secondaryInkColor ?? preset.secondaryInkColor ?? options.inkColor ?? preset.inkColor ?? 0x0d1522)
        : (options.inkColor ?? preset.inkColor ?? 0x0d1522),
      wakeColor: useSecondary
        ? (options.secondaryWakeColor ?? preset.secondaryWakeColor ?? options.wakeColor ?? preset.wakeColor)
        : (options.wakeColor ?? preset.wakeColor),
      bodyColor: useSecondary
        ? (options.secondaryBodyColor ?? preset.secondaryBodyColor ?? options.bodyColor ?? preset.bodyColor)
        : (options.bodyColor ?? preset.bodyColor),
      edgeColor: useSecondary
        ? (options.secondaryEdgeColor ?? preset.secondaryEdgeColor ?? options.edgeColor ?? preset.edgeColor)
        : (options.edgeColor ?? preset.edgeColor),
    });

    const launchSingleArc = (
      tiltZ,
      pitchX,
      delaySec,
      radiusScale = 1.0,
      mirrorDir = 1,
      useSecondaryColors = false,
      customPos = null,
      customQuat = null
    ) => {
      const slot = this._acquireSlot();
      slot.active = true;
      slot.age = 0;
      slot.delay = delaySec;
      slot.duration = options.duration ?? preset.duration;
      slot.vfxTier = vfxTier;
      slot.followActor = customPos ? null : (isActorObj && options.followActor !== false ? actorOrOrigin : null);
      slot.heightOffset = heightOffset;

      const palette = resolveColors(useSecondaryColors);
      const u = slot.uniforms;
      u.uProgress.value = 0;
      u.uVfxTier.value = vfxTier;
      u.uArcSpan.value = (options.arcSpan ?? preset.arcSpan) * mirrorDir;
      const effOuter = resolvedOuter * scale * radiusScale;
      const effInner = isTier1
        ? Math.max(0.24, effOuter - Math.min(0.52, (resolvedWidth ?? 0.48) * scale * radiusScale))
        : resolvedInner * scale * radiusScale;
      u.uInnerRadius.value = effInner;
      u.uOuterRadius.value = effOuter;
      u.uHelixRise.value = (options.helixRise ?? preset.helixRise) * mirrorDir;
      u.uBladeCrown.value = options.bladeCrown ?? preset.bladeCrown;
      u.uOpacity.value = isTier1 ? (options.opacity ?? preset.opacity ?? 0.56) : (options.opacity ?? preset.opacity ?? 0.96);
      u.uHdrBoost.value = isTier1 ? (options.hdrBoost ?? 0.45) : (options.hdrBoost ?? preset.hdrBoost) * (vfxTier === 3 ? 1.15 : 1.0);
      u.uNoiseScale.value = options.noiseScale ?? 6.5;
      u.uCelSteps.value = options.celSteps ?? 3.0;
      u.uInkColor.value.setHex(palette.inkColor);
      u.uWakeColor.value.setHex(isTier1 ? (options.wakeColor ?? 0x94a3b8) : palette.wakeColor);
      u.uBodyColor.value.setHex(isTier1 ? (options.bodyColor ?? 0xe2e8f0) : palette.bodyColor);
      u.uEdgeColor.value.setHex(isTier1 ? (options.edgeColor ?? 0xf8fafc) : palette.edgeColor);

      const desiredBlending = isTier1 ? THREE.NormalBlending : THREE.AdditiveBlending;
      if (slot.mat.blending !== desiredBlending) {
        slot.mat.blending = desiredBlending;
        slot.mat.needsUpdate = true;
      }

      if (customPos) {
        slot.mesh.position.copy(customPos);
      } else {
        slot.mesh.position.set(basePos.x, basePos.y + heightOffset, basePos.z);
      }
      if (customQuat) {
        slot.mesh.quaternion.copy(customQuat);
      } else {
        _e0.set(pitchX, yaw, tiltZ, 'YXZ');
        slot.mesh.quaternion.setFromEuler(_e0);
      }
      slot.mesh.visible = delaySec <= 0;

      if (slot.inkMesh) {
        slot.inkMesh.position.copy(slot.mesh.position);
        slot.inkMesh.quaternion.copy(slot.mesh.quaternion);
        slot.inkMesh.visible = !isTier1 && delaySec <= 0;
      }
      return slot;
    };

    const primaryTilt = options.roll ?? options.tiltZ ?? preset.roll ?? preset.tiltZ ?? 0;
    const primaryPitch = options.pitch ?? options.pitchX ?? preset.pitch ?? preset.pitchX ?? 0.08;
    const wantsDualCross = Boolean(options.dualCross ?? options.twinCross ?? preset.dualCross ?? preset.twinCross);
    const crossMode = options.crossMode ?? preset.crossMode ?? '';

    let primarySlot = null;
    if (wantsDualCross && crossMode === 'x_cross') {
      const targetCenter = options.crossCenter
        ? toVec3Clone(options.crossCenter, heightOffset)
        : options.targetPos
          ? toVec3Clone(options.targetPos, heightOffset)
          : new THREE.Vector3(
              basePos.x + Math.sin(yaw) * 1.15,
              basePos.y + heightOffset,
              basePos.z + Math.cos(yaw) * 1.15
            );
      const crossYaw = options.crossYaw ?? 0.06;
      const rMid = (resolvedInner + resolvedOuter) * 0.5 * scale;
      const buildCrossPose = (rollAngle, zNudge) => {
        const q = new THREE.Quaternion();
        _q0.setFromAxisAngle(_up, crossYaw);
        _q1.setFromAxisAngle(_fwdZ, rollAngle);
        q.multiply(_q0).multiply(_q1);
        _q1.setFromAxisAngle(new THREE.Vector3(1, 0, 0), Math.PI * 0.48);
        q.multiply(_q1);
        _v3.set(0, 0, rMid).applyQuaternion(q);
        const pos = targetCenter.clone().sub(_v3);
        pos.z += zNudge;
        return { pos, q };
      };
      const poseA = buildCrossPose(primaryTilt, 0.03);
      const poseB = buildCrossPose(
        options.secondaryRoll ?? preset.secondaryRoll ?? (Math.PI - primaryTilt),
        0.10
      );
      primarySlot = launchSingleArc(primaryTilt, primaryPitch, 0, 1.0, 1, false, poseA.pos, poseA.q);
      launchSingleArc(
        options.secondaryRoll ?? preset.secondaryRoll ?? (Math.PI - primaryTilt),
        primaryPitch,
        options.secondaryDelay ?? preset.secondaryDelay ?? 0.015,
        0.98,
        -1,
        true,
        poseB.pos,
        poseB.q
      );
    } else {
      primarySlot = launchSingleArc(primaryTilt, primaryPitch, 0, 1.0, options.reverse ? -1 : 1, false);

      if (wantsDualCross) {
        launchSingleArc(
          options.secondaryRoll ?? preset.secondaryRoll ?? -primaryTilt * 1.12,
          -primaryPitch,
          options.secondaryDelay ?? preset.secondaryDelay ?? 0.04,
          0.94,
          -1,
          true
        );
      }
    }

    // Greatsword double-band cleave: bold trailing crimson-amber inner crescent (Tier 2+ only)
    if (!isTier1 && (preset.doubleBand || options.doubleBand)) {
      launchSingleArc(
        primaryTilt + 0.08,
        primaryPitch + 0.04,
        0.028,
        0.84,
        options.reverse ? -1 : 1,
        true
      );
    }

    // Divine Smite: Secondary vertical golden judgement halo slash
    if (!isTier1 && presetKey === 'divine_smite') {
      launchSingleArc(Math.PI * 0.46, 0.12, 0.03, 1.08, -1, false);
    }

    if (
      !isTier1 &&
      this.particleEmitter &&
      (presetKey === 'flame' ||
        presetKey === 'divine_smite' ||
        presetKey === 'shadow' ||
        presetKey === 'crit' ||
        presetKey === '1h_sword' ||
        presetKey === '2h_greatsword' ||
        presetKey === 'dual_blades')
    ) {
      const fwdX = Math.sin(yaw);
      const fwdZ = Math.cos(yaw);
      const sparkPosY = presetKey === '2h_greatsword' ? basePos.y + 0.12 : basePos.y + heightOffset;
      _v2.set(basePos.x + fwdX * (presetKey === '2h_greatsword' ? 1.35 : 0.96), sparkPosY, basePos.z + fwdZ * (presetKey === '2h_greatsword' ? 1.35 : 0.96));
      const sparkPalette =
        presetKey === 'flame' || presetKey === '2h_greatsword'
          ? [0xfff3b0, 0xf59e0b, 0xea580c]
          : presetKey === 'divine_smite'
            ? [0xffffff, 0xfef08a, 0xf59e0b]
            : presetKey === '1h_sword'
              ? [0xf8fafc, 0x7dd3fc, 0x2563eb]
              : presetKey === 'dual_blades'
                ? [0xf472b6, 0x22d3ee, 0xfff1f2]
                : presetKey === 'shadow'
                  ? [0xf0abfc, 0xa855f7, 0x3b0764]
                  : [0xfffbeb, 0xfbbf24, 0xef4444];
      this.particleEmitter.emitBurst(_v2, presetKey === '2h_greatsword' ? 22 : 16, sparkPalette, {
        speedMin: 1.8,
        speedMax: 5.2,
        upwardBias: presetKey === '2h_greatsword' ? 2.4 : 1.6,
        life: presetKey === '2h_greatsword' ? 0.42 : 0.34,
        scale: 1.12,
        hdrBoost: 1.85,
        gravity: -6.8,
      });
    }

    return primarySlot;
  }

  update(dt) {
    for (let i = 0; i < this._slots.length; i++) {
      const s = this._slots[i];
      if (!s.active) continue;

      if (s.delay > 0) {
        s.delay -= dt;
        if (s.delay <= 0) {
          s.mesh.visible = true;
          if (s.inkMesh) s.inkMesh.visible = s.vfxTier >= 2;
        } else {
          continue;
        }
      }

      s.age += dt;
      if (s.followActor) {
        s.mesh.position.set(
          s.followActor.position.x,
          s.followActor.position.y + s.heightOffset,
          s.followActor.position.z
        );
        if (s.inkMesh) {
          s.inkMesh.position.copy(s.mesh.position);
        }
      }

      const norm = s.age / Math.max(0.05, s.duration);
      if (norm >= 1.0) {
        s.active = false;
        s.followActor = null;
        s.mesh.visible = false;
        if (s.inkMesh) s.inkMesh.visible = false;
        continue;
      }

      s.uniforms.uProgress.value = easeOutCubic(norm) * 0.45 + norm * 0.55;
    }
  }

  clearAll() {
    for (const s of this._slots) {
      s.active = false;
      s.followActor = null;
      s.mesh.visible = false;
      if (s.inkMesh) s.inkMesh.visible = false;
    }
  }

  dispose() {
    for (const s of this._slots) {
      s.active = false;
      s.mat.dispose();
      if (s.inkMat) s.inkMat.dispose();
    }
    this._ribbonGeom.dispose();
    if (this.parent) {
      this.parent.remove(this.group);
    }
  }
}

/* ============================================================================
 * 3. Zero-GC Instanced Micro-Voxel Particle & Multi-Stage Spell Object Pool
 * ========================================================================== */

class InstancedVoxelParticleBank {
  constructor(parentGroup, geometry, capacity = 1536) {
    this.capacity = capacity;
    this.material = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.96,
    });
    this.instancedMesh = new THREE.InstancedMesh(geometry, this.material, capacity);
    this.instancedMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.instancedMesh.frustumCulled = false;
    this.instancedMesh.count = 0;

    // Ensure instanceColor buffer exists up front so setColorAt never allocates mid-combat
    const initColors = new Float32Array(capacity * 3);
    initColors.fill(1.0);
    this.instancedMesh.instanceColor = new THREE.InstancedBufferAttribute(initColors, 3);
    this.instancedMesh.instanceColor.setUsage(THREE.DynamicDrawUsage);
    parentGroup.add(this.instancedMesh);

    this._activeCount = 0;
    this._slots = new Array(capacity);
    for (let i = 0; i < capacity; i++) {
      this._slots[i] = {
        pos: new THREE.Vector3(),
        vel: new THREE.Vector3(),
        rot: new THREE.Euler(),
        spinX: 0,
        spinY: 0,
        startCol: new THREE.Color(),
        endCol: new THREE.Color(),
        hasEndCol: false,
        age: 0,
        maxLife: 0.5,
        gravity: -9.8,
        drag: 1.5,
        floorY: -9999,
        bounce: 0.36,
        baseScale: 1.0,
        growWithAge: 0,
      };
    }
  }

  emit(pos, vel, colorHex, opts = {}) {
    let idx = this._activeCount;
    if (idx >= this.capacity) {
      // Recycle oldest slot smoothly without allocating
      idx = Math.floor(Math.random() * this.capacity);
    } else {
      this._activeCount++;
    }

    const s = this._slots[idx];
    copyVec3(s.pos, pos, 0);
    copyVec3(s.vel, vel, 0);
    s.rot.set(Math.random() * 6.28, Math.random() * 6.28, Math.random() * 6.28);
    s.spinX = opts.spinX ?? (Math.random() - 0.5) * 13.0;
    s.spinY = opts.spinY ?? (Math.random() - 0.5) * 13.0;

    const hdrBoost = opts.hdrBoost ?? 1.85;
    s.startCol.setHex(colorHex).multiplyScalar(hdrBoost);
    if (opts.endColorHex !== undefined) {
      s.hasEndCol = true;
      s.endCol.setHex(opts.endColorHex).multiplyScalar(opts.endHdrBoost ?? 0.75);
    } else {
      s.hasEndCol = false;
    }

    s.age = 0;
    s.maxLife = Math.max(0.06, opts.life ?? 0.52);
    s.gravity = opts.gravity ?? -9.8;
    s.drag = opts.drag ?? 1.6;
    s.floorY = typeof opts.floorY === 'number' ? opts.floorY : -9999;
    s.bounce = opts.bounce ?? 0.42;
    s.baseScale = opts.scale ?? 1.0;
    s.growWithAge = opts.growWithAge ?? 0.0;
  }

  emitBurst(center, count, palette, opts = {}) {
    copyVec3(_v3, center, 0);
    const cx = _v3.x;
    const cy = _v3.y;
    const cz = _v3.z;
    const speedMin = opts.speedMin ?? 1.8;
    const speedMax = opts.speedMax ?? 6.2;
    const upwardBias = opts.upwardBias ?? 2.3;
    const spread = opts.jitterRadius ?? 0.22;
    const baseLife = opts.life ?? 0.6;
    const baseScale = opts.scale ?? 1.0;

    for (let i = 0; i < count; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const spd = speedMin + Math.random() * (speedMax - speedMin);

      _v0.set(
        cx + (Math.random() - 0.5) * spread,
        cy + Math.random() * spread,
        cz + (Math.random() - 0.5) * spread
      );
      _v1.set(
        Math.sin(phi) * Math.cos(theta) * spd,
        Math.abs(Math.cos(phi)) * spd * 0.85 + upwardBias * Math.random(),
        Math.sin(phi) * Math.sin(theta) * spd
      );

      this.emit(_v0, _v1, palette[i % palette.length], {
        scale: baseScale * (0.68 + Math.random() * 0.72),
        gravity: opts.gravity ?? -11.2,
        drag: opts.drag ?? 1.6,
        life: baseLife * (0.72 + Math.random() * 0.56),
        hdrBoost: opts.hdrBoost ?? 1.95,
        endColorHex: opts.endColorHex,
        endHdrBoost: opts.endHdrBoost,
        growWithAge: opts.growWithAge ?? 0,
        floorY: opts.floorY ?? cy - 0.85,
        bounce: opts.bounce ?? 0.44,
      });
    }
  }

  update(dt) {
    let i = 0;
    while (i < this._activeCount) {
      const s = this._slots[i];
      s.age += dt;
      if (s.age >= s.maxLife) {
        // O(1) swap-with-last compaction: zero array splice or allocation!
        const lastIdx = this._activeCount - 1;
        if (i < lastIdx) {
          const tmp = this._slots[i];
          this._slots[i] = this._slots[lastIdx];
          this._slots[lastIdx] = tmp;
        }
        this._activeCount--;
        continue;
      }

      const norm = s.age / s.maxLife;
      const lifeLeft = 1 - norm;

      s.vel.y += s.gravity * dt;
      const damp = Math.max(0, 1 - s.drag * dt);
      s.vel.x *= damp;
      s.vel.z *= damp;

      s.pos.addScaledVector(s.vel, dt);
      if (s.floorY > -9000 && s.pos.y < s.floorY) {
        s.pos.y = s.floorY;
        s.vel.y = Math.abs(s.vel.y) * s.bounce;
        s.vel.x *= 0.68;
        s.vel.z *= 0.68;
      }

      s.rot.x += s.spinX * dt;
      s.rot.y += s.spinY * dt;

      const envelope =
        s.growWithAge > 0
          ? (1.0 + s.growWithAge * norm) * Math.min(1, lifeLeft * 1.9)
          : Math.min(1, lifeLeft * 1.55);
      const sc = Math.max(0.001, s.baseScale * envelope);

      _q0.setFromEuler(s.rot);
      _scaleVec.set(sc, sc, sc);
      _m0.compose(s.pos, _q0, _scaleVec);
      this.instancedMesh.setMatrixAt(i, _m0);

      if (s.hasEndCol) {
        _c0.copy(s.startCol).lerp(s.endCol, Math.min(1, norm * 1.15));
      } else {
        _c0.copy(s.startCol);
      }
      _c0.multiplyScalar(Math.min(1, lifeLeft * 1.45));
      this.instancedMesh.setColorAt(i, _c0);

      i++;
    }

    this.instancedMesh.count = this._activeCount;
    if (this._activeCount > 0) {
      this.instancedMesh.instanceMatrix.needsUpdate = true;
      this.instancedMesh.instanceColor.needsUpdate = true;
    }
  }

  clear() {
    this._activeCount = 0;
    this.instancedMesh.count = 0;
  }

  dispose() {
    this.clear();
    this.material.dispose();
  }
}

function _buildUnitSectorFillGeometry(spanRad, _radialSegments = 24) {
  // Stepped micro-voxel sector slab centered along +Z (yaw = 0) on XZ plane
  return buildSteppedMicroVoxelSectorFillXZGeo(spanRad, 8, 0.010);
}

function _buildUnitSectorRimGeometry(innerRatio, spanRad, radialSegments = 24) {
  const segs = Math.max(12, Math.min(32, Math.round(radialSegments * 0.6)));
  return buildSteppedMicroVoxelRingXZGeo(innerRatio, 1.0, segs, 0.016, -spanRad * 0.5, spanRad);
}

function _buildUnitSectorSideRailsGeometry(spanRad) {
  const half = spanRad * 0.5;
  const lx = -Math.sin(half);
  const lz = Math.cos(half);
  const rx = Math.sin(half);
  const rz = Math.cos(half);
  // Two flat ribbon strips along left and right cone edges (width 0.036 in unit space)
  const w = 0.022;
  const verts = new Float32Array([
    -w, 0.005, 0,  w, 0.005, 0,  lx - w, 0.005, lz,
     w, 0.005, 0,  lx + w, 0.005, lz,  lx - w, 0.005, lz,
    -w, 0.005, 0,  w, 0.005, 0,  rx - w, 0.005, rz,
     w, 0.005, 0,  rx + w, 0.005, rz,  rx - w, 0.005, rz,
  ]);
  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.BufferAttribute(verts, 3));
  geom.computeVertexNormals();
  return geom;
}

/**
 * Zero-GC Pooled 3D Boss Telegraph Totem Renderer (Adaptive 3D Boss Telegraph Rings & Cones).
 * Pre-allocates unit-normalized rings, breath cones, wide cleave fans, annular shockwave bands,
 * and rising warning rim curtains; scales dynamically by Boss tier (1.0x -> 1.8x -> 2.8x -> 4.0x)
 * and monumental arena radius (30m~48m / diameter 60m~96m) with zero runtime allocations.
 */
export class AdaptiveBossTelegraphDirector3D {
  constructor(rootGroup, options = {}) {
    this.root = rootGroup;
    this.spellDirector = options.spellDirector || null;

    this._sharedGeos = {
      fullDisc: _buildUnitSectorFillGeometry(Math.PI * 2, 56),
      fullRim: _buildUnitSectorRimGeometry(0.955, Math.PI * 2, 56),
      annularBand: _buildUnitSectorRimGeometry(0.48, Math.PI * 2, 56),
      annularInnerRim: _buildUnitSectorRimGeometry(0.92, Math.PI * 2, 48),
      cone72Fill: _buildUnitSectorFillGeometry(THREE.MathUtils.degToRad(72), 36),
      cone72Rim: _buildUnitSectorRimGeometry(0.95, THREE.MathUtils.degToRad(72), 36),
      cone72Rails: _buildUnitSectorSideRailsGeometry(THREE.MathUtils.degToRad(72)),
      cleave150Fill: _buildUnitSectorFillGeometry(THREE.MathUtils.degToRad(150), 44),
      cleave150Rim: _buildUnitSectorRimGeometry(0.95, THREE.MathUtils.degToRad(150), 44),
      cleave150Rails: _buildUnitSectorSideRailsGeometry(THREE.MathUtils.degToRad(150)),
      runeCompass: buildArcaneMagicCircleOuterGeometry(),
      curtainWall: buildSteppedMicroVoxelHollowPillarYGeo(1.0, 1.0, 24, 0.032),
    };

    this._pool = [];
    this._active = [];

    for (let i = 0; i < 6; i++) {
      const group = new THREE.Group();
      group.name = `adaptive_boss_telegraph_totem_${i}`;
      group.visible = false;

      const makeMat = (hex, opacity, additive = true) =>
        new THREE.MeshBasicMaterial({
          color: hex,
          transparent: true,
          opacity,
          side: THREE.DoubleSide,
          depthWrite: false,
          blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
        });

      const baseFillMat = makeMat(0xff4d1c, 0.18, false);
      const chargeFillMat = makeMat(0xff7b29, 0.36, true);
      const outerRimMat = makeMat(0xffb703, 0.95, true);
      const innerRimMat = makeMat(0xffe066, 0.88, true);
      const runeMat = makeMat(0xff9e00, 0.72, true);
      const curtainMat = makeMat(0xff5400, 0.22, true);

      const baseFillMesh = new THREE.Mesh(this._sharedGeos.fullDisc, baseFillMat);
      const chargeFillMesh = new THREE.Mesh(this._sharedGeos.fullDisc, chargeFillMat);
      const outerRimMesh = new THREE.Mesh(this._sharedGeos.fullRim, outerRimMat);
      const innerRimMesh = new THREE.Mesh(this._sharedGeos.annularInnerRim, innerRimMat);
      const railsMesh = new THREE.Mesh(this._sharedGeos.cone72Rails, outerRimMat);
      const runeMesh = new THREE.Mesh(this._sharedGeos.runeCompass, runeMat);
      const curtainMesh = new THREE.Mesh(this._sharedGeos.curtainWall, curtainMat);

      baseFillMesh.frustumCulled = false;
      chargeFillMesh.frustumCulled = false;
      outerRimMesh.frustumCulled = false;
      innerRimMesh.frustumCulled = false;
      railsMesh.frustumCulled = false;
      runeMesh.frustumCulled = false;
      curtainMesh.frustumCulled = false;

      group.add(
        baseFillMesh,
        chargeFillMesh,
        outerRimMesh,
        innerRimMesh,
        railsMesh,
        runeMesh,
        curtainMesh
      );
      if (this.root) this.root.add(group);

      this._pool.push({
        group,
        baseFillMesh,
        chargeFillMesh,
        outerRimMesh,
        innerRimMesh,
        railsMesh,
        runeMesh,
        curtainMesh,
        mats: [baseFillMat, chargeFillMat, outerRimMat, innerRimMat, runeMat, curtainMat],
        busy: false,
      });
    }
  }

  spawnTelegraph(bossEntityOrGroup, skillOptions = {}) {
    const spec = resolveAdaptiveBossTelegraphProfile3D(bossEntityOrGroup, skillOptions);
    let slot = this._pool.find((s) => !s.busy) || this._pool[0];
    slot.busy = true;

    const colorHex = skillOptions.colorHex ?? (spec.pattern === 'breath_cone' ? 0xff5400 : 0xff6b2b);
    const accentHex = skillOptions.accentHex ?? 0xffe066;
    const duration = Math.max(0.25, Number(skillOptions.duration) || 1.15);

    _c0.setHex(colorHex);
    _c1.setHex(accentHex);

    slot.mats[0].color.copy(_c0);
    slot.mats[1].color.copy(_c0).multiplyScalar(1.65);
    slot.mats[2].color.copy(_c1).multiplyScalar(2.15);
    slot.mats[3].color.copy(_c1).multiplyScalar(1.95);
    slot.mats[4].color.copy(_c0).multiplyScalar(1.85);
    slot.mats[5].color.copy(_c0).multiplyScalar(1.55);

    const g = this._sharedGeos;
    slot.innerRimMesh.visible = false;
    slot.railsMesh.visible = false;
    slot.curtainMesh.visible = true;

    if (spec.pattern === 'breath_cone') {
      slot.baseFillMesh.geometry = g.cone72Fill;
      slot.chargeFillMesh.geometry = g.cone72Fill;
      slot.outerRimMesh.geometry = g.cone72Rim;
      slot.railsMesh.geometry = g.cone72Rails;
      slot.railsMesh.visible = true;
      slot.curtainMesh.visible = false;
    } else if (spec.pattern === 'cleave') {
      slot.baseFillMesh.geometry = g.cleave150Fill;
      slot.chargeFillMesh.geometry = g.cleave150Fill;
      slot.outerRimMesh.geometry = g.cleave150Rim;
      slot.railsMesh.geometry = g.cleave150Rails;
      slot.railsMesh.visible = true;
      slot.curtainMesh.visible = false;
    } else if (spec.pattern === 'shockwave_ring') {
      slot.baseFillMesh.geometry = g.annularBand;
      slot.chargeFillMesh.geometry = g.annularBand;
      slot.outerRimMesh.geometry = g.fullRim;
      slot.innerRimMesh.geometry = g.annularInnerRim;
      slot.innerRimMesh.visible = true;
    } else {
      slot.baseFillMesh.geometry = g.fullDisc;
      slot.chargeFillMesh.geometry = g.fullDisc;
      slot.outerRimMesh.geometry = g.fullRim;
    }

    const R = spec.outerRadius;
    slot.group.position.set(spec.anchorPos.x, spec.anchorPos.y + 0.06, spec.anchorPos.z);
    slot.group.rotation.set(0, spec.yaw, 0);
    slot.group.visible = true;

    slot.baseFillMesh.scale.set(R, 1, R);
    slot.outerRimMesh.scale.set(R, 1, R);
    slot.railsMesh.scale.set(R, 1, R);
    if (slot.innerRimMesh.visible) {
      slot.innerRimMesh.scale.set(spec.innerRadius, 1, spec.innerRadius);
    }

    const runeScale = Math.max(1.2, Math.min(R * 0.62, spec.bossFootprintRadius * 1.35 + 1.1));
    slot.runeMesh.position.set(0, 0.02, spec.pattern === 'breath_cone' ? R * 0.28 : 0);
    slot.runeMesh.scale.setScalar(runeScale);

    const curtainH = THREE.MathUtils.clamp(0.45 * spec.telegraphMultiplier, 0.45, 1.85);
    slot.curtainMesh.position.set(0, curtainH * 0.5, 0);
    slot.curtainMesh.scale.set(R, curtainH, R);

    const activeRecord = {
      slot,
      spec,
      colorHex,
      age: 0,
      duration,
      onDetonate: typeof skillOptions.onDetonate === 'function' ? skillOptions.onDetonate : null,
      detonated: false,
    };
    this._active.push(activeRecord);
    return spec;
  }

  update(dt) {
    for (let i = this._active.length - 1; i >= 0; i--) {
      const item = this._active[i];
      item.age += dt;
      const t = THREE.MathUtils.clamp(item.age / item.duration, 0, 1);
      const R = item.spec.outerRadius;
      const chargeR =
        item.spec.pattern === 'shockwave_ring'
          ? THREE.MathUtils.lerp(item.spec.innerRadius, R, easeInCubic(t))
          : Math.max(0.15, R * easeOutCubic(t));

      item.slot.chargeFillMesh.scale.set(chargeR, 1, chargeR);
      item.slot.runeMesh.rotation.y += dt * (1.8 + t * 3.4);

      const urgencyPulse = 0.82 + 0.18 * Math.sin(item.age * (12.0 + t * 26.0));
      const endFade = t > 0.92 ? (1 - t) / 0.08 : 1.0;

      item.slot.mats[0].opacity = 0.16 * endFade;
      item.slot.mats[1].opacity = (0.22 + 0.30 * t) * urgencyPulse * endFade;
      item.slot.mats[2].opacity = 0.96 * urgencyPulse * endFade;
      item.slot.mats[3].opacity = 0.88 * urgencyPulse * endFade;
      item.slot.mats[4].opacity = 0.72 * endFade;
      item.slot.mats[5].opacity = (0.16 + 0.16 * t) * endFade;

      if (t >= 1.0) {
        if (!item.detonated) {
          item.detonated = true;
          if (this.spellDirector) {
            this.spellDirector.spawnCombatPointLightFlash(
              {
                x: item.spec.anchorPos.x,
                y: item.spec.anchorPos.y + 1.4,
                z: item.spec.anchorPos.z,
              },
              {
                colorHex: item.colorHex,
                peakIntensity: 32,
                distance: 13.6,
                decay: 2.0,
                duration: 0.52,
              }
            );
          }
          item.onDetonate?.(item.spec);
        }
        item.slot.busy = false;
        item.slot.group.visible = false;
        const last = this._active.length - 1;
        if (i < last) this._active[i] = this._active[last];
        this._active.pop();
      }
    }
  }

  clearAll() {
    for (const item of this._active) {
      item.slot.busy = false;
      item.slot.group.visible = false;
    }
    this._active.length = 0;
  }

  dispose() {
    this.clearAll();
    for (const s of this._pool) {
      if (this.root) this.root.remove(s.group);
      for (const m of s.mats) m.dispose();
    }
    for (const g of Object.values(this._sharedGeos)) {
      g.dispose();
    }
  }
}

export const EIGHT_SPELL_AND_MARTIAL_SCHOOLS = Object.freeze({
  fire_cinder: Object.freeze({
    schoolId: 'fire_cinder',
    nameZh: '烈焰余烬系',
    chantHex: 0xff6b18,
    lightHex: 0xff6e1a,
    decalDurationSec: 3.0,
  }),
  frost_glacier: Object.freeze({
    schoolId: 'frost_glacier',
    nameZh: '凛冬霜晶系',
    chantHex: 0x7dd3fc,
    lightHex: 0x7dd3fc,
    decalDurationSec: 3.5,
  }),
  storm_lightning: Object.freeze({
    schoolId: 'storm_lightning',
    nameZh: '雷霆风暴系',
    chantHex: 0x64dfdf,
    lightHex: 0xa5f3fc,
    decalDurationSec: 3.0,
  }),
  arcane_astral: Object.freeze({
    schoolId: 'arcane_astral',
    nameZh: '星辉奥术系',
    chantHex: 0xc084fc,
    lightHex: 0xd946ef,
    decalDurationSec: 3.0,
  }),
  radiant_holy: Object.freeze({
    schoolId: 'radiant_holy',
    nameZh: '圣光神恩系',
    chantHex: 0xfbbf24,
    lightHex: 0xffe066,
    decalDurationSec: 3.0,
  }),
  nature_sylvan: Object.freeze({
    schoolId: 'nature_sylvan',
    nameZh: '自然荆棘系',
    chantHex: 0x34d399,
    lightHex: 0x34d399,
    decalDurationSec: 3.0,
  }),
  shadow_necrotic: Object.freeze({
    schoolId: 'shadow_necrotic',
    nameZh: '幽影死灵系',
    chantHex: 0x9333ea,
    lightHex: 0xa855f7,
    decalDurationSec: 3.0,
  }),
  martial_steel: Object.freeze({
    schoolId: 'martial_steel',
    nameZh: '百兵武技系',
    chantHex: 0xf4b942,
    lightHex: 0xfbbf24,
    decalDurationSec: 3.0,
  }),
});

export function resolveSpellOrMartialSchool(rawKind) {
  const k = String(rawKind || '')
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, '_');
  if (!k) return 'arcane_astral';
  if (EIGHT_SPELL_AND_MARTIAL_SCHOOLS[k]) return k;
  if ((k.includes('fire') && !k.includes('sacred')) || k.includes('cinder') || k.includes('blaze') || k.includes('烈焰') || k.includes('火')) {
    return 'fire_cinder';
  }
  if (k.includes('frost') || k.includes('ice') || k.includes('cold') || k.includes('glacier') || k.includes('凛冬') || k.includes('霜') || k.includes('冰')) {
    return 'frost_glacier';
  }
  if (k.includes('lightning') || k.includes('storm') || k.includes('thunder') || k.includes('雷') || k.includes('电')) {
    return 'storm_lightning';
  }
  if (k.includes('sacred') || k.includes('holy') || k.includes('radiant') || k.includes('smite') || k.includes('divine') || k.includes('guardians') || k.includes('圣光')) {
    return 'radiant_holy';
  }
  if (k.includes('nature') || k.includes('sylvan') || k.includes('thorn') || k.includes('vine') || k.includes('entangle') || k.includes('heal') || k.includes('cure') || k.includes('自然') || k.includes('荆棘')) {
    return 'nature_sylvan';
  }
  if (k.includes('shadow') || k.includes('necrotic') || k.includes('eldritch') || k.includes('hadar') || k.includes('hex') || k.includes('void') || k.includes('幽影') || k.includes('死灵')) {
    return 'shadow_necrotic';
  }
  if (
    k.includes('martial') ||
    k.includes('steel') ||
    k.includes('cleave') ||
    k.includes('slash') ||
    k.includes('sunder') ||
    k.includes('iaido') ||
    k.includes('arrow') ||
    k.includes('bow') ||
    k.includes('crossbow') ||
    k.includes('melee') ||
    k.includes('physical') ||
    k.includes('武技') ||
    k.includes('百兵') ||
    k.includes('剑') ||
    k.includes('箭')
  ) {
    return 'martial_steel';
  }
  return 'arcane_astral';
}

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

const _kinLightHsl = { h: 0, s: 0, l: 0 };

export function sanitizeSpellLightChromaColor(colorHex, outColor = null) {
  const c = outColor || new THREE.Color();
  c.setHex(Number(colorHex) || 0xff7b24);
  c.getHSL(_kinLightHsl);
  const sat =
    _kinLightHsl.s < 0.06
      ? 0.36
      : THREE.MathUtils.clamp(Math.max(_kinLightHsl.s, 0.46), 0.36, 0.96);
  const lum = THREE.MathUtils.clamp(_kinLightHsl.l, 0.38, 0.62);
  c.setHSL(_kinLightHsl.h, sat, lum);
  return c;
}

export class PooledSpellPointLightRig3D {
  constructor(mountTarget = null, options = {}) {
    this.maxLights = THREE.MathUtils.clamp(Number(options.maxLights) || 8, 1, 8);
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
      distance: 10.8,
      decay: 2.0,
    };

    this.slots = [];
    for (let i = 0; i < this.maxLights; i++) {
      const light = new THREE.PointLight(0xffaa44, 0, 10.8, 2.0);
      light.name = `pooled_vfx_point_light_${i}`;
      light.decay = 2.0;
      light.castShadow = false;
      light.position.set(0, -80, 0);
      if (this.mountTarget && typeof this.mountTarget.add === 'function') {
        this.mountTarget.add(light);
      }
      this.slots.push({
        index: i,
        light,
        busy: false,
        leaseId: 0,
        ownerLease: null,
        priority: 1,
        age: 0,
        duration: 0,
        autoDecay: false,
        peakIntensity: 0,
        rawRequestedIntensity: 0,
        uncompressedIntensity: 0,
        _lastAppliedDampedIntensity: 0,
        dampingGain: 1.0,
        flickerAmp: 0,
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
    const normalized = raw > 11.0 ? 6.2 + (raw - 11.0) * 0.22 : raw;
    const scaled = normalized * prof.intensityScale;
    const ceiling = prof.singleLightCeiling;
    return ceiling * Math.tanh(scaled / Math.max(0.5, ceiling));
  }

  rebalanceClusterExposure() {
    const prof =
      SPELL_LIGHT_ENCLOSURE_PROFILES_V19[this.enclosureMode] ||
      SPELL_LIGHT_ENCLOSURE_PROFILES_V19.open_field;
    const maxLux = prof.maxClusterIlluminance;
    const faceKernelSq = 0.72;
    let peakClusterLux = 0;

    for (let i = 0; i < this.slots.length; i++) {
      const si = this.slots[i];
      if (!si.busy || si.uncompressedIntensity <= 1e-5) {
        si.dampingGain = 1.0;
        if (si.busy) {
          si.light.intensity = 0;
          si._lastAppliedDampedIntensity = 0;
        }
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
        localRawLux += (sj.uncompressedIntensity * win * win) / (0.52 + 0.28 * distSq);
      }

      if (localRawLux > peakClusterLux) peakClusterLux = localRawLux;
      const gain =
        localRawLux > 1e-5
          ? Math.min(1.0, (maxLux * Math.tanh(localRawLux / maxLux)) / localRawLux)
          : 1.0;
      si.dampingGain = gain;
      si.light.intensity = si.uncompressedIntensity * gain;
      si._lastAppliedDampedIntensity = si.light.intensity;
    }

    this._lastPeakClusterIlluminance = peakClusterLux;
    return peakClusterLux;
  }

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

  acquire(colorHex = 0xff7b24, intensity = 7.4, distance = 10.8, decay = 2.0, options = {}) {
    if (colorHex && typeof colorHex === 'object') {
      const obj = colorHex;
      return this.acquire(
        obj.colorHex ?? 0xff7b24,
        obj.intensity ?? obj.peakIntensity ?? 7.4,
        obj.distance ?? 10.8,
        2.0,
        obj
      );
    }

    const prof =
      SPELL_LIGHT_ENCLOSURE_PROFILES_V19[this.enclosureMode] ||
      SPELL_LIGHT_ENCLOSURE_PROFILES_V19.open_field;
    const physicalDist = THREE.MathUtils.clamp(
      (Number(distance) || 10.8) * prof.distanceScale,
      5.5,
      15.0
    );
    const physicalDecay = 2.0;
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
        const score = s.priority * 100 + s.light.intensity;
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
    const rawPeak = Math.max(0, Number(intensity) || 0);
    chosen.busy = true;
    chosen.leaseId = leaseId;
    chosen.priority = priority;
    chosen.age = 0;
    chosen.duration = Math.max(0, Number(options.duration) || 0);
    chosen.autoDecay = Boolean(options.autoDecay && chosen.duration > 0);
    chosen.peakIntensity = rawPeak;
    chosen.rawRequestedIntensity = rawPeak;
    chosen.uncompressedIntensity = this._compressSingleLightIntensity(rawPeak);
    chosen.dampingGain = 1.0;
    chosen.flickerAmp = THREE.MathUtils.clamp(Number(options.flickerAmp ?? 0.1), 0, 0.32);

    sanitizeSpellLightChromaColor(colorHex, chosen.light.color);
    chosen.light.distance = physicalDist;
    chosen.light.decay = physicalDecay;

    if (options.position) {
      chosen.light.position.set(
        Number(options.position.x) || 0,
        (Number(options.position.y) || 0) + Number(options.liftY || 0),
        Number(options.position.z) || 0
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
    slot.rawRequestedIntensity = 0;
    slot.uncompressedIntensity = 0;
    slot._lastAppliedDampedIntensity = 0;
    slot.dampingGain = 1.0;
    slot.activeMeta = null;
    slot.light.intensity = 0;
    slot.light.position.set(0, -80, 0);
  }

  update(dt = 0.016) {
    const step = THREE.MathUtils.clamp(Number(dt) || 0.016, 0.0001, 0.25);
    for (let i = 0; i < this.slots.length; i++) {
      const s = this.slots[i];
      if (!s.busy) continue;
      if (!s.autoDecay) {
        if (Math.abs(s.light.intensity - s._lastAppliedDampedIntensity) > 1e-5) {
          s.rawRequestedIntensity = Math.max(0, s.light.intensity);
        }
        s.uncompressedIntensity = this._compressSingleLightIntensity(s.rawRequestedIntensity);
        continue;
      }
      s.age += step;
      if (s.age >= s.duration) {
        this._resetSlot(s);
        continue;
      }
      const t = THREE.MathUtils.clamp(s.age / s.duration, 0, 1);
      const env = (1 - t) * (1 - t);
      const flick = 1 + s.flickerAmp * Math.sin(s.age * 60.0 + s.index * 1.9) * (1 - t);
      s.uncompressedIntensity = this._compressSingleLightIntensity(
        Math.max(0, s.peakIntensity * env * flick)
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
      const l = this.slots[i].light;
      if (l.parent) {
        l.parent.remove(l);
      }
    }
  }
}

export class PooledSpellVfxDirector3D {
  constructor(scene, rootGroup, callbacks = {}) {
    this.scene = scene;
    this.root = rootGroup;
    this.onCameraTrauma = callbacks.onCameraTrauma || null;
    this.onHitStop = callbacks.onHitStop || null;
    this.slashRibbons = callbacks.slashRibbons || null;

    this.geos = new SharedVfxGeometryBank();
    this.fineParticles = new InstancedVoxelParticleBank(this.root, this.geos.fineVoxel, 2048);
    this.shardParticles = new InstancedVoxelParticleBank(this.root, this.geos.facetedShard, 768);
    this.voxelBlocks = new InstancedVoxelParticleBank(this.root, this.geos.unitVoxel, 1024);

    this.stats = {
      totalSpellsSpawned: 0,
      totalWeaponArtsSpawned: 0,
      totalHostileDarkVfxSpawned: 0,
      totalMountTacticalVfxSpawned: 0,
      totalIsekaiCulinaryVfxSpawned: 0,
      totalDynamicLightFlashes: 0,
      totalBossTelegraphsSpawned: 0,
      totalGroundDecalsSpawned: 0,
      lastLightFlashSpec: null,
      runtimeGeometryAllocs: 0,
      runtimeMaterialAllocs: 0,
    };

    this._leaseCounter = 0;
    this._meshCursor = 0;
    this._dummySinkMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0 });
    this._dummySinkMesh = new THREE.Mesh(this.geos.fineVoxel, this._dummySinkMat);

    // Pre-allocated Reusable 3D Stepped Micro-Voxel Mesh Pool (768 Mesh slots, 0 runtime allocations)
    this._meshPool = [];
    for (let i = 0; i < 768; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 1.0,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      const mesh = new THREE.Mesh(this.geos.sphereSmooth, mat);
      mesh.visible = false;
      mesh.frustumCulled = false;
      this.root.add(mesh);
      this._meshPool.push({ index: i, mesh, mat, busy: false, leaseId: 0, ownerLease: null });
    }

    // Pre-allocated 3D Forked Jagged Polyline Lightning Pool (128 bolt/branch lines, 24 vertices each)
    this._boltVertCount = 24;
    this._boltCursor = 0;
    this._dummySinkBoltPositions = new Float32Array(this._boltVertCount * 3);
    this._dummySinkBoltGeom = new THREE.BufferGeometry();
    this._dummySinkBoltGeom.setAttribute('position', new THREE.BufferAttribute(this._dummySinkBoltPositions, 3));
    this._dummySinkBoltMat = new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0 });
    this._dummySinkBoltLine = new THREE.Line(this._dummySinkBoltGeom, this._dummySinkBoltMat);

    this._boltPool = [];
    for (let i = 0; i < 128; i++) {
      const positions = new Float32Array(this._boltVertCount * 3);
      const geom = new THREE.BufferGeometry();
      geom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      geom.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 60);
      const mat = new THREE.LineBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 1.0,
        blending: THREE.AdditiveBlending,
      });
      const line = new THREE.Line(geom, mat);
      line.visible = false;
      line.frustumCulled = false;
      this.root.add(line);
      this._boltPool.push({ index: i, line, geom, mat, positions, busy: false, leaseId: 0, ownerLease: null });
    }

    // Pre-allocated Real-Time Dynamic PointLight Rig (Strictly capped at max 8 active PointLights)
    this._lightMountTarget = this.scene || this.root;
    this.pointLightRig = new PooledSpellPointLightRig3D(this._lightMountTarget, {
      maxLights: callbacks.maxLights ?? 8,
    });
    this._lightPool = this.pointLightRig.slots;

    // Pre-allocated WebGL2 GLSL ShaderMaterial Pools (ZERO runtime geometry/material allocations!)
    this._sigilCursor = 0;
    this._sigilPool = [];
    for (let i = 0; i < 64; i++) {
      const uniforms = {
        uTime: { value: 0 },
        uProgress: { value: 0 },
        uSigilKind: { value: 0 },
        uTierMode: { value: 0 },
        uSpinSpeed: { value: 1.2 },
        uPrimaryColor: { value: new THREE.Color(0xa855f7) },
        uSecondaryColor: { value: new THREE.Color(0x38bdf8) },
        uCoreColor: { value: new THREE.Color(0xffffff) },
        uInkColor: { value: new THREE.Color(0x0b0714) },
        uOpacity: { value: 0.94 },
        uHdrBoost: { value: 1.35 },
      };
      const mat = new THREE.ShaderMaterial({
        uniforms,
        vertexShader: VFX_SIGIL_VERT,
        fragmentShader: VFX_SIGIL_SHADER,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.NormalBlending,
      });
      const mesh = new THREE.Mesh(this.geos.polarDiscXZ, mat);
      mesh.visible = false;
      mesh.frustumCulled = false;
      mesh.renderOrder = 3;
      this.root.add(mesh);
      this._sigilPool.push({ index: i, poolKind: 'sigil', mesh, mat, uniforms, busy: false, leaseId: 0, ownerLease: null });
    }

    this._volumeCursor = 0;
    this._volumePool = [];
    for (let i = 0; i < 96; i++) {
      const uniforms = {
        uTime: { value: 0 },
        uProgress: { value: 0 },
        uVolumeKind: { value: 0 },
        uShadowColor: { value: new THREE.Color(0x161218) },
        uMidColor: { value: new THREE.Color(0x382e33) },
        uRimColor: { value: new THREE.Color(0xfef3c7) },
        uInternalGlowColor: { value: new THREE.Color(0xff6b18) },
        uInternalGlowStrength: { value: 0.85 },
        uOpacity: { value: 0.94 },
        uDisplaceAmp: { value: 0.08 },
        uLightDir: { value: new THREE.Vector3(0.55, 0.78, 0.36).normalize() },
      };
      const mat = new THREE.ShaderMaterial({
        uniforms,
        vertexShader: VFX_VOLUME_VERT,
        fragmentShader: VFX_VOLUME_SHADER,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.NormalBlending,
      });
      const mesh = new THREE.Mesh(this.geos.volumeCloudGeo, mat);
      mesh.visible = false;
      mesh.frustumCulled = false;
      mesh.renderOrder = 4;
      this.root.add(mesh);
      this._volumePool.push({ index: i, poolKind: 'volume', mesh, mat, uniforms, busy: false, leaseId: 0, ownerLease: null });
    }

    this._beamCursor = 0;
    this._beamPool = [];
    for (let i = 0; i < 48; i++) {
      const uniforms = {
        uTime: { value: 0 },
        uProgress: { value: 0 },
        uVariant: { value: 0 },
        uCoreColor: { value: new THREE.Color(0xffffff) },
        uMidColor: { value: new THREE.Color(0xc084fc) },
        uOuterColor: { value: new THREE.Color(0x581c87) },
        uOpacity: { value: 0.94 },
        uHdrBoost: { value: 1.45 },
      };
      const mat = new THREE.ShaderMaterial({
        uniforms,
        vertexShader: VFX_BEAM_BOLT_VERT,
        fragmentShader: VFX_BEAM_BOLT_SHADER,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.NormalBlending,
      });
      const mesh = new THREE.Mesh(this.geos.beamCrossRibbonGeo, mat);
      mesh.visible = false;
      mesh.frustumCulled = false;
      mesh.renderOrder = 5;
      this.root.add(mesh);
      this._beamPool.push({ index: i, poolKind: 'beam', mesh, mat, uniforms, busy: false, leaseId: 0, ownerLease: null });
    }

    this._shaderDummyUniforms = {
      uTime: { value: 0 },
      uProgress: { value: 0 },
      uSigilKind: { value: 0 },
      uTierMode: { value: 0 },
      uSpinSpeed: { value: 0 },
      uVolumeKind: { value: 0 },
      uVariant: { value: 0 },
      uPrimaryColor: { value: new THREE.Color(0xffffff) },
      uSecondaryColor: { value: new THREE.Color(0xffffff) },
      uCoreColor: { value: new THREE.Color(0xffffff) },
      uInkColor: { value: new THREE.Color(0x000000) },
      uShadowColor: { value: new THREE.Color(0x000000) },
      uMidColor: { value: new THREE.Color(0xffffff) },
      uRimColor: { value: new THREE.Color(0xffffff) },
      uOuterColor: { value: new THREE.Color(0xffffff) },
      uInternalGlowColor: { value: new THREE.Color(0xffffff) },
      uInternalGlowStrength: { value: 0 },
      uOpacity: { value: 0 },
      uHdrBoost: { value: 1 },
      uDisplaceAmp: { value: 0 },
      uLightDir: { value: new THREE.Vector3(0, 1, 0) },
    };

    // Zero-GC Adaptive 3D Boss Telegraph Director (1.0x -> 1.8x -> 2.8x -> 4.0x)
    this.bossTelegraphs = new AdaptiveBossTelegraphDirector3D(this.root, {
      spellDirector: this,
    });

    this._activeEffects = [];
    this._hitFlashes = [];
  }

  _acquireShaderMesh(poolKind, geometry, options = {}) {
    const pool = poolKind === 'sigil' ? this._sigilPool : poolKind === 'volume' ? this._volumePool : this._beamPool;
    const cursorKey = poolKind === 'sigil' ? '_sigilCursor' : poolKind === 'volume' ? '_volumeCursor' : '_beamCursor';
    let slot = null;
    for (let step = 0; step < pool.length; step++) {
      const idx = (this[cursorKey] + step) % pool.length;
      if (!pool[idx].busy) {
        slot = pool[idx];
        this[cursorKey] = (idx + 1) % pool.length;
        break;
      }
    }
    if (!slot) {
      slot = pool[this[cursorKey]];
      this[cursorKey] = (this[cursorKey] + 1) % pool.length;
      if (slot.ownerLease) {
        slot.ownerLease._detached = true;
        slot.ownerLease.busy = false;
        slot.ownerLease.mesh = this._dummySinkMesh;
        slot.ownerLease.mat = this._dummySinkMat;
        slot.ownerLease.uniforms = this._shaderDummyUniforms;
        slot.ownerLease = null;
      }
    }
    const leaseId = ++this._leaseCounter;
    slot.busy = true;
    slot.leaseId = leaseId;
    slot.mesh.geometry = geometry;
    slot.mesh.position.set(0, 0, 0);
    slot.mesh.rotation.set(0, 0, 0);
    slot.mesh.scale.set(1, 1, 1);
    slot.mesh.visible = true;
    slot.mat.blending = options.additive ? THREE.AdditiveBlending : THREE.NormalBlending;
    slot.mat.depthWrite = Boolean(options.depthWrite);
    slot.mesh.renderOrder = options.renderOrder ?? (poolKind === 'sigil' ? 3 : poolKind === 'volume' ? 4 : 5);

    const u = slot.uniforms;
    u.uTime.value = options.time ?? 0;
    u.uProgress.value = options.progress ?? 0;
    u.uOpacity.value = options.opacity ?? 0.94;

    if (poolKind === 'sigil') {
      u.uSigilKind.value = options.sigilKind ?? 0;
      u.uTierMode.value = options.tierMode ?? 0;
      u.uSpinSpeed.value = options.spinSpeed ?? 1.25;
      u.uPrimaryColor.value.setHex(options.primaryHex ?? 0xa855f7);
      u.uSecondaryColor.value.setHex(options.secondaryHex ?? 0x38bdf8);
      u.uCoreColor.value.setHex(options.coreHex ?? 0xffffff);
      u.uInkColor.value.setHex(options.inkHex ?? 0x0b0714);
      u.uHdrBoost.value = options.hdrBoost ?? 1.32;
    } else if (poolKind === 'volume') {
      u.uVolumeKind.value = options.volumeKind ?? 0;
      u.uShadowColor.value.setHex(options.shadowHex ?? 0x161218);
      u.uMidColor.value.setHex(options.midHex ?? 0x382e33);
      u.uRimColor.value.setHex(options.rimHex ?? 0xfef3c7);
      u.uInternalGlowColor.value.setHex(options.internalGlowHex ?? 0xff6b18);
      u.uInternalGlowStrength.value = options.internalGlowStrength ?? 0.85;
      u.uDisplaceAmp.value = options.displaceAmp ?? 0.08;
    } else {
      u.uVariant.value = options.variant ?? 0;
      u.uCoreColor.value.setHex(options.coreHex ?? 0xffffff);
      u.uMidColor.value.setHex(options.midHex ?? 0xc084fc);
      u.uOuterColor.value.setHex(options.outerHex ?? 0x581c87);
      u.uHdrBoost.value = options.hdrBoost ?? 1.45;
    }

    const lease = {
      _slot: slot,
      _leaseId: leaseId,
      _detached: false,
      poolKind,
      busy: true,
      mesh: slot.mesh,
      mat: slot.mat,
      uniforms: slot.uniforms,
    };
    slot.ownerLease = lease;
    return lease;
  }

  _releaseShaderMesh(lease) {
    if (!lease) return;
    if (lease._slot) {
      const slot = lease._slot;
      if (lease._detached || slot.leaseId !== lease._leaseId) {
        lease.busy = false;
        return;
      }
      lease._detached = true;
      lease.busy = false;
      lease.mesh = this._dummySinkMesh;
      lease.mat = this._dummySinkMat;
      lease.uniforms = this._shaderDummyUniforms;
      slot.ownerLease = null;
      slot.busy = false;
      slot.mesh.visible = false;
      slot.mesh.geometry = slot.poolKind === 'sigil'
        ? this.geos.polarDiscXZ
        : slot.poolKind === 'volume'
          ? this.geos.volumeCloudGeo
          : this.geos.beamCrossRibbonGeo;
      return;
    }
    lease.busy = false;
    if (lease.mesh) lease.mesh.visible = false;
  }

  _acquireSigilMesh(geometry, options = {}) {
    return this._acquireShaderMesh('sigil', geometry || this.geos.polarDiscXZ, options);
  }

  _releaseSigilMesh(lease) {
    this._releaseShaderMesh(lease);
  }

  _acquireVolumeMesh(geometry, options = {}) {
    return this._acquireShaderMesh('volume', geometry || this.geos.volumeCloudGeo, options);
  }

  _releaseVolumeMesh(lease) {
    this._releaseShaderMesh(lease);
  }

  _acquireBeamMesh(geometry, options = {}) {
    return this._acquireShaderMesh('beam', geometry || this.geos.beamCrossRibbonGeo, options);
  }

  _releaseBeamMesh(lease) {
    this._releaseShaderMesh(lease);
  }

  _acquireMesh(geometry, colorHex, hdrBoost = 2.0, opacity = 0.9, additive = true) {
    let slot = null;
    for (let step = 0; step < this._meshPool.length; step++) {
      const idx = (this._meshCursor + step) % this._meshPool.length;
      if (!this._meshPool[idx].busy) {
        slot = this._meshPool[idx];
        this._meshCursor = (idx + 1) % this._meshPool.length;
        break;
      }
    }
    if (!slot) {
      slot = this._meshPool[this._meshCursor];
      this._meshCursor = (this._meshCursor + 1) % this._meshPool.length;
      if (slot.ownerLease) {
        slot.ownerLease._detached = true;
        slot.ownerLease.busy = false;
        slot.ownerLease.mesh = this._dummySinkMesh;
        slot.ownerLease.mat = this._dummySinkMat;
        slot.ownerLease = null;
      }
    }
    const leaseId = ++this._leaseCounter;
    slot.busy = true;
    slot.leaseId = leaseId;
    slot.mesh.geometry = geometry;
    slot.mesh.position.set(0, 0, 0);
    slot.mesh.rotation.set(0, 0, 0);
    slot.mesh.scale.set(1, 1, 1);
    slot.mesh.visible = true;
    slot.mat.color.setHex(colorHex).multiplyScalar(hdrBoost);
    slot.mat.opacity = opacity;
    slot.mat.blending = additive ? THREE.AdditiveBlending : THREE.NormalBlending;
    slot.mat.wireframe = false;
    const lease = {
      _slot: slot,
      _leaseId: leaseId,
      _detached: false,
      busy: true,
      mesh: slot.mesh,
      mat: slot.mat,
    };
    slot.ownerLease = lease;
    return lease;
  }

  _releaseMesh(lease) {
    if (!lease) return;
    if (lease._slot) {
      const slot = lease._slot;
      if (lease._detached || slot.leaseId !== lease._leaseId) {
        lease.busy = false;
        return;
      }
      lease._detached = true;
      lease.busy = false;
      lease.mesh = this._dummySinkMesh;
      lease.mat = this._dummySinkMat;
      slot.ownerLease = null;
      slot.busy = false;
      slot.mesh.visible = false;
      slot.mesh.geometry = this.geos.sphereSmooth;
      return;
    }
    lease.busy = false;
    if (lease.mesh) lease.mesh.visible = false;
  }

  _acquireBolt(colorHex, hdrBoost = 2.4, opacity = 0.95) {
    let slot = null;
    for (let step = 0; step < this._boltPool.length; step++) {
      const idx = (this._boltCursor + step) % this._boltPool.length;
      if (!this._boltPool[idx].busy) {
        slot = this._boltPool[idx];
        this._boltCursor = (idx + 1) % this._boltPool.length;
        break;
      }
    }
    if (!slot) {
      slot = this._boltPool[this._boltCursor];
      this._boltCursor = (this._boltCursor + 1) % this._boltPool.length;
      if (slot.ownerLease) {
        slot.ownerLease._detached = true;
        slot.ownerLease.busy = false;
        slot.ownerLease.line = this._dummySinkBoltLine;
        slot.ownerLease.geom = this._dummySinkBoltGeom;
        slot.ownerLease.mat = this._dummySinkBoltMat;
        slot.ownerLease.positions = this._dummySinkBoltPositions;
        slot.ownerLease = null;
      }
    }
    const leaseId = ++this._leaseCounter;
    slot.busy = true;
    slot.leaseId = leaseId;
    slot.mat.color.setHex(colorHex).multiplyScalar(hdrBoost);
    slot.mat.opacity = opacity;
    slot.line.visible = true;
    const lease = {
      _slot: slot,
      _leaseId: leaseId,
      _detached: false,
      busy: true,
      line: slot.line,
      geom: slot.geom,
      mat: slot.mat,
      positions: slot.positions,
    };
    slot.ownerLease = lease;
    return lease;
  }

  _releaseBolt(lease) {
    if (!lease) return;
    if (lease._slot) {
      const slot = lease._slot;
      if (lease._detached || slot.leaseId !== lease._leaseId) {
        lease.busy = false;
        return;
      }
      lease._detached = true;
      lease.busy = false;
      lease.line = this._dummySinkBoltLine;
      lease.geom = this._dummySinkBoltGeom;
      lease.mat = this._dummySinkBoltMat;
      lease.positions = this._dummySinkBoltPositions;
      slot.ownerLease = null;
      slot.busy = false;
      slot.line.visible = false;
      return;
    }
    lease.busy = false;
    if (lease.line) lease.line.visible = false;
  }

  _writeJaggedBoltPoints(boltSlot, pStart, pEnd, jitterAmp = 0.34, helixAmp = 0.0, phase = 0) {
    const arr = boltSlot.positions;
    const n = this._boltVertCount;
    _v0.subVectors(pEnd, pStart);
    const len = Math.max(0.05, _v0.length());
    _v0.divideScalar(len);
    if (Math.abs(_v0.y) > 0.92) {
      _v1.set(1, 0, 0);
    } else {
      _v1.crossVectors(_v0, _up).normalize();
    }
    _v2.crossVectors(_v0, _v1).normalize();

    for (let i = 0; i < n; i++) {
      const t = i / (n - 1);
      const env = Math.sin(t * Math.PI);
      let ox = 0;
      let oy = 0;
      if (i > 0 && i < n - 1) {
        ox = (Math.random() - 0.5) * 2.0 * jitterAmp * env;
        oy = (Math.random() - 0.5) * 2.0 * jitterAmp * env;
        if (helixAmp > 0) {
          ox += Math.cos(t * 18.0 + phase) * helixAmp * env;
          oy += Math.sin(t * 18.0 + phase) * helixAmp * env;
        }
      }
      const bx = pStart.x + (pEnd.x - pStart.x) * t + _v1.x * ox + _v2.x * oy;
      const by = pStart.y + (pEnd.y - pStart.y) * t + _v1.y * ox + _v2.y * oy;
      const bz = pStart.z + (pEnd.z - pStart.z) * t + _v1.z * ox + _v2.z * oy;
      const idx = i * 3;
      arr[idx] = bx;
      arr[idx + 1] = by;
      arr[idx + 2] = bz;
    }
    boltSlot.geom.attributes.position.needsUpdate = true;
  }

  _acquireLight(colorHex, intensity, distance = 11.8, decay = 2.0, options = {}) {
    const physicalDist = THREE.MathUtils.clamp(Number(distance) || 11.8, 8.0, 15.0);
    const physicalDecay = Number(decay) > 0 ? Number(decay) : 2.0;
    const lease = this.pointLightRig.acquire(colorHex, intensity, physicalDist, physicalDecay, options);
    this.stats.totalDynamicLightFlashes++;
    this.stats.lastLightFlashSpec = {
      colorHex,
      peakIntensity: intensity,
      distance: physicalDist,
      decay: physicalDecay,
    };
    return lease;
  }

  _releaseLight(leaseOrSlot) {
    this.pointLightRig.release(leaseOrSlot);
  }

  spawnWindBreakRing(pos, lookTarget, maxRadius = 1.1, duration = 0.28) {
    const slot = this._acquireMesh(this.geos.sonicTorusXZ, 0xf8fafc, 2.35, 0.92, true);
    copyVec3(_v0, pos, 0.95);
    copyVec3(_v1, lookTarget || pos, 0.95);
    slot.mesh.position.copy(_v0);
    if (_v0.distanceToSquared(_v1) > 1e-5) {
      slot.mesh.lookAt(_v1);
      slot.mesh.rotateX(Math.PI * 0.5);
    }
    slot.mesh.scale.setScalar(0.18);
    this._activeEffects.push({
      age: 0,
      duration,
      update: (_dt, fx) => {
        const t = THREE.MathUtils.clamp(fx.age / fx.duration, 0, 1);
        slot.mesh.scale.setScalar(0.18 + (maxRadius - 0.18) * easeOutCubic(t));
        slot.mat.opacity = 0.92 * (1 - t);
      },
      cleanup: () => {
        this._releaseMesh(slot);
      },
    });
  }

  /**
   * Spawns Stage 4 short-lived 3D stepped micro-voxel ground residue decal (3.0s - 3.5s)
   * for any of the 8 elemental & martial schools with zero runtime allocations.
   */
  spawnGroundResidueDecal(schoolInput, groundPos, options = {}) {
    const schoolId = resolveSpellOrMartialSchool(schoolInput);
    const spec = EIGHT_SPELL_AND_MARTIAL_SCHOOLS[schoolId];
    const duration = THREE.MathUtils.clamp(
      Number(options.duration ?? options.decalDurationSec ?? spec.decalDurationSec),
      0.35,
      5.0
    );
    const radiusScale = Number(options.radiusScale ?? 1.48);
    const yaw = Number(options.yaw ?? 0);

    let geo = this.geos.fireEmberGroundBed;
    let colorHex = 0x9e1b12;
    let hdrBoost = 1.65;
    let additive = true;
    let isBreathingEmber = false;
    let isArrowDwell = Boolean(options.isArrowDwell);

    if (schoolId === 'fire_cinder') {
      geo = this.geos.fireEmberGroundBed;
      colorHex = 0x991b1b;
      hdrBoost = 1.28;
      additive = false;
      isBreathingEmber = true;
    } else if (schoolId === 'frost_glacier') {
      geo = this.geos.frostRimeGroundCluster;
      colorHex = 0x7dd3fc;
      hdrBoost = 1.22;
      additive = false;
    } else if (schoolId === 'storm_lightning') {
      geo = this.geos.lightningVitrifiedScar;
      colorHex = 0x22d3ee;
      hdrBoost = 1.25;
      additive = false;
    } else if (schoolId === 'arcane_astral') {
      geo = this.geos.arcaneStarResidue;
      colorHex = 0xa855f7;
      hdrBoost = 1.28;
      additive = false;
    } else if (schoolId === 'radiant_holy') {
      geo = this.geos.radiantGoldenCrossSeal;
      colorHex = 0xf59e0b;
      hdrBoost = 1.30;
      additive = false;
    } else if (schoolId === 'nature_sylvan') {
      geo = this.geos.natureMossRootPatch;
      colorHex = 0x10b981;
      hdrBoost = 1.45;
      additive = false;
    } else if (schoolId === 'shadow_necrotic') {
      geo = this.geos.shadowNecroticAshPatch;
      colorHex = 0x6b21a8;
      hdrBoost = 1.55;
      additive = false;
      isBreathingEmber = true;
    } else if (schoolId === 'martial_steel') {
      if (isArrowDwell) {
        geo = this.geos.martialWoodenVoxelArrow;
        colorHex = 0xd6a87c;
        hdrBoost = 1.35;
        additive = false;
      } else {
        geo = this.geos.martialCleaveFurrowPatch;
        colorHex = 0x78716c;
        hdrBoost = 1.25;
        additive = false;
      }
    }

    const slot = this._acquireMesh(geo, colorHex, hdrBoost, 0.92, additive);
    copyVec3(_v0, groundPos, 0);
    slot.mesh.position.set(_v0.x, _v0.y + 0.02, _v0.z);
    if (isArrowDwell) {
      slot.mesh.position.y = _v0.y + 0.42;
      slot.mesh.rotation.set(0.32, yaw, 0);
      slot.mesh.scale.setScalar(1.15);
    } else {
      slot.mesh.rotation.set(0, yaw, 0);
      slot.mesh.scale.set(radiusScale * 0.65, 0.4, radiusScale * 0.65);
    }

    this.stats.totalGroundDecalsSpawned++;

    this._activeEffects.push({
      age: 0,
      duration,
      isGroundDecal: true,
      schoolId,
      update: (dt, fx) => {
        const t = THREE.MathUtils.clamp(fx.age / fx.duration, 0, 1);
        const fade = t > 0.72 ? (1 - t) / 0.28 : 1.0;
        if (isArrowDwell) {
          const quiver = Math.exp(-fx.age * 11.0) * Math.sin(fx.age * 58.0) * 0.09;
          slot.mesh.rotation.set(0.32 + quiver, yaw, quiver * 0.5);
          slot.mat.opacity = 0.96 * fade;
        } else if (isBreathingEmber) {
          const breath = 0.72 + 0.28 * Math.sin(fx.age * 7.8);
          const pop = easeOutCubic(Math.min(1, t * 6.0));
          const s = radiusScale * (0.75 + 0.25 * pop);
          slot.mesh.scale.set(s, 0.85 + 0.35 * breath, s);
          slot.mat.opacity = 0.92 * breath * fade;
          if (schoolId === 'fire_cinder') {
            _c0.setHex(0xff5400).lerp(_c1.setHex(0x69140e), t * 0.85).multiplyScalar(1.65 * breath);
            slot.mat.color.copy(_c0);
          }
        } else {
          const pop = easeOutCubic(Math.min(1, t * 6.5));
          const s = radiusScale * (0.78 + 0.22 * pop);
          slot.mesh.scale.set(s, pop, s);
          if (schoolId === 'arcane_astral') {
            slot.mesh.rotation.y += dt * 0.35;
          }
          slot.mat.opacity = 0.90 * fade;
        }
      },
      cleanup: () => {
        this._releaseMesh(slot);
      },
    });
    return slot;
  }

  /**
   * Mounts a high-attenuation, short-lived local dynamic PointLight flash (distance: 9m~14m, decay: 2.0)
   * that smoothly extinguishes within 0.35s~0.60s to cast crisp real-time fire/arcane/blade reflections
   * across deep dark PBR dungeon stone walls and floor slabs.
   */
  spawnCombatPointLightFlash(position, options = {}) {
    const colorHex = options.colorHex ?? 0xff7b24;
    const peakIntensity = Math.max(1, Number(options.peakIntensity ?? 26));
    const distance = THREE.MathUtils.clamp(Number(options.distance ?? 11.8), 9.0, 14.0);
    const decay = options.decay !== undefined ? Number(options.decay) : 2.0;
    const duration = THREE.MathUtils.clamp(Number(options.duration ?? 0.46), 0.35, 0.60);
    const flickerAmp = THREE.MathUtils.clamp(Number(options.flickerAmp ?? 0.12), 0, 0.35);
    const liftY = Number(options.liftY ?? 0.55);

    copyVec3(_v0, position, 0.95);
    const slot = this._acquireLight(colorHex, peakIntensity, distance, 2.0, {
      position: { x: _v0.x, y: _v0.y + liftY, z: _v0.z },
    });

    const flashSpec = {
      colorHex,
      peakIntensity,
      distance,
      decay,
      duration,
      position: { x: slot.light.position.x, y: slot.light.position.y, z: slot.light.position.z },
    };
    slot.activeMeta = flashSpec;
    this.stats.lastLightFlashSpec = flashSpec;

    this._activeEffects.push({
      age: 0,
      duration,
      isPointLightFlash: true,
      flashSpec,
      update: (_dt, fx) => {
        const t = THREE.MathUtils.clamp(fx.age / fx.duration, 0, 1);
        const smoothEnvelope = (1 - t) * (1 - t) * (1 - 0.25 * t);
        const microFlicker = 1 + flickerAmp * Math.sin(fx.age * 64.0) * (1 - t);
        slot.light.intensity = Math.max(0, peakIntensity * smoothEnvelope * microFlicker);
      },
      cleanup: () => {
        this._releaseLight(slot);
      },
    });

    return flashSpec;
  }

  getActiveLightFlashesSnapshot() {
    const out = [];
    for (let i = 0; i < this._lightPool.length; i++) {
      const s = this._lightPool[i];
      if (s.busy && s.light.intensity > 0) {
        out.push({
          intensity: Number(s.light.intensity.toFixed(3)),
          distance: s.light.distance,
          decay: s.light.decay,
          colorHex: s.light.color.getHex(),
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

  /**
   * Spawns a Boss-size adaptive 3D ground telegraph totem (cleave / breath_cone / meteor_stomp / shockwave_ring).
   */
  spawnBossTelegraph(bossEntityOrGroup, skillOptions = {}) {
    this.stats.totalBossTelegraphsSpawned++;
    return this.bossTelegraphs.spawnTelegraph(bossEntityOrGroup, skillOptions);
  }

  _triggerTrauma(amount, opts = {}) {
    if (this.onCameraTrauma) {
      this.onCameraTrauma(amount, opts);
    }
  }

  _triggerHitStop(sec) {
    if (this.onHitStop) {
      this.onHitStop(sec);
    }
  }

  spawnShockRing(center, maxRadius, colorHex, duration = 0.4, thin = false) {
    const slot = this._acquireSigilMesh(this.geos.polarDiscXZ, {
      sigilKind: thin ? 7 : 4,
      tierMode: 0,
      spinSpeed: thin ? 1.8 : 0.6,
      primaryHex: colorHex,
      secondaryHex: colorHex,
      coreHex: 0xffffff,
      inkHex: 0x0b0e16,
      opacity: 0.90,
      hdrBoost: 1.25,
      additive: false,
    });
    copyVec3(_v0, center, 0);
    slot.mesh.position.set(_v0.x, _v0.y + 0.06, _v0.z);
    slot.mesh.scale.setScalar(0.24);

    this._activeEffects.push({
      age: 0,
      duration,
      update: (_dt, fx) => {
        const t = THREE.MathUtils.clamp(fx.age / fx.duration, 0, 1);
        const eased = easeOutCubic(t);
        slot.mesh.scale.setScalar(0.24 + (maxRadius - 0.24) * eased);
        slot.uniforms.uTime.value = fx.age;
        slot.uniforms.uProgress.value = t;
        slot.uniforms.uOpacity.value = 0.90 * (1 - t);
      },
      cleanup: () => {
        this._releaseSigilMesh(slot);
      },
    });
  }

  /**
   * Stage 1 Overlord / BG3 / Log Horizon 3-Tier Counter-Rotating Magic Circle Array:
   *  - Ground primary SDF sigil (NormalBlending with dark halo + vivid glyph lines)
   *  - Elevated counter-rotating secondary sigil (+0.26m)
   *  - Vertical rising rune-light cylinder wall (ascending glyph columns + Fresnel rim)
   *  - Inward-spiraling micro-voxel mana motes + transient cast PointLight pulse
   */
  _resolveCasterFloor(origin, options = {}) {
    if (options && options.casterPos) {
      return {
        x: options.casterPos.x ?? origin.x,
        y: options.casterPos.y ?? 0.0,
        z: options.casterPos.z ?? origin.z,
      };
    }
    return { x: origin.x, y: origin.y - 0.88, z: origin.z };
  }

  spawnOverlordMagicCircleStack(groundPos, schoolId = 'arcane', radius = 1.35, duration = 0.72, options = {}) {
    const vfxTier = resolveVfxTier(options, 3);
    const key = String(schoolId || 'arcane').toLowerCase();
    const palettes = {
      arcane: { sigilKind: 0, primary: 0x9333ea, secondary: 0x38bdf8, core: 0xf5d0fe, ink: 0x0c051c, light: 0xa855f7 },
      holy: { sigilKind: 1, primary: 0xf59e0b, secondary: 0xfde047, core: 0xfffbeb, ink: 0x1c1205, light: 0xfbbf24 },
      barrier: { sigilKind: 2, primary: 0x10b981, secondary: 0x38bdf8, core: 0xe0f2fe, ink: 0x041b16, light: 0x34d399 },
      frost: { sigilKind: 3, primary: 0x0284c7, secondary: 0x7dd3fc, core: 0xf0f9ff, ink: 0x06192c, light: 0x38bdf8 },
      earth: { sigilKind: 4, primary: 0xd97706, secondary: 0xf59e0b, core: 0xfef3c7, ink: 0x1a130e, light: 0xea580c },
      fire: { sigilKind: 5, primary: 0xea580c, secondary: 0xfacc15, core: 0xfff7cc, ink: 0x1e0904, light: 0xff6b18 },
      shadow: { sigilKind: 6, primary: 0x9333ea, secondary: 0xe879f9, core: 0xf5d0fe, ink: 0x05010c, light: 0xc026d3 },
      lightning: { sigilKind: 7, primary: 0x06b6d4, secondary: 0xa78bfa, core: 0xe0f2fe, ink: 0x071324, light: 0x38bdf8 },
      water: { sigilKind: 8, primary: 0x0284c7, secondary: 0x22d3ee, core: 0xe0f2fe, ink: 0x04182b, light: 0x0ea5e9 },
      nature: { sigilKind: 9, primary: 0x10b981, secondary: 0xfde047, core: 0xecfdf5, ink: 0x061d14, light: 0x34d399 },
      heal: { sigilKind: 9, primary: 0x34d399, secondary: 0xfef08a, core: 0xffffff, ink: 0x081e15, light: 0x4ade80 },
      silk: { sigilKind: 10, primary: 0xe2e8f0, secondary: 0xffffff, core: 0xf8fafc, ink: 0x1e293b, light: 0xe2e8f0 },
      venom: { sigilKind: 11, primary: 0x22c55e, secondary: 0xbef264, core: 0xa855f7, ink: 0x140821, light: 0x4ade80 },
    };
    const pal = palettes[key] || palettes.arcane;
    const primaryHex = options.primaryHex ?? pal.primary;
    const secondaryHex = options.secondaryHex ?? pal.secondary;
    const coreHex = options.coreHex ?? pal.core;
    const inkHex = options.inkHex ?? pal.ink;
    const sigilKind = options.sigilKind ?? pal.sigilKind;
    const cylinderHeight = options.cylinderHeight ?? 1.45;
    const effectiveRadius = vfxTier === 1 ? Math.min(0.56, radius * 0.48) : vfxTier === 2 ? radius * 0.84 : radius;
    const withMidSigil = vfxTier >= 2 && options.withMidSigil !== false;
    const withCylinder = vfxTier === 3 ? options.withCylinder !== false : options.withCylinder === true;
    const withCastLight = options.withLight !== false;
    const baseOpacity = vfxTier === 1 ? 0.56 : vfxTier === 2 ? 0.86 : 0.96;
    const castLightPeak = vfxTier === 1
      ? Math.min(5.2, options.lightIntensity ?? 4.8)
      : vfxTier === 2
        ? Math.min(11.5, options.lightIntensity ?? 10.5)
        : (options.lightIntensity ?? 16);

    copyVec3(_v0, groundPos, 0);
    const gx = _v0.x;
    const gy = _v0.y;
    const gz = _v0.z;

    const baseSigil = this._acquireSigilMesh(this.geos.polarDiscXZ, {
      sigilKind,
      tierMode: 0,
      spinSpeed: vfxTier === 1 ? 0.65 : 1.05,
      primaryHex,
      secondaryHex,
      coreHex,
      inkHex,
      opacity: baseOpacity,
      hdrBoost: vfxTier === 1 ? 0.95 : 1.32,
      renderOrder: 3,
    });
    baseSigil.mesh.position.set(gx, gy + 0.04, gz);

    const midSigil = withMidSigil
      ? this._acquireSigilMesh(this.geos.polarDiscXZ, {
          sigilKind,
          tierMode: 0,
          spinSpeed: -1.55,
          primaryHex: secondaryHex,
          secondaryHex: primaryHex,
          coreHex,
          inkHex,
          opacity: vfxTier === 2 ? 0.54 : 0.84,
          hdrBoost: 1.36,
          renderOrder: 4,
        })
      : null;
    if (midSigil) {
      midSigil.mesh.position.set(gx, gy + 0.28, gz);
    }

    const runeWall = withCylinder
      ? this._acquireSigilMesh(this.geos.runeCylinderY, {
          sigilKind,
          tierMode: 1,
          spinSpeed: 1.2,
          primaryHex,
          secondaryHex,
          coreHex,
          inkHex,
          opacity: 0.78,
          hdrBoost: 1.35,
          renderOrder: 5,
        })
      : null;
    if (runeWall) {
      runeWall.mesh.position.set(gx, gy + cylinderHeight * 0.5 + 0.04, gz);
    }

    const castLight = withCastLight
      ? this._acquireLight(options.lightHex ?? pal.light, castLightPeak, vfxTier === 1 ? 5.2 : 9.6, 2.0)
      : null;
    if (castLight) {
      castLight.light.position.set(gx, gy + 0.85, gz);
    }

    const motePalette = [primaryHex, secondaryHex, coreHex];

    this._activeEffects.push({
      age: 0,
      duration,
      moteAcc: 0,
      update: (dt, fx) => {
        const t = THREE.MathUtils.clamp(fx.age / fx.duration, 0, 1);
        const pop = t < 0.20 ? easeOutBack(t / 0.20, 1.24) : 1.0;
        const fade = t > 0.72 ? 1.0 - (t - 0.72) / 0.28 : 1.0;

        baseSigil.mesh.scale.setScalar(effectiveRadius * pop);
        baseSigil.uniforms.uTime.value = fx.age;
        baseSigil.uniforms.uProgress.value = t;
        baseSigil.uniforms.uOpacity.value = baseOpacity * fade;

        if (midSigil) {
          midSigil.mesh.position.y = gy + 0.24 + Math.sin(t * Math.PI) * 0.14;
          midSigil.mesh.scale.setScalar(effectiveRadius * 0.72 * pop);
          midSigil.uniforms.uTime.value = fx.age;
          midSigil.uniforms.uProgress.value = t;
          midSigil.uniforms.uOpacity.value = (vfxTier === 2 ? 0.52 : 0.82) * fade;
        }

        if (runeWall) {
          const wallR = effectiveRadius * 0.88 * pop;
          const wallH = cylinderHeight * (0.45 + 0.55 * easeOutCubic(Math.min(1, t * 2.4)));
          runeWall.mesh.position.y = gy + wallH * 0.5 + 0.03;
          runeWall.mesh.scale.set(wallR, wallH, wallR);
          runeWall.uniforms.uTime.value = fx.age;
          runeWall.uniforms.uProgress.value = t;
          runeWall.uniforms.uOpacity.value = 0.76 * fade;
        }

        if (castLight) {
          castLight.light.intensity = castLightPeak * Math.sin(Math.min(1, t * 1.15) * Math.PI) * fade;
        }

        // Inward-spiraling micro-voxel mana motes during cast phase
        fx.moteAcc += dt;
        const moteInterval = vfxTier === 1 ? 0.065 : vfxTier === 2 ? 0.032 : 0.022;
        if (fx.moteAcc >= moteInterval && t < 0.65) {
          fx.moteAcc = 0;
          const ang = fx.age * 9.0 + Math.random() * Math.PI * 2;
          const r = effectiveRadius * (0.65 + Math.random() * 0.45);
          _v1.set(gx + Math.cos(ang) * r, gy + 0.10 + Math.random() * 0.25, gz + Math.sin(ang) * r);
          _v2.set(-Math.cos(ang) * 1.4 - Math.sin(ang) * 1.2, 2.2 + Math.random() * 1.2, -Math.sin(ang) * 1.4 + Math.cos(ang) * 1.2);
          this.fineParticles.emit(_v1, _v2, motePalette[Math.floor(Math.random() * motePalette.length)], {
            scale: vfxTier === 1 ? 0.78 : 1.05,
            gravity: 0.4,
            drag: 1.5,
            life: 0.34,
            hdrBoost: vfxTier === 1 ? 1.12 : 1.55,
          });
        }
      },
      cleanup: () => {
        this._releaseSigilMesh(baseSigil);
        this._releaseSigilMesh(midSigil);
        this._releaseSigilMesh(runeWall);
        this._releaseLight(castLight);
      },
    });
  }

  /**
   * Rich zero-allocation micro-voxel particle swarms tailored per element & scaled by vfxTier (1 | 2 | 3).
   * Reuses fineParticles, shardParticles, and voxelBlocks pools directly.
   */
  spawnElementalParticleSwarm(school, centerPos, options = {}) {
    const vfxTier = resolveVfxTier(options, 2);
    const tierMul = vfxTier === 1 ? 0.36 : vfxTier === 2 ? 0.78 : 1.18;
    const densityMul = (options.densityMul ?? 1.0) * tierMul;
    const center = toVec3Clone(centerPos, 0.92);
    const floorY = options.floorY ?? Math.max(0.03, center.y - 0.84);
    const radius = options.radius ?? (vfxTier === 1 ? 0.42 : vfxTier === 2 ? 0.95 : 1.38);
    const key = String(school || 'fire').toLowerCase().trim();

    const emitRingPos = (out, rMin, rMax, yMin, yMax) => {
      const a = Math.random() * Math.PI * 2;
      const r = rMin + Math.random() * (rMax - rMin);
      out.set(center.x + Math.cos(a) * r, floorY + yMin + Math.random() * (yMax - yMin), center.z + Math.sin(a) * r);
      return a;
    };

    if (key === 'fire' || key === 'flame' || key === 'ember') {
      const emberCount = Math.max(8, Math.round(34 * densityMul));
      const ashCount = Math.max(6, Math.round(24 * densityMul));
      const emberCols = [0xfffce8, 0xfef08a, 0xf97316, 0xea580c];
      const ashCols = [0x17131a, 0x292228, 0x3e3338];
      for (let i = 0; i < emberCount; i++) {
        const ang = emitRingPos(_v1, 0.08, radius, 0.08, 1.35);
        _v2.set(
          Math.cos(ang) * (0.5 + Math.random() * 1.4) - Math.sin(ang) * 0.9,
          1.6 + Math.random() * 2.6,
          Math.sin(ang) * (0.5 + Math.random() * 1.4) + Math.cos(ang) * 0.9
        );
        this.fineParticles.emit(_v1, _v2, emberCols[i % emberCols.length], {
          scale: vfxTier === 1 ? 0.85 : 1.22,
          gravity: 1.45,
          drag: 1.1,
          life: 0.56 + Math.random() * 0.34,
          hdrBoost: vfxTier === 1 ? 1.28 : 1.70,
          endColorHex: 0xdc2626,
        });
      }
      for (let i = 0; i < ashCount; i++) {
        const ang = emitRingPos(_v1, 0.14, radius * 1.15, 0.16, 1.55);
        _v2.set(
          Math.cos(ang) * (0.4 + Math.random() * 1.0) + Math.sin(ang) * 0.7,
          1.1 + Math.random() * 1.9,
          Math.sin(ang) * (0.4 + Math.random() * 1.0) - Math.cos(ang) * 0.7
        );
        this.voxelBlocks.emit(_v1, _v2, ashCols[i % ashCols.length], {
          scale: vfxTier === 1 ? 0.24 : 0.36,
          gravity: 0.72,
          drag: 1.35,
          life: 0.72 + Math.random() * 0.38,
          hdrBoost: 0.86,
        });
      }
      return;
    }

    if (key === 'frost' || key === 'ice' || key === 'snow') {
      const flakeCount = Math.max(10, Math.round(30 * densityMul));
      const shardCount = Math.max(6, Math.round(18 * densityMul));
      const snowCols = [0xffffff, 0xe0f2fe, 0xbae6fd, 0x38bdf8];
      for (let i = 0; i < flakeCount; i++) {
        const ang = emitRingPos(_v1, 0.10, radius * 1.2, 0.25, 2.05);
        _v2.set(Math.cos(ang) * 0.9, 0.35 + Math.random() * 0.85, Math.sin(ang) * 0.9);
        this.fineParticles.emit(_v1, _v2, snowCols[i % snowCols.length], {
          scale: 1.14,
          gravity: -1.15,
          drag: 1.85,
          life: 0.75 + Math.random() * 0.35,
          hdrBoost: 1.48,
          floorY,
        });
      }
      for (let i = 0; i < shardCount; i++) {
        const ang = emitRingPos(_v1, 0.12, radius * 1.15, 0.30, 1.85);
        _v2.set(-Math.sin(ang) * 1.1, 0.45 + Math.random() * 0.95, Math.cos(ang) * 1.1);
        this.shardParticles.emit(_v1, _v2, snowCols[i % snowCols.length], {
          scale: 0.78,
          gravity: -1.35,
          drag: 1.65,
          life: 0.78 + Math.random() * 0.30,
          hdrBoost: 1.38,
          floorY,
        });
      }
      return;
    }

    if (key === 'lightning' || key === 'parry' || key === 'spark') {
      const isParry = key === 'parry';
      const cols = isParry
        ? [0xfffbeb, 0xfef08a, 0xfbbf24, 0xf59e0b]
        : [0xffffff, 0xe0f2fe, 0x22d3ee, 0xa78bfa];
      const count = Math.max(10, Math.round(36 * densityMul));
      this.fineParticles.emitBurst(center, count, cols, {
        speedMin: 3.4,
        speedMax: 9.4,
        upwardBias: 2.6,
        gravity: -14.8,
        scale: 1.18,
        life: 0.52,
        hdrBoost: 1.65,
        floorY: floorY + 0.03,
        bounce: 0.68,
      });
      this.voxelBlocks.emitBurst(center, Math.max(6, Math.round(16 * densityMul)), cols, {
        speedMin: 2.8,
        speedMax: 7.6,
        upwardBias: 2.4,
        gravity: -15.2,
        scale: 0.28,
        life: 0.48,
        hdrBoost: 1.55,
        floorY: floorY + 0.03,
        bounce: 0.64,
      });
      return;
    }

    if (key === 'water' || key === 'hydro') {
      const cols = [0xffffff, 0xe0f2fe, 0x7dd3fc, 0x22d3ee, 0x0ea5e9];
      this.voxelBlocks.emitBurst(center, Math.max(8, Math.round(24 * densityMul)), cols, {
        speedMin: 2.2,
        speedMax: 6.4,
        upwardBias: 4.0,
        gravity: -12.6,
        scale: 0.32,
        life: 0.58,
        hdrBoost: 1.34,
        floorY: floorY + 0.03,
        bounce: 0.36,
      });
      this.fineParticles.emitBurst(center, Math.max(12, Math.round(42 * densityMul)), cols, {
        speedMin: 1.8,
        speedMax: 5.8,
        upwardBias: 3.4,
        gravity: -9.8,
        scale: 1.18,
        life: 0.62,
        hdrBoost: 1.42,
        floorY: floorY + 0.03,
      });
      return;
    }

    if (key === 'holy' || key === 'heal' || key === 'nature') {
      const moteCount = Math.max(10, Math.round(34 * densityMul));
      const petalCount = Math.max(6, Math.round(18 * densityMul));
      const moteCols = key === 'holy'
        ? [0xfffbeb, 0xfef08a, 0xfbbf24, 0xf59e0b]
        : [0xecfdf5, 0xfef08a, 0x6ee7b7, 0x34d399];
      const petalCols = key === 'holy'
        ? [0xfffbeb, 0xfde047, 0xf59e0b]
        : [0xfef08a, 0x6ee7b7, 0x34d399, 0xfda4af];
      for (let i = 0; i < moteCount; i++) {
        const ang = emitRingPos(_v1, 0.12, radius * 1.15, 0.10, 1.85);
        _v2.set(-Math.sin(ang) * 0.9, 1.5 + Math.random() * 1.8, Math.cos(ang) * 0.9);
        this.fineParticles.emit(_v1, _v2, moteCols[i % moteCols.length], {
          scale: 1.24,
          gravity: 1.15,
          drag: 1.25,
          life: 0.64 + Math.random() * 0.30,
          hdrBoost: 1.58,
        });
      }
      for (let i = 0; i < petalCount; i++) {
        const ang = emitRingPos(_v1, 0.18, radius * 1.1, 0.15, 1.65);
        _v2.set(Math.cos(ang) * 0.6 - Math.sin(ang) * 0.9, 1.1 + Math.random() * 1.4, Math.sin(ang) * 0.6 + Math.cos(ang) * 0.9);
        this.voxelBlocks.emit(_v1, _v2, petalCols[i % petalCols.length], {
          scale: 0.30,
          gravity: 0.55,
          drag: 1.45,
          life: 0.68 + Math.random() * 0.32,
          hdrBoost: 1.38,
        });
      }
      return;
    }

    if (key === 'venom' || key === 'poison') {
      const acidCols = [0xbef264, 0x4ade80, 0x22c55e, 0xa855f7];
      const fumeCount = Math.max(10, Math.round(32 * densityMul));
      for (let i = 0; i < fumeCount; i++) {
        const ang = emitRingPos(_v1, 0.10, radius * 1.1, 0.08, 1.35);
        _v2.set(Math.cos(ang) * 0.85, 1.2 + Math.random() * 1.9, Math.sin(ang) * 0.85);
        this.fineParticles.emit(_v1, _v2, acidCols[i % acidCols.length], {
          scale: 1.22,
          gravity: 0.85,
          drag: 1.3,
          life: 0.58 + Math.random() * 0.28,
          hdrBoost: 1.48,
        });
      }
      this.voxelBlocks.emitBurst(center, Math.max(8, Math.round(20 * densityMul)), acidCols, {
        speedMin: 1.6,
        speedMax: 4.8,
        upwardBias: 2.8,
        gravity: -10.5,
        scale: 0.34,
        life: 0.56,
        hdrBoost: 1.38,
        floorY: floorY + 0.03,
        bounce: 0.30,
      });
      return;
    }

    if (key === 'silk' || key === 'web') {
      const silkCols = [0xffffff, 0xf1f5f9, 0xe2e8f0, 0xcbd5e1];
      const count = Math.max(10, Math.round(28 * densityMul));
      for (let i = 0; i < count; i++) {
        const ang = emitRingPos(_v1, 0.14, radius * 1.2, 0.12, 1.75);
        _v2.set(-Math.sin(ang) * 0.75, 0.45 + Math.random() * 0.9, Math.cos(ang) * 0.75);
        this.fineParticles.emit(_v1, _v2, silkCols[i % silkCols.length], {
          scale: 1.05,
          gravity: -0.45,
          drag: 1.9,
          life: 0.72 + Math.random() * 0.30,
          hdrBoost: 1.28,
        });
      }
      this.shardParticles.emitBurst(center, Math.max(6, Math.round(14 * densityMul)), silkCols, {
        speedMin: 1.2,
        speedMax: 3.6,
        upwardBias: 1.4,
        gravity: -2.6,
        scale: 0.62,
        life: 0.62,
        hdrBoost: 1.18,
        floorY: floorY + 0.03,
      });
      return;
    }

    // Default / 'martial' (Tier 1 grounded steel sparks + warm earth/stone dust chips)
    const sparkN = vfxTier === 1 ? 8 : Math.max(10, Math.round(18 * densityMul));
    const chipN = vfxTier === 1 ? 6 : Math.max(6, Math.round(12 * densityMul));
    this.fineParticles.emitBurst(center, sparkN, [0xffffff, 0xe2e8f0, 0xfde68a], {
      speedMin: 2.2,
      speedMax: 5.8,
      upwardBias: 1.5,
      gravity: -13.5,
      scale: vfxTier === 1 ? 0.76 : 1.02,
      life: 0.30,
      hdrBoost: vfxTier === 1 ? 1.18 : 1.48,
      floorY: floorY + 0.03,
      bounce: 0.42,
    });
    this.voxelBlocks.emitBurst(center, chipN, [0x78716c, 0xa8a29e, 0xd6c3ad], {
      speedMin: 1.4,
      speedMax: 3.8,
      upwardBias: 1.4,
      gravity: -14.5,
      scale: vfxTier === 1 ? 0.24 : 0.32,
      life: 0.38,
      hdrBoost: 0.92,
      floorY: floorY + 0.03,
      bounce: 0.32,
    });
  }

  spawnDualMagicCircle(groundPos, radius, outerColor, innerColor, duration = 0.55) {
    this.spawnOverlordMagicCircleStack(groundPos, 'arcane', radius, duration, {
      primaryHex: outerColor,
      secondaryHex: innerColor,
      coreHex: 0xffffff,
      withCylinder: false,
      withLight: false,
    });
  }

  /**
   * Faceted Translucent Hexagonal / Runic Energy Barrier Dome (`hex_barrier`).
   * Renders a translucent Fresnel cathedral hex dome + ground hex anchor sigil + orbiting sparkles.
   */
  spawnHexBarrier(centerPos, options = {}) {
    copyVec3(_v0, centerPos, 0.02);
    const gx = _v0.x;
    const gy = options.floorY ?? Math.max(0.02, _v0.y - 0.90);
    const gz = _v0.z;
    const radius = options.radius ?? 1.28;
    const duration = options.duration ?? 0.92;
    const primaryHex = options.primaryHex ?? 0x10b981;
    const secondaryHex = options.secondaryHex ?? 0x38bdf8;
    const rimHex = options.rimHex ?? 0xfef08a;

    this.spawnOverlordMagicCircleStack({ x: gx, y: gy, z: gz }, 'barrier', radius * 1.12, duration, {
      sigilKind: 2,
      primaryHex,
      secondaryHex,
      coreHex: rimHex,
      cylinderHeight: 0.85,
      lightIntensity: 14,
    });

    const dome = this._acquireVolumeMesh(this.geos.hexDomeGeo, {
      volumeKind: 6,
      shadowHex: 0x064e3b,
      midHex: primaryHex,
      rimHex,
      internalGlowHex: secondaryHex,
      internalGlowStrength: 0.9,
      opacity: 0.88,
      renderOrder: 6,
    });
    dome.mesh.position.set(gx, gy + 0.03, gz);

    const upperRing = this._acquireSigilMesh(this.geos.polarDiscXZ, {
      sigilKind: 2,
      tierMode: 0,
      spinSpeed: -1.4,
      primaryHex: secondaryHex,
      secondaryHex: rimHex,
      coreHex: 0xffffff,
      inkHex: 0x041b16,
      opacity: 0.72,
      hdrBoost: 1.35,
      renderOrder: 5,
    });
    upperRing.mesh.position.set(gx, gy + 1.05, gz);

    this._activeEffects.push({
      age: 0,
      duration,
      sparkAcc: 0,
      update: (dt, fx) => {
        const t = THREE.MathUtils.clamp(fx.age / fx.duration, 0, 1);
        const pop = t < 0.22 ? easeOutBack(t / 0.22, 1.24) : 1.0;
        const fade = t > 0.74 ? 1.0 - (t - 0.74) / 0.26 : 1.0;

        dome.mesh.scale.set(radius * pop, radius * 1.12 * pop, radius * pop);
        dome.mesh.rotation.y += dt * 0.45;
        dome.uniforms.uTime.value = fx.age;
        dome.uniforms.uProgress.value = t;
        dome.uniforms.uOpacity.value = 0.88 * fade;

        upperRing.mesh.scale.setScalar(radius * 0.68 * pop);
        upperRing.uniforms.uTime.value = fx.age;
        upperRing.uniforms.uProgress.value = t;
        upperRing.uniforms.uOpacity.value = 0.70 * fade;

        fx.sparkAcc += dt;
        if (fx.sparkAcc >= 0.025 && t < 0.82) {
          fx.sparkAcc = 0;
          const ang = fx.age * 7.2 + Math.random() * Math.PI * 2;
          const h = 0.18 + Math.random() * 1.15;
          const rad = radius * Math.sqrt(Math.max(0.15, 1.0 - (h / (radius * 1.25)) ** 2));
          _v1.set(gx + Math.cos(ang) * rad, gy + h, gz + Math.sin(ang) * rad);
          _v2.set(-Math.sin(ang) * 0.8, 1.2 + Math.random() * 0.8, Math.cos(ang) * 0.8);
          this.fineParticles.emit(_v1, _v2, Math.random() < 0.5 ? rimHex : secondaryHex, {
            scale: 1.15,
            gravity: 0.4,
            life: 0.38,
            hdrBoost: 1.55,
          });
        }
      },
      cleanup: () => {
        this._releaseVolumeMesh(dome);
        this._releaseSigilMesh(upperRing);
      },
    });
  }

  /**
   * Main entry point for all 22 Next-Gen Multi-Stage Spells + legacy tactical VFX.
   */
  spawnSpellVfx(kind, fromPos, toPos, onImpact, options = {}) {
    this.stats.totalSpellsSpawned++;
    const norm = String(kind || 'arcane')
      .toLowerCase()
      .trim()
      .replace(/[\s-]+/g, '_');

    const origin = toVec3Clone(fromPos, 0.95);
    const target = toVec3Clone(toPos || fromPos, 0.95);

    let impactCalled = false;
    let resolvePromise;
    const promise = new Promise((resolve) => {
      resolvePromise = resolve;
    });

    const fireImpactOnce = () => {
      if (impactCalled) return;
      impactCalled = true;
      if (typeof onImpact === 'function') {
        onImpact();
      }
      resolvePromise();
    };

    if (norm === 'break_burst' || norm === 'break' || norm.includes('break_burst')) {
      this._spawnBreakBurst(target, fireImpactOnce);
      return promise;
    }

    const isekaiCulinaryKind = resolveIsekaiOrCulinaryVfxKind(norm);
    if (isekaiCulinaryKind) {
      this.stats.totalIsekaiCulinaryVfxSpawned++;
      this._dispatchIsekaiAndCulinaryVfx(isekaiCulinaryKind, origin, target, fireImpactOnce, options);
      return promise;
    }

        const darkOrMountKind = resolveHostileOrMountTacticalVfxKind(norm);
    if (darkOrMountKind) {
      if (HOSTILE_DARK_DOMAIN_VFX_CATALOG_5.includes(darkOrMountKind)) {
        this.stats.totalHostileDarkVfxSpawned++;
        this._dispatchHostileDarkDomainVfx(darkOrMountKind, origin, target, fireImpactOnce, options);
      } else {
        this.stats.totalMountTacticalVfxSpawned++;
        this._dispatchMountTacticalVfx(darkOrMountKind, origin, target, fireImpactOnce, options);
      }
      return promise;
    }

    const weaponArtKind = resolveWeaponArtVfxKind(norm, options.buildType);
    if (weaponArtKind) {
      this.stats.totalWeaponArtsSpawned++;
      if (weaponArtKind === 'slash_gale' || weaponArtKind === 'iaido_flash') {
        this._spawnAgileWeaponArtVfx(weaponArtKind, origin, target, fireImpactOnce, norm, options);
      } else if (weaponArtKind === 'earth_shatter' || weaponArtKind === 'sunder_shockwave') {
        this._spawnHeavySunderingWeaponArtVfx(weaponArtKind, origin, target, fireImpactOnce, norm, options);
      } else if (weaponArtKind === 'arcane_blade_wave' || weaponArtKind === 'thunder_lance') {
        this._spawnRunicConduitWeaponArtVfx(weaponArtKind, origin, target, fireImpactOnce, norm, options);
      } else {
        this._spawnCrimsonSerratedWeaponArtVfx(origin, target, fireImpactOnce, norm, options);
      }
      return promise;
    }

    if (norm === 'fire_cantrip' || norm === 'frost_cantrip' || norm === 'arcane_cantrip') {
      const cantripSchool = norm.startsWith('frost') ? 'frost' : norm.startsWith('arcane') ? 'arcane' : 'fire';
      this._spawnTier1Cantrip(cantripSchool, origin, target, fireImpactOnce, { ...options, vfxTier: 1 });
      return promise;
    }

    if (norm === 'venom_sting' || norm === 'venom_spit' || norm === 'poison_cloud') {
      this._spawnVenomFamily(norm, origin, target, fireImpactOnce, options);
      return promise;
    }

    if (norm === 'spider_silk_shot' || norm === 'web_snare') {
      this._spawnSpiderSilkFamily(norm, origin, target, fireImpactOnce, options);
      return promise;
    }

    const reqTier = resolveVfxTier(options, 0);
    if (
      reqTier === 1 &&
      !norm.includes('arrow') &&
      !norm.includes('bow') &&
      !norm.includes('martial') &&
      !norm.includes('polearm') &&
      !norm.includes('parry') &&
      !norm.includes('hammer')
    ) {
      const cantripSchool = norm.includes('frost') || norm.includes('ice')
        ? 'frost'
        : norm.includes('arcane') || norm.includes('missile')
          ? 'arcane'
          : norm.includes('light') || norm.includes('storm')
            ? 'lightning'
            : norm.includes('water') || norm.includes('hydro')
              ? 'water'
              : 'fire';
      this._spawnTier1Cantrip(cantripSchool, origin, target, fireImpactOnce, { ...options, vfxTier: 1 });
      return promise;
    }

    if (norm.includes('fireball') || norm === 'fire_cinder') {
      this._spawnFireballOrFirebolt(origin, target, true, fireImpactOnce, options);
      return promise;
    }
    if (norm.includes('firebolt') || (norm.includes('fire') && !norm.includes('sacred')) || norm.includes('cinder')) {
      this._spawnFireballOrFirebolt(origin, target, false, fireImpactOnce, options);
      return promise;
    }

    if (norm.includes('chain_lightning')) {
      this._spawnLightningFamily('chain_lightning', origin, target, fireImpactOnce, options);
      return promise;
    }
    if (norm.includes('call_lightning')) {
      this._spawnLightningFamily('call_lightning', origin, target, fireImpactOnce, options);
      return promise;
    }
    if (norm.includes('lightning_bolt') || norm.includes('lightning') || norm === 'storm_lightning') {
      this._spawnLightningFamily('lightning_bolt', origin, target, fireImpactOnce, options);
      return promise;
    }

    if (norm.includes('cone_of_cold')) {
      this._spawnFrostFamily('cone_of_cold', origin, target, fireImpactOnce, options);
      return promise;
    }
    if (norm.includes('ice_storm')) {
      this._spawnFrostFamily('ice_storm', origin, target, fireImpactOnce, options);
      return promise;
    }
    if (norm.includes('ray_of_frost') || norm.includes('frost') || norm === 'frost_glacier') {
      this._spawnFrostFamily('ray_of_frost', origin, target, fireImpactOnce, options);
      return promise;
    }

    if (norm.includes('spirit_guardians')) {
      this._spawnHolyFamily('spirit_guardians', origin, target, fireImpactOnce, options);
      return promise;
    }
    if (norm.includes('divine_smite') || norm === 'smite') {
      this._spawnHolyFamily('divine_smite', origin, target, fireImpactOnce, options);
      return promise;
    }
    if (norm.includes('sacred_flame') || norm.includes('guiding_bolt') || norm === 'radiant_holy' || norm.includes('radiant')) {
      this._spawnHolyFamily('sacred_flame', origin, target, fireImpactOnce, options);
      return promise;
    }

    if (norm === 'hex_barrier' || norm === 'barrier' || norm.includes('hex_barrier') || norm.includes('energy_barrier')) {
      this.spawnHexBarrier(target, options);
      fireImpactOnce();
      return promise;
    }

    if (norm.includes('arms_of_hadar')) {
      this._spawnEldritchVoidFamily('arms_of_hadar', origin, target, fireImpactOnce, options);
      return promise;
    }
    if (norm === 'hex' || norm.includes('hex_curse') || norm.startsWith('hex')) {
      this._spawnEldritchVoidFamily('hex', origin, target, fireImpactOnce, options);
      return promise;
    }
    if (norm.includes('eldritch') || norm === 'shadow_necrotic' || norm.includes('necrotic') || norm.includes('shadow_rift') || norm === 'shadow') {
      this._spawnEldritchVoidFamily('eldritch_blast', origin, target, fireImpactOnce, options);
      return promise;
    }

    if (norm.includes('arcane_beam') || norm === 'arcane_lance') {
      this._spawnArcaneBeam(origin, target, fireImpactOnce, options);
      return promise;
    }
    if (norm.includes('magic_missile') || norm === 'missile' || norm === 'arcane_astral') {
      this._spawnMagicMissile(origin, target, fireImpactOnce, options);
      return promise;
    }

    if (
      norm === 'nature_sylvan' ||
      norm.includes('thorn') ||
      norm.includes('vine') ||
      norm.includes('entangle') ||
      norm.includes('sylvan')
    ) {
      this._spawnNatureSylvanFamily(origin, target, fireImpactOnce, options);
      return promise;
    }

    if (norm.includes('mass_healing_word') || norm.includes('mass_heal')) {
      this._spawnHealingLotusFamily('mass_healing_word', origin, target, fireImpactOnce, options);
      return promise;
    }
    if (norm.includes('cure_wounds') || norm.includes('cure')) {
      this._spawnHealingLotusFamily('cure_wounds', origin, target, fireImpactOnce, options);
      return promise;
    }
    if (norm.includes('healing_word') || norm.includes('heal')) {
      this._spawnHealingLotusFamily('healing_word', origin, target, fireImpactOnce, options);
      return promise;
    }

    if (norm === 'polearm_thrust') {
      this.spawnPolearmThrust(origin, target, options);
      fireImpactOnce();
      return promise;
    }
    if (norm === 'parry_buckler') {
      this.spawnParryBuckler(origin, { ...options, lookTarget: target });
      fireImpactOnce();
      return promise;
    }
    if (norm === 'hammer_crater') {
      this.spawnHammerCrater(target, options);
      fireImpactOnce();
      return promise;
    }

    if (
      norm === 'martial_steel' ||
      norm.includes('arrow') ||
      norm.includes('bow') ||
      norm.includes('crossbow') ||
      norm.includes('heavy_cleave')
    ) {
      this._spawnMartialSteelFamily(norm, origin, target, fireImpactOnce, options);
      return promise;
    }

    if (norm.includes('shatter')) {
      this._spawnSonicFamily('shatter', origin, target, fireImpactOnce);
      return promise;
    }
    if (norm.includes('thunderwave') || norm.includes('thunder')) {
      this._spawnSonicFamily('thunderwave', origin, target, fireImpactOnce);
      return promise;
    }

    if (norm.includes('misty_step') || norm === 'misty' || norm.includes('shadow_step')) {
      this._spawnMistyStep(origin, target, fireImpactOnce);
      return promise;
    }

    if (
      norm.includes('water') ||
      norm.includes('hydro') ||
      norm.includes('tidal') ||
      norm.includes('aqua') ||
      norm.includes('geyser') ||
      norm.includes('torrent')
    ) {
      this._spawnWaterFamily(origin, target, fireImpactOnce, options);
      return promise;
    }

    if (
      norm.includes('earth') ||
      norm.includes('geo') ||
      norm.includes('boulder') ||
      norm.includes('quake') ||
      norm.includes('tectonic') ||
      norm.includes('fissure') ||
      norm.includes('stone')
    ) {
      this._spawnEarthFamily(origin, target, fireImpactOnce, options);
      return promise;
    }

    if (norm.includes('poison') || norm.includes('grease') || norm.includes('acid')) {
      this._spawnAlchemicalSplash(origin, target, norm.includes('grease'), fireImpactOnce);
      return promise;
    }

    if (norm.includes('shove') || norm.includes('physical') || norm.includes('melee') || norm.includes('slash')) {
      this._spawnKineticStrike(origin, target, fireImpactOnce, options);
      return promise;
    }

    // Fallback Arcane Star Bolt
    this._spawnMagicMissile(origin, target, fireImpactOnce, { ...options, dartCount: 3 });
    return promise;
  }

  /**
   * Anisotropic 4-point cross-star hitspark + chamfered debris burst (zero flat glow circles).
   */
  spawnHitspark(pos, options = {}) {
    const vfxTier = resolveVfxTier(options, 2);
    const isTier1 = vfxTier === 1;
    const center = toVec3Clone(pos, 0.95);
    const primaryHex = isTier1 ? (options.primaryHex ?? 0xf8fafc) : (options.primaryHex ?? 0xffffff);
    const secondaryHex = isTier1 ? (options.secondaryHex ?? 0xcbd5e1) : (options.secondaryHex ?? 0xfbbf24);
    const scale = (options.scale ?? 1.0) * (isTier1 ? 0.55 : 1.0);
    const duration = isTier1 ? (options.duration ?? 0.16) : (options.duration ?? 0.24);
    const starA = this._acquireMesh(this.geos.crossStar4, primaryHex, isTier1 ? 1.08 : 1.38, isTier1 ? 0.72 : 0.94, true);
    const starB = this._acquireMesh(this.geos.crossStar4, secondaryHex, isTier1 ? 0.95 : 1.16, isTier1 ? 0.58 : 0.86, true);
    const yaw = options.yaw ?? 0;
    starA.mesh.position.copy(center);
    starB.mesh.position.copy(center);
    starA.mesh.rotation.set(0.08, yaw, options.roll ?? 0.35);
    starB.mesh.rotation.set(-0.06, yaw + Math.PI * 0.5, (options.roll ?? 0.35) + 0.78);
    starA.mesh.scale.setScalar(0.14 * scale);
    starB.mesh.scale.setScalar(0.11 * scale);

    if (isTier1) {
      this.spawnElementalParticleSwarm('martial', center, { vfxTier: 1, floorY: center.y - 0.85 });
    } else {
      this.shardParticles.emitBurst(center, options.debrisCount ?? 14, [primaryHex, secondaryHex, 0xfef3c7], {
        speedMin: 2.8,
        speedMax: 7.4,
        upwardBias: 1.8,
        gravity: -14.0,
        scale: 0.88 * scale,
        life: 0.38,
        hdrBoost: 1.42,
        floorY: center.y - 0.85,
      });
    }

    let dustPuff = null;
    if (options.dustKickup && !isTier1) {
      dustPuff = this._acquireVolumeMesh(this.geos.volumeCloudGeo, {
        volumeKind: 3,
        shadowHex: 0x3f332a,
        midHex: 0x856d57,
        rimHex: 0xd6c3ad,
        internalGlowHex: secondaryHex,
        internalGlowStrength: 0.42,
        opacity: 0.62,
        displaceAmp: 0.04,
        renderOrder: 4,
      });
      dustPuff.mesh.position.set(center.x, Math.max(0.16, center.y - 0.74), center.z);
    }

    this._activeEffects.push({
      age: 0,
      duration: dustPuff ? Math.max(duration, 0.46) : duration,
      update: (_dt, fx) => {
        const t = Math.min(1, fx.age / Math.max(0.04, duration));
        const pop = Math.sin(Math.min(1, t * 1.45) * Math.PI * 0.5) * (1.0 - t * 0.45);
        const sx = (0.24 + 0.52 * pop) * scale;
        const sy = (0.16 + 0.30 * (1.0 - t)) * scale;
        starA.mesh.scale.set(sx, sy, 0.32 * scale);
        starB.mesh.scale.set(sy * 1.05, sx * 0.72, 0.32 * scale);
        starA.mat.opacity = Math.max(0, (1.0 - t * t) * 0.94);
        starB.mat.opacity = Math.max(0, (1.0 - t * 1.2) * 0.86);
        if (dustPuff) {
          const dtT = THREE.MathUtils.clamp(fx.age / fx.duration, 0, 1);
          const sc = (0.26 + easeOutCubic(dtT) * 0.34) * scale;
          dustPuff.mesh.position.y = Math.max(0.14, center.y - 0.76) + easeOutCubic(dtT) * 0.28;
          dustPuff.mesh.scale.set(sc * 1.22, sc * 0.68, sc * 1.22);
          dustPuff.uniforms.uTime.value = fx.age;
          dustPuff.uniforms.uProgress.value = dtT;
          dustPuff.uniforms.uOpacity.value = 0.62 * (1 - dtT);
        }
      },
      cleanup: () => {
        this._releaseMesh(starA);
        this._releaseMesh(starB);
        this._releaseVolumeMesh(dustPuff);
      },
    });
  }

  /**
   * Pooled polearm supersonic thrust: helical piercing cyan wind-cone shader + 2 translucent Mach rings
   * + crisp 4-point tip flash + wind-shear diamond needles (zero flat white/plastic cones).
   */
  spawnPolearmThrust(fromPos, toPos, options = {}) {
    const origin = toVec3Clone(fromPos, 1.02);
    const target = toVec3Clone(toPos, 1.02);
    const dir = _v4.subVectors(target, origin);
    const dist = Math.max(0.4, dir.length());
    const unitDir = dir.clone().divideScalar(dist);
    const mid = origin.clone().lerp(target, 0.52);
    const duration = options.duration ?? 0.44;
    const scale = options.scale ?? 1.0;

    const helicalCone = this._acquireBeamMesh(this.geos.helicalThrustConeGeo, {
      variant: 2,
      coreHex: 0xf0f9ff,
      midHex: 0x22d3ee,
      outerHex: 0x0e4f68,
      opacity: 0.92,
      hdrBoost: 1.38,
      renderOrder: 5,
    });
    const needleCore = this._acquireBeamMesh(this.geos.beamCrossRibbonGeo, {
      variant: 0,
      coreHex: 0xffffff,
      midHex: 0x38bdf8,
      outerHex: 0x075985,
      opacity: 0.88,
      hdrBoost: 1.35,
      renderOrder: 6,
    });
    const collarA = this._acquireSigilMesh(this.geos.polarDiscXZ, {
      sigilKind: 7,
      tierMode: 0,
      spinSpeed: 3.4,
      primaryHex: 0x22d3ee,
      secondaryHex: 0xbae6fd,
      coreHex: 0xffffff,
      inkHex: 0x052436,
      opacity: 0.86,
      hdrBoost: 1.25,
      renderOrder: 4,
    });
    const collarB = this._acquireSigilMesh(this.geos.polarDiscXZ, {
      sigilKind: 4,
      tierMode: 0,
      spinSpeed: -2.8,
      primaryHex: 0x38bdf8,
      secondaryHex: 0xe0f2fe,
      coreHex: 0xffffff,
      inkHex: 0x062030,
      opacity: 0.78,
      hdrBoost: 1.22,
      renderOrder: 4,
    });
    const tipStar = this._acquireMesh(this.geos.crossStar4, 0x7dd3fc, 1.32, 0.94, true);

    const alignToThrust = (mesh, pos) => {
      mesh.position.copy(pos);
      mesh.lookAt(pos.x + unitDir.x, pos.y + unitDir.y, pos.z + unitDir.z);
    };
    alignToThrust(helicalCone.mesh, mid);
    alignToThrust(needleCore.mesh, origin);
    const collarPosA = origin.clone().lerp(target, 0.34);
    const collarPosB = origin.clone().lerp(target, 0.68);
    alignToThrust(collarA.mesh, collarPosA);
    collarA.mesh.rotateX(Math.PI * 0.5);
    alignToThrust(collarB.mesh, collarPosB);
    collarB.mesh.rotateX(Math.PI * 0.5);
    alignToThrust(tipStar.mesh, target);

    const lightSlot = this._acquireLight(0x22d3ee, 14, 7.8, 2.0);
    lightSlot.light.position.copy(mid);

    for (let i = 0; i < 18; i++) {
      const f = i / 18;
      const spread = 0.28 * scale;
      const pPos = origin.clone().lerp(target, 0.14 + f * 0.78);
      pPos.y += (Math.sin(i * 2.1) * 0.5) * spread;
      pPos.z += (Math.cos(i * 2.7) * 0.5) * spread;
      const vel = unitDir.clone().multiplyScalar(5.5 + (i % 4) * 1.4);
      vel.y += Math.sin(i * 1.7) * 0.9;
      vel.z += Math.cos(i * 1.9) * 0.9;
      this.shardParticles.emit(pPos, vel, i % 3 === 0 ? 0xe0f2fe : 0x22d3ee, {
        scale: 0.62 * scale,
        life: 0.34,
        gravity: -2.0,
        hdrBoost: 1.32,
      });
    }

    this._activeEffects.push({
      age: 0,
      duration,
      update: (_dt, fx) => {
        const t = THREE.MathUtils.clamp(fx.age / fx.duration, 0, 1);
        const punch = t < 0.22 ? easeOutBack(t / 0.22, 1.22) : 1.0;
        const fade = t > 0.62 ? 1.0 - (t - 0.62) / 0.38 : 1.0;
        const lenScale = Math.max(0.85, dist * 0.64) * scale * (0.78 + 0.32 * punch);
        const girth = (0.76 + 0.20 * (1 - t)) * scale;

        helicalCone.mesh.scale.set(girth, girth, lenScale);
        helicalCone.uniforms.uTime.value = fx.age;
        helicalCone.uniforms.uProgress.value = t;
        helicalCone.uniforms.uOpacity.value = 0.92 * fade;

        needleCore.mesh.scale.set(0.24 * scale, 0.24 * scale, dist * (0.85 + 0.20 * punch));
        needleCore.uniforms.uTime.value = fx.age;
        needleCore.uniforms.uProgress.value = t;
        needleCore.uniforms.uOpacity.value = 0.88 * fade;

        const rA = (0.36 + easeOutCubic(t) * 0.54) * scale;
        const rB = (0.26 + easeOutCubic(Math.min(1, t * 1.15)) * 0.42) * scale;
        collarA.mesh.scale.setScalar(rA);
        collarA.uniforms.uTime.value = fx.age;
        collarA.uniforms.uProgress.value = t;
        collarA.uniforms.uOpacity.value = 0.86 * fade;

        collarB.mesh.scale.setScalar(rB);
        collarB.uniforms.uTime.value = fx.age;
        collarB.uniforms.uProgress.value = t;
        collarB.uniforms.uOpacity.value = 0.78 * fade;

        const tipP = Math.sin(Math.min(1, t * 1.55) * Math.PI * 0.5);
        tipStar.mesh.scale.set(0.72 * tipP * scale, 0.32 * (1 - t * 0.45) * scale, 0.45 * scale);
        tipStar.mat.opacity = 0.94 * fade;

        lightSlot.light.intensity = 14 * fade;
      },
      cleanup: () => {
        this._releaseBeamMesh(helicalCone);
        this._releaseBeamMesh(needleCore);
        this._releaseSigilMesh(collarA);
        this._releaseSigilMesh(collarB);
        this._releaseMesh(tipStar);
        this._releaseLight(lightSlot);
      },
    });
  }

  /**
   * Pooled perfect-parry VFX: faceted translucent golden-amber hexagonal energy buckler dome
   * + crisp 4-point white-gold cross-star + deflection spark spray (zero flat solid yellow discs).
   */
  spawnParryBuckler(pos, options = {}) {
    const center = toVec3Clone(pos, 1.04);
    const radius = options.radius ?? 1.02;
    const duration = options.duration ?? 0.46;
    const faceYaw = options.faceYaw ?? 0.58;

    const orientBuckler = (mesh, zOffset = 0, roll = 0) => {
      mesh.rotation.set(-0.08, faceYaw, roll, 'YXZ');
      mesh.position.set(
        center.x + Math.sin(faceYaw) * zOffset,
        center.y,
        center.z + Math.cos(faceYaw) * zOffset
      );
    };

    const hexDish = this._acquireSigilMesh(this.geos.bucklerDishGeo, {
      sigilKind: 2,
      tierMode: 0,
      spinSpeed: 0.7,
      primaryHex: 0xf59e0b,
      secondaryHex: 0xfef08a,
      coreHex: 0xfffbeb,
      inkHex: 0x261204,
      opacity: 0.90,
      hdrBoost: 1.32,
      renderOrder: 5,
    });
    const domeRim = this._acquireVolumeMesh(this.geos.hexDomeGeo, {
      volumeKind: 6,
      shadowHex: 0x78350f,
      midHex: 0xf59e0b,
      rimHex: 0xfef08a,
      internalGlowHex: 0xfbbf24,
      internalGlowStrength: 0.85,
      opacity: 0.72,
      renderOrder: 6,
    });
    const deflectWave = this._acquireSigilMesh(this.geos.polarDiscXZ, {
      sigilKind: 2,
      tierMode: 0,
      spinSpeed: -1.4,
      primaryHex: 0xfbbf24,
      secondaryHex: 0xfffbeb,
      coreHex: 0xffffff,
      inkHex: 0x1c0f03,
      opacity: 0.76,
      hdrBoost: 1.24,
      renderOrder: 4,
    });
    const starCore = this._acquireMesh(this.geos.crossStar4, 0xfffbeb, 1.42, 0.96, true);
    const starHalo = this._acquireMesh(this.geos.crossStar4, 0xf59e0b, 1.15, 0.82, true);

    orientBuckler(hexDish.mesh, 0.0, 0);
    orientBuckler(domeRim.mesh, -0.14, 0);
    domeRim.mesh.rotateX(Math.PI * 0.5);
    orientBuckler(deflectWave.mesh, 0.05, 0);
    deflectWave.mesh.rotateX(Math.PI * 0.5);
    orientBuckler(starCore.mesh, 0.18, 0.24);
    orientBuckler(starHalo.mesh, 0.14, 0.24 + Math.PI * 0.25);

    const lightSlot = this._acquireLight(0xfbbf24, 14, 8.2, 2.0);
    lightSlot.light.position.copy(center);

    this.shardParticles.emitBurst(center, 20, [0xfffbeb, 0xfbbf24, 0xd97706], {
      speedMin: 2.8,
      speedMax: 7.0,
      upwardBias: 1.5,
      gravity: -11.0,
      scale: 0.72,
      life: 0.42,
      hdrBoost: 1.25,
      floorY: 0.04,
    });
    this.fineParticles.emitBurst(center, 24, [0xfef08a, 0xfbbf24, 0xd97706], {
      speedMin: 2.2,
      speedMax: 6.2,
      upwardBias: 1.1,
      gravity: -7.5,
      scale: 1.0,
      life: 0.36,
      hdrBoost: 1.20,
    });

    this.spawnElementalParticleSwarm('parry', center, {
      vfxTier: resolveVfxTier(options, 2),
      floorY: 0.04,
    });

    this._activeEffects.push({
      age: 0,
      duration,
      update: (_dt, fx) => {
        const t = THREE.MathUtils.clamp(fx.age / fx.duration, 0, 1);
        const pop = t < 0.20 ? easeOutBack(t / 0.20, 1.26) : 1.0;
        const fade = t > 0.65 ? 1.0 - (t - 0.65) / 0.35 : 1.0;

        hexDish.mesh.scale.setScalar(radius * (0.72 + 0.32 * pop));
        hexDish.uniforms.uTime.value = fx.age;
        hexDish.uniforms.uProgress.value = t;
        hexDish.uniforms.uOpacity.value = 0.90 * fade;

        domeRim.mesh.scale.set(radius * 0.92 * pop, radius * 0.42 * pop, radius * 0.92 * pop);
        domeRim.uniforms.uTime.value = fx.age;
        domeRim.uniforms.uProgress.value = t;
        domeRim.uniforms.uOpacity.value = 0.72 * fade;

        const rOut = radius * (0.68 + easeOutCubic(t) * 0.92);
        deflectWave.mesh.scale.setScalar(rOut);
        deflectWave.uniforms.uTime.value = fx.age;
        deflectWave.uniforms.uProgress.value = t;
        deflectWave.uniforms.uOpacity.value = 0.74 * (1 - t);

        const starGrow = 0.72 + 0.68 * Math.sin(Math.min(1, t * 1.35) * Math.PI * 0.5);
        starCore.mesh.scale.set(starGrow * radius * 0.92, starGrow * radius * 0.82, 0.54);
        starCore.mat.opacity = 0.96 * fade;
        starHalo.mesh.scale.set(starGrow * radius * 0.62, starGrow * radius * 0.72, 0.46);
        starHalo.mat.opacity = 0.82 * fade;

        lightSlot.light.intensity = 14 * fade;
      },
      cleanup: () => {
        this._releaseSigilMesh(hexDish);
        this._releaseVolumeMesh(domeRim);
        this._releaseSigilMesh(deflectWave);
        this._releaseMesh(starCore);
        this._releaseMesh(starHalo);
        this._releaseLight(lightSlot);
      },
    });
  }

  /**
   * Pooled heavy hammer ground crater: dark charred stone fracture ring with glowing molten fissures
   * + billowing ochre dust plumes + 18 tumbling chamfered stone chunks (zero solid yellow disc).
   */
  spawnHammerCrater(groundPos, options = {}) {
    const center = toVec3Clone(groundPos, 0.03);
    const radius = options.radius ?? 1.46;
    const duration = options.duration ?? 0.72;
    const chunkCount = options.chunkCount ?? 18;

    const scorchCrater = this._acquireMesh(this.geos.polygonalCraterFissure, 0x1c1917, 1.0, 0.96, false);
    const fissureSigil = this._acquireSigilMesh(this.geos.polarDiscXZ, {
      sigilKind: 4,
      tierMode: 0,
      spinSpeed: 0.0,
      primaryHex: 0xea580c,
      secondaryHex: 0xf59e0b,
      coreHex: 0xfef3c7,
      inkHex: 0x14100d,
      opacity: 0.94,
      hdrBoost: 1.32,
      renderOrder: 3,
    });
    const shockWave = this._acquireSigilMesh(this.geos.polarDiscXZ, {
      sigilKind: 4,
      tierMode: 0,
      spinSpeed: 0.35,
      primaryHex: 0xd97706,
      secondaryHex: 0xfbbf24,
      coreHex: 0xfffbeb,
      inkHex: 0x1c140e,
      opacity: 0.76,
      hdrBoost: 1.20,
      renderOrder: 4,
    });

    const dustPlumes = [];
    for (let i = 0; i < 4; i++) {
      const ang = (i / 4) * Math.PI * 2 + 0.4;
      const plume = this._acquireVolumeMesh(this.geos.volumeCloudGeo, {
        volumeKind: 3,
        shadowHex: 0x3f332a,
        midHex: 0x7c6551,
        rimHex: 0xd6c3ad,
        internalGlowHex: 0xea580c,
        internalGlowStrength: 0.42,
        opacity: 0.60,
        displaceAmp: 0.04,
        renderOrder: 5,
      });
      dustPlumes.push({ slot: plume, ang });
    }

    scorchCrater.mesh.position.set(center.x, center.y + 0.028, center.z);
    fissureSigil.mesh.position.set(center.x, center.y + 0.045, center.z);
    shockWave.mesh.position.set(center.x, center.y + 0.06, center.z);

    this.shardParticles.emitBurst(
      { x: center.x, y: center.y + 0.16, z: center.z },
      chunkCount,
      [0x78716c, 0x57534e, 0xa8a29e, 0x44403c, 0xd97706],
      {
        speedMin: 2.6,
        speedMax: 6.8,
        upwardBias: 3.8,
        gravity: -15.5,
        scale: 1.38,
        life: 0.72,
        hdrBoost: 1.05,
        floorY: center.y + 0.04,
      }
    );
    this.fineParticles.emitBurst(
      { x: center.x, y: center.y + 0.12, z: center.z },
      24,
      [0xfbbf24, 0xea580c, 0xd97706],
      {
        speedMin: 2.2,
        speedMax: 6.2,
        upwardBias: 2.4,
        gravity: -10.0,
        scale: 1.05,
        life: 0.48,
        hdrBoost: 1.35,
      }
    );

    const lightSlot = this._acquireLight(0xea580c, 16, 8.6, 2.0);
    lightSlot.light.position.set(center.x, center.y + 0.55, center.z);

    this._activeEffects.push({
      age: 0,
      duration,
      update: (_dt, fx) => {
        const t = THREE.MathUtils.clamp(fx.age / fx.duration, 0, 1);
        const pop = t < 0.18 ? easeOutBack(t / 0.18, 1.22) : 1.0;
        const fade = t > 0.72 ? 1.0 - (t - 0.72) / 0.28 : 1.0;
        const ringT = easeOutCubic(Math.min(1, t * 1.45));

        scorchCrater.mesh.scale.set(radius * 1.06 * pop, 1.32, radius * 1.06 * pop);
        scorchCrater.mat.opacity = 0.96 * fade;

        fissureSigil.mesh.scale.setScalar(radius * 1.04 * pop);
        fissureSigil.uniforms.uTime.value = fx.age;
        fissureSigil.uniforms.uProgress.value = t;
        fissureSigil.uniforms.uOpacity.value = 0.94 * fade;

        shockWave.mesh.scale.setScalar(0.38 + radius * 1.22 * ringT);
        shockWave.uniforms.uTime.value = fx.age;
        shockWave.uniforms.uProgress.value = t;
        shockWave.uniforms.uOpacity.value = 0.76 * (1 - Math.min(1, t * 1.25));

        for (let i = 0; i < dustPlumes.length; i++) {
          const dp = dustPlumes[i];
          const rOff = 0.56 + easeOutCubic(t) * (radius * 0.72);
          dp.slot.mesh.position.set(
            center.x + Math.cos(dp.ang) * rOff,
            center.y + 0.14 + easeOutCubic(t) * 0.30,
            center.z + Math.sin(dp.ang) * rOff
          );
          const sc = 0.22 + easeOutCubic(t) * 0.26;
          dp.slot.mesh.scale.set(sc * 1.15, sc * 0.68, sc * 1.15);
          dp.slot.uniforms.uTime.value = fx.age;
          dp.slot.uniforms.uProgress.value = t;
          dp.slot.uniforms.uOpacity.value = 0.60 * (1 - t);
        }

        lightSlot.light.intensity = 16 * (1 - t);
      },
      cleanup: () => {
        this._releaseMesh(scorchCrater);
        this._releaseSigilMesh(fissureSigil);
        this._releaseSigilMesh(shockWave);
        for (const dp of dustPlumes) this._releaseVolumeMesh(dp.slot);
        this._releaseLight(lightSlot);
      },
    });
  }

  /**
   * Non-destructive controlled target rim/flash pulse (capped so hit models never turn into flat neon mannequins).
   */
  triggerHitFlash(actorGroup, options = {}) {
    if (!actorGroup || typeof actorGroup.traverse !== 'function') return;
    const duration = Math.max(0.06, options.duration ?? 0.14);
    const colorHex = options.colorHex ?? 0xfff3c4;
    const peakIntensity = Math.min(0.45, Math.max(0.08, options.intensity ?? 0.32));

    // Cancel any existing flash on the same actor cleanly before starting a new one
    for (let i = this._hitFlashes.length - 1; i >= 0; i--) {
      if (this._hitFlashes[i].actorGroup === actorGroup) {
        this._restoreHitFlash(this._hitFlashes[i]);
        this._hitFlashes.splice(i, 1);
      }
    }

    const records = [];
    const seen = new Set();
    actorGroup.traverse((node) => {
      if (!node.isMesh || !node.material) return;
      const mats = Array.isArray(node.material) ? node.material : [node.material];
      for (const mat of mats) {
        if (seen.has(mat) || !mat.emissive) continue;
        seen.add(mat);
        records.push({
          mat,
          origEmissive: mat.emissive.clone(),
          origIntensity: typeof mat.emissiveIntensity === 'number' ? mat.emissiveIntensity : 0,
        });
      }
    });
    if (records.length === 0) return;

    this._hitFlashes.push({
      actorGroup,
      records,
      age: 0,
      duration,
      flashColor: new THREE.Color(colorHex),
      peakIntensity,
    });
  }

  _restoreHitFlash(entry) {
    for (const r of entry.records) {
      r.mat.emissive.copy(r.origEmissive);
      if (typeof r.mat.emissiveIntensity === 'number') {
        r.mat.emissiveIntensity = r.origIntensity;
      }
    }
  }

  _spawnWaterFamily(origin, target, fireImpactOnce, options = {}) {
    const waterCols = [0xf0f9ff, 0x38bdf8, 0x0284c7, 0x063a6e];
    const dist = origin.distanceTo(target);
    const yaw = dist > 1e-4 ? Math.atan2(target.x - origin.x, target.z - origin.z) : 0;
    const floorY = target.y - 0.85;
    const flight = THREE.MathUtils.clamp(dist / 15.0, 0.14, 0.30);

    this.spawnOverlordMagicCircleStack(this._resolveCasterFloor(origin, options), 'water', 1.18, 0.56, {
      sigilKind: 8,
      cylinderHeight: 1.05,
      lightIntensity: 12,
    });

    const surgeWave = this._acquireVolumeMesh(this.geos.waterWaveRibbonGeo, {
      volumeKind: 2,
      shadowHex: 0x063a6e,
      midHex: 0x0ea5e9,
      rimHex: 0xf0f9ff,
      internalGlowHex: 0x22d3ee,
      internalGlowStrength: 0.78,
      opacity: 0.94,
      renderOrder: 5,
    });

    const vortexRibbonA = this._acquireVolumeMesh(this.geos.waterWaveRibbonGeo, {
      volumeKind: 2,
      shadowHex: 0x052e59,
      midHex: 0x0284c7,
      rimHex: 0xf0f9ff,
      internalGlowHex: 0x38bdf8,
      internalGlowStrength: 0.84,
      opacity: 0.92,
      renderOrder: 5,
    });
    vortexRibbonA.mesh.visible = false;

    const vortexRibbonB = this._acquireVolumeMesh(this.geos.waterWaveRibbonGeo, {
      volumeKind: 2,
      shadowHex: 0x083b6e,
      midHex: 0x22d3ee,
      rimHex: 0xffffff,
      internalGlowHex: 0x7dd3fc,
      internalGlowStrength: 0.78,
      opacity: 0.88,
      renderOrder: 6,
    });
    vortexRibbonB.mesh.visible = false;

    const impactSeal = this._acquireSigilMesh(this.geos.polarDiscXZ, {
      sigilKind: 8,
      tierMode: 0,
      spinSpeed: 2.2,
      primaryHex: 0x0284c7,
      secondaryHex: 0x22d3ee,
      coreHex: 0xf0f9ff,
      inkHex: 0x04182b,
      opacity: 0.90,
      hdrBoost: 1.22,
      renderOrder: 3,
    });
    impactSeal.mesh.position.set(target.x, floorY + 0.05, target.z);
    impactSeal.mesh.visible = false;

    const lightSlot = this._acquireLight(0x22d3ee, 18, 10.2, 2.0);
    lightSlot.light.position.copy(origin);

    this._activeEffects.push({
      age: 0,
      duration: flight + 0.62,
      impacted: false,
      update: (_dt, fx) => {
        if (fx.age < flight) {
          const t = fx.age / flight;
          _v0.lerpVectors(origin, target, t);
          surgeWave.mesh.position.set(_v0.x, floorY + 0.14 + Math.sin(t * Math.PI) * 0.20, _v0.z);
          _e0.set(-0.16, yaw, 0.0, 'YXZ');
          surgeWave.mesh.quaternion.setFromEuler(_e0);
          const sc = 0.84 + t * 0.50;
          surgeWave.mesh.scale.set(sc * 1.15, sc * 0.98, sc * 1.05);
          surgeWave.uniforms.uTime.value = fx.age;
          surgeWave.uniforms.uProgress.value = t * 0.5;
          surgeWave.uniforms.uOpacity.value = 0.94;
          lightSlot.light.position.copy(_v0);
        } else {
          if (!fx.impacted) {
            fx.impacted = true;
            vortexRibbonA.mesh.visible = true;
            vortexRibbonB.mesh.visible = true;
            impactSeal.mesh.visible = true;
            vortexRibbonA.mesh.position.set(target.x, floorY + 0.06, target.z);
            vortexRibbonB.mesh.position.set(target.x, floorY + 0.52, target.z);

            this.spawnHitspark(target, { primaryHex: 0xf0f9ff, secondaryHex: 0x0ea5e9, scale: 0.64, debrisCount: 10 });
            this.spawnElementalParticleSwarm('water', target, {
              vfxTier: resolveVfxTier(options, 2),
              floorY,
            });
            this.voxelBlocks.emitBurst(target, 28, waterCols, {
              speedMin: 2.0,
              speedMax: 5.8,
              upwardBias: 4.2,
              gravity: -13.0,
              scale: 0.36,
              life: 0.56,
              hdrBoost: 1.32,
              floorY,
              bounce: 0.35,
            });
            this.fineParticles.emitBurst(target, 48, [0xffffff, 0xe0f2fe, 0x22d3ee, 0x38bdf8], {
              speedMin: 1.8,
              speedMax: 5.6,
              upwardBias: 3.8,
              gravity: -10.5,
              scale: 1.15,
              life: 0.54,
              hdrBoost: 1.38,
              floorY,
            });
            this.onCameraTrauma?.(0.28);
            fireImpactOnce();
          }
          const post = THREE.MathUtils.clamp((fx.age - flight) / 0.62, 0, 1);
          const fade = 1.0 - Math.pow(post, 1.55);

          // Dramatic forward-crashing tidal wave crest sweeping past the target
          surgeWave.mesh.position.set(target.x, floorY + 0.08 + post * 0.24, target.z);
          _e0.set(-0.24 - post * 0.16, yaw + 0.22, 0.12, 'YXZ');
          surgeWave.mesh.quaternion.setFromEuler(_e0);
          surgeWave.mesh.scale.set(1.36 + post * 0.34, 1.08 - post * 0.32, 1.18 + post * 0.28);
          surgeWave.uniforms.uTime.value = fx.age;
          surgeWave.uniforms.uProgress.value = 0.5 + post * 0.5;
          surgeWave.uniforms.uOpacity.value = 0.86 * (1 - Math.min(1, post * 1.35));

          // Twin counter-spiraling open water ribbons at staggered heights (zero closed glass dome)
          const swirlR = 1.04 + easeOutCubic(post) * 0.48;
          vortexRibbonA.mesh.rotation.set(0.14, yaw + fx.age * 5.6, 0.10);
          vortexRibbonA.mesh.position.set(target.x, floorY + 0.06 + easeOutCubic(post) * 0.18, target.z);
          vortexRibbonA.mesh.scale.set(swirlR, 0.82 + Math.sin(post * Math.PI) * 0.36, swirlR);
          vortexRibbonA.uniforms.uTime.value = fx.age;
          vortexRibbonA.uniforms.uProgress.value = post;
          vortexRibbonA.uniforms.uOpacity.value = 0.92 * fade;

          vortexRibbonB.mesh.rotation.set(-0.22, yaw + Math.PI - fx.age * 4.8, -0.16);
          vortexRibbonB.mesh.position.set(target.x, floorY + 0.54 + easeOutCubic(post) * 0.46, target.z);
          vortexRibbonB.mesh.scale.set(swirlR * 0.78, 0.66 + Math.sin(post * Math.PI) * 0.32, swirlR * 0.78);
          vortexRibbonB.uniforms.uTime.value = fx.age + 0.4;
          vortexRibbonB.uniforms.uProgress.value = post;
          vortexRibbonB.uniforms.uOpacity.value = 0.88 * fade;

          impactSeal.mesh.scale.setScalar(0.82 + easeOutCubic(post) * 1.55);
          impactSeal.uniforms.uTime.value = fx.age;
          impactSeal.uniforms.uProgress.value = post;
          impactSeal.uniforms.uOpacity.value = 0.90 * fade;

          lightSlot.light.position.copy(target);
          lightSlot.light.intensity = 20 * fade;
        }
      },
      cleanup: () => {
        fireImpactOnce();
        this._releaseVolumeMesh(surgeWave);
        this._releaseVolumeMesh(vortexRibbonA);
        this._releaseVolumeMesh(vortexRibbonB);
        this._releaseSigilMesh(impactSeal);
        this._releaseLight(lightSlot);
      },
    });
  }

  _spawnEarthFamily(origin, target, fireImpactOnce, options = {}) {
    const earthCols = [0xfef3c7, 0xd97706, 0x92400e, 0x57534e, 0x292524];
    const dist = origin.distanceTo(target);
    const yaw = dist > 1e-4 ? Math.atan2(target.x - origin.x, target.z - origin.z) : 0;
    const floorY = target.y - 0.85;
    const impactDelay = THREE.MathUtils.clamp(dist / 20.0, 0.08, 0.22);

    this.spawnOverlordMagicCircleStack(this._resolveCasterFloor(origin, options), 'earth', 1.05, 0.50, {
      sigilKind: 4,
      withCylinder: false,
      lightIntensity: 10,
    });

    const crags = [];
    const cragCount = 7;
    for (let i = 0; i < cragCount; i++) {
      const isCluster = i >= 3;
      const f = isCluster ? 1.0 : (i + 1) / 4;
      const crag = this._acquireVolumeMesh(this.geos.crystalSpireGeo, {
        volumeKind: 5,
        shadowHex: 0x1c1917,
        midHex: 0x44403c,
        rimHex: 0xa8a29e,
        internalGlowHex: 0xea580c,
        internalGlowStrength: 1.15,
        opacity: 0.98,
        depthWrite: true,
        renderOrder: 4,
      });
      if (isCluster) {
        const ringIdx = i - 3;
        const ang = (ringIdx / 4) * Math.PI * 2 + 0.35;
        const rad = ringIdx === 0 ? 0.18 : 0.72;
        crag.mesh.position.set(target.x + Math.cos(ang) * rad, floorY - 0.06, target.z + Math.sin(ang) * rad);
        crag.mesh.rotation.set(0.24, ang, 0.14);
      } else {
        _v0.lerpVectors(origin, target, f);
        const jitter = (i % 2 === 0 ? 1 : -1) * 0.28;
        crag.mesh.position.set(_v0.x + Math.cos(yaw) * jitter, floorY - 0.08, _v0.z - Math.sin(yaw) * jitter);
        crag.mesh.rotation.set(0.20, yaw + i * 0.85, (i % 2 === 0 ? 0.12 : -0.12));
      }
      crag.mesh.scale.set(0.01, 0.01, 0.01);
      crag.mesh.visible = false;
      crags.push({
        slot: crag,
        delay: isCluster ? impactDelay + (i - 3) * 0.025 : impactDelay * f * 0.75,
        targetScale: isCluster ? 1.18 + (i % 2) * 0.42 : 0.78 + f * 0.56,
      });
    }

    const fissureSeal = this._acquireSigilMesh(this.geos.polarDiscXZ, {
      sigilKind: 4,
      tierMode: 0,
      spinSpeed: 0.0,
      primaryHex: 0xea580c,
      secondaryHex: 0xf59e0b,
      coreHex: 0xfef3c7,
      inkHex: 0x161210,
      opacity: 0.94,
      hdrBoost: 1.32,
      renderOrder: 3,
    });
    fissureSeal.mesh.position.set(target.x, floorY + 0.05, target.z);
    fissureSeal.mesh.visible = false;

    const dustPlumes = [];
    for (let i = 0; i < 4; i++) {
      const ang = (i / 4) * Math.PI * 2 + 0.2;
      const p = this._acquireVolumeMesh(this.geos.volumeCloudGeo, {
        volumeKind: 3,
        shadowHex: 0x3f332a,
        midHex: 0x7c6551,
        rimHex: 0xd6c3ad,
        internalGlowHex: 0xea580c,
        internalGlowStrength: 0.48,
        opacity: 0.60,
        displaceAmp: 0.04,
        renderOrder: 5,
      });
      p.mesh.visible = false;
      dustPlumes.push({ slot: p, ang });
    }

    const lightSlot = this._acquireLight(0xea580c, 22, 10.5, 2.0);
    lightSlot.light.position.copy(target);

    this._activeEffects.push({
      age: 0,
      duration: impactDelay + 0.76,
      impacted: false,
      update: (_dt, fx) => {
        for (const c of crags) {
          if (fx.age < c.delay) continue;
          c.slot.mesh.visible = true;
          const local = THREE.MathUtils.clamp((fx.age - c.delay) / 0.16, 0, 1);
          const sink = THREE.MathUtils.clamp((fx.age - (impactDelay + 0.48)) / 0.28, 0, 1);
          const h = easeOutBack(local, 1.48) * c.targetScale * (1.0 - sink * 0.82);
          c.slot.mesh.scale.set(c.targetScale * 0.95, Math.max(0.05, h * 1.42), c.targetScale * 0.95);
          c.slot.uniforms.uTime.value = fx.age;
          c.slot.uniforms.uProgress.value = sink;
        }
        if (fx.age >= impactDelay) {
          if (!fx.impacted) {
            fx.impacted = true;
            fissureSeal.mesh.visible = true;
            for (const dp of dustPlumes) dp.slot.mesh.visible = true;
            this.spawnHitspark(target, { primaryHex: 0xfef3c7, secondaryHex: 0xd97706, scale: 0.85, debrisCount: 18 });
            this.voxelBlocks.emitBurst(target, 22, [0x78716c, 0x57534e, 0x92400e, 0xb45309], {
              speedMin: 2.6,
              speedMax: 6.8,
              upwardBias: 4.5,
              gravity: -16.0,
              scale: 1.15,
              life: 0.68,
              hdrBoost: 1.10,
              floorY,
              bounce: 0.32,
            });
            this.shardParticles.emitBurst(target, 22, earthCols, {
              speedMin: 2.4,
              speedMax: 7.2,
              upwardBias: 3.4,
              gravity: -15.0,
              scale: 1.05,
              life: 0.54,
              hdrBoost: 1.28,
              floorY,
            });
            this.onCameraTrauma?.(0.42);
            fireImpactOnce();
          }
          const post = THREE.MathUtils.clamp((fx.age - impactDelay) / 0.76, 0, 1);
          fissureSeal.mesh.scale.setScalar(0.95 + easeOutCubic(post) * 1.35);
          fissureSeal.uniforms.uTime.value = fx.age;
          fissureSeal.uniforms.uProgress.value = post;
          fissureSeal.uniforms.uOpacity.value = 0.94 * (1 - post * 0.8);

          for (let i = 0; i < dustPlumes.length; i++) {
            const dp = dustPlumes[i];
            const rad = 0.62 + easeOutCubic(post) * 0.96;
            dp.slot.mesh.position.set(
              target.x + Math.cos(dp.ang) * rad,
              floorY + 0.16 + easeOutCubic(post) * 0.36,
              target.z + Math.sin(dp.ang) * rad
            );
            const sc = 0.24 + easeOutCubic(post) * 0.28;
            dp.slot.mesh.scale.set(sc * 1.12, sc * 0.66, sc * 1.12);
            dp.slot.uniforms.uTime.value = fx.age;
            dp.slot.uniforms.uProgress.value = post;
            dp.slot.uniforms.uOpacity.value = 0.60 * (1 - post);
          }
          lightSlot.light.intensity = 22 * (1.0 - post);
        }
      },
      cleanup: () => {
        fireImpactOnce();
        for (const c of crags) this._releaseVolumeMesh(c.slot);
        this._releaseSigilMesh(fissureSeal);
        for (const dp of dustPlumes) this._releaseVolumeMesh(dp.slot);
        this._releaseLight(lightSlot);
      },
    });
  }

  /* --------------------------------------------------------------------------
   * Spell Family A: Fireball (3rd-Level Multi-Stage Spectacle) & Firebolt
   * ------------------------------------------------------------------------ */
  _spawnFireballOrFirebolt(origin, target, isFireball, fireImpactOnce, options = {}) {
    const vfxTier = resolveVfxTier(options, isFireball ? 3 : 2);
    const casterFloor = this._resolveCasterFloor(origin, options);
    const targetFloorY = target.y - 0.85;

    // Phase 1: Fire Solar Hexagram Overlord sigil stack + rising ember rune wall at caster feet
    this.spawnOverlordMagicCircleStack(casterFloor, 'fire', isFireball ? 1.32 : 0.92, isFireball ? 0.54 : 0.38, {
      vfxTier,
      sigilKind: 5,
      cylinderHeight: isFireball ? 1.35 : 0.90,
      lightIntensity: isFireball ? 16 : 10,
    });

    const dist = origin.distanceTo(target);
    const castDelay = isFireball ? 0.11 : 0.05;
    const flightTime = THREE.MathUtils.clamp(dist / (isFireball ? 12.2 : 16.5), isFireball ? 0.18 : 0.14, 0.58);
    const impactAt = castDelay + flightTime;
    const postTime = isFireball ? 0.86 : 0.54;
    const arcHeight = isFireball ? Math.min(1.6, 0.42 + dist * 0.12) : 0.14;

    const flameOrb = this._acquireVolumeMesh(this.geos.volumeCloudGeo, {
      volumeKind: 0,
      shadowHex: 0x991b1b,
      midHex: 0xf97316,
      rimHex: 0xfde047,
      internalGlowHex: 0xfffbeb,
      internalGlowStrength: 1.15,
      opacity: 0.96,
      displaceAmp: 0.06,
      renderOrder: 6,
    });
    flameOrb.mesh.position.copy(origin);
    flameOrb.mesh.scale.setScalar(isFireball ? 0.24 : 0.14);

    const trailSmokePuffs = [];
    for (let s = 0; s < 3; s++) {
      const puff = this._acquireVolumeMesh(this.geos.volumeCloudGeo, {
        volumeKind: 1,
        shadowHex: 0x120e15,
        midHex: 0x2e252d,
        rimHex: 0x57484e,
        internalGlowHex: 0xff6b18,
        internalGlowStrength: 0.92,
        opacity: 0.86,
        displaceAmp: 0.05,
        renderOrder: 5,
      });
      puff.mesh.visible = false;
      trailSmokePuffs.push(puff);
    }

    const blastFlameCore = this._acquireVolumeMesh(this.geos.volumeCloudGeo, {
      volumeKind: 0,
      shadowHex: 0x991b1b,
      midHex: 0xf97316,
      rimHex: 0xfde047,
      internalGlowHex: 0xfffef0,
      internalGlowStrength: 1.38,
      opacity: 0.97,
      displaceAmp: 0.07,
      renderOrder: 6,
    });
    blastFlameCore.mesh.visible = false;

    const blastFlameTongue = this._acquireVolumeMesh(this.geos.volumeCloudGeo, {
      volumeKind: 0,
      shadowHex: 0x7f1d1d,
      midHex: 0xea580c,
      rimHex: 0xfacc15,
      internalGlowHex: 0xfffbeb,
      internalGlowStrength: 1.25,
      opacity: 0.92,
      displaceAmp: 0.08,
      renderOrder: 6,
    });
    blastFlameTongue.mesh.visible = false;

    const smokeCount = isFireball ? 8 : 4;
    const smokeClouds = [];
    for (let i = 0; i < smokeCount; i++) {
      const ang = (i / smokeCount) * Math.PI * 2 + (i % 2) * 0.28;
      const isCrown = i < 2;
      const cloud = this._acquireVolumeMesh(this.geos.volumeCloudGeo, {
        volumeKind: 1,
        shadowHex: i % 2 === 0 ? 0x100c13 : 0x1a141c,
        midHex: i % 2 === 0 ? 0x2c232b : 0x3b2f35,
        rimHex: 0x625257,
        internalGlowHex: 0xff6b18,
        internalGlowStrength: isCrown ? 1.32 : 1.05,
        opacity: 0.92,
        displaceAmp: 0.05,
        renderOrder: 5,
      });
      cloud.mesh.visible = false;
      smokeClouds.push({
        slot: cloud,
        ang,
        isCrown,
        radialMul: isCrown ? 0.26 + i * 0.24 : 0.72 + (i % 3) * 0.22,
        riseMul: isCrown ? 1.12 + i * 0.24 : 0.42 + (i % 3) * 0.22,
        baseSize: isCrown ? (isFireball ? 0.48 : 0.30) : (isFireball ? 0.36 : 0.24),
        rotY: i * 1.15,
      });
    }

    const scorchRing = this._acquireSigilMesh(this.geos.polarDiscXZ, {
      sigilKind: 5,
      tierMode: 0,
      spinSpeed: 0.10,
      primaryHex: 0xea580c,
      secondaryHex: 0xfacc15,
      coreHex: 0xfffbeb,
      inkHex: 0x120705,
      opacity: 0.96,
      hdrBoost: 1.32,
      renderOrder: 3,
    });
    scorchRing.mesh.position.set(target.x, targetFloorY + 0.04, target.z);
    scorchRing.mesh.visible = false;

    const lightSlot = this._acquireLight(0xff6b18, isFireball ? 24 : 14, isFireball ? 13.8 : 10.6, 2.0);
    lightSlot.light.position.copy(origin);

    const prevPos = origin.clone();
    const whiteGold = [0xfffce8, 0xfef08a, 0xfbbf24];
    const blazeCols = [0xf97316, 0xea580c, 0xdc2626];

    this._activeEffects.push({
      age: 0,
      duration: impactAt + postTime,
      trailAcc: 0,
      impacted: false,
      emberAcc: 0,
      update: (dt, fx) => {
        const flicker = 1.0 + 0.16 * Math.sin(fx.age * 52.0);

        if (fx.age < castDelay) {
          const ct = THREE.MathUtils.clamp(fx.age / Math.max(0.01, castDelay), 0, 1);
          const sc = (isFireball ? 0.34 : 0.20) * easeOutBack(ct, 1.2);
          flameOrb.mesh.position.copy(origin);
          flameOrb.mesh.scale.setScalar(sc);
          flameOrb.uniforms.uTime.value = fx.age;
          flameOrb.uniforms.uProgress.value = 0.0;
          lightSlot.light.position.copy(origin);
          lightSlot.light.intensity = (isFireball ? 18 : 10) * ct;
          prevPos.copy(origin);
        } else if (fx.age < impactAt) {
          const t = THREE.MathUtils.clamp((fx.age - castDelay) / flightTime, 0, 1);
          _v0.lerpVectors(origin, target, t);
          _v0.y += Math.sin(t * Math.PI) * arcHeight;

          flameOrb.mesh.position.copy(_v0);
          flameOrb.mesh.rotation.y += dt * 5.2;
          flameOrb.mesh.scale.setScalar((isFireball ? 0.40 : 0.24) * (0.94 + 0.12 * Math.sin(fx.age * 42)));
          flameOrb.uniforms.uTime.value = fx.age;
          flameOrb.uniforms.uProgress.value = t * 0.25;

          for (let s = 0; s < trailSmokePuffs.length; s++) {
            const lag = Math.max(0.0, t - (s + 1) * 0.16);
            if (lag <= 0.01) continue;
            const puff = trailSmokePuffs[s];
            puff.mesh.visible = true;
            _v1.lerpVectors(origin, target, lag);
            _v1.y += Math.sin(lag * Math.PI) * arcHeight + (s + 1) * 0.08;
            puff.mesh.position.copy(_v1);
            puff.mesh.rotation.y = s * 1.1 + fx.age * 1.4;
            const pSc = (isFireball ? 0.24 : 0.15) * (1.0 + s * 0.22);
            puff.mesh.scale.setScalar(pSc);
            puff.uniforms.uTime.value = fx.age + s * 0.3;
            puff.uniforms.uProgress.value = s * 0.22;
            puff.uniforms.uInternalGlowStrength.value = Math.max(0.25, 0.95 - s * 0.28);
            puff.uniforms.uOpacity.value = 0.84 * (1 - s * 0.18);
          }

          lightSlot.light.position.copy(_v0);
          lightSlot.light.intensity = (isFireball ? 24 : 14) * flicker;

          fx.trailAcc += dt;
          if (fx.trailAcc >= 0.014) {
            fx.trailAcc = 0;
            _v1.subVectors(prevPos, _v0).normalize().multiplyScalar(1.9);
            _v1.y += 0.65;
            this.fineParticles.emit(_v0, _v1, whiteGold[Math.floor(Math.random() * 3)], {
              scale: isFireball ? 1.15 : 0.85,
              life: 0.24,
              gravity: 0.6,
              hdrBoost: 1.55,
              endColorHex: 0xff4800,
            });
            this.voxelBlocks.emit(_v0, _v1, blazeCols[Math.floor(Math.random() * 3)], {
              scale: isFireball ? 0.34 : 0.24,
              life: 0.32,
              gravity: -3.5,
              hdrBoost: 1.45,
            });
          }
          prevPos.copy(_v0);
        } else {
          if (!fx.impacted) {
            fx.impacted = true;
            flameOrb.mesh.visible = false;
            for (const p of trailSmokePuffs) p.mesh.visible = false;
            blastFlameCore.mesh.visible = true;
            blastFlameTongue.mesh.visible = isFireball;
            blastFlameCore.mesh.position.set(target.x, targetFloorY + 0.62, target.z);
            blastFlameTongue.mesh.position.set(target.x - 0.14, targetFloorY + 1.12, target.z + 0.10);
            scorchRing.mesh.visible = true;
            for (const sc of smokeClouds) sc.slot.mesh.visible = true;

            this.spawnShockRing({ x: target.x, y: targetFloorY, z: target.z }, isFireball ? 2.85 : 1.65, 0xff6b18, 0.42, false);
            this.spawnElementalParticleSwarm('fire', target, {
              vfxTier,
              floorY: targetFloorY,
              radius: isFireball ? 1.38 : 0.82,
            });

            this.voxelBlocks.emitBurst(target, isFireball ? 36 : 16, [...whiteGold, ...blazeCols], {
              speedMin: 2.8,
              speedMax: 8.8,
              upwardBias: 4.4,
              gravity: -14.5,
              scale: 0.42,
              life: 0.88,
              hdrBoost: 1.68,
              floorY: targetFloorY + 0.04,
              bounce: 0.56,
            });
            this.fineParticles.emitBurst(target, isFireball ? 64 : 28, [...whiteGold, ...blazeCols], {
              speedMin: 2.6,
              speedMax: 9.4,
              upwardBias: 4.8,
              gravity: -13.0,
              drag: 1.0,
              scale: 1.25,
              life: 0.92,
              hdrBoost: 1.68,
              endColorHex: 0xdc2626,
              floorY: targetFloorY + 0.03,
              bounce: 0.52,
            });

            this.spawnGroundResidueDecal(
              'fire_cinder',
              { x: target.x, y: targetFloorY, z: target.z },
              {
                duration: options.decalDurationSec ?? 3.0,
                radiusScale: isFireball ? 1.65 : 1.15,
              }
            );

            lightSlot.light.position.set(target.x, target.y + 0.85, target.z);
            lightSlot.light.intensity = isFireball ? 44 : 24;
            this._triggerTrauma(isFireball ? 0.68 : 0.24, { tint: 0xff7418, punchFov: isFireball ? -1.4 : 0 });
            fireImpactOnce();
          }

          const postT = THREE.MathUtils.clamp((fx.age - impactAt) / postTime, 0, 1);

          const coreT = THREE.MathUtils.clamp(postT / 0.46, 0, 1);
          const coreScale = (isFireball ? 0.46 : 0.28) + easeOutCubic(coreT) * (isFireball ? 0.62 : 0.36);
          blastFlameCore.mesh.visible = coreT < 0.98;
          blastFlameCore.mesh.position.set(target.x, targetFloorY + 0.56 + coreT * 0.38, target.z);
          blastFlameCore.mesh.rotation.y = fx.age * 2.2;
          blastFlameCore.mesh.scale.set(coreScale * 1.10, coreScale * 0.98, coreScale * 1.10);
          blastFlameCore.uniforms.uTime.value = fx.age;
          blastFlameCore.uniforms.uProgress.value = coreT;
          blastFlameCore.uniforms.uOpacity.value = 0.97 * (1 - coreT * coreT);

          if (isFireball) {
            blastFlameTongue.mesh.visible = coreT < 0.94;
            blastFlameTongue.mesh.position.set(target.x - 0.14, targetFloorY + 0.96 + coreT * 0.58, target.z + 0.08);
            blastFlameTongue.mesh.rotation.y = -fx.age * 2.8;
            blastFlameTongue.mesh.scale.set(coreScale * 0.66, coreScale * 0.92, coreScale * 0.66);
            blastFlameTongue.uniforms.uTime.value = fx.age + 0.25;
            blastFlameTongue.uniforms.uProgress.value = coreT;
            blastFlameTongue.uniforms.uOpacity.value = 0.90 * (1 - coreT * coreT);
          }

          const heatDecay = Math.max(0.24, 1.0 - postT * 0.95);
          for (let i = 0; i < smokeClouds.length; i++) {
            const sc = smokeClouds[i];
            const spread = (isFireball ? 1.08 : 0.66) * sc.radialMul * easeOutCubic(Math.min(1, postT * 1.5));
            const rise = (isFireball ? 1.24 : 0.80) * sc.riseMul * easeOutCubic(postT);
            sc.slot.mesh.position.set(
              target.x + Math.cos(sc.ang + postT * 0.35) * spread,
              targetFloorY + 0.28 + rise,
              target.z + Math.sin(sc.ang + postT * 0.35) * spread
            );
            sc.slot.mesh.rotation.set(0.12 * (i % 3), sc.rotY + postT * 0.7, 0.08 * ((i + 1) % 2));
            const sz = sc.baseSize * (0.76 + easeOutCubic(postT) * 0.56);
            sc.slot.mesh.scale.set(sz * 1.08, sz * 0.88, sz * 1.08);
            sc.slot.uniforms.uTime.value = fx.age + i * 0.37;
            sc.slot.uniforms.uProgress.value = postT * 0.86;
            sc.slot.uniforms.uInternalGlowStrength.value = (sc.isCrown ? 1.32 : 1.02) * heatDecay;
            sc.slot.uniforms.uOpacity.value = (postT > 0.45 ? 0.74 : 0.92) * (1 - Math.pow(postT, 1.9));
          }

          scorchRing.mesh.scale.setScalar((isFireball ? 1.72 : 1.08) * (0.76 + 0.26 * easeOutCubic(Math.min(1, postT * 2.5))));
          scorchRing.uniforms.uTime.value = fx.age;
          scorchRing.uniforms.uProgress.value = postT * 0.68;
          scorchRing.uniforms.uOpacity.value = 0.96 * (1 - Math.pow(postT, 2.8));

          fx.emberAcc += dt;
          if (fx.emberAcc >= 0.022 && postT > 0.18 && postT < 0.96) {
            fx.emberAcc = 0;
            const eAng = Math.random() * Math.PI * 2;
            const eRad = 0.16 + Math.random() * (isFireball ? 1.35 : 0.68);
            _v1.set(target.x + Math.cos(eAng) * eRad, targetFloorY + 0.08, target.z + Math.sin(eAng) * eRad);
            _v2.set((Math.random() - 0.5) * 0.8, 1.7 + Math.random() * 1.8, (Math.random() - 0.5) * 0.8);
            this.fineParticles.emit(_v1, _v2, Math.random() < 0.5 ? 0xf97316 : 0xfde047, {
              scale: 1.12,
              gravity: 0.75,
              life: 0.54,
              hdrBoost: 1.65,
            });
            if (isFireball) {
              const aAng = eAng + 1.9;
              _v1.set(target.x + Math.cos(aAng) * eRad * 1.1, targetFloorY + 0.24, target.z + Math.sin(aAng) * eRad * 1.1);
              _v2.set((Math.random() - 0.5) * 0.6, 1.2 + Math.random() * 1.1, (Math.random() - 0.5) * 0.6);
              this.voxelBlocks.emit(_v1, _v2, Math.random() < 0.5 ? 0x1a151c : 0x332a30, {
                scale: 0.34,
                gravity: 0.60,
                life: 0.64,
                hdrBoost: 0.86,
              });
            }
          }

          const peakLight = isFireball ? 44 : 22;
          lightSlot.light.intensity = Math.max(0, peakLight * (1 - postT) * (1 - postT) * flicker);
        }
      },
      cleanup: () => {
        fireImpactOnce();
        this._releaseVolumeMesh(flameOrb);
        for (const p of trailSmokePuffs) this._releaseVolumeMesh(p);
        this._releaseVolumeMesh(blastFlameCore);
        this._releaseVolumeMesh(blastFlameTongue);
        for (const sc of smokeClouds) this._releaseVolumeMesh(sc.slot);
        this._releaseSigilMesh(scorchRing);
        this._releaseLight(lightSlot);
      },
    });
  }

  /* --------------------------------------------------------------------------
   * Spell Family B: True 3D Forked Polyline Lightning
   * (chain_lightning / lightning_bolt / call_lightning)
   * ------------------------------------------------------------------------ */
  _spawnLightningFamily(subKind, origin, target, fireImpactOnce, options = {}) {
    const elecCols = [0xffffff, 0xe0f2fe, 0x22d3ee, 0xa78bfa];
    const isCall = subKind === 'call_lightning';
    const isChain = subKind === 'chain_lightning';
    const floorY = target.y - 0.85;

    const skyOrigin = isCall
      ? new THREE.Vector3(target.x + 0.35, target.y + 6.5, target.z - 0.25)
      : origin.clone();

    this.spawnOverlordMagicCircleStack(
      this._resolveCasterFloor(origin, options),
      'lightning',
      1.15,
      0.44,
      { sigilKind: 7, cylinderHeight: 1.10, lightIntensity: 14 }
    );

    const segments = [{ a: skyOrigin, b: target.clone(), activateAt: 0.0, width: isCall ? 0.86 : 0.72 }];
    if (isChain) {
      const customChain = Array.isArray(options.chainTargets) ? options.chainTargets : null;
      let prevNode = target.clone();
      const jumpCount = customChain && customChain.length > 0 ? Math.min(3, customChain.length) : 2;
      for (let j = 0; j < jumpCount; j++) {
        const nextNode = customChain
          ? toVec3Clone(customChain[j], target.y)
          : new THREE.Vector3(
              target.x + (j === 0 ? 0.85 : -0.75),
              target.y + (j === 0 ? 0.12 : -0.58),
              target.z + (j === 0 ? -0.95 : 0.92)
            );
        segments.push({ a: prevNode.clone(), b: nextNode, activateAt: 0.06 * (j + 1), width: 0.54, impacted: false });
        prevNode = nextNode;
      }
    }
    const midMain = skyOrigin.clone().lerp(target, 0.48);
    segments.push({
      a: midMain.clone(),
      b: new THREE.Vector3(target.x - 0.42, floorY + 0.08, target.z + 0.72),
      activateAt: 0.03,
      width: 0.42,
      isFork: true,
    });
    segments.push({
      a: skyOrigin.clone().lerp(target, 0.68),
      b: new THREE.Vector3(target.x + 0.36, floorY + 0.08, target.z - 0.68),
      activateAt: 0.05,
      width: 0.38,
      isFork: true,
    });

    const boltRibbons = segments.map((seg, idx) => {
      const ribbon = this._acquireBeamMesh(this.geos.beamCrossRibbonGeo, {
        variant: 1,
        coreHex: 0xffffff,
        midHex: idx % 2 === 0 ? 0x22d3ee : 0xa78bfa,
        outerHex: 0x4c1d95,
        opacity: 0.96,
        hdrBoost: 1.55,
        renderOrder: 6,
      });
      const len = Math.max(0.3, seg.a.distanceTo(seg.b));
      ribbon.mesh.position.copy(seg.a);
      ribbon.mesh.lookAt(seg.b);
      ribbon.mesh.scale.set(seg.width, seg.width, len);
      ribbon.mesh.visible = false;
      return { seg, ribbon, len };
    });

    const targetCorona = this._acquireSigilMesh(this.geos.polarDiscXZ, {
      sigilKind: 7,
      tierMode: 0,
      spinSpeed: 3.6,
      primaryHex: 0x22d3ee,
      secondaryHex: 0xa78bfa,
      coreHex: 0xffffff,
      inkHex: 0x071226,
      opacity: 0.94,
      hdrBoost: 1.38,
      renderOrder: 3,
    });
    targetCorona.mesh.position.set(target.x, floorY + 0.05, target.z);
    targetCorona.mesh.visible = false;

    const lightSlot = this._acquireLight(0x38bdf8, isCall ? 34 : 26, 12.8, 2.0);
    lightSlot.light.position.set(target.x, target.y + 1.1, target.z);

    const duration = isChain ? 0.62 : 0.48;
    this._activeEffects.push({
      age: 0,
      duration,
      impacted: false,
      update: (_dt, fx) => {
        if (!fx.impacted && fx.age >= 0.04) {
          fx.impacted = true;
          targetCorona.mesh.visible = true;
          this.spawnHitspark(target, { primaryHex: 0xffffff, secondaryHex: 0x22d3ee, scale: 0.72, debrisCount: 16 });
          this.spawnElementalParticleSwarm('lightning', target, {
            vfxTier: resolveVfxTier(options, 3),
            floorY,
          });
          this.voxelBlocks.emitBurst(target, 18, elecCols, {
            speedMin: 3.0,
            speedMax: 8.2,
            upwardBias: 2.8,
            gravity: -14.0,
            scale: 0.34,
            life: 0.46,
            hdrBoost: 1.65,
            floorY,
            bounce: 0.62,
          });
          this.fineParticles.emitBurst(target, isCall ? 44 : 32, elecCols, {
            speedMin: 2.8,
            speedMax: 8.6,
            upwardBias: 3.0,
            gravity: -13.5,
            scale: 1.15,
            life: 0.44,
            hdrBoost: 1.65,
            floorY,
            bounce: 0.55,
          });
          this.spawnGroundResidueDecal(
            'storm_lightning',
            { x: target.x, y: floorY, z: target.z },
            { duration: options.decalDurationSec ?? 3.0, radiusScale: isCall ? 1.68 : 1.40 }
          );
          this._triggerTrauma(isCall ? 0.54 : 0.36, { tint: 0x38bdf8 });
          fireImpactOnce();
        }

        const t = THREE.MathUtils.clamp(fx.age / duration, 0, 1);
        const globalFade = 1 - Math.pow(t, 1.75);
        const flicker = 0.72 + 0.28 * Math.sin(fx.age * 88.0);

        for (let i = 0; i < boltRibbons.length; i++) {
          const br = boltRibbons[i];
          if (fx.age < br.seg.activateAt) continue;
          br.ribbon.mesh.visible = true;
          br.ribbon.uniforms.uTime.value = fx.age + i * 0.43;
          br.ribbon.uniforms.uProgress.value = t;
          br.ribbon.uniforms.uOpacity.value = 0.96 * globalFade * flicker;
        }

        if (targetCorona.mesh.visible) {
          targetCorona.mesh.scale.setScalar(0.85 + easeOutCubic(Math.min(1, t * 2.2)) * 0.92);
          targetCorona.uniforms.uTime.value = fx.age;
          targetCorona.uniforms.uProgress.value = t;
          targetCorona.uniforms.uOpacity.value = 0.92 * globalFade;
        }

        lightSlot.light.intensity = (isCall ? 34 : 26) * globalFade * flicker;
      },
      cleanup: () => {
        fireImpactOnce();
        for (const br of boltRibbons) this._releaseBeamMesh(br.ribbon);
        this._releaseSigilMesh(targetCorona);
        this._releaseLight(lightSlot);
      },
    });
  }

  /* --------------------------------------------------------------------------
   * Spell Family C: Sequentially Erupting 3D Hexagonal Crystal Ice Spikes
   * (cone_of_cold / ice_storm / ray_of_frost)
   * ------------------------------------------------------------------------ */
  _spawnFrostFamily(subKind, origin, target, fireImpactOnce, options = {}) {
    const iceCols = [0xf0f9ff, 0xbae6fd, 0x38bdf8, 0x0284c7];
    const isCone = subKind === 'cone_of_cold';
    const isStorm = subKind === 'ice_storm';
    const isRay = subKind === 'ray_of_frost';
    const floorY = target.y - 0.88;

    const vfxTier = resolveVfxTier(options, isRay ? 2 : 3);
    this.spawnOverlordMagicCircleStack(
      this._resolveCasterFloor(origin, options),
      'frost',
      1.18,
      0.58,
      { vfxTier, sigilKind: 3, cylinderHeight: 1.15, lightIntensity: 14 }
    );

    const targetSnowSeal = this._acquireSigilMesh(this.geos.polarDiscXZ, {
      sigilKind: 3,
      tierMode: 0,
      spinSpeed: -0.75,
      primaryHex: 0x0ea5e9,
      secondaryHex: 0xbae6fd,
      coreHex: 0xf0f9ff,
      inkHex: 0x06192c,
      opacity: 0.92,
      hdrBoost: 1.24,
      renderOrder: 3,
    });
    targetSnowSeal.mesh.position.set(target.x, floorY + 0.04, target.z);

    const dir = _v0.subVectors(target, origin);
    dir.y = 0;
    const horizDist = Math.max(0.8, dir.length());
    const fwdYaw = dir.lengthSq() > 1e-6 ? Math.atan2(dir.x, dir.z) : 0;

    let rayBeam = null;
    if (isRay) {
      const bLen = Math.max(0.4, origin.distanceTo(target));
      rayBeam = this._acquireBeamMesh(this.geos.beamCrossRibbonGeo, {
        variant: 0,
        coreHex: 0xf0f9ff,
        midHex: 0x38bdf8,
        outerHex: 0x0c4a6e,
        opacity: 0.92,
        hdrBoost: 1.35,
        renderOrder: 5,
      });
      rayBeam.mesh.position.copy(origin);
      rayBeam.mesh.lookAt(target);
      rayBeam.mesh.scale.set(0.36, 0.36, bLen);
    }

    const spikes = [];
    const spikeCount = isCone ? 11 : isStorm ? 12 : 7;
    for (let i = 0; i < spikeCount; i++) {
      let sx;
      let sz;
      let delay;
      let tiltX = 0.22;
      let tiltZ = 0;
      let yaw = fwdYaw;
      let maxH;

      if (isCone) {
        const rowFrac = (i + 1) / spikeCount;
        const r = 0.65 + rowFrac * Math.min(3.4, horizDist + 0.7);
        const spreadAng = ((i % 3) - 1) * 0.34;
        const ang = fwdYaw + spreadAng;
        sx = origin.x + Math.sin(ang) * r;
        sz = origin.z + Math.cos(ang) * r;
        delay = rowFrac * 0.16;
        yaw = ang;
        tiltX = 0.30;
        maxH = 0.95 + rowFrac * 0.85;
      } else if (isStorm) {
        const ring = i < 5 ? 0 : 1;
        const ringIdx = ring === 0 ? i : i - 5;
        const ringTotal = ring === 0 ? 5 : spikeCount - 5;
        const ang = (ringIdx / ringTotal) * Math.PI * 2 + ring * 0.45;
        const rad = ring === 0 ? 0.62 : 1.32;
        sx = target.x + Math.cos(ang) * rad;
        sz = target.z + Math.sin(ang) * rad;
        delay = 0.05 + ring * 0.08 + ringIdx * 0.014;
        yaw = ang;
        tiltX = ring === 0 ? 0.22 : 0.34;
        maxH = ring === 0 ? 1.48 : 1.12;
      } else {
        const pathFrac = (i + 1) / spikeCount;
        const lateral = (i % 2 === 0 ? 1 : -1) * 0.22 * (1 - pathFrac * 0.4);
        sx = THREE.MathUtils.lerp(origin.x, target.x, pathFrac) + Math.cos(fwdYaw) * lateral;
        sz = THREE.MathUtils.lerp(origin.z, target.z, pathFrac) - Math.sin(fwdYaw) * lateral;
        delay = pathFrac * 0.14;
        yaw = fwdYaw + lateral;
        tiltX = 0.24;
        maxH = 0.88 + pathFrac * 0.68;
      }

      const slot = this._acquireVolumeMesh(this.geos.crystalSpireGeo, {
        volumeKind: 5,
        shadowHex: 0x0b3d70,
        midHex: 0x38bdf8,
        rimHex: 0xf0f9ff,
        internalGlowHex: 0x0ea5e9,
        internalGlowStrength: 0.45,
        opacity: 0.96,
        depthWrite: true,
        renderOrder: 5,
      });
      slot.mesh.position.set(sx, floorY, sz);
      _e0.set(tiltX, yaw, tiltZ, 'YXZ');
      slot.mesh.quaternion.setFromEuler(_e0);
      slot.mesh.scale.set(0.01, 0.01, 0.01);
      slot.mesh.visible = false;

      spikes.push({
        slot,
        sx,
        sz,
        delay,
        erupted: false,
        maxH,
        width: 0.92 + (i % 3) * 0.22,
      });
    }

    const frostMists = [];
    for (let m = 0; m < 4; m++) {
      const ang = (m / 4) * Math.PI * 2 + 0.3;
      const mist = this._acquireVolumeMesh(this.geos.volumeCloudGeo, {
        volumeKind: 3,
        shadowHex: 0x1e4068,
        midHex: 0x7dd3fc,
        rimHex: 0xe0f2fe,
        internalGlowHex: 0x38bdf8,
        internalGlowStrength: 0.25,
        opacity: 0.46,
        displaceAmp: 0.10,
        renderOrder: 4,
      });
      frostMists.push({ slot: mist, ang });
    }

    const lightSlot = this._acquireLight(0x38bdf8, isStorm ? 24 : 18, 12.2, 2.0);
    lightSlot.light.position.set(target.x, target.y + 0.9, target.z);

    const duration = isCone ? 0.78 : isStorm ? 0.84 : 0.60;
    const impactTime = isRay ? 0.10 : 0.16;

    this._activeEffects.push({
      age: 0,
      duration,
      hailAcc: 0,
      impacted: false,
      update: (dt, fx) => {
        const t = THREE.MathUtils.clamp(fx.age / duration, 0, 1);

        if (isStorm && fx.age < 0.44) {
          fx.hailAcc += dt;
          if (fx.hailAcc >= 0.022) {
            fx.hailAcc = 0;
            for (let h = 0; h < 2; h++) {
              const ang = Math.random() * Math.PI * 2;
              const rad = Math.random() * 1.8;
              _v1.set(target.x + Math.cos(ang) * rad, target.y + 3.8, target.z + Math.sin(ang) * rad);
              _v2.set(-0.4, -14.5, 0.3);
              this.shardParticles.emit(_v1, _v2, iceCols[h % iceCols.length], {
                scale: 0.95,
                gravity: -8.0,
                life: 0.34,
                hdrBoost: 1.35,
                floorY: floorY + 0.04,
                bounce: 0.35,
              });
            }
          }
        }

        if (rayBeam) {
          rayBeam.uniforms.uTime.value = fx.age;
          rayBeam.uniforms.uProgress.value = THREE.MathUtils.clamp(fx.age / 0.38, 0, 1);
          rayBeam.uniforms.uOpacity.value = 0.92 * Math.max(0, 1 - fx.age / 0.38);
        }

        const sealPop = easeOutCubic(Math.min(1, t * 3.2));
        targetSnowSeal.mesh.scale.setScalar((isStorm ? 1.82 : 1.48) * sealPop);
        targetSnowSeal.uniforms.uTime.value = fx.age;
        targetSnowSeal.uniforms.uProgress.value = t;
        targetSnowSeal.uniforms.uOpacity.value = 0.90 * (1 - Math.pow(t, 2.2));

        for (let i = 0; i < spikes.length; i++) {
          const sp = spikes[i];
          if (fx.age < sp.delay) continue;
          if (!sp.erupted) {
            sp.erupted = true;
            sp.slot.mesh.visible = true;
            _v1.set(sp.sx, floorY + 0.16, sp.sz);
            this.fineParticles.emitBurst(_v1, 5, iceCols, {
              speedMin: 0.9,
              speedMax: 3.0,
              upwardBias: 1.8,
              gravity: -3.2,
              scale: 1.05,
              life: 0.40,
              hdrBoost: 1.35,
            });
          }

          const localAge = fx.age - sp.delay;
          const growT = THREE.MathUtils.clamp(localAge / 0.14, 0, 1);
          const pop = easeOutBack(growT, 1.32);
          const fadeOut = fx.age > duration - 0.22 ? (duration - fx.age) / 0.22 : 1.0;

          sp.slot.mesh.scale.set(sp.width * pop, sp.maxH * pop, sp.width * pop);
          sp.slot.uniforms.uTime.value = fx.age;
          sp.slot.uniforms.uProgress.value = 1 - fadeOut;
          sp.slot.uniforms.uOpacity.value = 0.96 * Math.max(0, fadeOut);
        }

        for (let m = 0; m < frostMists.length; m++) {
          const fm = frostMists[m];
          const rad = 0.65 + easeOutCubic(t) * 0.95;
          fm.slot.mesh.position.set(
            target.x + Math.cos(fm.ang + fx.age * 1.1) * rad,
            floorY + 0.22 + t * 0.24,
            target.z + Math.sin(fm.ang + fx.age * 1.1) * rad
          );
          const sc = 0.44 + t * 0.36;
          fm.slot.mesh.scale.set(sc * 1.35, sc * 0.52, sc * 1.35);
          fm.slot.uniforms.uTime.value = fx.age + m * 0.4;
          fm.slot.uniforms.uProgress.value = t;
          fm.slot.uniforms.uOpacity.value = 0.46 * (1 - t);
        }

        if (!fx.impacted && fx.age >= impactTime) {
          fx.impacted = true;
          this.spawnElementalParticleSwarm('frost', target, {
            vfxTier,
            floorY,
            radius: isStorm ? 1.48 : 1.08,
          });
          this.voxelBlocks.emitBurst(target, 16, iceCols, {
            speedMin: 2.2,
            speedMax: 6.2,
            upwardBias: 2.8,
            gravity: -12.5,
            scale: 0.38,
            life: 0.62,
            hdrBoost: 1.35,
            floorY: floorY + 0.03,
            bounce: 0.48,
          });
          this.spawnGroundResidueDecal(
            'frost_glacier',
            { x: target.x, y: floorY, z: target.z },
            { duration: options.decalDurationSec ?? 3.5, radiusScale: isStorm ? 1.75 : 1.45 }
          );
          this._triggerTrauma(isRay ? 0.22 : 0.40, { tint: 0x38bdf8 });
          fireImpactOnce();
        }

        lightSlot.light.intensity = (isStorm ? 24 : 18) * (1 - t) * (1 - t);
      },
      cleanup: () => {
        fireImpactOnce();
        this._releaseSigilMesh(targetSnowSeal);
        this._releaseBeamMesh(rayBeam);
        for (const sp of spikes) this._releaseVolumeMesh(sp.slot);
        for (const fm of frostMists) this._releaseVolumeMesh(fm.slot);
        this._releaseLight(lightSlot);
      },
    });
  }

  /* --------------------------------------------------------------------------
   * Spell Family D: Ornate Gilded Cathedral Mandala & Fluted Judgment Light Shaft
   * (sacred_flame / spirit_guardians / divine_smite)
   * ------------------------------------------------------------------------ */
  _spawnHolyFamily(subKind, origin, target, fireImpactOnce, options = {}) {
    const goldCols = [0xfffbeb, 0xfef08a, 0xfbbf24, 0xd97706];
    const isGuardians = subKind === 'spirit_guardians';
    const isSmite = subKind === 'divine_smite';
    const center = isGuardians ? origin : target;
    const floorY = center.y - 0.88;

    this.spawnOverlordMagicCircleStack(
      { x: center.x, y: floorY, z: center.z },
      'holy',
      isGuardians ? 2.15 : 1.56,
      isGuardians ? 0.95 : 0.72,
      { sigilKind: 1, cylinderHeight: 1.55, lightIntensity: 18 }
    );
    if (!isGuardians) {
      this.spawnOverlordMagicCircleStack(
        this._resolveCasterFloor(origin, options),
        'holy',
        1.08,
        0.52,
        { sigilKind: 1, withCylinder: false, withLight: false }
      );
    }

    const pillarH = 5.4;
    const outerPillar = this._acquireVolumeMesh(this.geos.lightShaftConeGeo, {
      volumeKind: 7,
      shadowHex: 0xb45309,
      midHex: 0xf59e0b,
      rimHex: 0xfffbeb,
      internalGlowHex: 0xfde047,
      internalGlowStrength: 0.85,
      opacity: isGuardians ? 0.56 : 0.84,
      renderOrder: 5,
    });
    const innerPillar = this._acquireVolumeMesh(this.geos.lightShaftConeGeo, {
      volumeKind: 7,
      shadowHex: 0xd97706,
      midHex: 0xfde047,
      rimHex: 0xffffff,
      internalGlowHex: 0xfffbeb,
      internalGlowStrength: 0.95,
      opacity: isGuardians ? 0.45 : 0.76,
      renderOrder: 6,
    });
    outerPillar.mesh.position.set(center.x, floorY + pillarH * 0.5, center.z);
    innerPillar.mesh.position.set(center.x, floorY + pillarH * 0.5, center.z);

    const crownHalo = this._acquireSigilMesh(this.geos.polarDiscXZ, {
      sigilKind: 1,
      tierMode: 0,
      spinSpeed: -1.1,
      primaryHex: 0xf59e0b,
      secondaryHex: 0xfef08a,
      coreHex: 0xffffff,
      inkHex: 0x1c1205,
      opacity: 0.82,
      hdrBoost: 1.32,
      renderOrder: 6,
    });
    crownHalo.mesh.position.set(center.x, floorY + 2.65, center.z);

    const orbitSwords = [];
    for (let i = 0; i < 3; i++) {
      const sword = this._acquireMesh(this.geos.sacredSword, 0xfbbf24, 1.38, 0.96, false);
      orbitSwords.push({ sword, phase: (i / 3) * Math.PI * 2 });
    }
    const lightFeathers = [];
    for (let f = 0; f < 6; f++) {
      const feather = this._acquireMesh(
        this.geos.radiantLightFeather,
        f % 2 === 0 ? 0xfef08a : 0xf59e0b,
        1.32,
        0.92,
        false
      );
      lightFeathers.push({ slot: feather, phase: (f / 6) * Math.PI * 2 });
    }

    if (isSmite && this.slashRibbons) {
      const yaw = Math.atan2(target.x - origin.x, target.z - origin.z);
      this.slashRibbons.spawnSlash(origin, 'divine_smite', { yaw, heightOffset: 0.12 });
    }

    const lightSlot = this._acquireLight(0xfbbf24, isSmite ? 32 : 22, 12.6, 2.0);
    lightSlot.light.position.set(center.x, center.y + 1.35, center.z);

    const duration = isGuardians ? 0.95 : 0.72;
    this._activeEffects.push({
      age: 0,
      duration,
      moteAcc: 0,
      impacted: false,
      update: (dt, fx) => {
        const t = THREE.MathUtils.clamp(fx.age / duration, 0, 1);
        const fade = 1 - Math.pow(t, 1.75);
        const pillarRad = (isGuardians ? 0.78 : 0.92) * (0.72 + 0.36 * Math.sin(Math.min(1, t * 1.6) * Math.PI));

        outerPillar.mesh.scale.set(pillarRad, pillarH, pillarRad);
        outerPillar.mesh.rotation.y += dt * 1.1;
        outerPillar.uniforms.uTime.value = fx.age;
        outerPillar.uniforms.uProgress.value = t;
        outerPillar.uniforms.uOpacity.value = (isGuardians ? 0.56 : 0.84) * fade;

        innerPillar.mesh.scale.set(pillarRad * 0.52, pillarH * 1.02, pillarRad * 0.52);
        innerPillar.mesh.rotation.y -= dt * 1.8;
        innerPillar.uniforms.uTime.value = fx.age * 1.25;
        innerPillar.uniforms.uProgress.value = t;
        innerPillar.uniforms.uOpacity.value = (isGuardians ? 0.45 : 0.76) * fade;

        crownHalo.mesh.scale.setScalar((isGuardians ? 1.45 : 1.18) * (0.8 + 0.25 * easeOutCubic(Math.min(1, t * 2.4))));
        crownHalo.uniforms.uTime.value = fx.age;
        crownHalo.uniforms.uProgress.value = t;
        crownHalo.uniforms.uOpacity.value = 0.82 * fade;

        const orbitRadius = isGuardians ? 1.75 : 0.96 + t * 0.52;
        const angularSpeed = isGuardians ? 6.5 : 8.5;
        for (let i = 0; i < orbitSwords.length; i++) {
          const ob = orbitSwords[i];
          const ang = fx.age * angularSpeed + ob.phase;
          const ox = center.x + Math.cos(ang) * orbitRadius;
          const oy = center.y + 0.36 + Math.sin(fx.age * 5.0 + i * 2.0) * 0.16;
          const oz = center.z + Math.sin(ang) * orbitRadius;
          ob.sword.mesh.position.set(ox, oy, oz);
          ob.sword.mesh.rotation.set(0.24, -ang, Math.sin(ang) * 0.18);
          ob.sword.mesh.scale.setScalar(0.95);
          ob.sword.mat.opacity = 0.96 * fade;
        }

        fx.moteAcc += dt;
        if (fx.moteAcc >= 0.024 && t < 0.82) {
          fx.moteAcc = 0;
          const ang = Math.random() * Math.PI * 2;
          const r = Math.random() * orbitRadius;
          _v1.set(center.x + Math.cos(ang) * r, floorY + 0.2 + Math.random() * 1.8, center.z + Math.sin(ang) * r);
          _v2.set(0, 2.2 + Math.random() * 1.4, 0);
          this.fineParticles.emit(_v1, _v2, goldCols[Math.floor(Math.random() * goldCols.length)], {
            scale: 1.2,
            gravity: 1.0,
            life: 0.44,
            hdrBoost: 1.55,
          });
        }

        for (let f = 0; f < lightFeathers.length; f++) {
          const lf = lightFeathers[f];
          const fang = lf.phase + fx.age * 2.4;
          const frad = 0.65 + Math.sin(fx.age * 3.8 + f) * 0.24;
          lf.slot.mesh.position.set(
            center.x + Math.cos(fang) * frad,
            floorY + 2.35 - t * 1.65 + (f % 2) * 0.25,
            center.z + Math.sin(fang) * frad
          );
          lf.slot.mesh.rotation.set(0.35, fang, Math.sin(fx.age * 5.5 + f) * 0.4);
          lf.slot.mat.opacity = 0.92 * fade;
        }

        if (!fx.impacted && fx.age >= (isSmite ? 0.09 : 0.14)) {
          fx.impacted = true;
          this.spawnHitspark(center, { primaryHex: 0xfffbeb, secondaryHex: 0xf59e0b, scale: 0.82, debrisCount: 16 });
          this.spawnElementalParticleSwarm('holy', center, {
            vfxTier: resolveVfxTier(options, 3),
            floorY,
            radius: isGuardians ? 1.65 : 1.25,
          });
          this.spawnGroundResidueDecal(
            'radiant_holy',
            { x: center.x, y: floorY, z: center.z },
            { duration: options.decalDurationSec ?? 3.0, radiusScale: isGuardians ? 1.80 : 1.48 }
          );
          this.fineParticles.emitBurst(center, isSmite ? 38 : 26, goldCols, {
            speedMin: 2.0,
            speedMax: 6.4,
            upwardBias: 3.2,
            gravity: -6.5,
            scale: 1.25,
            life: 0.54,
            hdrBoost: 1.55,
          });
          if (isSmite) {
            this._triggerHitStop(0.055);
            this._triggerTrauma(0.50, { tint: 0xfde047, punchFov: -1.1 });
          } else {
            this._triggerTrauma(0.24, { tint: 0xfef08a });
          }
          fireImpactOnce();
        }

        lightSlot.light.intensity = (isSmite ? 32 : 22) * (1 - t) * (1 - t);
      },
      cleanup: () => {
        fireImpactOnce();
        this._releaseVolumeMesh(outerPillar);
        this._releaseVolumeMesh(innerPillar);
        this._releaseSigilMesh(crownHalo);
        for (const ob of orbitSwords) this._releaseMesh(ob.sword);
        for (const lf of lightFeathers) this._releaseMesh(lf.slot);
        this._releaseLight(lightSlot);
      },
    });
  }

  /* --------------------------------------------------------------------------
   * Spell Family E: Obsidian Shadow Void Rift & Fractured Eclipse Sigil
   * (eldritch_blast / arms_of_hadar / hex / shadow_rift)
   * ------------------------------------------------------------------------ */
  _spawnEldritchVoidFamily(subKind, origin, target, fireImpactOnce, options = {}) {
    const voidCols = [0xf5d0fe, 0xd946ef, 0x9333ea, 0x3b0764];
    const isHadar = subKind === 'arms_of_hadar';
    const isHex = subKind === 'hex';
    const center = isHadar ? (origin.distanceTo(target) > 0.5 ? target : origin) : target;
    const floorY = center.y - 0.85;

    this.spawnOverlordMagicCircleStack(
      this._resolveCasterFloor(origin, options),
      'shadow',
      1.12,
      0.56,
      { sigilKind: 6, cylinderHeight: 1.15, lightIntensity: 12 }
    );
    this.spawnOverlordMagicCircleStack(
      { x: center.x, y: floorY, z: center.z },
      'shadow',
      isHadar ? 1.85 : 1.48,
      0.72,
      { sigilKind: 6, cylinderHeight: 1.25, lightIntensity: 16 }
    );

    const voidRift = this._acquireVolumeMesh(this.geos.volumeCloudGeo, {
      volumeKind: 4,
      shadowHex: 0x04010c,
      midHex: 0x581c87,
      rimHex: 0xe879f9,
      internalGlowHex: 0xd946ef,
      internalGlowStrength: 1.18,
      opacity: 0.98,
      displaceAmp: 0.0,
      renderOrder: 6,
    });
    voidRift.mesh.position.set(center.x, center.y + 0.16, center.z);

    // Tilted swirling dark-violet dimensional accretion disc around the jagged obsidian core
    const accretionDisc = this._acquireSigilMesh(this.geos.polarDiscXZ, {
      sigilKind: 6,
      tierMode: 0,
      spinSpeed: -3.2,
      primaryHex: 0xa855f7,
      secondaryHex: 0xe879f9,
      coreHex: 0x04010c,
      inkHex: 0x030008,
      opacity: 0.94,
      hdrBoost: 1.38,
      renderOrder: 7,
    });
    accretionDisc.mesh.position.set(center.x, center.y + 0.16, center.z);
    accretionDisc.mesh.rotation.set(0.49, 0.24, 0.22);

    const beamLen = Math.max(0.4, origin.distanceTo(center));
    const voidBeamPrimary = this._acquireBeamMesh(this.geos.beamCrossRibbonGeo, {
      variant: 0,
      coreHex: 0xf5d0fe,
      midHex: 0xc026d3,
      outerHex: 0x2e064a,
      opacity: 0.94,
      hdrBoost: 1.42,
      renderOrder: 5,
    });
    voidBeamPrimary.mesh.position.copy(origin);
    voidBeamPrimary.mesh.lookAt(center);
    voidBeamPrimary.mesh.scale.set(0.46, 0.46, beamLen);

    const voidBeamJagged = this._acquireBeamMesh(this.geos.beamCrossRibbonGeo, {
      variant: 1,
      coreHex: 0xf0abfc,
      midHex: 0x9333ea,
      outerHex: 0x1e0436,
      opacity: 0.88,
      hdrBoost: 1.35,
      renderOrder: 5,
    });
    voidBeamJagged.mesh.position.copy(origin);
    voidBeamJagged.mesh.lookAt(center);
    voidBeamJagged.mesh.scale.set(0.62, 0.62, beamLen);

    const boneSpikes = [];
    for (let b = 0; b < 5; b++) {
      const bAng = (b / 5) * Math.PI * 2 + 0.3;
      const bRad = 0.72;
      const bone = this._acquireVolumeMesh(this.geos.crystalSpireGeo, {
        volumeKind: 5,
        shadowHex: 0x090414,
        midHex: 0x3b0764,
        rimHex: 0xc084fc,
        internalGlowHex: 0xd946ef,
        internalGlowStrength: 0.95,
        opacity: 0.96,
        depthWrite: true,
        renderOrder: 5,
      });
      bone.mesh.position.set(center.x + Math.cos(bAng) * bRad, floorY, center.z + Math.sin(bAng) * bRad);
      bone.mesh.rotation.set(0.28, bAng, 0);
      bone.mesh.scale.setScalar(0.01);
      boneSpikes.push({ slot: bone, maxH: 1.15 + (b % 2) * 0.25 });
    }

    const hexHalo = isHex
      ? this._acquireSigilMesh(this.geos.polarDiscXZ, {
          sigilKind: 6,
          tierMode: 0,
          spinSpeed: -2.4,
          primaryHex: 0xd946ef,
          secondaryHex: 0x9333ea,
          coreHex: 0xf5d0fe,
          inkHex: 0x05010c,
          opacity: 0.92,
          hdrBoost: 1.32,
          renderOrder: 6,
        })
      : null;
    if (hexHalo) {
      hexHalo.mesh.position.set(center.x, center.y + 1.25, center.z);
      hexHalo.mesh.scale.setScalar(0.95);
    }

    const lightSlot = this._acquireLight(0xc026d3, 22, 11.4, 2.0);
    lightSlot.light.position.copy(center);

    const duration = isHadar ? 0.74 : 0.62;
    this._activeEffects.push({
      age: 0,
      duration,
      suckAcc: 0,
      impacted: false,
      update: (dt, fx) => {
        const t = THREE.MathUtils.clamp(fx.age / duration, 0, 1);
        const pulse = Math.sin(Math.min(1, t * 1.25) * Math.PI);
        const orbRad = (isHadar ? 0.68 : 0.52) * (0.45 + 0.72 * pulse);

        voidRift.mesh.scale.set(orbRad, orbRad * 1.28, orbRad);
        voidRift.mesh.rotation.y -= dt * 2.2;
        voidRift.uniforms.uTime.value = fx.age;
        voidRift.uniforms.uProgress.value = t;
        voidRift.uniforms.uOpacity.value = 0.98 * (1 - Math.pow(t, 2.4));

        accretionDisc.mesh.scale.setScalar((isHadar ? 1.38 : 1.08) * (0.55 + 0.52 * pulse));
        accretionDisc.uniforms.uTime.value = fx.age;
        accretionDisc.uniforms.uProgress.value = t;
        accretionDisc.uniforms.uOpacity.value = 0.94 * (1 - Math.pow(t, 2.2));

        const beamFade = 1 - Math.pow(t, 1.5);
        voidBeamPrimary.uniforms.uTime.value = fx.age;
        voidBeamPrimary.uniforms.uProgress.value = t;
        voidBeamPrimary.uniforms.uOpacity.value = 0.94 * beamFade;

        voidBeamJagged.uniforms.uTime.value = fx.age * 1.2;
        voidBeamJagged.uniforms.uProgress.value = t;
        voidBeamJagged.uniforms.uOpacity.value = 0.88 * beamFade;

        if (hexHalo) {
          hexHalo.mesh.position.y = THREE.MathUtils.lerp(center.y + 1.25, floorY + 0.14, easeOutCubic(Math.min(1, t * 1.4)));
          hexHalo.uniforms.uTime.value = fx.age;
          hexHalo.uniforms.uProgress.value = t;
          hexHalo.uniforms.uOpacity.value = 0.92 * (1 - t * 0.8);
        }

        fx.suckAcc += dt;
        if (fx.suckAcc >= 0.022 && t < 0.62) {
          fx.suckAcc = 0;
          const ang = Math.random() * Math.PI * 2;
          const r = 1.35;
          _v1.set(center.x + Math.cos(ang) * r, center.y + (Math.random() - 0.5) * 1.1, center.z + Math.sin(ang) * r);
          _v2.subVectors(center, _v1).multiplyScalar(4.0);
          this.fineParticles.emit(_v1, _v2, voidCols[Math.floor(Math.random() * voidCols.length)], {
            scale: 1.15,
            gravity: 0,
            drag: 2.4,
            life: 0.26,
            hdrBoost: 1.50,
          });
        }

        const boneGrow = easeOutBack(THREE.MathUtils.clamp((fx.age - 0.06) / 0.16, 0, 1), 1.3);
        const boneFade = t > 0.72 ? (1 - t) / 0.28 : 1.0;
        for (let b = 0; b < boneSpikes.length; b++) {
          const bs = boneSpikes[b];
          bs.slot.mesh.scale.set(0.88 * boneGrow, bs.maxH * boneGrow, 0.88 * boneGrow);
          bs.slot.uniforms.uTime.value = fx.age;
          bs.slot.uniforms.uProgress.value = 1 - boneFade;
          bs.slot.uniforms.uOpacity.value = 0.96 * boneFade;
        }

        if (!fx.impacted && fx.age >= 0.10) {
          fx.impacted = true;
          this.spawnGroundResidueDecal(
            'shadow_necrotic',
            { x: center.x, y: floorY, z: center.z },
            { duration: options.decalDurationSec ?? 3.0, radiusScale: isHadar ? 1.75 : 1.42 }
          );
          this.fineParticles.emitBurst(center, isHadar ? 36 : 24, voidCols, {
            speedMin: 2.0,
            speedMax: 6.2,
            upwardBias: 2.0,
            gravity: -6.0,
            scale: 1.25,
            life: 0.48,
            hdrBoost: 1.55,
          });
          this._triggerTrauma(isHadar ? 0.36 : 0.26, { tint: 0xc026d3 });
          fireImpactOnce();
        }

        lightSlot.light.intensity = 22 * (1 - t);
      },
      cleanup: () => {
        fireImpactOnce();
        this._releaseVolumeMesh(voidRift);
        this._releaseSigilMesh(accretionDisc);
        this._releaseBeamMesh(voidBeamPrimary);
        this._releaseBeamMesh(voidBeamJagged);
        for (const bs of boneSpikes) this._releaseVolumeMesh(bs.slot);
        this._releaseSigilMesh(hexHalo);
        this._releaseLight(lightSlot);
      },
    });
  }

  /* --------------------------------------------------------------------------
   * Spell Family F: Overlord Tier-Magic Arcane Beam & Magic Missile
   * (arcane_beam / magic_missile / arcane_astral)
   * ------------------------------------------------------------------------ */
  _spawnArcaneBeam(origin, target, fireImpactOnce, options = {}) {
    const starCols = [0xf5d0fe, 0xc084fc, 0x38bdf8, 0xfef08a];
    const casterFloor = this._resolveCasterFloor(origin, options);
    const targetFloor = { x: target.x, y: target.y - 0.88, z: target.z };
    const beamDir = _v4.subVectors(target, origin);
    const dist = Math.max(0.5, beamDir.length());
    const unitDir = beamDir.clone().divideScalar(dist);

    this.spawnOverlordMagicCircleStack(casterFloor, 'arcane', 1.48, 0.72, {
      sigilKind: 0,
      primaryHex: 0x9333ea,
      secondaryHex: 0x38bdf8,
      coreHex: 0xfef08a,
      cylinderHeight: 1.65,
      lightIntensity: 18,
    });

    const aimSigil = this._acquireSigilMesh(this.geos.polarDiscXZ, {
      sigilKind: 0,
      tierMode: 0,
      spinSpeed: 2.4,
      primaryHex: 0xa855f7,
      secondaryHex: 0x38bdf8,
      coreHex: 0xfef08a,
      inkHex: 0x0b0518,
      opacity: 0.94,
      hdrBoost: 1.38,
      renderOrder: 5,
    });
    const aimPos = origin.clone().addScaledVector(unitDir, 0.34);
    aimSigil.mesh.position.copy(aimPos);
    aimSigil.mesh.lookAt(target);
    aimSigil.mesh.rotateX(Math.PI * 0.5);

    const beamLaunch = 0.12;
    const beamMesh = this._acquireBeamMesh(this.geos.beamCrossRibbonGeo, {
      variant: 0,
      coreHex: 0xfffbeb,
      midHex: 0xa855f7,
      outerHex: 0x0284c7,
      opacity: 0.96,
      hdrBoost: 1.48,
      renderOrder: 6,
    });
    beamMesh.mesh.position.copy(aimPos);
    beamMesh.mesh.lookAt(target);
    beamMesh.mesh.visible = false;

    const gateRings = [];
    for (let g = 0; g < 2; g++) {
      const gate = this._acquireSigilMesh(this.geos.polarDiscXZ, {
        sigilKind: 0,
        tierMode: 0,
        spinSpeed: g === 0 ? -3.0 : 3.4,
        primaryHex: g === 0 ? 0x38bdf8 : 0xc084fc,
        secondaryHex: 0xfef08a,
        coreHex: 0xffffff,
        inkHex: 0x0a0416,
        opacity: 0.86,
        hdrBoost: 1.32,
        renderOrder: 5,
      });
      gate.mesh.position.lerpVectors(aimPos, target, 0.34 + g * 0.34);
      gate.mesh.lookAt(target);
      gate.mesh.rotateX(Math.PI * 0.5);
      gate.mesh.visible = false;
      gateRings.push(gate);
    }

    const targetSeal = this._acquireSigilMesh(this.geos.polarDiscXZ, {
      sigilKind: 0,
      tierMode: 0,
      spinSpeed: -1.35,
      primaryHex: 0xa855f7,
      secondaryHex: 0xfef08a,
      coreHex: 0xffffff,
      inkHex: 0x0b0518,
      opacity: 0.94,
      hdrBoost: 1.34,
      renderOrder: 3,
    });
    targetSeal.mesh.position.set(targetFloor.x, targetFloor.y + 0.05, targetFloor.z);
    targetSeal.mesh.visible = false;

    const lightSlot = this._acquireLight(0xa855f7, 26, 12.2, 2.0);
    lightSlot.light.position.copy(aimPos);

    const duration = 0.96;
    this._activeEffects.push({
      age: 0,
      duration,
      impacted: false,
      sparkAcc: 0,
      update: (dt, fx) => {
        const t = THREE.MathUtils.clamp(fx.age / duration, 0, 1);

        const aimPop = fx.age < beamLaunch ? easeOutBack(fx.age / beamLaunch, 1.25) : 1.0;
        const aimFade = fx.age > 0.48 ? Math.max(0, 1 - (fx.age - 0.48) / 0.24) : 1.0;
        aimSigil.mesh.visible = aimFade > 0.02;
        aimSigil.mesh.scale.setScalar(0.86 * aimPop);
        aimSigil.uniforms.uTime.value = fx.age;
        aimSigil.uniforms.uProgress.value = t * 0.85;
        aimSigil.uniforms.uOpacity.value = 0.94 * aimFade;

        if (fx.age >= beamLaunch) {
          const beamT = THREE.MathUtils.clamp((fx.age - beamLaunch) / 0.42, 0, 1);
          const extend = easeOutCubic(Math.min(1, beamT * 4.5));
          const beamFade = beamT > 0.62 ? 1 - (beamT - 0.62) / 0.38 : 1.0;

          beamMesh.mesh.visible = beamT < 0.99;
          const bWidth = (0.62 + 0.16 * Math.sin(fx.age * 38.0)) * (0.55 + 0.45 * beamFade);
          beamMesh.mesh.scale.set(bWidth, bWidth, Math.max(0.2, (dist - 0.28) * extend));
          beamMesh.uniforms.uTime.value = fx.age;
          beamMesh.uniforms.uProgress.value = beamT;
          beamMesh.uniforms.uOpacity.value = 0.96 * beamFade;

          for (let g = 0; g < gateRings.length; g++) {
            const gate = gateRings[g];
            gate.mesh.visible = beamT < 0.96;
            const gScale = (0.58 - g * 0.10) * easeOutBack(Math.min(1, beamT * 3.5), 1.2);
            gate.mesh.scale.setScalar(gScale);
            gate.uniforms.uTime.value = fx.age;
            gate.uniforms.uProgress.value = beamT;
            gate.uniforms.uOpacity.value = 0.86 * beamFade;
          }

          if (!fx.impacted && fx.age >= beamLaunch + 0.08) {
            fx.impacted = true;
            targetSeal.mesh.visible = true;
            this.spawnHitspark(target, { primaryHex: 0xfffbeb, secondaryHex: 0xa855f7, scale: 0.74, debrisCount: 18 });
            this.shardParticles.emitBurst(target, 28, starCols, {
              speedMin: 2.4,
              speedMax: 7.4,
              upwardBias: 2.8,
              gravity: -8.5,
              scale: 0.96,
              life: 0.56,
              hdrBoost: 1.55,
              floorY: targetFloor.y + 0.04,
              bounce: 0.45,
            });
            this.voxelBlocks.emitBurst(target, 18, starCols, {
              speedMin: 2.2,
              speedMax: 6.4,
              upwardBias: 3.2,
              gravity: -11.0,
              scale: 0.34,
              life: 0.62,
              hdrBoost: 1.50,
              floorY: targetFloor.y + 0.04,
              bounce: 0.52,
            });
            this.spawnGroundResidueDecal(
              'arcane_astral',
              targetFloor,
              { duration: options.decalDurationSec ?? 3.0, radiusScale: 1.48 }
            );
            this._triggerTrauma(0.38, { tint: 0xc084fc });
            fireImpactOnce();
          }

          if (targetSeal.mesh.visible) {
            const postT = THREE.MathUtils.clamp((fx.age - (beamLaunch + 0.08)) / (duration - beamLaunch - 0.08), 0, 1);
            const pop = easeOutBack(Math.min(1, postT * 4.5), 1.2);
            targetSeal.mesh.scale.setScalar(1.42 * pop);
            targetSeal.uniforms.uTime.value = fx.age;
            targetSeal.uniforms.uProgress.value = postT * 0.85;
            targetSeal.uniforms.uOpacity.value = 0.92 * (1 - Math.pow(postT, 2.4));

            fx.sparkAcc += dt;
            if (fx.sparkAcc >= 0.032 && postT > 0.25 && postT < 0.95) {
              fx.sparkAcc = 0;
              const ang = Math.random() * Math.PI * 2;
              const rad = Math.random() * 1.15;
              _v1.set(target.x + Math.cos(ang) * rad, targetFloor.y + 0.10, target.z + Math.sin(ang) * rad);
              _v2.set(0, 1.4 + Math.random() * 1.2, 0);
              this.fineParticles.emit(_v1, _v2, starCols[Math.floor(Math.random() * starCols.length)], {
                scale: 1.0,
                gravity: 0.4,
                life: 0.46,
                hdrBoost: 1.50,
              });
            }
          }

          lightSlot.light.position.lerpVectors(aimPos, target, Math.min(1, beamT * 2.5));
          lightSlot.light.intensity = 28 * (1 - t) * (1 - t);
        } else {
          lightSlot.light.intensity = 16 * (fx.age / beamLaunch);
        }
      },
      cleanup: () => {
        fireImpactOnce();
        this._releaseSigilMesh(aimSigil);
        this._releaseBeamMesh(beamMesh);
        for (const gate of gateRings) this._releaseSigilMesh(gate);
        this._releaseSigilMesh(targetSeal);
        this._releaseLight(lightSlot);
      },
    });
  }

  _spawnMagicMissile(origin, target, fireImpactOnce, options = {}) {
    const starCols = [0xf5d0fe, 0xc084fc, 0x38bdf8, 0xfef08a];
    const dartCount = THREE.MathUtils.clamp(options.dartCount ?? 4, 3, 5);

    this.spawnOverlordMagicCircleStack(
      this._resolveCasterFloor(origin, options),
      'arcane',
      1.26,
      0.56,
      { sigilKind: 0, cylinderHeight: 1.35, lightIntensity: 14 }
    );

    _v0.subVectors(target, origin);
    const dist = Math.max(0.6, _v0.length());
    _v1.crossVectors(_v0, _up);
    if (_v1.lengthSq() < 1e-5) _v1.set(1, 0, 0);
    else _v1.normalize();
    const right = _v1.clone();

    const lateralPresets = [-1.45, 1.45, -0.75, 0.85, 0.0];
    const heightPresets = [0.95, 1.05, 1.75, 1.65, 2.05];

    const darts = [];
    for (let i = 0; i < dartCount; i++) {
      const slot = this._acquireVolumeMesh(this.geos.crystalSpireGeo, {
        volumeKind: 5,
        shadowHex: 0x4c1d95,
        midHex: i % 2 === 0 ? 0xc084fc : 0x38bdf8,
        rimHex: 0xfef08a,
        internalGlowHex: 0xe879f9,
        internalGlowStrength: 0.9,
        opacity: 0.96,
        renderOrder: 6,
      });
      slot.mesh.position.copy(origin);
      slot.mesh.scale.set(0.32, 0.56, 0.32);

      const ctrl = new THREE.Vector3()
        .lerpVectors(origin, target, 0.44)
        .addScaledVector(right, lateralPresets[i] * Math.min(1.65, dist * 0.34));
      ctrl.y += heightPresets[i];

      darts.push({
        slot,
        ctrl,
        hitTime: 0.26 + i * 0.055,
        landed: false,
        trailAcc: 0,
        prevPos: origin.clone(),
      });
    }

    const lightSlot = this._acquireLight(0xa855f7, 18, 10.6, 2.0);
    lightSlot.light.position.copy(origin);

    const maxDuration = 0.26 + (dartCount - 1) * 0.055 + 0.28;
    this._activeEffects.push({
      age: 0,
      duration: maxDuration,
      update: (dt, fx) => {
        let activeCount = 0;
        _v3.set(0, 0, 0);

        for (let i = 0; i < darts.length; i++) {
          const d = darts[i];
          if (fx.age < d.hitTime) {
            const t = THREE.MathUtils.clamp(fx.age / d.hitTime, 0, 1);
            quadraticBezierVec3(_v2, origin, d.ctrl, target, t);
            _v4.subVectors(_v2, d.prevPos);
            if (_v4.lengthSq() > 1e-6) {
              _q0.setFromUnitVectors(_up, _v4.normalize());
              d.slot.mesh.quaternion.copy(_q0);
            }
            d.slot.mesh.position.copy(_v2);
            d.slot.uniforms.uTime.value = fx.age;
            d.prevPos.copy(_v2);

            _v3.add(_v2);
            activeCount++;

            d.trailAcc += dt;
            if (d.trailAcc >= 0.014) {
              d.trailAcc = 0;
              _v0.set((Math.random() - 0.5) * 0.5, (Math.random() - 0.5) * 0.5, (Math.random() - 0.5) * 0.5);
              const cHex = starCols[(i + Math.floor(fx.age * 40)) % starCols.length];
              this.fineParticles.emit(_v2, _v0, cHex, {
                scale: 1.05,
                gravity: 0,
                life: 0.22,
                hdrBoost: 1.55,
              });
            }
          } else if (!d.landed) {
            d.landed = true;
            d.slot.mesh.visible = false;
            this.fineParticles.emitBurst(target, 12, starCols, {
              speedMin: 1.5,
              speedMax: 4.6,
              upwardBias: 1.6,
              gravity: -4.0,
              scale: 1.15,
              life: 0.34,
              hdrBoost: 1.55,
            });
            this._triggerTrauma(0.14, { tint: 0xc084fc });
            if (i === 0) {
              this.spawnGroundResidueDecal(
                'arcane_astral',
                { x: target.x, y: target.y - 0.85, z: target.z },
                { duration: options.decalDurationSec ?? 3.0, radiusScale: 1.38 }
              );
              fireImpactOnce();
            }
          }
        }

        if (activeCount > 0) {
          _v3.divideScalar(activeCount);
          lightSlot.light.position.copy(_v3);
        } else {
          fireImpactOnce();
          const post = (fx.age - darts[darts.length - 1].hitTime) / 0.28;
          lightSlot.light.intensity = 18 * Math.max(0, 1 - post);
        }
      },
      cleanup: () => {
        fireImpactOnce();
        for (const d of darts) this._releaseVolumeMesh(d.slot);
        this._releaseLight(lightSlot);
      },
    });
  }

  /* --------------------------------------------------------------------------
   * Spell Family G: Sacred 8-Petal Lotus Mandala, Sylvan Vines & Healing Light
   * (nature_sylvan / healing_word / cure_wounds / mass_healing_word)
   * ------------------------------------------------------------------------ */
  _spawnNatureSylvanFamily(origin, target, fireImpactOnce, options = {}) {
    const petalCols = [0xfda4af, 0xfef08a, 0x6ee7b7, 0x34d399];
    const floorY = target.y - 0.86;

    this.spawnOverlordMagicCircleStack(
      this._resolveCasterFloor(origin, options),
      'nature',
      1.18,
      0.66,
      { sigilKind: 9, cylinderHeight: 1.15, lightIntensity: 12 }
    );
    this.spawnOverlordMagicCircleStack(
      { x: target.x, y: floorY, z: target.z },
      'nature',
      1.42,
      0.78,
      { sigilKind: 9, cylinderHeight: 1.25, lightIntensity: 14 }
    );

    const vines = [];
    for (let v = 0; v < 5; v++) {
      const ang = (v / 5) * Math.PI * 2;
      const vx = v < 2 ? THREE.MathUtils.lerp(origin.x, target.x, (v + 1) / 3) : target.x + Math.cos(ang) * 0.62;
      const vz = v < 2 ? THREE.MathUtils.lerp(origin.z, target.z, (v + 1) / 3) : target.z + Math.sin(ang) * 0.62;
      const vine = this._acquireMesh(
        this.geos.natureCoilingThornVine,
        v % 2 === 0 ? 0x059669 : 0x10b981,
        1.15,
        0.96,
        false
      );
      vine.mesh.position.set(vx, floorY, vz);
      vine.mesh.scale.setScalar(0.01);
      vines.push({ slot: vine, delay: v * 0.04 });
    }

    const petals = [];
    for (let p = 0; p < 8; p++) {
      const petal = this._acquireMesh(
        this.geos.natureFlowerPetal,
        petalCols[p % petalCols.length],
        1.22,
        0.94,
        false
      );
      petals.push({ slot: petal, phase: (p / 8) * Math.PI * 2 });
    }

    const duration = 0.82;
    this._activeEffects.push({
      age: 0,
      duration,
      impacted: false,
      update: (dt, fx) => {
        const t = THREE.MathUtils.clamp(fx.age / duration, 0, 1);

        for (let v = 0; v < vines.length; v++) {
          const vn = vines[v];
          if (fx.age < vn.delay) continue;
          const lt = THREE.MathUtils.clamp((fx.age - vn.delay) / 0.20, 0, 1);
          const grow = easeOutBack(lt, 1.28);
          const fade = t > 0.72 ? (1 - t) / 0.28 : 1.0;
          vn.slot.mesh.scale.set(1.25 * grow, 1.58 * grow, 1.25 * grow);
          vn.slot.mesh.rotation.y += dt * 2.4 * (1 - t);
          vn.slot.mat.opacity = 0.96 * fade;
        }

        for (let p = 0; p < petals.length; p++) {
          const pt = petals[p];
          const pang = pt.phase + fx.age * 3.2;
          const prad = 0.35 + t * 1.15;
          pt.slot.mesh.position.set(
            target.x + Math.cos(pang) * prad,
            floorY + 1.55 - t * 1.15 + Math.sin(fx.age * 7.0 + p) * 0.14,
            target.z + Math.sin(pang) * prad
          );
          pt.slot.mesh.rotation.set(fx.age * 4.2, pang, fx.age * 3.1);
          pt.slot.mat.opacity = 0.94 * (1 - t * t);
        }

        if (!fx.impacted && fx.age >= 0.14) {
          fx.impacted = true;
          this.voxelBlocks.emitBurst(target, 18, petalCols, {
            speedMin: 1.6,
            speedMax: 4.8,
            upwardBias: 2.4,
            gravity: -4.2,
            scale: 0.34,
            life: 0.68,
            hdrBoost: 1.32,
            floorY: floorY + 0.03,
            bounce: 0.28,
          });
          this.spawnGroundResidueDecal(
            'nature_sylvan',
            { x: target.x, y: floorY, z: target.z },
            { duration: options.decalDurationSec ?? 3.0, radiusScale: 1.48 }
          );
          fireImpactOnce();
        }
      },
      cleanup: () => {
        fireImpactOnce();
        for (const vn of vines) this._releaseMesh(vn.slot);
        for (const pt of petals) this._releaseMesh(pt.slot);
      },
    });
  }

  _spawnHealingLotusFamily(subKind, _origin, target, fireImpactOnce, options = {}) {
    const jadeCols = [0xecfdf5, 0xa7f3d0, 0x34d399, 0xfef08a];
    const isMass = subKind === 'mass_healing_word';
    const isCure = subKind === 'cure_wounds';
    const floorY = target.y - 0.86;
    const baseRadius = isMass ? 2.45 : isCure ? 1.55 : 1.45;

    this.spawnOverlordMagicCircleStack(
      { x: target.x, y: floorY, z: target.z },
      'heal',
      baseRadius,
      isMass ? 0.94 : 0.82,
      { sigilKind: 9, cylinderHeight: 1.65, lightIntensity: 18 }
    );

    const healShaft = this._acquireVolumeMesh(this.geos.lightShaftConeGeo, {
      volumeKind: 7,
      shadowHex: 0x059669,
      midHex: 0x34d399,
      rimHex: 0xfef08a,
      internalGlowHex: 0xecfdf5,
      internalGlowStrength: 0.85,
      opacity: 0.68,
      renderOrder: 5,
    });
    const shaftH = 3.2;
    healShaft.mesh.position.set(target.x, floorY + shaftH * 0.5, target.z);

    const petals = [];
    for (let p = 0; p < 6; p++) {
      const pt = this._acquireMesh(
        this.geos.natureFlowerPetal,
        p % 2 === 0 ? 0xfef08a : 0x6ee7b7,
        1.25,
        0.92,
        false
      );
      petals.push({ slot: pt, phase: (p / 6) * Math.PI * 2 });
    }

    const duration = isMass ? 0.94 : 0.82;
    this._activeEffects.push({
      age: 0,
      duration,
      featherAcc: 0,
      impacted: false,
      update: (dt, fx) => {
        const t = THREE.MathUtils.clamp(fx.age / duration, 0, 1);
        const bloom = t < 0.28 ? easeOutBack(t / 0.28, 1.24) : 1.0;
        const fade = t > 0.68 ? 1 - (t - 0.68) / 0.32 : 1.0;

        const rShaft = baseRadius * 0.58 * bloom;
        healShaft.mesh.scale.set(rShaft, shaftH, rShaft);
        healShaft.mesh.rotation.y += dt * 1.4;
        healShaft.uniforms.uTime.value = fx.age;
        healShaft.uniforms.uProgress.value = t;
        healShaft.uniforms.uOpacity.value = 0.68 * fade;

        for (let p = 0; p < petals.length; p++) {
          const pt = petals[p];
          const pang = pt.phase + fx.age * 3.4;
          const prad = baseRadius * (0.48 + Math.sin(t * Math.PI) * 0.24);
          pt.slot.mesh.position.set(
            target.x + Math.cos(pang) * prad,
            floorY + 0.25 + t * 1.85,
            target.z + Math.sin(pang) * prad
          );
          pt.slot.mesh.rotation.set(fx.age * 3.2, pang, fx.age * 2.4);
          pt.slot.mat.opacity = 0.92 * fade;
        }

        fx.featherAcc += dt;
        if (fx.featherAcc >= 0.020 && t < 0.84) {
          fx.featherAcc = 0;
          for (let s = 0; s < 2; s++) {
            const ang = t * Math.PI * 5.2 + s * Math.PI;
            const r = baseRadius * 0.56 * (1 - t * 0.22);
            _v1.set(target.x + Math.cos(ang) * r, floorY + 0.15 + t * 2.0, target.z + Math.sin(ang) * r);
            _v2.set(-Math.sin(ang) * 0.7, 1.8 + Math.random() * 1.0, Math.cos(ang) * 0.7);
            this.fineParticles.emit(_v1, _v2, jadeCols[(s + Math.floor(t * 14)) % jadeCols.length], {
              scale: 1.25,
              gravity: 0.85,
              drag: 1.2,
              life: 0.46,
              hdrBoost: 1.50,
            });
          }
        }

        if (!fx.impacted && fx.age >= 0.14) {
          fx.impacted = true;
          this.spawnElementalParticleSwarm('heal', target, {
            vfxTier: resolveVfxTier(options, 2),
            floorY,
            radius: Math.min(1.5, baseRadius),
          });
          this.spawnGroundResidueDecal(
            'nature_sylvan',
            { x: target.x, y: floorY, z: target.z },
            { duration: options.decalDurationSec ?? 3.0, radiusScale: Math.min(1.8, baseRadius) }
          );
          fireImpactOnce();
        }
      },
      cleanup: () => {
        fireImpactOnce();
        this._releaseVolumeMesh(healShaft);
        for (const pt of petals) this._releaseMesh(pt.slot);
      },
    });
  }

  /* --------------------------------------------------------------------------
   * Spell Family H: 3D Sonic Boom Refraction Rings & Flying Rock Debris
   * (shatter / thunderwave)
   * ------------------------------------------------------------------------ */
  _spawnSonicFamily(subKind, origin, target, fireImpactOnce) {
    const sonicCols = [0xffffff, 0xe0f2fe, 0x7dd3fc, 0x38bdf8];
    const rockCols = [0x94a3b8, 0x64748b, 0x78716c, 0x57534e];
    const isShatter = subKind === 'shatter';
    const center = isShatter ? target : origin;
    const floorY = center.y - 0.86;
    const maxR = isShatter ? 3.35 : 3.85;

    // 3 Concentric 3D Torus Sonic Refraction Rings at slight tilted planes
    const rings = [];
    for (let i = 0; i < 3; i++) {
      const torus = this._acquireMesh(
        this.geos.sonicTorusXZ,
        i === 0 ? 0xffffff : 0x7dd3fc,
        2.35,
        0.92,
        true
      );
      torus.mesh.position.set(center.x, center.y + 0.15, center.z);
      torus.mesh.rotation.set((i - 1) * 0.28, i * 0.9, (i % 2 === 0 ? 1 : -1) * 0.22);
      torus.mesh.scale.setScalar(0.15);
      rings.push({ torus, delay: i * 0.045 });
    }

    const lightSlot = this._acquireLight(0x7dd3fc, 28, 12.8, 2.0);
    lightSlot.light.position.copy(center);

    const duration = 0.48;
    this._activeEffects.push({
      age: 0,
      duration,
      impacted: false,
      update: (_dt, fx) => {
        if (!fx.impacted && fx.age >= 0.05) {
          fx.impacted = true;
          this.spawnShockRing({ x: center.x, y: floorY, z: center.z }, maxR, 0xbae6fd, 0.38, false);

          // Flying shattered stone debris bouncing off terrain
          this.shardParticles.emitBurst(center, 38, rockCols, {
            speedMin: 3.2,
            speedMax: 9.2,
            upwardBias: 3.6,
            gravity: -15.0,
            scale: 1.25,
            life: 0.68,
            hdrBoost: 1.15,
            floorY: floorY + 0.05,
            bounce: 0.48,
          });

          // High-speed sonic mist sparks
          this.fineParticles.emitBurst(center, 32, sonicCols, {
            speedMin: 4.0,
            speedMax: 9.6,
            upwardBias: 1.8,
            gravity: -4.0,
            scale: 1.2,
            life: 0.38,
            hdrBoost: 2.35,
          });

          this._triggerTrauma(0.52, { tint: 0xbae6fd, punchFov: 1.2 });
          fireImpactOnce();
        }

        for (let i = 0; i < rings.length; i++) {
          const r = rings[i];
          if (fx.age < r.delay) continue;
          const lt = THREE.MathUtils.clamp((fx.age - r.delay) / (duration - r.delay), 0, 1);
          const sc = 0.2 + (maxR - 0.2) * easeOutCubic(lt);
          r.torus.mesh.scale.setScalar(sc);
          r.torus.mat.opacity = 0.92 * (1 - lt);
        }

        const t = fx.age / duration;
        lightSlot.light.intensity = 28 * (1 - t) * (1 - t);
      },
      cleanup: () => {
        fireImpactOnce();
        for (const r of rings) this._releaseMesh(r.torus);
        this._releaseLight(lightSlot);
      },
    });
  }

  /* --------------------------------------------------------------------------
   * Spell Family I: Toughness BREAK Exclusive Shatter Burst (`break_burst`)
   * ------------------------------------------------------------------------ */
  _spawnBreakBurst(target, fireImpactOnce) {
    const chestPos = new THREE.Vector3(target.x, target.y + 0.22, target.z);
    const floorY = target.y - 0.86;
    const goldGlassCols = [0xffffff, 0xfffbeb, 0xfde047, 0xf59e0b, 0x38bdf8];

    // Flash intact golden shield emblem for 45ms before shattering into 14 3D glass shards
    const aegisFlash = this._acquireMesh(this.geos.discXZ, 0xfffbeb, 3.1, 0.96, true);
    aegisFlash.mesh.position.copy(chestPos);
    aegisFlash.mesh.rotation.x = Math.PI * 0.5;
    aegisFlash.mesh.scale.setScalar(0.75);

    const shards = [];
    for (let i = 0; i < 14; i++) {
      const shard = this._acquireMesh(
        this.geos.shieldShard,
        i % 3 === 0 ? 0xffffff : 0xfbbf24,
        2.75,
        0.96,
        true
      );
      const ang = (i / 14) * Math.PI * 2;
      const rad = 0.14 + (i % 2) * 0.16;
      shard.mesh.position.set(
        chestPos.x + Math.cos(ang) * rad,
        chestPos.y + Math.sin(ang) * rad,
        chestPos.z + 0.18
      );
      shard.mesh.scale.setScalar(0.85 + (i % 3) * 0.25);
      shard.mesh.visible = false;

      const spd = 3.2 + (i % 4) * 1.15;
      shards.push({
        slot: shard,
        vel: new THREE.Vector3(
          Math.cos(ang) * spd + (Math.random() - 0.5) * 1.2,
          1.6 + Math.sin(ang) * 1.8 + Math.random() * 1.6,
          (Math.random() - 0.3) * 3.4
        ),
        spinX: (Math.random() - 0.5) * 18,
        spinY: (Math.random() - 0.5) * 18,
        spinZ: (Math.random() - 0.5) * 18,
      });
    }

    const lightSlot = this._acquireLight(0xffe066, 36, 12.6, 2.0);
    lightSlot.light.position.copy(chestPos);

    this._triggerHitStop(0.06);
    this._triggerTrauma(0.56, { tint: 0xffe066, punchFov: -1.35 });

    const duration = 0.62;
    this._activeEffects.push({
      age: 0,
      duration,
      shattered: false,
      update: (dt, fx) => {
        if (!fx.shattered && fx.age >= 0.04) {
          fx.shattered = true;
          aegisFlash.mesh.visible = false;
          for (const sh of shards) sh.slot.mesh.visible = true;

          this.spawnShockRing(chestPos, 2.25, 0xfff3b0, 0.32, true);
          this.fineParticles.emitBurst(chestPos, 44, goldGlassCols, {
            speedMin: 2.6,
            speedMax: 8.2,
            upwardBias: 2.5,
            gravity: -10.5,
            scale: 1.35,
            life: 0.52,
            hdrBoost: 2.8,
            floorY: floorY + 0.04,
            bounce: 0.55,
          });
          fireImpactOnce();
        }

        if (fx.shattered) {
          const postT = THREE.MathUtils.clamp((fx.age - 0.04) / (duration - 0.04), 0, 1);
          for (let i = 0; i < shards.length; i++) {
            const sh = shards[i];
            sh.vel.y -= 13.5 * dt;
            sh.slot.mesh.position.addScaledVector(sh.vel, dt);
            if (sh.slot.mesh.position.y < floorY + 0.05) {
              sh.slot.mesh.position.y = floorY + 0.05;
              sh.vel.y = Math.abs(sh.vel.y) * 0.48;
              sh.vel.x *= 0.72;
              sh.vel.z *= 0.72;
            }
            sh.slot.mesh.rotation.x += sh.spinX * dt;
            sh.slot.mesh.rotation.y += sh.spinY * dt;
            sh.slot.mesh.rotation.z += sh.spinZ * dt;
            sh.slot.mat.opacity = 0.96 * (1 - postT * postT);
          }
          lightSlot.light.intensity = 36 * (1 - postT) * (1 - postT);
        }
      },
      cleanup: () => {
        fireImpactOnce();
        this._releaseMesh(aegisFlash);
        for (const sh of shards) this._releaseMesh(sh.slot);
        this._releaseLight(lightSlot);
      },
    });
  }

  /* --------------------------------------------------------------------------
   * Spell Family J: Misty Step, Alchemical Splash & Kinetic Strike
   * ------------------------------------------------------------------------ */
  _spawnMistyStep(origin, target, fireImpactOnce) {
    const feyCols = [0xffffff, 0xc0fdff, 0x90e0ef, 0xa2d2ff];
    const oBaseY = origin.y - 0.85;
    const tBaseY = target.y - 0.85;

    const colOrigin = this._acquireMesh(this.geos.openPillar, 0xa8e6ff, 2.0, 0.72, true);
    const colDest = this._acquireMesh(this.geos.openPillar, 0xc2f5ff, 2.15, 0.0, true);
    colOrigin.mesh.position.set(origin.x, oBaseY + 1.15, origin.z);
    colOrigin.mesh.scale.set(0.55, 2.3, 0.55);
    colDest.mesh.position.set(target.x, tBaseY + 1.15, target.z);
    colDest.mesh.scale.set(0.85, 2.3, 0.85);

    this.spawnShockRing({ x: origin.x, y: oBaseY, z: origin.z }, 1.55, 0xa2d2ff, 0.34, true);
    this.fineParticles.emitBurst(origin, 22, feyCols, {
      speedMin: 1.2,
      speedMax: 3.6,
      upwardBias: 2.8,
      gravity: 1.4,
      scale: 1.35,
      life: 0.38,
      hdrBoost: 2.1,
    });

    const lightSlot = this._acquireLight(0x8ecae6, 18, 10.2, 2.0);
    lightSlot.light.position.copy(origin);

    this._activeEffects.push({
      age: 0,
      duration: 0.50,
      teleported: false,
      update: (_dt, fx) => {
        const oFade = THREE.MathUtils.clamp(1 - fx.age / 0.28, 0, 1);
        colOrigin.mat.opacity = 0.72 * oFade;
        colOrigin.mesh.scale.set(0.55 * oFade + 0.15, 2.3 + (1 - oFade) * 0.7, 0.55 * oFade + 0.15);

        if (fx.age >= 0.14) {
          const dT = THREE.MathUtils.clamp((fx.age - 0.14) / 0.36, 0, 1);
          const rad = 0.92 - 0.42 * Math.min(1, dT * 1.6);
          colDest.mesh.scale.set(rad, 2.3, rad);
          colDest.mat.opacity = 0.76 * Math.sin(dT * Math.PI);
        }

        if (!fx.teleported && fx.age >= 0.20) {
          fx.teleported = true;
          lightSlot.light.position.copy(target);
          this.spawnShockRing({ x: target.x, y: tBaseY, z: target.z }, 1.65, 0xc0fdff, 0.34, true);
          this.fineParticles.emitBurst(target, 24, feyCols, {
            speedMin: 1.4,
            speedMax: 4.0,
            upwardBias: 2.4,
            gravity: 1.1,
            scale: 1.35,
            life: 0.38,
            hdrBoost: 2.2,
          });
          fireImpactOnce();
        }
        lightSlot.light.intensity = 18 * (1 - fx.age / fx.duration);
      },
      cleanup: () => {
        fireImpactOnce();
        this._releaseMesh(colOrigin);
        this._releaseMesh(colDest);
        this._releaseLight(lightSlot);
      },
    });
  }

  _spawnAlchemicalSplash(origin, target, isGrease, fireImpactOnce) {
    const cols = isGrease
      ? [0xe9c46a, 0xd4a373, 0x99a844, 0x6b5b3e]
      : [0x80ed99, 0x70e000, 0xb5e48c, 0x38b000];
    const dist = origin.distanceTo(target);
    const flight = dist > 0.6 ? THREE.MathUtils.clamp(dist / 17.0, 0.12, 0.38) : 0.04;
    const glob = this._acquireMesh(this.geos.sphereFaceted, cols[0], 1.9, 0.95, true);
    glob.mesh.scale.setScalar(0.16);
    glob.mesh.position.copy(origin);

    this._activeEffects.push({
      age: 0,
      duration: flight + 0.36,
      impacted: false,
      update: (_dt, fx) => {
        if (fx.age < flight) {
          const t = fx.age / flight;
          _v0.lerpVectors(origin, target, t);
          _v0.y += Math.sin(t * Math.PI) * 0.75;
          glob.mesh.position.copy(_v0);
        } else if (!fx.impacted) {
          fx.impacted = true;
          glob.mesh.visible = false;
          this.spawnShockRing(target, isGrease ? 2.5 : 2.0, cols[0], 0.42, false);
          this.fineParticles.emitBurst(target, 32, cols, {
            speedMin: 1.8,
            speedMax: 5.2,
            upwardBias: 2.4,
            gravity: -12.0,
            scale: 1.4,
            life: 0.52,
            hdrBoost: 1.85,
            floorY: target.y - 0.5,
          });
          fireImpactOnce();
        }
      },
      cleanup: () => {
        fireImpactOnce();
        this._releaseMesh(glob);
      },
    });
  }

  /* --------------------------------------------------------------------------
   * Tier 1 Grounded Apprentice Cantrip (Grimgar x BotW restraint: NO Overlord dome!)
   * (fire_cantrip / frost_cantrip / arcane_cantrip / any spell with vfxTier: 1)
   * ------------------------------------------------------------------------ */
  _spawnTier1Cantrip(school, origin, target, fireImpactOnce, options = {}) {
    const casterFloor = this._resolveCasterFloor(origin, options);
    const targetFloorY = target.y - 0.85;
    const isFrost = school === 'frost';
    const isArcane = school === 'arcane';
    const isLightning = school === 'lightning';
    const isWater = school === 'water';

    const pal = isFrost
      ? { primary: 0x38bdf8, mid: 0x7dd3fc, core: 0xf0f9ff, shadow: 0x0b3d70, light: 0x38bdf8, sigil: 3, swarm: 'frost' }
      : isArcane
        ? { primary: 0xa855f7, mid: 0xc084fc, core: 0xf5d0fe, shadow: 0x3b0764, light: 0xa855f7, sigil: 0, swarm: 'holy' }
        : isLightning
          ? { primary: 0x22d3ee, mid: 0x7dd3fc, core: 0xffffff, shadow: 0x0c4a6e, light: 0x38bdf8, sigil: 7, swarm: 'lightning' }
          : isWater
            ? { primary: 0x0ea5e9, mid: 0x38bdf8, core: 0xf0f9ff, shadow: 0x063a6e, light: 0x0ea5e9, sigil: 8, swarm: 'water' }
            : { primary: 0xea580c, mid: 0xf97316, core: 0xfff7cc, shadow: 0x7f1d1d, light: 0xff6b18, sigil: 5, swarm: 'fire' };

    // Compact thin single floor seal at caster feet (NO mid tier, NO vertical rune cylinder)
    this.spawnOverlordMagicCircleStack(casterFloor, school, 0.96, 0.34, {
      vfxTier: 1,
      sigilKind: pal.sigil,
      withMidSigil: false,
      withCylinder: false,
      lightIntensity: 4.5,
    });

    // Subtle palm cast glint
    this.fineParticles.emitBurst(origin, 8, [pal.core, pal.mid, pal.primary], {
      speedMin: 0.6,
      speedMax: 2.0,
      upwardBias: 0.8,
      gravity: -2.0,
      scale: 0.72,
      life: 0.22,
      hdrBoost: 1.18,
    });

    const dist = Math.max(0.4, origin.distanceTo(target));
    const flightTime = THREE.MathUtils.clamp(dist / 13.5, 0.16, 0.32);
    const postTime = 0.36;
    const proj = this._acquireVolumeMesh(
      isFrost || isArcane ? this.geos.crystalSpireGeo : this.geos.volumeCloudGeo,
      {
        volumeKind: isFrost || isArcane ? 5 : 0,
        shadowHex: pal.shadow,
        midHex: pal.primary,
        rimHex: pal.mid,
        internalGlowHex: pal.core,
        internalGlowStrength: 1.05,
        opacity: 0.95,
        displaceAmp: 0.02,
        renderOrder: 6,
      }
    );
    proj.mesh.position.copy(origin);
    proj.mesh.scale.setScalar(isFrost || isArcane ? 0.24 : 0.17);

    // Slender ember/cantrip wake tail behind the dart (NormalBlending, zero blinding white rings)
    const dartTail = this._acquireBeamMesh(this.geos.beamCrossRibbonGeo, {
      variant: 3,
      coreHex: pal.core,
      midHex: pal.mid,
      outerHex: pal.shadow,
      opacity: 0.72,
      hdrBoost: 1.12,
      additive: false,
      renderOrder: 5,
    });
    dartTail.mesh.position.copy(origin);
    dartTail.mesh.lookAt(target);
    dartTail.mesh.scale.set(0.11, 0.11, 0.1);

    const lightSlot = this._acquireLight(pal.light, 5.2, 5.8, 2.0);
    lightSlot.light.position.copy(origin);
    const prevPos = origin.clone();
    const tangent = _v4.subVectors(target, origin).normalize();

    this._activeEffects.push({
      age: 0,
      duration: flightTime + postTime,
      trailAcc: 0,
      impacted: false,
      update: (dt, fx) => {
        if (fx.age < flightTime) {
          const t = THREE.MathUtils.clamp(fx.age / flightTime, 0, 1);
          _v0.lerpVectors(origin, target, t);
          _v0.y += Math.sin(t * Math.PI) * 0.10;
          if (_v0.distanceToSquared(prevPos) > 1e-6) {
            tangent.subVectors(_v0, prevPos).normalize();
          }
          if (isFrost || isArcane) {
            _q0.setFromUnitVectors(_up, tangent);
            proj.mesh.quaternion.copy(_q0);
          } else {
            proj.mesh.rotation.y += dt * 6.0;
          }
          proj.mesh.position.copy(_v0);
          proj.uniforms.uTime.value = fx.age;
          proj.uniforms.uProgress.value = t * 0.25;

          const tailLen = Math.max(0.24, Math.min(origin.distanceTo(_v0), 1.35));
          const tailStart = _v1.copy(_v0).addScaledVector(tangent, -tailLen);
          dartTail.mesh.position.copy(tailStart);
          dartTail.mesh.lookAt(_v0);
          dartTail.mesh.scale.set(0.11, 0.11, tailLen);
          dartTail.uniforms.uTime.value = fx.age;
          dartTail.uniforms.uProgress.value = t * 0.35;
          dartTail.uniforms.uOpacity.value = 0.72;

          lightSlot.light.position.copy(_v0);
          lightSlot.light.intensity = 5.2;

          fx.trailAcc += dt;
          if (fx.trailAcc >= 0.022) {
            fx.trailAcc = 0;
            _v1.subVectors(prevPos, _v0).normalize().multiplyScalar(1.1);
            this.fineParticles.emit(_v0, _v1, pal.mid, {
              scale: 0.80,
              gravity: 0.4,
              life: 0.22,
              hdrBoost: 1.32,
            });
          }
          prevPos.copy(_v0);
        } else {
          const postT = THREE.MathUtils.clamp((fx.age - flightTime) / postTime, 0, 1);
          if (!fx.impacted) {
            fx.impacted = true;
            proj.mesh.visible = false;
            this.spawnHitspark(target, {
              vfxTier: 1,
              primaryHex: pal.core,
              secondaryHex: pal.primary,
              scale: 0.65,
            });
            this.spawnElementalParticleSwarm(pal.swarm, target, {
              vfxTier: 1,
              densityMul: 1.15,
              floorY: targetFloorY,
              radius: 0.52,
            });
            fireImpactOnce();
          }
          const tailFade = Math.max(0, 1 - postT * 3.2);
          dartTail.mesh.visible = tailFade > 0.02;
          dartTail.uniforms.uTime.value = fx.age;
          dartTail.uniforms.uProgress.value = 0.35 + postT * 0.65;
          dartTail.uniforms.uOpacity.value = 0.68 * tailFade;

          lightSlot.light.position.copy(target);
          lightSlot.light.intensity = 5.4 * (1 - postT) * (1 - postT);
        }
      },
      cleanup: () => {
        fireImpactOnce();
        this._releaseVolumeMesh(proj);
        this._releaseBeamMesh(dartTail);
        this._releaseLight(lightSlot);
      },
    });
  }

  /* --------------------------------------------------------------------------
   * Creature Biological Skill Family 1: Venom Sting, Spit & Bubbling Poison Cloud
   * (venom_sting / venom_spit / poison_cloud)
   * ------------------------------------------------------------------------ */
  _spawnVenomFamily(subKind, origin, target, fireImpactOnce, options = {}) {
    const isSting = subKind === 'venom_sting';
    const isCloud = subKind === 'poison_cloud' || Boolean(options.comboCloud);
    const vfxTier = resolveVfxTier(options, 2);
    const floorY = target.y - 0.85;
    const dist = Math.max(0.4, origin.distanceTo(target));
    const flight = isSting ? 0.08 : THREE.MathUtils.clamp(dist / 13.0, 0.12, 0.24);
    const postTime = isCloud ? 0.84 : 0.62;

    const stingStream = isSting || Boolean(options.comboSting)
      ? this._acquireBeamMesh(this.geos.beamCrossRibbonGeo, {
          variant: 5,
          coreHex: 0xd9f99d,
          midHex: 0x22c55e,
          outerHex: 0x3b0764,
          opacity: 0.94,
          hdrBoost: 1.38,
          renderOrder: 6,
        })
      : null;
    if (stingStream) {
      stingStream.mesh.position.copy(origin);
      stingStream.mesh.lookAt(target);
      stingStream.mesh.scale.set(0.56, 0.56, dist);
    }

    const venomGlob = this._acquireVolumeMesh(this.geos.volumeCloudGeo, {
      volumeKind: 8,
      shadowHex: 0x180a24,
      midHex: 0x22c55e,
      rimHex: 0xbef264,
      internalGlowHex: 0xa855f7,
      internalGlowStrength: 0.95,
      opacity: 0.94,
      displaceAmp: 0.06,
      renderOrder: 6,
    });
    venomGlob.mesh.position.copy(origin);
    venomGlob.mesh.scale.setScalar(0.24);

    const acidPuddle = this._acquireSigilMesh(this.geos.polarDiscXZ, {
      sigilKind: 11,
      tierMode: 0,
      spinSpeed: 0.32,
      primaryHex: 0x22c55e,
      secondaryHex: 0xbef264,
      coreHex: 0x9333ea,
      inkHex: 0x160724,
      opacity: 0.94,
      hdrBoost: 1.32,
      renderOrder: 3,
    });
    acidPuddle.mesh.position.set(target.x, floorY + 0.04, target.z);
    acidPuddle.mesh.visible = false;

    const cloudCount = isCloud ? 6 : 2;
    const poisonClouds = [];
    for (let i = 0; i < cloudCount; i++) {
      const ang = (i / cloudCount) * Math.PI * 2 + (i % 2) * 0.35;
      const isTop = i < 2;
      const cloud = this._acquireVolumeMesh(this.geos.volumeCloudGeo, {
        volumeKind: 8,
        shadowHex: i % 2 === 0 ? 0x180a24 : 0x1f0d30,
        midHex: i % 2 === 0 ? 0x16a34a : 0x22c55e,
        rimHex: 0xbef264,
        internalGlowHex: i % 2 === 0 ? 0x84cc16 : 0xa855f7,
        internalGlowStrength: 0.92,
        opacity: 0.88,
        displaceAmp: 0.05,
        renderOrder: 5,
      });
      cloud.mesh.visible = false;
      poisonClouds.push({
        slot: cloud,
        ang,
        radialMul: isTop ? 0.30 + i * 0.20 : 0.68 + (i % 3) * 0.22,
        riseMul: isTop ? 0.95 + i * 0.22 : 0.38 + (i % 3) * 0.18,
        baseSize: isTop ? 0.44 : 0.34,
      });
    }

    const lightSlot = this._acquireLight(0x4ade80, 16, 9.6, 2.0);
    lightSlot.light.position.copy(origin);

    this._activeEffects.push({
      age: 0,
      duration: flight + postTime,
      impacted: false,
      fumeAcc: 0,
      update: (dt, fx) => {
        if (stingStream) {
          const st = THREE.MathUtils.clamp(fx.age / 0.36, 0, 1);
          stingStream.mesh.visible = st < 0.98;
          stingStream.uniforms.uTime.value = fx.age;
          stingStream.uniforms.uProgress.value = st;
          stingStream.uniforms.uOpacity.value = 0.94 * (1 - st * st);
        }

        if (fx.age < flight) {
          const t = THREE.MathUtils.clamp(fx.age / flight, 0, 1);
          _v0.lerpVectors(origin, target, t);
          _v0.y += Math.sin(t * Math.PI) * 0.34;
          venomGlob.mesh.position.copy(_v0);
          venomGlob.mesh.rotation.y += dt * 4.5;
          venomGlob.uniforms.uTime.value = fx.age;
          venomGlob.uniforms.uProgress.value = t * 0.25;
          lightSlot.light.position.copy(_v0);
        } else {
          if (!fx.impacted) {
            fx.impacted = true;
            venomGlob.mesh.visible = false;
            acidPuddle.mesh.visible = true;
            for (const pc of poisonClouds) pc.slot.mesh.visible = true;
            this.spawnHitspark(target, { primaryHex: 0xd9f99d, secondaryHex: 0x22c55e, scale: 0.68, debrisCount: 12 });
            this.spawnElementalParticleSwarm('venom', target, {
              vfxTier,
              floorY,
              radius: isCloud ? 1.28 : 0.85,
            });
            this.onCameraTrauma?.(0.22);
            fireImpactOnce();
          }

          const post = THREE.MathUtils.clamp((fx.age - flight) / postTime, 0, 1);
          const fade = 1.0 - Math.pow(post, 1.9);

          acidPuddle.mesh.scale.setScalar((isCloud ? 1.62 : 1.18) * (0.72 + 0.30 * easeOutCubic(Math.min(1, post * 2.4))));
          acidPuddle.uniforms.uTime.value = fx.age;
          acidPuddle.uniforms.uProgress.value = post * 0.72;
          acidPuddle.uniforms.uOpacity.value = 0.94 * fade;

          for (let i = 0; i < poisonClouds.length; i++) {
            const pc = poisonClouds[i];
            const rad = 0.98 * pc.radialMul * easeOutCubic(Math.min(1, post * 1.6));
            const rise = 0.96 * pc.riseMul * easeOutCubic(post);
            pc.slot.mesh.position.set(
              target.x + Math.cos(pc.ang + post * 0.45) * rad,
              floorY + 0.26 + rise,
              target.z + Math.sin(pc.ang + post * 0.45) * rad
            );
            pc.slot.mesh.rotation.y = pc.ang + post * 0.8;
            const sz = pc.baseSize * (0.74 + easeOutCubic(post) * 0.56);
            pc.slot.mesh.scale.set(sz * 1.12, sz * 0.88, sz * 1.12);
            pc.slot.uniforms.uTime.value = fx.age + i * 0.32;
            pc.slot.uniforms.uProgress.value = post * 0.84;
            pc.slot.uniforms.uOpacity.value = 0.86 * fade;
          }

          fx.fumeAcc += dt;
          if (fx.fumeAcc >= 0.030 && post < 0.86) {
            fx.fumeAcc = 0;
            const ang = Math.random() * Math.PI * 2;
            const r = Math.random() * (isCloud ? 1.25 : 0.72);
            _v1.set(target.x + Math.cos(ang) * r, floorY + 0.12, target.z + Math.sin(ang) * r);
            _v2.set((Math.random() - 0.5) * 0.5, 1.4 + Math.random() * 1.2, (Math.random() - 0.5) * 0.5);
            this.fineParticles.emit(_v1, _v2, Math.random() < 0.65 ? 0xbef264 : 0xa855f7, {
              scale: 1.08,
              gravity: 0.7,
              life: 0.46,
              hdrBoost: 1.48,
            });
          }

          lightSlot.light.position.copy(target);
          lightSlot.light.intensity = 16 * fade;
        }
      },
      cleanup: () => {
        fireImpactOnce();
        this._releaseBeamMesh(stingStream);
        this._releaseVolumeMesh(venomGlob);
        this._releaseSigilMesh(acidPuddle);
        for (const pc of poisonClouds) this._releaseVolumeMesh(pc.slot);
        this._releaseLight(lightSlot);
      },
    });
  }

  /* --------------------------------------------------------------------------
   * Creature Biological Skill Family 2: Spider Silk-Shot & Radial Web Snare
   * (spider_silk_shot / web_snare)
   * ------------------------------------------------------------------------ */
  _spawnSpiderSilkFamily(subKind, origin, target, fireImpactOnce, options = {}) {
    const isSnare = subKind === 'web_snare';
    const vfxTier = resolveVfxTier(options, 2);
    const floorY = target.y - 0.85;
    const dist = Math.max(0.4, origin.distanceTo(target));
    const flight = isSnare ? 0.10 : THREE.MathUtils.clamp(dist / 14.5, 0.14, 0.26);
    const postTime = isSnare ? 0.88 : 0.56;

    const silkJet = this._acquireBeamMesh(this.geos.beamCrossRibbonGeo, {
      variant: 4,
      coreHex: 0xffffff,
      midHex: 0xe2e8f0,
      outerHex: 0x94a3b8,
      opacity: 0.94,
      hdrBoost: 1.24,
      renderOrder: 6,
    });
    silkJet.mesh.position.copy(origin);
    silkJet.mesh.lookAt(target);
    silkJet.mesh.scale.set(0.44, 0.44, 0.1);

    const silkTip = !isSnare
      ? this._acquireVolumeMesh(this.geos.volumeCloudGeo, {
          volumeKind: 9,
          shadowHex: 0x94a3b8,
          midHex: 0xe2e8f0,
          rimHex: 0xffffff,
          internalGlowHex: 0xf8fafc,
          internalGlowStrength: 0.65,
          opacity: 0.92,
          displaceAmp: 0.02,
          renderOrder: 6,
        })
      : null;
    if (silkTip) {
      silkTip.mesh.position.copy(origin);
      silkTip.mesh.scale.setScalar(0.22);
    }

    const webDisc = this._acquireSigilMesh(this.geos.polarDiscXZ, {
      sigilKind: 10,
      tierMode: 0,
      spinSpeed: 0.0,
      primaryHex: 0xf1f5f9,
      secondaryHex: 0xffffff,
      coreHex: 0xe2e8f0,
      inkHex: 0x1e293b,
      opacity: 0.94,
      hdrBoost: 1.18,
      renderOrder: 3,
    });
    webDisc.mesh.position.set(target.x, floorY + 0.04, target.z);
    webDisc.mesh.visible = false;

    const webVoxel3D = isSnare
      ? this._acquireMesh(this.geos.spiderwebSnareGeo, 0xeef2f6, 1.12, 0.94, false)
      : null;
    if (webVoxel3D) {
      webVoxel3D.mesh.position.set(target.x, floorY + 0.03, target.z);
      webVoxel3D.mesh.visible = false;
    }

    // Translucent pearlescent silk binding bands wrapping target lower torso & legs
    const bindBands = [];
    const bandCount = isSnare ? 3 : 1;
    for (let b = 0; b < bandCount; b++) {
      const band = this._acquireVolumeMesh(this.geos.runeCylinderY, {
        volumeKind: 9,
        shadowHex: 0x94a3b8,
        midHex: 0xe2e8f0,
        rimHex: 0xffffff,
        internalGlowHex: 0xf1f5f9,
        internalGlowStrength: 0.55,
        opacity: 0.86,
        renderOrder: 6,
      });
      band.mesh.position.set(target.x, floorY + 0.34 + b * 0.34, target.z);
      band.mesh.rotation.set((b - 1) * 0.22, b * 0.8, (b % 2 === 0 ? 0.16 : -0.18));
      band.mesh.visible = false;
      bindBands.push({ slot: band, baseR: 0.56 - b * 0.05, bandH: 0.34 });
    }

    const lightSlot = this._acquireLight(0xe2e8f0, 10, 7.6, 2.0);
    lightSlot.light.position.copy(origin);

    this._activeEffects.push({
      age: 0,
      duration: flight + postTime,
      impacted: false,
      update: (dt, fx) => {
        if (fx.age < flight) {
          const t = THREE.MathUtils.clamp(fx.age / flight, 0, 1);
          const curLen = Math.max(0.2, dist * easeOutCubic(t));
          silkJet.mesh.position.copy(origin);
          silkJet.mesh.lookAt(target);
          silkJet.mesh.scale.set(0.44, 0.44, curLen);
          silkJet.uniforms.uTime.value = fx.age;
          silkJet.uniforms.uProgress.value = t * 0.25;
          if (silkTip) {
            _v0.lerpVectors(origin, target, easeOutCubic(t));
            silkTip.mesh.position.copy(_v0);
            silkTip.mesh.rotation.y += dt * 4.0;
            silkTip.uniforms.uTime.value = fx.age;
          }
          lightSlot.light.position.lerpVectors(origin, target, t);
        } else {
          if (!fx.impacted) {
            fx.impacted = true;
            if (silkTip) silkTip.mesh.visible = false;
            webDisc.mesh.visible = true;
            if (webVoxel3D) webVoxel3D.mesh.visible = true;
            for (const bb of bindBands) bb.slot.mesh.visible = true;
            this.spawnElementalParticleSwarm('silk', target, {
              vfxTier,
              floorY,
              radius: isSnare ? 1.45 : 0.90,
            });
            fireImpactOnce();
          }

          const post = THREE.MathUtils.clamp((fx.age - flight) / postTime, 0, 1);
          const fade = 1.0 - Math.pow(post, 2.1);

          const jetFade = Math.max(0, 1.0 - post * (isSnare ? 2.4 : 1.5));
          silkJet.mesh.visible = jetFade > 0.02;
          silkJet.mesh.scale.set(0.42 * (1 - post * 0.35), 0.42 * (1 - post * 0.35), dist);
          silkJet.uniforms.uTime.value = fx.age;
          silkJet.uniforms.uProgress.value = post;
          silkJet.uniforms.uOpacity.value = 0.90 * jetFade;

          const webPop = easeOutBack(Math.min(1, post * 3.0), 1.18);
          const webRadius = isSnare ? 1.68 : 1.04;
          webDisc.mesh.scale.setScalar(webRadius * webPop);
          webDisc.uniforms.uTime.value = fx.age;
          webDisc.uniforms.uProgress.value = post * 0.65;
          webDisc.uniforms.uOpacity.value = 0.94 * fade;

          if (webVoxel3D) {
            webVoxel3D.mesh.scale.set(webRadius * webPop, 1.0, webRadius * webPop);
            webVoxel3D.mat.opacity = 0.94 * fade;
          }

          for (let b = 0; b < bindBands.length; b++) {
            const bb = bindBands[b];
            const bPop = easeOutCubic(Math.min(1, post * 3.2));
            bb.slot.mesh.scale.set(bb.baseR * bPop, bb.bandH, bb.baseR * bPop);
            bb.slot.uniforms.uTime.value = fx.age;
            bb.slot.uniforms.uProgress.value = post * 0.72;
            bb.slot.uniforms.uOpacity.value = 0.86 * fade;
          }

          lightSlot.light.position.copy(target);
          lightSlot.light.intensity = 10 * fade;
        }
      },
      cleanup: () => {
        fireImpactOnce();
        this._releaseBeamMesh(silkJet);
        this._releaseVolumeMesh(silkTip);
        this._releaseSigilMesh(webDisc);
        this._releaseMesh(webVoxel3D);
        for (const bb of bindBands) this._releaseVolumeMesh(bb.slot);
        this._releaseLight(lightSlot);
      },
    });
  }

  _spawnMartialSteelFamily(normKind, origin, target, fireImpactOnce, options = {}) {
    const rawVar = String(options.variant || normKind || '').toLowerCase();
    const vfxTier = resolveVfxTier(options, rawVar.includes('basic') ? 1 : 2);
    const isTier1 = vfxTier === 1;
    const isRangedArrow =
      rawVar.includes('arrow') ||
      rawVar.includes('bow') ||
      rawVar.includes('crossbow') ||
      rawVar.includes('ranged');
    const dist = origin.distanceTo(target);
    const yaw = dist > 1e-4 ? Math.atan2(target.x - origin.x, target.z - origin.z) : 0;
    const floorY = target.y - 0.85;

    if (isRangedArrow) {
      const flightTime = options.flightTime ?? THREE.MathUtils.clamp(dist / 22.0, 0.14, 0.48);
      const arcH = Math.min(0.18, 0.04 + dist * 0.025);

      const launchCollar = !isTier1
        ? this._acquireSigilMesh(this.geos.polarDiscXZ, {
            sigilKind: 4,
            tierMode: 0,
            spinSpeed: 2.6,
            primaryHex: 0x34d399,
            secondaryHex: 0xecfdf5,
            coreHex: 0xffffff,
            inkHex: 0x05281e,
            opacity: 0.84,
            hdrBoost: 1.24,
            renderOrder: 4,
          })
        : null;
      if (launchCollar) {
        launchCollar.mesh.position.copy(origin);
        launchCollar.mesh.lookAt(target);
        launchCollar.mesh.rotateX(Math.PI * 0.5);
      }

      const arrow = this._acquireMesh(
        this.geos.martialWoodenVoxelArrow,
        isTier1 ? 0xc28e5c : 0xe7c697,
        isTier1 ? 1.0 : 1.18,
        0.98,
        false
      );
      arrow.mesh.position.copy(origin);
      arrow.mesh.scale.setScalar(isTier1 ? 1.35 : 1.92);

      const fletchWake = this._acquireBeamMesh(this.geos.beamCrossRibbonGeo, {
        variant: 3,
        coreHex: isTier1 ? 0xf8fafc : 0xecfdf5,
        midHex: isTier1 ? 0x94a3b8 : 0x34d399,
        outerHex: isTier1 ? 0x475569 : 0x065f46,
        opacity: isTier1 ? 0.34 : 0.90,
        hdrBoost: isTier1 ? 0.90 : 1.32,
        additive: false,
        renderOrder: 5,
      });

      const midCollar = !isTier1
        ? this._acquireSigilMesh(this.geos.polarDiscXZ, {
            sigilKind: 4,
            tierMode: 0,
            spinSpeed: -2.2,
            primaryHex: 0x6ee7b7,
            secondaryHex: 0xffffff,
            coreHex: 0xecfdf5,
            inkHex: 0x05281e,
            opacity: 0.78,
            hdrBoost: 1.22,
            renderOrder: 4,
          })
        : null;
      if (midCollar) midCollar.mesh.visible = false;

      const lightSlot = !isTier1 ? this._acquireLight(0x34d399, 12, 7.6, 2.0) : null;
      if (lightSlot) lightSlot.light.position.copy(origin);
      const prev = origin.clone();
      const tangent = _v4.subVectors(target, origin).normalize();

      this._activeEffects.push({
        age: 0,
        duration: flightTime + 0.14,
        impacted: false,
        update: (_dt, fx) => {
          const t = THREE.MathUtils.clamp(fx.age / flightTime, 0, 1);
          const fadeAfter = t >= 1.0 ? 1.0 - THREE.MathUtils.clamp((fx.age - flightTime) / 0.14, 0, 1) : 1.0;

          _v0.lerpVectors(origin, target, t);
          _v0.y += Math.sin(t * Math.PI) * arcH;
          if (_v0.distanceToSquared(prev) > 1e-6) {
            tangent.subVectors(_v0, prev).normalize();
            arrow.mesh.lookAt(_v0);
          }
          arrow.mesh.position.copy(_v0);

          if (launchCollar) {
            const lScale = 0.28 + easeOutCubic(Math.min(1, t * 1.2)) * 0.48;
            launchCollar.mesh.scale.setScalar(lScale);
            launchCollar.uniforms.uTime.value = fx.age;
            launchCollar.uniforms.uProgress.value = t;
            launchCollar.uniforms.uOpacity.value = 0.84 * Math.max(0.22, 1.0 - t * 0.72) * fadeAfter;
          }

          const wakeLen = Math.max(0.28, Math.min(origin.distanceTo(_v0), isTier1 ? 1.18 : 1.95));
          const wakeStart = _v1.copy(_v0).addScaledVector(tangent, -wakeLen);
          const wakeW = isTier1 ? 0.068 : 0.36;
          fletchWake.mesh.position.copy(wakeStart);
          fletchWake.mesh.lookAt(_v0);
          fletchWake.mesh.scale.set(wakeW, wakeW, wakeLen);
          fletchWake.uniforms.uTime.value = fx.age;
          fletchWake.uniforms.uProgress.value = t * 0.45;
          fletchWake.uniforms.uOpacity.value = (isTier1 ? 0.34 : 0.90) * fadeAfter;

          if (midCollar && t >= 0.32) {
            const mt = THREE.MathUtils.clamp((t - 0.32) / 0.68, 0, 1);
            midCollar.mesh.visible = true;
            midCollar.mesh.position.lerpVectors(origin, target, 0.44);
            midCollar.mesh.position.y += Math.sin(0.44 * Math.PI) * arcH;
            midCollar.mesh.lookAt(target);
            midCollar.mesh.rotateX(Math.PI * 0.5);
            const mScale = 0.22 + easeOutCubic(mt) * 0.38;
            midCollar.mesh.scale.setScalar(mScale);
            midCollar.uniforms.uTime.value = fx.age;
            midCollar.uniforms.uProgress.value = mt;
            midCollar.uniforms.uOpacity.value = 0.78 * (1 - mt * 0.5) * fadeAfter;
          }

          if (!isTier1 && t < 1.0 && Math.random() < 0.72) {
            _v3.set(-tangent.x * 1.2, (Math.random() - 0.5) * 0.5, (Math.random() - 0.5) * 0.5);
            this.fineParticles.emit(_v0, _v3, Math.random() < 0.5 ? 0x34d399 : 0xecfdf5, {
              scale: 0.92,
              gravity: 0,
              life: 0.22,
              hdrBoost: 1.42,
            });
          }

          if (lightSlot) {
            lightSlot.light.position.copy(_v0);
            lightSlot.light.intensity = 12 * fadeAfter;
          }
          prev.copy(_v0);

          if (!fx.impacted && t >= 1.0) {
            fx.impacted = true;
            arrow.mesh.visible = false;
            if (isTier1) {
              this.voxelBlocks.emitBurst(target, 8, [0xc2956b, 0x94a3b8, 0x78716c], {
                speedMin: 1.4,
                speedMax: 4.0,
                upwardBias: 1.4,
                gravity: -13.0,
                scale: 0.24,
                life: 0.36,
                hdrBoost: 0.94,
                floorY: floorY + 0.03,
                bounce: 0.38,
              });
              this.spawnElementalParticleSwarm('martial', target, { vfxTier: 1, floorY });
            } else {
              this.shardParticles.emitBurst(target, 14, [0xecfdf5, 0x34d399, 0xa7f3d0], {
                speedMin: 2.6,
                speedMax: 6.2,
                upwardBias: 1.0,
                gravity: -8.0,
                scale: 0.76,
                life: 0.34,
                hdrBoost: 1.45,
              });
              this.voxelBlocks.emitBurst(target, 10, [0xd6a87c, 0xa7f3d0, 0x94a3b8], {
                speedMin: 1.8,
                speedMax: 5.0,
                upwardBias: 1.6,
                gravity: -12.0,
                scale: 0.32,
                life: 0.42,
                hdrBoost: 1.32,
                floorY: floorY + 0.03,
                bounce: 0.45,
              });
            }
            this.spawnGroundResidueDecal(
              'martial_steel',
              { x: target.x, y: floorY, z: target.z },
              {
                duration: options.decalDurationSec ?? 3.0,
                isArrowDwell: true,
                yaw,
              }
            );
            fireImpactOnce();
          }
        },
        cleanup: () => {
          fireImpactOnce();
          this._releaseSigilMesh(launchCollar);
          this._releaseSigilMesh(midCollar);
          this._releaseBeamMesh(fletchWake);
          this._releaseMesh(arrow);
          this._releaseLight(lightSlot);
        },
      });
      return;
    }

    // Heavy Melee Cleave: Stance shock-ring -> Multi-layered gradient stepped crescent sword-qi -> Flying gravel chunks -> Furrow scar
    this.spawnShockRing({ x: origin.x, y: origin.y - 0.85, z: origin.z }, 1.55, 0xf4b942, 0.28, true);
    if (this.slashRibbons && dist < 4.2) {
      this.slashRibbons.spawnSlash(origin, 'crit', { yaw, heightOffset: 0.08 });
    }

    const qiColors = [0xffffff, 0xfbbf24, 0x38bdf8];
    const qiLayers = [];
    for (let k = 0; k < 3; k++) {
      const qi = this._acquireMesh(this.geos.crescentWave, qiColors[k], 2.55 - k * 0.25, 0.95 - k * 0.1, true);
      qi.mesh.position.copy(origin);
      _e0.set(0.05, yaw, (k - 1) * 0.18, 'YXZ');
      qi.mesh.quaternion.setFromEuler(_e0);
      qiLayers.push(qi);
    }

    const travelTime = THREE.MathUtils.clamp(dist / 16.0, 0.12, 0.28);
    const duration = travelTime + 0.22;
    const lightSlot = this._acquireLight(0xfbbf24, 24, 11.2, 2.0);
    lightSlot.light.position.copy(origin);

    this._activeEffects.push({
      age: 0,
      duration,
      impacted: false,
      update: (_dt, fx) => {
        const travelT = THREE.MathUtils.clamp(fx.age / travelTime, 0, 1);
        const globalT = THREE.MathUtils.clamp(fx.age / duration, 0, 1);
        for (let k = 0; k < qiLayers.length; k++) {
          const lagT = Math.max(0, travelT - k * 0.11);
          _v1.lerpVectors(origin, target, easeOutCubic(lagT));
          qiLayers[k].mesh.position.copy(_v1);
          const sc = (1.15 + k * 0.18) * (0.85 + 0.35 * travelT);
          qiLayers[k].mesh.scale.set(sc, sc * 0.9, sc);
          qiLayers[k].mat.opacity = (0.95 - k * 0.1) * (1 - globalT * globalT);
        }
        lightSlot.light.position.copy(qiLayers[0].mesh.position);
        lightSlot.light.intensity = 24 * (1 - globalT);

        if (!fx.impacted && fx.age >= travelTime) {
          fx.impacted = true;
          this.spawnShockRing({ x: target.x, y: floorY, z: target.z }, 2.05, 0xfbbf24, 0.34, true);
          // Stage 3: Flying ground gravel micro-voxel chunks bouncing off floor
          this.voxelBlocks.emitBurst(target, 22, [0x78716c, 0x57534e, 0xa8a29e, 0xfbbf24], {
            speedMin: 2.6,
            speedMax: 7.8,
            upwardBias: 3.4,
            gravity: -15.5,
            scale: 0.56,
            life: 0.68,
            hdrBoost: 1.45,
            floorY: floorY + 0.05,
            bounce: 0.52,
          });
          // Stage 4: Cleaved stone furrow & scattered gravel micro-voxel scar
          this.spawnGroundResidueDecal(
            'martial_steel',
            { x: target.x, y: floorY, z: target.z },
            {
              duration: options.decalDurationSec ?? 3.0,
              yaw,
              radiusScale: 1.42,
            }
          );
          this._triggerTrauma(0.32, { tint: 0xfbbf24 });
          fireImpactOnce();
        }
      },
      cleanup: () => {
        fireImpactOnce();
        for (const qi of qiLayers) this._releaseMesh(qi);
        this._releaseLight(lightSlot);
      },
    });
  }

  _spawnKineticStrike(origin, target, fireImpactOnce, options = {}) {
    this._spawnMartialSteelFamily('heavy_cleave', origin, target, fireImpactOnce, options);
  }

  /**
   * Dedicated alias for spawning any of the 7 Build-Specific 3D Micro-Voxel Weapon Art VFX.
   */
  spawnWeaponArtVfx(kind, fromPos, toPos, onImpact, options = {}) {
    const resolved = resolveWeaponArtVfxKind(kind, options.buildType) || kind;
    return this.spawnSpellVfx(resolved, fromPos, toPos, onImpact, options);
  }

  /* --------------------------------------------------------------------------
   * Weapon Art Family 1: Agile Feather Build (迅捷流: slash_gale / iaido_flash)
   * Cyan-silver 3D micro-voxel crescent blade-aura afterimages & slipstream gale rings
   * ------------------------------------------------------------------------ */
  _spawnAgileWeaponArtVfx(subKind, origin, target, fireImpactOnce, _rawKind = '', _options = {}) {
    const isIaido = subKind === 'iaido_flash';
    const galeCols = [0xffffff, 0xf0f9ff, 0xbae6fd, 0x7dd3fc, 0x38bdf8];
    const silverCols = [0xf8fafc, 0xe2e8f0, 0x7dd3fc];

    _v0.subVectors(target, origin);
    const rawDist = _v0.length();
    const yaw = rawDist > 1e-4 ? Math.atan2(_v0.x, _v0.z) : 0;
    const fwdX = Math.sin(yaw);
    const fwdZ = Math.cos(yaw);
    const strikeEnd =
      rawDist > 0.35
        ? target.clone()
        : new THREE.Vector3(origin.x + fwdX * 2.4, origin.y, origin.z + fwdZ * 2.4);
    const floorY = strikeEnd.y - 0.85;

    if (this.slashRibbons) {
      this.slashRibbons.spawnSlash(origin, isIaido ? 'iaido_flash' : 'slash_gale', {
        yaw,
        heightOffset: 0.08,
      });
    }

    // Primary & secondary 3D micro-voxel crescent blade waves
    const leadCrescent = this._acquireMesh(this.geos.crescentWave, 0xf0f9ff, 2.95, 0.96, true);
    const wakeCrescent = this._acquireMesh(this.geos.crescentWave, 0x38bdf8, 2.45, 0.88, true);

    // 3 Ghosted cyan-silver crescent afterimage echoes along trajectory
    const echoSlots = [];
    for (let i = 0; i < 3; i++) {
      const echo = this._acquireMesh(
        this.geos.crescentWave,
        i % 2 === 0 ? 0x7dd3fc : 0xbae6fd,
        2.35,
        0.0,
        true
      );
      const frac = (i + 1) / 4;
      _v1.lerpVectors(origin, strikeEnd, frac);
      echo.mesh.position.copy(_v1);
      _e0.set(0.06, yaw, (i % 2 === 0 ? -1 : 1) * (isIaido ? 0.16 : 0.32), 'YXZ');
      echo.mesh.quaternion.setFromEuler(_e0);
      echo.mesh.scale.setScalar(0.92 + i * 0.12);
      echo.mesh.visible = false;
      echoSlots.push({ slot: echo, triggerFrac: frac * 0.72, triggered: false });
    }

    // 2 High-speed 3D slipstream gale airflow rings (sonicTorusXZ)
    const galeRingA = this._acquireMesh(this.geos.sonicTorusXZ, 0x7dd3fc, 2.45, 0.90, true);
    const galeRingB = this._acquireMesh(this.geos.sonicTorusXZ, 0xe0f2fe, 2.65, 0.86, true);
    galeRingA.mesh.position.set(origin.x, origin.y - 0.15, origin.z);
    galeRingB.mesh.position.copy(strikeEnd);
    galeRingB.mesh.visible = false;

    // Iaido razor dash light-thread connecting origin -> target
    let dashThread = null;
    if (isIaido) {
      const span = Math.max(0.8, origin.distanceTo(strikeEnd));
      dashThread = this._acquireMesh(this.geos.solidBeam, 0xffffff, 3.1, 0.95, true);
      _v1.lerpVectors(origin, strikeEnd, 0.5);
      _v2.subVectors(strikeEnd, origin).normalize();
      _q0.setFromUnitVectors(_up, _v2);
      dashThread.mesh.position.copy(_v1);
      dashThread.mesh.quaternion.copy(_q0);
      dashThread.mesh.scale.set(0.042, span, 0.042);
    }

    // Origin wind-step launch burst
    this.spawnShockRing({ x: origin.x, y: origin.y - 0.82, z: origin.z }, 1.65, 0x7dd3fc, 0.28, true);
    this.fineParticles.emitBurst(origin, 18, galeCols, {
      speedMin: 2.2,
      speedMax: 6.4,
      upwardBias: 1.4,
      gravity: -2.0,
      scale: 1.15,
      life: 0.32,
      hdrBoost: 2.45,
    });

    const lightSlot = this._acquireLight(0x7dd3fc, isIaido ? 28 : 22, isIaido ? 11.4 : 9.8, 2.0);
    lightSlot.light.position.copy(origin);

    const travelTime = isIaido ? 0.10 : THREE.MathUtils.clamp(rawDist / 18.0, 0.14, 0.30);
    const postTime = isIaido ? 0.36 : 0.32;
    const duration = travelTime + postTime;

    this._activeEffects.push({
      age: 0,
      duration,
      streamAcc: 0,
      impacted: false,
      update: (dt, fx) => {
        const travelT = THREE.MathUtils.clamp(fx.age / travelTime, 0, 1);
        const globalT = THREE.MathUtils.clamp(fx.age / duration, 0, 1);

        // Advance primary & secondary 3D crescent blade waves
        _v1.lerpVectors(origin, strikeEnd, easeOutCubic(travelT));
        leadCrescent.mesh.position.copy(_v1);
        _e0.set(0.04, yaw, isIaido ? -0.14 : -0.26, 'YXZ');
        leadCrescent.mesh.quaternion.setFromEuler(_e0);
        const waveScale = (isIaido ? 1.45 : 1.28) * (0.85 + 0.35 * travelT);
        leadCrescent.mesh.scale.set(waveScale, waveScale * 0.9, waveScale);

        _v2.lerpVectors(origin, strikeEnd, Math.max(0, travelT - 0.14));
        wakeCrescent.mesh.position.copy(_v2);
        _e0.set(-0.05, yaw, isIaido ? 0.22 : 0.34, 'YXZ');
        wakeCrescent.mesh.quaternion.setFromEuler(_e0);
        wakeCrescent.mesh.scale.set(waveScale * 1.12, waveScale, waveScale * 1.08);

        // Reveal cyan-silver crescent afterimage echoes
        for (let i = 0; i < echoSlots.length; i++) {
          const ec = echoSlots[i];
          if (!ec.triggered && travelT >= ec.triggerFrac) {
            ec.triggered = true;
            ec.slot.mesh.visible = true;
          }
          if (ec.triggered) {
            const fade = Math.max(0, 1 - globalT * 1.18);
            ec.slot.mat.opacity = 0.72 * fade;
            ec.slot.mesh.scale.multiplyScalar(1 + dt * 0.55);
          }
        }

        // Swirl origin slipstream airflow ring
        galeRingA.mesh.rotation.set(0.35, fx.age * 14.0, -0.22);
        galeRingA.mesh.scale.setScalar(0.45 + globalT * 1.75);
        galeRingA.mat.opacity = 0.88 * (1 - globalT);

        if (dashThread) {
          const beamFade = Math.max(0, 1 - fx.age / (travelTime + 0.16));
          dashThread.mat.opacity = 0.95 * beamFade;
          dashThread.mesh.scale.x = 0.045 * (0.5 + beamFade);
          dashThread.mesh.scale.z = 0.045 * (0.5 + beamFade);
        }

        // Continuous cyan-silver micro-voxel wind-blade slipstream
        fx.streamAcc += dt;
        if (fx.streamAcc >= 0.014 && globalT < 0.72) {
          fx.streamAcc = 0;
          _v3.set(
            _v1.x + (Math.random() - 0.5) * 0.7,
            _v1.y + (Math.random() - 0.5) * 0.45,
            _v1.z + (Math.random() - 0.5) * 0.7
          );
          _v4.set(-fwdX * 3.2 + (Math.random() - 0.5) * 1.8, 0.9, -fwdZ * 3.2 + (Math.random() - 0.5) * 1.8);
          this.fineParticles.emit(_v3, _v4, galeCols[Math.floor(Math.random() * galeCols.length)], {
            scale: 1.25,
            gravity: 0.4,
            life: 0.28,
            hdrBoost: 2.55,
          });
          this.voxelBlocks.emit(_v3, _v4, silverCols[Math.floor(Math.random() * silverCols.length)], {
            scale: 0.36,
            gravity: -1.5,
            life: 0.24,
            hdrBoost: 2.35,
          });
        }

        if (!fx.impacted && fx.age >= travelTime) {
          fx.impacted = true;
          galeRingB.mesh.visible = true;
          lightSlot.light.position.copy(strikeEnd);

          if (isIaido && this.slashRibbons) {
            this.slashRibbons.spawnSlash(strikeEnd, 'iaido_flash', {
              yaw: yaw + Math.PI * 0.12,
              heightOffset: 0.05,
              reverse: true,
            });
          }

          this.spawnShockRing({ x: strikeEnd.x, y: floorY, z: strikeEnd.z }, isIaido ? 2.45 : 2.05, 0xbae6fd, 0.32, true);
          this.fineParticles.emitBurst(strikeEnd, isIaido ? 36 : 26, galeCols, {
            speedMin: 2.8,
            speedMax: 8.4,
            upwardBias: 2.2,
            gravity: -5.5,
            scale: 1.3,
            life: 0.38,
            hdrBoost: 2.75,
          });
          this.voxelBlocks.emitBurst(strikeEnd, 14, silverCols, {
            speedMin: 2.2,
            speedMax: 6.2,
            upwardBias: 2.0,
            gravity: -9.5,
            scale: 0.42,
            life: 0.36,
            hdrBoost: 2.4,
            floorY: floorY + 0.04,
            bounce: 0.42,
          });

          if (isIaido) {
            this._triggerHitStop(0.045);
          }
          this._triggerTrauma(isIaido ? 0.36 : 0.26, { tint: 0xbae6fd });
          fireImpactOnce();
        }

        if (fx.impacted) {
          const postT = THREE.MathUtils.clamp((fx.age - travelTime) / postTime, 0, 1);
          const postFade = 1 - postT;
          leadCrescent.mat.opacity = 0.96 * postFade * postFade;
          wakeCrescent.mat.opacity = 0.88 * postFade;
          if (isIaido) {
            // Intersecting X-slash expansion on sheathing flash
            _e0.set(0.12, yaw, 0.58, 'YXZ');
            leadCrescent.mesh.quaternion.setFromEuler(_e0);
            _e0.set(-0.12, yaw, -0.58, 'YXZ');
            wakeCrescent.mesh.quaternion.setFromEuler(_e0);
            leadCrescent.mesh.scale.setScalar(1.45 + postT * 0.65);
            wakeCrescent.mesh.scale.setScalar(1.45 + postT * 0.65);
          }
          galeRingB.mesh.rotation.set(-0.26, -fx.age * 16.0, 0.28);
          galeRingB.mesh.scale.setScalar(0.35 + postT * (isIaido ? 2.45 : 2.05));
          galeRingB.mat.opacity = 0.88 * postFade;
        }

        lightSlot.light.intensity = (isIaido ? 30 : 22) * (1 - globalT * globalT);
      },
      cleanup: () => {
        fireImpactOnce();
        this._releaseMesh(leadCrescent);
        this._releaseMesh(wakeCrescent);
        for (const ec of echoSlots) this._releaseMesh(ec.slot);
        this._releaseMesh(galeRingA);
        this._releaseMesh(galeRingB);
        this._releaseMesh(dashThread);
        this._releaseLight(lightSlot);
      },
    });
  }

  /* --------------------------------------------------------------------------
   * Weapon Art Family 2: Heavy Sundering Build (破甲流: earth_shatter / sunder_shockwave)
   * Shattered 3D micro-voxel rock blocks, erupting crags & dark-gold sundering shockwaves
   * ------------------------------------------------------------------------ */
  _spawnHeavySunderingWeaponArtVfx(subKind, origin, target, fireImpactOnce, _rawKind = '', _options = {}) {
    const isEarthShatter = subKind === 'earth_shatter';
    const rockVoxelCols = [0x78716c, 0x57534e, 0x44403c, 0xa8a29e, 0xd97706];
    const darkGoldCols = [0xfffbeb, 0xfef08a, 0xfbbf24, 0xd97706, 0x92400e];

    _v0.subVectors(target, origin);
    const rawDist = _v0.length();
    const yaw = rawDist > 1e-4 ? Math.atan2(_v0.x, _v0.z) : 0;
    const fwdX = Math.sin(yaw);
    const fwdZ = Math.cos(yaw);
    const impactCenter =
      rawDist > 0.3
        ? target.clone()
        : new THREE.Vector3(origin.x + fwdX * 1.85, origin.y, origin.z + fwdZ * 1.85);
    const floorY = impactCenter.y - 0.86;

    if (this.slashRibbons && rawDist < 4.5) {
      this.slashRibbons.spawnSlash(origin, 'sunder_gold', {
        yaw,
        heightOffset: 0.12,
      });
    }

    // Sequentially erupting 3D micro-voxel bedrock crag clusters
    const crags = [];
    const cragCount = isEarthShatter ? 9 : 5;
    for (let i = 0; i < cragCount; i++) {
      let cx;
      let cz;
      let delay;
      let maxH;
      let tiltX = 0;
      let cragYaw = yaw;

      if (isEarthShatter) {
        if (i < 4) {
          // Fault-line fissuring from caster toward impact center
          const f = (i + 1) / 4;
          cx = THREE.MathUtils.lerp(origin.x, impactCenter.x, f) + (Math.random() - 0.5) * 0.28;
          cz = THREE.MathUtils.lerp(origin.z, impactCenter.z, f) + (Math.random() - 0.5) * 0.28;
          delay = f * 0.11;
          maxH = 0.72 + f * 0.62;
          tiltX = 0.24;
        } else {
          // Radial shattered crown erupting around impact point
          const ringIdx = i - 4;
          const ang = yaw + (ringIdx / 5) * Math.PI * 2;
          const rad = 0.78 + (ringIdx % 2) * 0.42;
          cx = impactCenter.x + Math.cos(ang) * rad;
          cz = impactCenter.z + Math.sin(ang) * rad;
          delay = 0.11 + ringIdx * 0.024;
          maxH = 0.95 + (ringIdx % 3) * 0.26;
          cragYaw = ang;
          tiltX = 0.32;
        }
      } else {
        // Directional V-wake flanking stone ruptures along sunder shockwave
        const side = i % 2 === 0 ? 1 : -1;
        const step = Math.floor(i / 2) + 1;
        const lat = i === 0 ? 0 : side * (0.58 + step * 0.22);
        cx = impactCenter.x - fwdX * (0.25 * step) + fwdZ * lat;
        cz = impactCenter.z - fwdZ * (0.25 * step) - fwdX * lat;
        delay = 0.05 + i * 0.025;
        maxH = i === 0 ? 1.18 : 0.78 + (i % 2) * 0.22;
        cragYaw = yaw + side * 0.45;
        tiltX = 0.28;
      }

      const isGoldVein = i % 3 === 0;
      const slot = this._acquireMesh(
        this.geos.voxelCrag,
        isGoldVein ? 0xd97706 : i % 2 === 0 ? 0x78716c : 0x57534e,
        isGoldVein ? 2.15 : 1.25,
        0.96,
        isGoldVein
      );
      slot.mesh.position.set(cx, floorY, cz);
      _e0.set(tiltX, cragYaw, 0, 'YXZ');
      slot.mesh.quaternion.setFromEuler(_e0);
      slot.mesh.scale.set(0.01, 0.01, 0.01);
      slot.mesh.visible = false;
      crags.push({ slot, cx, cz, delay, maxH, width: 0.85 + (i % 3) * 0.2, erupted: false });
    }

    // Dark-gold ground-splitting shock rings & directional kinetic torus rings
    const sunderCrest = this._acquireMesh(this.geos.arcaneCircleOuter, 0xd97706, 2.35, 0.94, true);
    sunderCrest.mesh.position.set(impactCenter.x, floorY + 0.04, impactCenter.z);
    sunderCrest.mesh.scale.setScalar(0.12);

    const shockTorusList = [];
    const torusCount = isEarthShatter ? 2 : 3;
    for (let i = 0; i < torusCount; i++) {
      const torus = this._acquireMesh(
        this.geos.sonicTorusXZ,
        i === 0 ? 0xfef08a : 0xd97706,
        2.55,
        0.92,
        true
      );
      if (isEarthShatter) {
        torus.mesh.position.set(impactCenter.x, floorY + 0.14 + i * 0.12, impactCenter.z);
        torus.mesh.rotation.set((i === 0 ? 1 : -1) * 0.08, yaw, 0);
      } else {
        const f = (i + 1) / (torusCount + 1);
        _v1.lerpVectors(origin, impactCenter, f);
        torus.mesh.position.copy(_v1);
        _e0.set(Math.PI * 0.5, yaw, 0, 'YXZ');
        torus.mesh.quaternion.setFromEuler(_e0);
      }
      torus.mesh.scale.setScalar(0.16);
      shockTorusList.push({ torus, delay: i * 0.04 });
    }

    // Sunder Shockwave armor-plate splinters flying off target
    const armorShards = [];
    if (!isEarthShatter) {
      for (let i = 0; i < 8; i++) {
        const sh = this._acquireMesh(
          this.geos.shieldShard,
          i % 2 === 0 ? 0xfbbf24 : 0x94a3b8,
          2.35,
          0.95,
          true
        );
        sh.mesh.position.copy(impactCenter);
        sh.mesh.visible = false;
        const ang = yaw + (Math.random() - 0.5) * 2.1;
        const spd = 3.4 + Math.random() * 4.2;
        armorShards.push({
          slot: sh,
          vel: new THREE.Vector3(Math.sin(ang) * spd, 2.2 + Math.random() * 2.6, Math.cos(ang) * spd),
          spin: (Math.random() - 0.5) * 16.0,
        });
      }
    }

    const lightSlot = this._acquireLight(0xf59e0b, 34, isEarthShatter ? 13.6 : 12.4, 2.0);
    lightSlot.light.position.set(impactCenter.x, impactCenter.y + 0.65, impactCenter.z);

    const duration = isEarthShatter ? 0.72 : 0.58;
    const impactAt = isEarthShatter ? 0.10 : 0.07;

    this._activeEffects.push({
      age: 0,
      duration,
      impacted: false,
      update: (dt, fx) => {
        const globalT = THREE.MathUtils.clamp(fx.age / duration, 0, 1);

        // Expand dark-gold sundering ground crest
        const crestScale = (isEarthShatter ? 2.75 : 2.15) * easeOutCubic(Math.min(1, globalT * 1.65));
        sunderCrest.mesh.scale.setScalar(crestScale);
        sunderCrest.mesh.rotation.y += dt * 1.8;
        sunderCrest.mat.opacity = 0.94 * (1 - Math.pow(globalT, 1.5));

        // Expand dark-gold shockwave torus rings
        for (let i = 0; i < shockTorusList.length; i++) {
          const st = shockTorusList[i];
          if (fx.age < st.delay) continue;
          const lt = THREE.MathUtils.clamp((fx.age - st.delay) / (duration - st.delay), 0, 1);
          const maxR = isEarthShatter ? 3.15 - i * 0.45 : 1.35 + i * 0.45;
          st.torus.mesh.scale.setScalar(0.18 + maxR * easeOutCubic(lt));
          st.torus.mat.opacity = 0.92 * (1 - lt);
        }

        // Sequentially pop 3D micro-voxel bedrock crags out of terrain
        for (let i = 0; i < crags.length; i++) {
          const cr = crags[i];
          if (fx.age < cr.delay) continue;
          if (!cr.erupted) {
            cr.erupted = true;
            cr.slot.mesh.visible = true;
            _v1.set(cr.cx, floorY + 0.18, cr.cz);
            this.voxelBlocks.emitBurst(_v1, 5, rockVoxelCols, {
              speedMin: 1.8,
              speedMax: 5.4,
              upwardBias: 3.2,
              gravity: -15.5,
              scale: 0.78,
              life: 0.56,
              hdrBoost: 1.35,
              floorY: floorY + 0.06,
              bounce: 0.46,
            });
          }
          const localAge = fx.age - cr.delay;
          const pop = easeOutBack(THREE.MathUtils.clamp(localAge / 0.12, 0, 1), 1.38);
          const sink = fx.age > duration - 0.20 ? (duration - fx.age) / 0.20 : 1.0;
          cr.slot.mesh.scale.set(cr.width * pop, cr.maxH * pop * Math.max(0.01, sink), cr.width * pop);
          cr.slot.mat.opacity = 0.96 * Math.max(0, sink);
        }

        if (!fx.impacted && fx.age >= impactAt) {
          fx.impacted = true;
          for (const sh of armorShards) sh.slot.mesh.visible = true;

          // Dual dark-gold ground-splitting shock rings + Stage 4 cleaved stone furrow residue
          this.spawnShockRing({ x: impactCenter.x, y: floorY, z: impactCenter.z }, isEarthShatter ? 3.4 : 2.6, 0xd97706, 0.42, false);
          this.spawnGroundResidueDecal(
            'martial_steel',
            { x: impactCenter.x, y: floorY, z: impactCenter.z },
            { duration: 3.0, yaw, radiusScale: isEarthShatter ? 1.85 : 1.48 }
          );
          this.spawnShockRing({ x: impactCenter.x, y: floorY, z: impactCenter.z }, isEarthShatter ? 2.2 : 1.8, 0xfef08a, 0.28, true);

          // Catapult 3D micro-voxel rock blocks & dark-gold sparks with realistic floor bounce
          this.voxelBlocks.emitBurst(impactCenter, isEarthShatter ? 36 : 26, rockVoxelCols, {
            speedMin: 2.8,
            speedMax: 8.8,
            upwardBias: 4.4,
            gravity: -16.5,
            drag: 1.1,
            scale: 0.92,
            life: 0.72,
            hdrBoost: 1.4,
            floorY: floorY + 0.06,
            bounce: 0.48,
          });
          this.shardParticles.emitBurst(impactCenter, 24, rockVoxelCols, {
            speedMin: 3.2,
            speedMax: 9.4,
            upwardBias: 3.8,
            gravity: -15.5,
            scale: 1.25,
            life: 0.64,
            hdrBoost: 1.35,
            floorY: floorY + 0.05,
            bounce: 0.45,
          });
          this.fineParticles.emitBurst(impactCenter, 30, darkGoldCols, {
            speedMin: 2.6,
            speedMax: 7.8,
            upwardBias: 2.6,
            gravity: -9.5,
            scale: 1.35,
            life: 0.46,
            hdrBoost: 2.65,
            floorY: floorY + 0.04,
            bounce: 0.5,
          });

          this._triggerHitStop(isEarthShatter ? 0.06 : 0.05);
          this._triggerTrauma(isEarthShatter ? 0.62 : 0.48, { tint: 0xf59e0b, punchFov: -1.35 });
          fireImpactOnce();
        }

        if (fx.impacted && armorShards.length > 0) {
          const postT = THREE.MathUtils.clamp((fx.age - impactAt) / (duration - impactAt), 0, 1);
          for (let i = 0; i < armorShards.length; i++) {
            const sh = armorShards[i];
            sh.vel.y -= 14.0 * dt;
            sh.slot.mesh.position.addScaledVector(sh.vel, dt);
            if (sh.slot.mesh.position.y < floorY + 0.05) {
              sh.slot.mesh.position.y = floorY + 0.05;
              sh.vel.y = Math.abs(sh.vel.y) * 0.45;
            }
            sh.slot.mesh.rotation.x += sh.spin * dt;
            sh.slot.mesh.rotation.y += sh.spin * 0.8 * dt;
            sh.slot.mat.opacity = 0.95 * (1 - postT * postT);
          }
        }

        const flashT = THREE.MathUtils.clamp(fx.age / 0.56, 0, 1);
        lightSlot.light.intensity = 34 * (1 - flashT) * (1 - flashT);
      },
      cleanup: () => {
        fireImpactOnce();
        for (const cr of crags) this._releaseMesh(cr.slot);
        this._releaseMesh(sunderCrest);
        for (const st of shockTorusList) this._releaseMesh(st.torus);
        for (const sh of armorShards) this._releaseMesh(sh.slot);
        this._releaseLight(lightSlot);
      },
    });
  }

  /* --------------------------------------------------------------------------
   * Weapon Art Family 3: Runic Conduit Build (导魔流: arcane_blade_wave / thunder_lance)
   * Ice-Blue / Blazing-Flame / Azure-Thunder 3D Runic Sword-Aura & Starlight Particle Beam
   * ------------------------------------------------------------------------ */
  _spawnRunicConduitWeaponArtVfx(subKind, origin, target, fireImpactOnce, rawKind = '', options = {}) {
    const isThunderLance = subKind === 'thunder_lance';
    const elemHint = String(options.element || rawKind || '').toLowerCase();

    // Dynamic elemental palette (Ice-Blue / Blazing-Flame / Azure-Thunder / Tri-Elemental Astral)
    let coreHex = 0xe0f7ff;
    let auraHex = 0x38bdf8;
    let accentHex = 0xfbbf24;
    let beamHex = 0xc084fc;
    let sparkCols = [0xffffff, 0xbae6fd, 0x38bdf8, 0xfbbf24, 0x80ffdb, 0xe879f9];

    if (isThunderLance || elemHint.includes('thunder') || elemHint.includes('lightning')) {
      coreHex = 0xffffff;
      auraHex = 0x38bdf8;
      accentHex = 0x80ffdb;
      beamHex = 0xfacc15;
      sparkCols = [0xffffff, 0xe0fbfc, 0x80ffdb, 0x38bdf8, 0xfacc15];
    } else if (
      elemHint.includes('frost') ||
      elemHint.includes('cryo') ||
      elemHint.includes('cold') ||
      elemHint.includes('ice')
    ) {
      coreHex = 0xf0f9ff;
      auraHex = 0x38bdf8;
      accentHex = 0x7dd3fc;
      beamHex = 0xbae6fd;
      sparkCols = [0xffffff, 0xe0f7ff, 0xbae6fd, 0x38bdf8, 0x818cf8];
    } else if (
      elemHint.includes('blazing') ||
      elemHint.includes('flame') ||
      elemHint.includes('fire') ||
      elemHint.includes('dawnfire') ||
      elemHint.includes('sacred') ||
      elemHint.includes('radiant')
    ) {
      coreHex = 0xfffbeb;
      auraHex = 0xff5e00;
      accentHex = 0xfbbf24;
      beamHex = 0xfde047;
      sparkCols = [0xffffff, 0xfff3b0, 0xfbbf24, 0xff6b00, 0x38bdf8];
    }

    _v0.subVectors(target, origin);
    const rawDist = _v0.length();
    const yaw = rawDist > 1e-4 ? Math.atan2(_v0.x, _v0.z) : 0;
    const fwdX = Math.sin(yaw);
    const fwdZ = Math.cos(yaw);
    const strikeEnd =
      rawDist > 0.45
        ? target.clone()
        : new THREE.Vector3(origin.x + fwdX * 3.8, origin.y, origin.z + fwdZ * 3.8);
    const spanDist = Math.max(0.8, origin.distanceTo(strikeEnd));
    const floorY = strikeEnd.y - 0.86;

    // Caster 3D Dual Runic Conduit Magic Circle
    this.spawnDualMagicCircle(
      { x: origin.x, y: origin.y - 0.88, z: origin.z },
      1.32,
      auraHex,
      accentHex,
      0.54
    );

    // Concentrated 3D Starlight Particle Beam linking origin -> strikeEnd
    _v1.lerpVectors(origin, strikeEnd, 0.5);
    _v2.subVectors(strikeEnd, origin).normalize();
    _q0.setFromUnitVectors(_up, _v2);

    const starBeamCore = this._acquireMesh(this.geos.solidBeam, coreHex, 2.9, 0.94, true);
    const starBeamHalo = this._acquireMesh(this.geos.openPillar, beamHex, 2.35, 0.72, true);
    starBeamCore.mesh.position.copy(_v1);
    starBeamCore.mesh.quaternion.copy(_q0);
    starBeamCore.mesh.scale.set(0.048, spanDist, 0.048);
    starBeamHalo.mesh.position.copy(_v1);
    starBeamHalo.mesh.quaternion.copy(_q0);
    starBeamHalo.mesh.scale.set(0.13, spanDist, 0.13);

    // Main 3D Volumetric Runic Projectile: Spiral Runic Thunder-Lance OR Dual-Layer 3D Runic Sword-Aura + Orbiting Rune Blades
    let mainProjectile = null;
    let outerAuraMesh = null;
    const orbitGlyphs = [];
    const bolts = [];

    if (isThunderLance) {
      mainProjectile = this._acquireMesh(this.geos.runicLance, coreHex, 3.0, 0.98, true);
      outerAuraMesh = this._acquireMesh(this.geos.runicLance, auraHex, 2.35, 0.78, true);
      // 3 Live 3D Polyline Lightning Bolts (2 helical + 1 core) wrapping the lance & beam
      bolts.push(this._acquireBolt(0xffffff, 2.9, 0.96));
      bolts.push(this._acquireBolt(0x80ffdb, 2.4, 0.88));
      bolts.push(this._acquireBolt(0xfacc15, 2.3, 0.82));
    } else {
      mainProjectile = this._acquireMesh(this.geos.crescentWave, coreHex, 2.95, 0.96, true);
      outerAuraMesh = this._acquireMesh(this.geos.crescentWave, auraHex, 2.4, 0.84, true);
      // 2 Orbiting 3D Runic Greatsword Conduits + 2 Astral Star Prisms escorting the blade wave
      for (let i = 0; i < 4; i++) {
        const isSword = i < 2;
        const gSlot = this._acquireMesh(
          isSword ? this.geos.sacredSword : this.geos.octaCrystal,
          i % 2 === 0 ? accentHex : beamHex,
          2.65,
          0.92,
          true
        );
        orbitGlyphs.push({ slot: gSlot, isSword, phase: (i / 4) * Math.PI * 2 });
      }
      // Subtle crackling azure-thunder energy filament along the runic sword wave
      bolts.push(this._acquireBolt(accentHex, 2.35, 0.82));
    }

    // Skyward / Target Runic Pillar unlocked upon impact
    const impactPillar = this._acquireMesh(this.geos.openPillar, auraHex, 2.45, 0.0, true);
    impactPillar.mesh.position.set(strikeEnd.x, floorY + 3.2, strikeEnd.z);
    impactPillar.mesh.scale.set(0.42, 6.4, 0.42);
    impactPillar.mesh.visible = false;

    const lightSlot = this._acquireLight(auraHex, 28, isThunderLance ? 13.2 : 11.8, 2.0);
    lightSlot.light.position.copy(origin);

    const flightTime = THREE.MathUtils.clamp(spanDist / (isThunderLance ? 22.0 : 16.5), 0.14, 0.36);
    const postTime = 0.42;
    const duration = flightTime + postTime;

    this._activeEffects.push({
      age: 0,
      duration,
      starAcc: 0,
      boltAcc: 99,
      impacted: false,
      update: (dt, fx) => {
        const flightT = THREE.MathUtils.clamp(fx.age / flightTime, 0, 1);
        const globalT = THREE.MathUtils.clamp(fx.age / duration, 0, 1);

        _v1.lerpVectors(origin, strikeEnd, easeOutCubic(flightT));
        lightSlot.light.position.copy(_v1);

        // Starlight Particle Beam pulse & fade
        const beamEnv = Math.sin(Math.min(1, globalT * 1.35) * Math.PI) * (1 - globalT * 0.45);
        starBeamCore.mat.opacity = 0.94 * Math.max(0, 1 - globalT * 1.15);
        starBeamHalo.mat.opacity = 0.74 * Math.max(0, beamEnv);
        const pulseR = 1 + 0.25 * Math.sin(fx.age * 46.0);
        starBeamHalo.mesh.scale.set(0.13 * pulseR, spanDist, 0.13 * pulseR);

        if (isThunderLance) {
          _v2.subVectors(strikeEnd, origin).normalize();
          _q1.setFromUnitVectors(_fwdZ, _v2);
          mainProjectile.mesh.position.copy(_v1);
          mainProjectile.mesh.quaternion.copy(_q1);
          mainProjectile.mesh.rotateZ(fx.age * 24.0);
          mainProjectile.mesh.scale.set(1.15, 1.15, 1.55);

          outerAuraMesh.mesh.position.copy(_v1);
          outerAuraMesh.mesh.quaternion.copy(_q1);
          outerAuraMesh.mesh.rotateZ(-fx.age * 18.0);
          outerAuraMesh.mesh.scale.set(1.48, 1.48, 1.72);
        } else {
          mainProjectile.mesh.position.copy(_v1);
          _e0.set(0.05, yaw, Math.sin(fx.age * 10.0) * 0.16, 'YXZ');
          mainProjectile.mesh.quaternion.setFromEuler(_e0);
          const sc = 1.38 + 0.42 * flightT;
          mainProjectile.mesh.scale.set(sc, sc * 1.05, sc);

          outerAuraMesh.mesh.position.copy(_v1);
          _e0.set(-0.06, yaw, -0.22, 'YXZ');
          outerAuraMesh.mesh.quaternion.setFromEuler(_e0);
          outerAuraMesh.mesh.scale.set(sc * 1.18, sc * 1.24, sc * 1.15);

          for (let i = 0; i < orbitGlyphs.length; i++) {
            const og = orbitGlyphs[i];
            const ang = fx.age * 12.5 + og.phase;
            const rad = 0.68 + 0.18 * Math.sin(fx.age * 8 + i);
            og.slot.mesh.position.set(
              _v1.x + Math.cos(ang) * rad,
              _v1.y + Math.sin(ang * 1.3) * 0.34,
              _v1.z + Math.sin(ang) * rad
            );
            if (og.isSword) {
              og.slot.mesh.rotation.set(Math.PI * 0.42, yaw, ang);
              og.slot.mesh.scale.setScalar(0.76);
            } else {
              og.slot.mesh.rotation.set(ang, ang * 1.4, 0);
              og.slot.mesh.scale.setScalar(0.16);
            }
            og.slot.mat.opacity = 0.92 * (1 - globalT * globalT);
          }
        }

        // Update helical 3D polyline lightning / runic energy filaments
        fx.boltAcc += dt;
        if (fx.boltAcc >= 0.024) {
          fx.boltAcc = 0;
          if (isThunderLance) {
            this._writeJaggedBoltPoints(bolts[0], origin, _v1, 0.22, 0.0, fx.age * 24.0);
            this._writeJaggedBoltPoints(bolts[1], origin, strikeEnd, 0.18, 0.26, fx.age * 28.0);
            this._writeJaggedBoltPoints(bolts[2], origin, strikeEnd, 0.18, 0.26, fx.age * 28.0 + Math.PI);
          } else {
            _v3.set(_v1.x - fwdZ * 0.95, _v1.y + 0.22, _v1.z + fwdX * 0.95);
            _v4.set(_v1.x + fwdZ * 0.95, _v1.y - 0.22, _v1.z - fwdX * 0.95);
            this._writeJaggedBoltPoints(bolts[0], _v3, _v4, 0.18, 0.12, fx.age * 22.0);
          }
        }
        for (const b of bolts) {
          b.mat.opacity = 0.92 * (1 - globalT * globalT);
        }

        // Dense Starlight Particle Beam & Micro-Voxel Crystal Wake
        fx.starAcc += dt;
        if (fx.starAcc >= 0.012 && globalT < 0.78) {
          fx.starAcc = 0;
          for (let s = 0; s < 2; s++) {
            const beamFrac = Math.random();
            _v3.lerpVectors(origin, _v1, beamFrac);
            _v3.x += (Math.random() - 0.5) * 0.36;
            _v3.y += (Math.random() - 0.5) * 0.36;
            _v3.z += (Math.random() - 0.5) * 0.36;
            _v4.set(fwdX * 2.2 + (Math.random() - 0.5) * 1.4, 0.8 + Math.random() * 1.2, fwdZ * 2.2 + (Math.random() - 0.5) * 1.4);
            this.fineParticles.emit(_v3, _v4, sparkCols[(s + Math.floor(fx.age * 45)) % sparkCols.length], {
              scale: 1.35,
              gravity: 0.3,
              life: 0.32,
              hdrBoost: 2.75,
            });
          }
          this.voxelBlocks.emit(_v1, _v4.set((Math.random() - 0.5) * 2.2, 1.2, (Math.random() - 0.5) * 2.2), accentHex, {
            scale: 0.38,
            gravity: -2.0,
            life: 0.28,
            hdrBoost: 2.5,
          });
        }

        if (!fx.impacted && fx.age >= flightTime) {
          fx.impacted = true;
          impactPillar.mesh.visible = true;

          this.spawnDualMagicCircle(
            { x: strikeEnd.x, y: floorY, z: strikeEnd.z },
            isThunderLance ? 2.05 : 1.75,
            auraHex,
            accentHex,
            0.44
          );
          this.spawnShockRing({ x: strikeEnd.x, y: floorY, z: strikeEnd.z }, isThunderLance ? 2.75 : 2.35, auraHex, 0.36, false);

          this.fineParticles.emitBurst(strikeEnd, 42, sparkCols, {
            speedMin: 2.6,
            speedMax: 8.6,
            upwardBias: 3.2,
            gravity: -8.5,
            scale: 1.4,
            life: 0.48,
            hdrBoost: 2.8,
            floorY: floorY + 0.04,
            bounce: 0.52,
          });
          this.shardParticles.emitBurst(strikeEnd, 18, sparkCols, {
            speedMin: 2.2,
            speedMax: 6.8,
            upwardBias: 2.8,
            gravity: -10.5,
            scale: 1.15,
            life: 0.44,
            hdrBoost: 2.45,
            floorY: floorY + 0.04,
            bounce: 0.45,
          });

          this._triggerHitStop(0.045);
          this._triggerTrauma(isThunderLance ? 0.52 : 0.42, { tint: auraHex, punchFov: -1.0 });
          fireImpactOnce();
        }

        if (fx.impacted) {
          const postT = THREE.MathUtils.clamp((fx.age - flightTime) / postTime, 0, 1);
          const fade = 1 - postT;
          mainProjectile.mat.opacity = 0.96 * fade * fade;
          outerAuraMesh.mat.opacity = 0.84 * fade;
          const pRad = (isThunderLance ? 0.58 : 0.46) * (0.65 + 0.65 * easeOutCubic(postT));
          impactPillar.mesh.scale.set(pRad, 6.4, pRad);
          impactPillar.mat.opacity = 0.78 * fade;
        }

        const flashT = THREE.MathUtils.clamp(fx.age / 0.54, 0, 1);
        lightSlot.light.intensity = 28 * (1 - flashT) * (1 - flashT);
      },
      cleanup: () => {
        fireImpactOnce();
        this._releaseMesh(starBeamCore);
        this._releaseMesh(starBeamHalo);
        this._releaseMesh(mainProjectile);
        this._releaseMesh(outerAuraMesh);
        this._releaseMesh(impactPillar);
        for (const og of orbitGlyphs) this._releaseMesh(og.slot);
        for (const b of bolts) this._releaseBolt(b);
        this._releaseLight(lightSlot);
      },
    });
  }

  /* --------------------------------------------------------------------------
   * Weapon Art Family 4: Serrated Crimson Build (泣血流: crimson_whirlwind)
   * 3D Crimson Vortex Blade Rings & Break-Execution Star-Cross Flare
   * ------------------------------------------------------------------------ */
  _spawnCrimsonSerratedWeaponArtVfx(origin, target, fireImpactOnce, _rawKind = '', _options = {}) {
    const crimsonCols = [0xffffff, 0xffe4e6, 0xfb7185, 0xef4444, 0xb91c1c, 0x450a0a];
    const starExecCols = [0xffffff, 0xfef08a, 0xff1e42, 0xdc2626];

    const dist = origin.distanceTo(target);
    const center = dist > 0.45 ? target.clone() : origin.clone();
    const floorY = center.y - 0.86;
    const yaw = dist > 1e-4 ? Math.atan2(target.x - origin.x, target.z - origin.z) : 0;

    if (this.slashRibbons) {
      this.slashRibbons.spawnSlash(center, 'crimson_whirlwind', {
        yaw,
        heightOffset: 0.06,
      });
    }

    // 3 High-speed counter-tilted 3D Micro-Voxel Crimson Vortex Blade Rings
    const bladeArcs = [];
    const arcHexes = [0xff1e42, 0xdc2626, 0x991b1b];
    for (let i = 0; i < 3; i++) {
      const arc = this._acquireMesh(this.geos.crescentWave, arcHexes[i], 2.75, 0.94, true);
      bladeArcs.push({
        slot: arc,
        phase: (i / 3) * Math.PI * 2,
        tiltX: (i - 1) * 0.24,
        tiltZ: (i % 2 === 0 ? 1 : -1) * 0.18,
        yOff: -0.15 + i * 0.22,
      });
    }

    // 2 Crimson Blood-Gale Torus Rings
    const outerVortexTorus = this._acquireMesh(this.geos.sonicTorusXZ, 0xdc2626, 2.6, 0.90, true);
    const innerVortexTorus = this._acquireMesh(this.geos.sonicTorusXZ, 0xfda4af, 2.85, 0.92, true);
    outerVortexTorus.mesh.position.set(center.x, center.y, center.z);
    innerVortexTorus.mesh.position.set(center.x, center.y + 0.12, center.z);

    // 3D Break-Execution Star-Cross (Primary Cardinal Star + 45-deg Ruby-Gold Sub-Star)
    const starPrimary = this._acquireMesh(this.geos.breakStar, 0xffe4e6, 3.15, 0.0, true);
    const starSecondary = this._acquireMesh(this.geos.breakStar, 0xff1e42, 2.85, 0.0, true);
    starPrimary.mesh.visible = false;
    starSecondary.mesh.visible = false;

    const lightSlot = this._acquireLight(0xef4444, 28, 11.6, 2.0);
    lightSlot.light.position.set(center.x, center.y + 0.4, center.z);

    const duration = 0.62;
    const starApexAt = 0.11;

    this._activeEffects.push({
      age: 0,
      duration,
      swirlAcc: 0,
      impacted: false,
      update: (dt, fx) => {
        const t = THREE.MathUtils.clamp(fx.age / duration, 0, 1);
        const fade = 1 - Math.pow(t, 1.75);
        const vortexRad = 0.72 + 1.15 * easeOutCubic(Math.min(1, t * 1.8));

        // Spin the 3 volumetric 3D crimson crescent blade arcs at high angular velocity
        for (let i = 0; i < bladeArcs.length; i++) {
          const ba = bladeArcs[i];
          const spinAng = fx.age * 19.5 + ba.phase;
          ba.slot.mesh.position.set(
            center.x + Math.cos(spinAng) * 0.24,
            center.y + ba.yOff,
            center.z + Math.sin(spinAng) * 0.24
          );
          _e0.set(ba.tiltX, spinAng, ba.tiltZ, 'YXZ');
          ba.slot.mesh.quaternion.setFromEuler(_e0);
          const sc = vortexRad * (0.95 + i * 0.1);
          ba.slot.mesh.scale.set(sc, sc * 0.95, sc);
          ba.slot.mat.opacity = 0.94 * fade;
        }

        outerVortexTorus.mesh.rotation.set(0.16, fx.age * 14.0, -0.14);
        outerVortexTorus.mesh.scale.setScalar(vortexRad * 1.25);
        outerVortexTorus.mat.opacity = 0.88 * fade;

        innerVortexTorus.mesh.rotation.set(-0.22, -fx.age * 18.0, 0.18);
        innerVortexTorus.mesh.scale.setScalar(vortexRad * 0.84);
        innerVortexTorus.mat.opacity = 0.92 * fade;

        // Tangential swirling crimson micro-voxel droplets & razor sparks
        fx.swirlAcc += dt;
        if (fx.swirlAcc >= 0.015 && t < 0.78) {
          fx.swirlAcc = 0;
          for (let k = 0; k < 2; k++) {
            const ang = fx.age * 18.0 + k * Math.PI + Math.random() * 0.6;
            const r = vortexRad * (0.75 + Math.random() * 0.35);
            _v1.set(center.x + Math.cos(ang) * r, floorY + 0.25 + Math.random() * 1.25, center.z + Math.sin(ang) * r);
            _v2.set(-Math.sin(ang) * 5.2, 1.4 + Math.random() * 1.6, Math.cos(ang) * 5.2);
            this.fineParticles.emit(_v1, _v2, crimsonCols[Math.floor(Math.random() * crimsonCols.length)], {
              scale: 1.35,
              gravity: -3.5,
              life: 0.34,
              hdrBoost: 2.55,
            });
          }
          this.voxelBlocks.emit(_v1, _v2, 0xdc2626, {
            scale: 0.42,
            gravity: -8.5,
            life: 0.32,
            hdrBoost: 2.25,
            floorY: floorY + 0.04,
            bounce: 0.36,
          });
        }

        // Break-Execution 3D Star-Cross Ignition!
        if (!fx.impacted && fx.age >= starApexAt) {
          fx.impacted = true;
          starPrimary.mesh.visible = true;
          starSecondary.mesh.visible = true;
          starPrimary.mesh.position.set(center.x, center.y + 0.18, center.z);
          starSecondary.mesh.position.set(center.x, center.y + 0.18, center.z);

          this.spawnShockRing({ x: center.x, y: floorY, z: center.z }, 2.65, 0xef4444, 0.38, false);
          this.spawnShockRing({ x: center.x, y: floorY, z: center.z }, 1.85, 0xfef08a, 0.26, true);

          this.fineParticles.emitBurst(center, 42, [...starExecCols, ...crimsonCols], {
            speedMin: 3.0,
            speedMax: 9.2,
            upwardBias: 2.8,
            gravity: -9.5,
            scale: 1.4,
            life: 0.46,
            hdrBoost: 2.85,
            floorY: floorY + 0.04,
            bounce: 0.48,
          });
          this.shardParticles.emitBurst(center, 18, starExecCols, {
            speedMin: 2.6,
            speedMax: 7.4,
            upwardBias: 2.4,
            gravity: -11.0,
            scale: 1.2,
            life: 0.42,
            hdrBoost: 2.5,
            floorY: floorY + 0.04,
            bounce: 0.42,
          });

          this._triggerHitStop(0.052);
          this._triggerTrauma(0.50, { tint: 0xef4444, punchFov: -1.2 });
          fireImpactOnce();
        }

        if (fx.impacted) {
          const starT = THREE.MathUtils.clamp((fx.age - starApexAt) / (duration - starApexAt), 0, 1);
          const pop = starT < 0.24 ? easeOutBack(starT / 0.24, 1.55) : 1.0 + (starT - 0.24) * 0.25;
          const starFade = 1 - Math.pow(starT, 1.45);

          _e0.set(0.08, yaw, 0.18 + starT * 0.35, 'YXZ');
          starPrimary.mesh.quaternion.setFromEuler(_e0);
          starPrimary.mesh.scale.set(1.42 * pop, 1.42 * pop, 1.15 * pop);
          starPrimary.mat.opacity = 0.98 * starFade;

          _e0.set(-0.08, yaw + Math.PI * 0.22, Math.PI * 0.25 - starT * 0.42, 'YXZ');
          starSecondary.mesh.quaternion.setFromEuler(_e0);
          starSecondary.mesh.scale.set(1.18 * pop, 1.18 * pop, 1.15 * pop);
          starSecondary.mat.opacity = 0.92 * starFade;
        }

        const flashT = THREE.MathUtils.clamp(fx.age / 0.52, 0, 1);
        lightSlot.light.intensity = 28 * (1 - flashT) * (1 - flashT);
      },
      cleanup: () => {
        fireImpactOnce();
        for (const ba of bladeArcs) this._releaseMesh(ba.slot);
        this._releaseMesh(outerVortexTorus);
        this._releaseMesh(innerVortexTorus);
        this._releaseMesh(starPrimary);
        this._releaseMesh(starSecondary);
        this._releaseLight(lightSlot);
      },
    });
  }

  /* --------------------------------------------------------------------------
   * 5 Hostile Factions Dark-Domain 3D Micro-Voxel VFX + Short-Range PointLights
   * & Mount / Pack-Beast Tactical Combat VFX (100% Pooled, Zero Runtime Allocs)
   * ------------------------------------------------------------------------ */

  spawnHostileFactionDarkVfx(kindOrActionId, fromPos, toPos, onImpact, options = {}) {
    const resolved = resolveHostileOrMountTacticalVfxKind(kindOrActionId) || 'cinder_obsidian_fissure';
    return this.spawnSpellVfx(resolved, fromPos, toPos, onImpact, options);
  }

  spawnMountTacticalVfx(kindOrActionId, fromPos, toPos, onImpact, options = {}) {
    const resolved = resolveHostileOrMountTacticalVfxKind(kindOrActionId) || 'mount_warhorse_charge_shockwave';
    return this.spawnSpellVfx(resolved, fromPos, toPos, onImpact, options);
  }

  /**
   * Spawns any of the 8 V18 Isekai & Dungeon Meshi 3D Micro-Voxel VFX (100% Pooled, 0 Smooth Low-Poly Primitives).
   */
  spawnIsekaiAndCulinaryVfx3D(kindOrActionId, fromPos, toPos, onImpact, options = {}) {
    const resolved =
      resolveIsekaiOrCulinaryVfxKind(kindOrActionId) || 'vfx_true_eye_hexagram_appraisal';
    let cb = onImpact;
    let opts = options;
    if (onImpact && typeof onImpact === 'object' && typeof onImpact !== 'function') {
      opts = onImpact;
      cb = opts.onImpact || null;
    }
    return this.spawnSpellVfx(resolved, fromPos, toPos || fromPos, cb, opts);
  }

  _spawnMicroVoxelPolygonPulse(groundCenter, maxRadius, colorHex, duration = 0.52, useHexagram = false) {
    const slot = this._acquireMesh(
      useHexagram ? this.geos.voxelHexagramArray : this.geos.voxelIncenseWardFrame,
      colorHex,
      2.2,
      0.92,
      true
    );
    copyVec3(_v0, groundCenter, 0);
    slot.mesh.position.set(_v0.x, _v0.y + 0.06, _v0.z);
    slot.mesh.scale.setScalar(0.22);

    this._activeEffects.push({
      age: 0,
      duration,
      update: (dt, fx) => {
        const t = THREE.MathUtils.clamp(fx.age / fx.duration, 0, 1);
        const r = 0.22 + (maxRadius - 0.22) * easeOutCubic(t);
        slot.mesh.scale.set(r, 1.0, r);
        slot.mesh.rotation.y += dt * 1.4;
        slot.mat.opacity = 0.92 * (1 - t);
      },
      cleanup: () => {
        this._releaseMesh(slot);
      },
    });
  }

  _dispatchIsekaiAndCulinaryVfx(kind, origin, target, fireImpactOnce, options = {}) {
    switch (kind) {
      case 'vfx_true_eye_hexagram_appraisal':
        this._spawnVfxTrueEyeHexagramAppraisal(origin, target, fireImpactOnce, options);
        break;
      case 'vfx_dungeon_meshi_hotpot_aroma_burst':
        this._spawnVfxDungeonMeshiHotpotAromaBurst(origin, target, fireImpactOnce, options);
        break;
      case 'vfx_wormwood_pacify_incense_cloud':
        this._spawnVfxWormwoodPacifyIncenseCloud(origin, target, fireImpactOnce, options);
        break;
      case 'vfx_tobias_silver_mirror_reflect_beam':
        this._spawnVfxTobiasSilverMirrorReflectBeam(origin, target, fireImpactOnce, options);
        break;
      case 'vfx_slime_gel_elastic_splash_net':
        this._spawnVfxSlimeGelElasticSplashNet(origin, target, fireImpactOnce, options);
        break;
      case 'vfx_holy_sword_dawnlight_excalibur_arc':
        this._spawnVfxHolySwordDawnlightExcaliburArc(origin, target, fireImpactOnce, options);
        break;
      case 'vfx_lagrange_astrolabe_time_stasis':
        this._spawnVfxLagrangeAstrolabeTimeStasis(origin, target, fireImpactOnce, options);
        break;
      case 'vfx_crimson_dragon_furnace_breath':
      default:
        this._spawnVfxCrimsonDragonFurnaceBreath(origin, target, fireImpactOnce, options);
        break;
    }
  }

  _spawnVfxTrueEyeHexagramAppraisal(_origin, target, fireImpactOnce) {
    const floorY = target.y - 0.88;
    const outerHex = this._acquireMesh(this.geos.voxelHexagramArray, 0xf59e0b, 2.5, 0.96, true);
    const innerHex = this._acquireMesh(this.geos.voxelHexagramArray, 0xfef08a, 2.7, 0.98, true);
    const crownHex = this._acquireMesh(this.geos.voxelHexagramArray, 0x38bdf8, 2.3, 0.90, true);

    const runeGlyphs = [];
    for (let i = 0; i < 6; i++) {
      const gl = this._acquireMesh(
        this.geos.voxelRuneGlyph,
        i % 2 === 0 ? 0xfde047 : 0x7dd3fc,
        2.4,
        0.95,
        true
      );
      runeGlyphs.push(gl);
    }

    const lightSlot = this._acquireLight(0xfbbf24, 26, 10.8, 2.0);
    lightSlot.light.position.set(target.x, floorY + 1.25, target.z);

    this.fineParticles.emitBurst(
      { x: target.x, y: floorY + 0.35, z: target.z },
      36,
      [0xfef08a, 0xf59e0b, 0x7dd3fc],
      {
        speedMin: 0.9,
        speedMax: 2.8,
        upwardBias: 3.1,
        gravity: 0.45,
        scale: 1.15,
        life: 0.78,
        hdrBoost: 2.4,
      }
    );

    const duration = 0.92;
    this._activeEffects.push({
      age: 0,
      duration,
      appraised: false,
      moteAcc: 0,
      update: (dt, fx) => {
        const t = THREE.MathUtils.clamp(fx.age / fx.duration, 0, 1);
        const pop = t < 0.24 ? easeOutBack(t / 0.24, 1.38) : 1.0;
        const fade = t > 0.74 ? 1.0 - (t - 0.74) / 0.26 : 1.0;

        outerHex.mesh.position.set(target.x, floorY + 0.10 + t * 0.22, target.z);
        outerHex.mesh.scale.set(1.75 * pop, 1.2, 1.75 * pop);
        outerHex.mesh.rotation.y += dt * 2.8;
        outerHex.mat.opacity = 0.95 * fade;

        innerHex.mesh.position.set(target.x, floorY + 0.52 + Math.sin(t * Math.PI) * 0.45, target.z);
        innerHex.mesh.scale.set(1.12 * pop, 1.1, 1.12 * pop);
        innerHex.mesh.rotation.y -= dt * 4.2;
        innerHex.mat.opacity = 0.96 * fade;

        crownHex.mesh.position.set(target.x, floorY + 1.58 - t * 0.28, target.z);
        crownHex.mesh.scale.set(0.86 * pop, 1.0, 0.86 * pop);
        crownHex.mesh.rotation.y += dt * 3.4;
        crownHex.mat.opacity = 0.88 * fade;

        for (let i = 0; i < runeGlyphs.length; i++) {
          const ang = (i / runeGlyphs.length) * Math.PI * 2 + fx.age * 2.2;
          const r = 1.28 * pop;
          const gy = floorY + 0.35 + ((t + i * 0.16) % 1.0) * 1.45;
          const gl = runeGlyphs[i];
          gl.mesh.position.set(target.x + Math.cos(ang) * r, gy, target.z + Math.sin(ang) * r);
          gl.mesh.rotation.set(0, -ang + Math.PI * 0.5, 0);
          gl.mesh.scale.setScalar(0.85 * fade);
          gl.mat.opacity = 0.92 * fade;
        }

        fx.moteAcc += dt;
        if (fx.moteAcc >= 0.05) {
          fx.moteAcc = 0;
          const a = fx.age * 9.7;
          _v0.set(target.x + Math.cos(a) * 1.1, floorY + 0.18, target.z + Math.sin(a) * 1.1);
          _v1.set(0, 2.2, 0);
          this.fineParticles.emit(_v0, _v1, 0xfef08a, {
            scale: 1.2,
            gravity: 0.3,
            life: 0.48,
            hdrBoost: 2.5,
          });
        }

        if (!fx.appraised && fx.age >= 0.22) {
          fx.appraised = true;
          fireImpactOnce();
        }
        lightSlot.light.intensity = Math.max(0, 26 * fade);
      },
      cleanup: () => {
        fireImpactOnce();
        this._releaseMesh(outerHex);
        this._releaseMesh(innerHex);
        this._releaseMesh(crownHex);
        for (const gl of runeGlyphs) this._releaseMesh(gl);
        this._releaseLight(lightSlot);
      },
    });
  }

  _spawnVfxDungeonMeshiHotpotAromaBurst(origin, target, fireImpactOnce) {
    const potCenter = target || origin;
    const potRimY = potCenter.y - 0.25;

    const steamPuffs = [];
    for (let i = 0; i < 6; i++) {
      const puff = this._acquireMesh(
        this.geos.voxelSteamPuff,
        i % 2 === 0 ? 0xfff8eb : 0xfef3c7,
        1.25,
        0.86,
        false
      );
      steamPuffs.push({
        slot: puff,
        phase: (i / 6) * Math.PI * 2,
        liftSpeed: 1.35 + (i % 3) * 0.32,
        radial: 0.18 + (i % 3) * 0.16,
      });
    }

    const gourmetStars = [];
    for (let i = 0; i < 5; i++) {
      const st = this._acquireMesh(
        this.geos.voxelGourmetStar,
        i % 2 === 0 ? 0xffd166 : 0xfbbf24,
        2.6,
        0.96,
        true
      );
      gourmetStars.push(st);
    }

    const lightSlot = this._acquireLight(0xffb74d, 24, 10.4, 2.0);
    lightSlot.light.position.set(potCenter.x, potRimY + 0.85, potCenter.z);

    this._spawnMicroVoxelPolygonPulse(
      { x: potCenter.x, y: potCenter.y - 0.86, z: potCenter.z },
      2.3,
      0xfbbf24,
      0.66,
      false
    );
    this.fineParticles.emitBurst(
      { x: potCenter.x, y: potRimY + 0.2, z: potCenter.z },
      34,
      [0xffd166, 0xfffbeb, 0xf59e0b, 0x86efac],
      {
        speedMin: 0.8,
        speedMax: 2.6,
        upwardBias: 2.8,
        gravity: 0.65,
        scale: 1.25,
        life: 0.88,
        hdrBoost: 2.2,
      }
    );

    const duration = 1.12;
    this._activeEffects.push({
      age: 0,
      duration,
      served: false,
      update: (dt, fx) => {
        const t = THREE.MathUtils.clamp(fx.age / fx.duration, 0, 1);
        const fade = t > 0.68 ? 1.0 - (t - 0.68) / 0.32 : 1.0;

        for (let i = 0; i < steamPuffs.length; i++) {
          const sp = steamPuffs[i];
          const swirl = sp.phase + fx.age * 1.9;
          const r = sp.radial + t * 0.68;
          sp.slot.mesh.position.set(
            potCenter.x + Math.cos(swirl) * r,
            potRimY + 0.16 + fx.age * sp.liftSpeed,
            potCenter.z + Math.sin(swirl) * r
          );
          const puffScale = (0.55 + easeOutCubic(t) * 0.95) * (0.85 + (i % 2) * 0.2);
          sp.slot.mesh.scale.setScalar(puffScale);
          sp.slot.mesh.rotation.y += dt * 0.9;
          sp.slot.mat.opacity = 0.82 * fade;
        }

        for (let i = 0; i < gourmetStars.length; i++) {
          const ang = (i / gourmetStars.length) * Math.PI * 2 + fx.age * 2.6;
          const r = 0.45 + easeOutCubic(t) * 0.95;
          const sy = potRimY + 0.55 + t * 1.45 + Math.sin(fx.age * 8.0 + i) * 0.12;
          const st = gourmetStars[i];
          st.mesh.position.set(potCenter.x + Math.cos(ang) * r, sy, potCenter.z + Math.sin(ang) * r);
          st.mesh.rotation.set(fx.age * 2.4, ang, fx.age * 1.8);
          const twinkle = 0.55 + 0.35 * Math.abs(Math.sin(fx.age * 10.0 + i * 1.4));
          st.mesh.scale.setScalar(twinkle * fade);
          st.mat.opacity = 0.96 * fade;
        }

        if (!fx.served && fx.age >= 0.18) {
          fx.served = true;
          fireImpactOnce();
        }
        lightSlot.light.intensity = Math.max(0, 24 * fade);
      },
      cleanup: () => {
        fireImpactOnce();
        for (const sp of steamPuffs) this._releaseMesh(sp.slot);
        for (const st of gourmetStars) this._releaseMesh(st);
        this._releaseLight(lightSlot);
      },
    });
  }

  _spawnVfxWormwoodPacifyIncenseCloud(_origin, target, fireImpactOnce) {
    const floorY = target.y - 0.88;
    const wardOuter = this._acquireMesh(this.geos.voxelIncenseWardFrame, 0x4ade80, 2.1, 0.92, true);
    const wardInner = this._acquireMesh(this.geos.voxelHexagramArray, 0x86efac, 2.0, 0.86, true);

    const herbalClouds = [];
    for (let i = 0; i < 6; i++) {
      const cl = this._acquireMesh(
        this.geos.voxelSteamPuff,
        i % 2 === 0 ? 0x22c55e : 0x86efac,
        1.45,
        0.74,
        true
      );
      herbalClouds.push(cl);
    }

    const lightSlot = this._acquireLight(0x4ade80, 22, 10.8, 2.0);
    lightSlot.light.position.set(target.x, floorY + 0.95, target.z);

    this.fineParticles.emitBurst(
      { x: target.x, y: floorY + 0.45, z: target.z },
      44,
      [0x4ade80, 0x86efac, 0x16a34a, 0xd9f99d],
      {
        speedMin: 1.2,
        speedMax: 4.4,
        upwardBias: 1.8,
        gravity: 0.25,
        scale: 1.35,
        life: 0.92,
        hdrBoost: 2.0,
      }
    );

    const duration = 1.04;
    this._activeEffects.push({
      age: 0,
      duration,
      pacified: false,
      update: (dt, fx) => {
        const t = THREE.MathUtils.clamp(fx.age / fx.duration, 0, 1);
        const expand = easeOutCubic(Math.min(1, t * 1.35));
        const fade = t > 0.70 ? 1.0 - (t - 0.70) / 0.30 : 1.0;

        wardOuter.mesh.position.set(target.x, floorY + 0.06, target.z);
        wardOuter.mesh.scale.set(0.6 + 2.8 * expand, 1.15, 0.6 + 2.8 * expand);
        wardOuter.mesh.rotation.y += dt * 1.1;
        wardOuter.mat.opacity = 0.90 * fade;

        wardInner.mesh.position.set(target.x, floorY + 0.24, target.z);
        wardInner.mesh.scale.set(0.4 + 1.85 * expand, 1.0, 0.4 + 1.85 * expand);
        wardInner.mesh.rotation.y -= dt * 1.7;
        wardInner.mat.opacity = 0.84 * fade;

        for (let i = 0; i < herbalClouds.length; i++) {
          const ang = (i / herbalClouds.length) * Math.PI * 2 + fx.age * 1.4;
          const rad = (0.7 + (i % 2) * 0.85) * expand;
          const cl = herbalClouds[i];
          cl.mesh.position.set(
            target.x + Math.cos(ang) * rad,
            floorY + 0.42 + (i % 3) * 0.26 + t * 0.55,
            target.z + Math.sin(ang) * rad
          );
          cl.mesh.scale.set(1.15 + expand * 0.55, 0.72, 1.15 + expand * 0.55);
          cl.mesh.rotation.y -= dt * 1.2;
          cl.mat.opacity = 0.68 * fade;
        }

        if (!fx.pacified && fx.age >= 0.16) {
          fx.pacified = true;
          this._triggerTrauma(0.24, { tint: 0x4ade80 });
          fireImpactOnce();
        }
        lightSlot.light.intensity = Math.max(0, 22 * fade);
      },
      cleanup: () => {
        fireImpactOnce();
        this._releaseMesh(wardOuter);
        this._releaseMesh(wardInner);
        for (const cl of herbalClouds) this._releaseMesh(cl);
        this._releaseLight(lightSlot);
      },
    });
  }

  _spawnVfxTobiasSilverMirrorReflectBeam(origin, target, fireImpactOnce) {
    const dx = target.x - origin.x;
    const dy = target.y - origin.y;
    const dz = target.z - origin.z;
    const dist = Math.max(1.2, Math.hypot(dx, dy, dz));
    const yaw = dx * dx + dz * dz > 1e-5 ? Math.atan2(dx, dz) : 0;

    const mirrorShield = this._acquireMesh(this.geos.voxelMirrorShield, 0xe2e8f0, 2.4, 0.96, true);
    const prismBeam = this._acquireMesh(this.geos.voxelPrismBeam, 0xf8fafc, 2.8, 0.96, true);
    const outerBeam = this._acquireMesh(this.geos.voxelPrismBeam, 0x7dd3fc, 2.1, 0.72, true);
    const impactStar = this._acquireMesh(this.geos.breakStar, 0xffffff, 2.8, 0.98, true);

    const shieldPos = new THREE.Vector3(
      origin.x + Math.sin(yaw) * 0.68,
      origin.y + 0.12,
      origin.z + Math.cos(yaw) * 0.68
    );

    const lightSlot = this._acquireLight(0xe0f2fe, 30, 12.2, 2.0);
    lightSlot.light.position.copy(shieldPos);

    const duration = 0.74;
    this._activeEffects.push({
      age: 0,
      duration,
      reflected: false,
      update: (_dt, fx) => {
        const t = THREE.MathUtils.clamp(fx.age / fx.duration, 0, 1);
        const shieldPop = t < 0.18 ? easeOutBack(t / 0.18, 1.45) : 1.0;
        const beamExtend = THREE.MathUtils.clamp((fx.age - 0.08) / 0.16, 0, 1);
        const fade = t > 0.66 ? 1.0 - (t - 0.66) / 0.34 : 1.0;

        mirrorShield.mesh.position.copy(shieldPos);
        mirrorShield.mesh.rotation.set(0, yaw, 0);
        mirrorShield.mesh.scale.setScalar(1.25 * shieldPop);
        mirrorShield.mat.opacity = 0.96 * fade;

        if (beamExtend > 0) {
          prismBeam.mesh.visible = true;
          outerBeam.mesh.visible = true;
          prismBeam.mesh.position.copy(shieldPos);
          prismBeam.mesh.lookAt(target.x, target.y + 0.12, target.z);
          const pulseW = (0.9 + 0.25 * Math.sin(fx.age * 42.0)) * fade;
          prismBeam.mesh.scale.set(pulseW, pulseW, Math.max(0.1, (dist - 0.55) * beamExtend));
          prismBeam.mat.opacity = 0.96 * fade;

          outerBeam.mesh.position.copy(shieldPos);
          outerBeam.mesh.quaternion.copy(prismBeam.mesh.quaternion);
          outerBeam.mesh.scale.set(pulseW * 1.55, pulseW * 1.55, Math.max(0.1, (dist - 0.55) * beamExtend));
          outerBeam.mesh.rotation.z = fx.age * 10.0;
          outerBeam.mat.opacity = 0.68 * fade;
        } else {
          prismBeam.mesh.visible = false;
          outerBeam.mesh.visible = false;
        }

        if (beamExtend >= 1.0) {
          impactStar.mesh.visible = true;
          impactStar.mesh.position.set(target.x, target.y + 0.12, target.z);
          impactStar.mesh.rotation.set(0, yaw, fx.age * 6.5);
          impactStar.mesh.scale.setScalar((0.85 + 0.45 * fade));
          impactStar.mat.opacity = 0.95 * fade;

          if (!fx.reflected) {
            fx.reflected = true;
            this.voxelBlocks.emitBurst(target, 20, [0xf8fafc, 0xcbd5e1, 0xbae6fd], {
              speedMin: 2.2,
              speedMax: 6.4,
              upwardBias: 2.4,
              gravity: -10.5,
              scale: 0.95,
              life: 0.54,
              hdrBoost: 2.3,
            });
            this._triggerHitStop(0.045);
            this._triggerTrauma(0.42, { tint: 0xe0f2fe });
            fireImpactOnce();
          }
        } else {
          impactStar.mesh.visible = false;
        }

        lightSlot.light.intensity = Math.max(0, 30 * fade);
      },
      cleanup: () => {
        fireImpactOnce();
        this._releaseMesh(mirrorShield);
        this._releaseMesh(prismBeam);
        this._releaseMesh(outerBeam);
        this._releaseMesh(impactStar);
        this._releaseLight(lightSlot);
      },
    });
  }

  _spawnVfxSlimeGelElasticSplashNet(origin, target, fireImpactOnce) {
    const floorY = target.y - 0.88;
    const gelPod = this._acquireMesh(this.geos.unitVoxel, 0x38bdf8, 2.2, 0.92, true);
    const elasticNet = this._acquireMesh(this.geos.voxelSlimeElasticNet, 0x38bdf8, 2.35, 0.92, true);
    elasticNet.mesh.visible = false;

    const jellyCubes = [];
    for (let i = 0; i < 6; i++) {
      const jc = this._acquireMesh(
        this.geos.unitVoxel,
        i % 2 === 0 ? 0x38bdf8 : 0x7dd3fc,
        2.1,
        0.88,
        true
      );
      jc.mesh.visible = false;
      jellyCubes.push(jc);
    }

    const lightSlot = this._acquireLight(0x38bdf8, 22, 10.2, 2.0);
    lightSlot.light.position.set(target.x, floorY + 0.9, target.z);

    const flightTime = 0.22;
    const duration = 0.88;
    this._activeEffects.push({
      age: 0,
      duration,
      snared: false,
      update: (_dt, fx) => {
        if (fx.age < flightTime) {
          const u = fx.age / flightTime;
          _v0.lerpVectors(origin, target, u);
          _v0.y += Math.sin(u * Math.PI) * 1.85;
          gelPod.mesh.position.copy(_v0);
          const squash = 1.0 + 0.28 * Math.sin(fx.age * 36.0);
          gelPod.mesh.scale.set(3.2 * squash, 3.2 / squash, 3.2 * squash);
        } else {
          const pt = THREE.MathUtils.clamp((fx.age - flightTime) / (duration - flightTime), 0, 1);
          const fade = pt > 0.68 ? 1.0 - (pt - 0.68) / 0.32 : 1.0;

          if (!fx.snared) {
            fx.snared = true;
            gelPod.mesh.visible = false;
            elasticNet.mesh.visible = true;
            for (const jc of jellyCubes) jc.mesh.visible = true;

            this._spawnMicroVoxelPolygonPulse(
              { x: target.x, y: floorY, z: target.z },
              2.5,
              0x38bdf8,
              0.54,
              false
            );
            this.voxelBlocks.emitBurst(target, 28, [0x38bdf8, 0x7dd3fc, 0x0284c7, 0xe0f2fe], {
              speedMin: 1.8,
              speedMax: 5.8,
              upwardBias: 3.6,
              gravity: -12.0,
              scale: 1.25,
              life: 0.66,
              hdrBoost: 2.1,
              floorY: floorY + 0.06,
              bounce: 0.72,
            });
            fireImpactOnce();
          }

          const wobble = 1.0 + Math.exp(-pt * 5.0) * Math.sin(pt * 24.0) * 0.24;
          elasticNet.mesh.position.set(target.x, floorY + 0.02, target.z);
          elasticNet.mesh.scale.set(1.42 * wobble, 1.55 / wobble, 1.42 * wobble);
          elasticNet.mat.opacity = 0.90 * fade;

          for (let i = 0; i < jellyCubes.length; i++) {
            const ang = (i / jellyCubes.length) * Math.PI * 2 + pt * 1.5;
            const r = 1.15 * wobble;
            const bounceY = Math.abs(Math.sin(pt * Math.PI * 3 + i)) * (1 - pt) * 0.65;
            const jc = jellyCubes[i];
            jc.mesh.position.set(
              target.x + Math.cos(ang) * r,
              floorY + 0.14 + bounceY,
              target.z + Math.sin(ang) * r
            );
            jc.mesh.scale.set(2.4 * fade, 1.9 * fade, 2.4 * fade);
            jc.mat.opacity = 0.85 * fade;
          }
          lightSlot.light.intensity = Math.max(0, 22 * fade);
        }
      },
      cleanup: () => {
        fireImpactOnce();
        this._releaseMesh(gelPod);
        this._releaseMesh(elasticNet);
        for (const jc of jellyCubes) this._releaseMesh(jc);
        this._releaseLight(lightSlot);
      },
    });
  }

  _spawnVfxHolySwordDawnlightExcaliburArc(origin, target, fireImpactOnce) {
    const floorY = target.y - 0.88;
    const dx = target.x - origin.x;
    const dz = target.z - origin.z;
    const yaw = dx * dx + dz * dz > 1e-5 ? Math.atan2(dx, dz) : 0;

    const goldArc = this._acquireMesh(this.geos.voxelExcaliburCrossArc, 0xfbbf24, 2.75, 0.98, true);
    const sapphireArc = this._acquireMesh(this.geos.crescentWave, 0x3b82f6, 2.45, 0.92, true);

    const dawnSwords = [];
    for (let i = 0; i < 4; i++) {
      const sw = this._acquireMesh(
        this.geos.sacredSword,
        i % 2 === 0 ? 0xfef08a : 0x60a5fa,
        2.6,
        0.96,
        true
      );
      sw.mesh.visible = false;
      dawnSwords.push(sw);
    }

    const lightSlot = this._acquireLight(0xfbbf24, 34, 12.8, 2.0);
    lightSlot.light.position.copy(origin);

    const travelTime = 0.24;
    const duration = 0.78;
    this._activeEffects.push({
      age: 0,
      duration,
      smote: false,
      update: (_dt, fx) => {
        const t = THREE.MathUtils.clamp(fx.age / fx.duration, 0, 1);
        const u = THREE.MathUtils.clamp(fx.age / travelTime, 0, 1);
        const fade = t > 0.66 ? 1.0 - (t - 0.66) / 0.34 : 1.0;

        _v0.lerpVectors(origin, target, easeOutCubic(u));
        goldArc.mesh.position.set(_v0.x, _v0.y + 0.12, _v0.z);
        goldArc.mesh.rotation.set(0, yaw, 0);
        goldArc.mesh.scale.setScalar((1.35 + u * 0.65) * fade);
        goldArc.mat.opacity = 0.98 * fade;

        sapphireArc.mesh.position.set(_v0.x - Math.sin(yaw) * 0.25, _v0.y + 0.12, _v0.z - Math.cos(yaw) * 0.25);
        sapphireArc.mesh.rotation.set(0, yaw, 0.26);
        sapphireArc.mesh.scale.setScalar((1.55 + u * 0.75) * fade);
        sapphireArc.mat.opacity = 0.90 * fade;

        lightSlot.light.position.set(_v0.x, _v0.y + 0.6, _v0.z);
        lightSlot.light.intensity = Math.max(0, 34 * fade);

        if (u >= 1.0) {
          if (!fx.smote) {
            fx.smote = true;
            for (const sw of dawnSwords) sw.mesh.visible = true;
            this._spawnMicroVoxelPolygonPulse(
              { x: target.x, y: floorY, z: target.z },
              3.4,
              0xfbbf24,
              0.52,
              true
            );
            this.fineParticles.emitBurst(target, 56, [0xfef9c3, 0xfbbf24, 0x3b82f6, 0x93c5fd], {
              speedMin: 2.8,
              speedMax: 9.4,
              upwardBias: 4.2,
              gravity: -10.5,
              scale: 1.35,
              life: 0.64,
              hdrBoost: 2.6,
              floorY: floorY + 0.05,
              bounce: 0.42,
            });
            this._triggerHitStop(0.055);
            this._triggerTrauma(0.58, { tint: 0xfef08a, punchFov: -1.35 });
            fireImpactOnce();
          }

          const postT = THREE.MathUtils.clamp((fx.age - travelTime) / (duration - travelTime), 0, 1);
          for (let i = 0; i < dawnSwords.length; i++) {
            const ang = yaw + (i / dawnSwords.length) * Math.PI * 2;
            const r = 0.85 + postT * 0.45;
            const sw = dawnSwords[i];
            sw.mesh.position.set(
              target.x + Math.cos(ang) * r,
              floorY + 1.15 - easeOutCubic(Math.min(1, postT * 2.0)) * 0.45,
              target.z + Math.sin(ang) * r
            );
            sw.mesh.rotation.set(Math.PI, ang, 0);
            sw.mesh.scale.setScalar(1.65 * fade);
            sw.mat.opacity = 0.95 * fade;
          }
        }
      },
      cleanup: () => {
        fireImpactOnce();
        this._releaseMesh(goldArc);
        this._releaseMesh(sapphireArc);
        for (const sw of dawnSwords) this._releaseMesh(sw);
        this._releaseLight(lightSlot);
      },
    });
  }

  _spawnVfxLagrangeAstrolabeTimeStasis(_origin, target, fireImpactOnce) {
    const floorY = target.y - 0.88;
    const gearOuter = this._acquireMesh(this.geos.voxelAstrolabeGear19, 0xf59e0b, 2.45, 0.95, true);
    const gearInner = this._acquireMesh(this.geos.voxelAstrolabeGear19, 0xfde68a, 2.55, 0.94, true);
    const hexCalculus = this._acquireMesh(this.geos.voxelHexagramArray, 0x2dd4bf, 2.45, 0.92, true);
    const stasisDome = this._acquireMesh(this.geos.voxelStasisDome, 0x38bdf8, 2.25, 0.84, true);

    const lightSlot = this._acquireLight(0x2dd4bf, 26, 11.6, 2.0);
    lightSlot.light.position.set(target.x, floorY + 1.4, target.z);

    this.fineParticles.emitBurst(
      { x: target.x, y: floorY + 0.9, z: target.z },
      42,
      [0xfde68a, 0x2dd4bf, 0x38bdf8, 0xf59e0b],
      {
        speedMin: 0.6,
        speedMax: 2.4,
        upwardBias: 0.8,
        gravity: 0.0,
        scale: 1.15,
        life: 0.96,
        hdrBoost: 2.35,
      }
    );

    const duration = 1.16;
    const tickStepRad = (Math.PI * 2) / 19;
    this._activeEffects.push({
      age: 0,
      duration,
      locked: false,
      update: (dt, fx) => {
        const t = THREE.MathUtils.clamp(fx.age / fx.duration, 0, 1);
        const pop = t < 0.22 ? easeOutBack(t / 0.22, 1.32) : 1.0;
        const fade = t > 0.76 ? 1.0 - (t - 0.76) / 0.24 : 1.0;

        const tickIndex = Math.floor(fx.age * 14.0);
        gearOuter.mesh.position.set(target.x, floorY + 0.08, target.z);
        gearOuter.mesh.scale.set(2.35 * pop, 1.2, 2.35 * pop);
        gearOuter.mesh.rotation.y = tickIndex * (tickStepRad * 0.5);
        gearOuter.mat.opacity = 0.95 * fade;

        gearInner.mesh.position.set(target.x, floorY + 1.18, target.z);
        gearInner.mesh.scale.set(1.35 * pop, 1.1, 1.35 * pop);
        gearInner.mesh.rotation.set(0.32, -fx.age * 2.4, 0.18);
        gearInner.mat.opacity = 0.92 * fade;

        hexCalculus.mesh.position.set(target.x, floorY + 0.14, target.z);
        hexCalculus.mesh.scale.set(2.1 * pop, 1.0, 2.1 * pop);
        hexCalculus.mesh.rotation.y -= dt * 1.85;
        hexCalculus.mat.opacity = 0.92 * fade;

        stasisDome.mesh.position.set(target.x, floorY + 0.02, target.z);
        stasisDome.mesh.scale.set(2.4 * pop, 2.35 * pop, 2.4 * pop);
        stasisDome.mesh.rotation.y += dt * 0.65;
        stasisDome.mat.opacity = 0.78 * fade;

        if (!fx.locked && fx.age >= 0.20) {
          fx.locked = true;
          this._triggerHitStop(0.04);
          fireImpactOnce();
        }
        lightSlot.light.intensity = Math.max(0, 26 * fade);
      },
      cleanup: () => {
        fireImpactOnce();
        this._releaseMesh(gearOuter);
        this._releaseMesh(gearInner);
        this._releaseMesh(hexCalculus);
        this._releaseMesh(stasisDome);
        this._releaseLight(lightSlot);
      },
    });
  }

  _spawnVfxCrimsonDragonFurnaceBreath(origin, target, fireImpactOnce) {
    const floorY = target.y - 0.88;
    const dx = target.x - origin.x;
    const dy = target.y - origin.y;
    const dz = target.z - origin.z;
    const dist = Math.max(2.2, Math.hypot(dx, dy, dz));
    const yaw = dx * dx + dz * dz > 1e-5 ? Math.atan2(dx, dz) : 0;

    const coreBreath = this._acquireMesh(this.geos.voxelDragonBreathWedge, 0xfacc15, 2.8, 0.96, true);
    const outerBreath = this._acquireMesh(this.geos.voxelDragonBreathWedge, 0xea580c, 2.35, 0.86, true);

    const magmaCrags = [];
    for (let i = 0; i < 5; i++) {
      const cr = this._acquireMesh(
        this.geos.voxelCrag,
        i % 2 === 0 ? 0xdc2626 : 0xf97316,
        2.2,
        0.95,
        true
      );
      cr.mesh.visible = false;
      magmaCrags.push(cr);
    }

    const lightSlot = this._acquireLight(0xff6b00, 36, 13.5, 2.0);
    lightSlot.light.position.copy(origin);

    const duration = 0.96;
    this._activeEffects.push({
      age: 0,
      duration,
      detonated: false,
      emberAcc: 0,
      update: (dt, fx) => {
        const t = THREE.MathUtils.clamp(fx.age / fx.duration, 0, 1);
        const coneGrow = THREE.MathUtils.clamp(fx.age / 0.22, 0, 1);
        const fade = t > 0.68 ? 1.0 - (t - 0.68) / 0.32 : 1.0;

        const muzzleX = origin.x + Math.sin(yaw) * 0.55;
        const muzzleY = origin.y + 0.28;
        const muzzleZ = origin.z + Math.cos(yaw) * 0.55;

        coreBreath.mesh.position.set(muzzleX, muzzleY, muzzleZ);
        coreBreath.mesh.lookAt(target.x, target.y + 0.05, target.z);
        const pulse = 1.0 + 0.16 * Math.sin(fx.age * 48.0);
        coreBreath.mesh.scale.set(1.25 * pulse, 1.15 * pulse, dist * easeOutCubic(coneGrow));
        coreBreath.mat.opacity = 0.95 * fade;

        outerBreath.mesh.position.set(muzzleX, muzzleY, muzzleZ);
        outerBreath.mesh.quaternion.copy(coreBreath.mesh.quaternion);
        outerBreath.mesh.scale.set(1.85 * pulse, 1.65 * pulse, dist * 1.04 * easeOutCubic(coneGrow));
        outerBreath.mesh.rotation.z = Math.sin(fx.age * 20.0) * 0.22;
        outerBreath.mat.opacity = 0.82 * fade;

        fx.emberAcc += dt;
        if (fx.emberAcc >= 0.035 && t < 0.72) {
          fx.emberAcc = 0;
          const spread = (Math.random() - 0.5) * 0.55;
          const ang = yaw + spread;
          const spd = 7.5 + Math.random() * 5.5;
          _v0.set(muzzleX, muzzleY, muzzleZ);
          _v1.set(Math.sin(ang) * spd, -0.8 + (Math.random() - 0.5) * 2.2, Math.cos(ang) * spd);
          this.fineParticles.emit(_v0, _v1, Math.random() < 0.45 ? 0xfef08a : 0xf97316, {
            scale: 1.45,
            gravity: -4.5,
            life: 0.46,
            hdrBoost: 2.5,
            endColorHex: 0x7f1d1d,
          });
        }

        if (!fx.detonated && fx.age >= 0.24) {
          fx.detonated = true;
          for (const cr of magmaCrags) cr.mesh.visible = true;
          this._spawnMicroVoxelPolygonPulse(
            { x: target.x, y: floorY, z: target.z },
            3.8,
            0xf97316,
            0.56,
            false
          );
          this.voxelBlocks.emitBurst(target, 32, [0xfacc15, 0xf97316, 0xdc2626, 0x292524], {
            speedMin: 2.5,
            speedMax: 7.8,
            upwardBias: 4.6,
            gravity: -13.5,
            scale: 1.25,
            life: 0.72,
            hdrBoost: 2.35,
            floorY: floorY + 0.05,
            bounce: 0.38,
          });
          this._triggerHitStop(0.055);
          this._triggerTrauma(0.64, { tint: 0xea580c, punchFov: -1.45 });
          fireImpactOnce();
        }

        if (fx.detonated) {
          const postT = THREE.MathUtils.clamp((fx.age - 0.24) / (duration - 0.24), 0, 1);
          const pop = postT < 0.28 ? easeOutBack(postT / 0.28, 1.45) : 1.0;
          for (let i = 0; i < magmaCrags.length; i++) {
            const ang = yaw + (i - 2) * 0.58;
            const r = 0.55 + (i % 2) * 0.95;
            const cr = magmaCrags[i];
            cr.mesh.position.set(
              target.x + Math.cos(ang) * r,
              floorY - 0.08,
              target.z + Math.sin(ang) * r
            );
            cr.mesh.rotation.y = ang;
            cr.mesh.scale.set(0.75 * fade, Math.max(0.04, 1.45 * pop * fade), 0.75 * fade);
            cr.mat.opacity = 0.94 * fade;
          }
        }

        lightSlot.light.position.set(
          THREE.MathUtils.lerp(muzzleX, target.x, coneGrow * 0.75),
          floorY + 1.35,
          THREE.MathUtils.lerp(muzzleZ, target.z, coneGrow * 0.75)
        );
        lightSlot.light.intensity = Math.max(0, 36 * fade * (0.9 + 0.1 * Math.sin(fx.age * 52.0)));
      },
      cleanup: () => {
        fireImpactOnce();
        this._releaseMesh(coreBreath);
        this._releaseMesh(outerBreath);
        for (const cr of magmaCrags) this._releaseMesh(cr);
        this._releaseLight(lightSlot);
      },
    });
  }

  _dispatchHostileDarkDomainVfx(kind, origin, target, fireImpactOnce, options = {}) {
    if (kind === 'cinder_obsidian_fissure') {
      this._spawnCinderObsidianFissureVfx(origin, target, fireImpactOnce, options);
    } else if (kind === 'redfang_bloodlust_wardrum') {
      this._spawnRedfangBloodlustWardrumVfx(origin, target, fireImpactOnce, options);
    } else if (kind === 'sunken_bell_soul_deathfog') {
      this._spawnSunkenBellSoulDeathfogVfx(origin, target, fireImpactOnce, options);
    } else if (kind === 'frostbone_glacial_shatter') {
      this._spawnFrostboneGlacialShatterVfx(origin, target, fireImpactOnce, options);
    } else {
      this._spawnBlackwakeBuckshotGrappleVfx(origin, target, fireImpactOnce, options);
    }
  }

  _dispatchMountTacticalVfx(kind, origin, target, fireImpactOnce, options = {}) {
    if (kind === 'mount_warhorse_charge_shockwave') {
      this._spawnMountWarhorseChargeVfx(origin, target, fireImpactOnce, options);
    } else if (kind === 'mount_road_breakout_dust') {
      this._spawnMountRoadBreakoutVfx(origin, target, fireImpactOnce, options);
    } else if (kind === 'mount_pack_donkey_supply') {
      this._spawnMountPackDonkeySupplyVfx(origin, target, fireImpactOnce, options);
    } else {
      this._spawnMountGriffonWingblastVfx(origin, target, fireImpactOnce, options);
    }
  }

  /**
   * 1) Cinder-Crown Abyssal Cult: Obsidian Cinder Fissure (黑曜余烬地裂咒)
   *    Dark-red magma ground spikes + black-grey ash/ember eruption + searing crimson short-range PointLight.
   */
  _spawnCinderObsidianFissureVfx(origin, target, fireImpactOnce) {
    const floorY = target.y - 0.88;
    const groundCenter = { x: target.x, y: floorY, z: target.z };

    this.spawnDualMagicCircle(groundCenter, 2.45, 0x7f1d1d, 0xff2600, 0.68);
    const lightSlot = this._acquireLight(0xff2600, 32, 10.8, 2.0);
    lightSlot.light.position.set(target.x, floorY + 1.15, target.z);

    const spikes = [];
    for (let i = 0; i < 8; i++) {
      const isCore = i < 3;
      const ang = (i / 8) * Math.PI * 2.0 + (i & 1) * 0.25;
      const rad = isCore ? 0.35 + i * 0.28 : 1.25 + (i % 3) * 0.55;
      const slot = this._acquireMesh(
        i % 3 === 0 ? this.geos.voxelCrag : this.geos.hexIceSpike,
        isCore ? 0xd90429 : 0x18131a,
        isCore ? 2.4 : 0.9,
        0.96,
        isCore
      );
      slot.mesh.position.set(target.x + Math.cos(ang) * rad, floorY - 0.15, target.z + Math.sin(ang) * rad);
      slot.mesh.rotation.set((i % 2 === 0 ? 1 : -1) * 0.18, ang, (i % 3 - 1) * 0.15);
      slot.mesh.scale.set(0.55, 0.02, 0.55);
      spikes.push({ slot, targetH: isCore ? 2.25 : 1.55 + (i % 3) * 0.32, delay: i * 0.024 });
    }

    const duration = 0.76;
    this._activeEffects.push({
      age: 0,
      duration,
      erupted: false,
      update: (_dt, fx) => {
        const t = THREE.MathUtils.clamp(fx.age / fx.duration, 0, 1);
        for (let i = 0; i < spikes.length; i++) {
          const sp = spikes[i];
          const localT = THREE.MathUtils.clamp((fx.age - sp.delay) / 0.22, 0, 1);
          const pop = localT > 0 ? easeOutBack(localT, 1.45) : 0.01;
          const sink = t > 0.72 ? 1.0 - (t - 0.72) / 0.28 : 1.0;
          sp.slot.mesh.scale.set(0.62 * sink, Math.max(0.02, sp.targetH * pop * sink), 0.62 * sink);
          sp.slot.mat.opacity = 0.96 * sink;
        }

        if (!fx.erupted && fx.age >= 0.08) {
          fx.erupted = true;
          this.spawnShockRing(groundCenter, 3.6, 0xd90429, 0.44, false);
          // Searing crimson magma embers + black-grey volcanic ash chunks
          this.fineParticles.emitBurst(target, 54, [0xff2a00, 0xd90429, 0xff7b00, 0x292524, 0x1c1917], {
            speedMin: 2.4,
            speedMax: 8.2,
            upwardBias: 5.2,
            gravity: -13.5,
            scale: 1.35,
            life: 0.74,
            hdrBoost: 2.25,
            endColorHex: 0x1c1917,
            floorY: floorY + 0.04,
            bounce: 0.45,
          });
          this.voxelBlocks.emitBurst(groundCenter, 22, [0x1c1917, 0x3b1212, 0x991b1b], {
            speedMin: 1.6,
            speedMax: 4.8,
            upwardBias: 3.8,
            gravity: -14.0,
            scale: 1.15,
            life: 0.68,
            hdrBoost: 1.15,
            floorY: floorY + 0.05,
            bounce: 0.32,
          });
          this._triggerHitStop(0.048);
          this._triggerTrauma(0.56, { tint: 0xd90429, punchFov: -1.1 });
          fireImpactOnce();
        }

        const flicker = 1.0 + 0.16 * Math.sin(fx.age * 58.0);
        lightSlot.light.intensity = Math.max(0, 32 * (1 - t) * (1 - t) * flicker);
      },
      cleanup: () => {
        fireImpactOnce();
        for (const sp of spikes) this._releaseMesh(sp.slot);
        this._releaseLight(lightSlot);
      },
    });
  }

  /**
   * 2) Red-Fang Orc Legion: Bloodlust Wardrum Roar (嗜血战鼓咆哮)
   *    Ground-shaking blood-crimson shockwave torus rings empowering nearby Orcs & Wargs.
   */
  _spawnRedfangBloodlustWardrumVfx(origin, _target, fireImpactOnce) {
    const floorY = origin.y - 0.88;
    const center = { x: origin.x, y: floorY, z: origin.z };

    const primaryWave = this._acquireMesh(this.geos.sonicTorusXZ, 0xdc2626, 2.35, 0.95, true);
    const secondaryWave = this._acquireMesh(this.geos.ringXZ, 0x7f1d1d, 1.85, 0.88, true);
    const bloodPillar = this._acquireMesh(this.geos.openPillar, 0xef4444, 2.05, 0.76, true);
    primaryWave.mesh.position.set(origin.x, floorY + 0.14, origin.z);
    secondaryWave.mesh.position.set(origin.x, floorY + 0.06, origin.z);
    bloodPillar.mesh.position.set(origin.x, floorY + 1.15, origin.z);

    const lightSlot = this._acquireLight(0xdc2626, 26, 10.6, 2.0);
    lightSlot.light.position.set(origin.x, origin.y + 0.5, origin.z);

    this.fineParticles.emitBurst(origin, 46, [0xdc2626, 0x991b1b, 0xf97316, 0x450a0a], {
      speedMin: 3.0,
      speedMax: 8.6,
      upwardBias: 2.6,
      gravity: -8.5,
      scale: 1.3,
      life: 0.62,
      hdrBoost: 2.2,
      floorY: floorY + 0.04,
      bounce: 0.35,
    });
    this._triggerTrauma(0.52, { tint: 0xb91c1c, punchFov: -1.3 });
    fireImpactOnce();

    this._activeEffects.push({
      age: 0,
      duration: 0.64,
      update: (dt, fx) => {
        const t = THREE.MathUtils.clamp(fx.age / fx.duration, 0, 1);
        const r = 0.4 + 6.1 * easeOutCubic(t);
        primaryWave.mesh.scale.set(r, 1.3, r);
        primaryWave.mat.opacity = 0.95 * (1 - t);
        secondaryWave.mesh.scale.setScalar(r * 0.88);
        secondaryWave.mat.opacity = 0.86 * (1 - t);
        bloodPillar.mesh.scale.set(1.25 + t * 1.4, 2.3 * (1 - t * 0.35), 1.25 + t * 1.4);
        bloodPillar.mesh.rotation.y += dt * 4.5;
        bloodPillar.mat.opacity = 0.74 * (1 - t);
        lightSlot.light.intensity = Math.max(0, 26 * (1 - t) * (1 - t));
      },
      cleanup: () => {
        this._releaseMesh(primaryWave);
        this._releaseMesh(secondaryWave);
        this._releaseMesh(bloodPillar);
        this._releaseLight(lightSlot);
      },
    });
  }

  /**
   * 3) Sunken-Bell Undead Scourge: Nether-Bell Soul-Reaping Deathfog (冥钟摄魂死雾)
   *    Ground-hugging churning ghastly pale-green ghost fog rings & cold necrotic chill.
   */
  _spawnSunkenBellSoulDeathfogVfx(_origin, target, fireImpactOnce) {
    const floorY = target.y - 0.88;
    const fogRings = [
      this._acquireMesh(this.geos.ringXZ, 0x4ade80, 1.95, 0.86, true),
      this._acquireMesh(this.geos.discXZ, 0x064e3b, 1.15, 0.68, false),
      this._acquireMesh(this.geos.sonicTorusXZ, 0xa7f3d0, 2.15, 0.82, true),
    ];
    const bellWave = this._acquireMesh(this.geos.openPillar, 0x10b981, 1.85, 0.72, true);
    fogRings[0].mesh.position.set(target.x, floorY + 0.10, target.z);
    fogRings[1].mesh.position.set(target.x, floorY + 0.05, target.z);
    fogRings[2].mesh.position.set(target.x, floorY + 0.22, target.z);
    bellWave.mesh.position.set(target.x, floorY + 0.85, target.z);

    const fogLobes = [];
    for (let i = 0; i < 5; i++) {
      const lobe = this._acquireMesh(this.geos.sphereSmooth, i % 2 === 0 ? 0x10b981 : 0x34d399, 1.55, 0.55, true);
      fogLobes.push(lobe);
    }

    const lightSlot = this._acquireLight(0x34d399, 22, 10.2, 2.0);
    lightSlot.light.position.set(target.x, floorY + 0.9, target.z);

    this._activeEffects.push({
      age: 0,
      duration: 0.88,
      impacted: false,
      wispAcc: 0,
      update: (dt, fx) => {
        const t = THREE.MathUtils.clamp(fx.age / fx.duration, 0, 1);
        const expand = easeOutCubic(Math.min(1, t * 1.4));
        const fade = t > 0.65 ? 1.0 - (t - 0.65) / 0.35 : 1.0;

        fogRings[0].mesh.scale.setScalar(0.5 + 4.0 * expand);
        fogRings[0].mesh.rotation.y += dt * 1.8;
        fogRings[0].mat.opacity = 0.82 * fade;

        fogRings[1].mesh.scale.setScalar(0.6 + 3.8 * expand);
        fogRings[1].mat.opacity = 0.58 * fade;

        fogRings[2].mesh.scale.set(0.4 + 3.6 * expand, 0.8, 0.4 + 3.6 * expand);
        fogRings[2].mat.opacity = 0.76 * fade;

        bellWave.mesh.scale.set(1.1 + expand * 1.8, 1.7 * (1 - t * 0.4), 1.1 + expand * 1.8);
        bellWave.mat.opacity = 0.64 * (1 - t);

        for (let i = 0; i < fogLobes.length; i++) {
          const ang = (i / fogLobes.length) * Math.PI * 2.0 + fx.age * 1.6;
          const rad = (1.1 + (i % 2) * 0.9) * expand;
          const lb = fogLobes[i];
          lb.mesh.position.set(target.x + Math.cos(ang) * rad, floorY + 0.24 + Math.sin(fx.age * 5 + i) * 0.08, target.z + Math.sin(ang) * rad);
          lb.mesh.scale.set(0.95 + expand * 0.7, 0.26, 0.95 + expand * 0.7);
          lb.mat.opacity = 0.48 * fade;
        }

        fx.wispAcc += dt;
        if (fx.wispAcc >= 0.04) {
          fx.wispAcc = 0;
          const a = Math.random() * Math.PI * 2;
          const r = Math.random() * 3.8 * expand;
          _v0.set(target.x + Math.cos(a) * r, floorY + 0.12, target.z + Math.sin(a) * r);
          _v1.set(-Math.sin(a) * 1.1, 0.85 + Math.random() * 0.7, Math.cos(a) * 1.1);
          this.fineParticles.emit(_v0, _v1, Math.random() < 0.5 ? 0x86efac : 0x2dd4bf, {
            scale: 1.45,
            growWithAge: 1.1,
            gravity: 0.4,
            life: 0.48,
            hdrBoost: 1.85,
          });
        }

        if (!fx.impacted && fx.age >= 0.12) {
          fx.impacted = true;
          this._triggerTrauma(0.32, { tint: 0x34d399 });
          fireImpactOnce();
        }
        lightSlot.light.intensity = Math.max(0, 22 * fade * (0.88 + 0.12 * Math.sin(fx.age * 24)));
      },
      cleanup: () => {
        fireImpactOnce();
        for (const r of fogRings) this._releaseMesh(r);
        for (const lb of fogLobes) this._releaseMesh(lb);
        this._releaseMesh(bellWave);
        this._releaseLight(lightSlot);
      },
    });
  }

  /**
   * 4) Frostbone Troll Clan: Subzero Frostbone Earth-Shatter (极北冰骸碎地击)
   *    Fan-shaped cone of surging glacial ice spikes & frost shard spray.
   */
  _spawnFrostboneGlacialShatterVfx(origin, target, fireImpactOnce) {
    const floorY = origin.y - 0.88;
    const dx = target.x - origin.x;
    const dz = target.z - origin.z;
    const yaw = dx * dx + dz * dz > 1e-5 ? Math.atan2(dx, dz) : 0;

    const lightSlot = this._acquireLight(0x38bdf8, 25, 10.6, 2.0);
    lightSlot.light.position.set(origin.x + Math.sin(yaw) * 2.4, floorY + 1.2, origin.z + Math.cos(yaw) * 2.4);

    const iceSpikes = [];
    const rows = 3;
    for (let r = 0; r < rows; r++) {
      const countInRow = 2 + r * 2;
      const dist = 1.4 + r * 1.65;
      const halfFan = 0.28 + r * 0.14;
      for (let k = 0; k < countInRow; k++) {
        const u = countInRow === 1 ? 0 : (k / (countInRow - 1)) * 2 - 1;
        const ang = yaw + u * halfFan;
        const slot = this._acquireMesh(
          this.geos.hexIceSpike,
          (r + k) % 2 === 0 ? 0x38bdf8 : 0xe0f2fe,
          2.15,
          0.94,
          true
        );
        slot.mesh.position.set(origin.x + Math.sin(ang) * dist, floorY - 0.1, origin.z + Math.cos(ang) * dist);
        slot.mesh.rotation.set(0.22, ang, u * -0.16);
        slot.mesh.scale.set(0.55, 0.02, 0.55);
        iceSpikes.push({ slot, maxH: 1.35 + r * 0.42, delay: r * 0.055 });
      }
    }

    this._activeEffects.push({
      age: 0,
      duration: 0.72,
      impacted: false,
      update: (_dt, fx) => {
        const t = THREE.MathUtils.clamp(fx.age / fx.duration, 0, 1);
        const fade = t > 0.70 ? 1.0 - (t - 0.70) / 0.30 : 1.0;

        for (let i = 0; i < iceSpikes.length; i++) {
          const sp = iceSpikes[i];
          const lt = THREE.MathUtils.clamp((fx.age - sp.delay) / 0.18, 0, 1);
          const pop = lt > 0 ? easeOutBack(lt, 1.5) : 0.01;
          sp.slot.mesh.scale.set(0.65 * fade, Math.max(0.02, sp.maxH * pop * fade), 0.65 * fade);
          sp.slot.mat.opacity = 0.94 * fade;
        }

        if (!fx.impacted && fx.age >= 0.12) {
          fx.impacted = true;
          const coneMid = { x: origin.x + Math.sin(yaw) * 3.0, y: floorY + 0.6, z: origin.z + Math.cos(yaw) * 3.0 };
          this.spawnShockRing({ x: coneMid.x, y: floorY, z: coneMid.z }, 3.4, 0x7dd3fc, 0.40, true);
          this.shardParticles.emitBurst(coneMid, 38, [0xe0f2fe, 0x7dd3fc, 0x0284c7], {
            speedMin: 2.5,
            speedMax: 7.6,
            upwardBias: 3.4,
            gravity: -12.5,
            scale: 1.25,
            life: 0.64,
            hdrBoost: 2.3,
            floorY: floorY + 0.04,
            bounce: 0.42,
          });
          this._triggerHitStop(0.045);
          this._triggerTrauma(0.48, { tint: 0x7dd3fc });
          fireImpactOnce();
        }
        lightSlot.light.intensity = Math.max(0, 25 * (1 - t) * (1 - t));
      },
      cleanup: () => {
        fireImpactOnce();
        for (const sp of iceSpikes) this._releaseMesh(sp.slot);
        this._releaseLight(lightSlot);
      },
    });
  }

  /**
   * 5) Blackwake Pirate Shadow Syndicate: Blackpowder Buckshot Smokescreen & Grappling Hook
   *    Muzzle spark detonation + dark gunsmoke veil + taut metallic grappling hook tether & yank!
   */
  _spawnBlackwakeBuckshotGrappleVfx(origin, target, fireImpactOnce) {
    const floorY = origin.y - 0.88;
    const dx = target.x - origin.x;
    const dz = target.z - origin.z;
    const yaw = dx * dx + dz * dz > 1e-5 ? Math.atan2(dx, dz) : 0;

    // Flintlock blackpowder flash & choking dark smoke clouds
    const lightSlot = this._acquireLight(0xff8c1a, 28, 9.8, 2.0);
    lightSlot.light.position.set(origin.x + Math.sin(yaw) * 0.7, origin.y + 0.3, origin.z + Math.cos(yaw) * 0.7);

    const smokeClouds = [];
    for (let i = 0; i < 4; i++) {
      const sm = this._acquireMesh(this.geos.sphereSmooth, i % 2 === 0 ? 0x1f2937 : 0x374151, 0.85, 0.78, false);
      smokeClouds.push(sm);
    }

    const hookHead = this._acquireMesh(this.geos.runicLance, 0xcbd5e1, 1.9, 0.98, true);
    const grappleLine = this._acquireBolt(0x94a3b8, 1.8, 0.95);

    this.fineParticles.emitBurst(lightSlot.light.position, 42, [0xfef08a, 0xf97316, 0xff4500, 0x1f2937], {
      speedMin: 3.2,
      speedMax: 9.8,
      upwardBias: 1.8,
      gravity: -9.5,
      scale: 1.15,
      life: 0.48,
      hdrBoost: 2.4,
      floorY: floorY + 0.04,
      bounce: 0.35,
    });

    this._activeEffects.push({
      age: 0,
      duration: 0.62,
      hooked: false,
      update: (_dt, fx) => {
        const t = THREE.MathUtils.clamp(fx.age / fx.duration, 0, 1);
        const shootT = THREE.MathUtils.clamp(fx.age / 0.20, 0, 1);
        const yankT = fx.age > 0.22 ? THREE.MathUtils.clamp((fx.age - 0.22) / 0.34, 0, 1) : 0;

        // Billowing blackpowder gunsmoke screen around pirate
        for (let i = 0; i < smokeClouds.length; i++) {
          const ang = yaw + (i - 1.5) * 0.65;
          const sc = smokeClouds[i];
          sc.mesh.position.set(
            origin.x + Math.sin(ang) * (0.5 + t * 1.6),
            origin.y - 0.1 + t * (0.65 + i * 0.15),
            origin.z + Math.cos(ang) * (0.5 + t * 1.6)
          );
          sc.mesh.scale.setScalar(0.55 + t * 1.35);
          sc.mat.opacity = 0.72 * (1 - t * 0.85);
        }

        // Grappling hook projectile out -> taut yank inward
        if (yankT <= 0) {
          _v0.lerpVectors(origin, target, shootT);
        } else {
          _v0.lerpVectors(target, origin, yankT * 0.55);
        }
        hookHead.mesh.position.copy(_v0);
        _e0.set(Math.PI * 0.5, yaw, 0, 'YXZ');
        hookHead.mesh.quaternion.setFromEuler(_e0);
        hookHead.mesh.scale.set(0.55, 0.85, 0.55);

        this._writeJaggedBoltPoints(grappleLine, origin, _v0, yankT > 0 ? 0.015 : 0.08, 0, 0);
        grappleLine.mat.opacity = 0.95 * (1 - Math.max(0, (t - 0.75) / 0.25));

        if (!fx.hooked && shootT >= 1.0) {
          fx.hooked = true;
          this.fineParticles.emitBurst(target, 26, [0xe2e8f0, 0xfef08a, 0xf97316], {
            speedMin: 2.0,
            speedMax: 5.6,
            upwardBias: 1.8,
            scale: 1.1,
            life: 0.36,
            hdrBoost: 2.2,
          });
          this._triggerHitStop(0.042);
          this._triggerTrauma(0.36, { tint: 0xf97316 });
          fireImpactOnce();
        }

        lightSlot.light.intensity = Math.max(0, 28 * Math.pow(1 - Math.min(1, fx.age / 0.28), 2));
      },
      cleanup: () => {
        fireImpactOnce();
        for (const sc of smokeClouds) this._releaseMesh(sc);
        this._releaseMesh(hookHead);
        this._releaseBolt(grappleLine);
        this._releaseLight(lightSlot);
      },
    });
  }

  /**
   * Mount VFX A: Armored Warhorse / Travel Horse Opening Cavalry Charge Shockwave
   */
  _spawnMountWarhorseChargeVfx(origin, target, fireImpactOnce) {
    const floorY = target.y - 0.88;
    const dx = target.x - origin.x;
    const dz = target.z - origin.z;
    const yaw = dx * dx + dz * dz > 1e-5 ? Math.atan2(dx, dz) : 0;

    const shockWave = this._acquireMesh(this.geos.crescentWave, 0xffb703, 2.5, 0.96, true);
    const impactStar = this._acquireMesh(this.geos.breakStar, 0xfff3b0, 2.7, 0.98, true);
    const lightSlot = this._acquireLight(0xff9e1b, 30, 11.4, 2.0);
    lightSlot.light.position.set(target.x, target.y + 0.4, target.z);

    this.spawnShockRing({ x: target.x, y: floorY, z: target.z }, 3.5, 0xff9e1b, 0.42, false);
    this.fineParticles.emitBurst(target, 56, [0xfffbeb, 0xfbbf24, 0xf97316, 0xe2e8f0], {
      speedMin: 3.2,
      speedMax: 9.6,
      upwardBias: 3.4,
      gravity: -13.0,
      scale: 1.25,
      life: 0.58,
      hdrBoost: 2.5,
      floorY: floorY + 0.04,
      bounce: 0.52,
    });
    this._triggerHitStop(0.055);
    this._triggerTrauma(0.54, { tint: 0xfbbf24, punchFov: -1.3 });
    fireImpactOnce();

    this._activeEffects.push({
      age: 0,
      duration: 0.48,
      update: (_dt, fx) => {
        const t = THREE.MathUtils.clamp(fx.age / fx.duration, 0, 1);
        const u = easeOutCubic(t);
        shockWave.mesh.position.set(target.x + Math.sin(yaw) * u * 1.4, target.y, target.z + Math.cos(yaw) * u * 1.4);
        shockWave.mesh.rotation.set(0, yaw, 0);
        shockWave.mesh.scale.setScalar(0.9 + u * 1.35);
        shockWave.mat.opacity = 0.95 * (1 - t);

        impactStar.mesh.position.copy(target);
        impactStar.mesh.rotation.set(0.1, yaw, t * 1.4);
        impactStar.mesh.scale.setScalar(0.75 + u * 0.9);
        impactStar.mat.opacity = 0.96 * (1 - t);

        lightSlot.light.intensity = Math.max(0, 30 * (1 - t) * (1 - t));
      },
      cleanup: () => {
        this._releaseMesh(shockWave);
        this._releaseMesh(impactStar);
        this._releaseLight(lightSlot);
      },
    });
  }

  /**
   * Mount VFX B: Highway / Wagon-Road Mounted Breakout Dust & Wind Wake
   */
  _spawnMountRoadBreakoutVfx(origin, target, fireImpactOnce) {
    const floorY = origin.y - 0.88;
    this.spawnShockRing({ x: origin.x, y: floorY, z: origin.z }, 3.2, 0xfef08a, 0.38, true);
    this.fineParticles.emitBurst({ x: origin.x, y: floorY + 0.25, z: origin.z }, 44, [0xd6d3d1, 0xa8a29e, 0xfef08a], {
      speedMin: 2.0,
      speedMax: 6.4,
      upwardBias: 1.9,
      gravity: -4.5,
      scale: 1.5,
      growWithAge: 1.1,
      life: 0.62,
      hdrBoost: 1.4,
    });
    fireImpactOnce();
    this.spawnShockRing({ x: target.x, y: floorY, z: target.z }, 2.4, 0xe2e8f0, 0.45, true);
  }

  /**
   * Mount VFX C: Perimeter Pack-Donkey Pannier Free Supply Toss & Restorative Aura
   */
  _spawnMountPackDonkeySupplyVfx(origin, target, fireImpactOnce) {
    const pouch = this._acquireMesh(this.geos.unitVoxel, 0xd97706, 1.8, 0.98, false);
    const lotus = this._acquireMesh(this.geos.lotusMandala, 0x4ade80, 2.3, 0.0, true);
    lotus.mesh.visible = false;

    const flight = 0.28;
    this._activeEffects.push({
      age: 0,
      duration: 0.68,
      landed: false,
      update: (dt, fx) => {
        if (fx.age < flight) {
          const u = fx.age / flight;
          _v0.lerpVectors(origin, target, u);
          _v0.y += Math.sin(u * Math.PI) * 2.2;
          pouch.mesh.position.copy(_v0);
          pouch.mesh.scale.setScalar(2.2);
          pouch.mesh.rotation.x += dt * 9.0;
        } else {
          if (!fx.landed) {
            fx.landed = true;
            pouch.mesh.visible = false;
            lotus.mesh.visible = true;
            lotus.mesh.position.set(target.x, target.y - 0.82, target.z);
            this.fineParticles.emitBurst(target, 32, [0x86efac, 0xfef08a, 0xffffff], {
              speedMin: 1.2,
              speedMax: 3.8,
              upwardBias: 2.6,
              gravity: -3.5,
              scale: 1.15,
              life: 0.52,
              hdrBoost: 2.3,
            });
            fireImpactOnce();
          }
          const pt = THREE.MathUtils.clamp((fx.age - flight) / 0.40, 0, 1);
          lotus.mesh.scale.setScalar(0.4 + 1.35 * easeOutCubic(pt));
          lotus.mesh.rotation.y += dt * 2.8;
          lotus.mat.opacity = 0.92 * (1 - pt);
        }
      },
      cleanup: () => {
        fireImpactOnce();
        this._releaseMesh(pouch);
        this._releaseMesh(lotus);
      },
    });
  }

  /**
   * Mount VFX D: Royal Griffon / Frost Wyvern High-Altitude Diving Wingblast
   */
  _spawnMountGriffonWingblastVfx(origin, target, fireImpactOnce) {
    const floorY = target.y - 0.88;
    const diveStart = new THREE.Vector3(origin.x, Math.max(origin.y, target.y + 6.5), origin.z);
    const diveLance = this._acquireMesh(this.geos.openPillar, 0xe0f2fe, 2.4, 0.9, true);
    const galeTorus = this._acquireMesh(this.geos.sonicTorusXZ, 0x7dd3fc, 2.3, 0.0, true);
    galeTorus.mesh.visible = false;

    const lightSlot = this._acquireLight(0x7dd3fc, 28, 12.0, 2.0);
    lightSlot.light.position.set(target.x, target.y + 1.2, target.z);

    const diveTime = 0.20;
    this._activeEffects.push({
      age: 0,
      duration: 0.66,
      slammed: false,
      update: (_dt, fx) => {
        if (fx.age < diveTime) {
          const u = easeInCubic(fx.age / diveTime);
          _v0.lerpVectors(diveStart, target, u);
          diveLance.mesh.position.copy(_v0);
          diveLance.mesh.scale.set(0.65, 2.8, 0.65);
        } else {
          if (!fx.slammed) {
            fx.slammed = true;
            diveLance.mesh.visible = false;
            galeTorus.mesh.visible = true;
            galeTorus.mesh.position.set(target.x, floorY + 0.16, target.z);
            this.spawnShockRing({ x: target.x, y: floorY, z: target.z }, 5.4, 0xe0f2fe, 0.46, false);
            this.fineParticles.emitBurst(target, 58, [0xffffff, 0xe0f2fe, 0x7dd3fc, 0xfef08a], {
              speedMin: 3.5,
              speedMax: 10.2,
              upwardBias: 3.8,
              gravity: -9.5,
              scale: 1.35,
              life: 0.64,
              hdrBoost: 2.35,
              floorY: floorY + 0.04,
              bounce: 0.4,
            });
            this._triggerHitStop(0.052);
            this._triggerTrauma(0.58, { tint: 0xbae6fd, punchFov: -1.4 });
            fireImpactOnce();
          }
          const pt = THREE.MathUtils.clamp((fx.age - diveTime) / 0.46, 0, 1);
          const r = 0.6 + 5.0 * easeOutCubic(pt);
          galeTorus.mesh.scale.set(r, 1.4, r);
          galeTorus.mat.opacity = 0.94 * (1 - pt);
          lightSlot.light.intensity = Math.max(0, 28 * (1 - pt) * (1 - pt));
        }
      },
      cleanup: () => {
        fireImpactOnce();
        this._releaseMesh(diveLance);
        this._releaseMesh(galeTorus);
        this._releaseLight(lightSlot);
      },
    });
  }

  update(dt) {
    for (let i = this._activeEffects.length - 1; i >= 0; i--) {
      const fx = this._activeEffects[i];
      fx.age += dt;
      fx.update(dt, fx);
      if (fx.age >= fx.duration) {
        fx.cleanup?.();
        const last = this._activeEffects.length - 1;
        if (i < last) this._activeEffects[i] = this._activeEffects[last];
        this._activeEffects.pop();
      }
    }

    for (let i = this._hitFlashes.length - 1; i >= 0; i--) {
      const f = this._hitFlashes[i];
      f.age += dt;
      if (f.age >= f.duration) {
        this._restoreHitFlash(f);
        this._hitFlashes.splice(i, 1);
        continue;
      }
      const norm = f.age / f.duration;
      const pulse = Math.sin((1.0 - norm) * Math.PI * 0.5);
      for (const r of f.records) {
        r.mat.emissive.copy(r.origEmissive).lerp(f.flashColor, pulse * 0.62);
        if (typeof r.mat.emissiveIntensity === 'number') {
          r.mat.emissiveIntensity = THREE.MathUtils.lerp(r.origIntensity, Math.min(0.45, f.peakIntensity), pulse);
        }
      }
    }

    this.pointLightRig.update(dt);
    this.bossTelegraphs.update(dt);
    this.fineParticles.update(dt);
    this.shardParticles.update(dt);
    this.voxelBlocks.update(dt);
  }

  setEnvironmentEnclosureMode(mode = 'open_field') {
    return this.pointLightRig.setEnclosureMode(mode);
  }

  evaluateSpellIlluminanceAtPoint(probePos, options = {}) {
    this.pointLightRig.rebalanceClusterExposure();
    return this.pointLightRig.evaluateIlluminanceAtPoint(probePos, options);
  }

  getActiveVfxDiagnostics() {
    let busyMeshes = 0;
    for (let i = 0; i < this._meshPool.length; i++) {
      if (this._meshPool[i].busy) busyMeshes++;
    }
    let busyBolts = 0;
    for (let i = 0; i < this._boltPool.length; i++) {
      if (this._boltPool[i].busy) busyBolts++;
    }
    let busySigilMeshes = 0;
    for (let i = 0; i < this._sigilPool.length; i++) {
      if (this._sigilPool[i].busy) busySigilMeshes++;
    }
    let busyVolumeMeshes = 0;
    for (let i = 0; i < this._volumePool.length; i++) {
      if (this._volumePool[i].busy) busyVolumeMeshes++;
    }
    let busyBeamMeshes = 0;
    for (let i = 0; i < this._beamPool.length; i++) {
      if (this._beamPool[i].busy) busyBeamMeshes++;
    }
    return {
      activeEffects: this._activeEffects.length,
      busyMeshes,
      busyBolts,
      busySigilMeshes,
      busyVolumeMeshes,
      busyBeamMeshes,
      activeLights: this.pointLightRig.getActiveCount(),
      busyLights: this.pointLightRig.getBusyCount(),
      maxPooledLights: this.pointLightRig.maxLights,
      activeFineParticles: this.fineParticles._activeCount,
      activeShardParticles: this.shardParticles._activeCount,
      activeVoxelBlocks: this.voxelBlocks._activeCount,
    };
  }

  clearAll() {
    for (let i = this._activeEffects.length - 1; i >= 0; i--) {
      this._activeEffects[i].cleanup?.();
    }
    this._activeEffects.length = 0;
    for (let i = 0; i < this._meshPool.length; i++) {
      const s = this._meshPool[i];
      s.busy = false;
      s.ownerLease = null;
      s.mesh.visible = false;
    }
    for (let i = 0; i < this._boltPool.length; i++) {
      const b = this._boltPool[i];
      b.busy = false;
      b.ownerLease = null;
      b.line.visible = false;
    }
    for (const pool of [this._sigilPool, this._volumePool, this._beamPool]) {
      for (let i = 0; i < pool.length; i++) {
        const s = pool[i];
        s.busy = false;
        s.ownerLease = null;
        s.mesh.visible = false;
      }
    }
    for (let i = this._hitFlashes.length - 1; i >= 0; i--) {
      this._restoreHitFlash(this._hitFlashes[i]);
    }
    this._hitFlashes.length = 0;
    this.pointLightRig.clearAll();
    this.bossTelegraphs.clearAll();
    this.fineParticles.clear();
    this.shardParticles.clear();
    this.voxelBlocks.clear();
  }

  dispose() {
    this.clearAll();
    this.bossTelegraphs.dispose();
    this.pointLightRig.dispose();

    for (const slot of this._meshPool) {
      this.root.remove(slot.mesh);
      slot.mat.dispose();
    }
    this._dummySinkMat.dispose();

    for (const pool of [this._sigilPool, this._volumePool, this._beamPool]) {
      for (const slot of pool) {
        this.root.remove(slot.mesh);
        slot.mat.dispose();
      }
    }

    for (const b of this._boltPool) {
      this.root.remove(b.line);
      b.geom.dispose();
      b.mat.dispose();
    }
    this._dummySinkBoltGeom.dispose();
    this._dummySinkBoltMat.dispose();

    this.fineParticles.dispose();
    this.shardParticles.dispose();
    this.voxelBlocks.dispose();
    this.geos.dispose();
  }
}

/* ============================================================================
 * 4. KinematicActionChoreographer3D — 3-Stage Combat Kinematics & Life Actions
 * ========================================================================== */

function createPooledFishingRodProp() {
  const g = new THREE.Group();
  g.name = 'prop_micro_voxel_fishing_rod';

  const corkMat = new THREE.MeshStandardMaterial({ color: 0xc2956e, roughness: 0.85 });
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x5c2d0c, roughness: 0.65 });
  const tipMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.4, metalness: 0.5 });

  const grip = new THREE.Mesh(buildMicroVoxelBoxGeo(0.055, 0.055, 0.34), corkMat);
  grip.position.set(0, -0.28, 0.12);

  const reel = new THREE.Mesh(buildMicroVoxelBoxGeo(0.075, 0.075, 0.075), tipMat);
  reel.position.set(0, -0.32, 0.24);

  const shaftLower = new THREE.Mesh(buildMicroVoxelBoxGeo(0.038, 0.038, 0.68), woodMat);
  shaftLower.position.set(0, -0.18, 0.58);
  shaftLower.rotation.x = -0.22;

  const shaftUpper = new THREE.Mesh(buildMicroVoxelBoxGeo(0.024, 0.024, 0.72), woodMat);
  shaftUpper.position.set(0, 0.02, 1.18);
  shaftUpper.rotation.x = -0.34;

  const tipAnchor = new THREE.Object3D();
  tipAnchor.name = 'fishingRodTip';
  tipAnchor.position.set(0, 0.15, 1.52);

  g.add(grip, reel, shaftLower, shaftUpper, tipAnchor);
  g.userData.tipAnchor = tipAnchor;
  g.userData.disposeProp = () => {
    grip.geometry.dispose();
    reel.geometry.dispose();
    shaftLower.geometry.dispose();
    shaftUpper.geometry.dispose();
    corkMat.dispose();
    woodMat.dispose();
    tipMat.dispose();
  };
  return g;
}

function createPooledWoodenLadleProp() {
  const g = new THREE.Group();
  g.name = 'prop_micro_voxel_cooking_ladle';
  const oakMat = new THREE.MeshStandardMaterial({ color: 0x854d0e, roughness: 0.78 });
  const stewMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b });

  const handle = new THREE.Mesh(buildMicroVoxelBoxGeo(0.04, 0.04, 0.56), oakMat);
  handle.position.set(0, -0.26, 0.22);
  handle.rotation.x = 0.45;

  const bowl = new THREE.Mesh(buildMicroVoxelBoxGeo(0.12, 0.07, 0.12), oakMat);
  bowl.position.set(0, -0.39, 0.48);

  const broth = new THREE.Mesh(buildMicroVoxelBoxGeo(0.09, 0.02, 0.09), stewMat);
  broth.position.set(0, -0.35, 0.48);

  g.add(handle, bowl, broth);
  g.userData.disposeProp = () => {
    handle.geometry.dispose();
    bowl.geometry.dispose();
    broth.geometry.dispose();
    oakMat.dispose();
    stewMat.dispose();
  };
  return g;
}

function buildSteppedMicroVoxelArrowHeadGeo() {
  const positions = [];
  pushMicroVoxelBox(positions, -0.046, -0.020, -0.04, 0.046, 0.020, 0.01);
  pushMicroVoxelBox(positions, -0.028, -0.015, 0.01, 0.028, 0.015, 0.06);
  pushMicroVoxelBox(positions, -0.012, -0.010, 0.06, 0.012, 0.010, 0.11);
  return finalizeMicroVoxelGeometry(positions);
}

function createPooledFeatheredArrow() {
  const g = new THREE.Group();
  const shaftGeom = buildMicroVoxelBoxGeo(0.028, 0.028, 0.74);
  const headGeom = buildSteppedMicroVoxelArrowHeadGeo();
  const vaneGeom = buildMicroVoxelBoxGeo(0.012, 0.075, 0.15);

  const shaftMat = new THREE.MeshBasicMaterial({ color: 0xd6a87c });
  const headMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0xe2e8f0).multiplyScalar(1.9) });
  const vaneMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0xfef08a).multiplyScalar(1.85) });

  const shaft = new THREE.Mesh(shaftGeom, shaftMat);
  const head = new THREE.Mesh(headGeom, headMat);
  head.position.z = 0.39;

  const vane1 = new THREE.Mesh(vaneGeom, vaneMat);
  vane1.position.set(0, 0.025, -0.28);
  const vane2 = new THREE.Mesh(vaneGeom, vaneMat);
  vane2.rotation.z = (Math.PI * 2) / 3;
  vane2.position.set(0.022, -0.012, -0.28);
  const vane3 = new THREE.Mesh(vaneGeom, vaneMat);
  vane3.rotation.z = -(Math.PI * 2) / 3;
  vane3.position.set(-0.022, -0.012, -0.28);

  g.add(shaft, head, vane1, vane2, vane3);
  g.visible = false;
  g.userData.disposeArrow = () => {
    shaftGeom.dispose();
    headGeom.dispose();
    vaneGeom.dispose();
    shaftMat.dispose();
    headMat.dispose();
    vaneMat.dispose();
  };
  return g;
}

export function resolveActorJoints(actorGroup) {
  if (!actorGroup) return null;
  if (actorGroup.userData?._resolvedKinematicRig) {
    return actorGroup.userData._resolvedKinematicRig;
  }

  const rig = actorGroup.userData?.rig || null;
  const torsoMesh =
    rig?.torsoMesh || actorGroup.torsoMesh || actorGroup.getObjectByName?.('torsoMesh') || null;
  const headPivot =
    rig?.headPivot || actorGroup.headPivot || actorGroup.getObjectByName?.('headPivot') || null;
  const leftArmPivot =
    rig?.leftArmPivot || actorGroup.leftArmPivot || actorGroup.getObjectByName?.('leftArmPivot') || null;
  const rightArmPivot =
    rig?.rightArmPivot || actorGroup.rightArmPivot || actorGroup.getObjectByName?.('rightArmPivot') || null;
  const leftLegPivot =
    rig?.leftLegPivot || actorGroup.leftLegPivot || actorGroup.getObjectByName?.('leftLegPivot') || null;
  const rightLegPivot =
    rig?.rightLegPivot || actorGroup.rightLegPivot || actorGroup.getObjectByName?.('rightLegPivot') || null;

  const resolved = {
    root: actorGroup,
    torsoMesh,
    headPivot,
    leftArmPivot,
    rightArmPivot,
    leftLegPivot,
    rightLegPivot,
    baseTorsoY: rig?.baseTorsoY ?? torsoMesh?.position.y ?? 0.672,
    baseHeadY: rig?.baseHeadY ?? headPivot?.position.y ?? 1.26,
    baseShoulderY: rig?.baseShoulderY ?? rightArmPivot?.position.y ?? 1.176,
    baseHipY: rig?.baseHipY ?? rightLegPivot?.position.y ?? 0.672,
    restTorsoPitch: rig?.restTorsoPitch ?? torsoMesh?.rotation.x ?? 0,
    restHeadPitch: rig?.restHeadPitch ?? headPivot?.rotation.x ?? 0,
    restLArmX: rig?.restLArmX ?? leftArmPivot?.rotation.x ?? 0,
    restRArmX: rig?.restRArmX ?? rightArmPivot?.rotation.x ?? 0,
  };

  if (actorGroup.userData) {
    actorGroup.userData._resolvedKinematicRig = resolved;
  }
  return resolved;
}

export class KinematicActionChoreographer3D {
  constructor(rootGroup, options = {}) {
    this.root = rootGroup;
    this.slashRibbons = options.slashRibbons || null;
    this.spellDirector = options.spellDirector || null;
    this.onHitStop = options.onHitStop || null;
    this.onCameraTrauma = options.onCameraTrauma || null;

    this._activeActors = new Map();
    this._activeArrows = [];
    this._hitStopRemaining = 0;

    // Pre-allocated 3D Feathered Arrow Pool (10 arrows)
    this._arrowPool = [];
    for (let i = 0; i < 10; i++) {
      const arrow = createPooledFeatheredArrow();
      if (this.root) this.root.add(arrow);
      this._arrowPool.push({ mesh: arrow, busy: false });
    }

    // Pre-allocated Dual-Layer Spinning 3D Arcane Magic Circle Pool (6 sets)
    this._circlePool = [];
    const outerGeo = buildArcaneMagicCircleOuterGeometry();
    const innerGeo = buildArcaneMagicCircleInnerHexagramGeometry();
    this._circleGeos = [outerGeo, innerGeo];

    for (let i = 0; i < 6; i++) {
      const outerMat = new THREE.MeshBasicMaterial({
        color: new THREE.Color(0x38bdf8).multiplyScalar(2.4),
        transparent: true,
        opacity: 0.95,
        side: THREE.DoubleSide,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      const innerMat = new THREE.MeshBasicMaterial({
        color: new THREE.Color(0xfbbf24).multiplyScalar(2.6),
        transparent: true,
        opacity: 0.95,
        side: THREE.DoubleSide,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      const outerMesh = new THREE.Mesh(outerGeo, outerMat);
      const innerMesh = new THREE.Mesh(innerGeo, innerMat);
      const holder = new THREE.Group();
      holder.add(outerMesh, innerMesh);
      holder.visible = false;
      if (this.root) this.root.add(holder);
      this._circlePool.push({ holder, outerMesh, innerMesh, outerMat, innerMat, busy: false });
    }

    // Pre-allocated 3D Micro-Voxel Life Props (4 fishing rods + 4 cooking ladles)
    this._rodPool = [];
    this._ladlePool = [];
    for (let i = 0; i < 4; i++) {
      this._rodPool.push({ prop: createPooledFishingRodProp(), busy: false });
      this._ladlePool.push({ prop: createPooledWoodenLadleProp(), busy: false });
    }
  }

  _acquireArrow() {
    for (const s of this._arrowPool) {
      if (!s.busy) {
        s.busy = true;
        s.mesh.visible = true;
        return s;
      }
    }
    const s = this._arrowPool[0];
    s.busy = true;
    s.mesh.visible = true;
    return s;
  }

  _acquireMagicCircle(colorOuter = 0x38bdf8, colorInner = 0xfef08a) {
    let slot = this._circlePool.find((c) => !c.busy) || this._circlePool[0];
    slot.busy = true;
    slot.outerMat.color.setHex(colorOuter).multiplyScalar(2.45);
    slot.innerMat.color.setHex(colorInner).multiplyScalar(2.65);
    slot.holder.visible = true;
    return slot;
  }

  _acquireProp(pool) {
    let slot = pool.find((p) => !p.busy);
    if (!slot) {
      slot = pool[0];
      if (slot.prop.parent) slot.prop.parent.remove(slot.prop);
    }
    slot.busy = true;
    return slot;
  }

  _cleanupEntry(entry) {
    if (!entry) return;
    const { joints, appliedOffset } = entry;
    if (joints?.root) {
      // Remove exact delta-accumulated root offset so character returns with zero drift
      joints.root.position.sub(appliedOffset);
      appliedOffset.set(0, 0, 0);
      if (joints.root.userData) {
        joints.root.userData.kinematicActionActive = false;
      }
      this._applyPoseToJoints(joints, {
        torsoPitch: joints.restTorsoPitch,
        torsoYaw: 0,
        torsoRoll: 0,
        headX: joints.restHeadPitch,
        headY: 0,
        lArmX: joints.restLArmX,
        lArmY: 0,
        lArmZ: -0.06,
        rArmX: joints.restRArmX,
        rArmY: 0,
        rArmZ: 0.06,
        lLegX: 0,
        rLegX: 0,
        bobY: 0,
      });
    }
    if (entry.circleSlot) {
      entry.circleSlot.busy = false;
      entry.circleSlot.holder.visible = false;
      entry.circleSlot = null;
    }
    if (entry.propSlot) {
      if (entry.propSlot.prop.parent) {
        entry.propSlot.prop.parent.remove(entry.propSlot.prop);
      }
      entry.propSlot.busy = false;
      entry.propSlot = null;
    }
  }

  _applyPoseToJoints(joints, pose) {
    if (joints.torsoMesh) {
      joints.torsoMesh.rotation.set(
        pose.torsoPitch ?? joints.restTorsoPitch,
        pose.torsoYaw ?? 0,
        pose.torsoRoll ?? 0
      );
      joints.torsoMesh.position.y = joints.baseTorsoY + (pose.bobY ?? 0);
    }
    if (joints.headPivot) {
      joints.headPivot.rotation.set(pose.headX ?? joints.restHeadPitch, pose.headY ?? 0, 0);
      joints.headPivot.position.y = joints.baseHeadY + (pose.bobY ?? 0);
    }
    if (joints.leftArmPivot) {
      joints.leftArmPivot.rotation.set(
        pose.lArmX ?? joints.restLArmX,
        pose.lArmY ?? 0,
        pose.lArmZ ?? -0.06
      );
      joints.leftArmPivot.position.y = joints.baseShoulderY + (pose.bobY ?? 0);
    }
    if (joints.rightArmPivot) {
      joints.rightArmPivot.rotation.set(
        pose.rArmX ?? joints.restRArmX,
        pose.rArmY ?? 0,
        pose.rArmZ ?? 0.06
      );
      joints.rightArmPivot.position.y = joints.baseShoulderY + (pose.bobY ?? 0);
    }
    if (joints.leftLegPivot) {
      joints.leftLegPivot.rotation.x = pose.lLegX ?? 0;
      joints.leftLegPivot.position.y = joints.baseHipY + Math.max(0, (pose.bobY ?? 0) * 0.5);
    }
    if (joints.rightLegPivot) {
      joints.rightLegPivot.rotation.x = pose.rLegX ?? 0;
      joints.rightLegPivot.position.y = joints.baseHipY + Math.max(0, (pose.bobY ?? 0) * 0.5);
    }
  }

  isPlaying(actorGroup) {
    return Boolean(actorGroup && this._activeActors.has(actorGroup.uuid));
  }

  solveMeleeStandoff(attackerOrPos, targetOrGroup, options = {}) {
    return computeKinematicMeleeStandoff3D(attackerOrPos, targetOrGroup, options);
  }

  spawnIsekaiAndCulinaryVfx3D(kindOrActionId, fromPos, toPos, onImpact, options = {}) {
    if (this.spellDirector && typeof this.spellDirector.spawnIsekaiAndCulinaryVfx3D === 'function') {
      return this.spellDirector.spawnIsekaiAndCulinaryVfx3D(
        kindOrActionId,
        fromPos,
        toPos,
        onImpact,
        options
      );
    }
    return Promise.resolve(null);
  }

  getEquippedFishingRodTipWorld(actorGroup, outVec = new THREE.Vector3()) {
    const entry = actorGroup ? this._activeActors.get(actorGroup.uuid) : null;
    const tipObj = entry?.propSlot?.prop?.userData?.tipAnchor;
    if (tipObj) {
      actorGroup.updateMatrixWorld(true);
      return tipObj.getWorldPosition(outVec);
    }
    const joints = resolveActorJoints(actorGroup);
    if (joints?.rightArmPivot) {
      actorGroup.updateMatrixWorld(true);
      joints.rightArmPivot.getWorldPosition(outVec);
      const yaw = actorGroup.rotation.y;
      outVec.x += Math.sin(yaw) * 1.15;
      outVec.y += 0.35;
      outVec.z += Math.cos(yaw) * 1.15;
      return outVec;
    }
    return copyVec3(outVec, actorGroup?.position, 1.35);
  }

  /**
   * Plays a multi-keyframe kinematic combat or life choreography on any 3D actorGroup.
   *
   * Supported actionIds:
   * - Combat: 'lunge_slash', 'heavy_cleave', 'shield_bash', 'bow_draw_release', 'arcane_chant_cast', 'hit_recoil'
   * - Life & Guild: 'fishing_cast', 'fishing_struggle', 'fishing_catch_cheer', 'cooking_stir', 'guild_salute'
   */
  playAction(actorGroup, actionId, options = {}) {
    const joints = resolveActorJoints(actorGroup);
    if (!joints) return Promise.resolve();

    // Cleanly reset any previous running choreography on this actor
    if (this._activeActors.has(actorGroup.uuid)) {
      const prev = this._activeActors.get(actorGroup.uuid);
      this._cleanupEntry(prev);
      prev.resolve?.();
      this._activeActors.delete(actorGroup.uuid);
    }

    const rawNorm = String(actionId || 'lunge_slash')
      .toLowerCase()
      .trim()
      .replace(/[\s-]+/g, '_');
    const norm =
      rawNorm === 'cavalry_charge_strike' || rawNorm === 'act_warhorse_cavalry_charge'
        ? 'heavy_cleave'
        : rawNorm === 'griffon_sky_dive' || rawNorm === 'act_aerial_raptor_wingblast'
          ? 'heavy_cleave'
          : rawNorm === 'wardrum_roar' ||
              rawNorm === 'hostile_redfang_bloodlust_wardrum' ||
              rawNorm === 'vfx_true_eye_hexagram_appraisal' ||
              rawNorm === 'vfx_lagrange_astrolabe_time_stasis' ||
              rawNorm === 'vfx_wormwood_pacify_incense_cloud'
            ? 'arcane_chant_cast'
            : rawNorm === 'vfx_dungeon_meshi_hotpot_aroma_burst'
              ? 'cooking_stir'
              : rawNorm === 'vfx_holy_sword_dawnlight_excalibur_arc'
                ? 'heavy_cleave'
                : rawNorm === 'vfx_tobias_silver_mirror_reflect_beam'
                  ? 'shield_bash'
                  : rawNorm;

    // Orient actor toward targetPos or targetGroup & solve outer-contour anti-clipping standoff
    const targetGroup = options.targetGroup || null;
    const targetEntityRef = options.targetUnit || targetGroup || options.targetPos || null;
    const rawTargetPos = options.targetPos || (targetGroup ? targetGroup.position : null);

    let standoffSpec = null;
    if (
      targetEntityRef &&
      (norm === 'lunge_slash' || norm === 'heavy_cleave' || norm === 'shield_bash')
    ) {
      standoffSpec = computeKinematicMeleeStandoff3D(
        options.attackerUnit || actorGroup,
        targetEntityRef,
        {
          attackerRadius: options.attackerRadius,
          targetFootprintRadius: options.targetFootprintRadius ?? options.targetRadius,
          weaponReachMargin: options.weaponReachMargin,
          weaponRange: options.weaponRange,
          elevationY: actorGroup.position.y,
        }
      );
      // If caller asked to snap or if actor somehow started inside target's outer contour, push out to tangent ring!
      if (
        options.snapToStandoff === true ||
        standoffSpec.currentCenterDistance < standoffSpec.minNonClippingDistance - 0.01
      ) {
        actorGroup.position.set(
          standoffSpec.stopPosition.x,
          actorGroup.position.y,
          standoffSpec.stopPosition.z
        );
        standoffSpec = computeKinematicMeleeStandoff3D(
          options.attackerUnit || actorGroup,
          targetEntityRef,
          {
            attackerRadius: standoffSpec.attackerRadius,
            targetFootprintRadius: standoffSpec.targetFootprintRadius,
            weaponReachMargin: standoffSpec.weaponReachMargin,
            elevationY: actorGroup.position.y,
          }
        );
      }
    }

    if (rawTargetPos) {
      copyVec3(_v0, rawTargetPos, actorGroup.position.y);
      const dx = _v0.x - actorGroup.position.x;
      const dz = _v0.z - actorGroup.position.z;
      if (dx * dx + dz * dz > 1e-4) {
        actorGroup.rotation.y = Math.atan2(dx, dz);
      }
    }

    const facingYaw = actorGroup.rotation.y;
    const fwdX = Math.sin(facingYaw);
    const fwdZ = Math.cos(facingYaw);

    let duration = 0.48;
    let circleSlot = null;
    let propSlot = null;

    if (norm === 'lunge_slash' || norm === 'heavy_cleave' || norm === 'shield_bash') {
      // Exact 3-stage timing: Wind-up 0.12s + Strike 0.14s + Hit-Stop 0.055s + Recovery 0.22s
      duration = 0.12 + 0.14 + 0.055 + 0.22;
    } else if (norm === 'bow_draw_release') {
      duration = 0.56;
    } else if (norm === 'arcane_chant_cast') {
      duration = 0.68;
      if (!options.suppressChantCircle) {
        circleSlot = this._acquireMagicCircle(
          options.circleOuterColor ?? 0x38bdf8,
          options.circleInnerColor ?? 0xfbbf24
        );
        circleSlot.holder.position.set(
          actorGroup.position.x,
          actorGroup.position.y + 0.03,
          actorGroup.position.z
        );
        circleSlot.holder.scale.setScalar(0.05);
      }
    } else if (norm === 'fishing_cast') {
      duration = options.duration ?? 0.78;
      propSlot = this._acquireProp(this._rodPool);
      if (joints.rightArmPivot) joints.rightArmPivot.add(propSlot.prop);
    } else if (norm === 'fishing_struggle') {
      duration = options.duration ?? 1.15;
      propSlot = this._acquireProp(this._rodPool);
      if (joints.rightArmPivot) joints.rightArmPivot.add(propSlot.prop);
    } else if (norm === 'fishing_catch_cheer') {
      duration = options.duration ?? 0.92;
    } else if (norm === 'cooking_stir') {
      duration = options.duration ?? 1.10;
      propSlot = this._acquireProp(this._ladlePool);
      if (joints.rightArmPivot) joints.rightArmPivot.add(propSlot.prop);
    } else if (norm === 'guild_salute') {
      duration = options.duration ?? 0.82;
    } else if (norm === 'hit_recoil') {
      duration = options.duration ?? 0.34;
    }

    if (actorGroup.userData) {
      actorGroup.userData.kinematicActionActive = true;
    }

    let resolvePromise;
    const promise = new Promise((resolve) => {
      resolvePromise = resolve;
    });

    const entry = {
      action: norm,
      joints,
      age: 0,
      duration,
      fwdX,
      fwdZ,
      facingYaw,
      targetGroup,
      targetPos: rawTargetPos ? toVec3Clone(rawTargetPos, actorGroup.position.y + 0.95) : null,
      standoffSpec,
      maxSafeLungeForward: standoffSpec ? standoffSpec.maxSafeLungeForward : 0.65,
      recoilDamping:
        norm === 'hit_recoil'
          ? 1.0 / Math.max(1.0, Math.sqrt(resolveActorFootprintRadius3D(actorGroup, 0.65) / 0.65))
          : 1.0,
      suppressImpactFlash: Boolean(options.suppressImpactFlash),
      suppressDefaultSlash: Boolean(options.suppressDefaultSlash),
      suppressDefaultArrow: Boolean(options.suppressDefaultArrow),
      slashStyle: options.slashStyle || (norm === 'heavy_cleave' ? 'crit' : 'steel'),
      onImpact: options.onImpact || null,
      appliedOffset: new THREE.Vector3(0, 0, 0),
      strikeTriggered: false,
      impactTriggered: false,
      circleSlot,
      propSlot,
      steamAcc: 0,
      resolve: resolvePromise,
    };

    this._activeActors.set(actorGroup.uuid, entry);
    return promise;
  }

  _spawnArrowFlight(originPos, targetPos, targetGroup, onImpact) {
    const slot = this._acquireArrow();
    const dist = originPos.distanceTo(targetPos);
    const flightDuration = THREE.MathUtils.clamp(dist / 26.0, 0.14, 0.55);
    const arcLift = Math.min(1.6, 0.22 + dist * 0.10);
    const ctrl = new THREE.Vector3().lerpVectors(originPos, targetPos, 0.5);
    ctrl.y += arcLift;

    slot.mesh.position.copy(originPos);
    if (this.spellDirector && typeof this.spellDirector.spawnWindBreakRing === 'function') {
      this.spellDirector.spawnWindBreakRing(originPos, targetPos, 0.95, 0.26);
    }

    this._activeArrows.push({
      slot,
      origin: originPos.clone(),
      ctrl,
      target: targetPos.clone(),
      targetGroup,
      onImpact,
      age: 0,
      flightDuration,
      stickDuration: 1.85,
      stuck: false,
      midRingSpawned: false,
      impactQuat: new THREE.Quaternion(),
      prevPos: originPos.clone(),
      trailAcc: 0,
    });
  }

  update(dt) {
    const clampedDt = Math.min(0.1, Math.max(0.0001, dt));

    // Global Hit-Stop countdown (freezes strike apex for crisp 55ms impact weight)
    let animDt = clampedDt;
    if (this._hitStopRemaining > 0) {
      this._hitStopRemaining = Math.max(0, this._hitStopRemaining - clampedDt);
      animDt = clampedDt * 0.06;
    }

    for (const [uuid, entry] of this._activeActors.entries()) {
      const { joints, action, fwdX, fwdZ } = entry;
      const root = joints.root;

      // Undo previous frame's kinematic root offset before computing current frame's offset
      root.position.sub(entry.appliedOffset);
      entry.appliedOffset.set(0, 0, 0);

      entry.age += action === 'hit_recoil' ? clampedDt : animDt;
      const t = entry.age;

      const pose = {
        torsoPitch: joints.restTorsoPitch,
        torsoYaw: 0,
        torsoRoll: 0,
        headX: joints.restHeadPitch,
        headY: 0,
        lArmX: joints.restLArmX,
        lArmY: 0,
        lArmZ: -0.06,
        rArmX: joints.restRArmX,
        rArmY: 0,
        rArmZ: 0.06,
        lLegX: 0,
        rLegX: 0,
        bobY: 0,
      };

      let lungeForward = 0;
      let liftY = 0;
      let lateralJitter = 0;

      /* ---------------- 1. Melee Heavy / Lunge / Shield Bash ---------------- */
      if (action === 'lunge_slash' || action === 'heavy_cleave' || action === 'shield_bash') {
        const isCleave = action === 'heavy_cleave';
        const isBash = action === 'shield_bash';

        if (t < 0.12) {
          // Stage 1: Wind-up (0.12s) — coiled side-stance & weapon drawn back
          const u = easeInOutSine(t / 0.12);
          lungeForward = -0.10 * u;
          pose.bobY = -0.06 * u;
          if (isBash) {
            pose.torsoYaw = 0.52 * u;
            pose.torsoPitch = joints.restTorsoPitch - 0.08 * u;
            pose.lArmX = THREE.MathUtils.lerp(joints.restLArmX, -1.28, u);
            pose.lArmY = -0.42 * u;
            pose.lArmZ = -0.35 * u;
            pose.rArmX = 0.45 * u;
          } else {
            pose.torsoYaw = (isCleave ? -0.74 : -0.58) * u;
            pose.torsoPitch = joints.restTorsoPitch - 0.12 * u;
            pose.headY = 0.44 * u;
            pose.rArmX = THREE.MathUtils.lerp(joints.restRArmX, isCleave ? -2.42 : -2.05, u);
            pose.rArmY = -0.45 * u;
            pose.rArmZ = 0.52 * u;
            pose.lArmX = isCleave ? pose.rArmX * 0.92 : -0.52 * u;
          }
          pose.lLegX = -0.32 * u;
          pose.rLegX = 0.34 * u;
        } else if (t < 0.26) {
          // Stage 2: Explosive 0.65m Forward Step & 140-deg (2.44 rad) Wide Arc Strike (0.14s)
          const u = easeOutCubic((t - 0.12) / 0.14);
          const safeApex = Math.min(0.65, entry.maxSafeLungeForward ?? 0.65);
          lungeForward = THREE.MathUtils.lerp(-0.10, safeApex, u);
          pose.bobY = isCleave ? Math.sin(u * Math.PI) * 0.09 - 0.03 : -0.04;

          if (!entry.strikeTriggered && u >= 0.22) {
            entry.strikeTriggered = true;
            if (this.slashRibbons && !isBash && !entry.suppressDefaultSlash) {
              this.slashRibbons.spawnSlash(root, entry.slashStyle, {
                yaw: entry.facingYaw,
                arcSpan: THREE.MathUtils.degToRad(140),
                followActor: true,
              });
            }
          }

          if (isBash) {
            pose.torsoYaw = THREE.MathUtils.lerp(0.52, -0.48, u);
            pose.torsoPitch = joints.restTorsoPitch + 0.22 * u;
            pose.lArmX = THREE.MathUtils.lerp(-1.28, -1.48, u);
            pose.lArmY = THREE.MathUtils.lerp(-0.42, 0.58, u);
            pose.lArmZ = -0.18;
            pose.rArmX = 0.52;
          } else {
            // Full 140-degree (2.44 rad) weapon & torso sweep
            pose.torsoYaw = THREE.MathUtils.lerp(isCleave ? -0.74 : -0.58, 0.78, u);
            pose.torsoPitch = joints.restTorsoPitch + 0.24 * u;
            pose.headY = -0.35 * u;
            pose.rArmX = THREE.MathUtils.lerp(isCleave ? -2.42 : -2.05, 0.42, u);
            pose.rArmY = THREE.MathUtils.lerp(-0.45, 0.68, u);
            pose.rArmZ = THREE.MathUtils.lerp(0.52, -0.38, u);
            pose.lArmX = isCleave ? pose.rArmX * 0.88 : -0.68;
          }
          pose.lLegX = 0.44 * u;
          pose.rLegX = -0.48 * u;
        } else if (t < 0.315) {
          // Hit-Stop Apex (55ms = 0.055s) + Anti-Clipping Tangent Clamp + Target Hit-React Sway
          lungeForward = Math.min(0.65, entry.maxSafeLungeForward ?? 0.65);
          pose.bobY = -0.04;
          if (isBash) {
            pose.torsoYaw = -0.48;
            pose.torsoPitch = joints.restTorsoPitch + 0.22;
            pose.lArmX = -1.48;
            pose.lArmY = 0.58;
            pose.rArmX = 0.52;
          } else {
            pose.torsoYaw = 0.78;
            pose.torsoPitch = joints.restTorsoPitch + 0.24;
            pose.rArmX = 0.42;
            pose.rArmY = 0.68;
            pose.rArmZ = -0.38;
            pose.lArmX = isCleave ? 0.36 : -0.68;
          }
          pose.lLegX = 0.44;
          pose.rLegX = -0.48;

          if (!entry.impactTriggered) {
            entry.impactTriggered = true;
            this._hitStopRemaining = Math.max(this._hitStopRemaining, 0.055);
            this.onHitStop?.(0.055);
            this.onCameraTrauma?.(isCleave ? 0.34 : 0.24, { tint: 0xffe082 });
            if (this.spellDirector && !entry.suppressImpactFlash) {
              const contactDist = (entry.standoffSpec?.attackerRadius ?? 0.65) + 0.35;
              this.spellDirector.spawnCombatPointLightFlash(
                {
                  x: root.position.x + fwdX * contactDist,
                  y: root.position.y + 0.95,
                  z: root.position.z + fwdZ * contactDist,
                },
                {
                  colorHex: isCleave ? 0xffb703 : 0xffe082,
                  peakIntensity: isCleave ? 26 : 19,
                  distance: isCleave ? 11.8 : 9.6,
                  decay: 2.0,
                  duration: isCleave ? 0.46 : 0.38,
                }
              );
            }
            if (entry.targetGroup) {
              this.playAction(entry.targetGroup, 'hit_recoil', {
                attackerPos: root.position,
              });
            }
            entry.onImpact?.();
          }
        } else {
          // Stage 3: Smooth Recovery back to origin stance (0.22s)
          const u = easeInOutSine((t - 0.315) / 0.22);
          const inv = 1 - u;
          lungeForward = Math.min(0.65, entry.maxSafeLungeForward ?? 0.65) * inv;
          pose.bobY = -0.04 * inv;
          pose.torsoYaw = (isBash ? -0.48 : 0.78) * inv;
          pose.torsoPitch = joints.restTorsoPitch + 0.22 * inv;
          pose.rArmX = THREE.MathUtils.lerp(isBash ? 0.52 : 0.42, joints.restRArmX, u);
          pose.rArmY = (isBash ? 0 : 0.68) * inv;
          pose.rArmZ = THREE.MathUtils.lerp(isBash ? 0.06 : -0.38, 0.06, u);
          pose.lArmX = THREE.MathUtils.lerp(isBash ? -1.48 : isCleave ? 0.36 : -0.68, joints.restLArmX, u);
          pose.lArmY = (isBash ? 0.58 : 0) * inv;
          pose.lLegX = 0.44 * inv;
          pose.rLegX = -0.48 * inv;
        }
      }

      /* ---------------- 2. Ranged Bow Draw & Release ---------------- */
      else if (action === 'bow_draw_release') {
        if (t < 0.28) {
          // Sideways stance, left arm aims bow, right arm pulls bowstring back
          const u = easeOutCubic(t / 0.28);
          pose.torsoYaw = 0.62 * u;
          pose.headY = -0.56 * u;
          pose.lArmX = THREE.MathUtils.lerp(joints.restLArmX, -1.55, u);
          pose.lArmY = 0.16 * u;
          pose.lArmZ = 0.06;
          pose.rArmX = THREE.MathUtils.lerp(joints.restRArmX, -1.50, u);
          pose.rArmY = -0.32 * u;
          pose.rArmZ = 0.42 * u;
          pose.lLegX = -0.20 * u;
          pose.rLegX = 0.22 * u;
        } else {
          // Release snap + high-speed 3D feathered arrow ballistic flight
          if (!entry.impactTriggered) {
            entry.impactTriggered = true;
            if (!entry.suppressDefaultArrow) {
              _v0.set(
                root.position.x + fwdX * 0.55,
                root.position.y + 1.18,
                root.position.z + fwdZ * 0.55
              );
              const dest =
                entry.targetPos ||
                new THREE.Vector3(
                  root.position.x + fwdX * 7.5,
                  root.position.y + 0.95,
                  root.position.z + fwdZ * 7.5
                );
              this._spawnArrowFlight(_v0, dest, entry.targetGroup, entry.onImpact);
            }
          }

          const u = easeInOutSine((t - 0.28) / 0.28);
          const inv = 1 - u;
          lungeForward = -0.06 * Math.sin(u * Math.PI);
          pose.torsoYaw = 0.62 * inv;
          pose.headY = -0.56 * inv;
          pose.lArmX = THREE.MathUtils.lerp(-1.55, joints.restLArmX, u);
          pose.rArmX = THREE.MathUtils.lerp(-1.82, joints.restRArmX, u);
          pose.rArmZ = THREE.MathUtils.lerp(0.55, 0.06, u);
          pose.lLegX = -0.20 * inv;
          pose.rLegX = 0.22 * inv;
        }
      }

      /* ---------------- 3. Two-Handed Arcane Chant & Cast ---------------- */
      else if (action === 'arcane_chant_cast') {
        if (t < 0.40) {
          // Levitate +0.18m, raise both arms high, counter-rotate 3D arcane magic circle
          const u = easeOutCubic(t / 0.40);
          liftY = 0.18 * u + Math.sin(t * 16.0) * 0.015 * u;
          pose.torsoPitch = joints.restTorsoPitch - 0.14 * u;
          pose.headX = joints.restHeadPitch - 0.28 * u;
          pose.lArmX = THREE.MathUtils.lerp(joints.restLArmX, -2.42, u);
          pose.lArmZ = -0.28 * u;
          pose.rArmX = THREE.MathUtils.lerp(joints.restRArmX, -2.48, u);
          pose.rArmZ = 0.28 * u;
          pose.lLegX = 0.16 * u;
          pose.rLegX = 0.28 * u;

          if (entry.circleSlot) {
            entry.circleSlot.holder.position.set(root.position.x, root.position.y + 0.04, root.position.z);
            entry.circleSlot.holder.scale.setScalar(1.38 * easeOutBack(Math.min(1, t / 0.22), 1.3));
            entry.circleSlot.outerMesh.rotation.y += animDt * 3.6;
            entry.circleSlot.innerMesh.rotation.y -= animDt * 4.8;
          }

          if (this.spellDirector && Math.random() < 0.55) {
            const ang = Math.random() * Math.PI * 2;
            const rad = 0.85 + Math.random() * 0.45;
            _v1.set(root.position.x + Math.cos(ang) * rad, root.position.y + 0.08, root.position.z + Math.sin(ang) * rad);
            _v2.set(0, 2.2 + Math.random() * 1.4, 0);
            this.spellDirector.fineParticles.emit(_v1, _v2, 0x7dd3fc, {
              scale: 1.2,
              gravity: 1.0,
              life: 0.34,
              hdrBoost: 2.35,
            });
          }
        } else {
          // Blast spell forward + crisp cast backward recoil (-0.15m) + descend from 0.18m
          if (!entry.impactTriggered) {
            entry.impactTriggered = true;
            this.onCameraTrauma?.(0.24, { tint: 0x7dd3fc });
            if (this.spellDirector && !entry.suppressImpactFlash) {
              this.spellDirector.spawnCombatPointLightFlash(
                {
                  x: root.position.x + fwdX * 0.65,
                  y: root.position.y + 1.25,
                  z: root.position.z + fwdZ * 0.65,
                },
                {
                  colorHex: 0x7dd3fc,
                  peakIntensity: 22,
                  distance: 10.8,
                  decay: 2.0,
                  duration: 0.42,
                }
              );
            }
            entry.onImpact?.();
          }
          const u = easeInOutSine((t - 0.40) / 0.28);
          const recoil = Math.sin(u * Math.PI);
          lungeForward = -0.15 * recoil;
          liftY = 0.18 * (1 - u);
          pose.torsoPitch = joints.restTorsoPitch + 0.18 * (1 - u) - 0.16 * recoil;
          pose.lArmX = THREE.MathUtils.lerp(-1.42, joints.restLArmX, u);
          pose.rArmX = THREE.MathUtils.lerp(-1.45, joints.restRArmX, u);
          pose.lArmZ = -0.16 * (1 - u);
          pose.rArmZ = 0.16 * (1 - u);

          if (entry.circleSlot) {
            entry.circleSlot.outerMesh.rotation.y += animDt * 5.2;
            entry.circleSlot.innerMesh.rotation.y -= animDt * 6.4;
            entry.circleSlot.outerMat.opacity = 0.95 * (1 - u);
            entry.circleSlot.innerMat.opacity = 0.95 * (1 - u);
          }
        }
      }

      /* ---------------- 4. Life & Guild Interactive Actions ---------------- */
      else if (action === 'fishing_cast') {
        if (t < 0.24) {
          // Draw 3D micro-voxel rod back over shoulder
          const u = easeInOutSine(t / 0.24);
          pose.torsoPitch = joints.restTorsoPitch - 0.16 * u;
          pose.torsoYaw = -0.25 * u;
          pose.rArmX = THREE.MathUtils.lerp(joints.restRArmX, -2.35, u);
          pose.lArmX = -0.65 * u;
        } else if (t < 0.42) {
          // Whip cast forward toward water
          const u = easeOutBack((t - 0.24) / 0.18, 1.35);
          pose.torsoPitch = THREE.MathUtils.lerp(joints.restTorsoPitch - 0.16, joints.restTorsoPitch + 0.14, u);
          pose.torsoYaw = THREE.MathUtils.lerp(-0.25, 0.12, u);
          pose.rArmX = THREE.MathUtils.lerp(-2.35, -0.92, u);
          pose.lArmX = -0.78;
          if (!entry.impactTriggered && u >= 0.7) {
            entry.impactTriggered = true;
            entry.onImpact?.();
          }
        } else {
          // Settle into poised rod-holding angle
          const u = easeInOutSine((t - 0.42) / Math.max(0.08, entry.duration - 0.42));
          pose.torsoPitch = THREE.MathUtils.lerp(joints.restTorsoPitch + 0.14, joints.restTorsoPitch, u);
          pose.rArmX = THREE.MathUtils.lerp(-0.92, -1.05, u);
          pose.lArmX = THREE.MathUtils.lerp(-0.78, -0.85, u);
          pose.lArmY = 0.35;
        }
      } else if (action === 'fishing_struggle') {
        // Lean back bracing against hooked fish with high-tension rod vibration
        const yank = Math.sin(t * 14.0);
        const tremor = Math.sin(t * 48.0) * 0.045;
        lungeForward = -0.10 - 0.04 * Math.abs(yank);
        pose.torsoPitch = joints.restTorsoPitch - 0.32 - 0.08 * yank;
        pose.headX = joints.restHeadPitch - 0.15;
        pose.rArmX = -1.38 - 0.22 * yank + tremor;
        pose.lArmX = -1.32 - 0.20 * yank + tremor;
        pose.lArmY = 0.38;
        pose.rArmY = -0.18;
        pose.lLegX = -0.38;
        pose.rLegX = 0.28;
        pose.bobY = -0.05;
      } else if (action === 'fishing_catch_cheer') {
        // Joyous leap + both arms raised high cheering
        const hopPhase = Math.sin(Math.min(1, t / 0.42) * Math.PI);
        const cheerWave = Math.sin(t * 15.0) * 0.16;
        liftY = 0.16 * hopPhase;
        pose.torsoPitch = joints.restTorsoPitch - 0.14;
        pose.headX = joints.restHeadPitch - 0.24;
        pose.lArmX = -2.68 + cheerWave;
        pose.rArmX = -2.68 - cheerWave;
        pose.lArmZ = -0.34;
        pose.rArmZ = 0.34;
        pose.lLegX = -0.18 * hopPhase;
        pose.rLegX = 0.18 * hopPhase;

        if (!entry.impactTriggered && this.spellDirector) {
          entry.impactTriggered = true;
          _v1.set(root.position.x, root.position.y + 1.55, root.position.z);
          this.spellDirector.fineParticles.emitBurst(_v1, 18, [0xfef08a, 0x38bdf8, 0xffffff], {
            speedMin: 1.2,
            speedMax: 3.4,
            upwardBias: 2.2,
            gravity: -5.0,
            scale: 1.2,
            life: 0.5,
            hdrBoost: 2.3,
          });
          entry.onImpact?.();
        }
      } else if (action === 'cooking_stir') {
        // Leaning over iron cauldron stirring wooden ladle in smooth 3D circles
        const angle = t * 7.5;
        pose.torsoPitch = joints.restTorsoPitch + 0.22;
        pose.torsoYaw = Math.sin(angle) * 0.10;
        pose.headX = joints.restHeadPitch + 0.26;
        pose.rArmX = -1.12 + Math.sin(angle) * 0.22;
        pose.rArmY = Math.cos(angle) * 0.28;
        pose.rArmZ = 0.14 + Math.cos(angle) * 0.14;
        pose.lArmX = -0.72;
        pose.lArmY = 0.26;

        entry.steamAcc += animDt;
        if (entry.steamAcc >= 0.08 && this.spellDirector) {
          entry.steamAcc = 0;
          _v1.set(
            root.position.x + fwdX * 0.65 + (Math.random() - 0.5) * 0.22,
            root.position.y + 0.78,
            root.position.z + fwdZ * 0.65 + (Math.random() - 0.5) * 0.22
          );
          _v2.set((Math.random() - 0.5) * 0.3, 1.15 + Math.random() * 0.5, (Math.random() - 0.5) * 0.3);
          this.spellDirector.fineParticles.emit(_v1, _v2, 0xfff7ed, {
            scale: 1.35,
            growWithAge: 0.9,
            gravity: 0.6,
            life: 0.55,
            hdrBoost: 1.35,
          });
        }
      } else if (action === 'guild_salute') {
        // Adventurers' Guild chest-thump salute of honor
        if (t < 0.18) {
          const u = easeOutCubic(t / 0.18);
          pose.torsoPitch = joints.restTorsoPitch - 0.08 * u;
          pose.rArmX = THREE.MathUtils.lerp(joints.restRArmX, -1.24, u);
          pose.rArmY = 0.78 * u;
          pose.rArmZ = -0.46 * u;
          pose.lArmX = 0.08 * u;
          pose.lArmZ = -0.10;
        } else if (t < 0.58) {
          // Crisp chest impact resonance & respectful nod
          if (!entry.impactTriggered) {
            entry.impactTriggered = true;
            if (this.spellDirector) {
              _v1.set(root.position.x + fwdX * 0.22, root.position.y + 1.05, root.position.z + fwdZ * 0.22);
              this.spellDirector.fineParticles.emitBurst(_v1, 10, [0xfef08a, 0xfbbf24], {
                speedMin: 0.8,
                speedMax: 2.2,
                upwardBias: 1.2,
                gravity: -3.0,
                scale: 1.05,
                life: 0.36,
                hdrBoost: 2.2,
              });
            }
            entry.onImpact?.();
          }
          const holdT = (t - 0.18) / 0.40;
          const thump = Math.exp(-holdT * 9.0) * Math.sin(holdT * 28.0) * 0.06;
          pose.torsoPitch = joints.restTorsoPitch - 0.06 + thump + Math.sin(holdT * Math.PI) * 0.10;
          pose.headX = joints.restHeadPitch + Math.sin(holdT * Math.PI) * 0.24;
          pose.rArmX = -1.24;
          pose.rArmY = 0.78;
          pose.rArmZ = -0.46;
          pose.lArmX = 0.08;
          pose.lArmZ = -0.10;
        } else {
          const u = easeInOutSine((t - 0.58) / Math.max(0.08, entry.duration - 0.58));
          pose.torsoPitch = THREE.MathUtils.lerp(joints.restTorsoPitch - 0.04, joints.restTorsoPitch, u);
          pose.rArmX = THREE.MathUtils.lerp(-1.24, joints.restRArmX, u);
          pose.rArmY = 0.78 * (1 - u);
          pose.rArmZ = THREE.MathUtils.lerp(-0.46, 0.06, u);
        }
      } else if (action === 'hit_recoil') {
        // Target hit-react backward sway + micro-shudder
        const norm = THREE.MathUtils.clamp(t / entry.duration, 0, 1);
        const env = Math.sin(norm * Math.PI) * (entry.recoilDamping ?? 1.0);
        lungeForward = -0.15 * env;
        lateralJitter = Math.sin(t * 88.0) * 0.045 * (1 - norm);
        pose.torsoPitch = joints.restTorsoPitch - 0.42 * env;
        pose.torsoYaw = 0.24 * env;
        pose.headX = joints.restHeadPitch - 0.36 * env;
        pose.lArmX = -0.88 * env;
        pose.rArmX = -0.68 * env;
        pose.lArmZ = -0.28;
        pose.rArmZ = 0.28;
        pose.bobY = -0.03 * env;
      }

      if (t >= entry.duration) {
        this._cleanupEntry(entry);
        entry.resolve?.();
        this._activeActors.delete(uuid);
        continue;
      }

      // Apply delta root offset cleanly
      const sideX = fwdZ;
      const sideZ = -fwdX;
      entry.appliedOffset.set(
        fwdX * lungeForward + sideX * lateralJitter,
        liftY,
        fwdZ * lungeForward + sideZ * lateralJitter
      );
      root.position.add(entry.appliedOffset);
      this._applyPoseToJoints(joints, pose);
    }

    // Update flying 3D feathered arrows
    for (let i = this._activeArrows.length - 1; i >= 0; i--) {
      const ar = this._activeArrows[i];
      ar.age += clampedDt;

      if (!ar.stuck) {
        const t = THREE.MathUtils.clamp(ar.age / ar.flightDuration, 0, 1);
        quadraticBezierVec3(_v2, ar.origin, ar.ctrl, ar.target, t);
        _v3.subVectors(_v2, ar.prevPos);
        if (_v3.lengthSq() > 1e-7) {
          _q0.setFromUnitVectors(_fwdZ, _v3.normalize());
          ar.slot.mesh.quaternion.copy(_q0);
        }
        ar.slot.mesh.position.copy(_v2);
        ar.prevPos.copy(_v2);

        ar.trailAcc += clampedDt;
        if (ar.trailAcc >= 0.015 && this.spellDirector) {
          ar.trailAcc = 0;
          _v0.set(0, 0.15, 0);
          this.spellDirector.fineParticles.emit(_v2, _v0, 0xe2e8f0, {
            scale: 0.85,
            gravity: 0,
            life: 0.18,
            hdrBoost: 1.9,
          });
        }

        if (!ar.midRingSpawned && t >= 0.48) {
          ar.midRingSpawned = true;
          if (this.spellDirector && typeof this.spellDirector.spawnWindBreakRing === 'function') {
            this.spellDirector.spawnWindBreakRing(_v2, ar.target, 0.72, 0.22);
          }
        }

        if (t >= 1.0) {
          ar.stuck = true;
          ar.impactQuat.copy(ar.slot.mesh.quaternion);
          if (ar.targetGroup) {
            this.playAction(ar.targetGroup, 'hit_recoil');
          }
          if (this.spellDirector) {
            this.spellDirector.fineParticles.emitBurst(ar.target, 14, [0xffffff, 0xfef08a, 0x94a3b8], {
              speedMin: 1.5,
              speedMax: 4.5,
              upwardBias: 1.4,
              scale: 1.05,
              life: 0.32,
              hdrBoost: 2.2,
            });
            this.spellDirector.voxelBlocks.emitBurst(ar.target, 8, [0xd6a87c, 0x94a3b8], {
              speedMin: 1.4,
              speedMax: 3.8,
              upwardBias: 1.5,
              scale: 0.32,
              life: 0.38,
              hdrBoost: 1.6,
            });
          }
          this.onCameraTrauma?.(0.18, { tint: 0xfef08a });
          ar.onImpact?.();
        }
      } else if (ar.age < ar.flightDuration + ar.stickDuration) {
        const dwellAge = ar.age - ar.flightDuration;
        const quiver = Math.exp(-dwellAge * 12.0) * Math.sin(dwellAge * 62.0) * 0.085;
        ar.slot.mesh.quaternion.copy(ar.impactQuat);
        ar.slot.mesh.rotateX(quiver);
      } else {
        ar.slot.busy = false;
        ar.slot.mesh.visible = false;
        const last = this._activeArrows.length - 1;
        if (i < last) this._activeArrows[i] = this._activeArrows[last];
        this._activeArrows.pop();
      }
    }
  }

  clearAll() {
    for (const entry of this._activeActors.values()) {
      this._cleanupEntry(entry);
    }
    this._activeActors.clear();
    for (const ar of this._activeArrows) {
      ar.slot.busy = false;
      ar.slot.mesh.visible = false;
    }
    this._activeArrows.length = 0;
    this._hitStopRemaining = 0;
  }

  dispose() {
    for (const entry of this._activeActors.values()) {
      this._cleanupEntry(entry);
    }
    this._activeActors.clear();
    this._activeArrows.length = 0;

    for (const s of this._arrowPool) {
      if (this.root) this.root.remove(s.mesh);
      s.mesh.userData.disposeArrow?.();
    }
    for (const c of this._circlePool) {
      if (this.root) this.root.remove(c.holder);
      c.outerMat.dispose();
      c.innerMat.dispose();
    }
    for (const g of this._circleGeos) g.dispose();
    for (const r of this._rodPool) r.prop.userData.disposeProp?.();
    for (const l of this._ladlePool) l.prop.userData.disposeProp?.();
  }
}

/* ============================================================================
 * 5. FishingLineAndBobber3D — Catenary Curve Line, Micro-Voxel Bobber & Splash
 * ========================================================================== */

export class FishingLineAndBobber3D {
  constructor(parentGroup, options = {}) {
    this.parent = parentGroup;
    this.particleEmitter = options.particleEmitter || null;
    this.choreographer = options.choreographer || null;

    this.group = new THREE.Group();
    this.group.name = 'fishing_line_and_bobber_3d';
    this.group.visible = false;
    if (this.parent) {
      this.parent.add(this.group);
    }

    // 1. Catenary / Quadratic Curved Fishing Line (33 pre-allocated points, zero GC)
    this._lineSegments = 32;
    this._linePositions = new Float32Array((this._lineSegments + 1) * 3);
    this._lineGeom = new THREE.BufferGeometry();
    this._lineGeom.setAttribute('position', new THREE.BufferAttribute(this._linePositions, 3));
    this._lineGeom.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 50);
    this._lineMat = new THREE.LineBasicMaterial({
      color: new THREE.Color(0xe0f2fe).multiplyScalar(1.45),
      transparent: true,
      opacity: 0.88,
    });
    this.lineMesh = new THREE.Line(this._lineGeom, this._lineMat);
    this.lineMesh.frustumCulled = false;
    this.group.add(this.lineMesh);

    // 2. Red-and-White Micro-Voxel Bobber
    this.bobberGroup = new THREE.Group();
    this.bobberGroup.name = 'micro_voxel_bobber';
    const redMat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.35 });
    const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35 });
    const tipBeadMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(0xfef08a).multiplyScalar(2.1),
    });

    const upperRed = new THREE.Mesh(buildMicroVoxelBoxGeo(0.11, 0.075, 0.11), redMat);
    upperRed.position.y = 0.04;
    const lowerWhite = new THREE.Mesh(buildMicroVoxelBoxGeo(0.11, 0.075, 0.11), whiteMat);
    lowerWhite.position.y = -0.035;
    const antenna = new THREE.Mesh(buildMicroVoxelBoxGeo(0.025, 0.11, 0.025), redMat);
    antenna.position.y = 0.12;
    const tipBead = new THREE.Mesh(buildMicroVoxelBoxGeo(0.04, 0.04, 0.04), tipBeadMat);
    tipBead.position.y = 0.185;

    this.bobberGroup.add(upperRed, lowerWhite, antenna, tipBead);
    this._bobberResources = {
      geoms: [upperRed.geometry, lowerWhite.geometry, antenna.geometry, tipBead.geometry],
      mats: [redMat, whiteMat, tipBeadMat],
    };
    this.group.add(this.bobberGroup);

    // 3. Pooled Expanding Stepped Micro-Voxel Water Surface Ripple Rings (8 rings)
    this._rippleGeom = buildSteppedMicroVoxelRingXZGeo(0.84, 1.0, 20, 0.016);
    this._ripples = [];
    for (let i = 0; i < 8; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: new THREE.Color(0xbae6fd).multiplyScalar(1.75),
        transparent: true,
        opacity: 0.0,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      const mesh = new THREE.Mesh(this._rippleGeom, mat);
      mesh.visible = false;
      this.group.add(mesh);
      this._ripples.push({ mesh, mat, active: false, age: 0, duration: 1.2, maxRadius: 1.1 });
    }

    // State
    this.active = false;
    this.state = 'idle'; // 'casting' | 'floating' | 'bite' | 'struggle'
    this.actorGroup = null;
    this.rodTipPos = new THREE.Vector3(0, 1.5, 0);
    this.waterAnchor = new THREE.Vector3(0, 0, 3.5);
    this._bobberPos = new THREE.Vector3(0, 0, 3.5);
    this._castElapsed = 0;
    this._castDuration = 0.28;
    this._biteTimer = 0;
    this._bitePlunge = 0;
    this._rippleAcc = 0;
    this._splashAcc = 0;
    this._elapsed = 0;
  }

  _spawnRipple(centerX, waterY, centerZ, maxRadius = 1.05, duration = 1.15) {
    let slot = this._ripples.find((r) => !r.active);
    if (!slot) slot = this._ripples[0];
    slot.active = true;
    slot.age = 0;
    slot.duration = duration;
    slot.maxRadius = maxRadius;
    slot.mesh.position.set(centerX, waterY + 0.025, centerZ);
    slot.mesh.scale.setScalar(0.12);
    slot.mesh.visible = true;
  }

  _emitWaterSplash(pos, dropletCount = 26, intensity = 1.0) {
    if (!this.particleEmitter) return;
    const waterCols = [0xffffff, 0xe0f2fe, 0x7dd3fc, 0x38bdf8];
    this.particleEmitter.emitBurst(pos, dropletCount, waterCols, {
      speedMin: 1.6 * intensity,
      speedMax: 5.2 * intensity,
      upwardBias: 3.4 * intensity,
      gravity: -14.5,
      drag: 1.2,
      scale: 1.15,
      life: 0.55,
      hdrBoost: 2.05,
      floorY: this.waterAnchor.y + 0.02,
      bounce: 0.22,
    });
  }

  /**
   * One-call activation for fishing systems: casts the 3D bobber & curved fishing line onto waterPos.
   * @param {{ actorGroup?: THREE.Object3D, rodTipPos?: {x:number,y:number,z:number}, waterPos: {x:number,y:number,z:number}, castDuration?: number }} config
   */
  castLine(config = {}) {
    this.actorGroup = config.actorGroup || null;
    if (config.rodTipPos) {
      copyVec3(this.rodTipPos, config.rodTipPos, 1.45);
    } else if (this.actorGroup && this.choreographer) {
      this.choreographer.getEquippedFishingRodTipWorld(this.actorGroup, this.rodTipPos);
    } else if (this.actorGroup) {
      copyVec3(this.rodTipPos, this.actorGroup.position, 0);
      this.rodTipPos.y += 1.45;
    }

    copyVec3(this.waterAnchor, config.waterPos || { x: 0, y: 0, z: 3.5 }, 0);
    this._bobberPos.copy(this.rodTipPos);
    this._castElapsed = 0;
    this._castDuration = Math.max(0.05, config.castDuration ?? 0.26);
    this._biteTimer = 0;
    this._bitePlunge = 0;
    this.state = 'casting';
    this.active = true;
    this.group.visible = true;
    return this;
  }

  setRodTip(pos) {
    copyVec3(this.rodTipPos, pos, 1.45);
  }

  setWaterAnchor(pos) {
    copyVec3(this.waterAnchor, pos, 0);
  }

  /**
   * Triggers violent fish-bite bobber plunge, taut line snap, rapid water ripples, and water spray burst!
   */
  triggerBite(intensity = 1.0) {
    if (!this.active) return;
    this.state = 'bite';
    this._biteTimer = 0.55;
    this._bitePlunge = 0.22 * intensity;
    this._spawnRipple(this._bobberPos.x, this.waterAnchor.y, this._bobberPos.z, 1.65 * intensity, 0.65);
    this._spawnRipple(this._bobberPos.x, this.waterAnchor.y, this._bobberPos.z, 1.05 * intensity, 0.42);
    this._emitWaterSplash(this._bobberPos, Math.round(32 * intensity), intensity);
  }

  setStruggleMode(enabled = true) {
    if (!this.active) return;
    this.state = enabled ? 'struggle' : 'floating';
  }

  clear() {
    this.active = false;
    this.actorGroup = null;
    this.group.visible = false;
    for (const r of this._ripples) {
      r.active = false;
      r.mesh.visible = false;
    }
  }

  hide() {
    this.clear();
  }

  update(dt, elapsedSec = 0) {
    const clampedDt = Math.min(0.1, Math.max(0.0001, dt));
    this._elapsed = elapsedSec > 0 ? elapsedSec : this._elapsed + clampedDt;

    if (!this.active) return;

    // Track dynamic 3D rod tip if bound to an actor
    if (this.actorGroup) {
      if (this.choreographer) {
        this.choreographer.getEquippedFishingRodTipWorld(this.actorGroup, this.rodTipPos);
      } else {
        copyVec3(this.rodTipPos, this.actorGroup.position, 0);
        const yaw = this.actorGroup.rotation.y;
        this.rodTipPos.x += Math.sin(yaw) * 0.95;
        this.rodTipPos.y += 1.48;
        this.rodTipPos.z += Math.cos(yaw) * 0.95;
      }
    }

    // Update bobber kinematics
    if (this.state === 'casting') {
      this._castElapsed += clampedDt;
      const t = THREE.MathUtils.clamp(this._castElapsed / this._castDuration, 0, 1);
      this._bobberPos.lerpVectors(this.rodTipPos, this.waterAnchor, t);
      this._bobberPos.y += Math.sin(t * Math.PI) * 1.15;
      if (t >= 1.0) {
        this.state = 'floating';
        this._bobberPos.copy(this.waterAnchor);
        this._spawnRipple(this.waterAnchor.x, this.waterAnchor.y, this.waterAnchor.z, 1.25, 0.85);
        this._emitWaterSplash(this.waterAnchor, 14, 0.65);
      }
    } else if (this.state === 'bite') {
      this._biteTimer -= clampedDt;
      const osc = Math.sin(this._elapsed * 36.0) * 0.08;
      this._bobberPos.set(
        this.waterAnchor.x + Math.cos(this._elapsed * 28.0) * 0.07,
        this.waterAnchor.y - this._bitePlunge + osc,
        this.waterAnchor.z + Math.sin(this._elapsed * 31.0) * 0.07
      );
      this.bobberGroup.rotation.set(osc * 2.2, this._elapsed * 4.0, -osc * 2.0);
      if (this._biteTimer <= 0) {
        this.state = 'floating';
      }
    } else if (this.state === 'struggle') {
      const dartAngle = this._elapsed * 5.8;
      this._bobberPos.set(
        this.waterAnchor.x + Math.cos(dartAngle) * 0.52,
        this.waterAnchor.y - 0.08 + Math.sin(this._elapsed * 32.0) * 0.07,
        this.waterAnchor.z + Math.sin(dartAngle * 1.3) * 0.48
      );
      this.bobberGroup.rotation.set(0.38, -dartAngle, Math.sin(this._elapsed * 24) * 0.35);

      this._splashAcc += clampedDt;
      if (this._splashAcc >= 0.09) {
        this._splashAcc = 0;
        this._spawnRipple(this._bobberPos.x, this.waterAnchor.y, this._bobberPos.z, 1.15, 0.55);
        this._emitWaterSplash(this._bobberPos, 10, 0.78);
      }
    } else {
      // Calm buoyant floating bobber + periodic expanding water ripples
      const gentleBob = Math.sin(this._elapsed * 3.2) * 0.032;
      this._bobberPos.set(this.waterAnchor.x, this.waterAnchor.y + gentleBob, this.waterAnchor.z);
      this.bobberGroup.rotation.set(
        Math.sin(this._elapsed * 2.4) * 0.08,
        this._elapsed * 0.4,
        Math.cos(this._elapsed * 2.1) * 0.08
      );

      this._rippleAcc += clampedDt;
      if (this._rippleAcc >= 0.95) {
        this._rippleAcc = 0;
        this._spawnRipple(this._bobberPos.x, this.waterAnchor.y, this._bobberPos.z, 1.05, 1.25);
      }
    }

    this.bobberGroup.position.copy(this._bobberPos);

    // Update 33-point Catenary / Quadratic Curved Fishing Line from rodTipPos -> bobber eyelet
    _v0.copy(this.rodTipPos);
    _v2.set(this._bobberPos.x, this._bobberPos.y + 0.17, this._bobberPos.z);

    const isTaut = this.state === 'bite' || this.state === 'struggle';
    const sagAmount = isTaut
      ? 0.02 + Math.sin(this._elapsed * 58.0) * 0.025
      : 0.32 + Math.sin(this._elapsed * 2.2) * 0.035;
    const windSway = isTaut ? 0 : Math.sin(this._elapsed * 1.9) * 0.05;

    _v1.lerpVectors(_v0, _v2, 0.52);
    _v1.y -= sagAmount;
    _v1.x += windSway;

    const arr = this._linePositions;
    const segs = this._lineSegments;
    for (let i = 0; i <= segs; i++) {
      const t = i / segs;
      quadraticBezierVec3(_v3, _v0, _v1, _v2, t);
      const base = i * 3;
      arr[base] = _v3.x;
      arr[base + 1] = _v3.y;
      arr[base + 2] = _v3.z;
    }
    this._lineGeom.attributes.position.needsUpdate = true;

    // Update pooled water surface ripples
    for (let i = 0; i < this._ripples.length; i++) {
      const r = this._ripples[i];
      if (!r.active) continue;
      r.age += clampedDt;
      const t = r.age / r.duration;
      if (t >= 1.0) {
        r.active = false;
        r.mesh.visible = false;
        continue;
      }
      r.mesh.scale.setScalar(0.12 + (r.maxRadius - 0.12) * easeOutCubic(t));
      r.mat.opacity = 0.72 * (1 - t);
    }
  }

  dispose() {
    this.clear();
    this._lineGeom.dispose();
    this._lineMat.dispose();
    for (const g of this._bobberResources.geoms) g.dispose();
    for (const m of this._bobberResources.mats) m.dispose();
    this._rippleGeom.dispose();
    for (const r of this._ripples) r.mat.dispose();
    if (this.parent) {
      this.parent.remove(this.group);
    }
  }
}

/**
 * Unified top-level dispatcher for V18's 8 Isekai & Dungeon Meshi 3D Micro-Voxel VFX.
 * Accepts a PooledSpellVfxDirector3D, KinematicActionChoreographer3D, or SceneRenderer3D facade.
 */
export function spawnIsekaiAndCulinaryVfx3D(
  directorOrRenderer,
  kindOrActionId,
  fromPos,
  toPos,
  onImpact,
  options = {}
) {
  if (!directorOrRenderer) return Promise.resolve(null);
  if (typeof directorOrRenderer.spawnIsekaiAndCulinaryVfx3D === 'function') {
    return directorOrRenderer.spawnIsekaiAndCulinaryVfx3D(
      kindOrActionId,
      fromPos,
      toPos,
      onImpact,
      options
    );
  }
  const spellDir =
    directorOrRenderer.spellDirector || directorOrRenderer.vfx?.spellDirector || null;
  if (spellDir && typeof spellDir.spawnIsekaiAndCulinaryVfx3D === 'function') {
    return spellDir.spawnIsekaiAndCulinaryVfx3D(kindOrActionId, fromPos, toPos, onImpact, options);
  }
  if (typeof directorOrRenderer.spawnSpellVfx === 'function') {
    const resolved =
      resolveIsekaiOrCulinaryVfxKind(kindOrActionId) || 'vfx_true_eye_hexagram_appraisal';
    return directorOrRenderer.spawnSpellVfx(resolved, fromPos, toPos || fromPos, onImpact, options);
  }
  return Promise.resolve(null);
}
