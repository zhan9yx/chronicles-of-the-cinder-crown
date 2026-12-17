/**
 * @file src/app/PopulationVisuals.js
 * Visual lifecycle adapter for non-camp wild and domestic population actors
 * produced by `FamilyRuntime.step` (Turn 21 plan sections 5.2 and 9.1).
 *
 * Exports (1):
 * - `PopulationVisuals`: instantiated and driven by `src/app/WildernessStream.js`.
 *
 * Guarantees:
 * - Never creates combat units or calls `game._spawnUnitEntity`.
 * - Reuses existing scene entities (borrowed handles or host `mesh` nodes) by
 *   exact `actorId` without ever mutating authoritative positions, `unit`, or
 *   borrowed `mesh.position`.
 * - Never disposes borrowed entities or borrowed visual handles on release.
 * - Rejects and immediately disposes stale/late async visual builds using
 *   monotonic per-actor tokens and `(appearanceHash, selectionKey, lod)` guards.
 * - Deduplicates same-tick `(actorId, sourceId)` cues, preserves `startSimMs`
 *   across consecutive frames, freezes cues while paused, and prevents
 *   same-frame duplicate `handle.animate` invocations.
 * - Zero mutable module state, zero timers, zero parallel clocks, zero DOM or
 *   direct Three.js imports, and zero reverse imports of `src/main.js`.
 */

import { families } from '../ai/ecology/FamilyCatalog.js';
import { activityMatrix } from '../ai/ecology/families/ActivityMatrix.js';
import { motionTerrain } from '../core/creature_motion/MotionTerrain.js';

const CUE_ENTER_MS = 300;
const CUE_EXIT_MS = 300;
const CULL_DISTANCE_M = 95;
const MAX_GAPS = 512;
const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const CUE_STRING_FIELDS = Object.freeze([
  'sourceId',
  'anchorId',
  'targetId',
  'phase',
  'primitive',
  'key',
  'socialRole',
  'tellKind',
]);
const CUE_PHASES = new Set(['enter', 'hold', 'exit']);

const hasOwn = (obj, key) => obj != null && Object.prototype.hasOwnProperty.call(obj, key);
const isTrimmedString = (v, max = 256) =>
  typeof v === 'string' && v.length > 0 && v.length <= max && v.trim() === v;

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

function isPlainRecord(value) {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) return false;
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

function readOwnData(obj, key) {
  if (obj === null || typeof obj !== 'object' || DANGEROUS_KEYS.has(key)) {
    return { ok: false, found: false, value: undefined };
  }
  const desc = Object.getOwnPropertyDescriptor(obj, key);
  if (!desc) return { ok: true, found: false, value: undefined };
  if (!desc.enumerable || !hasOwn(desc, 'value')) {
    return { ok: false, found: true, value: undefined };
  }
  return { ok: true, found: true, value: desc.value };
}

function isThenable(value) {
  if (value === null || (typeof value !== 'object' && typeof value !== 'function')) return false;
  if (hasOwn(value, 'then')) {
    const desc = Object.getOwnPropertyDescriptor(value, 'then');
    return Boolean(desc && hasOwn(desc, 'value') && typeof desc.value === 'function');
  }
  try {
    return typeof value.then === 'function';
  } catch {
    return false;
  }
}

function plainPoint(p) {
  if (!p || typeof p !== 'object') return null;
  const x = p.x;
  const z = p.z;
  const y = p.y === undefined ? 0 : p.y;
  if (typeof x !== 'number' || typeof y !== 'number' || typeof z !== 'number') return null;
  if (!Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(z)) return null;
  return { x: x === 0 ? 0 : x, y: y === 0 ? 0 : y, z: z === 0 ? 0 : z };
}

function distXZ(a, b) {
  return Math.hypot(a.x - b.x, a.z - b.z);
}

function setGroupPosition(group, pos) {
  const gp = group?.position;
  if (!gp || !pos) return;
  if (typeof gp.set === 'function') {
    gp.set(pos.x, pos.y, pos.z);
  } else if (typeof gp.copy === 'function') {
    gp.copy(pos);
  } else {
    gp.x = pos.x;
    gp.y = pos.y;
    gp.z = pos.z;
  }
}

function disposeVisualSafely(visual) {
  if (!visual || typeof visual !== 'object') return;
  try {
    visual.group?.removeFromParent?.();
  } catch {
    // Isolate detached or mock group removal errors during cleanup.
  }
  try {
    if (typeof visual.dispose === 'function') visual.dispose();
  } catch {
    // Isolate disposal errors so remaining actors still release cleanly.
  }
}

function selectionKeyOf(selection) {
  if (!selection || typeof selection !== 'object') return '';
  return JSON.stringify([
    selection.roleId ?? null,
    Array.isArray(selection.tags) ? [...selection.tags].sort(compareCodePoint) : [],
    selection.form ?? null,
    selection.regional ?? null,
    selection.lookBiomeId ?? null,
    selection.specialty ?? null,
  ]);
}

function isValidAppearance(app, expectedActorId) {
  if (!app || typeof app !== 'object') return false;
  return (
    isTrimmedString(app.actorId) &&
    app.actorId === expectedActorId &&
    isTrimmedString(app.speciesId) &&
    isTrimmedString(app.appearanceHash) &&
    Array.isArray(app.equippedIds)
  );
}

