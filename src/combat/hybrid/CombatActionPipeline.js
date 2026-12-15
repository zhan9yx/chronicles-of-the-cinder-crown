import { availableSkills } from './HybridSkillCatalog.js';
import { startTimeline, sampleTimeline } from './ActionTimeline.js';
import { defenseAt, projectImpact } from './CombatImpact.js';
import { ReactionResolver } from '../ReactionResolver.js';

const compare = (a, b) => a < b ? -1 : a > b ? 1 : 0;
const byCommand = (a, b) => compare(a.commandId, b.commandId);
const validId = value => typeof value === 'string' && value.trim().length > 0;
const integer = n => Number.isSafeInteger(n) && n >= 0;
const validIds = ids => Array.isArray(ids) && ids.every(validId) && new Set(ids).size === ids.length;
const point = v => v && [v.x, v.y, v.z].every(Number.isFinite);
const success = value => ({ ok: true, value });
const failure = (code, reasonZh) => ({ ok: false, code, reasonZh });
const budgetKeys = {
  action: 'actionsRemaining', bonus: 'bonusActionsRemaining',
  reaction: 'reactionsRemaining', movement: 'moveRemainingMeters'
};
const intentFields = new Set([
  'commandId', 'actorId', 'skillId', 'targetIds', 'targetPoint', 'partId',
  'simMs', 'priority', 'expectedRevision', 'comboActorIds'
]);

// Canonical JSON for both payload comparison and detached saves. Reject non-data objects.
function canonical(value) {
  if (Array.isArray(value)) return value.map(canonical);
  if (value && Object.getPrototypeOf(value) === Object.prototype) {
    return Object.fromEntries(Object.keys(value).sort().map(k => [k, canonical(value[k])]));
  }
  if (value === null || ['boolean', 'string'].includes(typeof value) || Number.isFinite(value)) return value;
  throw new TypeError('Expected JSON data');
}

function normalize(intent) {
  if (!intent || Object.keys(intent).some(key => !intentFields.has(key)) ||
      ![intent.commandId, intent.actorId, intent.skillId].every(validId) ||
      !validIds(intent.targetIds) || !(intent.targetPoint === null || point(intent.targetPoint)) ||
      !integer(intent.simMs) || !Number.isFinite(intent.priority) || !integer(intent.expectedRevision) ||
      ('partId' in intent && !validId(intent.partId)) ||
      ('comboActorIds' in intent && !validIds(intent.comboActorIds))) throw new TypeError('Invalid intent');
  const data = canonical(intent);
  if (data.targetIds.length) data.targetIds = [data.targetIds[0], ...data.targetIds.slice(1).sort()];
  data.comboActorIds?.sort();
  return data;
}

function members(intent) {
  return [intent.actorId, ...(intent.comboActorIds ?? []).filter(id => id !== intent.actorId)];
}

function control(actor) {
  return [actor.controller ?? null, actor.peerId ?? null, actor.controlRevision ?? null];
}

function telegraph(intent, skill, timeline, source, target) {
  const origin = { ...source.pos };
  const aim = intent.targetPoint ?? target?.pos ?? origin;
  const x = aim.x - origin.x, y = aim.y - origin.y, z = aim.z - origin.z;
  const length = Math.hypot(x, y, z);
  const dir = length ? { x: x / length, y: y / length, z: z / length } : { x: 0, y: 0, z: 1 };
  return {
    id: intent.commandId, sourceId: intent.actorId, commandId: intent.commandId,
    ...skill.telegraph, origin, dir, resolvesAtMs: timeline.activeAtMs,
    targetActorIds: [...intent.targetIds],
    ...(skill.requiredPart ? { requiredPart: skill.requiredPart } : {})
  };
}

function readyAtKey(actorId, skillId) {
  return JSON.stringify([actorId, skillId]);
}

function compareActive(a, b) {
  return a.timeline.activeAtMs - b.timeline.activeAtMs || a.intent.simMs - b.intent.simMs ||
    b.intent.priority - a.intent.priority || compare(a.intent.actorId, b.intent.actorId) ||
    byCommand(a.intent, b.intent);
}

export class CombatActionPipeline {
  constructor({ catalog, combat, readActor, contact, reserve, release, settle, advanceRound }) {
    Object.assign(this, { catalog, combat, readActor, contact, reserve, release, settle, advanceRound });
    this.simMs = 0;
    this.revision = null;
    this.history = new Map();
    this.queue = new Map();
    this.cooldowns = new Map();
    this.extensions = new Map();
    this.processed = new Set();
    this.disposed = false;
    // Eligibility only. Reaction expenditure and rolls stay with the service.
    this.reactions = new ReactionResolver();
  }

