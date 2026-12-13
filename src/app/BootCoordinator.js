/**
 * @file src/app/BootCoordinator.js
 * WP-01-01 Phased BootCoordinator & Lightweight Title Lifecycle State Machine.
 *
 * Implements the strict phased boot pipeline defined in V19 Remediation Plan
 * (P0-01, P0-02, WP-01-01) and aligned with src/contracts/Lifecycle.d.ts and
 * src/contracts/Performance.d.ts:
 *
 *   IDLE -> PRELOADING_SHELL -> SHELL_READY -> TITLE -> LOADING_CAMPAIGN -> IN_GAME
 *                                                ^             |
 *                                                +-- cancel ---+
 *
 * Hard Redlines:
 * - NEVER constructs the full open world synchronously behind the title screen.
 * - ZERO static imports of src/main.js, src/world/**, src/systems/**, src/ui/**,
 *   src/dungeons/**, src/platform/**, src/engine/**, or VoxelIsometricIconRenderer.
 * - Title phase executes 0 World Ticks, 0 NPC Ticks, 0 Chunk Builds, and
 *   0 bulk icon rasterizations.
 * - Every loadCampaign() call carries a monotonic epoch + AbortController +
 *   isolated ResourceScope so cancelled or superseded loads discard stale results
 *   and return cleanly to TITLE with zero leaked resources.
 */

import { ResourceScope } from '../core/ResourceScope.js';
import {
  createTitleDioramaStage,
  TITLE_STAGE_BUDGETS,
  TITLE_STAGE_MODES,
} from '../title/index.js';

export const BOOT_STATES = Object.freeze({
  IDLE: 'IDLE',
  PRELOADING_SHELL: 'PRELOADING_SHELL',
  SHELL_READY: 'SHELL_READY',
  TITLE: 'TITLE',
  LOADING_CAMPAIGN: 'LOADING_CAMPAIGN',
  IN_GAME: 'IN_GAME',
  CANCELLING: 'CANCELLING',
  DISPOSED: 'DISPOSED',
});

/**
 * Mapping from BootCoordinator states to canonical LifecycleStateId
 * (src/contracts/Lifecycle.d.ts).
 */
export const BOOT_TO_LIFECYCLE_STATE = Object.freeze({
  [BOOT_STATES.IDLE]: 'BOOT_PRELOAD',
  [BOOT_STATES.PRELOADING_SHELL]: 'BOOT_PRELOAD',
  [BOOT_STATES.SHELL_READY]: 'BOOT_PRELOAD',
  [BOOT_STATES.TITLE]: 'TITLE_SCREEN',
  [BOOT_STATES.LOADING_CAMPAIGN]: 'WORLD_LOADING',
  [BOOT_STATES.IN_GAME]: 'IN_GAME',
  [BOOT_STATES.CANCELLING]: 'SESSION_TEARDOWN',
  [BOOT_STATES.DISPOSED]: 'EXIT',
});

export const SHELL_GRAPHICS_SETTINGS_KEY = 'cinder_crown_graphics_dh_v14';
export const SHELL_SAVE_STORAGE_PREFIX = 'cinder_crown_v7_slot_';
export const SHELL_LEGACY_SAVE_KEY = 'cinder_crown_v7_save_slot_1';
export const MAX_SUPPORTED_SAVE_SCHEMA_VERSION = 20;

export const SHELL_SAVE_SLOTS = Object.freeze([
  Object.freeze({ id: 'slot_1', label: '手动卷宗壹', kind: 'manual' }),
  Object.freeze({ id: 'slot_2', label: '手动卷宗贰', kind: 'manual' }),
  Object.freeze({ id: 'slot_3', label: '手动卷宗叁', kind: 'manual' }),
  Object.freeze({ id: 'autosave', label: '自动纪事卷宗', kind: 'auto' }),
  Object.freeze({ id: 'quicksave', label: '速存纪事卷宗', kind: 'quick' }),
]);

export const DEFAULT_SHELL_SETTINGS = Object.freeze({
  distantHorizonsEnabled: true,
  renderDistanceChunks: 48,
  lodQuality: 'high',
  showDistantTreesAndCities: true,
  lightingContrastMode: 'natural_high',
  microTextureStrength: 1.0,
});

export const DEFAULT_CAMPAIGN_STAGES = Object.freeze([
  Object.freeze({ id: 'validate_request', label: '校验战役配置与存档', weight: 0.1 }),
  Object.freeze({ id: 'load_runtime_modules', label: '按需加载核心运行模块', weight: 0.25 }),
  Object.freeze({ id: 'build_spawn_world', label: '构建出生点区域与地形', weight: 0.35 }),
  Object.freeze({ id: 'hydrate_actors_and_ui', label: '初始化队伍与交互界面', weight: 0.2 }),
  Object.freeze({ id: 'activate_session', label: '切换至正式战役舞台', weight: 0.1 }),
]);

function defaultNowMs() {
  return typeof performance !== 'undefined' && typeof performance.now === 'function'
    ? performance.now()
    : Date.now();
}

function getDefaultStorage() {
  try {
    if (typeof globalThis !== 'undefined' && globalThis.localStorage) {
      return globalThis.localStorage;
    }
  } catch (_err) {
    // Restricted sandbox or privacy mode
  }
  return null;
}

function safeDisposeValue(value) {
  if (!value) return;
  try {
    if (typeof value === 'function') {
      value();
      return;
    }
    if (typeof value === 'object') {
      if (typeof value.dispose === 'function') {
        value.dispose();
      } else if (typeof value.terminate === 'function') {
        value.terminate();
      } else if (typeof value.close === 'function') {
        value.close();
      }
    }
  } catch (_err) {
    // Rollback must never abort teardown of remaining resources
  }
}

/**
 * Lightweight graphics settings normalizer (zero dependency on DiegeticHudController).
 */
