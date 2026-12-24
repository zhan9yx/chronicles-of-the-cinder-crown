/**
 * @file src/dev/showcase/NeutralAssetSource.js
 * Seat 405A: Opt-in neutral GLB + meta sidecar asset source for the showcase gallery.
 *
 * Bridges 404A's neutral gallery index/detail/GLB/meta contract onto the existing
 * AssetMuseumViewer stage (GDR2 diorama, VirtualAssetList, mobile/desktop AnnotationDock,
 * worldview metadata, and action controls) while keeping the default legacy entry path
 * untouched until cutover is explicitly approved.
 *
 * Web gallery boundary: presentation_only — physics sign-off is native_only.
 */

import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

import { projectShowcaseWorldTags } from './ShowcaseWorldTags.js';

export const NEUTRAL_SOURCE_SCHEMA_VERSION = '405a.v1';
export const NEUTRAL_SOURCE_MODES = Object.freeze(['legacy', 'neutral', 'compare']);
export const WEB_GALLERY_ROLE = 'presentation_only';
export const PHYSICS_AUTHORITY = 'native_only';
export const PHYSICS_SIGN_OFF_ALLOWED_IN_WEB = false;

export class NeutralAssetError extends Error {
  constructor(code, message, detail = null) {
    super(message);
    this.name = code === 'ABORTED' ? 'AbortError' : 'NeutralAssetError';
    this.code = code;
    this.detail = detail;
  }
}

export function normalizeSourceMode(raw) {
  const val = String(raw ?? '').trim().toLowerCase();
  if (val === 'neutral' || val === 'glb') return 'neutral';
  if (val === 'compare' || val === 'dual') return 'compare';
  return 'legacy';
}

export function isRootRelativeAssetUrl(url) {
  if (typeof url !== 'string' || url.length === 0) return false;
  if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(url)) return false;
  if (url.startsWith('//') || url.startsWith('/')) return false;
  const parts = url.split('/');
  if (parts.some((p) => p === '..')) return false;
  return true;
}