  cooldownRounds(actorId, skillId) {
    const until = this.cooldowns.get(readyAtKey(actorId, skillId))?.until ?? 0;
    return Math.ceil(Math.max(0, until - this.simMs) / 6000);
  }

  _actor(id) {
    if (!id) return null;
    const actor = this.readActor(id);
    if (!actor || actor.actorId !== id || !actor.alive || actor.hpRatio <= 0) return null;
    const extension = this.extensions.get(id);
    if (!extension) return actor;
    return { ...actor, brokenParts: [...new Set([...actor.brokenParts, ...extension.brokenParts])].sort() };
  }

  _validate(intent, skill, controls = null) {
    const ids = members(intent);
    const actors = ids.map(id => this._actor(id));
    const leader = actors[0];
    const { requires } = skill;
    if (ids.length > 4 || (intent.comboActorIds && ids.length < 2) ||
        actors.some(a => !a || a.controlled === false || a.incapacitated || a.interrupted)) {
      return failure('INELIGIBLE', '参与者已离队、失能或失去控制。');
    }
    const current = actors.map(control);
    if (controls && JSON.stringify(current) !== JSON.stringify(controls)) {
      return failure('CONTROL_CHANGED', '参与者的控制权已变更。');
    }
    const link = this.extensions.get(intent.actorId)?.link ?? leader.link ?? 0;
    const context = { actorCount: ids.length, link };
    const range = requires.rangeM ?? 5;
    for (const actor of actors) {
      const { x, y, z } = actor.pos;
      if (Math.hypot(x - leader.pos.x, y - leader.pos.y, z - leader.pos.z) > range ||
          !availableSkills([skill], actor, context).length ||
          (ids.length > 1 && link < (requires.link ?? 100))) {
        return failure('UNAVAILABLE', '技能条件、连携值或参与距离不满足。');
      }
      const budget = this.combat.getBudgetSnapshot(actor.actorId);
      const cost = this.combat.effectiveCost?.(actor.actorId, skill) ?? skill.cost;
      if (!budget || budget.hp <= 0 || (cost !== 'free' && !(budget[budgetKeys[cost]] > 0))) {
        return failure('BUDGET', '行动预算不足。');
      }
      if (skill.cost === 'reaction') {
        const unit = this.combat.getCombatant?.(actor.actorId);
        if (unit && !this.reactions.canActorSpendReaction(unit).ok) {
          return failure('REACTION_BLOCKED', '当前无法反应。');
        }
      }
      const cooldown = this.cooldowns.get(readyAtKey(actor.actorId, skill.skillId));
      if (cooldown && cooldown.until > intent.simMs) return failure('COOLDOWN', '技能仍在冷却。');
    }
    const targets = intent.targetIds.map(id => skill.allowDowned ? this.readActor(id) : this._actor(id));
    const part = intent.partId;
    if (targets.some(t => !t) || (part && (!targets[0]?.parts.includes(part) || targets[0].brokenParts.includes(part)))) {
      return failure('INVALID_TARGET', '目标或指定部位已不可用。');
    }
    return success(current);
  }

  submit(input) {
    if (this.disposed) return failure('DISPOSED', '战斗已结束。');
    let intent;
    try { intent = normalize(input); }
    catch { return failure('INVALID_INTENT', '动作指令格式有误。'); }
    const { commandId, skillId, simMs, expectedRevision } = intent;
    const prior = this.history.get(commandId);
    if (prior) {
      return JSON.stringify(intent) === JSON.stringify(prior.intent)
        ? structuredClone(prior.result) : failure('COMMAND_CONFLICT', '指令编号已被其他内容使用。');
    }
    const remember = result => {
      this.history.set(commandId, { commandId, intent, result: structuredClone(result) });
      return result;
    };
    const skill = this.catalog.get(skillId);
    if (!skill) return remember(failure('UNKNOWN_SKILL', '未注册该技能。'));
    if (simMs < this.simMs || (this.revision !== null && expectedRevision !== this.revision)) {
      return remember(failure('STALE', '指令时间或版本已过期。'));
    }
    const check = this._validate(intent, skill);
    if (!check.ok) return remember(check);
    if (!integer(simMs + skill.windupMs + Math.max(skill.cooldownMs, skill.activeMs + skill.recoveryMs))) {
      return remember(failure('INVALID_TIME', '动作时间超出范围。'));
    }
    const timeline = startTimeline(intent, skill, simMs);
    const chain = [];
    for (const entry of this.queue.values()) {
      const t = entry.timeline;
      if (t.phase === 'CANCELLED' || t.endMs <= simMs || timeline.endMs <= t.startMs ||
          !members(entry.intent).some(id => members(intent).includes(id))) continue;
      const previous = this.catalog.get(t.skillId);
      if (t.actorId === intent.actorId && t.phase === 'RECOVERY' && t.elapsedMs >= previous.cancelAfterMs &&
          previous.requires.nextSkillIds?.includes(skillId)) chain.push(entry);
      else return remember(failure('BUSY', '参与者正在执行其他动作。'));
    }
    const reserved = this.reserve(structuredClone(intent), skill);
    if (!reserved.ok) return remember(reserved);
    if (!validId(reserved.value)) throw new TypeError('Invalid reservation token');
    for (const entry of chain) this._interrupt(entry);
    this.queue.set(commandId, { intent, timeline, controls: check.value, token: reserved.value });
    return remember(success({ ...timeline }));
  }

