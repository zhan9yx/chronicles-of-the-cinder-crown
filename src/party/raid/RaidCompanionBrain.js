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

const MECHANIC_SHAPES = new Set(['stack', 'spread', 'tether']);
const SEVERITY = Object.freeze({ CRITICAL: 3, HIGH: 2, INFO: 1 });
const ROLE_PASS_ORDER = Object.freeze({ SUPPORT: 0, CC: 0, TANK: 1, HEALER: 2, DPS: 3 });

const clamp01 = v => (v < 0 ? 0 : v > 1 ? 1 : v);
const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const offset = (p, angle, r) => ({ x: p.x + Math.cos(angle) * r, y: p.y, z: p.z + Math.sin(angle) * r });
const isFinitePos = p => Boolean(p && Number.isFinite(p.x) && Number.isFinite(p.y) && Number.isFinite(p.z));
const isAlive = a => Boolean(a && a.alive && Number.isFinite(a.hpRatio) && a.hpRatio > 0);
const isDisconnected = a => Boolean(a && (a.connected === false || a.disconnected === true));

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

const byActor = (a, b) => compareCodePoint(a.actorId, b.actorId);

function isIncapacitated(actor) {
  if (!actor || typeof actor !== 'object') return true;
  if (actor.incapacitated === true || actor.interrupted === true || actor.controlled === false) return true;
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

function isTargetVisible(actor, target, { isEnemy, requiresLOS = true, canSee = null } = {}) {
  if (!target || !isFinitePos(target.pos)) return false;
  if (target.actorId === actor.actorId) return true;
  if (target.visible === false || target.occluded === true) return false;
  if (isEnemy && (target.hidden === true || target.isStealth === true)) return false;
  if (requiresLOS) {
    if (target.inLos === false || target.lineOfSight === false) return false;
    if (actor.domainId != null && target.domainId != null && actor.domainId !== target.domainId) return false;
    if (actor.floorId != null && target.floorId != null && actor.floorId !== target.floorId) return false;
  }
  if (typeof canSee === 'function' && canSee(actor.actorId, target.actorId, { isEnemy, requiresLOS }) === false) {
    return false;
  }
  return true;
}

function isCastActive(enemy, simMs) {
  const c = enemy?.cast;
  if (!c || c.interruptible !== true) return false;
  if (Number.isFinite(c.resolvesAtMs) && c.resolvesAtMs <= simMs) return false;
  return true;
}

function castInstanceKey(enemy) {
  const c = enemy?.cast;
  if (!c) return null;
  const raw = c.instanceId ?? c.id ?? c.commandId;
  if (typeof raw === 'string' && raw.length > 0) return enemy.actorId + ':' + raw;
  const skill = c.skillId ?? c.name ?? '';
  const stamp = Number.isFinite(c.startedAtMs)
    ? c.startedAtMs
    : (Number.isFinite(c.resolvesAtMs) ? c.resolvesAtMs : 0);
  return enemy.actorId + ':' + skill + ':' + stamp;
}

function lethalDebuffCount(actor) {
  const active = Array.isArray(actor?.activeDebuffs)
    ? actor.activeDebuffs.filter(d => d && d.lethal === true).length
    : 0;
  return Math.max(actor?.lethalDebuff === true ? 1 : 0, active);
}

function vulnerabilityStacks(actor) {
  const v = actor?.vulnerabilityStacks ?? actor?.tankBusterStacks ?? 0;
  return Number.isFinite(v) ? v : 0;
}

export function requiredParticipants(base, living) {
  return Math.max(0, Math.min(Math.trunc(base), Math.trunc(living)));
}

function decision(actor, kind = 'idle', destination = null, action = null, clip = null) {
  return {
    actorId: actor.actorId,
    kind,
    anchorId: null,
    destination: destination ? { x: destination.x, y: destination.y, z: destination.z } : null,
    clip: clip ?? action?.skillId ?? (destination ? 'walk' : 'idle'),
    action,
    dialogue: null,
  };
}

function actorHealth(target, alloc) {
  const hasMax = Number.isFinite(target.maxHp) && target.maxHp > 0;
  const maxHp = hasMax ? target.maxHp : 100;
  const hp = hasMax && Number.isFinite(target.hp)
    ? Math.max(0, Math.min(maxHp, target.hp))
    : clamp01(target.hpRatio) * maxHp;
  const incoming = alloc?.incomingHeal.get(target.actorId) ?? 0;
  const incomingCount = alloc?.incomingHealCount.get(target.actorId) ?? 0;
  const deficit = Math.max(0, maxHp - hp);
  const remainingDeficit = Math.max(0, deficit - incoming);
  const projectedRatio = Math.min(1, (hp + incoming) / maxHp);
  return { hp, maxHp, incoming, incomingCount, deficit, remainingDeficit, projectedRatio };
}

function resolveHealEstimate(amount, caster, target, ratioFallback) {
  if (Number.isFinite(amount) && amount > 0) return amount;
  if (Number.isFinite(caster?.healPower) && caster.healPower > 0) return caster.healPower;
  const maxHp = Number.isFinite(target?.maxHp) && target.maxHp > 0 ? target.maxHp : 100;
  return Math.max(1, maxHp * ratioFallback);
}

function recordIncomingHeal(alloc, target, amount, caster, ratioFallback = 0.35) {
  if (!alloc || !target) return;
  const effective = resolveHealEstimate(amount, caster, target, ratioFallback);
  alloc.incomingHeal.set(target.actorId, (alloc.incomingHeal.get(target.actorId) ?? 0) + effective);
  alloc.incomingHealCount.set(target.actorId, (alloc.incomingHealCount.get(target.actorId) ?? 0) + 1);
}

function createAllocations(queuedActions, members, enemies, simMs) {
  const alloc = {
    incomingHeal: new Map(),
    incomingHealCount: new Map(),
    cleanses: new Map(),
    resurrects: new Set(),
    interrupts: new Set(),
    taunts: new Set(),
    mitigations: new Set(),
    hastes: new Set(),
    manaRestores: new Set(),
    roots: new Set(),
    spreadPoints: new Map(),
  };
  if (!Array.isArray(queuedActions) || queuedActions.length === 0) return alloc;
  const memberMap = new Map(members.map(m => [m.actorId, m]));
  const enemyMap = new Map(enemies.map(e => [e.actorId, e]));
  for (let i = 0; i < queuedActions.length; i += 1) {
    const q = queuedActions[i];
    if (!q || typeof q !== 'object') continue;
    const roles = Array.isArray(q.roles) ? q.roles : (q.skillId ? [q.skillId] : []);
    const targetId = Array.isArray(q.targetIds) && q.targetIds.length > 0 ? q.targetIds[0] : null;
    const caster = memberMap.get(q.actorId) ?? null;
    if (roles.includes('resurrect') && targetId) alloc.resurrects.add(targetId);
    if (roles.includes('cleanse') && targetId) {
      alloc.cleanses.set(targetId, (alloc.cleanses.get(targetId) ?? 0) + 1);
    }
    if (roles.includes('group_heal')) {
      const targetSquad = targetId ? (memberMap.get(targetId)?.squadIndex ?? q.squadIndex) : q.squadIndex;
      for (const m of members) {
        if (isAlive(m) && (targetSquad == null || m.squadIndex === targetSquad)) {
          recordIncomingHeal(alloc, m, q.estimatedHeal, caster, 0.25);
        }
      }
    } else if (roles.includes('heal') && targetId) {
      const target = memberMap.get(targetId);
      if (target && isAlive(target)) recordIncomingHeal(alloc, target, q.estimatedHeal, caster, 0.35);
    }
    if (roles.includes('interrupt') && targetId) {
      const enemy = enemyMap.get(targetId);
      if (enemy && isCastActive(enemy, simMs)) alloc.interrupts.add(castInstanceKey(enemy));
    }
    if (roles.includes('taunt') && targetId) alloc.taunts.add(targetId);
    if (roles.includes('mitigation') && targetId) alloc.mitigations.add(targetId);
    if (roles.includes('haste') && targetId) alloc.hastes.add(targetId);
    if (roles.includes('restore_mana') && targetId) alloc.manaRestores.add(targetId);
    if (roles.includes('root') && targetId) alloc.roots.add(targetId);
  }
  return alloc;
}

// Return possible exits in the XZ plane. The origin of a line is its near end.
function exits(t, p) {
  const o = t.origin;
  if (!isFinitePos(o) || !isFinitePos(p)) return [];
  const d = distance(o, p);
  const theta = Math.atan2(p.z - o.z, p.x - o.x);
  const r = t.radiusM;
  const inner = t.innerM ?? 0;
  const margin = 0.25;
  if (t.shape === 'line') {
    const dir = t.dir ?? { x: 0, z: 1 };
    const axis = Math.atan2(dir.z, dir.x);
    const along = d * Math.cos(theta - axis);
    const across = d * Math.sin(theta - axis);
    if (along < -1e-8 || along > inner + 1e-8 || Math.abs(across) > r + 1e-8) return [];
    return [
      offset(p, axis, -along - margin),
      offset(p, axis, inner - along + margin),
      offset(p, axis + Math.PI / 2, r - across + margin),
      offset(p, axis + Math.PI / 2, -r - across - margin),
    ];
  }
  if (d > r || (t.shape === 'ring' && d < inner)) return [];
  const choices = [offset(o, theta, r + margin)];
  if (t.shape === 'ring' && inner > 0) choices.push(offset(o, theta, Math.max(0, inner - margin)));
  if (t.shape === 'cone' && t.angleRad < 2 * Math.PI) {
    const dir = t.dir ?? { x: 0, z: 1 };
    const axis = Math.atan2(dir.z, dir.x);
    const half = t.angleRad / 2;
    if (d > 0 && Math.cos(theta - axis) < Math.cos(half) - 1e-8) return [];
    for (const sign of [-1, 1]) {
      const edge = axis + sign * half;
      const foot = offset(o, edge, Math.max(0, d * Math.cos(theta - edge)));
      choices.push(offset(foot, edge + sign * Math.PI / 2, margin));
    }
  }
  return choices;
}

function comparePoints(a, b, origin) {
  return distance(origin, a) - distance(origin, b) || a.x - b.x || a.z - b.z;
}

function findSpreadDestination(t, actor, index, count, safe, alloc) {
  const baseRadius = Math.max(4.6, t.radiusM + 0.5, 4.6 / (2 * Math.sin(Math.PI / count)));
  const taken = alloc?.spreadPoints.get(t.id) ?? [];
  const clearOfTaken = p => taken.every(q => q.actorId === actor.actorId || distance(p, q) >= 4.5);
  const primary = offset(t.origin, 2 * Math.PI * index / count, baseRadius);
  if (safe(primary) && clearOfTaken(primary)) return primary;
  const slots = Math.max(count * 2, 24);
  for (const ringStep of [0, 1, 2, 4, 8, 12]) {
    const r = baseRadius + ringStep * 2.5;
    for (let k = 0; k < slots; k += 1) {
      const cand = offset(t.origin, 2 * Math.PI * ((index * 2 + k) % slots) / slots, r);
      if (safe(cand) && clearOfTaken(cand)) return cand;
    }
  }
  return null;
}

function findStackDestination(t, safe) {
  if (safe(t.origin)) return t.origin;
  const maxR = Math.max(0, (t.radiusM ?? 0) - 0.25);
  for (let r = 0.5; r <= maxR + 1e-8; r += 0.5) {
    const radius = Math.min(r, maxR);
    for (let i = 0; i < 16; i += 1) {
      const cand = offset(t.origin, i * Math.PI / 8, radius);
      if (safe(cand)) return cand;
    }
  }
  return null;
}

function findTetherDestination(t, index, count, safe) {
  const baseRadius = (t.radiusM ?? 0) + 0.5;
  const primary = offset(t.origin, 2 * Math.PI * index / count, baseRadius);
  if (safe(primary)) return primary;
  for (const ringStep of [0, 1, 2, 4, 8]) {
    const r = baseRadius + ringStep * 1.5;
    for (let i = 0; i < 16; i += 1) {
      const cand = offset(t.origin, (2 * Math.PI * index / count) + i * Math.PI / 8, r);
      if (safe(cand)) return cand;
    }
  }
  return null;
}

function survival(actor, group, telegraphs, callouts, { alloc = null, isWalkable = null } = {}) {
  const calls = new Map(callouts.map(c => [c.telegraphId, c]));
  const rank = t => SEVERITY[calls.get(t.id)?.severity] ?? 0;
  const sorted = [...telegraphs].sort((a, b) =>
    a.resolvesAtMs - b.resolvesAtMs || rank(b) - rank(a) || compareCodePoint(a.id, b.id));
  const hazards = sorted.filter(t => !MECHANIC_SHAPES.has(t.shape));
  const walkable = p => isFinitePos(p) && (typeof isWalkable !== 'function' || isWalkable(p, actor.actorId) === true);
  const hazardFree = p => isFinitePos(p) && !hazards.some(t => exits(t, p).length);
  const safe = p => hazardFree(p) && walkable(p);
  const move = p => decision(actor, 'move', p);
  const options = hazards.flatMap(t => exits(t, actor.pos));
  if (options.length) {
    options.sort((a, b) => comparePoints(a, b, actor.pos));
    const nearest = options.find(safe);
    if (nearest) return move(nearest);
    // Overlapping hazards or obstacles can cover all direct exits.
    for (let r = 1; r <= 128; r *= 2) {
      for (let i = 0; i < 16; i += 1) {
        const pos = offset(actor.pos, i * Math.PI / 8, r);
        if (safe(pos)) return move(pos);
      }
    }
    const geometric = options.find(hazardFree);
    return move(geometric ?? options.at(-1));
  }
  const activeMembers = group.filter(a => !isDisconnected(a));
  for (const t of sorted) {
    if (!MECHANIC_SHAPES.has(t.shape)) continue;
    const call = calls.get(t.id);
    const ids = t.targetActorIds?.length ? t.targetActorIds : call?.targetActorIds;
    const members = activeMembers.filter(a => (!ids?.length || ids.includes(a.actorId))
      && (!call?.targetSquads?.length || a.squadIndex == null || call.targetSquads.includes(a.squadIndex)));
    const index = members.findIndex(a => a.actorId === actor.actorId);
    if (index < 0) continue;
    let goal = null;
    if (t.shape === 'spread') {
      if (members.length === 1) continue;
      goal = findSpreadDestination(t, actor, index, members.length, safe, alloc);
      if (goal && alloc) {
        let list = alloc.spreadPoints.get(t.id);
        if (!list) {
          list = [];
          alloc.spreadPoints.set(t.id, list);
        }
        list.push({ x: goal.x, y: goal.y, z: goal.z, actorId: actor.actorId });
      }
    } else if (t.shape === 'stack') {
      goal = findStackDestination(t, safe);
    } else if (t.shape === 'tether') {
      goal = findTetherDestination(t, index, members.length, safe);
    }
    if (goal && safe(goal)) return distance(actor.pos, goal) <= 0.02 ? decision(actor) : move(goal);
  }
  return null;
}

function compareSkillForRole(a, b, role, dist, wantPart) {
  const aExact = a.skillId === role ? 0 : 1;
  const bExact = b.skillId === role ? 0 : 1;
  if (aExact !== bExact) return aExact - bExact;
  if (role === 'resurrect') {
    const aDead = a.allowDead ? 0 : 1;
    const bDead = b.allowDead ? 0 : 1;
    if (aDead !== bDead) return aDead - bDead;
  }
  if ((role === 'heal' || role === 'group_heal') && dist !== null) {
    const aInRange = a.rangeM == null || dist <= a.rangeM ? 0 : 1;
    const bInRange = b.rangeM == null || dist <= b.rangeM ? 0 : 1;
    if (aInRange !== bInRange) return aInRange - bInRange;
  }
  const aDirect = a.isAlias ? 1 : 0;
  const bDirect = b.isAlias ? 1 : 0;
  if (aDirect !== bDirect) return aDirect - bDirect;
  if (role === 'burst') {
    if (wantPart) {
      const aPart = a.partImpact > 0 ? 0 : 1;
      const bPart = b.partImpact > 0 ? 0 : 1;
      if (aPart !== bPart) return aPart - bPart;
    }
    const dmgDiff = (b.estimatedDamage ?? 0) - (a.estimatedDamage ?? 0);
    if (dmgDiff !== 0) return dmgDiff;
  }
  const levelDiff = (a.level ?? 0) - (b.level ?? 0);
  if (levelDiff !== 0) return levelDiff;
  if (role === 'heal' || role === 'group_heal') {
    const healDiff = (b.estimatedHeal ?? 0) - (a.estimatedHeal ?? 0);
    if (healDiff !== 0) return healDiff;
  }
  return compareCodePoint(a.skillId, b.skillId);
}

function pickSkillForRole(actor, role, recipient, ready, reactionOnly, isEnemy, canSee, wantPart) {
  const dist = recipient && isFinitePos(actor.pos) && isFinitePos(recipient.pos)
    ? distance(actor.pos, recipient.pos)
    : null;
  if (Array.isArray(actor.skills)) {
    const matching = [];
    for (let i = 0; i < actor.skills.length; i += 1) {
      const s = actor.skills[i];
      if (!s || !Array.isArray(s.roles) || !s.roles.includes(role)) continue;
      if (reactionOnly && s.cost !== 'reaction') continue;
      if (recipient) {
        if (recipient.actorId === actor.actorId && s.allowSelf === false) continue;
        if (!isAlive(recipient) && s.allowDowned !== true && role !== 'resurrect') continue;
        if (recipient.reachable === false && s.rangeM != null && s.rangeM <= 2.5 && dist !== null && dist > s.rangeM) {
          continue;
        }
        if (!isTargetVisible(actor, recipient, { isEnemy, requiresLOS: s.requiresLOS !== false, canSee })) continue;
      }
      matching.push(s);
    }
    matching.sort((a, b) => compareSkillForRole(a, b, role, dist, wantPart));
    for (let i = 0; i < matching.length; i += 1) {
      const s = matching[i];
      if (typeof ready !== 'function' || ready(actor.actorId, s.skillId)) return s;
    }
    return null;
  }
  const permitted = actor.skillIds ?? actor.knownActions ?? actor.availableActions;
  if (!Array.isArray(permitted) || !permitted.includes(role)) return null;
  if (reactionOnly && role !== 'interrupt' && role !== 'counterspell') return null;
  if (recipient && !isTargetVisible(actor, recipient, { isEnemy, requiresLOS: true, canSee })) return null;
  if (typeof ready === 'function' && !ready(actor.actorId, role)) return null;
  return {
    skillId: role,
    actionId: role,
    clip: role,
    estimatedHeal: null,
    requiresLOS: true,
    allowDowned: role === 'resurrect' || role === 'heal',
  };
}

function makeCastHelper(actor, frame, ready, reactionOnly, canSee, boundary) {
  return (role, recipient, priority, { partId = null, isEnemy = false } = {}) => {
    if (!recipient) return null;
    const picked = pickSkillForRole(actor, role, recipient, ready, reactionOnly, isEnemy, canSee, Boolean(partId));
    if (!picked) return null;
    const action = {
      commandId: `raid:${actor.actorId}:${boundary}`,
      actorId: actor.actorId,
      skillId: picked.skillId,
      targetIds: [recipient.actorId],
      targetPoint: null,
      ...(partId ? { partId } : {}),
      simMs: frame.simMs,
      priority,
      expectedRevision: frame.revision,
    };
    return { proposal: decision(actor, 'combat', null, action, picked.clip ?? picked.skillId), skill: picked };
  };
}

function sortPatients(list, alloc, preferUncovered) {
  return [...list].sort((a, b) => {
    const ha = actorHealth(a, alloc);
    const hb = actorHealth(b, alloc);
    if (preferUncovered) {
      const ua = ha.incomingCount > 0 ? 1 : 0;
      const ub = hb.incomingCount > 0 ? 1 : 0;
      if (ua !== ub) return ua - ub;
    }
    return ha.projectedRatio - hb.projectedRatio || byActor(a, b);
  });
}

function findGroupHealSquad(actor, patients, alloc) {
  const own = patients.filter(a => a.squadIndex === actor.squadIndex && actorHealth(a, alloc).projectedRatio < 0.75);
  if (own.length >= 3) return own;
  let best = null;
  for (let sq = 0; sq < 4; sq += 1) {
    if (sq === actor.squadIndex) continue;
    const list = patients.filter(a => a.squadIndex === sq && actorHealth(a, alloc).projectedRatio < 0.75);
    if (list.length >= 3 && (!best || list.length > best.length)) best = list;
  }
  return best;
}

function tryHealerAction(actor, group, fallen, cast, alloc) {
  const patients = sortPatients(group, alloc, false);
  const uncoveredPatients = sortPatients(group, alloc, true);
  const trySingle = (role, list, priority, commit) => {
    for (let i = 0; i < list.length; i += 1) {
      const target = list[i];
      const hit = cast(role, target, priority, { isEnemy: false });
      if (hit) {
        commit(target, hit.skill);
        return hit.proposal;
      }
    }
    return null;
  };

  // 1. Uncovered critical tank (< 0.45)
  const critTanksUncovered = patients.filter(a => {
    if (a.role !== 'TANK') return false;
    const h = actorHealth(a, alloc);
    return h.incomingCount === 0 && h.projectedRatio < 0.45 && h.remainingDeficit > 0;
  });
  const r1 = trySingle('heal', critTanksUncovered, 95, (t, s) => recordIncomingHeal(alloc, t, s.estimatedHeal, actor));
  if (r1) return r1;

  // 2. Uncovered lethal debuff cleanse
  const cursed = patients.filter(a => lethalDebuffCount(a) > (alloc?.cleanses.get(a.actorId) ?? 0));
  const r2 = trySingle('cleanse', cursed, 90, t => {
    if (alloc) alloc.cleanses.set(t.actorId, (alloc.cleanses.get(t.actorId) ?? 0) + 1);
  });
  if (r2) return r2;

  // 3. Squad group heal (>= 3 allies below 0.75 projected HP)
  const squad = findGroupHealSquad(actor, patients, alloc);
  if (squad) {
    const r3 = trySingle('group_heal', squad, 85, (_t, s) => {
      if (!alloc) return;
      for (const m of squad) recordIncomingHeal(alloc, m, s.estimatedHeal, actor, 0.25);
    });
    if (r3) return r3;
  }

  // 4. Uncovered critical non-tank (< 0.45) so second healer protects another endangered ally
  const critAlliesUncovered = patients.filter(a => {
    if (a.role === 'TANK') return false;
    const h = actorHealth(a, alloc);
    return h.incomingCount === 0 && h.projectedRatio < 0.45 && h.remainingDeficit > 0;
  });
  const r4 = trySingle('heal', critAlliesUncovered, 84, (t, s) => recordIncomingHeal(alloc, t, s.estimatedHeal, actor));
  if (r4) return r4;

  // 5. Covered critical tank still critically low with remaining deficit
  const critTanksCovered = patients.filter(a => {
    if (a.role !== 'TANK') return false;
    const h = actorHealth(a, alloc);
    return h.incomingCount > 0 && h.projectedRatio < 0.45 && h.remainingDeficit > 0;
  });
  const r5 = trySingle('heal', critTanksCovered, 83, (t, s) => recordIncomingHeal(alloc, t, s.estimatedHeal, actor));
  if (r5) return r5;

  // 6. Any ally with remaining deficit (uncovered first, then lowest projected HP)
  const injured = uncoveredPatients.filter(a => actorHealth(a, alloc).remainingDeficit > 0);
  const r6 = trySingle('heal', injured, 80, (t, s) => recordIncomingHeal(alloc, t, s.estimatedHeal, actor));
  if (r6) return r6;

  // 7. Unclaimed fallen ally resurrection
  const unclaimedFallen = fallen.filter(a => !alloc?.resurrects.has(a.actorId));
  return trySingle('resurrect', unclaimedFallen, 75, t => {
    if (alloc) alloc.resurrects.add(t.actorId);
  });
}

function tryTankAction(actor, group, foes, target, scoreOf, cast, alloc, reactionOnly) {
  const myStacks = vulnerabilityStacks(actor);
  if (target && target.targetActorId !== actor.actorId && target.tauntImmune !== true
    && !alloc?.taunts.has(target.actorId)) {
    const needsSwap = group.some(a => a.role === 'TANK' && a.actorId !== actor.actorId
      && vulnerabilityStacks(a) >= 2 && myStacks < vulnerabilityStacks(a)
      && (!target.targetActorId || target.targetActorId === a.actorId));
    if (needsSwap) {
      const hit = cast('taunt', target, 95, { isEnemy: true });
      if (hit) {
        alloc?.taunts.add(target.actorId);
        return hit.proposal;
      }
    }
  }
  const looseList = foes.filter(e => e.targetActorId !== actor.actorId && e.tauntImmune !== true
    && !alloc?.taunts.has(e.actorId)
    && group.some(a => a.role === 'HEALER' && e.targetActorId === a.actorId));
  for (let i = 0; i < looseList.length; i += 1) {
    const hit = cast('taunt', looseList[i], 95, { isEnemy: true });
    if (hit) {
      alloc?.taunts.add(looseList[i].actorId);
      return hit.proposal;
    }
  }
  if (reactionOnly || !target) return null;
  const tanks = group.filter(a => a.role === 'TANK');
  const main = tanks.find(a => a.actorId === target.targetActorId)
    ?? [...tanks].sort((a, b) => scoreOf(target.actorId, b) - scoreOf(target.actorId, a) || byActor(a, b))[0];
  if (main === actor && group.length > 1 && target.targetActorId === actor.actorId) {
    const others = group.filter(a => a !== actor && isFinitePos(a.pos));
    if (others.length > 0 && isFinitePos(target.pos)) {
      const dx = others.reduce((n, a) => n + target.pos.x - a.pos.x, 0);
      const dz = others.reduce((n, a) => n + target.pos.z - a.pos.z, 0);
      const goal = offset(target.pos, Math.atan2(dz, dx), 2);
      if (Math.hypot(dx, dz) > 0 && distance(actor.pos, goal) > 0.5) return decision(actor, 'move', goal);
    }
  }
  return null;
}

function trySupportAction(actor, group, foes, simMs, cast, alloc) {
  const priority = e => SEVERITY[e.cast?.priority] ?? 0;
  const casters = foes
    .filter(e => isCastActive(e, simMs) && priority(e) >= SEVERITY.HIGH && !alloc?.interrupts.has(castInstanceKey(e)))
    .sort((a, b) => priority(b) - priority(a) || byActor(a, b));
  for (let i = 0; i < casters.length; i += 1) {
    const hit = cast('interrupt', casters[i], 99, { isEnemy: true });
    if (hit) {
      alloc?.interrupts.add(castInstanceKey(casters[i]));
      return hit.proposal;
    }
  }
  for (const ally of group) {
    if (!ally.needsMitigation || alloc?.mitigations.has(ally.actorId)) continue;
    const hit = cast('mitigation', ally, 82, { isEnemy: false });
    if (hit) {
      alloc?.mitigations.add(ally.actorId);
      return hit.proposal;
    }
  }
  for (const ally of group) {
    if (!ally.needsHaste || alloc?.hastes.has(ally.actorId)) continue;
    const hit = cast('haste', ally, 81, { isEnemy: false });
    if (hit) {
      alloc?.hastes.add(ally.actorId);
      return hit.proposal;
    }
  }
  for (const ally of group) {
    if (ally.role !== 'HEALER' || !((ally.resourceRatio ?? 1) < 0.35) || alloc?.manaRestores.has(ally.actorId)) {
      continue;
    }
    const hit = cast('restore_mana', ally, 80, { isEnemy: false });
    if (hit) {
      alloc?.manaRestores.add(ally.actorId);
      return hit.proposal;
    }
  }
  const looseList = foes.filter(e => !alloc?.roots.has(e.actorId)
    && group.some(a => a.role === 'HEALER' && e.targetActorId === a.actorId));
  for (let i = 0; i < looseList.length; i += 1) {
    const hit = cast('root', looseList[i], 78, { isEnemy: true });
    if (hit) {
      alloc?.roots.add(looseList[i].actorId);
      return hit.proposal;
    }
  }
  return null;
}

function roleAction(actor, group, fallen, foes, target, cast, { threatFor, threat, stance, simMs, alloc, reactionOnly }) {
  const tableFor = enemyId => (typeof threatFor === 'function' ? threatFor(enemyId) : null) ?? threat ?? null;
  const scoreOf = (enemyId, unit) => {
    const table = tableFor(enemyId);
    return table?.score?.(unit.actorId) ?? table?.[unit.actorId] ?? 0;
  };
  if (actor.role === 'HEALER') {
    const rescue = tryHealerAction(actor, group, fallen, cast, alloc);
    if (rescue || (actor.resourceRatio ?? 1) < 0.35) return rescue;
  }
  if (actor.role === 'TANK') {
    const tankMove = tryTankAction(actor, group, foes, target, scoreOf, cast, alloc, reactionOnly);
    if (tankMove) return tankMove;
  }
  if (actor.role === 'SUPPORT' || actor.role === 'CC') {
    const utility = trySupportAction(actor, group, foes, simMs, cast, alloc);
    if (utility) return utility;
  }
  if (!target || (stance === 'DEFENSIVE' && !group.some(a => a.actorId === target.targetActorId))) return null;
  if (actor.role === 'DPS') {
    const table = tableFor(target.actorId);
    const tanks = group.filter(a => a.role === 'TANK');
    const main = tanks.find(a => a.actorId === target.targetActorId)
      ?? [...tanks].sort((a, b) => scoreOf(target.actorId, b) - scoreOf(target.actorId, a) || byActor(a, b))[0];
    const mine = table?.myThreat ?? scoreOf(target.actorId, actor);
    const tank = table?.mainTankThreat ?? (main ? scoreOf(target.actorId, main) : null);
    if (tank != null && mine > 0.85 * tank) {
      return cast('reduce_threat', actor, 70, { isEnemy: false })?.proposal ?? null;
    }
    const parts = Array.isArray(target.parts) ? target.parts : [];
    const broken = Array.isArray(target.brokenParts) ? target.brokenParts : [];
    const exposed = Array.isArray(target.exposedParts) ? [...target.exposedParts].sort(compareCodePoint) : [];
    const partId = exposed.find(p => parts.includes(p) && !broken.includes(p)) ?? null;
    if (stance !== 'CONSERVE') {
      const burst = cast('burst', target, 55, { partId, isEnemy: true });
      if (burst) return burst.proposal;
    }
    return cast('attack', target, 50, { partId, isEnemy: true })?.proposal ?? null;
  }
  return cast('attack', target, 40, { isEnemy: true })?.proposal ?? null;
}

function lookupOrder(orders, squadIndex) {
  if (!orders) return null;
  let candidate = null;
  if (orders instanceof Map) candidate = orders.get(squadIndex) ?? null;
  else if (Array.isArray(orders.targetSquads)) candidate = orders;
  else if (squadIndex != null) candidate = orders[squadIndex] ?? null;
  if (!candidate) return null;
  if (squadIndex != null && Array.isArray(candidate.targetSquads) && !candidate.targetSquads.includes(squadIndex)) {
    return null;
  }
  return candidate;
}

function uniqueSortedByActor(list) {
  const map = new Map();
  if (!Array.isArray(list)) return [];
  for (let i = 0; i < list.length; i += 1) {
    const item = list[i];
    if (item && typeof item.actorId === 'string' && item.actorId.length > 0 && !map.has(item.actorId)) {
      map.set(item.actorId, item);
    }
  }
  return [...map.values()].sort(byActor);
}

function countVisibleNeedyAllies(actor, group, alloc, canSee) {
  let count = 0;
  for (let i = 0; i < group.length; i += 1) {
    const ally = group[i];
    const h = actorHealth(ally, alloc);
    const needs = h.remainingDeficit > 0 || lethalDebuffCount(ally) > (alloc?.cleanses.get(ally.actorId) ?? 0);
    if (needs && isTargetVisible(actor, ally, { isEnemy: false, requiresLOS: true, canSee })) count += 1;
  }
  return count;
}

/**
 * Coordinates one stateless raid decision across up to 4 squads (24 seats) using
 * ephemeral per-decision allocations seeded from active queued actions.
 *
 * Only executable AI seats receive proposals or claim reservations. Human seats
 * always receive zero proposals.
 *
 * @param {object} input
 * @returns {Array<object>}
 */
export function coordinateRaid({
  frame,
  members = [],
  enemies = [],
  orders = null,
  telegraphs = [],
  callouts = [],
  threatFor = null,
  threat = null,
  ready = () => false,
  queuedActions = [],
  executableIds = null,
  includeIdle = false,
  isWalkable = null,
  canSee = null,
  turnBased = false,
  turnId = null,
  allowOffTurnReactions = false,
  activeActorId = null,
  allocations = null,
}) {
  if (!frame || frame.paused === true || !Number.isFinite(frame.simMs) || frame.simMs < 0) return [];
  if (!turnBased) {
    if (!Number.isFinite(frame.dtMs) || frame.dtMs <= 0 || frame.simMs % 100 >= frame.dtMs) return [];
  }

  const allMembers = uniqueSortedByActor(members);
  const allEnemies = uniqueSortedByActor(enemies);
  const group = allMembers.filter(isAlive);
  const fallen = allMembers.filter(a => !isAlive(a));
  const livingEnemies = allEnemies.filter(isAlive);
  const activeTelegraphs = (Array.isArray(telegraphs) ? telegraphs : []).filter(
    t => t && isFinitePos(t.origin) && Number.isFinite(t.resolvesAtMs) && t.resolvesAtMs > frame.simMs
  );
  const safeCallouts = Array.isArray(callouts) ? callouts : [];
  const hazards = activeTelegraphs.filter(t => !MECHANIC_SHAPES.has(t.shape));
  const unsafe = p => hazards.some(t => exits(t, p).length);
  const walkable = (p, actorId) => isFinitePos(p) && (typeof isWalkable !== 'function' || isWalkable(p, actorId) === true);
  const alloc = allocations ?? createAllocations(queuedActions, allMembers, livingEnemies, frame.simMs);
  const queuedActorIds = new Set((Array.isArray(queuedActions) ? queuedActions : []).map(q => q?.actorId));
  const execSet = executableIds == null
    ? null
    : (executableIds instanceof Set ? executableIds : new Set(executableIds));
  const boundary = turnBased && turnId != null && String(turnId).length > 0
    ? 't:' + String(turnId)
    : String(Math.floor(frame.simMs / 100));

  const executable = [];
  for (let i = 0; i < allMembers.length; i += 1) {
    const actor = allMembers[i];
    if (actor.controller === 'human' || (actor.controller != null && actor.controller !== 'npc_ai')) continue;
    if (!isAlive(actor) || isDisconnected(actor) || isIncapacitated(actor)) continue;
    if (queuedActorIds.has(actor.actorId)) continue;
    if (execSet && !execSet.has(actor.actorId)) continue;
    let reactionOnly = false;
    if (turnBased && !execSet) {
      if (activeActorId != null && actor.actorId === activeActorId) {
        reactionOnly = false;
      } else if (allowOffTurnReactions) {
        reactionOnly = true;
      } else {
        continue;
      }
    }
    executable.push({ actor, reactionOnly });
  }

  const decisions = new Map();

  // Pass 1: survival (hazards, stack, spread, tether) beats orders and role duties.
  for (let i = 0; i < executable.length; i += 1) {
    const { actor, reactionOnly } = executable[i];
    if (reactionOnly || !isFinitePos(actor.pos)) continue;
    const escape = survival(actor, group, activeTelegraphs, safeCallouts, { alloc, isWalkable });
    if (escape) decisions.set(actor.actorId, escape);
  }

  // Pass 2: explicit hold/disengage orders reserve no offensive or rescue slots.
  for (let i = 0; i < executable.length; i += 1) {
    const { actor, reactionOnly } = executable[i];
    if (decisions.has(actor.actorId) || reactionOnly) continue;
    const squadOrder = lookupOrder(orders, actor.squadIndex);
    const { stance, flagPos } = squadOrder ?? {};
    if (stance === 'DISENGAGE' || stance === 'HOLD_FLAG') {
      const canMove = isFinitePos(flagPos) && !unsafe(flagPos) && walkable(flagPos, actor.actorId)
        && distance(actor.pos, flagPos) > 0.5;
      decisions.set(actor.actorId, canMove ? decision(actor, 'move', flagPos) : decision(actor));
    }
  }

  // Pass 3: role duties ordered by role priority; healers order most-constrained visible set first.
  const remaining = executable.filter(e => !decisions.has(e.actor.actorId));
  const healerSpan = new Map();
  for (let i = 0; i < remaining.length; i += 1) {
    const { actor } = remaining[i];
    if (actor.role === 'HEALER') {
      healerSpan.set(actor.actorId, countVisibleNeedyAllies(actor, group, alloc, canSee));
    }
  }
  remaining.sort((a, b) => {
    const ra = ROLE_PASS_ORDER[a.actor.role] ?? 4;
    const rb = ROLE_PASS_ORDER[b.actor.role] ?? 4;
    if (ra !== rb) return ra - rb;
    if (a.actor.role === 'HEALER' && b.actor.role === 'HEALER') {
      const sa = healerSpan.get(a.actor.actorId) ?? 0;
      const sb = healerSpan.get(b.actor.actorId) ?? 0;
      if (sa !== sb) return sa - sb;
    }
    return byActor(a.actor, b.actor);
  });

  for (let i = 0; i < remaining.length; i += 1) {
    const { actor, reactionOnly } = remaining[i];
    const squadOrder = lookupOrder(orders, actor.squadIndex);
    const { stance, focusTargetId } = squadOrder ?? {};
    const visibleFoes = livingEnemies.filter(e => isTargetVisible(actor, e, { isEnemy: true, requiresLOS: true, canSee }));
    const target = visibleFoes.find(e => e.actorId === focusTargetId)
      ?? visibleFoes.find(e => e.isBoss)
      ?? visibleFoes[0]
      ?? null;
    const cast = makeCastHelper(actor, frame, ready, reactionOnly, canSee, boundary);
    const proposal = roleAction(actor, group, fallen, visibleFoes, target, cast, {
      threatFor,
      threat,
      stance,
      simMs: frame.simMs,
      alloc,
      reactionOnly,
    });
    const invalidMove = proposal?.destination && (unsafe(proposal.destination) || !walkable(proposal.destination, actor.actorId));
    decisions.set(actor.actorId, invalidMove || !proposal ? decision(actor) : proposal);
  }

  const proposals = [];
  for (let i = 0; i < executable.length; i += 1) {
    const d = decisions.get(executable[i].actor.actorId) ?? decision(executable[i].actor);
    if (includeIdle || d.kind !== 'idle') proposals.push(d);
  }
  return proposals;
}

// Stateless host decision step. A coalesced frame makes one proposal for
// the latest 100 ms boundary. A paused frame consumes no interval.
export function decideCompanion({
  frame,
  actor,
  allies = [],
  enemies = [],
  order,
  telegraphs = [],
  callouts = [],
  threat,
  threatFor = null,
  ready,
  allocations = null,
  turnBased = false,
  turnId = null,
  isWalkable = null,
  canSee = null,
}) {
  const idle = decision(actor);
  if (!actor || !isAlive(actor) || actor.controller === 'human') return idle;
  const members = [actor, ...allies.filter(a => a && a.actorId !== actor.actorId)];
  const proposals = coordinateRaid({
    frame,
    members,
    enemies,
    orders: order ?? null,
    telegraphs,
    callouts,
    threatFor,
    threat,
    ready: typeof ready === 'function' ? ready : () => false,
    executableIds: new Set([actor.actorId]),
    includeIdle: true,
    isWalkable,
    canSee,
    turnBased,
    turnId,
    allocations,
  });
  return proposals[0] ?? idle;
}
