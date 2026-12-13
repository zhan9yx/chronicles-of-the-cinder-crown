/**
 * src/rules/expansions/ExpandedGrimoireSpells.js
 * Canonical D&D 5e PHB Grimoire (48 Spells: Cantrips & Levels 1-3) & BG3 Elemental Surface Reaction Matrix
 * Chronicles of the Cinder Crown (《烬冠之门》)
 * Pure ES Module — Strictly ZERO Unicode emojis; uses vector SVG icon keys only.
 */

import { GLOBAL_CONTENT_REGISTRY } from '../../registry/PolymorphicBaseClasses.js';

export const GRIMOIRE_ICON_KEYS = Object.freeze({
  FIREBALL: 'icon_fireball',
  FROST: 'icon_frost',
  LIGHTNING: 'icon_lightning',
  ELDRITCH: 'icon_eldritch',
  HEAL: 'icon_heal',
  SHIELD: 'icon_shield',
  SWORD: 'icon_sword',
  BOW: 'icon_bow',
  MISTY: 'icon_misty',
  EYE: 'icon_eye',
  SCROLL: 'icon_scroll',
  SKULL: 'icon_skull',
  SHOVE: 'icon_shove'
});

const ALLOWED_ICON_SET = new Set(Object.values(GRIMOIRE_ICON_KEYS));

/**
 * V19 Canonical 8-School 4-Stage Stepped Micro-Voxel VFX Identifiers
 * Strictly aligned 1:1 with `src/systems/CombatAndSkillVFX3D.js` (`VFX_SCHOOL_IDS`).
 */
export const V19_EIGHT_VOXEL_VFX_SCHOOL_IDS = Object.freeze([
  'fire_cinder',
  'frost_glacier',
  'storm_lightning',
  'arcane_astral',
  'radiant_holy',
  'nature_sylvan',
  'shadow_necrotic',
  'martial_steel'
]);

const VALID_V19_VFX_SCHOOL_SET = new Set(V19_EIGHT_VOXEL_VFX_SCHOOL_IDS);

export const V19_EIGHT_VFX_POINT_LIGHT_PROFILES = Object.freeze({
  fire_cinder: Object.freeze({
    vfxSchoolId: 'fire_cinder',
    colorHex: 0xff6e1a,
    cssHex: '#ff6e1a',
    colorTempKelvin: 2200,
    peakIntensity: 3.4,
    attenuationRadiusM: 6.5,
    decay: 2.0,
    decalDurationSec: 3.0,
    fourStagePipeline: Object.freeze(['cast_gather', 'projectile_arc', 'impact_shatter', 'cinder_decal_fade'])
  }),
  frost_glacier: Object.freeze({
    vfxSchoolId: 'frost_glacier',
    colorHex: 0x7dd3fc,
    cssHex: '#7dd3fc',
    colorTempKelvin: 8600,
    peakIntensity: 2.9,
    attenuationRadiusM: 6.0,
    decay: 2.0,
    decalDurationSec: 3.5,
    fourStagePipeline: Object.freeze(['cast_gather', 'projectile_arc', 'impact_shatter', 'frost_decal_fade'])
  }),
  storm_lightning: Object.freeze({
    vfxSchoolId: 'storm_lightning',
    colorHex: 0xa5f3fc,
    cssHex: '#a5f3fc',
    colorTempKelvin: 9400,
    peakIntensity: 3.8,
    attenuationRadiusM: 7.2,
    decay: 2.0,
    decalDurationSec: 3.0,
    fourStagePipeline: Object.freeze(['cast_gather', 'projectile_arc', 'impact_shatter', 'fulgurite_decal_fade'])
  }),
  arcane_astral: Object.freeze({
    vfxSchoolId: 'arcane_astral',
    colorHex: 0xd946ef,
    cssHex: '#d946ef',
    colorTempKelvin: 6800,
    peakIntensity: 3.1,
    attenuationRadiusM: 6.2,
    decay: 2.0,
    decalDurationSec: 3.0,
    fourStagePipeline: Object.freeze(['cast_gather', 'projectile_arc', 'impact_shatter', 'astral_rune_fade'])
  }),
  radiant_holy: Object.freeze({
    vfxSchoolId: 'radiant_holy',
    colorHex: 0xffe066,
    cssHex: '#ffe066',
    colorTempKelvin: 4800,
    peakIntensity: 3.5,
    attenuationRadiusM: 6.8,
    decay: 2.0,
    decalDurationSec: 3.0,
    fourStagePipeline: Object.freeze(['cast_gather', 'projectile_arc', 'impact_shatter', 'hallowed_halo_fade'])
  }),
  nature_sylvan: Object.freeze({
    vfxSchoolId: 'nature_sylvan',
    colorHex: 0x34d399,
    cssHex: '#34d399',
    colorTempKelvin: 5200,
    peakIntensity: 2.7,
    attenuationRadiusM: 5.8,
    decay: 2.0,
    decalDurationSec: 3.0,
    fourStagePipeline: Object.freeze(['cast_gather', 'projectile_arc', 'impact_shatter', 'moss_spore_fade'])
  }),
  shadow_necrotic: Object.freeze({
    vfxSchoolId: 'shadow_necrotic',
    colorHex: 0xa855f7,
    cssHex: '#a855f7',
    colorTempKelvin: 7400,
    peakIntensity: 2.8,
    attenuationRadiusM: 5.8,
    decay: 2.0,
    decalDurationSec: 3.0,
    fourStagePipeline: Object.freeze(['cast_gather', 'projectile_arc', 'impact_shatter', 'abyss_ash_fade'])
  }),
  martial_steel: Object.freeze({
    vfxSchoolId: 'martial_steel',
    colorHex: 0xfbbf24,
    cssHex: '#fbbf24',
    colorTempKelvin: 3600,
    peakIntensity: 2.5,
    attenuationRadiusM: 4.8,
    decay: 2.0,
    decalDurationSec: 3.0,
    fourStagePipeline: Object.freeze(['stance_windup', 'blade_sweep', 'spark_clash', 'scorch_gouge_fade'])
  })
});

/**
 * All 10 Non-Lethal Friendly Ambient Small Critter IDs (`allowLethalKill: false`)
 * Synchronized 1:1 with `src/world/SmallCrittersAndDropReachability3D.js`.
 */
export const FRIENDLY_PROTECTED_CRITTER_IDS_10 = Object.freeze([
  'summer_firefly_cluster',
  'wild_honeybee_and_tree_hive',
  'acorn_striped_chipmunk',
  'courtyard_pond_koi',
  'tavern_hearth_calico_cat',
  'granary_mouser_black_cat',
  'pier_fish_begging_gull',
  'pasture_white_lamb',
  'azure_morpho_butterfly_flutter',
  'cavern_lantern_glow_beetle'
]);

const PROTECTED_CRITTER_ID_SET = new Set(FRIENDLY_PROTECTED_CRITTER_IDS_10);
const PROTECTED_PET_ROLES_SET = new Set([
  'companion',
  'companion_pet',
  'homestead',
  'homestead_pet',
  'shop_guard',
  'town_pet',
  'ambient_critter',
  'friendly_critter'
]);

/**
 * Determines whether an entity is a non-lethal friendly small critter (e.g., tavern calico cat,
 * pasture white lamb, pond koi, chipmunk, fireflies) or a friendly town/companion/homestead pet
 * that must NEVER be injured, killed, shoved, or caught in AOE blasts during combat.
 */
export function shouldProtectFriendlyEntityFromHarm(entity, _actor = null, _actionOrSpell = null) {
  if (!entity || typeof entity !== 'object') return false;
  if (entity.allowLethalKill === false || entity.nonLethalProtected === true) return true;
  if (
    entity.isFriendlyCritter === true ||
    entity.isFriendlyPet === true ||
    entity.isCompanionPet === true ||
    entity.isTownPet === true ||
    entity.isHomesteadPet === true ||
    entity.isShopGuardPet === true
  ) {
    return true;
  }

  const candidateIds = [
    entity.critterId,
    entity.critterArchetypeId,
    entity.speciesId,
    entity.archetypeId,
    entity.templateId,
    entity.petSpeciesId,
    entity.id
  ]
    .filter(Boolean)
    .map((v) => String(v).trim().toLowerCase());

  for (const cid of candidateIds) {
    if (PROTECTED_CRITTER_ID_SET.has(cid)) return true;
    for (const canonical of PROTECTED_CRITTER_ID_SET) {
      if (cid.startsWith(`${canonical}_`) || cid.endsWith(`_${canonical}`)) {
        return true;
      }
    }
  }

  const factionStr = String(entity.faction || '').trim().toLowerCase();
  if (
    factionStr === 'friendly_critter' ||
    factionStr === 'neutral_critter' ||
    factionStr === 'ambient_critter' ||
    factionStr === 'town_pet' ||
    factionStr === 'companion_pet'
  ) {
    return true;
  }

  const petRole = String(entity.petRole || entity.entityRole || '').trim().toLowerCase();
  if (PROTECTED_PET_ROLES_SET.has(petRole) && factionStr !== 'hostile' && !entity.isHostile) {
    return true;
  }

  if (
    (entity.isPet === true || factionStr === 'pet') &&
    factionStr !== 'hostile' &&
    !entity.isHostile &&
    entity.allowLethalKill !== true
  ) {
    return true;
  }

  return false;
}

/**
 * Deterministically maps any spell, cantrip, universal action, weapon art, alchemy consumable,
 * bardic battle song, or faction tactic into one of V19's 8 stepped micro-voxel VFX schools.
 */
export function classifySpellOrActionV19VfxSchool(spec = {}) {
  if (!spec || typeof spec !== 'object') return 'martial_steel';
  if (spec.vfxSchoolId && VALID_V19_VFX_SCHOOL_SET.has(spec.vfxSchoolId)) {
    return spec.vfxSchoolId;
  }

  const id = String(spec.id || '').trim().toLowerCase();
  const dmg = String(spec.damageType || '').trim().toLowerCase();
  const vfxKind = String(spec.vfxKind || spec.vfxKey || '').trim().toLowerCase();
  const schoolZh = String(spec.school || '').trim();
  const category = String(spec.category || '').trim().toLowerCase();
  const surface = String(spec.surfaceType || spec.surfaceEffect || '').trim().toLowerCase();
  const hasHeal = Boolean(spec.healFormula || spec.healDice || spec.attackType === 'heal');

  if (dmg === 'fire' || surface.includes('fire') || surface.includes('inferno') || surface.includes('cinder')) {
    return 'fire_cinder';
  }
  if (dmg === 'cold' || surface.includes('ice') || surface.includes('frost')) {
    return 'frost_glacier';
  }
  if (
    dmg === 'lightning' ||
    dmg === 'thunder' ||
    surface.includes('electrified') ||
    id.includes('thunder') ||
    id.includes('lightning') ||
    id.includes('storm')
  ) {
    return 'storm_lightning';
  }
  if (dmg === 'radiant' || surface.includes('consecrated') || id.includes('sacred') || id.includes('sun') || id.includes('holy')) {
    return 'radiant_holy';
  }
  if (
    dmg === 'necrotic' ||
    dmg === 'netherfire' ||
    surface.includes('deathfog') ||
    surface.includes('necrotic') ||
    id.includes('dullahan') ||
    id.includes('hex') ||
    id.includes('death') ||
    id.includes('chill_touch') ||
    id.includes('blight') ||
    id.includes('darkness') ||
    id.includes('smoke')
  ) {
    return 'shadow_necrotic';
  }
  if (
    dmg === 'poison' ||
    dmg === 'acid' ||
    surface === 'web' ||
    surface === 'grease' ||
    surface.includes('poison') ||
    surface.includes('moss') ||
    surface.includes('vine') ||
    id.includes('thorn') ||
    id.includes('entangle') ||
    id.includes('druid') ||
    id.includes('nature') ||
    id.includes('worldtree') ||
    id.includes('venom') ||
    id.includes('potion')
  ) {
    return 'nature_sylvan';
  }
  if (hasHeal) {
    if (
      (Array.isArray(spec.classes) && spec.classes.includes('druid') && !spec.classes.includes('cleric')) ||
      id.includes('herbal') ||
      id.includes('goodberry') ||
      id.includes('styptic')
    ) {
      return 'nature_sylvan';
    }
    if (category === 'martial' || id === 'act_second_wind') {
      return 'martial_steel';
    }
    return 'radiant_holy';
  }
  if (
    dmg === 'force' ||
    dmg === 'psychic' ||
    id.includes('bard') ||
    id.includes('lute') ||
    id.includes('misty_step') ||
    id.includes('magic_missile') ||
    id.includes('shield_reaction') ||
    id.includes('counterspell') ||
    id.includes('sleep') ||
    id.includes('hold_') ||
    id.includes('mirror') ||
    id.includes('astral')
  ) {
    return 'arcane_astral';
  }
  if (
    category === 'universal' ||
    category === 'martial' ||
    category === 'mount_tactical' ||
    category === 'combat_consumable' ||
    dmg === 'slashing' ||
    dmg === 'piercing' ||
    dmg === 'bludgeoning'
  ) {
    if (id.includes('silver_exorcism')) return 'radiant_holy';
    if (id.includes('brass_horn')) return 'radiant_holy';
    return 'martial_steel';
  }

  if (vfxKind.includes('fire')) return 'fire_cinder';
  if (vfxKind.includes('frost') || vfxKind.includes('ice')) return 'frost_glacier';
  if (vfxKind.includes('lightning') || vfxKind.includes('thunder')) return 'storm_lightning';
  if (vfxKind.includes('sacred') || vfxKind.includes('heal') || vfxKind.includes('radiant')) return 'radiant_holy';
  if (vfxKind.includes('nature') || vfxKind.includes('poison')) return 'nature_sylvan';
  if (vfxKind.includes('skull') || vfxKind.includes('necro')) return 'shadow_necrotic';
  if (schoolZh === '死灵') return 'shadow_necrotic';
  if (schoolZh === '防护' && id.includes('aid')) return 'radiant_holy';
  if (category === 'spell' || category === 'cantrip' || Number(spec.level) > 0) {
    return 'arcane_astral';
  }
  return 'martial_steel';
}

/**
 * Resolves the standardized V19 8-School 4-Stage Micro-Voxel VFX profile, dynamic point-light
 * attenuation parameters, and BG3 Tactical Camera Director hint for any spell or combat skill:
 * - Normal basic weapon attacks & low-circle (`effectiveLevel < 3`) non-crit spells maintain
 *   smooth `frameActiveCombatantAndTarget` golden-ratio framing (`triggerCutIn: false`).
 * - Critical Hits (Natural 20 / `isCrit === true`) and Circle 3+ (`effectiveLevel >= 3`) highlight
 *   spells automatically trigger an anti-clipping over-shoulder cut-in (`triggerCutIn: true`).
 */
export function resolveSpellV19VoxelVfxAndCameraProfile(spellOrAction = {}, context = {}) {
  const vfxSchoolId = classifySpellOrActionV19VfxSchool(spellOrAction);
  const baseLight =
    V19_EIGHT_VFX_POINT_LIGHT_PROFILES[vfxSchoolId] || V19_EIGHT_VFX_POINT_LIGHT_PROFILES.martial_steel;

  const baseLevel = Math.max(0, Number(spellOrAction?.level) || 0);
  const effectiveLevel = Math.max(baseLevel, Number(context?.castLevel ?? baseLevel) || 0);
  const isCrit = Boolean(context?.isCrit || Number(context?.naturalRoll) === 20);
  const isHighCircleHighlight = effectiveLevel >= 3;
  const triggerCutIn = Boolean(isCrit || isHighCircleHighlight);

  const aoeR = Math.max(
    0,
    Number(spellOrAction?.aoeRadius || spellOrAction?.aoe?.radius || spellOrAction?.aoe?.length || 0)
  );
  const levelScale = 1 + Math.min(0.85, effectiveLevel * 0.08) + (isCrit ? 0.22 : 0);

  const pointLightProfile = Object.freeze({
    vfxSchoolId,
    colorHex: baseLight.colorHex,
    cssHex: baseLight.cssHex,
    colorTempKelvin: baseLight.colorTempKelvin,
    peakIntensity: Number(Math.min(6.2, baseLight.peakIntensity * levelScale).toFixed(2)),
    attenuationRadiusM: Number(Math.min(14.0, Math.max(baseLight.attenuationRadiusM, aoeR + 2.8)).toFixed(2)),
    decay: baseLight.decay,
    decalDurationSec: baseLight.decalDurationSec,
    voxelSizeM: effectiveLevel >= 3 || isCrit ? 0.055 : 0.045,
    fourStagePipeline: baseLight.fourStagePipeline
  });

  const bg3CameraHint = Object.freeze({
    directorMethod: 'frameActiveCombatantAndTarget',
    trackingMode: triggerCutIn ? 'over_shoulder_highlight_cut_in' : 'golden_ratio_smooth_frame',
    triggerCutIn,
    cutInReason: isCrit
      ? 'natural_20_critical_hit'
      : isHighCircleHighlight
        ? `high_circle_spell_lv${effectiveLevel}`
        : 'standard_tactical_framing',
    cutInDurationSec: triggerCutIn ? 0.65 : 0,
    fovDeltaDeg: triggerCutIn ? (effectiveLevel >= 6 ? -7.5 : -5.5) : 0,
    overShoulderAntiClip: true,
    preserveTacticalReadability: true
  });

  return Object.freeze({
    vfxSchoolId,
    pointLightProfile,
    bg3CameraHint
  });
}

/**
 * Normalizes every expanded PHB spell entry so it satisfies both:
 * 1. The 23 canonical Wave-3 Grimoire schema fields:
 *    (id, name, level, school, cost, range, aoeRadius, targetType, attackType, saveAbility,
 *     saveHalf, damageFormula, damageType, healFormula, concentration, surfaceType,
 *     applyCondition, knockbackMeters, upcastBonus, icon, vfxKind, description, classes)
 * 2. Direct drop-in compatibility aliases consumed by DnD5eCombatAndSpells.js & main.js HUD:
 *    (enName, category, actionCost, aoe, halfOnSave, damageDice, cantripScaleLv5, healDice,
 *     addSpellMod, surfaceEffect, inflictsCondition, upcastable, upcastDiePerLevel,
 *     ignitesGrease, electrifiesWater, usesElevationRule)
 */
function defineGrimoireSpell(spec) {
  const iconKey = ALLOWED_ICON_SET.has(spec.icon) ? spec.icon : GRIMOIRE_ICON_KEYS.SCROLL;
  const level = Number(spec.level ?? 0);
  const cost = spec.cost || 'action';
  const range = Number(spec.range ?? 0);
  const aoeRadius = Number(spec.aoeRadius ?? 0);
  const saveHalf = Boolean(spec.saveHalf ?? false);
  const concentration = Boolean(spec.concentration ?? false);
  const damageFormula = spec.damageFormula ?? null;
  const damageType = spec.damageType ?? null;
  const healFormula = spec.healFormula ?? null;
  const surfaceType = spec.surfaceType ?? null;
  const applyCondition = spec.applyCondition ?? null;
  const knockbackMeters = Number(spec.knockbackMeters ?? 0);
  const upcastBonus = spec.upcastBonus ?? null;
  const classes = Array.isArray(spec.classes) ? Object.freeze([...spec.classes]) : Object.freeze([]);
  const aoeShape = spec.aoeShape || 'sphere';

  const record = {
    // 23 Required Canonical Grimoire Schema Fields
    id: String(spec.id),
    name: String(spec.name),
    level,
    school: String(spec.school),
    cost,
    range,
    aoeRadius,
    targetType: String(spec.targetType || 'enemy'),
    attackType: spec.attackType ?? null,
    saveAbility: spec.saveAbility ?? null,
    saveHalf,
    damageFormula,
    damageType,
    healFormula,
    concentration,
    surfaceType,
    applyCondition,
    knockbackMeters,
    upcastBonus,
    icon: iconKey,
    vfxKind: String(spec.vfxKind || 'arcane'),
    description: String(spec.description),
    classes,

    // Engine & HUD Interoperability Aliases (DnD5eCombatAndSpells.js & main.js)
    enName: String(spec.enName || spec.id),
    category: level === 0 ? 'cantrip' : 'spell',
    actionCost: cost,
    aoe: aoeRadius > 0 ? Object.freeze({ shape: aoeShape, radius: aoeRadius }) : null,
    halfOnSave: saveHalf,
    damageDice: damageFormula,
    cantripScaleLv5: spec.cantripScaleLv5 ?? null,
    healDice: healFormula && /^\d+d\d+/i.test(healFormula) ? healFormula : null,
    addSpellMod: Boolean(spec.addSpellMod ?? false),
    surfaceEffect: surfaceType,
    inflictsCondition: applyCondition,
    upcastable: Boolean(level > 0 && upcastBonus),
    upcastDiePerLevel: spec.upcastDiePerLevel ?? null,
    ignitesGrease: damageType === 'Fire' || Boolean(spec.tacticalMechanics?.ignitesGrease),
    electrifiesWater: damageType === 'Lightning' || Boolean(spec.tacticalMechanics?.electrifiesWater),
    shattersIce: damageType === 'Bludgeoning' || Boolean(spec.tacticalMechanics?.shattersIce),
    purifiesMiasma:
      damageType === 'Radiant' ||
      Boolean(spec.tacticalMechanics?.purifiesMiasma) ||
      Boolean(spec.tacticalMechanics?.sacredBellResonance),
    grantsCoverState: spec.tacticalMechanics?.grantsCoverState || null,
    ignoresCoverAndElevation: Boolean(spec.tacticalMechanics?.ignoresCover),
    usesElevationRule: spec.attackType === 'ranged_spell' || spec.attackType === 'multi_ray',

    // Optional V18 Isekai & Dungeon Ecology Tags + Tactical Mechanics Metadata
    isekaiCategory: spec.isekaiCategory || null,
    ecologyTags: Array.isArray(spec.ecologyTags) ? Object.freeze([...spec.ecologyTags]) : Object.freeze([]),
    tacticalMechanics: Object.freeze({ ...(spec.tacticalMechanics || {}) }),

    // V19 8-School 4-Stage Micro-Voxel VFX + Point-Light Profile + BG3 Camera Director Metadata
    ...resolveSpellV19VoxelVfxAndCameraProfile({
      ...spec,
      level,
      aoeRadius,
      damageType,
      healFormula,
      category: level === 0 ? 'cantrip' : 'spell'
    })
  };

  return Object.freeze(record);
}

