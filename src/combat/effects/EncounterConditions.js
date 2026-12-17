/**
 * @file src/combat/effects/EncounterConditions.js
 * Canonical combat condition rules, read-only StatusEffects projection,
 * authoritative hit-to-contact world fact derivation, shared projection
 * lifecycle for LiveEncounter and HostRaidEncounter, and DecisionPolicy-backed
 * combat target selection.
 *
 * Guarantees:
 * - Zero mutable module state, zero extra clocks, zero DOM/Three.js/catalog imports.
 * - CombatService remains the sole authority for HP, action budgets, saves and rolls.
 * - Projected rows use `unit: 'permanent'` (`expiresAt: null`) and are never persisted
 *   into WorldSystems status tables; timed combat durations stay owned by EffectTiming.
 * - Rejects malformed pure-data inputs with frozen `{ ok: false, reason }`.
 */

import { subject, subjectKey, worldFact } from '../../domain/world/WorldContext.js';
import { compileStatuses } from '../../domain/world/StatusEffects.js';
import { CONTACT_PRIORITY } from '../../domain/world/ContactRules.js';
import { chooseIntent, toDecisionFrame } from '../../ai/DecisionPolicy.js';
import { decisionSelf } from '../../ai/ActorDisposition.js';
import { compileEffectPlan } from './EffectPlan.js';
import { advanceEffects } from './EffectTiming.js';

const COMBAT_ROUND_MS = 6000;
const MAX_JSON_DEPTH = 16;
const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const VALID_AUTHORITIES = new Set(['solo', 'host', 'guest']);
const CASTER_CLASSES = new Set(['wizard', 'sorcerer', 'warlock', 'bard']);
const HEALER_ROLES = new Set(['HEALER', 'SUPPORT']);
const INCAPACITATING_IDS = new Set([
  'incapacitated',
  'unconscious',
  'paralyzed',
  'petrified',
  'stunned',
  'stagger_break',
  'hypnotized_incapacitated',
  'asleep',
  'frozen',
  'dead',
]);
const CONDITION_RULE_FIELDS = [
  'skillId',
  'effectId',
  'kind',
  'amount',
  'stackPolicy',
  'maxStacks',
  'duration',
];
const CONTACT_CONTEXT_KEYS = new Set([
  'worldId',
  'frame',
  'gameSec',
  'authority',
  'skillId',
  'skill',
  'catalog',
  'action',
  'damageType',
  'element',
  'targetId',
  'targetKey',
  'targetKind',
  'sourceKey',
  'ordinal',
  'immune',
  'targetImmune',
  'durationSec',
  'intensity',
  'deltaC',
  'tempC',
  'wind',
  'axis',
  'spread',
]);
const VEC3_KEYS = new Set(['x', 'y', 'z']);

const hasOwn = (obj, key) => Object.prototype.hasOwnProperty.call(obj, key);
const fail = (reason) => Object.freeze({ ok: false, reason });
const cleanZero = (value) => (value === 0 ? 0 : value);
const isNonEmptyTrimmed = (value) => typeof value === 'string' && value.length > 0 && value.trim() === value;
const isFiniteNumber = (value) => typeof value === 'number' && Number.isFinite(value);
const isNonNegativeFinite = (value) => isFiniteNumber(value) && value >= 0;
const isPositiveSafeInt = (value) => Number.isSafeInteger(value) && value >= 1;
const clamp = (value, lo, hi) => (value < lo ? lo : value > hi ? hi : value);

function compareCodePoint(a, b) {
  if (a === b) return 0;
  let i = 0;
  while (i < a.length && i < b.length) {
    const ca = a.codePointAt(i);
    const cb = b.codePointAt(i);
    if (ca !== cb) return ca < cb ? -1 : 1;
    i += ca > 0xffff ? 2 : 1;
  }
  return a.length < b.length ? -1 : 1;
}

function isPlainRecord(value) {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) return false;
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

function isDensePlainArray(value) {
  if (!Array.isArray(value) || Object.getPrototypeOf(value) !== Array.prototype) return false;
  if (Reflect.ownKeys(value).length !== value.length + 1) return false;
  for (let i = 0; i < value.length; i += 1) {
    const desc = Object.getOwnPropertyDescriptor(value, i);
    if (!desc || !desc.enumerable || !hasOwn(desc, 'value')) return false;
  }
  return true;
}

function readAllowedFields(input, allowedKeys, invalidReason) {
  if (!isPlainRecord(input)) return fail(invalidReason);
  const out = {};
  const keys = Reflect.ownKeys(input);
  for (let i = 0; i < keys.length; i += 1) {
    const k = keys[i];
    if (typeof k !== 'string') return fail('invalid_field_key');
    if (DANGEROUS_KEYS.has(k)) return fail('dangerous_property');
    if (allowedKeys && !allowedKeys.has(k)) return fail('unknown_field');
    const desc = Object.getOwnPropertyDescriptor(input, k);
    if (!desc) return fail(invalidReason);
    if (!hasOwn(desc, 'value')) return fail('accessor_property');
    if (!desc.enumerable) return fail('non_enumerable_property');
    out[k] = desc.value;
  }
  return out;
}

function isPureJson(value, depth, seen) {
  if (value === null || typeof value === 'boolean' || typeof value === 'string') return true;
  if (typeof value === 'number') return Number.isFinite(value);
  if (typeof value !== 'object' || depth > MAX_JSON_DEPTH || seen.has(value)) return false;
  seen.add(value);
  try {
    if (Array.isArray(value)) {
      if (!isDensePlainArray(value)) return false;
      for (let i = 0; i < value.length; i += 1) {
        if (!isPureJson(value[i], depth + 1, seen)) return false;
      }
      return true;
    }
    if (!isPlainRecord(value)) return false;
    const keys = Reflect.ownKeys(value);
    for (let i = 0; i < keys.length; i += 1) {
      const k = keys[i];
      if (typeof k !== 'string' || DANGEROUS_KEYS.has(k)) return false;
      const desc = Object.getOwnPropertyDescriptor(value, k);
      if (!desc || !desc.enumerable || !hasOwn(desc, 'value')) return false;
      if (!isPureJson(desc.value, depth + 1, seen)) return false;
    }
    return true;
  } finally {
    seen.delete(value);
  }
}

function isValidWorldId(value) {
  if (!isNonEmptyTrimmed(value)) return false;
  return typeof subjectKey({ worldId: value, kind: 'world_probe', id: 'probe' }) === 'string';
}

function parseCanonicalSubjectKey(raw) {
  if (typeof raw !== 'string' || raw.length < 7 || raw[0] !== '[' || raw[raw.length - 1] !== ']') {
    return null;
  }
  let parts;
  try {
    parts = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!Array.isArray(parts) || parts.length !== 3) return null;
  const [worldId, kind, id] = parts;
  if (!isNonEmptyTrimmed(worldId) || !isNonEmptyTrimmed(kind) || !isNonEmptyTrimmed(id)) return null;
  if (JSON.stringify(parts) !== raw) return null;
  const canonical = subjectKey({ worldId, kind, id });
  if (typeof canonical !== 'string' || canonical !== raw) return null;
  return { worldId, kind, id };
}

function readOwnValue(obj, key) {
  if (!obj || typeof obj !== 'object') return undefined;
  const desc = Object.getOwnPropertyDescriptor(obj, key);
  if (!desc || !hasOwn(desc, 'value')) return undefined;
  return desc.value;
}

function readVec(raw) {
  if (Array.isArray(raw)) {
    if (!isDensePlainArray(raw) || raw.length !== 3) return null;
    const [x, y, z] = raw;
    if (!isFiniteNumber(x) || !isFiniteNumber(y) || !isFiniteNumber(z)) return null;
    return [cleanZero(x), cleanZero(y), cleanZero(z)];
  }
  const fields = readAllowedFields(raw, VEC3_KEYS, 'invalid_vector');
  if (fields.ok === false || !hasOwn(raw, 'x') || !hasOwn(raw, 'z')) return null;
  if (!isFiniteNumber(fields.x) || !isFiniteNumber(fields.z)) return null;
  if (hasOwn(raw, 'y')) {
    if (!isFiniteNumber(fields.y)) return null;
    return { x: cleanZero(fields.x), y: cleanZero(fields.y), z: cleanZero(fields.z) };
  }
  return { x: cleanZero(fields.x), z: cleanZero(fields.z) };
}

function parseWorldFrame(frame) {
  if (!isPlainRecord(frame) || !isPureJson(frame, 0, new Set())) return fail('invalid_frame');
  if (!hasOwn(frame, 'worldId') || !isValidWorldId(frame.worldId)) return fail('invalid_frame');
  if (!hasOwn(frame, 'gameSec') || !isNonNegativeFinite(frame.gameSec)) return fail('invalid_frame');
  if (hasOwn(frame, 'authority') && (typeof frame.authority !== 'string' || !VALID_AUTHORITIES.has(frame.authority))) {
    return fail('invalid_frame');
  }
  if (hasOwn(frame, 'paused') && typeof frame.paused !== 'boolean') return fail('invalid_frame');
  return {
    worldId: frame.worldId,
    gameSec: cleanZero(frame.gameSec),
    authority: hasOwn(frame, 'authority') ? frame.authority : undefined,
    paused: hasOwn(frame, 'paused') ? frame.paused : false,
  };
}