function extractBorrowedHandle(entity) {
  if (!entity || typeof entity !== 'object') return null;
  const candidates = [entity.visual, entity.populationVisual, entity.campVisual, entity.rig, entity];
  for (let i = 0; i < candidates.length; i += 1) {
    const cand = candidates[i];
    if (cand && typeof cand === 'object' && typeof cand.animate === 'function') {
      return cand;
    }
  }
  return null;
}

function computeCuePhase(simMs, startSimMs, endSimMs) {
  const elapsed = Math.max(0, simMs - startSimMs);
  if (endSimMs !== null && Number.isFinite(endSimMs)) {
    const duration = Math.max(1, endSimMs - startSimMs);
    const edge = Math.min(CUE_ENTER_MS, duration * 0.2);
    const exitEdge = Math.min(CUE_EXIT_MS, duration * 0.2);
    if (elapsed < edge) return 'enter';
    if (simMs >= endSimMs - exitEdge) return 'exit';
    return 'hold';
  }
  return elapsed < CUE_ENTER_MS ? 'enter' : 'hold';
}

function normalizeCue(raw, prevCue, nowSimMs) {
  if (!isPlainRecord(raw)) return null;
  for (const key of Reflect.ownKeys(raw)) {
    if (typeof key !== 'string' || DANGEROUS_KEYS.has(key)) return null;
    const desc = Object.getOwnPropertyDescriptor(raw, key);
    if (!desc || !desc.enumerable || !hasOwn(desc, 'value')) return null;
  }
  const srcD = readOwnData(raw, 'sourceId');
  if (!srcD.ok || !srcD.found || !isTrimmedString(srcD.value, 512)) return null;
  const sourceId = srcD.value;

  const startD = readOwnData(raw, 'startSimMs');
  const endD = readOwnData(raw, 'endSimMs');
  if (!startD.ok || !endD.ok) return null;
  const rawStart =
    startD.found && typeof startD.value === 'number' && Number.isFinite(startD.value) && startD.value >= 0
      ? startD.value
      : nowSimMs;
  const startSimMs = prevCue && prevCue.sourceId === sourceId ? prevCue.startSimMs : rawStart;

  let endSimMs = null;
  if (endD.found && endD.value !== null && endD.value !== undefined) {
    if (typeof endD.value !== 'number' || !Number.isFinite(endD.value) || endD.value < 0) return null;
    endSimMs = endD.value;
  }

  const out = {
    sourceId,
    startSimMs,
    endSimMs,
    anchorId: null,
    targetId: null,
    phase: computeCuePhase(nowSimMs, startSimMs, endSimMs),
  };

  for (let i = 0; i < CUE_STRING_FIELDS.length; i += 1) {
    const field = CUE_STRING_FIELDS[i];
    if (field === 'sourceId') continue;
    const fd = readOwnData(raw, field);
    if (!fd.ok) return null;
    if (!fd.found || fd.value === null || fd.value === undefined) continue;
    if (!isTrimmedString(fd.value, 512)) return null;
    if (field === 'phase') {
      if (CUE_PHASES.has(fd.value)) out.phase = fd.value;
    } else {
      out[field] = fd.value;
    }
  }
  const pubD = readOwnData(raw, 'isPublic');
  const evD = readOwnData(raw, 'publicEvidence');
  if (pubD.ok && pubD.value === true) out.isPublic = true;
  if (evD.ok && evD.value === true) out.publicEvidence = true;
  return Object.freeze(out);
}

function lookupMatrixEntry(speciesId, activity) {
  if (!isTrimmedString(speciesId) || !isTrimmedString(activity)) return null;
  const spec = hasOwn(families.profiles, speciesId) ? families.profiles[speciesId] : null;
  const familyId = spec?.family?.id ?? (hasOwn(activityMatrix, speciesId) ? speciesId : null);
  if (!familyId || !hasOwn(activityMatrix, familyId)) return null;
  const row = activityMatrix[familyId];
  const buckets = [row.reactions, row.social, row.routines];
  for (let b = 0; b < buckets.length; b += 1) {
    const list = buckets[b];
    if (!Array.isArray(list)) continue;
    for (let i = 0; i < list.length; i += 1) {
      if (list[i]?.activity === activity) return list[i];
    }
  }
  return null;
}

