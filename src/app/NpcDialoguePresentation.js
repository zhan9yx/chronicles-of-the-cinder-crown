import { LocalNpcLlmAdapter } from '../ai/npc/LocalNpcLlmAdapter.js';
import { isSafePublicText, makeFlavorRequest, publicFacts } from '../ai/npc/NpcKnowledge.js';

const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const MAX_KEYS = 256;
const MAX_BODY_CHARS = 550;
const CUSTOM_TOTAL_TIMEOUT_MS = 1400;
const SESSION_RESET_REASONS = new Set([
  'restore',
  'world_change',
  'world_mismatch',
  'save_changed',
  'combat',
  'in_combat',
  'leave',
  'room_change',
  'online_disabled',
]);

const hasOwn = (obj, key) => Object.prototype.hasOwnProperty.call(obj, key);
const validId = value => typeof value === 'string' && value.length <= 256 && value.trim().length > 0;
const readRevision = value => (Number.isSafeInteger(value) && value >= 0 ? value : null);
const readSaveRevision = value => {
  if (Number.isSafeInteger(value) && value >= 0) return value;
  if (validId(value)) return value;
  return null;
};

function readPlain(value) {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) return null;
  const proto = Object.getPrototypeOf(value);
  if (proto !== Object.prototype && proto !== null) return null;
  const keys = Reflect.ownKeys(value);
  if (keys.length > MAX_KEYS) return null;
  const out = {};
  for (let i = 0; i < keys.length; i += 1) {
    const k = keys[i];
    if (typeof k !== 'string' || DANGEROUS_KEYS.has(k)) return null;
    const desc = Object.getOwnPropertyDescriptor(value, k);
    if (!desc || !desc.enumerable || !hasOwn(desc, 'value')) return null;
    out[k] = desc.value;
  }
  return out;
}

function hasValidTimers(timers) {
  return Boolean(timers && typeof timers.setTimeout === 'function' && typeof timers.clearTimeout === 'function');
}

function readOwnData(obj, key) {
  if (!obj || typeof obj !== 'object') return undefined;
  const desc = Object.getOwnPropertyDescriptor(obj, key);
  return desc && desc.enumerable && hasOwn(desc, 'value') ? desc.value : undefined;
}

function readOwnString(obj, key) {
  const value = readOwnData(obj, key);
  return typeof value === 'string' ? value : '';
}

function isDenseFrameArray(value) {
  if (!Array.isArray(value) || Object.getPrototypeOf(value) !== Array.prototype) return false;
  if (value.length > 4096) return false;
  if (Reflect.ownKeys(value).length !== value.length + 1) return false;
  for (let i = 0; i < value.length; i += 1) {
    const desc = Object.getOwnPropertyDescriptor(value, i);
    if (!desc || !desc.enumerable || !hasOwn(desc, 'value')) return false;
    if (typeof desc.value !== 'number' || !Number.isFinite(desc.value) || desc.value < 0) return false;
  }
  return true;
}

function makeSkipped(fallbackZh) {
  const immediate = Object.freeze({ source: 'deterministic', lineZh: fallbackZh, intent: 'UNKNOWN' });
  return Object.freeze({ immediate, candidate: Promise.resolve(immediate), cancel() {} });
}

function cloneShallowPerformance(raw) {
  const perf = raw === undefined ? {} : readPlain(raw);
  if (!perf) return null;
  const out = {};
  if (perf.inCombat !== undefined) out.inCombat = perf.inCombat === true;
  if (perf.busy !== undefined) out.busy = perf.busy === true;
  if (perf.online !== undefined) out.online = perf.online === true;
  if (perf.frameMs !== undefined) {
    if (!isDenseFrameArray(perf.frameMs)) return null;
    out.frameMs = perf.frameMs.slice(-30);
  }
  return out;
}