export function normalizeShellSettings(raw = {}) {
  const src = raw && typeof raw === 'object' ? raw : {};
  const enabled =
    src.distantHorizonsEnabled !== undefined
      ? Boolean(src.distantHorizonsEnabled)
      : src.enabled !== undefined
        ? Boolean(src.enabled)
        : DEFAULT_SHELL_SETTINGS.distantHorizonsEnabled;

  const rawChunks = Number(
    src.renderDistanceChunks ?? src.dhRenderDistanceChunks ?? DEFAULT_SHELL_SETTINGS.renderDistanceChunks
  );
  const renderDistanceChunks = Number.isFinite(rawChunks)
    ? Math.max(16, Math.min(64, Math.round(rawChunks)))
    : DEFAULT_SHELL_SETTINGS.renderDistanceChunks;

  const rawLod = String(src.lodQuality ?? src.dhLodQuality ?? DEFAULT_SHELL_SETTINGS.lodQuality).toLowerCase();
  const lodQuality = ['medium', 'high', 'ultra'].includes(rawLod)
    ? rawLod
    : DEFAULT_SHELL_SETTINGS.lodQuality;

  const showDistantTreesAndCities =
    src.showDistantTreesAndCities !== undefined
      ? Boolean(src.showDistantTreesAndCities)
      : src.dhShowTreesAndCities !== undefined
        ? Boolean(src.dhShowTreesAndCities)
        : DEFAULT_SHELL_SETTINGS.showDistantTreesAndCities;

  const rawContrast = String(
    src.lightingContrastMode ?? src.contrastMode ?? DEFAULT_SHELL_SETTINGS.lightingContrastMode
  ).toLowerCase();
  const lightingContrastMode = ['soft', 'natural_high', 'cinematic'].includes(rawContrast)
    ? rawContrast
    : DEFAULT_SHELL_SETTINGS.lightingContrastMode;

  const rawMicro = Number(
    src.microTextureStrength ?? src.materialMicroTexture ?? DEFAULT_SHELL_SETTINGS.microTextureStrength
  );
  const microTextureStrength = Number.isFinite(rawMicro)
    ? Math.max(0, Math.min(1.5, Number(rawMicro.toFixed(2))))
    : DEFAULT_SHELL_SETTINGS.microTextureStrength;

  return Object.freeze({
    distantHorizonsEnabled: enabled,
    renderDistanceChunks,
    lodQuality,
    showDistantTreesAndCities,
    lightingContrastMode,
    microTextureStrength,
  });
}

/**
 * Read persisted shell settings quickly without importing heavy UI/engine modules.
 */
export function readShellSettings(storage = getDefaultStorage(), storageKey = SHELL_GRAPHICS_SETTINGS_KEY) {
  if (!storage || typeof storage.getItem !== 'function') {
    return normalizeShellSettings(DEFAULT_SHELL_SETTINGS);
  }
  try {
    const raw = storage.getItem(storageKey);
    if (typeof raw === 'string' && raw.trim().length > 0) {
      return normalizeShellSettings(JSON.parse(raw));
    }
  } catch (_err) {
    // Fall back safely to defaults on corrupted settings JSON
  }
  return normalizeShellSettings(DEFAULT_SHELL_SETTINGS);
}

/**
 * Read lightweight save-slot summaries for the Title Screen without hydrating
 * full world snapshots or importing SteamPlatformAndSaves.js.
 */
export function readShellSaveSlotIndex(options = {}) {
  const storage = options.storage !== undefined ? options.storage : getDefaultStorage();
  const prefix = typeof options.storagePrefix === 'string'
    ? options.storagePrefix
    : SHELL_SAVE_STORAGE_PREFIX;
  const legacyKey = typeof options.legacySlot1Key === 'string'
    ? options.legacySlot1Key
    : SHELL_LEGACY_SAVE_KEY;
  const defs = Array.isArray(options.slotDefinitions) && options.slotDefinitions.length > 0
    ? options.slotDefinitions
    : SHELL_SAVE_SLOTS;

  const slots = [];

  for (const def of defs) {
    const slotId = String(def.id || def.slotId || '').trim();
    const slotLabel = String(def.label || def.slotLabel || slotId);
    const slotKind = String(def.kind || def.slotKind || 'manual');

    let rawJson = null;
    let storageBackend = 'none';
    if (storage && typeof storage.getItem === 'function') {
      try {
        rawJson = storage.getItem(`${prefix}${slotId}`);
        if (rawJson === null && slotId === 'slot_1' && legacyKey) {
          rawJson = storage.getItem(legacyKey);
        }
        storageBackend = 'localStorage';
      } catch (_err) {
        rawJson = null;
        storageBackend = 'none';
      }
    }

    if (rawJson === null || rawJson === undefined) {
      slots.push(Object.freeze({
        slotId,
        slotLabel,
        slotKind,
        exists: false,
        corrupted: false,
        schemaVersion: 0,
        savedAt: 0,
        savedAtUtc: null,
        heroName: null,
        level: 1,
        regionName: '',
        dayCount: 1,
        worldSeed: '',
        storageBackend,
      }));
      continue;
    }

    try {
      const parsed = JSON.parse(rawJson);
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
        throw new Error('Save payload is not a JSON object');
      }
      const envelope = parsed.payload && typeof parsed.payload === 'object' ? parsed.payload : parsed;
      const schemaVersion = Number(parsed.schemaVersion ?? envelope.schemaVersion ?? 1);
      if (!Number.isFinite(schemaVersion) || schemaVersion > MAX_SUPPORTED_SAVE_SCHEMA_VERSION || schemaVersion < 1) {
        throw new Error(`Unsupported schemaVersion ${schemaVersion}`);
      }

      const hero =
        envelope.character ||
        (Array.isArray(envelope.party) && envelope.party[0]) ||
        parsed.summary ||
        null;
      const worldSeed = String(
        envelope.world?.seed ?? envelope.seed ?? envelope.worldSeed ?? parsed.worldSeed ?? ''
      );
      const savedAtRaw = parsed.savedAt ?? envelope.savedAt ?? parsed.savedAtUtc ?? envelope.savedAtUtc ?? 0;
      const savedAtMs = typeof savedAtRaw === 'number'
        ? savedAtRaw
        : (typeof savedAtRaw === 'string' && savedAtRaw ? Date.parse(savedAtRaw) || 0 : 0);

      slots.push(Object.freeze({
        slotId,
        slotLabel,
        slotKind,
        exists: true,
        corrupted: false,
        schemaVersion,
        savedAt: Number.isFinite(savedAtMs) ? savedAtMs : 0,
        savedAtUtc: savedAtMs > 0 ? new Date(savedAtMs).toISOString() : null,
        heroName: hero?.name ? String(hero.name) : (parsed.heroName ? String(parsed.heroName) : null),
        level: Number.isFinite(Number(hero?.level ?? parsed.level)) ? Number(hero?.level ?? parsed.level) : 1,
        regionName: String(
          envelope.world?.regionName ?? envelope.regionName ?? parsed.regionName ?? ''
        ),
        dayCount: Number.isFinite(Number(envelope.dayCount ?? parsed.dayCount))
          ? Number(envelope.dayCount ?? parsed.dayCount)
          : 1,
        worldSeed,
        storageBackend,
      }));
    } catch (err) {
      slots.push(Object.freeze({
        slotId,
        slotLabel,
        slotKind,
        exists: true,
        corrupted: true,
        errorMessage: err instanceof Error ? err.message : String(err),
        schemaVersion: 0,
        savedAt: 0,
        savedAtUtc: null,
        heroName: null,
        level: 1,
        regionName: '',
        dayCount: 1,
        worldSeed: '',
        storageBackend,
      }));
    }
  }

  const validSlots = slots.filter((s) => s.exists && !s.corrupted);
  validSlots.sort((a, b) => (b.savedAt || 0) - (a.savedAt || 0));

  return Object.freeze({
    slots: Object.freeze(slots),
    hasValidSave: validSlots.length > 0,
    corruptedCount: slots.filter((s) => s.corrupted).length,
    mostRecentValidSlot: validSlots[0] || null,
  });
}

/**
 * Verify or attach lightweight shell CSS stylesheet without blocking Node runtimes.
 */
