/**
 * @file src/assets/IconLoadPolicy.js
 * WP-01-07 Phase-aware dual-track icon & atlas demand-loading policy controller.
 *
 * Enforces V19 Performance & Assets contracts (src/contracts/Assets.d.ts,
 * src/contracts/Performance.d.ts, src/contracts/Lifecycle.d.ts):
 * 1. Boot & Title Zero-Rasterization Hard Gate (bootIconRasterizationsAllowed === 0):
 *    - During BOOT_PRELOAD and TITLE_SCREEN, only Track 1 lightweight SVG navigation
 *      glyphs are permitted.
 *    - Any bulk prewarmVoxelIconCache() call or Track 2 voxel icon rasterization attempt
 *      during boot/title is strictly intercepted with zero rasterizations executed.
 * 2. Viewport-First & Bounded Prefetch for Dense Item Panels (616 items / 140 garments):
 *    - schedulePanelIcons({ panelId, visibleIds, offscreenIds, maxPrefetch = 16, resolver })
 *      enqueues visible viewport icons at 'high' priority and at most maxPrefetch
 *      adjacent offscreen icons at 'idle' priority, leaving far-offscreen items untouched.
 *    - Scroll updates dynamically promote newly visible items ('idle' -> 'high') and
 *      demote or cancel items scrolled away from the viewport.
 *    - onPanelClosed(panelId) immediately cancels all pending tasks owned by that panel.
 */

import { LazyAssetQueue } from './LazyAssetQueue.js';

export const BOOT_ICON_RASTERIZATIONS_ALLOWED = 0;
export const DEFAULT_MAX_PREFETCH = 16;

export const ZERO_RASTER_LIFECYCLE_STATES = Object.freeze([
  'BOOT_PRELOAD',
  'TITLE_SCREEN',
]);

export const CANONICAL_LIFECYCLE_STATES = Object.freeze([
  'BOOT_PRELOAD',
  'TITLE_SCREEN',
  'LOAD_VALIDATION',
  'NEW_CAMPAIGN_SETUP',
  'CHARACTER_CREATION',
  'CAMPAIGN_CONFIRMATION',
  'CREATE_SAVE_TRANSACTION',
  'WORLD_LOADING',
  'INTRO_TUTORIAL',
  'IN_GAME',
  'PAUSE_MENU',
  'SAVE_BROWSER',
  'SETTINGS',
  'SESSION_TEARDOWN',
  'EXIT',
]);

const LIFECYCLE_STATE_ALIASES = Object.freeze({
  BOOT: 'BOOT_PRELOAD',
  TITLE: 'TITLE_SCREEN',
  CREATOR: 'CHARACTER_CREATION',
  PLAYING: 'IN_GAME',
});

export const DEFAULT_TITLE_NAVIGATION_GLYPHS = Object.freeze([
  'nav_new_game',
  'nav_continue',
  'nav_load_save',
  'nav_settings',
  'nav_credits',
  'nav_quit',
  'nav_multiplayer',
  'nav_back',
  'nav_confirm',
  'nav_cancel',
  'nav_close',
  'glyph_crown_crest',
  'glyph_audio',
  'glyph_display',
  'glyph_controls',
  'glyph_accessibility',
]);

export const TRANSPARENT_GLYPH_PLACEHOLDER_SVG =
  "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D'http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg'%20viewBox%3D'0%200%2024%2024'%20width%3D'24'%20height%3D'24'%3E%3C%2Fsvg%3E";

export const BOOT_RASTERIZATION_FORBIDDEN_CODE = 'BOOT_ICON_RASTERIZATION_FORBIDDEN';
export const BULK_PREWARM_FORBIDDEN_CODE = 'BULK_ICON_PREWARM_FORBIDDEN';

export class IconPolicyViolationError extends Error {
  /**
   * @param {string} code
   * @param {string} message
   * @param {object} [details]
   */
  constructor(code, message, details = {}) {
    super(message);
    this.name = 'IconPolicyViolationError';
    this.code = code;
    this.phase = details.phase ?? null;
    this.targetId = details.targetId ?? null;
  }
}

function normalizeLifecycleState(rawState) {
  if (typeof rawState !== 'string' || rawState.trim().length === 0) {
    throw new TypeError(`Lifecycle state must be a non-empty string, received ${JSON.stringify(rawState)}`);
  }
  const trimmed = rawState.trim();
  if (Object.prototype.hasOwnProperty.call(LIFECYCLE_STATE_ALIASES, trimmed)) {
    return LIFECYCLE_STATE_ALIASES[trimmed];
  }
  return trimmed;
}

function normalizeUniqueIds(list, excludeSet = null) {
  if (!list) return [];
  const out = [];
  const seen = new Set();
  for (const raw of list) {
    if (typeof raw !== 'string') continue;
    const id = raw.trim();
    if (id.length === 0 || seen.has(id)) continue;
    if (excludeSet && excludeSet.has(id)) continue;
    seen.add(id);
    out.push(id);
  }
  return out;
}

