import { createNpc, promoteNpc } from './LivingNpcActor.js';
import { decideNpc } from './NpcUtilityPlanner.js';
import { composeDialogue, makeFlavorRequest } from './NpcKnowledge.js';
import {
  deriveFactMemoryUpdates,
  normalizeKnownList,
  pruneKnownFacts,
  recordKnownFact,
  resolveFrameGameSec,
  toEntityKey,
} from '../DecisionPolicy.js';

const NPC_FACT_EVENTS = new Set([
  'ration.contested', 'ration.claimed', 'ration.shared', 'item.rejected', 'item.taken', 'item.shared', 'meal.consumed',
]);

const id = value => typeof value === 'string' && !!value.trim();
const natural = value => Number.isSafeInteger(value) && value >= 0;
const roles = ['TANK', 'HEALER', 'DPS', 'SUPPORT', 'CC'];
const verbs = ['fight', 'trade', 'talk', 'recruit'];
const branches = ['action', 'trade', 'dialogue', 'join'];
const stances = ['NEUTRAL', 'HOSTILE', 'WARY', 'FLEE', 'SURRENDERED', 'ALLY', 'FRIENDLY'];
const fail = (code, reasonZh) => ({ ok: false, code, reasonZh });
const ordered = map => [...map.keys()].sort().map(key => [key, map.get(key)]);
const sameKeys = (obj, keys) => Object.keys(obj).length === keys.length && keys.every(key => Object.hasOwn(obj, key));
const sortedIds = list => Array.isArray(list) && list.every((v, i) => id(v) && (!i || list[i - 1] <= v));

function canonical(value) {
  if (Array.isArray(value)) return value.map(canonical);
  if (value && Object.getPrototypeOf(value) === Object.prototype) {
    return Object.fromEntries(Object.keys(value).sort().map(k => [k, canonical(value[k])]));
  }
  if (value === null || ['string', 'boolean'].includes(typeof value) || Number.isFinite(value)) return value;
  throw new TypeError('Expected JSON data');
}

function check(condition) {
  if (!condition) throw new TypeError('Invalid living NPC snapshot');
}

// Keep only the clock projection. Host frame extensions may contain session-only data.
function clockFrame(frame) {
  const { tick, simMs, dtMs, gameSeconds, revision, weather, date, interval } = frame;
  const pick = (obj, keys) => Object.fromEntries(keys.map(key => [key, obj[key]]));
  return {
    tick, simMs, dtMs, gameSeconds, revision, weather,
    date: pick(date, ['day', 'dayOfSeason', 'season', 'year', 'hour', 'minute', 'second', 'secondOfDay', 'phase']),
    interval: interval === null ? null : pick(interval, ['fromSec', 'toSec', 'elapsedSec', 'reason', 'sequence']),
  };
}

function validFrame(f) {
  const { date, interval } = f;
  return [f.tick, f.simMs, f.dtMs, f.revision, date.day, date.dayOfSeason, date.year, date.hour,
    date.minute, date.second, date.secondOfDay].every(natural) && date.hour < 24 && date.minute < 60
    && date.second < 60 && date.secondOfDay < 86400 && Number.isFinite(f.gameSeconds)
    && id(f.weather) && id(date.season) && id(date.phase)
    && (interval === null || (natural(interval.sequence) && id(interval.reason)
      && [interval.fromSec, interval.toSec, interval.elapsedSec].every(Number.isFinite)))
    && JSON.stringify(canonical(f)) === JSON.stringify(canonical(clockFrame(f)));
}

function validRequest(r) {
  return [r.commandId, r.actorId, r.npcId].every(id) && r.actorId !== r.npcId
    && verbs.includes(r.verb) && natural(r.expectedRevision)
    && (r.optionId === undefined || id(r.optionId))
    && Object.keys(r).every(k => ['commandId', 'actorId', 'npcId', 'verb', 'expectedRevision', 'optionId'].includes(k));
}

