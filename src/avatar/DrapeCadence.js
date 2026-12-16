// Use the authored outward limits. Require half a metre of travel back into
// the near tier (two metres for distant cloth) before warming it up again.
export function selectDrapeMode({distanceM,previous,paused=false,visible=true} = {}) {
  if (!Number.isFinite(distanceM) || distanceM < 0) throw RangeError('Invalid cloth distance');
  const prior = previous?.mode ?? previous;
  if (prior != null && !['near','wind','frozen'].includes(prior)) throw TypeError('Invalid cloth mode');
  const frozen = paused || !visible || distanceM >= (prior === 'frozen' ? 93 : 95);
  const near = distanceM < (prior === 'wind' || prior === 'frozen' ? 11.5 : 12);
  const mode = frozen ? 'frozen' : near ? 'near' : 'wind';
  return {mode,reset:mode !== prior};
}