export class IconLoadPolicy {
  /**
   * @param {object} [options]
   * @param {LazyAssetQueue} [options.queue]
   * @param {object} [options.queueOptions]
   * @param {string} [options.initialLifecycleState='BOOT_PRELOAD']
   * @param {{ currentState?: string, onStateChange?: (cb: (next: string, prev: string | null) => void) => () => void } | null} [options.lifecycle=null]
   * @param {object | null} [options.manifest=null] Optional IconManifest (Assets.d.ts)
   * @param {(pageInfo: object, signal: AbortSignal) => Promise<unknown>} [options.pageLoader]
   * @param {(iconId: string, signal: AbortSignal) => Promise<unknown> | unknown} [options.defaultResolver]
   * @param {Iterable<string>} [options.allowedNavigationGlyphs]
   * @param {number} [options.defaultMaxPrefetch=16]
   * @param {boolean} [options.strictViolationThrow=false]
   * @param {{ onDispose?: (cb: () => void) => (() => void) | void } | null} [options.resourceScope=null]
   */
  constructor(options = {}) {
    this._ownsQueue = !(options.queue instanceof LazyAssetQueue);
    this._queue = this._ownsQueue
      ? new LazyAssetQueue(options.queueOptions || {})
      : options.queue;

    const initialRaw =
      options.lifecycle && typeof options.lifecycle.currentState === 'string'
        ? options.lifecycle.currentState
        : options.initialLifecycleState ?? 'BOOT_PRELOAD';
    this._lifecycleState = normalizeLifecycleState(initialRaw);

    this._manifest = options.manifest && typeof options.manifest === 'object' ? options.manifest : null;
    this._pageLoader = typeof options.pageLoader === 'function' ? options.pageLoader : null;
    this._defaultResolver =
      typeof options.defaultResolver === 'function' ? options.defaultResolver : null;

    const maxPrefetch =
      options.defaultMaxPrefetch === undefined
        ? DEFAULT_MAX_PREFETCH
        : Math.max(0, Math.floor(Number(options.defaultMaxPrefetch)));
    this._defaultMaxPrefetch = Number.isFinite(maxPrefetch) ? maxPrefetch : DEFAULT_MAX_PREFETCH;
    this._strictViolationThrow = Boolean(options.strictViolationThrow);

    this._allowedGlyphIds = new Set(DEFAULT_TITLE_NAVIGATION_GLYPHS);
    if (options.allowedNavigationGlyphs) {
      for (const glyphId of options.allowedNavigationGlyphs) {
        if (typeof glyphId === 'string' && glyphId.trim().length > 0) {
          this._allowedGlyphIds.add(glyphId.trim());
        }
      }
    }

    /** @type {Map<string, object>} panelId -> active panel tracking record */
    this._panels = new Map();
    this._violations = [];
    this._disposed = false;
    this._unsubscribeLifecycle = null;
    this._detachScopeDispose = null;

    this._stats = {
      bootRasterizations: 0,
      runtimeRasterizations: 0,
      manifestAssetResolutions: 0,
      glyphResolutions: 0,
      atlasPageLoads: 0,
      blockedBootRasterizations: 0,
      blockedBulkPrewarms: 0,
      panelsScheduled: 0,
      panelsClosed: 0,
      visibleScheduledTotal: 0,
      prefetchScheduledTotal: 0,
      skippedFarOffscreenTotal: 0,
      viewportPromotions: 0,
      viewportDemotions: 0,
      farOffscreenCancelled: 0,
      panelCloseCancellations: 0,
    };

    if (options.lifecycle && typeof options.lifecycle.onStateChange === 'function') {
      this.bindLifecycle(options.lifecycle);
    }

    if (options.resourceScope && typeof options.resourceScope.onDispose === 'function') {
      const detach = options.resourceScope.onDispose(() => {
        this.dispose();
      });
      this._detachScopeDispose = typeof detach === 'function' ? detach : null;
    }
  }

  get queue() {
    return this._queue;
  }

  get disposed() {
    return this._disposed;
  }

  /**
   * Returns current lifecycle state governing icon load permissions.
   * @returns {string}
   */
  getLifecycleState() {
    return this._lifecycleState;
  }

  /**
   * Transitions the policy controller to a new LifecycleStateId.
   * Returning to TITLE_SCREEN, SESSION_TEARDOWN, or EXIT automatically cancels all
   * open panel tasks so zero background loads leak across sessions.
   *
   * @param {string} nextState
   * @returns {string} Normalized lifecycle state
   */
  setLifecycleState(nextState) {
    const normalized = normalizeLifecycleState(nextState);
    this._lifecycleState = normalized;
    if (
      normalized === 'TITLE_SCREEN' ||
      normalized === 'BOOT_PRELOAD' ||
      normalized === 'SESSION_TEARDOWN' ||
      normalized === 'EXIT'
    ) {
      this.closeAllPanels();
    }
    return this._lifecycleState;
  }

  /**
   * Subscribes to a GameLifecycle coordinator.
   * @param {{ currentState?: string, onStateChange: (cb: (next: string) => void) => () => void }} gameLifecycle
   * @returns {() => void}
   */
  bindLifecycle(gameLifecycle) {
    if (!gameLifecycle || typeof gameLifecycle.onStateChange !== 'function') {
      throw new TypeError('bindLifecycle requires an object implementing onStateChange(listener)');
    }
    if (this._unsubscribeLifecycle) {
      this._unsubscribeLifecycle();
      this._unsubscribeLifecycle = null;
    }
    if (typeof gameLifecycle.currentState === 'string') {
      this.setLifecycleState(gameLifecycle.currentState);
    }
    const unsub = gameLifecycle.onStateChange((nextState) => {
      this.setLifecycleState(nextState);
    });
    this._unsubscribeLifecycle = typeof unsub === 'function' ? unsub : null;
    return () => {
      if (this._unsubscribeLifecycle) {
        this._unsubscribeLifecycle();
        this._unsubscribeLifecycle = null;
      }
    };
  }

