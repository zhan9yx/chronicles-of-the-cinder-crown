const ruleKeys = ['id', 'eventType', 'hook', 'where', 'withinHours'];
const isRecord = value => value !== null && typeof value === 'object' &&
  [null, Object.prototype].includes(Object.getPrototypeOf(value));
const isId = value => typeof value === 'string' && value.length > 0 && value.trim() === value;
const isKey = value => isId(value) && /^[a-zA-Z0-9_][\w.:/-]*$/.test(value) &&
  !Object.hasOwn(Object.prototype, value);

// Only own data properties can supply facts. Never invoke a getter from a rule or a receipt.
const field = (row, key) => Object.getOwnPropertyDescriptor(row, key)?.value;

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
      if (!isKey(expected)) break;
      return (_, payload) => field(payload, key) === expected;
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
