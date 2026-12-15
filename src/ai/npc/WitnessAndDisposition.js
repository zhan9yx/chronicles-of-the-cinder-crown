const id = value => typeof value === 'string' && !!value.trim();
const position = p => p && [p.x, p.y, p.z].every(Number.isFinite);
const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
const ordered = map => [...map].sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0);
const reject = (code, reasonZh) => ({ ok: false, code, reasonZh });
const stances = ['NEUTRAL', 'HOSTILE', 'WARY', 'FLEE'];

function entries(rows, valid) {
  const result = new Map();
  for (const pair of rows) {
    if (!Array.isArray(pair) || pair.length !== 2 || !id(pair[0]) || result.has(pair[0]) || !valid(pair[1])) {
      throw new TypeError('Invalid witness record');
    }
    result.set(pair[0], pair[1]);
  }
  return result;
}

export class WitnessAndDisposition {
  #sight;
  #radius;
  #stances = new Map();
  #cases = new Map();
  #events = new Map();

  constructor({ lineOfSight, reportRadiusM = 18 }) {
    if (typeof lineOfSight !== 'function' || !Number.isFinite(reportRadiusM) || reportRadiusM < 0) {
      throw new TypeError('Missing sight query or invalid radius');
    }
    this.#sight = lineOfSight;
    this.#radius = reportRadiusM;
  }

  stance(actorId) {
    return this.#stances.get(actorId) ?? 'NEUTRAL';
  }

  observe(event, witnesses = []) {
    const p = event.payload ?? event;
    const victim = p.npcId ?? p.victimId ?? p.targetId;
    const empty = { witnessIds: [], stance: this.stance(victim), reportId: null };
    const kind = event.type?.split('.').at(-1);
    if (!id(event.eventId) || !id(victim) || event.ok === false || p.ok === false || p.success === false) return empty;
    if (this.#events.has(event.eventId)) return structuredClone(this.#events.get(event.eventId));
    if (kind === 'reconciled') {
      this.#stances.set(victim, 'NEUTRAL');
      const result = { ...empty, stance: 'NEUTRAL' };
      this.#events.set(event.eventId, result);
      return structuredClone(result);
    }
    if (!['assaulted', 'assault', 'theft', 'trespass', 'crime', 'majorCrime'].includes(kind)) return empty;
    const stance = p.courage < 0.35 ? 'FLEE' : 'HOSTILE';
    const origin = p.origin ?? p.pos;
    const visible = new Map();
    const source = p.sourceId ?? event.actorId;
    for (const w of [...witnesses].sort((a, b) => a.actorId < b.actorId ? -1 : a.actorId > b.actorId ? 1 : 0)) {
      if (!id(w.actorId) || w.actorId === victim || w.actorId === source || w.alive === false
          || !position(w.pos) || !position(origin) || distance(w.pos, origin) > this.#radius
          || this.#sight(w.pos, origin, w.actorId, event) !== true) continue;
      visible.set(w.actorId, w);
    }
    this.#stances.set(victim, stance);
    let reports = false;
    for (const [actorId, w] of visible) {
      const loyal = w.factionId === p.factionId || w.isGuard === true;
      this.#stances.set(actorId, w.courage < 0.35 ? 'FLEE' : loyal ? 'HOSTILE' : 'WARY');
      if (loyal && w.willReport !== false) reports = true;
    }
    const witnessIds = [...visible.keys()];
    const reportId = reports && id(p.factionId) ? `case:${id(p.caseId) ? p.caseId : event.eventId}` : null;
    if (reportId && !this.#cases.has(reportId)) {
      this.#cases.set(reportId, {
        factionId: p.factionId, bountyDelta: Number.isFinite(p.bountyDelta) && p.bountyDelta > 0 ? p.bountyDelta : 1,
        guardId: null,
      });
    }
    const result = { witnessIds, stance, reportId };
    this.#events.set(event.eventId, result);
    return structuredClone(result);
  }

  // Called by the host only on confirmed arrival at a guard. The returned delta
  // is a single proposal to the ledger, never a direct currency or bounty write.
  report(reportId, guardId) {
    const record = this.#cases.get(reportId);
    if (!record) return reject('UNKNOWN_REPORT', '没人看清当时的情形。');
    if (!id(guardId)) return reject('NO_GUARD', '还没找到巡卫。');
    if (record.guardId !== null) return reject('ALREADY_FILED', '巡卫已经记下这桩事了。');
    record.guardId = guardId;
    return { ok: true, value: { factionId: record.factionId, bountyDelta: record.bountyDelta } };
  }

  serialize() {
    return structuredClone({ schemaVersion: 1, data: {
      cases: ordered(this.#cases), events: ordered(this.#events), stances: ordered(this.#stances),
    } });
  }

  restore(save) {
    if (save?.schemaVersion !== 1) throw new TypeError('Unknown witness schema');
    const data = structuredClone(save.data);
    const cases = entries(data.cases, c => Object.keys(c).length === 3 && id(c.factionId)
      && Number.isFinite(c.bountyDelta) && c.bountyDelta > 0 && (c.guardId === null || id(c.guardId)));
    const events = entries(data.events, e => Object.keys(e).length === 3 && Array.isArray(e.witnessIds)
      && e.witnessIds.every((v, i, a) => id(v) && (!i || a[i - 1] < v))
      && stances.includes(e.stance) && (e.reportId === null || cases.has(e.reportId)));
    const attitudes = entries(data.stances, s => stances.includes(s));
    this.#cases = cases;
    this.#events = events;
    this.#stances = attitudes;
  }
}