export function resolveNeutralAssetUrl(relativeUrl, baseHref = './') {
  if (!isRootRelativeAssetUrl(relativeUrl)) {
    throw new NeutralAssetError(
      'INVALID_URL',
      `Neutral asset URL must be root-relative without traversal: ${relativeUrl}`,
      { relativeUrl }
    );
  }
  const cleanRel = relativeUrl.replace(/^\.\//, '');
  const base = String(baseHref || './');
  if (/^https?:\/\//i.test(base) || /^file:\/\//i.test(base)) {
    return new URL(cleanRel, base.endsWith('/') ? base : `${base}/`).href;
  }
  const cleanBase = base.endsWith('/') ? base : `${base}/`;
  return `${cleanBase}${cleanRel}`;
}

function assertNotAborted(signal, stage = 'load') {
  if (signal?.aborted) {
    throw new NeutralAssetError('ABORTED', `Neutral asset load aborted at ${stage}`, {
      stage,
      reason: signal.reason ?? null,
    });
  }
}

function isAbortLikeError(err) {
  if (!err) return false;
  if (err instanceof NeutralAssetError && err.code === 'ABORTED') return true;
  if (err.name === 'AbortError' || err.code === 'ABORT_ERR') return true;
  return false;
}

function isOfflineLikeError(err) {
  if (!err) return false;
  if (err instanceof NeutralAssetError && err.code === 'OFFLINE') return true;
  const msg = String(err.message || '').toLowerCase();
  return (
    err.code === 'ENOTFOUND' ||
    err.code === 'ECONNREFUSED' ||
    err.code === 'ETIMEDOUT' ||
    err.code === 'ERR_NETWORK' ||
    msg.includes('offline') ||
    msg.includes('network') ||
    msg.includes('failed to fetch')
  );
}

async function fetchWithSignal(url, signal, fetchImpl, responseType = 'json') {
  assertNotAborted(signal, `fetch:${responseType}`);
  const fn = fetchImpl || (typeof fetch === 'function' ? fetch : null);
  if (!fn) {
    throw new NeutralAssetError('OFFLINE', 'No fetch implementation available for neutral asset load', { url });
  }
  let resp;
  try {
    resp = await fn(url, { signal, credentials: 'same-origin' });
  } catch (err) {
    if (signal?.aborted || isAbortLikeError(err)) {
      throw new NeutralAssetError('ABORTED', `Neutral asset fetch aborted: ${url}`, { url });
    }
    if (isOfflineLikeError(err)) {
      throw new NeutralAssetError('OFFLINE', `Network offline while fetching ${url}: ${err.message}`, { url });
    }
    throw new NeutralAssetError('OFFLINE', `Failed to fetch ${url}: ${err?.message || String(err)}`, { url });
  }
  assertNotAborted(signal, `response:${responseType}`);
  if (!resp || !resp.ok) {
    const status = Number(resp?.status || 0);
    throw new NeutralAssetError(
      status === 0 ? 'OFFLINE' : 'HTTP_ERROR',
      `HTTP ${status} fetching neutral asset resource: ${url}`,
      { url, status }
    );
  }
  try {
    const data = responseType === 'arrayBuffer' ? await resp.arrayBuffer() : await resp.json();
    assertNotAborted(signal, `body:${responseType}`);
    return data;
  } catch (err) {
    if (signal?.aborted || isAbortLikeError(err)) {
      throw new NeutralAssetError('ABORTED', `Neutral asset body read aborted: ${url}`, { url });
    }
    throw new NeutralAssetError(
      responseType === 'json' ? 'META_PARSE_ERROR' : 'GLB_PARSE_ERROR',
      `Failed to decode ${responseType} from ${url}: ${err?.message || String(err)}`,
      { url }
    );
  }
}

async function parseGlbBuffer(arrayBuffer, signal, options = {}) {
  assertNotAborted(signal, 'parseGlb:start');
  if (typeof options.parseGlb === 'function') {
    const parsed = await options.parseGlb(arrayBuffer, { signal });
    assertNotAborted(signal, 'parseGlb:custom');
    return parsed;
  }
  const loader = options.loader || new GLTFLoader();
  return new Promise((resolve, reject) => {
    let settled = false;
    const onAbort = () => {
      if (settled) return;
      settled = true;
      reject(new NeutralAssetError('ABORTED', 'GLB parse aborted by signal'));
    };
    if (signal) {
      if (signal.aborted) {
        onAbort();
        return;
      }
      signal.addEventListener('abort', onAbort, { once: true });
    }
    try {
      loader.parse(
        arrayBuffer,
        options.resourcePath || '',
        (gltf) => {
          if (signal) signal.removeEventListener('abort', onAbort);
          if (settled) return;
          settled = true;
          resolve(gltf);
        },
        (err) => {
          if (signal) signal.removeEventListener('abort', onAbort);
          if (settled) return;
          settled = true;
          reject(
            new NeutralAssetError(
              'GLB_PARSE_ERROR',
              `GLTFLoader failed to parse GLB: ${err?.message || String(err)}`
            )
          );
        }
      );
    } catch (err) {
      if (signal) signal.removeEventListener('abort', onAbort);
      if (settled) return;
      settled = true;
      reject(
        new NeutralAssetError(
          'GLB_PARSE_ERROR',
          `GLTFLoader threw synchronously: ${err?.message || String(err)}`
        )
      );
    }
  });
}

function disposeObject3DTree(root) {
  if (!root || typeof root.traverse !== 'function') return;
  root.traverse((obj) => {
    if (obj.geometry && typeof obj.geometry.dispose === 'function') {
      obj.geometry.dispose();
    }
    const mats = Array.isArray(obj.material) ? obj.material : obj.material ? [obj.material] : [];
    for (const mat of mats) {
      if (!mat) continue;
      for (const key of Object.keys(mat)) {
        const val = mat[key];
        if (val && typeof val === 'object' && typeof val.dispose === 'function') {
          val.dispose();
        }
      }
      if (typeof mat.dispose === 'function') {
        mat.dispose();
      }
    }
  });
}

function normalizeBounds(metaBounds, group) {
  if (
    metaBounds &&
    Array.isArray(metaBounds.min) &&
    Array.isArray(metaBounds.max) &&
    metaBounds.min.length === 3 &&
    metaBounds.max.length === 3
  ) {
    return {
      min: [...metaBounds.min],
      max: [...metaBounds.max],
    };
  }
  const box = new THREE.Box3().setFromObject(group);
  if (box.isEmpty()) {
    return { min: [-0.5, 0, -0.5], max: [0.5, 1, 0.5] };
  }
  return {
    min: [box.min.x, box.min.y, box.min.z],
    max: [box.max.x, box.max.y, box.max.z],
  };
}

function normalizeSockets(rawSockets = []) {
  if (!Array.isArray(rawSockets)) return [];
  return rawSockets.map((sock, idx) => {
    if (typeof sock === 'string') {
      return { id: sock, name: sock, kind: 'attach', position: [0, 0, 0] };
    }
    return {
      id: String(sock?.id || sock?.socketId || sock?.name || `socket_${idx}`),
      name: String(sock?.name || sock?.id || `socket_${idx}`),
      kind: String(sock?.kind || sock?.type || sock?.role || 'attach'),
      position: Array.isArray(sock?.position) ? [...sock.position] : [0, 0, 0],
    };
  });
}

/**
 * Maps a neutral gallery entry + optional loaded handle onto the canonical
 * mobile/desktop AnnotationStore target descriptor without losing legacy ID parity.
 */
export function mapNeutralAnnotationTarget(entry, handle = null, selection = {}) {
  const assetId = String(entry?.id || handle?.id || '');
  const displayName = String(
    entry?.title || entry?.name || entry?.chineseKey || handle?.meta?.title || assetId
  );
  const parts = Array.isArray(handle?.parts)
    ? handle.parts
    : Array.isArray(entry?.parts)
      ? entry.parts
      : [];
  const sockets = Array.isArray(handle?.interactionSockets)
    ? handle.interactionSockets.map((s) => s.id)
    : Array.isArray(entry?.sockets)
      ? entry.sockets.map((s) => (typeof s === 'string' ? s : s.id))
      : [];
  const requestedPart = selection.partId ? String(selection.partId) : null;
  const requestedSocket = selection.socketId ? String(selection.socketId) : null;

  return Object.freeze({
    targetType: 'asset',
    assetId,
    legacyAssetId: String(handle?.legacyCounterpartId || entry?.legacyCounterpartId || assetId),
    displayName,
    sourceMode: selection.sourceMode ? normalizeSourceMode(selection.sourceMode) : 'neutral',
    variant: String(selection.variant || handle?.variant || entry?.variant || 'default'),
    partId: requestedPart && parts.includes(requestedPart) ? requestedPart : null,
    socketId: requestedSocket && sockets.includes(requestedSocket) ? requestedSocket : null,
    canMapToLegacy: Boolean(assetId),
    deviceProfile: selection.isMobile ? 'mobile' : 'desktop',
    webRole: WEB_GALLERY_ROLE,
  });
}

/**
 * Loads an opt-in 404A neutral gallery index JSON and adapts entries into lightweight
 * AssetMuseumViewer catalog records compatible with VirtualAssetList and filters.
 */
export async function loadNeutralIndex({
  indexUrl = 'index.zh-CN.json',
  baseHref = './',
  signal = null,
  fetchImpl = null,
} = {}) {
  assertNotAborted(signal, 'loadNeutralIndex:start');
  const resolvedIndexUrl = resolveNeutralAssetUrl(indexUrl, baseHref);
  const payload = await fetchWithSignal(resolvedIndexUrl, signal, fetchImpl, 'json');
  if (!payload || typeof payload !== 'object' || !Array.isArray(payload.entries)) {
    throw new NeutralAssetError('META_PARSE_ERROR', 'Invalid neutral gallery index payload', {
      indexUrl: resolvedIndexUrl,
    });
  }

  const items = payload.entries.map((raw) => {
    const id = String(raw.id || '');
    const name = String(raw.title || raw.chineseKey || id);
    let worldTags = null;
    if (raw.worldTags) {
      try {
        worldTags = projectShowcaseWorldTags(raw.worldTags);
      } catch (error) {
        throw new NeutralAssetError('META_PARSE_ERROR', `Invalid gallery world tags for ${id}`, {
          indexUrl: resolvedIndexUrl, cause: error,
        });
      }
    }
    const category = worldTags?.category ?? String(raw.category || 'asset');
    const variants = Array.isArray(raw.variants) && raw.variants.length > 0 ? [...raw.variants] : ['default'];
    const isProblemAsset = Boolean(raw.isProblemAsset || raw.nonStandard || raw.qualityStandard === false);
    const hasLegacyCounterpart = raw.hasLegacyCounterpart !== false;
    const domain = String(raw.domain || '');

    return {
      packId: String(raw.packId || 'neutral_baked_catalog'),
      packDisplayName: String(raw.packDisplayName || '中性烘焙目录'),
      domain,
      worldTags,
      pack: null,
      manifestRec: null,
      _sourceKind: 'neutral',
      _hydrated: true,
      neutralEntry: {
        ...raw,
        id,
        title: name,
        variants,
        baseHref,
      },
      entry: {
        id,
        name,
        nameEn: String(raw.nameEn || ''),
        category,
        craftTier: String(raw.craftTier || 'v3_mastercraft'),
        hasBakedAO: raw.hasBakedAO !== false,
        tags: Array.isArray(raw.tags) ? [...raw.tags] : [category, 'neutral_glb'],
        variants,
        isProblemAsset,
        hasLegacyCounterpart,
      },
      craftTier: String(raw.craftTier || 'v3_mastercraft'),
      hasBakedAO: raw.hasBakedAO !== false,
      hasBuildVisual: true,
      hiddenByDefault: Boolean(raw.hiddenByDefault),
      qualityStandard: !isProblemAsset,
      nonStandard: isProblemAsset,
      isProblemAsset,
      hasLegacyCounterpart,
      searchText: `${name} ${raw.chineseKey || ''} ${id} ${category} ${variants.join(' ')}`.toLowerCase(),
    };
  });

  return {
    schemaVersion: payload.schemaVersion || NEUTRAL_SOURCE_SCHEMA_VERSION,
    locale: payload.locale || 'zh-CN',
    indexUrl: resolvedIndexUrl,
    baseHref,
    totalEntries: items.length,
    eagerPackImportForbidden: Boolean(payload.eagerPackImportForbidden),
    aliasToId: payload.aliasToId || {},
    items,
  };
}

/**
 * Blueprint §3.5 405A primary contract:
 *   loadNeutral(entry, signal) -> Promise<Handle>
 *
 * Loads a neutral gallery entry's detail JSON (if provided), meta sidecar JSON,
 * and GLB binary via GLTFLoader, mounting onto a Three.js Group handle compatible
 * with AssetMuseumViewer's existing stage, GDR2 diorama, action controls, worldview
 * panel, and annotation mapper.
 *
 * Never silently redirects a missing asset or unknown variant to another item.
 */
export async function loadNeutral(entry, signal = null, options = {}) {
  assertNotAborted(signal, 'loadNeutral:entry');
  if (!entry || typeof entry !== 'object' || !entry.id) {
    throw new NeutralAssetError('INVALID_ENTRY', 'Neutral asset entry requires a non-empty id');
  }

  const baseHref = options.baseHref ?? entry.baseHref ?? './';
  const fetchImpl = options.fetchImpl || null;
  const requestedVariant = String(options.variant || entry.variant || 'default');
  if (Array.isArray(entry.variants) && entry.variants.length > 0 && !entry.variants.includes(requestedVariant)) {
    throw new NeutralAssetError(
      'UNKNOWN_VARIANT',
      `Unknown variant "${requestedVariant}" for asset "${entry.id}"`,
      { id: entry.id, variant: requestedVariant, allowedVariants: [...entry.variants] }
    );
  }

  // 1. Optional detail JSON (404A per-item on-demand detail payload)
  let detail = entry.detail || null;
  if (!detail && entry.detailUrl) {
    const detailUrl = resolveNeutralAssetUrl(entry.detailUrl, baseHref);
    detail = await fetchWithSignal(detailUrl, signal, fetchImpl, 'json');
    if (detail?.id && detail.id !== entry.id) {
      throw new NeutralAssetError(
        'INTEGRITY_MISMATCH',
        `Detail payload id "${detail.id}" does not match requested id "${entry.id}"`,
        { requestedId: entry.id, detailId: detail.id }
      );
    }
  }

  // Re-validate variant against authoritative detail if loaded
  const allowedVariants = Array.isArray(detail?.variants)
    ? detail.variants
    : Array.isArray(entry.variants)
      ? entry.variants
      : ['default'];
  if (!allowedVariants.includes(requestedVariant)) {
    throw new NeutralAssetError(
      'UNKNOWN_VARIANT',
      `Unknown variant "${requestedVariant}" for asset "${entry.id}"`,
      { id: entry.id, variant: requestedVariant, allowedVariants }
    );
  }

  // 2. Sidecar meta JSON (parts, actions, sockets, worldview, craftTier, bounds)
  let meta = entry.metaData || null;
  const rawMetaUrl = detail?.meta?.url || entry.metaUrl || null;
  if (!meta && rawMetaUrl) {
    const metaUrl = resolveNeutralAssetUrl(rawMetaUrl, baseHref);
    meta = await fetchWithSignal(metaUrl, signal, fetchImpl, 'json');
  }
  meta = meta && typeof meta === 'object' ? meta : {};

  // 3. GLB binary payload
  const rawGlbUrl = detail?.glb?.url || entry.glbUrl || null;
  if (!rawGlbUrl) {
    throw new NeutralAssetError('INVALID_ENTRY', `Neutral asset "${entry.id}" has no glbUrl`);
  }
  const glbUrl = resolveNeutralAssetUrl(rawGlbUrl, baseHref);
  const glbBuffer = await fetchWithSignal(glbUrl, signal, fetchImpl, 'arrayBuffer');

  // 4. Parse GLB via GLTFLoader (or injectable parseGlb)
  let gltf;
  try {
    gltf = await parseGlbBuffer(glbBuffer, signal, options);
  } catch (err) {
    if (signal?.aborted || isAbortLikeError(err)) {
      throw new NeutralAssetError('ABORTED', `Neutral GLB load aborted for "${entry.id}"`, { id: entry.id });
    }
    throw err;
  }

  assertNotAborted(signal, 'loadNeutral:mount');

  const root = new THREE.Group();
  root.name = `neutral_${entry.id}`;
  const sceneNode = gltf?.scene || (Array.isArray(gltf?.scenes) ? gltf.scenes[0] : null);
  if (sceneNode && typeof sceneNode === 'object') {
    root.add(sceneNode);
  }

  const parts = Array.isArray(meta.parts)
    ? [...meta.parts]
    : Array.isArray(detail?.parts)
      ? [...detail.parts]
      : Array.isArray(entry.parts)
        ? [...entry.parts]
        : [];
  const actions = Array.isArray(meta.actions)
    ? [...meta.actions]
    : Array.isArray(detail?.actions)
      ? [...detail.actions]
      : Array.isArray(entry.actions)
        ? [...entry.actions]
        : [];
  const interactionSockets = normalizeSockets(meta.sockets || detail?.sockets || entry.sockets || []);
  const worldview = meta.worldview || meta.lore || detail?.worldview || entry.worldview || null;
  const bounds = normalizeBounds(meta.bounds || entry.bounds || null, root);
  const animations = Array.isArray(gltf?.animations) ? gltf.animations : [];
  const hasAnimations = animations.length > 0;
  const mixer = hasAnimations ? new THREE.AnimationMixer(sceneNode || root) : null;
  const actionMap = new Map();
  if (mixer) {
    for (const clip of animations) {
      if (clip?.name) {
        actionMap.set(clip.name, mixer.clipAction(clip));
      }
    }
  }

  root.userData = {
    ...(root.userData || {}),
    assetId: entry.id,
    source: 'neutral',
    variant: requestedVariant,
    webRole: WEB_GALLERY_ROLE,
    physicsAuthority: PHYSICS_AUTHORITY,
    craftTier: meta.craftTier || entry.craftTier || 'v3_mastercraft',
    hasBakedAO: meta.hasBakedAO !== false,
    parts,
    actions,
    interactionSockets,
    worldview,
  };

  let activeActionName = actions[0] || (animations[0]?.name ?? 'idle');
  let lastClipTime = 0;

  const handle = {
    id: entry.id,
    source: 'neutral',
    variant: requestedVariant,
    variants: allowedVariants,
    webRole: WEB_GALLERY_ROLE,
    physicsAuthority: PHYSICS_AUTHORITY,
    physicsSignOffAllowed: PHYSICS_SIGN_OFF_ALLOWED_IN_WEB,
    object3D: root,
    root,
    group: root,
    gltf,
    detail,
    meta,
    bounds,
    craftTier: meta.craftTier || entry.craftTier || 'v3_mastercraft',
    stats: {
      hasBakedAO: meta.hasBakedAO !== false,
      triangles: Number(detail?.glb?.triangles || meta.triangles || 0),
      glbBytes: Number(detail?.glb?.bytes || glbBuffer?.byteLength || 0),
      sharedWithDesktop: Boolean(detail?.glb?.sharedWithDesktop ?? entry.sharedWithDesktop),
      derived: Boolean(detail?.glb?.derived ?? entry.derived),
      parentHash: detail?.glb?.parentHash ?? entry.parentHash ?? null,
    },
    parts,
    availableActions: actions,
    interactionSockets,
    worldview,
    isProblemAsset: Boolean(meta.isProblemAsset || entry.isProblemAsset || entry.nonStandard),
    legacyCounterpartId: String(meta.legacyCounterpartId || entry.legacyCounterpartId || entry.id),
    animations,
    mixer,
    disposed: false,
    getActiveAction() {
      return activeActionName;
    },
    dispose() {
      if (this.disposed) return;
      this.disposed = true;
      if (mixer) {
        mixer.stopAllAction();
        mixer.uncacheRoot(sceneNode || root);
      }
      disposeObject3DTree(root);
    },
  };

  // Only expose continuous animate() when the asset actually has animations or dynamic actions,
  // preserving idle render-loop stop for static neutral exhibits.
  const hasDynamicActions = hasAnimations || actions.some((a) => a && a !== 'idle');
  if (hasDynamicActions) {
    handle.animate = function animateNeutralHandle(clipTime = 0, clipName = activeActionName) {
      if (this.disposed) return;
      const targetClip = clipName || activeActionName || 'idle';
      if (mixer && actionMap.size > 0) {
        const nextAction = actionMap.get(targetClip) || actionMap.values().next().value;
        if (nextAction && targetClip !== activeActionName) {
          mixer.stopAllAction();
          nextAction.reset().play();
        } else if (nextAction && !nextAction.isRunning()) {
          nextAction.play();
        }
        const dt = Math.max(0, Number(clipTime || 0) - lastClipTime);
        lastClipTime = Number(clipTime || 0);
        mixer.update(dt > 0 ? dt : 1 / 60);
      }
      activeActionName = targetClip;
    };
  }

  return handle;
}

/**
 * Stateful manager for opt-in neutral showcase loading, request cancellation,
 * navigation history (default -> select -> back), error fallback, and advanced
 * problem-asset / legacy-compare controls.
 */
export function createNeutralAssetSource(config = {}) {
  let activeController = null;
  let mode = normalizeSourceMode(config.mode || 'legacy');
  let showProblemAssets = Boolean(config.showProblemAssets);
  let compareLegacy = Boolean(config.compareLegacy);
  let lastError = null;
  let currentEntry = null;
  const history = [];

  return {
    getMode() {
      return mode;
    },
    setMode(nextMode) {
      mode = normalizeSourceMode(nextMode);
      return mode;
    },
    getAdvancedOptions() {
      return {
        showProblemAssets,
        compareLegacy,
        mode,
      };
    },
    setAdvancedOptions(opts = {}) {
      if (opts.showProblemAssets !== undefined) showProblemAssets = Boolean(opts.showProblemAssets);
      if (opts.compareLegacy !== undefined) compareLegacy = Boolean(opts.compareLegacy);
      if (opts.mode !== undefined) mode = normalizeSourceMode(opts.mode);
      return this.getAdvancedOptions();
    },
    getLastError() {
      return lastError;
    },
    getHistory() {
      return history.map((e) => e.id);
    },
    cancelActive() {
      if (activeController) {
        activeController.abort();
        activeController = null;
      }
    },
    async load(entry, options = {}) {
      this.cancelActive();
      const controller = new AbortController();
      activeController = controller;
      const externalSignal = options.signal || null;
      const onExternalAbort = () => controller.abort();
      if (externalSignal) {
        if (externalSignal.aborted) {
          controller.abort();
        } else {
          externalSignal.addEventListener('abort', onExternalAbort, { once: true });
        }
      }
      try {
        const handle = await loadNeutral(entry, controller.signal, {
          baseHref: config.baseHref,
          fetchImpl: config.fetchImpl,
          parseGlb: config.parseGlb,
          loader: config.loader,
          ...options,
        });
        if (currentEntry && currentEntry.id !== entry.id) {
          history.push(currentEntry);
        }
        currentEntry = entry;
        lastError = null;
        return { ok: true, handle, fallbackUsed: false, error: null };
      } catch (err) {
        lastError = {
          code: err?.code || (isAbortLikeError(err) ? 'ABORTED' : 'UNKNOWN'),
          message: err?.message || String(err),
          entryId: entry?.id || null,
        };
        if (isAbortLikeError(err)) {
          return { ok: false, aborted: true, handle: null, fallbackUsed: false, error: lastError };
        }
        if (typeof options.legacyFallback === 'function') {
          const fallbackHandle = await options.legacyFallback(entry, err);
          return {
            ok: true,
            handle: fallbackHandle,
            fallbackUsed: true,
            error: lastError,
          };
        }
        return { ok: false, aborted: false, handle: null, fallbackUsed: false, error: lastError };
      } finally {
        if (externalSignal) {
          externalSignal.removeEventListener('abort', onExternalAbort);
        }
        if (activeController === controller) {
          activeController = null;
        }
      }
    },
    async goBack(options = {}) {
      if (history.length === 0) {
        return { ok: false, reason: 'empty_history', handle: null };
      }
      const prev = history.pop();
      const prevCurrent = currentEntry;
      currentEntry = null;
      const res = await this.load(prev, options);
      if (!res.ok && prevCurrent) {
        currentEntry = prevCurrent;
      }
      return res;
    },
  };
}
