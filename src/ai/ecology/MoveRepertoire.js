import { SPECIES_AUTHENTIC_CLIPS, actionNames, allActionNames } from '../../core/creature_motion/CreatureActions.js';
import { WEAPON_TOOL_INSTRUMENT_SPECS } from '../../content/packs/weapons_tools/catalogSpecs.js';
import { SPECIES_DOCTRINE_CLIP_FALLBACKS, getSpeciesDoctrine } from './SpeciesEcology.js';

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
const twoHandedItems = new Set(WEAPON_TOOL_INSTRUMENT_SPECS
  .filter(item => item.tags.includes('two_handed') || item.tags.includes('two_handed_bow'))
  .map(item => item.id));

const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const ROLE_LOADOUT_PROFILES = Object.freeze({
  none: Object.freeze({ tiers: null, shield: 'optional' }),
  warrior: Object.freeze({ tiers: Object.freeze([Object.freeze(['sword', 'axe', 'spear'])]), shield: 'never' }),
  tank: Object.freeze({ tiers: Object.freeze([Object.freeze(['sword', 'axe', 'spear'])]), shield: 'prefer' }),
  archer: Object.freeze({ tiers: Object.freeze([Object.freeze(['bow'])]), shield: 'never' }),
  assassin: Object.freeze({
    tiers: Object.freeze([Object.freeze(['dagger']), Object.freeze(['sword'])]),
    shield: 'never',
  }),
  mage: Object.freeze({
    tiers: Object.freeze([Object.freeze(['staff']), Object.freeze(['dagger'])]),
    shield: 'never',
  }),
  healer: Object.freeze({
    tiers: Object.freeze([Object.freeze(['staff']), Object.freeze(['sword', 'dagger'])]),
    shield: 'optional',
  }),
});
const ROLE_MOVE_ARCHETYPES = Object.freeze({
  warrior: new Set(['heavy_cleave', 'charge', 'thrust', 'sweep', 'light_slash']),
  tank: new Set(['guard_parry', 'charge']),
  archer: new Set(['projectile']),
  assassin: new Set(['light_slash', 'thrust', 'leap']),
  mage: new Set(['projectile', 'aoe_breath', 'sweep']),
  healer: new Set(['guard_parry']),
});
const ROLE_MOVE_WEAPONS = Object.freeze({
  warrior: new Set(['sword', 'axe', 'spear']),
  tank: new Set(['shield']),
  archer: new Set(['bow']),
  assassin: new Set(['dagger']),
  mage: new Set(['staff', 'breath']),
  healer: new Set(['staff']),
});
const VALID_ROLE_ID_RE = /^[a-z][a-z0-9_]{0,63}$/;
const hasOwn = (obj, key) => Object.prototype.hasOwnProperty.call(obj, key);

function isPlainRecord(value) {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) return false;
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

function readOwnData(obj, key) {
  if (!obj || typeof obj !== 'object' || DANGEROUS_KEYS.has(key)) return { ok: false, present: false, value: undefined };
  const desc = Object.getOwnPropertyDescriptor(obj, key);
  if (!desc) return { ok: true, present: false, value: undefined };
  if (!desc.enumerable || !hasOwn(desc, 'value')) return { ok: false, present: true, value: undefined };
  return { ok: true, present: true, value: desc.value };
}

function isTwoHanded(id, kind) {
  return kind === 'bow' || twoHandedItems.has(id);
}

function normalizeHand(raw) {
  if (typeof raw !== 'string') return null;
  const lower = raw.trim().toLowerCase();
  if (lower === 'l' || lower === 'left' || lower === 'arm_l' || lower === 'hand_l' || lower === 'offhand') return 'L';
  if (lower === 'r' || lower === 'right' || lower === 'arm_r' || lower === 'hand_r' || lower === 'mainhand') return 'R';
  return null;
}

function extractSlotId(raw) {
  if (typeof raw === 'string') return raw.trim() ? raw.trim() : null;
  if (!isPlainRecord(raw)) return null;
  const idField = readOwnData(raw, 'id');
  return idField.ok && typeof idField.value === 'string' && idField.value.trim() ? idField.value.trim() : null;
}