async function defaultLoadShellCss(options = {}) {
  const cssHref = typeof options.cssHref === 'string'
    ? options.cssHref
    : '/src/ui/SvgIconsAndTheme.css';

  if (typeof document === 'undefined' || !document.head) {
    return Object.freeze({ ready: true, href: cssHref, skippedDom: true });
  }

  const existing = typeof document.querySelector === 'function'
    ? document.querySelector(`link[rel="stylesheet"][href="${cssHref}"]`)
    : null;
  if (existing) {
    return Object.freeze({ ready: true, href: cssHref, alreadyLoaded: true });
  }

  return Object.freeze({ ready: true, href: cssHref, alreadyLoaded: false });
}

/**
 * Wait for shell fonts with a strict bounded timeout so boot never stalls.
 */
async function defaultLoadShellFonts(options = {}) {
  const timeoutMs = Number.isFinite(options.fontTimeoutMs)
    ? Math.max(0, Math.min(2000, options.fontTimeoutMs))
    : 350;

  if (typeof document === 'undefined' || !document.fonts || !document.fonts.ready) {
    return Object.freeze({ ready: true, timedOut: false, skippedDom: true });
  }

  let timerId = null;
  try {
    const timedOut = await Promise.race([
      Promise.resolve(document.fonts.ready).then(() => false),
      new Promise((resolve) => {
        timerId = setTimeout(() => resolve(true), timeoutMs);
      }),
    ]);
    return Object.freeze({ ready: true, timedOut, skippedDom: false });
  } finally {
    if (timerId !== null) {
      clearTimeout(timerId);
    }
  }
}

/**
 * Phased BootCoordinator orchestrating shell preload, lightweight title stage,
 * and cancellable staged campaign loading.
 */
export class BootCoordinator {
  /**
   * @param {object} [options]
   * @param {object|null} [options.storage]
   * @param {object|null} [options.eventBus]
   * @param {(stageOpts?: object) => import('../title/TitleDioramaStage.js').TitleDioramaStage} [options.createTitleStage]
   * @param {object} [options.titleStageOptions]
   * @param {object} [options.shellLoaders]
   * @param {Array<object>} [options.campaignStages]
   * @param {object} [options.campaignHooks]
   * @param {() => number} [options.now]
   * @param {string} [options.id='boot-coordinator']
   */
  constructor(options = {}) {
    this._id = typeof options.id === 'string' && options.id.trim()
      ? options.id.trim()
      : 'boot-coordinator';
    this._now = typeof options.now === 'function' ? options.now : defaultNowMs;
    this._storage = options.storage !== undefined ? options.storage : getDefaultStorage();
    this._eventBus = options.eventBus || null;
    this._createTitleStage = typeof options.createTitleStage === 'function'
      ? options.createTitleStage
      : createTitleDioramaStage;
    this._titleStageOptions = { ...(options.titleStageOptions || {}) };
    this._shellLoaders = { ...(options.shellLoaders || {}) };
    this._defaultCampaignStages = Array.isArray(options.campaignStages)
      ? [...options.campaignStages]
      : null;
    this._campaignHooks = { ...(options.campaignHooks || {}) };

    this._rootScope = new ResourceScope({ id: this._id, featureId: 'boot-coordinator' });
    this._state = BOOT_STATES.IDLE;
    this._shell = null;
    this._shellPreloadPromise = null;
    this._titleStage = null;
    this._activeCampaign = null;
    this._activeCampaignScope = null;
    this._activeLoad = null;

    this._loadEpoch = 0;
    this._transitionSeq = 0;
    this._activeTransitionId = null;
    this._disposed = false;

    this._stateListeners = new Set();
    this._progressListeners = new Set();

    // Telemetry & redline invariant counters
    this._bootCreatedAtMs = this._now();
    this._shellPreloadMs = null;
    this._titleReadyMs = null;
    this._lastCampaignLoadMs = null;
    this._worldTicks = 0;
    this._npcTicks = 0;
    this._chunkBuilds = 0;
    this._iconRasterizations = 0;
    this._cancelledLoadsCount = 0;
    this._supersededLoadsCount = 0;
    this._staleLoadsDiscardedCount = 0;
    this._completedCampaignLoadsCount = 0;
  }

  get id() {
    return this._id;
  }

  get state() {
    return this._state;
  }

  get lifecycleState() {
    return BOOT_TO_LIFECYCLE_STATE[this._state] || 'BOOT_PRELOAD';
  }

  get shell() {
    return this._shell;
  }

  get titleStage() {
    return this._titleStage;
  }

  get activeCampaign() {
    return this._activeCampaign;
  }

  get isLoading() {
    return this._activeLoad !== null && this._state === BOOT_STATES.LOADING_CAMPAIGN;
  }

  get loadEpoch() {
    return this._loadEpoch;
  }

  get activeTransitionId() {
    return this._activeTransitionId;
  }

  get disposed() {
    return this._disposed;
  }

  _assertNotDisposed(methodName) {
    if (this._disposed) {
      throw new Error(`BootCoordinator "${this._id}" is disposed (cannot call ${methodName})`);
    }
  }

  _emitEvent(type, payload) {
    if (this._eventBus && typeof this._eventBus.publish === 'function') {
      try {
        this._eventBus.publish({
          type,
          payload,
          source: this._id,
          timestampMs: Date.now(),
        });
      } catch (_err) {
        // Isolate telemetry bus failures
      }
    }
  }

  _setState(nextState, meta = {}) {
    const prevState = this._state;
    if (prevState === nextState) return;
    this._state = nextState;

    const lifecycleNext = BOOT_TO_LIFECYCLE_STATE[nextState] || 'BOOT_PRELOAD';
    const lifecyclePrev = BOOT_TO_LIFECYCLE_STATE[prevState] || null;

    for (const listener of [...this._stateListeners]) {
      try {
        listener(nextState, prevState, {
          ...meta,
          lifecycleState: lifecycleNext,
          prevLifecycleState: lifecyclePrev,
        });
      } catch (_err) {
        // Never allow listener errors to break state machine transitions
      }
    }

    this._emitEvent('boot:state_changed', {
      fromState: prevState,
      toState: nextState,
      lifecycleFrom: lifecyclePrev,
      lifecycleTo: lifecycleNext,
      ...meta,
    });
  }

  onStateChange(listener) {
    if (typeof listener !== 'function') {
      throw new TypeError('BootCoordinator.onStateChange requires a function');
    }
    this._stateListeners.add(listener);
    return () => {
      this._stateListeners.delete(listener);
    };
  }

  onProgress(listener) {
    if (typeof listener !== 'function') {
      throw new TypeError('BootCoordinator.onProgress requires a function');
    }
    this._progressListeners.add(listener);
    return () => {
      this._progressListeners.delete(listener);
    };
  }

  _notifyProgress(event, localCallback) {
    if (typeof localCallback === 'function') {
      try {
        localCallback(event);
      } catch (_err) {
        // Isolate consumer callback error
      }
    }
    for (const listener of [...this._progressListeners]) {
      try {
        listener(event);
      } catch (_err) {
        // Isolate listener error
      }
    }
    this._emitEvent('boot:campaign_progress', event);
  }

