/**
 * @file src/dev/creatureCompareMode.js
 * Side-by-side 3D comparison review controller for creature buckets inside
 * `asset-viewer.html`:
 * - Bucket-1: 57 legacy-vs-Cloud-Repo creature pairs
 * - CR-01..04: 60 main-vs-from-scratch Cloud-Repo rebuilt creature pairs
 *   staged cleanly under `src/dev/cr0104_shadow/` (19/19 bare-back mounts).
 *
 * - Renders Left Pedestal and Right Pedestal at 1:1 scale with adaptive
 *   non-colliding spacing, 0.25m floor grid, and identical camera.
 * - Drives BOTH rigs in frame-locked sync using the real Showcase motion stack
 *   (MotionStageV2, ExtendedCreatureCueDriver, ShowcaseAnatomicalStabilizer,
 *   ShowcaseSoftIkRig, CreaturePoseCrossfader, LivingEyeController).
 * - Persists 3-way verdicts (`keep_legacy` / `keep_cloud` / `keep_both`) and
 *   optional notes per bucket in localStorage and exports structured JSON.
 */

import * as THREE from 'three';
import {
  BUCKET1_HOST_PACK_IDS,
  getBucket1ComparisonPairs,
} from '../content/packs/fauna/bucket1CloudRepoDelegate.js';
import {
  CR0104_HOST_PACK_IDS,
  CR0104_SOURCE_COMMIT,
  buildCr0104ComparisonPairs,
} from './cr0104_shadow/cr0104ShadowCatalog.js';
import { previewClips, previewTiming } from './MotionPreview.js';
import {
  CreaturePoseCrossfader,
  ExtendedCreatureCueDriver,
  ShowcaseAnatomicalStabilizer,
  attachLivingEyeController,
  getCladeShowcaseActions,
} from './showcase/Turn24ShowcaseExtensions.js';
import { ShowcaseSoftIkRig } from './showcase/ShowcaseSoftIk.js';
import {
  MotionStageV2,
  PRESENTATION_MODES,
  getRegisteredMotionProgramV2,
} from './showcase/MotionStageV2.js';
import { isEditableKeyTarget } from './showcase/ShowcaseUxPolish.js';

export const COMPARE_STORAGE_KEY = 'cinder_crown_bucket1_compare_v1';
export const COMPARE_EXPORT_SCHEMA = 'bucket1_creature_verdicts_v1';
export const CR0104_COMPARE_STORAGE_KEY = 'cinder_crown_cr0104_compare_v1';
export const CR0104_COMPARE_EXPORT_SCHEMA = 'cr0104_creature_verdicts_v1';
export const DEFAULT_COMPARE_BUCKET_ID = 'bucket1';

export const COMPARE_BUCKETS = Object.freeze([
  Object.freeze({
    id: 'bucket1',
    label: 'Bucket-1 (57)',
    shortLabel: 'Bucket-1',
    expectedCount: 57,
    storageKey: COMPARE_STORAGE_KEY,
    exportSchema: COMPARE_EXPORT_SCHEMA,
    exportPrefix: 'bucket1-creature-verdicts',
    leftTag: '老版',
    rightTag: '新版 Cloud',
    loadingStatus: '正在加载 57 组生物双版对比素材...',
  }),
  Object.freeze({
    id: 'cr0104',
    label: 'CR-01~04 重制 (60)',
    shortLabel: 'CR-01~04',
    expectedCount: 60,
    storageKey: CR0104_COMPARE_STORAGE_KEY,
    exportSchema: CR0104_COMPARE_EXPORT_SCHEMA,
    exportPrefix: 'cr0104-creature-verdicts',
    leftTag: '现网 Main',
    rightTag: '新版 CR-01~04',
    loadingStatus: '正在加载 60 组 CR-01~04 重制生物对比素材...',
  }),
]);

export const COMPARE_BUCKET_IDS = Object.freeze(COMPARE_BUCKETS.map((b) => b.id));
const COMPARE_BUCKET_BY_ID = new Map(COMPARE_BUCKETS.map((b) => [b.id, b]));

export function getCompareBucketSpec(bucketId = DEFAULT_COMPARE_BUCKET_ID) {
  return COMPARE_BUCKET_BY_ID.get(bucketId) || COMPARE_BUCKETS[0];
}

export function parseCompareBucketFromSearch(search = '') {
  const qs = new URLSearchParams(String(search || ''));
  const rawBucket = String(qs.get('bucket') || qs.get('compareBucket') || '').trim().toLowerCase();
  const rawCompare60 = String(qs.get('compare60') || qs.get('cr0104') || '').trim().toLowerCase();
  const rawPreset = String(qs.get('preset') || '').trim().toLowerCase();
  const rawCompare = String(qs.get('compare') || '').trim().toLowerCase();
  if (
    rawBucket === 'cr0104' ||
    rawCompare60 === '1' ||
    rawCompare60 === 'true' ||
    rawPreset === 'compare60' ||
    rawPreset === 'cr0104' ||
    rawCompare === 'cr0104' ||
    rawCompare === '60'
  ) {
    return { autoEnter: true, bucketId: 'cr0104' };
  }
  if (rawBucket === 'bucket1') {
    return { autoEnter: false, bucketId: 'bucket1' };
  }
  return { autoEnter: false, bucketId: DEFAULT_COMPARE_BUCKET_ID };
}

export const VERDICT_OPTIONS = Object.freeze([
  Object.freeze({ id: 'keep_legacy', label: '保留老版', shortLabel: '老版', shortcut: '1' }),
  Object.freeze({ id: 'keep_cloud', label: '保留新版 (Cloud)', shortLabel: '新版', shortcut: '2' }),
  Object.freeze({ id: 'keep_both', label: '两者都保留', shortLabel: '都保留', shortcut: '3' }),
]);

export const VERDICT_FILTER_OPTIONS = Object.freeze([
  Object.freeze({ id: 'all', label: '全部' }),
  Object.freeze({ id: 'undecided', label: '未评' }),
  Object.freeze({ id: 'keep_legacy', label: '老版' }),
  Object.freeze({ id: 'keep_cloud', label: '新版' }),
  Object.freeze({ id: 'keep_both', label: '都保留' }),
]);

export const COMPARE_ACTIONS = Object.freeze([
  Object.freeze({
    key: 'idle',
    label: '待机',
    candidates: Object.freeze(['idle', 'idle_alert', 'idle_heavy_breathe']),
    cueFallback: 'idle',
  }),
  Object.freeze({
    key: 'walk',
    label: '行走',
    candidates: Object.freeze(['walk', 'walk_cycle', 'quadruped_walk', 'humanoid_walk', 'avian_stride_walk']),
    cueFallback: 'walk',
  }),
  Object.freeze({
    key: 'run',
    label: '奔跑',
    candidates: Object.freeze(['run', 'gallop', 'trot', 'run_sprint', 'quadruped_gallop_rotary', 'humanoid_run']),
    cueFallback: 'run',
  }),
  Object.freeze({
    key: 'attack',
    label: '攻击',
    candidates: Object.freeze([
      'attack',
      'attack_bite',
      'attack_charge',
      'attack_claw_l',
      'attack_horn',
      'attack_smash',
      'attack_slash',
    ]),
    cueFallback: 'attack',
  }),
  Object.freeze({
    key: 'hit',
    label: '受击',
    candidates: Object.freeze(['hit_flinch', 'hit_react', 'stagger', 'hit_flinch_recoil', 'flinch', 'hit']),
    cueFallback: 'hit_flinch',
  }),
  Object.freeze({
    key: 'death',
    label: '死亡',
    candidates: Object.freeze(['death', 'stagger_death_collapse', 'death_terminal', 'die']),
    cueFallback: 'death',
  }),
]);

export const COMPARE_SPEEDS = Object.freeze([0.5, 1]);

const VALID_VERDICT_SET = new Set(VERDICT_OPTIONS.map((v) => v.id));
const COMPARE_ACTION_BY_KEY = new Map(COMPARE_ACTIONS.map((a) => [a.key, a]));

