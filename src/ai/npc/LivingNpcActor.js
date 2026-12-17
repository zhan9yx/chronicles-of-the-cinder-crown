const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const VALID_CONTROLLERS = new Set(['human', 'npc_ai']);
const VALID_STANCES = new Set(['NEUTRAL', 'HOSTILE', 'WARY', 'FLEE', 'SURRENDERED', 'ALLY', 'FRIENDLY']);
const VALID_POLICIES = new Set(['MORTAL', 'KNOCKOUT_ONLY', 'SUCCESSOR']);
const VALID_VERBS = new Set(['fight', 'trade', 'talk', 'recruit']);
const HEARSAY_ROLES = new Set(['hearsay', 'rumor', 'secondhand']);
const PROMOTE_KINDS = new Set(['recruited', 'rescued', 'assaulted', 'majorCrime']);

const hasOwn = (obj, key) => Object.prototype.hasOwnProperty.call(obj, key);
const validId = value => typeof value === 'string' && value.length > 0 && value.trim().length > 0;

function readPlainData(value) {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) return null;
  const proto = Object.getPrototypeOf(value);
  if (proto !== Object.prototype && proto !== null) return null;
  const keys = Reflect.ownKeys(value);
  const out = {};
  for (let i = 0; i < keys.length; i += 1) {
    const k = keys[i];
    if (typeof k !== 'string' || DANGEROUS_KEYS.has(k)) return null;
    const desc = Object.getOwnPropertyDescriptor(value, k);
    if (!desc || !desc.enumerable || !hasOwn(desc, 'value')) return null;
    out[k] = desc.value;
  }
  return out;
}

function readOptionalPlain(value) {
  if (value === undefined || value === null) return { ok: true, value: null };
  const parsed = readPlainData(value);
  return parsed ? { ok: true, value: parsed } : { ok: false, value: null };
}

// Extracts explicit task/author restrictions without altering the shared actor ID,
// schedule, succession policy, or four-branch interaction model.
export function residentRestrictions(resident) {
  const res = readPlainData(resident);
  const story = res ? readOptionalPlain(res.authored) : { ok: false, value: null };
  const authored = story.ok ? story.value : null;
  const resTrade = res ? readOptionalPlain(res.trade) : { ok: false, value: null };
  const authoredTrade = authored ? readOptionalPlain(authored.trade) : { ok: false, value: null };
  const blocked = new Set();
  if (authored && Array.isArray(authored.blockedVerbs)) {
    for (let i = 0; i < authored.blockedVerbs.length; i += 1) {
      const desc = Object.getOwnPropertyDescriptor(authored.blockedVerbs, i);
      if (desc && desc.enumerable && hasOwn(desc, 'value') && VALID_VERBS.has(desc.value)) {
        blocked.add(desc.value);
      }
    }
  }
  return Object.freeze({
    recruitable: res?.recruitable !== false && authored?.recruitable !== false && !blocked.has('recruit'),
    tradeEnabled: resTrade.value?.enabled !== false && authoredTrade.value?.enabled !== false && !blocked.has('trade'),
    allowSuccession: authored?.allowSuccession !== false,
    blockedVerbs: Object.freeze([...blocked].sort()),
  });
}

// The actorId is also the key into the host's private memory and combat services.
// Promotion never constructs a second resident, copies either service's records,
// or raises the actor's knowledge ceiling.
export function createNpc(input) {
  const params = readPlainData(input);
  if (!params) throw new TypeError('Invalid resident identity or policy');
  const resident = readPlainData(params.resident);
  const storyOpt = readOptionalPlain(params.authored !== undefined ? params.authored : resident?.authored);
  const statsOpt = readOptionalPlain(params.stats === undefined ? {} : params.stats);
  if (!resident || !storyOpt.ok || !statsOpt.ok) {
    throw new TypeError('Invalid resident identity or policy');
  }
  const story = storyOpt.value;
  const stats = statsOpt.value ?? {};
  const { actorId } = resident;
  const tier = story || resident.tier === 2 ? 2 : 1;
  const requested = story?.ceiling ?? resident.ceiling ?? 'L1';
  const ceiling = requested === 'L3' && story && tier === 2 ? 'L3'
    : (requested === 'L2' || requested === 'L3') ? 'L2' : 'L1';
  const npc = {
    actorId,
    tier,
    ceiling,
    factionId: resident.factionId ?? resident.polityId ?? story?.factionId ?? resident.settlementId ?? 'independent',
    inventoryId: params.inventoryId ?? resident.inventoryId ?? `inventory:${actorId}`,
    scheduleId: resident.scheduleId ?? story?.scheduleId ?? actorId,
    combatPresetId: stats.combatPresetId ?? resident.combatPresetId ?? story?.combatPresetId
      ?? resident.professionId ?? 'civilian',
    essentialPolicy: story?.essentialPolicy ?? resident.essentialPolicy ?? 'MORTAL',
    stance: resident.stance ?? 'NEUTRAL',
    controller: resident.controller ?? 'npc_ai',
  };
  if (![actorId, npc.factionId, npc.inventoryId, npc.scheduleId, npc.combatPresetId].every(validId)
      || !VALID_CONTROLLERS.has(npc.controller)
      || !VALID_STANCES.has(npc.stance)
      || !VALID_POLICIES.has(npc.essentialPolicy)) {
    throw new TypeError('Invalid resident identity or policy');
  }
  return npc;
}

// The event projector counts distinct, committed gifts. The public actor has no bond counters.
// Hearsay and unverified events can never promote a resident, and promotion never raises ceiling.
export function promoteNpc(npc, event) {
  const actor = readPlainData(npc);
  const ev = readPlainData(event);
  if (!actor || !ev || typeof ev.type !== 'string' || !ev.type.trim()) return npc;
  const detailOpt = ev.payload !== undefined ? readOptionalPlain(ev.payload) : { ok: true, value: ev };
  if (!detailOpt.ok || !detailOpt.value) return npc;
  const detail = detailOpt.value;
  const kind = ev.type.split('.').at(-1);
  if (actor.tier === 2 || ev.ok === false || ev.verified === false
      || detail.ok === false || detail.success === false || detail.verified === false
      || HEARSAY_ROLES.has(ev.role) || HEARSAY_ROLES.has(detail.role)
      || (detail.npcId !== undefined && detail.npcId !== actor.actorId)) {
    return npc;
  }
  const eligible = PROMOTE_KINDS.has(kind)
    || (kind === 'crime' && detail.major === true)
    || (kind === 'gift' && detail.effective === true && Number.isSafeInteger(detail.giftCount) && detail.giftCount >= 3);
  return eligible ? { ...actor, tier: 2 } : npc;
}