  _interrupt(entry, at = this.simMs) {
    entry.timeline = sampleTimeline(entry.timeline, at);
    const { token, timeline } = entry;
    entry.token = null;
    timeline.phase = 'CANCELLED';
    this.history.get(timeline.commandId).cancelled = { ...timeline };
    if (token !== null) this.release(token);
  }

  cancel(commandId, reason) {
    const previous = this.history.get(commandId)?.cancelled;
    if (previous) return success({ ...previous });
    const entry = this.queue.get(commandId);
    if (!entry || this.disposed) return failure('NOT_PENDING', '该动作已结束或不存在。');
    const { timeline } = entry;
    if (this.simMs >= timeline.startMs && timeline.elapsedMs < this.catalog.get(timeline.skillId).cancelAfterMs) {
      return failure('CANCEL_LOCKED', '尚未进入取消窗口。');
    }
    this._interrupt(entry);
    return success({ ...entry.timeline });
  }

  move(command) {
    const { commandId, actorId } = command;
    const prior = this.history.get(commandId);
    const request = canonical(command);
    if (prior?.move && JSON.stringify(prior.move) === JSON.stringify(request)) return structuredClone(prior.result);
    if (prior || this.disposed || !validId(commandId)) {
      const actor = this.readActor(actorId);
      return {
        ok: false, code: 'INVALID_DESTINATION', reason: '移动指令无效或编号冲突。', actorId,
        position: { ...(actor?.pos ?? { x: 0, y: 0, z: 0 }) }, floorId: actor?.floorId ?? 0,
        moveRemainingMeters: this.combat.getBudgetSnapshot(actorId)?.moveRemainingMeters ?? 0,
        committedRevision: this.combat.getRevision?.() ?? this.revision ?? 0
      };
    }
    const result = this.combat.move(command);
    this.history.set(commandId, { commandId, move: request, result: structuredClone(result) });
    return result;
  }

  _state(actor) {
    return this.extensions.get(actor.actorId) ?? {
      actorId: actor.actorId, link: actor.link ?? 0, poise: actor.poise ?? 100,
      brokenParts: [...actor.brokenParts].sort(),
      parts: Object.fromEntries([...actor.parts].sort().map(id => [id,
        actor.brokenParts.includes(id) ? 0 : actor.partHp?.[id] ?? 100]))
    };
  }

  _commit(entry, skill, receipt, source, target) {
    const { intent, timeline } = entry;
    for (const actorId of members(intent)) {
      const until = timeline.activeAtMs + skill.cooldownMs;
      this.cooldowns.set(readyAtKey(actorId, skill.skillId), { actorId, skillId: skill.skillId, until });
    }
    const events = receipt.events.filter(e => validId(e.eventId));
    const fact = events.find(e => e.type === 'combat/action_resolved') ?? events[0];
    if (!fact || this.processed.has(fact.eventId)) return;
    for (const event of events) this.processed.add(event.eventId);
    const leader = this._state(source);
    if (members(intent).length > 1) {
      leader.link = Math.max(0, leader.link - (skill.requires.link ?? 100));
      this.extensions.set(source.actorId, leader);
    }
    // Aggregate damage does not establish which secondary targets were struck.
    if (!target || receipt.targetIds[0] !== target.actorId || receipt.hit === false || !(receipt.totalDamage > 0)) return;
    const victim = this._state(target);
    const impact = projectImpact({ ...victim, link: leader.link }, receipt, { ...skill, partId: intent.partId });
    leader.link = impact.state.link;
    impact.state.link = victim.actorId === leader.actorId ? leader.link : victim.link;
    this.extensions.set(source.actorId, leader);
    this.extensions.set(target.actorId, impact.state);
  }