  /**
   * Updates or attaches an offline dual-track IconManifest (src/contracts/Assets.d.ts).
   * @param {object | null} manifest
   * @param {(pageInfo: object, signal: AbortSignal) => Promise<unknown>} [pageLoader]
   */
  setManifest(manifest, pageLoader = undefined) {
    this._manifest = manifest && typeof manifest === 'object' ? manifest : null;
    if (typeof pageLoader === 'function') {
      this._pageLoader = pageLoader;
    }
  }

  /**
   * Registers one or more Track 1 lightweight SVG glyph IDs allowed during boot/title.
   * @param {string | Iterable<string>} glyphIdOrList
   */
  registerNavigationGlyphs(glyphIdOrList) {
    const list = typeof glyphIdOrList === 'string' ? [glyphIdOrList] : glyphIdOrList;
    if (!list) return;
    for (const raw of list) {
      if (typeof raw === 'string' && raw.trim().length > 0) {
        this._allowedGlyphIds.add(raw.trim());
      }
    }
  }

  /**
   * Returns true when in BOOT_PRELOAD or TITLE_SCREEN where voxel icon rasterization
   * is strictly prohibited (bootIconRasterizationsAllowed === 0).
   *
   * @param {string} [state=this._lifecycleState]
   * @returns {boolean}
   */
  isZeroRasterPhase(state = this._lifecycleState) {
    return ZERO_RASTER_LIFECYCLE_STATES.includes(state);
  }

  /**
   * Determines whether an identifier belongs to Track 1 lightweight SVG navigation glyphs.
   *
   * @param {string} id
   * @returns {boolean}
   */
  isTrack1Glyph(id) {
    if (typeof id !== 'string' || id.trim().length === 0) return false;
    const key = id.trim();
    if (
      this._manifest &&
      this._manifest.glyphs &&
      Object.prototype.hasOwnProperty.call(this._manifest.glyphs, key)
    ) {
      return true;
    }
    if (this._allowedGlyphIds.has(key)) {
      return true;
    }
    return (
      key.startsWith('glyph:') ||
      key.startsWith('glyph_') ||
      key.startsWith('svg:') ||
      key.startsWith('nav_')
    );
  }

  /**
   * Resolves a Track 1 lightweight SVG navigation glyph without triggering any voxel
   * rasterization. Permitted in all lifecycle phases including BOOT_PRELOAD and TITLE_SCREEN.
   *
   * @param {string} glyphId
   * @param {((id: string) => unknown) | null} [glyphResolver=null]
   * @returns {unknown}
   */
  resolveNavigationGlyph(glyphId, glyphResolver = null) {
    if (!this.isTrack1Glyph(glyphId)) {
      if (this.isZeroRasterPhase()) {
        this._recordBootViolation(glyphId, 'Non-glyph asset requested via resolveNavigationGlyph during boot/title');
        if (this._strictViolationThrow) {
          throw new IconPolicyViolationError(
            BOOT_RASTERIZATION_FORBIDDEN_CODE,
            `Track 2 icon "${String(glyphId)}" cannot be rasterized during ${this._lifecycleState}`,
            { phase: this._lifecycleState, targetId: String(glyphId) }
          );
        }
        return TRANSPARENT_GLYPH_PLACEHOLDER_SVG;
      }
    }

    this._stats.glyphResolutions += 1;

    if (typeof glyphResolver === 'function') {
      return glyphResolver(glyphId);
    }

    const manifestGlyph = this._manifest?.glyphs?.[glyphId];
    if (manifestGlyph) {
      return manifestGlyph.source || manifestGlyph.spriteSymbolId || TRANSPARENT_GLYPH_PLACEHOLDER_SVG;
    }
    return TRANSPARENT_GLYPH_PLACEHOLDER_SVG;
  }

  /**
   * Hard interceptor for legacy bulk prewarmVoxelIconCache() calls.
   * Production and formal runtime boot must never execute synchronous 616-icon batch
   * rasterization.
   *
   * @param {Iterable<string> | null} [iconIds=null]
   * @param {Function | null} [_rawPrewarmFn=null] Intentionally never invoked
   * @param {object} [options]
   * @param {boolean} [options.strict]
   * @returns {number} Always 0 (or throws IconPolicyViolationError when strict is true)
   */
  guardBulkPrewarm(iconIds = null, _rawPrewarmFn = null, options = {}) {
    const requestedCount = Array.isArray(iconIds)
      ? iconIds.length
      : iconIds && typeof iconIds[Symbol.iterator] === 'function'
        ? Array.from(iconIds).length
        : 616;

    this._stats.blockedBulkPrewarms += 1;
    this._violations.push({
      kind: 'bulk_prewarm',
      code: BULK_PREWARM_FORBIDDEN_CODE,
      phase: this._lifecycleState,
      requestedCount,
    });

    const shouldThrow =
      options.strict !== undefined ? Boolean(options.strict) : this._strictViolationThrow;
    if (shouldThrow) {
      throw new IconPolicyViolationError(
        BULK_PREWARM_FORBIDDEN_CODE,
        `Bulk prewarmVoxelIconCache(${requestedCount} icons) is forbidden in formal runtime (phase=${this._lifecycleState})`,
        { phase: this._lifecycleState, targetId: 'prewarmVoxelIconCache' }
      );
    }
    return 0;
  }

