import { getAction } from '../CombatActionRegistry.js';

const costs = new Set(['action', 'bonus', 'reaction', 'free', 'movement']);
const shapes = new Set(['cone', 'circle', 'line', 'ring', 'stack', 'spread', 'tether']);
const durations = ['windupMs', 'activeMs', 'recoveryMs', 'cancelAfterMs', 'cooldownMs'];
const validId = id => typeof id === 'string' && id.trim().length > 0;
const nonNegative = n => Number.isFinite(n) && n >= 0;

function skill(skillId, actionId, domain, clip, overrides = {}) {
  return {
    skillId, actionId, domain, clip, windupMs: 135, activeMs: 80, recoveryMs: 205,
    cancelAfterMs: 215, cooldownMs: 420, ...overrides
  };
}

// Omit definitions to compile the built-in set against the host registry.
const defaults = [
  skill('opening', 'basic_melee', 'martial', 'attack', {
    impact: { poise: 20, link: 25 }, requires: { nextSkillIds: ['press'] }
  }),
  skill('press', 'act_shove', 'stance', 'attack_charge', {
    requires: { stance: 'braced', nextSkillIds: ['sunder'] }, impact: { poise: 30 }
  }),
  skill('ember', 'fire_bolt', 'element', 'cast', {
    impact: { element: 'fire', link: 20 }, telegraph: { shape: 'line', radiusM: 0.35, innerM: 18 }
  }),
  skill('rime', 'ray_of_frost', 'rune', 'cast', {
    requires: { equippedIds: ['rime_rune'] }, impact: { element: 'frost', poise: 10 }
  }),
  skill('confluence', 'magic_missile', 'dual_job', 'cast', {
    requires: { primaryJob: 'wizard', subJob: 'bard' }, impact: { link: 35 }
  }),
  skill('well_stride', 'act_dash', 'seed', 'run', { requires: { seedUnlock: 'deep_well' } }),
  skill('evade', 'act_disengage', 'defense', 'dodge', {
    windupMs: 0, activeMs: 280, cancelAfterMs: 280
  }),
  skill('ward', 'shield_reaction', 'defense', 'guard', {
    windupMs: 0, activeMs: 180, cancelAfterMs: 180
  }),
  skill('sunder', 'basic_melee', 'break', 'attack', {
    impact: { poise: 40, part: 60, link: 25 }, telegraph: { shape: 'cone', radiusM: 1.8, angleRad: 1.2 }
  }),
  skill('wing_gust', 'act_shove', 'martial', 'attack_wing_gust', {
    requiredPart: 'wing', telegraph: { shape: 'cone', radiusM: 1.8, angleRad: 1.5 }
  }),
  skill('chorus', 'basic_melee', 'team', 'attack_charge', {
    requires: { minActors: 2, maxActors: 4, rangeM: 5, link: 100 },
    windupMs: 600, cancelAfterMs: 300, cooldownMs: 7500,
    impact: { poise: 100, part: 100 }, telegraph: { shape: 'circle', radiusM: 1.8 }
  })
];