  // Committed defense timelines double as their own saved windows. Query at
  // contact time, before retiring finished entries at the end of a long frame.
  _evades(targetId, at, defense) {
    const avoids = kind => kind === 'parry' || kind === 'dodge';
    if (avoids(defenseAt(defense, at))) return true;
    if (!targetId) return false;
    for (const { timeline: t } of this.queue.values()) {
      if (!t.settled || t.actorId !== targetId || t.phase === 'CANCELLED' ||
          this.catalog.get(t.skillId).domain !== 'defense') continue;
      if (avoids(defenseAt({ kind: t.clip, startMs: t.activeAtMs, endMs: t.recoverAtMs }, at))) return true;
    }
    return false;
  }

  _activate(entry, frame, turn, receipts) {
    const { intent, timeline, controls, token } = entry;
    const { commandId, actorId, targetIds, targetPoint } = intent;
    const skill = this.catalog.get(intent.skillId);
    const at = timeline.activeAtMs;
    if (!this._validate(intent, skill, controls).ok || intent.expectedRevision !== frame.revision) {
      return this._interrupt(entry, at);
    }
    const hit = this.contact(structuredClone(intent), { ...frame, simMs: at, dtMs: Math.max(0, at - this.simMs) });
    if (!hit.touching || (!turn && this._evades(targetIds[0], at, hit.defense))) return this._interrupt(entry, at);
    const source = this._actor(actorId);
    const target = targetIds.length ? this._actor(targetIds[0]) : null;
    const receipt = this.combat.resolveAction({
      commandId, actorId, actionId: skill.actionId, targetIds: [...targetIds],
      targetPoint: targetPoint && { ...targetPoint }, enforceTurnOrder: turn
    });
    receipts.push(receipt);
    if (!receipt.ok) return this._interrupt(entry, at);
    timeline.settled = true;
    entry.token = null;
    this._commit(entry, skill, receipt, source, target);
    this.settle(token, receipt);
  }

  step(frame, mode) {
    const { simMs, dtMs, revision } = frame;
    if (this.disposed || !integer(simMs) || simMs < this.simMs || !integer(dtMs) || !integer(revision) ||
        !['REALTIME', 'ACTIVE_PAUSE', 'TURN_BASED'].includes(mode)) throw new RangeError('Invalid combat frame');
    const turn = mode === 'TURN_BASED';
    const output = { timelines: [], telegraphs: [], cancelledIds: [], receipts: [] };
    const entries = [...this.queue.values()].sort(compareActive);
    let round = Math.floor(this.simMs / 6000) + 1;
    const refreshThrough = time => {
      if (!turn) while (round * 6000 <= time) this.advanceRound(round++);
    };
    for (const entry of entries) {
      const t = entry.timeline;
      if (t.phase === 'CANCELLED' || t.settled || simMs < t.startMs) continue;
      if (t.activeAtMs > simMs || !dtMs) {
        if (!this._validate(entry.intent, this.catalog.get(t.skillId), entry.controls).ok) {
          this._interrupt(entry, simMs);
        }
        continue;
      }
      refreshThrough(t.activeAtMs);
      this._activate(entry, frame, turn, output.receipts);
    }
    refreshThrough(simMs);
    this.simMs = simMs;
    this.revision = revision;
    for (const [key, value] of this.cooldowns) if (value.until <= simMs) this.cooldowns.delete(key);
    for (const entry of entries) {
      const { intent } = entry;
      const t = entry.timeline = sampleTimeline(entry.timeline, simMs);
      const skill = this.catalog.get(t.skillId);
      if (t.phase === 'CANCELLED') output.cancelledIds.push(t.commandId);
      else if (simMs < t.startMs) continue;
      else if (t.phase === 'WINDUP' && skill.telegraph) {
        output.telegraphs.push(telegraph(intent, skill, t, this._actor(t.actorId), this._actor(intent.targetIds[0])));
      }
      output.timelines.push({ ...t });
      if (t.phase === 'CANCELLED' || (t.phase === 'DONE' && t.settled)) this.queue.delete(t.commandId);
    }
    output.timelines.sort(byCommand);
    output.telegraphs.sort(byCommand);
    output.cancelledIds.sort();
    return output;
  }

