import { actionNames } from '../../core/creature_motion/CreatureActions.js';
import { WEAPON_TOOL_INSTRUMENT_SPECS } from '../../content/packs/weapons_tools/catalogSpecs.js';

const combinations = {
  unarmed: ['charge', 'guard_parry'], claw: ['light_slash', 'leap'], bite: ['thrust', 'leap'],
  tail: ['sweep'], breath: ['aoe_breath'], dagger: ['light_slash', 'thrust'],
  sword: ['light_slash', 'heavy_cleave', 'guard_parry'], axe: ['heavy_cleave', 'sweep'],
  spear: ['thrust', 'charge'], bow: ['projectile'], staff: ['projectile', 'sweep'],
  shield: ['guard_parry', 'charge'],
};

const properties = {
  light_slash: ['attack', 0, 2, 800], heavy_cleave: ['attack', 0.8, 2.6, 4500],
  thrust: ['attack', 0, 2.5, 1000], charge: ['attack_charge', 2, 7, 3800],
  leap: ['attack_pounce', 2, 8, 5000], sweep: ['attack', 0, 3, 2500],
  projectile: ['attack', 3, 24, 1500], aoe_breath: ['attack_breath', 1, 12, 6500],
  guard_parry: ['special', 0, 2, 1800],
};
const natural = { unarmed: null, claw: 'claw', bite: 'jaw', tail: 'tail', breath: 'throat' };
const clipOverrides = { claw_light_slash: 'attack_claw_r', bite_thrust: 'attack_bite', tail_sweep: 'attack_tail_sweep' };
const tagClasses = { longsword: 'sword', cutlass: 'sword', longbow: 'bow', shortbow: 'bow',
  battleaxe: 'axe', shield: 'shield', spear: 'spear', dagger: 'dagger', staff: 'staff' };
const equipment = new Map(WEAPON_TOOL_INSTRUMENT_SPECS.map(item =>
  [item.id, tagClasses[item.tags.find(tag => Object.hasOwn(tagClasses, tag))]]));

// Use catalog IDs for move selection, never attach a gallery model as a wearable.
export function catalogLoadout(spec,biome,tier,actorId,roll) {
  if (!spec?.parts.includes('arm_r')) return [];
  const choices=[...equipment].filter(([,kind])=>kind && kind!=='shield' && spec.weaponClasses.includes(kind));
  if (!choices.length) return [];
  const [id,kind]=choices[Math.floor(roll(actorId+'/'+biome+'/loadout')*choices.length)];
  const shield=[...equipment].find(([,type])=>type==='shield');
  return tier>0 && kind!=='bow' && shield && spec.weaponClasses.includes('shield') ? [id,shield[0]] : [id];
}

function describe(weaponClass, archetype) {
  const [clip, minM, maxM, cooldownMs] = properties[archetype];
  const skillId = weaponClass + '_' + archetype;
  const requiredPart = Object.hasOwn(natural, weaponClass) ? natural[weaponClass]
    : weaponClass === 'shield' ? 'arm_l' : 'arm_r';
  return Object.freeze({ skillId, weaponClass, archetype, requiredPart,
    clip: clipOverrides[skillId] ?? clip, minM, maxM, cooldownMs,
    cost: archetype === 'guard_parry' ? 'reaction' : 'action' });
}

export const MOVE_MATRIX = Object.freeze(Object.fromEntries(Object.entries(combinations)
  .map(([weapon, types]) => [weapon, Object.freeze(types.map(type => describe(weapon, type))) ])));

const preferences = {
  pin: 'charge', flank: 'light_slash', cover: 'projectile', sapper: 'sweep',
  reinforce: 'guard_parry', cornered: 'thrust',
};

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

const isFinitePos = p => Boolean(p && Number.isFinite(p.x) && Number.isFinite(p.y ?? 0) && Number.isFinite(p.z));

