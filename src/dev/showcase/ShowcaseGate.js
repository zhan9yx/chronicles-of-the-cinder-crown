/**
 * @file src/dev/showcase/ShowcaseGate.js
 * WP-00-06 Showcase gating and production non-contamination assertions.
 *
 * Architectural guarantee:
 * This module intentionally does NOT import `ShowcaseManifest.js` or any heavy
 * showcase scene data, fake peer appearance payloads, or DOM layout tables.
 * Production code can safely import `ShowcaseGate.js` for gating and integrity
 * checks without loading showcase data into the production runtime path.
 *
 * Gating invariants:
 * - `isShowcaseEnabled({ search, env, isDev })` is STRICTLY `false` in production
 *   (`isDev === false` or production env markers) even if `?devShowcase=1` or
 *   `CINDER_DEV_SHOWCASE=1` is supplied.
 * - Normal gameplay (no explicit showcase opt-in) ALWAYS evaluates to `false`,
 *   even in development builds and even if legacy `?v19preset=` or `?showcase=`
 *   parameters are present without `?devShowcase=1`.
 * - Showcase ONLY activates when in development mode AND explicitly requested via
 *   `?devShowcase=1` or `CINDER_DEV_SHOWCASE=1`.
 */

export const SHOWCASE_QUERY_PARAM = 'devShowcase';
export const SHOWCASE_ENV_VAR = 'CINDER_DEV_SHOWCASE';
export const SHOWCASE_VITE_ENV_VAR = 'VITE_CINDER_DEV_SHOWCASE';

export const SHOWCASE_PRESET_QUERY_PARAMS = Object.freeze(['v19preset', 'showcase']);

export const SHOWCASE_DEBUG_GLOBALS = Object.freeze([
  '__cinderCrownDebug',
  '__listV19ShowcasePresets',
  '__applyV19ShowcasePreset',
]);

/**
 * Hardcoded fake remote peer IDs originally injected in `src/main.js:24014-24063`
 * for preset #16 (`v19_16_multiplayer_4peer_coop_and_royal_prison`).
 */
export const SHOWCASE_FAKE_PEER_IDS = Object.freeze([
  'peer_lyra_02',
  'peer_borin_03',
  'peer_seraph_04',
]);

const SHOWCASE_FAKE_PEER_ID_SET = new Set(SHOWCASE_FAKE_PEER_IDS);

export const SHOWCASE_FAKE_PEER_ID_PREFIXES = Object.freeze([
  'showcase_peer_',
  'v19_showcase_peer_',
  'v18_showcase_peer_',
  'fake_peer_',
]);

export const SHOWCASE_ACTOR_ID_PREFIXES = Object.freeze([
  'v19_showcase_',
  'v18_showcase_',
  'showcase_',
]);

export const SHOWCASE_KNOWN_ACTOR_IDS = Object.freeze([
  'v19_showcase_master_tailor_shen',
  'v19_showcase_banquet_table',
  'showcase_hamlet_stall',
  'showcase_06_banquet',
  'showcase_11_forge',
  'showcase_14_dialogue_plaza',
  'showcase_15_grand_banquet',
  'showcase_15_combat_rest',
  'showcase_16_prison',
  'showcase_fireball_aoe',
]);

const SHOWCASE_KNOWN_ACTOR_ID_SET = new Set(SHOWCASE_KNOWN_ACTOR_IDS);

export const SHOWCASE_STAGING_GROUP_NAMES = Object.freeze([
  'V19ShowcaseStagingGroup3D',
  'V18ShowcaseStagingGroup3D',
  'V19ThreePointStudioTurntable3D',
]);

const SHOWCASE_STAGING_GROUP_NAME_SET = new Set(SHOWCASE_STAGING_GROUP_NAMES);

export const SHOWCASE_DOM_OVERRIDE_ATTRIBUTES = Object.freeze([
  'data-v19-showcase-docked',
  'data-v19-prev-style',
  'data-v19-showcase-temp-hide',
]);

function readDefaultSearch() {
  if (typeof location !== 'undefined' && typeof location.search === 'string') {
    return location.search;
  }
  return '';
}

function readDefaultEnv() {
  const merged = {};
  if (typeof process !== 'undefined' && process && process.env && typeof process.env === 'object') {
    Object.assign(merged, process.env);
  }
  if (typeof import.meta !== 'undefined' && import.meta && import.meta.env && typeof import.meta.env === 'object') {
    Object.assign(merged, import.meta.env);
  }
  return merged;
}

