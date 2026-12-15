const isId = value => typeof value === 'string' && value.length > 0 && value.trim() === value;
const field = (row, key) => Object.getOwnPropertyDescriptor(row, key)?.value;
const identity = row => JSON.stringify([row.actorId, row.eventId, row.hook]);

// Detach the five saved scalars at both ingress points. No payload or host context is retained.
function readSignal(row) {
  if (!row || typeof row !== 'object' || Array.isArray(row)) return null;
  const eventId = field(row, 'eventId'), actorId = field(row, 'actorId');
  const gameHour = field(row, 'gameHour'), hook = field(row, 'hook');
  const withinHours = field(row, 'withinHours');
  if (!isId(eventId) || !isId(actorId) || !isId(hook) || !/^[a-zA-Z0-9_][\w.:/-]*$/.test(hook) ||
      Object.hasOwn(Object.prototype, hook) || !Number.isFinite(gameHour) || gameHour < 0 ||
      !Number.isFinite(withinHours) || withinHours <= 0) return null;
  return {eventId, actorId, gameHour, hook, withinHours};
}

function compare(a, b) {
  if (a.gameHour !== b.gameHour) return a.gameHour - b.gameHour;
  for (const key of ['actorId', 'eventId', 'hook']) {
    if (a[key] !== b[key]) return a[key] < b[key] ? -1 : 1;
  }
  return 0;
}

/**
 * One window per session, released with SeedQuestRuntimeAdapter. The host checks
 * world and owner before restore. The newest maxEntries facts across the session
 * are also the saved replay history. Queries never consume or expire that history.
 */
export class SignalWindow {
  #entries = new Map();
  #maxEntries;
  #disposed = false;

  constructor({maxEntries}) {
    if (!Number.isSafeInteger(maxEntries) || maxEntries <= 0)
      throw RangeError('Invalid quest signal capacity');
    this.#maxEntries = maxEntries;
  }

  record(signal) {
    if (this.#disposed) return {ok:false, reason:'disposed'};
    const row = readSignal(signal);
    if (!row) return {ok:false, reason:'invalid_signal'};
    const key = identity(row);
    if (this.#entries.has(key)) return {ok:true, recorded:false};
    if (this.#entries.size === this.#maxEntries) {
      let oldest;
      for (const saved of this.#entries.values()) {
        if (!oldest || compare(saved, oldest) < 0) oldest = saved;
      }
      if (compare(row, oldest) <= 0) return {ok:true, recorded:false};
      this.#entries.delete(identity(oldest));
    }
    this.#entries.set(key, row);
    return {ok:true, recorded:true};
  }

  // SeedQuestTelemetry uses absolute game hours and a half-open interval, even across midnight.
  recent(actorId, gameHour) {
    if (!isId(actorId) || !Number.isFinite(gameHour) || gameHour < 0)
      return {ok:false, reason:'invalid_query'};
    const hooks = new Set();
    for (const row of this.#entries.values()) {
      const age = gameHour - row.gameHour;
      if (row.actorId === actorId && age >= 0 && age < row.withinHours) hooks.add(row.hook);
    }
    return [...hooks].sort();
  }

  serialize() {
    return {version:1, entries:[...this.#entries.values()].sort(compare).map(row => ({...row}))};
  }

  restore(data) {
    if (this.#disposed) return {ok:false, reason:'disposed'};
    if (!data || typeof data !== 'object' || Array.isArray(data) || field(data, 'version') !== 1)
      return {ok:false, reason:'invalid_snapshot'};
    const entries = field(data, 'entries');
    if (!Array.isArray(entries) || entries.length > this.#maxEntries)
      return {ok:false, reason:'invalid_snapshot'};
    const next = new Map();
    for (let i = 0; i < entries.length; i++) {
      const row = readSignal(field(entries, i));
      if (!row) return {ok:false, reason:'invalid_snapshot'};
      const key = identity(row);
      if (next.has(key)) return {ok:false, reason:'invalid_snapshot'};
      next.set(key, row);
    }
    this.#entries = next;
    return {ok:true};
  }

  dispose() {
    this.#disposed = true;
    this.#entries.clear();
  }
}