  /**
   * Phase 1: Preload ONLY shell essentials (CSS, fonts, settings, save-slot index,
   * optional lightweight title audio prep).
   *
   * Guarantees:
   * - ZERO full world construction
   * - ZERO NPC generation or ticks
   * - ZERO chunk builds
   * - ZERO 616-icon rasterization
   */
  async preloadShell(options = {}) {
    this._assertNotDisposed('preloadShell');

    if (this._shell && !options.force) {
      return this._shell;
    }
    if (this._shellPreloadPromise && !options.force) {
      return this._shellPreloadPromise;
    }

    const startMs = this._now();
    if (this._state === BOOT_STATES.IDLE || this._state === BOOT_STATES.SHELL_READY) {
      this._setState(BOOT_STATES.PRELOADING_SHELL, { phase: 'preloadShell' });
    }

    const loadCss = options.loadCss || this._shellLoaders.loadCss || defaultLoadShellCss;
    const loadFonts = options.loadFonts || this._shellLoaders.loadFonts || defaultLoadShellFonts;
    const loadSettings = options.loadSettings || this._shellLoaders.loadSettings;
    const loadSaveIndex = options.loadSaveIndex || this._shellLoaders.loadSaveIndex;
    const loadTitleAudio = options.loadTitleAudio || this._shellLoaders.loadTitleAudio || null;

    const runPreload = async () => {
      const tCss = this._now();
      const css = await Promise.resolve(loadCss(options));
      const cssMs = Math.max(0, this._now() - tCss);

      const tFonts = this._now();
      const fonts = await Promise.resolve(loadFonts(options));
      const fontsMs = Math.max(0, this._now() - tFonts);

      const tSettings = this._now();
      const settings = typeof loadSettings === 'function'
        ? normalizeShellSettings(await Promise.resolve(loadSettings(options)))
        : readShellSettings(options.storage !== undefined ? options.storage : this._storage);
      const settingsMs = Math.max(0, this._now() - tSettings);

      const tSaveIdx = this._now();
      let saveIndex;
      if (typeof loadSaveIndex === 'function') {
        const customSlots = await Promise.resolve(loadSaveIndex(options));
        if (Array.isArray(customSlots)) {
          const valid = customSlots.filter((s) => s && s.exists && !s.corrupted);
          valid.sort((a, b) => (b.savedAt || 0) - (a.savedAt || 0));
          saveIndex = Object.freeze({
            slots: Object.freeze([...customSlots]),
            hasValidSave: valid.length > 0,
            corruptedCount: customSlots.filter((s) => s && s.corrupted).length,
            mostRecentValidSlot: valid[0] || null,
          });
        } else if (customSlots && Array.isArray(customSlots.slots)) {
          saveIndex = Object.freeze({ ...customSlots });
        } else {
          saveIndex = readShellSaveSlotIndex({ storage: this._storage });
        }
      } else {
        saveIndex = readShellSaveSlotIndex({
          storage: options.storage !== undefined ? options.storage : this._storage,
          storagePrefix: options.storagePrefix,
          legacySlot1Key: options.legacySlot1Key,
          slotDefinitions: options.slotDefinitions,
        });
      }
      const saveIndexMs = Math.max(0, this._now() - tSaveIdx);

      let titleAudio = null;
      let titleAudioMs = 0;
      if (typeof loadTitleAudio === 'function') {
        const tAudio = this._now();
        titleAudio = await Promise.resolve(loadTitleAudio(options));
        titleAudioMs = Math.max(0, this._now() - tAudio);
      }

      if (this._disposed) {
        return null;
      }

      const durationMs = Math.max(0, this._now() - startMs);
      this._shellPreloadMs = durationMs;

      const shellBundle = Object.freeze({
        ready: true,
        css,
        fonts,
        settings,
        saveSlots: saveIndex.slots,
        hasValidSave: saveIndex.hasValidSave,
        corruptedSaveCount: saveIndex.corruptedCount,
        mostRecentValidSlot: saveIndex.mostRecentValidSlot,
        titleAudio,
        preloadedAtMs: this._now(),
        durationMs,
        timingsMs: Object.freeze({
          cssMs,
          fontsMs,
          settingsMs,
          saveIndexMs,
          titleAudioMs,
          totalMs: durationMs,
        }),
        invariants: Object.freeze({
          worldBuilt: false,
          worldTicks: 0,
          npcTicks: 0,
          chunkBuilds: 0,
          iconRasterizations: 0,
        }),
      });

      this._shell = shellBundle;
      if (this._state === BOOT_STATES.PRELOADING_SHELL || this._state === BOOT_STATES.IDLE) {
        this._setState(BOOT_STATES.SHELL_READY, { durationMs });
      }
      this._emitEvent('boot:shell_ready', {
        durationMs,
        hasValidSave: shellBundle.hasValidSave,
        slotCount: shellBundle.saveSlots.length,
      });

      return shellBundle;
    };

    const promise = runPreload().finally(() => {
      if (this._shellPreloadPromise === promise) {
        this._shellPreloadPromise = null;
      }
    });
    this._shellPreloadPromise = promise;
    return promise;
  }

  /**
   * Ensure a live lightweight TitleDioramaStage is mounted.
   */
  _ensureTitleStageMounted(options = {}) {
    const recreate = Boolean(options.recreate);
    if (this._titleStage && !this._titleStage.disposed) {
      if (recreate) {
        this._disposeTitleStage();
      } else {
        if (!this._titleStage.mounted) {
          this._titleStage.mount({
            renderer: options.renderer,
            container: options.container,
          });
        }
        this._titleStage.resume();
        return this._titleStage;
      }
    }

    const stageOptions = {
      ...this._titleStageOptions,
      ...(options.stageOptions || {}),
      mode: options.mode || options.stageOptions?.mode || this._titleStageOptions.mode || TITLE_STAGE_MODES.DIORAMA,
      renderer: options.renderer || options.stageOptions?.renderer || this._titleStageOptions.renderer || null,
      container: options.container || options.stageOptions?.container || this._titleStageOptions.container || null,
      width: options.width || options.stageOptions?.width || this._titleStageOptions.width,
      height: options.height || options.stageOptions?.height || this._titleStageOptions.height,
      targetFps: options.targetFps || options.stageOptions?.targetFps || this._titleStageOptions.targetFps,
      now: this._now,
      autoMount: true,
    };

    const stage = this._createTitleStage(stageOptions);
    if (stage.meshCount > TITLE_STAGE_BUDGETS.maxMeshes) {
      stage.dispose?.();
      throw new Error(
        `Title stage mesh budget exceeded: ${stage.meshCount} > ${TITLE_STAGE_BUDGETS.maxMeshes}`
      );
    }

    this._titleStage = stage;
    return stage;
  }

  _disposeTitleStage() {
    if (!this._titleStage) return null;
    const stage = this._titleStage;
    this._titleStage = null;
    return stage.dispose();
  }