function resolveBackend(opts) {
  const base = {
    innerLlm: null,
    ownsAdapter: false,
    backendKind: 'none',
    provider: null,
    endpoint: null,
    timers: opts.timers ?? globalThis,
    validateLine: typeof opts.validateLine === 'function' ? opts.validateLine : undefined,
    disabledReason: 'disabled',
  };
  if (opts.remote === true) return { ...base, disabledReason: 'remote_provider' };
  if (opts.redirect !== undefined && opts.redirect !== 'error') {
    return { ...base, disabledReason: 'disallowed_redirect' };
  }

  const rawLlm = opts.llm;
  if (rawLlm instanceof LocalNpcLlmAdapter) {
    if (opts.enabled === false) return { ...base, disabledReason: 'disabled' };
    if (opts.provider !== undefined && !LocalNpcLlmAdapter.isAllowedProvider(opts.provider)) {
      return { ...base, disabledReason: 'disallowed_provider' };
    }
    if (opts.endpoint !== undefined && !LocalNpcLlmAdapter.isLoopbackEndpoint(opts.endpoint)) {
      return { ...base, disabledReason: 'disallowed_endpoint' };
    }
    if (!rawLlm.isConfigured()) return { ...base, disabledReason: 'adapter_disabled' };
    return {
      ...base,
      innerLlm: rawLlm,
      ownsAdapter: false,
      backendKind: 'adapter',
      provider: rawLlm.provider ?? (typeof opts.provider === 'string' ? opts.provider.toLowerCase() : null),
      endpoint: typeof opts.endpoint === 'string' ? opts.endpoint : null,
      disabledReason: null,
    };
  }

  if (rawLlm && typeof rawLlm === 'object' && typeof rawLlm.suggest === 'function') {
    if (opts.enabled !== true) return { ...base, disabledReason: 'disabled' };
    if (rawLlm.remote === true) return { ...base, disabledReason: 'remote_provider' };
    if (rawLlm.redirect !== undefined && rawLlm.redirect !== 'error') {
      return { ...base, disabledReason: 'disallowed_redirect' };
    }
    const provider = rawLlm.provider ?? opts.provider;
    const endpoint = rawLlm.endpoint ?? opts.endpoint;
    const timers = opts.timers ?? rawLlm.timers ?? globalThis;
    if (!LocalNpcLlmAdapter.isAllowedProvider(provider)) return { ...base, disabledReason: 'disallowed_provider' };
    if (!LocalNpcLlmAdapter.isLoopbackEndpoint(endpoint)) return { ...base, disabledReason: 'disallowed_endpoint' };
    if (!hasValidTimers(timers)) return { ...base, disabledReason: 'missing_timers' };
    return {
      ...base,
      innerLlm: rawLlm,
      ownsAdapter: false,
      backendKind: 'custom',
      provider: provider.toLowerCase(),
      endpoint,
      timers,
      disabledReason: null,
    };
  }

  let cfg = {};
  if (opts.local !== undefined) {
    const parsedLocal = readPlain(opts.local);
    if (!parsedLocal) return { ...base, disabledReason: 'invalid_config' };
    cfg = parsedLocal;
  } else if (rawLlm !== undefined && rawLlm !== null) {
    const parsedLlmCfg = readPlain(rawLlm);
    if (!parsedLlmCfg) return { ...base, disabledReason: 'invalid_config' };
    cfg = parsedLlmCfg;
  }

  if (cfg.remote === true) return { ...base, disabledReason: 'remote_provider' };
  if (cfg.redirect !== undefined && cfg.redirect !== 'error') {
    return { ...base, disabledReason: 'disallowed_redirect' };
  }
  const effectiveEnabled = opts.enabled === false
    ? false
    : (cfg.enabled === false ? false : (opts.enabled === true || cfg.enabled === true));
  if (!effectiveEnabled) return { ...base, disabledReason: 'disabled' };

  const transport = cfg.transport ?? opts.transport;
  const provider = cfg.provider ?? opts.provider;
  const endpoint = cfg.endpoint ?? opts.endpoint;
  const timers = cfg.timers ?? opts.timers ?? globalThis;
  const validateLine = typeof cfg.validateLine === 'function'
    ? cfg.validateLine
    : (typeof opts.validateLine === 'function' ? opts.validateLine : undefined);

  if (typeof transport !== 'function') return { ...base, disabledReason: 'missing_transport' };
  if (!LocalNpcLlmAdapter.isAllowedProvider(provider)) return { ...base, disabledReason: 'disallowed_provider' };
  if (!LocalNpcLlmAdapter.isLoopbackEndpoint(endpoint)) return { ...base, disabledReason: 'disallowed_endpoint' };
  if (!hasValidTimers(timers)) return { ...base, disabledReason: 'missing_timers' };

  const adapter = new LocalNpcLlmAdapter({
    enabled: true,
    provider,
    endpoint,
    transport,
    timers,
    validateLine,
    redirect: 'error',
  });
  return {
    innerLlm: adapter,
    ownsAdapter: true,
    backendKind: 'adapter',
    provider: adapter.provider,
    endpoint,
    timers,
    validateLine,
    disabledReason: null,
  };
}