  /**
   * Alias matching legacy VoxelIsometricIconRenderer.prewarmVoxelIconCache signature
   * so callers routed through IconLoadPolicy cleanly perform 0 rasterizations.
   *
   * @param {Iterable<string>} [iconIds]
   * @param {number} [_size=64]
   * @param {object} [options]
   * @returns {number}
   */
  prewarmVoxelIconCache(iconIds = [], _size = 64, options = {}) {
    return this.guardBulkPrewarm(iconIds, null, options);
  }

  /**
   * Wraps VoxelIsometricIconRenderer (or a compatible renderer module) in a zero-intrusion
   * policy-enforcing adapter without mutating src/ui/VoxelIsometricIconRenderer.js.
   *
   * @param {object} rendererModule
   * @param {object} [adapterOptions]
   * @param {boolean} [adapterOptions.strict=false]
   */
  createGuardedVoxelRendererAdapter(rendererModule, adapterOptions = {}) {
    if (!rendererModule || typeof rendererModule.getVoxelIconDataUrl !== 'function') {
      throw new TypeError(
        'createGuardedVoxelRendererAdapter expects an object providing getVoxelIconDataUrl(id, size)'
      );
    }
    const policy = this;
    const strict =
      adapterOptions.strict !== undefined
        ? Boolean(adapterOptions.strict)
        : this._strictViolationThrow;

    const resolveCanonical = (iconIdOrItem) => {
      if (typeof rendererModule.resolveItemOrDishToVoxelIconId === 'function') {
        return rendererModule.resolveItemOrDishToVoxelIconId(iconIdOrItem);
      }
      return String(iconIdOrItem);
    };

    return Object.freeze({
      resolveItemOrDishToVoxelIconId: resolveCanonical,

      prewarmVoxelIconCache(iconIds = rendererModule.VOXEL_ICON_IDS || [], _size = 64) {
        return policy.guardBulkPrewarm(iconIds, rendererModule.prewarmVoxelIconCache, { strict });
      },

      getVoxelIconDataUrl(iconIdOrItem, size = 64) {
        if (typeof iconIdOrItem === 'string' && policy.isTrack1Glyph(iconIdOrItem)) {
          return policy.resolveNavigationGlyph(iconIdOrItem);
        }
        const canonicalId = resolveCanonical(iconIdOrItem);
        if (policy.isZeroRasterPhase()) {
          policy._recordBootViolation(canonicalId, 'Direct getVoxelIconDataUrl blocked during boot/title');
          if (strict) {
            throw new IconPolicyViolationError(
              BOOT_RASTERIZATION_FORBIDDEN_CODE,
              `Voxel icon rasterization "${canonicalId}" is forbidden during ${policy._lifecycleState}`,
              { phase: policy._lifecycleState, targetId: canonicalId }
            );
          }
          return TRANSPARENT_GLYPH_PLACEHOLDER_SVG;
        }

        const taskKey = `icon:${canonicalId}@${size}`;
        if (policy._queue.hasCached(taskKey)) {
          return policy._queue.getCached(taskKey);
        }
        policy._stats.runtimeRasterizations += 1;
        return rendererModule.getVoxelIconDataUrl(canonicalId, size);
      },

      renderVoxelIconCanvas(iconIdOrItem, sizePx = 64) {
        const canonicalId = resolveCanonical(iconIdOrItem);
        if (policy.isZeroRasterPhase()) {
          policy._recordBootViolation(canonicalId, 'renderVoxelIconCanvas blocked during boot/title');
          if (strict) {
            throw new IconPolicyViolationError(
              BOOT_RASTERIZATION_FORBIDDEN_CODE,
              `Voxel canvas rasterization "${canonicalId}" is forbidden during ${policy._lifecycleState}`,
              { phase: policy._lifecycleState, targetId: canonicalId }
            );
          }
          return null;
        }
        policy._stats.runtimeRasterizations += 1;
        if (typeof rendererModule.renderVoxelIconCanvas === 'function') {
          return rendererModule.renderVoxelIconCanvas(canonicalId, sizePx);
        }
        return null;
      },

      loadIconAsync(iconIdOrItem, loadOptions = {}) {
        const size = loadOptions.size ?? 64;
        const priority = loadOptions.priority ?? 'normal';
        const ownerId = loadOptions.ownerId ?? null;
        if (typeof iconIdOrItem === 'string' && policy.isTrack1Glyph(iconIdOrItem)) {
          return Promise.resolve(policy.resolveNavigationGlyph(iconIdOrItem));
        }
        const canonicalId = resolveCanonical(iconIdOrItem);
        if (policy.isZeroRasterPhase()) {
          policy._recordBootViolation(canonicalId, 'loadIconAsync blocked during boot/title');
          if (strict) {
            return Promise.reject(
              new IconPolicyViolationError(
                BOOT_RASTERIZATION_FORBIDDEN_CODE,
                `Async voxel icon load "${canonicalId}" is forbidden during ${policy._lifecycleState}`,
                { phase: policy._lifecycleState, targetId: canonicalId }
              )
            );
          }
          return Promise.resolve(TRANSPARENT_GLYPH_PLACEHOLDER_SVG);
        }
        const taskKey = `icon:${canonicalId}@${size}`;
        return policy._queue.enqueue(
          taskKey,
          () => {
            policy._stats.runtimeRasterizations += 1;
            return rendererModule.getVoxelIconDataUrl(canonicalId, size);
          },
          priority,
          { ownerId, silentCancel: Boolean(loadOptions.silentCancel) }
        );
      },
    });
  }

