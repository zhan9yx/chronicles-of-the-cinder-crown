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

// ready is authoritative for registration, cooldowns and the actor's current service budget.
export function selectMove({ actor, target, moves = MOVE_MATRIX, ready, role }) {
  if (!actor.alive || !target || target.alive === false || !ready) return null;
  const d = Math.hypot(actor.pos.x - target.pos.x, actor.pos.y - target.pos.y, actor.pos.z - target.pos.z);
  const intact = id => !id || (actor.parts.includes(id) && !actor.brokenParts.includes(id));
  const candidates = Array.isArray(moves) ? moves : Object.values(moves).flat();
  let best = null;
  let top = -Infinity;
  for (const move of candidates) {
    const { weaponClass, archetype, skillId, requiredPart, clip } = move;
    if (!Object.hasOwn(combinations, weaponClass) || !combinations[weaponClass].includes(archetype)) continue;
    if (actor.weaponClasses && !actor.weaponClasses.includes(weaponClass)) continue;
    if (!Object.hasOwn(natural, weaponClass) && !actor.equippedIds.some(id =>
      move.itemId ? id === move.itemId : (equipment.get(id) ?? id) === weaponClass)) continue;
    if (!intact(requiredPart) || !intact(natural[weaponClass]) ||
        (archetype === 'leap' && actor.parts.includes('wing') && !intact('wing')) ||
        (weaponClass === 'bow' && !intact('arm_l'))) continue;
    if (!(move.minM <= d && d <= move.maxM) || !Object.hasOwn(actionNames, clip) ||
        !actor.availableActions.includes(clip) || !ready(actor.actorId, skillId)) continue;
    const score = (move.score ?? 0) + Number(preferences[role] === archetype);
    if (score > top || (score === top && skillId < best.skillId)) {
      best = move;
      top = score;
    }
  }
  return best;
}