/**
 * 48 Canonical D&D 5e PHB / Baldur's Gate 3 Spells
 * - 8 Cantrips (Level 0)
 * - 14 Level 1 Spells
 * - 14 Level 2 Spells
 * - 12 Level 3 Spells
 */
const CORE_48_PHB_SPELLS = {
  // ============================================================================
  // CANTRIPS (8) — LEVEL 0
  // ============================================================================
  chill_touch: defineGrimoireSpell({
    id: 'chill_touch',
    name: '寒颤之触',
    enName: 'Chill Touch',
    level: 0,
    school: '死灵',
    cost: 'action',
    range: 18.0,
    aoeRadius: 0,
    targetType: 'enemy',
    attackType: 'ranged_spell',
    saveAbility: null,
    saveHalf: false,
    damageFormula: '1d8',
    cantripScaleLv5: '2d8',
    damageType: 'Necrotic',
    healFormula: null,
    concentration: false,
    surfaceType: null,
    applyCondition: 'chill_touch_no_heal',
    knockbackMeters: 0,
    upcastBonus: 'Lv5: 2d8',
    icon: GRIMOIRE_ICON_KEYS.SKULL,
    vfxKind: 'eldritch_blast',
    classes: ['sorcerer', 'warlock', 'wizard'],
    tacticalMechanics: { blocksHealingTurns: 1, undeadAttackDisadvantage: true },
    description: '凝聚幽冥骨爪攫住 18.0m 内目标，远程法术命中造成 1d8 黯蚀伤害并施加禁疗咒印，使其直至下回合开始无法恢复任何生命值；若目标为不死生物，其对你发起的攻击掷骰具有劣势。'
  }),

  shocking_grasp: defineGrimoireSpell({
    id: 'shocking_grasp',
    name: '电爪',
    enName: 'Shocking Grasp',
    level: 0,
    school: '塑能',
    cost: 'action',
    range: 1.8,
    aoeRadius: 0,
    targetType: 'enemy',
    attackType: 'melee_spell',
    saveAbility: null,
    saveHalf: false,
    damageFormula: '1d8',
    cantripScaleLv5: '2d8',
    damageType: 'Lightning',
    healFormula: null,
    concentration: false,
    surfaceType: null,
    applyCondition: 'shocked_no_reaction',
    knockbackMeters: 0,
    upcastBonus: 'Lv5: 2d8',
    icon: GRIMOIRE_ICON_KEYS.LIGHTNING,
    vfxKind: 'thunderwave',
    classes: ['sorcerer', 'wizard'],
    tacticalMechanics: { advantageVsMetalArmor: true, stripsReaction: true },
    description: '掌心跃动高压电弧拍向邻近目标（对穿戴金属护甲的目标攻击具有优势），命中造成 1d8 闪电伤害并彻底封锁其反应（无法借机攻击或施展反制），同时令脚下积水带电。'
  }),

  thorn_whip: defineGrimoireSpell({
    id: 'thorn_whip',
    name: '荆棘之鞭',
    enName: 'Thorn Whip',
    level: 0,
    school: '变化',
    cost: 'action',
    range: 9.0,
    aoeRadius: 0,
    targetType: 'enemy',
    attackType: 'melee_spell',
    saveAbility: null,
    saveHalf: false,
    damageFormula: '1d6',
    cantripScaleLv5: '2d6',
    damageType: 'Piercing',
    healFormula: null,
    concentration: false,
    surfaceType: null,
    applyCondition: 'pulled_off_balance',
    knockbackMeters: -3.0,
    upcastBonus: 'Lv5: 2d6',
    icon: GRIMOIRE_ICON_KEYS.SHOVE,
    vfxKind: 'physical',
    classes: ['druid'],
    tacticalMechanics: { pullMeters: 3.0, triggersSpikeGrowthTravel: true },
    description: '甩出 9.0m 倒刺藤鞭抽击敌人，造成 1d6 穿刺伤害；若目标体型不超过大型，立即将其向你强行拉近 3.0m——可将高桥弓手拽落断崖，或拖入《荆棘丛生》与火海地表。'
  }),

  produce_flame: defineGrimoireSpell({
    id: 'produce_flame',
    name: '燃火术',
    enName: 'Produce Flame',
    level: 0,
    school: '咒法',
    cost: 'action',
    range: 9.0,
    aoeRadius: 0,
    targetType: 'enemy',
    attackType: 'ranged_spell',
    saveAbility: null,
    saveHalf: false,
    damageFormula: '1d8',
    cantripScaleLv5: '2d8',
    damageType: 'Fire',
    healFormula: null,
    concentration: false,
    surfaceType: null,
    applyCondition: null,
    knockbackMeters: 0,
    upcastBonus: 'Lv5: 2d8',
    icon: GRIMOIRE_ICON_KEYS.FIREBALL,
    vfxKind: 'firebolt',
    classes: ['druid'],
    tacticalMechanics: { lightRadiusMeters: 9.0, ignitesFlammableSurfaces: true },
    description: '掌心托起温亮不伤己身的林地火种照亮周身 9.0m 幽暗岩窟，并可随时掷向敌人进行远程法术攻击，造成 1d8 火焰伤害并引燃蛛网或黑油地表。'
  }),

  thaumaturgy: defineGrimoireSpell({
    id: 'thaumaturgy',
    name: '奇术',
    enName: 'Thaumaturgy',
    level: 0,
    school: '变化',
    cost: 'action',
    range: 9.0,
    aoeRadius: 0,
    targetType: 'self',
    attackType: 'buff',
    saveAbility: null,
    saveHalf: false,
    damageFormula: null,
    damageType: null,
    healFormula: null,
    concentration: false,
    surfaceType: null,
    applyCondition: 'thaumaturgy_intimidation_adv',
    knockbackMeters: 0,
    upcastBonus: null,
    icon: GRIMOIRE_ICON_KEYS.EYE,
    vfxKind: 'sacred_flame',
    classes: ['cleric'],
    tacticalMechanics: { advantageSkills: ['威吓'], durationTurns: 10 },
    description: '引动神圣异象令嗓音如洪钟轰鸣、双眸泛起炽光、脚下石砖微颤，在未来 10 回合内进行魅力（威吓）与气势交涉检定时直接获得优势。'
  }),

  guidance: defineGrimoireSpell({
    id: 'guidance',
    name: '神导术',
    enName: 'Guidance',
    level: 0,
    school: '预言',
    cost: 'action',
    range: 1.8,
    aoeRadius: 0,
    targetType: 'ally',
    attackType: 'buff',
    saveAbility: null,
    saveHalf: false,
    damageFormula: null,
    damageType: null,
    healFormula: null,
    concentration: true,
    surfaceType: null,
    applyCondition: 'guidance_skill_d4',
    knockbackMeters: 0,
    upcastBonus: null,
    icon: GRIMOIRE_ICON_KEYS.SCROLL,
    vfxKind: 'healing_word',
    classes: ['cleric', 'druid'],
    tacticalMechanics: { skillCheckBonusDice: '1d4', durationTurns: 10 },
    description: '专注：轻触一名盟友降下洞察启示，使其下一次进行任意属性或技能检定（撬锁、游说、调查、奥术、运动）时额外获得 +1d4 加值。'
  }),

  blade_ward: defineGrimoireSpell({
    id: 'blade_ward',
    name: '剑刃防护',
    enName: 'Blade Ward',
    level: 0,
    school: '防护',
    cost: 'action',
    range: 0,
    aoeRadius: 0,
    targetType: 'self',
    attackType: 'buff',
    saveAbility: null,
    saveHalf: false,
    damageFormula: null,
    damageType: null,
    healFormula: null,
    concentration: false,
    surfaceType: null,
    applyCondition: 'blade_ward_physical_resist',
    knockbackMeters: 0,
    upcastBonus: null,
    icon: GRIMOIRE_ICON_KEYS.SHIELD,
    vfxKind: 'arcane',
    classes: ['bard', 'sorcerer', 'warlock', 'wizard'],
    tacticalMechanics: { grantResistances: ['Bludgeoning', 'Piercing', 'Slashing'], durationTurns: 2 },
    description: '在胸前勾勒棱镜护印，在未来 2 回合内获得钝击、穿刺与挥砍三类武器物理伤害抗性（所受物理伤害直接减半）。'
  }),

  acid_splash: defineGrimoireSpell({
    id: 'acid_splash',
    name: '酸液飞溅',
    enName: 'Acid Splash',
    level: 0,
    school: '咒法',
    cost: 'action',
    range: 18.0,
    aoeRadius: 2.0,
    targetType: 'area_enemy',
    attackType: 'save',
    saveAbility: 'DEX',
    saveHalf: false,
    damageFormula: '1d6',
    cantripScaleLv5: '2d6',
    damageType: 'Acid',
    healFormula: null,
    concentration: false,
    surfaceType: 'acid',
    applyCondition: 'acid_armor_corroded',
    knockbackMeters: 0,
    upcastBonus: 'Lv5: 2d6',
    icon: GRIMOIRE_ICON_KEYS.ELDRITCH,
    vfxKind: 'poison',
    classes: ['sorcerer', 'wizard'],
    tacticalMechanics: { maxClusterTargets: 2, armorPenaltyOnFail: -1 },
    description: '投出一团沸腾蚀骨酸泡，在半径 2.0m 小范围内迸裂溅射并排双目标或密集敌群；敏捷豁免失败者承受 1d6 强酸伤害并在地面残留腐蚀酸滩。'
  }),

  // ============================================================================
  // LEVEL 1 SPELLS (14)
  // ============================================================================
  faerie_fire: defineGrimoireSpell({
    id: 'faerie_fire',
    name: '妖火',
    enName: 'Faerie Fire',
    level: 1,
    school: '塑能',
    cost: 'action',
    range: 18.0,
    aoeRadius: 3.5,
    targetType: 'ground',
    attackType: 'save',
    saveAbility: 'DEX',
    saveHalf: false,
    damageFormula: null,
    damageType: null,
    healFormula: null,
    concentration: true,
    surfaceType: null,
    applyCondition: 'faerie_fire_outlined',
    knockbackMeters: 0,
    upcastBonus: null,
    icon: GRIMOIRE_ICON_KEYS.EYE,
    vfxKind: 'sacred_flame',
    classes: ['bard', 'druid'],
    tacticalMechanics: { revealsInvisible: true, grantsPartyAttackAdvantage: true, durationTurns: 10 },
    description: '专注：在半径 3.5m 区域绽放翠紫秘光；敏捷豁免失败的所有敌人被辉光勾勒轮廓，不仅无法隐形，且我方全队对其发起的一切攻击掷骰均获得优势！'
  }),

  entangle: defineGrimoireSpell({
    id: 'entangle',
    name: '纠缠术',
    enName: 'Entangle',
    level: 1,
    school: '咒法',
    cost: 'action',
    range: 18.0,
    aoeRadius: 3.5,
    targetType: 'ground',
    attackType: 'save',
    saveAbility: 'STR',
    saveHalf: false,
    damageFormula: null,
    damageType: null,
    healFormula: null,
    concentration: true,
    surfaceType: 'entangling_vines',
    applyCondition: 'restrained',
    knockbackMeters: 0,
    upcastBonus: null,
    icon: GRIMOIRE_ICON_KEYS.SHOVE,
    vfxKind: 'poison',
    classes: ['druid', 'ranger'],
    tacticalMechanics: { difficultTerrain: true, flammableSurface: true },
    description: '专注：石缝间疯长出半径 3.5m 盘根错节的束缚藤蔓地表（困难地形，遇火可燃）；力量豁免失败者陷入束缚（移速归零、攻击劣势、全队对其攻击具有优势）。'
  }),

  inflict_wounds: defineGrimoireSpell({
    id: 'inflict_wounds',
    name: '致伤术',
    enName: 'Inflict Wounds',
    level: 1,
    school: '死灵',
    cost: 'action',
    range: 1.8,
    aoeRadius: 0,
    targetType: 'enemy',
    attackType: 'melee_spell',
    saveAbility: null,
    saveHalf: false,
    damageFormula: '3d10',
    damageType: 'Necrotic',
    healFormula: null,
    concentration: false,
    surfaceType: null,
    applyCondition: null,
    knockbackMeters: 0,
    upcastBonus: '+1d10/环',
    upcastDiePerLevel: '1d10',
    icon: GRIMOIRE_ICON_KEYS.SKULL,
    vfxKind: 'eldritch_blast',
    classes: ['cleric'],
    tacticalMechanics: { autoCritOnParalyzed: true },
    description: '指尖缠绕枯败死气按向近战目标，近战法术攻击命中即造成惊人的 3d10 黯蚀重创（对定身麻痹目标贴身施放必定暴击至 6d10；升环每环 +1d10）。'
  }),

  armor_of_agathys: defineGrimoireSpell({
    id: 'armor_of_agathys',
    name: '艾嘉西斯之铠',
    enName: 'Armor of Agathys',
    level: 1,
    school: '防护',
    cost: 'action',
    range: 0,
    aoeRadius: 0,
    targetType: 'self',
    attackType: 'buff',
    saveAbility: null,
    saveHalf: false,
    damageFormula: '5',
    damageType: 'Cold',
    healFormula: '5',
    concentration: false,
    surfaceType: null,
    applyCondition: 'armor_of_agathys',
    knockbackMeters: 0,
    upcastBonus: '每环 +5 临时生命与 +5 寒霜反伤',
    icon: GRIMOIRE_ICON_KEYS.FROST,
    vfxKind: 'frost',
    classes: ['warlock'],
    tacticalMechanics: { tempHpGranted: 5, meleeColdRetaliation: 5, upcastScaleFlat: 5 },
    description: '无需专注：极地白霜覆满全身，立即获得 +5 临时生命值；在此临时生命耗尽前，任何以近战攻击命中你的敌人都将自动承受 5 点冷冻反伤（升环每环 +5/+5）。'
  }),

  chromatic_orb: defineGrimoireSpell({
    id: 'chromatic_orb',
    name: '繁彩球',
    enName: 'Chromatic Orb',
    level: 1,
    school: '塑能',
    cost: 'action',
    range: 18.0,
    aoeRadius: 2.0,
    targetType: 'enemy',
    attackType: 'ranged_spell',
    saveAbility: null,
    saveHalf: false,
    damageFormula: '3d8',
    damageType: 'ElementalChoice',
    healFormula: null,
    concentration: false,
    surfaceType: 'chromatic_elemental',
    applyCondition: null,
    knockbackMeters: 0,
    upcastBonus: '+1d8/环',
    upcastDiePerLevel: '1d8',
    icon: GRIMOIRE_ICON_KEYS.ELDRITCH,
    vfxKind: 'arcane',
    classes: ['sorcerer', 'wizard'],
    tacticalMechanics: {
      selectableElements: ['Acid', 'Cold', 'Fire', 'Lightning', 'Poison', 'Thunder'],
      defaultElement: 'Lightning',
      triggersSurfaceAlchemy: true
    },
    description: '凝练棱镜钻石能量掷出元素宝球，可自选强酸、冷冻、火焰、闪电、毒素或雷鸣属性；远程法术命中造成 3d8 对应元素伤害，并直接触发油火、冻冰或带电水洼等元素地表连锁反应！'
  }),

  bless: defineGrimoireSpell({
    id: 'bless',
    name: '祝福术',
    enName: 'Bless',
    level: 1,
    school: '惑控',
    cost: 'action',
    range: 9.0,
    aoeRadius: 4.5,
    targetType: 'ally',
    attackType: 'buff',
    saveAbility: null,
    saveHalf: false,
    damageFormula: null,
    damageType: null,
    healFormula: null,
    concentration: true,
    surfaceType: null,
    applyCondition: 'blessed_d4',
    knockbackMeters: 0,
    upcastBonus: '每环 +1 名友军',
    icon: GRIMOIRE_ICON_KEYS.HEAL,
    vfxKind: 'healing_word',
    classes: ['cleric', 'paladin'],
    tacticalMechanics: { maxTargets: 3, attackBonusDice: '1d4', saveBonusDice: '1d4', durationTurns: 10 },
    description: '专注：圣咏辉光笼罩 9.0m 内至多 3 名友军，使其每次进行攻击掷骰与豁免检定时均额外获得 +1d4 加值（升环每环可多庇佑 +1 名同伴）。'
  }),

  bane: defineGrimoireSpell({
    id: 'bane',
    name: '灾祸术',
    enName: 'Bane',
    level: 1,
    school: '惑控',
    cost: 'action',
    range: 9.0,
    aoeRadius: 4.5,
    targetType: 'area_enemy',
    attackType: 'save',
    saveAbility: 'CHA',
    saveHalf: false,
    damageFormula: null,
    damageType: null,
    healFormula: null,
    concentration: true,
    surfaceType: null,
    applyCondition: 'baned_minus_d4',
    knockbackMeters: 0,
    upcastBonus: '每环 +1 名敌军',
    icon: GRIMOIRE_ICON_KEYS.SKULL,
    vfxKind: 'eldritch_blast',
    classes: ['bard', 'cleric'],
    tacticalMechanics: { maxTargets: 3, attackPenaltyDice: '-1d4', savePenaltyDice: '-1d4', durationTurns: 10 },
    description: '专注：低语厄运侵蚀 9.0m 内至多 3 名敌军的心神；魅力豁免失败者在持续期间一切攻击掷骰与豁免检定均承受 -1d4 减值（升环每环 +1 名目标）。'
  }),

  command_halt: defineGrimoireSpell({
    id: 'command_halt',
    name: '命令术：止步',
    enName: 'Command: Halt',
    level: 1,
    school: '惑控',
    cost: 'action',
    range: 18.0,
    aoeRadius: 0,
    targetType: 'enemy',
    attackType: 'save',
    saveAbility: 'WIS',
    saveHalf: false,
    damageFormula: null,
    damageType: null,
    healFormula: null,
    concentration: false,
    surfaceType: null,
    applyCondition: 'commanded_halt',
    knockbackMeters: 0,
    upcastBonus: '每环 +1 名敌军',
    icon: GRIMOIRE_ICON_KEYS.SCROLL,
    vfxKind: 'sacred_flame',
    classes: ['cleric', 'paladin'],
    tacticalMechanics: { skipsTargetNextTurn: true, breaksConcentration: false },
    description: '无需专注的强效控场：吐出不可违逆的单字律令“止步！”；目标感知豁免失败则僵立原地，其下一整个回合无法移动且不得执行任何动作或附赠动作。'
  }),

  sanctuary: defineGrimoireSpell({
    id: 'sanctuary',
    name: '庇护术',
    enName: 'Sanctuary',
    level: 1,
    school: '防护',
    cost: 'bonus',
    range: 9.0,
    aoeRadius: 0,
    targetType: 'ally',
    attackType: 'buff',
    saveAbility: 'WIS',
    saveHalf: false,
    damageFormula: null,
    damageType: null,
    healFormula: null,
    concentration: false,
    surfaceType: null,
    applyCondition: 'sanctuary_warded',
    knockbackMeters: 0,
    upcastBonus: null,
    icon: GRIMOIRE_ICON_KEYS.SHIELD,
    vfxKind: 'healing_word',
    classes: ['cleric'],
    tacticalMechanics: { blocksDirectTargetingSave: 'WIS', endsOnHostileCast: true, durationTurns: 10 },
    description: '【附赠动作，无需专注】为濒危同伴披上宁静圣幕；任何试图直接攻击或对其施放伤害法术的敌人必须先通过感知豁免，否则只能改换目标或浪费本次攻击（受术者主动伤敌则解除）。'
  }),

  witch_bolt: defineGrimoireSpell({
    id: 'witch_bolt',
    name: '巫术箭',
    enName: 'Witch Bolt',
    level: 1,
    school: '塑能',
    cost: 'action',
    range: 18.0,
    aoeRadius: 0,
    targetType: 'enemy',
    attackType: 'ranged_spell',
    saveAbility: null,
    saveHalf: false,
    damageFormula: '1d12',
    damageType: 'Lightning',
    healFormula: null,
    concentration: true,
    surfaceType: null,
    applyCondition: 'witch_bolt_tethered',
    knockbackMeters: 0,
    upcastBonus: '初始伤害 +1d12/环',
    upcastDiePerLevel: '1d12',
    icon: GRIMOIRE_ICON_KEYS.LIGHTNING,
    vfxKind: 'thunderwave',
    classes: ['sorcerer', 'warlock', 'wizard'],
    tacticalMechanics: { sustainedArcDamageDice: '1d12', maxTetherMeters: 18.0 },
    description: '专注：射出幽蓝雷链贯入目标体内造成 1d12 闪电伤害并维持持续电弧连接；后续每回合无需再次检定或耗位，仅用动作即可自动激发 1d12 闪电灼击，并令水洼带电。'
  }),

  ensnaring_strike: defineGrimoireSpell({
    id: 'ensnaring_strike',
    name: '诱捕打击',
    enName: 'Ensnaring Strike',
    level: 1,
    school: '咒法',
    cost: 'bonus',
    range: 18.0,
    aoeRadius: 0,
    targetType: 'enemy',
    attackType: 'save',
    saveAbility: 'STR',
    saveHalf: false,
    damageFormula: '1d6',
    damageType: 'Piercing',
    healFormula: null,
    concentration: true,
    surfaceType: null,
    applyCondition: 'restrained',
    knockbackMeters: 0,
    upcastBonus: '+1d6/环',
    upcastDiePerLevel: '1d6',
    icon: GRIMOIRE_ICON_KEYS.BOW,
    vfxKind: 'physical',
    classes: ['ranger'],
    tacticalMechanics: { largeCreatureSaveAdvantage: true, startOfTurnDamageDice: '1d6' },
    description: '【附赠动作，需专注】将翠绿荆棘注于箭矢或兵刃，命中瞬间炸开活体刺藤；目标力量豁免失败即被死死束缚（移速归零、全队对其攻击获优势），且每回合开始承受 1d6 穿刺伤害。'
  }),

  hail_of_thorns: defineGrimoireSpell({
    id: 'hail_of_thorns',
    name: '棘雹术',
    enName: 'Hail of Thorns',
    level: 1,
    school: '咒法',
    cost: 'bonus',
    range: 18.0,
    aoeRadius: 2.0,
    targetType: 'area_enemy',
    attackType: 'save',
    saveAbility: 'DEX',
    saveHalf: true,
    damageFormula: '1d10',
    damageType: 'Piercing',
    healFormula: null,
    concentration: true,
    surfaceType: null,
    applyCondition: null,
    knockbackMeters: 0,
    upcastBonus: '+1d10/环',
    upcastDiePerLevel: '1d10',
    icon: GRIMOIRE_ICON_KEYS.BOW,
    vfxKind: 'physical',
    classes: ['ranger'],
    tacticalMechanics: { combinesWithRangedWeaponShot: true },
    description: '【附赠动作，需专注】远程射击在半空化作漫天铁刺棘雨，除正常箭矢伤害外，对落点半径 2.0m 内的目标与周围敌群齐射造成 1d10 穿刺伤害（敏捷豁免减半；升环每环 +1d10）。'
  }),

  dissonant_whispers: defineGrimoireSpell({
    id: 'dissonant_whispers',
    name: '不谐低语',
    enName: 'Dissonant Whispers',
    level: 1,
    school: '惑控',
    cost: 'action',
    range: 18.0,
    aoeRadius: 0,
    targetType: 'enemy',
    attackType: 'save',
    saveAbility: 'WIS',
    saveHalf: true,
    damageFormula: '3d6',
    damageType: 'Psychic',
    healFormula: null,
    concentration: false,
    surfaceType: null,
    applyCondition: 'frightened_forced_flee',
    knockbackMeters: 4.5,
    upcastBonus: '+1d6/环',
    upcastDiePerLevel: '1d6',
    icon: GRIMOIRE_ICON_KEYS.SKULL,
    vfxKind: 'eldritch_blast',
    classes: ['bard', 'warlock'],
    tacticalMechanics: { consumesVictimReactionToFlee: true, provokesOpportunityAttacks: true },
    description: '向单个敌人的脑海灌入撕裂理智的畸变低语，造成 3d6 心灵伤害（感知豁免减半）；豁免失败者立即消耗自身反应恐慌溃逃，直接触发周围所有我方前排战士的借机攻击！'
  }),

  feather_fall: defineGrimoireSpell({
    id: 'feather_fall',
    name: '羽落术',
    enName: 'Feather Fall',
    level: 1,
    school: '变化',
    cost: 'reaction',
    range: 18.0,
    aoeRadius: 9.0,
    targetType: 'ally',
    attackType: 'buff',
    saveAbility: null,
    saveHalf: false,
    damageFormula: null,
    damageType: null,
    healFormula: null,
    concentration: false,
    surfaceType: null,
    applyCondition: 'feather_fall_immune',
    knockbackMeters: 0,
    upcastBonus: null,
    icon: GRIMOIRE_ICON_KEYS.MISTY,
    vfxKind: 'misty_step',
    classes: ['bard', 'sorcerer', 'wizard'],
    tacticalMechanics: { negatesCliffFallDamage: true, preventsFallProne: true, durationTurns: 10 },
    description: '反应：在同伴被推落高桥或主动跃入深渊峡谷的瞬间托起轻盈风垫，令 9.0m 内全队完全免疫高处坠崖钝击伤害，且落地绝不会摔倒。'
  }),

  // ============================================================================
  // LEVEL 2 SPELLS (14)
  // ============================================================================
  moonbeam: defineGrimoireSpell({
    id: 'moonbeam',
    name: '月华之光',
    enName: 'Moonbeam',
    level: 2,
    school: '塑能',
    cost: 'action',
    range: 18.0,
    aoeRadius: 2.0,
    targetType: 'ground',
    attackType: 'save',
    saveAbility: 'CON',
    saveHalf: true,
    damageFormula: '2d10',
    damageType: 'Radiant',
    healFormula: null,
    concentration: true,
    surfaceType: 'moonbeam_pillar',
    applyCondition: 'moonbeam_seared',
    knockbackMeters: 0,
    upcastBonus: '+1d10/环',
    upcastDiePerLevel: '1d10',
    icon: GRIMOIRE_ICON_KEYS.HEAL,
    vfxKind: 'sacred_flame',
    classes: ['druid'],
    tacticalMechanics: { movablePillarMeters: 18.0, shapechangerDisadvantage: true },
    description: '专注：自夜穹垂落半径 2.0m 的清冽银白光柱，踏入或在其中开始回合的敌人承受 2d10 光耀灼烧（体质豁免减半，变形生物豁免劣势）；后续每回合可用动作平移光柱横扫战场。'
  }),

  spike_growth: defineGrimoireSpell({
    id: 'spike_growth',
    name: '荆棘丛生',
    enName: 'Spike Growth',
    level: 2,
    school: '变化',
    cost: 'action',
    range: 18.0,
    aoeRadius: 6.0,
    targetType: 'ground',
    attackType: 'hazard',
    saveAbility: null,
    saveHalf: false,
    damageFormula: '2d4',
    damageType: 'Piercing',
    healFormula: null,
    concentration: true,
    surfaceType: 'spike_growth',
    applyCondition: 'lacerated_footing',
    knockbackMeters: 0,
    upcastBonus: null,
    icon: GRIMOIRE_ICON_KEYS.SHOVE,
    vfxKind: 'poison',
    classes: ['druid', 'ranger'],
    tacticalMechanics: { difficultTerrain: true, damagePer1_5Meters: '2d4', noSaveOnMovement: true },
    description: '专注：令半径 6.0m 地面扭曲疯长出锋利骨刺与暗棘（困难地形 2x 移速消耗）；无需豁免，任何在其中步行或被推击/荆棘之鞭强行拖拽的生物，每移动 1.5m 必定承受 2d4 穿刺撕裂！'
  }),

  spiritual_weapon: defineGrimoireSpell({
    id: 'spiritual_weapon',
    name: '灵体武器',
    enName: 'Spiritual Weapon',
    level: 2,
    school: '塑能',
    cost: 'bonus',
    range: 18.0,
    aoeRadius: 0,
    targetType: 'enemy',
    attackType: 'melee_spell',
    saveAbility: null,
    saveHalf: false,
    damageFormula: '1d8',
    damageType: 'Force',
    healFormula: null,
    concentration: false,
    surfaceType: null,
    applyCondition: 'spiritual_weapon_flanked',
    knockbackMeters: 0,
    upcastBonus: '每高两环 +1d8',
    icon: GRIMOIRE_ICON_KEYS.SWORD,
    vfxKind: 'sacred_flame',
    classes: ['cleric'],
    tacticalMechanics: { summonsFloatingWeapon: true, addsSpellcastingModifierToDamage: true, durationTurns: 10 },
    description: '【附赠动作，无需专注】在敌阵旁唤出一柄悬浮半空的辉光圣锤协同作战，施放当回合即刻发动一次近战法术攻击造成 1d8 + 施法修正力场伤害，与《灵体卫士》完美叠加！'
  }),

  mirror_image: defineGrimoireSpell({
    id: 'mirror_image',
    name: '镜像术',
    enName: 'Mirror Image',
    level: 2,
    school: '幻术',
    cost: 'action',
    range: 0,
    aoeRadius: 0,
    targetType: 'self',
    attackType: 'buff',
    saveAbility: null,
    saveHalf: false,
    damageFormula: null,
    damageType: null,
    healFormula: null,
    concentration: false,
    surfaceType: null,
    applyCondition: 'mirror_image_3',
    knockbackMeters: 0,
    upcastBonus: null,
    icon: GRIMOIRE_ICON_KEYS.MISTY,
    vfxKind: 'misty_step',
    classes: ['sorcerer', 'warlock', 'wizard'],
    tacticalMechanics: { initialDuplicates: 3, acPerDuplicate: 3, initialAcBonus: 9 },
    description: '无需专注：在身边折射出 3 道与真身同步起舞的幻影分身，立即获得高达 +9 AC 防御加值；每当敌方攻击因该加值失手时，一道幻影替你碎裂消散（防御依次递减为 +6 / +3 / 0）。'
  }),

  web: defineGrimoireSpell({
    id: 'web',
    name: '蛛网术',
    enName: 'Web',
    level: 2,
    school: '咒法',
    cost: 'action',
    range: 18.0,
    aoeRadius: 4.0,
    targetType: 'ground',
    attackType: 'save',
    saveAbility: 'DEX',
    saveHalf: false,
    damageFormula: null,
    damageType: null,
    healFormula: null,
    concentration: true,
    surfaceType: 'web',
    applyCondition: 'enwebbed',
    knockbackMeters: 0,
    upcastBonus: null,
    icon: GRIMOIRE_ICON_KEYS.SCROLL,
    vfxKind: 'grease',
    classes: ['sorcerer', 'wizard'],
    tacticalMechanics: { difficultTerrain: true, flammableComboToRagingFire: '2d4', negatesFallDamageOnLanding: true },
    description: '专注：在半径 4.0m 隘口铺满层叠黏稠蛛网地表（困难地形）；敏捷豁免失败者陷入蛛网束缚无法移动。蛛网极度易燃——一遇任何火焰法术即刻轰燃化为 2d4 狂暴火海（raging_fire）！'
  }),

  darkness: defineGrimoireSpell({
    id: 'darkness',
    name: '黑暗术',
    enName: 'Darkness',
    level: 2,
    school: '塑能',
    cost: 'action',
    range: 18.0,
    aoeRadius: 4.5,
    targetType: 'ground',
    attackType: 'hazard',
    saveAbility: null,
    saveHalf: false,
    damageFormula: null,
    damageType: null,
    healFormula: null,
    concentration: true,
    surfaceType: 'magical_darkness',
    applyCondition: 'blinded_in_darkness',
    knockbackMeters: 0,
    upcastBonus: null,
    icon: GRIMOIRE_ICON_KEYS.EYE,
    vfxKind: 'eldritch_blast',
    classes: ['sorcerer', 'warlock', 'wizard'],
    tacticalMechanics: { blocksRangedLineOfSight: true, blocksStandardDarkvision: true },
    description: '专注：张开半径 4.5m 连普通黑暗视觉也无法穿透的深渊墨球，彻底阻断内外一切弓弩与远程法术视线，并令踏入其中的生物陷入目盲，成为我方小队安全的战术掩体。'
  }),

  lesser_restoration: defineGrimoireSpell({
    id: 'lesser_restoration',
    name: '次级复原术',
    enName: 'Lesser Restoration',
    level: 2,
    school: '防护',
    cost: 'action',
    range: 1.8,
    aoeRadius: 0,
    targetType: 'ally',
    attackType: 'buff',
    saveAbility: null,
    saveHalf: false,
    damageFormula: null,
    damageType: null,
    healFormula: null,
    concentration: false,
    surfaceType: null,
    applyCondition: 'restored_clarity',
    knockbackMeters: 0,
    upcastBonus: null,
    icon: GRIMOIRE_ICON_KEYS.HEAL,
    vfxKind: 'healing_word',
    classes: ['bard', 'cleric', 'druid', 'paladin', 'ranger'],
    tacticalMechanics: { cleansesConditions: ['paralyzed', 'poisoned', 'blinded', 'diseased', 'deafened'] },
    description: '掌心泛起澄澈净光抚过同伴额头，立即解除目标身上承受的麻痹（人类定身术）、中毒、目盲、耳聋或水银疫病状态。'
  }),

  heat_metal: defineGrimoireSpell({
    id: 'heat_metal',
    name: '灼热金属',
    enName: 'Heat Metal',
    level: 2,
    school: '变化',
    cost: 'action',
    range: 18.0,
    aoeRadius: 0,
    targetType: 'enemy',
    attackType: 'save',
    saveAbility: 'CON',
    saveHalf: false,
    damageFormula: '2d8',
    damageType: 'Fire',
    healFormula: null,
    concentration: true,
    surfaceType: null,
    applyCondition: 'heat_metal_disadvantage',
    knockbackMeters: 0,
    upcastBonus: '+1d8/环',
    upcastDiePerLevel: '1d8',
    icon: GRIMOIRE_ICON_KEYS.FIREBALL,
    vfxKind: 'firebolt',
    classes: ['bard', 'druid'],
    tacticalMechanics: { guaranteedFireDamage: true, disarmsOrInflictsDisadvantage: true, bonusActionRepeat: true },
    description: '专注：令敌方紧握的铁刃或身上的重甲瞬间烧至赤红，直接造成必中的 2d8 火焰伤害；体质豁免失败的持武者被迫脱手缴械，穿甲者则一切攻击与检定均陷入劣势，后续可用附赠动作持续炙烤！'
  }),

  blindness: defineGrimoireSpell({
    id: 'blindness',
    name: '目盲术',
    enName: 'Blindness',
    level: 2,
    school: '死灵',
    cost: 'action',
    range: 18.0,
    aoeRadius: 0,
    targetType: 'enemy',
    attackType: 'save',
    saveAbility: 'CON',
    saveHalf: false,
    damageFormula: null,
    damageType: null,
    healFormula: null,
    concentration: false,
    surfaceType: null,
    applyCondition: 'blinded',
    knockbackMeters: 0,
    upcastBonus: '每环 +1 名敌军',
    icon: GRIMOIRE_ICON_KEYS.EYE,
    vfxKind: 'eldritch_blast',
    classes: ['bard', 'cleric', 'sorcerer', 'wizard'],
    tacticalMechanics: { capsTargetSightRangeMeters: 3.0, victimAttackDisadvantage: true, attackersGainAdvantage: true },
    description: '无需专注的高性价比致盲咒：灰翳封死敌人的双目，体质豁免失败则陷入目盲——远程射程被压缩至 3.0m，其自身攻击掷骰全部劣势，而我方全队对其攻击均享有优势！'
  }),

  silence: defineGrimoireSpell({
    id: 'silence',
    name: '沉默术',
    enName: 'Silence',
    level: 2,
    school: '幻术',
    cost: 'action',
    range: 18.0,
    aoeRadius: 4.5,
    targetType: 'ground',
    attackType: 'hazard',
    saveAbility: null,
    saveHalf: false,
    damageFormula: null,
    damageType: null,
    healFormula: null,
    concentration: true,
    surfaceType: 'silence_dome',
    applyCondition: 'silenced',
    knockbackMeters: 0,
    upcastBonus: null,
    icon: GRIMOIRE_ICON_KEYS.SCROLL,
    vfxKind: 'arcane',
    classes: ['bard', 'cleric', 'ranger'],
    tacticalMechanics: { blocksVerbalSpellcasting: true, grantsThunderImmunity: true },
    description: '专注：降下半径 4.5m 的绝对无声穹顶，吞没一切声响；结界内所有生物完全免疫雷鸣伤害，且敌方司祭与法师被彻底封锁言语成分，无法在区域内施展任何咒语！'
  }),

  invisibility: defineGrimoireSpell({
    id: 'invisibility',
    name: '隐形术',
    enName: 'Invisibility',
    level: 2,
    school: '幻术',
    cost: 'action',
    range: 1.8,
    aoeRadius: 0,
    targetType: 'ally',
    attackType: 'buff',
    saveAbility: null,
    saveHalf: false,
    damageFormula: null,
    damageType: null,
    healFormula: null,
    concentration: true,
    surfaceType: null,
    applyCondition: 'invisible',
    knockbackMeters: 0,
    upcastBonus: '每环 +1 名友军',
    icon: GRIMOIRE_ICON_KEYS.MISTY,
    vfxKind: 'misty_step',
    classes: ['bard', 'sorcerer', 'warlock', 'wizard'],
    tacticalMechanics: { bypassesOpportunityAttacks: true, openingStrikeGuaranteedAdvantage: true },
    description: '专注：折曲光线令自身或邻近盟友彻底隐去形迹；隐形期间可无视借机攻击潜行绕至敌军高台背后，破隐发起的第一记偷袭或重击必定享有优势！'
  }),

  aid: defineGrimoireSpell({
    id: 'aid',
    name: '援助术',
    enName: 'Aid',
    level: 2,
    school: '防护',
    cost: 'action',
    range: 9.0,
    aoeRadius: 9.0,
    targetType: 'ally',
    attackType: 'heal',
    saveAbility: null,
    saveHalf: false,
    damageFormula: null,
    damageType: null,
    healFormula: '5',
    concentration: false,
    surfaceType: null,
    applyCondition: 'aid_max_hp_bolstered',
    knockbackMeters: 0,
    upcastBonus: '每环生命上限再 +5',
    icon: GRIMOIRE_ICON_KEYS.HEAL,
    vfxKind: 'healing_word',
    classes: ['cleric', 'paladin'],
    tacticalMechanics: { partyWideMaxHpIncrease: 5, upcastMaxHpPerLevel: 5, persistsUntilLongRest: true },
    description: '无需专注的长效全队强化：坚韧战歌贯注 9.0m 内全队同伴，令所有成员的生命值上限与当前生命值同步永久提升 +5 直至下次长休（升环每环全队额外再 +5）！'
  }),

  calm_emotions: defineGrimoireSpell({
    id: 'calm_emotions',
    name: '安抚情绪',
    enName: 'Calm Emotions',
    level: 2,
    school: '惑控',
    cost: 'action',
    range: 18.0,
    aoeRadius: 4.5,
    targetType: 'ground',
    attackType: 'save',
    saveAbility: 'CHA',
    saveHalf: false,
    damageFormula: null,
    damageType: null,
    healFormula: null,
    concentration: true,
    surfaceType: null,
    applyCondition: 'calmed_serenity',
    knockbackMeters: 0,
    upcastBonus: null,
    icon: GRIMOIRE_ICON_KEYS.HEAL,
    vfxKind: 'healing_word',
    classes: ['bard', 'cleric'],
    tacticalMechanics: { suppressesConditions: ['charmed', 'frightened', 'raging'], pacifiesHostileHumanoids: true },
    description: '专注：向半径 4.5m 播撒平和心波，既可直接镇压解除友军遭受的魅惑与恐慌，亦可迫使魅力豁免失败的狂暴敌军平息杀意、暂时退出狂怒或敌对状态。'
  }),

  flaming_sphere: defineGrimoireSpell({
    id: 'flaming_sphere',
    name: '炽焰法球',
    enName: 'Flaming Sphere',
    level: 2,
    school: '咒法',
    cost: 'action',
    range: 18.0,
    aoeRadius: 2.0,
    targetType: 'ground',
    attackType: 'save',
    saveAbility: 'DEX',
    saveHalf: true,
    damageFormula: '2d6',
    damageType: 'Fire',
    healFormula: null,
    concentration: true,
    surfaceType: 'fire',
    applyCondition: 'burning',
    knockbackMeters: 0,
    upcastBonus: '+1d6/环',
    upcastDiePerLevel: '1d6',
    icon: GRIMOIRE_ICON_KEYS.FIREBALL,
    vfxKind: 'fireball',
    classes: ['druid', 'wizard'],
    tacticalMechanics: { movableRamMeters: 9.0, bonusActionRam: true, ignitesFlammableSurfaces: true },
    description: '专注：在战场上召唤一颗直径 2.0m 翻滚咆哮的熔岩火球，可用附赠动作驱使其撞击敌阵，对邻近敌人造成 2d6 火焰伤害（敏捷豁免减半），并沿途引爆一切黑油与蛛网地表！'
  }),

  // ============================================================================
  // LEVEL 3 SPELLS (12)
  // ============================================================================
  counterspell: defineGrimoireSpell({
    id: 'counterspell',
    name: '法术反制',
    enName: 'Counterspell',
    level: 3,
    school: '防护',
    cost: 'reaction',
    range: 18.0,
    aoeRadius: 0,
    targetType: 'enemy',
    attackType: 'reaction_counter',
    saveAbility: null,
    saveHalf: false,
    damageFormula: null,
    damageType: null,
    healFormula: null,
    concentration: false,
    surfaceType: null,
    applyCondition: 'spell_countered',
    knockbackMeters: 0,
    upcastBonus: '自动瓦解不高于所耗环阶的法术',
    icon: GRIMOIRE_ICON_KEYS.SHIELD,
    vfxKind: 'arcane',
    classes: ['sorcerer', 'warlock', 'wizard'],
    tacticalMechanics: { interruptsEnemySpellcast: true, autoCounterMaxLevel: 3 },
    description: '反应：当 18.0m 内敌方施法者咏唱咒语的刹那弹指斩断魔网回路，直接打断并彻底瓦解敌方 3 环及以下一切法术（令其法术位与动作双双落空）！'
  }),

  haste: defineGrimoireSpell({
    id: 'haste',
    name: '加速术',
    enName: 'Haste',
    level: 3,
    school: '变化',
    cost: 'action',
    range: 9.0,
    aoeRadius: 0,
    targetType: 'ally',
    attackType: 'buff',
    saveAbility: null,
    saveHalf: false,
    damageFormula: null,
    damageType: null,
    healFormula: null,
    concentration: true,
    surfaceType: null,
    applyCondition: 'hasted',
    knockbackMeters: 0,
    upcastBonus: null,
    icon: GRIMOIRE_ICON_KEYS.LIGHTNING,
    vfxKind: 'thunderwave',
    classes: ['sorcerer', 'wizard'],
    tacticalMechanics: {
      acBonus: 2,
      dexSaveAdvantage: true,
      speedMultiplier: 2.0,
      extraStandardActionPerTurn: 1,
      lethargicOnEndTurns: 1
    },
    description: '专注：令目标进入时间加速领域——AC +2、敏捷豁免获得优势、移动速度直接翻倍，且每回合额外获得 +1 个完整标准动作！（注意：专注中断或结束时目标将陷入 1 回合倦怠失能。）'
  }),

  call_lightning: defineGrimoireSpell({
    id: 'call_lightning',
    name: '召雷术',
    enName: 'Call Lightning',
    level: 3,
    school: '咒法',
    cost: 'action',
    range: 18.0,
    aoeRadius: 3.0,
    targetType: 'ground',
    attackType: 'save',
    saveAbility: 'DEX',
    saveHalf: true,
    damageFormula: '3d10',
    damageType: 'Lightning',
    healFormula: null,
    concentration: true,
    surfaceType: 'electrified_water',
    applyCondition: 'shocked_jolt',
    knockbackMeters: 0,
    upcastBonus: '+1d10/环',
    upcastDiePerLevel: '1d10',
    icon: GRIMOIRE_ICON_KEYS.LIGHTNING,
    vfxKind: 'thunderwave',
    classes: ['druid'],
    tacticalMechanics: { freeRecastEachTurn: true, wetOrRainMultiplier: 2.0, stormBonusDieInRain: '4d10' },
    description: '专注：聚拢低垂雷云轰击半径 3.0m 区域，造成 3d10 闪电重创（敏捷豁免减半），后续每回合无需耗位即可再次引雷轰炸；在雨天室外或对潮湿/水洼中敌人触发导电增伤并令整片水域带电！'
  }),

  hypnotic_pattern: defineGrimoireSpell({
    id: 'hypnotic_pattern',
    name: '催眠图纹',
    enName: 'Hypnotic Pattern',
    level: 3,
    school: '幻术',
    cost: 'action',
    range: 18.0,
    aoeRadius: 5.0,
    targetType: 'ground',
    attackType: 'save',
    saveAbility: 'WIS',
    saveHalf: false,
    damageFormula: null,
    damageType: null,
    healFormula: null,
    concentration: true,
    surfaceType: null,
    applyCondition: 'hypnotized_incapacitated',
    knockbackMeters: 0,
    upcastBonus: null,
    icon: GRIMOIRE_ICON_KEYS.EYE,
    vfxKind: 'arcane',
    classes: ['bard', 'sorcerer', 'warlock', 'wizard'],
    tacticalMechanics: { incapacitatesAndCharms: true, breaksOnDamageOrShake: true },
    description: '专注：在半空编织出半径 5.0m 绚烂旋绕的几何幻彩图纹；所有目睹图纹且感知豁免失败的敌人当场陷入魅惑与失能呆滞（移速归零、无法行动或反应），直至受击惊醒。'
  }),

  hunger_of_hadar: defineGrimoireSpell({
    id: 'hunger_of_hadar',
    name: '哈达之饥',
    enName: 'Hunger of Hadar',
    level: 3,
    school: '咒法',
    cost: 'action',
    range: 18.0,
    aoeRadius: 6.0,
    targetType: 'ground',
    attackType: 'hazard',
    saveAbility: 'DEX',
    saveHalf: false,
    damageFormula: '2d6',
    damageType: 'Cold',
    healFormula: null,
    concentration: true,
    surfaceType: 'hadar_void',
    applyCondition: 'blinded',
    knockbackMeters: 0,
    upcastBonus: null,
    icon: GRIMOIRE_ICON_KEYS.ELDRITCH,
    vfxKind: 'eldritch_blast',
    classes: ['warlock'],
    tacticalMechanics: {
      difficultTerrain: true,
      inflictsBlindnessInside: true,
      startOfTurnColdDice: '2d6',
      endOfTurnAcidDice: '2d6'
    },
    description: '专注：撕开半径 6.0m 通往群星死寂深渊的漆黑裂隙（困难地形 + 绝对黑暗目盲）；在其中开始回合的生物必受 2d6 彻骨冷冻伤害，结束回合时触须缠卷再受 2d6 强酸腐蚀（敏捷豁免可免除酸蚀）！'
  }),

  revivify: defineGrimoireSpell({
    id: 'revivify',
    name: '复生术',
    enName: 'Revivify',
    level: 3,
    school: '死灵',
    cost: 'action',
    range: 9.0,
    aoeRadius: 0,
    targetType: 'ally',
    attackType: 'heal',
    saveAbility: null,
    saveHalf: false,
    damageFormula: null,
    damageType: null,
    healFormula: '2d8',
    concentration: false,
    surfaceType: null,
    applyCondition: 'revivified_grace',
    knockbackMeters: 0,
    upcastBonus: null,
    icon: GRIMOIRE_ICON_KEYS.HEAL,
    vfxKind: 'healing_word',
    classes: ['cleric', 'paladin'],
    tacticalMechanics: { resurrectsFallenAlly: true, clearsDeathFailures: true },
    description: '将圣徽金焰注入阵亡或濒死倒地同伴的心口，直接复活倒地盟友并恢复 2d8 生命值，清空死亡豁免失败计数并使其立即重返战线。'
  }),

  mass_healing_word: defineGrimoireSpell({
    id: 'mass_healing_word',
    name: '群体治愈真言',
    enName: 'Mass Healing Word',
    level: 3,
    school: '塑能',
    cost: 'bonus',
    range: 18.0,
    aoeRadius: 18.0,
    targetType: 'ally',
    attackType: 'heal',
    saveAbility: null,
    saveHalf: false,
    damageFormula: null,
    damageType: null,
    healFormula: '1d4',
    addSpellMod: true,
    concentration: false,
    surfaceType: null,
    applyCondition: null,
    knockbackMeters: 0,
    upcastBonus: '+1d4/环',
    upcastDiePerLevel: '1d4',
    icon: GRIMOIRE_ICON_KEYS.HEAL,
    vfxKind: 'healing_word',
    classes: ['bard', 'cleric'],
    tacticalMechanics: { maxAlliesHealed: 6, revivesDownedPartyMembers: true },
    description: '附赠动作：诵出响彻峡谷的复苏圣言，令 18.0m 内全队至多 6 名友军同时恢复 1d4 + 施法属性修正点生命值，可在危局中一口气拉起所有倒地同伴！'
  }),

  glyph_of_warding: defineGrimoireSpell({
    id: 'glyph_of_warding',
    name: '守卫刻纹',
    enName: 'Glyph of Warding',
    level: 3,
    school: '防护',
    cost: 'action',
    range: 9.0,
    aoeRadius: 4.0,
    targetType: 'ground',
    attackType: 'save',
    saveAbility: 'DEX',
    saveHalf: true,
    damageFormula: '5d8',
    damageType: 'ElementalChoice',
    healFormula: null,
    concentration: false,
    surfaceType: 'warding_glyph',
    applyCondition: null,
    knockbackMeters: 0,
    upcastBonus: '+1d8/环',
    upcastDiePerLevel: '1d8',
    icon: GRIMOIRE_ICON_KEYS.SCROLL,
    vfxKind: 'fireball',
    classes: ['bard', 'cleric', 'wizard'],
    tacticalMechanics: {
      selectableElements: ['Acid', 'Cold', 'Fire', 'Lightning', 'Thunder'],
      defaultElement: 'Fire',
      proximityMineTrigger: true
    },
    description: '无需专注：在桥头或阶梯铭刻半径 4.0m 的隐秘奥术刻纹地雷；一旦敌军踏入即刻轰然引爆自选元素（火/冰/雷/电/酸），对范围内敌人造成 5d8 元素爆炸伤害（敏捷豁免减半）！'
  }),

  slow: defineGrimoireSpell({
    id: 'slow',
    name: '缓慢术',
    enName: 'Slow',
    level: 3,
    school: '变化',
    cost: 'action',
    range: 18.0,
    aoeRadius: 6.0,
    targetType: 'area_enemy',
    attackType: 'save',
    saveAbility: 'WIS',
    saveHalf: false,
    damageFormula: null,
    damageType: null,
    healFormula: null,
    concentration: true,
    surfaceType: null,
    applyCondition: 'slowed_time',
    knockbackMeters: 0,
    upcastBonus: null,
    icon: GRIMOIRE_ICON_KEYS.FROST,
    vfxKind: 'frost',
    classes: ['sorcerer', 'wizard'],
    tacticalMechanics: {
      maxTargets: 6,
      acPenalty: -2,
      dexSavePenalty: -2,
      speedMultiplier: 0.5,
      stripsReaction: true,
      mutuallyExclusiveActionBonus: true
    },
    description: '专注：扭曲半径 6.0m 内至多 6 名敌军周身的时流（无友军误伤）；感知豁免失败者移速减半、AC -2、敏捷豁免 -2、彻底丧失反应，且每回合只能在动作与附赠动作间二选一！'
  }),

  fear: defineGrimoireSpell({
    id: 'fear',
    name: '恐惧术',
    enName: 'Fear',
    level: 3,
    school: '幻术',
    cost: 'action',
    range: 9.0,
    aoeRadius: 9.0,
    aoeShape: 'cone',
    targetType: 'area_enemy',
    attackType: 'save',
    saveAbility: 'WIS',
    saveHalf: false,
    damageFormula: null,
    damageType: null,
    healFormula: null,
    concentration: true,
    surfaceType: null,
    applyCondition: 'feared_disarmed',
    knockbackMeters: 0,
    upcastBonus: null,
    icon: GRIMOIRE_ICON_KEYS.SKULL,
    vfxKind: 'eldritch_blast',
    classes: ['bard', 'sorcerer', 'warlock', 'wizard'],
    tacticalMechanics: { disarmsHeldWeapon: true, forcesDashRetreat: true },
    description: '专注：向前方 9.0m 扇形投射最深层的死亡梦魇；感知豁免失败的敌群当场吓得松手丢弃所持武器（强制缴械）并陷入恐慌，每回合只能全力疾走溃逃！'
  }),

  vampiric_touch: defineGrimoireSpell({
    id: 'vampiric_touch',
    name: '吸血鬼之触',
    enName: 'Vampiric Touch',
    level: 3,
    school: '死灵',
    cost: 'action',
    range: 1.8,
    aoeRadius: 0,
    targetType: 'enemy',
    attackType: 'melee_spell',
    saveAbility: null,
    saveHalf: false,
    damageFormula: '3d6',
    damageType: 'Necrotic',
    healFormula: '1d6+3',
    concentration: true,
    surfaceType: null,
    applyCondition: 'vampiric_siphon_active',
    knockbackMeters: 0,
    upcastBonus: '+1d6/环',
    upcastDiePerLevel: '1d6',
    icon: GRIMOIRE_ICON_KEYS.SKULL,
    vfxKind: 'eldritch_blast',
    classes: ['warlock', 'wizard'],
    tacticalMechanics: { lifeStealFraction: 0.5, freeActionRecastEachTurn: true },
    description: '专注：黑红暗影缠绕手掌攫取生机，近战法术攻击命中造成 3d6 黯蚀伤害，并将所造成伤害的一半直接转化为自身生命恢复；专注期间每回合可免费再次发动汲血之触！'
  }),

  sleet_storm: defineGrimoireSpell({
    id: 'sleet_storm',
    name: '雪雨暴',
    enName: 'Sleet Storm',
    level: 3,
    school: '咒法',
    cost: 'action',
    range: 18.0,
    aoeRadius: 7.5,
    targetType: 'ground',
    attackType: 'save',
    saveAbility: 'DEX',
    saveHalf: false,
    damageFormula: null,
    damageType: 'Cold',
    healFormula: null,
    concentration: true,
    surfaceType: 'slippery_ice',
    applyCondition: 'prone',
    knockbackMeters: 0,
    upcastBonus: null,
    icon: GRIMOIRE_ICON_KEYS.FROST,
    vfxKind: 'frost',
    classes: ['druid', 'sorcerer', 'wizard'],
    tacticalMechanics: {
      extinguishesAllFlames: true,
      difficultTerrain: true,
      forcesConcentrationSaveAgainstSpellDC: true
    },
    description: '专注：在半径 7.5m 广阔战区掀起刺骨冻雨与大范围滑倒冰面（扑灭一切火焰，2x 困难地形）；踏入敌军敏捷豁免失败即滑倒在地，且暴雪内所有敌方法师必须对抗你的法术豁免 DC 进行体质检定，失败立刻中断专注！'
  })
};