  /**
   * Phase 2: Mount the lightweight TitleDioramaStage and enter TITLE state.
   * Zero World Ticks, zero NPC Ticks, zero Chunk Builds, zero active WorldSession.
   */
  async showTitle(options = {}) {
    this._assertNotDisposed('showTitle');

    if (this._activeLoad) {
      await this.cancelLoading('SHOW_TITLE_REQUESTED');
    }

    if (!this._shell && options.autoPreload !== false) {
      await this.preloadShell(options.preloadOptions || {});
    }

    if (this._disposed) {
      return { ok: false, state: BOOT_STATES.DISPOSED, titleStage: null, shell: null };
    }

    // If an active campaign exists, dispose it cleanly before entering TITLE
    if (this._activeCampaign || this._activeCampaignScope) {
      await this._disposeActiveCampaign();
    }

    const stage = this._ensureTitleStageMounted(options);

    if (options.startLoop && typeof stage.startLoop === 'function') {
      stage.startLoop(options.renderer || null);
    } else if (options.renderInitialFrame !== false && (options.renderer || this._titleStageOptions.renderer)) {
      stage.renderIfDirty(options.renderer || this._titleStageOptions.renderer, this._now());
    }

    this._setState(BOOT_STATES.TITLE, {
      mode: stage.mode,
      meshCount: stage.meshCount,
    });

    if (this._titleReadyMs === null) {
      this._titleReadyMs = Math.max(0, this._now() - this._bootCreatedAtMs);
    }

    if (typeof options.onShowTitleUi === 'function') {
      await Promise.resolve(
        options.onShowTitleUi({
          shell: this._shell,
          titleStage: stage,
          settings: this._shell?.settings || DEFAULT_SHELL_SETTINGS,
          saveSlots: this._shell?.saveSlots || [],
          hasValidSave: Boolean(this._shell?.hasValidSave),
        })
      );
    }

    this._emitEvent('boot:title_mounted', {
      mode: stage.mode,
      meshCount: stage.meshCount,
      titleReadyMs: this._titleReadyMs,
    });

    return {
      ok: true,
      state: this._state,
      lifecycleState: this.lifecycleState,
      shell: this._shell,
      titleStage: stage,
      metrics: this.getMetrics(),
    };
  }

  _resolveCampaignStages(options = {}) {
    if (Array.isArray(options.stages) && options.stages.length > 0) {
      return options.stages;
    }
    if (Array.isArray(this._defaultCampaignStages) && this._defaultCampaignStages.length > 0) {
      return this._defaultCampaignStages;
    }

    const hooks = {
      ...this._campaignHooks,
      ...(options.hooks || {}),
    };

    const hookMap = {
      validate_request: hooks.validateRequest,
      load_runtime_modules: hooks.loadRuntimeModules,
      build_spawn_world: hooks.buildSpawnWorld,
      hydrate_actors_and_ui: hooks.hydrateActorsAndUi,
      activate_session: hooks.activateSession,
    };

    return DEFAULT_CAMPAIGN_STAGES.map((desc) => ({
      id: desc.id,
      label: desc.label,
      weight: desc.weight,
      run: async (ctx) => {
        const fn = hookMap[desc.id];
        if (typeof fn === 'function') {
          return fn(ctx);
        }
        return { stageId: desc.id, skipped: true };
      },
    }));
  }

  _abortLoadRecord(load, reason, { markSuperseded = false } = {}) {
    if (!load) return { releasedResources: 0 };

    if (!load.aborted) {
      load.aborted = true;
      load.abortReason = reason;
      load.superseded = Boolean(markSuperseded);
      if (markSuperseded) {
        this._supersededLoadsCount += 1;
      } else {
        this._cancelledLoadsCount += 1;
      }
    }

    if (load.detachExternalSignal) {
      load.detachExternalSignal();
      load.detachExternalSignal = null;
    }

    if (!load.abortController.signal.aborted) {
      load.abortController.abort(reason);
    }

    const releasedResources = load.rollback();
    return { releasedResources };
  }

  async _disposeActiveCampaign() {
    const campaign = this._activeCampaign;
    const scope = this._activeCampaignScope;
    this._activeCampaign = null;
    this._activeCampaignScope = null;

    if (campaign && typeof campaign.dispose === 'function') {
      try {
        await Promise.resolve(campaign.dispose());
      } catch (_err) {
        // Always continue scope teardown
      }
    }
    if (scope && !scope.disposed) {
      scope.dispose();
    }
  }

