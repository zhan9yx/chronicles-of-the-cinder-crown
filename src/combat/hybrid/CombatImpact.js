import { MAX_ELEMENTAL_CHAIN_DEPTH } from '../CombatPresentationDirector.js';

// A held guard becomes an ordinary guard after its perfect parry window.
export function defenseAt(defense, simMs) {
  if (!defense || simMs < defense.startMs || simMs >= (defense.endMs ?? Infinity)) return 'none';
  const elapsed = simMs - defense.startMs;
  if (!(elapsed >= 0)) return 'none';
  if (defense.kind === 'dodge') return elapsed < 280 ? 'dodge' : 'none';
  if (defense.kind === 'guard') return elapsed < 180 ? 'parry' : 'guard';
  if (defense.kind === 'parry' && elapsed < 180) return 'parry';
  return 'none';
}

// One target's extension state. The caller supplies the selected part separately
// from the immutable service receipt and owns event deduplication.
export function projectImpact(state, receipt, skill) {
  const next = structuredClone(state);
  const brokenParts = [];
  const result = { state: next, brokenParts, staggered: false, linkDelta: 0 };
  if (!receipt?.ok || receipt.hit === false || !(receipt.totalDamage > 0)) return result;
  const { poise, part, link } = skill.impact;
  const partId = skill.partId ?? receipt.partId;
  const before = next.poise;
  next.poise = Math.max(0, before - poise);
  result.staggered = before > 0 && next.poise === 0;
  if (partId && Object.hasOwn(next.parts, partId) && next.parts[partId] > 0) {
    next.parts[partId] = Math.max(0, next.parts[partId] - part);
    if (next.parts[partId] === 0) {
      brokenParts.push(partId);
      next.brokenParts = [...new Set([...(next.brokenParts ?? []), partId])].sort();
    }
  }
  const initialLink = next.link ?? 0;
  next.link = Math.min(100, initialLink + link);
  result.linkDelta = next.link - initialLink;
  return result;
}

// Breadth first, seed at depth zero. Only newly reached surfaces are returned.
export function resolveSurfaceChain(seed, neighbors) {
  const seen = new Set([seed]);
  let frontier = [seed];
  for (let hop = 0; hop < MAX_ELEMENTAL_CHAIN_DEPTH && frontier.length; hop++) {
    const next = [];
    for (const id of frontier) {
      for (const adjacent of neighbors(id) ?? []) {
        if (seen.has(adjacent)) continue;
        seen.add(adjacent);
        next.push(adjacent);
      }
    }
    frontier = next.sort();
  }
  seen.delete(seed);
  return [...seen].sort();
}