function makePermanentDef(id, modifiers, tags) {
  return Object.freeze({
    id,
    targets: Object.freeze(['actor']),
    unit: 'permanent',
    policy: 'refresh',
    maxStacks: 1,
    modifiers: Object.freeze(modifiers.map((m) => Object.freeze({ field: m[0], op: m[1], value: m[2] }))),
    tags: Object.freeze([...tags]),
  });
}

// Consumed and emitted combat conditions projected as read-only permanent status rows.
// Modifiers reflect the rules implemented in DnD5eCombatAndSpells.js without double-applying
// them (the combat engine remains sole owner of unit.conditions and AC/speed math).
const CONDITION_DEFS = [
  makePermanentDef('combat.acid_armor_corroded', [['ac', 'add', -2]], ['condition', 'acid_armor_corroded']),
  makePermanentDef('combat.asleep', [['vulnerable', 'add', 1.5]], ['condition', 'asleep', 'incapacitated', 'vulnerable']),
  makePermanentDef('combat.blinded_blackpowder', [], ['condition', 'blinded', 'blinded_blackpowder']),
  makePermanentDef('combat.blighted_soul_chill', [['moveSpeedMeters', 'add', -3], ['saveBonus', 'add', -2]], ['condition', 'blighted_soul_chill', 'slowed']),
  makePermanentDef('combat.bloodlust_wardrum_rush', [['attackBonus', 'add', 2], ['moveSpeedMeters', 'add', 3.5]], ['condition', 'bloodlust_wardrum_rush']),
  makePermanentDef('combat.burning', [['vulnerable', 'add', 0.75]], ['condition', 'burning', 'vulnerable']),
  makePermanentDef('combat.cinder_scorched', [['vulnerable', 'add', 0.5]], ['condition', 'cinder_scorched', 'vulnerable']),
  makePermanentDef('combat.dragon_furnace_ruptured', [['ac', 'add', -2]], ['condition', 'dragon_furnace_ruptured']),
  makePermanentDef('combat.dullahan_nether_shield_stripped', [['ac', 'add', -3]], ['condition', 'dullahan_nether_shield_stripped']),
  makePermanentDef('combat.frightened', [['boldness', 'add', -0.3], ['morale', 'add', -0.35]], ['condition', 'disadvantage_attack', 'frightened']),
  makePermanentDef('combat.frostbone_brittle', [['ac', 'add', -2]], ['condition', 'frostbone_brittle']),
  makePermanentDef('combat.frozen', [['vulnerable', 'add', 1.5]], ['condition', 'frozen', 'incapacitated', 'vulnerable']),
  makePermanentDef('combat.guided_advantage', [['vulnerable', 'add', 1]], ['condition', 'guided_advantage', 'vulnerable']),
  makePermanentDef('combat.hexed', [], ['condition', 'hexed']),
  makePermanentDef('combat.hunters_marked', [], ['condition', 'hunters_marked']),
  makePermanentDef('combat.mimic_hinge_pinned', [['ac', 'add', -3]], ['condition', 'mimic_hinge_pinned']),
  makePermanentDef('combat.mirror_ward', [], ['condition', 'mirror_ward']),
  makePermanentDef('combat.mocked_disadvantage', [], ['condition', 'disadvantage_attack', 'mocked_disadvantage']),
  makePermanentDef('combat.mollusk_loosened_armor', [['ac', 'add', -4]], ['condition', 'mollusk_loosened_armor']),
  makePermanentDef('combat.mounted_combat_stance', [['ac', 'add', 1], ['moveSpeedMeters', 'add', 3]], ['condition', 'mounted_combat_stance']),
  makePermanentDef('combat.night_or_eclipse_veil', [], ['condition', 'night_or_eclipse_veil']),
  makePermanentDef('combat.off_balance_wingblast', [['vulnerable', 'add', 0.75]], ['condition', 'off_balance_wingblast', 'vulnerable']),
  makePermanentDef('combat.pack_antidote_ward', [], ['condition', 'pack_antidote_ward']),
  makePermanentDef('combat.paralyzed', [['vulnerable', 'add', 2]], ['condition', 'incapacitated', 'paralyzed', 'vulnerable']),
  makePermanentDef('combat.partial_petrification_slow', [['ac', 'add', -2], ['moveSpeedMeters', 'mul', 0.5]], ['condition', 'partial_petrification_slow', 'slowed']),
  makePermanentDef('combat.pinned', [['moveSpeedMeters', 'mul', 0.5]], ['condition', 'pinned', 'slowed']),
  makePermanentDef('combat.poisoned', [], ['condition', 'poisoned']),
  makePermanentDef('combat.prone', [['vulnerable', 'add', 1]], ['condition', 'prone', 'vulnerable']),
  makePermanentDef('combat.shielded_reaction', [['ac', 'add', 5]], ['condition', 'shielded_reaction']),
  makePermanentDef('combat.shocked_no_reaction', [], ['condition', 'shocked_no_reaction']),
  makePermanentDef('combat.silence', [], ['condition', 'silence']),
  makePermanentDef('combat.silence_ward', [], ['condition', 'silence_ward']),
  makePermanentDef('combat.silver_mirror_barrier', [], ['condition', 'silver_mirror_barrier']),
  makePermanentDef('combat.slowed_frost', [['moveSpeedMeters', 'add', -3]], ['condition', 'slowed', 'slowed_frost']),
  makePermanentDef('combat.smoke_veil_escape', [], ['condition', 'smoke_veil_escape']),
  makePermanentDef('combat.stagger_break', [['damageTakenMul', 'mul', 1.35], ['vulnerable', 'add', 1.5]], ['condition', 'incapacitated', 'stagger_break', 'vulnerable']),
  makePermanentDef('combat.sundered_armor', [['ac', 'add', -2]], ['condition', 'sundered_armor', 'vulnerable']),
  makePermanentDef('combat.unconscious', [], ['condition', 'incapacitated', 'unconscious']),
  makePermanentDef('combat.warhorse_charge_primed', [['attackBonus', 'add', 2], ['moveSpeedMeters', 'add', 4.5]], ['condition', 'warhorse_charge_primed']),
  makePermanentDef('combat.wet', [], ['condition', 'wet']),
];

// Read-only projection definitions matching GUILD_RANK_BONUSES_V10 numeric stat blocks.
// Note: legacy extractFlexibleStatBlock copies attackBonus to spellAttackBonus when omitted.
const GUILD_DEFS = [
  makePermanentDef('combat.guild.copper', [['damageBonus', 'add', 1]], ['guild', 'guild_copper']),
  makePermanentDef('combat.guild.iron', [
    ['attackBonus', 'add', 1],
    ['damageBonus', 'add', 1],
    ['spellAttackBonus', 'add', 1],
    ['moveSpeedBonus', 'add', 0.5],
  ], ['guild', 'guild_iron']),
  makePermanentDef('combat.guild.silver', [
    ['attackBonus', 'add', 1],
    ['damageBonus', 'add', 2],
    ['spellAttackBonus', 'add', 1],
    ['saveBonus', 'add', 1],
    ['moveSpeedBonus', 'add', 0.5],
    ['poiseDamageBonus', 'add', 4],
  ], ['guild', 'guild_silver']),
  makePermanentDef('combat.guild.gold', [
    ['attackBonus', 'add', 2],
    ['damageBonus', 'add', 2],
    ['spellAttackBonus', 'add', 2],
    ['spellDcBonus', 'add', 1],
    ['saveBonus', 'add', 1],
    ['acBonus', 'add', 1],
    ['moveSpeedBonus', 'add', 1],
    ['poiseDamageBonus', 'add', 6],
  ], ['guild', 'guild_gold']),
  makePermanentDef('combat.guild.mythril', [
    ['attackBonus', 'add', 2],
    ['damageBonus', 'add', 3],
    ['spellAttackBonus', 'add', 2],
    ['spellDcBonus', 'add', 1],
    ['saveBonus', 'add', 2],
    ['acBonus', 'add', 1],
    ['moveSpeedBonus', 'add', 1],
    ['poiseDamageBonus', 'add', 8],
  ], ['guild', 'guild_mythril']),
  makePermanentDef('combat.guild.ashstar_ace', [
    ['attackBonus', 'add', 3],
    ['damageBonus', 'add', 4],
    ['spellAttackBonus', 'add', 3],
    ['spellDcBonus', 'add', 2],
    ['saveBonus', 'add', 2],
    ['acBonus', 'add', 2],
    ['moveSpeedBonus', 'add', 1.5],
    ['poiseDamageBonus', 'add', 10],
  ], ['guild', 'guild_ashstar_ace']),
];