  /**
   * Phase 3: Staged, cancellable campaign boot.
   *
   * Supports:
   * - Cancellation via `cancelLoading()` OR external `options.signal` (`AbortSignal`)
   * - Automatic superseding & stale-load discard if invoked while another load is active
   * - Staged progress reporting via `options.onProgress`
   * - Isolated per-load ResourceScope rollback on cancel/supersede/failure
   * - Clean TitleDioramaStage disposal strictly upon verified commit to IN_GAME
   *
   * @param {object} [request]
   * @param {object} [options]
   * @param {AbortSignal} [options.signal]
   * @param {(progressEvent: object) => void} [options.onProgress]
   * @param {Array<object>} [options.stages]
   * @param {object} [options.hooks]
   * @param {boolean} [options.disposeTitleOnEnter=true]
   * @param {boolean} [options.keepTitleDuringLoad=true]
   */
  async loadCampaign(request = {}, options = {}) {
    this._assertNotDisposed('loadCampaign');

    const effectiveOpts = {
      ...(request && typeof request === 'object' ? {
        signal: request.signal,
        onProgress: request.onProgress,
      } : {}),
      ...(options || {}),
    };

    const externalSignal = effectiveOpts.signal || null;
    const onProgress = typeof effectiveOpts.onProgress === 'function'
      ? effectiveOpts.onProgress
      : null;
    const disposeTitleOnEnter = effectiveOpts.disposeTitleOnEnter !== false;
    const keepTitleDuringLoad = effectiveOpts.keepTitleDuringLoad !== false;

    // Supersede any in-flight campaign load BEFORE starting the new epoch
    if (this._activeLoad) {
      const prevLoad = this._activeLoad;
      this._activeLoad = null;
      this._loadEpoch += 1;
      this._abortLoadRecord(prevLoad, 'LOAD_SUPERSEDED', { markSuperseded: true });
    }

    const epoch = ++this._loadEpoch;
    const transitionId = `boot_load_${epoch}_${++this._transitionSeq}`;
    const fromState = this._state;
    const startMs = this._now();

    // Fast-path: external AbortSignal already aborted before any stage runs
    if (externalSignal && externalSignal.aborted) {
      this._cancelledLoadsCount += 1;
      this._staleLoadsDiscardedCount += 1;
      if (this._state !== BOOT_STATES.TITLE && this._state !== BOOT_STATES.DISPOSED) {
        this._ensureTitleStageMounted();
        this._setState(BOOT_STATES.TITLE, { transitionId, aborted: true });
      }
      return Object.freeze({
        ok: false,
        aborted: true,
        stale: false,
        code: 'LOAD_CANCELLED',
        reason: externalSignal.reason || 'SIGNAL_ALREADY_ABORTED',
        epoch,
        transitionId,
        fromState,
        toState: this._state,
        campaign: null,
        durationMs: Math.max(0, this._now() - startMs),
      });
    }

    if (!this._shell && effectiveOpts.autoPreload !== false) {
      await this.preloadShell();
      if (this._disposed || epoch !== this._loadEpoch) {
        this._staleLoadsDiscardedCount += 1;
        return Object.freeze({
          ok: false,
          aborted: true,
          stale: true,
          code: 'LOAD_SUPERSEDED',
          reason: 'SUPERSEDED_DURING_PRELOAD',
          epoch,
          transitionId,
          fromState,
          toState: this._state,
          campaign: null,
          durationMs: Math.max(0, this._now() - startMs),
        });
      }
    }

    if (!keepTitleDuringLoad) {
      this._disposeTitleStage();
    }

    const abortController = new AbortController();
    const loadScope = this._rootScope.createChildScope(`campaign_load_${epoch}`);
    const stageCleanups = [];
    const stageArtifacts = {};
    let rolledBack = false;

    const loadRecord = {
      epoch,
      transitionId,
      request,
      abortController,
      scope: loadScope,
      aborted: false,
      superseded: false,
      abortReason: null,
      detachExternalSignal: null,
      rollback() {
        if (rolledBack) return 0;
        rolledBack = true;
        const preStats = loadScope.disposed ? { activeHandles: 0 } : loadScope.getStats();
        let released = preStats.activeHandles;
        for (let i = stageCleanups.length - 1; i >= 0; i -= 1) {
          try {
            stageCleanups[i]();
            released += 1;
          } catch (_err) {
            // Isolate rollback callback errors
          }
        }
        stageCleanups.length = 0;
        if (!loadScope.disposed) {
          loadScope.dispose();
        }
        return released;
      },
    };

    const isStaleOrAborted = () => (
      this._disposed ||
      epoch !== this._loadEpoch ||
      loadRecord.aborted ||
      abortController.signal.aborted
    );

    if (externalSignal) {
      const onExternalAbort = () => {
        const wasCurrent = this._activeLoad === loadRecord;
        if (wasCurrent) {
          this._activeLoad = null;
          this._activeTransitionId = null;
          this._loadEpoch += 1;
        }
        this._abortLoadRecord(loadRecord, externalSignal.reason || 'SIGNAL_ABORTED', {
          markSuperseded: false,
        });
        if (wasCurrent && !this._disposed) {
          if (this._activeCampaign || this._activeCampaignScope) {
            void this._disposeActiveCampaign();
          }
          this._ensureTitleStageMounted();
          this._setState(BOOT_STATES.TITLE, {
            transitionId,
            reason: 'SIGNAL_ABORTED',
          });
          this._emitEvent('boot:campaign_cancelled', {
            epoch,
            transitionId,
            reason: loadRecord.abortReason,
          });
        }
      };
      externalSignal.addEventListener('abort', onExternalAbort, { once: true });
      loadRecord.detachExternalSignal = () => {
        externalSignal.removeEventListener('abort', onExternalAbort);
      };
    }

    this._activeLoad = loadRecord;
    this._activeTransitionId = transitionId;
    this._setState(BOOT_STATES.LOADING_CAMPAIGN, {
      epoch,
      transitionId,
      mode: request?.mode || (request?.slotId ? 'load_slot' : 'new_campaign'),
    });

    const stages = this._resolveCampaignStages(effectiveOpts);
    const totalWeight = stages.reduce(
      (acc, st) => acc + (Number.isFinite(st.weight) && st.weight > 0 ? st.weight : 1),
      0
    ) || 1;

    let completedWeight = 0;

    try {
      for (let idx = 0; idx < stages.length; idx += 1) {
        if (isStaleOrAborted()) {
          break;
        }

        const stage = stages[idx];
        const stageId = String(stage.id || `stage_${idx + 1}`);
        const stageLabel = String(stage.label || stageId);
        const stageWeight = Number.isFinite(stage.weight) && stage.weight > 0 ? stage.weight : 1;

        this._notifyProgress(
          Object.freeze({
            epoch,
            transitionId,
            stageId,
            stageLabel,
            stageIndex: idx,
            totalStages: stages.length,
            phase: 'start',
            progress: Math.min(0.99, completedWeight / totalWeight),
            detail: null,
          }),
          onProgress
        );

        const stageCtx = {
          epoch,
          transitionId,
          request,
          shell: this._shell,
          signal: abortController.signal,
          scope: loadScope,
          artifacts: stageArtifacts,
          isCancelled: isStaleOrAborted,
          /**
           * Safe resource tracker: disposes immediately if the load was already
           * cancelled/superseded, preventing late leaks from uncooperative async work.
           */
          track(resource, meta = {}) {
            if (isStaleOrAborted() || loadScope.disposed) {
              safeDisposeValue(resource);
              return null;
            }
            return loadScope.retain(resource, meta);
          },
          onRollback(cleanupFn) {
            if (typeof cleanupFn !== 'function') return;
            if (isStaleOrAborted() || rolledBack) {
              safeDisposeValue(cleanupFn);
              return;
            }
            stageCleanups.push(cleanupFn);
          },
          reportProgress: (localRatio, detail = null) => {
            if (isStaleOrAborted()) return;
            const clamped = Math.max(0, Math.min(1, Number(localRatio) || 0));
            const overall = (completedWeight + stageWeight * clamped) / totalWeight;
            this._notifyProgress(
              Object.freeze({
                epoch,
                transitionId,
                stageId,
                stageLabel,
                stageIndex: idx,
                totalStages: stages.length,
                phase: 'progress',
                progress: Math.min(0.99, overall),
                detail,
              }),
              onProgress
            );
          },
        };

        const stageOutput = typeof stage.run === 'function'
          ? await Promise.resolve(stage.run(stageCtx))
          : null;

        // Post-await stale/cancellation barrier: discard & dispose late results immediately!
        if (isStaleOrAborted()) {
          if (typeof stage.cleanup === 'function') {
            try {
              stage.cleanup(stageOutput, stageCtx);
            } catch (_err) {
              // Isolate stage cleanup errors
            }
          }
          safeDisposeValue(stageOutput);
          break;
        }

        if (typeof stage.cleanup === 'function') {
          stageCleanups.push(() => stage.cleanup(stageOutput, stageCtx));
        }

        stageArtifacts[stageId] = stageOutput;
        completedWeight += stageWeight;

        this._notifyProgress(
          Object.freeze({
            epoch,
            transitionId,
            stageId,
            stageLabel,
            stageIndex: idx,
            totalStages: stages.length,
            phase: 'complete',
            progress: Math.min(1, completedWeight / totalWeight),
            detail: null,
          }),
          onProgress
        );
      }

      // Final commit barrier: reject stale/aborted load before mutating runtime state
      if (isStaleOrAborted()) {
        loadRecord.rollback();
        if (loadRecord.detachExternalSignal) {
          loadRecord.detachExternalSignal();
          loadRecord.detachExternalSignal = null;
        }
        this._staleLoadsDiscardedCount += 1;

        const code = loadRecord.superseded ? 'LOAD_SUPERSEDED' : 'LOAD_CANCELLED';
        return Object.freeze({
          ok: false,
          aborted: true,
          stale: epoch !== this._loadEpoch || loadRecord.superseded,
          code,
          reason: loadRecord.abortReason || code,
          epoch,
          transitionId,
          fromState,
          toState: this._state,
          campaign: null,
          durationMs: Math.max(0, this._now() - startMs),
        });
      }

      // All stages completed for the active non-stale epoch -> commit!
      if (loadRecord.detachExternalSignal) {
        loadRecord.detachExternalSignal();
        loadRecord.detachExternalSignal = null;
      }

      // Dispose any prior campaign if loading directly from IN_GAME
      if (this._activeCampaign || this._activeCampaignScope) {
        await this._disposeActiveCampaign();
      }

      // Dispose lightweight TitleDioramaStage before entering formal gameplay
      let titleDisposeReport = null;
      if (disposeTitleOnEnter && this._titleStage) {
        titleDisposeReport = this._disposeTitleStage();
      }

      const lastStage = stages[stages.length - 1];
      const lastStageId = lastStage ? String(lastStage.id || `stage_${stages.length}`) : null;
      const explicitSession = stageArtifacts.activate_session || (lastStageId ? stageArtifacts[lastStageId] : null);

      const campaign =
        explicitSession && typeof explicitSession === 'object' && explicitSession.skipped !== true
          ? explicitSession
          : {
              epoch,
              transitionId,
              request,
              artifacts: stageArtifacts,
              scope: loadScope,
            };

      this._activeLoad = null;
      this._activeTransitionId = null;
      this._activeCampaign = campaign;
      this._activeCampaignScope = loadScope;
      this._completedCampaignLoadsCount += 1;

      const durationMs = Math.max(0, this._now() - startMs);
      this._lastCampaignLoadMs = durationMs;

      this._setState(BOOT_STATES.IN_GAME, {
        epoch,
        transitionId,
        durationMs,
      });

      this._emitEvent('boot:campaign_loaded', {
        epoch,
        transitionId,
        durationMs,
        titleDisposed: Boolean(titleDisposeReport),
      });

      return Object.freeze({
        ok: true,
        aborted: false,
        stale: false,
        code: 'OK',
        epoch,
        transitionId,
        fromState,
        toState: this._state,
        campaign,
        artifacts: stageArtifacts,
        titleDisposeReport,
        durationMs,
      });
    } catch (err) {
      // Distinguish AbortError from real stage failure
      const isAbortErr =
        isStaleOrAborted() ||
        err?.name === 'AbortError' ||
        err?.code === 'ABORT_ERR';

      const wasCurrent = this._activeLoad === loadRecord;
      if (wasCurrent) {
        this._activeLoad = null;
        this._activeTransitionId = null;
      }

      if (loadRecord.detachExternalSignal) {
        loadRecord.detachExternalSignal();
        loadRecord.detachExternalSignal = null;
      }

      loadRecord.rollback();

      if (isAbortErr) {
        this._staleLoadsDiscardedCount += 1;
        if (wasCurrent && !this._disposed) {
          if (this._activeCampaign || this._activeCampaignScope) {
            await this._disposeActiveCampaign();
          }
          this._ensureTitleStageMounted();
          this._setState(BOOT_STATES.TITLE, {
            epoch,
            transitionId,
            aborted: true,
          });
        }
        const code = loadRecord.superseded ? 'LOAD_SUPERSEDED' : 'LOAD_CANCELLED';
        return Object.freeze({
          ok: false,
          aborted: true,
          stale: epoch !== this._loadEpoch || loadRecord.superseded,
          code,
          reason: loadRecord.abortReason || err?.message || code,
          epoch,
          transitionId,
          fromState,
          toState: this._state,
          campaign: null,
          durationMs: Math.max(0, this._now() - startMs),
        });
      }

      // Real stage error: return safely to TITLE state with zero leaks
      if (wasCurrent && !this._disposed) {
        if (this._activeCampaign || this._activeCampaignScope) {
          await this._disposeActiveCampaign();
        }
        this._ensureTitleStageMounted();
        this._setState(BOOT_STATES.TITLE, {
          epoch,
          transitionId,
          failed: true,
          errorMessage: err instanceof Error ? err.message : String(err),
        });
      }

      this._emitEvent('boot:campaign_failed', {
        epoch,
        transitionId,
        message: err instanceof Error ? err.message : String(err),
      });

      if (effectiveOpts.throwOnError === true) {
        throw err;
      }

      return Object.freeze({
        ok: false,
        aborted: false,
        stale: false,
        code: 'LOAD_FAILED',
        message: err instanceof Error ? err.message : String(err),
        error: err,
        epoch,
        transitionId,
        fromState,
        toState: this._state,
        campaign: null,
        durationMs: Math.max(0, this._now() - startMs),
      });
    }
  }

