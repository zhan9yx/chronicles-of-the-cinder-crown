const ruleKeys = ['id', 'eventType', 'hook', 'where', 'withinHours'];
const isRecord = value => value !== null && typeof value === 'object' &&
  [null, Object.prototype].includes(Object.getPrototypeOf(value));
const isId = value => typeof value === 'string' && value.length > 0 && value.trim() === value;
const isKey = value => isId(value) && /^[a-zA-Z0-9_][\w.:/-]*$/.test(value) &&
  value !== '__proto__' && value !== 'prototype' && !Object.hasOwn(Object.prototype, value);

// Only own data properties can supply facts. Never invoke a getter from a rule or a receipt.
const field = (row, key) => Object.getOwnPropertyDescriptor(row, key)?.value;

function readKeyList(value) {
  if (!Array.isArray(value) || Object.getPrototypeOf(value) !== Array.prototype ||
      Reflect.ownKeys(value).length !== value.length + 1) return null;
  const out = [];
  for (let i = 0; i < value.length; i += 1) {
    const desc = Object.getOwnPropertyDescriptor(value, i);
    if (!desc || !desc.enumerable || !Object.hasOwn(desc, 'value') || !isKey(desc.value)) return null;
    out.push(desc.value);
  }
  return out;
}

function condition(key, expected) {
  switch (key) {
    case 'withinMeters':
      if (!Number.isFinite(expected) || expected <= 0) break;
      return host => {
        const distance = field(host, 'distanceM');
        return Number.isFinite(distance) && distance >= 0 && distance < expected;
      };
    case 'explicit':
      if (typeof expected !== 'boolean') break;
      return host => field(host, key) === expected;
    case 'weather':
    case 'regionId':
    case 'locationId':
    case 'interaction':
      if (!isKey(expected)) break;
      return host => field(host, key) === expected;
    case 'fishId':
    case 'speciesId':
    case 'itemId':
    case 'cardId':
    case 'siteId':
    case 'via':
    case 'verb':
    case 'portId':
    case 'species':
    case 'temperature':
      if (!isKey(expected)) break;
      return (_, payload) => field(payload, key) === expected;
    case 'credited':
      if (typeof expected !== 'boolean') break;
      return (_, payload) => field(payload, key) === expected;
    case 'from':
    case 'conditions': {
      const required = isKey(expected) ? [expected] : readKeyList(expected);
      if (!required || required.length === 0) break;
      const snapshot = [...required];
      return (_, payload) => {
        const actual = readKeyList(field(payload, key));
        return actual !== null && snapshot.every(item => actual.includes(item));
      };
    }
  }
  throw TypeError('Invalid quest signal condition ' + String(key));
}

function compileRule(rule, allowed, seen) {
  if (!isRecord(rule) || Reflect.ownKeys(rule).some(key => !ruleKeys.includes(key)))
    throw TypeError('Invalid quest signal rule');
  const [id, eventType, hook, where, withinHours] = ruleKeys.map(key => field(rule, key));
  if (!isKey(id) || seen.has(id) || !isKey(eventType) || !allowed.has(hook) || !isRecord(where))
    throw TypeError('Invalid or duplicate quest signal definition');
  if (!Number.isFinite(withinHours) || withinHours <= 0)
    throw RangeError('Invalid quest signal window');
  const tests = Reflect.ownKeys(where).map(key => condition(key, field(where, key)));

  // Reject definitions that weaken the two existing SeedQuestRuntimeAdapter gates.
  if (hook === 'fished_during_storm' && (eventType !== 'catch' || field(where, 'weather') !== 'storm'))
    throw TypeError('Storm fishing requires a catch in storm weather');
  if (hook === 'read_auction_marks' && (eventType !== 'interact' ||
      field(where, 'locationId') !== 'auction_hall' || field(where, 'interaction') !== 'inspect' ||
      field(where, 'explicit') !== true || !(field(where, 'withinMeters') <= 8)))
    throw TypeError('Auction marks require an explicit inspection within range');

  seen.add(id);
  return {id, eventType, hook, withinHours, tests};
}

