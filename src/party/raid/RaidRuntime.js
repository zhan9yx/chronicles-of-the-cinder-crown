import { RaidRoster } from './RaidRoster.js';
import { ThreatTable } from './ThreatTable.js';
import { BossMechanics } from './BossMechanics.js';
import { coordinateRaid } from './RaidCompanionBrain.js';
import {
  classifyEncounterSkill,
  isActorIncapacitated,
  resolveAuthorizedSkills,
} from '../../combat/hybrid/EncounterSkills.js';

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

const byId = (a, b) => compareCodePoint(a.actorId, b.actorId);
const distance = (a, b) => Math.hypot(a.pos.x - b.pos.x, a.pos.z - b.pos.z);

function partyAvailabilitySignature(party) {
  let out = '';
  for (let i = 0; i < party.length; i += 1) {
    const a = party[i];
    if (i > 0) out += '|';
    out += a.actorId + ':'
      + (a.alive && a.hpRatio > 0 ? '1' : '0')
      + (a.connected === false || a.disconnected === true ? '0' : '1')
      + (a.reachable === false ? '0' : '1')
      + (a.inLos === false || a.lineOfSight === false ? '0' : '1');
  }
  return out;
}

function threatScoreSignature(table, party) {
  if (!table) return '';
  let out = '';
  for (let i = 0; i < party.length; i += 1) {
    const id = party[i].actorId;
    if (i > 0) out += '|';
    out += id + ':' + table.score(id);
  }
  return out;
}

function collectCancelledSet(frame, options) {
  const lists = [frame?.cancelledIds, frame?.cancelledCommandIds, options?.cancelledIds];
  let set = null;
  for (let i = 0; i < lists.length; i += 1) {
    const list = lists[i];
    if (!Array.isArray(list) || list.length === 0) continue;
    if (!set) set = new Set();
    for (let j = 0; j < list.length; j += 1) {
      if (typeof list[j] === 'string') set.add(list[j]);
    }
  }
  return set;
}

function controlMatches(controls, actor) {
  if (!Array.isArray(controls) || !Array.isArray(controls[0])) return true;
  const [controller, peerId, controlRevision] = controls[0];
  return controller === (actor.controller ?? null)
    && peerId === (actor.peerId ?? null)
    && controlRevision === (actor.controlRevision ?? null);
}

export class RaidRuntime {
  constructor(raidId, commanderId) {
    this.roster = new RaidRoster({ raidId, commanderId });
    this.orders = new Map();
    this.threat = new Map();
    this.bosses = new Map();
    this._rosterRevision = -1;
    this._threatRevision = 0;
    this._lastStepSimMs = null;
    this._lastEnemyState = new Map();
    this.refresh();
  }

  _resetStepState() {
    this._threatRevision = 0;
    this._lastStepSimMs = null;
    this._lastEnemyState.clear();
  }

  _syncRoster() {
    if (this._rosterRevision !== this.roster.revision) this.refresh();
  }

  refresh() {
    this.slots = new Map(this.roster.list().map(s => [s.actorId, s]));
    this._rosterRevision = this.roster.revision;
  }

  join({ actorId, peerId = null, role = 'DPS', commandId, squadIndex }) {
    this._syncRoster();
    const squad = squadIndex ?? [0, 1, 2, 3].find(i => [...this.slots.values()].filter(s => s.squadIndex === i).length < 6);
    const result = this.roster.join({
      commandId: commandId ?? 'seat/' + actorId + '/' + this.roster.revision,
      actorId,
      role,
      peerId,
      companionId: peerId ? null : actorId,
      controller: peerId ? 'human' : 'npc_ai',
      squadIndex: squad ?? 3,
      expectedRevision: this.roster.revision,
    });
    if (result.ok) this.refresh();
    return result;
  }

  order(actorId, request) {
    this._syncRoster();
    const revision = this.roster.revision;
    const result = this.roster.order(actorId, request);
    if (result.ok && this.roster.revision !== revision) {
      for (const i of result.value.targetSquads) this.orders.set(i, result.value);
      this._rosterRevision = this.roster.revision;
    }
    return result;
  }

  begin(units) {
    this.threat.clear();
    this.bosses.clear();
    this._resetStepState();
    for (const u of units) {
      if (u.faction === 'party') continue;
      this.threat.set(u.id, new ThreatTable({ enemyId: u.id }));
      if (u.raidPhases?.length) this.bosses.set(u.id, new BossMechanics({ phases: u.raidPhases }));
    }
  }

