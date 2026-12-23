/**
 * @file tests/turn21-motion-preview.test.js
 * Headless verification suite for Turn 21 WP-21Y:
 *   - MotionPreview reuses creatureVocabulary for capability negotiation,
 *     alias deduplication, unknown/invalid diagnostics, and timing.
 *   - Five legacy primary slots and legacy avatar branch stay intact.
 *   - Ungulates with fitted motionFit expose both trot and gallop.
 *   - Humanoid sit/lie_down without a real surface appear only in gauge mode,
 *     and temporary posture gauges are strictly tagged preview-only.
 *   - AssetMuseumViewer manages gauge mode, pause, model switch, external
 *     detachment, context loss, and dispose without leaks or browser launch.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Group } from 'three';

import batch2 from '../docs/review_annotations/batch_20261216_02.json' with { type: 'json' };
import batch3 from '../docs/review_annotations/batch_20261216_03.json' with { type: 'json' };
import { packSources, readDescriptor, selectSources } from '../src/core/asset_runtime/PackSources.js';
import { compileBodyBindings } from '../src/core/creature_motion/BodyBindings.js';
import { creatureVocabulary } from '../src/core/creature_motion/CreatureVocabulary.js';
import { familyBindings } from '../src/core/creature_motion/FamilyBindings.js';
import { sampleEquipmentPose } from '../src/core/creature_motion/MotionVariants.js';
import { samplePosture } from '../src/core/creature_motion/PostureCycle.js';
import { buildFourFoldWyvernExemplar } from '../src/core/creature_motion/WyvernExemplar.js';
import { buildWearableAvatarExemplar } from '../src/avatar/WearableAvatarExemplar.js';
import * as MotionPreview from '../src/dev/MotionPreview.js';
import { previewClips, postureGauge, previewTiming } from '../src/dev/MotionPreview.js';
import { avatarLabels } from '../src/dev/LiveExemplars.js';
import * as AssetViewerMod from '../src/dev/assetViewerApp.js';
import { AssetMuseumViewer, convertHandleToThreeGroup } from '../src/dev/assetViewerApp.js';
import { StageActionBarState } from '../src/dev/showcase/StageActionBar.js';
import { GalleryExperienceController } from '../src/dev/showcase/GalleryExperienceController.js';
import { RACES_CLASSES_PART1_CONFIGS } from '../src/content/packs/races_classes/mastercraftPart1.js';

const REPO_ROOT = path.resolve(fileURLToPath(new URL('..', import.meta.url)));
const REAL_SURFACE = Object.freeze({
  at: Object.freeze([0, 0.42, 0]),
  normal: Object.freeze([0, 1, 0]),
  forward: Object.freeze([0, 0, 1]),
});

const descriptorCache = new Map();
async function loadEntry(packId, targetId) {
  let pack = descriptorCache.get(packId);
  if (!pack) {
    pack = await readDescriptor(selectSources(packSources(), packId)[0]);
    descriptorCache.set(packId, pack);
  }
  const entry = pack.entries.find((e) => e.id === targetId);
  assert.ok(entry, `missing entry ${packId}:${targetId}`);
  return entry;
}

async function buildBatch2(index, lodLevel = 1) {
  const { packId, targetId } = batch2.annotations[index - 1];
  const entry = await loadEntry(packId, targetId);
  return entry.buildVisual({ lodLevel, motionProfile: entry.motionProfile, availableActions: entry.availableActions });
}

async function buildBatch3(index, lodLevel = 1, extra = {}) {
  const { packId, targetId } = batch3.annotations[index - 1];
  const entry = await loadEntry(packId, targetId);
  return entry.buildVisual({
    lodLevel,
    motionProfile: entry.motionProfile,
    availableActions: entry.availableActions,
    ...extra,
  });
}

function makeMiniNode(tag = 'div') {
  const attrs = new Map();
  const classes = new Set();
  const node = {
    tagName: tag.toUpperCase(),
    children: [],
    parentElement: null,
    style: {},
    dataset: {},
    textContent: '',
    innerHTML: '',
    title: '',
    hidden: false,
    className: '',
    classList: {
      toggle(name, force) {
        const next = force === undefined ? !classes.has(name) : Boolean(force);
        if (next) classes.add(name);
        else classes.delete(name);
        return next;
      },
      contains(name) {
        return classes.has(name);
      },
      add(name) {
        classes.add(name);
      },
      remove(name) {
        classes.delete(name);
      },
    },
    setAttribute(k, v) {
      attrs.set(k, String(v));
    },
    getAttribute(k) {
      return attrs.has(k) ? attrs.get(k) : null;
    },
    removeAttribute(k) {
      attrs.delete(k);
    },
    replaceChildren() {
      for (const c of this.children) c.parentElement = null;
      this.children = [];
    },
    appendChild(child) {
      if (child.parentElement) child.remove?.();
      child.parentElement = this;
      this.children.push(child);
      return child;
    },
    remove() {
      if (!this.parentElement) return;
      const idx = this.parentElement.children.indexOf(this);
      if (idx >= 0) this.parentElement.children.splice(idx, 1);
      this.parentElement = null;
    },
    click() {
      this.onclick?.();
    },
    get childElementCount() {
      return this.children.length;
    },
  };
  return node;
}

function createHeadlessViewer(t) {
  const controls = makeMiniNode('div');
  const statusRow = makeMiniNode('div');
  const statusBanner = makeMiniNode('div');
  statusRow.appendChild(statusBanner);
  const stageBox = makeMiniNode('div');
  const docListeners = new Map();

  const prevDoc = globalThis.document;
  const prevRaf = globalThis.requestAnimationFrame;
  const prevCancelRaf = globalThis.cancelAnimationFrame;

  let nextRafId = 1;
  const activeRafs = new Map();
  globalThis.requestAnimationFrame = (cb) => {
    const id = nextRafId;
    nextRafId += 1;
    activeRafs.set(id, cb);
    return id;
  };
  globalThis.cancelAnimationFrame = (id) => {
    activeRafs.delete(id);
  };
  globalThis.document = {
    getElementById(id) {
      if (id === 'preview-controls') return controls;
      if (id === 'status-banner') return statusBanner;
      if (id === 'insp-stage-box') return stageBox;
      return null;
    },
    createElement(tag) {
      return makeMiniNode(tag);
    },
    addEventListener(type, fn) {
      if (!docListeners.has(type)) docListeners.set(type, new Set());
      docListeners.get(type).add(fn);
    },
    removeEventListener(type, fn) {
      docListeners.get(type)?.delete(fn);
    },
  };

  const state = new StageActionBarState();
  let stageBarDisposed = 0;
  let showcaseDisposed = 0;
  const viewer = Object.assign(Object.create(AssetMuseumViewer.prototype), {
    _selectionToken: 0,
    _rafId: 0,
    _isHidden: false,
    _contextLost: false,
    _lastStageBoxHtml: '',
    autoSpin: false,
    paused: false,
    clipTime: 0,
    surfaceTime: 0,
    lightPresetIdx: 0,
    distance: 2.5,
    postureGauge: null,
    postureGaugeMode: false,
    activeMotionPlan: null,
    _motionPreviewHandle: null,
    _previewGaugeButton: null,
    turntableGroup: new Group(),
    renderer: { render() {} },
    camera: { position: { set() {} }, lookAt() {}, aspect: 1, near: 0.04, updateProjectionMatrix() {} },
    target: { x: 0, y: 0.5, z: 0 },
    yaw: 0,
    pitch: 0,
    stageActionBar: {
      configure: (cfg) => state.configure(cfg),
      clear: () => state.clear(),
      syncExternalSelect: (idx) => state.selectIndex(idx, { trigger: false }),
      syncExternalPaused: (v) => {
        state.paused = v;
      },
      dispose() {
        stageBarDisposed += 1;
      },
    },
  });

  const visHandler = () => {};
  viewer._onVisibilityChange = visHandler;
  globalThis.document.addEventListener('visibilitychange', visHandler);

  t.after(() => {
    viewer.dispose();
    if (prevDoc === undefined) delete globalThis.document;
    else globalThis.document = prevDoc;
    if (prevRaf === undefined) delete globalThis.requestAnimationFrame;
    else globalThis.requestAnimationFrame = prevRaf;
    if (prevCancelRaf === undefined) delete globalThis.cancelAnimationFrame;
    else globalThis.cancelAnimationFrame = prevCancelRaf;
  });

  return {
    viewer,
    state,
    controls,
    statusRow,
    stageBox,
    docListeners,
    activeRafs,
    getStageBarDisposed: () => stageBarDisposed,
    markShowcaseDispose: () => {
      showcaseDisposed += 1;
    },
    getShowcaseDisposed: () => showcaseDisposed,
  };
}

function makeFakeCollector() {
  const calls = [];
  return {
    calls,
    add(jointIndex, rx, ry, rz, weight) {
      calls.push({ jointIndex, rx, ry, rz, weight });
    },
  };
}

test('Static export budget: zero new named production exports and vocabulary reuse', () => {
  assert.deepEqual(Object.keys(MotionPreview).sort(), ['postureGauge', 'previewClips', 'previewTiming']);
  assert.deepEqual(
    Object.keys(AssetViewerMod).sort(),
    [
      'AUDIT_12_ASSET_IDS',
      'AUDIT_12_BY_ID',
      'AUDIT_12_PRESET',
      'AssetMuseumViewer',
      'BOTTOM_LIGHT_PRESET_OPTIONS',
      'CAPABILITY_FILTER_OPTIONS',
      'CRAFT_CATEGORY_BUDGETS',
      'CRAFT_FILTER_OPTIONS',
      'DOMAIN_LABELS_ZH',
      'ExpressionSpecController',
      'SHOWCASE_TOP_CATEGORIES',
      'SHOWCASE_TOP_CATEGORY_IDS',
      'STUDIO_LIGHT_PRESETS',
      'analyzeVertexColorAO',
      'classifyTopCategory',
      'convertHandleToThreeGroup',
      'countInteractionSocketsAndRooms',
      'describeStyleVariantStatus',
      'detectCraftTelemetry',
      'detectStaticCraftTier',
      'filterCatalogItems',
      'formatPackDisplayName',
      'getCleanAssetTag',
      'inferCraftBucket',
      'matchesTopCategory',
      'normalizeTopCategoryId',
      'parseViewerUrlParams',
      'resolveAssetExpressionSpec',
      'resolveGlassToneForPreset',
      'resolveStyleVariantEntry',
    ]
  );

  const src = fs.readFileSync(path.join(REPO_ROOT, 'src/dev/MotionPreview.js'), 'utf8');
  assert.match(src, /from '\.\.\/core\/creature_motion\/CreatureVocabulary\.js'/);
  assert.match(src, /from '\.\.\/core\/creature_motion\/AppendageChains\.js'/);
  assert.match(src, /from '\.\.\/content\/packs\/index\.js'/);
  assert.equal(src.includes('phase2Wire.js'), false, 'no direct phase2Wire import');
  assert.equal(src.includes('Symbol.for'), false, 'no global Symbol.for bridge');
  assert.equal(src.includes(' \u00b7 '), false, 'no spaced middle dots');
  assert.equal(/buildTimestamp|gitSha|commitSha/i.test(src), false, 'no build badge identifiers');
});

test('Reference exemplar: fitted ungulates expose trot and gallop, reject sit/lie_down, and reject unfitted/missing-run cases', async () => {
  const horse = await buildBatch2(14, 1);
  const boar = await buildBatch2(7, 1);
  const deer = await buildBatch3(1, 1);
  try {
    const horsePlan = previewClips(horse);
    const horseKeys = [...horsePlan.primary, ...horsePlan.extra].map((c) => c.key);
    assert.equal(horseKeys.length, new Set(horseKeys).size);
    assert.equal(horsePlan.primary.length, 5);
    assert.equal(horsePlan.primary[4].key, horse.special);
    assert.ok(horsePlan.extra.some((c) => c.key === 'trot' && c.label === '快步'));
    assert.ok(horsePlan.extra.some((c) => c.key === 'gallop' && c.label === '疾驰'));
    // Horse carries a saddle `seat` anchor, not a humanoid preset, so sit/lie_down stay out.
    const horseGaugePlan = previewClips(horse, { gaugeMode: true });
    assert.equal([...horseGaugePlan.extra, ...horseGaugePlan.gaugeOnly].some((c) => c.key === 'sit' || c.key === 'lie_down'), false);
    assert.equal(postureGauge(horse, new Group(), 'sit'), undefined);

    const boarPlan = previewClips(boar);
    assert.ok(boarPlan.extra.some((c) => c.key === 'trot'));
    assert.ok(boarPlan.extra.some((c) => c.key === 'gallop'));

    const deerPlan = previewClips(deer, { candidates: ['rest'] });
    const deerKeys = [...deerPlan.primary, ...deerPlan.extra].map((c) => c.key);
    assert.equal(deerKeys.length, new Set(deerKeys).size);
    assert.ok(deerKeys.includes('trot'));
    assert.ok(deerKeys.includes('gallop'));
    assert.ok(deerKeys.includes('alert'));
    assert.ok(deerKeys.includes('sleep'));
    assert.equal(deerKeys.includes('rest'), false, 'audited deer rest alias deduplicates into sleep');
    assert.equal(deerPlan.aliases.rest, 'sleep');
  } finally {
    horse.dispose();
    boar.dispose();
    deer.dispose();
  }

  // Unfitted ungulate must not expose trot or gallop.
  const unfitted = {
    assetId: 'syn_unfitted_horse',
    archetype: 'quadruped',
    clips: ['idle', 'walk', 'run', 'attack', 'graze'],
    special: 'graze',
    availableActions: ['idle', 'walk', 'run', 'attack', 'special', 'graze'],
    motionFit: { preset: 'ungulate', contacts: [], anchors: [] },
    fitted: false,
    joints: { torso: {}, leg_FL_upper: {}, leg_FR_upper: {}, leg_BL_upper: {}, leg_BR_upper: {} },
    animate() {},
  };
  const unfittedPlan = previewClips(unfitted);
  assert.equal(unfittedPlan.extra.some((c) => c.key === 'trot' || c.key === 'gallop'), false);
  assert.ok(unfittedPlan.diagnostics.some((d) => d.key === 'trot' && d.reason === 'unregistered_implementation'));
  assert.ok(unfittedPlan.diagnostics.some((d) => d.key === 'gallop' && d.reason === 'unregistered_implementation'));

  // Ungulate missing `run` base clip gets `trot` (walk base) but not `gallop` (run base).
  const walkOnly = {
    ...unfitted,
    assetId: 'syn_walk_only_horse',
    fitted: true,
    availableActions: ['idle', 'walk', 'attack', 'special', 'graze'],
  };
  const walkOnlyPlan = previewClips(walkOnly);
  assert.ok(walkOnlyPlan.extra.some((c) => c.key === 'trot'));
  assert.equal(walkOnlyPlan.extra.some((c) => c.key === 'gallop'), false);
  assert.ok(walkOnlyPlan.diagnostics.some((d) => d.key === 'gallop' && d.reason === 'missing_base_clip'));

  // Ungulate without leg chains fails missing_chain.
  const noLegs = {
    ...unfitted,
    assetId: 'syn_no_legs_horse',
    fitted: true,
    joints: { torso: {} },
  };
  const noLegsPlan = previewClips(noLegs);
  assert.equal(noLegsPlan.extra.some((c) => c.key === 'trot' || c.key === 'gallop'), false);
  assert.ok(noLegsPlan.diagnostics.some((d) => d.key === 'trot' && d.reason === 'missing_chain'));
});

test('Reference exemplar: sit/lie_down appear only in gauge mode without a seat, and temporary gauge surfaces are rejected in production', async () => {
  const skeleton = await buildBatch2(13, 1);
  // The original posture-cycle rig has no seat/back anchors. Its replacement
  // catalog mesh carries a modular skeleton and no legacy crouch solver.
  const humanId = batch3.annotations[29].targetId;
  const humanNoAnchors = RACES_CLASSES_PART1_CONFIGS[humanId].build(humanId, { lodLevel: 1 });
  const modular = await buildBatch3(30, 1);
  const group = new Group();
  try {
    // Default mode: no surface -> crouch visible, sit/lie_down gated out into gaugeOnly.
    const defPlan = previewClips(skeleton);
    assert.ok(defPlan.extra.some((c) => c.key === 'crouch' && c.previewOnly === false));
    assert.equal(defPlan.extra.some((c) => c.key === 'sit' || c.key === 'lie_down'), false);
    assert.deepEqual(defPlan.gaugeOnly.map((c) => c.key).sort(), ['lie_down', 'sit']);
    assert.ok(defPlan.gaugeOnly.every((c) => c.previewOnly === true && c.requiresGauge === true));
    assert.ok(defPlan.diagnostics.some((d) => d.key === 'sit' && d.reason === 'missing_surface' && d.previewOnly));
    assert.ok(defPlan.diagnostics.some((d) => d.key === 'lie_down' && d.reason === 'missing_surface' && d.previewOnly));

    // Create temporary gauge and verify preview-only markers and rejection without allowPreviewGauge.
    const sitGauge = postureGauge(skeleton, group, 'sit');
    assert.ok(sitGauge);
    assert.equal(sitGauge.previewGauge, true);
    assert.equal(sitGauge.previewOnly, true);
    assert.equal(sitGauge.kind, 'preview_gauge');
    assert.equal(sitGauge.surface.previewGauge, true);
    assert.equal(sitGauge.surface.previewOnly, true);
    assert.equal(sitGauge.surface.kind, 'preview_gauge');
    assert.equal(sitGauge.mesh.userData.previewGauge, true);
    assert.equal(sitGauge.mesh.userData.previewOnly, true);

    const vocabBlocked = creatureVocabulary.resolve({
      key: 'sit',
      binding: {
        archetype: 'biped',
        availableActions: skeleton.availableActions,
        implementations: ['base', 'posture_cycle'],
        motionFit: skeleton.motionFit,
        joints: Object.keys(skeleton.joints),
      },
      context: { surface: sitGauge.surface },
    });
    assert.equal(vocabBlocked.ok, false);
    assert.equal(vocabBlocked.reason, 'preview_only_surface');

    const postureBlocked = samplePosture({
      fit: skeleton.motionFit,
      key: 'sit',
      stage: 'hold',
      u: 1,
      surface: sitGauge.surface,
      joints: skeleton.joints,
    });
    assert.deepEqual(postureBlocked, { ok: false, reason: 'preview_only_surface' });

    const postureAllowed = samplePosture({
      fit: skeleton.motionFit,
      key: 'sit',
      stage: 'hold',
      u: 1,
      surface: sitGauge.surface,
      joints: skeleton.joints,
      allowPreviewGauge: true,
    });
    assert.equal(postureAllowed.ok, true);

    // Passing gauge surface to previewClips without gaugeMode must still reject it.
    const blockedPlan = previewClips(skeleton, { surface: sitGauge.surface });
    assert.equal(blockedPlan.extra.some((c) => c.key === 'sit' || c.key === 'lie_down'), false);
    assert.ok(blockedPlan.diagnostics.some((d) => d.key === 'sit' && d.reason === 'preview_only_surface'));

    // Passing gauge surface to previewTiming with allowPreviewGauge: false must reject it.
    const timingBlocked = previewTiming(skeleton, 'sit', 1.5, sitGauge.surface, { allowPreviewGauge: false });
    assert.equal(timingBlocked.ok, false);
    assert.equal(timingBlocked.reason, 'preview_only_surface');

    // Gauge disposal is idempotent and releases geometry & material exactly once.
    let geoDisposed = 0;
    let matDisposed = 0;
    sitGauge.mesh.geometry.addEventListener('dispose', () => {
      geoDisposed += 1;
    });
    sitGauge.mesh.material.addEventListener('dispose', () => {
      matDisposed += 1;
    });
    sitGauge.dispose();
    sitGauge.dispose();
    assert.equal(sitGauge.disposed, true);
    assert.equal(geoDisposed, 1);
    assert.equal(matDisposed, 1);
    assert.equal(group.children.length, 0);

    // Gauge mode enabled -> sit/lie_down appear tagged as previewOnly.
    const gaugePlan = previewClips(skeleton, { gaugeMode: true });
    const sitChoice = gaugePlan.extra.find((c) => c.key === 'sit');
    const lieChoice = gaugePlan.extra.find((c) => c.key === 'lie_down');
    assert.ok(sitChoice && sitChoice.label === '坐下' && sitChoice.previewOnly === true && sitChoice.requiresGauge === true);
    assert.ok(lieChoice && lieChoice.label === '躺下' && lieChoice.previewOnly === true && lieChoice.requiresGauge === true);

    // Real surface (no previewGauge flag) -> sit/lie_down appear as non-previewOnly.
    const realPlan = previewClips(skeleton, { surface: REAL_SURFACE });
    assert.ok(realPlan.extra.some((c) => c.key === 'sit' && c.previewOnly === false && c.requiresGauge === false));
    assert.ok(realPlan.extra.some((c) => c.key === 'lie_down' && c.previewOnly === false && c.requiresGauge === false));
    assert.equal(realPlan.gaugeOnly.length, 0);

    // Humanoid without seat/back anchors never gets sit/lie_down or a posture gauge.
    const noAnchorPlan = previewClips(humanNoAnchors, { gaugeMode: true });
    const modularPlan = previewClips(modular, { gaugeMode: true });
    assert.equal(modularPlan.gaugeOnly.length, 0);
    assert.equal(postureGauge(modular, group, 'sit'), undefined);
    assert.ok(noAnchorPlan.extra.some((c) => c.key === 'crouch'));
    assert.equal(noAnchorPlan.extra.some((c) => c.key === 'sit' || c.key === 'lie_down'), false);
    assert.equal(noAnchorPlan.gaugeOnly.length, 0);
    assert.equal(postureGauge(humanNoAnchors, group, 'sit'), undefined);
    assert.equal(group.children.length, 0);
  } finally {
    skeleton.dispose();
    humanNoAnchors.dispose();
    modular.dispose();
  }
});

test('Reference exemplar: legacy avatar branch and buttons stay completely unchanged', (t) => {
  const { viewer, state, controls } = createHeadlessViewer(t);
  const avatar = buildWearableAvatarExemplar({ lodLevel: 1 });
  avatar.nativePreview = true;
  try {
    const plan = previewClips(avatar, { gaugeMode: true });
    assert.deepEqual(plan.primary.map((c) => c.key), ['idle', 'walk', 'run', 'attack', 'special']);
    assert.deepEqual(plan.extra, []);
    assert.deepEqual(plan.gaugeOnly, []);
    assert.deepEqual(plan.diagnostics, []);

    viewer.activeBuiltHandle = avatar;
    viewer._configurePreview(avatar, false);
    const expectedLabels = ['待机', '行走', '奔跑', '攻击', '特技', ...Object.values(avatarLabels)];
    assert.deepEqual(state.items.map((i) => i.label), expectedLabels);
    assert.deepEqual(state.extraToggles.map((x) => x.id), ['avatar_pedestal']);
    assert.deepEqual(controls.children.slice(0, 7).map((b) => b.textContent), ['待机', '行走', '奔跑', '攻击', '特技', '暂停', '陈列底座']);
    assert.equal(state.extraToggles.some((x) => x.id === 'posture_gauge_mode'), false);
  } finally {
    avatar.dispose();
  }
});

test('Aliases, deduplication, variants, legacy wrappers, unknown keys, and dangerous keys', async () => {
  const knight = await buildBatch3(31, 1);
  const bear = await buildBatch2(11, 1);
  const wyvern = buildFourFoldWyvernExemplar();
  try {
    // Sword knight remaps attack slot to attack_sweep, suppresses claw clips, keeps thrust/cleave.
    const knightPlan = previewClips(knight);
    assert.equal(knightPlan.primary[3].key, 'attack_sweep');
    const knightKeys = [...knightPlan.primary, ...knightPlan.extra].map((c) => c.key);
    assert.equal(knightKeys.includes('attack'), false);
    assert.equal(knightKeys.includes('attack_claw_l'), false);
    assert.equal(knightKeys.includes('attack_claw_r'), false);
    assert.ok(knightKeys.includes('attack_thrust'));
    assert.ok(knightKeys.includes('attack_cleave'));

    // Broken right arm falls back to base attack slot and diagnoses hand-action variants.
    const brokenKnight = previewClips(knight, { brokenParts: ['arm_R'] });
    assert.equal(brokenKnight.primary[3].key, 'attack');
    assert.equal(brokenKnight.extra.some((c) => c.key === 'attack_thrust' || c.key === 'attack_cleave'), false);
    assert.ok(brokenKnight.diagnostics.some((d) => d.key === 'attack_sweep' && d.reason === 'broken_limb'));

    // Brown bear built via phase2Wire keeps primary 5th slot `graze` and exposes `stand` via
    // shared WeakMap proof forwarded by src/content/packs/index.js (WP-22O), while an
    // unregistered shallow copy is still rejected.
    const bearShared = previewClips(bear);
    assert.equal(bearShared.primary[4].key, 'graze');
    assert.ok(bearShared.extra.some((c) => c.key === 'stand' && c.label === '直立'));
    assert.equal(bearShared.diagnostics.some((d) => d.key === 'stand' && d.reason === 'unproven_wrapper'), false);

    const bearUnregistered = previewClips({ ...bear });
    assert.equal(bearUnregistered.extra.some((c) => c.key === 'stand'), false);
    assert.ok(bearUnregistered.diagnostics.some((d) => d.key === 'stand' && d.reason === 'unproven_wrapper'));

    const bearWrongProof = previewClips(bear, { legacyWrappers: { stand: { verified: true, target: 'idle' } } });
    assert.equal(bearWrongProof.extra.some((c) => c.key === 'stand'), false);
    assert.ok(bearWrongProof.diagnostics.some((d) => d.key === 'stand' && d.reason === 'unproven_wrapper'));

    const bearProven = previewClips(bear, { legacyWrappers: { stand: { verified: true, target: 'roar' } } });
    assert.ok(bearProven.extra.some((c) => c.key === 'stand' && c.label === '直立'));

    // Wyvern retains legacy 5th slot `fly` and admits conditional `preen` (wings + neck + driver_idle).
    const wyvernPlan = previewClips(wyvern);
    assert.equal(wyvernPlan.primary[4].key, 'fly');
    assert.equal(wyvernPlan.primary[4].label, '飞行');
    assert.ok(wyvernPlan.extra.some((c) => c.key === 'preen' && c.label === '理羽'));
  } finally {
    knight.dispose();
    bear.dispose();
    wyvern.dispose();
  }

  // Non-audited wild deer must reject `rest`.
  const wildPack = await readDescriptor(packSources().find((r) => r.packId.includes('creature_families_wildlife')));
  const wildDeerEntry = wildPack.entries.find((e) => e.id === 'c4_wildlife_deer');
  const wildDeer = wildDeerEntry.buildVisual({ lodLevel: 1, availableActions: wildDeerEntry.availableActions });
  try {
    const wdPlan = previewClips(wildDeer, { candidates: ['rest'] });
    assert.equal(wdPlan.extra.some((c) => c.key === 'rest'), false);
    assert.ok(wdPlan.diagnostics.some((d) => d.key === 'rest' && d.reason === 'unproven_wrapper'));
    assert.equal(wdPlan.aliases.rest, undefined);
  } finally {
    wildDeer.dispose();
  }

  // Shared ear reference (ear_L === ear_R) blocks `alert`.
  const sharedEar = { name: 'ear_shared', parentId: 'head' };
  const fakeHearing = {
    assetId: 'syn_shared_ear',
    archetype: 'quadruped',
    clips: ['idle', 'walk', 'run', 'attack', 'graze'],
    availableActions: ['idle', 'walk', 'run', 'attack', 'special', 'graze', 'alert'],
    variants: { hearing: 'deer', clips: ['alert'] },
    joints: { head: {}, ear_L: sharedEar, ear_R: sharedEar },
    animate() {},
  };
  const sharedEarPlan = previewClips(fakeHearing);
  assert.equal(sharedEarPlan.extra.some((c) => c.key === 'alert'), false);
  assert.ok(sharedEarPlan.diagnostics.some((d) => d.key === 'alert' && d.reason === 'missing_independent_ears'));

  // Standard alias deduplication, alias cycles, shadows, unknown keys, and dangerous keys.
  const messy = {
    assetId: 'syn_messy',
    archetype: 'biped',
    clips: ['idle', 'walk', 'run', 'attack', 'bogus_fifth'],
    availableActions: [
      'idle',
      'walk',
      'run',
      'attack',
      'bite',
      'attack_bite',
      'breath_fire',
      'moonwalk_flip',
      '__proto__',
      'constructor',
      '  padded  ',
    ],
    actionAliases: {
      loop_a: 'loop_b',
      loop_b: 'loop_a',
      walk: 'run',
      breach_slam: 'run',
      tail_sweep: 'attack_tail_sweep',
    },
    animate() {},
  };
  const messyPlan = previewClips(messy, { candidates: ['loop_a'] });
  const messyKeys = [...messyPlan.primary, ...messyPlan.extra].map((c) => c.key);
  assert.equal(messyKeys.filter((k) => k === 'attack_bite').length, 1);
  assert.ok(messyKeys.includes('attack_breath'));
  assert.equal(messyPlan.aliases.bite, 'attack_bite');
  assert.equal(messyPlan.aliases.breath_fire, 'attack_breath');
  assert.equal(messyKeys.includes('moonwalk_flip'), false);
  assert.equal(messyKeys.includes('bogus_fifth'), false);
  assert.equal(messyPlan.primary.some((c) => c.key === 'bogus_fifth' || c.label === '特技'), false);
  assert.ok(messyPlan.diagnostics.some((d) => d.key === 'moonwalk_flip' && d.reason === 'unknown_action'));
  assert.ok(messyPlan.diagnostics.some((d) => d.key === 'bogus_fifth' && d.reason === 'unknown_action'));
  assert.ok(messyPlan.diagnostics.some((d) => d.key === 'loop_a' && d.reason === 'alias_cycle'));
  assert.ok(messyPlan.diagnostics.some((d) => d.key === 'walk' && d.reason === 'alias_shadows_standard'));
  assert.ok(messyPlan.diagnostics.some((d) => d.key === 'breach_slam' && d.reason === 'alias_shadows_standard'));
  assert.equal(messyPlan.diagnostics.some((d) => d.key === 'tail_sweep'), false, 'identical standard alias not flagged');
  assert.ok(messyPlan.diagnostics.some((d) => d.key === '__proto__' && d.reason === 'dangerous_key'));
  assert.ok(messyPlan.diagnostics.some((d) => d.key === 'constructor' && d.reason === 'dangerous_key'));
  assert.ok(messyPlan.diagnostics.some((d) => d.reason === 'invalid_request'));
  assert.equal(({}).polluted, undefined);

  // Invalid null handle.
  const badPlan = previewClips(null);
  assert.deepEqual(badPlan.primary, []);
  assert.ok(badPlan.diagnostics.some((d) => d.reason === 'invalid_handle'));
});

test('Compiled BodyBindings and equipment actions (draw_bow / guard_shield) integrate with sampleEquipmentPose', async () => {
  const compiled = compileBodyBindings(familyBindings);
  const coreRec = packSources().find((r) => r.packId.includes('creature_families_core'));
  const entry = await loadEntry(coreRec.packId, 'cfam_goblin_elite_hierarchy');
  const goblin = entry.buildVisual({ lodLevel: 1 });
  try {
    const bowBinding = compiled.resolve({
      entry,
      nodes: Object.values(goblin.joints),
      equipment: ['bow'],
      authorizedSkills: ['bow_projectile'],
    });

    const plan = previewClips(goblin, {
      bodyBinding: bowBinding,
      equipment: ['bow'],
      authorizedSkills: ['bow_projectile'],
      candidates: ['bite'],
    });
    const bowChoice = plan.extra.find((c) => c.key === 'draw_bow');
    assert.ok(bowChoice);
    assert.equal(bowChoice.label, '拉弓');
    assert.equal(bowChoice.mode, 'once');
    assert.equal(bowChoice.solver, 'equipment');
    assert.equal(bowChoice.usesPreviewTimeline, true);
    // Identical standard aliases copied by BodyBindings must not emit alias_shadows_standard.
    assert.equal(plan.diagnostics.some((d) => d.reason === 'alias_shadows_standard'), false);

    // Sample all three phases and feed timeline directly into sampleEquipmentPose.
    const tEnter = previewTiming(goblin, 'draw_bow', 0.225);
    const tHold = previewTiming(goblin, 'draw_bow', 0.625);
    const tExit = previewTiming(goblin, 'draw_bow', 0.975);
    const tDone = previewTiming(goblin, 'draw_bow', 2.5, undefined, { repeat: false });
    assert.equal(tEnter.phase, 'enter');
    assert.equal(tHold.phase, 'hold');
    assert.equal(tExit.phase, 'exit');
    assert.equal(tDone.phase, 'exit');
    assert.equal(tDone.done, true);
    assert.equal(tEnter.timeline.previewOnly, true);
    assert.equal(tEnter.timeline.kind, 'preview_timeline');

    for (const sample of [tEnter, tHold, tExit]) {
      const out = makeFakeCollector();
      const posed = sampleEquipmentPose(
        {
          key: 'draw_bow',
          binding: bowBinding,
          basePose: {},
          phase: sample.phase,
          u: sample.u,
          weight: 1,
          timeline: sample.timeline,
          equipment: ['bow'],
          authorizedSkills: ['bow_projectile'],
        },
        out
      );
      assert.equal(posed.ok, true);
      assert.ok(posed.written > 0);
    }

    // Missing bow, unauthorized skill, broken arm, and cancelled timeline are rejected.
    const noBow = previewClips(goblin, {
      bodyBinding: bowBinding,
      equipment: [],
      authorizedSkills: ['bow_projectile'],
      candidates: ['draw_bow'],
    });
    assert.equal(noBow.extra.some((c) => c.key === 'draw_bow'), false);
    assert.ok(noBow.diagnostics.some((d) => d.key === 'draw_bow' && d.reason === 'missing_equipment'));

    const noSkill = previewClips(goblin, {
      bodyBinding: bowBinding,
      equipment: ['bow'],
      authorizedSkills: [],
      candidates: ['draw_bow'],
    });
    assert.equal(noSkill.extra.some((c) => c.key === 'draw_bow'), false);
    assert.ok(noSkill.diagnostics.some((d) => d.key === 'draw_bow' && d.reason === 'unauthorized_skill'));

    const brokenArm = previewClips(goblin, {
      bodyBinding: bowBinding,
      equipment: ['bow'],
      authorizedSkills: ['bow_projectile'],
      brokenParts: ['arm_R'],
    });
    assert.equal(brokenArm.extra.some((c) => c.key === 'draw_bow'), false);
    assert.ok(brokenArm.diagnostics.some((d) => d.key === 'draw_bow' && d.reason === 'broken_limb'));

    const cancelled = previewTiming(goblin, 'draw_bow', 0.2, undefined, {
      timeline: { startMs: 0, activeAtMs: 200, recoverAtMs: 500, endMs: 900, elapsedMs: 100, cancelled: true },
    });
    assert.equal(cancelled.ok, false);
    assert.equal(cancelled.reason, 'timeline_cancelled');

    const badTimeline = previewTiming(goblin, 'draw_bow', 0.2, undefined, {
      timeline: { startMs: 100, activeAtMs: 50, recoverAtMs: 200, endMs: 300, elapsedMs: 0 },
    });
    assert.equal(badTimeline.ok, false);
    assert.equal(badTimeline.reason, 'invalid_timeline');

    // Shield guard (looping equipment primitive) + sampleEquipmentPose.
    const shieldBinding = compiled.resolve({
      entry,
      nodes: Object.values(goblin.joints),
      equipment: ['shield'],
      authorizedSkills: ['guard_parry'],
    });
    const shieldPlan = previewClips(goblin, {
      bodyBinding: shieldBinding,
      equipment: ['shield'],
      authorizedSkills: ['guard_parry'],
    });
    const shieldChoice = shieldPlan.extra.find((c) => c.key === 'guard_shield');
    assert.ok(shieldChoice && shieldChoice.label === '举盾' && shieldChoice.mode === 'loop');
    const s0 = previewTiming(goblin, 'guard_shield', 0.08);
    const sLoop = previewTiming(goblin, 'guard_shield', 1.28 + 0.08);
    assert.equal(s0.phase, 'enter');
    assert.equal(s0.done, false);
    assert.equal(sLoop.phase, 'enter');
    assert.equal(sLoop.cycle, 1);

    const shieldOut = makeFakeCollector();
    const shieldPosed = sampleEquipmentPose(
      {
        key: 'guard_shield',
        binding: shieldBinding,
        basePose: {},
        phase: s0.phase,
        u: s0.u,
        weight: 1,
        timeline: s0.timeline,
        equipment: ['shield'],
        authorizedSkills: ['guard_parry'],
      },
      shieldOut
    );
    assert.equal(shieldPosed.ok, true);
    assert.ok(shieldPosed.written > 0);

    // Occupied left hand (holding something other than shield) rejects guard_shield.
    const occShield = previewClips(goblin, {
      bodyBinding: shieldBinding,
      equipment: ['shield'],
      authorizedSkills: ['guard_parry'],
      occupiedHands: { L: 'torch' },
    });
    assert.equal(occShield.extra.some((c) => c.key === 'guard_shield'), false);
    assert.ok(occShield.diagnostics.some((d) => d.key === 'guard_shield' && d.reason === 'hand_occupied'));
  } finally {
    goblin.dispose();
  }
});

test('previewTiming handles three-phase, once, loop, and rejected/unknown inputs accurately', () => {
  const rig = {
    assetId: 'syn_timer',
    motionProfile: { windup: 0.4, strike: 0.2, recovery: 0.5 },
    clips: ['idle', 'walk', 'run', 'attack', 'roar'],
    special: 'roar',
  };

  // Three-phase posture cycle (4s default showcase cadence).
  const pEnter = previewTiming(rig, 'sit', 0.5, REAL_SURFACE);
  const pHold = previewTiming(rig, 'sit', 1.5, REAL_SURFACE);
  const pExit = previewTiming(rig, 'sit', 3.5, REAL_SURFACE);
  const pWrap = previewTiming(rig, 'sit', 4.5, REAL_SURFACE);
  const pOnceEnd = previewTiming(rig, 'crouch', 10, undefined, { repeat: false });
  assert.equal(pEnter.stage, 'enter');
  assert.equal(pEnter.u, 0.5);
  assert.equal(pHold.stage, 'hold');
  assert.equal(pHold.u, 1);
  assert.equal(pExit.stage, 'exit');
  assert.equal(pExit.u, 0.5);
  assert.equal(pWrap.stage, 'enter');
  assert.equal(pWrap.cycle, 1);
  assert.equal(pOnceEnd.stage, 'exit');
  assert.equal(pOnceEnd.done, true);

  // Attack once-only preserves motionProfile windup/strike/recovery and rest interval.
  assert.equal(previewTiming(rig, 'attack_sweep', 0).actionElapsed, 0);
  assert.equal(previewTiming(rig, 'attack_sweep', 0.4).actionElapsed, 0.4);
  assert.equal(previewTiming(rig, 'attack_sweep', 0.6).actionElapsed, 0.6);
  assert.ok(Math.abs(previewTiming(rig, 'attack_sweep', 1.1).actionElapsed - 1.1) < 1e-9);
  assert.equal(previewTiming(rig, 'attack_sweep', 1.1).done, true);
  assert.ok(previewTiming(rig, 'attack_sweep', 1.4).actionElapsed < 0.1);
  assert.equal(previewTiming(rig, 'attack_sweep', 5, undefined, { repeat: false }).actionElapsed, 1.1);

  // Non-attack once-only clips emit actionElapsed and 3-phase transitions.
  for (const key of ['roar', 'hit_flinch', 'stagger', 'death', 'takeoff', 'land']) {
    const entry = creatureVocabulary.get(key);
    const start = previewTiming(rig, key, 0.01);
    const end = previewTiming(rig, key, entry.timing.duration + 0.05, undefined, { repeat: false });
    assert.equal(start.mode, 'once');
    assert.equal(typeof start.actionElapsed, 'number');
    assert.equal(end.done, true);
    assert.equal(end.phase, 'exit');
  }

  // Looping clips omit actionElapsed so multi-cycle driver sequences keep their clock.
  const loop0 = previewTiming(rig, 'graze', 0.5);
  const loop1 = previewTiming(rig, 'graze', 5.0);
  assert.equal(loop0.mode, 'loop');
  assert.equal(loop0.done, false);
  assert.equal('actionElapsed' in loop0, false);
  assert.ok(loop1.cycle >= 2);

  // Negative/NaN/Infinity clamp to 0.
  assert.equal(previewTiming(rig, 'roar', -3).actionElapsed, 0);
  assert.equal(previewTiming(rig, 'roar', Number.NaN).actionElapsed, 0);
  assert.equal(previewTiming(rig, 'roar', Number.POSITIVE_INFINITY).actionElapsed, 0);

  // Unknown, dangerous, and unproven wrapper keys return explicit rejections.
  assert.deepEqual(previewTiming(rig, 'no_such_clip', 0.5), { ok: false, reason: 'unknown_action', key: 'no_such_clip' });
  assert.deepEqual(previewTiming(rig, '__proto__', 0.5), { ok: false, reason: 'dangerous_key', key: '__proto__' });
  assert.equal(previewTiming(rig, 'stand', 0.5).reason, 'unproven_wrapper');

  // Proven legacy wrapper delegates timing to its verified target.
  const bearRig = { assetId: 'c2_fauna_mountain_brown_bear', legacyWrappers: { stand: { verified: true, target: 'roar' } } };
  const standTiming = previewTiming(bearRig, 'stand', 0.1);
  assert.equal(standTiming.mode, 'once');
  assert.equal(standTiming.actionElapsed, 0.1);
});

test('AssetMuseumViewer: gauge toggle, pause, model switch, cache detach, context loss, dispose, and diagnostics', async (t) => {
  const { viewer, state, controls, stageBox, docListeners, activeRafs, getStageBarDisposed } = createHeadlessViewer(t);
  const skeleton = await buildBatch2(13, 1);
  const horse = await buildBatch2(14, 1);
  const skelCv = convertHandleToThreeGroup(skeleton);
  const horseCv = convertHandleToThreeGroup(horse);

  const controller = Object.assign(Object.create(GalleryExperienceController.prototype), {
    viewer,
    activeCacheKey: 'skeleton',
    cache: { gpuCache: new Map([['skeleton', { converted: skelCv }]]) },
    onViewerContextChanged() {},
    dispose() {},
  });
  viewer.showcaseExperience = controller;
  viewer.activeBuiltHandle = skeleton;
  viewer.activeConverted = skelCv;
  viewer.turntableGroup.add(skelCv.group);

  try {
    // 1. Initial configure: gauge mode off, sit/lie_down hidden, toggle present.
    viewer._configurePreview(skeleton, false);
    assert.equal(viewer.postureGaugeMode, false);
    assert.equal(state.items.some((i) => i.label === '坐下' || i.label === '躺下'), false);
    assert.equal(state.extraToggles.some((x) => x.id === 'posture_gauge_mode' && x.pressed === false), true);
    assert.equal(skelCv.group.getObjectByName('posture_gauge'), undefined);

    // 2. Enable gauge mode -> sit & lie_down appear tagged as preview-only.
    state.extraToggles.find((x) => x.id === 'posture_gauge_mode').onToggle();
    assert.equal(viewer.postureGaugeMode, true);
    const sitIdx = state.items.findIndex((i) => i.label === '坐下');
    assert.ok(sitIdx >= 0);
    assert.equal(state.items[sitIdx].previewOnly, true);
    const sitBtn = controls.children.find((b) => b.dataset?.clipKey === 'sit');
    assert.equal(sitBtn.dataset.previewOnly, 'true');
    assert.match(sitBtn.title, /临时量具仅用于预览/);

    // 3. Select sit -> gauge attached, inspector notes preview-only, pause freezes clipTime.
    const animateCalls = [];
    const origAnimate = skeleton.animate.bind(skeleton);
    skeleton.animate = (tSec, clip, params) => {
      animateCalls.push({ tSec, clip, params });
      return origAnimate(tSec, clip, params);
    };
    state.selectIndex(sitIdx);
    assert.equal(viewer.activeClip, 'sit');
    assert.ok(viewer.postureGauge);
    assert.equal(viewer.postureGauge.previewOnly, true);
    const marker1 = skelCv.group.getObjectByName('posture_gauge');
    assert.ok(marker1);
    let m1Geo = 0;
    let m1Mat = 0;
    marker1.geometry.addEventListener('dispose', () => { m1Geo += 1; });
    marker1.material.addEventListener('dispose', () => { m1Mat += 1; });

    const runOneFrame = (deltaMs = 50) => {
      viewer.lastTick = performance.now() - deltaMs;
      const pending = [...activeRafs.entries()];
      activeRafs.clear();
      if (pending.length > 0) {
        for (const [, cb] of pending) cb(performance.now());
      } else {
        viewer._tick();
      }
    };
    runOneFrame(50);
    assert.ok(viewer.clipTime > 0);
    assert.equal(animateCalls.at(-1).params.allowPreviewGauge, true);
    assert.equal(animateCalls.at(-1).params.surface.previewGauge, true);
    const countBeforePause = animateCalls.length;
    const timeBeforePause = viewer.clipTime;

    viewer._applyPreviewPausedState(true);
    assert.equal(viewer.paused, true);
    assert.ok(viewer.postureGauge, 'pause keeps gauge mounted without leaking');
    runOneFrame(50);
    assert.equal(viewer.clipTime, timeBeforePause);
    assert.equal(animateCalls.length, countBeforePause);

    // 4. Switch to idle -> gauge disposed once.
    state.selectIndex(0);
    assert.equal(viewer.activeClip, 'idle');
    assert.equal(viewer.postureGauge, null);
    assert.equal(m1Geo, 1);
    assert.equal(m1Mat, 1);
    assert.equal(skelCv.group.getObjectByName('posture_gauge'), undefined);

    // 5. Select lie_down, then exit gauge mode -> gauge disposed, sit/lie_down hidden, returns to idle.
    state.selectIndex(state.items.findIndex((i) => i.label === '躺下'));
    const marker2 = skelCv.group.getObjectByName('posture_gauge');
    let m2Geo = 0;
    marker2.geometry.addEventListener('dispose', () => { m2Geo += 1; });
    state.extraToggles.find((x) => x.id === 'posture_gauge_mode').onToggle();
    assert.equal(viewer.postureGaugeMode, false);
    assert.equal(viewer.postureGauge, null);
    assert.equal(m2Geo, 1);
    assert.equal(viewer.activeClip, 'idle');
    assert.equal(state.items.some((i) => i.label === '坐下' || i.label === '躺下'), false);

    // 6. External cache detach via GalleryExperienceController.releaseActiveVisual clears gauge.
    state.extraToggles.find((x) => x.id === 'posture_gauge_mode').onToggle();
    state.selectIndex(state.items.findIndex((i) => i.label === '坐下'));
    const savedGauge = viewer.postureGauge;
    assert.ok(savedGauge);
    controller.releaseActiveVisual();
    assert.equal(viewer.postureGauge, null);
    assert.equal(savedGauge.disposed, true);
    assert.equal(skelCv.group.getObjectByName('posture_gauge'), undefined);

    // 7. Model switch disposes gauge and resets postureGaugeMode.
    viewer._clearActiveVisual();
    viewer.turntableGroup.add(skelCv.group);
    viewer.activeConverted = skelCv;
    viewer.activeBuiltHandle = skeleton;
    controller.activeCacheKey = 'skeleton';
    viewer._configurePreview(skeleton, false);
    assert.equal(viewer.postureGaugeMode, false);
    state.extraToggles.find((x) => x.id === 'posture_gauge_mode').onToggle();
    state.selectIndex(state.items.findIndex((i) => i.label === '坐下'));
    const gBeforeSwitch = viewer.postureGauge;
    assert.ok(gBeforeSwitch);
    viewer.activeBuiltHandle = horse;
    viewer.activeConverted = horseCv;
    viewer._configurePreview(horse, false);
    assert.equal(gBeforeSwitch.disposed, true);
    assert.equal(viewer.postureGauge, null);
    assert.equal(viewer.postureGaugeMode, false);
    assert.ok(state.items.some((i) => i.label === '快步'));
    assert.ok(state.items.some((i) => i.label === '疾驰'));
    assert.equal(state.extraToggles.some((x) => x.id === 'posture_gauge_mode'), false);

    // 8. Context loss disposes gauge and cancels rAF.
    viewer.activeBuiltHandle = skeleton;
    viewer.activeConverted = skelCv;
    viewer._configurePreview(skeleton, false);
    state.extraToggles.find((x) => x.id === 'posture_gauge_mode').onToggle();
    state.selectIndex(state.items.findIndex((i) => i.label === '坐下'));
    const gBeforeLoss = viewer.postureGauge;
    viewer.requestRender();
    assert.ok(activeRafs.size > 0);
    viewer.onWebGLContextLost();
    assert.equal(gBeforeLoss.disposed, true);
    assert.equal(viewer.postureGauge, null);
    assert.equal(viewer.postureGaugeMode, false);
    assert.equal(viewer.isRenderLoopActive(), false);
    assert.equal(activeRafs.size, 0);

    // 9. Inspector diagnostics escape HTML and show unknown-action count cleanly.
    const diagHandle = {
      assetId: 'syn_diag',
      clips: ['idle', 'walk', 'run', 'attack', 'special'],
      availableActions: ['idle', 'walk', 'run', 'attack', 'special', '<script>x</script>'],
      animate() {},
    };
    viewer.activeBuiltHandle = diagHandle;
    viewer.activeConverted = horseCv;
    viewer._contextLost = false;
    controller.detailsOpen = true;
    controller.activeSheetTab = 'inspector';
    viewer._configurePreview(diagHandle, false);
    viewer._syncStageStatus();
    assert.match(stageBox.innerHTML, /动作诊断/);
    assert.equal(stageBox.innerHTML.includes('<script>'), false);
    assert.equal(stageBox.innerHTML.includes('&lt;script&gt;'), true);

    // 10. Disposed handle is never animated on _tick.
    let disposedCalls = 0;
    viewer.activeBuiltHandle = {
      disposed: true,
      animate() { disposedCalls += 1; },
    };
    assert.equal(viewer._hasContinuousAnimation(), false);
    runOneFrame(50);
    assert.equal(disposedCalls, 0);

    // 11. viewer.dispose() clears active gauge, listeners, rAF, plan, and is idempotent.
    viewer.activeBuiltHandle = skeleton;
    viewer.activeConverted = skelCv;
    viewer._configurePreview(skeleton, false);
    state.extraToggles.find((x) => x.id === 'posture_gauge_mode').onToggle();
    state.selectIndex(state.items.findIndex((i) => i.label === '坐下'));
    const gBeforeDispose = viewer.postureGauge;
    assert.ok(gBeforeDispose);
    let gDisposeCount = 0;
    gBeforeDispose.mesh.geometry.addEventListener('dispose', () => { gDisposeCount += 1; });
    viewer.requestRender();
    viewer.dispose();
    viewer.dispose();
    assert.equal(gBeforeDispose.disposed, true);
    assert.equal(gDisposeCount, 1);
    assert.equal(viewer.isRenderLoopActive(), false);
    assert.equal(activeRafs.size, 0);
    assert.equal(docListeners.get('visibilitychange')?.size ?? 0, 0);
    assert.equal(viewer.activeMotionPlan, null);
    assert.equal(viewer.postureGauge, null);
    assert.equal(viewer.postureGaugeMode, false);
    assert.ok(getStageBarDisposed() >= 1);
  } finally {
    skelCv.dispose();
    horseCv.dispose();
    skeleton.dispose();
    horse.dispose();
  }
});

test('WP-22O: MotionPreview reuses resolveAppendages and verifies special fifth slot without expanding pulse', async () => {
  const { compileBodyBindings } = await import('../src/core/creature_motion/BodyBindings.js');
  const crabNodes = [
    { name: 'root', parentId: null },
    { name: 'torso', parentId: 'root' },
    { name: 'head', parentId: 'torso' },
    { name: 'pincer_L_base', parentId: 'torso' },
    { name: 'pincer_L_tip', parentId: 'pincer_L_base' },
    { name: 'pincer_R_base', parentId: 'torso' },
    { name: 'pincer_R_tip', parentId: 'pincer_R_base' },
    { name: 'antenna_L', parentId: 'head' },
    { name: 'antenna_R', parentId: 'head' },
  ];
  const compiler = compileBodyBindings([
    { id: 'crab_preview', archetype: 'crustacean_arachnid', capabilities: { implementations: ['social', 'habit'] } },
  ]);
  const compiled = compiler.resolve({
    entry: {
      id: 'syn_crab',
      motionProfile: { archetype: 'crustacean_arachnid' },
      availableActions: ['idle', 'walk', 'run', 'attack', 'special'],
      creatureMeta: { loftVerified: true },
    },
    nodes: crabNodes,
  });
  const crabHandle = {
    assetId: 'syn_crab',
    archetype: 'crustacean_arachnid',
    clips: ['idle', 'walk', 'run', 'attack', 'scuttle'],
    availableActions: ['idle', 'walk', 'run', 'attack', 'special'],
    joints: Object.fromEntries(crabNodes.map((n) => [n.name, { ...n }])),
    animate() {},
  };
  const okPlan = previewClips(crabHandle, {
    bodyBinding: compiled,
    candidates: ['signal', 'dig', 'weave'],
    surface: REAL_SURFACE,
    webAnchor: [0, 1, 0],
  });
  assert.deepEqual(okPlan.extra.map((c) => c.key).sort(), ['dig', 'signal', 'weave']);

  const partialPlan = previewClips(crabHandle, {
    bodyBinding: compiled,
    candidates: ['signal'],
    brokenParts: ['pincer_L_base'],
  });
  assert.ok(partialPlan.extra.some((c) => c.key === 'signal'));

  const brokenPlan = previewClips(crabHandle, {
    bodyBinding: compiled,
    candidates: ['signal'],
    brokenParts: ['appendages'],
  });
  assert.equal(brokenPlan.extra.some((c) => c.key === 'signal'), false);
  assert.ok(brokenPlan.diagnostics.some((d) => d.key === 'signal' && d.reason === 'broken_limb'));

  const boolPlan = previewClips(crabHandle, {
    implementations: ['social'],
    binding: { chains: { appendages: true } },
    candidates: ['signal'],
  });
  assert.equal(boolPlan.extra.some((c) => c.key === 'signal'), false);
  assert.ok(boolPlan.diagnostics.some((d) => d.key === 'appendages' && d.reason === 'invalid_chain'));

  const flatMultiPlan = previewClips(crabHandle, {
    implementations: ['social'],
    binding: { chains: { appendages: ['pincer_L_base', 'pincer_L_tip', 'pincer_R_base', 'pincer_R_tip'] } },
    candidates: ['signal'],
  });
  assert.equal(flatMultiPlan.extra.some((c) => c.key === 'signal'), false);
  assert.ok(flatMultiPlan.diagnostics.some((d) => d.key === 'signal' && d.reason === 'broken_chain'));

  // Spoofed pulse 5th slot on floating_ethereal is rejected; special 5th slot resolves cleanly.
  const spoofFloater = {
    assetId: 'syn_floater',
    archetype: 'floating_ethereal',
    special: 'pulse',
    clips: ['idle', 'walk', 'run', 'attack', 'pulse'],
    availableActions: ['idle', 'walk', 'run', 'attack', 'pulse'],
    animate() {},
  };
  const spoofPlan = previewClips(spoofFloater);
  assert.equal(spoofPlan.primary.some((c) => c.key === 'pulse'), false);
  assert.ok(spoofPlan.diagnostics.some((d) => d.key === 'pulse' && d.reason === 'unproven_wrapper'));
  assert.equal(previewTiming(spoofFloater, 'pulse', 0.2).reason, 'unproven_wrapper');

  const validFloater = {
    assetId: 'syn_floater_ok',
    archetype: 'floating_ethereal',
    special: 'special',
    clips: ['idle', 'walk', 'run', 'attack', 'special'],
    availableActions: ['idle', 'walk', 'run', 'attack', 'special'],
    animate() {},
  };
  const validPlan = previewClips(validFloater);
  assert.equal(validPlan.primary[4].key, 'special');
  assert.equal(validPlan.primary[4].label, '特技');
  assert.equal(previewTiming(validFloater, 'special', 0.25).mode, 'once');
});
