const id = s => typeof s === 'string' && s.length > 0 && s.trim() === s;
const positive = n => Number.isSafeInteger(n) && n > 0;
const compare = (a, b) => a < b ? -1 : a > b ? 1 : 0;
const byEffect = (a, b) => compare(a.targetId, b.targetId) || compare(a.effectId, b.effectId);
const byCommand = (a, b) => compare(a.commandId, b.commandId) || byEffect(a, b);
const key = row => JSON.stringify([row.targetId, row.effectId]);
const identity = row => [row.commandId, row.targetId, row.effectId];
const unit = mode => mode === 'TURN_BASED' ? 'round' : 'simMs';
const reject = reason => ({ ok: false, reason });

function validClock(clock) {
  return ['REALTIME', 'ACTIVE_PAUSE', 'TURN_BASED'].includes(clock?.mode) &&
    Number.isSafeInteger(clock.simMs) && clock.simMs >= 0 &&
    Number.isSafeInteger(clock.round) && clock.round >= 0;
}

function validEffect(row) {
  return row?.kind === 'condition' && identity(row).every(id) && id(row.skillId) &&
    Number.isFinite(row.amount) && row.amount > 0 && positive(row.maxStacks) &&
    Number.isFinite(row.amount * row.maxStacks) &&
    (row.stackPolicy === 'stack' || (row.stackPolicy === 'refresh' && row.maxStacks === 1));
}

function sameRule(a, b) {
  return a.amount === b.amount && a.maxStacks === b.maxStacks && a.stackPolicy === b.stackPolicy;
}

// Rebuild private working data, including on the first frame after a JSON load.
// Keep only the tuple after expiry so delayed receipts cannot recreate a stack.
function readState(state) {
  const active = new Map(), processed = new Map();
  if (state == null) return { active, processed };
  if (state.schemaVersion !== 1 || !validClock(state) ||
      !Array.isArray(state.active) || !Array.isArray(state.processed) ||
      !(id(state.sessionId) || (state.sessionId === null && !state.processed.length))) return null;
  const counts = new Map();
  for (const tuple of state.processed) {
    if (!Array.isArray(tuple) || tuple.length !== 3 || !Array.from(tuple).every(id)) return null;
    const token = JSON.stringify(tuple);
    if (processed.has(token)) return null;
    processed.set(token, [...tuple]);
    const k = JSON.stringify(tuple.slice(1));
    counts.set(k, (counts.get(k) ?? 0) + 1);
  }
  for (const row of state.active) {
    if (!validEffect(row) || !positive(row.remaining) || !positive(row.stacks) ||
        row.stacks > row.maxStacks || !processed.has(JSON.stringify(identity(row))) ||
        row.stacks > counts.get(key(row)) || active.has(key(row))) return null;
    active.set(key(row), snapshot(row, row.stacks, row.remaining));
  }
  return { active, processed };
}

function snapshot(row, stacks, remaining) {
  const { commandId, targetId, effectId, skillId, kind, amount, stackPolicy, maxStacks } = row;
  return { commandId, targetId, effectId, skillId, kind, amount, stackPolicy, maxStacks, stacks, remaining };
}

// ConditionDelta operations for projection only. Never execute an action,
// change a combatant or publish a second service event on expiry.
function change(row, operation, clockUnit) {
  const { commandId, targetId, effectId, skillId, kind, amount, stacks } = row;
  return { commandId, targetId, effectId, skillId, kind, amount, stacks, conditionId: effectId, operation,
    ...(operation === 'removed' ? {} : clockUnit === 'round'
      ? { durationRounds: row.remaining } : { remainingMs: row.remaining }) };
}

function convert(value, from, to, policy) {
  if (from === to) return value;
  if (typeof policy !== 'function') return null;
  try {
    const converted = policy({ value, from, to });
    return positive(converted) ? converted : null;
  } catch {
    return null;
  }
}

/**
 * Pass null for a new encounter. Save only the returned state, never the
 * injected frame.convertDuration({value, from, to}) -> positive integer.
 * A switch closes the interval under the old clock, then converts survivors.
 * ACTIVE_PAUSE already receives scaled simMs from CombatClockController.
 * Paused frames rebase the clocks. Resubmit pending proposals on resume.
 */
export function advanceEffects(state, frame, proposals) {
  if (!validClock(frame) || typeof frame.paused !== 'boolean') return reject('invalid_clock');
  const data = readState(state);
  if (!data) return reject('invalid_state');
  const { mode, simMs, round, paused, convertDuration } = frame;
  if (state && (simMs < state.simMs || round < state.round)) return reject('clock_reversed');
  const from = unit(state?.mode ?? mode), to = unit(mode);
  if (from !== to && typeof convertDuration !== 'function') return reject('missing_conversion');
  if (!Array.isArray(proposals)) return reject('invalid_proposals');
  const { active, processed } = data;
  let sessionId = state?.sessionId ?? null;
  const pending = new Map();
  for (const row of proposals) {
    if (!validEffect(row) || !id(row.sessionId) || !positive(row.duration?.value) ||
        !['simMs', 'round'].includes(row.duration.unit)) return reject('invalid_proposal');
    if (sessionId !== null && row.sessionId !== sessionId) return reject('session_mismatch');
    if (paused) continue;
    sessionId = row.sessionId;
    const token = JSON.stringify(identity(row));
    if (processed.has(token)) continue;
    const prev = pending.get(token);
    if (prev && (!sameRule(prev, row) || prev.skillId !== row.skillId ||
        prev.duration.unit !== row.duration.unit || prev.duration.value !== row.duration.value)) {
      return reject('conflicting_proposal');
    }
    pending.set(token, row);
  }

  const elapsed = !state || paused ? 0 : frame[from] - state[from];
  const changes = [];
  for (const row of [...active.values()].sort(byEffect)) {
    row.remaining -= elapsed;
    if (row.remaining <= 0) {
      active.delete(key(row));
      changes.push(change(row, 'removed', to));
      continue;
    }
    row.remaining = convert(row.remaining, from, to, convertDuration);
    if (row.remaining === null) return reject('invalid_conversion');
  }
  for (const row of [...pending.values()].sort(byCommand)) {
    const current = active.get(key(row));
    if (current && !sameRule(current, row)) return reject('conflicting_rule');
    processed.set(JSON.stringify(identity(row)), identity(row));
    // A stack at the cap consumes the receipt without extending its lifetime.
    if (row.stackPolicy === 'stack' && current?.stacks === row.maxStacks) continue;
    const { unit: source, value } = row.duration;
    if (source !== to && typeof convertDuration !== 'function') return reject('missing_conversion');
    const remaining = convert(value, source, to, convertDuration);
    if (remaining === null) return reject('invalid_conversion');
    const stacks = row.stackPolicy === 'stack' ? (current?.stacks ?? 0) + 1 : 1;
    const next = snapshot(row, stacks, remaining);
    active.set(key(row), next);
    changes.push(change(next, current ? 'refreshed' : 'added', to));
  }
  return {
    state: { schemaVersion: 1, sessionId, mode, simMs, round,
      active: [...active.values()].sort(byEffect),
      processed: [...processed.values()].sort((a, b) =>
        compare(a[0], b[0]) || compare(a[1], b[1]) || compare(a[2], b[2])) },
    changes
  };
}