  // Measure actual losses once for each target, including collateral and overkill.
  resolve(combat, resolve) {
    this._syncRoster();
    const hp = new Map([...this.threat.keys()].map(id => [id, combat.getCombatant(id)?.hp ?? 0]));
    const allies = [...this.slots.keys()].map(id => combat.getCombatant(id)).filter(Boolean);
    const before = allies.map(u => Math.max(0, u.hp));
    const receipt = resolve();
    const restored = allies.reduce((sum, u, i) => sum + Math.max(0, Math.min(u.maxHp, u.hp) - before[i]), 0);
    for (const [id, prev] of hp) {
      hp.set(id, Math.max(0, prev - Math.max(0, combat.getCombatant(id)?.hp ?? prev)));
    }
    this.record(receipt, hp, restored);
    return receipt;
  }

  record(receipt, losses, effectiveHealing) {
    this._syncRoster();
    if (!receipt?.ok) return;
    const eventId = receipt.events?.find(e => e.type === 'combat/action_resolved')?.eventId;
    if (!eventId) return;
    const sourceId = receipt.actorId;
    const role = this.slots.get(sourceId)?.role;
    if (!this.slots.has(sourceId)) return;
    let updated = false;
    for (const [enemyId, table] of this.threat) {
      const effectiveDamage = losses.get(enemyId) ?? 0;
      if (effectiveDamage || effectiveHealing) {
        table.consume({
          eventId,
          payload: { enemyId, sourceId, role, effectiveDamage, effectiveHealing },
        });
        updated = true;
      }
    }
    if (updated) this._threatRevision += 1;
  }

  _collectQueuedActions(battle, partyMap, simMs, catalog) {
    const queued = [];
    const queue = battle?.pipeline?.queue;
    if (queue && typeof queue.values === 'function') {
      for (const entry of queue.values()) {
        const { intent, timeline, controls } = entry ?? {};
        if (!intent || !timeline) continue;
        if (timeline.settled === true || timeline.phase === 'CANCELLED' || timeline.phase === 'DONE') continue;
        if (Number.isFinite(timeline.endMs) && timeline.endMs <= simMs) continue;
        if (intent.expectedRevision != null && battle.epoch != null && intent.expectedRevision !== battle.epoch) {
          continue;
        }
        const actor = partyMap.get(intent.actorId);
        if (!actor || !actor.alive || actor.hpRatio <= 0) continue;
        if (actor.connected === false || actor.disconnected === true) continue;
        if (actor.controlled === false || actor.interrupted === true || isActorIncapacitated(actor)) continue;
        if (!controlMatches(controls, actor)) continue;
        const skill = catalog?.get?.(intent.skillId) ?? { skillId: intent.skillId, actionId: intent.skillId };
        const meta = classifyEncounterSkill(skill, null, actor);
        queued.push({
          actorId: actor.actorId,
          squadIndex: actor.squadIndex,
          skillId: intent.skillId,
          roles: meta.roles,
          targetIds: Array.isArray(intent.targetIds) ? [...intent.targetIds] : [],
          estimatedHeal: meta.estimatedHeal,
        });
      }
    }
    if (Array.isArray(battle?.queuedActions)) {
      for (let i = 0; i < battle.queuedActions.length; i += 1) {
        const item = battle.queuedActions[i];
        if (!item || typeof item !== 'object') continue;
        const actor = partyMap.get(item.actorId);
        if (!actor || !actor.alive || actor.hpRatio <= 0) continue;
        if (actor.connected === false || actor.disconnected === true) continue;
        if (actor.controlled === false || actor.interrupted === true || isActorIncapacitated(actor)) continue;
        const skill = catalog?.get?.(item.skillId) ?? { skillId: item.skillId, actionId: item.skillId };
        const meta = classifyEncounterSkill(skill, null, actor);
        queued.push({
          actorId: actor.actorId,
          squadIndex: actor.squadIndex,
          skillId: item.skillId,
          roles: Array.isArray(item.roles) ? [...item.roles] : meta.roles,
          targetIds: Array.isArray(item.targetIds) ? [...item.targetIds] : [],
          estimatedHeal: Number.isFinite(item.estimatedHeal) ? item.estimatedHeal : meta.estimatedHeal,
        });
      }
    }
    return queued;
  }

  _readSnapshots(battle) {
    const party = [];
    for (const [id, slot] of this.slots) {
      const raw = battle?.actor?.(id);
      if (!raw) continue;
      party.push({
        ...raw,
        actorId: id,
        controller: slot.controller,
        peerId: slot.peerId,
        role: slot.role,
        squadIndex: slot.squadIndex,
      });
    }
    party.sort(byId);

    const enemies = [];
    for (const id of this.threat.keys()) {
      const raw = battle?.actor?.(id);
      if (!raw) continue;
      enemies.push({ ...raw, actorId: id });
    }
    enemies.sort(byId);
    return { party, enemies };
  }