function validReceipt({ request: r, value: v }) {
  const branch = branches[verbs.indexOf(r.verb)];
  if (!validRequest(r) || !sameKeys(v, ['kind', ...branches]) || v.kind !== r.verb
      || branches.some(k => k !== branch && v[k] !== null)) return false;
  const part = v[branch];
  switch (branch) {
    case 'dialogue':
      return sameKeys(part, ['actorId', 'lineZh', 'optionIds', 'tellZh', 'expiresAtMs'])
        && id(part.actorId) && id(part.lineZh) && sortedIds(part.optionIds)
        && part.tellZh === null && part.expiresAtMs === null;
    case 'trade':
      return sameKeys(part, ['inventoryId', 'itemIds', 'revision'])
        && id(part.inventoryId) && sortedIds(part.itemIds) && natural(part.revision);
    case 'join':
      return sameKeys(part, ['commandId', 'actorId', 'controller', 'peerId', 'companionId', 'role', 'squadIndex', 'expectedRevision'])
        && part.commandId === r.commandId && part.actorId === r.npcId && part.controller === 'npc_ai'
        && part.peerId === null && id(part.companionId) && roles.includes(part.role)
        && natural(part.squadIndex) && part.squadIndex <= 3 && part.expectedRevision === r.expectedRevision;
    case 'action':
      return sameKeys(part, ['commandId', 'actorId', 'skillId', 'targetIds', 'targetPoint', 'simMs', 'priority', 'expectedRevision'])
        && part.commandId === r.commandId && part.actorId === r.actorId && id(part.skillId)
        && sortedIds(part.targetIds) && part.targetIds.length === 1 && part.targetIds[0] === r.npcId
        && part.targetPoint === null && natural(part.simMs) && part.priority === 100 && part.expectedRevision === r.expectedRevision;
  }
}

function baseActor(resident) {
  return createNpc({ resident, authored: resident.authored, stats: resident.stats, inventoryId: resident.inventoryId });
}

function initial(resident) {
  return { npc: baseActor(resident), gifts: 0, joinedBy: null, status: 'active', successorId: null, threatId: null };
}

// Host projections may decorate registry residents with authored/stats and supply
// dialogue.contextFor(actorId, frame, playerId) and planner.contextFor(actorId, frame).
// All ports are borrowed. Only committed event projections change resident state.
export class LivingNpcEngine {
  #ports;
  #records = new Map();
  #events = new Set();
  #commands = new Map();
  #flavor = new Map();
  #frame = null;
  #disposed = false;