function deriveMatrixCue(kind, speciesId, decision, prevCue, nowSimMs) {
  if (!decision || !isTrimmedString(decision.activity) || !isTrimmedString(speciesId)) {
    return { cue: null, baseClipOverride: null };
  }
  const item = lookupMatrixEntry(speciesId, decision.activity);
  if (!item || !item.primitive) {
    return { cue: null, baseClipOverride: null };
  }
  const anchorId = isTrimmedString(decision.anchorId, 512) ? decision.anchorId : null;
  const targetId = isTrimmedString(decision.targetId, 512) ? decision.targetId : null;
  const requiresAnchor = Boolean(item.anchor?.contact && !item.anchor?.optional);
  const primitive = requiresAnchor && !anchorId ? (item.fallback?.primitive ?? null) : item.primitive;
  if (!primitive) {
    const fallbackClip = isTrimmedString(item.fallback?.baseClip) ? item.fallback.baseClip : null;
    return { cue: null, baseClipOverride: fallbackClip };
  }
  const sourceId = `${kind}:${decision.activity}:${decision.actorId}:${anchorId ?? targetId ?? 'none'}`;
  const startSimMs = prevCue && prevCue.sourceId === sourceId ? prevCue.startSimMs : nowSimMs;
  const cue = Object.freeze({
    sourceId,
    startSimMs,
    endSimMs: null,
    anchorId,
    targetId,
    phase: computeCuePhase(nowSimMs, startSimMs, null),
    primitive,
  });
  let baseClipOverride = null;
  if (
    isTrimmedString(item.baseClip) &&
    isTrimmedString(item.legacyClip) &&
    item.legacyClip === decision.clip &&
    item.baseClip !== decision.clip
  ) {
    baseClipOverride = item.baseClip;
  }
  return { cue, baseClipOverride };
}

function pickClip(desired, fallback, handle) {
  const avail = Array.isArray(handle?.availableActions) ? handle.availableActions : null;
  if (!avail) return desired ?? fallback ?? 'idle';
  if (desired && avail.includes(desired)) return desired;
  if (fallback && avail.includes(fallback)) return fallback;
  if (avail.includes('idle')) return 'idle';
  return null;
}

function toTargetLocal(origin, yawRad, targetPos) {
  if (!origin || !targetPos) return null;
  const dx = targetPos.x - origin.x;
  const dy = targetPos.y - origin.y;
  const dz = targetPos.z - origin.z;
  const yaw = Number.isFinite(yawRad) ? yawRad : 0;
  const cos = Math.cos(-yaw);
  const sin = Math.sin(-yaw);
  return Object.freeze([
    dx * cos - dz * sin,
    dy,
    dx * sin + dz * cos,
  ]);
}

function snapshotEntry(entry) {
  return Object.freeze({
    actorId: entry.actorId,
    kind: entry.kind,
    mode: entry.mode,
    speciesId: entry.speciesId,
    appearanceHash: entry.appearanceHash,
    lod: entry.lod,
    awaiting: entry.awaiting,
    inFlight: entry.inFlight,
    hasVisual: entry.visual !== null,
    ownsVisual: entry.ownsVisual,
    visual: entry.visual,
    entity: entry.entity,
    activity: entry.decision?.activity ?? null,
    clip: entry.baseClipOverride ?? entry.decision?.clip ?? null,
    cue: entry.cue,
  });
}

export class PopulationVisuals {
  #entries = new Map();
  #gaps = new Map();
  #seenTickCues = new Set();
  #tokenSeq = 0;
  #lastStepTick = null;
  #lastSimMs = 0;
  #lastPaused = false;
  #enabled;
  #motion;
  #disposed = false;
  #buildVisual;
  #hasModels;
  #isDeferred;
  #requestModels;
  #sceneRoot;
  #resolveEntity;
  #worldEntities;
  #campEntities;
  #heightAt;
  #lodFor;
  #onGap;

  constructor({
    enabled = true,
    motion = false,
    buildVisual,
    hasModels = () => true,
    isDeferred = () => false,
    requestModels = null,
    sceneRoot = null,
    resolveEntity = null,
    worldEntities = null,
    campEntities = null,
    heightAt = null,
    lodFor = null,
    onGap = null,
  } = {}) {
    this.#enabled = Boolean(enabled);
    this.#motion = Boolean(motion);
    this.#buildVisual = typeof buildVisual === 'function' ? buildVisual : () => null;
    this.#hasModels = typeof hasModels === 'function' ? hasModels : () => true;
    this.#isDeferred = typeof isDeferred === 'function' ? isDeferred : () => false;
    this.#requestModels = typeof requestModels === 'function' ? requestModels : null;
    this.#sceneRoot = typeof sceneRoot === 'function' ? sceneRoot : null;
    this.#resolveEntity = typeof resolveEntity === 'function' ? resolveEntity : null;
    this.#worldEntities = typeof worldEntities === 'function' ? worldEntities : null;
    this.#campEntities = typeof campEntities === 'function' ? campEntities : null;
    this.#heightAt = typeof heightAt === 'function' ? heightAt : null;
    this.#lodFor = typeof lodFor === 'function' ? lodFor : null;
    this.#onGap = typeof onGap === 'function' ? onGap : null;
  }

