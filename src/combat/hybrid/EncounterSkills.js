import { listAllActions, getAction } from '../CombatActionRegistry.js';
import { compileSkills, availableSkills } from './HybridSkillCatalog.js';
import { MOVE_MATRIX } from '../../ai/ecology/MoveRepertoire.js';

const INCAPACITATING_CONDITIONS = new Set([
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

const CANONICAL_TACTICAL_ROLES = new Set([
  'attack',
  'burst',
  'cleanse',
  'group_heal',
  'haste',
  'heal',
  'interrupt',
  'mitigation',
  'reduce_threat',
  'restore_mana',
  'resurrect',
  'root',
  'taunt',
]);

const BUDGET_KEYS = Object.freeze({
  action: 'actionsRemaining',
  bonus: 'bonusActionsRemaining',
  reaction: 'reactionsRemaining',
  movement: 'moveRemainingMeters',
});

const DICE_TOKEN_RE = /([+-]?)\s*(\d+)d(\d+)|([+-]?)\s*(\d+)/gi;
const clamp01 = v => (v < 0 ? 0 : v > 1 ? 1 : v);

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

function readConditionIds(actor) {
  if (!Array.isArray(actor?.conditions) || actor.conditions.length === 0) return [];
  const out = [];
  const seen = new Set();
  for (let i = 0; i < actor.conditions.length; i += 1) {
    const entry = actor.conditions[i];
    const id = typeof entry === 'string'
      ? entry
      : (entry && typeof entry === 'object' && typeof entry.id === 'string' ? entry.id : null);
    if (id && !seen.has(id)) {
      seen.add(id);
      out.push(id);
    }
  }
  return out;
}

function hasConditionId(actor, targetId) {
  const conditions = actor?.conditions;
  if (Array.isArray(conditions)) {
    for (let i = 0; i < conditions.length; i += 1) {
      const entry = conditions[i];
      if (entry === targetId) return true;
      if (entry && typeof entry === 'object' && entry.id === targetId) return true;
    }
  }
  if (Array.isArray(actor?.tags) && actor.tags.includes(targetId)) return true;
  return false;
}

function parseSlotCount(entry) {
  if (typeof entry === 'number') return Number.isFinite(entry) && entry > 0 ? entry : 0;
  if (entry && typeof entry === 'object' && typeof entry.current === 'number') {
    return Number.isFinite(entry.current) && entry.current > 0 ? entry.current : 0;
  }
  return 0;
}

function cloneSpellSlots(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return undefined;
  const out = {};
  for (const [key, val] of Object.entries(raw)) {
    if (key === '__proto__' || key === 'constructor' || key === 'prototype') continue;
    if (typeof val === 'number' && Number.isFinite(val)) out[key] = val;
    else if (val && typeof val === 'object' && Number.isFinite(val.current)) out[key] = { current: val.current };
  }
  return out;
}

function cloneNumericRecord(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return undefined;
  const out = {};
  for (const [key, val] of Object.entries(raw)) {
    if (key === '__proto__' || key === 'constructor' || key === 'prototype') continue;
    if (typeof val === 'number' && Number.isFinite(val)) out[key] = val;
  }
  return out;
}

function computeResourceRatio(unit) {
  if (typeof unit.resourceRatio === 'number' && Number.isFinite(unit.resourceRatio)) {
    return clamp01(unit.resourceRatio);
  }
  if (unit.isPactMagic === true && Number.isFinite(unit.maxPactSlots) && unit.maxPactSlots > 0) {
    return clamp01((Number(unit.pactSlots) || 0) / unit.maxPactSlots);
  }
  if (unit.maxSpellSlots && typeof unit.maxSpellSlots === 'object') {
    let cur = 0;
    let max = 0;
    for (const [key, rawMax] of Object.entries(unit.maxSpellSlots)) {
      const m = parseSlotCount(rawMax);
      if (m <= 0) continue;
      max += m;
      cur += Math.min(m, parseSlotCount(unit.spellSlots?.[key]));
    }
    if (max > 0) return clamp01(cur / max);
  }
  return undefined;
}

function computeSpellMod(unit) {
  if (typeof unit?.spellMod === 'number' && Number.isFinite(unit.spellMod)) return unit.spellMod;
  const ability = unit?.spellcastingAbility;
  if (typeof ability === 'string' && unit?.abilities && Number.isFinite(unit.abilities[ability])) {
    return Math.floor((unit.abilities[ability] - 10) / 2);
  }
  return 0;
}

function averageDice(expr) {
  if (typeof expr !== 'string') return null;
  const trimmed = expr.trim();
  if (!trimmed) return null;
  DICE_TOKEN_RE.lastIndex = 0;
  let total = 0;
  let matched = false;
  let match = DICE_TOKEN_RE.exec(trimmed);
  while (match !== null) {
    matched = true;
    if (match[2] && match[3]) {
      const sign = match[1] === '-' ? -1 : 1;
      const count = Number(match[2]);
      const sides = Number(match[3]);
      total += sign * count * ((sides + 1) / 2);
    } else if (match[5]) {
      const sign = match[4] === '-' ? -1 : 1;
      total += sign * Number(match[5]);
    }
    match = DICE_TOKEN_RE.exec(trimmed);
  }
  return matched && Number.isFinite(total) ? Math.max(0, total) : null;
}

function readSlotLevel(slots, level) {
  if (!slots || typeof slots !== 'object') return 0;
  return Math.max(
    parseSlotCount(slots[level]),
    parseSlotCount(slots[String(level)]),
    parseSlotCount(slots['lv' + level])
  );
}

function hasSpellSlotState(actor) {
  if (!actor || typeof actor !== 'object') return false;
  return actor.isPactMagic === true || (actor.spellSlots !== undefined && actor.spellSlots !== null);
}

function hasAvailableSpellSlot(actor, actionId, minLevel) {
  if (minLevel <= 0 || !hasSpellSlotState(actor)) return true;
  if (actionId === 'hellish_rebuke' && (Number(actor.classResources?.tieflingRebukeFree) || 0) > 0) {
    return true;
  }
  if (actor.isPactMagic === true) {
    const canArcanum = minLevel === 6 && readSlotLevel(actor.spellSlots, 6) > 0;
    const canPact = (Number(actor.pactSlots) || 0) > 0 && (Number(actor.pactSlotLevel) || 0) >= minLevel;
    return canArcanum || canPact;
  }
  const slots = actor.spellSlots;
  if (!slots || typeof slots !== 'object') return false;
  let maxCircle = 9;
  for (const key of Object.keys(slots)) {
    const parsed = Number(key.startsWith('lv') ? key.slice(2) : key);
    if (Number.isFinite(parsed) && parsed > maxCircle) maxCircle = Math.trunc(parsed);
  }
  for (let lv = minLevel; lv <= maxCircle; lv += 1) {
    if (readSlotLevel(slots, lv) > 0) return true;
  }
  return false;
}

function hasClassResources(actor, actionId, meta, skill) {
  const res = actor?.classResources;
  if (res && typeof res === 'object') {
    if (actionId === 'act_second_wind' && (Number(res.secondWindCharges) || 0) < 1) return false;
    if (actionId === 'act_action_surge' && (Number(res.actionSurgeCharges) || 0) < 1) return false;
    if (meta.resourceKey && (Number(res[meta.resourceKey]) || 0) < meta.resourceCost) return false;
  }
  if (Number.isFinite(skill?.resourceCost) && Number.isFinite(actor?.resource) && actor.resource < skill.resourceCost) {
    return false;
  }
  return true;
}

/**
 * Returns true when an actor is downed, explicitly incapacitated, or carries an
 * incapacitating combat condition or projected tag.
 *
 * @param {object | null | undefined} actor
 * @returns {boolean}
 */
export function isActorIncapacitated(actor) {
  if (!actor || typeof actor !== 'object') return true;
  if (actor.alive === false) return true;
  if (typeof actor.hp === 'number' && Number.isFinite(actor.hp) && actor.hp <= 0) return true;
  if (typeof actor.hpRatio === 'number' && Number.isFinite(actor.hpRatio) && actor.hpRatio <= 0) return true;
  if (actor.incapacitated === true) return true;
  if (Array.isArray(actor.conditions)) {
    for (let i = 0; i < actor.conditions.length; i += 1) {
      const entry = actor.conditions[i];
      const id = typeof entry === 'string'
        ? entry
        : (entry && typeof entry === 'object' ? entry.id : null);
      if (typeof id === 'string' && INCAPACITATING_CONDITIONS.has(id)) return true;
    }
  }
  if (Array.isArray(actor.tags) && actor.tags.includes('incapacitated')) return true;
  return false;
}

/**
 * Classifies an encounter skill using exact canonical IDs and structured
 * CombatActionRegistry metadata (never localized display names).
 *
 * @param {object} skill
 * @param {object | null} [actionDef]
 * @param {object | null} [actor]
 * @returns {Readonly<object>}
 */
export function classifyEncounterSkill(skill, actionDef = null, actor = null) {
  const skillId = typeof skill?.skillId === 'string' ? skill.skillId : '';
  const actionId = typeof skill?.actionId === 'string' ? skill.actionId : skillId;
  const def = actionDef ?? (actionId ? getAction(actionId) : null);
  const roles = new Set();

  if (CANONICAL_TACTICAL_ROLES.has(skillId)) roles.add(skillId);
  if (typeof skill?.tacticalRole === 'string' && CANONICAL_TACTICAL_ROLES.has(skill.tacticalRole)) {
    roles.add(skill.tacticalRole);
  }
  if (Array.isArray(skill?.tacticalRoles)) {
    for (let i = 0; i < skill.tacticalRoles.length; i += 1) {
      const r = skill.tacticalRoles[i];
      if (typeof r === 'string' && CANONICAL_TACTICAL_ROLES.has(r)) roles.add(r);
    }
  }

  const targeting = def?.targeting ?? null;
  const targetKind = targeting?.kind ?? null;
  const targetShape = targeting?.shape ?? 'single';
  const effects = Array.isArray(def?.effects) ? def.effects : [];
  const hasEffect = type => effects.some(e => e && e.type === type);
  const hasConditionEffect = id => effects.some(e => e && e.type === 'condition' && e.conditionId === id);

  if (actionId === 'revivify' || def?.allowDead === true || hasEffect('stabilize')) {
    roles.add('resurrect');
  }
  if (hasEffect('cleanse') && (targetKind === 'ally' || targetKind === 'creature')) {
    roles.add('cleanse');
  }
  if (def?.healDice && !def.damageDice && def.allowDead !== true && targetKind === 'ally') {
    roles.add(targetShape === 'single' ? 'heal' : 'group_heal');
  }
  if (actionId === 'counterspell' || hasEffect('interrupt')) {
    roles.add('interrupt');
  }
  if (actionId === 'taunt' || hasEffect('taunt') || hasConditionEffect('taunted')
    || hasConditionEffect('compelled_duel')) {
    roles.add('taunt');
  }
  if (actionId === 'haste'
    || (targetKind === 'ally' && (hasConditionEffect('haste') || hasConditionEffect('hastened')))) {
    roles.add('haste');
  }
  if (targetKind === 'ally' && !def?.damageDice && !def?.healDice
    && (hasConditionEffect('bless') || hasConditionEffect('shield_of_faith') || hasConditionEffect('ward'))) {
    roles.add('mitigation');
  }
  if (actionId === 'entangle' || actionId === 'hold_person' || actionId === 'web'
    || ((targetKind === 'enemy' || targetKind === 'creature')
      && (hasConditionEffect('restrained') || hasConditionEffect('pinned')
        || hasConditionEffect('paralyzed') || hasConditionEffect('rooted')))) {
    roles.add('root');
  }
  if (hasEffect('restore_mana') || hasEffect('restore_resource')) {
    roles.add('restore_mana');
  }
  if (hasEffect('reduce_threat')) {
    roles.add('reduce_threat');
  }
  if ((targetKind === 'enemy' || targetKind === 'creature') && Boolean(def?.damageDice)) {
    const level = Number.isFinite(def.level) ? def.level : 0;
    const isCleaveOrLeveled = actionId === 'cleave_strike' || level > 0;
    const isHeavyNonBasic = actionId !== 'basic_melee'
      && ((skill?.impact?.part ?? 0) > 0 || (skill?.impact?.poise ?? 0) >= 30);
    if (isCleaveOrLeveled || isHeavyNonBasic) roles.add('burst');
    if (targetShape === 'single') roles.add('attack');
  } else if (actionId === 'basic_melee' || actionId === 'basic_ranged') {
    roles.add('attack');
  }

  let estimatedHeal = null;
  if (typeof skill?.healAmount === 'number' && Number.isFinite(skill.healAmount) && skill.healAmount > 0) {
    estimatedHeal = skill.healAmount;
  } else if (typeof skill?.expectedHeal === 'number' && Number.isFinite(skill.expectedHeal)
    && skill.expectedHeal > 0) {
    estimatedHeal = skill.expectedHeal;
  } else if (def?.healDice) {
    const avg = averageDice(def.healDice);
    if (avg !== null) {
      const addsMod = effects.some(e => e && e.type === 'heal' && e.addSpellMod === true);
      estimatedHeal = avg + (addsMod ? Math.max(0, computeSpellMod(actor)) : 0);
    }
  }

  const estimatedDamage = def?.damageDice ? averageDice(def.damageDice) : null;
  const level = Number.isFinite(def?.level) ? def.level : (Number.isFinite(skill?.level) ? skill.level : 0);
  const isSpell = Boolean(
    def && (def.category === 'leveled_spell' || def.category === 'cantrip' || level > 0 || Boolean(def.school))
  );
  const cost = skill?.cost ?? def?.cost ?? 'action';
  const requiresLOS = skill?.requiresLOS !== undefined
    ? Boolean(skill.requiresLOS)
    : (targeting?.requiresLOS !== false);
  const allowDowned = skill?.allowDowned === true
    || targeting?.allowDowned === true
    || def?.allowDead === true;
  const allowDead = def?.allowDead === true || skillId === 'resurrect' || actionId === 'revivify';
  const allowSelf = targeting?.allowSelf !== undefined
    ? Boolean(targeting.allowSelf)
    : (targetKind === null || targetKind === 'self' || targetKind === 'ally');
  const rangeM = Number.isFinite(targeting?.rangeM)
    ? targeting.rangeM
    : (Number.isFinite(skill?.rangeM) ? skill.rangeM : null);
  const movementCostM = Number.isFinite(def?.movementCostM) ? def.movementCostM : 0;
  const resourceKey = typeof skill?.resourceKey === 'string'
    ? skill.resourceKey
    : (typeof def?.resourceKey === 'string' ? def.resourceKey : null);
  const resourceCost = Number.isFinite(skill?.resourceCost)
    ? skill.resourceCost
    : (Number.isFinite(def?.resourceCost) ? def.resourceCost : 1);

  return Object.freeze({
    skillId,
    actionId,
    clip: typeof skill?.clip === 'string' && skill.clip ? skill.clip : skillId,
    roles: Object.freeze([...roles].sort(compareCodePoint)),
    estimatedHeal,
    estimatedDamage,
    isSpell,
    level,
    cost,
    requiresLOS,
    allowDowned,
    allowDead,
    allowSelf,
    rangeM,
    targetKind,
    targetShape,
    movementCostM,
    resourceKey,
    resourceCost,
    partImpact: Number.isFinite(skill?.impact?.part) ? skill.impact.part : 0,
    poiseImpact: Number.isFinite(skill?.impact?.poise) ? skill.impact.poise : 0,
    isAlias: skillId !== actionId,
  });
}

/**
 * Resolves the real subset of compiled encounter skills an actor is currently
 * authorized and resourced to execute, replacing full-catalog assignment.
 *
 * @param {Map<string, object> | ReadonlyArray<object>} catalog
 * @param {object} actor
 * @param {object} [options]
 * @returns {ReadonlyArray<Readonly<object>>}
 */
export function resolveAuthorizedSkills(catalog, actor, options = {}) {
  if (!catalog || !actor || typeof actor !== 'object') return Object.freeze([]);
  if (!actor.alive || actor.hpRatio <= 0 || actor.controlled === false || actor.interrupted === true) {
    return Object.freeze([]);
  }
  if (isActorIncapacitated(actor)) return Object.freeze([]);
  const known = Array.isArray(actor.knownActions)
    ? actor.knownActions
    : (Array.isArray(actor.availableActions) ? actor.availableActions : null);
  if (!known || known.length === 0) return Object.freeze([]);

  const {
    budget = null,
    effectiveCost = null,
    ready = null,
    context = {},
    lookupAction = getAction,
    onlyTactical = false,
  } = options;

  const normalizedActor = {
    ...actor,
    knownActions: known,
    parts: Array.isArray(actor.parts) ? actor.parts : [],
    brokenParts: Array.isArray(actor.brokenParts) ? actor.brokenParts : [],
    equippedIds: Array.isArray(actor.equippedIds) ? actor.equippedIds : [],
  };

  const allowList = Array.isArray(actor.authorizedSkillIds) ? new Set(actor.authorizedSkillIds) : null;
  const silenced = actor.silenced === true || hasConditionId(actor, 'silence');
  const noReaction = hasConditionId(actor, 'shocked_no_reaction');
  const candidates = availableSkills(catalog, normalizedActor, context);
  const out = [];

  for (let i = 0; i < candidates.length; i += 1) {
    const skill = candidates[i];
    if (allowList && !allowList.has(skill.skillId)) continue;
    const def = typeof lookupAction === 'function' ? lookupAction(skill.actionId) : null;
    const meta = classifyEncounterSkill(skill, def, actor);
    if (onlyTactical && meta.roles.length === 0) continue;
    if (silenced && meta.isSpell) continue;

    const cost = typeof effectiveCost === 'function'
      ? (effectiveCost(actor.actorId, skill) ?? meta.cost)
      : meta.cost;
    if (cost === 'reaction' && noReaction) continue;

    if (budget && typeof budget === 'object') {
      if (budget.hp !== undefined && !(budget.hp > 0)) continue;
      const key = BUDGET_KEYS[cost];
      if (cost !== 'free' && key && !(budget[key] > 0)) continue;
      if (meta.movementCostM > 0 && Number.isFinite(budget.moveRemainingMeters)
        && budget.moveRemainingMeters < meta.movementCostM) {
        continue;
      }
    }

    if (!hasAvailableSpellSlot(actor, meta.actionId, meta.level)) continue;
    if (!hasClassResources(actor, meta.actionId, meta, skill)) continue;
    if (typeof ready === 'function' && !ready(actor.actorId, skill.skillId)) continue;

    out.push(cost === meta.cost ? meta : Object.freeze({ ...meta, cost }));
  }

  out.sort((a, b) => compareCodePoint(a.skillId, b.skillId));
  return Object.freeze(out);
}

// A pose, an AI intent and a rules action have different namespaces. Only the last
// one spends resources. Content can add mappings without teaching the service about rigs.
export function createEncounterCatalog(extra = []) {
  const catalog = compileSkills();
  const definitions = [];
  function add(skillId, actionId, clip, overrides = {}) {
    definitions.push({
      skillId, actionId, clip, domain: 'registered', windupMs: 320,
      activeMs: 180, recoveryMs: 540, cancelAfterMs: 500, ...overrides,
    });
  }
  for (const a of listAllActions()) {
    if (catalog.has(a.id)) continue;
    add(a.id, a.id, a.school || a.level ? 'cast' : a.cost === 'reaction' ? 'guard' : 'attack',
      a.cost === 'reaction' ? { windupMs: 0 } : {});
  }
  for (const [key, id] of Object.entries({
    attack: 'basic_melee', burst: 'cleave_strike', heal: 'healing_word',
    group_heal: 'mass_healing_word', interrupt: 'counterspell', root: 'entangle',
  })) if (!getAction(key) && !catalog.has(key)) add(key, id, ['attack', 'burst'].includes(key) ? 'attack' : 'cast');
  for (const move of Object.values(MOVE_MATRIX).flat()) {
    const actionId = { projectile: 'basic_ranged', aoe_breath: 'fire_bolt', guard_parry: 'shield_reaction' }[move.archetype]
      ?? 'basic_melee';
    add(move.skillId, actionId, move.clip, {
      domain: 'ecology', cooldownMs: move.cooldownMs,
      ...(move.requiredPart ? { requiredPart: move.requiredPart } : {}),
      ...(move.weaponClass === 'bow' ? { requires: { parts: ['arm_l', 'arm_r'] } } : {}),
    });
  }
  for (const [id, skill] of compileSkills([...definitions, ...extra])) {
    if (catalog.has(id)) throw RangeError('Duplicate encounter skill ' + id);
    catalog.set(id, skill);
  }
  return catalog;
}

export function combatActor(unit, slot) {
  if (!unit?.position) return null;
  const maxHp = Math.max(1, Number(unit.maxHp) || Number(unit.hp) || 1);
  const rawHp = Number(unit.hp);
  const hp = Number.isFinite(rawHp) ? Math.max(0, rawHp) : 0;
  const alive = hp > 0;
  const conditions = readConditionIds(unit);
  const knownActions = Array.isArray(unit.knownActions)
    ? [...unit.knownActions]
    : (Array.isArray(unit.availableActions) ? [...unit.availableActions] : []);
  const availableActions = Array.isArray(unit.availableActions) ? [...unit.availableActions] : [];
  const actor = {
    actorId: unit.id,
    pos: { ...unit.position },
    alive,
    hp,
    maxHp,
    hpRatio: hp / maxHp,
    controller: slot?.controller ?? (unit.isPlayer ? 'human' : 'npc_ai'),
    peerId: slot?.peerId ?? null,
    role: slot?.role ?? unit.role ?? 'DPS',
    squadIndex: slot?.squadIndex ?? 0,
    knownActions,
    availableActions,
    equippedIds: Array.isArray(unit.equippedIds) ? [...unit.equippedIds] : [],
    parts: Array.isArray(unit.parts) ? [...unit.parts] : [],
    brokenParts: Array.isArray(unit.brokenParts) ? [...unit.brokenParts] : [],
    primaryJob: unit.classId,
    subJob: unit.subJob,
    stance: unit.stance,
    seedUnlocks: Array.isArray(unit.seedUnlocks) ? [...unit.seedUnlocks] : unit.seedUnlocks,
    partHp: unit.partHp,
    isBoss: unit.isBoss,
    link: unit.link,
    conditions,
    incapacitated: unit.incapacitated === true || conditions.some(c => INCAPACITATING_CONDITIONS.has(c)),
    silenced: unit.silenced === true || conditions.includes('silence'),
    interrupted: unit.interrupted === true,
    controlled: unit.controlled !== false,
    spellMod: computeSpellMod(unit),
  };

  const resourceRatio = computeResourceRatio(unit);
  if (resourceRatio !== undefined) actor.resourceRatio = resourceRatio;
  if (typeof unit.resource === 'number' && Number.isFinite(unit.resource)) actor.resource = unit.resource;
  const spellSlots = cloneSpellSlots(unit.spellSlots);
  if (spellSlots !== undefined) actor.spellSlots = spellSlots;
  if (unit.isPactMagic === true) {
    actor.isPactMagic = true;
    actor.pactSlots = Number.isFinite(unit.pactSlots) ? unit.pactSlots : 0;
    actor.pactSlotLevel = Number.isFinite(unit.pactSlotLevel) ? unit.pactSlotLevel : 0;
  }
  const classResources = cloneNumericRecord(unit.classResources);
  if (classResources !== undefined) actor.classResources = classResources;
  if (Number.isInteger(unit.floorId)) actor.floorId = unit.floorId;
  if (Number.isInteger(unit.domainId)) actor.domainId = unit.domainId;
  if (unit.hidden !== undefined) actor.hidden = unit.hidden === true;
  if (unit.isStealth !== undefined) actor.isStealth = unit.isStealth === true;
  if (unit.visible !== undefined) actor.visible = unit.visible !== false;
  if (unit.occluded !== undefined) actor.occluded = unit.occluded === true;
  if (unit.inLos !== undefined) actor.inLos = unit.inLos !== false;
  if (unit.lineOfSight !== undefined) actor.lineOfSight = unit.lineOfSight !== false;
  if (unit.reachable !== undefined) actor.reachable = unit.reachable !== false;
  if (unit.connected !== undefined) actor.connected = unit.connected !== false;
  if (unit.disconnected !== undefined) actor.disconnected = unit.disconnected === true;
  if (unit.lethalDebuff !== undefined) actor.lethalDebuff = unit.lethalDebuff === true;
  if (Array.isArray(unit.activeDebuffs)) {
    actor.activeDebuffs = unit.activeDebuffs.filter(d => d && typeof d === 'object').map(d => ({ ...d }));
  }
  if (unit.cast && typeof unit.cast === 'object') actor.cast = { ...unit.cast };
  if (Number.isFinite(unit.vulnerabilityStacks)) actor.vulnerabilityStacks = unit.vulnerabilityStacks;
  if (Number.isFinite(unit.tankBusterStacks)) actor.tankBusterStacks = unit.tankBusterStacks;
  if (Array.isArray(unit.exposedParts)) actor.exposedParts = [...unit.exposedParts];
  if (unit.needsMitigation !== undefined) actor.needsMitigation = unit.needsMitigation === true;
  if (unit.needsHaste !== undefined) actor.needsHaste = unit.needsHaste === true;
  if (unit.controlRevision !== undefined) actor.controlRevision = unit.controlRevision;
  if (typeof unit.healPower === 'number' && Number.isFinite(unit.healPower)) actor.healPower = unit.healPower;
  if (Array.isArray(unit.authorizedSkillIds)) actor.authorizedSkillIds = [...unit.authorizedSkillIds];
  if (Number.isFinite(unit.abilities?.INT)) actor.intelligence = unit.abilities.INT;
  else if (Number.isFinite(unit.intelligence)) actor.intelligence = unit.intelligence;
  else if (Number.isFinite(unit.int)) actor.intelligence = unit.int;

  const occupiedDesc = Object.getOwnPropertyDescriptor(unit, 'occupiedHands');
  if (occupiedDesc && occupiedDesc.enumerable && Object.hasOwn(occupiedDesc, 'value') && occupiedDesc.value) {
    const raw = occupiedDesc.value;
    if (Array.isArray(raw)) {
      actor.occupiedHands = raw.filter(v => typeof v === 'string' && v.trim());
    } else if (raw instanceof Set) {
      actor.occupiedHands = [...raw].filter(v => typeof v === 'string' && v.trim());
    } else if (typeof raw === 'object') {
      const proto = Object.getPrototypeOf(raw);
      if (proto === Object.prototype || proto === null) {
        const copy = {};
        for (const k of Object.keys(raw)) {
          if (k === '__proto__' || k === 'constructor' || k === 'prototype') continue;
          const d = Object.getOwnPropertyDescriptor(raw, k);
          if (!d || !d.enumerable || !Object.hasOwn(d, 'value') || !d.value) continue;
          copy[k] = typeof d.value === 'string' ? d.value : true;
        }
        actor.occupiedHands = copy;
      }
    }
  }
  const occPartsDesc = Object.getOwnPropertyDescriptor(unit, 'occupiedParts');
  if (occPartsDesc && occPartsDesc.enumerable && Object.hasOwn(occPartsDesc, 'value') && Array.isArray(occPartsDesc.value)) {
    actor.occupiedParts = occPartsDesc.value.filter(v => typeof v === 'string' && v.trim());
  }
  if (unit.handsOccupied === true) actor.handsOccupied = true;
  if (unit.bothHandsFree === false) actor.bothHandsFree = false;
  const readOffHand = raw => {
    if (typeof raw === 'string' && raw.trim()) return raw.trim();
    if (raw && typeof raw === 'object' && !Array.isArray(raw)) {
      const d = Object.getOwnPropertyDescriptor(raw, 'id');
      if (d && d.enumerable && Object.hasOwn(d, 'value') && typeof d.value === 'string' && d.value.trim()) {
        return d.value.trim();
      }
    }
    return null;
  };
  const offHandId = readOffHand(Object.getOwnPropertyDescriptor(unit, 'offHand')?.value)
    ?? readOffHand(unit.equipped && typeof unit.equipped === 'object'
      ? Object.getOwnPropertyDescriptor(unit.equipped, 'offHand')?.value : null)
    ?? readOffHand(unit.equippedSlots && typeof unit.equippedSlots === 'object'
      ? Object.getOwnPropertyDescriptor(unit.equippedSlots, 'offHand')?.value : null);
  if (offHandId) actor.offHand = offHandId;

  return actor;
}
