const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const VALID_STANCES = new Set(['NEUTRAL', 'HOSTILE', 'WARY', 'FLEE']);
const INCIDENT_KINDS = new Set(['assaulted', 'assault', 'theft', 'trespass', 'crime', 'majorCrime']);
const INACTIVE_STATUSES = new Set(['dead', 'deceased', 'down', 'missing', 'traveling', 'replaced']);
const DATA_REQUIRED_KEYS = ['cases', 'events', 'stances'];
const DATA_ALLOWED_KEYS = new Set(['cases', 'events', 'stances', 'caseMeta', 'observations', 'deadlines']);
const CASE_META_KEYS = ['eventId', 'victimId', 'sourceId', 'reporterIds', 'observedAt', 'expiresAt', 'reconciled'];
const OBS_KEYS = ['eventId', 'kind', 'victimId', 'sourceId', 'factionId', 'witnessIds', 'reporterIds', 'stance', 'reportId', 'reasons', 'observedAt', 'expiresAt'];
const DEFAULT_SOUND_RADIUS_M = 24;
const DEFAULT_SOUND_TTL_SEC = 180;
const MAX_WITNESS_LIST = 512;
const MAX_REASONS = 512;

const hasOwn = (obj, key) => Object.prototype.hasOwnProperty.call(obj, key);
const id = value => typeof value === 'string' && value.length > 0 && value.trim().length > 0;
const finite = value => typeof value === 'number' && Number.isFinite(value);
const nonNegFinite = value => finite(value) && value >= 0;
const safeInt = value => typeof value === 'number' && Number.isSafeInteger(value);
const cleanZero = value => (value === 0 ? 0 : value);
const reject = (code, reasonZh) => Object.freeze({ ok: false, code, reasonZh });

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