  /**
   * Schedules viewport-first loading ('high' priority) and bounded near-viewport
   * prefetching ('idle' priority, capped at maxPrefetch) for an open UI panel.
   *
   * On subsequent scroll calls for the same panelId:
   * - Unstarted prefetch items entering visibleIds are promoted from 'idle' to 'high'.
   * - Unstarted visible items moving into the near-prefetch window are demoted from 'high' to 'idle'.
   * - Unstarted items moving beyond the prefetch window (far offscreen) are cancelled
   *   immediately (or demoted to 'idle' when demoteFarMode === 'demote').
   *
   * @param {object} params
   * @param {string} params.panelId
   * @param {Iterable<string>} [params.visibleIds=[]]
   * @param {Iterable<string>} [params.offscreenIds=[]]
   * @param {Iterable<string> | null} [params.allIds=null]
   * @param {number} [params.maxPrefetch=this._defaultMaxPrefetch]
   * @param {(iconId: string, signal: AbortSignal) => Promise<unknown> | unknown} [params.resolver]
   * @param {'cancel' | 'demote'} [params.demoteFarMode='cancel']
   */
  schedulePanelIcons(params = {}) {
    if (this._disposed) {
      throw new Error('IconLoadPolicy is disposed');
    }
    const rawPanelId = params.panelId;
    if (typeof rawPanelId !== 'string' || rawPanelId.trim().length === 0) {
      throw new TypeError('schedulePanelIcons requires a non-empty string panelId');
    }
    const panelId = rawPanelId.trim();
    const ownerKey = `panel:${panelId}`;

    const visibleIds = normalizeUniqueIds(params.visibleIds || []);
    const visibleSet = new Set(visibleIds);

    const rawOffscreenSource =
      params.offscreenIds !== undefined && params.offscreenIds !== null
        ? params.offscreenIds
        : params.allIds || [];
    const uniqueOffscreenCandidates = normalizeUniqueIds(rawOffscreenSource, visibleSet);

    const rawMaxPrefetch =
      params.maxPrefetch === undefined ? this._defaultMaxPrefetch : Number(params.maxPrefetch);
    const effectiveMaxPrefetch = Number.isFinite(rawMaxPrefetch)
      ? Math.max(0, Math.floor(rawMaxPrefetch))
      : this._defaultMaxPrefetch;

    const prefetchIds = uniqueOffscreenCandidates.slice(0, effectiveMaxPrefetch);
    const prefetchSet = new Set(prefetchIds);
    const skippedFarOffscreenCount = Math.max(
      0,
      uniqueOffscreenCandidates.length - prefetchIds.length
    );

    const resolvedLoaderSpec = this._resolveEffectiveLoader(params.resolver);
    const demoteFarMode = params.demoteFarMode === 'demote' ? 'demote' : 'cancel';

    // Boot / Title Zero-Rasterization Hard Gate
    if (this.isZeroRasterPhase()) {
      const allowedGlyphVisibles = [];
      let blockedCount = 0;

      for (const id of visibleIds) {
        if (this.isTrack1Glyph(id)) {
          allowedGlyphVisibles.push(id);
        } else {
          blockedCount += 1;
          this._recordBootViolation(id, `Panel "${panelId}" attempted visible Track 2 load during ${this._lifecycleState}`);
        }
      }
      for (const id of prefetchIds) {
        if (!this.isTrack1Glyph(id)) {
          blockedCount += 1;
          this._recordBootViolation(id, `Panel "${panelId}" attempted prefetch Track 2 load during ${this._lifecycleState}`);
        }
      }

      if (blockedCount > 0 && this._strictViolationThrow) {
        throw new IconPolicyViolationError(
          BOOT_RASTERIZATION_FORBIDDEN_CODE,
          `Panel "${panelId}" attempted to schedule ${blockedCount} Track 2 icon(s) during ${this._lifecycleState}`,
          { phase: this._lifecycleState, targetId: panelId }
        );
      }

      const visiblePromises = new Map();
      const resolvedGlyphMap = new Map();
      for (const glyphId of allowedGlyphVisibles) {
        const val = this.resolveNavigationGlyph(glyphId);
        resolvedGlyphMap.set(glyphId, val);
        visiblePromises.set(glyphId, Promise.resolve(val));
      }

      return {
        panelId,
        blockedByBootGate: blockedCount > 0,
        visibleScheduled: allowedGlyphVisibles,
        prefetchScheduled: [],
        skippedFarOffscreenCount: skippedFarOffscreenCount + prefetchIds.length,
        promotedIds: [],
        demotedIds: [],
        cancelledFarIds: [],
        visiblePromises,
        prefetchPromises: new Map(),
        whenVisibleReady: Promise.resolve(resolvedGlyphMap),
        whenAllScheduledSettled: Promise.resolve(),
      };
    }

    if (!resolvedLoaderSpec) {
      throw new TypeError(
        `schedulePanelIcons for "${panelId}" requires a resolver(id, signal) function or configured defaultResolver/manifest`
      );
    }

    this._stats.panelsScheduled += 1;
    this._stats.skippedFarOffscreenTotal += skippedFarOffscreenCount;

    let panelState = this._panels.get(panelId);
    if (!panelState) {
      panelState = {
        panelId,
        ownerKey,
        visibleIds: new Set(),
        prefetchIds: new Set(),
        promisesById: new Map(),
      };
      this._panels.set(panelId, panelState);
    }

    const promotedIds = [];
    const demotedIds = [];
    const cancelledFarIds = [];

    // Compute target queue keys still needed by visible or near-prefetch windows
    const neededVisibleTaskKeys = new Set();
    for (const id of visibleIds) {
      for (const key of this._getTaskKeysForId(id, resolvedLoaderSpec)) {
        neededVisibleTaskKeys.add(key);
      }
    }
    const neededPrefetchTaskKeys = new Set();
    for (const id of prefetchIds) {
      for (const key of this._getTaskKeysForId(id, resolvedLoaderSpec)) {
        if (!neededVisibleTaskKeys.has(key)) {
          neededPrefetchTaskKeys.add(key);
        }
      }
    }

    // 1. Reconcile previously scheduled items for scroll promotion, demotion, or far eviction
    const previousTrackedIds = new Set([
      ...panelState.visibleIds,
      ...panelState.prefetchIds,
    ]);

    for (const prevId of previousTrackedIds) {
      const taskKeys = this._getTaskKeysForId(prevId, resolvedLoaderSpec);
      const wasVisible = panelState.visibleIds.has(prevId);
      const wasPrefetch = panelState.prefetchIds.has(prevId);
      const nowVisible = visibleSet.has(prevId);
      const nowPrefetch = prefetchSet.has(prevId);

      if (!nowVisible && !nowPrefetch) {
        let itemCancelled = false;
        let itemDemoted = false;
        for (const taskKey of taskKeys) {
          if (neededVisibleTaskKeys.has(taskKey) || neededPrefetchTaskKeys.has(taskKey)) {
            continue;
          }
          if (this._queue.isQueued(taskKey)) {
            if (demoteFarMode === 'demote') {
              if (wasVisible && this._queue.setPriority(taskKey, 'idle', ownerKey)) {
                itemDemoted = true;
              }
            } else {
              const removed = this._queue.cancelByOwner(ownerKey, {
                queuedOnly: true,
                key: taskKey,
              });
              if (removed > 0) {
                itemCancelled = true;
              }
            }
          }
        }
        if (itemCancelled) {
          panelState.promisesById.delete(prevId);
          cancelledFarIds.push(prevId);
          this._stats.farOffscreenCancelled += 1;
        } else if (itemDemoted) {
          demotedIds.push(prevId);
          this._stats.viewportDemotions += 1;
        }
      } else if (wasVisible && nowPrefetch) {
        let demotedAny = false;
        for (const taskKey of taskKeys) {
          if (neededVisibleTaskKeys.has(taskKey)) continue;
          if (this._queue.isQueued(taskKey) && this._queue.setPriority(taskKey, 'idle', ownerKey)) {
            demotedAny = true;
          }
        }
        if (demotedAny) {
          demotedIds.push(prevId);
          this._stats.viewportDemotions += 1;
        }
      } else if (wasPrefetch && nowVisible) {
        let promotedAny = false;
        for (const taskKey of taskKeys) {
          if (this._queue.isQueued(taskKey) && this._queue.setPriority(taskKey, 'high', ownerKey)) {
            promotedAny = true;
          }
        }
        if (promotedAny) {
          promotedIds.push(prevId);
          this._stats.viewportPromotions += 1;
        }
      }
    }

    // 2. Schedule or reuse visibleIds at 'high' priority
    const visiblePromises = new Map();
    for (const id of visibleIds) {
      const promise = this._ensurePanelItemEnqueued(panelState, id, 'high', resolvedLoaderSpec);
      visiblePromises.set(id, promise);
    }

    // 3. Schedule or reuse bounded prefetchIds at 'idle' priority
    const prefetchPromises = new Map();
    for (const id of prefetchIds) {
      const promise = this._ensurePanelItemEnqueued(panelState, id, 'idle', resolvedLoaderSpec);
      prefetchPromises.set(id, promise);
    }

    panelState.visibleIds = visibleSet;
    panelState.prefetchIds = prefetchSet;

    this._stats.visibleScheduledTotal += visibleIds.length;
    this._stats.prefetchScheduledTotal += prefetchIds.length;

    const whenVisibleReady = Promise.all(
      visibleIds.map(async (id) => [id, await visiblePromises.get(id)])
    ).then((pairs) => {
      const map = new Map();
      for (const [id, val] of pairs) {
        if (val !== undefined) {
          map.set(id, val);
        }
      }
      return map;
    });

    const whenAllScheduledSettled = Promise.allSettled([
      ...visiblePromises.values(),
      ...prefetchPromises.values(),
    ]).then(() => undefined);

    return {
      panelId,
      blockedByBootGate: false,
      visibleScheduled: visibleIds,
      prefetchScheduled: prefetchIds,
      skippedFarOffscreenCount,
      promotedIds,
      demotedIds,
      cancelledFarIds,
      visiblePromises,
      prefetchPromises,
      whenVisibleReady,
      whenAllScheduledSettled,
    };
  }