// Read-only projection definitions matching ALCHEMY_RECIPES_V10 elixir numeric bonuses.
const ELIXIR_DEFS = [
  makePermanentDef('combat.elixir.elixir_giant_strength_v10', [
    ['damageBonus', 'add', 2],
    ['poiseDamageBonus', 'add', 6],
  ], ['elixir']),
  makePermanentDef('combat.elixir.oil_of_clarity', [
    ['saveBonus', 'add', 2],
  ], ['elixir']),
  makePermanentDef('combat.elixir.elixir_of_fire_ward', [], ['elixir', 'resist_fire']),
  makePermanentDef('combat.elixir.elixir_of_frost_ward', [], ['elixir', 'resist_cold']),
  makePermanentDef('combat.elixir.elixir_of_storm_grounding', [
    ['acBonus', 'add', 1],
  ], ['elixir', 'resist_lightning', 'resist_thunder']),
  makePermanentDef('combat.elixir.elixir_of_undead_vigil', [
    ['damageBonus', 'add', 2],
  ], ['elixir', 'resist_necrotic']),
  makePermanentDef('combat.elixir.elixir_of_arcane_acuity', [
    ['spellDcBonus', 'add', 2],
    ['spellAttackBonus', 'add', 2],
  ], ['elixir']),
  makePermanentDef('combat.elixir.elixir_of_battlemage_focus', [
    ['concentrationSaveBonus', 'add', 3],
    ['saveBonus', 'add', 1],
  ], ['elixir']),
  makePermanentDef('combat.elixir.elixir_of_bloodlust_v10', [
    ['attackBonus', 'add', 2],
    ['damageBonus', 'add', 3],
  ], ['elixir']),
];

/**
 * Trusted read-only StatusEffects definitions for combat conditions, guild ranks,
 * and active elixirs. Uses `combat.*` namespace to avoid colliding with fixed
 * cross-seat IDs (`food.*`, `actor.*`, `surface.*`).
 */
export const combatEffects = Object.freeze(
  [...CONDITION_DEFS, ...GUILD_DEFS, ...ELIXIR_DEFS].sort((a, b) => compareCodePoint(a.id, b.id))
);

const CONDITION_EFFECT_MAP = new Map(CONDITION_DEFS.map((d) => [d.id, d]));
const GUILD_EFFECT_MAP = new Map(GUILD_DEFS.map((d) => [d.id, d]));
const ELIXIR_EFFECT_MAP = new Map(ELIXIR_DEFS.map((d) => [d.id, d]));
const COMPILED_COMBAT_STATUSES = compileStatuses(combatEffects);

// Built-in registered skill condition rules. Matched strictly by both skillId and actionId
// so distinct skills sharing an actionId (e.g. opening vs sunder) are never conflated.
const DEFAULT_SKILL_CONDITION_SPECS = Object.freeze([
  Object.freeze({
    skillId: 'ember',
    actionId: 'fire_bolt',
    effectId: 'burning',
    amount: 1,
    stackPolicy: 'refresh',
    maxStacks: 1,
    duration: Object.freeze({ unit: 'round', value: 2 }),
  }),
  Object.freeze({
    skillId: 'fire_bolt',
    actionId: 'fire_bolt',
    effectId: 'burning',
    amount: 1,
    stackPolicy: 'refresh',
    maxStacks: 1,
    duration: Object.freeze({ unit: 'round', value: 2 }),
  }),
  Object.freeze({
    skillId: 'ray_of_frost',
    actionId: 'ray_of_frost',
    effectId: 'slowed_frost',
    amount: 3,
    stackPolicy: 'refresh',
    maxStacks: 1,
    duration: Object.freeze({ unit: 'round', value: 1 }),
  }),
  Object.freeze({
    skillId: 'rime',
    actionId: 'ray_of_frost',
    effectId: 'slowed_frost',
    amount: 3,
    stackPolicy: 'refresh',
    maxStacks: 1,
    duration: Object.freeze({ unit: 'round', value: 1 }),
  }),
  Object.freeze({
    skillId: 'sunder',
    actionId: 'basic_melee',
    effectId: 'sundered_armor',
    amount: 2,
    stackPolicy: 'refresh',
    maxStacks: 1,
    duration: Object.freeze({ unit: 'round', value: 2 }),
  }),
]);

// Explicit combat-to-world contact whitelist. Actions outside this map (or without
// non-immune elemental damage rolls) are denied by default.
const ACTION_CONTACT_WHITELIST = Object.freeze({
  alchemists_fire: 'contact.heat',
  burning_hands: 'contact.heat',
  cone_of_cold: 'contact.cold',
  create_water: 'contact.water',
  fire_bolt: 'contact.heat',
  fireball: 'contact.heat',
  flame_strike: 'contact.heat',
  flaming_sphere: 'contact.heat',
  frostbite: 'contact.cold',
  gust_of_wind: 'contact.wind',
  hellish_rebuke: 'contact.heat',
  hostile_cinder_obsidian_fissure: 'contact.heat',
  hostile_frostbone_glacial_shatter: 'contact.cold',
  ice_knife: 'contact.cold',
  ice_storm: 'contact.cold',
  produce_flame: 'contact.heat',
  rain_squall: 'contact.water',
  ray_of_frost: 'contact.cold',
  scorching_ray: 'contact.heat',
  sleet_storm: 'contact.water',
  tidal_wave: 'contact.water',
  wall_of_fire: 'contact.heat',
  water_bolt: 'contact.water',
  wind_wall: 'contact.wind',
});
const NON_DAMAGE_CONTACT_ACTIONS = new Set(['create_water', 'gust_of_wind', 'rain_squall', 'wind_wall']);
const ELEMENT_TO_CONTACT = Object.freeze({
  cold: 'contact.cold',
  fire: 'contact.heat',
  frost: 'contact.cold',
  heat: 'contact.heat',
  water: 'contact.water',
  wind: 'contact.wind',
});

function convertCombatDuration({ value, to }) {
  return to === 'round' ? Math.ceil(value / COMBAT_ROUND_MS) : value * COMBAT_ROUND_MS;
}

function makeEffectPlanRule(spec) {
  return Object.freeze({
    skillId: spec.skillId,
    effectId: spec.effectId,
    kind: 'condition',
    amount: spec.amount,
    stackPolicy: spec.stackPolicy,
    maxStacks: spec.maxStacks,
    duration: Object.freeze({ unit: spec.duration.unit, value: spec.duration.value }),
  });
}

/**
 * Generates deterministic, frozen EffectPlan condition rules for real skills
 * registered in `catalog` (matching both `skillId` and `actionId`).
 *
 * @param {Map<string, object>} catalog Compiled HybridSkillCatalog or encounter catalog.
 * @returns {ReadonlyArray<object> | Readonly<{ ok: false, reason: string }>}
 */
export function encounterConditions(catalog) {
  if (!(catalog instanceof Map)) return fail('invalid_catalog');
  const out = [];
  for (let i = 0; i < DEFAULT_SKILL_CONDITION_SPECS.length; i += 1) {
    const spec = DEFAULT_SKILL_CONDITION_SPECS[i];
    const skill = catalog.get(spec.skillId);
    if (!skill || typeof skill !== 'object') continue;
    const skillId = readOwnValue(skill, 'skillId');
    const actionId = readOwnValue(skill, 'actionId');
    if (skillId === spec.skillId && actionId === spec.actionId) {
      out.push(makeEffectPlanRule(spec));
    }
  }
  out.sort((a, b) => compareCodePoint(a.skillId, b.skillId) || compareCodePoint(a.effectId, b.effectId));
  return Object.freeze(out);
}

function validateConditionStateShape(conditionState) {
  const fields = readAllowedFields(conditionState, null, 'invalid_condition_state');
  if (fields.ok === false) return false;
  if (fields.schemaVersion !== 1 || !isDensePlainArray(fields.active)) return false;
  for (let i = 0; i < fields.active.length; i += 1) {
    const row = readAllowedFields(fields.active[i], null, 'invalid_condition_state');
    if (row.ok === false) return false;
    if (!isNonEmptyTrimmed(row.targetId) || !isNonEmptyTrimmed(row.effectId)) return false;
    if (typeof row.remaining !== 'number' || !Number.isFinite(row.remaining) || row.remaining < 0) return false;
    if (!isPositiveSafeInt(row.stacks)) return false;
  }
  return true;
}

/**
 * Projects a unit's live combat conditions, timed EffectTiming state, guild rank,
 * and active elixir into read-only permanent StatusEffects rows without mutating
 * inputs or advancing any timer.
 *
 * When a condition exists in both `unit.conditions` and `conditionState.active`,
 * the authoritative `unit.conditions` entry wins so the condition is never doubled.
 *
 * @param {object} unit Combatant object with `id` and optional condition/buff fields.
 * @param {object | null | undefined} conditionState Optional EffectTiming snapshot.
 * @param {object} frame Pure-JSON world frame containing `worldId` and `gameSec`.
 * @returns {ReadonlyArray<object> | Readonly<{ ok: false, reason: string }>}
 */
