const id = value => typeof value === 'string' && value.trim().length > 0;
const nonnegative = n => Number.isFinite(n) && n >= 0;
const compare = (a, b) => a < b ? -1 : a > b ? 1 : 0;

export class ThreatTable {
  #scores = new Map();
  #seen = new Set();
  #target = null;
  #lockMs = 0;
  #lockUpdatedMs = null;
  #lastChoiceMs = null;

  constructor({ enemyId }) {
    if (!id(enemyId)) throw new TypeError('Invalid enemy');
    this.enemyId = enemyId;
  }

  score(actorId) { return this.#scores.get(actorId) ?? 0; }

  // DomainEvent is already a committed fact. Ignore failed envelopes,
  // raw commands, unrelated projections and redeliveries.
  consume(event) {
    const p = event?.payload;
    if (!p || p.enemyId !== this.enemyId || !id(event.eventId) || this.#seen.has(event.eventId)
      || !id(p.sourceId) || event.ok === false || event.committed === false
      || p.ok === false || p.committed === false) return;
    const { effectiveDamage = 0, effectiveHealing = 0, support = 0 } = p;
    if (![effectiveDamage, effectiveHealing, support].every(nonnegative)) return;
    const next = this.score(p.sourceId) + effectiveDamage * (p.role === 'TANK' ? 3.5 : 1)
      + effectiveHealing * 0.45 + support;
    if (!Number.isFinite(next)) return;
    this.#seen.add(event.eventId);
    if (next > 0) this.#scores.set(p.sourceId, next);
  }

  taunt(actorId, simMs) {
    if (!id(actorId) || !Number.isSafeInteger(simMs) || simMs < 0) throw new TypeError('Invalid taunt');
    const value = Math.max(0, ...this.#scores.values()) * 1.15 + 50;
    if (!Number.isFinite(value)) throw new RangeError('Threat overflow');
    this.#scores.set(actorId, value);
    this.#target = actorId;
    this.#lockUpdatedMs = simMs;
    this.#lockMs = 3000;
  }

  choose(frame, candidates) {
    const { simMs, dtMs } = frame;
    // Rebase relative timers on the first frame following a restore.
    const elapsed = this.#lockUpdatedMs === null ? dtMs : Math.max(0, simMs - this.#lockUpdatedMs);
    this.#lockMs = Math.max(0, this.#lockMs - elapsed);
    this.#lockUpdatedMs = simMs;
    // A taunt at the end of this frame only starts the lock. Other actors
    // have still spent the full step disconnected. Never decay a step twice.
    const decay = this.#lastChoiceMs === simMs ? 1 : 0.92 ** (dtMs / 1000);
    this.#lastChoiceMs = simMs;
    const available = [];
    for (const c of candidates) {
      if (!c.alive) {
        this.#scores.delete(c.actorId);
        continue;
      }
      if (!this.#scores.has(c.actorId)) continue;
      if (c.connected === false || c.disconnected || c.reachable === false || c.inLos === false
        || c.lineOfSight === false) {
        this.#scores.set(c.actorId, this.score(c.actorId) * decay);
      } else {
        available.push(c);
      }
    }
    available.sort((a, b) => this.score(b.actorId) - this.score(a.actorId) || compare(a.actorId, b.actorId));
    if (!available.some(c => c.actorId === this.#target)) {
      this.#target = available[0]?.actorId ?? null;
      this.#lockMs = 0;
    } else if (!this.#lockMs) {
      const current = this.score(this.#target);
      // Test every challenger against the incumbent. A higher ranged score
      // below its threshold must not mask a qualifying melee challenger.
      const next = available.find(c => {
        const melee = c.inMelee ?? c.melee ?? (c.distanceM <= 3);
        return this.score(c.actorId) > current * (melee ? 1.10 : 1.30);
      });
      if (next) this.#target = next.actorId;
    }
    return this.#target;
  }

  serialize() {
    return { schemaVersion: 1, data: {
      enemyId: this.enemyId, lockMs: this.#lockMs,
      scores: [...this.#scores].sort(([a], [b]) => compare(a, b)),
      seen: [...this.#seen].sort(), target: this.#target,
    } };
  }

  restore(save) {
    const d = save?.data;
    const invalid = () => { throw new TypeError('Invalid threat snapshot'); };
    if (save?.schemaVersion !== 1 || d?.enemyId !== this.enemyId
      || !Number.isSafeInteger(d.lockMs) || d.lockMs < 0 || d.lockMs > 3000
      || !Array.isArray(d.scores) || !Array.isArray(d.seen) || !d.seen.every(id)) invalid();
    const scores = new Map();
    for (const pair of d.scores) {
      if (!Array.isArray(pair) || pair.length !== 2 || !id(pair[0])
        || scores.has(pair[0]) || !nonnegative(pair[1])) invalid();
      scores.set(pair[0], pair[1]);
    }
    const seen = new Set(d.seen);
    if (seen.size !== d.seen.length || (d.target === null ? d.lockMs !== 0 : !scores.has(d.target))) invalid();
    this.#scores = scores;
    this.#seen = seen;
    this.#target = d.target;
    this.#lockMs = d.lockMs;
    this.#lockUpdatedMs = null;
    this.#lastChoiceMs = null;
  }
}