function collectOccupiedHands(actor, equippedIds) {
  const occupied = new Map();
  const addRaw = raw => {
    if (!raw) return;
    if (Array.isArray(raw) || raw instanceof Set) {
      for (const item of raw) {
        const hand = normalizeHand(item);
        if (hand && !occupied.has(hand)) occupied.set(hand, true);
      }
      return;
    }
    if (!isPlainRecord(raw)) return;
    const keys = Reflect.ownKeys(raw);
    for (let i = 0; i < keys.length; i += 1) {
      const k = keys[i];
      if (typeof k !== 'string' || DANGEROUS_KEYS.has(k)) continue;
      const hand = normalizeHand(k);
      if (!hand) continue;
      const field = readOwnData(raw, k);
      if (!field.ok || !field.value) continue;
      occupied.set(hand, typeof field.value === 'string' ? field.value.trim() || true : true);
    }
  };
  addRaw(readOwnData(actor, 'occupiedHands').value);
  addRaw(readOwnData(actor, 'occupiedParts').value);
  const directOff = extractSlotId(readOwnData(actor, 'offHand').value);
  const eq = readOwnData(actor, 'equipped').value;
  const eqSlots = readOwnData(actor, 'equippedSlots').value;
  const slotOff = directOff
    ?? (isPlainRecord(eq) ? extractSlotId(readOwnData(eq, 'offHand').value) : null)
    ?? (isPlainRecord(eqSlots) ? extractSlotId(readOwnData(eqSlots, 'offHand').value) : null);
  if (slotOff && !occupied.has('L')) occupied.set('L', slotOff);
  if (Array.isArray(equippedIds)) {
    for (let i = 0; i < equippedIds.length; i += 1) {
      const id = equippedIds[i];
      if ((equipment.get(id) ?? id) === 'shield' && !occupied.has('L')) {
        occupied.set('L', id);
      }
    }
  }
  return occupied;
}

function holderConflicts(holder, weaponClass, matchedIds) {
  if (!holder) return false;
  if (holder === true) return true;
  if (typeof holder !== 'string') return true;
  if (holder === weaponClass || matchedIds.includes(holder)) return false;
  if ((equipment.get(holder) ?? holder) === weaponClass) return false;
  if (weaponClass === 'bow' && holder === 'arrow') return false;
  return true;
}

function hasHandConflict(actor, move, matchedIds, equippedIds) {
  const { weaponClass, requiredPart } = move;
  if (Object.hasOwn(natural, weaponClass)) return false;
  const needsTwo = weaponClass === 'bow' || matchedIds.some(id => twoHandedItems.has(id));
  const handsOccupied = readOwnData(actor, 'handsOccupied').value === true;
  const bothHandsFree = readOwnData(actor, 'bothHandsFree').value;
  if (needsTwo && (handsOccupied || bothHandsFree === false)) return true;
  if (handsOccupied && (requiredPart === 'arm_r' || requiredPart === 'arm_l')) return true;
  const occupied = collectOccupiedHands(actor, equippedIds);
  if (occupied.size === 0) return false;
  if (needsTwo) {
    return holderConflicts(occupied.get('L'), weaponClass, matchedIds) ||
      holderConflicts(occupied.get('R'), weaponClass, matchedIds);
  }
  const hand = requiredPart === 'arm_l' ? 'L' : (requiredPart === 'arm_r' ? 'R' : null);
  if (!hand) return false;
  return holderConflicts(occupied.get(hand), weaponClass, matchedIds);
}

function readSelection(raw, expectedActorId = null) {
  if (raw === undefined || raw === null) return null;
  if (!isPlainRecord(raw)) return null;
  const keys = Reflect.ownKeys(raw);
  for (let i = 0; i < keys.length; i += 1) {
    const k = keys[i];
    if (typeof k !== 'string' || DANGEROUS_KEYS.has(k)) return null;
    const desc = Object.getOwnPropertyDescriptor(raw, k);
    if (!desc || !desc.enumerable || !hasOwn(desc, 'value')) return null;
  }
  const okField = readOwnData(raw, 'ok');
  if (!okField.ok || (okField.present && okField.value !== true)) return null;
  const actorField = readOwnData(raw, 'actorId');
  if (!actorField.ok) return null;
  if (actorField.present && expectedActorId !== null && actorField.value !== expectedActorId) return null;
  const roleField = readOwnData(raw, 'roleId');
  if (!roleField.ok || !roleField.present || typeof roleField.value !== 'string' || !VALID_ROLE_ID_RE.test(roleField.value)) {
    return null;
  }
  const tagsField = readOwnData(raw, 'tags');
  if (tagsField.present && (!Array.isArray(tagsField.value) ||
      !tagsField.value.every(t => typeof t === 'string' && VALID_ROLE_ID_RE.test(t)))) {
    return null;
  }
  let weaponClasses = null;
  const wcField = readOwnData(raw, 'weaponClasses');
  if (wcField.present) {
    if (!Array.isArray(wcField.value) || !wcField.value.every(v => typeof v === 'string' && VALID_ROLE_ID_RE.test(v))) {
      return null;
    }
    weaponClasses = wcField.value;
  }
  const worldField = readOwnData(raw, 'worldId');
  const worldId = worldField.present && typeof worldField.value === 'string' && worldField.value.trim()
    ? worldField.value : null;
  const pvField = readOwnData(raw, 'policyVersion');
  const vField = readOwnData(raw, 'version');
  const rawVer = pvField.present ? pvField.value : (vField.present ? vField.value : 1);
  const policyVersion = typeof rawVer === 'number' && Number.isSafeInteger(rawVer) && rawVer >= 1 ? rawVer : 1;
  return { roleId: roleField.value, weaponClasses, worldId, policyVersion };
}