// Returns all currently legal ecology moves for an actor, sorted by tactical role
// score descending and skillId ascending by Unicode code point.
// ready is authoritative for registration, cooldowns and the actor's current service budget.
export function listLegalMoves({
  actor,
  target = null,
  moves = MOVE_MATRIX,
  ready,
  role = null,
  ignoreRange = false,
  maxDistance = null,
}) {
  if (!actor || actor.alive !== true || (Number.isFinite(actor.hpRatio) && actor.hpRatio <= 0)) {
    return Object.freeze([]);
  }
  if (actor.incapacitated === true || actor.controlled === false || actor.interrupted === true || !ready) {
    return Object.freeze([]);
  }
  if (!ignoreRange && (!target || target.alive === false || !isFinitePos(actor.pos) || !isFinitePos(target.pos))) {
    return Object.freeze([]);
  }
  if (ignoreRange && target && target.alive === false) {
    return Object.freeze([]);
  }
  const d = !ignoreRange && target && isFinitePos(actor.pos) && isFinitePos(target.pos)
    ? Math.hypot(actor.pos.x - target.pos.x, (actor.pos.y ?? 0) - (target.pos.y ?? 0), actor.pos.z - target.pos.z)
    : null;
  const maxAllowed = Number.isFinite(maxDistance) && maxDistance >= 0 ? maxDistance : null;
  const parts = Array.isArray(actor.parts) ? actor.parts : [];
  const brokenParts = Array.isArray(actor.brokenParts) ? actor.brokenParts : [];
  const equippedIds = Array.isArray(actor.equippedIds) ? actor.equippedIds : [];
  const availableActions = Array.isArray(actor.availableActions) ? actor.availableActions : [];
  const weaponClasses = Array.isArray(actor.weaponClasses) ? actor.weaponClasses : null;
  const intact = id => !id || (parts.includes(id) && !brokenParts.includes(id));
  const candidates = Array.isArray(moves) ? moves : (moves && typeof moves === 'object' ? Object.values(moves).flat() : []);
  const scored = [];
  for (const move of candidates) {
    if (!move || typeof move !== 'object') continue;
    const { weaponClass, archetype, skillId, requiredPart, clip } = move;
    if (typeof skillId !== 'string' || !skillId) continue;
    if (!Object.hasOwn(combinations, weaponClass) || !combinations[weaponClass].includes(archetype)) continue;
    if (weaponClasses && !weaponClasses.includes(weaponClass)) continue;
    if (!Object.hasOwn(natural, weaponClass) && !equippedIds.some(id =>
      move.itemId ? id === move.itemId : (equipment.get(id) ?? id) === weaponClass)) continue;
    if (!intact(requiredPart) || !intact(natural[weaponClass]) ||
        (archetype === 'leap' && parts.includes('wing') && !intact('wing')) ||
        (weaponClass === 'bow' && !intact('arm_l'))) continue;
    if (!ignoreRange) {
      if (!(Number.isFinite(move.minM) && Number.isFinite(move.maxM) && move.minM <= d && d <= move.maxM)) continue;
      if (maxAllowed !== null && d > maxAllowed) continue;
    } else if (maxAllowed !== null && Number.isFinite(move.minM) && move.minM > maxAllowed) {
      continue;
    }
    if (!Object.hasOwn(actionNames, clip) ||
        !availableActions.includes(clip) || !ready(actor.actorId, skillId)) continue;
    const baseScore = Number.isFinite(move.score) ? move.score : 0;
    const score = baseScore + Number(preferences[role] === archetype);
    scored.push({ move, score });
  }
  scored.sort((a, b) => (b.score - a.score) || compareCodePoint(a.move.skillId, b.move.skillId));
  return Object.freeze(scored.map(entry => entry.move));
}

// ready is authoritative for registration, cooldowns and the actor's current service budget.
export function selectMove({ actor, target, moves = MOVE_MATRIX, ready, role }) {
  return listLegalMoves({ actor, target, moves, ready, role })[0] ?? null;
}