  constructor({ registry, schedules, affinity, dialogue, readInventory, planner, llm, roll, worldId }) {
    if (Array.isArray(registry)) registry = new Map(registry.map(r => [r.actorId, r]));
    this.#ports = { registry, schedules, affinity, dialogue, readInventory, planner, llm, roll,
      worldId: id(worldId) ? worldId : 'local' };
  }

  #resident(actorId) {
    const { registry } = this.#ports;
    return registry.getActor?.(actorId) ?? registry.get?.(actorId) ?? null;
  }

  #actorIds() {
    const { registry } = this.#ports;
    if (registry instanceof Map) return [...registry.keys()].sort();
    if (registry.listActorIds) return [...new Set(registry.listActorIds())].sort();
    return registry.listPopulatedSettlementIds().flatMap(key =>
      registry.getSettlementGraph(key).residents.map(r => r.actorId)).sort();
  }

  get(actorId) {
    const changed = this.#records.get(actorId);
    if (changed) return { ...changed.npc };
    const resident = this.#resident(actorId);
    return resident ? baseActor(resident) : null;
  }

  #slot(resident) {
    const { schedules } = this.#ports;
    return schedules?.getResidentSchedule?.(resident.actorId)
      ?? schedules?.scheduleAt?.(resident.scheduleId ?? resident.actorId, this.#frame)
      ?? resident.currentSchedule ?? null;
  }

  step(frame) {
    if (this.#disposed || ![frame.tick, frame.simMs, frame.dtMs, frame.revision].every(natural)
        || (this.#frame && (frame.tick <= this.#frame.tick || frame.simMs < this.#frame.simMs))) return [];
    this.#frame = clockFrame(frame);
    if (!frame.dtMs) return [];
    const { planner, roll, worldId: portWorldId } = this.#ports;
    const worldId = id(frame.worldId) ? frame.worldId : (portWorldId ?? 'local');
    const gameSec = resolveFrameGameSec(frame);
    const decide = typeof planner === 'function' ? planner : planner?.decideNpc ?? decideNpc;
    const decisions = [];
    for (const actorId of this.#actorIds()) {
      const resident = this.#resident(actorId);
      const record = this.#records.get(actorId);
      if (record?.known?.length) {
        const kept = pruneKnownFacts(record.known, gameSec);
        if (kept.length) record.known = kept;
        else delete record.known;
      }
      if (!resident || record?.joinedBy || (record && record.status !== 'active')
          || (resident.status && resident.status !== 'active')) continue;
      const npc = record?.npc ?? baseActor(resident);
      if (npc.controller !== 'npc_ai') continue;
      const context = planner?.contextFor?.(actorId, frame) ?? {};
      const schedule = this.#slot(resident);
      const policyExtras = {};
      if (decide === decideNpc) {
        const temperamentTag = resident.preferences?.temperamentTag;
        if (id(temperamentTag)) policyExtras.temperamentTag = temperamentTag;
        const intel = resident.stats?.intelligence ?? resident.stats?.int;
        if (Number.isFinite(intel)) policyExtras.intelligence = intel;
        const recKnown = record?.known ?? [];
        const ctxKnown = Array.isArray(context.known) ? context.known : [];
        if (recKnown.length || ctxKnown.length) {
          let merged = recKnown.slice();
          for (const row of ctxKnown) merged = recordKnownFact(merged, row);
          policyExtras.known = merged;
        }
        if (worldId !== 'local' || recKnown.length || ctxKnown.length) policyExtras.worldId = worldId;
        if (typeof roll === 'function' && context.roll === undefined) {
          policyExtras.roll = (purpose, ordinal) => roll(actorId, purpose, ordinal);
        }
      }
      const decision = decide({ ...npc }, {
        courage: resident.stats?.courage, safeAnchorId: resident.homeSlotId,
        skillId: resident.stats?.skillId, threatId: record?.threatId, ...policyExtras, ...context,
        ...(policyExtras.known ? { known: policyExtras.known } : {}), frame, schedule,
      });
      if (decision?.actorId === actorId) decisions.push(decision);
    }
    return decisions;
  }

  interact(request) {
    if (this.#disposed || !request || !validRequest(request)) return fail('INVALID_REQUEST', '没听清你的来意。');
    const { commandId, expectedRevision, actorId, verb, npcId, optionId } = request;
    const prior = this.#commands.get(commandId);
    if (prior) return JSON.stringify(canonical(request)) === JSON.stringify(canonical(prior.request))
      ? { ok: true, value: structuredClone(prior.value) } : fail('COMMAND_CONFLICT', '刚才说的可不是这件事。');
    if (expectedRevision !== (this.#frame?.revision ?? 0)) return fail('STALE_REVISION', '情形变了，咱们重新商量。');
    const original = this.#records.get(npcId);
    // Only the quest conversation follows a successor. Inventory and combat never do.
    const target = verb === 'talk' && original?.successorId ? original.successorId : npcId;
    const resident = this.#resident(target);
    if (!resident) return fail('UNKNOWN_NPC', '这里找不到这个人。');
    const state = this.#records.get(target) ?? initial(resident);
    const { npc } = state;
    if (state.status !== 'active' || ['missing', 'deceased', 'traveling'].includes(resident.status)) {
      return fail('UNAVAILABLE', state.status === 'down' ? '人还没醒，等醒了再来吧。' : '人已经不在这里了。');
    }
    const slot = this.#slot(resident);
    if (verb !== 'fight' && ['HOSTILE', 'FLEE'].includes(npc.stance)) return fail('HOSTILE', '你先退开，别再靠近我！');
    if (verb !== 'fight' && (slot?.availableForInteraction === false || slot?.blockedVerbs?.includes(verb))) {
      return fail('SCHEDULE_CONFLICT', slot.activityTag === 'night_sleep' ? '屋里已经熄灯，天亮再来吧。' : '眼下走不开，等我忙完吧。');
    }

    const { affinity, dialogue, readInventory } = this.#ports;
    const value = { kind: verb, action: null, join: null, dialogue: null, trade: null };
    let context;
    if (verb === 'fight') {
      value.action = {
        commandId, actorId, skillId: optionId ?? 'basic_melee', targetIds: [npcId], targetPoint: null,
        simMs: this.#frame?.simMs ?? 0, priority: 100, expectedRevision,
      };
    } else if (verb === 'trade') {
      const attitude = affinity?.evaluateTrustedTradeAndRoutineShift?.(npcId);
      if (resident.trade?.enabled === false || attitude?.stanceId === 'hostile_guarded') {
        return fail('REFUSED', '今天不做这笔买卖。');
      }
      const quote = readInventory?.(npc.inventoryId);
      if (!quote || (quote.inventoryId && quote.inventoryId !== npc.inventoryId) || !natural(quote.revision)
          || !Array.isArray(quote.itemIds) || !quote.itemIds.every(id)) return fail('NO_STOCK', '货还没点清。');
      value.trade = { inventoryId: npc.inventoryId, itemIds: [...quote.itemIds].sort(), revision: quote.revision };
    } else if (verb === 'recruit') {
      if (state.joinedBy || npc.controller !== 'npc_ai') return fail('ALREADY_JOINED', '我已经有队伍了。');
      if (resident.recruitable === false || slot?.canLeave === false) return fail('ON_DUTY', '我还得守着这里。');
      const { role = 'SUPPORT', squadIndex = 0 } = resident.stats ?? {};
      if (!roles.includes(role) || !natural(squadIndex) || squadIndex > 3) return fail('NO_SLOT', '队里没合适的位置。');
      value.join = { commandId, actorId: npcId, controller: 'npc_ai', peerId: null,
        companionId: npcId, role, squadIndex, expectedRevision };
    } else {
      context = { ...(resident.authored ?? {}), ...dialogue?.contextFor?.(target, this.#frame, actorId, npcId), optionId };
      if (dialogue?.buildTopicChipsUiList && !context.options && !context.optionIds) {
        const chips = dialogue.buildTopicChipsUiList({ profile: resident.profile ?? {} });
        context.optionIds = chips.filter(c => c.enabled).map(c => c.chipId);
      }
      value.dialogue = composeDialogue(npc, context);
      if (optionId && !value.dialogue.optionIds.includes(optionId)) return fail('LOCKED_OPTION', '这事我说不上来。');
    }
    this.#commands.set(commandId, canonical({ request, value, joined: false }));
    if (context) this.#suggest(npc, value.dialogue, context);
    return { ok: true, value };
  }

  #suggest(npc, line, context) {
    const { llm, dialogue } = this.#ports;
    if (!llm) return;
    const key = npc.actorId;
    this.#flavor.get(key)?.cancel();
    try {
      const ticket = llm.suggest(makeFlavorRequest(npc, line, context), context.performance);
      this.#flavor.set(key, ticket);
      const release = () => {
        if (this.#flavor.get(key) === ticket) this.#flavor.delete(key);
      };
      ticket.candidate.then(release, release);
      // Optional presentation sink for the NEXT line. No callback into game state.
      dialogue?.onFlavor?.(key, ticket);
    } catch {
      // A failing presentation port cannot invalidate an accepted talk command.
      this.#flavor.get(key)?.cancel();
      this.#flavor.delete(key);
    }
  }

  consume(event) {
    const p = event.payload ?? {};
    if (this.#disposed || !id(event.eventId) || this.#events.has(event.eventId)
        || event.ok === false || p.success === false || p.ok === false) return;
    const kind = event.type.split('.').at(-1);
    const worldId = id(p.worldId) ? p.worldId : (this.#ports.worldId ?? 'local');
    const gameSec = Number.isFinite(event.gameSec)
      ? event.gameSec
      : Number.isFinite(p.gameSec)
        ? p.gameSec
        : (this.#frame ? resolveFrameGameSec(this.#frame) : 0);
    if (NPC_FACT_EVENTS.has(event.type) || kind === 'theft') {
      const updates = deriveFactMemoryUpdates(event, { worldId, gameSec });
      let applied = false;
      for (const u of updates) {
        const res = this.#resident(u.actorId);
        if (!res) continue;
        const next = structuredClone(this.#records.get(u.actorId) ?? initial(res));
        next.known = recordKnownFact(next.known ?? [], u.record);
        this.#records.set(u.actorId, next);
        applied = true;
      }
      if (applied) this.#events.add(event.eventId);
      return;
    }
    const key = p.npcId ?? p.victimId ?? p.targetId ?? p.actorId ?? event.actorId;
    const resident = this.#resident(key);
    if (!resident) return;
    const state = structuredClone(this.#records.get(key) ?? initial(resident));
    let deed;
    switch (kind) {
      case 'recruited': {
        const commandId = event.causedByCommandId ?? p.commandId;
        const receipt = this.#commands.get(commandId);
        if (state.joinedBy || state.status !== 'active' || receipt?.value.join?.actorId !== key || receipt.joined) return;
        receipt.joined = true;
        state.joinedBy = receipt.request.actorId;
        break;
      }
      case 'left':
        if (!state.joinedBy) return;
        state.joinedBy = null;
        break;
      case 'rescued':
        if (state.status === 'dead' || state.status === 'replaced') return;
        state.status = 'active';
        deed = p.deedTag;
        break;
      case 'gift':
        if (p.effective !== true) return;
        state.gifts = Math.min(3, state.gifts + 1);
        deed = p.deedTag;
        break;
      case 'crime':
      case 'majorCrime':
      case 'assaulted':
        state.npc.stance = p.stance === 'FLEE' || resident.stats?.courage < 0.35 ? 'FLEE' : 'HOSTILE';
        state.threatId = p.sourceId ?? event.actorId ?? null;
        if (!id(state.threatId) || state.threatId === key) state.threatId = null;
        deed = p.deedTag ?? 'assaulted_townsfolk';
        break;
      case 'defeated': {
        const policy = state.npc.essentialPolicy;
        state.npc.stance = 'HOSTILE';
        state.status = policy === 'MORTAL' ? 'dead' : 'down';
        if (policy === 'SUCCESSOR') {
          const next = p.successorId ?? resident.authored?.successorId
            ?? this.#ports.registry.resolveFallbackActorBinding?.({ failedActorId: key })?.fallbackActorId;
          if (id(next) && next !== key && this.#resident(next) && !this.#records.get(next)?.successorId) {
            state.successorId = next;
            state.status = 'replaced';
          }
        }
        break;
      }
      case 'recovered':
        if (state.status !== 'down') return;
        state.status = 'active';
        break;
      case 'reconciled': {
        const otherId = p.sourceId ?? event.actorId;
        state.npc.stance = 'NEUTRAL';
        state.threatId = null;
        if (state.known?.length && id(otherId)) {
          const otherKey = toEntityKey(worldId, 'actor', otherId);
          if (otherKey) {
            state.known = recordKnownFact(state.known, {
              key: otherKey, observedAt: gameSec, expiresAt: gameSec + 3600,
              kind: 'truce', eventId: event.eventId, sourceKey: otherKey,
              targetKey: toEntityKey(worldId, 'actor', key),
              outcome: 'reconciled', relation: 'neutral', weight: 1,
            });
          }
        }
        deed = p.deedTag;
        break;
      }
      default: return;
    }
    state.npc = promoteNpc(state.npc, { type: event.type, payload: { ...p, giftCount: state.gifts } });
    if (id(deed)) this.#ports.affinity?.recordPlayerInteractionDeed?.(key, deed, { dayIndex: this.#frame?.date.day });
    this.#records.set(key, state);
    this.#events.add(event.eventId);
    this.#flavor.get(key)?.cancel();
  }

  serialize() {
    return { schemaVersion: 1, data: canonical({
      commands: ordered(this.#commands), events: [...this.#events].sort(), residents: ordered(this.#records),
      frame: this.#frame,
    }) };
  }

  restore(save) {
    check(save?.schemaVersion === 1);
    const data = canonical(save.data);
    check(sameKeys(data, ['commands', 'events', 'residents', 'frame']));
    const { events, residents, commands, frame } = data;
    check(sortedIds(events) && new Set(events).size === events.length);
    check(frame === null || validFrame(frame));
    check(Array.isArray(residents) && Array.isArray(commands));
    const records = new Map();
    for (const [key, state] of residents) {
      const resident = this.#resident(key);
      check(id(key) && resident && !records.has(key));
      const baseKeys = Object.keys(initial(resident));
      const hasKnown = Object.hasOwn(state, 'known');
      check(sameKeys(state, hasKnown ? [...baseKeys, 'known'] : baseKeys));
      if (hasKnown) {
        const normalized = normalizeKnownList(state.known);
        check(Array.isArray(normalized));
        if (normalized.length) state.known = normalized;
        else delete state.known;
      }
      const base = baseActor(resident);
      const { npc, joinedBy, status, successorId, gifts, threatId } = state;
      check(sameKeys(npc, Object.keys(base)) && [1, 2].includes(npc.tier) && npc.tier >= base.tier
        && stances.includes(npc.stance) && Object.keys(base).every(k => ['tier', 'stance'].includes(k) || npc[k] === base[k]));
      check(natural(gifts) && gifts <= 3 && (joinedBy === null || id(joinedBy)) && (threatId === null || id(threatId))
        && ['active', 'down', 'replaced', 'dead'].includes(status)
        && (status === 'replaced' ? npc.essentialPolicy === 'SUCCESSOR' && successorId !== key && id(successorId)
          && this.#resident(successorId) : successorId === null));
      records.set(key, state);
    }
    const journal = new Map();
    for (const [key, entry] of commands) {
      check(sameKeys(entry, ['request', 'value', 'joined']) && entry.request.commandId === key
        && !journal.has(key) && validReceipt(entry)
        && (entry.joined === false || (entry.joined === true && entry.request.verb === 'recruit')));
      journal.set(key, entry);
    }
    this.#cancelAll();
    this.#records = records;
    this.#events = new Set(events);
    this.#commands = journal;
    this.#frame = frame;
  }

  #cancelAll() {
    for (const ticket of this.#flavor.values()) ticket.cancel();
    this.#flavor.clear();
  }

  dispose() {
    this.#disposed = true;
    this.#cancelAll();
  }
}
