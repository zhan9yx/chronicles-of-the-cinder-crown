export function cadenceHz(distanceM, inCombat) {
  if (inCombat || distanceM <= 28) return 20;
  if (distanceM <= 65) return 5;
  return distanceM <= 140 ? 0.5 : 0;
}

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

export function allocateSight(actors, cursor = 0, limit = 4) {
  const cap = Number.isSafeInteger(limit) && limit >= 0 ? limit : 4;
  const list = Array.isArray(actors) ? actors : [];
  const pool = [...new Set(list.filter(a => a && a.alive !== false).map(a => a.actorId ?? a))].sort(compareCodePoint);
  const start = pool.length && Number.isSafeInteger(cursor) ? ((cursor % pool.length) + pool.length) % pool.length : 0;
  const ids = [];
  for (let i = 0; i < Math.min(cap, pool.length); i++) ids.push(pool[(start + i) % pool.length]);
  return { ids: ids.sort(compareCodePoint), cursor: pool.length ? (start + ids.length) % pool.length : 0 };
}

const clamp = n => Math.max(0, Math.min(1, n));
const point = ({ x, y, z }) => ({ x, y, z });
const validPoint = p => Boolean(p && Number.isFinite(p.x) && Number.isFinite(p.y) && Number.isFinite(p.z));
const samePoint = (a, b) => Boolean(a && b && a.x === b.x && a.y === b.y && a.z === b.z);
const AUDIO_KINDS = new Set(['sound', 'horn']);
const TRACK_KINDS = new Set(['track', 'footprint', 'spoor', 'territory']);
const VISUAL_KINDS = new Set(['sight', 'disguise', 'damage']);
const REASON_PRIORITY = Object.freeze({
  cross_domain: 1,
  cross_floor: 2,
  stale_revision: 3,
  unauthorized: 4,
  probe_failed: 5,
  missing_sight_evidence: 6,
  hidden: 7,
  occluded: 8,
  out_of_range: 9,
  ray_budget_skipped: 10,
});

function pickReason(current, candidate) {
  if (!candidate) return current;
  if (!current) return candidate;
  return (REASON_PRIORITY[candidate] ?? 99) < (REASON_PRIORITY[current] ?? 99) ? candidate : current;
}

function visualRate(m, s, distance) {
  if (s.occlusion || s.occluded === true || s.visible === false || s.hidden === true) return 0;
  const bearing = Math.atan2(s.origin.x - m.pos.x, s.origin.z - m.pos.z) - (m.yaw ?? 0);
  const angle = Math.abs(s.angleRad ?? Math.atan2(Math.sin(bearing), Math.cos(bearing)));
  const central = angle <= 35 * Math.PI / 180;
  const range = central ? 24 : 14;
  if (angle > 75 * Math.PI / 180 || distance >= range) return 0;
  return (central ? 48 : 18) * (1 - (distance / range) ** 2) *
    clamp(s.strength ?? 1) * clamp(s.light ?? 1) * (s.crouch ? 0.55 : 1) *
    (s.stealthGrass ? 0.4 : 1) * (m.perceptionScale ?? 1);
}

function checkSpatialAndSight(m, s, ctx) {
  if (ctx.domainId !== undefined && Number.isSafeInteger(s.domainId) && s.domainId !== ctx.domainId) {
    return 'cross_domain';
  }
  if (ctx.floorId !== undefined && Number.isSafeInteger(s.floorId) && s.floorId !== ctx.floorId) {
    return 'cross_floor';
  }
  if (ctx.spatialRevision !== undefined && Number.isSafeInteger(s.spatialRevision) &&
      s.spatialRevision !== ctx.spatialRevision) {
    return 'stale_revision';
  }
  if (s.authorized === false) return 'unauthorized';
  if (s.sightStatus === 'probe_failed') return 'probe_failed';
  if (s.sightStatus === 'unverified' || s.sightEvidence === false) return 'missing_sight_evidence';
  if (s.visible === false || s.hidden === true) return 'hidden';
  if (s.occlusion || s.occluded === true) return 'occluded';
  if (typeof ctx.sightProbe === 'function') {
    let probe;
    try {
      probe = ctx.sightProbe({
        from: point(m.pos),
        to: point(s.origin),
        sourceId: s.sourceId,
        domainId: ctx.domainId,
        floorId: ctx.floorId,
        revision: ctx.spatialRevision,
      });
    } catch {
      return 'probe_failed';
    }
    if (probe === false) return 'occluded';
    if (probe && typeof probe === 'object') {
      if (probe.ok === false || probe.visible === false) {
        if (probe.reason === 'cross_domain' || probe.reason === 'cross_floor' ||
            probe.reason === 'stale_revision' || probe.reason === 'occluded' ||
            probe.reason === 'probe_failed') {
          return probe.reason;
        }
        if (probe.reason === 'unverified' || probe.reason === 'missing_sight_evidence') {
          return 'missing_sight_evidence';
        }
        return 'probe_failed';
      }
      if (probe.occluded === true) return 'occluded';
    } else if (probe !== true) {
      return 'missing_sight_evidence';
    }
  }
  return null;
}