export function combatRows(unit, conditionState, frame) {
  if (!unit || typeof unit !== 'object' || Array.isArray(unit)) return fail('invalid_unit');
  const unitId = readOwnValue(unit, 'id');
  if (!isNonEmptyTrimmed(unitId)) return fail('invalid_unit');

  const parsedFrame = parseWorldFrame(frame);
  if (parsedFrame.ok === false) return parsedFrame;
  const { worldId } = parsedFrame;

  if (conditionState !== null && conditionState !== undefined) {
    if (!validateConditionStateShape(conditionState)) return fail('invalid_condition_state');
  }

  const targetKey = subjectKey({ worldId, kind: 'actor', id: unitId });
  if (typeof targetKey !== 'string') return targetKey;

  const rowsByEffect = new Map();
  const makeSourceKey = (kind, rawId, fallbackKind, fallbackId) => {
    if (isNonEmptyTrimmed(rawId)) {
      const encoded = subjectKey({ worldId, kind, id: rawId });
      if (typeof encoded === 'string') return encoded;
    }
    return subjectKey({ worldId, kind: fallbackKind, id: fallbackId });
  };

  // 1. Authoritative unit.conditions owned by DnD5eCombatAndSpells.
  const rawConditions = readOwnValue(unit, 'conditions');
  if (Array.isArray(rawConditions)) {
    for (let i = 0; i < rawConditions.length; i += 1) {
      const entry = rawConditions[i];
      if (!entry || typeof entry !== 'object') continue;
      const condId = readOwnValue(entry, 'id');
      if (!isNonEmptyTrimmed(condId)) continue;
      const turns = readOwnValue(entry, 'turns');
      if (typeof turns === 'number' && (Number.isNaN(turns) || turns <= 0)) continue;
      const effectId = `combat.${condId}`;
      if (!CONDITION_EFFECT_MAP.has(effectId) || rowsByEffect.has(effectId)) continue;
      const sourceId = readOwnValue(entry, 'sourceId');
      const sourceKey = makeSourceKey('actor', sourceId, 'condition', condId);
      rowsByEffect.set(effectId, Object.freeze({
        targetKey,
        effectId,
        sourceKey,
        stacks: 1,
        expiresAt: null,
      }));
    }
  }

  // 2. Active timed EffectTiming projection rows for this unit (no duplicate effectId).
  if (conditionState && conditionState.active.length > 0) {
    const sortedActive = conditionState.active.slice().sort(
      (a, b) =>
        compareCodePoint(a.effectId, b.effectId) ||
        compareCodePoint(String(a.commandId ?? ''), String(b.commandId ?? '')) ||
        compareCodePoint(String(a.skillId ?? ''), String(b.skillId ?? ''))
    );
    for (let i = 0; i < sortedActive.length; i += 1) {
      const row = sortedActive[i];
      if (row.targetId !== unitId || row.remaining <= 0) continue;
      const effectId = `combat.${row.effectId}`;
      const def = CONDITION_EFFECT_MAP.get(effectId);
      if (!def || rowsByEffect.has(effectId)) continue;
      const stacks = Math.min(def.maxStacks, row.stacks);
      const sourceKey = makeSourceKey('skill', row.skillId, 'condition', row.effectId);
      rowsByEffect.set(effectId, Object.freeze({
        targetKey,
        effectId,
        sourceKey,
        stacks,
        expiresAt: null,
      }));
    }
  }

  // 3. Guild rank bonus projection (single read-only row; CombatMath strips on request).
  const rawGuild = readOwnValue(unit, 'guildRankBonus');
  const rankId = typeof rawGuild === 'string'
    ? rawGuild.trim()
    : rawGuild && typeof rawGuild === 'object'
      ? readOwnValue(rawGuild, 'id')
      : null;
  if (isNonEmptyTrimmed(rankId)) {
    const effectId = `combat.guild.${rankId}`;
    if (GUILD_EFFECT_MAP.has(effectId) && !rowsByEffect.has(effectId)) {
      const sourceKey = makeSourceKey('guild', rankId, 'guild', rankId);
      rowsByEffect.set(effectId, Object.freeze({
        targetKey,
        effectId,
        sourceKey,
        stacks: 1,
        expiresAt: null,
      }));
    }
  }

  // 4. Active alchemy elixir projection (single read-only row; CombatMath strips on request).
  const rawElixir = readOwnValue(unit, 'activeElixirBuff');
  if (rawElixir && typeof rawElixir === 'object') {
    const elixirId = readOwnValue(rawElixir, 'id');
    const turnsLeft = readOwnValue(rawElixir, 'turnsLeft');
    const alive = !(typeof turnsLeft === 'number' && (Number.isNaN(turnsLeft) || turnsLeft <= 0));
    if (alive && isNonEmptyTrimmed(elixirId)) {
      const effectId = `combat.elixir.${elixirId}`;
      if (ELIXIR_EFFECT_MAP.has(effectId) && !rowsByEffect.has(effectId)) {
        const sourceKey = makeSourceKey('elixir', elixirId, 'elixir', elixirId);
        rowsByEffect.set(effectId, Object.freeze({
          targetKey,
          effectId,
          sourceKey,
          stacks: 1,
          expiresAt: null,
        }));
      }
    }
  }

  const rows = [...rowsByEffect.values()].sort(
    (a, b) =>
      compareCodePoint(a.targetKey, b.targetKey) ||
      compareCodePoint(a.effectId, b.effectId) ||
      compareCodePoint(a.sourceKey, b.sourceKey)
  );
  return Object.freeze(rows);
}

function verifyResolvedEvent(result) {
  if (!Array.isArray(result.events)) return null;
  const facts = result.events.filter((e) => e?.type === 'combat/action_resolved');
  if (facts.length !== 1) return null;
  const [fact] = facts;
  const { payload, causedByCommandId, sessionId, actorId, revision } = fact;
  if (
    ![fact.eventId, sessionId, causedByCommandId, actorId, result.actionId].every(isNonEmptyTrimmed) ||
    !isPositiveSafeInt(revision) ||
    revision !== result.committedRevision ||
    result.actorId !== actorId ||
    payload?.actorId !== actorId ||
    result.actionId !== payload.actionId ||
    payload.totalDamage !== result.totalDamage ||
    (payload.hit !== undefined && payload.hit !== result.hit) ||
    (result.commandId !== undefined && result.commandId !== causedByCommandId) ||
    (result.sessionId !== undefined && result.sessionId !== sessionId) ||
    !Array.isArray(result.targetIds) ||
    !Array.isArray(payload.targetIds) ||
    payload.targetIds.length !== result.targetIds.length ||
    !Array.from(result.targetIds).every((t, i) => isNonEmptyTrimmed(t) && payload.targetIds[i] === t)
  ) {
    return null;
  }
  return fact;
}

function elementToContactType(raw) {
  if (!isNonEmptyTrimmed(raw)) return null;
  const key = raw.trim().toLowerCase();
  return hasOwn(ELEMENT_TO_CONTACT, key) ? ELEMENT_TO_CONTACT[key] : null;
}

function pickHigherPriorityContact(current, candidate) {
  if (!candidate) return current;
  if (!current) return candidate;
  const pCur = CONTACT_PRIORITY[current] ?? 0;
  const pCand = CONTACT_PRIORITY[candidate] ?? 0;
  if (pCand !== pCur) return pCand > pCur ? candidate : current;
  return compareCodePoint(candidate, current) < 0 ? candidate : current;
}

function resolveContactType(result, ctx, skillId) {
  let contact = null;
  const immuneContacts = new Set();

  // 1. Prefer settled non-immune damage rolls from CombatService.
  if (Array.isArray(result.damageRolls) && result.damageRolls.length > 0) {
    for (let i = 0; i < result.damageRolls.length; i += 1) {
      const roll = result.damageRolls[i];
      if (!roll) continue;
      if (ctx.targetId && isNonEmptyTrimmed(roll.targetId) && roll.targetId !== ctx.targetId) {
        continue;
      }
      const mapped = elementToContactType(roll.damageType);
      if (roll.immune === true) {
        if (mapped) immuneContacts.add(mapped);
        continue;
      }
      if (!isFiniteNumber(roll.appliedTotal) || roll.appliedTotal <= 0) {
        continue;
      }
      contact = pickHigherPriorityContact(contact, mapped);
    }
    if (contact) return contact;
  }

  // 2. Explicit allowlisted action IDs (when damageRolls omit elemental tag or action is non-damaging).
  if (hasOwn(ACTION_CONTACT_WHITELIST, result.actionId)) {
    const candidate = ACTION_CONTACT_WHITELIST[result.actionId];
    if (!immuneContacts.has(candidate)) return candidate;
  }

  // 3. Skill impact element from explicit skill entry or catalog.
  const skill = ctx.skill ?? (ctx.catalog instanceof Map && skillId ? ctx.catalog.get(skillId) : null);
  const impact = skill && typeof skill === 'object' ? readOwnValue(skill, 'impact') : null;
  const skillElem = impact && typeof impact === 'object' ? readOwnValue(impact, 'element') : null;
  const fromSkill = elementToContactType(skillElem);
  if (fromSkill && !immuneContacts.has(fromSkill)) return fromSkill;

  // 4. Optional caller-supplied action damageType / element.
  const actionObj = ctx.action && typeof ctx.action === 'object' ? ctx.action : null;
  const actionDmg = actionObj ? readOwnValue(actionObj, 'damageType') : null;
  const fromCtx = elementToContactType(ctx.damageType ?? ctx.element ?? actionDmg);
  return fromCtx && !immuneContacts.has(fromCtx) ? fromCtx : null;
}

function hasNonImmuneDamage(result, targetId) {
  if (!isFiniteNumber(result.totalDamage) || result.totalDamage <= 0) return false;
  if (result.damageRolls === undefined) return true;
  if (!Array.isArray(result.damageRolls)) return false;
  const hasPerTarget = Boolean(targetId && result.damageRolls.some((r) => isNonEmptyTrimmed(r?.targetId)));
  return result.damageRolls.some(
    (r) =>
      r &&
      r.immune !== true &&
      isFiniteNumber(r.appliedTotal) &&
      r.appliedTotal > 0 &&
      (!hasPerTarget || r.targetId === targetId)
  );
}