// Wraps borrowed dialogue and local-LLM ports for cancellable, presentation-only
// next-line phrasing. Default is strictly deterministic; only an explicitly
// configured loopback local transport may run. Never mutates or serializes world state.
export function createNpcPresentation(options = {}) {
  const opts = options === undefined ? {} : readPlain(options);
  const safeOpts = opts ?? {};
  const backend = opts ? resolveBackend(opts) : {
    innerLlm: null,
    ownsAdapter: false,
    backendKind: 'none',
    provider: null,
    endpoint: null,
    timers: globalThis,
    validateLine: undefined,
    disabledReason: 'invalid_options',
  };

  const baseDialogue = safeOpts.dialogue && typeof safeOpts.dialogue === 'object' ? safeOpts.dialogue : null;
  const hasBaseContextFor = typeof baseDialogue?.contextFor === 'function';
  const hasBaseOnFlavor = typeof baseDialogue?.onFlavor === 'function';
  const defaultWorldId = validId(safeOpts.worldId) ? safeOpts.worldId : null;
  const getNpc = typeof safeOpts.getNpc === 'function' ? safeOpts.getNpc : null;
  const getResident = typeof safeOpts.getResident === 'function' ? safeOpts.getResident : null;
  const getState = typeof safeOpts.getState === 'function' ? safeOpts.getState : null;
  const getPerformance = typeof safeOpts.getPerformance === 'function' ? safeOpts.getPerformance : null;
  const authorize = typeof safeOpts.authorize === 'function' ? safeOpts.authorize : null;
  const onNextLine = typeof safeOpts.onNextLine === 'function' ? safeOpts.onNextLine : null;
  const onDrop = typeof safeOpts.onDrop === 'function' ? safeOpts.onDrop : null;

  let disposed = false;
  let generation = 0;
  let epochSeq = 0;
  let sessionSeq = 0;
  let session = null;
  let activeRecord = null;
  let activeCancel = null;
  let readyEntry = null;
  let readyRecord = null;
  let pendingContext = null;
  let lastDropReason = backend.disabledReason;
  const synced = { inCombat: false, online: false, worldId: null, revision: null, saveRevision: null };
  const ownedTickets = new WeakSet();

  function notifyDrop(reason, info = {}) {
    lastDropReason = reason;
    if (!onDrop) return;
    try {
      onDrop(reason, Object.freeze({ ...info }));
    } catch {
      // Isolate optional diagnostic listener errors.
    }
  }

  function readLiveState() {
    if (!getState) return { ok: true, state: {} };
    try {
      const raw = getState();
      if (raw === undefined || raw === null) return { ok: true, state: {} };
      const parsed = readPlain(raw);
      return parsed ? { ok: true, state: parsed } : { ok: false, state: null };
    } catch {
      return { ok: false, state: null };
    }
  }

  function readMergedPerformance(rawPerf, liveState) {
    const callPerf = cloneShallowPerformance(rawPerf);
    if (!callPerf) return null;
    let hostPerf = {};
    if (getPerformance) {
      try {
        const raw = getPerformance();
        if (raw !== undefined && raw !== null) {
          const parsed = cloneShallowPerformance(raw);
          if (!parsed) return null;
          hostPerf = parsed;
        }
      } catch {
        return null;
      }
    }
    const merged = { ...hostPerf, ...callPerf };
    if (synced.inCombat || liveState?.inCombat === true || liveState?.performance?.inCombat === true) {
      merged.inCombat = true;
    }
    if (synced.online || liveState?.online === true || liveState?.performance?.online === true) {
      merged.online = true;
    }
    if (liveState?.busy === true || liveState?.performance?.busy === true) {
      merged.busy = true;
    }
    if (merged.frameMs === undefined && hostPerf.frameMs !== undefined) {
      merged.frameMs = hostPerf.frameMs;
    }
    return merged;
  }

  function readNpcSafe(actorId) {
    if (!getNpc) return { ok: true, present: false, npc: null };
    try {
      const raw = getNpc(actorId);
      if (raw === null || raw === undefined) return { ok: true, present: true, npc: null };
      const parsed = readPlain(raw);
      return parsed ? { ok: true, present: true, npc: parsed } : { ok: false, present: true, npc: null };
    } catch {
      return { ok: false, present: true, npc: null };
    }
  }

  function readResidentSafe(actorId) {
    if (!getResident) return { ok: true, resident: null };
    try {
      const raw = getResident(actorId);
      if (raw === null || raw === undefined) return { ok: true, resident: null };
      const parsed = readPlain(raw);
      return parsed ? { ok: true, resident: parsed } : { ok: false, resident: null };
    } catch {
      return { ok: false, resident: null };
    }
  }

  function snapshotSession() {
    if (!session) return null;
    return Object.freeze({
      sessionId: session.sessionId,
      actorId: session.actorId,
      worldId: session.worldId,
      revision: session.revision,
      saveRevision: session.saveRevision,
      epoch: session.epoch,
      version: session.version,
    });
  }

  function clearPendingAndReady(reason) {
    generation += 1;
    pendingContext = null;
    if (readyEntry !== null) {
      const prev = readyEntry;
      readyEntry = null;
      readyRecord = null;
      notifyDrop(reason, { actorId: prev.actorId, sessionId: prev.sessionId });
    }
    if (activeCancel) {
      const cancelFn = activeCancel;
      activeCancel = null;
      activeRecord = null;
      cancelFn(reason);
    }
  }

  function invalidate(reason = 'invalidated') {
    if (disposed) return;
    const why = validId(reason) ? reason : 'invalidated';
    clearPendingAndReady(why);
    if (SESSION_RESET_REASONS.has(why)) {
      session = null;
    } else if (session) {
      session.epoch = ++epochSeq;
      session.version += 1;
    }
  }

  function beginSession(rawSpec) {
    if (disposed) return null;
    const spec = rawSpec === undefined ? {} : readPlain(rawSpec);
    if (!spec || !validId(spec.actorId)) {
      clearPendingAndReady('invalid_session');
      session = null;
      return null;
    }
    clearPendingAndReady('session_switched');
    if (spec.inCombat === false) synced.inCombat = false;
    if (spec.online === false) synced.online = false;
    const liveRes = readLiveState();
    const live = liveRes.ok ? liveRes.state : {};
    const frameObj = spec.frame && typeof spec.frame === 'object' ? readPlain(spec.frame) : null;
    const sid = validId(spec.sessionId) ? spec.sessionId : `npc:${++sessionSeq}:${spec.actorId}`;
    const wid = validId(spec.worldId) ? spec.worldId
      : (validId(frameObj?.worldId) ? frameObj.worldId
        : (validId(live.worldId) ? live.worldId : (synced.worldId ?? defaultWorldId)));
    const rev = readRevision(spec.revision ?? frameObj?.revision ?? live.revision);
    const saveRev = readSaveRevision(spec.saveRevision ?? live.saveRevision ?? synced.saveRevision);
    session = {
      sessionId: sid,
      actorId: spec.actorId,
      worldId: wid,
      revision: rev,
      saveRevision: saveRev,
      epoch: ++epochSeq,
      version: 0,
    };
    return snapshotSession();
  }

  function endSession(reason = 'session_ended') {
    if (disposed) return;
    const why = validId(reason) ? reason : 'session_ended';
    clearPendingAndReady(why);
    session = null;
  }

  function sync(rawState) {
    if (disposed) return;
    const state = readPlain(rawState);
    if (!state) return;
    const perfObj = state.performance && typeof state.performance === 'object' ? readPlain(state.performance) : null;
    if (state.inCombat !== undefined || perfObj?.inCombat !== undefined) {
      synced.inCombat = state.inCombat === true || perfObj?.inCombat === true;
    }
    if (state.online !== undefined || perfObj?.online !== undefined) {
      synced.online = state.online === true || perfObj?.online === true;
    }
    if (state.worldId !== undefined) synced.worldId = validId(state.worldId) ? state.worldId : null;
    if (state.saveRevision !== undefined) synced.saveRevision = readSaveRevision(state.saveRevision);
    const frameObj = state.frame && typeof state.frame === 'object' ? readPlain(state.frame) : null;
    const nextRev = readRevision(state.revision ?? frameObj?.revision);
    if (state.revision !== undefined || frameObj?.revision !== undefined) synced.revision = nextRev;

    if (synced.inCombat) {
      invalidate('in_combat');
      return;
    }
    if (synced.online) {
      invalidate('online_disabled');
      return;
    }
    if (!session) return;
    if (state.worldId !== undefined && session.worldId !== null && state.worldId !== session.worldId) {
      invalidate('world_mismatch');
      return;
    }
    if (state.saveRevision !== undefined && session.saveRevision !== null && state.saveRevision !== session.saveRevision) {
      invalidate('save_changed');
      return;
    }
    if (state.actorId === null) {
      endSession('no_speaker');
      return;
    }
    if (validId(state.actorId) && state.actorId !== session.actorId) {
      clearPendingAndReady('speaker_changed');
      session = null;
      return;
    }
    if (validId(state.sessionId) && state.sessionId !== session.sessionId) {
      clearPendingAndReady('session_mismatch');
      session = null;
      return;
    }
    const trackedRev = activeRecord?.revision ?? readyRecord?.revision ?? session.revision;
    if (nextRev !== null && trackedRev !== null && nextRev !== trackedRev) {
      clearPendingAndReady('stale_revision');
      session.revision = nextRev;
    }
  }

  function revalidateCandidate(record, rawCandidate, rawCheck) {
    if (disposed) return { ok: false, reason: 'disposed' };
    const check = rawCheck === undefined || rawCheck === null ? {} : readPlain(rawCheck);
    if (!check) return { ok: false, reason: 'invalid_check' };
    const liveRes = readLiveState();
    if (!liveRes.ok) return { ok: false, reason: 'state_error' };
    const live = liveRes.state;
    const checkPerf = check.performance === undefined || check.performance === null
      ? null : readPlain(check.performance);
    if (check.performance !== undefined && check.performance !== null && !checkPerf) {
      return { ok: false, reason: 'invalid_check' };
    }
    const livePerf = live.performance === undefined || live.performance === null
      ? null : readPlain(live.performance);
    if (live.performance !== undefined && live.performance !== null && !livePerf) {
      return { ok: false, reason: 'state_error' };
    }

    if (check.inCombat === true || checkPerf?.inCombat === true || live.inCombat === true
        || livePerf?.inCombat === true || synced.inCombat) {
      return { ok: false, reason: 'in_combat' };
    }
    if (check.online === true || checkPerf?.online === true || live.online === true
        || livePerf?.online === true || synced.online) {
      return { ok: false, reason: 'online_disabled' };
    }
    if (check.busy === true || live.busy === true) return { ok: false, reason: 'busy' };
    if (!session) return { ok: false, reason: 'no_session' };
    if (record.generation !== generation) return { ok: false, reason: 'stale_generation' };
    if (record.epoch !== session.epoch) return { ok: false, reason: 'stale_epoch' };
    if (record.version !== session.version) return { ok: false, reason: 'stale_version' };
    if (record.actorId !== session.actorId) return { ok: false, reason: 'speaker_mismatch' };
    if (live.actorId !== undefined && live.actorId !== record.actorId) return { ok: false, reason: 'speaker_mismatch' };
    if (live.sessionId !== undefined && live.sessionId !== record.sessionId) {
      return { ok: false, reason: 'session_mismatch' };
    }
    if (live.worldId !== undefined && record.worldId !== null && live.worldId !== record.worldId) {
      return { ok: false, reason: 'world_mismatch' };
    }
    if (live.saveRevision !== undefined && record.saveRevision !== null && live.saveRevision !== record.saveRevision) {
      return { ok: false, reason: 'save_changed' };
    }
    const liveRev = readRevision(live.revision);
    if (live.revision !== undefined && record.revision !== null && liveRev !== record.revision) {
      return { ok: false, reason: 'stale_revision' };
    }

    if (check.actorId !== undefined && check.actorId !== record.actorId) {
      return { ok: false, reason: 'speaker_mismatch', inquiryOnly: true };
    }
    if (check.sessionId !== undefined && check.sessionId !== record.sessionId) {
      return { ok: false, reason: 'session_mismatch', inquiryOnly: true };
    }
    if (check.epoch !== undefined && check.epoch !== record.epoch) return { ok: false, reason: 'stale_epoch' };
    if (check.version !== undefined && check.version !== record.version) return { ok: false, reason: 'stale_version' };
    if (check.worldId !== undefined && record.worldId !== null && check.worldId !== record.worldId) {
      return { ok: false, reason: 'world_mismatch' };
    }
    if (check.saveRevision !== undefined && record.saveRevision !== null && check.saveRevision !== record.saveRevision) {
      return { ok: false, reason: 'save_changed' };
    }
    const checkFrame = check.frame === undefined || check.frame === null ? null : readPlain(check.frame);
    if (check.frame !== undefined && check.frame !== null && !checkFrame) {
      return { ok: false, reason: 'invalid_check' };
    }
    if (checkFrame?.worldId !== undefined && record.worldId !== null && checkFrame.worldId !== record.worldId) {
      return { ok: false, reason: 'world_mismatch' };
    }
    if (check.revision !== undefined || checkFrame?.revision !== undefined) {
      const checkRev = readRevision(check.revision ?? checkFrame?.revision);
      if (record.revision !== null && checkRev !== record.revision) return { ok: false, reason: 'stale_revision' };
    }

    let freshNpc = null;
    if (check.npc !== undefined) {
      freshNpc = readPlain(check.npc);
      if (!freshNpc) return { ok: false, reason: 'invalid_npc' };
    } else if (getNpc) {
      const npcRes = readNpcSafe(record.actorId);
      if (!npcRes.ok) return { ok: false, reason: 'npc_error' };
      if (!npcRes.npc) return { ok: false, reason: 'speaker_unavailable' };
      freshNpc = npcRes.npc;
    } else if (live.npc !== undefined && live.npc !== null) {
      freshNpc = readPlain(live.npc);
      if (!freshNpc) return { ok: false, reason: 'invalid_npc' };
    } else if (record.npc) {
      freshNpc = record.npc;
    }

    if (freshNpc) {
      if (freshNpc.actorId !== record.actorId) return { ok: false, reason: 'speaker_mismatch' };
      if (freshNpc.stance === 'HOSTILE' || freshNpc.stance === 'FLEE') return { ok: false, reason: 'speaker_hostile' };
      if (freshNpc.status !== undefined && freshNpc.status !== 'active') {
        return { ok: false, reason: 'speaker_unavailable' };
      }
    }

    const resLookup = readResidentSafe(record.actorId);
    if (!resLookup.ok) return { ok: false, reason: 'resident_error' };
    const freshResident = resLookup.resident;
    if (freshResident?.status && freshResident.status !== 'active') {
      return { ok: false, reason: 'speaker_unavailable' };
    }

    const verified = LocalNpcLlmAdapter.validateCandidate(rawCandidate, record.request, backend.validateLine, {
      allowSource: true,
    });
    if (!verified) return { ok: false, reason: 'invalid_candidate' };
    if (!isSafePublicText(verified.lineZh)) return { ok: false, reason: 'sensitive_content' };

    let freshContext = null;
    if (check.context !== undefined) {
      freshContext = readPlain(check.context);
      if (!freshContext) return { ok: false, reason: 'invalid_context' };
    } else if (record.contextWasQueried && hasBaseContextFor) {
      try {
        const rawCtx = baseDialogue.contextFor(
          record.actorId,
          check.frame ?? live.frame ?? record.frame,
          record.playerId,
          record.originalNpcId
        );
        if (rawCtx === null || rawCtx === undefined) return { ok: false, reason: 'context_missing' };
        freshContext = readPlain(rawCtx);
        if (!freshContext) return { ok: false, reason: 'invalid_context' };
      } catch {
        return { ok: false, reason: 'context_error' };
      }
    } else if (record.context !== null) {
      freshContext = { ...record.context };
    }

    const freshAuthored = freshResident?.authored && typeof freshResident.authored === 'object'
      ? readPlain(freshResident.authored)
      : record.authored;
    if (freshAuthored) {
      freshContext = { ...freshAuthored, ...(freshContext ?? {}) };
    }
    if (check.facts !== undefined || check.flags !== undefined || check.recentMemories !== undefined) {
      freshContext = { ...(freshContext ?? {}) };
      if (check.facts !== undefined) freshContext.facts = check.facts;
      if (check.flags !== undefined) freshContext.flags = check.flags;
      if (check.recentMemories !== undefined) freshContext.recentMemories = check.recentMemories;
    }

    if (freshContext !== null) {
      const ctxPerf = freshContext.performance && typeof freshContext.performance === 'object'
        ? readPlain(freshContext.performance)
        : null;
      if (freshContext.inCombat === true || ctxPerf?.inCombat === true) return { ok: false, reason: 'in_combat' };
      const hasFactSource = record.hasFactSource || freshContext.facts !== undefined
        || check.facts !== undefined || check.flags !== undefined || Boolean(freshAuthored?.facts !== undefined);
      const hasMemorySource = record.hasMemorySource || freshContext.recentMemories !== undefined
        || check.recentMemories !== undefined;
      if (hasFactSource || hasMemorySource) {
        const npcForAuth = freshNpc ?? { actorId: record.actorId, tier: 2, ceiling: 'L3' };
        const authorizedFacts = publicFacts(npcForAuth, freshContext.facts, freshContext.flags);
        const freshReq = makeFlavorRequest(npcForAuth, { actorId: record.actorId, lineZh: record.fallbackZh }, freshContext);
        if (hasFactSource && freshReq.fallbackZh !== record.fallbackZh) {
          return { ok: false, reason: 'fact_unauthorized' };
        }
        const freshClauses = hasFactSource
          ? [freshReq.fallbackZh, ...authorizedFacts.map(f => f.lineZh),
            ...(hasMemorySource ? freshReq.recentMemories : record.request.recentMemories)]
          : [record.fallbackZh, ...record.request.allowedFacts, ...freshReq.recentMemories];
        const rechecked = LocalNpcLlmAdapter.validateCandidate(verified, record.request, backend.validateLine, {
          allowSource: true,
          clauses: freshClauses,
        });
        if (!rechecked) return { ok: false, reason: 'fact_unauthorized' };
      }
    }

    if (authorize) {
      let allowed = false;
      try {
        allowed = authorize(verified, Object.freeze({
          actorId: record.actorId,
          sessionId: record.sessionId,
          worldId: record.worldId,
          revision: record.revision,
          epoch: record.epoch,
          version: record.version,
          fallbackZh: record.fallbackZh,
        })) === true;
      } catch {
        allowed = false;
      }
      if (!allowed) return { ok: false, reason: 'unauthorized' };
    }

    return {
      ok: true,
      candidate: verified,
      entry: Object.freeze({
        source: 'local',
        actorId: record.actorId,
        sessionId: record.sessionId,
        worldId: record.worldId,
        revision: record.revision,
        epoch: record.epoch,
        version: record.version,
        lineZh: verified.lineZh,
        intent: verified.intent,
        fallbackZh: record.fallbackZh,
      }),
    };
  }

  function suggest(request, performance = {}) {
    const fallbackZh = readOwnString(request, 'fallbackZh');
    if (disposed) {
      pendingContext = null;
      const ticket = makeSkipped(fallbackZh);
      ownedTickets.add(ticket);
      return ticket;
    }

    const body = LocalNpcLlmAdapter.buildRequestBody(request);
    const actorId = body?.actorId ?? null;
    const ctxEntry = actorId && pendingContext && pendingContext.actorId === actorId ? pendingContext : null;
    pendingContext = null;

    const liveRes = readLiveState();
    const live = liveRes.ok ? liveRes.state : null;
    const mergedPerf = readMergedPerformance(performance, live);
    if (!live || !mergedPerf) {
      clearPendingAndReady('invalid_state');
      const ticket = makeSkipped(fallbackZh);
      ownedTickets.add(ticket);
      return ticket;
    }
    if (mergedPerf.inCombat === true) {
      invalidate('in_combat');
      const ticket = makeSkipped(fallbackZh);
      ownedTickets.add(ticket);
      return ticket;
    }
    if (mergedPerf.online === true) {
      invalidate('online_disabled');
      const ticket = makeSkipped(fallbackZh);
      ownedTickets.add(ticket);
      return ticket;
    }

    const nextWorldId = ctxEntry?.worldId
      ?? (validId(live.worldId) ? live.worldId : null)
      ?? synced.worldId
      ?? defaultWorldId;
    const isWorldSwitch = Boolean(session && nextWorldId !== null && session.worldId !== null
      && nextWorldId !== session.worldId);
    const isSwitch = Boolean(session && actorId && (session.actorId !== actorId || isWorldSwitch));
    clearPendingAndReady(isWorldSwitch ? 'world_mismatch' : (isSwitch ? 'speaker_switched' : 'superseded'));
    if (isWorldSwitch) session = null;

    const resolvedWorldId = nextWorldId ?? session?.worldId ?? null;
    const resolvedRevision = ctxEntry?.revision
      ?? readRevision(live.revision)
      ?? (isSwitch ? null : session?.revision ?? null);
    const resolvedSaveRevision = readSaveRevision(live.saveRevision)
      ?? session?.saveRevision
      ?? synced.saveRevision;

    if (actorId) {
      if (!session || session.actorId !== actorId) {
        session = {
          sessionId: `npc:${++sessionSeq}:${actorId}`,
          actorId,
          worldId: resolvedWorldId,
          revision: resolvedRevision,
          saveRevision: resolvedSaveRevision,
          epoch: ++epochSeq,
          version: 1,
        };
      } else {
        session.version += 1;
        if (resolvedWorldId !== null && session.worldId === null) session.worldId = resolvedWorldId;
        if (resolvedRevision !== null) session.revision = resolvedRevision;
        if (resolvedSaveRevision !== null && session.saveRevision === null) session.saveRevision = resolvedSaveRevision;
      }
    }

    if (!backend.innerLlm || !body || JSON.stringify(body).length > MAX_BODY_CHARS) {
      const reason = !backend.innerLlm ? backend.disabledReason : (!body ? 'invalid_request' : 'request_too_large');
      notifyDrop(reason, { actorId });
      const ticket = makeSkipped(fallbackZh);
      ownedTickets.add(ticket);
      return ticket;
    }

    if (backend.backendKind === 'adapter' && !backend.innerLlm.isConfigured()) {
      notifyDrop('adapter_disabled', { actorId });
      const ticket = makeSkipped(fallbackZh);
      ownedTickets.add(ticket);
      return ticket;
    }
    if (backend.endpoint !== null && !LocalNpcLlmAdapter.canRun(backend.endpoint, mergedPerf)) {
      notifyDrop('busy_or_disallowed', { actorId });
      const ticket = makeSkipped(fallbackZh);
      ownedTickets.add(ticket);
      return ticket;
    }

    const npcRes = readNpcSafe(actorId);
    if (!npcRes.ok || (npcRes.present && !npcRes.npc)) {
      notifyDrop(npcRes.ok ? 'speaker_unavailable' : 'npc_error', { actorId });
      const ticket = makeSkipped(fallbackZh);
      ownedTickets.add(ticket);
      return ticket;
    }
    const resRes = readResidentSafe(actorId);
    if (!resRes.ok) {
      notifyDrop('resident_error', { actorId });
      const ticket = makeSkipped(fallbackZh);
      ownedTickets.add(ticket);
      return ticket;
    }
    const capturedAuthored = resRes.resident?.authored && typeof resRes.resident.authored === 'object'
      ? readPlain(resRes.resident.authored)
      : null;

    const record = {
      actorId,
      originalNpcId: ctxEntry?.originalNpcId ?? actorId,
      playerId: ctxEntry?.playerId ?? null,
      sessionId: session.sessionId,
      epoch: session.epoch,
      generation,
      version: session.version,
      worldId: resolvedWorldId,
      revision: resolvedRevision,
      saveRevision: resolvedSaveRevision,
      frame: ctxEntry?.frame ?? null,
      fallbackZh: body.fallbackZh,
      request: structuredClone(body),
      npc: npcRes.npc ? { ...npcRes.npc } : null,
      authored: capturedAuthored ? { ...capturedAuthored } : null,
      context: ctxEntry?.context ? { ...ctxEntry.context } : null,
      contextWasQueried: Boolean(ctxEntry?.queriedBase),
      hasFactSource: Boolean(ctxEntry?.hasFactSource || capturedAuthored?.facts !== undefined),
      hasMemorySource: Boolean(ctxEntry?.hasMemorySource || capturedAuthored?.recentMemories !== undefined),
      settled: false,
      cancelInner: null,
      totalTimer: null,
    };

    const immediate = Object.freeze({ source: 'deterministic', lineZh: body.fallbackZh, intent: 'UNKNOWN' });
    let resolveCandidate;
    const candidate = new Promise(done => { resolveCandidate = done; });
    const settle = (value, dropReason = null) => {
      if (record.settled) return;
      record.settled = true;
      if (record.totalTimer !== null) {
        backend.timers.clearTimeout(record.totalTimer);
        record.totalTimer = null;
      }
      if (activeRecord === record) {
        activeRecord = null;
        activeCancel = null;
      }
      if (dropReason !== null) {
        notifyDrop(dropReason, { actorId: record.actorId, sessionId: record.sessionId });
        if (record.cancelInner) {
          try {
            record.cancelInner();
          } catch {
            // Isolate inner cancel failures.
          }
        }
        resolveCandidate(immediate);
        return;
      }
      resolveCandidate(value);
    };

    const cancel = (reason = 'cancelled') => settle(immediate, validId(reason) ? reason : 'cancelled');
    activeRecord = record;
    activeCancel = cancel;

    if (backend.backendKind === 'custom') {
      record.totalTimer = backend.timers.setTimeout(() => cancel('timeout'), CUSTOM_TOTAL_TIMEOUT_MS);
    }

    let innerTicket;
    try {
      innerTicket = backend.innerLlm.suggest(structuredClone(body), structuredClone(mergedPerf));
    } catch {
      cancel('transport_error');
      const ticket = Object.freeze({ immediate, candidate, cancel: () => cancel('cancelled') });
      ownedTickets.add(ticket);
      return ticket;
    }

    if (!innerTicket || typeof innerTicket.candidate?.then !== 'function') {
      cancel('invalid_ticket');
      const ticket = Object.freeze({ immediate, candidate, cancel: () => cancel('cancelled') });
      ownedTickets.add(ticket);
      return ticket;
    }
    record.cancelInner = typeof innerTicket.cancel === 'function' ? () => innerTicket.cancel() : null;

    Promise.resolve(innerTicket.candidate).then(rawResult => {
      if (record.settled) return;
      const resultObj = rawResult && typeof rawResult === 'object' ? readPlain(rawResult) : null;
      if (!resultObj || resultObj.source !== 'local') {
        settle(immediate, 'deterministic_fallback');
        return;
      }
      const checked = revalidateCandidate(record, resultObj, null);
      if (!checked.ok) {
        settle(immediate, checked.reason);
        return;
      }
      if (checked.entry.lineZh === record.fallbackZh && checked.entry.intent === 'UNKNOWN') {
        settle(immediate, 'unchanged_line');
        return;
      }
      readyEntry = checked.entry;
      readyRecord = record;
      settle(checked.candidate);
      if (onNextLine && !disposed && readyEntry === checked.entry) {
        try {
          onNextLine(checked.entry);
        } catch {
          // Isolate downstream presentation callback errors.
        }
      }
    }, () => cancel('disconnect'));

    const ticket = Object.freeze({ immediate, candidate, cancel: () => cancel('cancelled') });
    ownedTickets.add(ticket);
    return ticket;
  }

  function readReady(check, consume) {
    if (disposed || !readyEntry || !readyRecord) return null;
    const candidatePayload = { source: readyEntry.source, lineZh: readyEntry.lineZh, intent: readyEntry.intent };
    const result = revalidateCandidate(readyRecord, candidatePayload, check);
    if (!result.ok) {
      if (!result.inquiryOnly) {
        const prev = readyEntry;
        readyEntry = null;
        readyRecord = null;
        notifyDrop(result.reason, { actorId: prev.actorId, sessionId: prev.sessionId });
        if (SESSION_RESET_REASONS.has(result.reason)) invalidate(result.reason);
      }
      return null;
    }
    const out = result.entry;
    if (consume) {
      readyEntry = null;
      readyRecord = null;
    }
    return out;
  }

  const dialoguePort = {
    contextFor(actorId, frame, playerId, originalNpcId) {
      const result = hasBaseContextFor ? baseDialogue.contextFor(actorId, frame, playerId, originalNpcId) : undefined;
      if (!disposed && validId(actorId)) {
        const plainCtx = result && typeof result === 'object' ? readPlain(result) : null;
        const plainFrame = frame && typeof frame === 'object' ? readPlain(frame) : null;
        const rawWorld = readOwnData(plainFrame ?? frame, 'worldId');
        const frameWorld = validId(rawWorld) ? rawWorld : null;
        const frameRev = readRevision(readOwnData(plainFrame ?? frame, 'revision'));
        pendingContext = {
          actorId,
          originalNpcId: validId(originalNpcId) ? originalNpcId : actorId,
          playerId: validId(playerId) ? playerId : null,
          frame: frame ?? null,
          revision: frameRev,
          worldId: frameWorld,
          context: plainCtx ? { ...plainCtx } : null,
          queriedBase: hasBaseContextFor,
          hasFactSource: Boolean(plainCtx && plainCtx.facts !== undefined),
          hasMemorySource: Boolean(plainCtx && plainCtx.recentMemories !== undefined),
        };
      }
      return result;
    },
    onFlavor(actorId, ticket) {
      if (ownedTickets.has(ticket)) {
        if (hasBaseOnFlavor) {
          try {
            baseDialogue.onFlavor(actorId, ticket);
          } catch {
            // Isolate wrapped flavor listener errors.
          }
        }
        return;
      }
      // Reject unowned tickets that bypassed the configured loopback suggest gate.
      if (ticket && typeof ticket.cancel === 'function') {
        try {
          ticket.cancel();
        } catch {
          // Ignore cancel error on unowned ticket.
        }
      }
      const imm = readOwnData(ticket, 'immediate');
      const fallback = readOwnString(imm, 'fallbackZh') || readOwnString(imm, 'lineZh');
      notifyDrop('unverified_ticket', { actorId: validId(actorId) ? actorId : null });
      if (hasBaseOnFlavor) {
        try {
          baseDialogue.onFlavor(actorId, makeSkipped(fallback));
        } catch {
          // Isolate wrapped flavor listener errors.
        }
      }
    },
  };
  if (typeof baseDialogue?.buildTopicChipsUiList === 'function') {
    dialoguePort.buildTopicChipsUiList = (npcRecord, playerContext) =>
      baseDialogue.buildTopicChipsUiList(npcRecord, playerContext);
  }
  Object.freeze(dialoguePort);

  const llmPort = Object.freeze({ suggest });

  function getStatus() {
    const adapterActive = backend.innerLlm !== null
      && (backend.backendKind !== 'adapter' || backend.innerLlm.isConfigured());
    return Object.freeze({
      enabled: !disposed && adapterActive,
      disposed,
      provider: backend.provider,
      disabledReason: disposed ? 'disposed' : (adapterActive ? null : (backend.disabledReason ?? 'adapter_disabled')),
      sessionId: session?.sessionId ?? null,
      actorId: session?.actorId ?? null,
      worldId: session?.worldId ?? synced.worldId ?? defaultWorldId,
      revision: session?.revision ?? null,
      epoch: session?.epoch ?? 0,
      version: session?.version ?? 0,
      pending: activeRecord !== null,
      hasReadyLine: readyEntry !== null,
      lastDropReason,
    });
  }

  function dispose() {
    if (disposed) return;
    disposed = true;
    clearPendingAndReady('disposed');
    session = null;
    if (backend.ownsAdapter && backend.innerLlm) {
      backend.innerLlm.dispose();
    }
  }

  return Object.freeze({
    dialogue: dialoguePort,
    llm: llmPort,
    beginSession,
    endSession,
    invalidate,
    sync,
    peekNextLine: check => readReady(check, false),
    takeNextLine: check => readReady(check, true),
    cancel: (reason = 'cancelled') => {
      if (!disposed) clearPendingAndReady(validId(reason) ? reason : 'cancelled');
    },
    getStatus,
    dispose,
  });
}
