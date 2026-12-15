export function startTimeline(intent, skill, startMs) {
  const { commandId, actorId, skillId } = intent;
  const { actionId, clip, windupMs, activeMs, recoveryMs } = skill;
  const activeAtMs = startMs + windupMs;
  const recoverAtMs = activeAtMs + activeMs;
  const endMs = recoverAtMs + recoveryMs;
  if (![startMs, windupMs, activeMs, recoveryMs, endMs].every(n => Number.isSafeInteger(n) && n >= 0)) {
    throw new RangeError('Invalid timeline timing');
  }
  return sampleTimeline({
    commandId, actorId, skillId, actionId, clip, startMs, activeAtMs, recoverAtMs, endMs,
    settled: false
  }, startMs);
}

export function sampleTimeline(timeline, simMs) {
  if (timeline.phase === 'CANCELLED') return { ...timeline };
  const { startMs, activeAtMs, recoverAtMs, endMs } = timeline;
  const phase = simMs < activeAtMs ? 'WINDUP' : simMs < recoverAtMs ? 'ACTIVE'
    : simMs < endMs ? 'RECOVERY' : 'DONE';
  return { ...timeline, phase, elapsedMs: Math.max(0, Math.min(simMs, endMs) - startMs) };
}

// Entries in (fromMs, toMs]. Simultaneous boundaries still carry the ACTIVE event.
export function crossedPhases(timeline, fromMs, toMs) {
  if (timeline.phase === 'CANCELLED' || toMs <= fromMs) return [];
  const boundaries = [
    ['WINDUP', timeline.startMs], ['ACTIVE', timeline.activeAtMs],
    ['RECOVERY', timeline.recoverAtMs], ['DONE', timeline.endMs]
  ];
  return boundaries.filter(([phase, at]) =>
    (phase !== 'WINDUP' || timeline.startMs < timeline.activeAtMs) && fromMs < at && at <= toMs
  ).map(([phase]) => phase);
}