export function normalizeVerdictDecision(value) {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  return VALID_VERDICT_SET.has(trimmed) ? trimmed : null;
}

export function loadVerdictsFromStorage(
  storage = typeof window !== 'undefined' ? window.localStorage : null,
  bucketId = DEFAULT_COMPARE_BUCKET_ID
) {
  const out = {};
  if (!storage || typeof storage.getItem !== 'function') return out;
  const spec = getCompareBucketSpec(bucketId);
  try {
    const raw = storage.getItem(spec.storageKey);
    if (!raw) return out;
    const parsed = JSON.parse(raw);
    const source = parsed && typeof parsed === 'object' && parsed.verdicts && typeof parsed.verdicts === 'object'
      ? parsed.verdicts
      : parsed;
    if (!source || typeof source !== 'object' || Array.isArray(source)) return out;
    for (const [legacyId, rec] of Object.entries(source)) {
      if (typeof legacyId !== 'string' || !legacyId) continue;
      if (typeof rec === 'string') {
        const decision = normalizeVerdictDecision(rec);
        if (decision) out[legacyId] = { decision, note: '' };
      } else if (rec && typeof rec === 'object') {
        const decision = normalizeVerdictDecision(rec.decision);
        const note = typeof rec.note === 'string' ? rec.note : '';
        if (decision || note.trim()) {
          out[legacyId] = { decision, note };
        }
      }
    }
  } catch (_err) {
    // Ignore corrupt localStorage entries cleanly.
  }
  return out;
}

export function saveVerdictsToStorage(
  verdictsMap,
  storage = typeof window !== 'undefined' ? window.localStorage : null,
  bucketId = DEFAULT_COMPARE_BUCKET_ID
) {
  if (!storage || typeof storage.setItem !== 'function') return false;
  const spec = getCompareBucketSpec(bucketId);
  try {
    const clean = {};
    for (const [legacyId, rec] of Object.entries(verdictsMap || {})) {
      if (!legacyId || !rec || typeof rec !== 'object') continue;
      const decision = normalizeVerdictDecision(rec.decision);
      const note = typeof rec.note === 'string' ? rec.note : '';
      if (decision || note.trim()) {
        clean[legacyId] = { decision, note };
      }
    }
    storage.setItem(spec.storageKey, JSON.stringify({ schema: spec.exportSchema, verdicts: clean }));
    return true;
  } catch (_err) {
    return false;
  }
}

export function summarizeVerdicts(pairs, verdictsMap = {}) {
  const list = Array.isArray(pairs) ? pairs : [];
  const summary = {
    keep_legacy: 0,
    keep_cloud: 0,
    keep_both: 0,
    undecided: 0,
  };
  for (let i = 0; i < list.length; i += 1) {
    const p = list[i];
    const decision = normalizeVerdictDecision(verdictsMap?.[p.legacyId]?.decision);
    if (decision) {
      summary[decision] += 1;
    } else {
      summary.undecided += 1;
    }
  }
  const decidedCount = summary.keep_legacy + summary.keep_cloud + summary.keep_both;
  return {
    totalPairs: list.length,
    decidedCount,
    summary,
  };
}

export function buildVerdictExportPayload(
  pairs,
  verdictsMap = {},
  { generatedAt = new Date().toISOString(), bucketId = DEFAULT_COMPARE_BUCKET_ID } = {}
) {
  const spec = getCompareBucketSpec(bucketId);
  const list = Array.isArray(pairs) ? pairs : [];
  const { totalPairs, decidedCount, summary } = summarizeVerdicts(list, verdictsMap);
  const isCr0104 = spec.id === 'cr0104';
  const verdicts = list.map((pair) => {
    const rec = verdictsMap?.[pair.legacyId];
    const base = {
      legacyId: pair.legacyId,
      cloudId: pair.cloudId,
      decision: normalizeVerdictDecision(rec?.decision),
      note: typeof rec?.note === 'string' ? rec.note.trim() : '',
    };
    if (isCr0104) {
      return {
        ...base,
        wave: pair.wave || null,
        sourceFile: pair.sourceFile || null,
        shadowFile: pair.shadowFile || null,
        isMount: Boolean(pair.isMount),
      };
    }
    return base;
  });
  const payload = {
    schema: spec.exportSchema,
    generatedAt,
    totalPairs,
    decidedCount,
    summary,
    verdicts,
  };
  if (isCr0104) {
    payload.bucket = spec.id;
    payload.sourceCommit = CR0104_SOURCE_COMMIT;
  }
  return payload;
}

