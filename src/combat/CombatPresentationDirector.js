/**
 * @file src/combat/CombatPresentationDirector.js
 * V20 Wave 6 (W6-B5) Structured Combat Event Stream & Combat Juice Presentation Director.
 *
 * Remediates Audit P0-6 & Sections 7.6 - 7.9:
 * 1. Separates authoritative rule adjudication from presentation (`CombatEvent -> PresentationPlan`):
 *    supports all 11 standard event types (`actionDeclared`, `movementResolved`, `reactionRequested`,
 *    `attackRolled`, `hitConfirmed`, `missResolved`, `damageApplied`, `conditionApplied`,
 *    `surfaceChanged`, `actorDefeated`, `turnEnded`).
 * 2. Eliminates hardcoded enemy-turn 480ms dead waits and fake `lunge_slash + steel + sword`
 *    playback: enemy spells (Grease, Fireball, Darkness, Frost), ranged bow/crossbow attacks,
 *    and move-only turns emit truthful animations, VFX schools, and audio cues with 0ms artificial dead wait.
 * 3. Calibrated Hitstop & Strike Timeline Profiles (`normal_melee` 135ms windup / 40ms local hitstop / 420ms total,
 *    `heavy_attack`, `ranged_attack`, `spell_cast`, `critical_hit`, `guard_break`, and `boss_signature`
 *    first-play 1.0-1.5s full sequence + automatic subsequent abridgement). Local Hitstop affects ONLY
 *    actor/VFX timelines and never stalls main loop, input, or network.
 * 4. Distinct miss/mitigation feedback (`dodge`, `cover_blocked`, `shield_blocked`, `save_succeeded`,
 *    `immune`, `miss`) and floating damage popup priority / periodic DoT coalescing.
 * 5. Restrained L0 / L1 / L2 camera framing (L0 inside safe screen zone never moves camera or alters yaw;
 *    L2 capped per round; immediate yield on manual player camera input; honors
 *    `{ disableCameraShake, disableCinematicCamera, fastEnemyTurns }`).
 * 6. `eventId` idempotency lock preventing double elemental-chain settlement after `executeAction()`.
 *
 * Strict Hygiene: 0 Unicode Emoji, 0 spaced middle-dots.
 */

import { t, resolveTerm } from '../i18n/index.js';

export const COMBAT_EVENT_TYPES = Object.freeze({
  ACTION_DECLARED: 'actionDeclared',
  MOVEMENT_RESOLVED: 'movementResolved',
  REACTION_REQUESTED: 'reactionRequested',
  ATTACK_ROLLED: 'attackRolled',
  HIT_CONFIRMED: 'hitConfirmed',
  MISS_RESOLVED: 'missResolved',
  DAMAGE_APPLIED: 'damageApplied',
  CONDITION_APPLIED: 'conditionApplied',
  SURFACE_CHANGED: 'surfaceChanged',
  ACTOR_DEFEATED: 'actorDefeated',
  TURN_ENDED: 'turnEnded',
});

export const VALID_COMBAT_EVENT_TYPE_SET = new Set(Object.values(COMBAT_EVENT_TYPES));

export const MAX_ELEMENTAL_CHAIN_DEPTH = 3;

export const PRESENTATION_SPEED_MODES = Object.freeze({
  immersive: Object.freeze({ mode: 'immersive', allyMultiplier: 1.0, enemyMultiplier: 1.0 }),
  standard: Object.freeze({ mode: 'standard', allyMultiplier: 1.0, enemyMultiplier: 1.5 }),
  fast: Object.freeze({ mode: 'fast', allyMultiplier: 1.3, enemyMultiplier: 2.5 }),
});

/**
 * Calibrated Strike & Hitstop Profiles (Section 7.6.2).
 * All hitstops are strictly scoped to local actor + local VFX timelines.
 */
export const STRIKE_TIMELINE_PROFILES = Object.freeze({
  normal_melee: Object.freeze({
    profileId: 'normal_melee',
    windupMs: 135,
    contactMs: 180,
    hitstopMs: 40,
    recoveryMs: 205,
    totalDurationMs: 420,
    shakeLevel: 'micro',
    shakeAmplitudeM: 0.022,
  }),
  heavy_attack: Object.freeze({
    profileId: 'heavy_attack',
    windupMs: 220,
    contactMs: 255,
    hitstopMs: 72,
    recoveryMs: 293,
    totalDurationMs: 620,
    shakeLevel: 'light_medium',
    shakeAmplitudeM: 0.055,
  }),
  ranged_attack: Object.freeze({
    profileId: 'ranged_attack',
    windupMs: 150,
    contactMs: 210,
    hitstopMs: 28,
    recoveryMs: 202,
    totalDurationMs: 440,
    shakeLevel: 'micro',
    shakeAmplitudeM: 0.018,
  }),
  spell_cast: Object.freeze({
    profileId: 'spell_cast',
    windupMs: 240,
    contactMs: 300,
    hitstopMs: 45,
    recoveryMs: 295,
    totalDurationMs: 640,
    shakeLevel: 'contextual',
    shakeAmplitudeM: 0.04,
  }),
  critical_hit: Object.freeze({
    profileId: 'critical_hit',
    windupMs: 190,
    contactMs: 235,
    hitstopMs: 85,
    recoveryMs: 460,
    totalDurationMs: 780,
    shakeLevel: 'medium',
    shakeAmplitudeM: 0.085,
  }),
  guard_break: Object.freeze({
    profileId: 'guard_break',
    windupMs: 140,
    contactMs: 185,
    hitstopMs: 95,
    recoveryMs: 460,
    totalDurationMs: 740,
    shakeLevel: 'medium',
    shakeAmplitudeM: 0.09,
  }),
  boss_signature: Object.freeze({
    profileId: 'boss_signature',
    windupMs: 480,
    contactMs: 620,
    hitstopMs: 80,
    recoveryMs: 650,
    totalDurationMs: 1350,
    abridgedWindupMs: 210,
    abridgedHitstopMs: 45,
    abridgedTotalDurationMs: 620,
    shakeLevel: 'configurable',
    shakeAmplitudeM: 0.11,
  }),
  movement_only: Object.freeze({
    profileId: 'movement_only',
    windupMs: 0,
    contactMs: 0,
    hitstopMs: 0,
    recoveryMs: 0,
    totalDurationMs: 260,
    shakeLevel: 'none',
    shakeAmplitudeM: 0,
  }),
});

/**
 * Distinct non-hit / mitigation presentation semantics (Section 7.6.2).
 */
export const MISS_REASON_PROFILES = Object.freeze({
  dodge: Object.freeze({
    reason: 'dodge',
    labelZh: '闪避',
    defenderAnim: 'evade_sidestep',
    vfxCue: 'afterimage_step',
    audioCue: 'evade_whoosh',
    popupTagZh: '闪避',
  }),
  cover_blocked: Object.freeze({
    reason: 'cover_blocked',
    labelZh: '掩体遮挡',
    defenderAnim: 'duck_behind_cover',
    vfxCue: 'cover_chip_sparks',
    audioCue: 'cover_ricochet',
    popupTagZh: '掩体遮挡',
  }),
  shield_blocked: Object.freeze({
    reason: 'shield_blocked',
    labelZh: '护盾阻挡',
    defenderAnim: 'shield_deflect_brace',
    vfxCue: 'shield_deflect_sparks',
    audioCue: 'shield_clang',
    popupTagZh: '护盾阻挡',
  }),
  save_succeeded: Object.freeze({
    reason: 'save_succeeded',
    labelZh: '豁免成功',
    defenderAnim: 'resist_ward_stance',
    vfxCue: 'ward_ring_flash',
    audioCue: 'save_ward_chime',
    popupTagZh: '豁免成功',
  }),
  immune: Object.freeze({
    reason: 'immune',
    labelZh: '免疫',
    defenderAnim: 'unflinching_stance',
    vfxCue: 'nullify_ripple',
    audioCue: 'immune_null_thud',
    popupTagZh: '免疫',
  }),
  miss: Object.freeze({
    reason: 'miss',
    labelZh: '未命中',
    defenderAnim: 'none',
    vfxCue: 'none',
    audioCue: 'air_swish',
    popupTagZh: '未命中',
  }),
});

export const CAMERA_LEVELS = Object.freeze({
  L0: 'L0',
  L1: 'L1',
  L2: 'L2',
});

const DEFAULT_SAFE_VIEWPORT_RECT = Object.freeze({
  minX: 0.14,
  maxX: 0.86,
  minY: 0.14,
  maxY: 0.86,
});

function normalizeToken(raw) {
  return String(raw || '')
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, '_');
}

function clamp(v, min, max) {
  const n = Number(v);
  if (!Number.isFinite(n)) return min;
  return n < min ? min : n > max ? max : n;
}

