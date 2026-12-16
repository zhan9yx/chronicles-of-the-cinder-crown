const moving = new Set(['walk', 'backstep', 'prowl', 'trot', 'run', 'gallop']);

export function strideIncrement(distanceM,strideM,clip) {
  if (![distanceM,strideM].every(Number.isFinite) || !(strideM>0))
    throw RangeError('Expected finite travel and a positive stride');
  if (typeof clip!=='string' || !clip) throw TypeError('Invalid locomotion clip');
  const increment = moving.has(clip) ? distanceM/strideM : 0;
  if (!Number.isFinite(increment)) throw RangeError('Stride overflow');
  return increment;
}

// distanceM is a signed increment from simulation, including any distance
// skipped by the renderer. Backpedalling must not negate it a second time.
export function advanceStride({cycle=0, distanceM, strideM, clip, previousClip}) {
  if (!Number.isFinite(cycle) || (previousClip!=null && typeof previousClip!=='string'))
    throw TypeError('Invalid previous stride');
  // Keep the unwrapped cycle across clip changes, pauses and direction changes.
  const next = cycle+strideIncrement(distanceM,strideM,clip);
  if (!Number.isFinite(next)) throw RangeError('Stride overflow');
  let phase = next-Math.floor(next);
  // 30 small steps and one long step should agree at the wrap point too.
  if (Math.min(phase,1-phase)<1e-12) phase=0;
  return {cycle:next,phase};
}