function toSearchParams(search) {
  if (search instanceof URLSearchParams) {
    return search;
  }
  if (typeof search !== 'string' || search.length === 0) {
    return new URLSearchParams('');
  }
  const qIndex = search.indexOf('?');
  const normalized = qIndex >= 0 ? search.slice(qIndex + 1) : search;
  return new URLSearchParams(normalized);
}

function isStrictOneFlag(value) {
  if (value === 1) return true;
  if (typeof value !== 'string') return false;
  return value.trim() === '1';
}

function isExplicitOffFlag(value) {
  if (value === 0 || value === false) return true;
  if (typeof value !== 'string') return false;
  const normalized = value.trim().toLowerCase();
  return normalized === '0' || normalized === 'false' || normalized === 'off' || normalized === 'no';
}

function hasExplicitProductionMarker(env) {
  if (!env || typeof env !== 'object') return false;
  if (env.PROD === true || env.PROD === 'true' || env.PROD === '1') return true;
  if (env.DEV === false || env.DEV === 'false' || env.DEV === '0') return true;
  const nodeEnv = typeof env.NODE_ENV === 'string' ? env.NODE_ENV.trim().toLowerCase() : '';
  const mode = typeof env.MODE === 'string' ? env.MODE.trim().toLowerCase() : '';
  return nodeEnv === 'production' || mode === 'production';
}

function hasExplicitDevMarker(env) {
  if (!env || typeof env !== 'object') return false;
  if (env.DEV === true || env.DEV === 'true' || env.DEV === '1') return true;
  const nodeEnv = typeof env.NODE_ENV === 'string' ? env.NODE_ENV.trim().toLowerCase() : '';
  const mode = typeof env.MODE === 'string' ? env.MODE.trim().toLowerCase() : '';
  return nodeEnv === 'development' || mode === 'development';
}

function resolveIsDevFlag(isDev, providedEnv, effectiveEnv) {
  if (isDev === false) return false;
  if (providedEnv && hasExplicitProductionMarker(providedEnv)) return false;
  if (isDev === true) return true;

  if (hasExplicitProductionMarker(effectiveEnv)) return false;
  if (hasExplicitDevMarker(effectiveEnv)) return true;

  if (typeof import.meta !== 'undefined' && import.meta && import.meta.env && typeof import.meta.env.DEV === 'boolean') {
    return import.meta.env.DEV;
  }

  // Fail-closed: unknown runtime context is treated as non-dev (production safe).
  return false;
}

/**
 * Determine whether dev-only showcase mode is enabled.
 *
 * Strictly `false` in production and normal gameplay.
 * Only `true` when in dev mode AND explicitly opted in via `?devShowcase=1`
 * or `CINDER_DEV_SHOWCASE=1` (with `?devShowcase=0` able to opt back out).
 *
 * @param {object} [options]
 * @param {string | URLSearchParams} [options.search]
 * @param {Record<string, unknown>} [options.env]
 * @param {boolean} [options.isDev]
 * @returns {boolean}
 */
export function isShowcaseEnabled(options = {}) {
  return resolveShowcaseGate(options).enabled;
}

/**
 * Resolve full immutable showcase gate diagnostics for runtime boot and guards.
 *
 * @param {object} [options]
 * @param {string | URLSearchParams} [options.search]
 * @param {Record<string, unknown>} [options.env]
 * @param {boolean} [options.isDev]
 */