/**
 * Derives a canonical `worldFact` of type `contact.heat|water|cold|wind` from a
 * settled, verified CombatService hit receipt.
 *
 * Returns `null` when the receipt did not land, was cancelled, was immune, or
 * has no whitelisted environmental contact. Returns frozen `{ ok: false, reason }`
 * when the receipt is malformed/tampered, the context is invalid, or authority is guest.
 *
 * @param {object} receipt HybridEncounter.resolveTurn result or raw CombatService receipt.
 * @param {object} context Plain context supplying `worldId`/`frame`, `gameSec`, and optional target/skill metadata.
 * @returns {Readonly<object> | null | Readonly<{ ok: false, reason: string }>}
 */
export function contactFromHit(receipt, context) {
  if (!receipt || typeof receipt !== 'object' || Array.isArray(receipt)) return fail('invalid_receipt');
  const ctx = readAllowedFields(context, CONTACT_CONTEXT_KEYS, 'invalid_context');
  if (ctx.ok === false) return ctx;

  if (ctx.catalog !== undefined && !(ctx.catalog instanceof Map)) return fail('invalid_context');

  let frameInfo = null;
  if (ctx.frame !== undefined) {
    frameInfo = parseWorldFrame(ctx.frame);
    if (frameInfo.ok === false) return frameInfo;
  }

  const authority = ctx.authority !== undefined ? ctx.authority : frameInfo?.authority;
  if (authority !== undefined && (typeof authority !== 'string' || !VALID_AUTHORITIES.has(authority))) {
    return fail('invalid_authority');
  }
  if (authority === 'guest') return fail('guest_authority');

  const worldId = ctx.worldId !== undefined ? ctx.worldId : frameInfo?.worldId;
  if (!isValidWorldId(worldId)) return fail('invalid_world_id');
  if (frameInfo && ctx.worldId !== undefined && ctx.worldId !== frameInfo.worldId) {
    return fail('cross_world_identity');
  }

  const gameSec = ctx.gameSec !== undefined ? ctx.gameSec : frameInfo?.gameSec;
  if (!isNonNegativeFinite(gameSec)) return fail('invalid_game_sec');

  const ordinal = ctx.ordinal === undefined ? 0 : ctx.ordinal;
  if (!Number.isSafeInteger(ordinal) || ordinal < 0) return fail('invalid_ordinal');

  const result = receipt.receipt ?? receipt;
  const timeline = receipt.timeline;
  if (!result || typeof result !== 'object' || Array.isArray(result)) return fail('invalid_receipt');

  if (
    receipt.ok !== true ||
    result.ok !== true ||
    receipt.cancelled ||
    result.cancelled ||
    result.phase === 'CANCELLED' ||
    result.settled === false ||
    result.hit === false ||
    (timeline && (timeline.settled !== true || !['ACTIVE', 'RECOVERY', 'DONE'].includes(timeline.phase)))
  ) {
    return null;
  }

  const resolvedEvt = verifyResolvedEvent(result);
  const skillId = ctx.skillId ?? timeline?.skillId ?? result.skillId;
  if (
    !resolvedEvt ||
    (result.hit !== undefined && result.hit !== true) ||
    (result.damageRolls !== undefined && !Array.isArray(result.damageRolls)) ||
    (timeline &&
      (timeline.commandId !== resolvedEvt.causedByCommandId ||
        timeline.actorId !== result.actorId ||
        timeline.actionId !== result.actionId ||
        (result.skillId !== undefined && timeline.skillId !== undefined && result.skillId !== timeline.skillId)))
  ) {
    return fail('invalid_receipt');
  }

  if (ctx.immune === true || ctx.targetImmune === true) return null;

  let targetId = null;
  if (ctx.targetId !== undefined) {
    if (!isNonEmptyTrimmed(ctx.targetId)) return fail('invalid_target_id');
    if (result.targetIds.length > 0 && !result.targetIds.includes(ctx.targetId)) return null;
    targetId = ctx.targetId;
  } else if (result.targetIds.length > 0) {
    targetId = result.targetIds[0];
  }

  let targetKey;
  if (ctx.targetKey !== undefined) {
    const parsedTarget = parseCanonicalSubjectKey(ctx.targetKey);
    if (!parsedTarget) return fail('invalid_target_key');
    if (parsedTarget.worldId !== worldId) return fail('cross_world_identity');
    targetKey = ctx.targetKey;
  } else if (targetId !== null) {
    const targetKind = ctx.targetKind === undefined ? 'actor' : ctx.targetKind;
    targetKey = subjectKey({ worldId, kind: targetKind, id: targetId });
    if (typeof targetKey !== 'string') return targetKey;
  } else {
    return null;
  }

  const allowsZeroDamage = NON_DAMAGE_CONTACT_ACTIONS.has(result.actionId) && !(Number(result.totalHealing) > 0);
  if (!allowsZeroDamage && !hasNonImmuneDamage(result, targetId)) {
    return null;
  }

  const contactType = resolveContactType(result, { ...ctx, targetId }, skillId);
  if (!contactType) return null;

  let sourceKey;
  if (ctx.sourceKey !== undefined) {
    const parsedSource = parseCanonicalSubjectKey(ctx.sourceKey);
    if (!parsedSource) return fail('invalid_source_key');
    if (parsedSource.worldId !== worldId) return fail('cross_world_identity');
    sourceKey = ctx.sourceKey;
  } else {
    sourceKey = subjectKey({ worldId, kind: 'actor', id: result.actorId });
    if (typeof sourceKey !== 'string') return sourceKey;
  }

  const payload = {
    actionId: result.actionId,
    commandId: resolvedEvt.causedByCommandId,
    damage: isFiniteNumber(result.totalDamage) ? cleanZero(result.totalDamage) : 0,
    revision: resolvedEvt.revision,
    sessionId: resolvedEvt.sessionId,
    source: 'combat',
  };
  if (isNonEmptyTrimmed(skillId)) payload.skillId = skillId;
  if (targetId !== null) payload.targetId = targetId;

  if (ctx.durationSec !== undefined) {
    if (!isFiniteNumber(ctx.durationSec) || ctx.durationSec <= 0) return fail('invalid_duration');
    payload.durationSec = cleanZero(ctx.durationSec);
  }
  for (const field of ['intensity', 'deltaC', 'tempC']) {
    if (ctx[field] !== undefined) {
      if (!isFiniteNumber(ctx[field])) return fail('invalid_payload');
      payload[field] = cleanZero(ctx[field]);
    }
  }
  if (ctx.spread !== undefined) {
    if (typeof ctx.spread !== 'boolean') return fail('invalid_payload');
    payload.spread = ctx.spread;
  }
  if (ctx.wind !== undefined) {
    const wind = readVec(ctx.wind);
    if (!wind) return fail('invalid_payload');
    payload.wind = wind;
  }
  if (ctx.axis !== undefined) {
    const axis = readVec(ctx.axis);
    if (!axis) return fail('invalid_payload');
    payload.axis = axis;
  }

  const eventId = JSON.stringify([
    'combat_contact',
    resolvedEvt.sessionId,
    resolvedEvt.causedByCommandId,
    resolvedEvt.eventId,
    result.actionId,
    targetKey,
    ordinal,
  ]);

  return worldFact({
    eventId,
    type: contactType,
    actorId: result.actorId,
    sourceKey,
    targetKey,
    gameSec: cleanZero(gameSec),
    payload,
  });
}

function indexAppliedConditions(deltas) {
  const index = new Map();
  if (!Array.isArray(deltas)) return index;
  for (let i = 0; i < deltas.length; i += 1) {
    const delta = deltas[i];
    if (!delta || !isNonEmptyTrimmed(delta.targetId) || !isNonEmptyTrimmed(delta.conditionId)) continue;
    if (!index.has(delta.targetId)) index.set(delta.targetId, new Map());
    index.get(delta.targetId).set(delta.conditionId, delta.operation);
  }
  return index;
}

function isPlainRuleLike(raw) {
  return (
    raw !== null &&
    typeof raw === 'object' &&
    Object.getPrototypeOf(raw) === Object.prototype &&
    CONDITION_RULE_FIELDS.every((k) => hasOwn(raw, k))
  );
}

function mergeConditionRules(catalog, rawExternal) {
  const defaults = encounterConditions(catalog);
  if (!Array.isArray(defaults)) {
    throw new TypeError(`Invalid skill catalog: ${defaults.reason}`);
  }
  if (rawExternal === undefined || rawExternal === null) {
    return { merged: defaults, explicitKeys: new Set() };
  }
  if (!Array.isArray(rawExternal)) {
    throw new TypeError('Invalid conditionRules: must be an array');
  }
  // Explicit empty array opts out of default condition rules.
  if (rawExternal.length === 0) {
    return { merged: Object.freeze([]), explicitKeys: new Set() };
  }

  const explicitSkills = new Set();
  const explicitEffectSpecs = new Map();
  const explicitKeys = new Set();
  for (let i = 0; i < rawExternal.length; i += 1) {
    const row = rawExternal[i];
    if (!isPlainRuleLike(row)) continue;
    explicitSkills.add(row.skillId);
    explicitKeys.add(JSON.stringify([row.skillId, row.effectId]));
    if (!explicitEffectSpecs.has(row.effectId)) {
      explicitEffectSpecs.set(row.effectId, {
        amount: row.amount,
        stackPolicy: row.stackPolicy,
        maxStacks: row.maxStacks,
      });
    }
  }

  const keptDefaults = [];
  for (let i = 0; i < defaults.length; i += 1) {
    const def = defaults[i];
    if (explicitSkills.has(def.skillId)) continue;
    const spec = explicitEffectSpecs.get(def.effectId);
    if (
      spec &&
      (spec.amount !== def.amount || spec.stackPolicy !== def.stackPolicy || spec.maxStacks !== def.maxStacks)
    ) {
      continue;
    }
    keptDefaults.push(def);
  }

  return {
    merged: Object.freeze([...rawExternal, ...keptDefaults]),
    explicitKeys,
  };
}