  /**
   * Abort any in-flight campaign boot cleanly, roll back all staged resources,
   * and return safely to TITLE state with zero leaked handles.
   */
  async cancelLoading(reason = 'USER_CANCELLED') {
    if (this._disposed) {
      return Object.freeze({
        ok: true,
        cancelled: false,
        state: BOOT_STATES.DISPOSED,
        releasedResources: 0,
      });
    }

    const active = this._activeLoad;
    if (!active) {
      if (this._state === BOOT_STATES.LOADING_CAMPAIGN || this._state === BOOT_STATES.CANCELLING) {
        this._ensureTitleStageMounted();
        this._setState(BOOT_STATES.TITLE, { reason });
      }
      return Object.freeze({
        ok: true,
        cancelled: false,
        cancelledEpoch: null,
        state: this._state,
        releasedResources: 0,
      });
    }

    this._setState(BOOT_STATES.CANCELLING, {
      epoch: active.epoch,
      transitionId: active.transitionId,
      reason,
    });

    // Invalidate epoch immediately so no late stage completion can commit
    this._activeLoad = null;
    this._activeTransitionId = null;
    this._loadEpoch += 1;

    const { releasedResources } = this._abortLoadRecord(active, reason, {
      markSuperseded: false,
    });

    // Enforce Lifecycle invariant: TITLE_SCREEN owns no formal WorldSession
    if (this._activeCampaign || this._activeCampaignScope) {
      await this._disposeActiveCampaign();
    }

    // Ensure lightweight TitleDioramaStage is active and clean in TITLE state
    this._ensureTitleStageMounted();
    this._setState(BOOT_STATES.TITLE, {
      cancelledEpoch: active.epoch,
      reason,
      releasedResources,
    });

    this._emitEvent('boot:campaign_cancelled', {
      epoch: active.epoch,
      transitionId: active.transitionId,
      reason,
      releasedResources,
    });

    return Object.freeze({
      ok: true,
      cancelled: true,
      cancelledEpoch: active.epoch,
      reason,
      state: this._state,
      lifecycleState: this.lifecycleState,
      releasedResources,
    });
  }