function sampleUnit(roll, keyTuple) {
  if (typeof roll !== 'function') return null;
  let u;
  try {
    u = roll(JSON.stringify(keyTuple));
  } catch {
    return null;
  }
  if (typeof u !== 'number' || !Number.isFinite(u) || u < 0 || u >= 1) return null;
  return u === 0 ? 0 : u;
}

function roleMoveBonus(selection, move) {
  if (!selection || selection.roleId === 'none') return 0;
  let bonus = 0;
  const archetypes = ROLE_MOVE_ARCHETYPES[selection.roleId];
  if (archetypes && archetypes.has(move.archetype)) bonus += 1;
  const weapons = ROLE_MOVE_WEAPONS[selection.roleId];
  if (weapons && weapons.has(move.weaponClass)) bonus += 0.5;
  return bonus;
}

const SPECIES_MOVE_PREFS = Object.freeze({
  wolf: Object.freeze({ archetypes: new Set(['leap', 'thrust']), closeMaxM: null }),
  werewolf: Object.freeze({ archetypes: new Set(['leap', 'thrust']), closeMaxM: null }),
  bear: Object.freeze({ archetypes: new Set(['light_slash', 'thrust']), closeMaxM: null }),
  wild_boar: Object.freeze({ archetypes: new Set(['charge']), closeMaxM: null }),
  slime: Object.freeze({ archetypes: new Set(['charge']), closeMaxM: null }),
  cave_spider: Object.freeze({ archetypes: new Set(['thrust', 'leap']), closeMaxM: null }),
  silversilk_spider: Object.freeze({ archetypes: new Set(['thrust', 'leap']), closeMaxM: null }),
  giant_bat: Object.freeze({ archetypes: new Set(['leap', 'thrust']), closeMaxM: null }),
  lizardfolk: Object.freeze({ archetypes: new Set(['projectile']), closeArchetypes: new Set(['sweep']), closeMaxM: 2.8 }),
  zombie: Object.freeze({ archetypes: new Set(['thrust', 'light_slash']), closeMaxM: null }),
  ghoul: Object.freeze({ archetypes: new Set(['thrust', 'light_slash']), closeMaxM: null }),
  ogre: Object.freeze({ archetypes: new Set(['heavy_cleave', 'charge']), closeMaxM: null }),
  troll: Object.freeze({ archetypes: new Set(['heavy_cleave', 'charge']), closeMaxM: null }),
  bandit: Object.freeze({ archetypes: new Set(['projectile', 'light_slash']), closeMaxM: null }),
  giant_rat: Object.freeze({ archetypes: new Set(['thrust', 'leap']), closeMaxM: null }),
  goatman: Object.freeze({ archetypes: new Set(['charge', 'heavy_cleave']), closeMaxM: null }),
  goblin: Object.freeze({ archetypes: new Set(['light_slash', 'projectile']), closeMaxM: null }),
  kobold: Object.freeze({ archetypes: new Set(['thrust', 'projectile']), closeMaxM: null }),
  orc: Object.freeze({ archetypes: new Set(['charge', 'heavy_cleave']), closeMaxM: null }),
  boarfolk: Object.freeze({ archetypes: new Set(['charge', 'heavy_cleave']), closeMaxM: null }),
  skeleton: Object.freeze({ archetypes: new Set(['guard_parry', 'thrust']), closeMaxM: null }),
  antfolk: Object.freeze({ archetypes: new Set(['thrust', 'charge']), closeMaxM: null }),
  dragonkin: Object.freeze({ archetypes: new Set(['aoe_breath', 'sweep']), closeMaxM: null }),
  dryad: Object.freeze({ archetypes: new Set(['sweep', 'projectile']), closeMaxM: null }),
  ghost: Object.freeze({ archetypes: new Set(['leap', 'light_slash']), closeMaxM: null }),
  griffin: Object.freeze({ archetypes: new Set(['leap', 'light_slash']), closeMaxM: null }),
  harpy: Object.freeze({ archetypes: new Set(['leap', 'light_slash']), closeMaxM: null }),
  man_eating_plant: Object.freeze({ archetypes: new Set(['thrust', 'sweep']), closeMaxM: null }),
  snow_leopard: Object.freeze({ archetypes: new Set(['leap', 'light_slash']), closeMaxM: null }),
  treant: Object.freeze({ archetypes: new Set(['charge', 'heavy_cleave']), closeMaxM: null }),
  vampire: Object.freeze({ archetypes: new Set(['thrust', 'light_slash']), closeMaxM: null }),
  wind_sprite: Object.freeze({ archetypes: new Set(['projectile', 'sweep']), closeMaxM: null }),
  crow: Object.freeze({ archetypes: new Set(['leap', 'thrust']), closeMaxM: null }),
  fire_elemental: Object.freeze({ archetypes: new Set(['aoe_breath', 'charge']), closeMaxM: null }),
  ice_elemental: Object.freeze({ archetypes: new Set(['aoe_breath', 'guard_parry']), closeMaxM: null }),
});