function checkEvidenceWindow(s, gameSec) {
  if (gameSec === undefined) return true;
  if (s.observedAt !== undefined && (!Number.isFinite(s.observedAt) || s.observedAt < 0 || s.observedAt > gameSec)) {
    return false;
  }
  if (s.expiresAt !== undefined && s.expiresAt !== null && (!Number.isFinite(s.expiresAt) || gameSec >= s.expiresAt)) {
    return false;
  }
  return true;
}

function clearTraceFields(m) {
  delete m.evidenceKind;
  delete m.heardKind;
  delete m.heardOrigin;
  delete m.trackOrigin;
}

// Visual strength is effective illumination/visibility, acoustic strength is range in metres.
// A skipped ray is not a negative observation. Never replace a confirmed target with a sound or track.
// Sounds and territorial tracks grant only an investigation location, never target lock.
export function sense(memory, stimuli, dtMs, context = null) {
  const m = { pos: { x: 0, y: 0, z: 0 }, suspicion: 0, certainty: 0, lastKnown: null,
    state: 'ROUTINE', targetId: null, closeMs: 0, searchMs: 0, ...memory };
  const rawCtx = context && typeof context === 'object' ? context : null;
  const ctx = {
    domainId: Number.isSafeInteger(rawCtx?.domainId) ? rawCtx.domainId
      : (Number.isSafeInteger(memory?.domainId) ? memory.domainId : undefined),
    floorId: Number.isSafeInteger(rawCtx?.floorId) ? rawCtx.floorId
      : (Number.isSafeInteger(memory?.floorId) ? memory.floorId : undefined),
    spatialRevision: Number.isSafeInteger(rawCtx?.spatialRevision) ? rawCtx.spatialRevision
      : (Number.isSafeInteger(memory?.spatialRevision) ? memory.spatialRevision : undefined),
    gameSec: Number.isFinite(rawCtx?.gameSec) ? rawCtx.gameSec : undefined,
    sightProbe: typeof rawCtx?.sightProbe === 'function' ? rawCtx.sightProbe : null,
  };
  const stepMs = Number.isFinite(dtMs) && dtMs > 0 ? dtMs : 0;
  const seconds = stepMs / 1000;
  const list = Array.isArray(stimuli) ? stimuli : [];
  let visual = null, audio = null, track = null, power = 0, sightReason = null;
  for (const s of list) {
    if (!s || typeof s !== 'object' || !validPoint(s.origin) || s.alive === false) continue;
    const d = Math.hypot(s.origin.x - m.pos.x, s.origin.y - m.pos.y, s.origin.z - m.pos.z);
    if (AUDIO_KINDS.has(s.kind)) {
      if (ctx.domainId !== undefined && Number.isSafeInteger(s.domainId) && s.domainId !== ctx.domainId) continue;
      if (ctx.floorId !== undefined && Number.isSafeInteger(s.floorId) && s.floorId !== ctx.floorId) continue;
      const radius = (s.strength ?? 45) * 0.5 ** (Number(s.occlusion) || 0);
      if (radius <= 0 || d > radius) continue;
      const gain = 1 - d / radius;
      if (!audio || gain > audio.gain || (gain === audio.gain && compareCodePoint(s.sourceId ?? '', audio.s.sourceId ?? '') < 0)) {
        audio = { s, gain };
      }
      continue;
    }
    if (TRACK_KINDS.has(s.kind)) {
      if (!checkEvidenceWindow(s, ctx.gameSec)) continue;
      const blocked = checkSpatialAndSight(m, s, ctx);
      if (blocked) {
        sightReason = pickReason(sightReason, blocked);
        continue;
      }
      const rate = visualRate(m, s, d);
      if (rate <= 0) {
        sightReason = pickReason(sightReason, 'out_of_range');
        continue;
      }
      const gain = clamp(s.strength ?? 0.85) * (1 - d / 24);
      if (!track || gain > track.gain || (gain === track.gain && compareCodePoint(s.sourceId ?? '', track.s.sourceId ?? '') < 0)) {
        track = { s, gain };
      }
      continue;
    }
    if (!VISUAL_KINDS.has(s.kind)) continue;
    const hit = s.kind === 'damage';
    if (!hit) {
      if (!checkEvidenceWindow(s, ctx.gameSec)) continue;
      const blocked = checkSpatialAndSight(m, s, ctx);
      if (blocked) {
        sightReason = pickReason(sightReason, blocked);
        continue;
      }
    }
    const rate = hit ? Infinity : visualRate(m, s, d);
    if (rate <= 0) {
      sightReason = pickReason(sightReason, 'out_of_range');
      continue;
    }
    if (rate > power || (rate === power && visual && compareCodePoint(s.sourceId ?? '', visual.s.sourceId ?? '') < 0)) {
      power = rate;
      visual = { s, d };
    }
  }
  if (audio) {
    m.lastHeardMs = audio.s.simMs;
    m.heardOrigin = point(audio.s.origin);
    m.heardKind = audio.s.kind;
  }
  const freshTrack = Boolean(track && (
    memory?.lastTrackMs !== track.s.simMs || !samePoint(memory?.trackOrigin, track.s.origin)
  ));
  if (track) {
    if (Number.isFinite(track.s.simMs)) m.lastTrackMs = track.s.simMs;
    m.trackOrigin = point(track.s.origin);
  }
  if (visual) {
    sightReason = null;
    const { s, d } = visual;
    const hit = s.kind === 'damage';
    const masked = !hit && (s.kind === 'disguise' || s.disguiseMask) && m.exposedId !== s.sourceId;
    const same = m.targetId === s.sourceId;
    const exposure = stepMs + (same ? m.unsampledMs ?? 0 : 0);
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
    m.evidenceKind = hit ? 'damage' : curious ? 'disguise' : 'sight';
    m.state = curious ? 'CURIOUS' : m.suspicion >= 100 ? 'COMBAT'
      : m.suspicion >= 25 ? 'INVESTIGATE' : 'ROUTINE';
  } else {
    if (m.skippedSight && !sightReason) sightReason = 'ray_budget_skipped';
    m.certainty = Math.max(0, m.certainty - seconds * 0.12);
    if (m.skippedSight && m.certainty > 0 && m.targetId) {
      m.unsampledMs = (m.unsampledMs ?? 0) + stepMs;
    } else {
      m.closeMs = m.unsampledMs = 0;
    }
    if (m.state === 'COMBAT' && (!m.skippedSight || !m.certainty)) {
      m.state = 'SEARCH_LKP';
      m.searchMs = Math.max(8000, Math.min(14000, m.searchDurationMs ?? 10000));
    }
    if (m.state === 'SEARCH_LKP') {
      m.searchMs = Math.max(0, m.searchMs - stepMs);
      if (!m.searchMs) {
        m.state = 'RETURN_CAMP';
        m.suspicion = 0;
        m.targetId = m.lastKnown = null;
        clearTraceFields(m);
      }
    } else if (m.state !== 'COMBAT' && !m.unsampledMs) {
      m.suspicion = Math.max(0, m.suspicion - seconds * 12);
      m.state = m.suspicion >= 25 ? 'INVESTIGATE' : 'ROUTINE';
      if (!m.suspicion) {
        m.targetId = m.lastKnown = null;
        clearTraceFields(m);
      }
    }
    if (audio && (audio.gain > 0 || !track) && !['COMBAT', 'SEARCH_LKP', 'CURIOUS'].includes(m.state) && !m.targetId) {
      m.suspicion = Math.min(99, m.suspicion + 100 * audio.gain);
      m.lastKnown = point(audio.s.origin);
      m.certainty = audio.gain;
      m.targetId = null;
      m.evidenceKind = audio.s.kind;
      m.heardKind = audio.s.kind;
      m.heardOrigin = point(audio.s.origin);
      m.state = m.suspicion >= 25 ? 'INVESTIGATE' : 'ROUTINE';
    } else if (track && !['COMBAT', 'SEARCH_LKP', 'CURIOUS'].includes(m.state) && !m.targetId) {
      const boost = Math.max(30, 60 * track.gain);
      m.suspicion = freshTrack ? Math.min(85, m.suspicion + boost) : Math.max(m.suspicion, 30);
      m.lastKnown = point(track.s.origin);
      m.certainty = Math.max(m.certainty, Math.min(0.6, track.gain));
      m.targetId = null;
      m.evidenceKind = track.s.kind === 'territory' ? 'territory' : 'track';
      m.trackOrigin = point(track.s.origin);
      m.state = m.suspicion >= 25 ? 'INVESTIGATE' : 'ROUTINE';
    }
  }
  delete m.skippedSight;
  delete m.domainId;
  delete m.floorId;
  delete m.spatialRevision;
  delete m.gameSec;
  return {
    memory: m,
    state: m.state,
    lastKnown: m.lastKnown && point(m.lastKnown),
    ...(sightReason ? { sightReason } : {}),
  };
}