  /**
   * Immediately cancels all pending loading & prefetch tasks owned by panelId.
   *
   * @param {string} panelId
   * @param {object} [options]
   * @param {boolean} [options.queuedOnly=false]
   * @returns {{ panelId: string, cancelledCount: number, pendingRemaining: number }}
   */
  onPanelClosed(panelId, options = {}) {
    if (typeof panelId !== 'string' || panelId.trim().length === 0) {
      return {
        panelId: String(panelId || ''),
        cancelledCount: 0,
        pendingRemaining: this._queue.getPendingCount(),
      };
    }
    const cleanId = panelId.trim();
    const ownerKey = `panel:${cleanId}`;
    const panelState = this._panels.get(cleanId);
    if (panelState) {
      panelState.promisesById.clear();
      panelState.visibleIds.clear();
      panelState.prefetchIds.clear();
      this._panels.delete(cleanId);
    }

    const cancelledCount = this._queue.cancelByOwner(ownerKey, {
      queuedOnly: Boolean(options.queuedOnly),
    });
    this._stats.panelsClosed += 1;
    this._stats.panelCloseCancellations += cancelledCount;

    return {
      panelId: cleanId,
      cancelledCount,
      pendingRemaining: this._queue.getPendingCount(),
    };
  }

  /**
   * Cancels and closes every currently tracked panel.
   * @returns {number} Total cancelled task bindings across all panels
   */
  closeAllPanels() {
    let totalCancelled = 0;
    for (const panelId of Array.from(this._panels.keys())) {
      const report = this.onPanelClosed(panelId);
      totalCancelled += report.cancelledCount;
    }
    return totalCancelled;
  }