const SPELL_KEYWORDS_SET = new Set([
  'grease',
  'oil_slick',
  'fireball',
  'fire_bolt',
  'burning_hands',
  'scorching_ray',
  'wall_of_fire',
  'ice_storm',
  'ray_of_frost',
  'cone_of_cold',
  'frost_nova',
  'lightning_bolt',
  'chain_lightning',
  'shocking_grasp',
  'thunderwave',
  'shatter',
  'darkness',
  'blight',
  'inflict_wounds',
  'chill_touch',
  'hex',
  'necrotic_siphon',
  'healing_word',
  'cure_wounds',
  'mass_healing_word',
  'guiding_bolt',
  'sacred_flame',
  'bless',
  'magic_missile',
  'eldritch_blast',
  'counterspell',
  'shield_reaction',
  'misty_step',
  'entangle',
  'spike_growth',
  'poison_spray',
  'acid_splash',
  'fog_cloud',
  'water_surge',
  'hydro_orb',
  'tidal_wave',
  'earth_tremor',
  'stone_spike',
  'gale_push',
  'wind_gust',
]);

/**
 * Canonical 14 physical & hybrid combat_set presentation profiles aligned 1:1 with
 * Godot SeedCombatEcologyLoop.WEAPON_CLASS_COMBAT_PROFILES and CombatVfxActors.
 */
export const CANONICAL_COMBAT_SET_IDS = Object.freeze([
  '1h_sword',
  'sword_shield',
  '2h_greatsword',
  '2h_hammer',
  'polearm_spear',
  '1h_axe',
  'dagger_dual',
  'bow_ranged',
  'magic_staff',
  'staff_melee',
  'magic_wand',
  'magic_hands',
  'hybrid_spellsword',
  'unarmed',
]);

export const COMBAT_SET_PRESENTATION_PROFILES = Object.freeze({
  '1h_sword': Object.freeze({
    combatSetId: '1h_sword',
    actionCategory: 'melee_attack',
    animPose: 'melee_slash',
    vfxSchoolId: 'martial_steel',
    vfxVariant: 'blade_slash',
    vfxCue: 'steel_slash_arc',
    godotActorKind: 'slash_arc',
    audioCue: 'sword_swing',
  }),
  sword_shield: Object.freeze({
    combatSetId: 'sword_shield',
    actionCategory: 'melee_attack',
    animPose: 'sword_shield_slash',
    vfxSchoolId: 'martial_steel',
    vfxVariant: 'blade_slash',
    vfxCue: 'steel_slash_arc',
    godotActorKind: 'slash_arc',
    guardActorKind: 'parry_dome',
    bashActorKind: 'shield_bash',
    audioCue: 'sword_swing',
  }),
  '2h_greatsword': Object.freeze({
    combatSetId: '2h_greatsword',
    actionCategory: 'melee_attack',
    animPose: 'heavy_overhead_cleave',
    vfxSchoolId: 'martial_steel',
    vfxVariant: 'heavy_cleave',
    vfxCue: 'heavy_cleave_arc',
    godotActorKind: 'heavy_cleave',
    audioCue: 'heavy_swing',
  }),
  '2h_hammer': Object.freeze({
    combatSetId: '2h_hammer',
    actionCategory: 'melee_attack',
    animPose: 'blunt_crush_swing',
    vfxSchoolId: 'martial_steel',
    vfxVariant: 'blunt_slam',
    vfxCue: 'blunt_shock_ring',
    godotActorKind: 'overhead_slam',
    audioCue: 'heavy_swing',
  }),
  polearm_spear: Object.freeze({
    combatSetId: 'polearm_spear',
    actionCategory: 'melee_attack',
    animPose: 'piercing_lunge_thrust',
    vfxSchoolId: 'martial_steel',
    vfxVariant: 'piercing_thrust',
    vfxCue: 'piercing_thrust_streak',
    godotActorKind: 'thrust_lance',
    audioCue: 'thrust_whoosh',
  }),
  '1h_axe': Object.freeze({
    combatSetId: '1h_axe',
    actionCategory: 'melee_attack',
    animPose: 'heavy_chop_cleave',
    vfxSchoolId: 'martial_steel',
    vfxVariant: 'heavy_cleave',
    vfxCue: 'axe_cleave_arc',
    godotActorKind: 'heavy_cleave',
    audioCue: 'heavy_swing',
  }),
  dagger_dual: Object.freeze({
    combatSetId: 'dagger_dual',
    actionCategory: 'melee_attack',
    animPose: 'dual_flurry_cross',
    vfxSchoolId: 'martial_steel',
    vfxVariant: 'piercing_thrust',
    vfxCue: 'dual_flurry_x_arc',
    godotActorKind: 'dual_flurry_x',
    audioCue: 'dagger_slash',
  }),
  bow_ranged: Object.freeze({
    combatSetId: 'bow_ranged',
    actionCategory: 'ranged_attack',
    animPose: 'shoot_bow_release',
    vfxSchoolId: 'martial_steel',
    vfxVariant: 'ranged_arrow',
    vfxCue: 'bow_arrow_streak',
    godotActorKind: 'bow_trail',
    crossbowActorKind: 'bolt_streak',
    audioCue: 'bow_string_release',
  }),
  magic_staff: Object.freeze({
    combatSetId: 'magic_staff',
    actionCategory: 'spell',
    animPose: 'cast_arcane_weave',
    vfxSchoolId: 'arcane_astral',
    vfxVariant: 'spell_arcane',
    vfxCue: 'astral_sigil_bolt',
    godotActorKind: 'spell_orb',
    audioCue: 'spell_arcane_cast',
  }),
  staff_melee: Object.freeze({
    combatSetId: 'staff_melee',
    actionCategory: 'melee_attack',
    animPose: 'quarterstaff_sweep',
    vfxSchoolId: 'martial_steel',
    vfxVariant: 'blunt_slam',
    vfxCue: 'staff_sweep_arc',
    godotActorKind: 'slash_arc',
    audioCue: 'heavy_swing',
  }),
  magic_wand: Object.freeze({
    combatSetId: 'magic_wand',
    actionCategory: 'spell',
    animPose: 'cast_wand_flick',
    vfxSchoolId: 'arcane_astral',
    vfxVariant: 'spell_arcane',
    vfxCue: 'wand_arcane_bolt',
    godotActorKind: 'spell_beam',
    audioCue: 'spell_arcane_cast',
  }),
  magic_hands: Object.freeze({
    combatSetId: 'magic_hands',
    actionCategory: 'spell',
    animPose: 'cast_hand_channel',
    vfxSchoolId: 'arcane_astral',
    vfxVariant: 'spell_arcane',
    vfxCue: 'astral_sigil_bolt',
    godotActorKind: 'spell_orb',
    audioCue: 'spell_charge',
  }),
  hybrid_spellsword: Object.freeze({
    combatSetId: 'hybrid_spellsword',
    actionCategory: 'melee_attack',
    animPose: 'spellsword_imbued_slash',
    vfxSchoolId: 'martial_steel',
    vfxVariant: 'blade_slash',
    vfxCue: 'imbued_slash_arc',
    godotActorKind: 'slash_arc',
    audioCue: 'sword_swing',
  }),
  unarmed: Object.freeze({
    combatSetId: 'unarmed',
    actionCategory: 'melee_attack',
    animPose: 'blunt_crush_swing',
    vfxSchoolId: 'martial_steel',
    vfxVariant: 'blunt_slam',
    vfxCue: 'unarmed_shock_ring',
    godotActorKind: 'shield_bash',
    audioCue: 'hit_impact',
  }),
});

/**
 * Canonical 9 magic spell schools (preserving the 8 canonical VFX_SCHOOLS while
 * exposing explicit `water_hydro` and `earth_gale` sub-signatures for JS/Godot parity).
 */