/**
 * V17 Wave-11 Expansion: 18 Environmental-Interaction & Faction-Secret High-Tier Spells (Lv.1-6)
 * Covers Four Kingdoms, Six Neutral Enclaves, Cover Barricades & All 4 Elemental Surface Chain Reactions.
 */
export const V17_ENVIRONMENTAL_AND_FACTION_SPELLS_18 = Object.freeze({
  pine_resin_deluge: defineGrimoireSpell({
    id: 'pine_resin_deluge',
    name: '松脂火油漫灌',
    enName: 'Pine-Resin Pitch Deluge',
    level: 1,
    school: '咒法',
    cost: 'action',
    range: 16.0,
    aoeRadius: 4.0,
    targetType: 'ground',
    attackType: 'save',
    saveAbility: 'DEX',
    saveHalf: false,
    damageFormula: null,
    damageType: null,
    healFormula: null,
    concentration: false,
    surfaceType: 'pine_resin',
    applyCondition: 'pinned',
    knockbackMeters: 0,
    upcastBonus: '半径 +1.0m/环',
    icon: GRIMOIRE_ICON_KEYS.FIREBALL,
    vfxKind: 'grease',
    classes: ['druid', 'ranger', 'wizard', 'sorcerer'],
    tacticalMechanics: {
      factionOrigin: 'mistfen_apothecaries',
      flammableResinFuel: true,
      difficultTerrain: true
    },
    description: '草泽百草学派与林地游侠秘传：向半径 4.0m 战区泼洒高黏度琥珀松脂火油滩（pine_resin），令敏捷豁免失败者胶着迟滞；一旦接触任何火焰立即触发猛烈爆燃，化作 3d6 炼狱油火海！'
  }),

  monsoon_rain_squall: defineGrimoireSpell({
    id: 'monsoon_rain_squall',
    name: '沧澜骤雨唤潮',
    enName: 'Monsoon Squall Deluge',
    level: 1,
    school: '咒法',
    cost: 'action',
    range: 18.0,
    aoeRadius: 5.5,
    targetType: 'ground',
    attackType: 'utility_aoe',
    saveAbility: null,
    saveHalf: false,
    damageFormula: null,
    damageType: 'Cold',
    healFormula: null,
    concentration: false,
    surfaceType: 'water',
    applyCondition: 'wet',
    knockbackMeters: 0,
    upcastBonus: '半径 +1.5m/环',
    icon: GRIMOIRE_ICON_KEYS.FROST,
    vfxKind: 'frost',
    classes: ['cleric', 'druid', 'ranger', 'sorcerer', 'wizard'],
    tacticalMechanics: {
      factionOrigin: 'greyhaven_fleet',
      extinguishesOrdinaryFire: true,
      primesLightningConduction: true
    },
    description: '灰港航海祭司唤潮秘术：在半径 5.5m 区域降下倾盆咸水骤雨，浇灭普通火焰并铺设导电积水浅滩（water）；后续雷电法术命中该水域将瞬间引发高压电弧传导麻痹！'
  }),

  caravanserai_mirage_barricade: defineGrimoireSpell({
    id: 'caravanserai_mirage_barricade',
    name: '自由驿盟砂岩幻垒',
    enName: 'Caravanserai Sandstone Bulwark',
    level: 2,
    school: '防护',
    cost: 'bonus',
    range: 14.0,
    aoeRadius: 3.6,
    targetType: 'ground',
    attackType: 'utility_aoe',
    saveAbility: null,
    saveHalf: false,
    damageFormula: null,
    damageType: null,
    healFormula: '1d8+4',
    concentration: false,
    surfaceType: 'tactical_barricade',
    applyCondition: null,
    knockbackMeters: 0,
    upcastBonus: '+4 临时生命/环',
    icon: GRIMOIRE_ICON_KEYS.SHIELD,
    vfxKind: 'shield',
    classes: ['bard', 'cleric', 'paladin', 'ranger', 'wizard'],
    tacticalMechanics: {
      factionOrigin: 'free_caravanserai_league',
      grantsCoverState: 'three_quarters',
      grantsTempHp: 8
    },
    description: '自由商栈驿盟护镖结界：以附赠动作在指定阵地隆起坚固的矮墙砂岩胸墙，为半径 3.6m 内所有友军提供四分之三掩体（+5 AC，+5 敏捷豁免）并赋予 8 点临时生命护盾！'
  }),

  frostgate_rime_shatter: defineGrimoireSpell({
    id: 'frostgate_rime_shatter',
    name: '霜关凝冰重锤印',
    enName: 'Frostgate Rime-Hammer Shatter',
    level: 2,
    school: '塑能',
    cost: 'action',
    range: 15.0,
    aoeRadius: 3.5,
    targetType: 'ground',
    attackType: 'save',
    saveAbility: 'CON',
    saveHalf: true,
    damageFormula: '3d8',
    damageType: 'Bludgeoning',
    healFormula: null,
    concentration: false,
    surfaceType: null,
    applyCondition: 'sundered_armor',
    knockbackMeters: 0,
    upcastBonus: '+1d8/环',
    upcastDiePerLevel: '1d8',
    icon: GRIMOIRE_ICON_KEYS.SHOVE,
    vfxKind: 'thunderwave',
    classes: ['cleric', 'fighter', 'paladin', 'sorcerer', 'wizard'],
    tacticalMechanics: {
      factionOrigin: 'ironthorn_frostgate',
      shattersIce: true,
      inflictsAcPenalty: -2
    },
    description: '铁荆北境霜关破阵战法：凝结无形玄铁重锤轰砸半径 3.5m 战区，造成 3d8 钝击伤害；若砸中冰霜地表（ice/slippery_ice），立即触发【碎冰破甲】元素连锁，爆射冰碴并令敌群护甲等级 AC -2！'
  }),

  cloudpeak_sacred_bell_chime: defineGrimoireSpell({
    id: 'cloudpeak_sacred_bell_chime',
    name: '云顶梵钟破瘴音',
    enName: 'Cloudpeak Sacred Bell Exorcism',
    level: 2,
    school: '防护',
    cost: 'action',
    range: 16.0,
    aoeRadius: 4.5,
    targetType: 'ground',
    attackType: 'save',
    saveAbility: 'WIS',
    saveHalf: true,
    damageFormula: '3d8',
    damageType: 'Radiant',
    healFormula: null,
    concentration: false,
    surfaceType: null,
    applyCondition: 'guided_advantage',
    knockbackMeters: 0,
    upcastBonus: '+1d8/环',
    upcastDiePerLevel: '1d8',
    icon: GRIMOIRE_ICON_KEYS.HEAL,
    vfxKind: 'sacred_flame',
    classes: ['bard', 'cleric', 'monk', 'paladin'],
    tacticalMechanics: {
      factionOrigin: 'cloudpeak_monastery',
      purifiesMiasma: true,
      sacredBellResonance: true
    },
    description: '云顶修道院镇山梵音：敲响星穹金钟涤荡半径 4.5m 区域，造成 3d8 光耀伤害；接触死灵瘴气或毒雾（necrotic_miasma/poison_cloud/deathfog）时瞬间引发【净化圣炎反噬】，焚烧邪祟并治愈净化圈内友军！'
  }),

  chile_gale_hawk_volley: defineGrimoireSpell({
    id: 'chile_gale_hawk_volley',
    name: '敕勒苍风猎鹰箭阵',
    enName: 'Chile Skyhawk Gale Volley',
    level: 2,
    school: '变化',
    cost: 'action',
    range: 22.0,
    aoeRadius: 0,
    targetType: 'enemy',
    attackType: 'multi_ray',
    saveAbility: null,
    saveHalf: false,
    damageFormula: '2d8',
    damageType: 'Piercing',
    healFormula: null,
    concentration: false,
    surfaceType: null,
    applyCondition: null,
    knockbackMeters: 2.0,
    upcastBonus: '+1支风羽箭/环',
    icon: GRIMOIRE_ICON_KEYS.BOW,
    vfxKind: 'arcane',
    classes: ['bard', 'druid', 'ranger'],
    tacticalMechanics: {
      factionOrigin: 'chile_nomad_khaganate',
      rayCount: 2,
      rayDice: '1d8+2',
      highGroundBonusMultiplier: 1.5
    },
    description: '敕勒草原神射呼麦秘技：挽动苍风之力连射两道猎鹰风羽箭（受高地优势加成），每道命中造成 1d8+2 穿刺伤害并借疾风冲量震退目标 2.0m。'
  }),

  ancient_oak_thorn_bastion: defineGrimoireSpell({
    id: 'ancient_oak_thorn_bastion',
    name: '古橡荆棘共生壁垒',
    enName: 'Ancient Oak Symbiotic Thorn-Wall',
    level: 3,
    school: '咒法',
    cost: 'action',
    range: 15.0,
    aoeRadius: 4.0,
    targetType: 'ground',
    attackType: 'save',
    saveAbility: 'STR',
    saveHalf: true,
    damageFormula: '3d8',
    damageType: 'Piercing',
    healFormula: null,
    concentration: true,
    surfaceType: 'spike_growth',
    applyCondition: 'pinned',
    knockbackMeters: 0,
    upcastBonus: '+1d8/环',
    upcastDiePerLevel: '1d8',
    icon: GRIMOIRE_ICON_KEYS.SHIELD,
    vfxKind: 'nature',
    classes: ['druid', 'ranger', 'paladin'],
    tacticalMechanics: {
      factionOrigin: 'ancient_oak_circle',
      grantsCoverState: 'half',
      difficultTerrain: true
    },
    description: '专注：古橡德鲁伊结社共生秘法，在半径 4.0m 催生盘根铁刺矮垣，对敌军造成 3d8 穿刺伤害并束缚步履，同时为圈内友军撑起活木半身掩体（+2 AC，+2 敏捷豁免）！'
  }),

  ironvein_molten_anvil_drop: defineGrimoireSpell({
    id: 'ironvein_molten_anvil_drop',
    name: '铁脉赤砧陨铁坠',
    enName: 'Ironvein Molten Anvil Impact',
    level: 3,
    school: '咒法',
    cost: 'action',
    range: 16.0,
    aoeRadius: 3.6,
    targetType: 'ground',
    attackType: 'save',
    saveAbility: 'DEX',
    saveHalf: true,
    damageFormula: '4d8',
    damageType: 'Fire',
    healFormula: null,
    concentration: false,
    surfaceType: 'raging_fire',
    applyCondition: 'sundered_armor',
    knockbackMeters: 2.5,
    upcastBonus: '+1d8/环',
    upcastDiePerLevel: '1d8',
    icon: GRIMOIRE_ICON_KEYS.FIREBALL,
    vfxKind: 'fireball',
    classes: ['cleric', 'paladin', 'sorcerer', 'wizard'],
    tacticalMechanics: {
      factionOrigin: 'ironvein_forge_guild',
      ignitesGrease: true,
      shattersIce: true,
      extraPoiseBreak: 28
    },
    description: '铁脉矮人符文锻炉重咒：自虚空砸落赤红烧透的符文重铁砧，造成 4d8 烈焰冲击与高额削韧，既能引爆火油松脂滩，又能震碎坚冰破除敌军护甲！'
  }),

  mithril_arc_conductor_pylon: defineGrimoireSpell({
    id: 'mithril_arc_conductor_pylon',
    name: '秘银电弧导雷塔',
    enName: 'Mithril Arc-Conductor Pylon',
    level: 3,
    school: '塑能',
    cost: 'action',
    range: 18.0,
    aoeRadius: 4.2,
    targetType: 'ground',
    attackType: 'save',
    saveAbility: 'DEX',
    saveHalf: true,
    damageFormula: '4d8',
    damageType: 'Lightning',
    healFormula: null,
    concentration: false,
    surfaceType: null,
    applyCondition: 'shocked_no_reaction',
    knockbackMeters: 0,
    upcastBonus: '+1d8/环',
    upcastDiePerLevel: '1d8',
    icon: GRIMOIRE_ICON_KEYS.LIGHTNING,
    vfxKind: 'thunderwave',
    classes: ['bard', 'sorcerer', 'warlock', 'wizard'],
    tacticalMechanics: {
      factionOrigin: 'mithril_gear_workshop',
      electrifiesWater: true,
      ignoresCover: true
    },
    description: '秘银齿轮工坊导魔阵列：投射悬浮旋转的秘银棱镜导雷塔，无视半身与四分之三掩体降下 4d8 弧光雷霆，并令范围内所有积水与雨洼瞬间进入高压导电麻痹状态！'
  }),

  mistfen_blight_miasma: defineGrimoireSpell({
    id: 'mistfen_blight_miasma',
    name: '草泽百草蚀骨瘴',
    enName: 'Mistfen Bone-Corroding Miasma',
    level: 3,
    school: '死灵',
    cost: 'action',
    range: 16.0,
    aoeRadius: 4.5,
    targetType: 'ground',
    attackType: 'save',
    saveAbility: 'CON',
    saveHalf: true,
    damageFormula: '4d6',
    damageType: 'Poison',
    healFormula: null,
    concentration: true,
    surfaceType: 'necrotic_miasma',
    applyCondition: 'blighted_soul_chill',
    knockbackMeters: 0,
    upcastBonus: '+1d6/环',
    upcastDiePerLevel: '1d6',
    icon: GRIMOIRE_ICON_KEYS.MISTY,
    vfxKind: 'misty_step',
    classes: ['druid', 'sorcerer', 'warlock', 'wizard'],
    tacticalMechanics: {
      factionOrigin: 'mistfen_apothecaries',
      obscuresVision: true,
      primesRadiantPurificationBacklash: true
    },
    description: '专注：草泽毒理学家萃取百草瘴毒，在半径 4.5m 弥漫幽绿死灵毒瘴雾（necrotic_miasma），造成 4d6 毒素蚀骨伤害并削弱敌军受疗与豁免；若再以光耀或圣钟轰击该毒瘴，将引爆剧烈的净化圣炎反噬！'
  }),

  silvermoon_astral_blade_tempest: defineGrimoireSpell({
    id: 'silvermoon_astral_blade_tempest',
    name: '银月星辉咏剑风暴',
    enName: 'Silvermoon Astral Blade-Tempest',
    level: 4,
    school: '塑能',
    cost: 'action',
    range: 18.0,
    aoeRadius: 4.0,
    targetType: 'ground',
    attackType: 'save',
    saveAbility: 'DEX',
    saveHalf: true,
    damageFormula: '5d8',
    damageType: 'Force',
    healFormula: null,
    concentration: false,
    surfaceType: null,
    applyCondition: 'guided_advantage',
    knockbackMeters: 0,
    upcastBonus: '+1d8/环',
    upcastDiePerLevel: '1d8',
    icon: GRIMOIRE_ICON_KEYS.SWORD,
    vfxKind: 'eldritch_blast',
    classes: ['bard', 'paladin', 'ranger', 'sorcerer', 'wizard'],
    tacticalMechanics: {
      factionOrigin: 'silvermoon_elven_council',
      ignoresCover: true
    },
    description: '白桦银月精灵剑咏高阶秘剑：召唤万千星辉幻影长剑穿刺半径 4.0m 敌阵，绕过一切矮墙掩体造成 5d8 力场伤害，并令受创目标周身缠绕星尘微光（下次受击处于优势）！'
  }),

  greyhaven_maelstrom_thunder: defineGrimoireSpell({
    id: 'greyhaven_maelstrom_thunder',
    name: '灰港怒潮雷暴涡流',
    enName: 'Greyhaven Maelstrom Thunder-Vortex',
    level: 4,
    school: '咒法',
    cost: 'action',
    range: 18.0,
    aoeRadius: 5.0,
    targetType: 'ground',
    attackType: 'save',
    saveAbility: 'CON',
    saveHalf: true,
    damageFormula: '5d8',
    damageType: 'Lightning',
    healFormula: null,
    concentration: true,
    surfaceType: 'electrified_water',
    applyCondition: 'paralyzed',
    knockbackMeters: 0,
    upcastBonus: '+1d8/环',
    upcastDiePerLevel: '1d8',
    icon: GRIMOIRE_ICON_KEYS.LIGHTNING,
    vfxKind: 'thunderwave',
    classes: ['cleric', 'druid', 'sorcerer', 'warlock', 'wizard'],
    tacticalMechanics: {
      factionOrigin: 'greyhaven_fleet',
      electrifiesWater: true
    },
    description: '专注：灰港风暴舰队镇海禁咒，在半径 5.0m 卷起狂暴带电海水漩涡（electrified_water），造成 5d8 闪电伤害，体质豁免失败的敌人当场导电麻痹定身！'
  }),

  glacial_tomb_avalanche: defineGrimoireSpell({
    id: 'glacial_tomb_avalanche',
    name: '极北冰棺雪崩葬',
    enName: 'Subzero Glacial Tomb Avalanche',
    level: 4,
    school: '塑能',
    cost: 'action',
    range: 18.0,
    aoeRadius: 5.0,
    targetType: 'ground',
    attackType: 'save',
    saveAbility: 'CON',
    saveHalf: true,
    damageFormula: '5d8',
    damageType: 'Cold',
    healFormula: null,
    concentration: false,
    surfaceType: 'ice',
    applyCondition: 'frostbone_brittle',
    knockbackMeters: 0,
    upcastBonus: '+1d8/环',
    upcastDiePerLevel: '1d8',
    icon: GRIMOIRE_ICON_KEYS.FROST,
    vfxKind: 'frost',
    classes: ['druid', 'ranger', 'sorcerer', 'wizard'],
    tacticalMechanics: {
      factionOrigin: 'ironthorn_frostgate',
      freezesGroundForShatterCombo: true
    },
    description: '极北冰川高阶寒霜咒文：倾泻万年玄冰埋葬半径 5.0m 敌群，造成 5d8 冷冻伤害与霜骸脆化（AC -2），并铺设大面积凝霜坚冰（ice）以待重锤碎冰连携！'
  }),

  morningstar_radiant_cathedral: defineGrimoireSpell({
    id: 'morningstar_radiant_cathedral',
    name: '晨辉圣冠涤罪圣域',
    enName: 'Morningstar Radiant Cathedral',
    level: 5,
    school: '塑能',
    cost: 'action',
    range: 18.0,
    aoeRadius: 5.5,
    targetType: 'ground',
    attackType: 'save',
    saveAbility: 'WIS',
    saveHalf: true,
    damageFormula: '6d8',
    damageType: 'Radiant',
    healFormula: '2d8+4',
    concentration: true,
    surfaceType: 'consecrated_ground',
    applyCondition: null,
    knockbackMeters: 0,
    upcastBonus: '+1d8/环',
    upcastDiePerLevel: '1d8',
    icon: GRIMOIRE_ICON_KEYS.HEAL,
    vfxKind: 'sacred_flame',
    classes: ['cleric', 'paladin'],
    tacticalMechanics: {
      factionOrigin: 'morningstar_royal_crown',
      purifiesMiasma: true,
      healsAlliesInZone: '2d8+4'
    },
    description: '专注：晨辉王都大圣堂五环圣迹，降下半径 5.5m 鎏金圣光穹顶，对敌军降下 6d8 光耀审判，瞬间将一切毒雾死瘴逆转为【神圣涤罪净土】（consecrated_ground）并治愈领域内友军！'
  }),

  ironthorn_siege_earthshaker: defineGrimoireSpell({
    id: 'ironthorn_siege_earthshaker',
    name: '铁荆破城裂地重震',
    enName: 'Ironthorn Siege Earthshaker',
    level: 5,
    school: '变化',
    cost: 'action',
    range: 15.0,
    aoeRadius: 5.0,
    targetType: 'ground',
    attackType: 'save',
    saveAbility: 'STR',
    saveHalf: true,
    damageFormula: '6d8',
    damageType: 'Bludgeoning',
    healFormula: null,
    concentration: false,
    surfaceType: null,
    applyCondition: 'prone',
    knockbackMeters: 3.0,
    upcastBonus: '+1d8/环',
    upcastDiePerLevel: '1d8',
    icon: GRIMOIRE_ICON_KEYS.SHOVE,
    vfxKind: 'thunderwave',
    classes: ['druid', 'paladin', 'sorcerer', 'wizard'],
    tacticalMechanics: {
      factionOrigin: 'ironthorn_frostgate',
      shattersIce: true,
      demolishesLightCover: true
    },
    description: '铁荆军团五环攻城地鸣咒：掀起排山倒海的岩层冲击波，对半径 5.0m 敌军造成 6d8 钝击伤害并震倒击退 3.0m；若波及冰封地表将瞬间引爆全场碎冰破甲风暴！'
  }),

  abyssal_cinder_hellfire_rain: defineGrimoireSpell({
    id: 'abyssal_cinder_hellfire_rain',
    name: '烬冠裂渊陨火天罚',
    enName: 'Cinder-Crown Hellfire Cataclysm',
    level: 5,
    school: '塑能',
    cost: 'action',
    range: 20.0,
    aoeRadius: 5.5,
    targetType: 'ground',
    attackType: 'save',
    saveAbility: 'DEX',
    saveHalf: true,
    damageFormula: '7d8',
    damageType: 'Fire',
    healFormula: null,
    concentration: false,
    surfaceType: 'oil_inferno',
    applyCondition: 'burning',
    knockbackMeters: 0,
    upcastBonus: '+1d8/环',
    upcastDiePerLevel: '1d8',
    icon: GRIMOIRE_ICON_KEYS.FIREBALL,
    vfxKind: 'fireball',
    classes: ['sorcerer', 'warlock', 'wizard'],
    tacticalMechanics: {
      factionOrigin: 'cindercrown_inquisition',
      ignitesGrease: true
    },
    description: '逆向解析烬冠火山裂渊以太铸就的五环灭世火雨：在半径 5.5m 倾泻赤金火山熔岩陨石，造成 7d8 火焰伤害并引爆全场火油与松脂地表！'
  }),

  cloudpeak_void_zenith_seal: defineGrimoireSpell({
    id: 'cloudpeak_void_zenith_seal',
    name: '云顶星穹寂灭万法印',
    enName: 'Cloudpeak Astral Zenith Seal',
    level: 6,
    school: '防护',
    cost: 'action',
    range: 18.0,
    aoeRadius: 5.0,
    targetType: 'ground',
    attackType: 'save',
    saveAbility: 'INT',
    saveHalf: true,
    damageFormula: '7d8',
    damageType: 'Force',
    healFormula: null,
    concentration: false,
    surfaceType: null,
    applyCondition: 'shocked_no_reaction',
    knockbackMeters: 0,
    upcastBonus: null,
    icon: GRIMOIRE_ICON_KEYS.ELDRITCH,
    vfxKind: 'eldritch_blast',
    classes: ['bard', 'cleric', 'sorcerer', 'warlock', 'wizard'],
    tacticalMechanics: {
      factionOrigin: 'cloudpeak_monastery',
      purifiesMiasma: true,
      breaksHostileConcentrationOnFail: true,
      ignoresCover: true
    },
    description: '云顶星穹殿六环镇派绝学：降下无上星轨法印，无视掩体对半径 5.0m 敌军造成 7d8 力场伤害，智力豁免失败者立刻封锁反应并强制打断敌方施法专注，同时涤清区域死灵阴霾！'
  }),

  primal_worldtree_genesis: defineGrimoireSpell({
    id: 'primal_worldtree_genesis',
    name: '万古翡翠世界树苏生',
    enName: 'Primal Emerald Worldtree Genesis',
    level: 6,
    school: '变化',
    cost: 'action',
    range: 15.0,
    aoeRadius: 6.5,
    targetType: 'ally',
    attackType: 'heal',
    saveAbility: null,
    saveHalf: false,
    damageFormula: null,
    damageType: 'Radiant',
    healFormula: '5d8',
    addSpellMod: true,
    concentration: false,
    surfaceType: 'consecrated_ground',
    applyCondition: null,
    knockbackMeters: 0,
    upcastBonus: null,
    icon: GRIMOIRE_ICON_KEYS.HEAL,
    vfxKind: 'heal',
    classes: ['bard', 'cleric', 'druid'],
    tacticalMechanics: {
      factionOrigin: 'ancient_oak_circle',
      partyMassHeal: true,
      purifiesMiasma: true,
      cleansesDebuffs: true
    },
    description: '古橡圣林六环生命奇迹：唤起翡翠世界树虚影庇佑生灵，令受祝目标大幅恢复 5d8+施法调整值 生命，净化毒瘴与麻痹，并在脚下绽放神圣涤罪净土！'
  })
});