/**
 * Shared condition and contact-fact projection runtime used by both
 * `LiveEncounter` and `HostRaidEncounter`.
 *
 * Explicit external rules (`rules` / `conditionRules`) take precedence over
 * `encounterConditions(catalog)` (an explicit `[]` disables defaults). Default
 * rule proposals are skipped when `receipt.appliedConditions` already recorded
 * an active `added`/`refreshed` delta for the same `(targetId, effectId)`.
 *
 * @param {object} options
 * @param {Map<string, object>} options.catalog Compiled encounter skill catalog.
 * @param {ReadonlyArray<object> | null} [options.rules] Optional explicit EffectPlan rules.
 * @param {ReadonlyArray<object> | null} [options.conditionRules] Alias for `rules`.
 * @param {(targetId: string) => object | null} [options.getCombatant] Combatant reader for immunities.
 * @param {(changes: ReadonlyArray<object>) => void} [options.onConditions] Presentation callback.
 * @param {(fact: Readonly<object>) => void} [options.onFact] Authoritative world contact callback.
 * @param {string | (() => string)} [options.worldId='local'] World ID or reader.
 * @param {'solo' | 'host' | 'guest' | (() => 'solo' | 'host' | 'guest')} [options.authority='solo']
 * @param {object} [options.clock] Optional read-only WorldClock exposing `getTotalGameSeconds()`.
 * @param {() => object | null} [options.getFrame] Optional canonical frame reader.
 * @param {(receipt: object, targetId: string | null, ctx: object) => object | string | null} [options.resolveContactTarget]
 * @param {(input: { value: number, from: string, to: string }) => number} [options.convertDuration]
 */
export function createConditionProjection(options) {
  if (!options || typeof options !== 'object' || !(options.catalog instanceof Map)) {
    throw new TypeError('createConditionProjection requires { catalog: Map }');
  }
  const { catalog } = options;
  const rawExternal = options.rules !== undefined ? options.rules : options.conditionRules;
  const { merged, explicitKeys } = mergeConditionRules(catalog, rawExternal);
  const effectPlan = compileEffectPlan(merged, (skillId) => catalog.get(skillId));
  const getCombatant = typeof options.getCombatant === 'function' ? options.getCombatant : null;
  const onConditions = typeof options.onConditions === 'function' ? options.onConditions : null;
  const onFact = typeof options.onFact === 'function' ? options.onFact : null;
  const resolveContactTarget = typeof options.resolveContactTarget === 'function' ? options.resolveContactTarget : null;
  const convertDuration = typeof options.convertDuration === 'function' ? options.convertDuration : convertCombatDuration;

  let state = null;
  let lastConditionError = null;
  let lastFactError = null;
  const seenReceiptKeys = new Set();
  const seenCommandIds = new Set();
  const emittedFactIds = new Set();

  function readContextMeta(stepInput) {
    const providedFrame = typeof options.getFrame === 'function' ? options.getFrame() : null;
    const rawWorldId =
      stepInput.worldId ??
      providedFrame?.worldId ??
      (typeof options.worldId === 'function' ? options.worldId() : options.worldId);
    const worldId = isValidWorldId(rawWorldId) ? rawWorldId : 'local';

    const rawAuthority =
      stepInput.authority ??
      providedFrame?.authority ??
      (typeof options.authority === 'function' ? options.authority() : options.authority) ??
      'solo';
    const authority = VALID_AUTHORITIES.has(rawAuthority) ? rawAuthority : 'guest';

    let gameSec = stepInput.gameSec;
    if (!isNonNegativeFinite(gameSec) && isNonNegativeFinite(providedFrame?.gameSec)) {
      gameSec = providedFrame.gameSec;
    }
    if (!isNonNegativeFinite(gameSec) && typeof options.clock?.getTotalGameSeconds === 'function') {
      const clockSec = options.clock.getTotalGameSeconds();
      if (isNonNegativeFinite(clockSec)) gameSec = clockSec;
    }
    if (!isNonNegativeFinite(gameSec)) {
      gameSec = Math.max(0, Math.floor((Number(stepInput.simMs) || 0) / 1000));
    }

    return { worldId, authority, gameSec: cleanZero(gameSec) };
  }

  function emitFactsForEntry(receipt, timeline, meta, factsOut) {
    if (!onFact || meta.authority === 'guest') return;
    const resolvedEvt = verifyResolvedEvent(receipt);
    if (!resolvedEvt) return;
    const receiptKey = JSON.stringify([resolvedEvt.sessionId, resolvedEvt.causedByCommandId, resolvedEvt.eventId]);
    if (seenReceiptKeys.has(receiptKey) || seenCommandIds.has(resolvedEvt.causedByCommandId)) return;

    const uniqueTargets = [...new Set(receipt.targetIds)].sort(compareCodePoint);
    const slots = uniqueTargets.length > 0 ? uniqueTargets : [null];
    let anyFailed = false;
    const wrapped = { ok: true, receipt, timeline };

    for (let ordinal = 0; ordinal < slots.length; ordinal += 1) {
      const targetId = slots[ordinal];
      const baseCtx = {
        worldId: meta.worldId,
        authority: meta.authority,
        gameSec: meta.gameSec,
        catalog,
        ordinal,
        ...(targetId !== null ? { targetId } : {}),
      };
      if (resolveContactTarget) {
        let override;
        try {
          override = resolveContactTarget(receipt, targetId, baseCtx);
        } catch (error) {
          lastFactError = error instanceof Error ? error.message : String(error);
          anyFailed = true;
          continue;
        }
        if (override === false) continue;
        if (typeof override === 'string') {
          baseCtx.targetKey = override;
        } else if (isPlainRecord(override)) {
          if (override.targetKey !== undefined) baseCtx.targetKey = override.targetKey;
          if (override.targetKind !== undefined) baseCtx.targetKind = override.targetKind;
          for (const field of ['durationSec', 'intensity', 'deltaC', 'tempC', 'wind', 'axis', 'spread', 'damageType', 'element']) {
            if (hasOwn(override, field) && override[field] !== undefined) {
              baseCtx[field] = override[field];
            }
          }
        }
      }

      const fact = contactFromHit(wrapped, baseCtx);
      if (!fact || fact.ok === false) continue;
      if (emittedFactIds.has(fact.eventId)) continue;
      try {
        onFact(fact);
        emittedFactIds.add(fact.eventId);
        factsOut.push(fact);
      } catch (error) {
        lastFactError = error instanceof Error ? error.message : String(error);
        anyFailed = true;
      }
    }

    if (!anyFailed) {
      seenReceiptKeys.add(receiptKey);
      seenCommandIds.add(resolvedEvt.causedByCommandId);
    }
  }

  function project(stepInput) {
    const entries = Array.isArray(stepInput?.entries) ? stepInput.entries : [];
    const paused = Boolean(stepInput?.paused);
    const facts = [];
    if (!state && entries.length === 0) {
      return { state: null, changes: [], facts };
    }

    const proposals = [];
    const meta = onFact && !paused && entries.length > 0 ? readContextMeta(stepInput) : null;

    for (let i = 0; i < entries.length; i += 1) {
      const entry = entries[i];
      const receipt = entry?.receipt;
      const timeline = entry?.timeline;
      if (!receipt || receipt.ok !== true || !timeline) continue;

      const uniqueIds = [...new Set(Array.isArray(receipt.targetIds) ? receipt.targetIds : [])];
      const targets = uniqueIds.map((targetId) => {
        const unit = getCombatant ? getCombatant(targetId) : null;
        return {
          targetId,
          immunities: Array.isArray(unit?.immunities) ? unit.immunities : [],
        };
      });
      const rows = effectPlan.resolve({ ok: true, receipt, timeline }, targets);
      if (Array.isArray(rows) && rows.length > 0) {
        const applied = indexAppliedConditions(receipt.appliedConditions);
        for (let r = 0; r < rows.length; r += 1) {
          const proposal = rows[r];
          const ruleKey = JSON.stringify([proposal.skillId, proposal.effectId]);
          if (!explicitKeys.has(ruleKey)) {
            const existingOp = applied.get(proposal.targetId)?.get(proposal.effectId);
            if (existingOp === 'added' || existingOp === 'refreshed') continue;
          }
          proposals.push(proposal);
        }
      }

      if (meta) {
        emitFactsForEntry(receipt, timeline, meta, facts);
      }
    }

    if (!state && proposals.length === 0) {
      return { state: null, changes: [], facts };
    }

    const result = advanceEffects(
      state,
      {
        mode: stepInput.mode,
        simMs: stepInput.simMs,
        round: stepInput.round,
        paused,
        convertDuration,
      },
      proposals
    );
    if (!result.state) {
      throw Error(`Invalid condition projection ${result.reason}`);
    }
    state = result.state;

    if (result.changes.length > 0 && onConditions) {
      // A failed presentation callback cannot roll back a hit or interrupt the pipeline clock.
      try {
        onConditions(result.changes);
      } catch (error) {
        lastConditionError = error instanceof Error ? error.message : String(error);
      }
    }

    return { state, changes: result.changes, facts };
  }

  function restore(saved) {
    if (saved === null || saved === undefined) {
      state = null;
      return null;
    }
    const restored = advanceEffects(saved, { ...saved, paused: true }, []);
    if (!restored.state) {
      throw Error('Invalid saved conditions');
    }
    state = restored.state;
    for (let i = 0; i < state.processed.length; i += 1) {
      seenCommandIds.add(state.processed[i][0]);
    }
    return state;
  }

  function dispose() {
    state = null;
    lastConditionError = null;
    lastFactError = null;
    seenReceiptKeys.clear();
    seenCommandIds.clear();
    emittedFactIds.clear();
  }

  return {
    get state() {
      return state;
    },
    get lastConditionError() {
      return lastConditionError;
    },
    get lastFactError() {
      return lastFactError;
    },
    effectPlan,
    rules: merged,
    project,
    restore,
    dispose,
  };
}