function compile(def, lookupAction) {
  const { skillId, actionId, domain, clip, requiredPart, telegraph } = def;
  if (![skillId, actionId, domain, clip].every(validId) ||
      (requiredPart !== undefined && !validId(requiredPart))) throw new TypeError('Invalid skill identity');
  const action = lookupAction(actionId);
  if (!action || (action.id && action.id !== actionId)) throw new RangeError('Unknown action ' + actionId);
  const registered = action.cost ?? action.actionCost;
  const cost = def.cost === undefined ? registered : def.cost;
  if (!costs.has(cost) || (registered && cost !== registered)) throw new RangeError('Invalid action cost');
  const timing = {};
  for (const key of durations) {
    const ms = def[key] === undefined ? 0 : def[key];
    if (!Number.isSafeInteger(ms) || ms < 0) throw new RangeError('Invalid ' + key);
    timing[key] = ms;
  }
  const impact = { poise: 0, part: 0, link: 0, element: null, ...def.impact };
  if (![impact.poise, impact.part, impact.link].every(nonNegative) ||
      (impact.element !== null && !validId(impact.element))) throw new TypeError('Invalid impact');

  const requires = structuredClone(def.requires ?? {});
  const { minActors = 1, maxActors = minActors > 1 ? 4 : 1, rangeM = 5, link = 0 } = requires;
  if (!Number.isInteger(minActors) || !Number.isInteger(maxActors) ||
      minActors < 1 || maxActors > 4 || minActors > maxActors ||
      !nonNegative(rangeM) || !nonNegative(link) || link > 100) throw new RangeError('Invalid team requirements');
  for (const key of ['primaryJob', 'subJob', 'stance', 'seedUnlock']) {
    if (key in requires && !validId(requires[key])) throw new TypeError('Invalid requirement ' + key);
  }
  const edges = def.nextSkillIds ?? def.comboNext;
  if (edges !== undefined) requires.nextSkillIds = typeof edges === 'string' ? [edges] : [...edges];
  for (const key of ['nextSkillIds', 'parts', 'equippedIds']) {
    const ids = requires[key];
    if (ids === undefined) continue;
    if (!Array.isArray(ids) || !ids.every(validId) || new Set(ids).size !== ids.length) {
      throw new TypeError('Invalid requirement ' + key);
    }
    Object.freeze(ids.sort());
  }
  const entry = {
    skillId, actionId, domain, clip, ...timing, cost,
    allowDowned:action.targeting?.allowDowned===true,
    requiresLOS:action.targeting?.requiresLOS!==false,
    impact: Object.freeze(impact), requires: Object.freeze(requires)
  };
  if (requiredPart) entry.requiredPart = requiredPart;
  if (telegraph) {
    const { shape, radiusM, innerM = 0, angleRad = 0 } = telegraph;
    if (!shapes.has(shape) || ![radiusM, innerM, angleRad].every(nonNegative) ||
        angleRad > 2 * Math.PI || (shape === 'ring' && innerM > radiusM)) {
      throw new RangeError('Invalid telegraph');
    }
    entry.telegraph = Object.freeze({ shape, radiusM, innerM, angleRad });
  }
  return Object.freeze(entry);
}

export function compileSkills(definitions = defaults, lookupAction = getAction) {
  const entries = new Map();
  for (const def of definitions) {
    if (entries.has(def.skillId)) throw new RangeError('Duplicate skill ' + def.skillId);
    entries.set(def.skillId, compile(def, lookupAction));
  }
  const complete = new Set();
  const visiting = new Set();
  function visit(id) {
    if (complete.has(id)) return;
    if (visiting.has(id)) throw new RangeError('Cyclic combo ' + id);
    if (!entries.has(id)) throw new RangeError('Unknown combo skill ' + id);
    visiting.add(id);
    for (const next of entries.get(id).requires.nextSkillIds ?? []) visit(next);
    visiting.delete(id);
    complete.add(id);
  }
  const ids = [...entries.keys()].sort();
  for (const id of ids) visit(id);
  return new Map(ids.map(id => [id, entries.get(id)]));
}

export function availableSkills(catalog, actor, context = {}) {
  if (!actor?.alive || actor.hpRatio <= 0) return [];
  const intact = part => actor.parts.includes(part) && !actor.brokenParts.includes(part);
  const count = context.actorCount ?? 1;
  return [...catalog.values()].filter(({ actionId, requiredPart, requires: r }) => {
    if (!(actor.knownActions ?? actor.availableActions).includes(actionId) || (requiredPart && !intact(requiredPart))) return false;
    if (r.parts && !r.parts.every(intact)) return false;
    if (r.equippedIds && !r.equippedIds.every(id => actor.equippedIds.includes(id))) return false;
    for (const key of ['primaryJob', 'subJob', 'stance']) {
      if (r[key] && r[key] !== (context[key] ?? actor[key])) return false;
    }
    if (r.seedUnlock && !(context.seedUnlocks ?? actor.seedUnlocks)?.includes(r.seedUnlock)) return false;
    const min = r.minActors ?? 1;
    return count >= min && count <= (r.maxActors ?? (min > 1 ? 4 : 1)) &&
      (context.link ?? actor.link ?? 0) >= (r.link ?? (min > 1 ? 100 : 0));
  }).sort((a, b) => a.skillId < b.skillId ? -1 : a.skillId > b.skillId ? 1 : 0);
}
