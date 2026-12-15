import { listAllActions, getAction } from '../CombatActionRegistry.js';
import { compileSkills } from './HybridSkillCatalog.js';
import { MOVE_MATRIX } from '../../ai/ecology/MoveRepertoire.js';

// A pose, an AI intent and a rules action have different namespaces. Only the last
// one spends resources. Content can add mappings without teaching the service about rigs.
export function createEncounterCatalog(extra = []) {
  const catalog = compileSkills();
  const definitions = [];
  function add(skillId, actionId, clip, overrides = {}) {
    definitions.push({skillId, actionId, clip, domain:'registered', windupMs:320,
      activeMs:180, recoveryMs:540, cancelAfterMs:500, ...overrides});
  }
  for (const a of listAllActions()) {
    if (catalog.has(a.id)) continue;
    add(a.id,a.id,a.school || a.level ? 'cast' : a.cost === 'reaction' ? 'guard' : 'attack',
      a.cost === 'reaction' ? {windupMs:0} : {});
  }
  for (const [key,id] of Object.entries({
    attack:'basic_melee', burst:'cleave_strike', heal:'healing_word',
    group_heal:'mass_healing_word', interrupt:'counterspell', root:'entangle',
  })) if (!getAction(key) && !catalog.has(key)) add(key,id,['attack','burst'].includes(key)?'attack':'cast');
  for (const move of Object.values(MOVE_MATRIX).flat()) {
    const actionId = {projectile:'basic_ranged',aoe_breath:'fire_bolt',guard_parry:'shield_reaction'}[move.archetype]
      ?? 'basic_melee';
    add(move.skillId,actionId,move.clip,{domain:'ecology',cooldownMs:move.cooldownMs,
      ...(move.requiredPart ? {requiredPart:move.requiredPart} : {})});
  }
  for (const [id,skill] of compileSkills([...definitions,...extra])) {
    if (catalog.has(id)) throw RangeError('Duplicate encounter skill '+id);
    catalog.set(id,skill);
  }
  return catalog;
}

export function combatActor(unit, slot) {
  if (!unit?.position) return null;
  return {
    actorId:unit.id, pos:{...unit.position}, alive:unit.hp>0, hpRatio:unit.hp/Math.max(1,unit.maxHp),
    controller:slot?.controller ?? (unit.isPlayer?'human':'npc_ai'), peerId:slot?.peerId ?? null,
    role:slot?.role ?? unit.role ?? 'DPS', squadIndex:slot?.squadIndex ?? 0,
    knownActions:unit.knownActions ?? [], availableActions:unit.availableActions ?? [],
    equippedIds:unit.equippedIds ?? [], parts:unit.parts ?? [], brokenParts:unit.brokenParts ?? [],
    primaryJob:unit.classId, subJob:unit.subJob, stance:unit.stance, seedUnlocks:unit.seedUnlocks,
    partHp:unit.partHp, isBoss:unit.isBoss, link:unit.link,
  };
}