export const CANONICAL_NINE_SPELL_SCHOOL_IDS = Object.freeze([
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

export const CANONICAL_NINE_SPELL_SCHOOLS = Object.freeze({
  fire: Object.freeze({
    schoolId: 'fire',
    vfxSchoolId: 'fire_cinder',
    vfxSubSchoolId: 'fire_cinder',
    defaultDelivery: 'projectile',
    godotActorKind: 'spell_orb',
    audioCue: 'spell_fire',
  }),
  frost: Object.freeze({
    schoolId: 'frost',
    vfxSchoolId: 'frost_glacier',
    vfxSubSchoolId: 'frost_glacier',
    defaultDelivery: 'cone',
    godotActorKind: 'spell_cone',
    audioCue: 'spell_ice',
  }),
  lightning: Object.freeze({
    schoolId: 'lightning',
    vfxSchoolId: 'storm_lightning',
    vfxSubSchoolId: 'storm_lightning',
    defaultDelivery: 'beam_chain',
    godotActorKind: 'spell_lightning_chain',
    audioCue: 'spell_lightning',
  }),
  water: Object.freeze({
    schoolId: 'water',
    vfxSchoolId: 'frost_glacier',
    vfxSubSchoolId: 'water_hydro',
    defaultDelivery: 'projectile',
    godotActorKind: 'spell_orb',
    audioCue: 'spell_water',
  }),
  arcane: Object.freeze({
    schoolId: 'arcane',
    vfxSchoolId: 'arcane_astral',
    vfxSubSchoolId: 'arcane_astral',
    defaultDelivery: 'beam_chain',
    godotActorKind: 'spell_beam',
    audioCue: 'spell_arcane',
  }),
  earth: Object.freeze({
    schoolId: 'earth',
    vfxSchoolId: 'nature_sylvan',
    vfxSubSchoolId: 'earth_gale',
    defaultDelivery: 'zone',
    godotActorKind: 'spell_zone',
    audioCue: 'spell_earth',
  }),
  nature: Object.freeze({
    schoolId: 'nature',
    vfxSchoolId: 'nature_sylvan',
    vfxSubSchoolId: 'nature_sylvan',
    defaultDelivery: 'heal_aura',
    godotActorKind: 'spell_nova',
    audioCue: 'spell_nature',
  }),
  shadow: Object.freeze({
    schoolId: 'shadow',
    vfxSchoolId: 'shadow_necrotic',
    vfxSubSchoolId: 'shadow_necrotic',
    defaultDelivery: 'nova',
    godotActorKind: 'spell_nova',
    audioCue: 'spell_shadow',
  }),
  holy: Object.freeze({
    schoolId: 'holy',
    vfxSchoolId: 'radiant_holy',
    vfxSubSchoolId: 'radiant_holy',
    defaultDelivery: 'pillar',
    godotActorKind: 'spell_pillar',
    audioCue: 'spell_holy',
  }),
});

const RANGED_WEAPON_FAMILIES = new Set([
  'bow',
  'shortbow',
  'longbow',
  'warbow',
  'crossbow',
  'light_crossbow',
  'heavy_crossbow',
  'hand_crossbow',
  'arbalest',
  'sling',
  'thrown',
  'javelin_throw',
  'throwing_axe',
  'throwing_dagger',
]);

const HEAVY_MELEE_FAMILIES = new Set([
  'greatsword',
  'greataxe',
  'maul',
  'halberd',
  'glaive',
  'warhammer_2h',
  'greatclub',
  'heavy_cleaver',
]);

const BLUNT_MELEE_FAMILIES = new Set([
  'mace',
  'club',
  'flail',
  'warhammer',
  'quarterstaff',
  'hammer',
  'morningstar',
  'censer',
  'unarmed',
  'slam',
]);

const PIERCING_MELEE_FAMILIES = new Set([
  'dagger',
  'rapier',
  'shortsword',
  'spear',
  'pike',
  'trident',
  'lance',
]);

/**
 * Resolves the truthful animation pose, 8-school VFX mapping, VFX cue, and audio cue
 * from an actual combat action payload — completely replacing legacy hardcoded
 * `lunge_slash + steel + sword` on enemy turns!
 */
export function resolveActionPresentationSignature(descriptor = {}) {
  const actionId = normalizeToken(descriptor.actionId);
  const rawCat = normalizeToken(descriptor.actionCategory || descriptor.category);
  const weaponFamily = normalizeToken(descriptor.weaponFamily || descriptor.weaponType);
  const combatSetId = normalizeToken(descriptor.combatSet || descriptor.combatSetId);
  const spellSchool = normalizeToken(descriptor.spellSchool || descriptor.school || descriptor.element);
  const damageType = normalizeToken(descriptor.damageType);

  const isMovement =
    rawCat === 'movement' ||
    rawCat === 'move' ||
    descriptor.isMoveOnly === true ||
    actionId === 'move' ||
    actionId === 'dash' ||
    actionId === 'disengage';

  if (isMovement) {
    const isDash = actionId === 'dash';
    return Object.freeze({
      actionCategory: 'movement',
      animPose: isDash ? 'locomotion_sprint' : 'locomotion_tactical_move',
      vfxSchoolId: null,
      vfxSubSchoolId: null,
      canonicalSpellSchool: null,
      vfxVariant: 'footstep',
      vfxCue: 'footstep_dust',
      godotActorKind: null,
      audioCue: isDash ? 'footstep_sprint' : 'footstep_move',
      isFakeMeleeFallback: false,
    });
  }

  const isSpellCombatSet =
    combatSetId === 'magic_staff' || combatSetId === 'magic_wand' || combatSetId === 'magic_hands';

  const isSpell =
    rawCat === 'spell' ||
    rawCat === 'cantrip' ||
    rawCat === 'magic' ||
    isSpellCombatSet ||
    Boolean(spellSchool) ||
    SPELL_KEYWORDS_SET.has(actionId) ||
    ([
      'fire',
      'cold',
      'frost',
      'water',
      'hydro',
      'earth',
      'wind',
      'gale',
      'lightning',
      'thunder',
      'necrotic',
      'radiant',
      'force',
      'acid',
      'psychic',
    ].includes(damageType) &&
      !weaponFamily &&
      !combatSetId);

  if (isSpell) {
    // 1. Water / Hydro sub-signature (maps to canonical frost_glacier in 8-school table + water_hydro sub-signature)
    if (
      actionId.includes('water') ||
      actionId.includes('hydro') ||
      actionId.includes('tidal') ||
      actionId.includes('aqua') ||
      actionId.includes('nautilus') ||
      spellSchool.includes('water') ||
      spellSchool.includes('hydro') ||
      damageType === 'water' ||
      damageType === 'hydro'
    ) {
      return Object.freeze({
        actionCategory: 'spell',
        animPose: 'cast_hydro_surge',
        vfxSchoolId: 'frost_glacier',
        vfxSubSchoolId: 'water_hydro',
        canonicalSpellSchool: 'water',
        vfxVariant: 'spell_water',
        vfxCue: 'hydro_surge_orb',
        godotActorKind: 'spell_orb',
        audioCue: 'spell_water',
        isFakeMeleeFallback: false,
      });
    }
    // 2. Earth / Gale / Wind sub-signature (maps to canonical nature_sylvan in 8-school table + earth_gale sub-signature)
    if (
      actionId.includes('earth') ||
      actionId.includes('stone') ||
      actionId.includes('quake') ||
      actionId.includes('tremor') ||
      actionId.includes('seismic') ||
      actionId.includes('gale') ||
      actionId.includes('wind') ||
      actionId.includes('gust') ||
      spellSchool.includes('earth') ||
      spellSchool.includes('wind') ||
      spellSchool.includes('gale') ||
      damageType === 'earth' ||
      damageType === 'wind' ||
      damageType === 'gale'
    ) {
      const isWind =
        actionId.includes('wind') ||
        actionId.includes('gale') ||
        actionId.includes('gust') ||
        spellSchool.includes('wind') ||
        spellSchool.includes('gale') ||
        damageType === 'wind' ||
        damageType === 'gale';
      return Object.freeze({
        actionCategory: 'spell',
        animPose: isWind ? 'cast_gale_cone' : 'cast_earth_tremor',
        vfxSchoolId: 'nature_sylvan',
        vfxSubSchoolId: 'earth_gale',
        canonicalSpellSchool: 'earth',
        vfxVariant: isWind ? 'spell_gale' : 'spell_earth',
        vfxCue: isWind ? 'gale_tempest_cone' : 'earth_seismic_zone',
        godotActorKind: isWind ? 'spell_cone' : 'spell_zone',
        audioCue: 'spell_earth',
        isFakeMeleeFallback: false,
      });
    }
    // 3. Nature / Sylvan / Poison / Grease
    if (
      actionId.includes('grease') ||
      actionId.includes('oil') ||
      actionId.includes('entangle') ||
      actionId.includes('vine') ||
      actionId.includes('poison') ||
      actionId.includes('venom') ||
      actionId.includes('acid') ||
      spellSchool.includes('nature') ||
      spellSchool.includes('poison') ||
      spellSchool.includes('venom') ||
      spellSchool.includes('conjuration_ground') ||
      damageType === 'poison' ||
      damageType === 'acid'
    ) {
      const isGrease = actionId.includes('grease') || actionId.includes('oil');
      return Object.freeze({
        actionCategory: 'spell',
        animPose: 'cast_conjure_ground',
        vfxSchoolId: 'nature_sylvan',
        vfxSubSchoolId: 'nature_sylvan',
        canonicalSpellSchool: 'nature',
        vfxVariant: isGrease ? 'grease_slick' : 'sylvan_conjure',
        vfxCue: isGrease ? 'grease_slick_conjure' : 'sylvan_thorn_surge',
        godotActorKind: isGrease ? 'spell_zone' : 'spell_nova',
        audioCue: isGrease ? 'spell_grease_splash' : 'spell_nature_cast',
        isFakeMeleeFallback: false,
      });
    }
    // 4. Fire / Cinder
    if (
      actionId.includes('fire') ||
      actionId.includes('burn') ||
      actionId.includes('scorch') ||
      actionId.includes('cinder') ||
      spellSchool.includes('fire') ||
      damageType.includes('fire')
    ) {
      return Object.freeze({
        actionCategory: 'spell',
        animPose: 'cast_evocation_hurl',
        vfxSchoolId: 'fire_cinder',
        vfxSubSchoolId: 'fire_cinder',
        canonicalSpellSchool: 'fire',
        vfxVariant: 'spell_fire',
        vfxCue: 'cinder_fire_burst',
        godotActorKind: 'spell_orb',
        audioCue: 'spell_fire_cast',
        isFakeMeleeFallback: false,
      });
    }
    // 5. Frost / Glacier
    if (
      actionId.includes('frost') ||
      actionId.includes('ice') ||
      actionId.includes('cold') ||
      actionId.includes('glacial') ||
      spellSchool.includes('frost') ||
      spellSchool.includes('ice') ||
      damageType.includes('cold') ||
      damageType.includes('frost')
    ) {
      return Object.freeze({
        actionCategory: 'spell',
        animPose: 'cast_frost_channel',
        vfxSchoolId: 'frost_glacier',
        vfxSubSchoolId: 'frost_glacier',
        canonicalSpellSchool: 'frost',
        vfxVariant: 'spell_frost',
        vfxCue: 'glacier_shard_burst',
        godotActorKind: 'spell_cone',
        audioCue: 'spell_frost_cast',
        isFakeMeleeFallback: false,
      });
    }
    // 6. Lightning / Storm
    if (
      actionId.includes('lightning') ||
      actionId.includes('thunder') ||
      actionId.includes('shock') ||
      actionId.includes('storm') ||
      spellSchool.includes('storm') ||
      spellSchool.includes('lightning') ||
      damageType.includes('lightning') ||
      damageType.includes('thunder')
    ) {
      return Object.freeze({
        actionCategory: 'spell',
        animPose: 'cast_storm_arc',
        vfxSchoolId: 'storm_lightning',
        vfxSubSchoolId: 'storm_lightning',
        canonicalSpellSchool: 'lightning',
        vfxVariant: 'spell_storm',
        vfxCue: 'storm_arc_strike',
        godotActorKind: 'spell_lightning_chain',
        audioCue: 'spell_lightning_cast',
        isFakeMeleeFallback: false,
      });
    }
    // 7. Shadow / Necrotic
    if (
      actionId.includes('dark') ||
      actionId.includes('shadow') ||
      actionId.includes('blight') ||
      actionId.includes('necrotic') ||
      actionId.includes('hex') ||
      actionId.includes('chill') ||
      spellSchool.includes('necromancy') ||
      spellSchool.includes('necrotic') ||
      spellSchool.includes('shadow') ||
      damageType.includes('necrotic')
    ) {
      return Object.freeze({
        actionCategory: 'spell',
        animPose: 'cast_shadow_domain',
        vfxSchoolId: 'shadow_necrotic',
        vfxSubSchoolId: 'shadow_necrotic',
        canonicalSpellSchool: 'shadow',
        vfxVariant: 'spell_shadow',
        vfxCue: 'umbral_miasma_pulse',
        godotActorKind: 'spell_nova',
        audioCue: 'spell_shadow_cast',
        isFakeMeleeFallback: false,
      });
    }
    // 8. Holy / Radiant / Healing Prayer
    if (
      actionId.includes('heal') ||
      actionId.includes('cure') ||
      actionId.includes('radiant') ||
      actionId.includes('holy') ||
      actionId.includes('guiding') ||
      actionId.includes('sacred') ||
      actionId.includes('bless') ||
      spellSchool.includes('radiant') ||
      spellSchool.includes('holy') ||
      spellSchool.includes('divine') ||
      spellSchool.includes('heal') ||
      damageType.includes('radiant')
    ) {
      return Object.freeze({
        actionCategory: 'spell',
        animPose: 'cast_divine_prayer',
        vfxSchoolId: 'radiant_holy',
        vfxSubSchoolId: 'radiant_holy',
        canonicalSpellSchool: 'holy',
        vfxVariant: 'spell_radiant',
        vfxCue: 'radiant_grace_pillar',
        godotActorKind: 'spell_pillar',
        audioCue: 'spell_radiant_cast',
        isFakeMeleeFallback: false,
      });
    }
    // 9. Arcane / Force (also covers magic_wand / magic_staff / magic_hands default)
    const wandOrHands = combatSetId === 'magic_wand' ? 'spell_beam' : 'spell_orb';
    return Object.freeze({
      actionCategory: 'spell',
      animPose: combatSetId === 'magic_wand' ? 'cast_wand_flick' : 'cast_arcane_weave',
      vfxSchoolId: 'arcane_astral',
      vfxSubSchoolId: 'arcane_astral',
      canonicalSpellSchool: 'arcane',
      vfxVariant: 'spell_arcane',
      vfxCue: 'astral_sigil_bolt',
      godotActorKind: wandOrHands,
      audioCue: 'spell_arcane_cast',
      isFakeMeleeFallback: false,
    });
  }

  // Direct physical combat_set resolution across all 14 canonical combat sets
  if (combatSetId && COMBAT_SET_PRESENTATION_PROFILES[combatSetId]) {
    const cs = COMBAT_SET_PRESENTATION_PROFILES[combatSetId];
    const isCrossbowAction =
      weaponFamily.includes('crossbow') ||
      weaponFamily.includes('arbalest') ||
      actionId.includes('crossbow') ||
      actionId.includes('bolt');
    if (combatSetId === 'bow_ranged' && isCrossbowAction) {
      return Object.freeze({
        actionCategory: 'ranged_attack',
        combatSetId,
        animPose: 'shoot_crossbow_snap',
        vfxSchoolId: 'martial_steel',
        vfxSubSchoolId: 'martial_steel',
        canonicalSpellSchool: null,
        vfxVariant: 'ranged_arrow',
        vfxCue: 'crossbow_bolt_streak',
        godotActorKind: 'bolt_streak',
        audioCue: 'crossbow_snap',
        isFakeMeleeFallback: false,
      });
    }
    if (combatSetId === 'sword_shield' && (actionId.includes('bash') || actionId.includes('parry'))) {
      const isParry = actionId.includes('parry');
      return Object.freeze({
        actionCategory: 'melee_attack',
        combatSetId,
        animPose: isParry ? 'shield_parry_deflect' : 'shield_bash_slam',
        vfxSchoolId: 'martial_steel',
        vfxSubSchoolId: 'martial_steel',
        canonicalSpellSchool: null,
        vfxVariant: 'blunt_slam',
        vfxCue: isParry ? 'parry_hex_dome' : 'shield_bash_shockwave',
        godotActorKind: isParry ? 'parry_dome' : 'shield_bash',
        audioCue: isParry ? 'parry_ring' : 'shield_block',
        isFakeMeleeFallback: false,
      });
    }
    return Object.freeze({
      actionCategory: cs.actionCategory,
      combatSetId: cs.combatSetId,
      animPose: cs.animPose,
      vfxSchoolId: cs.vfxSchoolId,
      vfxSubSchoolId: cs.vfxSchoolId,
      canonicalSpellSchool: null,
      vfxVariant: cs.vfxVariant,
      vfxCue: cs.vfxCue,
      godotActorKind: cs.godotActorKind,
      audioCue: cs.audioCue,
      isFakeMeleeFallback: false,
    });
  }

  const isRanged =
    rawCat === 'ranged_attack' ||
    rawCat === 'ranged' ||
    RANGED_WEAPON_FAMILIES.has(weaponFamily) ||
    actionId.includes('bow') ||
    actionId.includes('arrow') ||
    actionId.includes('bolt') ||
    actionId.includes('arbalest') ||
    actionId.includes('shoot') ||
    actionId.includes('throw');

  if (isRanged) {
    const isCrossbow =
      weaponFamily.includes('crossbow') ||
      weaponFamily.includes('arbalest') ||
      actionId.includes('crossbow') ||
      actionId.includes('bolt');
    const isThrown =
      weaponFamily.includes('throw') ||
      weaponFamily === 'sling' ||
      actionId.includes('throw') ||
      actionId.includes('javelin');

    if (isThrown) {
      return Object.freeze({
        actionCategory: 'ranged_attack',
        animPose: 'throw_overhand_release',
        vfxSchoolId: 'martial_steel',
        vfxSubSchoolId: 'martial_steel',
        canonicalSpellSchool: null,
        vfxVariant: 'ranged_arrow',
        vfxCue: 'thrown_projectile_streak',
        godotActorKind: 'bow_trail',
        audioCue: 'thrown_weapon_whoosh',
        isFakeMeleeFallback: false,
      });
    }
    return Object.freeze({
      actionCategory: 'ranged_attack',
      animPose: isCrossbow ? 'shoot_crossbow_snap' : 'shoot_bow_release',
      vfxSchoolId: 'martial_steel',
      vfxSubSchoolId: 'martial_steel',
      canonicalSpellSchool: null,
      vfxVariant: 'ranged_arrow',
      vfxCue: isCrossbow ? 'crossbow_bolt_streak' : 'bow_arrow_streak',
      godotActorKind: isCrossbow ? 'bolt_streak' : 'bow_trail',
      audioCue: isCrossbow ? 'crossbow_snap' : 'bow_string_release',
      isFakeMeleeFallback: false,
    });
  }

  // Melee Weapon Families
  if (HEAVY_MELEE_FAMILIES.has(weaponFamily) || rawCat === 'heavy_attack') {
    return Object.freeze({
      actionCategory: 'melee_attack',
      animPose: 'heavy_overhead_cleave',
      vfxSchoolId: 'martial_steel',
      vfxSubSchoolId: 'martial_steel',
      canonicalSpellSchool: null,
      vfxVariant: 'heavy_cleave',
      vfxCue: 'heavy_cleave_arc',
      godotActorKind: 'heavy_cleave',
      audioCue: 'heavy_blade_impact',
      isFakeMeleeFallback: false,
    });
  }
  if (BLUNT_MELEE_FAMILIES.has(weaponFamily) || damageType === 'bludgeoning') {
    return Object.freeze({
      actionCategory: 'melee_attack',
      animPose: 'blunt_crush_swing',
      vfxSchoolId: 'martial_steel',
      vfxSubSchoolId: 'martial_steel',
      canonicalSpellSchool: null,
      vfxVariant: 'blunt_slam',
      vfxCue: 'blunt_shock_ring',
      godotActorKind: 'overhead_slam',
      audioCue: 'blunt_mace_crush',
      isFakeMeleeFallback: false,
    });
  }
  if (PIERCING_MELEE_FAMILIES.has(weaponFamily) || damageType === 'piercing') {
    const isDualDagger = weaponFamily.includes('dagger') && (actionId.includes('dual') || actionId.includes('flurry'));
    return Object.freeze({
      actionCategory: 'melee_attack',
      animPose: isDualDagger ? 'dual_flurry_cross' : 'piercing_lunge_thrust',
      vfxSchoolId: 'martial_steel',
      vfxSubSchoolId: 'martial_steel',
      canonicalSpellSchool: null,
      vfxVariant: 'piercing_thrust',
      vfxCue: isDualDagger ? 'dual_flurry_x_arc' : 'piercing_thrust_streak',
      godotActorKind: isDualDagger ? 'dual_flurry_x' : 'thrust_lance',
      audioCue: isDualDagger ? 'dagger_slash' : 'blade_thrust',
      isFakeMeleeFallback: false,
    });
  }

  return Object.freeze({
    actionCategory: 'melee_attack',
    animPose: 'melee_slash',
    vfxSchoolId: 'martial_steel',
    vfxSubSchoolId: 'martial_steel',
    canonicalSpellSchool: null,
    vfxVariant: 'blade_slash',
    vfxCue: 'steel_slash_arc',
    godotActorKind: 'slash_arc',
    audioCue: 'sword_slash',
    isFakeMeleeFallback: false,
  });
}

export function resolveMissPresentation(reasonCode) {
  const key = normalizeToken(reasonCode);
  if (key === 'dodge' || key === 'evaded' || key === 'dex_evade') {
    return MISS_REASON_PROFILES.dodge;
  }
  if (key === 'cover' || key === 'cover_blocked' || key === 'half_cover' || key === 'three_quarters_cover') {
    return MISS_REASON_PROFILES.cover_blocked;
  }
  if (key === 'shield' || key === 'shield_blocked' || key === 'parried' || key === 'shield_reaction') {
    return MISS_REASON_PROFILES.shield_blocked;
  }
  if (key === 'save' || key === 'save_succeeded' || key === 'resisted') {
    return MISS_REASON_PROFILES.save_succeeded;
  }
  if (key === 'immune' || key === 'immunity' || key === 'invulnerable') {
    return MISS_REASON_PROFILES.immune;
  }
  return MISS_REASON_PROFILES.miss;
}

/**
 * Checks whether a normalized screen-space point `{ x: 0..1, y: 0..1 }` lies inside
 * the tactical viewport safe zone (where L0 actions must NEVER move the camera).
 */
export function isPointInSafeViewportZone(screenPoint, safeRect = DEFAULT_SAFE_VIEWPORT_RECT) {
  if (!screenPoint || typeof screenPoint !== 'object') return false;
  const sx = Number(screenPoint.x);
  const sy = Number(screenPoint.y);
  if (!Number.isFinite(sx) || !Number.isFinite(sy)) return false;
  return (
    sx >= safeRect.minX &&
    sx <= safeRect.maxX &&
    sy >= safeRect.minY &&
    sy <= safeRect.maxY
  );
}

/**
 * Non-blocking local hitstop controller: freezes ONLY registered actor/VFX animation timers
 * for `hitstopMs` while leaving main render loop, player input, and network packets at 1.0x.
 */
export class LocalHitstopTimeline {
  constructor() {
    /** @type {Map<string, number>} entityId -> remainingFreezeMs */
    this._frozenEntitiesMs = new Map();
  }

  triggerLocalHitstop(entityIds = [], durationMs = 40) {
    const cleanMs = clamp(durationMs, 0, 220);
    if (cleanMs <= 0) return;
    for (const id of entityIds) {
      if (!id) continue;
      const key = String(id);
      const prev = this._frozenEntitiesMs.get(key) || 0;
      this._frozenEntitiesMs.set(key, Math.max(prev, cleanMs));
    }
  }

  /**
   * Advances real frame delta `rawDtSec` without ever pausing the global loop:
   * returns `effectiveEntityDtSec` (0 while locally frozen, remainder once unfrozen).
   */
  stepEntity(entityId, rawDtSec) {
    const dtMs = Math.max(0, (Number(rawDtSec) || 0) * 1000);
    const key = String(entityId || '');
    const remMs = this._frozenEntitiesMs.get(key) || 0;
    if (remMs <= 0) return Number(rawDtSec) || 0;

    if (dtMs < remMs) {
      this._frozenEntitiesMs.set(key, remMs - dtMs);
      return 0;
    }
    this._frozenEntitiesMs.delete(key);
    return (dtMs - remMs) / 1000;
  }

  isEntityInHitstop(entityId) {
    return (this._frozenEntitiesMs.get(String(entityId || '')) || 0) > 0;
  }

  clear() {
    this._frozenEntitiesMs.clear();
  }
}

/**
 * Builds floating combat damage / status popups respecting Section 7.6.4 priority rules:
 * - Actual damage is primary number
 * - Short tags only for critical, immune, guard_break
 * - Coalesces periodic/sustained damage of same (targetId, damageType) into a single popup
 * - Multi-target attacks show detailed breakdown only on `primaryTargetId`
 */
export function coalesceDamagePopups(damageEntries = [], options = {}) {
  const primaryTargetId = options.primaryTargetId ? String(options.primaryTargetId) : null;
  const periodicBuckets = new Map();
  const directPopups = [];

  for (const entry of damageEntries) {
    if (!entry || typeof entry !== 'object') continue;
    const targetId = String(entry.targetId || '');
    const damageType = normalizeToken(entry.damageType || 'physical');
    const amount = Math.max(0, Math.round(Number(entry.amount ?? entry.appliedTotal ?? 0)));
    const isPeriodic = Boolean(entry.isPeriodic || entry.isDot || entry.sourceKind === 'surface_tick');

    const shortTags = [];
    if (entry.immune) {
      shortTags.push(resolveTerm('immune') !== 'immune' ? resolveTerm('immune') : '免疫');
    }
    if (entry.critical) {
      shortTags.push('暴击');
    }
    if (entry.guardBreak) {
      shortTags.push('破防');
    }

    if (isPeriodic) {
      const bucketKey = `${targetId}::${damageType}`;
      const existing = periodicBuckets.get(bucketKey);
      if (existing) {
        existing.amount += amount;
        existing.mergedTicks += 1;
        for (const tg of shortTags) {
          if (!existing.shortTags.includes(tg)) existing.shortTags.push(tg);
        }
      } else {
        periodicBuckets.set(bucketKey, {
          targetId,
          damageType,
          amount,
          isPeriodic: true,
          mergedTicks: 1,
          shortTags,
          showDetailedFormula: false,
          priority: 2,
        });
      }
    } else {
      const isPrimaryFocus = primaryTargetId ? targetId === primaryTargetId : directPopups.length === 0;
      directPopups.push(
        Object.freeze({
          targetId,
          damageType,
          amount,
          isPeriodic: false,
          mergedTicks: 1,
          shortTags: Object.freeze(shortTags),
          showDetailedFormula: Boolean(isPrimaryFocus && options.multiTarget !== false),
          formulaText: isPrimaryFocus ? (entry.formula || null) : null,
          priority: entry.critical || entry.guardBreak ? 0 : 1,
        })
      );
    }
  }

  for (const bucket of periodicBuckets.values()) {
    directPopups.push(
      Object.freeze({
        ...bucket,
        shortTags: Object.freeze(bucket.shortTags),
      })
    );
  }

  directPopups.sort((a, b) => a.priority - b.priority);
  return Object.freeze(directPopups);
}

/**
 * Authoritative `CombatEvent -> PresentationPlan` Director.
 * Pure presentation consumer: can skip, speed up, or replay visuals without ever mutating
 * HP, resources, dice, or turn order, while locking `eventId` against duplicate elemental chains.
 */
export class CombatPresentationDirector {
  constructor(options = {}) {
    this._preferences = {
      disableCameraShake: Boolean(options.preferences?.disableCameraShake),
      disableCinematicCamera: Boolean(options.preferences?.disableCinematicCamera),
      fastEnemyTurns: Boolean(options.preferences?.fastEnemyTurns),
      presentationSpeedMode: PRESENTATION_SPEED_MODES[options.preferences?.presentationSpeedMode]
        ? options.preferences.presentationSpeedMode
        : 'standard',
      detailedDiceMode: Boolean(options.preferences?.detailedDiceMode),
    };

    this._safeViewportRect = options.safeViewportRect || DEFAULT_SAFE_VIEWPORT_RECT;
    this._projectWorldToViewportFn =
      typeof options.projectWorldToViewport === 'function' ? options.projectWorldToViewport : null;
    this._maxCinematicCutsPerRound = Number.isInteger(options.maxCinematicCutsPerRound)
      ? Math.max(0, options.maxCinematicCutsPerRound)
      : 1;

    this.localHitstop = new LocalHitstopTimeline();

    /** @type {Set<string>} eventId deduplication ledger */
    this._processedEventIds = new Set();
    /** @type {Set<string>} elemental chain single-settlement eventId lock */
    this._settledElementalChainEventIds = new Set();
    /** @type {Set<string>} `${encounterId}::${signatureKey}` first-play boss signature tracker */
    this._seenBossSignatures = new Set();

    this._currentRoundKey = 'round_1';
    this._cinematicCutsUsedThisRound = 0;
    this._playerCameraOverrideActive = false;
    this._activeCameraCue = null;
  }

  getPreferences() {
    return Object.freeze({ ...this._preferences });
  }

  updatePreferences(patch = {}) {
    if (!patch || typeof patch !== 'object') return this.getPreferences();
    if ('disableCameraShake' in patch) {
      this._preferences.disableCameraShake = Boolean(patch.disableCameraShake);
    }
    if ('disableCinematicCamera' in patch) {
      this._preferences.disableCinematicCamera = Boolean(patch.disableCinematicCamera);
    }
    if ('fastEnemyTurns' in patch) {
      this._preferences.fastEnemyTurns = Boolean(patch.fastEnemyTurns);
    }
    if ('detailedDiceMode' in patch) {
      this._preferences.detailedDiceMode = Boolean(patch.detailedDiceMode);
    }
    if (patch.presentationSpeedMode && PRESENTATION_SPEED_MODES[patch.presentationSpeedMode]) {
      this._preferences.presentationSpeedMode = patch.presentationSpeedMode;
    }
    return this.getPreferences();
  }

  /**
   * Called whenever the player rotates or pans the camera manually.
   * Immediately cancels any active non-story L1/L2 framing and yields camera authority!
   */
  notifyPlayerCameraInput() {
    this._playerCameraOverrideActive = true;
    if (this._activeCameraCue && !this._activeCameraCue.isMandatoryStoryCutscene) {
      this._activeCameraCue = null;
    }
    return Object.freeze({
      cameraYieldedToPlayer: true,
      activeCameraCue: this._activeCameraCue,
    });
  }

  clearPlayerCameraOverride() {
    this._playerCameraOverrideActive = false;
  }

  startNewRound(roundNumberOrId) {
    this._currentRoundKey = `round_${String(roundNumberOrId ?? '')}`;
    this._cinematicCutsUsedThisRound = 0;
  }

  resetEncounter(encounterId = '') {
    this._cinematicCutsUsedThisRound = 0;
    this._playerCameraOverrideActive = false;
    this._activeCameraCue = null;
    this.localHitstop.clear();
    if (encounterId) {
      const prefix = `${encounterId}::`;
      for (const k of Array.from(this._seenBossSignatures)) {
        if (k.startsWith(prefix)) this._seenBossSignatures.delete(k);
      }
    } else {
      this._seenBossSignatures.clear();
    }
  }

  /**
   * Elemental Chain Single-Event Idempotency Lock (Section 7.6.1 & 7.7.2):
   * Prevents `executeAction()` + external elemental chain handler from settling the same
   * `eventId` twice, and enforces `MAX_ELEMENTAL_CHAIN_DEPTH = 3`.
   */
  tryAcquireElementalChainLock(eventId, chainDepth = 1) {
    const cleanId = String(eventId || '').trim();
    if (!cleanId) {
      return Object.freeze({ acquired: false, reason: 'MISSING_EVENT_ID' });
    }
    if (Number(chainDepth) > MAX_ELEMENTAL_CHAIN_DEPTH) {
      return Object.freeze({
        acquired: false,
        reason: 'MAX_CHAIN_DEPTH_EXCEEDED',
        maxDepth: MAX_ELEMENTAL_CHAIN_DEPTH,
      });
    }
    if (this._settledElementalChainEventIds.has(cleanId)) {
      return Object.freeze({
        acquired: false,
        reason: 'DUPLICATE_EVENT_ID',
        eventId: cleanId,
      });
    }
    this._settledElementalChainEventIds.add(cleanId);
    if (this._settledElementalChainEventIds.size > 4096) {
      const oldest = this._settledElementalChainEventIds.values().next().value;
      this._settledElementalChainEventIds.delete(oldest);
    }
    return Object.freeze({
      acquired: true,
      eventId: cleanId,
      chainDepth: Number(chainDepth) || 1,
    });
  }

  hasSettledElementalChain(eventId) {
    return this._settledElementalChainEventIds.has(String(eventId || '').trim());
  }

  hasProcessedEvent(eventId) {
    return this._processedEventIds.has(String(eventId || '').trim());
  }

  _resolveSpeedMultiplier(isEnemyActor) {
    const modeKey =
      isEnemyActor && this._preferences.fastEnemyTurns
        ? 'fast'
        : this._preferences.presentationSpeedMode;
    const preset = PRESENTATION_SPEED_MODES[modeKey] || PRESENTATION_SPEED_MODES.standard;
    return isEnemyActor ? preset.enemyMultiplier : preset.allyMultiplier;
  }

  _selectStrikeTimeline(event, signature) {
    const encounterId = String(event.encounterId || 'default_encounter');
    const res = event.result || {};
    const pres = event.presentation || {};
    const isEnemy = Boolean(res.isEnemy || pres.isEnemy || event.actorFaction === 'hostile');
    const speedMult = this._resolveSpeedMultiplier(isEnemy);

    if (pres.isBossSignature || res.isBossSignature) {
      const sigKey = `${encounterId}::${event.sourceId || 'boss'}:${event.actionId || 'sig'}`;
      const alreadySeen = this._seenBossSignatures.has(sigKey);
      this._seenBossSignatures.add(sigKey);
      const base = STRIKE_TIMELINE_PROFILES.boss_signature;
      const windup = alreadySeen ? base.abridgedWindupMs : base.windupMs;
      const hitstop = alreadySeen ? base.abridgedHitstopMs : base.hitstopMs;
      const total = alreadySeen ? base.abridgedTotalDurationMs : base.totalDurationMs;
      return Object.freeze({
        profileId: 'boss_signature',
        abridged: alreadySeen,
        preActionDeadWaitMs: 0,
        windupMs: Math.round(windup / speedMult),
        hitstopMs: Math.round(hitstop / Math.sqrt(speedMult)),
        totalDurationMs: Math.round(total / speedMult),
        shakeAmplitudeM: this._preferences.disableCameraShake
          ? 0
          : alreadySeen
            ? base.shakeAmplitudeM * 0.45
            : base.shakeAmplitudeM,
        speedMultiplier: speedMult,
        hitstopScope: 'local_actor_and_vfx_only',
        blocksMainLoop: false,
        blocksInput: false,
        blocksNetwork: false,
      });
    }

    let profile = STRIKE_TIMELINE_PROFILES.normal_melee;
    if (signature.actionCategory === 'movement') {
      profile = STRIKE_TIMELINE_PROFILES.movement_only;
    } else if (res.guardBreak || pres.guardBreak) {
      profile = STRIKE_TIMELINE_PROFILES.guard_break;
    } else if (res.critical || pres.critical) {
      profile = STRIKE_TIMELINE_PROFILES.critical_hit;
    } else if (signature.actionCategory === 'spell') {
      profile = STRIKE_TIMELINE_PROFILES.spell_cast;
    } else if (signature.actionCategory === 'ranged_attack') {
      profile = STRIKE_TIMELINE_PROFILES.ranged_attack;
    } else if (signature.vfxVariant === 'heavy_cleave' || pres.strikeProfile === 'heavy_attack') {
      profile = STRIKE_TIMELINE_PROFILES.heavy_attack;
    }

    return Object.freeze({
      profileId: profile.profileId,
      abridged: false,
      preActionDeadWaitMs: 0,
      windupMs: Math.round(profile.windupMs / speedMult),
      hitstopMs: Math.round(profile.hitstopMs / Math.sqrt(speedMult)),
      totalDurationMs: Math.round(profile.totalDurationMs / speedMult),
      shakeAmplitudeM: this._preferences.disableCameraShake ? 0 : profile.shakeAmplitudeM,
      speedMultiplier: speedMult,
      hitstopScope: 'local_actor_and_vfx_only',
      blocksMainLoop: false,
      blocksInput: false,
      blocksNetwork: false,
    });
  }

  _planCameraDirective(event, timeline) {
    const res = event.result || {};
    const pres = event.presentation || {};
    const isStoryCutscene = Boolean(pres.isMandatoryStoryCutscene);

    let requestedLevel = CAMERA_LEVELS.L0;
    if (pres.isBossPhaseTransition || isStoryCutscene) {
      requestedLevel = CAMERA_LEVELS.L2;
    } else if (
      res.critical ||
      res.guardBreak ||
      pres.isFirstMajorElementalChain ||
      timeline.profileId === 'boss_signature' && !timeline.abridged
    ) {
      requestedLevel = CAMERA_LEVELS.L1;
    }

    // Player override or disableCinematicCamera downgrades non-mandatory L1/L2 to L0
    if (
      (this._preferences.disableCinematicCamera || this._playerCameraOverrideActive) &&
      !isStoryCutscene
    ) {
      requestedLevel = CAMERA_LEVELS.L0;
    }

    // Enforce per-round L2 cinematic cut budget
    if (requestedLevel === CAMERA_LEVELS.L2 && !isStoryCutscene) {
      if (this._cinematicCutsUsedThisRound >= this._maxCinematicCutsPerRound) {
        requestedLevel = CAMERA_LEVELS.L0;
      } else {
        this._cinematicCutsUsedThisRound += 1;
      }
    }

    // Screen safe-zone check for L0
    const screenPt =
      pres.actorViewportPoint ||
      (this._projectWorldToViewportFn && pres.origin
        ? this._projectWorldToViewportFn(pres.origin)
        : null);
    const inSafeZone =
      pres.inSafeViewportZone === true ||
      (screenPt ? isPointInSafeViewportZone(screenPt, this._safeViewportRect) : pres.inSafeViewportZone !== false);

    if (requestedLevel === CAMERA_LEVELS.L0) {
      return Object.freeze({
        level: CAMERA_LEVELS.L0,
        inSafeZone,
        moveCamera: !inSafeZone && !this._playerCameraOverrideActive,
        panMode: !inSafeZone && !this._playerCameraOverrideActive ? 'gentle_keep_framing' : 'hold_still',
        changeYaw: false,
        zoomOutForEnemy: false,
        durationMs: 0,
        shakeAmplitudeM: timeline.shakeAmplitudeM,
      });
    }

    if (requestedLevel === CAMERA_LEVELS.L1) {
      const cue = Object.freeze({
        level: CAMERA_LEVELS.L1,
        inSafeZone,
        moveCamera: true,
        panMode: 'subtle_push_in',
        changeYaw: false,
        zoomOutForEnemy: false,
        durationMs: Math.min(950, timeline.totalDurationMs),
        shakeAmplitudeM: timeline.shakeAmplitudeM,
        isMandatoryStoryCutscene: false,
      });
      this._activeCameraCue = cue;
      return cue;
    }

    const l2Cue = Object.freeze({
      level: CAMERA_LEVELS.L2,
      inSafeZone,
      moveCamera: true,
      panMode: 'cinematic_brief',
      changeYaw: Boolean(isStoryCutscene),
      zoomOutForEnemy: false,
      durationMs: Math.min(1200, Math.max(800, timeline.totalDurationMs)),
      shakeAmplitudeM: timeline.shakeAmplitudeM,
      isMandatoryStoryCutscene: isStoryCutscene,
    });
    this._activeCameraCue = l2Cue;
    return l2Cue;
  }

  /**
   * Translates a single structured `CombatEvent` into an executable, side-effect-free
   * `PresentationPlan` (animation, VFX, audio, camera, local hitstop, floating popups).
   */
  planEvent(event, options = {}) {
    if (!event || typeof event !== 'object') {
      throw new TypeError('CombatPresentationDirector.planEvent requires a CombatEvent object');
    }
    const eventId = String(event.eventId || '').trim();
    if (!eventId) {
      throw new TypeError('CombatEvent requires a non-empty eventId');
    }
    if (!VALID_COMBAT_EVENT_TYPE_SET.has(event.type)) {
      throw new RangeError(`Unsupported CombatEvent type "${String(event.type)}"`);
    }

    const isDuplicate = this._processedEventIds.has(eventId);
    if (isDuplicate && options.allowVisualReplay !== true) {
      return Object.freeze({
        eventId,
        type: event.type,
        duplicateSkipped: true,
        elementalChainAllowed: false,
        preActionDeadWaitMs: 0,
        totalDurationMs: 0,
        animationCue: null,
        vfxCue: null,
        audioCue: null,
        cameraDirective: null,
        popups: Object.freeze([]),
      });
    }

    this._processedEventIds.add(eventId);
    if (this._processedEventIds.size > 4096) {
      const oldest = this._processedEventIds.values().next().value;
      this._processedEventIds.delete(oldest);
    }

    const res = event.result || {};
    const pres = event.presentation || {};

    // Surface / elemental chain events enforce single-settlement lock
    let elementalChainAllowed = true;
    if (event.type === COMBAT_EVENT_TYPES.SURFACE_CHANGED || pres.isElementalChain) {
      const lock = this.tryAcquireElementalChainLock(
        pres.chainSourceEventId || eventId,
        pres.chainDepth ?? 1
      );
      elementalChainAllowed = lock.acquired;
    }

    const signature = resolveActionPresentationSignature({
      actionId: event.actionId || res.actionId,
      actionCategory:
        event.type === COMBAT_EVENT_TYPES.MOVEMENT_RESOLVED
          ? 'movement'
          : (pres.actionCategory || res.actionCategory),
      weaponFamily: pres.weaponFamily || res.weaponFamily,
      combatSetId: pres.combatSetId || pres.combatSet || res.combatSetId || res.combatSet,
      spellSchool: pres.spellSchool || res.spellSchool || pres.element || res.element,
      damageType: pres.damageType || res.damageType || res.damageRolls?.[0]?.damageType,
      isMoveOnly: event.type === COMBAT_EVENT_TYPES.MOVEMENT_RESOLVED,
    });

    const timeline = this._selectStrikeTimeline(event, signature);
    const cameraDirective = this._planCameraDirective(event, timeline);

    // Miss / mitigation resolution
    let missProfile = null;
    if (
      event.type === COMBAT_EVENT_TYPES.MISS_RESOLVED ||
      (event.type === COMBAT_EVENT_TYPES.ATTACK_ROLLED && res.hit === false)
    ) {
      missProfile = resolveMissPresentation(
        res.missReason || pres.missReason || (res.immune ? 'immune' : 'miss')
      );
    }

    // Trigger local-only hitstop on confirmed hits without blocking global loop
    if (
      (event.type === COMBAT_EVENT_TYPES.HIT_CONFIRMED ||
        (event.type === COMBAT_EVENT_TYPES.DAMAGE_APPLIED && !res.isPeriodic)) &&
      timeline.hitstopMs > 0
    ) {
      this.localHitstop.triggerLocalHitstop(
        [event.sourceId, event.targetId].filter(Boolean),
        timeline.hitstopMs
      );
    }

    // Build floating damage / mitigation popups
    let popups = Object.freeze([]);
    if (event.type === COMBAT_EVENT_TYPES.DAMAGE_APPLIED || Array.isArray(res.damageEntries)) {
      const rawEntries = Array.isArray(res.damageEntries)
        ? res.damageEntries
        : [
            {
              targetId: event.targetId,
              damageType: signature.vfxSchoolId || res.damageType || 'physical',
              amount: res.totalDamage ?? res.amount ?? 0,
              critical: Boolean(res.critical),
              guardBreak: Boolean(res.guardBreak),
              immune: Boolean(res.immune),
              isPeriodic: Boolean(res.isPeriodic),
              formula: res.formula,
            },
          ];
      popups = coalesceDamagePopups(rawEntries, {
        primaryTargetId: event.targetId || res.primaryTargetId,
      });
    } else if (missProfile) {
      popups = Object.freeze([
        Object.freeze({
          targetId: event.targetId || '',
          damageType: 'mitigated',
          amount: 0,
          isPeriodic: false,
          mergedTicks: 1,
          shortTags: Object.freeze([missProfile.popupTagZh]),
          showDetailedFormula: false,
          priority: 1,
        }),
      ]);
    }

    const showFullD20Animation = Boolean(
      pres.isMajorStoryCheck ||
      pres.isCriticalSavingThrow ||
      (this._preferences.detailedDiceMode && event.type === COMBAT_EVENT_TYPES.ATTACK_ROLLED)
    );

    // Adjudicated movement trajectory (never overshoots rule-confirmed position)
    const confirmedMovePath =
      event.type === COMBAT_EVENT_TYPES.MOVEMENT_RESOLVED
        ? Object.freeze(
            Array.isArray(pres.animatedPath)
              ? [...pres.animatedPath]
              : res.fromPos && res.position
                ? [res.fromPos, res.position]
                : res.position
                  ? [res.position]
                  : []
          )
        : null;

    const parallelEligible = Boolean(
      event.type === COMBAT_EVENT_TYPES.MOVEMENT_RESOLVED &&
      !res.opportunityCount &&
      !res.interruptedByDowned &&
      !pres.triggersSurfaceChange
    );

    const vfxCue = Object.freeze({
      cueId: `cue_${eventId}`,
      eventType: event.type,
      actionCategory: signature.actionCategory,
      combatSetId: signature.combatSetId || pres.combatSetId || null,
      vfxCue: missProfile ? missProfile.vfxCue : signature.vfxCue,
      vfxSchoolId: missProfile ? null : signature.vfxSchoolId,
      vfxSubSchoolId: missProfile ? null : (signature.vfxSubSchoolId || signature.vfxSchoolId || null),
      canonicalSpellSchool: missProfile ? null : (signature.canonicalSpellSchool || null),
      godotActorKind: missProfile ? null : (signature.godotActorKind || null),
      vfxVariant: signature.vfxVariant,
      hostileSkillId: pres.hostileSkillId || null,
      utilityItemId: pres.utilityItemId || null,
      origin: pres.origin || res.fromPos || null,
      target: pres.target || res.targetPoint || res.position || null,
      durationSec: Number((timeline.totalDurationMs / 1000).toFixed(3)),
    });

    const animationCue = Object.freeze({
      actorId: event.sourceId,
      targetId: event.targetId || null,
      actorPose:
        event.type === COMBAT_EVENT_TYPES.TURN_ENDED
          ? 'idle_combat_ready'
          : event.type === COMBAT_EVENT_TYPES.ACTOR_DEFEATED
            ? 'defeated_collapse'
            : signature.animPose,
      defenderReactionPose: missProfile
        ? missProfile.defenderAnim
        : event.type === COMBAT_EVENT_TYPES.HIT_CONFIRMED
          ? 'hit_flinch'
          : null,
      confirmedMovePath,
    });

    const audioCue = Object.freeze({
      cue: missProfile ? missProfile.audioCue : signature.audioCue,
      delayMs: missProfile ? timeline.windupMs : 0,
    });

    return Object.freeze({
      eventId,
      encounterId: event.encounterId || 'default_encounter',
      turnId: event.turnId || '',
      sequence: Number(event.sequence ?? 0),
      type: event.type,
      duplicateSkipped: false,
      isReplay: Boolean(isDuplicate && options.allowVisualReplay === true),
      elementalChainAllowed,
      parallelEligible,
      preActionDeadWaitMs: 0,
      totalDurationMs:
        event.type === COMBAT_EVENT_TYPES.TURN_ENDED ? 0 : timeline.totalDurationMs,
      timeline,
      signature,
      missProfile,
      showFullD20Animation,
      animationCue,
      vfxCue,
      audioCue,
      cameraDirective,
      popups,
      endTurnLabel: t('hud.endTurn'),
    });
  }

  /**
   * Plans an ordered batch of `CombatEvent[]`, overlapping parallel-eligible non-conflicting
   * enemy movements (Section 7.9.1) so 6-8 regular enemies finish smoothly without artificial
   * 480ms-per-enemy dead waits!
   */
  planBatch(events = [], options = {}) {
    if (!Array.isArray(events)) {
      throw new TypeError('CombatPresentationDirector.planBatch expects an array of CombatEvents');
    }
    const sorted = [...events].sort((a, b) => Number(a.sequence ?? 0) - Number(b.sequence ?? 0));
    const plans = [];
    let currentClockMs = 0;
    let activeParallelGroupEndMs = 0;
    const activeParallelActors = new Set();

    for (const evt of sorted) {
      const plan = this.planEvent(evt, options);
      if (plan.duplicateSkipped) {
        plans.push(Object.freeze({ ...plan, startAtMs: currentClockMs, endAtMs: currentClockMs }));
        continue;
      }

      const breaksParallel =
        evt.type === COMBAT_EVENT_TYPES.REACTION_REQUESTED ||
        evt.type === COMBAT_EVENT_TYPES.ACTOR_DEFEATED ||
        evt.type === COMBAT_EVENT_TYPES.SURFACE_CHANGED;

      let startAtMs = currentClockMs;
      if (
        !breaksParallel &&
        plan.parallelEligible &&
        !activeParallelActors.has(evt.sourceId) &&
        plans.length > 0 &&
        plans[plans.length - 1].parallelEligible
      ) {
        // Overlap adjacent independent movements (staggered by only 65ms instead of serializing + 480ms wait!)
        startAtMs = Math.max(0, plans[plans.length - 1].startAtMs + 65);
        activeParallelActors.add(evt.sourceId);
        const endAtMs = startAtMs + plan.totalDurationMs;
        activeParallelGroupEndMs = Math.max(activeParallelGroupEndMs, endAtMs);
        currentClockMs = activeParallelGroupEndMs;
        plans.push(Object.freeze({ ...plan, startAtMs, endAtMs }));
      } else {
        activeParallelActors.clear();
        if (plan.parallelEligible) {
          activeParallelActors.add(evt.sourceId);
        }
        startAtMs = Math.max(currentClockMs, activeParallelGroupEndMs);
        const endAtMs = startAtMs + plan.totalDurationMs;
        currentClockMs = endAtMs;
        activeParallelGroupEndMs = endAtMs;
        plans.push(Object.freeze({ ...plan, startAtMs, endAtMs }));
      }
    }

    return Object.freeze({
      plans: Object.freeze(plans),
      totalScheduleDurationMs: currentClockMs,
      totalArtificialDeadWaitMs: 0,
      forcedCameraCutsCount: plans.filter((p) => p.cameraDirective?.moveCamera).length,
    });
  }

  /**
   * Convenience builder converting a hostile AI turn's resolved movement and/or action
   * into truthful `CombatEvent[]` (zero 480ms dead wait, zero fake `lunge_slash` on spells/bows/moves).
   */
  buildHostileTurnEvents(turnOutcome = {}) {
    const encounterId = String(turnOutcome.encounterId || 'encounter_active');
    const turnId = String(turnOutcome.turnId || `turn_${turnOutcome.actorId || 'enemy'}`);
    const actorId = String(turnOutcome.actorId || 'enemy');
    let seq = Number(turnOutcome.baseSequence ?? 1);
    const out = [];

    if (turnOutcome.moved && (turnOutcome.fromPos || turnOutcome.toPos || turnOutcome.animatedPath)) {
      out.push(
        Object.freeze({
          eventId: `${turnId}_evt_move_${seq}`,
          encounterId,
          turnId,
          sequence: seq++,
          type: COMBAT_EVENT_TYPES.MOVEMENT_RESOLVED,
          sourceId: actorId,
          actorFaction: 'hostile',
          result: {
            ok: true,
            isEnemy: true,
            fromPos: turnOutcome.fromPos || null,
            position: turnOutcome.toPos || null,
            opportunityCount: Number(turnOutcome.opportunityCount || 0),
            interruptedByDowned: Boolean(turnOutcome.interruptedByDowned),
          },
          presentation: {
            isEnemy: true,
            actionCategory: 'movement',
            origin: turnOutcome.fromPos || turnOutcome.toPos || null,
            target: turnOutcome.toPos || null,
            animatedPath: turnOutcome.animatedPath || null,
            inSafeViewportZone: turnOutcome.inSafeViewportZone !== false,
          },
        })
      );
    }

    if (turnOutcome.actionId) {
      const hit = turnOutcome.hit !== false;
      out.push(
        Object.freeze({
          eventId: `${turnId}_evt_act_${seq}`,
          encounterId,
          turnId,
          sequence: seq++,
          type: hit ? COMBAT_EVENT_TYPES.HIT_CONFIRMED : COMBAT_EVENT_TYPES.MISS_RESOLVED,
          sourceId: actorId,
          targetId: turnOutcome.targetId || undefined,
          actionId: turnOutcome.actionId,
          actorFaction: 'hostile',
          result: {
            ok: true,
            isEnemy: true,
            hit,
            critical: Boolean(turnOutcome.critical),
            guardBreak: Boolean(turnOutcome.guardBreak),
            missReason: turnOutcome.missReason || undefined,
            totalDamage: Number(turnOutcome.totalDamage || 0),
            damageType: turnOutcome.damageType || undefined,
          },
          presentation: {
            isEnemy: true,
            actionCategory: turnOutcome.actionCategory,
            weaponFamily: turnOutcome.weaponFamily,
            spellSchool: turnOutcome.spellSchool,
            damageType: turnOutcome.damageType,
            hostileSkillId: turnOutcome.hostileSkillId || null,
            isBossSignature: Boolean(turnOutcome.isBossSignature),
            origin: turnOutcome.toPos || turnOutcome.fromPos || null,
            target: turnOutcome.targetPos || null,
            inSafeViewportZone: turnOutcome.inSafeViewportZone !== false,
          },
        })
      );
    }

    out.push(
      Object.freeze({
        eventId: `${turnId}_evt_end_${seq}`,
        encounterId,
        turnId,
        sequence: seq++,
        type: COMBAT_EVENT_TYPES.TURN_ENDED,
        sourceId: actorId,
        actorFaction: 'hostile',
        result: { ok: true, isEnemy: true },
        presentation: { isEnemy: true, inSafeViewportZone: true },
      })
    );

    return Object.freeze(out);
  }
}

export function createCombatPresentationDirector(options = {}) {
  return new CombatPresentationDirector(options);
}

export default CombatPresentationDirector;