function queryCombatSubject(unit, baseValues, conditionState, worldFrame) {
  const unitId = readOwnValue(unit, 'id');
  const base = subject({
    worldId: worldFrame.worldId,
    kind: 'actor',
    id: unitId,
    tags: [],
    values: baseValues,
  });
  if (base.ok === false) return base;
  const rows = combatRows(unit, conditionState, worldFrame);
  if (!Array.isArray(rows) || rows.length === 0) {
    return { values: base.values, tags: base.tags };
  }
  const queried = COMPILED_COMBAT_STATUSES.query(base, rows, worldFrame);
  if (queried.ok === false) {
    return { values: base.values, tags: base.tags };
  }
  return queried;
}

function hasIncapacitatingCondition(unit, tags) {
  if (unit?.incapacitated === true || unit?.controlled === false || unit?.alive === false) return true;
  if (Array.isArray(tags) && tags.includes('incapacitated')) return true;
  const raw = readOwnValue(unit, 'conditions');
  if (!Array.isArray(raw)) return false;
  for (let i = 0; i < raw.length; i += 1) {
    const entry = raw[i];
    if (typeof entry === 'string') {
      if (INCAPACITATING_IDS.has(entry)) return true;
      continue;
    }
    if (!entry || typeof entry !== 'object') continue;
    const id = readOwnValue(entry, 'id');
    const turns = readOwnValue(entry, 'turns');
    if (typeof turns === 'number' && (Number.isNaN(turns) || turns <= 0)) continue;
    if (typeof id === 'string' && INCAPACITATING_IDS.has(id)) return true;
  }
  return false;
}

function probeCanSee(canSee, actorId, targetId) {
  if (typeof canSee !== 'function') return true;
  try {
    const res = canSee(actorId, targetId, { isEnemy: true, requiresLOS: true });
    if (res === false || res === null || res === undefined) return false;
    if (typeof res === 'object') {
      if (res.ok === false || res.visible === false) return false;
    }
    return true;
  } catch {
    return false;
  }
}

function isSyncFunction(fn) {
  if (typeof fn !== 'function') return false;
  const tag = Object.prototype.toString.call(fn);
  return (
    tag !== '[object AsyncFunction]' &&
    tag !== '[object GeneratorFunction]' &&
    tag !== '[object AsyncGeneratorFunction]'
  );
}

function readOwnEnumerableSyncFn(obj, key) {
  if (!obj || typeof obj !== 'object') return null;
  const desc = Object.getOwnPropertyDescriptor(obj, key);
  if (!desc || !desc.enumerable || !hasOwn(desc, 'value')) return null;
  return isSyncFunction(desc.value) ? desc.value : null;
}

function swallowThenable(value) {
  if (value === null || (typeof value !== 'object' && typeof value !== 'function')) return;
  try {
    let cursor = value;
    while (cursor !== null) {
      const desc = Object.getOwnPropertyDescriptor(cursor, 'then');
      if (desc) {
        if (hasOwn(desc, 'value') && typeof desc.value === 'function') {
          desc.value.call(value, () => {}, () => {});
        }
        return;
      }
      cursor = Object.getPrototypeOf(cursor);
    }
  } catch {
    // Isolate malformed thenables.
  }
}

function deepFreeze(value, seen = new WeakSet()) {
  if (value === null || typeof value !== 'object' || seen.has(value)) return value;
  seen.add(value);
  if (Array.isArray(value)) {
    for (let i = 0; i < value.length; i += 1) deepFreeze(value[i], seen);
    return Object.freeze(value);
  }
  const keys = Object.keys(value);
  for (let i = 0; i < keys.length; i += 1) deepFreeze(value[keys[i]], seen);
  return Object.freeze(value);
}

function rollCacheKey(purpose, ordinal) {
  if (typeof purpose !== 'string' || typeof ordinal !== 'number' || !Number.isFinite(ordinal)) return null;
  return JSON.stringify([purpose, cleanZero(ordinal)]);
}

function freezeCachedRollValue(value) {
  if (value === null || typeof value !== 'object') return value;
  try {
    return deepFreeze(structuredClone(value));
  } catch {
    return hasOwn(value, 'ok') && value.ok === false && typeof value.reason === 'string'
      ? Object.freeze({ ok: false, reason: value.reason })
      : undefined;
  }
}

function invokeObservedChooseIntent(observer, intentInput) {
  if (!observer || observer === chooseIntent) return chooseIntent(intentInput);
  const rawRoll = intentInput.roll;
  const hasRollFn = typeof rawRoll === 'function';
  const cachedDraws = new Map();
  const recordedInput = hasRollFn
    ? {
        ...intentInput,
        roll: function recordedDecisionRoll(purpose, ordinal) {
          const key = rollCacheKey(purpose, ordinal);
          if (key !== null && cachedDraws.has(key)) {
            const hit = cachedDraws.get(key);
            if (hit.threw) throw new Error('roll_failed');
            return hit.value;
          }
          try {
            const value = rawRoll(purpose, ordinal);
            if (key !== null) cachedDraws.set(key, { threw: false, value: freezeCachedRollValue(value) });
            return value;
          } catch (err) {
            if (key !== null) cachedDraws.set(key, { threw: true, value: undefined });
            throw err;
          }
        },
      }
    : intentInput;
  const authoritative = chooseIntent(recordedInput);
  const cloneSource = {
    self: intentInput.self,
    known: intentInput.known,
    candidates: intentInput.candidates,
    frame: intentInput.frame,
    ...(hasRollFn ? {} : { roll: rawRoll }),
  };
  let cloned;
  try {
    cloned = deepFreeze(structuredClone(cloneSource));
  } catch {
    return authoritative;
  }
  let active = true;
  const replayRoll = hasRollFn
    ? function replayDecisionRoll(purpose, ordinal) {
        if (!active) return fail('observer_inactive');
        const key = rollCacheKey(purpose, ordinal);
        if (key === null || !cachedDraws.has(key)) return fail('roll_unavailable');
        const hit = cachedDraws.get(key);
        if (hit.threw) throw new Error('roll_failed');
        return hit.value;
      }
    : undefined;
  const observedInput = hasRollFn ? Object.freeze({ ...cloned, roll: replayRoll }) : cloned;
  try {
    swallowThenable(observer(observedInput));
  } catch {
    // Isolate observer failures so authoritative target selection never changes.
  } finally {
    active = false;
  }
  return authoritative;
}

/**
 * Shared combat target selection backed by `DecisionPolicy.chooseIntent` and
 * read-only `combatRows` projection. Used across `_computeHostileTurnPlan`,
 * `LiveEncounter`, `HostRaidEncounter`, and `CombatChoices`.
 *
 * Never selects dead, hidden, stealthed, occluded, cross-domain/floor, protected,
 * self, or same-faction targets. When `self` or `effective` is supplied, status
 * modifiers are used verbatim without re-applying `combatRows`.
 * Accepts an optional synchronous `chooseIntent` observer port (read-only,
 * fault-isolated, single-roll) without changing the canonical decision.
 * Returns frozen `{ target, targetId, reasons, candidateCount }` or `null`.
 */