function speciesMoveBonus(actor, move, distanceM) {
  const doctrine = getSpeciesDoctrine(actor?.speciesId ?? actor?.species);
  if (!doctrine || !hasOwn(SPECIES_MOVE_PREFS, doctrine.speciesId)) return 0;
  const pref = SPECIES_MOVE_PREFS[doctrine.speciesId];
  if (pref.closeMaxM !== null && Number.isFinite(distanceM) && distanceM <= pref.closeMaxM && pref.closeArchetypes) {
    return pref.closeArchetypes.has(move.archetype) ? 0.25 : 0;
  }
  return pref.archetypes.has(move.archetype) ? 0.25 : 0;
}

// Use catalog IDs for move selection, never attach a gallery model as a wearable.
export function catalogLoadout(spec, biome, tier, actorId, roll, selection = undefined) {
  const parts = Array.isArray(spec?.parts) ? spec.parts : [];
  const allowed = Array.isArray(spec?.weaponClasses) ? spec.weaponClasses : [];
  if (selection === undefined || selection === null) {
    if (!parts.includes('arm_r')) return [];
    const choices = [...equipment].filter(([, kind]) => kind && kind !== 'shield' && allowed.includes(kind));
    if (!choices.length) return [];
    const [id, kind] = choices[Math.floor(roll(actorId + '/' + biome + '/loadout') * choices.length)];
    const shield = [...equipment].find(([, type]) => type === 'shield');
    return tier > 0 && kind !== 'bow' && shield && allowed.includes('shield') ? [id, shield[0]] : [id];
  }
  const parsed = readSelection(selection, typeof actorId === 'string' ? actorId : null);
  if (!parsed) return [];
  const hasArmR = parts.includes('arm_r');
  const hasArmL = parts.includes('arm_l');
  const canWield = (id, kind) => Boolean(
    kind && kind !== 'shield' && allowed.includes(kind) && hasArmR && (!isTwoHanded(id, kind) || hasArmL)
  );
  const profile = hasOwn(ROLE_LOADOUT_PROFILES, parsed.roleId) ? ROLE_LOADOUT_PROFILES[parsed.roleId] : null;
  let primaryPool = [];
  if (profile) {
    if (profile.tiers === null) {
      primaryPool = [...equipment].filter(([id, kind]) => canWield(id, kind));
    } else {
      for (let i = 0; i < profile.tiers.length; i += 1) {
        const tierKinds = profile.tiers[i];
        const matched = [...equipment].filter(([id, kind]) => tierKinds.includes(kind) && canWield(id, kind));
        if (matched.length > 0) {
          primaryPool = matched;
          break;
        }
      }
    }
  } else if (parsed.weaponClasses) {
    primaryPool = [...equipment].filter(([id, kind]) => parsed.weaponClasses.includes(kind) && canWield(id, kind));
  } else {
    return [];
  }
  primaryPool.sort((a, b) => compareCodePoint(a[0], b[0]));
  const shields = hasArmL && allowed.includes('shield')
    ? [...equipment].filter(([, kind]) => kind === 'shield').sort((a, b) => compareCodePoint(a[0], b[0]))
    : [];
  const speciesKey = typeof spec?.speciesId === 'string' ? spec.speciesId : null;
  const biomeKey = typeof biome === 'string' ? biome : null;
  const out = [];
  let primaryTwoHanded = false;
  if (primaryPool.length > 0) {
    const u = sampleUnit(roll, [
      'role_loadout', parsed.policyVersion, parsed.worldId, actorId, speciesKey, biomeKey, parsed.roleId, 'primary',
    ]);
    if (u === null) return [];
    const [id, kind] = primaryPool[Math.floor(u * primaryPool.length)];
    out.push(id);
    primaryTwoHanded = isTwoHanded(id, kind);
  }
  const shieldMode = profile ? profile.shield : 'never';
  const wantShield = !primaryTwoHanded && shields.length > 0 && (
    shieldMode === 'prefer' || (shieldMode === 'optional' && tier > 0 && out.length > 0)
  );
  if (wantShield) {
    const u = sampleUnit(roll, [
      'role_loadout', parsed.policyVersion, parsed.worldId, actorId, speciesKey, biomeKey, parsed.roleId, 'offhand',
    ]);
    if (u === null) return [];
    out.push(shields[Math.floor(u * shields.length)][0]);
  }
  return out;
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
  selection = null,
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
  const parsedSelection = readSelection(selection, typeof actor.actorId === 'string' ? actor.actorId : null);
  const candidates = Array.isArray(moves) ? moves : (moves && typeof moves === 'object' ? Object.values(moves).flat() : []);
  const scored = [];
  for (const move of candidates) {
    if (!move || typeof move !== 'object') continue;
    const { weaponClass, archetype, skillId, requiredPart, clip } = move;
    if (typeof skillId !== 'string' || !skillId) continue;
    if (!Object.hasOwn(combinations, weaponClass) || !combinations[weaponClass].includes(archetype)) continue;
    if (weaponClasses && !weaponClasses.includes(weaponClass)) continue;
    const matchedIds = Object.hasOwn(natural, weaponClass)
      ? []
      : equippedIds.filter(id => (move.itemId ? id === move.itemId : (equipment.get(id) ?? id) === weaponClass));
    if (!Object.hasOwn(natural, weaponClass) && matchedIds.length === 0) continue;
    const needsBothHands = weaponClass === 'bow' || matchedIds.some(id => twoHandedItems.has(id));
    if (!intact(requiredPart) || !intact(natural[weaponClass]) ||
        (archetype === 'leap' && parts.includes('wing') && !intact('wing')) ||
        (needsBothHands && (!intact('arm_l') || !intact('arm_r')))) continue;
    if (hasHandConflict(actor, move, matchedIds, equippedIds)) continue;
    if (!ignoreRange) {
      if (!(Number.isFinite(move.minM) && Number.isFinite(move.maxM) && move.minM <= d && d <= move.maxM)) continue;
      if (maxAllowed !== null && d > maxAllowed) continue;
    } else if (maxAllowed !== null && Number.isFinite(move.minM) && move.minM > maxAllowed) {
      continue;
    }
    const clipKnown = Object.hasOwn(allActionNames, clip) || Object.hasOwn(SPECIES_DOCTRINE_CLIP_FALLBACKS, clip);
    const clipValid = clipKnown && (
      availableActions.includes(clip) ||
      (Object.hasOwn(SPECIES_AUTHENTIC_CLIPS, clip) && availableActions.includes(SPECIES_AUTHENTIC_CLIPS[clip].fallback)) ||
      (Object.hasOwn(SPECIES_DOCTRINE_CLIP_FALLBACKS, clip) && availableActions.includes(SPECIES_DOCTRINE_CLIP_FALLBACKS[clip]))
    );
    if (!clipValid || !ready(actor.actorId, skillId)) continue;
    const baseScore = Number.isFinite(move.score) ? move.score : 0;
    const score = baseScore + Number(preferences[role] === archetype) + roleMoveBonus(parsedSelection, move) + speciesMoveBonus(actor, move, d);
    scored.push({ move, score });
  }
  scored.sort((a, b) => (b.score - a.score) || compareCodePoint(a.move.skillId, b.move.skillId));
  return Object.freeze(scored.map(entry => entry.move));
}

// ready is authoritative for registration, cooldowns and the actor's current service budget.
export function selectMove({ actor, target, moves = MOVE_MATRIX, ready, role, selection = null }) {
  return listLegalMoves({ actor, target, moves, ready, role, selection })[0] ?? null;
}