export function resolveShowcaseGate(options = {}) {
  const safeOptions = options && typeof options === 'object' ? options : {};
  const hasExplicitEnv =
    safeOptions.env !== undefined && safeOptions.env !== null && typeof safeOptions.env === 'object';
  const providedEnv = hasExplicitEnv ? safeOptions.env : null;
  const env = hasExplicitEnv ? safeOptions.env : readDefaultEnv();
  const search = safeOptions.search !== undefined ? safeOptions.search : readDefaultSearch();
  const params = toSearchParams(search);

  const resolvedIsDev = resolveIsDevFlag(safeOptions.isDev, providedEnv, env);

  let enabled = false;
  let reason = 'disabled_by_default';
  let source = 'none';

  if (!resolvedIsDev) {
    enabled = false;
    reason = 'production_blocked';
    source = 'none';
  } else {
    const hasQuery = params.has(SHOWCASE_QUERY_PARAM);
    const rawQuery = hasQuery ? params.get(SHOWCASE_QUERY_PARAM) : null;

    if (hasQuery && isExplicitOffFlag(rawQuery)) {
      enabled = false;
      reason = 'explicit_query_disabled';
      source = 'query';
    } else if (hasQuery && isStrictOneFlag(rawQuery)) {
      enabled = true;
      reason = 'explicit_query_enabled';
      source = 'query';
    } else {
      const rawEnvFlag =
        env[SHOWCASE_ENV_VAR] !== undefined ? env[SHOWCASE_ENV_VAR] : env[SHOWCASE_VITE_ENV_VAR];
      if (isStrictOneFlag(rawEnvFlag)) {
        enabled = true;
        reason = 'explicit_env_enabled';
        source = 'env';
      }
    }
  }

  const rawRequestedPreset =
    params.get(SHOWCASE_PRESET_QUERY_PARAMS[0]) || params.get(SHOWCASE_PRESET_QUERY_PARAMS[1]) || null;
  const requestedPreset = enabled && rawRequestedPreset ? String(rawRequestedPreset).trim() || null : null;

  return Object.freeze({
    enabled,
    isDev: resolvedIsDev,
    reason,
    source,
    requestedPreset,
    allowDebugGlobals: enabled,
    allowLayoutOverrides: enabled,
    allowStagedActors: enabled,
    allowFakeRemotePeers: enabled,
    allowForcedCameraLock: enabled,
  });
}

/**
 * Guard any showcase-only action behind `resolveShowcaseGate`.
 * When disabled, `fn` is never invoked and a structured blocked result is returned.
 *
 * @template T
 * @param {ReturnType<typeof resolveShowcaseGate> | { search?: string | URLSearchParams, env?: Record<string, unknown>, isDev?: boolean }} gateOrOptions
 * @param {(gate: ReturnType<typeof resolveShowcaseGate>) => T} fn
 * @param {unknown} [fallback]
 * @returns {T | { ok: false, blocked: true, reason: string, gate: ReturnType<typeof resolveShowcaseGate> }}
 */
export function guardShowcaseExecution(gateOrOptions, fn, fallback) {
  const gate =
    gateOrOptions && typeof gateOrOptions === 'object' && typeof gateOrOptions.enabled === 'boolean'
      ? gateOrOptions
      : resolveShowcaseGate(gateOrOptions);

  if (!gate.enabled) {
    if (fallback !== undefined) {
      return typeof fallback === 'function' ? fallback(gate) : fallback;
    }
    return {
      ok: false,
      blocked: true,
      reason: 'SHOWCASE_DISABLED',
      gate,
    };
  }
  return fn(gate);
}

/**
 * Check whether a peer identifier belongs to a showcase-only fake remote peer.
 *
 * @param {unknown} peerId
 * @returns {boolean}
 */
export function isShowcasePeerId(peerId) {
  if (typeof peerId !== 'string') return false;
  const normalized = peerId.trim();
  if (!normalized) return false;
  if (SHOWCASE_FAKE_PEER_ID_SET.has(normalized)) return true;
  const lower = normalized.toLowerCase();
  return SHOWCASE_FAKE_PEER_ID_PREFIXES.some((prefix) => lower.startsWith(prefix));
}

/**
 * Check whether an actor, entity, or prop ID belongs to showcase-only staging.
 *
 * @param {unknown} actorId
 * @returns {boolean}
 */
export function isShowcaseActorId(actorId) {
  if (typeof actorId !== 'string') return false;
  const normalized = actorId.trim();
  if (!normalized) return false;
  if (SHOWCASE_KNOWN_ACTOR_ID_SET.has(normalized)) return true;
  const lower = normalized.toLowerCase();
  return SHOWCASE_ACTOR_ID_PREFIXES.some((prefix) => lower.startsWith(prefix));
}

/**
 * Check whether a Three.js scene group name is reserved for showcase staging.
 *
 * @param {unknown} name
 * @returns {boolean}
 */
export function isShowcaseStagingGroupName(name) {
  if (typeof name !== 'string') return false;
  return SHOWCASE_STAGING_GROUP_NAME_SET.has(name.trim());
}