export function selectCombatTarget(input) {
  if (!input || typeof input !== 'object') return null;
  const chooseIntentObserver = readOwnEnumerableSyncFn(input, 'chooseIntent');
  const {
    actor,
    targets,
    conditionState = null,
    frame = null,
    known = [],
    preferredTargetId = null,
    smartCasterFocus = false,
    roll = undefined,
    getEffectiveAC = null,
    hasLedgeShove = null,
    canSee = null,
    self = null,
    effective = null,
  } = input;

  const actorId = readOwnValue(actor, 'id');
  if (!isNonEmptyTrimmed(actorId) || !Array.isArray(targets) || targets.length === 0) return null;
  if ((Number(actor.hp) || 0) <= 0 || hasIncapacitatingCondition(actor, null)) return null;

  const worldId = isValidWorldId(frame?.worldId) ? frame.worldId : 'local';
  const gameSec = isNonNegativeFinite(frame?.gameSec) ? cleanZero(frame.gameSec) : 0;
  const simMs = isNonNegativeFinite(frame?.simMs) ? cleanZero(frame.simMs) : 0;
  const tick = Number.isSafeInteger(frame?.tick) && frame.tick >= 0 ? frame.tick : 0;
  const worldFrame = { worldId, gameSec, tick };
  const decisionFrame = toDecisionFrame(frame && typeof frame === 'object' ? { ...frame, gameSec, tick } : worldFrame);
  const safeKnown = Array.isArray(known) ? known : [];

  const actorDomain = readOwnValue(actor, 'domainId');
  const actorFloor = readOwnValue(actor, 'floorId');
  const byId = new Map();
  for (let i = 0; i < targets.length; i += 1) {
    const u = targets[i];
    if (!u || typeof u !== 'object') continue;
    const uid = readOwnValue(u, 'id');
    if (!isNonEmptyTrimmed(uid) || uid === actorId || byId.has(uid)) continue;
    if ((Number(u.hp) || 0) <= 0 || u.alive === false) continue;
    if (actor.faction && u.faction && u.faction === actor.faction) continue;
    if (u.protectedFriendlyEntity === true) continue;
    if (
      u.hidden === true ||
      u.isStealth === true ||
      u.visible === false ||
      u.occluded === true ||
      u.inLos === false ||
      u.lineOfSight === false ||
      u.sightEvidence === false ||
      u.sightStatus === 'unverified' ||
      u.sightStatus === 'probe_failed'
    ) {
      continue;
    }
    const uDomain = readOwnValue(u, 'domainId');
    const uFloor = readOwnValue(u, 'floorId');
    if (actorDomain != null && uDomain != null && actorDomain !== uDomain) continue;
    if (actorFloor != null && uFloor != null && actorFloor !== uFloor) continue;
    if (!probeCanSee(canSee, actorId, uid)) continue;
    byId.set(uid, u);
  }
  if (byId.size === 0) return null;

  const expectedSelfKey = subjectKey({ worldId, kind: 'actor', id: actorId });
  if (typeof expectedSelfKey !== 'string') return null;

  let selfSubj = null;
  if (self && typeof self === 'object') {
    const sk = readOwnValue(self, 'key');
    const sKind = readOwnValue(self, 'kind');
    const sTags = readOwnValue(self, 'tags');
    const sValues = readOwnValue(self, 'values');
    if (sk === expectedSelfKey && sKind === 'actor' && Array.isArray(sTags) && isPlainRecord(sValues)) {
      selfSubj = self;
    } else {
      return fail('subject_mismatch');
    }
  } else {
    const rawInt = isFiniteNumber(actor.abilities?.INT)
      ? actor.abilities.INT
      : isFiniteNumber(actor.int)
        ? actor.int
        : 10;
    const rawMorale = isFiniteNumber(actor.morale)
      ? (actor.morale > 1 ? actor.morale / 100 : actor.morale)
      : 0.5;
    const rawBoldness = isFiniteNumber(actor.boldness)
      ? actor.boldness
      : actor.fearless
        ? 0.9
        : 0.55;
    const rawSociability = isFiniteNumber(actor.sociability) ? actor.sociability : 0.5;
    const rawHunger = isFiniteNumber(actor.hunger) ? actor.hunger : 0.5;

    if (effective !== null && effective !== undefined) {
      const dsInput = {
        base: {
          worldId,
          kind: 'actor',
          id: actorId,
          tags: actor.fearless ? ['fearless'] : [],
          values: {
            intelligence: clamp(rawInt, 0, 30),
            morale: clamp(rawMorale, 0, 1),
            boldness: clamp(rawBoldness, 0, 1),
            sociability: clamp(rawSociability, 0, 1),
            hunger: clamp(rawHunger, 0, 1),
          },
        },
        effective,
        frame: decisionFrame,
      };
      if (safeKnown.length > 0) dsInput.known = safeKnown;
      selfSubj = decisionSelf(dsInput);
      if (selfSubj.ok === false) return selfSubj;
    } else {
      const selfQueried = queryCombatSubject(
        actor,
        {
          intelligence: clamp(rawInt, 0, 30),
          morale: clamp(rawMorale, 0, 1),
          boldness: clamp(rawBoldness, 0, 1),
          sociability: clamp(rawSociability, 0, 1),
          hunger: clamp(rawHunger, 0, 1),
        },
        conditionState,
        worldFrame
      );
      if (selfQueried.ok === false) return null;

      selfSubj = subject({
        worldId,
        kind: 'actor',
        id: actorId,
        tags: [...selfQueried.tags],
        values: {
          intelligence: clamp(selfQueried.values.intelligence ?? rawInt, 0, 30),
          morale: clamp(selfQueried.values.morale ?? rawMorale, 0, 1),
          boldness: clamp(selfQueried.values.boldness ?? rawBoldness, 0, 1),
          sociability: clamp(selfQueried.values.sociability ?? rawSociability, 0, 1),
          hunger: clamp(selfQueried.values.hunger ?? rawHunger, 0, 1),
        },
      });
      if (selfSubj.ok === false) return null;
    }
  }

  if (hasIncapacitatingCondition(actor, selfSubj.tags)) return null;
  if (conditionState && conditionState.active?.length) {
    const actorRows = combatRows(actor, conditionState, worldFrame);
    if (Array.isArray(actorRows)) {
      for (let i = 0; i < actorRows.length; i += 1) {
        const def = CONDITION_EFFECT_MAP.get(actorRows[i].effectId);
        if (def && def.tags.includes('incapacitated')) return null;
      }
    }
  }

  const sortedIds = [...byId.keys()].sort(compareCodePoint);
  const candidates = [];
  const ax = Number(actor.position?.x) || 0;
  const az = Number(actor.position?.z) || 0;

  for (let i = 0; i < sortedIds.length; i += 1) {
    const uid = sortedIds[i];
    const u = byId.get(uid);
    const tKey = subjectKey({ worldId, kind: 'actor', id: uid });
    if (typeof tKey !== 'string') continue;

    const targetQueried = queryCombatSubject(u, { ac: 0, vulnerable: 0 }, conditionState, worldFrame);
    const condVulnerable = targetQueried.ok === false ? 0 : (targetQueried.values.vulnerable ?? 0);
    const condAcDelta = targetQueried.ok === false ? 0 : (targetQueried.values.ac ?? 0);
    const vulnerable = Math.max(0, condVulnerable + Math.max(0, -condAcDelta) * 0.5);

    const ux = Number(u.position?.x) || 0;
    const uz = Number(u.position?.z) || 0;
    const dist = Math.hypot(ux - ax, uz - az);
    const maxHp = Math.max(1, Number(u.maxHp) || Number(u.hp) || 1);
    const lowHp = clamp(1 - (Number(u.hp) || 0) / maxHp, 0, 1);
    const ac = typeof getEffectiveAC === 'function'
      ? Number(getEffectiveAC(u)) || 12
      : (Number(u.baseAC) || 12) + condAcDelta;

    const isCaster = CASTER_CLASSES.has(u.classId);
    const isHealer = u.classId === 'cleric' || HEALER_ROLES.has(u.role);
    const isConcentrating = Boolean(u.concentratingOn);
    const isCastingInterruptible = Boolean(
      u.cast &&
      typeof u.cast === 'object' &&
      u.cast.interruptible === true &&
      (!isFiniteNumber(u.cast.resolvesAtMs) || u.cast.resolvesAtMs > simMs)
    );
    const ledgeShove = typeof hasLedgeShove === 'function' && Boolean(hasLedgeShove(u));
    const counterRisk =
      (u.role === 'TANK' ? 0.6 : 0) +
      Math.max(0, (ac - 15) * 0.15) +
      (condAcDelta >= 3 ? 0.5 : 0);

    const score =
      (preferredTargetId && uid === preferredTargetId ? 0.8 : 0) +
      (ledgeShove ? 2.5 : 0) +
      (smartCasterFocus && isCaster ? 0.5 : 0);

    candidates.push({
      id: uid,
      verb: 'attack',
      targetKey: tKey,
      score: cleanZero(Number(score.toFixed(4))),
      features: {
        conflict: 1,
        distance: cleanZero(Number(dist.toFixed(4))),
        lowHp: cleanZero(Number(lowHp.toFixed(4))),
        vulnerable: cleanZero(Number(vulnerable.toFixed(4))),
        weakness: cleanZero(Number(Math.max(0, (16 - ac) * 0.08).toFixed(4))),
        caster: isCaster ? 1 : 0,
        healer: isHealer ? 1 : 0,
        priorityTarget: (isConcentrating ? 1.5 : 0) + (isCastingInterruptible ? 1.2 : 0),
        counterRisk: cleanZero(Number(counterRisk.toFixed(4))),
      },
    });
  }

  if (candidates.length === 0) return null;

  const intentInput = {
    self: selfSubj,
    known: safeKnown,
    candidates,
    frame: decisionFrame,
    roll,
  };
  const chosen = chooseIntentObserver
    ? invokeObservedChooseIntent(chooseIntentObserver, intentInput)
    : chooseIntent(intentInput);
  if (!chosen) return null;
  if (chosen.ok === false) return chosen;
  const target = byId.get(chosen.id);
  if (!target) return null;

  return Object.freeze({
    target,
    targetId: chosen.id,
    reasons: chosen.reasons,
    candidateCount: candidates.length,
  });
}