  /**
   * Verifies strict compliance with Performance.d.ts BudgetProfile.bootIconRasterizationsAllowed === 0.
   */
  verifyBootBudget() {
    return Object.freeze({
      ok: this._stats.bootRasterizations <= BOOT_ICON_RASTERIZATIONS_ALLOWED,
      bootRasterizations: this._stats.bootRasterizations,
      bootIconRasterizationsAllowed: BOOT_ICON_RASTERIZATIONS_ALLOWED,
      blockedBootRasterizations: this._stats.blockedBootRasterizations,
      blockedBulkPrewarms: this._stats.blockedBulkPrewarms,
    });
  }

  /**
   * Returns a read-only copy of recorded policy violation attempts.
   */
  getViolations() {
    return Object.freeze(this._violations.map((v) => Object.freeze({ ...v })));
  }

  /**
   * Returns an immutable telemetry snapshot of policy and underlying queue counters.
   */
  getStats() {
    return Object.freeze({
      lifecycleState: this._lifecycleState,
      zeroRasterGateActive: this.isZeroRasterPhase(),
      bootIconRasterizationsAllowed: BOOT_ICON_RASTERIZATIONS_ALLOWED,
      bootRasterizations: this._stats.bootRasterizations,
      runtimeRasterizations: this._stats.runtimeRasterizations,
      manifestAssetResolutions: this._stats.manifestAssetResolutions,
      glyphResolutions: this._stats.glyphResolutions,
      atlasPageLoads: this._stats.atlasPageLoads,
      blockedBootRasterizations: this._stats.blockedBootRasterizations,
      blockedBulkPrewarms: this._stats.blockedBulkPrewarms,
      panelsScheduled: this._stats.panelsScheduled,
      panelsClosed: this._stats.panelsClosed,
      visibleScheduledTotal: this._stats.visibleScheduledTotal,
      prefetchScheduledTotal: this._stats.prefetchScheduledTotal,
      skippedFarOffscreenTotal: this._stats.skippedFarOffscreenTotal,
      viewportPromotions: this._stats.viewportPromotions,
      viewportDemotions: this._stats.viewportDemotions,
      farOffscreenCancelled: this._stats.farOffscreenCancelled,
      panelCloseCancellations: this._stats.panelCloseCancellations,
      openPanelCount: this._panels.size,
      queueStats: this._queue.getStats(),
      disposed: this._disposed,
    });
  }

  /**
   * Deterministic teardown of open panel schedules, lifecycle subscriptions, and owned queue.
   */
  dispose() {
    if (this._disposed) return;
    this.closeAllPanels();
    if (this._unsubscribeLifecycle) {
      const unsub = this._unsubscribeLifecycle;
      this._unsubscribeLifecycle = null;
      try {
        unsub();
      } catch (_err) {
        // Ignore lifecycle unsubscribe errors
      }
    }
    if (this._ownsQueue) {
      this._queue.dispose();
    }
    this._disposed = true;
    if (this._detachScopeDispose) {
      const detach = this._detachScopeDispose;
      this._detachScopeDispose = null;
      try {
        detach();
      } catch (_err) {
        // Ignore scope detach errors
      }
    }
  }

  _toTaskKey(iconId) {
    return `icon:${iconId}`;
  }

  _lookupManifestEntry(iconId) {
    const assets = this._manifest?.assets || {};
    let entry = assets[iconId] || null;
    if (entry && entry.variantOf && assets[entry.variantOf] && !entry.page) {
      entry = assets[entry.variantOf];
    }
    return entry;
  }

  _getTaskKeysForId(iconId, loaderSpec) {
    if (this.isTrack1Glyph(iconId)) {
      return [];
    }
    if (loaderSpec && loaderSpec.isManifest) {
      const entry = this._lookupManifestEntry(iconId);
      const pages = this._manifest?.pages || {};
      if (!entry) return [];
      const keys = [];
      if (entry.page && pages[entry.page]) {
        const pageInfo = pages[entry.page];
        keys.push(`atlas_page:${pageInfo.pageId || entry.page}`);
      }
      if (entry.maskPage && pages[entry.maskPage]) {
        const maskInfo = pages[entry.maskPage];
        keys.push(`atlas_page:${maskInfo.pageId || entry.maskPage}`);
      }
      return keys;
    }
    return [this._toTaskKey(iconId)];
  }