/**
 * V18 Wave-1 Expansion: 18 Isekai Lifestyle, Delicious-in-Dungeon Ecological & Heroic Ultimate Spells
 * Brings total Expanded Grimoire catalog from 66 -> 84 Spells!
 */
export const V18_ISEKAI_AND_DUNGEON_ECOLOGY_SPELLS_18 = Object.freeze({
  // -------------------- A. 异界生活与探索魔法 (5) --------------------
  spell_isekai_clean_and_purify_water: defineGrimoireSpell({
    id: 'spell_isekai_clean_and_purify_water',
    name: '生活魔法·净水与洗净术',
    enName: 'Lifestyle Magic: Cleanse & Purify Water',
    level: 0,
    school: '变化',
    cost: 'action',
    range: 9.0,
    aoeRadius: 3.0,
    targetType: 'ground',
    attackType: 'utility_aoe',
    saveAbility: null,
    saveHalf: false,
    damageFormula: null,
    damageType: null,
    healFormula: '1d4+2',
    concentration: false,
    surfaceType: 'water',
    applyCondition: 'cleansed_refreshed',
    knockbackMeters: 0,
    upcastBonus: null,
    icon: GRIMOIRE_ICON_KEYS.HEAL,
    vfxKind: 'healing_word',
    classes: ['bard', 'cleric', 'druid', 'paladin', 'ranger', 'sorcerer', 'wizard'],
    isekaiCategory: 'lifestyle_exploration',
    ecologyTags: ['water_purification', 'slime_pacify', 'cleanse_acid_mud', 'saga_09'],
    tacticalMechanics: {
      cleansesSurfaces: ['acid', 'grease', 'poison_cloud', 'blood'],
      cleansesConditions: ['acid_armor_corroded', 'poisoned', 'burning'],
      pacifiesGelatinousSlimes: true,
      producesCookingPureWater: true
    },
    description: '异世界冒险者人人必修的生活戏法：弹指荡开清冽魔素水波，瞬间洗净全队衣甲血污、解除强酸腐蚀与泥泞状态，将半径 3.0m 内的污浊酸滩或毒泥净化为甘冽清泉（water），并能温和安抚苍蓝净水史莱姆使其吐出无酸凝胶！'
  }),

  spell_isekai_camp_stove_ember: defineGrimoireSpell({
    id: 'spell_isekai_camp_stove_ember',
    name: '生活魔法·恒温魔导炉火',
    enName: 'Lifestyle Magic: All-Weather Camp Stove Ember',
    level: 0,
    school: '塑能',
    cost: 'bonus',
    range: 4.5,
    aoeRadius: 3.2,
    targetType: 'ally',
    attackType: 'heal',
    saveAbility: null,
    saveHalf: false,
    damageFormula: null,
    damageType: 'Fire',
    healFormula: '1d4+1',
    concentration: false,
    surfaceType: null,
    applyCondition: 'hearth_warmth_shield',
    knockbackMeters: 0,
    upcastBonus: null,
    icon: GRIMOIRE_ICON_KEYS.FIREBALL,
    vfxKind: 'firebolt',
    classes: ['bard', 'cleric', 'druid', 'fighter', 'ranger', 'sorcerer', 'wizard'],
    isekaiCategory: 'lifestyle_exploration',
    ecologyTags: ['all_weather_cooking_stove', 'blizzard_shelter', 'dungeon_meshi_cookware', 'saga_01'],
    tacticalMechanics: {
      ignoresRainAndBlizzardExtinguish: true,
      smokeFreeStealthSafe: true,
      grantsColdResistanceTurns: 5,
      enablesFieldMonsterCooking: true
    },
    description: '【附赠动作，生活戏法】无视倾盆暴雨、极寒暴风雪或迷宫潮湿阴风，原地唤出一簇无烟无味、火力精准可控的蓝金魔导炉火：立即驱散半径 3.2m 内友军的寒冷冻伤、恢复 1d4+1 生命值，并可随时架起大铁锅现场烹制魔物料理！'
  }),

  spell_true_eye_divination: defineGrimoireSpell({
    id: 'spell_true_eye_divination',
    name: '真眼洞悉术',
    enName: 'True-Eye Omniscient Appraisal',
    level: 1,
    school: '预言',
    cost: 'bonus',
    range: 18.0,
    aoeRadius: 4.0,
    targetType: 'enemy',
    attackType: 'debuff',
    saveAbility: null,
    saveHalf: false,
    damageFormula: null,
    damageType: null,
    healFormula: null,
    concentration: false,
    surfaceType: null,
    applyCondition: 'true_eye_core_exposed',
    knockbackMeters: 0,
    upcastBonus: '鉴定与破绽揭示半径 +2.0m/环',
    icon: GRIMOIRE_ICON_KEYS.EYE,
    vfxKind: 'arcane',
    classes: ['bard', 'cleric', 'ranger', 'rogue', 'warlock', 'wizard'],
    isekaiCategory: 'lifestyle_exploration',
    ecologyTags: ['relic_appraisal', 'mimic_detection', 'mana_core_weakness', 'ecology_compendium'],
    tacticalMechanics: {
      identifiesUnappraisedRelics: true,
      revealsDisguisedMimicsAndCleaners: true,
      revealsInvisible: true,
      grantsPartyCritThreshold: 19,
      grantsPartyAttackAdvantage: true,
      durationTurns: 4
    },
    description: '【附赠动作】瞳孔浮现异界几何鉴定星环，一眼看穿未鉴定遗物真名、诅咒词缀与寄居蟹宝箱怪拟态，同时标出目标体内【魔核破绽】——解除其隐形并令我方全队对其攻击获得优势、暴击阈值扩大至 19-20！'
  }),

  spell_spatial_pocket_retrieve: defineGrimoireSpell({
    id: 'spell_spatial_pocket_retrieve',
    name: '次元收纳召唤',
    enName: 'Spatial Pocket Instant Retrieval',
    level: 1,
    school: '咒法',
    cost: 'bonus',
    range: 12.0,
    aoeRadius: 2.5,
    targetType: 'ally',
    attackType: 'buff',
    saveAbility: null,
    saveHalf: false,
    damageFormula: null,
    damageType: null,
    healFormula: '1d6+3',
    concentration: false,
    surfaceType: 'tactical_barricade',
    applyCondition: 'spatial_rearmed_haste',
    knockbackMeters: 0,
    upcastBonus: '+4 临时护盾与 +1 名受援友军/环',
    icon: GRIMOIRE_ICON_KEYS.MISTY,
    vfxKind: 'misty_step',
    classes: ['bard', 'fighter', 'ranger', 'rogue', 'sorcerer', 'warlock', 'wizard'],
    isekaiCategory: 'lifestyle_exploration',
    ecologyTags: ['spatial_inventory', 'quick_potion_cookware', 'portable_cover'],
    tacticalMechanics: {
      freePotionOrWeaponSwap: true,
      grantsCoverState: 'half',
      partyCarryWeightTempBoostKg: 60,
      grantsTempHp: 6
    },
    description: '【附赠动作】划开四次元储物袋裂隙，瞬间向 12.0m 内友军投送应急灵药与备用兵刃（恢复 1d6+3 生命并赋予 6 点临时护盾），同时在身前卸下重型精钢行军锅具构成半身战术掩体（+2 AC）！'
  }),

  spell_isekai_stasis_pantry_box: defineGrimoireSpell({
    id: 'spell_isekai_stasis_pantry_box',
    name: '生活魔法·保鲜冰温结界',
    enName: 'Lifestyle Magic: Cryo-Fresh Stasis Pantry',
    level: 1,
    school: '变化',
    cost: 'bonus',
    range: 9.0,
    aoeRadius: 3.0,
    targetType: 'ally',
    attackType: 'buff',
    saveAbility: null,
    saveHalf: false,
    damageFormula: null,
    damageType: 'Cold',
    healFormula: '1d6+2',
    concentration: false,
    surfaceType: null,
    applyCondition: 'cryo_stasis_ward',
    knockbackMeters: 0,
    upcastBonus: '+4 临时生命/环',
    icon: GRIMOIRE_ICON_KEYS.FROST,
    vfxKind: 'frost',
    classes: ['bard', 'cleric', 'druid', 'ranger', 'wizard'],
    isekaiCategory: 'lifestyle_exploration',
    ecologyTags: ['ingredient_preservation', 'extinguish_burning', 'saga_01'],
    tacticalMechanics: {
      preservesFreshMonsterMeatForever: true,
      extinguishesAllyBurning: true,
      grantResistances: ['Fire', 'Acid'],
      durationTurns: 5
    },
    description: '【附赠动作】将猎获的炎龙里脊、宝箱怪蟹肉封入零度恒温时停气囊永保鲜甜；对友军施放时瞬间扑灭灼烧火苗，恢复 1d6+2 生命值，并在 5 回合内赋予火焰与强酸双抗性！'
  }),

  // -------------------- B. 《迷宫饭》生态战术魔法 (6) --------------------
  spell_wormwood_pacify_cloud: defineGrimoireSpell({
    id: 'spell_wormwood_pacify_cloud',
    name: '苦艾驱虫安魂烟',
    enName: 'Wormwood Mollusk & Swarm Pacify Cloud',
    level: 2,
    school: '咒法',
    cost: 'action',
    range: 16.0,
    aoeRadius: 4.2,
    targetType: 'ground',
    attackType: 'save',
    saveAbility: 'CON',
    saveHalf: true,
    damageFormula: '3d6',
    damageType: 'Poison',
    healFormula: null,
    concentration: true,
    surfaceType: 'wormwood_incense_cloud',
    applyCondition: 'mollusk_joints_numbed',
    knockbackMeters: 0,
    upcastBonus: '+1d6/环',
    upcastDiePerLevel: '1d6',
    icon: GRIMOIRE_ICON_KEYS.MISTY,
    vfxKind: 'poison',
    classes: ['druid', 'ranger', 'rogue', 'wizard'],
    isekaiCategory: 'dungeon_ecology_tactical',
    ecologyTags: ['anti_living_armor', 'anti_arthropod_mimic', 'herbal_fumigation', 'saga_01'],
    tacticalMechanics: {
      bonusDamageVsLivingArmorAndInsects: '2d6',
      inflictsAcPenaltyOnConstructArmor: -3,
      pacifiesDungeonCleanerBeetles: true,
      allyImmune: true
    },
    description: '专注：《迷宫饭》生态熏香奇谋！点燃晒干苦艾、薄荷与岩盐草束在半径 4.2m 升起清香驱虫烟幕（不伤友军），对敌军造成 3d6 伤害；若目标为【群生软体活动铠甲】、寄居蟹宝箱怪或大蝎虫群，软体贝肉肌群当场麻痹松脱，额外承受 +2d6 伤害且护甲 AC 暴跌 -3！'
  }),

  spell_slime_gel_elastic_net: defineGrimoireSpell({
    id: 'spell_slime_gel_elastic_net',
    name: '史莱姆高弹凝胶网',
    enName: 'Elastic Slime-Gelatin Snare & Cushion',
    level: 2,
    school: '咒法',
    cost: 'action',
    range: 16.0,
    aoeRadius: 4.0,
    targetType: 'ground',
    attackType: 'save',
    saveAbility: 'STR',
    saveHalf: false,
    damageFormula: null,
    damageType: null,
    healFormula: null,
    concentration: true,
    surfaceType: 'slime_gel_net',
    applyCondition: 'restrained',
    knockbackMeters: 0,
    upcastBonus: '半径 +1.0m/环',
    icon: GRIMOIRE_ICON_KEYS.SHOVE,
    vfxKind: 'grease',
    classes: ['druid', 'ranger', 'sorcerer', 'wizard'],
    isekaiCategory: 'dungeon_ecology_tactical',
    ecologyTags: ['slime_gel_engineering', 'fall_damage_cushion', 'non_lethal_capture', 'saga_09'],
    tacticalMechanics: {
      difficultTerrain: true,
      negatesCliffFallDamage: true,
      conductsLightningIntoGelShock: true
    },
    description: '专注：催化浓缩史莱姆果冻蛋白在半径 4.0m 展开晶莹高弹凝胶网（slime_gel_net）——踏入其中的敌军力量豁免失败即被柔韧胶膜死死黏住束缚，而我方全队跃落该区域时可借果冻弹性 100% 抵消高崖坠落伤害！'
  }),

  spell_silver_mirror_aegis: defineGrimoireSpell({
    id: 'spell_silver_mirror_aegis',
    name: '托比亚斯水银镜盾',
    enName: 'Silver-Mirror Gaze & Ray Reflector',
    level: 2,
    school: '防护',
    cost: 'reaction',
    range: 6.0,
    aoeRadius: 3.0,
    targetType: 'self',
    attackType: 'buff',
    saveAbility: null,
    saveHalf: false,
    damageFormula: '2d8',
    damageType: 'Radiant',
    healFormula: null,
    concentration: false,
    surfaceType: null,
    applyCondition: 'silver_mirror_reflecting',
    knockbackMeters: 0,
    upcastBonus: '反射伤害 +1d8/环',
    upcastDiePerLevel: '1d8',
    icon: GRIMOIRE_ICON_KEYS.SHIELD,
    vfxKind: 'arcane',
    classes: ['bard', 'cleric', 'paladin', 'sorcerer', 'wizard'],
    isekaiCategory: 'dungeon_ecology_tactical',
    ecologyTags: ['anti_petrification_gaze', 'cockatrice_basilisk_counter', 'ray_reflection'],
    tacticalMechanics: {
      acBonusReaction: 4,
      grantsPetrificationImmunity: true,
      reflectsGazeAndRayAttacks: true,
      reflectedDamageDice: '2d8'
    },
    description: '反应：在石化鸡蛇兽金瞳闪光、魔导书凝视射线或敌方法术飞弹袭来的刹那凝结高抛光水银镜盾，不仅令自身与身旁友军获得 +4 AC 且完全免疫石化凝视，更将凝视与射线原路折射轰回施术者造成 2d8 光耀反伤与目眩！'
  }),

  spell_mandrake_slumber_lullaby: defineGrimoireSpell({
    id: 'spell_mandrake_slumber_lullaby',
    name: '蜂蜜暖茶安眠曲',
    enName: 'Honey-Tea Mandrake Slumber Lullaby',
    level: 2,
    school: '惑控',
    cost: 'action',
    range: 16.0,
    aoeRadius: 4.5,
    targetType: 'ground',
    attackType: 'save',
    saveAbility: 'WIS',
    saveHalf: false,
    damageFormula: null,
    damageType: null,
    healFormula: '1d6+2',
    concentration: false,
    surfaceType: null,
    applyCondition: 'asleep',
    knockbackMeters: 0,
    upcastBonus: '催眠生命阈值与半径提升/环',
    icon: GRIMOIRE_ICON_KEYS.SCROLL,
    vfxKind: 'healing_word',
    classes: ['bard', 'cleric', 'druid', 'ranger'],
    isekaiCategory: 'dungeon_ecology_tactical',
    ecologyTags: ['humane_mandrake_harvest', 'sonic_scream_immunity', 'saga_07'],
    tacticalMechanics: {
      autoPacifiesMandrakesForSafeHarvest: true,
      grantsPartySonicAndPsychicShield: true,
      sleepsHostilesOnFail: true
    },
    description: '化用三层玻璃花房薇薇安女巫秘方，在半径 4.5m 漾开温热锡兰牛奶红茶香雾与四声部摇篮曲：范围内所有尖叫曼德拉草无需耳罩即可酣睡滑出高品质块根，敌方魔物感知豁免失败即刻沉睡倒地，友军则获得音波与心灵尖啸护盾！'
  }),

  spell_kelpie_soap_torrent_jet: defineGrimoireSpell({
    id: 'spell_kelpie_soap_torrent_jet',
    name: '凯尔派藻脂激流冲',
    enName: 'Kelpie Kelp-Lather Torrent Jet',
    level: 2,
    school: '塑能',
    cost: 'action',
    range: 12.0,
    aoeRadius: 6.0,
    aoeShape: 'cone',
    targetType: 'area_enemy',
    attackType: 'save',
    saveAbility: 'STR',
    saveHalf: true,
    damageFormula: '3d8',
    damageType: 'Cold',
    healFormula: null,
    concentration: false,
    surfaceType: 'water',
    applyCondition: 'prone',
    knockbackMeters: 4.0,
    upcastBonus: '+1d8/环',
    upcastDiePerLevel: '1d8',
    icon: GRIMOIRE_ICON_KEYS.FROST,
    vfxKind: 'frost',
    classes: ['druid', 'ranger', 'sorcerer', 'wizard'],
    isekaiCategory: 'dungeon_ecology_tactical',
    ecologyTags: ['kelpie_algal_mucus', 'knockback_slip_wash', 'primes_lightning_water'],
    tacticalMechanics: {
      stripsEnemyInvisibleAndMud: true,
      primesLightningConduction: true,
      pushesAndKnocksProne: true
    },
    description: '融合水栖凯尔派顺滑海藻胶质的 6.0m 锥形高压激流冲击敌群，造成 3d8 冷冻冲刷伤害（力量豁免失败者被滑脂激流直接冲退 4.0m 摔倒在地），并在地面留下大片导电积水浅滩！'
  }),

  spell_ancient_floating_cookbook_ward: defineGrimoireSpell({
    id: 'spell_ancient_floating_cookbook_ward',
    name: '黄金乡丰饶餐桌结界',
    enName: 'Golden-Country Bountiful Banquet Ward',
    level: 3,
    school: '防护',
    cost: 'action',
    range: 12.0,
    aoeRadius: 5.0,
    targetType: 'ally',
    attackType: 'heal',
    saveAbility: null,
    saveHalf: false,
    damageFormula: null,
    damageType: null,
    healFormula: '2d8+4',
    addSpellMod: true,
    concentration: true,
    surfaceType: 'golden_banquet_sanctuary',
    applyCondition: 'golden_banquet_fed',
    knockbackMeters: 0,
    upcastBonus: '+1d8 恢复/环',
    upcastDiePerLevel: '1d8',
    icon: GRIMOIRE_ICON_KEYS.HEAL,
    vfxKind: 'sacred_flame',
    classes: ['bard', 'cleric', 'druid', 'paladin', 'ranger'],
    isekaiCategory: 'dungeon_ecology_tactical',
    ecologyTags: ['golden_country_chef', 'banquet_domain_rule', 'anti_curse_famine', 'saga_01'],
    tacticalMechanics: {
      partyRegenEachTurn: '1d6+2',
      grantsImmunityToFearCharmPoison: true,
      forbidsUndeadEntrySave: 'WIS'
    },
    description: '专注：展开《百味魔物本草》记载的黄金乡翼狮餐桌守护结界（golden_banquet_sanctuary）——进食乃生者神圣之权，半径 5.0m 内全队立即恢复 2d8+4+施法修正生命值，持续期间完全免疫恐慌、魅惑与毒素，且恶灵邪魔踏入结界边缘必受圣光灼退！'
  }),

  // -------------------- C. 异世界高阶魔导与勇者剑技魔法 (7) --------------------
  spell_almiraj_gale_blink_step: defineGrimoireSpell({
    id: 'spell_almiraj_gale_blink_step',
    name: '一角兔疾风瞬步',
    enName: 'Almiraj Horn-Gale Blink Step',
    level: 2,
    school: '变化',
    cost: 'bonus',
    range: 12.0,
    aoeRadius: 0,
    targetType: 'self',
    attackType: 'buff',
    saveAbility: null,
    saveHalf: false,
    damageFormula: null,
    damageType: null,
    healFormula: null,
    concentration: false,
    surfaceType: null,
    applyCondition: 'almiraj_gale_poised',
    knockbackMeters: 0,
    upcastBonus: '跃迁距离 +3.0m/环',
    icon: GRIMOIRE_ICON_KEYS.MISTY,
    vfxKind: 'misty_step',
    classes: ['bard', 'paladin', 'ranger', 'rogue', 'wizard'],
    isekaiCategory: 'isekai_high_magic_and_hero',
    ecologyTags: ['almiraj_wind_horn', 'elevation_high_ground_leap'],
    tacticalMechanics: {
      teleportRangeMeters: 12.0,
      bypassesOpportunityAttacks: true,
      nextAttackCountsAsHighGround: true,
      acBonusUntilNextTurn: 2
    },
    description: '【附赠动作】共鸣草原一角兔螺旋金角的轻风回路，化作一道白金残影无视借机攻击瞬跃至 12.0m 内高台或敌后，获得 +2 闪避 AC，且本回合下一次攻击自动视作占据高地俯射/劈砍优势！'
  }),

  spell_living_armor_shell_requiem: defineGrimoireSpell({
    id: 'spell_living_armor_shell_requiem',
    name: '群生甲胄共振解体咒',
    enName: 'Colonial Carapace Resonance Sunder',
    level: 3,
    school: '变化',
    cost: 'action',
    range: 18.0,
    aoeRadius: 3.8,
    targetType: 'area_enemy',
    attackType: 'save',
    saveAbility: 'CON',
    saveHalf: true,
    damageFormula: '4d8',
    damageType: 'Thunder',
    healFormula: null,
    concentration: false,
    surfaceType: null,
    applyCondition: 'sundered_armor',
    knockbackMeters: 2.0,
    upcastBonus: '+1d8/环',
    upcastDiePerLevel: '1d8',
    icon: GRIMOIRE_ICON_KEYS.LIGHTNING,
    vfxKind: 'thunderwave',
    classes: ['bard', 'sorcerer', 'warlock', 'wizard'],
    isekaiCategory: 'isekai_high_magic_and_hero',
    ecologyTags: ['anti_living_armor', 'construct_plate_shatter', 'shatters_ice'],
    tacticalMechanics: {
      shattersIce: true,
      inflictsAcPenalty: -3,
      extraPoiseBreak: 24
    },
    description: '精准锁定重甲骑士、活动铠甲与巨蝎甲壳的固有频率释放高频震波，对半径 3.8m 敌群造成 4d8 雷鸣伤害（体质豁免减半），震裂甲胄卡扣使其护甲 AC -3，并可顺带震碎全场冰封地表！'
  }),

  spell_mana_aurora_starfall_choir: defineGrimoireSpell({
    id: 'spell_mana_aurora_starfall_choir',
    name: '魔素极光星陨咏唱',
    enName: 'Mana-Aurora Starfall Choir',
    level: 4,
    school: '塑能',
    cost: 'action',
    range: 20.0,
    aoeRadius: 4.8,
    targetType: 'ground',
    attackType: 'save',
    saveAbility: 'DEX',
    saveHalf: true,
    damageFormula: '5d8',
    damageType: 'Force',
    healFormula: null,
    concentration: false,
    surfaceType: null,
    applyCondition: 'faerie_fire_outlined',
    knockbackMeters: 0,
    upcastBonus: '+1d8/环',
    upcastDiePerLevel: '1d8',
    icon: GRIMOIRE_ICON_KEYS.ELDRITCH,
    vfxKind: 'eldritch_blast',
    classes: ['bard', 'cleric', 'druid', 'sorcerer', 'wizard'],
    isekaiCategory: 'isekai_high_magic_and_hero',
    ecologyTags: ['isekai_mana_aurora_spore_tide', 'weather_resonance_boost', 'ignores_cover'],
    tacticalMechanics: {
      ignoresCover: true,
      allyImmune: true,
      manaAuroraWeatherBonusDice: '2d8',
      purifiesMiasma: true
    },
    description: '牵引天穹翡翠紫魔素极光化作漫天星陨倾泻半径 4.8m 敌阵（自动避开友军且无视矮墙掩体），造成 5d8 力场轰炸并勾勒星辉轮廓；当大世界处于【异界魔素极光孢子潮】天象时，共鸣威能额外暴涨 +2d8！'
  }),

  spell_lagrange_hexagram_stasis: defineGrimoireSpell({
    id: 'spell_lagrange_hexagram_stasis',
    name: '星野六芒时空阻尼阵',
    enName: 'Lagrange Hexagram Spacetime Stasis',
    level: 4,
    school: '变化',
    cost: 'action',
    range: 18.0,
    aoeRadius: 5.0,
    targetType: 'ground',
    attackType: 'save',
    saveAbility: 'INT',
    saveHalf: true,
    damageFormula: '4d8',
    damageType: 'Force',
    healFormula: null,
    concentration: true,
    surfaceType: 'lagrange_stasis_field',
    applyCondition: 'slowed_time',
    knockbackMeters: 0,
    upcastBonus: '+1d8/环',
    upcastDiePerLevel: '1d8',
    icon: GRIMOIRE_ICON_KEYS.EYE,
    vfxKind: 'arcane',
    classes: ['sorcerer', 'warlock', 'wizard'],
    isekaiCategory: 'isekai_high_magic_and_hero',
    ecologyTags: ['chantless_calculus_magic', 'anti_teleport_dimensional_anchor'],
    tacticalMechanics: {
      blocksEnemyTeleportAndFlight: true,
      speedMultiplier: 0.25,
      stripsReaction: true,
      acPenalty: -2
    },
    description: '专注：异界星算魔导士以六阶拉格朗日引力驻点方程在半径 5.0m 展开湛蓝几何六芒阵（lagrange_stasis_field），造成 4d8 力场重力压制；智力豁免失败者被彻底锁死次元跳跃与飞行、移速骤降至四分之一且丧失全部反应！'
  }),

  spell_holy_sword_dawn_breaker: defineGrimoireSpell({
    id: 'spell_holy_sword_dawn_breaker',
    name: '勇者圣剑·晓光破邪斩',
    enName: 'Heroic Holy Sword: Dawn-Breaker Excalibur',
    level: 5,
    school: '塑能',
    cost: 'action',
    range: 14.0,
    aoeRadius: 5.0,
    aoeShape: 'cone',
    targetType: 'area_enemy',
    attackType: 'save',
    saveAbility: 'CON',
    saveHalf: true,
    damageFormula: '7d8',
    damageType: 'Radiant',
    healFormula: '2d6+4',
    concentration: false,
    surfaceType: 'consecrated_ground',
    applyCondition: 'guided_advantage',
    knockbackMeters: 3.5,
    upcastBonus: '+1d8/环',
    upcastDiePerLevel: '1d8',
    icon: GRIMOIRE_ICON_KEYS.SWORD,
    vfxKind: 'sacred_flame',
    classes: ['cleric', 'fighter', 'paladin'],
    isekaiCategory: 'isekai_high_magic_and_hero',
    ecologyTags: ['hero_holy_sword_ultimate', 'dispels_eclipse_crimson_miasma', 'anti_demon_general'],
    tacticalMechanics: {
      purifiesMiasma: true,
      dispelsEclipseCrimsonMiasma: true,
      bonusDamageVsDemonArmyAndUndead: '2d8',
      allyImmune: true
    },
    description: '晓光誓约勇者五环奥义：高举圣剑劈出撕裂夜幕的白金弧光剑气洪流，对前方扇形敌阵造成 7d8 光耀重创并震退 3.5m（对无头骑士杜拉汉等魔王军干部与亡灵邪魔额外追加 +2d8 破邪圣焰），一剑涤清【魔王蚀日绯红瘴雾】并化出神圣涤罪净土治愈友军！'
  }),

  spell_crimson_dragon_furnace_breath: defineGrimoireSpell({
    id: 'spell_crimson_dragon_furnace_breath',
    name: '深渊炎龙炉心吐息',
    enName: 'Abyssal Red-Dragon Furnace Breath',
    level: 5,
    school: '塑能',
    cost: 'action',
    range: 12.0,
    aoeRadius: 9.0,
    aoeShape: 'cone',
    targetType: 'area_enemy',
    attackType: 'save',
    saveAbility: 'DEX',
    saveHalf: true,
    damageFormula: '8d6',
    damageType: 'Fire',
    healFormula: null,
    concentration: false,
    surfaceType: 'oil_inferno',
    applyCondition: 'burning',
    knockbackMeters: 2.5,
    upcastBonus: '+2d6/环',
    upcastDiePerLevel: '2d6',
    icon: GRIMOIRE_ICON_KEYS.FIREBALL,
    vfxKind: 'fireball',
    classes: ['druid', 'sorcerer', 'warlock', 'wizard'],
    isekaiCategory: 'isekai_high_magic_and_hero',
    ecologyTags: ['crimson_labyrinth_red_dragon', 'fuel_gland_alchemy', 'melts_heavy_armor'],
    tacticalMechanics: {
      ignitesGrease: true,
      ignoresFireResistanceHalf: true,
      inflictsAcPenaltyOnFail: -2
    },
    description: '解析深渊迷宫炎龙胸腔双燃料腺奥秘重构的五环龙息禁术：向前方 9.0m 宽阔扇形喷薄白炽熔金龙焰，造成 8d6 毁灭火焰伤害并烧熔敌军甲胄（AC -2），瞬间将沿途一切火油、松脂与蛛网引爆为炼狱火海！'
  }),

  spell_dullahan_twilight_judgment: defineGrimoireSpell({
    id: 'spell_dullahan_twilight_judgment',
    name: '白百合守夜冥焰裁决',
    enName: 'Dullahan Twilight Soulflame Judgment',
    level: 6,
    school: '死灵',
    cost: 'action',
    range: 18.0,
    aoeRadius: 5.5,
    targetType: 'ground',
    attackType: 'save',
    saveAbility: 'WIS',
    saveHalf: true,
    damageFormula: '7d8',
    damageType: 'Necrotic',
    healFormula: '2d8+6',
    concentration: false,
    surfaceType: 'ice',
    applyCondition: 'frightened',
    knockbackMeters: 0,
    upcastBonus: null,
    icon: GRIMOIRE_ICON_KEYS.SKULL,
    vfxKind: 'eldritch_blast',
    classes: ['paladin', 'sorcerer', 'warlock', 'wizard'],
    isekaiCategory: 'isekai_high_magic_and_hero',
    ecologyTags: ['demon_general_dullahan', 'soulflame_instant_chill', 'concentration_sever'],
    tacticalMechanics: {
      breaksHostileConcentrationOnFail: true,
      grantsCasterSoulflameTempHp: 18,
      freezesGroundWithSoulflameSalt: true
    },
    description: '逆转魔王军第七干部杜拉汉冥火权柄铸就的六环终极冥焰剑域：幽蓝极寒冥火剑影横扫半径 5.5m 敌群，造成 7d8 黯蚀重创、强制斩断豁免失败者的施法专注并令地面急冻结冰（ice），同时为施术者凝聚 2d8+6 守夜魂火护盾！'
  })
});