  get enabled() { return this.#enabled && !this.#disposed; }
  get motion() { return this.#motion; }
  get disposed() { return this.#disposed; }
  get size() { return this.#entries.size; }

  get awaitingCount() {
    let count = 0;
    for (const entry of this.#entries.values()) {
      if (entry.awaiting) count += 1;
    }
    return count;
  }

  get gaps() {
    const rows = [...this.#gaps.values()].sort(
      (a, b) => compareCodePoint(a.actorId, b.actorId) || compareCodePoint(a.reason, b.reason),
    );
    return Object.freeze(rows);
  }

  has(actorId) {
    return this.#entries.has(actorId);
  }

  get(actorId) {
    const entry = this.#entries.get(actorId);
    return entry ? snapshotEntry(entry) : null;
  }

  keys() {
    return [...this.#entries.keys()].sort(compareCodePoint);
  }

  setEnabled(enabled, motion = this.#motion) {
    if (this.#disposed) return;
    const nextEnabled = Boolean(enabled);
    this.#motion = Boolean(motion);
    if (this.#enabled && !nextEnabled) this.clear();
    this.#enabled = nextEnabled;
  }

  onModelsReady() {
    if (this.#disposed || !this.#enabled) return;
    for (const entry of this.#entries.values()) {
      if (entry.mode === 'borrowed') continue;
      if (entry.failedKey !== null) {
        entry.failedKey = null;
        if (!entry.visual && entry.appearance && !entry.inFlight) entry.awaiting = true;
      }
    }
  }

  retry(actorId) {
    const entry = this.#entries.get(actorId);
    if (!entry || this.#disposed || !this.#enabled || entry.mode === 'borrowed') return false;
    entry.failedKey = null;
    if (!entry.visual && entry.appearance && !entry.inFlight) {
      entry.awaiting = true;
      return true;
    }
    return false;
  }

  #recordGap(actorId, kind, reason, detail = '') {
    const key = `${actorId}\0${reason}`;
    if (this.#gaps.has(key)) return;
    if (this.#gaps.size >= MAX_GAPS) {
      this.#gaps.delete(this.#gaps.keys().next().value);
    }
    const row = Object.freeze({
      actorId,
      kind,
      reason,
      detail: typeof detail === 'string' ? detail : '',
    });
    this.#gaps.set(key, row);
    if (this.#onGap) {
      try {
        this.#onGap(actorId, reason, row.detail);
      } catch {
        // Isolate gap listener errors from visual lifecycle.
      }
    }
  }

  #clearGapsFor(actorId) {
    const prefix = `${actorId}\0`;
    for (const key of [...this.#gaps.keys()]) {
      if (key.startsWith(prefix)) this.#gaps.delete(key);
    }
  }

  #findEntity(actorId, kind) {
    if (this.#resolveEntity) {
      try {
        const resolved = this.#resolveEntity(actorId, kind);
        if (resolved && typeof resolved === 'object' && resolved.removed !== true) return resolved;
      } catch {
        // Isolate host resolver errors and fail closed to worldEntities lookup.
      }
    }
    const list = this.#worldEntities?.();
    if (Array.isArray(list)) {
      for (let i = 0; i < list.length; i += 1) {
        const ent = list[i];
        if (ent && ent.id === actorId && ent.removed !== true) return ent;
      }
    }
    return null;
  }

  #resolveLod(viewerPos, pos, appearance) {
    if (this.#lodFor && appearance) {
      try {
        const dist = viewerPos && pos ? distXZ(viewerPos, pos) : 0;
        const raw = this.#lodFor(dist, appearance);
        if (raw === 0 || raw === 1) return raw;
      } catch {
        // Fall back to default LOD 1.
      }
    }
    return 1;
  }

  #updateCue(entry, decision, speciesId, nowSimMs) {
    entry.decision = decision
      ? {
        actorId: entry.actorId,
        kind: isTrimmedString(decision.kind) ? decision.kind : null,
        activity: isTrimmedString(decision.activity) ? decision.activity : null,
        clip: isTrimmedString(decision.clip) ? decision.clip : null,
        anchorId: isTrimmedString(decision.anchorId, 512) ? decision.anchorId : null,
        targetId: isTrimmedString(decision.targetId, 512) ? decision.targetId : null,
        fallbackReason: isTrimmedString(decision.fallbackReason) ? decision.fallbackReason : null,
      }
      : null;

    if (!decision) {
      entry.cue = null;
      entry.baseClipOverride = null;
      return;
    }

    if (decision.cue !== undefined && decision.cue !== null) {
      const normalized = normalizeCue(decision.cue, entry.cue, nowSimMs);
      if (!normalized) return;
      const dedupeKey = `${entry.actorId}\0${normalized.sourceId}`;
      if (this.#seenTickCues.has(dedupeKey)) return;
      this.#seenTickCues.add(dedupeKey);
      if (normalized.endSimMs !== null && nowSimMs >= normalized.endSimMs) {
        entry.cue = null;
      } else {
        entry.cue = normalized;
      }
      entry.baseClipOverride = null;
      return;
    }

    if (this.#motion) {
      const { cue, baseClipOverride } = deriveMatrixCue(
        entry.kind,
        speciesId,
        decision,
        entry.cue,
        nowSimMs,
      );
      if (cue) {
        const dedupeKey = `${entry.actorId}\0${cue.sourceId}`;
        if (!this.#seenTickCues.has(dedupeKey)) {
          this.#seenTickCues.add(dedupeKey);
          entry.cue = cue;
        }
      } else {
        entry.cue = null;
      }
      entry.baseClipOverride = baseClipOverride;
    } else {
      entry.cue = null;
      entry.baseClipOverride = null;
    }
  }

  #releaseOwnedVisual(entry) {
    if (!entry.ownsVisual || !entry.visual) return;
    const prev = entry.visual;
    disposeVisualSafely(prev);
    if (entry.attachedToEntity && entry.entity && entry.entity.populationVisual === prev) {
      entry.entity.populationVisual = null;
    }
    entry.visual = null;
    entry.ownsVisual = false;
    entry.motionTerrain = null;
    entry.attachedParent = null;
    entry.attachedToEntity = false;
  }

  #attachBuiltVisual(entry, visual) {
    this.#releaseOwnedVisual(entry);
    if (entry.entity && entry.entity.removed !== true) {
      if (entry.entity.mesh && typeof entry.entity.mesh.add === 'function' && visual.group) {
        entry.entity.mesh.add(visual.group);
        entry.attachedParent = entry.entity.mesh;
      }
      entry.entity.populationVisual = visual;
      entry.attachedToEntity = true;
      entry.mode = 'attached';
    } else {
      const root = this.#sceneRoot?.() ?? null;
      if (root && typeof root.add === 'function' && visual.group) {
        root.add(visual.group);
        entry.attachedParent = root;
      }
      if (visual.group && entry.pos) {
        setGroupPosition(visual.group, entry.pos);
      }
      entry.mode = 'owned';
    }
    entry.visual = visual;
    entry.ownsVisual = true;
    entry.awaiting = false;
    entry.failedKey = null;
    entry.lastAnimateKey = null;
    this.#clearGapsFor(entry.actorId);
    if (visual.motionFit && visual.group && this.#heightAt) {
      entry.motionTerrain = motionTerrain(visual.group, this.#heightAt);
    }
  }

  #startBuild(entry) {
    if (!entry.appearance) return false;
    const app = entry.appearance;
    const appHash = app.appearanceHash;
    const sel = entry.selection;
    const selKey = entry.selectionKey;
    const lod = entry.lod;
    const buildKey = JSON.stringify([appHash, selKey, lod]);
    if (entry.failedKey === buildKey) return false;

    const token = ++this.#tokenSeq;
    entry.token = token;
    let result;
    try {
      result = sel !== null ? this.#buildVisual(app, lod, sel) : this.#buildVisual(app, lod);
    } catch (error) {
      entry.failedKey = buildKey;
      this.#recordGap(entry.actorId, entry.kind, 'visual_build_failed', error?.message);
      return true;
    }
    if (result === null || result === undefined) {
      entry.failedKey = buildKey;
      this.#recordGap(entry.actorId, entry.kind, 'visual_unavailable', 'population.visual returned null');
      return true;
    }
    if (isThenable(result)) {
      entry.inFlight = true;
      result.then(
        visual => {
          const live = this.#entries.get(entry.actorId);
          if (
            this.#disposed ||
            live !== entry ||
            entry.token !== token ||
            entry.mode === 'borrowed' ||
            entry.appearanceHash !== appHash ||
            entry.selectionKey !== selKey ||
            entry.lod !== lod ||
            entry.entity?.removed === true
          ) {
            disposeVisualSafely(visual);
            return;
          }
          entry.inFlight = false;
          if (!visual) {
            entry.failedKey = buildKey;
            this.#recordGap(entry.actorId, entry.kind, 'visual_unavailable', 'async visual returned null');
            return;
          }
          this.#attachBuiltVisual(entry, visual);
        },
        error => {
          const live = this.#entries.get(entry.actorId);
          if (this.#disposed || live !== entry || entry.token !== token) return;
          entry.inFlight = false;
          entry.failedKey = buildKey;
          this.#recordGap(entry.actorId, entry.kind, 'visual_build_failed', error?.message);
        },
      );
      return true;
    }
    this.#attachBuiltVisual(entry, result);
    return true;
  }

  #upsert({ actorId, kind, pos, appearance, decision, speciesId, existingEntity, viewerPos, nowSimMs, selection }) {
    let entry = this.#entries.get(actorId);
    if (!entry) {
      entry = {
        actorId,
        kind,
        mode: 'pending',
        entity: null,
        visual: null,
        ownsVisual: false,
        motionTerrain: null,
        appearance: null,
        appearanceHash: null,
        selection: null,
        selectionKey: '',
        lod: 1,
        pos: null,
        speciesId: null,
        decision: null,
        cue: null,
        hadCue: false,
        baseClipOverride: null,
        token: 0,
        inFlight: false,
        awaiting: false,
        failedKey: null,
        lastAnimateKey: null,
        attachedParent: null,
        attachedToEntity: false,
      };
      this.#entries.set(actorId, entry);
    }

    entry.kind = kind;
    entry.speciesId = speciesId;
    entry.pos = pos ? { x: pos.x, y: pos.y, z: pos.z } : null;

    // Preserve borrowed handle ownership when an existing host entity already renders this actor.
    const borrowed = existingEntity && existingEntity !== entry.entity
      ? extractBorrowedHandle(existingEntity)
      : (entry.mode === 'borrowed' ? entry.visual : null);
    const sameEntity = existingEntity && existingEntity === entry.entity;
    const externalBorrowed = sameEntity && entry.mode !== 'attached'
      ? extractBorrowedHandle(existingEntity)
      : borrowed;

    if (externalBorrowed && !(entry.ownsVisual && externalBorrowed === entry.visual)) {
      if (entry.ownsVisual) this.#releaseOwnedVisual(entry);
      if (entry.inFlight) {
        entry.token = ++this.#tokenSeq;
        entry.inFlight = false;
      }
      entry.entity = existingEntity;
      entry.visual = externalBorrowed;
      entry.ownsVisual = false;
      entry.mode = 'borrowed';
      entry.awaiting = false;
      entry.failedKey = null;
      entry.appearance = appearance;
      entry.appearanceHash = appearance?.appearanceHash ?? null;
      this.#clearGapsFor(actorId);
      this.#updateCue(entry, decision, speciesId, nowSimMs);
      return;
    }

    // If a previously borrowed entity disappeared or changed, detach cleanly without disposing it.
    if (entry.mode === 'borrowed' && (!existingEntity || existingEntity.removed === true || existingEntity !== entry.entity)) {
      entry.entity = null;
      entry.visual = null;
      entry.mode = 'pending';
    } else if (entry.mode === 'attached' && entry.entity && (!existingEntity || existingEntity !== entry.entity)) {
      this.#releaseOwnedVisual(entry);
      entry.entity = existingEntity;
      entry.mode = 'pending';
    } else if (existingEntity && !entry.entity) {
      entry.entity = existingEntity;
    }

    const nextHash = appearance?.appearanceHash ?? null;
    const nextSel = selection ?? null;
    const nextSelKey = selectionKeyOf(nextSel);
    const nextLod = this.#resolveLod(viewerPos, pos, appearance);
    const changed =
      entry.appearanceHash !== nextHash ||
      entry.selectionKey !== nextSelKey ||
      entry.lod !== nextLod;

    if (changed) {
      if (entry.inFlight) {
        entry.token = ++this.#tokenSeq;
        entry.inFlight = false;
      }
      if (entry.ownsVisual) {
        this.#releaseOwnedVisual(entry);
        entry.mode = 'pending';
      }
      entry.appearance = appearance;
      entry.appearanceHash = nextHash;
      entry.selection = nextSel;
      entry.selectionKey = nextSelKey;
      entry.lod = nextLod;
      entry.failedKey = null;
      entry.lastAnimateKey = null;
    } else {
      entry.appearance = appearance;
    }

    if (entry.mode === 'owned' && entry.visual?.group && entry.pos) {
      setGroupPosition(entry.visual.group, entry.pos);
    }

    this.#updateCue(entry, decision, speciesId, nowSimMs);

    if (!entry.visual && !entry.inFlight && entry.appearance) {
      const buildKey = JSON.stringify([nextHash, nextSelKey, nextLod]);
      if (entry.failedKey !== buildKey) {
        const modelsReady = this.#hasModels();
        if (!modelsReady) {
          entry.awaiting = true;
          this.#requestModels?.(actorId);
        } else if (this.#isDeferred()) {
          entry.awaiting = true;
        } else {
          const dist = viewerPos && entry.pos ? distXZ(viewerPos, entry.pos) : 0;
          if (dist < CULL_DISTANCE_M) {
            this.#startBuild(entry);
          } else {
            entry.awaiting = true;
          }
        }
      }
    }
  }

  sync(frame, stepResult, context = {}) {
    if (this.#disposed || !this.#enabled) return;
    if (frame?.authority === 'guest') {
      this.clear();
      return;
    }
    if (frame?.paused === true) {
      this.#lastPaused = true;
      return;
    }
    this.#lastPaused = false;
    if (frame && frame.dtMs !== undefined && !(frame.dtMs > 0)) return;

    const tick = Number.isSafeInteger(frame?.tick) ? frame.tick : null;
    const sameTick = tick !== null && this.#lastStepTick !== null && tick === this.#lastStepTick;
    if (tick !== null) {
      if (this.#lastStepTick !== null && tick < this.#lastStepTick) return;
      if (tick > (this.#lastStepTick ?? -1)) {
        this.#lastStepTick = tick;
        this.#seenTickCues.clear();
      }
    } else {
      this.#seenTickCues.clear();
    }

    const nowSimMs =
      Number.isFinite(frame?.simMs) && frame.simMs >= 0 ? frame.simMs : this.#lastSimMs;
    this.#lastSimMs = nowSimMs;

    const wild = stepResult?.wild ?? {};
    const domestic = stepResult?.domestic ?? {};
    const wildAppearances = new Map();
    if (Array.isArray(wild.appearances)) {
      for (let i = 0; i < wild.appearances.length; i += 1) {
        const app = wild.appearances[i];
        if (isTrimmedString(app?.actorId) && isValidAppearance(app, app.actorId) && !wildAppearances.has(app.actorId)) {
          wildAppearances.set(app.actorId, app);
        }
      }
    }
    const wildDecisions = new Map();
    if (Array.isArray(wild.decisions)) {
      for (let i = 0; i < wild.decisions.length; i += 1) {
        const dec = wild.decisions[i];
        if (isTrimmedString(dec?.actorId) && !wildDecisions.has(dec.actorId)) {
          wildDecisions.set(dec.actorId, dec);
        }
      }
    }

    const domesticActors = new Map();
    if (Array.isArray(context.domesticActors)) {
      for (let i = 0; i < context.domesticActors.length; i += 1) {
        const actor = context.domesticActors[i];
        if (isTrimmedString(actor?.actorId) && !domesticActors.has(actor.actorId)) {
          domesticActors.set(actor.actorId, actor);
        }
      }
    }
    const domesticAppearances = new Map();
    if (Array.isArray(domestic.appearances)) {
      for (let i = 0; i < domestic.appearances.length; i += 1) {
        const app = domestic.appearances[i];
        if (isTrimmedString(app?.actorId) && isValidAppearance(app, app.actorId) && !domesticAppearances.has(app.actorId)) {
          domesticAppearances.set(app.actorId, app);
        }
      }
    }
    const domesticDecisions = new Map();
    if (Array.isArray(domestic.decisions)) {
      for (let i = 0; i < domestic.decisions.length; i += 1) {
        const dec = domestic.decisions[i];
        if (isTrimmedString(dec?.actorId) && !domesticDecisions.has(dec.actorId)) {
          domesticDecisions.set(dec.actorId, dec);
        }
      }
    }

    const campMap = this.#campEntities?.() ?? null;
    const wildPosition = typeof context.wildPosition === 'function' ? context.wildPosition : () => null;
    const viewerPos = plainPoint(context.viewerPos);
    const selectionFor = typeof context.selectionFor === 'function' ? context.selectionFor : null;

    const activeIds = new Set();

    const wildIds = [...new Set([...wildAppearances.keys(), ...wildDecisions.keys()])].sort(compareCodePoint);
    for (let i = 0; i < wildIds.length; i += 1) {
      const actorId = wildIds[i];
      if (campMap?.has(actorId)) continue;
      const app = wildAppearances.get(actorId) ?? null;
      const dec = wildDecisions.get(actorId) ?? null;
      const pos = plainPoint(wildPosition(actorId));
      const existingEntity = this.#findEntity(actorId, 'wild');
      if (!pos && !existingEntity) {
        this.#recordGap(actorId, 'wild', 'missing_position', 'wild actor lacks authoritative position');
        continue;
      }
      if (!app && !extractBorrowedHandle(existingEntity)) {
        this.#recordGap(actorId, 'wild', 'missing_appearance', 'wild actor lacks appearance');
        continue;
      }
      const speciesId = app?.speciesId ?? existingEntity?.unit?.monsterSpeciesId ?? null;
      const selection = selectionFor ? selectionFor(actorId) : null;
      activeIds.add(actorId);
      this.#upsert({
        actorId,
        kind: 'wild',
        pos: pos ?? plainPoint(existingEntity?.unit?.position ?? existingEntity?.position ?? existingEntity?.mesh?.position),
        appearance: app,
        decision: dec,
        speciesId,
        existingEntity,
        viewerPos,
        nowSimMs,
        selection,
      });
    }

    const domesticIds = [
      ...new Set([...domesticActors.keys(), ...domesticDecisions.keys(), ...domesticAppearances.keys()]),
    ].sort(compareCodePoint);
    for (let i = 0; i < domesticIds.length; i += 1) {
      const actorId = domesticIds[i];
      if (campMap?.has(actorId) || activeIds.has(actorId)) continue;
      const dActor = domesticActors.get(actorId) ?? null;
      if (dActor?.alive === false) continue;
      const dec = domesticDecisions.get(actorId) ?? null;
      const rawApp = domesticAppearances.get(actorId) ?? dActor?.appearance ?? null;
      const app = rawApp && isValidAppearance(rawApp, actorId) ? rawApp : null;
      const speciesId = app?.speciesId ?? (isTrimmedString(dActor?.speciesId) ? dActor.speciesId : null);
      // Skip non-domestic actors (e.g. players) unless a domestic decision/species matches.
      if (!dec && !hasOwn(families.domestic, speciesId ?? '')) continue;
      const pos = plainPoint(dActor?.pos);
      const existingEntity = this.#findEntity(actorId, 'domestic');
      if (!pos && !existingEntity) {
        this.#recordGap(actorId, 'domestic', 'missing_position', 'domestic actor lacks authoritative position');
        continue;
      }
      if (!app && !extractBorrowedHandle(existingEntity)) {
        this.#recordGap(actorId, 'domestic', 'missing_appearance', 'domestic actor lacks appearance or borrowed handle');
        continue;
      }
      const selection = selectionFor ? selectionFor(actorId) : null;
      activeIds.add(actorId);
      this.#upsert({
        actorId,
        kind: 'domestic',
        pos: pos ?? plainPoint(existingEntity?.unit?.position ?? existingEntity?.position ?? existingEntity?.mesh?.position),
        appearance: app,
        decision: dec,
        speciesId,
        existingEntity,
        viewerPos,
        nowSimMs,
        selection,
      });
    }

    // Do not prune on duplicate same-tick sync because WildPopulation returns empty when tick <= lastTick.
    if (!sameTick) {
      for (const actorId of [...this.#entries.keys()]) {
        if (!activeIds.has(actorId)) this.remove(actorId);
      }
    }
  }

  pruneActors(isLive) {
    if (this.#disposed || typeof isLive !== 'function') return 0;
    let removed = 0;
    for (const [actorId, entry] of [...this.#entries.entries()]) {
      if (!isLive(actorId, entry.kind)) {
        if (this.remove(actorId)) removed += 1;
      }
    }
    return removed;
  }

  animate(dt, time, opts = {}) {
    if (this.#disposed || !this.#enabled || !this.#entries.size) {
      return { built: 0, updated: 0 };
    }
    const paused = Boolean(opts.paused === true || this.#lastPaused);
    const nowSimMs = Number.isFinite(opts.nowSimMs) ? opts.nowSimMs : this.#lastSimMs;
    const viewerPos = plainPoint(opts.viewerPos);
    const modelsReady = this.#hasModels();
    let canBuild = opts.canBuild !== false && modelsReady;
    const tick = Number.isSafeInteger(opts.tick) ? opts.tick : this.#lastStepTick;
    const safeTime = Number.isFinite(time) ? time : 0;
    const animateKey = JSON.stringify([tick, nowSimMs, safeTime]);
    const skipActorIds = opts.skipActorIds instanceof Set ? opts.skipActorIds : null;
    const resolveTargetPos = typeof opts.resolveTargetPos === 'function' ? opts.resolveTargetPos : null;
    const updatedHandles = new Set();
    let built = 0;
    let updated = 0;

    const orderedIds = [...this.#entries.keys()].sort(compareCodePoint);
    for (let i = 0; i < orderedIds.length; i += 1) {
      const actorId = orderedIds[i];
      const entry = this.#entries.get(actorId);
      if (!entry) continue;
      if (skipActorIds?.has(actorId)) continue;
      if ((entry.mode === 'borrowed' || entry.mode === 'attached') && entry.entity?.removed === true) {
        this.remove(actorId);
        continue;
      }
      const dist = viewerPos && entry.pos ? distXZ(viewerPos, entry.pos) : 0;
      if (canBuild && entry.awaiting && !entry.inFlight && entry.appearance && dist < CULL_DISTANCE_M) {
        entry.awaiting = false;
        if (this.#startBuild(entry)) {
          canBuild = false;
          built += 1;
        }
      }
      if (entry.mode === 'owned' && entry.visual?.group && entry.pos) {
        setGroupPosition(entry.visual.group, entry.pos);
      }
      if (dist >= CULL_DISTANCE_M) continue;
      const handle = entry.visual;
      if (!handle || typeof handle.animate !== 'function') continue;
      if (entry.lastAnimateKey === animateKey || updatedHandles.has(handle)) continue;

      const desired = entry.baseClipOverride ?? entry.decision?.clip ?? 'idle';
      const chosenClip = pickClip(desired, entry.decision?.clip ?? 'idle', handle);
      if (chosenClip === null) continue;

      const params = {
        activity: entry.decision?.activity,
        ...(entry.decision?.fallbackReason ? { fallbackReason: entry.decision.fallbackReason } : {}),
      };
      if (this.#motion || entry.cue) {
        if (entry.cue && !paused && entry.cue.endSimMs !== null && nowSimMs >= entry.cue.endSimMs) {
          entry.cue = null;
        }
        if (entry.cue) {
          params.cue = entry.cue;
          params.nowSimMs = nowSimMs;
          if (paused) params.paused = true;
          entry.hadCue = true;
          if (resolveTargetPos && entry.cue.targetId && entry.pos) {
            const targetPos = plainPoint(resolveTargetPos(entry.cue.targetId));
            const yaw = entry.entity?.mesh?.rotation?.y ?? entry.visual?.group?.rotation?.y ?? 0;
            const local = toTargetLocal(entry.pos, yaw, targetPos);
            if (local) params.targetLocal = local;
          }
        } else if (entry.hadCue) {
          params.clearOverlays = true;
          params.nowSimMs = nowSimMs;
          entry.hadCue = false;
        }
      }
      if (entry.motionTerrain) {
        entry.motionTerrain(params);
        params.distance = dist;
      } else if (viewerPos && entry.pos) {
        params.distance = dist;
      }

      try {
        handle.animate(safeTime, chosenClip, params);
        entry.lastAnimateKey = animateKey;
        updatedHandles.add(handle);
        updated += 1;
      } catch (error) {
        this.#recordGap(actorId, entry.kind, 'visual_animate_failed', error?.message);
      }
    }
    return { built, updated };
  }

  remove(actorId) {
    const entry = this.#entries.get(actorId);
    if (!entry) return false;
    entry.token = ++this.#tokenSeq;
    entry.inFlight = false;
    entry.awaiting = false;
    this.#releaseOwnedVisual(entry);
    entry.visual = null;
    entry.entity = null;
    entry.motionTerrain = null;
    entry.attachedParent = null;
    entry.attachedToEntity = false;
    entry.cue = null;
    entry.decision = null;
    this.#entries.delete(actorId);
    return true;
  }

  clear() {
    for (const actorId of [...this.#entries.keys()]) {
      this.remove(actorId);
    }
    this.#seenTickCues.clear();
    this.#lastStepTick = null;
    this.#lastPaused = false;
    this.#gaps.clear();
  }

  dispose() {
    if (this.#disposed) return;
    this.#disposed = true;
    this.clear();
  }
}