/**
 * Error thrown by `assertProductionNoShowcase(state)` when showcase-only peers,
 * actors, cameras, staging groups, layout overrides, or globals contaminate a
 * production / normal gameplay state.
 */
export class ProductionShowcaseViolationError extends Error {
  /**
   * @param {Array<{ category: string, code: string, path: string, identifier: string, message: string }>} violations
   */
  constructor(violations) {
    const summary = violations
      .map((v) => `[${v.category}] ${v.path} (${v.identifier}): ${v.message}`)
      .join('; ');
    super(`Production state contaminated by showcase-only artifacts: ${summary}`);
    this.name = 'ProductionShowcaseViolationError';
    this.code = 'PRODUCTION_SHOWCASE_CONTAMINATION';
    this.violations = Object.freeze(violations.map((v) => Object.freeze({ ...v })));
  }
}

function isShowcasePeerRecord(entry, keyHint = '') {
  if (typeof entry === 'string') {
    return isShowcasePeerId(entry) ? entry : null;
  }
  if (!entry || typeof entry !== 'object') {
    return isShowcasePeerId(keyHint) ? keyHint : null;
  }
  const idCandidate = entry.peerId || entry.id || keyHint || '';
  if (isShowcasePeerId(idCandidate)) {
    return String(idCandidate);
  }
  if (
    entry.isShowcase === true ||
    entry.isShowcasePeer === true ||
    entry.isFakeShowcasePeer === true ||
    entry.origin === 'showcase' ||
    entry.source === 'showcase' ||
    entry.source === 'v19_showcase' ||
    entry.source === 'v18_showcase'
  ) {
    return String(idCandidate || 'tagged_showcase_peer');
  }
  return null;
}

function isShowcaseActorRecord(entry, keyHint = '') {
  if (typeof entry === 'string') {
    return isShowcaseActorId(entry) ? entry : null;
  }
  if (!entry || typeof entry !== 'object') {
    return isShowcaseActorId(keyHint) ? keyHint : null;
  }
  const idCandidate = entry.id || entry.actorId || entry.entityId || entry.buildingId || entry.name || keyHint || '';
  if (isShowcaseActorId(idCandidate) || isShowcaseStagingGroupName(entry.name)) {
    return String(idCandidate || entry.name);
  }
  if (
    entry.isShowcase === true ||
    entry.isShowcaseActor === true ||
    entry.isShowcaseOnly === true ||
    entry.origin === 'showcase' ||
    entry.source === 'showcase' ||
    entry.source === 'v19_showcase' ||
    entry.source === 'v18_showcase' ||
    entry.userData?._v19ShowcaseDisposable === true ||
    entry.userData?._v18ShowcaseDisposable === true
  ) {
    return String(idCandidate || 'tagged_showcase_actor');
  }
  return null;
}

function collectPeersFromContainer(container, basePath, violations) {
  if (!container) return;

  if (container instanceof Map) {
    for (const [key, value] of container.entries()) {
      const flaggedId = isShowcasePeerRecord(value, String(key));
      if (flaggedId) {
        violations.push({
          category: 'fake_remote_peer',
          code: 'SHOWCASE_FAKE_PEER_DETECTED',
          path: `${basePath}.${String(key)}`,
          identifier: flaggedId,
          message: `Showcase-only fake remote peer "${flaggedId}" must not exist in production state`,
        });
      }
    }
    return;
  }

  if (container instanceof Set || Array.isArray(container)) {
    let idx = 0;
    for (const item of container) {
      const flaggedId = isShowcasePeerRecord(item);
      if (flaggedId) {
        violations.push({
          category: 'fake_remote_peer',
          code: 'SHOWCASE_FAKE_PEER_DETECTED',
          path: `${basePath}[${idx}]`,
          identifier: flaggedId,
          message: `Showcase-only fake remote peer "${flaggedId}" must not exist in production state`,
        });
      }
      idx += 1;
    }
    return;
  }

  if (typeof container === 'object') {
    for (const [key, value] of Object.entries(container)) {
      const flaggedId = isShowcasePeerRecord(value, key);
      if (flaggedId) {
        violations.push({
          category: 'fake_remote_peer',
          code: 'SHOWCASE_FAKE_PEER_DETECTED',
          path: `${basePath}.${key}`,
          identifier: flaggedId,
          message: `Showcase-only fake remote peer "${flaggedId}" must not exist in production state`,
        });
      }
    }
  }
}