export const EXPANDED_PHB_SPELLS = Object.freeze({
  ...CORE_48_PHB_SPELLS,
  ...V17_ENVIRONMENTAL_AND_FACTION_SPELLS_18,
  ...V18_ISEKAI_AND_DUNGEON_ECOLOGY_SPELLS_18
});

export const EXPANDED_SPELL_LIST = Object.freeze(Object.values(EXPANDED_PHB_SPELLS));

/**
 * V19 Canonical High-Circle Apex Grimoire Spells (Circles 7 to 9)
 * Exported separately so `Object.keys(EXPANDED_PHB_SPELLS).length === 84` remains 100% backward-compatible,
 * while giving `SPELLS_AND_ACTIONS` & `ALL_EXPANDED_GRIMOIRE_SPELLS` full Cantrip + 1~9 Circle coverage
 * under strict D&D 5e / V19 Bounded Accuracy (`Save DC <= 21`, single-turn burst `< 180`).
 */
export const V19_HIGH_CIRCLE_APEX_SPELLS_7_TO_9 = Object.freeze({
  finger_of_death: defineGrimoireSpell({
    id: 'finger_of_death',
    name: '死亡一指',
    enName: 'Finger of Death',
    level: 7,
    school: '死灵',
    cost: 'action',
    range: 18.0,
    aoeRadius: 0,
    targetType: 'enemy',
    attackType: 'save',
    saveAbility: 'CON',
    saveHalf: true,
    damageFormula: '7d8+18',
    damageType: 'Necrotic',
    healFormula: null,
    concentration: false,
    surfaceType: null,
    applyCondition: 'blighted_soul_chill',
    knockbackMeters: 0,
    upcastBonus: null,
    icon: GRIMOIRE_ICON_KEYS.SKULL,
    vfxKind: 'eldritch_blast',
    vfxSchoolId: 'shadow_necrotic',
    classes: ['sorcerer', 'warlock', 'wizard'],
    description: '七环死灵奥义：凝聚刺穿生机的紫黑凋零指芒贯穿单体敌寇，造成 7d8+18 黯蚀重创（体质豁免减半）并施加摄魂寒颤。'
  }),

  fire_storm: defineGrimoireSpell({
    id: 'fire_storm',
    name: '火焰风暴',
    enName: 'Fire Storm',
    level: 7,
    school: '塑能',
    cost: 'action',
    range: 24.0,
    aoeRadius: 5.5,
    targetType: 'ground',
    attackType: 'save',
    saveAbility: 'DEX',
    saveHalf: true,
    damageFormula: '7d10',
    damageType: 'Fire',
    healFormula: null,
    concentration: false,
    surfaceType: 'raging_fire',
    applyCondition: 'burning',
    knockbackMeters: 0,
    upcastBonus: null,
    icon: GRIMOIRE_ICON_KEYS.FIREBALL,
    vfxKind: 'fireball',
    vfxSchoolId: 'fire_cinder',
    classes: ['cleric', 'druid', 'sorcerer'],
    description: '七环塑能天灾：在目标区域掀起轰鸣交错的炽烈火柱风暴，对半径 5.5m 敌军造成 7d10 火焰伤害（敏捷豁免减半），引燃一切油网且绝不波及友好小动物。'
  }),

  sunburst: defineGrimoireSpell({
    id: 'sunburst',
    name: '阳炎爆',
    enName: 'Sunburst',
    level: 8,
    school: '塑能',
    cost: 'action',
    range: 24.0,
    aoeRadius: 6.0,
    targetType: 'ground',
    attackType: 'save',
    saveAbility: 'CON',
    saveHalf: true,
    damageFormula: '10d6',
    damageType: 'Radiant',
    healFormula: null,
    concentration: false,
    surfaceType: 'consecrated_ground',
    applyCondition: 'blinded_blackpowder',
    knockbackMeters: 0,
    upcastBonus: null,
    icon: GRIMOIRE_ICON_KEYS.HEAL,
    vfxKind: 'sacred_flame',
    vfxSchoolId: 'radiant_holy',
    classes: ['cleric', 'druid', 'sorcerer', 'wizard'],
    tacticalMechanics: { purifiesMiasma: true },
    description: '八环圣耀极光：召唤正午烈日般的璀璨圣辉在半径 6.0m 炸裂，造成 10d6 光耀伤害（体质豁免减半）并致盲亡灵邪魔，同时将死雾净化为神圣净土。'
  }),

  glacial_cataclysm: defineGrimoireSpell({
    id: 'glacial_cataclysm',
    name: '极寒冰河崩裂',
    enName: 'Glacial Cataclysm',
    level: 8,
    school: '塑能',
    cost: 'action',
    range: 22.0,
    aoeRadius: 6.0,
    targetType: 'ground',
    attackType: 'save',
    saveAbility: 'CON',
    saveHalf: true,
    damageFormula: '9d8',
    damageType: 'Cold',
    healFormula: null,
    concentration: false,
    surfaceType: 'ice',
    applyCondition: 'frostbone_brittle',
    knockbackMeters: 2.5,
    upcastBonus: null,
    icon: GRIMOIRE_ICON_KEYS.FROST,
    vfxKind: 'frost',
    vfxSchoolId: 'frost_glacier',
    classes: ['druid', 'sorcerer', 'wizard'],
    description: '八环极寒禁术：唤出拔地而起的蓝白微体素冰川尖碑群，造成 9d8 冷冻伤害（体质豁免减半）、脆化敌军重甲并冻结整片战场。'
  }),

  meteor_swarm: defineGrimoireSpell({
    id: 'meteor_swarm',
    name: '流星爆',
    enName: 'Meteor Swarm',
    level: 9,
    school: '塑能',
    cost: 'action',
    range: 28.0,
    aoeRadius: 6.5,
    targetType: 'ground',
    attackType: 'save',
    saveAbility: 'DEX',
    saveHalf: true,
    damageFormula: '12d6',
    damageType: 'Fire',
    healFormula: null,
    concentration: false,
    surfaceType: 'oil_inferno',
    applyCondition: 'burning',
    knockbackMeters: 3.0,
    upcastBonus: null,
    icon: GRIMOIRE_ICON_KEYS.FIREBALL,
    vfxKind: 'fireball',
    vfxSchoolId: 'fire_cinder',
    classes: ['sorcerer', 'wizard'],
    description: '九环传奇奥术天罚：撕裂苍穹坠落四颗熔岩微体素陨星，对半径 6.5m 敌阵造成受 D&D 5e 有界精度约束的 12d6 毁灭烈焰冲击并留下熔岩火海。'
  }),

  mass_heal: defineGrimoireSpell({
    id: 'mass_heal',
    name: '群体医疗术',
    enName: 'Mass Heal',
    level: 9,
    school: '塑能',
    cost: 'action',
    range: 18.0,
    aoeRadius: 8.0,
    targetType: 'ally',
    attackType: 'heal',
    saveAbility: null,
    saveHalf: false,
    damageFormula: null,
    damageType: null,
    healFormula: '10d8+20',
    concentration: false,
    surfaceType: 'consecrated_ground',
    applyCondition: null,
    knockbackMeters: 0,
    upcastBonus: null,
    icon: GRIMOIRE_ICON_KEYS.HEAL,
    vfxKind: 'heal',
    vfxSchoolId: 'radiant_holy',
    classes: ['cleric', 'bard'],
    tacticalMechanics: {
      partyMassHeal: true,
      cleansesDebuffs: true,
      purifiesMiasma: true
    },
    description: '九环神圣奇迹：降下笼罩全队的金白圣咏光雨，为半径 8.0m 内所有友军恢复 10d8+20 点生命值并涤清中毒、麻痹、致盲与摄魂寒颤。'
  })
});

