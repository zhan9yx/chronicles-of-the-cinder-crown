export function cadenceHz(distanceM, inCombat) {
  if (inCombat || distanceM <= 28) return 20;
  if (distanceM <= 65) return 5;
  return distanceM <= 140 ? 0.5 : 0;
}

export function allocateSight(actors, cursor = 0) {
  const pool = [...new Set(actors.filter(a => a.alive !== false).map(a => a.actorId ?? a))].sort();
  const ids = [];
  for (let i = 0; i < Math.min(4, pool.length); i++) ids.push(pool[(cursor + i) % pool.length]);
  return { ids: ids.sort(), cursor: pool.length ? (cursor + ids.length) % pool.length : 0 };
}

const clamp = n => Math.max(0, Math.min(1, n));
const point = ({ x, y, z }) => ({ x, y, z });

function visualRate(m, s, distance) {
  if (s.occlusion) return 0;
  const bearing = Math.atan2(s.origin.x - m.pos.x, s.origin.z - m.pos.z) - (m.yaw ?? 0);
  const angle = Math.abs(s.angleRad ?? Math.atan2(Math.sin(bearing), Math.cos(bearing)));
  const central = angle <= 35 * Math.PI / 180;
  const range = central ? 24 : 14;
  if (angle > 75 * Math.PI / 180 || distance >= range) return 0;
  return (central ? 48 : 18) * (1 - (distance / range) ** 2) *
    clamp(s.strength ?? 1) * clamp(s.light ?? 1) * (s.crouch ? 0.55 : 1) *
    (s.stealthGrass ? 0.4 : 1) * (m.perceptionScale ?? 1);
}

// Visual strength is effective illumination/visibility, acoustic strength is range in metres.
// A skipped ray is not a negative observation. Never replace a confirmed target with a sound.
export function sense(memory, stimuli, dtMs) {
  const m = { pos: { x: 0, y: 0, z: 0 }, suspicion: 0, certainty: 0, lastKnown: null,
    state: 'ROUTINE', targetId: null, closeMs: 0, searchMs: 0, ...memory };
  const seconds = dtMs / 1000;
  let visual = null, audio = null, power = 0;
  for (const s of stimuli) {
    const d = Math.hypot(s.origin.x - m.pos.x, s.origin.y - m.pos.y, s.origin.z - m.pos.z);
    if (s.kind === 'sound' || s.kind === 'horn') {
      const radius = (s.strength ?? 45) * 0.5 ** (Number(s.occlusion) || 0);
      if (radius <= 0 || d > radius) continue;
      const gain = 1 - d / radius;
      if (!audio || gain > audio.gain || (gain === audio.gain && s.sourceId < audio.s.sourceId)) {
        audio = { s, gain };
      }
      continue;
    }
    if (!['sight', 'disguise', 'damage'].includes(s.kind)) continue;
    const rate = s.kind === 'damage' ? Infinity : visualRate(m, s, d);
    if (rate > power || (rate === power && visual && s.sourceId < visual.s.sourceId)) {
      power = rate;
      visual = { s, d };
    }
  }
  if (audio) {
    m.lastHeardMs = audio.s.simMs;
    m.heardOrigin = point(audio.s.origin);
  }
  if (visual) {
    const { s, d } = visual;
    const hit = s.kind === 'damage';
    const masked = !hit && (s.kind === 'disguise' || s.disguiseMask) && m.exposedId !== s.sourceId;
    const same = m.targetId === s.sourceId;
    const exposure = dtMs + (same ? m.unsampledMs ?? 0 : 0);
    m.unsampledMs = 0;
    m.closeMs = masked && d < 2.5 ? (same ? m.closeMs : 0) + exposure : 0;
    if (hit || m.closeMs >= 3000) m.exposedId = s.sourceId;
    const curious = masked && m.exposedId !== s.sourceId;
    m.suspicion = hit ? 100 : Math.min(curious ? 99 : 100, (same ? m.suspicion : 0) + power * (exposure / 1000));
    m.lastSeenMs = s.simMs;
    m.lastKnown = point(s.origin);
    m.targetId = s.sourceId;
    m.certainty = 1;
    m.searchMs = 0;
    m.state = curious ? 'CURIOUS' : m.suspicion >= 100 ? 'COMBAT'
      : m.suspicion >= 25 ? 'INVESTIGATE' : 'ROUTINE';
  } else {
    m.certainty = Math.max(0, m.certainty - seconds * 0.12);
    if (m.skippedSight && m.certainty > 0 && m.targetId) {
      m.unsampledMs = (m.unsampledMs ?? 0) + dtMs;
    } else {
      m.closeMs = m.unsampledMs = 0;
    }
    if (m.state === 'COMBAT' && (!m.skippedSight || !m.certainty)) {
      m.state = 'SEARCH_LKP';
      m.searchMs = Math.max(8000, Math.min(14000, m.searchDurationMs ?? 10000));
    }
    if (m.state === 'SEARCH_LKP') {
      m.searchMs = Math.max(0, m.searchMs - dtMs);
      if (!m.searchMs) {
        m.state = 'RETURN_CAMP';
        m.suspicion = 0;
        m.targetId = m.lastKnown = null;
      }
    } else if (m.state !== 'COMBAT' && !m.unsampledMs) {
      m.suspicion = Math.max(0, m.suspicion - seconds * 12);
      m.state = m.suspicion >= 25 ? 'INVESTIGATE' : 'ROUTINE';
      if (!m.suspicion) m.targetId = m.lastKnown = null;
    }
    if (audio && !['COMBAT', 'SEARCH_LKP'].includes(m.state)) {
      m.suspicion = Math.min(99, m.suspicion + 100 * audio.gain);
      m.lastKnown = point(audio.s.origin);
      m.certainty = audio.gain;
      m.targetId = null;
      m.state = m.suspicion >= 25 ? 'INVESTIGATE' : 'ROUTINE';
    }
  }
  delete m.skippedSight;
  return { memory: m, state: m.state, lastKnown: m.lastKnown && point(m.lastKnown) };
}