  step(frame, battle, options = undefined) {
    this._syncRoster();
    const { party, enemies } = this._readSnapshots(battle);
    const simMs = frame?.simMs;
    const rawDtMs = frame?.dtMs;
    if (!Number.isFinite(simMs) || simMs < 0 || !Number.isFinite(rawDtMs) || rawDtMs < 0) {
      return { enemies, telegraphs: [], callouts: [], proposals: [] };
    }

    const cancelledSet = collectCancelledSet(frame, options);
    const telegraphs = (Array.isArray(frame?.telegraphs) ? frame.telegraphs : [])
      .filter(t => t && this.threat.has(t.sourceId));
    const callouts = [];
    const paused = frame?.paused === true || options?.paused === true;

    if (this._lastStepSimMs !== null && simMs < this._lastStepSimMs) {
      for (const enemy of enemies) {
        const cached = this._lastEnemyState.get(enemy.actorId);
        if (cached) enemy.targetActorId = cached.targetActorId;
      }
      return { enemies, telegraphs: telegraphs.filter(t => t.resolvesAtMs > simMs), callouts: [], proposals: [] };
    }

    if (paused) {
      for (const enemy of enemies) {
        const cached = this._lastEnemyState.get(enemy.actorId);
        if (!cached) continue;
        enemy.targetActorId = cached.targetActorId;
        for (const t of cached.telegraphs) {
          if (t.resolvesAtMs > simMs && (!cancelledSet || (!cancelledSet.has(t.id) && !cancelledSet.has(t.commandId)))) {
            telegraphs.push(structuredClone(t));
          }
        }
      }
      return { enemies, telegraphs, callouts: [], proposals: [] };
    }

    const sameSimMs = this._lastStepSimMs !== null && simMs === this._lastStepSimMs;
    const effectiveDtMs = this._lastStepSimMs === null
      ? rawDtMs
      : (sameSimMs ? 0 : Math.min(rawDtMs, simMs - this._lastStepSimMs));
    const stepSimMs = Math.max(0, Math.trunc(simMs));
    const stepDtMs = Math.max(0, Math.trunc(effectiveDtMs));
    const stepFrame = stepDtMs === rawDtMs && stepSimMs === simMs
      ? frame
      : { ...frame, simMs: stepSimMs, dtMs: stepDtMs };

    const partyAvailSig = partyAvailabilitySignature(party);
    const activeEnemyIds = new Set();

    for (const enemy of enemies) {
      activeEnemyIds.add(enemy.actorId);
      const table = this.threat.get(enemy.actorId);
      const boss = this.bosses.get(enemy.actorId);
      const cached = this._lastEnemyState.get(enemy.actorId);
      const threatScoreSig = threatScoreSignature(table, party);

      let postThreatScoreSig = threatScoreSig;
      if (sameSimMs && cached
        && cached.partyAvailSig === partyAvailSig
        && cached.threatScoreSig === threatScoreSig
        && cached.threatRevision === this._threatRevision) {
        enemy.targetActorId = cached.targetActorId;
      } else {
        enemy.targetActorId = table.choose(
          stepFrame,
          party.map(a => ({ ...a, distanceM: distance(a, enemy) }))
        );
        postThreatScoreSig = threatScoreSignature(table, party);
      }

      const bossAlive = Boolean(enemy.alive && enemy.hpRatio > 0);
      const bossHpRatio = enemy.hpRatio;
      const bossBrokenSig = Array.isArray(enemy.brokenParts)
        ? [...enemy.brokenParts].sort(compareCodePoint).join(',')
        : '';
      let bossTelegraphs = [];
      if (boss) {
        if (sameSimMs && cached
          && cached.bossAlive === bossAlive
          && Object.is(cached.bossHpRatio, bossHpRatio)
          && cached.bossBrokenSig === bossBrokenSig) {
          bossTelegraphs = cached.telegraphs
            .filter(t => t.resolvesAtMs > simMs
              && (!cancelledSet || (!cancelledSet.has(t.id) && !cancelledSet.has(t.commandId))))
            .map(t => structuredClone(t));
        } else {
          const phase = boss.step(stepFrame, enemy, party);
          if (phase) {
            bossTelegraphs = phase.telegraphs;
            callouts.push(...phase.callouts);
          }
        }
        for (let i = 0; i < bossTelegraphs.length; i += 1) {
          telegraphs.push(structuredClone(bossTelegraphs[i]));
        }
      }

      this._lastEnemyState.set(enemy.actorId, {
        targetActorId: enemy.targetActorId,
        partyAvailSig,
        threatScoreSig: postThreatScoreSig,
        threatRevision: this._threatRevision,
        bossAlive,
        bossHpRatio,
        bossBrokenSig,
        telegraphs: bossTelegraphs.map(t => structuredClone(t)),
      });
    }

    for (const id of this._lastEnemyState.keys()) {
      if (!activeEnemyIds.has(id)) this._lastEnemyState.delete(id);
    }
    this._lastStepSimMs = simMs;

    const catalog = battle?.catalog ?? null;
    const turnBased = Boolean(
      options?.turnBased ?? frame?.turnBased ?? battle?.turnBased
      ?? (battle?.mode === 'TURN_BASED' || frame?.mode === 'TURN_BASED')
    );
    const activeActorId = options?.activeActorId !== undefined
      ? options.activeActorId
      : (frame?.activeActorId !== undefined
        ? frame.activeActorId
        : (battle?.combat?.engine?.getActiveCombatant?.()?.id ?? battle?.activeActorId ?? null));
    const turnId = options?.turnId ?? frame?.turnId
      ?? (turnBased ? (battle?.combat?.getCurrentTurnId?.() ?? null) : null);
    const rawExecIds = options?.executableIds ?? frame?.executableIds ?? null;
    const execSet = rawExecIds == null
      ? null
      : (rawExecIds instanceof Set ? rawExecIds : new Set(rawExecIds));
    const allowOffTurnReactions = Boolean(options?.allowOffTurnReactions ?? frame?.allowOffTurnReactions ?? false);
    const includeIdle = Boolean(
      options?.includeIdle ?? frame?.includeIdle ?? frame?.tactics ?? battle?.tactics ?? false
    );
    const isWalkable = options?.isWalkable ?? frame?.isWalkable
      ?? (typeof battle?.isWalkable === 'function' ? (p, id) => battle.isWalkable(p, id) : null);
    const canSee = options?.canSee ?? frame?.canSee
      ?? (typeof battle?.canSee === 'function' ? (fromId, toId, meta) => battle.canSee(fromId, toId, meta) : null);

    const partyMap = new Map(party.map(a => [a.actorId, a]));
    const queuedActions = this._collectQueuedActions(battle, partyMap, simMs, catalog);
    const queuedSet = new Set(queuedActions.map(q => q.actorId));

    const readyCache = new Map();
    const ready = (actorId, skillId) => {
      const key = actorId + '\0' + skillId;
      if (readyCache.has(key)) return readyCache.get(key);
      const ok = typeof battle?.ready === 'function' ? Boolean(battle.ready(actorId, skillId)) : false;
      readyCache.set(key, ok);
      return ok;
    };

    const effectiveCost = typeof battle?.effectiveCost === 'function'
      ? (id, skill) => battle.effectiveCost(id, skill)
      : null;

    const members = party.map(actor => {
      if (actor.controller !== 'npc_ai' || !actor.alive || actor.hpRatio <= 0) return actor;
      if (actor.connected === false || actor.disconnected === true) return actor;
      if (actor.controlled === false || actor.interrupted === true || isActorIncapacitated(actor)) return actor;
      if (queuedSet.has(actor.actorId)) return actor;
      if (execSet && !execSet.has(actor.actorId)) return actor;
      if (turnBased && !execSet && !allowOffTurnReactions && actor.actorId !== activeActorId) return actor;
      if (!catalog) return actor;
      const budget = typeof battle?.combat?.getBudgetSnapshot === 'function'
        ? battle.combat.getBudgetSnapshot(actor.actorId)
        : (typeof battle?.getBudgetSnapshot === 'function' ? battle.getBudgetSnapshot(actor.actorId) : null);
      const skills = resolveAuthorizedSkills(catalog, actor, {
        budget,
        effectiveCost,
        context: actor.skillContext ?? {},
      });
      return { ...actor, skills, skillIds: skills.map(s => s.skillId) };
    });

    const decisionFrame = sameSimMs ? frame : stepFrame;
    const proposals = coordinateRaid({
      frame: decisionFrame,
      members,
      enemies,
      orders: this.orders,
      telegraphs,
      callouts,
      threatFor: enemyId => this.threat.get(enemyId),
      threat: this.threat.get(enemies[0]?.actorId),
      ready,
      queuedActions,
      executableIds: execSet,
      includeIdle,
      isWalkable,
      canSee,
      turnBased,
      turnId,
      allowOffTurnReactions,
      activeActorId,
    });

    return { enemies, telegraphs, callouts, proposals };
  }

  serialize() {
    this._syncRoster();
    const snapshots = map => [...map].map(([id, obj]) => [id, obj.serialize()]);
    return {
      roster: this.roster.serialize(),
      orders: [...this.orders],
      threat: snapshots(this.threat),
      bosses: snapshots(this.bosses),
    };
  }

  restore(save, units) {
    this.roster.restore(save.roster);
    this.refresh();
    this.orders = new Map(structuredClone(save.orders));
    this.begin(units);
    for (const [id, s] of save.threat) this.threat.get(id)?.restore(s);
    for (const [id, s] of save.bosses) this.bosses.get(id)?.restore(s);
  }
}