export const ALL_EXPANDED_GRIMOIRE_SPELLS = Object.freeze({
  ...EXPANDED_PHB_SPELLS,
  ...V19_HIGH_CIRCLE_APEX_SPELLS_7_TO_9
});

export const ALL_EXPANDED_SPELL_LIST = Object.freeze(Object.values(ALL_EXPANDED_GRIMOIRE_SPELLS));

/**
 * Surface Catalog Metadata for 3D Floor Decals & Start-of-Turn / Movement Resolution
 */
export const SURFACE_DEFINITIONS = Object.freeze({
  web: Object.freeze({
    id: 'web',
    name: '黏稠蛛网',
    colorHex: 0xd6d3c9,
    difficultTerrain: true,
    flammable: true,
    enterSaveAbility: 'DEX',
    applyCondition: 'enwebbed',
    tickDamageFormula: null,
    damageType: null
  }),
  raging_fire: Object.freeze({
    id: 'raging_fire',
    name: '狂暴火海',
    colorHex: 0xff4500,
    difficultTerrain: false,
    flammable: false,
    enterSaveAbility: null,
    applyCondition: 'burning',
    tickDamageFormula: '2d4',
    damageType: 'Fire'
  }),
  water: Object.freeze({
    id: 'water',
    name: '积水浅滩',
    colorHex: 0x3b82f6,
    difficultTerrain: false,
    flammable: false,
    enterSaveAbility: null,
    applyCondition: 'wet',
    tickDamageFormula: null,
    damageType: null
  }),
  slippery_ice: Object.freeze({
    id: 'slippery_ice',
    name: '滑倒冰面',
    colorHex: 0x90e0ef,
    difficultTerrain: true,
    flammable: false,
    enterSaveAbility: 'DEX',
    applyCondition: 'prone',
    tickDamageFormula: null,
    damageType: 'Cold'
  }),
  ice: Object.freeze({
    id: 'ice',
    name: '凝霜冰层',
    colorHex: 0xa5f3fc,
    difficultTerrain: true,
    flammable: false,
    enterSaveAbility: 'DEX',
    applyCondition: 'prone',
    tickDamageFormula: null,
    damageType: 'Cold'
  }),
  steam_cloud: Object.freeze({
    id: 'steam_cloud',
    name: '滚烫蒸汽云',
    colorHex: 0xcbd5e1,
    difficultTerrain: false,
    flammable: false,
    obscuresVision: true,
    enterSaveAbility: null,
    applyCondition: 'wet',
    tickDamageFormula: null,
    damageType: null
  }),
  electrified_water: Object.freeze({
    id: 'electrified_water',
    name: '高压带电水域',
    colorHex: 0x38bdf8,
    difficultTerrain: false,
    flammable: false,
    enterSaveAbility: null,
    applyCondition: 'shocked_no_reaction',
    tickDamageFormula: '2d4',
    damageType: 'Lightning'
  }),
  grease: Object.freeze({
    id: 'grease',
    name: '黏滑黑油',
    colorHex: 0x5c4d35,
    difficultTerrain: true,
    flammable: true,
    enterSaveAbility: 'DEX',
    applyCondition: 'prone',
    tickDamageFormula: null,
    damageType: null
  }),
  oil_inferno: Object.freeze({
    id: 'oil_inferno',
    name: '炼狱油火海',
    colorHex: 0xf97316,
    difficultTerrain: false,
    flammable: false,
    enterSaveAbility: null,
    applyCondition: 'burning',
    tickDamageFormula: '2d4',
    damageType: 'Fire'
  }),
  blood: Object.freeze({
    id: 'blood',
    name: '猩红血泊',
    colorHex: 0x7f1d1d,
    difficultTerrain: false,
    flammable: false,
    enterSaveAbility: null,
    applyCondition: null,
    tickDamageFormula: null,
    damageType: null
  }),
  frozen_blood: Object.freeze({
    id: 'frozen_blood',
    name: '凝结冻血冰面',
    colorHex: 0x9f1239,
    difficultTerrain: true,
    flammable: false,
    enterSaveAbility: 'DEX',
    applyCondition: 'prone',
    tickDamageFormula: null,
    damageType: 'Cold'
  }),
  entangling_vines: Object.freeze({
    id: 'entangling_vines',
    name: '纠缠藤蔓',
    colorHex: 0x3f6212,
    difficultTerrain: true,
    flammable: true,
    enterSaveAbility: 'STR',
    applyCondition: 'restrained',
    tickDamageFormula: null,
    damageType: null
  }),
  spike_growth: Object.freeze({
    id: 'spike_growth',
    name: '锋锐荆棘丛',
    colorHex: 0x4d7c0f,
    difficultTerrain: true,
    flammable: true,
    enterSaveAbility: null,
    applyCondition: 'lacerated_footing',
    tickDamageFormula: '2d4',
    damageType: 'Piercing'
  }),
  acid: Object.freeze({
    id: 'acid',
    name: '蚀甲酸滩',
    colorHex: 0x84cc16,
    difficultTerrain: false,
    flammable: false,
    enterSaveAbility: null,
    applyCondition: 'acid_armor_corroded',
    tickDamageFormula: '1d4',
    damageType: 'Acid'
  }),
  hadar_void: Object.freeze({
    id: 'hadar_void',
    name: '哈达深渊裂隙',
    colorHex: 0x1e1b4b,
    difficultTerrain: true,
    flammable: false,
    obscuresVision: true,
    enterSaveAbility: 'DEX',
    applyCondition: 'blinded',
    tickDamageFormula: '2d6',
    damageType: 'Cold'
  }),
  pine_resin: Object.freeze({
    id: 'pine_resin',
    name: '琥珀松脂火油滩',
    colorHex: 0xb45309,
    difficultTerrain: true,
    flammable: true,
    enterSaveAbility: 'DEX',
    applyCondition: 'pinned',
    tickDamageFormula: null,
    damageType: null
  }),
  oil: Object.freeze({
    id: 'oil',
    name: '重质火油滩',
    colorHex: 0x451a03,
    difficultTerrain: true,
    flammable: true,
    enterSaveAbility: 'DEX',
    applyCondition: 'prone',
    tickDamageFormula: null,
    damageType: null
  }),
  shattered_ice: Object.freeze({
    id: 'shattered_ice',
    name: '爆裂碎冰破甲带',
    colorHex: 0x67e8f9,
    difficultTerrain: true,
    flammable: false,
    enterSaveAbility: null,
    applyCondition: 'sundered_armor',
    tickDamageFormula: '1d4',
    damageType: 'Cold'
  }),
  necrotic_miasma: Object.freeze({
    id: 'necrotic_miasma',
    name: '死灵蚀骨毒瘴',
    colorHex: 0x166534,
    difficultTerrain: false,
    flammable: false,
    obscuresVision: true,
    enterSaveAbility: 'CON',
    applyCondition: 'blighted_soul_chill',
    tickDamageFormula: '1d6',
    damageType: 'Necrotic'
  }),
  poison_cloud: Object.freeze({
    id: 'poison_cloud',
    name: '百草剧毒浓雾',
    colorHex: 0x4d7c0f,
    difficultTerrain: false,
    flammable: false,
    obscuresVision: true,
    enterSaveAbility: 'CON',
    applyCondition: 'poisoned',
    tickDamageFormula: '1d6',
    damageType: 'Poison'
  }),
  deathfog: Object.freeze({
    id: 'deathfog',
    name: '冥钟摄魂死雾',
    colorHex: 0x10b981,
    difficultTerrain: false,
    flammable: false,
    obscuresVision: true,
    enterSaveAbility: 'CON',
    applyCondition: 'blighted_soul_chill',
    tickDamageFormula: '1d6',
    damageType: 'Necrotic'
  }),
  consecrated_ground: Object.freeze({
    id: 'consecrated_ground',
    name: '神圣涤罪净土',
    colorHex: 0xfbbf24,
    difficultTerrain: false,
    flammable: false,
    beneficialToAllies: true,
    allyHealFormula: '1d6+2',
    undeadTickFormula: '2d6',
    enterSaveAbility: null,
    applyCondition: null,
    tickDamageFormula: null,
    damageType: 'Radiant'
  }),
  tactical_barricade: Object.freeze({
    id: 'tactical_barricade',
    name: '战术矮墙掩体阵地',
    colorHex: 0xa8a29e,
    difficultTerrain: false,
    flammable: false,
    grantsCoverState: 'three_quarters',
    enterSaveAbility: null,
    applyCondition: null,
    tickDamageFormula: null,
    damageType: null
  }),
  wormwood_incense_cloud: Object.freeze({
    id: 'wormwood_incense_cloud',
    name: '苦艾驱虫安魂烟幕',
    colorHex: 0x84cc16,
    difficultTerrain: false,
    flammable: true,
    obscuresVision: true,
    enterSaveAbility: 'CON',
    applyCondition: 'mollusk_joints_numbed',
    tickDamageFormula: '1d6',
    damageType: 'Poison'
  }),
  slime_gel_net: Object.freeze({
    id: 'slime_gel_net',
    name: '史莱姆高弹果冻凝胶网',
    colorHex: 0x38bdf8,
    difficultTerrain: true,
    flammable: false,
    negatesFallDamage: true,
    enterSaveAbility: 'STR',
    applyCondition: 'restrained',
    tickDamageFormula: null,
    damageType: null
  }),
  golden_banquet_sanctuary: Object.freeze({
    id: 'golden_banquet_sanctuary',
    name: '黄金乡丰饶餐桌结界',
    colorHex: 0xf59e0b,
    difficultTerrain: false,
    flammable: false,
    beneficialToAllies: true,
    allyHealFormula: '1d6+2',
    undeadTickFormula: '2d6',
    enterSaveAbility: null,
    applyCondition: 'golden_banquet_fed',
    tickDamageFormula: null,
    damageType: 'Radiant'
  }),
  lagrange_stasis_field: Object.freeze({
    id: 'lagrange_stasis_field',
    name: '星野六芒时空阻尼阵',
    colorHex: 0x6366f1,
    difficultTerrain: true,
    flammable: false,
    enterSaveAbility: 'INT',
    applyCondition: 'slowed_time',
    tickDamageFormula: '1d6',
    damageType: 'Force'
  })
});