function collectActorsFromContainer(container, basePath, violations) {
  if (!container) return;

  if (container instanceof Map) {
    for (const [key, value] of container.entries()) {
      const flaggedId = isShowcaseActorRecord(value, String(key));
      if (flaggedId) {
        violations.push({
          category: 'showcase_actor',
          code: 'SHOWCASE_ACTOR_DETECTED',
          path: `${basePath}.${String(key)}`,
          identifier: flaggedId,
          message: `Showcase-only staged actor or prop "${flaggedId}" must not exist in production state`,
        });
      }
    }
    return;
  }

  if (container instanceof Set || Array.isArray(container)) {
    let idx = 0;
    for (const item of container) {
      const flaggedId = isShowcaseActorRecord(item);
      if (flaggedId) {
        violations.push({
          category: 'showcase_actor',
          code: 'SHOWCASE_ACTOR_DETECTED',
          path: `${basePath}[${idx}]`,
          identifier: flaggedId,
          message: `Showcase-only staged actor or prop "${flaggedId}" must not exist in production state`,
        });
      }
      idx += 1;
    }
    return;
  }

  if (typeof container === 'object') {
    for (const [key, value] of Object.entries(container)) {
      const flaggedId = isShowcaseActorRecord(value, key);
      if (flaggedId) {
        violations.push({
          category: 'showcase_actor',
          code: 'SHOWCASE_ACTOR_DETECTED',
          path: `${basePath}.${key}`,
          identifier: flaggedId,
          message: `Showcase-only staged actor or prop "${flaggedId}" must not exist in production state`,
        });
      }
    }
  }
}

function checkStagingGroup(group, pathLabel, violations) {
  if (!group || typeof group !== 'object') return;
  const childCount = Array.isArray(group.children) ? group.children.length : 0;
  const attached = Boolean(group.parent);
  if (childCount > 0 || attached) {
    const groupName = typeof group.name === 'string' && group.name ? group.name : pathLabel;
    violations.push({
      category: 'staging_group',
      code: 'SHOWCASE_STAGING_GROUP_ACTIVE',
      path: pathLabel,
      identifier: groupName,
      message: `Showcase staging group "${groupName}" is active (children=${childCount}, attached=${attached})`,
    });
  }
}

/**
 * Inspect a runtime or test state object for any showcase-only contamination:
 * fake remote peers, forced showcase camera locks, staged showcase actors/groups,
 * showcase HUD layout overrides, active showcase flags, or debug globals.
 *
 * Never mutates `state`.
 *
 * @param {Record<string, any>} state
 * @returns {Readonly<{ clean: boolean, ok: boolean, violations: ReadonlyArray<Readonly<{ category: string, code: string, path: string, identifier: string, message: string }>> }>}
 */