/**
 * Compile once from project rules and the seed schema's permitted hooks.
 * match(event, host) consumes completed facts only. The host binds actorId and
 * supplies weather, regionId, locationId, interaction, explicit and distanceM.
 * All where keys must match. Only fishId and speciesId read event.payload.
 * Each returned signal goes to SignalWindow.record. Malformed inputs return
 * {ok:false, reason}. The adapter retains busy checks and repeat prompt suppression.
 */
export function compileQuestSignals(rules, allowedHooks) {
  if (!Array.isArray(rules) || !(Array.isArray(allowedHooks) || allowedHooks instanceof Set))
    throw TypeError('Expected quest signal rules and allowed hooks');
  const allowed = new Set(allowedHooks);
  for (const hook of allowed) if (!isKey(hook)) throw TypeError('Invalid quest hook');
  const seen = new Set();
  const plan = Array.from(rules, rule => compileRule(rule, allowed, seen));
  plan.sort((a, b) => a.id < b.id ? -1 : a.id > b.id ? 1 : 0);

  function match(event, host) {
    if (!isRecord(event)) return {ok:false, reason:'invalid_event'};
    const eventId = field(event, 'eventId'), type = field(event, 'type');
    const actorId = field(event, 'actorId'), gameHour = field(event, 'gameHour');
    const payload = field(event, 'payload');
    if (!isId(eventId) || !isKey(type) || !isId(actorId) || !Number.isFinite(gameHour) ||
        gameHour < 0 || !isRecord(payload)) return {ok:false, reason:'invalid_event'};
    if (!isRecord(host) || !isId(field(host, 'actorId'))) return {ok:false, reason:'invalid_context'};
    if (actorId !== field(host, 'actorId')) return [];

    // One event may produce distinct hooks. For overlapping rules the first stable ID wins.
    const signals = new Map();
    for (const rule of plan) {
      const {eventType, hook, withinHours, tests} = rule;
      if (type === eventType && !signals.has(hook) && tests.every(test => test(host, payload)))
        signals.set(hook, {eventId, actorId, gameHour, hook, withinHours});
    }
    return [...signals.values()];
  }
  return Object.freeze({match});
}

/**
 * Converts a canonical worldFact into a QuestSignals event input using cumulative
 * gameHour = gameSec / 3600. Returns null for unowned (actorId === null) natural
 * events, or frozen {ok:false, reason} for malformed records without calling getters.
 */
export function eventFromWorldFact(fact) {
  if (!isRecord(fact)) return Object.freeze({ok:false, reason:'invalid_event'});
  const eventDesc = Object.getOwnPropertyDescriptor(fact, 'eventId');
  const typeDesc = Object.getOwnPropertyDescriptor(fact, 'type');
  const actorDesc = Object.getOwnPropertyDescriptor(fact, 'actorId');
  const secDesc = Object.getOwnPropertyDescriptor(fact, 'gameSec');
  const payloadDesc = Object.getOwnPropertyDescriptor(fact, 'payload');
  if (!eventDesc || !typeDesc || !actorDesc || !secDesc || !payloadDesc ||
      !Object.hasOwn(eventDesc, 'value') || !Object.hasOwn(typeDesc, 'value') ||
      !Object.hasOwn(actorDesc, 'value') || !Object.hasOwn(secDesc, 'value') ||
      !Object.hasOwn(payloadDesc, 'value')) {
    return Object.freeze({ok:false, reason:'invalid_event'});
  }
  const eventId = eventDesc.value, type = typeDesc.value;
  const actorId = actorDesc.value, gameSec = secDesc.value, payload = payloadDesc.value;
  if (!isId(eventId) || !isKey(type) || typeof gameSec !== 'number' ||
      !Number.isFinite(gameSec) || gameSec < 0 || !isRecord(payload)) {
    return Object.freeze({ok:false, reason:'invalid_event'});
  }
  if (actorId === null) return null;
  if (!isId(actorId)) return Object.freeze({ok:false, reason:'invalid_event'});
  const gameHour = gameSec === 0 ? 0 : gameSec / 3600;
  return Object.freeze({eventId, type, actorId, gameHour, payload});
}