/**
 * Baldur's Gate 3 Environmental Surface Alchemy Matrix
 * Canonical 6 Core Reactions + Tactical Secondary Chain Transitions:
 *  - web + Fire -> raging_fire
 *  - water + Cold -> slippery_ice
 *  - ice + Fire -> steam_cloud
 *  - water + Lightning -> electrified_water
 *  - grease + Fire -> oil_inferno
 *  - blood + Cold -> frozen_blood
 */
export const ELEMENTAL_SURFACE_COMBOS = Object.freeze({
  'web+Fire': Object.freeze({
    id: 'combo_web_fire',
    fromSurface: 'web',
    triggerDamageType: 'Fire',
    resultSurface: 'raging_fire',
    nextSurfaceType: 'raging_fire',
    surfaceType: 'raging_fire',
    name: '蛛网爆燃：狂暴火海',
    burstDamageFormula: '2d4',
    tickDamageFormula: '2d4',
    damageType: 'Fire',
    applyCondition: 'burning',
    saveAbility: null,
    difficultTerrain: false,
    obscuresVision: false,
    durationTurns: 3,
    colorHex: 0xff4500,
    icon: GRIMOIRE_ICON_KEYS.FIREBALL,
    vfxKind: 'fireball',
    logText: '元素连锁：易燃蛛网遇火瞬间轰燃，化作 2d4 狂暴火海（raging_fire）吞没被困敌群！'
  }),

  'water+Cold': Object.freeze({
    id: 'combo_water_cold',
    fromSurface: 'water',
    triggerDamageType: 'Cold',
    resultSurface: 'slippery_ice',
    nextSurfaceType: 'slippery_ice',
    surfaceType: 'slippery_ice',
    name: '极寒凝结：滑倒冰面',
    burstDamageFormula: null,
    tickDamageFormula: null,
    damageType: 'Cold',
    applyCondition: 'prone',
    saveAbility: 'DEX',
    difficultTerrain: true,
    obscuresVision: false,
    durationTurns: 4,
    colorHex: 0x90e0ef,
    icon: GRIMOIRE_ICON_KEYS.FROST,
    vfxKind: 'frost',
    logText: '元素连锁：寒霜法术掠过积水，瞬间冻结成光滑冰面（slippery_ice），立足不稳者当场滑倒！'
  }),

  'ice+Fire': Object.freeze({
    id: 'combo_ice_fire',
    fromSurface: 'ice',
    triggerDamageType: 'Fire',
    resultSurface: 'steam_cloud',
    nextSurfaceType: 'steam_cloud',
    surfaceType: 'steam_cloud',
    name: '冰火汽化：滚烫蒸汽云',
    burstDamageFormula: null,
    tickDamageFormula: null,
    damageType: null,
    applyCondition: 'wet',
    saveAbility: null,
    difficultTerrain: false,
    obscuresVision: true,
    durationTurns: 3,
    colorHex: 0xcbd5e1,
    icon: GRIMOIRE_ICON_KEYS.MISTY,
    vfxKind: 'misty_step',
    logText: '元素连锁：烈焰炙烤坚冰骤然升腾起浓密蒸汽云（steam_cloud），遮蔽视线并浸湿区域内生物！'
  }),

  'slippery_ice+Fire': Object.freeze({
    id: 'combo_slippery_ice_fire',
    fromSurface: 'slippery_ice',
    triggerDamageType: 'Fire',
    resultSurface: 'steam_cloud',
    nextSurfaceType: 'steam_cloud',
    surfaceType: 'steam_cloud',
    name: '冰面汽化：滚烫蒸汽云',
    burstDamageFormula: null,
    tickDamageFormula: null,
    damageType: null,
    applyCondition: 'wet',
    saveAbility: null,
    difficultTerrain: false,
    obscuresVision: true,
    durationTurns: 3,
    colorHex: 0xcbd5e1,
    icon: GRIMOIRE_ICON_KEYS.MISTY,
    vfxKind: 'misty_step',
    logText: '元素连锁：滑倒冰面遇火急速融化升腾为滚烫蒸汽云（steam_cloud），遮蔽远程视线并施加潮湿状态！'
  }),

  'water+Lightning': Object.freeze({
    id: 'combo_water_lightning',
    fromSurface: 'water',
    triggerDamageType: 'Lightning',
    resultSurface: 'electrified_water',
    nextSurfaceType: 'electrified_water',
    surfaceType: 'electrified_water',
    name: '雷霆导电：高压麻痹水域',
    burstDamageFormula: '2d6',
    tickDamageFormula: '2d4',
    damageType: 'Lightning',
    applyCondition: 'paralyzed',
    secondaryCondition: 'shocked_no_reaction',
    saveAbility: 'CON',
    paralysisSaveDC: 13,
    difficultTerrain: false,
    obscuresVision: false,
    durationTurns: 3,
    colorHex: 0x38bdf8,
    icon: GRIMOIRE_ICON_KEYS.LIGHTNING,
    vfxKind: 'thunderwave',
    logText: '元素连锁：高压雷电贯入水洼，整片积水化作跳跃电弧（electrified_water），电击传导令体质豁免失败者陷入麻痹！'
  }),

  'grease+Fire': Object.freeze({
    id: 'combo_grease_fire',
    fromSurface: 'grease',
    triggerDamageType: 'Fire',
    resultSurface: 'oil_inferno',
    nextSurfaceType: 'oil_inferno',
    surfaceType: 'oil_inferno',
    name: '黑油轰燃：炼狱油火海',
    burstDamageFormula: '2d6',
    tickDamageFormula: '2d4',
    damageType: 'Fire',
    applyCondition: 'burning',
    saveAbility: null,
    difficultTerrain: false,
    obscuresVision: false,
    durationTurns: 3,
    colorHex: 0xf97316,
    icon: GRIMOIRE_ICON_KEYS.FIREBALL,
    vfxKind: 'fireball',
    logText: '元素连锁：黏稠黑油遇火轰然爆裂，化作灼热炼狱油火海（oil_inferno），爆发 2d6 烈焰冲击！'
  }),

  'blood+Cold': Object.freeze({
    id: 'combo_blood_cold',
    fromSurface: 'blood',
    triggerDamageType: 'Cold',
    resultSurface: 'frozen_blood',
    nextSurfaceType: 'frozen_blood',
    surfaceType: 'frozen_blood',
    name: '霜凝血泊：冻血冰面',
    burstDamageFormula: null,
    tickDamageFormula: null,
    damageType: 'Cold',
    applyCondition: 'prone',
    saveAbility: 'DEX',
    difficultTerrain: true,
    obscuresVision: false,
    durationTurns: 4,
    colorHex: 0x9f1239,
    icon: GRIMOIRE_ICON_KEYS.FROST,
    vfxKind: 'frost',
    logText: '元素连锁：凛冽寒气将战场血泊冻结为猩红冻血冰面（frozen_blood），踏足者极易滑倒摔伤！'
  }),

  'entangling_vines+Fire': Object.freeze({
    id: 'combo_vines_fire',
    fromSurface: 'entangling_vines',
    triggerDamageType: 'Fire',
    resultSurface: 'raging_fire',
    nextSurfaceType: 'raging_fire',
    surfaceType: 'raging_fire',
    name: '枯藤引火：狂暴火海',
    burstDamageFormula: '2d4',
    tickDamageFormula: '2d4',
    damageType: 'Fire',
    applyCondition: 'burning',
    saveAbility: null,
    difficultTerrain: false,
    obscuresVision: false,
    durationTurns: 3,
    colorHex: 0xff4500,
    icon: GRIMOIRE_ICON_KEYS.FIREBALL,
    vfxKind: 'fireball',
    logText: '元素连锁：纠缠藤蔓遇火猛烈燃烧，化作狂暴火海（raging_fire）炙烤区域内一切目标！'
  }),

  'steam_cloud+Lightning': Object.freeze({
    id: 'combo_steam_lightning',
    fromSurface: 'steam_cloud',
    triggerDamageType: 'Lightning',
    resultSurface: 'electrified_water',
    nextSurfaceType: 'electrified_water',
    surfaceType: 'electrified_water',
    name: '雷击水雾：带电水幕',
    burstDamageFormula: '2d4',
    tickDamageFormula: '2d4',
    damageType: 'Lightning',
    applyCondition: 'shocked_no_reaction',
    saveAbility: null,
    difficultTerrain: false,
    obscuresVision: false,
    durationTurns: 2,
    colorHex: 0x38bdf8,
    icon: GRIMOIRE_ICON_KEYS.LIGHTNING,
    vfxKind: 'thunderwave',
    logText: '元素连锁：闪电贯穿潮湿蒸汽云，电离凝结为带电积水（electrified_water）！'
  }),

  'frozen_blood+Fire': Object.freeze({
    id: 'combo_frozen_blood_fire',
    fromSurface: 'frozen_blood',
    triggerDamageType: 'Fire',
    resultSurface: 'blood',
    nextSurfaceType: 'blood',
    surfaceType: 'blood',
    name: '烈焰融血：血泊复现',
    burstDamageFormula: null,
    tickDamageFormula: null,
    damageType: null,
    applyCondition: null,
    saveAbility: null,
    difficultTerrain: false,
    obscuresVision: false,
    durationTurns: 3,
    colorHex: 0x7f1d1d,
    icon: GRIMOIRE_ICON_KEYS.FIREBALL,
    vfxKind: 'firebolt',
    logText: '元素连锁：火焰融化冻血冰层，地表重新化为湿滑血泊（blood）。'
  }),

  'rain+Lightning': Object.freeze({
    id: 'combo_rain_lightning',
    fromSurface: 'rain',
    triggerDamageType: 'Lightning',
    resultSurface: 'electrified_water',
    nextSurfaceType: 'electrified_water',
    surfaceType: 'electrified_water',
    name: '雨幕导雷：高压麻痹水网',
    burstDamageFormula: '2d6',
    tickDamageFormula: '2d4',
    damageType: 'Lightning',
    applyCondition: 'paralyzed',
    secondaryCondition: 'shocked_no_reaction',
    saveAbility: 'CON',
    paralysisSaveDC: 13,
    difficultTerrain: false,
    obscuresVision: false,
    durationTurns: 3,
    colorHex: 0x38bdf8,
    icon: GRIMOIRE_ICON_KEYS.LIGHTNING,
    vfxKind: 'thunderwave',
    logText: '元素连锁：瓢泼降雨与雷电交汇导电，落雷区积水瞬间化为高压麻痹电网（electrified_water）！'
  }),

  'pine_resin+Fire': Object.freeze({
    id: 'combo_pine_resin_fire',
    fromSurface: 'pine_resin',
    triggerDamageType: 'Fire',
    resultSurface: 'oil_inferno',
    nextSurfaceType: 'oil_inferno',
    surfaceType: 'oil_inferno',
    name: '松脂爆燃：炼狱火海',
    burstDamageFormula: '3d6',
    tickDamageFormula: '2d4',
    damageType: 'Fire',
    applyCondition: 'burning',
    saveAbility: null,
    difficultTerrain: false,
    obscuresVision: false,
    durationTurns: 3,
    colorHex: 0xf97316,
    icon: GRIMOIRE_ICON_KEYS.FIREBALL,
    vfxKind: 'fireball',
    logText: '元素连锁：高挥发松脂火油遇火剧烈轰爆，化作席卷战场的炼狱火海（oil_inferno），爆发 3d6 炽焰伤害！'
  }),

  'oil+Fire': Object.freeze({
    id: 'combo_oil_fire',
    fromSurface: 'oil',
    triggerDamageType: 'Fire',
    resultSurface: 'oil_inferno',
    nextSurfaceType: 'oil_inferno',
    surfaceType: 'oil_inferno',
    name: '火油爆燃：炼狱火海',
    burstDamageFormula: '2d6',
    tickDamageFormula: '2d4',
    damageType: 'Fire',
    applyCondition: 'burning',
    saveAbility: null,
    difficultTerrain: false,
    obscuresVision: false,
    durationTurns: 3,
    colorHex: 0xf97316,
    icon: GRIMOIRE_ICON_KEYS.FIREBALL,
    vfxKind: 'fireball',
    logText: '元素连锁：重质火油遇火轰然爆燃，化作灼热炼狱油火海（oil_inferno），爆发 2d6 烈焰冲击！'
  }),

  'ice+Bludgeoning': Object.freeze({
    id: 'combo_ice_bludgeoning',
    fromSurface: 'ice',
    triggerDamageType: 'Bludgeoning',
    resultSurface: 'shattered_ice',
    nextSurfaceType: 'shattered_ice',
    surfaceType: 'shattered_ice',
    name: '重锤碎冰：裂甲冰暴',
    burstDamageFormula: '2d6',
    tickDamageFormula: '1d4',
    damageType: 'Cold',
    applyCondition: 'sundered_armor',
    acPenalty: -2,
    bonusPoiseBreak: 12,
    saveAbility: null,
    difficultTerrain: true,
    obscuresVision: false,
    durationTurns: 2,
    colorHex: 0x67e8f9,
    icon: GRIMOIRE_ICON_KEYS.FROST,
    vfxKind: 'frost',
    logText: '元素连锁：重锤钝击轰碎凝霜冰层（shattered_ice），飞溅冰凌造成 2d6 伤害并震裂敌军甲胄（护甲 AC -2）！'
  }),

  'slippery_ice+Bludgeoning': Object.freeze({
    id: 'combo_slippery_ice_bludgeoning',
    fromSurface: 'slippery_ice',
    triggerDamageType: 'Bludgeoning',
    resultSurface: 'shattered_ice',
    nextSurfaceType: 'shattered_ice',
    surfaceType: 'shattered_ice',
    name: '重锤碎冰：裂甲冰暴',
    burstDamageFormula: '2d6',
    tickDamageFormula: '1d4',
    damageType: 'Cold',
    applyCondition: 'sundered_armor',
    acPenalty: -2,
    bonusPoiseBreak: 12,
    saveAbility: null,
    difficultTerrain: true,
    obscuresVision: false,
    durationTurns: 2,
    colorHex: 0x67e8f9,
    icon: GRIMOIRE_ICON_KEYS.FROST,
    vfxKind: 'frost',
    logText: '元素连锁：沉重钝击砸崩滑倒冰面（shattered_ice），冰碴四溅造成 2d6 伤害并令敌群陷入破甲（AC -2）！'
  }),

  'frozen_blood+Bludgeoning': Object.freeze({
    id: 'combo_frozen_blood_bludgeoning',
    fromSurface: 'frozen_blood',
    triggerDamageType: 'Bludgeoning',
    resultSurface: 'shattered_ice',
    nextSurfaceType: 'shattered_ice',
    surfaceType: 'shattered_ice',
    name: '重锤碎血冰：裂甲冰暴',
    burstDamageFormula: '2d6',
    tickDamageFormula: '1d4',
    damageType: 'Cold',
    applyCondition: 'sundered_armor',
    acPenalty: -2,
    bonusPoiseBreak: 12,
    saveAbility: null,
    difficultTerrain: true,
    obscuresVision: false,
    durationTurns: 2,
    colorHex: 0x67e8f9,
    icon: GRIMOIRE_ICON_KEYS.FROST,
    vfxKind: 'frost',
    logText: '元素连锁：重锤轰碎冻血冰面（shattered_ice），猩红冰刺迸裂并击穿目标护甲（AC -2）！'
  }),

  'necrotic_miasma+Radiant': Object.freeze({
    id: 'combo_miasma_radiant',
    fromSurface: 'necrotic_miasma',
    triggerDamageType: 'Radiant',
    resultSurface: 'consecrated_ground',
    nextSurfaceType: 'consecrated_ground',
    surfaceType: 'consecrated_ground',
    name: '圣光破瘴：净化圣炎反噬',
    burstDamageFormula: '3d6',
    allyHealFormula: '1d8+3',
    tickDamageFormula: null,
    damageType: 'Radiant',
    applyCondition: null,
    cleansesConditions: Object.freeze(['poisoned', 'blighted_soul_chill']),
    purifyingBacklash: true,
    saveAbility: null,
    difficultTerrain: false,
    obscuresVision: false,
    durationTurns: 3,
    colorHex: 0xfbbf24,
    icon: GRIMOIRE_ICON_KEYS.HEAL,
    vfxKind: 'sacred_flame',
    logText: '元素连锁：光耀圣焰点燃死灵毒瘴，引发【净化圣炎反噬】（consecrated_ground），对敌军造成 3d6 光耀焚烧并治愈净化圈内友军！'
  }),

  'necrotic_miasma+Thunder': Object.freeze({
    id: 'combo_miasma_sacred_bell',
    fromSurface: 'necrotic_miasma',
    triggerDamageType: 'Thunder',
    resultSurface: 'consecrated_ground',
    nextSurfaceType: 'consecrated_ground',
    surfaceType: 'consecrated_ground',
    name: '梵钟震瘴：净化圣炎反噬',
    burstDamageFormula: '3d6',
    allyHealFormula: '1d8+3',
    tickDamageFormula: null,
    damageType: 'Radiant',
    applyCondition: null,
    cleansesConditions: Object.freeze(['poisoned', 'blighted_soul_chill']),
    purifyingBacklash: true,
    saveAbility: null,
    difficultTerrain: false,
    obscuresVision: false,
    durationTurns: 3,
    colorHex: 0xfbbf24,
    icon: GRIMOIRE_ICON_KEYS.HEAL,
    vfxKind: 'sacred_flame',
    logText: '元素连锁：圣钟轰鸣震碎死灵瘴气，化作【净化圣炎反噬】（consecrated_ground），反噬邪祟并涤清友军负面侵蚀！'
  }),

  'poison_cloud+Radiant': Object.freeze({
    id: 'combo_poison_radiant',
    fromSurface: 'poison_cloud',
    triggerDamageType: 'Radiant',
    resultSurface: 'consecrated_ground',
    nextSurfaceType: 'consecrated_ground',
    surfaceType: 'consecrated_ground',
    name: '圣焰焚毒：净化圣炎反噬',
    burstDamageFormula: '3d6',
    allyHealFormula: '1d8+3',
    tickDamageFormula: null,
    damageType: 'Radiant',
    applyCondition: null,
    cleansesConditions: Object.freeze(['poisoned', 'blighted_soul_chill']),
    purifyingBacklash: true,
    saveAbility: null,
    difficultTerrain: false,
    obscuresVision: false,
    durationTurns: 3,
    colorHex: 0xfbbf24,
    icon: GRIMOIRE_ICON_KEYS.HEAL,
    vfxKind: 'sacred_flame',
    logText: '元素连锁：光耀圣焰焚尽百草毒雾，化作【净化圣炎反噬】（consecrated_ground），灼伤敌群并治愈友军！'
  }),

  'deathfog+Radiant': Object.freeze({
    id: 'combo_deathfog_radiant',
    fromSurface: 'deathfog',
    triggerDamageType: 'Radiant',
    resultSurface: 'consecrated_ground',
    nextSurfaceType: 'consecrated_ground',
    surfaceType: 'consecrated_ground',
    name: '圣光涤冥雾：净化圣炎反噬',
    burstDamageFormula: '3d6',
    allyHealFormula: '1d8+3',
    tickDamageFormula: null,
    damageType: 'Radiant',
    applyCondition: null,
    cleansesConditions: Object.freeze(['poisoned', 'blighted_soul_chill']),
    purifyingBacklash: true,
    saveAbility: null,
    difficultTerrain: false,
    obscuresVision: false,
    durationTurns: 3,
    colorHex: 0xfbbf24,
    icon: GRIMOIRE_ICON_KEYS.HEAL,
    vfxKind: 'sacred_flame',
    logText: '元素连锁：璀璨圣光驱散冥钟死雾，爆发【净化圣炎反噬】（consecrated_ground），重创亡灵敌军并恢复友军生机！'
  }),

  'deathfog+Thunder': Object.freeze({
    id: 'combo_deathfog_bell',
    fromSurface: 'deathfog',
    triggerDamageType: 'Thunder',
    resultSurface: 'consecrated_ground',
    nextSurfaceType: 'consecrated_ground',
    surfaceType: 'consecrated_ground',
    name: '圣钟破冥雾：净化圣炎反噬',
    burstDamageFormula: '3d6',
    allyHealFormula: '1d8+3',
    tickDamageFormula: null,
    damageType: 'Radiant',
    applyCondition: null,
    cleansesConditions: Object.freeze(['poisoned', 'blighted_soul_chill']),
    purifyingBacklash: true,
    saveAbility: null,
    difficultTerrain: false,
    obscuresVision: false,
    durationTurns: 3,
    colorHex: 0xfbbf24,
    icon: GRIMOIRE_ICON_KEYS.HEAL,
    vfxKind: 'sacred_flame',
    logText: '元素连锁：梵钟音律震散冥钟死雾，爆发【净化圣炎反噬】（consecrated_ground）！'
  })
});