  serialize() {
    const queue = [...this.queue.values()].sort((a, b) => byCommand(a.intent, b.intent)).map(entry => ({
      ...entry, remainingMs: Math.max(0, entry.timeline.endMs - this.simMs)
    }));
    const cooldowns = [...this.cooldowns.values()]
      .sort((a, b) => compare(a.actorId, b.actorId) || compare(a.skillId, b.skillId))
      .map(({ actorId, skillId, until }) => ({ actorId, skillId, remainingMs: until - this.simMs }));
    return { schemaVersion: 1, data: canonical({
      simMs: this.simMs, revision: this.revision, queue, cooldowns,
      history: [...this.history.values()].sort(byCommand),
      extensions: [...this.extensions.values()].sort((a, b) => compare(a.actorId, b.actorId)),
      processed: [...this.processed].sort()
    }) };
  }

  restore(save) {
    function check(condition) {
      if (!condition) throw new TypeError('Invalid combat save');
    }
    check(!this.disposed && save?.schemaVersion === 1);
    const data = canonical(save.data);
    const { simMs, revision, processed } = data;
    check(integer(simMs) && (revision === null || integer(revision)) && validIds(processed));
    const history = new Map(), queue = new Map(), cooldowns = new Map(), extensions = new Map();
    for (const row of data.history) {
      const { commandId, intent, result, move, cancelled } = row;
      check(validId(commandId) && !history.has(commandId) && typeof result.ok === 'boolean');
      if (move) check(!intent && move.commandId === commandId && result.actorId === move.actorId);
      else {
        check(normalize(intent).commandId === commandId);
        if (result.ok) {
          const initial = startTimeline(intent, this.catalog.get(intent.skillId), intent.simMs);
          check(JSON.stringify(canonical(initial)) === JSON.stringify(result.value));
        } else check(validId(result.code) && validId(result.reasonZh));
        if (cancelled) check(cancelled.commandId === commandId && cancelled.phase === 'CANCELLED');
      }
      history.set(commandId, row);
    }
    const tokens = new Set();
    for (const row of data.queue) {
      const { intent, timeline: t, token, controls, remainingMs } = row;
      const prior = history.get(intent.commandId);
      check(prior?.result.ok && JSON.stringify(prior.intent) === JSON.stringify(intent) &&
        !queue.has(intent.commandId) && typeof t.settled === 'boolean' &&
        remainingMs === Math.max(0, t.endMs - simMs));
      const cancelled = t.phase === 'CANCELLED';
      const expected = sampleTimeline(prior.result.value, simMs);
      if (cancelled) {
        expected.phase = 'CANCELLED';
        check(integer(t.elapsedMs) && t.elapsedMs <= expected.elapsedMs);
        expected.elapsedMs = t.elapsedMs;
      }
      check(JSON.stringify(canonical({ ...expected, settled: t.settled })) === JSON.stringify(t));
      check(cancelled === Boolean(prior.cancelled) && (!t.settled || t.activeAtMs <= simMs));
      check(Array.isArray(controls) && controls.length === members(intent).length &&
        controls.every(c => Array.isArray(c) && c.length === 3));
      if (cancelled || t.settled) check(token === null);
      else {
        check(validId(token) && !tokens.has(token) && t.activeAtMs >= simMs);
        tokens.add(token);
      }
      queue.set(intent.commandId, { intent, timeline: t, token, controls });
    }
    for (const { actorId, skillId, remainingMs } of data.cooldowns) {
      const key = readyAtKey(actorId, skillId);
      check(validId(actorId) && this.catalog.has(skillId) && integer(remainingMs) &&
        remainingMs > 0 && remainingMs <= this.catalog.get(skillId).cooldownMs &&
        integer(simMs + remainingMs) && !cooldowns.has(key));
      cooldowns.set(key, { actorId, skillId, until: simMs + remainingMs });
    }
    for (const state of data.extensions) {
      check(validId(state.actorId) && !extensions.has(state.actorId) && validIds(state.brokenParts) &&
        state.link >= 0 && state.link <= 100 && Number.isFinite(state.link) &&
        Number.isFinite(state.poise) && state.poise >= 0 && !Array.isArray(state.parts) &&
        Object.entries(state.parts).every(([id, hp]) => validId(id) && Number.isFinite(hp) && hp >= 0));
      extensions.set(state.actorId, state);
    }
    const old = [...this.queue.values()];
    Object.assign(this, { simMs, revision, history, queue, cooldowns, extensions, processed: new Set(processed) });
    for (const { token } of old) if (token !== null && !tokens.has(token)) this.release(token);
  }

  dispose() {
    if (this.disposed) return;
    this.disposed = true;
    for (const { token } of this.queue.values()) if (token !== null) this.release(token);
    this.queue.clear();
    this.history.clear();
    this.extensions.clear();
    this.cooldowns.clear();
    this.processed.clear();
  }
}