export function inspectProductionShowcaseContamination(state) {
  if (state === null || state === undefined || typeof state !== 'object') {
    throw new TypeError('assertProductionNoShowcase requires a non-null state object');
  }

  const violations = [];

  // 1. Active showcase state flags
  if (state.showcaseEnabled === true) {
    violations.push({
      category: 'showcase_active_flag',
      code: 'SHOWCASE_FLAG_ENABLED',
      path: 'showcaseEnabled',
      identifier: 'showcaseEnabled',
      message: 'showcaseEnabled must be false in production state',
    });
  }
  if (state.isShowcaseActive === true) {
    violations.push({
      category: 'showcase_active_flag',
      code: 'SHOWCASE_ACTIVE_TRUE',
      path: 'isShowcaseActive',
      identifier: 'isShowcaseActive',
      message: 'isShowcaseActive must be false in production state',
    });
  }
  if (typeof state.activeShowcasePreset === 'string' && state.activeShowcasePreset.trim()) {
    violations.push({
      category: 'showcase_active_flag',
      code: 'SHOWCASE_PRESET_ACTIVE',
      path: 'activeShowcasePreset',
      identifier: state.activeShowcasePreset.trim(),
      message: `Active showcase preset "${state.activeShowcasePreset.trim()}" detected in production state`,
    });
  }
  if (typeof state.activeShowcasePresetId === 'string' && state.activeShowcasePresetId.trim()) {
    violations.push({
      category: 'showcase_active_flag',
      code: 'SHOWCASE_PRESET_ACTIVE',
      path: 'activeShowcasePresetId',
      identifier: state.activeShowcasePresetId.trim(),
      message: `Active showcase preset "${state.activeShowcasePresetId.trim()}" detected in production state`,
    });
  }

  // 2. Fake remote peers across all known multiplayer/replicator containers
  collectPeersFromContainer(state.remotePeers, 'remotePeers', violations);
  collectPeersFromContainer(state.peers, 'peers', violations);
  collectPeersFromContainer(state.remotePeerReplicator?.remoteAvatars, 'remotePeerReplicator.remoteAvatars', violations);
  collectPeersFromContainer(state.multiplayer?.peers, 'multiplayer.peers', violations);
  collectPeersFromContainer(state.multiplayer?.remotePeers, 'multiplayer.remotePeers', violations);
  collectPeersFromContainer(state.coopSession?.peers, 'coopSession.peers', violations);
  collectPeersFromContainer(state.network?.peers, 'network.peers', violations);
  if (typeof state.networkRuntime?.session?.getPeers === 'function') {
    collectPeersFromContainer(state.networkRuntime.session.getPeers(), 'networkRuntime.session.getPeers()', violations);
  }

  // 3. Staged showcase cameras & tactical manual lock flags
  if (state._v19ShowcaseCameraLocked === true) {
    violations.push({
      category: 'staged_camera',
      code: 'SHOWCASE_CAMERA_LOCKED',
      path: '_v19ShowcaseCameraLocked',
      identifier: '_v19ShowcaseCameraLocked',
      message: 'Forced showcase camera lock (_v19ShowcaseCameraLocked) must not be active in production',
    });
  }
  if (state._v19ShowcaseTacticalManual === true) {
    violations.push({
      category: 'staged_camera',
      code: 'SHOWCASE_TACTICAL_MANUAL_ACTIVE',
      path: '_v19ShowcaseTacticalManual',
      identifier: '_v19ShowcaseTacticalManual',
      message: 'Forced showcase tactical override (_v19ShowcaseTacticalManual) must not be active in production',
    });
  }
  if (state.stagedCameraActive === true) {
    violations.push({
      category: 'staged_camera',
      code: 'SHOWCASE_STAGED_CAMERA_ACTIVE',
      path: 'stagedCameraActive',
      identifier: 'stagedCameraActive',
      message: 'Staged showcase camera must not be active in production',
    });
  }
  if (state.camera && typeof state.camera === 'object') {
    if (state.camera.showcaseLocked === true || state.camera.isShowcaseCamera === true) {
      violations.push({
        category: 'staged_camera',
        code: 'SHOWCASE_CAMERA_LOCKED',
        path: 'camera.showcaseLocked',
        identifier: 'camera.showcaseLocked',
        message: 'Camera is locked to a showcase preset in production state',
      });
    }
    if (typeof state.camera.forcedPresetId === 'string' && state.camera.forcedPresetId.trim()) {
      violations.push({
        category: 'staged_camera',
        code: 'SHOWCASE_CAMERA_PRESET_FORCED',
        path: 'camera.forcedPresetId',
        identifier: state.camera.forcedPresetId.trim(),
        message: `Camera forced to showcase preset "${state.camera.forcedPresetId.trim()}" in production state`,
      });
    }
  }

  // 4. Showcase actors / entities / staged props
  collectActorsFromContainer(state.actors, 'actors', violations);
  collectActorsFromContainer(state.worldEntities, 'worldEntities', violations);
  collectActorsFromContainer(state.entities, 'entities', violations);
  collectActorsFromContainer(state.npcs, 'npcs', violations);
  if (Array.isArray(state.stagedActors) && state.stagedActors.length > 0) {
    state.stagedActors.forEach((actor, idx) => {
      const id =
        typeof actor === 'string'
          ? actor
          : String(actor?.id || actor?.actorId || actor?.name || `stagedActors[${idx}]`);
      violations.push({
        category: 'showcase_actor',
        code: 'SHOWCASE_STAGED_ACTOR_PRESENT',
        path: `stagedActors[${idx}]`,
        identifier: id,
        message: `Staged showcase actor "${id}" must not exist in production state`,
      });
    });
  }

  // 5. Three.js showcase staging groups
  checkStagingGroup(state._v19ShowcaseStagingGroup, '_v19ShowcaseStagingGroup', violations);
  checkStagingGroup(state._v18ShowcaseStagingGroup, '_v18ShowcaseStagingGroup', violations);
  if (Array.isArray(state.stagingGroups)) {
    state.stagingGroups.forEach((group, idx) => {
      checkStagingGroup(group, `stagingGroups[${idx}]`, violations);
    });
  }
  if (Array.isArray(state.scene?.children)) {
    state.scene.children.forEach((child, idx) => {
      if (isShowcaseStagingGroupName(child?.name)) {
        violations.push({
          category: 'staging_group',
          code: 'SHOWCASE_STAGING_GROUP_IN_SCENE',
          path: `scene.children[${idx}]`,
          identifier: child.name,
          message: `Showcase staging group "${child.name}" is mounted in production scene`,
        });
      }
    });
  }

  // 6. Showcase HUD layout / docking overrides
  const layoutList = state.layoutOverrides ?? state.showcaseLayoutOverrides;
  if (Array.isArray(layoutList) && layoutList.length > 0) {
    layoutList.forEach((entry, idx) => {
      const id = typeof entry === 'string' ? entry : String(entry?.presetId || entry?.selector || `override_${idx}`);
      violations.push({
        category: 'layout_override',
        code: 'SHOWCASE_LAYOUT_OVERRIDE_ACTIVE',
        path: `layoutOverrides[${idx}]`,
        identifier: id,
        message: `Showcase HUD layout override "${id}" must not be active in production`,
      });
    });
  } else if (layoutList && typeof layoutList === 'object' && Object.keys(layoutList).length > 0) {
    for (const key of Object.keys(layoutList)) {
      violations.push({
        category: 'layout_override',
        code: 'SHOWCASE_LAYOUT_OVERRIDE_ACTIVE',
        path: `layoutOverrides.${key}`,
        identifier: key,
        message: `Showcase HUD layout override "${key}" must not be active in production`,
      });
    }
  }
  if (typeof state.document?.querySelectorAll === 'function') {
    const selector = SHOWCASE_DOM_OVERRIDE_ATTRIBUTES.map((attr) => `[${attr}]`).join(', ');
    const matched = state.document.querySelectorAll(selector);
    const count = matched?.length || 0;
    if (count > 0) {
      violations.push({
        category: 'layout_override',
        code: 'SHOWCASE_DOM_OVERRIDE_PRESENT',
        path: 'document',
        identifier: `${count}_docked_dom_nodes`,
        message: `Found ${count} DOM element(s) carrying showcase layout override attributes in production`,
      });
    }
  }

  // 7. Production debug globals check (only when a window/globals object is supplied)
  const globalsTarget = state.window || state.globals || state.debugGlobals;
  if (globalsTarget && typeof globalsTarget === 'object') {
    for (const globalName of SHOWCASE_DEBUG_GLOBALS) {
      if (globalsTarget[globalName] !== undefined && globalsTarget[globalName] !== null) {
        violations.push({
          category: 'debug_global',
          code: 'SHOWCASE_DEBUG_GLOBAL_EXPOSED',
          path: `window.${globalName}`,
          identifier: globalName,
          message: `Showcase debug global "${globalName}" must not be registered in production`,
        });
      }
    }
  }

  const frozenViolations = Object.freeze(violations.map((v) => Object.freeze(v)));
  const clean = frozenViolations.length === 0;

  return Object.freeze({
    clean,
    ok: clean,
    violations: frozenViolations,
  });
}

/**
 * Assert that a production / normal gameplay state contains zero showcase-only
 * fake remote peers, staged cameras, showcase actor overrides, staging groups,
 * HUD layout overrides, or debug globals.
 *
 * @param {Record<string, any>} state
 * @param {{ throwOnViolation?: boolean }} [options]
 * @returns {ReturnType<typeof inspectProductionShowcaseContamination>}
 */
export function assertProductionNoShowcase(state, options = {}) {
  const report = inspectProductionShowcaseContamination(state);
  const shouldThrow = options?.throwOnViolation !== false;
  if (!report.clean && shouldThrow) {
    throw new ProductionShowcaseViolationError(report.violations);
  }
  return report;
}