function normalizeDamageTypeCase(rawDamageType) {
  if (!rawDamageType) return '';
  const trimmed = String(rawDamageType).trim().toLowerCase();
  if (!trimmed) return '';
  if (trimmed === 'sonic' || trimmed === 'sacred_bell' || trimmed === 'bell') return 'Thunder';
  if (trimmed === 'heavy_bludgeon' || trimmed === 'hammer') return 'Bludgeoning';
  return trimmed.charAt(0).toUpperCase() + trimmed.slice(1);
}

/**
 * Resolves Baldur's Gate 3 environmental surface alchemy given an existing ground surface
 * and an incoming elemental damage type.
 *
 * Examples:
 * - resolveAdvancedSurfaceCombo('web', 'Fire')       -> { resultSurface: 'raging_fire', ... }
 * - resolveAdvancedSurfaceCombo('water', 'Cold')     -> { resultSurface: 'slippery_ice', ... }
 * - resolveAdvancedSurfaceCombo('ice', 'Fire')       -> { resultSurface: 'steam_cloud', ... }
 * - resolveAdvancedSurfaceCombo('water', 'Lightning')-> { resultSurface: 'electrified_water', ... }
 * - resolveAdvancedSurfaceCombo('grease', 'Fire')    -> { resultSurface: 'oil_inferno', ... }
 * - resolveAdvancedSurfaceCombo('blood', 'Cold')     -> { resultSurface: 'frozen_blood', ... }
 *
 * @param {string} existingSurfaceType
 * @param {string} incomingDamageType
 * @returns {object | null} Frozen reaction descriptor or null if no elemental combo occurs.
 */
export function resolveAdvancedSurfaceCombo(existingSurfaceType, incomingDamageType) {
  if (!existingSurfaceType || !incomingDamageType) return null;
  const surfKey = String(existingSurfaceType).trim().toLowerCase();
  const dmgKey = normalizeDamageTypeCase(incomingDamageType);
  const lookupKey = `${surfKey}+${dmgKey}`;
  return ELEMENTAL_SURFACE_COMBOS[lookupKey] || null;
}

/**
 * Applies elemental surface transformations directly onto a live BG3CombatEngine instance
 * around an impact point, handling burst damage, slip saves, and combat log entries.
 */
export function applyAdvancedSurfaceReactionAtPoint(
  combatEngine,
  impactPoint,
  incomingDamageType,
  sourceUnitId = null,
  blastRadius = 2.5
) {
  if (!combatEngine || !Array.isArray(combatEngine.surfaces) || !impactPoint) {
    return [];
  }
  const triggered = [];
  for (const surf of combatEngine.surfaces) {
    const dist =
      typeof combatEngine.distance2D === 'function'
        ? combatEngine.distance2D(impactPoint, surf)
        : Math.hypot((impactPoint.x || 0) - (surf.x || 0), (impactPoint.z || 0) - (surf.z || 0));

    if (dist > (surf.radius || 3.0) + blastRadius) continue;

    const combo = resolveAdvancedSurfaceCombo(surf.type, incomingDamageType);
    if (!combo) continue;

    const previousType = surf.type;
    surf.type = combo.resultSurface;
    surf.turnsRemaining = combo.durationTurns;
    surf.colorHex = combo.colorHex;

    const affectedUnits = [];
    if (combatEngine.combatants instanceof Map) {
      for (const unit of combatEngine.combatants.values()) {
        if (!unit || unit.hp <= 0 || shouldProtectFriendlyEntityFromHarm(unit)) continue;
        const unitDist =
          typeof combatEngine.distance2D === 'function'
            ? combatEngine.distance2D(surf, unit.position)
            : Math.hypot((surf.x || 0) - (unit.position?.x || 0), (surf.z || 0) - (unit.position?.z || 0));

        if (unitDist <= (surf.radius || 3.0)) {
          if (combo.burstDamageFormula && combatEngine.roller && typeof combatEngine._applyDamage === 'function') {
            const roll = combatEngine.roller.rollFormula(combo.burstDamageFormula);
            const dealt = combatEngine._applyDamage(unit, roll.total, combo.damageType || incomingDamageType, sourceUnitId);
            affectedUnits.push({ unitId: unit.id, name: unit.name, damage: dealt });
          } else {
            affectedUnits.push({ unitId: unit.id, name: unit.name, damage: 0 });
          }
        }
      }
    }

    if (typeof combatEngine.log === 'function') {
      combatEngine.log(combo.logText, 'surface', combo.icon);
    }

    triggered.push({
      surfaceId: surf.id,
      previousType,
      resultSurface: combo.resultSurface,
      combo,
      affectedUnits
    });
  }
  return triggered;
}

/**
 * Merges all 48 canonical PHB spells cleanly into `targetCatalog` (e.g., `SPELLS_AND_ACTIONS`)
 * and registers every spell in `GLOBAL_CONTENT_REGISTRY`.
 *
 * Safely supports both mutable catalog objects and frozen catalogs (`Object.freeze`):
 * - If `targetCatalog` is extensible, assigns all 48 entries directly onto `targetCatalog` and returns it.
 * - If `targetCatalog` is frozen, returns a new merged catalog `{ ...targetCatalog, ...EXPANDED_PHB_SPELLS }`.
 *
 * @param {Record<string, object>} [targetCatalog]
 * @returns {Record<string, object>} Merged spell & action catalog containing all 48 expanded spells.
 */
export function injectExpandedSpellsIntoCatalog(targetCatalog = null) {
  for (const spell of EXPANDED_SPELL_LIST) {
    GLOBAL_CONTENT_REGISTRY.registerSpellOrAction(spell);
  }

  if (!targetCatalog || typeof targetCatalog !== 'object') {
    return { ...EXPANDED_PHB_SPELLS };
  }

  if (!Object.isFrozen(targetCatalog) && Object.isExtensible(targetCatalog)) {
    for (const [spellId, spellDef] of Object.entries(EXPANDED_PHB_SPELLS)) {
      targetCatalog[spellId] = spellDef;
    }
    return targetCatalog;
  }

  return {
    ...targetCatalog,
    ...EXPANDED_PHB_SPELLS
  };
}

/**
 * Query helper: retrieve expanded PHB spells available to a specific D&D 5e class up to `maxSpellLevel`.
 */
export function getExpandedSpellsForClass(classId, maxSpellLevel = 3) {
  const clsKey = String(classId || '').trim().toLowerCase();
  const sourceList = maxSpellLevel >= 7 ? ALL_EXPANDED_SPELL_LIST : EXPANDED_SPELL_LIST;
  return sourceList.filter(
    (sp) => sp.level <= maxSpellLevel && sp.classes.includes(clsKey)
  );
}

/**
 * Auto-generated Loot / Merchant Scroll definitions for all 48 Expanded Grimoire Spells.
 */
export const EXPANDED_SPELL_SCROLLS = Object.freeze(
  EXPANDED_SPELL_LIST.reduce((acc, sp) => {
    const scrollId = `scroll_${sp.id}`;
    const rarity =
      sp.level >= 6
        ? 'legendary'
        : sp.level >= 4
          ? 'epic'
          : sp.level === 3
            ? 'rare'
            : sp.level === 2
              ? 'uncommon'
              : 'common';
    const goldValue =
      sp.level === 0
        ? 35
        : sp.level === 1
          ? 65
          : sp.level === 2
            ? 140
            : sp.level === 3
              ? 280
              : sp.level === 4
                ? 520
                : sp.level === 5
                  ? 860
                  : 1350;
    acc[scrollId] = Object.freeze({
      id: scrollId,
      name: `法术卷轴：${sp.name}`,
      spellId: sp.id,
      spellLevel: sp.level,
      school: sp.school,
      icon: GRIMOIRE_ICON_KEYS.SCROLL,
      rarity,
      goldValue
    });
    return acc;
  }, {})
);

// Eagerly register all grimoire spells (Lv.0-9) into GLOBAL_CONTENT_REGISTRY upon module import
for (const spell of ALL_EXPANDED_SPELL_LIST) {
  GLOBAL_CONTENT_REGISTRY.registerSpellOrAction(spell);
}

export default EXPANDED_PHB_SPELLS;