  /**
   * Cleanly exit an active campaign (or cancel an in-flight load) and return to TITLE.
   */
  async returnToTitle(options = {}) {
    this._assertNotDisposed('returnToTitle');
    if (this._activeLoad) {
      await this.cancelLoading('RETURN_TO_TITLE');
    }
    if (this._activeCampaign || this._activeCampaignScope) {
      await this._disposeActiveCampaign();
    }
    return this.showTitle(options);
  }

  /**
   * Phase-routed master frame dispatch (P0-02):
   * - TITLE / LOADING_CAMPAIGN: renders ONLY TitleDioramaStage.renderIfDirty()
   *   (0 World Ticks, 0 NPC Ticks, 0 Chunk Builds).
   * - IN_GAME: invokes activeCampaign.frame(nowMs) or onGameFrame(nowMs).
   */
  stepFrame(renderer = null, nowMs = this._now(), options = {}) {
    if (this._disposed) {
      return { phase: BOOT_STATES.DISPOSED, rendered: false };
    }

    if (
      this._state === BOOT_STATES.TITLE ||
      this._state === BOOT_STATES.LOADING_CAMPAIGN
    ) {
      const stageResult = this._titleStage
        ? this._titleStage.renderIfDirty(renderer, nowMs)
        : { rendered: false, reason: 'NO_TITLE_STAGE', drawCalls: 0 };
      return {
        phase: this._state,
        ...stageResult,
        worldTicks: 0,
        npcTicks: 0,
        chunkBuilds: 0,
      };
    }

    if (this._state === BOOT_STATES.IN_GAME) {
      if (typeof options.onGameFrame === 'function') {
        options.onGameFrame(nowMs, this._activeCampaign);
      } else if (this._activeCampaign && typeof this._activeCampaign.frame === 'function') {
        this._activeCampaign.frame(nowMs);
      }
      this._worldTicks += 1;
      return {
        phase: BOOT_STATES.IN_GAME,
        rendered: true,
        worldTicks: this._worldTicks,
      };
    }

    return {
      phase: this._state,
      rendered: false,
      worldTicks: 0,
      npcTicks: 0,
      chunkBuilds: 0,
    };
  }

  /**
   * Assert all WP-01-01 title-stage performance and isolation invariants.
   */
  assertTitleInvariants() {
    if (this._state !== BOOT_STATES.TITLE) {
      throw new Error(`Expected state TITLE, got ${this._state}`);
    }
    if (this._activeCampaign !== null) {
      throw new Error('Title stage must not own an active campaign session');
    }
    if (!this._titleStage || this._titleStage.disposed) {
      throw new Error('Title stage must have an active non-disposed TitleDioramaStage');
    }
    const stageMetrics = this._titleStage.getMetrics();
    if (this._worldTicks !== 0 || stageMetrics.worldTicks !== 0) {
      throw new Error(`Title stage worldTicks must be 0 (got ${this._worldTicks}/${stageMetrics.worldTicks})`);
    }
    if (this._npcTicks !== 0 || stageMetrics.npcTicks !== 0) {
      throw new Error(`Title stage npcTicks must be 0 (got ${this._npcTicks}/${stageMetrics.npcTicks})`);
    }
    if (this._chunkBuilds !== 0 || stageMetrics.chunkBuilds !== 0) {
      throw new Error(`Title stage chunkBuilds must be 0 (got ${this._chunkBuilds}/${stageMetrics.chunkBuilds})`);
    }
    if (this._iconRasterizations !== 0 || stageMetrics.iconRasterizations !== 0) {
      throw new Error('Title stage iconRasterizations must be 0');
    }
    if (stageMetrics.meshCount > TITLE_STAGE_BUDGETS.maxMeshes) {
      throw new Error(
        `Title stage meshCount (${stageMetrics.meshCount}) exceeds budget (${TITLE_STAGE_BUDGETS.maxMeshes})`
      );
    }
    if (stageMetrics.estimatedDrawCalls > TITLE_STAGE_BUDGETS.maxDrawCalls) {
      throw new Error(
        `Title stage drawCalls (${stageMetrics.estimatedDrawCalls}) exceeds budget (${TITLE_STAGE_BUDGETS.maxDrawCalls})`
      );
    }
    return true;
  }

  getMetrics() {
    const titleMetrics = this._titleStage ? this._titleStage.getMetrics() : null;
    const rootScopeStats = this._rootScope.getStats();
    const activeCampaignResources = this._activeCampaignScope && !this._activeCampaignScope.disposed
      ? this._activeCampaignScope.getStats().activeHandles
      : 0;
    const activeLoadResources = this._activeLoad?.scope && !this._activeLoad.scope.disposed
      ? this._activeLoad.scope.getStats().activeHandles
      : 0;

    return Object.freeze({
      id: this._id,
      state: this._state,
      lifecycleState: this.lifecycleState,
      shellPreloaded: Boolean(this._shell),
      shellPreloadMs: this._shellPreloadMs,
      titleReadyMs: this._titleReadyMs,
      lastCampaignLoadMs: this._lastCampaignLoadMs,
      worldTicks: this._worldTicks,
      npcTicks: this._npcTicks,
      chunkBuilds: this._chunkBuilds,
      iconRasterizations: this._iconRasterizations,
      loadEpoch: this._loadEpoch,
      isLoading: this.isLoading,
      hasActiveCampaign: this._activeCampaign !== null,
      cancelledLoadsCount: this._cancelledLoadsCount,
      supersededLoadsCount: this._supersededLoadsCount,
      staleLoadsDiscardedCount: this._staleLoadsDiscardedCount,
      completedCampaignLoadsCount: this._completedCampaignLoadsCount,
      titleStage: titleMetrics,
      activeResources:
        rootScopeStats.activeHandles +
        activeCampaignResources +
        activeLoadResources +
        (titleMetrics ? titleMetrics.activeResources : 0),
    });
  }

  getTelemetry() {
    return this.getMetrics();
  }

  /**
   * Deterministically tear down all in-flight loads, active campaign, title stage,
   * listeners, and tracked ResourceScopes. Idempotent.
   */
  async dispose() {
    if (this._disposed) return;

    if (this._activeLoad) {
      const active = this._activeLoad;
      this._activeLoad = null;
      this._activeTransitionId = null;
      this._loadEpoch += 1;
      this._abortLoadRecord(active, 'COORDINATOR_DISPOSED', { markSuperseded: false });
    }

    await this._disposeActiveCampaign();
    this._disposeTitleStage();

    this._setState(BOOT_STATES.DISPOSED, { reason: 'dispose' });
    this._disposed = true;
    this._shell = null;
    this._shellPreloadPromise = null;
    this._stateListeners.clear();
    this._progressListeners.clear();

    if (!this._rootScope.disposed) {
      this._rootScope.dispose();
    }
  }
}

export function createBootCoordinator(options = {}) {
  return new BootCoordinator(options);
}