function readPlain(value) {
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

function isDenseArray(value, maxLen = MAX_WITNESS_LIST) {
  if (!Array.isArray(value) || Object.getPrototypeOf(value) !== Array.prototype) return false;
  if (value.length > maxLen) return false;
  if (Reflect.ownKeys(value).length !== value.length + 1) return false;
  for (let i = 0; i < value.length; i += 1) {
    const desc = Object.getOwnPropertyDescriptor(value, i);
    if (!desc || !desc.enumerable || !hasOwn(desc, 'value')) return false;
  }
  return true;
}

function readPosition(raw) {
  const p = readPlain(raw);
  if (!p || !finite(p.x) || !finite(p.y) || !finite(p.z)) return null;
  return { x: cleanZero(p.x), y: cleanZero(p.y), z: cleanZero(p.z) };
}

function distance(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
}

function ordered(map) {
  return [...map].sort(([a], [b]) => compareCodePoint(a, b));
}

function exactKeys(obj, keys) {
  const own = Object.keys(obj);
  return own.length === keys.length && keys.every(key => hasOwn(obj, key));
}

function strictlySortedIds(list) {
  return isDenseArray(list, MAX_WITNESS_LIST)
    && list.every((v, i) => id(v) && (i === 0 || compareCodePoint(list[i - 1], v) < 0));
}

function uniqueSortedIds(list) {
  if (!isDenseArray(list, MAX_WITNESS_LIST)) return [];
  const set = new Set();
  for (let i = 0; i < list.length; i += 1) {
    if (id(list[i])) set.add(list[i]);
  }
  return [...set].sort(compareCodePoint);
}

function parseEntries(rows, valid) {
  if (!isDenseArray(rows, 16384)) throw new TypeError('Invalid witness record');
  const result = new Map();
  for (let i = 0; i < rows.length; i += 1) {
    const pair = rows[i];
    if (!isDenseArray(pair, 2) || pair.length !== 2 || !id(pair[0]) || result.has(pair[0])) {
      throw new TypeError('Invalid witness record');
    }
    const parsed = valid(pair[1]);
    if (parsed === null) throw new TypeError('Invalid witness record');
    result.set(pair[0], parsed);
  }
  return result;
}

function normalizeReason(raw, fallback) {
  if (typeof raw !== 'string') return fallback;
  const trimmed = raw.trim().toLowerCase().replace(/[^a-z0-9_]+/g, '_').replace(/^_|_$/g, '');
  return trimmed || fallback;
}

function resolveTimestamp(ev, p) {
  const eSec = ev.gameSec;
  const pSec = p.gameSec;
  if (eSec !== undefined && !nonNegFinite(eSec)) return { ok: false, observedAt: null };
  if (pSec !== undefined && !nonNegFinite(pSec)) return { ok: false, observedAt: null };
  if (eSec !== undefined && pSec !== undefined && cleanZero(eSec) !== cleanZero(pSec)) {
    return { ok: false, observedAt: null };
  }
  const raw = eSec !== undefined ? eSec : pSec;
  return { ok: true, observedAt: raw === undefined ? null : cleanZero(raw) };
}

function resolveTtl(p, defaultTtlSec) {
  const candidate = p.ttlSec !== undefined ? p.ttlSec : p.interruptTtlSec;
  if (candidate !== undefined) {
    return finite(candidate) && candidate > 0 ? { ok: true, ttlSec: candidate } : { ok: false, ttlSec: null };
  }
  return { ok: true, ttlSec: defaultTtlSec };
}

function cloneReasons(reasons) {
  return reasons.map(r => ({ actorId: r.actorId, reason: r.reason }));
}

function freezeObservation(obs) {
  return Object.freeze({
    eventId: obs.eventId,
    kind: obs.kind,
    victimId: obs.victimId,
    sourceId: obs.sourceId,
    factionId: obs.factionId,
    witnessIds: Object.freeze([...obs.witnessIds]),
    reporterIds: Object.freeze([...obs.reporterIds]),
    stance: obs.stance,
    reportId: obs.reportId,
    reasons: Object.freeze(obs.reasons.map(r => Object.freeze({ actorId: r.actorId, reason: r.reason }))),
    observedAt: obs.observedAt,
    expiresAt: obs.expiresAt,
  });
}

export class WitnessAndDisposition {
  #sight;
  #radius;
  #soundRadius;
  #worldId;
  #defaultTtlSec;
  #stances = new Map();
  #deadlines = new Map();
  #cases = new Map();
  #caseMeta = new Map();
  #events = new Map();
  #observations = new Map();

  constructor(options) {
    const opts = readPlain(options);
    if (!opts || typeof opts.lineOfSight !== 'function') {
      throw new TypeError('Missing sight query or invalid radius');
    }
    const reportRadiusM = opts.reportRadiusM === undefined ? 18 : opts.reportRadiusM;
    const soundRadiusM = opts.soundRadiusM === undefined ? DEFAULT_SOUND_RADIUS_M : opts.soundRadiusM;
    if (!nonNegFinite(reportRadiusM) || !nonNegFinite(soundRadiusM)) {
      throw new TypeError('Missing sight query or invalid radius');
    }
    if (opts.worldId !== undefined && opts.worldId !== null && !id(opts.worldId)) {
      throw new TypeError('Invalid worldId');
    }
    if (opts.defaultTtlSec !== undefined && opts.defaultTtlSec !== null
        && (!finite(opts.defaultTtlSec) || opts.defaultTtlSec <= 0)) {
      throw new TypeError('Invalid defaultTtlSec');
    }
    this.#sight = opts.lineOfSight;
    this.#radius = cleanZero(reportRadiusM);
    this.#soundRadius = cleanZero(soundRadiusM);
    this.#worldId = id(opts.worldId) ? opts.worldId : null;
    this.#defaultTtlSec = opts.defaultTtlSec ?? null;
  }

  #worldMismatch(ev, p) {
    const eWorld = ev.worldId;
    const pWorld = p.worldId;
    if (eWorld !== undefined && pWorld !== undefined && eWorld !== pWorld) return true;
    if (this.#worldId === null) return false;
    if (eWorld !== undefined && eWorld !== this.#worldId) return true;
    if (pWorld !== undefined && pWorld !== this.#worldId) return true;
    return false;
  }

  #evaluateSight(from, to, actorId, event) {
    let probe;
    try {
      probe = this.#sight(from, to, actorId, event);
    } catch {
      return { visible: false, reason: 'probe_failed' };
    }
    if (probe === true) return { visible: true, reason: null };
    if (probe === false) return { visible: false, reason: 'occluded' };
    if (probe === null || probe === undefined) return { visible: false, reason: 'no_sight_evidence' };
    const plain = readPlain(probe);
    if (!plain) return { visible: false, reason: 'probe_failed' };
    if (plain.ok === true && plain.visible === true) return { visible: true, reason: null };
    if (plain.visible === false || plain.ok === false) {
      return { visible: false, reason: normalizeReason(plain.reason, plain.ok === false ? 'probe_failed' : 'occluded') };
    }
    return { visible: false, reason: 'probe_failed' };
  }

  canSee(from, to, actorId, context = null) {
    const a = readPosition(from);
    const b = readPosition(to);
    if (!a || !b) return false;
    return this.#evaluateSight(a, b, actorId, context).visible;
  }

  stance(actorId, gameSec) {
    if (!id(actorId)) return 'NEUTRAL';
    const current = this.#stances.get(actorId);
    if (!current || current === 'NEUTRAL') return 'NEUTRAL';
    if (nonNegFinite(gameSec)) {
      const deadline = this.#deadlines.get(actorId);
      if (deadline !== undefined && gameSec >= deadline) return 'NEUTRAL';
    }
    return current;
  }

  getObservation(eventId) {
    if (!id(eventId)) return null;
    const obs = this.#observations.get(eventId);
    return obs ? freezeObservation(obs) : null;
  }

  getCase(reportId, gameSec) {
    if (!id(reportId)) return null;
    const record = this.#cases.get(reportId);
    if (!record) return null;
    const meta = this.#caseMeta.get(reportId);
    const expired = nonNegFinite(gameSec) && meta?.expiresAt !== null && meta?.expiresAt !== undefined
      && gameSec >= meta.expiresAt;
    return Object.freeze({
      reportId,
      eventId: meta?.eventId ?? null,
      factionId: record.factionId,
      victimId: meta?.victimId ?? null,
      sourceId: meta?.sourceId ?? null,
      bountyDelta: record.bountyDelta,
      guardId: record.guardId,
      reporterIds: Object.freeze(meta ? [...meta.reporterIds] : []),
      filed: record.guardId !== null,
      reconciled: meta?.reconciled === true,
      expired,
      observedAt: meta?.observedAt ?? null,
      expiresAt: meta?.expiresAt ?? null,
    });
  }

  pendingReportsFor(actorId, gameSec) {
    if (!id(actorId)) return Object.freeze([]);
    const list = [];
    for (const [reportId, meta] of this.#caseMeta) {
      const record = this.#cases.get(reportId);
      if (!record || record.guardId !== null || meta.reconciled === true) continue;
      if (nonNegFinite(gameSec) && meta.expiresAt !== null && gameSec >= meta.expiresAt) continue;
      if (nonNegFinite(gameSec) && meta.observedAt !== null && gameSec < meta.observedAt) continue;
      if (meta.reporterIds.includes(actorId)) list.push(reportId);
    }
    list.sort(compareCodePoint);
    return Object.freeze(list);
  }

  prune(gameSec) {
    if (!nonNegFinite(gameSec)) return Object.freeze({ clearedStances: 0 });
    let clearedStances = 0;
    for (const [actorId, deadline] of [...this.#deadlines]) {
      if (gameSec >= deadline) {
        this.#deadlines.delete(actorId);
        this.#stances.set(actorId, 'NEUTRAL');
        clearedStances += 1;
      }
    }
    return Object.freeze({ clearedStances });
  }

  #setStance(actorId, nextStance, expiresAt) {
    this.#stances.set(actorId, nextStance);
    if (nextStance === 'NEUTRAL' || expiresAt === null) {
      this.#deadlines.delete(actorId);
    } else {
      const prev = this.#deadlines.get(actorId);
      this.#deadlines.set(actorId, prev === undefined ? expiresAt : Math.max(prev, expiresAt));
    }
  }

  #handleReconciled(ev, p, victim) {
    const empty = { witnessIds: [], stance: 'NEUTRAL', reportId: null };
    const source = id(p.sourceId) ? p.sourceId : (id(ev.actorId) ? ev.actorId : null);
    const targets = new Set();
    if (id(victim)) targets.add(victim);
    for (const list of [p.actorIds, p.witnessIds]) {
      for (const actorId of uniqueSortedIds(list)) targets.add(actorId);
    }
    for (const actorId of targets) {
      this.#setStance(actorId, 'NEUTRAL', null);
    }
    const targetReportId = id(p.reportId) ? p.reportId : (id(p.caseId) ? `case:${p.caseId}` : null);
    for (const [reportId, meta] of this.#caseMeta) {
      const record = this.#cases.get(reportId);
      if (!record || record.guardId !== null) continue;
      const matchesReport = targetReportId !== null && reportId === targetReportId;
      const matchesSource = source !== null && meta.sourceId === source;
      if (!matchesReport && !(matchesSource && (targets.has(meta.victimId) || meta.reporterIds.some(r => targets.has(r))))) {
        continue;
      }
      meta.reporterIds = meta.reporterIds.filter(r => !targets.has(r));
      if (p.closeCase === true && (matchesReport || matchesSource)) {
        meta.reconciled = true;
        meta.reporterIds = [];
      }
    }
    this.#events.set(ev.eventId, empty);
    return structuredClone(empty);
  }

  observe(event, witnesses = [], options = undefined) {
    const fallbackEmpty = { witnessIds: [], stance: 'NEUTRAL', reportId: null };
    const ev = readPlain(event);
    if (!ev) return fallbackEmpty;
    const p = ev.payload !== undefined ? readPlain(ev.payload) : ev;
    if (!p) return fallbackEmpty;
    const victim = p.npcId ?? p.victimId ?? p.targetId;
    const empty = { witnessIds: [], stance: this.stance(victim), reportId: null };
    const kind = typeof ev.type === 'string' ? ev.type.split('.').at(-1) : null;
    if (!id(ev.eventId) || !id(victim) || ev.ok === false || ev.verified === false
        || p.ok === false || p.success === false || p.verified === false
        || ev.authority === 'guest' || p.authority === 'guest'
        || this.#worldMismatch(ev, p)) {
      return empty;
    }
    if (this.#events.has(ev.eventId)) return structuredClone(this.#events.get(ev.eventId));
    if (kind === 'reconciled') return this.#handleReconciled(ev, p, victim);
    if (!INCIDENT_KINDS.has(kind)) return empty;
    if (!isDenseArray(witnesses, MAX_WITNESS_LIST)) return empty;

    const ts = resolveTimestamp(ev, p);
    const ttl = resolveTtl(p, this.#defaultTtlSec);
    if (!ts.ok || !ttl.ok) return empty;
    const observedAt = ts.observedAt;
    const expiresAt = observedAt !== null && ttl.ttlSec !== null ? cleanZero(observedAt + ttl.ttlSec) : null;

    const opts = options === undefined ? {} : readPlain(options);
    if (!opts) return empty;
    const maxRays = opts.maxRays === undefined ? Infinity
      : (safeInt(opts.maxRays) && opts.maxRays >= 0 ? opts.maxRays : 0);

    const stance = finite(p.courage) && p.courage < 0.35 ? 'FLEE' : 'HOSTILE';
    const origin = readPosition(p.origin !== undefined ? p.origin : p.pos);
    const originDomain = safeInt(p.domainId) ? p.domainId : null;
    const originFloor = safeInt(p.floorId) ? p.floorId : null;
    const concealed = p.concealed === true || p.hidden === true;
    const source = id(p.sourceId) ? p.sourceId : (id(ev.actorId) ? ev.actorId : null);

    const parsedWitnesses = [];
    for (let i = 0; i < witnesses.length; i += 1) {
      const w = readPlain(witnesses[i]);
      if (w && id(w.actorId)) parsedWitnesses.push(w);
    }
    parsedWitnesses.sort((a, b) => compareCodePoint(a.actorId, b.actorId));

    const seen = new Set();
    const visible = new Map();
    const reasons = [];
    let raysUsed = 0;
    for (let i = 0; i < parsedWitnesses.length; i += 1) {
      const w = parsedWitnesses[i];
      if (seen.has(w.actorId)) continue;
      seen.add(w.actorId);
      if (w.actorId === victim || w.actorId === source) {
        reasons.push({ actorId: w.actorId, reason: 'self_or_source' });
        continue;
      }
      if (w.alive === false || (typeof w.status === 'string' && INACTIVE_STATUSES.has(w.status))) {
        reasons.push({ actorId: w.actorId, reason: 'inactive' });
        continue;
      }
      const wPos = readPosition(w.pos);
      if (!wPos || !origin) {
        reasons.push({ actorId: w.actorId, reason: 'missing_position' });
        continue;
      }
      if (w.domainId !== undefined && originDomain !== null && w.domainId !== originDomain) {
        reasons.push({ actorId: w.actorId, reason: 'domain_mismatch' });
        continue;
      }
      if (w.floorId !== undefined && originFloor !== null && w.floorId !== originFloor) {
        reasons.push({ actorId: w.actorId, reason: 'floor_mismatch' });
        continue;
      }
      if (distance(wPos, origin) > this.#radius) {
        reasons.push({ actorId: w.actorId, reason: 'out_of_range' });
        continue;
      }
      if ((concealed && w.canDetectHidden !== true) || w.blinded === true) {
        reasons.push({ actorId: w.actorId, reason: 'concealed' });
        continue;
      }
      if (w.rayBudgetExhausted === true || raysUsed >= maxRays) {
        reasons.push({ actorId: w.actorId, reason: 'no_ray_budget' });
        continue;
      }
      raysUsed += 1;
      const sight = this.#evaluateSight(wPos, origin, w.actorId, event);
      if (!sight.visible) {
        reasons.push({ actorId: w.actorId, reason: sight.reason });
        continue;
      }
      visible.set(w.actorId, w);
    }

    // Only verified observations update stance. Unknown/occluded observers retain prior records.
    this.#setStance(victim, stance, expiresAt);
    const reporterIds = [];
    for (const [actorId, w] of visible) {
      const loyal = (id(p.factionId) && w.factionId === p.factionId) || w.isGuard === true;
      const nextStance = finite(w.courage) && w.courage < 0.35 ? 'FLEE' : (loyal ? 'HOSTILE' : 'WARY');
      this.#setStance(actorId, nextStance, expiresAt);
      if (loyal && w.willReport !== false) reporterIds.push(actorId);
    }
    const witnessIds = [...visible.keys()];
    const factionId = id(p.factionId) ? p.factionId : null;
    const reportId = reporterIds.length > 0 && factionId
      ? `case:${id(p.caseId) ? p.caseId : ev.eventId}`
      : null;
    if (reportId) {
      if (!this.#cases.has(reportId)) {
        this.#cases.set(reportId, {
          factionId,
          bountyDelta: finite(p.bountyDelta) && p.bountyDelta > 0 ? cleanZero(p.bountyDelta) : 1,
          guardId: null,
        });
        this.#caseMeta.set(reportId, {
          eventId: ev.eventId,
          victimId: victim,
          sourceId: source,
          reporterIds: [...reporterIds],
          observedAt,
          expiresAt,
          reconciled: false,
        });
      } else {
        const existingCase = this.#cases.get(reportId);
        const existingMeta = this.#caseMeta.get(reportId);
        if (existingCase && existingCase.guardId === null && existingMeta && existingMeta.reconciled !== true) {
          existingMeta.reporterIds = uniqueSortedIds([...existingMeta.reporterIds, ...reporterIds]);
        }
      }
    }
    const result = { witnessIds, stance, reportId };
    this.#events.set(ev.eventId, result);
    this.#observations.set(ev.eventId, {
      eventId: ev.eventId,
      kind,
      victimId: victim,
      sourceId: source,
      factionId,
      witnessIds: [...witnessIds],
      reporterIds: [...reporterIds],
      stance,
      reportId,
      reasons: reasons.slice(0, MAX_REASONS),
      observedAt,
      expiresAt,
    });
    return structuredClone(result);
  }

  // Hearing reveals only investigation location and time. It never yields offender
  // identity, target tracking authority, stance escalation, or a bounty report.
  observeSound(event, listeners = []) {
    const empty = Object.freeze({ eventId: null, listenerIds: Object.freeze([]), clues: Object.freeze([]) });
    const ev = readPlain(event);
    if (!ev || !id(ev.eventId)) return empty;
    const p = ev.payload !== undefined ? readPlain(ev.payload) : ev;
    if (!p || ev.ok === false || ev.verified === false
        || p.ok === false || p.success === false || p.verified === false
        || ev.authority === 'guest' || p.authority === 'guest'
        || this.#worldMismatch(ev, p)) {
      return Object.freeze({ eventId: ev.eventId, listenerIds: Object.freeze([]), clues: Object.freeze([]) });
    }
    if (!isDenseArray(listeners, MAX_WITNESS_LIST)) {
      return Object.freeze({ eventId: ev.eventId, listenerIds: Object.freeze([]), clues: Object.freeze([]) });
    }
    const rawOrigin = p.location !== undefined ? p.location : (p.origin !== undefined ? p.origin : p.pos);
    const origin = readPosition(rawOrigin);
    if (!origin) {
      return Object.freeze({ eventId: ev.eventId, listenerIds: Object.freeze([]), clues: Object.freeze([]) });
    }
    const radius = p.radiusM === undefined ? this.#soundRadius : (nonNegFinite(p.radiusM) ? p.radiusM : -1);
    if (radius < 0) {
      return Object.freeze({ eventId: ev.eventId, listenerIds: Object.freeze([]), clues: Object.freeze([]) });
    }
    const ts = resolveTimestamp(ev, p);
    const ttl = resolveTtl(p, DEFAULT_SOUND_TTL_SEC);
    if (!ts.ok || !ttl.ok) {
      return Object.freeze({ eventId: ev.eventId, listenerIds: Object.freeze([]), clues: Object.freeze([]) });
    }
    const observedAt = ts.observedAt ?? 0;
    const expiresAt = cleanZero(observedAt + ttl.ttlSec);
    const domainId = safeInt(p.domainId) ? p.domainId : null;
    const floorId = safeInt(p.floorId) ? p.floorId : null;
    const allowAdjacentFloor = p.allowAdjacentFloor === true;
    const source = id(p.sourceId) ? p.sourceId : (id(ev.actorId) ? ev.actorId : null);

    const parsed = [];
    for (let i = 0; i < listeners.length; i += 1) {
      const l = readPlain(listeners[i]);
      if (l && id(l.actorId)) parsed.push(l);
    }
    parsed.sort((a, b) => compareCodePoint(a.actorId, b.actorId));

    const seen = new Set();
    const listenerIds = [];
    const clues = [];
    for (let i = 0; i < parsed.length; i += 1) {
      const l = parsed[i];
      if (seen.has(l.actorId) || l.actorId === source) continue;
      seen.add(l.actorId);
      if (l.alive === false || (typeof l.status === 'string' && INACTIVE_STATUSES.has(l.status))) continue;
      const lPos = readPosition(l.pos);
      if (!lPos) continue;
      if (l.domainId !== undefined && domainId !== null && l.domainId !== domainId) continue;
      if (l.floorId !== undefined && floorId !== null) {
        const diff = Math.abs(l.floorId - floorId);
        if (diff > (allowAdjacentFloor ? 1 : 0)) continue;
      }
      if (distance(lPos, origin) > radius) continue;
      listenerIds.push(l.actorId);
      clues.push(Object.freeze({
        actorId: l.actorId,
        location: Object.freeze({ x: origin.x, y: origin.y, z: origin.z }),
        domainId,
        floorId,
        observedAt,
        expiresAt,
        kind: 'sound',
      }));
    }
    return Object.freeze({
      eventId: ev.eventId,
      listenerIds: Object.freeze(listenerIds),
      clues: Object.freeze(clues),
    });
  }

  // Called by the host only on confirmed arrival at a guard. The returned delta
  // is a single proposal to the ledger, never a direct currency or bounty write.
  report(reportId, guardId, options = undefined) {
    if (!id(reportId)) return reject('UNKNOWN_REPORT', '没人看清当时的情形。');
    const record = this.#cases.get(reportId);
    if (!record) return reject('UNKNOWN_REPORT', '没人看清当时的情形。');
    if (!id(guardId)) return reject('NO_GUARD', '还没找到巡卫。');
    if (record.guardId !== null) return reject('ALREADY_FILED', '巡卫已经记下这桩事了。');
    const opts = options === undefined ? {} : readPlain(options);
    if (!opts) return reject('INVALID_REQUEST', '报案信息无效。');
    const meta = this.#caseMeta.get(reportId);
    if (meta?.reconciled === true) return reject('RECONCILED', '双方已经和解，不再立案。');
    if (opts.gameSec !== undefined) {
      if (!nonNegFinite(opts.gameSec)) return reject('INVALID_REQUEST', '报案时间无效。');
      if (meta?.expiresAt !== null && meta?.expiresAt !== undefined && opts.gameSec >= meta.expiresAt) {
        return reject('EXPIRED_REPORT', '事过境迁，巡卫不再追查此事。');
      }
    }
    record.guardId = guardId;
    return { ok: true, value: { factionId: record.factionId, bountyDelta: record.bountyDelta } };
  }

  serialize() {
    const data = {
      cases: ordered(this.#cases).map(([k, v]) => [k, { ...v }]),
      events: ordered(this.#events).map(([k, v]) => [k, { ...v, witnessIds: [...v.witnessIds] }]),
      stances: ordered(this.#stances),
    };
    if (this.#caseMeta.size > 0) {
      data.caseMeta = ordered(this.#caseMeta).map(([k, v]) => [k, { ...v, reporterIds: [...v.reporterIds] }]);
    }
    if (this.#observations.size > 0) {
      data.observations = ordered(this.#observations).map(([k, v]) => [k, {
        ...v,
        witnessIds: [...v.witnessIds],
        reporterIds: [...v.reporterIds],
        reasons: cloneReasons(v.reasons),
      }]);
    }
    if (this.#deadlines.size > 0) {
      data.deadlines = ordered(this.#deadlines);
    }
    return { schemaVersion: 1, data };
  }

  restore(save) {
    const root = readPlain(save);
    if (!root || !exactKeys(root, ['schemaVersion', 'data']) || root.schemaVersion !== 1) {
      throw new TypeError('Unknown witness schema');
    }
    const data = readPlain(root.data);
    if (!data) throw new TypeError('Invalid witness record');
    const dataKeys = Object.keys(data);
    if (DATA_REQUIRED_KEYS.some(k => !hasOwn(data, k))
        || dataKeys.some(k => !DATA_ALLOWED_KEYS.has(k))) {
      throw new TypeError('Invalid witness record');
    }
    const cases = parseEntries(data.cases, raw => {
      const c = readPlain(raw);
      if (!c || !exactKeys(c, ['factionId', 'bountyDelta', 'guardId'])) return null;
      if (!id(c.factionId) || !finite(c.bountyDelta) || c.bountyDelta <= 0
          || (c.guardId !== null && !id(c.guardId))) return null;
      return { factionId: c.factionId, bountyDelta: cleanZero(c.bountyDelta), guardId: c.guardId };
    });
    const events = parseEntries(data.events, raw => {
      const e = readPlain(raw);
      if (!e || !exactKeys(e, ['witnessIds', 'stance', 'reportId'])) return null;
      if (!strictlySortedIds(e.witnessIds) || !VALID_STANCES.has(e.stance)
          || (e.reportId !== null && !cases.has(e.reportId))) return null;
      return { witnessIds: [...e.witnessIds], stance: e.stance, reportId: e.reportId };
    });
    const attitudes = parseEntries(data.stances, s => (typeof s === 'string' && VALID_STANCES.has(s) ? s : null));

    const validWindow = (observedAt, expiresAt) => {
      if (observedAt !== null && !nonNegFinite(observedAt)) return false;
      if (expiresAt !== null && !nonNegFinite(expiresAt)) return false;
      if (observedAt !== null && expiresAt !== null && expiresAt < observedAt) return false;
      return true;
    };

    const caseMeta = hasOwn(data, 'caseMeta') ? parseEntries(data.caseMeta, raw => {
      const m = readPlain(raw);
      if (!m || !exactKeys(m, CASE_META_KEYS)) return null;
      if ((m.eventId !== null && !id(m.eventId)) || (m.victimId !== null && !id(m.victimId))
          || (m.sourceId !== null && !id(m.sourceId)) || !strictlySortedIds(m.reporterIds)
          || !validWindow(m.observedAt, m.expiresAt) || typeof m.reconciled !== 'boolean') {
        return null;
      }
      return {
        eventId: m.eventId,
        victimId: m.victimId,
        sourceId: m.sourceId,
        reporterIds: [...m.reporterIds],
        observedAt: m.observedAt === null ? null : cleanZero(m.observedAt),
        expiresAt: m.expiresAt === null ? null : cleanZero(m.expiresAt),
        reconciled: m.reconciled,
      };
    }) : new Map();
    for (const reportId of caseMeta.keys()) {
      if (!cases.has(reportId)) throw new TypeError('Invalid witness record');
    }

    const observations = hasOwn(data, 'observations') ? parseEntries(data.observations, raw => {
      const o = readPlain(raw);
      if (!o || !exactKeys(o, OBS_KEYS)) return null;
      if (!id(o.eventId) || !INCIDENT_KINDS.has(o.kind) || !id(o.victimId)
          || (o.sourceId !== null && !id(o.sourceId)) || (o.factionId !== null && !id(o.factionId))
          || !strictlySortedIds(o.witnessIds) || !strictlySortedIds(o.reporterIds)
          || !VALID_STANCES.has(o.stance) || (o.reportId !== null && !cases.has(o.reportId))
          || !isDenseArray(o.reasons, MAX_REASONS) || !validWindow(o.observedAt, o.expiresAt)) {
        return null;
      }
      const cleanReasons = [];
      for (let i = 0; i < o.reasons.length; i += 1) {
        const r = readPlain(o.reasons[i]);
        if (!r || !exactKeys(r, ['actorId', 'reason']) || !id(r.actorId) || !id(r.reason)) return null;
        cleanReasons.push({ actorId: r.actorId, reason: r.reason });
      }
      return {
        eventId: o.eventId,
        kind: o.kind,
        victimId: o.victimId,
        sourceId: o.sourceId,
        factionId: o.factionId,
        witnessIds: [...o.witnessIds],
        reporterIds: [...o.reporterIds],
        stance: o.stance,
        reportId: o.reportId,
        reasons: cleanReasons,
        observedAt: o.observedAt === null ? null : cleanZero(o.observedAt),
        expiresAt: o.expiresAt === null ? null : cleanZero(o.expiresAt),
      };
    }) : new Map();
    for (const [eventId, obs] of observations) {
      if (obs.eventId !== eventId || !events.has(eventId)) throw new TypeError('Invalid witness record');
    }

    const deadlines = hasOwn(data, 'deadlines')
      ? parseEntries(data.deadlines, v => (nonNegFinite(v) ? cleanZero(v) : null))
      : new Map();

    this.#cases = cases;
    this.#events = events;
    this.#stances = attitudes;
    this.#caseMeta = caseMeta;
    this.#observations = observations;
    this.#deadlines = deadlines;
  }
}