export function formatVerdictExportFilename(date = new Date(), bucketId = DEFAULT_COMPARE_BUCKET_ID) {
  const spec = getCompareBucketSpec(bucketId);
  const d = date instanceof Date && !Number.isNaN(date.getTime()) ? date : new Date();
  const y = String(d.getFullYear());
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${spec.exportPrefix}-${y}${m}${day}.json`;
}

export function filterComparisonPairs(pairs, verdictsMap = {}, filterId = 'all') {
  const list = Array.isArray(pairs) ? pairs : [];
  if (!filterId || filterId === 'all') return list.slice();
  return list.filter((pair) => {
    const decision = normalizeVerdictDecision(verdictsMap?.[pair.legacyId]?.decision);
    if (filterId === 'undecided') return !decision;
    return decision === filterId;
  });
}

/**
 * Compute adaptive symmetric dual-pedestal spacing & camera framing so large
 * mounts never collide and small critters fill the stage crisply at 1:1 scale.
 */
export function computeDualPedestalLayout(legacySize, cloudSize, aspect = 1.6) {
  const lw = Math.max(0.25, Number(legacySize?.x) || 0.6);
  const lh = Math.max(0.25, Number(legacySize?.y) || 0.8);
  const ld = Math.max(0.25, Number(legacySize?.z) || 0.6);

  const cw = Math.max(0.25, Number(cloudSize?.x) || 0.6);
  const ch = Math.max(0.25, Number(cloudSize?.y) || 0.8);
  const cd = Math.max(0.25, Number(cloudSize?.z) || 0.6);

  const maxWidth = Math.max(lw, cw);
  const maxHeight = Math.max(lh, ch);
  const maxDepth = Math.max(ld, cd);

  // Center-to-center spacing adapts to max(legacyWidth, cloudWidth) + 0.9m.
  const centerDistance = maxWidth + 0.9;
  const halfSpacing = centerDistance * 0.5;
  const pedestalRadius = Math.min(halfSpacing - 0.12, Math.max(0.36, Math.max(maxWidth, maxDepth) * 0.58));

  const totalSpanX = halfSpacing * 2 + maxWidth;
  const totalSpanY = maxHeight;
  const safeAspect = Math.max(0.55, Number(aspect) || 1.6);
  const vFovRad = (42 * Math.PI) / 180;
  const hFovRad = 2 * Math.atan(Math.tan(vFovRad * 0.5) * safeAspect);

  const distByWidth = (totalSpanX * 0.64) / Math.max(0.18, Math.tan(hFovRad * 0.5));
  const distByHeight = (totalSpanY * 0.78) / Math.max(0.18, Math.tan(vFovRad * 0.5));
  const distance = Math.max(2.1, Math.min(28, Math.max(distByWidth, distByHeight) + maxDepth * 0.55));

  return {
    spacing: halfSpacing,
    centerDistance,
    pedestalRadius,
    maxWidth,
    maxHeight,
    maxDepth,
    targetY: Math.max(0.24, maxHeight * 0.44),
    distance,
    yaw: 0.22,
    pitch: 0.24,
  };
}

function resolveActionOnRig(actionKey, rig) {
  const def = COMPARE_ACTION_BY_KEY.get(actionKey) || COMPARE_ACTIONS[0];
  const candidates = def.candidates;

  if (rig.motionStageV2) {
    for (let i = 0; i < candidates.length; i += 1) {
      const cand = candidates[i];
      if (rig.motionStageV2.isV2Action?.(cand, { hasPreviewGauge: false })) {
        return { clipKey: cand, mode: 'v2' };
      }
    }
  }

  for (let i = 0; i < candidates.length; i += 1) {
    const cand = candidates[i];
    if (rig.nativeKeySet.has(cand)) {
      return { clipKey: cand, mode: 'native' };
    }
  }

  for (let i = 0; i < candidates.length; i += 1) {
    const cand = candidates[i];
    if (rig.extendedKeySet.has(cand)) {
      return { clipKey: cand, mode: 'cue' };
    }
  }

  if (actionKey === 'hit' || actionKey === 'death') {
    return { clipKey: def.cueFallback, mode: 'cue' };
  }

  return { clipKey: def.key, mode: typeof rig.handle?.animate === 'function' ? 'native' : 'cue' };
}

export class CreatureCompareMode {
  constructor(viewer, { convertHandleToThreeGroup, lightPresets = [] } = {}) {
    this.viewer = viewer;
    this._convertHandleToThreeGroup = convertHandleToThreeGroup;
    this._lightPresets = lightPresets;

    this.active = false;
    this._loadingPacks = false;
    this._renderToken = 0;

    const urlBucketHint =
      typeof window !== 'undefined' ? parseCompareBucketFromSearch(window.location?.search) : { autoEnter: false, bucketId: DEFAULT_COMPARE_BUCKET_ID };
    this.activeBucketId = urlBucketHint.bucketId;
    this._bucketPairsCache = new Map();
    this._lastLegacyIdByBucket = new Map();

    this.pairs = [];
    this.filteredPairs = [];
    this.verdicts = loadVerdictsFromStorage(undefined, this.activeBucketId);
    this.activeFilter = 'all';
    this.currentLegacyId = null;

    this.activeAction = 'idle';
    this.paused = false;
    this.speed = 1;
    this.blinkEnabled = true;
    this.noteOpen = false;

    this.clipTime = 0;
    this.surfaceTime = 0;

    this.stageGroup = null;
    this.leftRig = null;
    this.rightRig = null;
    this.currentLayout = null;
    this._pedestalMaterials = [];
    this._pedestalGeometries = [];

    this._savedViewerState = null;
    this._projVec = new THREE.Vector3();
    this._cleanups = [];

    this._bindDom();

    if (urlBucketHint.autoEnter && typeof window !== 'undefined') {
      queueMicrotask(() => {
        if (!this.active) {
          void this.enter({ bucketId: urlBucketHint.bucketId });
        }
      });
    }
  }

  _ensureBucketSwitcherUi() {
    if (typeof document === 'undefined') return null;
    let group = document.getElementById('compare-bucket-group');
    if (group) return group;
    const sidebar = document.getElementById('compare-sidebar');
    const filterGroup = document.getElementById('compare-filter-group');
    if (!sidebar || !filterGroup) return null;

    group = document.createElement('div');
    group.id = 'compare-bucket-group';
    group.className = 'cmp-filter-row';
    group.setAttribute('role', 'group');
    group.setAttribute('aria-label', '切换对比批次');

    for (let i = 0; i < COMPARE_BUCKETS.length; i += 1) {
      const spec = COMPARE_BUCKETS[i];
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `cmp-filter-pill${spec.id === this.activeBucketId ? ' active' : ''}`;
      btn.dataset.compareBucket = spec.id;
      btn.setAttribute('aria-pressed', String(spec.id === this.activeBucketId));
      btn.textContent = spec.label;
      this._listen(btn, 'click', () => {
        void this.setBucket(spec.id);
      });
      group.appendChild(btn);
    }

    sidebar.insertBefore(group, filterGroup);
    return group;
  }

  _listen(target, type, handler, options) {
    if (!target || typeof target.addEventListener !== 'function') return;
    target.addEventListener(type, handler, options);
    this._cleanups.push(() => target.removeEventListener(type, handler, options));
  }

  _bindDom() {
    if (typeof document === 'undefined' || typeof window === 'undefined') return;

    this._listen(document.getElementById('btn-creature-compare'), 'click', () => {
      void this.toggle();
    });
    this._listen(document.getElementById('btn-compare-exit'), 'click', () => {
      this.exit();
    });
    this._listen(document.getElementById('btn-compare-sidebar-close'), 'click', () => {
      this.viewer?.setSidebarCollapsed?.(true);
    });

    this._listen(document.getElementById('btn-compare-prev'), 'click', () => {
      this.stepPair(-1);
    });
    this._listen(document.getElementById('btn-compare-next'), 'click', () => {
      this.stepPair(1);
    });

    document.querySelectorAll('#compare-action-group [data-compare-action]').forEach((btn) => {
      this._listen(btn, 'click', () => {
        this.setAction(btn.dataset.compareAction || 'idle');
      });
    });

    this._listen(document.getElementById('btn-compare-blink'), 'click', () => {
      this.setBlinkEnabled(!this.blinkEnabled, { triggerNow: true });
    });

    this._listen(document.getElementById('btn-compare-playpause'), 'click', () => {
      this.setPaused(!this.paused);
    });

    document.querySelectorAll('#compare-speed-group [data-compare-speed]').forEach((btn) => {
      this._listen(btn, 'click', () => {
        const nextSpeed = Number(btn.dataset.compareSpeed);
        if (Number.isFinite(nextSpeed) && nextSpeed > 0) {
          this.setSpeed(nextSpeed);
        }
      });
    });

    document.querySelectorAll('#compare-verdict-group [data-verdict]').forEach((btn) => {
      this._listen(btn, 'click', () => {
        const decision = btn.dataset.verdict;
        const current = this.getCurrentPair();
        if (!current) return;
        const prev = normalizeVerdictDecision(this.verdicts[current.legacyId]?.decision);
        this.setVerdict(current.legacyId, prev === decision ? null : decision);
      });
    });

    this._listen(document.getElementById('btn-compare-note-toggle'), 'click', () => {
      this.noteOpen = !this.noteOpen;
      this._syncNoteUi();
      if (this.noteOpen) {
        document.getElementById('compare-note-input')?.focus?.();
      }
    });

    const noteInput = document.getElementById('compare-note-input');
    this._listen(noteInput, 'input', (e) => {
      const current = this.getCurrentPair();
      if (!current) return;
      this.setNote(current.legacyId, String(e.target?.value || ''));
    });

    document.querySelectorAll('#compare-filter-group [data-compare-filter]').forEach((btn) => {
      this._listen(btn, 'click', () => {
        this.setFilter(btn.dataset.compareFilter || 'all');
      });
    });

    this._ensureBucketSwitcherUi();

    this._listen(document.getElementById('btn-compare-export'), 'click', () => {
      this.exportVerdictsJson();
    });
    this._listen(document.getElementById('btn-compare-export-sidebar'), 'click', () => {
      this.exportVerdictsJson();
    });

    // Capture-phase keyboard handler guarantees zero collision with normal showcase shortcuts.
    this._listen(
      window,
      'keydown',
      (event) => {
        if (!this.active) return;
        if (event.metaKey || event.ctrlKey || event.altKey || event.isComposing) return;
        if (document.querySelector('dialog[open]')) return;
        if (isEditableKeyTarget(document.activeElement) || isEditableKeyTarget(event.target)) {
          if (event.key === 'Escape') {
            document.activeElement?.blur?.();
            this.noteOpen = false;
            this._syncNoteUi();
          }
          return;
        }

        const key = String(event.key || '');
        if (key === 'ArrowLeft') {
          event.preventDefault();
          event.stopImmediatePropagation();
          this.stepPair(-1);
        } else if (key === 'ArrowRight') {
          event.preventDefault();
          event.stopImmediatePropagation();
          this.stepPair(1);
        } else if (key === '1') {
          event.preventDefault();
          event.stopImmediatePropagation();
          const cur = this.getCurrentPair();
          if (cur) this.setVerdict(cur.legacyId, 'keep_legacy');
        } else if (key === '2') {
          event.preventDefault();
          event.stopImmediatePropagation();
          const cur = this.getCurrentPair();
          if (cur) this.setVerdict(cur.legacyId, 'keep_cloud');
        } else if (key === '3') {
          event.preventDefault();
          event.stopImmediatePropagation();
          const cur = this.getCurrentPair();
          if (cur) this.setVerdict(cur.legacyId, 'keep_both');
        } else if (key === ' ' || event.code === 'Space') {
          event.preventDefault();
          event.stopImmediatePropagation();
          this.setPaused(!this.paused);
        } else if (key === '0' || key === 'c' || key === 'C') {
          event.preventDefault();
          event.stopImmediatePropagation();
          this.resetCameraView();
        }
      },
      true
    );
  }

  async toggle() {
    if (this.active) {
      this.exit();
      return false;
    }
    return this.enter();
  }

  async _loadViewerHostPacks(hostPackIds, loadingStatus) {
    const hostSet = new Set(hostPackIds);
    const manifestRecs = (this.viewer?.packManifestEntries || []).filter((rec) => hostSet.has(rec.packId));
    const loadedPacks = [];
    if (loadingStatus) this.viewer?._setStatus?.(loadingStatus);
    const batchSize = 6;
    for (let i = 0; i < manifestRecs.length; i += batchSize) {
      const batch = manifestRecs.slice(i, i + batchSize);
      const res = await Promise.all(
        batch.map((rec) =>
          this.viewer._loadPackByManifestRec(rec).catch((err) => {
            console.warn('[CreatureCompareMode] Failed to load host pack', rec.packId, err);
            return null;
          })
        )
      );
      for (const pack of res) {
        if (pack) loadedPacks.push(pack);
      }
    }
    if (this.viewer?.loadedPacks instanceof Map) {
      for (const packId of hostPackIds) {
        const p = this.viewer.loadedPacks.get(packId);
        if (p && !loadedPacks.includes(p)) loadedPacks.push(p);
      }
    }
    return loadedPacks;
  }

  async _ensureAllHostPacksLoaded(bucketId = this.activeBucketId) {
    const spec = getCompareBucketSpec(bucketId);
    const cached = this._bucketPairsCache.get(spec.id);
    if (cached && cached.length >= spec.expectedCount) {
      this.pairs = cached;
      return this.pairs;
    }

    if (spec.id === 'bucket1') {
      const existing = getBucket1ComparisonPairs();
      if (existing.length >= spec.expectedCount) {
        this._bucketPairsCache.set('bucket1', existing);
        this.pairs = existing;
        return this.pairs;
      }
      if (this._loadingPacks) return this.pairs;
      this._loadingPacks = true;
      try {
        await this._loadViewerHostPacks(BUCKET1_HOST_PACK_IDS, spec.loadingStatus);
        const loaded = getBucket1ComparisonPairs();
        if (loaded.length > 0) this._bucketPairsCache.set('bucket1', loaded);
        this.pairs = loaded;
      } finally {
        this._loadingPacks = false;
        this.viewer?._setStatus?.('');
      }
      return this.pairs;
    }

    if (this._loadingPacks) return this.pairs;
    this._loadingPacks = true;
    try {
      const loadedPacks = await this._loadViewerHostPacks(CR0104_HOST_PACK_IDS, spec.loadingStatus);
      const mainEntriesById = new Map();
      for (const pack of loadedPacks) {
        for (const entry of pack?.entries || []) {
          if (entry?.id) mainEntriesById.set(entry.id, entry);
        }
      }
      for (const item of this.viewer?.allEntries || []) {
        const entry = item?.entry || item;
        if (entry?.id && !mainEntriesById.has(entry.id) && typeof entry.buildVisual === 'function') {
          mainEntriesById.set(entry.id, entry);
        }
      }
      const pairs = await buildCr0104ComparisonPairs(mainEntriesById);
      if (pairs.length > 0) this._bucketPairsCache.set('cr0104', pairs);
      this.pairs = pairs;
    } finally {
      this._loadingPacks = false;
      this.viewer?._setStatus?.('');
    }
    return this.pairs;
  }

  async setBucket(bucketId, { legacyId = null } = {}) {
    const spec = getCompareBucketSpec(bucketId);
    if (this.currentLegacyId) {
      this._lastLegacyIdByBucket.set(this.activeBucketId, this.currentLegacyId);
    }
    this.activeBucketId = spec.id;
    this.verdicts = loadVerdictsFromStorage(undefined, this.activeBucketId);
    this.activeFilter = 'all';

    if (this.active) {
      await this._ensureAllHostPacksLoaded(spec.id);
      this._rebuildFilteredPairs();
      this._syncBucketUi();
      this._syncFilterButtons();
      this._syncProgressUi();
      const targetId =
        legacyId ||
        this._lastLegacyIdByBucket.get(spec.id) ||
        this.filteredPairs[0]?.legacyId ||
        this.pairs[0]?.legacyId ||
        null;
      if (targetId) {
        await this.selectPairById(targetId);
      } else {
        this._renderSidebarList();
      }
      return true;
    }
    this._syncBucketUi();
    return true;
  }

  async enter({ legacyId = null, bucketId = null } = {}) {
    const targetBucketId = bucketId ? getCompareBucketSpec(bucketId).id : this.activeBucketId;
    if (this.active) {
      if (targetBucketId !== this.activeBucketId) {
        await this.setBucket(targetBucketId, { legacyId });
      } else if (legacyId) {
        await this.selectPairById(legacyId);
      }
      return true;
    }

    this.activeBucketId = targetBucketId;
    await this.viewer?._catalogReadyPromise;
    await this._ensureAllHostPacksLoaded(this.activeBucketId);
    if (!this.pairs.length) {
      this.viewer?._setStatus?.('未能加载生物双版对比列表');
      return false;
    }

    // Save current showcase state so exit restores cleanly.
    this._savedViewerState = {
      item: this.viewer.currentItem || null,
      autoSpin: Boolean(this.viewer.autoSpin),
      sidebarCollapsed: Boolean(this.viewer.sidebarCollapsed),
      yaw: this.viewer.yaw,
      pitch: this.viewer.pitch,
      distance: this.viewer.distance,
      target: this.viewer.target?.clone?.() || null,
    };

    // Release active single-asset showcase visual cleanly.
    this.viewer._clearActiveVisual(false);
    this.viewer.autoSpin = false;
    document.getElementById('btn-spin')?.classList.remove('active');
    if (this.viewer.turntableGroup) {
      this.viewer.turntableGroup.rotation.y = 0;
    }

    this.active = true;
    this.verdicts = loadVerdictsFromStorage(undefined, this.activeBucketId);
    this.activeAction = 'idle';
    this.paused = false;
    this.speed = 1;
    this.blinkEnabled = true;

    this._ensureBucketSwitcherUi();
    this._syncModeUi();
    this._syncBucketUi();
    this._rebuildFilteredPairs();

    const targetId =
      legacyId ||
      this._lastLegacyIdByBucket.get(this.activeBucketId) ||
      this.currentLegacyId ||
      this.filteredPairs[0]?.legacyId ||
      this.pairs[0]?.legacyId ||
      null;
    if (targetId) {
      await this.selectPairById(targetId);
    }

    // Ensure sidebar is visible on desktop for fast pair jumping.
    if (!this.viewer.uxPolish?.isCompactViewport?.() && this.viewer.sidebarCollapsed) {
      this.viewer.setSidebarCollapsed(false);
    }

    this.viewer.requestRender?.({ shadow: true });
    return true;
  }

  exit() {
    if (!this.active) return;
    this._renderToken += 1;
    this._disposeStage();
    this.active = false;
    this._syncModeUi();

    const saved = this._savedViewerState;
    this._savedViewerState = null;
    if (saved) {
      this.viewer.autoSpin = saved.autoSpin;
      document.getElementById('btn-spin')?.classList.toggle('active', this.viewer.autoSpin);
      if (saved.item) {
        void this.viewer._renderEntry(saved.item);
      } else if (this.viewer.filteredEntries?.length > 0) {
        this.viewer._selectFilteredIndex(Math.max(0, this.viewer.currentIndex));
      }
    }
    this.viewer.requestRender?.({ shadow: true });
  }

  getCurrentPair() {
    if (!this.currentLegacyId) return this.filteredPairs[0] || this.pairs[0] || null;
    return this.pairs.find((p) => p.legacyId === this.currentLegacyId) || this.pairs[0] || null;
  }

  setFilter(filterId) {
    const valid = VERDICT_FILTER_OPTIONS.some((o) => o.id === filterId) ? filterId : 'all';
    this.activeFilter = valid;
    this._rebuildFilteredPairs();
    this._syncFilterButtons();
    this._renderSidebarList();
    if (
      this.filteredPairs.length > 0 &&
      !this.filteredPairs.some((p) => p.legacyId === this.currentLegacyId)
    ) {
      void this.selectPairById(this.filteredPairs[0].legacyId);
    } else {
      this._syncPairNavUi();
    }
  }

  _rebuildFilteredPairs() {
    this.filteredPairs = filterComparisonPairs(this.pairs, this.verdicts, this.activeFilter);
  }

  stepPair(delta) {
    const list = this.filteredPairs.length > 0 ? this.filteredPairs : this.pairs;
    if (!list.length) return;
    const curIdx = list.findIndex((p) => p.legacyId === this.currentLegacyId);
    const base = curIdx >= 0 ? curIdx : 0;
    const nextIdx = (base + delta + list.length) % list.length;
    void this.selectPairById(list[nextIdx].legacyId);
  }

  setVerdict(legacyId, decision) {
    const clean = normalizeVerdictDecision(decision);
    const prev = this.verdicts[legacyId] || { decision: null, note: '' };
    if (clean || prev.note.trim()) {
      this.verdicts[legacyId] = { decision: clean, note: prev.note || '' };
    } else {
      delete this.verdicts[legacyId];
    }
    saveVerdictsToStorage(this.verdicts, undefined, this.activeBucketId);
    this._rebuildFilteredPairs();
    this._syncVerdictUi();
    this._syncProgressUi();
    this._renderSidebarList();
  }

  setNote(legacyId, note) {
    const text = String(note || '');
    const prev = this.verdicts[legacyId] || { decision: null, note: '' };
    if (prev.decision || text.trim()) {
      this.verdicts[legacyId] = { decision: prev.decision || null, note: text };
    } else {
      delete this.verdicts[legacyId];
    }
    saveVerdictsToStorage(this.verdicts, undefined, this.activeBucketId);
    this._syncNoteToggleState();
  }

  setAction(actionKey) {
    const valid = COMPARE_ACTION_BY_KEY.has(actionKey) ? actionKey : 'idle';
    const changed = valid !== this.activeAction;
    this.activeAction = valid;
    this.clipTime = 0;
    this.paused = false;

    this._applyActionToRig(this.leftRig, valid, { crossfade: changed });
    this._applyActionToRig(this.rightRig, valid, { crossfade: changed });

    this._syncPlaybackUi();
    this.viewer?.requestRender?.({ shadow: true });
  }

  setPaused(nextPaused) {
    this.paused = Boolean(nextPaused);
    this.leftRig?.motionStageV2?.setPaused?.(this.paused);
    this.rightRig?.motionStageV2?.setPaused?.(this.paused);
    this._syncPlaybackUi();
    if (!this.paused) {
      this.viewer?.requestRender?.({ shadow: true });
    }
  }

  setSpeed(nextSpeed) {
    this.speed = nextSpeed === 0.5 ? 0.5 : 1;
    this._syncPlaybackUi();
    this.viewer?.requestRender?.();
  }

  setBlinkEnabled(enabled, { triggerNow = false } = {}) {
    this.blinkEnabled = Boolean(enabled);
    if (this.blinkEnabled && triggerNow) {
      this.leftRig?.livingEyes?.triggerBlink?.(0.24);
      this.rightRig?.livingEyes?.triggerBlink?.(0.24);
    }
    this._syncPlaybackUi();
    this.viewer?.requestRender?.();
  }

  onLightPresetChanged(preset) {
    if (!this.active || !preset) return;
    const presetId = preset.id || 'daylight_workshop';
    const hour = preset.hour ?? 12;
    for (const rig of [this.leftRig, this.rightRig]) {
      if (!rig) continue;
      rig.converted?.updateSurfaces?.(this.surfaceTime, hour);
      if (rig.livingEyes) {
        rig.livingEyes.setAmbientOverride('auto');
        rig.livingEyes.setLightPresetId(presetId);
      }
    }
    this.viewer?.requestRender?.({ shadow: true });
  }

  exportVerdictsJson() {
    const payload = buildVerdictExportPayload(this.pairs, this.verdicts, {
      bucketId: this.activeBucketId,
    });
    const filename = formatVerdictExportFilename(new Date(), this.activeBucketId);
    if (typeof document !== 'undefined' && typeof Blob !== 'undefined' && typeof URL !== 'undefined') {
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    }
    return { filename, payload };
  }

  _buildRigSlot(side, buildFn, buildCtx, entryMeta, sharedEyeSeed) {
    const handle = buildFn(buildCtx);
    const converted = this._convertHandleToThreeGroup(
      handle,
      Boolean(this.viewer?.wireframe),
      0,
      entryMeta
    );

    const box = new THREE.Box3().setFromObject(converted.group);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);

    converted.group.position.set(-center.x, -box.min.y, -center.z);

    const slotRoot = new THREE.Group();
    slotRoot.name = `compare_slot_${side}`;
    slotRoot.add(converted.group);

    const subject = { entry: entryMeta, handle };
    const crossfader = new CreaturePoseCrossfader(converted.group);
    const stabilizer = new ShowcaseAnatomicalStabilizer(converted.group, subject);
    const softIkRig = new ShowcaseSoftIkRig(converted.group, subject);
    const cueDriver = new ExtendedCreatureCueDriver(converted.group, crossfader, subject);
    const livingEyes = attachLivingEyeController(converted.group, subject);
    const activePreset = this._lightPresets[this.viewer?.lightPresetIdx ?? 0] || this._lightPresets[0];
    if (livingEyes) {
      livingEyes.seed = sharedEyeSeed;
      livingEyes.setLightPresetId(activePreset?.id || 'daylight_workshop');
    }

    const activeProgramV2 = handle?.motionProgram ?? getRegisteredMotionProgramV2();
    const plan = typeof handle?.animate === 'function'
      ? previewClips(handle, { motionProgram: activeProgramV2 })
      : { primary: [], extra: [] };
    const nativeKeys = [...(plan.primary || []), ...(plan.extra || [])].map((c) => c.key).filter(Boolean);
    const cladePack = getCladeShowcaseActions(subject, nativeKeys);
    const extendedKeys = (cladePack?.actions || []).map((a) => a.key).filter(Boolean);

    const motionStageV2 = new MotionStageV2({
      program: activeProgramV2,
      rootGroup: converted.group,
      handle,
      subject,
      presentationMode: PRESENTATION_MODES.IN_PLACE,
      autoTreadmillForLocomotion: false,
      initialClip: 'idle',
      paused: Boolean(this.paused),
      legacyHooks: {
        stabilizer,
        softIkRig,
        crossfader,
        cueDriver,
      },
    });

    converted.updateSurfaces?.(0, activePreset?.hour ?? 12);

    const rig = {
      side,
      handle,
      converted,
      slotRoot,
      size,
      subject,
      crossfader,
      stabilizer,
      softIkRig,
      cueDriver,
      livingEyes,
      motionStageV2,
      nativeKeySet: new Set(nativeKeys),
      extendedKeySet: new Set(extendedKeys),
      resolvedClip: { clipKey: 'idle', mode: 'native' },
    };
    this._applyActionToRig(rig, this.activeAction, { crossfade: false });
    return rig;
  }

  _applyActionToRig(rig, actionKey, { crossfade = true } = {}) {
    if (!rig) return;
    const resolved = resolveActionOnRig(actionKey, rig);
    rig.resolvedClip = resolved;
    const routeRes = rig.motionStageV2?.setClip?.(resolved.clipKey, { hasPreviewGauge: false });
    if (crossfade && routeRes?.route !== 'v2') {
      rig.crossfader?.beginTransition?.(0.18);
    }
  }

  _buildPedestalMesh(x, radius, accentHex) {
    const group = new THREE.Group();
    group.position.set(x, 0, 0);

    const discGeo = new THREE.CylinderGeometry(radius, radius * 1.04, 0.036, 40);
    const discMat = new THREE.MeshStandardMaterial({
      color: 0xe6eaef,
      roughness: 0.72,
      metalness: 0.06,
      flatShading: false,
    });
    const disc = new THREE.Mesh(discGeo, discMat);
    disc.position.y = -0.018;
    disc.receiveShadow = true;
    group.add(disc);

    const ringGeo = new THREE.RingGeometry(Math.max(0.05, radius - 0.045), radius + 0.01, 48);
    const ringMat = new THREE.MeshBasicMaterial({
      color: accentHex,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.88,
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.003;
    group.add(ring);

    this._pedestalGeometries.push(discGeo, ringGeo);
    this._pedestalMaterials.push(discMat, ringMat);
    return group;
  }

  _buildFineScaleGrid(layout) {
    const halfX = Math.max(2.5, Math.ceil(layout.spacing + layout.maxWidth + 1.0));
    const halfZ = Math.max(2.0, Math.ceil(layout.maxDepth + 1.25));
    const y = -0.003;
    const step = 0.25;
    const verts = [];
    for (let x = -halfX; x <= halfX + 1e-6; x += step) {
      verts.push(x, y, -halfZ, x, y, halfZ);
    }
    for (let z = -halfZ; z <= halfZ + 1e-6; z += step) {
      verts.push(-halfX, y, z, halfX, y, z);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
    const mat = new THREE.LineBasicMaterial({
      color: 0x7c8b9c,
      transparent: true,
      opacity: 0.28,
    });
    this._pedestalGeometries.push(geo);
    this._pedestalMaterials.push(mat);
    const lines = new THREE.LineSegments(geo, mat);
    lines.name = 'compare_fine_grid';
    lines.visible = Boolean(this.viewer?.showMetricGrid ?? true);
    this._fineGridLines = lines;
    return lines;
  }

  setMetricGridVisible(visible) {
    if (this._fineGridLines) {
      this._fineGridLines.visible = Boolean(visible);
    }
  }

  _disposeRigSlot(rig) {
    if (!rig) return;
    try { rig.motionStageV2?.dispose?.(); } catch (_err) {}
    try { rig.livingEyes?.dispose?.(); } catch (_err) {}
    try { rig.stabilizer?.dispose?.(); } catch (_err) {}
    try { rig.softIkRig?.dispose?.(); } catch (_err) {}
    try { rig.cueDriver?.dispose?.(); } catch (_err) {}
    try { rig.crossfader?.dispose?.(); } catch (_err) {}
    try { rig.converted?.dispose?.(); } catch (_err) {}
    try { rig.handle?.dispose?.(); } catch (_err) {}
  }

  _disposeStage() {
    this._disposeRigSlot(this.leftRig);
    this._disposeRigSlot(this.rightRig);
    this.leftRig = null;
    this.rightRig = null;

    if (this.stageGroup) {
      this.stageGroup.removeFromParent();
      this.stageGroup = null;
    }
    while (this._pedestalGeometries.length > 0) {
      this._pedestalGeometries.pop()?.dispose?.();
    }
    while (this._pedestalMaterials.length > 0) {
      this._pedestalMaterials.pop()?.dispose?.();
    }
    this.currentLayout = null;
  }

  async selectPairById(legacyId) {
    const pair = this.pairs.find((p) => p.legacyId === legacyId);
    if (!pair) return false;
    const token = ++this._renderToken;
    this.currentLegacyId = pair.legacyId;
    this._lastLegacyIdByBucket.set(this.activeBucketId, pair.legacyId);
    this._disposeStage();
    this.clipTime = 0;
    this.surfaceTime = 0;

    if (token !== this._renderToken) return false;

    const sharedEyeSeed = ((pair.index + 1) * 2654435761) >>> 0;

    const legacyMeta = {
      id: pair.legacyId,
      name: pair.legacyName,
      category: pair.legacyCategory,
      creatureMeta: pair.creatureMeta,
      motionProfile: pair.motionProfile,
      motionFit: pair.legacyMotionFit,
      availableActions: pair.availableActions,
    };
    const cloudMeta = {
      id: pair.cloudId,
      name: pair.cloudName,
      category: pair.legacyCategory,
      creatureMeta: pair.shadowCreatureMeta ?? pair.creatureMeta,
      motionProfile: pair.shadowMotionProfile ?? pair.motionProfile,
      availableActions: pair.shadowAvailableActions ?? pair.availableActions,
    };

    try {
      this.leftRig = this._buildRigSlot(
        'legacy',
        pair.legacyBuildVisual,
        {
          lodLevel: 0,
          isMobile: this.viewer?._deviceProfile?.isMobile,
          motionFit: pair.legacyMotionFit ?? undefined,
          motionProfile: pair.motionProfile,
          availableActions: pair.availableActions,
        },
        legacyMeta,
        sharedEyeSeed
      );
      this.rightRig = this._buildRigSlot(
        'cloud',
        pair.cloudBuildVisual,
        {
          lodLevel: 0,
          isMobile: this.viewer?._deviceProfile?.isMobile,
        },
        cloudMeta,
        sharedEyeSeed
      );
    } catch (err) {
      console.warn('[CreatureCompareMode] Failed to build pair', pair.legacyId, pair.cloudId, err);
      this.viewer?._setStatus?.(`双版构建失败: ${pair.legacyName}`);
      return false;
    }

    const layout = computeDualPedestalLayout(
      this.leftRig.size,
      this.rightRig.size,
      this.viewer?.camera?.aspect || 1.6
    );
    this.currentLayout = layout;

    this.leftRig.slotRoot.position.set(-layout.spacing, 0, 0);
    this.rightRig.slotRoot.position.set(+layout.spacing, 0, 0);

    this.stageGroup = new THREE.Group();
    this.stageGroup.name = 'bucket1_compare_stage';
    this.stageGroup.add(this._buildFineScaleGrid(layout));
    this.stageGroup.add(this._buildPedestalMesh(-layout.spacing, layout.pedestalRadius, 0xd97706));
    this.stageGroup.add(this._buildPedestalMesh(+layout.spacing, layout.pedestalRadius, 0x0284c7));
    this.stageGroup.add(this.leftRig.slotRoot);
    this.stageGroup.add(this.rightRig.slotRoot);

    this.viewer.turntableGroup.rotation.y = 0;
    this.viewer.turntableGroup.add(this.stageGroup);

    // Fit shadow frustum cleanly around both pedestals.
    const shadowHalf = Math.max(2.2, Math.min(28, layout.spacing + layout.maxWidth + layout.maxDepth));
    if (this.viewer.sunLight?.shadow?.camera) {
      const sc = this.viewer.sunLight.shadow.camera;
      sc.left = -shadowHalf;
      sc.right = shadowHalf;
      sc.top = shadowHalf;
      sc.bottom = -shadowHalf;
      this.viewer.sunLight.shadow.normalBias = Math.max(0.005, shadowHalf * 0.0022);
      sc.updateProjectionMatrix();
    }

    // Position 1.8m human scale reference unobtrusively outside left pedestal.
    if (this.viewer.scaleRefGroup) {
      this.viewer.scaleRefGroup.visible = Boolean(this.viewer.showScaleRef);
      this.viewer.scaleRefGroup.scale.setScalar(1.8 / 1.75);
      this.viewer.scaleRefGroup.position.set(
        -(layout.spacing + layout.maxWidth * 0.5 + 0.85),
        0,
        0.15
      );
    }

    this.viewer.backdropDiorama?.applyExhibitClearance?.(
      new THREE.Vector3(layout.spacing * 2 + layout.maxWidth, layout.maxHeight, layout.maxDepth)
    );

    this.resetCameraView({ silent: true });

    // Auto-show note box if this pair already has a saved note; otherwise keep collapsed.
    const existingNote = this.verdicts[pair.legacyId]?.note || '';
    this.noteOpen = Boolean(existingNote.trim());

    this._syncStageLabelContent(pair);
    this._syncPairNavUi();
    this._syncVerdictUi();
    this._syncNoteUi();
    this._syncPlaybackUi();
    this._syncProgressUi();
    this._renderSidebarList();

    this.viewer.requestRender?.({ shadow: true });
    return true;
  }

  resetCameraView({ silent = false } = {}) {
    if (!this.currentLayout || !this.viewer) return;
    const layout = this.currentLayout;
    this.viewer.elevation = null;
    this.viewer.yaw = layout.yaw;
    this.viewer.pitch = layout.pitch;
    this.viewer.distance = layout.distance;
    this.viewer.target.set(0, layout.targetY, 0);
    this.viewer.defaultView = {
      yaw: layout.yaw,
      pitch: layout.pitch,
      distance: layout.distance,
      target: this.viewer.target.clone(),
    };
    if (!silent) {
      this.viewer.requestRender?.();
    }
  }

  hasContinuousAnimation() {
    if (!this.active) return false;
    if (!this.leftRig && !this.rightRig) return false;
    if (!this.paused) return true;
    if (this.viewer?.autoSpin) return true;
    return false;
  }

  _tickSingleRig(rig, scaledDt, hour, presetId) {
    if (!rig) return false;
    let moved = false;
    const handle = rig.handle;
    const converted = rig.converted;

    if (converted?.hasAnimatedSurfaces && converted.updateSurfaces) {
      converted.updateSurfaces(this.surfaceTime, hour);
      moved = true;
    }

    if (!handle?.disposed) {
      const clipKey = rig.resolvedClip?.clipKey || this.activeAction;
      const mode = rig.resolvedClip?.mode || 'native';

      const stageRes = rig.motionStageV2
        ? rig.motionStageV2.tick(scaledDt, { hasPreviewGauge: false })
        : null;

      if (stageRes && stageRes.route === 'v2') {
        moved = true;
      } else {
        if (mode === 'cue' && rig.cueDriver) {
          rig.cueDriver.apply(clipKey, this.clipTime);
          moved = true;
        } else if (typeof handle?.animate === 'function') {
          if (!handle.nativePreview && handle.craftTier === 'v2_sculpted') {
            handle.animate(clipKey, this.clipTime);
          } else if (handle.nativePreview) {
            const once = /^(attack|hit|stagger|death)/.test(clipKey);
            const nativeTiming = previewTiming(handle, clipKey, this.clipTime);
            const actionElapsed = Number.isFinite(nativeTiming?.actionElapsed)
              ? nativeTiming.actionElapsed
              : once
                ? this.clipTime % 1.55
                : this.clipTime;
            handle.animate(this.clipTime, clipKey, {
              actionElapsed,
              distanceM: this.viewer?.distance ?? 4,
              hour,
            });
          } else {
            handle.animate(
              this.clipTime,
              clipKey,
              previewTiming(handle, clipKey, this.clipTime)
            );
          }
          if (!handle.rigSchema) converted?.syncPose?.();
          moved = true;
        }
        rig.stabilizer?.stabilize?.(clipKey, scaledDt, this.clipTime);
        rig.softIkRig?.applySoftIk?.(converted?.group, this.clipTime, clipKey, scaledDt, 0, {
          drivenByCueDriver: mode === 'cue',
          isCuratedOverride: false,
        });
        rig.crossfader?.applyBlend?.(scaledDt);
      }

      if (rig.livingEyes) {
        rig.livingEyes.update(this.blinkEnabled ? scaledDt : 0, {
          primitive: clipKey,
          lightPresetId: presetId,
          paused: !this.blinkEnabled,
        });
      }
    }
    return moved;
  }

  tick(dt) {
    if (!this.active) return { moved: false, shadowDirty: false };
    const safeDt = Math.max(0, Math.min(0.1, Number(dt) || 0));
    const scaledDt = this.paused ? 0 : safeDt * this.speed;
    const preset = this._lightPresets[this.viewer?.lightPresetIdx ?? 0] || this._lightPresets[0];
    const hour = preset?.hour ?? 12;
    const presetId = preset?.id || 'daylight_workshop';

    let moved = false;
    if (!this.paused) {
      this.clipTime += scaledDt;
      this.surfaceTime += scaledDt;
      const mL = this._tickSingleRig(this.leftRig, scaledDt, hour, presetId);
      const mR = this._tickSingleRig(this.rightRig, scaledDt, hour, presetId);
      moved = mL || mR;
    }

    if (this.viewer?.autoSpin && this.stageGroup) {
      this.viewer.turntableGroup.rotation.y += 0.3 * (safeDt > 0 ? safeDt : 1 / 60);
      moved = true;
    }

    return { moved, shadowDirty: moved };
  }

  updateProjectedLabels() {
    if (!this.active || !this.currentLayout || !this.viewer?.camera || !this.viewer?.host) return;
    if (typeof document === 'undefined') return;
    const leftBadge = document.getElementById('compare-label-legacy');
    const rightBadge = document.getElementById('compare-label-cloud');
    if (!leftBadge || !rightBadge) return;

    const w = this.viewer.host.clientWidth || 1;
    const h = this.viewer.host.clientHeight || 1;
    const layout = this.currentLayout;
    const rotY = this.viewer.turntableGroup?.rotation?.y || 0;
    const cosY = Math.cos(rotY);
    const sinY = Math.sin(rotY);

    const placeBadge = (el, localX, localY, localZ) => {
      const wx = localX * cosY + localZ * sinY;
      const wz = -localX * sinY + localZ * cosY;
      this._projVec.set(wx, localY, wz);
      this._projVec.project(this.viewer.camera);
      if (this._projVec.z > 1) {
        el.hidden = true;
        return;
      }
      el.hidden = false;
      const px = Math.max(96, Math.min(w - 96, (this._projVec.x * 0.5 + 0.5) * w));
      const py = Math.max(76, Math.min(h - 156, (-this._projVec.y * 0.5 + 0.5) * h));
      el.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0) translate(-50%, 0)`;
    };

    const zFront = layout.pedestalRadius * 0.92;
    placeBadge(leftBadge, -layout.spacing, -0.02, zFront);
    placeBadge(rightBadge, +layout.spacing, -0.02, zFront);
  }

  _syncModeUi() {
    if (typeof document === 'undefined') return;
    const app = document.getElementById('app');
    app?.classList.toggle('compare-mode-active', this.active);

    const entryBtn = document.getElementById('btn-creature-compare');
    if (entryBtn) {
      entryBtn.classList.toggle('active', this.active);
      entryBtn.setAttribute('aria-pressed', String(this.active));
    }

    const compareSidebar = document.getElementById('compare-sidebar');
    if (compareSidebar) compareSidebar.hidden = !this.active;
    const compareDock = document.getElementById('compare-dock');
    if (compareDock) compareDock.hidden = !this.active;
    const compareLabels = document.getElementById('compare-stage-labels');
    if (compareLabels) compareLabels.hidden = !this.active;
  }

  _syncBucketUi() {
    if (typeof document === 'undefined') return;
    const spec = getCompareBucketSpec(this.activeBucketId);
    document.querySelectorAll('#compare-bucket-group [data-compare-bucket]').forEach((btn) => {
      const on = btn.dataset.compareBucket === spec.id;
      btn.classList.toggle('active', on);
      btn.setAttribute('aria-pressed', String(on));
    });
    const leftTag = document.querySelector('#compare-label-legacy .cmp-stage-tag');
    const rightTag = document.querySelector('#compare-label-cloud .cmp-stage-tag');
    if (leftTag) leftTag.textContent = spec.leftTag;
    if (rightTag) rightTag.textContent = spec.rightTag;
    const listEl = document.getElementById('compare-pair-list');
    if (listEl) listEl.setAttribute('aria-label', `${spec.expectedCount} 组对比列表`);
  }

  _syncStageLabelContent(pair) {
    if (typeof document === 'undefined' || !pair) return;
    const legacyNameEl = document.getElementById('compare-legacy-name');
    const legacyIdEl = document.getElementById('compare-legacy-id');
    const cloudNameEl = document.getElementById('compare-cloud-name');
    const cloudIdEl = document.getElementById('compare-cloud-id');

    if (legacyNameEl) legacyNameEl.textContent = pair.legacyName || pair.legacyId;
    if (legacyIdEl) legacyIdEl.textContent = pair.legacyId;
    if (cloudNameEl) cloudNameEl.textContent = pair.cloudName || pair.cloudId;
    if (cloudIdEl) cloudIdEl.textContent = pair.cloudId;
  }

  _syncPairNavUi() {
    if (typeof document === 'undefined') return;
    const pair = this.getCurrentPair();
    const counterEl = document.getElementById('compare-pair-counter');
    if (counterEl && pair) {
      counterEl.textContent = `${String(pair.index + 1).padStart(2, '0')} / ${this.pairs.length}`;
    }
    const titleEl = document.getElementById('compare-topbar-title');
    if (titleEl && pair) {
      titleEl.textContent = pair.legacyName || pair.legacyId;
    }
  }

  _syncProgressUi() {
    if (typeof document === 'undefined') return;
    const { totalPairs, decidedCount, summary } = summarizeVerdicts(this.pairs, this.verdicts);
    const progEl = document.getElementById('compare-progress-text');
    if (progEl) {
      progEl.textContent = `已评 ${decidedCount} / ${totalPairs}`;
    }
    const fillEl = document.getElementById('compare-progress-fill');
    if (fillEl) {
      const pct = totalPairs > 0 ? Math.round((decidedCount / totalPairs) * 100) : 0;
      fillEl.style.width = `${pct}%`;
    }
    const counts = {
      all: totalPairs,
      undecided: summary.undecided,
      keep_legacy: summary.keep_legacy,
      keep_cloud: summary.keep_cloud,
      keep_both: summary.keep_both,
    };
    document.querySelectorAll('#compare-filter-group [data-compare-filter]').forEach((btn) => {
      const id = btn.dataset.compareFilter;
      const opt = VERDICT_FILTER_OPTIONS.find((o) => o.id === id);
      if (opt) {
        btn.textContent = `${opt.label} ${counts[id] ?? 0}`;
      }
    });
  }

  _syncFilterButtons() {
    if (typeof document === 'undefined') return;
    document.querySelectorAll('#compare-filter-group [data-compare-filter]').forEach((btn) => {
      const on = btn.dataset.compareFilter === this.activeFilter;
      btn.classList.toggle('active', on);
      btn.setAttribute('aria-pressed', String(on));
    });
  }

  _syncVerdictUi() {
    if (typeof document === 'undefined') return;
    const pair = this.getCurrentPair();
    const decision = pair ? normalizeVerdictDecision(this.verdicts[pair.legacyId]?.decision) : null;
    document.querySelectorAll('#compare-verdict-group [data-verdict]').forEach((btn) => {
      const on = btn.dataset.verdict === decision;
      btn.classList.toggle('active', on);
      btn.setAttribute('aria-pressed', String(on));
    });
  }

  _syncNoteUi() {
    if (typeof document === 'undefined') return;
    const pair = this.getCurrentPair();
    const noteRow = document.getElementById('compare-note-row');
    const noteInput = document.getElementById('compare-note-input');
    const noteVal = pair ? (this.verdicts[pair.legacyId]?.note || '') : '';
    if (noteInput && noteInput.value !== noteVal) {
      noteInput.value = noteVal;
    }
    if (noteRow) {
      noteRow.hidden = !this.noteOpen;
    }
    this._syncNoteToggleState();
  }

  _syncNoteToggleState() {
    if (typeof document === 'undefined') return;
    const pair = this.getCurrentPair();
    const hasNote = Boolean(pair && (this.verdicts[pair.legacyId]?.note || '').trim());
    const btn = document.getElementById('btn-compare-note-toggle');
    if (btn) {
      btn.classList.toggle('active', this.noteOpen || hasNote);
      btn.setAttribute('aria-pressed', String(this.noteOpen));
      btn.textContent = hasNote ? '已备注' : '备注';
    }
  }

  _syncPlaybackUi() {
    if (typeof document === 'undefined') return;
    document.querySelectorAll('#compare-action-group [data-compare-action]').forEach((btn) => {
      const on = btn.dataset.compareAction === this.activeAction;
      btn.classList.toggle('active', on);
      btn.setAttribute('aria-pressed', String(on));
    });
    const blinkBtn = document.getElementById('btn-compare-blink');
    if (blinkBtn) {
      blinkBtn.classList.toggle('active', this.blinkEnabled);
      blinkBtn.setAttribute('aria-pressed', String(this.blinkEnabled));
    }
    const pauseBtn = document.getElementById('btn-compare-playpause');
    if (pauseBtn) {
      pauseBtn.textContent = this.paused ? '播放' : '暂停';
      pauseBtn.classList.toggle('active', this.paused);
      pauseBtn.setAttribute('aria-pressed', String(this.paused));
    }
    document.querySelectorAll('#compare-speed-group [data-compare-speed]').forEach((btn) => {
      const on = Number(btn.dataset.compareSpeed) === this.speed;
      btn.classList.toggle('active', on);
      btn.setAttribute('aria-pressed', String(on));
    });
  }

  _renderSidebarList() {
    if (typeof document === 'undefined') return;
    const listEl = document.getElementById('compare-pair-list');
    if (!listEl) return;

    const frag = document.createDocumentFragment();
    if (!this.filteredPairs.length) {
      const empty = document.createElement('div');
      empty.className = 'cmp-list-empty';
      empty.textContent = '当前筛选下暂无条目';
      frag.appendChild(empty);
      listEl.replaceChildren(frag);
      return;
    }

    for (let i = 0; i < this.filteredPairs.length; i += 1) {
      const pair = this.filteredPairs[i];
      const decision = normalizeVerdictDecision(this.verdicts[pair.legacyId]?.decision);
      const isCurrent = pair.legacyId === this.currentLegacyId;

      const row = document.createElement('button');
      row.type = 'button';
      row.className = `cmp-pair-row${isCurrent ? ' active' : ''}`;
      row.dataset.legacyId = pair.legacyId;
      if (decision) row.dataset.verdict = decision;

      const dot = document.createElement('span');
      dot.className = `cmp-dot cmp-dot--${decision || 'undecided'}`;
      dot.setAttribute('aria-hidden', 'true');

      const idxSpan = document.createElement('span');
      idxSpan.className = 'cmp-pair-idx';
      idxSpan.textContent = String(pair.index + 1).padStart(2, '0');

      const namesWrap = document.createElement('span');
      namesWrap.className = 'cmp-pair-names';

      const legSpan = document.createElement('span');
      legSpan.className = 'cmp-pair-legacy';
      legSpan.textContent = pair.legacyName || pair.legacyId;

      const cldSpan = document.createElement('span');
      cldSpan.className = 'cmp-pair-cloud';
      cldSpan.textContent = pair.cloudName || pair.cloudId;

      namesWrap.appendChild(legSpan);
      namesWrap.appendChild(cldSpan);

      row.appendChild(dot);
      row.appendChild(idxSpan);
      row.appendChild(namesWrap);

      row.addEventListener('click', () => {
        void this.selectPairById(pair.legacyId);
        if (this.viewer?.uxPolish?.isCompactViewport?.()) {
          this.viewer.setSidebarCollapsed(true);
        }
      });

      frag.appendChild(row);
    }

    listEl.replaceChildren(frag);
    const activeRow = listEl.querySelector('.cmp-pair-row.active');
    if (activeRow && typeof activeRow.scrollIntoView === 'function') {
      activeRow.scrollIntoView({ block: 'nearest' });
    }
  }

  dispose() {
    this._renderToken += 1;
    this._disposeStage();
    this.active = false;
    while (this._cleanups.length > 0) {
      const fn = this._cleanups.pop();
      try { fn?.(); } catch (_err) {}
    }
  }
}
