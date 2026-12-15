const shapes = ['cone', 'circle', 'line', 'ring', 'stack', 'spread', 'tether'];
const levels = ['INFO', 'HIGH', 'CRITICAL'];
const id = v => typeof v === 'string' && v.trim().length > 0;
const ms = n => Number.isSafeInteger(n) && n >= 0;
const squad = i => Number.isInteger(i) && i >= 0 && i < 4;
const vector = p => [p?.x, p?.y, p?.z].every(Number.isFinite);
const xyz = ({ x, y, z }) => ({ x, y, z });
const compare = (a, b) => a < b ? -1 : a > b ? 1 : 0;
const byId = (a, b) => compare(a.id, b.id);
const sortedUnique = (list, check) => Array.isArray(list)
  && list.every((v, i) => check(v) && (i === 0 || list[i - 1] < v));

function compile(phase) {
  const { phaseId, trigger, telegraph: t, callout: c = {} } = phase;
  const hp = trigger.hpRatioLte;
  const seconds = trigger.orElapsedSec ?? trigger.elapsedSec;
  const timeMs = seconds == null ? null : Math.round(seconds * 1000);
  const radiusM = t.radiusM ?? t.outerM;
  const innerM = t.innerM ?? 0;
  const angleRad = t.angleRad ?? 0;
  const part = phase.disabledIfPartBroken ?? t.requiredPart;
  const dir = t.dir ?? { x: 0, y: 0, z: 1 };
  const length = Math.hypot(dir.x, dir.y, dir.z);
  const targets = c.targetActorIds ?? t.targetActorIds;
  if (!id(phaseId) || !id(t.id) || !shapes.includes(t.shape) || !ms(t.resolvesInMs)
    || (hp == null && seconds == null) || (hp != null && (!Number.isFinite(hp) || hp < 0 || hp > 1))
    || (seconds != null && (!Number.isFinite(seconds) || seconds < 0 || !ms(timeMs)))
    || (part != null && !id(part)) || (phase.commandId != null && !id(phase.commandId))
    || !vector(dir) || !length || !Number.isFinite(length)
    || (t.origin != null && t.origin !== 'boss' && !vector(t.origin))
    || ![radiusM, innerM, angleRad].every(v => Number.isFinite(v) && v >= 0)
    || (t.shape === 'ring' && innerM > radiusM) || angleRad > 2 * Math.PI
    || !levels.includes(c.severity ?? 'HIGH') || !id(c.calloutKey ?? phaseId)
    || (c.targetSquads && !c.targetSquads.every(squad)) || (targets && !targets.every(id))) {
    throw new TypeError('Invalid boss phase');
  }
  return {
    phaseId, hp, timeMs, part, durationMs: t.resolvesInMs,
    origin: vector(t.origin) ? xyz(t.origin) : null,
    squads: c.targetSquads, targets,
    telegraph: {
      id: t.id, shape: t.shape, radiusM, innerM, angleRad,
      dir: { x: dir.x / length, y: dir.y / length, z: dir.z / length },
      ...(part ? { requiredPart: part } : {}),
    },
    commandId: phase.commandId ?? t.commandId,
    severity: c.severity ?? 'HIGH', calloutKey: c.calloutKey ?? phaseId,
  };
}

function command(phase, bossId) {
  return phase.commandId ?? `${bossId}:${phase.phaseId}`;
}

function targeting(phase, slots) {
  const living = slots.filter(s => s.alive !== false && (s.hpRatio ?? 1) > 0
    && (!phase.squads?.length || phase.squads.includes(s.squadIndex))
    && (!phase.targets?.length || phase.targets.includes(s.actorId)));
  return {
    targetSquads: [...new Set(living.map(s => s.squadIndex))].sort(),
    targetActorIds: [...new Set(living.map(s => s.actorId))].sort(),
  };
}

export class BossMechanics {
  #phases = new Map();
  #fired = new Set();
  #pending = new Map();
  #elapsedMs = 0;
  #bossId = null;

  constructor({ phases }) {
    const ids = new Set();
    for (const phase of structuredClone(phases).map(compile).sort((a, b) => compare(a.phaseId, b.phaseId))) {
      if (this.#phases.has(phase.phaseId) || ids.has(phase.telegraph.id)
        || (phase.commandId != null && !id(phase.commandId))) throw new TypeError('Invalid boss phase ID');
      this.#phases.set(phase.phaseId, phase);
      ids.add(phase.telegraph.id);
    }
  }