  _recordBootViolation(targetId, reason) {
    this._stats.blockedBootRasterizations += 1;
    this._violations.push({
      kind: 'boot_rasterization',
      code: BOOT_RASTERIZATION_FORBIDDEN_CODE,
      phase: this._lifecycleState,
      targetId: String(targetId),
      reason,
    });
  }

  _resolveEffectiveLoader(explicitResolver) {
    if (typeof explicitResolver === 'function') {
      return { fn: explicitResolver, isManifest: false };
    }
    if (typeof this._defaultResolver === 'function') {
      return { fn: this._defaultResolver, isManifest: false };
    }
    if (this._manifest && typeof this._pageLoader === 'function') {
      return {
        fn: null,
        isManifest: true,
      };
    }
    return null;
  }

  _enqueueManifestAsset(panelState, iconId, priority) {
    const entry = this._lookupManifestEntry(iconId);
    if (!entry) {
      return Promise.resolve(null);
    }
    this._stats.manifestAssetResolutions += 1;
    const pages = this._manifest?.pages || {};
    const pageInfo = entry.page ? pages[entry.page] : null;
    if (!pageInfo) {
      return Promise.resolve({ entry, pageTexture: null });
    }

    const pageKey = `atlas_page:${pageInfo.pageId || entry.page}`;
    const pagePromise = this._queue.enqueue(
      pageKey,
      (pageSignal) => {
        if (this.isZeroRasterPhase()) {
          this._recordBootViolation(pageKey, `Atlas page load blocked during ${this._lifecycleState}`);
          return null;
        }
        this._stats.atlasPageLoads += 1;
        return this._pageLoader(pageInfo, pageSignal);
      },
      priority,
      {
        ownerId: panelState.ownerKey,
        silentCancel: true,
      }
    );

    let maskPromise = Promise.resolve(null);
    if (entry.maskPage && pages[entry.maskPage]) {
      const maskInfo = pages[entry.maskPage];
      const maskKey = `atlas_page:${maskInfo.pageId || entry.maskPage}`;
      maskPromise = this._queue.enqueue(
        maskKey,
        (maskSignal) => {
          if (this.isZeroRasterPhase()) {
            this._recordBootViolation(maskKey, `Atlas mask load blocked during ${this._lifecycleState}`);
            return null;
          }
          this._stats.atlasPageLoads += 1;
          return this._pageLoader(maskInfo, maskSignal);
        },
        priority,
        {
          ownerId: panelState.ownerKey,
          silentCancel: true,
        }
      );
    }

    return Promise.all([pagePromise, maskPromise]).then(([pageTexture, maskTexture]) => {
      if (pageTexture === undefined) {
        return undefined;
      }
      return {
        assetId: entry.assetId || iconId,
        pageId: entry.page,
        rect: entry.rect,
        pivot: entry.pivot,
        tintChannels: entry.tintChannels || null,
        pageTexture,
        maskTexture: maskTexture === undefined ? null : maskTexture,
      };
    });
  }

  _ensurePanelItemEnqueued(panelState, id, priority, loaderSpec) {
    if (this.isTrack1Glyph(id)) {
      return Promise.resolve(this.resolveNavigationGlyph(id));
    }

    if (loaderSpec.isManifest) {
      const taskKeys = this._getTaskKeysForId(id, loaderSpec);
      if (
        panelState.promisesById.has(id) &&
        taskKeys.some((k) => this._queue.isPending(k))
      ) {
        return panelState.promisesById.get(id);
      }
      const manifestPromise = this._enqueueManifestAsset(panelState, id, priority);
      const trackedManifest = manifestPromise.finally(() => {
        if (panelState.promisesById.get(id) === trackedManifest) {
          panelState.promisesById.delete(id);
        }
      });
      panelState.promisesById.set(id, trackedManifest);
      return trackedManifest;
    }

    const taskKey = this._toTaskKey(id);
    if (this._queue.hasCached(taskKey)) {
      return Promise.resolve(this._queue.getCached(taskKey));
    }

    if (panelState.promisesById.has(id) && this._queue.isPending(taskKey)) {
      return panelState.promisesById.get(id);
    }

    const promise = this._queue.enqueue(
      taskKey,
      (signal) => {
        if (this.isZeroRasterPhase()) {
          this._recordBootViolation(id, `Late task execution blocked after transition to ${this._lifecycleState}`);
          return TRANSPARENT_GLYPH_PLACEHOLDER_SVG;
        }
        this._stats.runtimeRasterizations += 1;
        return loaderSpec.fn(id, signal);
      },
      priority,
      {
        ownerId: panelState.ownerKey,
        silentCancel: true,
      }
    );

    const tracked = promise.finally(() => {
      if (panelState.promisesById.get(id) === tracked) {
        panelState.promisesById.delete(id);
      }
    });

    panelState.promisesById.set(id, tracked);
    return tracked;
  }
}

export function createIconLoadPolicy(options = {}) {
  return new IconLoadPolicy(options);
}

export default IconLoadPolicy;