  step(frame, boss, slots) {
    if (!id(boss.actorId) || (this.#bossId !== null && boss.actorId !== this.#bossId)
      || !vector(boss.pos) || !ms(frame.dtMs) || !ms(frame.simMs)) throw new TypeError('Invalid boss step');
    this.#bossId = boss.actorId;
    const telegraphs = [], callouts = [], cancelledIds = [];
    const previous = this.#elapsedMs;
    this.#elapsedMs += frame.dtMs;
    for (const [key, p] of this.#phases) {
      let active = this.#pending.get(key);
      const disabled = !boss.alive || boss.hpRatio <= 0 || (p.part && boss.brokenParts?.includes(p.part));
      if (active) {
        active.remainingMs -= frame.dtMs;
        if (disabled || active.remainingMs <= 0) {
          this.#pending.delete(key);
          if (disabled) cancelledIds.push(p.telegraph.id);
          continue;
        }
      } else {
        if (this.#fired.has(key)) continue;
        const timed = p.timeMs != null && this.#elapsedMs >= p.timeMs;
        if (!timed && !(p.hp != null && boss.hpRatio <= p.hp)) continue;
        this.#fired.add(key);
        // A large step may cross both the trigger and the resolution.
        const age = timed ? this.#elapsedMs - Math.max(previous, p.timeMs) : 0;
        if (disabled || age >= p.durationMs) continue;
        const { targetSquads, targetActorIds } = targeting(p, slots);
        if (['spread', 'stack', 'tether'].includes(p.telegraph.shape) && !targetActorIds.length) continue;
        active = {
          origin: xyz(p.origin ?? boss.pos), phaseId: key,
          remainingMs: p.durationMs - age, targetActorIds,
        };
        this.#pending.set(key, active);
        callouts.push({
          id: 'callout:' + p.telegraph.id, telegraphId: p.telegraph.id,
          severity: p.severity, calloutKey: p.calloutKey, targetSquads, targetActorIds: [...targetActorIds],
        });
      }
      // The hazard list is a snapshot. Callouts and cancellations are edges.
      telegraphs.push({
        ...structuredClone(p.telegraph), sourceId: this.#bossId, commandId: command(p, this.#bossId),
        origin: xyz(active.origin), resolvesAtMs: frame.simMs + active.remainingMs,
        targetActorIds: [...active.targetActorIds],
      });
    }
    return { telegraphs: telegraphs.sort(byId), callouts: callouts.sort(byId), cancelledIds: cancelledIds.sort() };
  }

  interrupt(commandId) {
    const removed = [];
    for (const [key] of this.#pending) {
      const p = this.#phases.get(key);
      if (command(p, this.#bossId) === commandId) {
        this.#pending.delete(key);
        removed.push(p.telegraph.id);
      }
    }
    return removed.sort();
  }

  serialize() {
    const pending = [...this.#pending.values()].sort((a, b) => compare(a.phaseId, b.phaseId));
    return { schemaVersion: 1, data: {
      bossId: this.#bossId, elapsedMs: this.#elapsedMs, fired: [...this.#fired].sort(),
      pending: structuredClone(pending),
    } };
  }

  restore(save) {
    const d = save?.data;
    const invalid = () => { throw new TypeError('Invalid boss snapshot'); };
    if (save?.schemaVersion !== 1 || !ms(d?.elapsedMs) || !Array.isArray(d.pending)
      || !sortedUnique(d.fired, key => this.#phases.has(key))
      || (d.bossId === null ? d.elapsedMs || d.fired.length : !id(d.bossId))) invalid();
    const fired = new Set(d.fired);
    const pending = new Map();
    for (const { phaseId, remainingMs, origin, targetActorIds } of d.pending) {
      const p = this.#phases.get(phaseId);
      if (!fired.has(phaseId) || pending.has(phaseId) || !ms(remainingMs) || !remainingMs
        || remainingMs > p.durationMs || !vector(origin) || !sortedUnique(targetActorIds, id)) invalid();
      pending.set(phaseId, { origin: xyz(origin), phaseId, remainingMs, targetActorIds: [...targetActorIds] });
    }
    this.#bossId = d.bossId;
    this.#elapsedMs = d.elapsedMs;
    this.#pending = pending;
    this.#fired = fired;
  }
}
