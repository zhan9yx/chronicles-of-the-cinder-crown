/**
 * @file tests/showcase-motion-v2.test.js
 * WP-AC22: Comprehensive verification suite for Showcase Unified Motion v2 Entrypoint:
 *   1. All 3 presentation modes (`in_place`, `treadmill` floor belt sync, `real_move`
 *      short-path displacement with smooth turn-around / loop-reset, clean stance
 *      anchor release, and zero foot sliding).
 *   2. Unified stage clock (`dt`, `pause`, `resume`, `stepFrame`, `playbackSpeed`,
 *      explicit `travelDistanceM` separation from camera distance) and CharacterStudio
 *      hook slot (`registerCharacterStudio` / `getCharacterStudioHook`).
 *   3. V2-migrated actions on REAL catalog creatures & humanoids (goose/chicken avian
 *      Z-fold rest, horse standing sleep, sheep 4-hoof gallop, humanoid 1h_sword /
 *      polearm_spear / magic_staff / staff_melee / bow_ranged) execute via
 *      `MotionStageV2` with `legacyDoubleWriteCount === 0` (spies prove ZERO bone
 *      touches from legacy stabilizer, legacy ShowcaseSoftIk, legacy Crossfader,
 *      legacy CueDriver, or legacy handle.animate).
 *   4. Combat `ActionTimeline` traverses `windup -> active -> release -> recovery ->
 *      cancel_window` (plus `interrupted` on cancel) without hardcoded 1.55s loop.
 *   5. Unmigrated legacy actions (`preen`, `dance`, `idle`) cleanly route to legacy
 *      path with zero regression, while forbidden cross-topology actions never leak
 *      to legacy.
 *   6. AssetMuseumViewer UI controls (`原地 / 跑步机 / 实走`, humanoid weapon switcher,
 *      treadmill floor sync), V1/V2 variant switching, cross-creature switching, and
 *      idempotent disposal with zero leaked controllers or listeners.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as THREE from 'three';

import {
  CURATED_SHOWCASE_COMBAT_SET_IDS,
  HUMANOID_COMBAT_SET_OPTIONS,
  MotionStageV2,
  PRESENTATION_MODES,
  PRESENTATION_MODE_OPTIONS,
  clearRegisteredMotionProgramV2,
  getCharacterStudioHook,
  loadMotionProgramV2,
  onCharacterStudioChanged,
  registerCharacterStudio,
  registerMotionProgramV2,
} from '../src/dev/showcase/MotionStageV2.js';
import {
  MAX_CONTACT_RESIDUAL_M,
  MAX_STANCE_SLIP_M,
  POSE_COMMIT_STAGES,
  parseMotionProgramV2,
} from '../src/core/creature_motion/MotionProgramRuntime.js';
import {
  CreaturePoseCrossfader,
  ExtendedCreatureCueDriver,
  ShowcaseAnatomicalStabilizer,
} from '../src/dev/showcase/Turn24ShowcaseExtensions.js';
import { ShowcaseSoftIkRig } from '../src/dev/showcase/ShowcaseSoftIk.js';
import { AssetMuseumViewer, convertHandleToThreeGroup } from '../src/dev/assetViewerApp.js';
import { previewClips, previewTiming } from '../src/dev/MotionPreview.js';
import { StageActionBarController } from '../src/dev/showcase/StageActionBar.js';
import { packSources, readDescriptor } from '../src/core/asset_runtime/PackSources.js';
import { validateTextHygiene } from '../src/contracts/validators.js';
import { scanSourceForCopyAndIp } from '../scripts/engineering/check-copy-and-ip.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');
const PROGRAM_PATH = path.join(REPO_ROOT, 'public', 'data', 'motion_library', 'motion_program.v2.json');
const PROGRAM = parseMotionProgramV2(fs.readFileSync(PROGRAM_PATH, 'utf8'));

const PACK_CACHE = new Map();
async function loadRealEntry(packId, entryId) {
  let pack = PACK_CACHE.get(packId);
  if (!pack) {
    const rec = packSources().find((p) => p.packId === packId);
    assert.ok(rec, `Missing pack ${packId}`);
    pack = await readDescriptor(rec);
    PACK_CACHE.set(packId, pack);
  }
  const entry = pack.entries.find((e) => e.id === entryId);
  assert.ok(entry, `Missing entry ${packId}:${entryId}`);
  return { entry, pack };
}

function makeFakeElement(tag = 'div') {
  const classes = new Set();
  const attrs = new Map();
  const listeners = new Map();
  return {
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
      toggle(cls, force) {
        const next = force === undefined ? !classes.has(cls) : Boolean(force);
        if (next) classes.add(cls);
        else classes.delete(cls);
        return next;
      },
      contains(cls) {
        return classes.has(cls);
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
    addEventListener(evt, fn) {
      if (!listeners.has(evt)) listeners.set(evt, []);
      listeners.get(evt).push(fn);
    },
    appendChild(child) {
      child.parentElement = this;
      this.children.push(child);
      return child;
    },
    replaceChildren(...nodes) {
      this.children = [...nodes];
    },
    get childElementCount() {
      return this.children.length;
    },
    click() {
      if (typeof this.onclick === 'function') this.onclick();
      for (const fn of listeners.get('click') || []) fn();
    },
    remove() {},
  };
}

function createHeadlessShowcaseViewer(t) {
  const elements = new Map([
    ['preview-controls', makeFakeElement('div')],
    ['status-banner', makeFakeElement('div')],
    ['insp-stage-box', makeFakeElement('div')],
    ['style-variant-bar', makeFakeElement('div')],
    ['style-variant-toggle', makeFakeElement('div')],
    ['btn-style-v1', makeFakeElement('button')],
    ['btn-style-v2', makeFakeElement('button')],
    ['style-variant-pill', makeFakeElement('span')],
    ['expression-spec-bar', makeFakeElement('div')],
    ['expression-spec-chips', makeFakeElement('div')],
  ]);
  const statusWrap = makeFakeElement('div');
  statusWrap.appendChild(elements.get('status-banner'));

  const origDoc = globalThis.document;
  globalThis.document = {
    getElementById: (id) => elements.get(id) || null,
    createElement: (tag) => makeFakeElement(tag),
    querySelectorAll: () => [],
  };

  const stageBar = new StageActionBarController();
  const metricGridGroup = new THREE.Group();
  metricGridGroup.name = 'metric_floor_grid';

  const viewer = Object.assign(Object.create(AssetMuseumViewer.prototype), {
    currentItem: null,
    activeStyleVariant: 'v1',
    currentLod: 1,
    wireframe: false,
    lightPresetIdx: 0,
    paused: false,
    autoSpin: false,
    _isHidden: false,
    _contextLost: false,
    _selectionToken: 1,
    turntableGroup: new THREE.Group(),
    metricGridGroup,
    scene: new THREE.Scene(),
    camera: new THREE.PerspectiveCamera(),
    target: new THREE.Vector3(),
    hemiLight: new THREE.HemisphereLight(),
    sunLight: new THREE.DirectionalLight(),
    rimLight: new THREE.DirectionalLight(),
    renderer: { toneMappingExposure: 1, render() {} },
    stageActionBar: stageBar,
    _syncUrlState() {},
    _renderInspectorPanel() {},
    _updateRowTierBadge() {},
    _updateV2CoveragePill() {},
    requestRender() {},
    _drawView() {},
    _hasContinuousAnimation() {
      return false;
    },
  });
  viewer.scene.background = new THREE.Color(0xcce8fd);

  t.after(() => {
    viewer._clearActiveVisual(true);
    clearRegisteredMotionProgramV2();
    if (origDoc === undefined) delete globalThis.document;
    else globalThis.document = origDoc;
  });

  return { viewer, elements, stageBar, metricGridGroup };
}

function snapshotGroupBones(rootGroup) {
  const snap = new Map();
  rootGroup.traverse((n) => {
    if (n === rootGroup || n.isMesh || !n.name) return;
    snap.set(n.name, {
      px: n.position.x,
      py: n.position.y,
      pz: n.position.z,
      rx: n.rotation.x,
      ry: n.rotation.y,
      rz: n.rotation.z,
    });
  });
  return snap;
}

function assertBonesUnchanged(beforeSnap, rootGroup, label) {
  const afterSnap = snapshotGroupBones(rootGroup);
  for (const [name, b] of beforeSnap.entries()) {
    const a = afterSnap.get(name);
    assert.ok(a, `${label}: bone ${name} disappeared`);
    assert.equal(a.px, b.px, `${label}: bone ${name}.position.x mutated`);
    assert.equal(a.py, b.py, `${label}: bone ${name}.position.y mutated`);
    assert.equal(a.pz, b.pz, `${label}: bone ${name}.position.z mutated`);
    assert.equal(a.rx, b.rx, `${label}: bone ${name}.rotation.x mutated`);
    assert.equal(a.ry, b.ry, `${label}: bone ${name}.rotation.y mutated`);
    assert.equal(a.rz, b.rz, `${label}: bone ${name}.rotation.z mutated`);
  }
}

test('MotionStageV2 loads motion_program.v2.json cleanly and exposes all 3 presentation modes + stage clock controls', async () => {
  clearRegisteredMotionProgramV2();
  const loadRes = await loadMotionProgramV2();
  assert.equal(loadRes.loaded, true);
  assert.ok(loadRes.program);
  assert.deepEqual(
    PRESENTATION_MODE_OPTIONS.map((o) => [o.id, o.label]),
    [
      ['in_place', '原地'],
      ['treadmill', '跑步机'],
      ['real_move', '实走'],
    ],
  );

  const { entry } = await loadRealEntry('pack_fauna_creature_families_wildlife', 'c4_wildlife_sheep');
  const handle = entry.buildVisual({ lodLevel: 1 });
  const cv = convertHandleToThreeGroup(handle, false, 1, entry);

  try {
    const stage = new MotionStageV2({
      program: PROGRAM,
      rootGroup: cv.group,
      handle,
      subject: { entry, handle },
      presentationMode: PRESENTATION_MODES.IN_PLACE,
      initialClip: 'gallop',
    });

    // 1. Unified stage clock: pause freezes tick(), stepFrame() still advances exactly 1 frame, playbackSpeed scales dt
    stage.pause();
    assert.equal(stage.isPaused(), true);
    const pausedTick = stage.tick(0.05);
    assert.equal(pausedTick.simMs, 0, 'paused tick must not advance simMs');

    const stepped = stage.stepFrame(1 / 60);
    assert.equal(stepped.ok, true);
    assert.equal(stepped.route, 'v2');
    assert.equal(stepped.simMs, Math.round((1 / 60) * 1000), 'stepFrame must advance by 1 frame even while paused');

    stage.resume();
    assert.equal(stage.isPaused(), false);
    stage.setPlaybackSpeed(2.0);
    assert.equal(stage.getPlaybackSpeed(), 2.0);
    const fastBefore = stage.getStageClock().simMs;
    stage.tick(0.05);
    assert.equal(stage.getStageClock().simMs - fastBefore, 100, '2x playbackSpeed doubles effective dt');
    stage.setPlaybackSpeed(1.0);

    // 2. Mode 1: in_place keeps root at origin, zero belt velocity/offset, advances travelDistanceM cleanly
    const rInPlace = stage.tick(0.05);
    assert.equal(rInPlace.presentationMode, PRESENTATION_MODES.IN_PLACE);
    assert.deepEqual(rInPlace.actorWorldPosM, [0, 0, 0]);
    assert.equal(cv.group.position.x, 0);
    assert.equal(cv.group.position.z, 0);
    assert.equal(rInPlace.beltVelocityMps, 0);
    assert.equal(rInPlace.beltOffsetM, 0);
    assert.ok(rInPlace.travelDistanceM > 0);
    assert.equal(rInPlace.legacyDoubleWriteCount, 0);

    // 3. Mode 2: treadmill keeps root centered and emits synchronized negative belt velocity + belt offset
    stage.setPresentationMode(PRESENTATION_MODES.TREADMILL);
    let lastTread = null;
    for (let i = 0; i < 15; i += 1) {
      lastTread = stage.tick(0.04);
      assert.equal(lastTread.ok, true);
      assert.equal(lastTread.route, 'v2');
      assert.deepEqual(lastTread.actorWorldPosM, [0, 0, 0]);
      assert.equal(cv.group.position.x, 0);
      assert.equal(cv.group.position.z, 0);
      assert.ok(lastTread.diagnostics.maxFootResidualM <= MAX_CONTACT_RESIDUAL_M + 1e-6);
    }
    assert.ok(lastTread.beltVelocityMps < -1.0, `treadmill beltVelocityMps must be negative (got ${lastTread.beltVelocityMps})`);
    assert.ok(lastTread.beltOffsetM < -1.0, `treadmill beltOffsetM must scroll negatively (got ${lastTread.beltOffsetM})`);

    // 4. Mode 3: real_move short-path displacement, smooth turn-around + clean stance anchor release, zero foot slip!
    stage.setPresentationMode(PRESENTATION_MODES.REAL_MOVE, {
      shortPathLengthM: 6.0,
      realMoveLoopStyle: 'turn_around',
    });
    let maxObservedZ = 0;
    let maxSlipM = 0;
    let maxResidualM = 0;
    let sawTurn = false;
    let sawLockedStance = false;

    for (let i = 0; i < 90; i += 1) {
      const step = stage.tick(0.04);
      assert.equal(step.ok, true);
      assert.equal(step.route, 'v2');
      assert.equal(step.beltVelocityMps, 0);
      assert.equal(step.beltOffsetM, 0);
      const z = Math.abs(step.actorWorldPosM[2]);
      if (z > maxObservedZ) maxObservedZ = z;
      assert.ok(z <= 3.001, `real_move must stay within half shortPathLengthM=3.0m (got ${z})`);
      if (step.diagnostics.maxFootSlipM > maxSlipM) maxSlipM = step.diagnostics.maxFootSlipM;
      if (step.diagnostics.maxFootResidualM > maxResidualM) maxResidualM = step.diagnostics.maxFootResidualM;
      if (step.diagnostics.turnActive) sawTurn = true;
      if (step.diagnostics.activeStanceAnchors.length > 0) sawLockedStance = true;
    }

    assert.ok(maxObservedZ >= 2.5, `real_move must traverse short path (maxZ=${maxObservedZ})`);
    assert.equal(sawTurn, true, 'real_move turn_around must execute smooth turn at path boundary');
    assert.equal(sawLockedStance, true, 'real_move must lock stance anchors during grounded hoof frames');
    assert.ok(stage.getDiagnostics().turnAroundCount >= 1);
    assert.ok(stage.getDiagnostics().stanceAnchorReleaseCount >= 1, 'boundary turn must release stance anchors cleanly');
    assert.ok(maxSlipM <= MAX_STANCE_SLIP_M + 1e-6, `real_move foot slip ${maxSlipM} exceeded 2mm`);
    assert.ok(maxResidualM <= MAX_CONTACT_RESIDUAL_M + 1e-6, `real_move foot residual ${maxResidualM} exceeded 1mm`);

    // Also verify loop_reset mode cleanly releases stance anchors on path wrap
    const prevReleaseCount = stage.getDiagnostics().stanceAnchorReleaseCount;
    stage.setPresentationMode(PRESENTATION_MODES.REAL_MOVE, {
      shortPathLengthM: 4.0,
      realMoveLoopStyle: 'loop_reset',
    });
    for (let i = 0; i < 60; i += 1) {
      const step = stage.tick(0.04);
      assert.equal(step.ok, true);
      assert.ok(step.diagnostics.maxFootSlipM <= MAX_STANCE_SLIP_M + 1e-6);
    }
    assert.ok(stage.getDiagnostics().loopResetCount >= 1, 'loop_reset must wrap cleanly at path end');
    assert.ok(stage.getDiagnostics().stanceAnchorReleaseCount > prevReleaseCount);

    // Returning to in_place cleanly restores root origin & yaw
    stage.setPresentationMode(PRESENTATION_MODES.IN_PLACE);
    assert.equal(cv.group.position.x, 0);
    assert.equal(cv.group.position.z, 0);
    assert.equal(cv.group.rotation.y, 0);

    stage.dispose();
  } finally {
    cv.dispose();
    handle.dispose?.();
    clearRegisteredMotionProgramV2();
  }
});

test('V2 actions (goose/chicken avian Z-fold, horse standing sleep, sheep 4-hoof gallop) execute with legacyDoubleWriteCount === 0 and ZERO legacy bone touches', async (t) => {
  registerMotionProgramV2(PROGRAM);
  const { viewer } = createHeadlessShowcaseViewer(t);

  // --- 1. Goose & Chicken Avian Z-Fold Rest ---
  for (const [packId, entryId] of [
    ['pack_c10_ambient_wildlife_and_critters', 'c10_amb_riverbend_white_goose'],
    ['pack_fauna_creature_families_wildlife', 'c4_wildlife_chicken'],
  ]) {
    const { entry } = await loadRealEntry(packId, entryId);
    const handle = entry.buildVisual({ lodLevel: 1 });
    const cv = convertHandleToThreeGroup(handle, false, 1, entry);

    let legacyAnimateCalls = 0;
    const origAnimate = handle.animate.bind(handle);
    handle.animate = (...args) => {
      legacyAnimateCalls += 1;
      return origAnimate(...args);
    };

    try {
      viewer.currentItem = { entry, packId, domain: 'fauna' };
      viewer.activeBuiltHandle = handle;
      viewer.activeConverted = cv;
      viewer.turntableGroup.add(cv.group);
      viewer._configurePreview(handle, false);

      // Spy on ALL 4 legacy bone writers
      let stabCalls = 0;
      let softIkCalls = 0;
      let crossfadeCalls = 0;
      let cueDriverCalls = 0;
      const origStab = viewer._anatomicalStabilizer.stabilize.bind(viewer._anatomicalStabilizer);
      const origIk = viewer._softIkRig.applySoftIk.bind(viewer._softIkRig);
      const origCf = viewer._creatureCrossfader.applyBlend.bind(viewer._creatureCrossfader);
      const origCue = viewer._creatureCueDriver.apply.bind(viewer._creatureCueDriver);
      viewer._anatomicalStabilizer.stabilize = (...a) => { stabCalls += 1; return origStab(...a); };
      viewer._softIkRig.applySoftIk = (...a) => { softIkCalls += 1; return origIk(...a); };
      viewer._creatureCrossfader.applyBlend = (...a) => { crossfadeCalls += 1; return origCf(...a); };
      viewer._creatureCueDriver.apply = (...a) => { cueDriverCalls += 1; return origCue(...a); };

      // Select sleep / avian_tucked_rest
      viewer.activeClip = 'avian_tucked_rest';
      viewer.getMotionStageV2().setClip('avian_tucked_rest');

      // Confirm V2 bypass flags are armed on all legacy writers
      assert.equal(viewer._anatomicalStabilizer.isV2Bypassed(), true);
      assert.equal(viewer._softIkRig.isV2Bypassed(), true);
      assert.equal(viewer._creatureCrossfader.isV2Bypassed(), true);
      assert.equal(viewer._creatureCueDriver.isV2Bypassed(), true);

      // Run 5 frames via viewer._tick()
      for (let f = 0; f < 5; f += 1) {
        viewer.lastTick = performance.now() - 32;
        viewer._tick();
      }

      const diag = viewer.getMotionStageV2().getDiagnostics();
      assert.equal(diag.route, 'v2', `${entryId} avian_tucked_rest must route to v2`);
      assert.equal(diag.isV2Migrated, true);
      assert.equal(diag.resolvedActivity, 'avian_tucked_rest');
      assert.equal(diag.legacyDoubleWriteCount, 0);
      assert.equal(diag.stageOrderVerified, true);
      assert.deepEqual(diag.stageTrace, [...POSE_COMMIT_STAGES]);
      assert.equal(diag.inversionDetected, false);

      // Spies prove ZERO legacy passes ran!
      assert.equal(legacyAnimateCalls, 0, `${entryId}: legacy handle.animate must NOT run on V2`);
      assert.equal(stabCalls, 0, `${entryId}: legacy stabilizer must NOT run on V2`);
      assert.equal(softIkCalls, 0, `${entryId}: legacy ShowcaseSoftIk must NOT run on V2`);
      assert.equal(crossfadeCalls, 0, `${entryId}: legacy Crossfader must NOT run on V2`);
      assert.equal(cueDriverCalls, 0, `${entryId}: legacy CueDriver must NOT run on V2`);

      // Verify true avian Z-fold angles committed to live Three.js bones!
      const legLU = cv.group.getObjectByName('leg_L_upper');
      const legRU = cv.group.getObjectByName('leg_R_upper');
      const legLL = cv.group.getObjectByName('leg_L_lower');
      const legRL = cv.group.getObjectByName('leg_R_lower');
      assert.ok(legLU.rotation.x > 0.2, `${entryId} leg_L_upper.rx must be > 0.2 (got ${legLU.rotation.x})`);
      assert.ok(legRU.rotation.x > 0.2, `${entryId} leg_R_upper.rx must be > 0.2 (got ${legRU.rotation.x})`);
      assert.ok(legLL.rotation.x < -0.5, `${entryId} leg_L_lower.rx must be < -0.5 (got ${legLL.rotation.x})`);
      assert.ok(legRL.rotation.x < -0.5, `${entryId} leg_R_lower.rx must be < -0.5 (got ${legRL.rotation.x})`);

      // Defense-in-depth proof: even calling legacy methods directly while bypassed mutates ZERO bones!
      const beforeDirect = snapshotGroupBones(cv.group);
      const stabRes = origStab('avian_tucked_rest', 0.016, 1.0);
      const ikRes = origIk(cv.group, 1.0, 'avian_tucked_rest', 0.016, 0);
      const cfRes = origCf(0.016);
      const cueRes = origCue('head_tuck_sleep', 1.0);
      assert.equal(stabRes?.skipped, true);
      assert.equal(ikRes?.skipped, true);
      assert.equal(cfRes, false);
      assert.equal(cueRes, false);
      assertBonesUnchanged(beforeDirect, cv.group, `${entryId} direct bypass guard`);

      // Forbidden cross-topology action (goose/chicken -> sit) NEVER falls back to legacy!
      const sitRes = viewer.getMotionStageV2().setClip('sit');
      assert.equal(sitRes.ok, false);
      assert.equal(sitRes.route, 'v2');
      assert.equal(sitRes.reason, 'TopologyExplicitlyForbidden');
      viewer.activeClip = 'sit';
      viewer.lastTick = performance.now() - 32;
      viewer._tick();
      assert.equal(legacyAnimateCalls, 0, `${entryId}: forbidden sit must never fall back to legacy`);
      assert.equal(stabCalls, 0);
      assert.equal(softIkCalls, 0);

      viewer._clearActiveVisual();
    } finally {
      cv.dispose();
      handle.dispose?.();
    }
  }

  // --- 2. Horse Standing Sleep (equine_standing_rest) ---
  {
    const { entry } = await loadRealEntry('pack_c6_wow_mounts_caravans_companions', 'c6_mnt_dapple_saddle_horse');
    const handle = entry.buildVisual({ lodLevel: 1 });
    const cv = convertHandleToThreeGroup(handle, false, 1, entry);
    let legacyCalls = 0;
    const origAnimate = handle.animate.bind(handle);
    handle.animate = (...a) => { legacyCalls += 1; return origAnimate(...a); };

    try {
      viewer.currentItem = { entry, packId: 'pack_c6_wow_mounts_caravans_companions', domain: 'pets' };
      viewer.activeBuiltHandle = handle;
      viewer.activeConverted = cv;
      viewer.turntableGroup.add(cv.group);
      viewer._configurePreview(handle, false);

      let stabCalls = 0;
      let ikCalls = 0;
      let cfCalls = 0;
      const oStab = viewer._anatomicalStabilizer.stabilize.bind(viewer._anatomicalStabilizer);
      const oIk = viewer._softIkRig.applySoftIk.bind(viewer._softIkRig);
      const oCf = viewer._creatureCrossfader.applyBlend.bind(viewer._creatureCrossfader);
      viewer._anatomicalStabilizer.stabilize = (...a) => { stabCalls += 1; return oStab(...a); };
      viewer._softIkRig.applySoftIk = (...a) => { ikCalls += 1; return oIk(...a); };
      viewer._creatureCrossfader.applyBlend = (...a) => { cfCalls += 1; return oCf(...a); };

      // The current horse binds all four upper limbs directly to the torso.
      const trunk = cv.group.getObjectByName('torso');
      assert.ok(trunk);
      for (const side of ['FL', 'FR', 'BL', 'BR']) {
        assert.equal(cv.group.getObjectByName('leg_' + side + '_upper').parent, trunk);
      }
      const pelvisRestY = trunk.position.y;
      viewer.activeClip = 'sleep';
      viewer.getMotionStageV2().setClip('sleep');
      for (let i = 0; i < 4; i += 1) {
        viewer.lastTick = performance.now() - 32;
        viewer._tick();
      }

      const diag = viewer.getMotionStageV2().getDiagnostics();
      assert.equal(diag.route, 'v2');
      assert.equal(diag.resolvedTopology, 'equine');
      assert.equal(diag.resolvedActivity, 'equine_standing_rest');
      assert.equal(diag.legacyDoubleWriteCount, 0);
      assert.equal(legacyCalls, 0);
      assert.equal(stabCalls, 0);
      assert.equal(ikCalls, 0);
      assert.equal(cfCalls, 0);
      assert.ok(Math.abs(trunk.position.y - pelvisRestY) <= 0.02, 'horse standing sleep must stay standing');
      assert.ok(cv.group.getObjectByName('leg_FL_lower').rotation.x >= -1e-4, 'horse FL carpus >= 0');
      assert.ok(cv.group.getObjectByName('leg_BL_lower').rotation.x <= 1e-4, 'horse BL hock <= 0');

      viewer._clearActiveVisual();
    } finally {
      cv.dispose();
      handle.dispose?.();
    }
  }

  // --- 3. Sheep 4-Hoof Gallop with Treadmill Floor Sync ---
  {
    const { entry } = await loadRealEntry('pack_fauna_creature_families_wildlife', 'c4_wildlife_sheep');
    const handle = entry.buildVisual({ lodLevel: 1 });
    const cv = convertHandleToThreeGroup(handle, false, 1, entry);
    let legacyCalls = 0;
    const origAnimate = handle.animate.bind(handle);
    handle.animate = (...a) => { legacyCalls += 1; return origAnimate(...a); };

    try {
      viewer.currentItem = { entry, packId: 'pack_fauna_creature_families_wildlife', domain: 'fauna' };
      viewer.activeBuiltHandle = handle;
      viewer.activeConverted = cv;
      viewer.turntableGroup.add(cv.group);
      viewer._configurePreview(handle, false);

      let stabCalls = 0;
      let ikCalls = 0;
      let cfCalls = 0;
      viewer._anatomicalStabilizer.stabilize = () => { stabCalls += 1; };
      viewer._softIkRig.applySoftIk = () => { ikCalls += 1; };
      viewer._creatureCrossfader.applyBlend = () => { cfCalls += 1; };

      viewer.setMotionPresentationMode(PRESENTATION_MODES.TREADMILL);
      viewer.activeClip = 'gallop';
      viewer.getMotionStageV2().setClip('gallop');

      let sawDistinctFLvsBL = false;
      for (let i = 0; i < 20; i += 1) {
        viewer.lastTick = performance.now() - 40;
        viewer._tick();
        const flU = cv.group.getObjectByName('leg_FL_upper').rotation.x;
        const blU = cv.group.getObjectByName('leg_BL_upper').rotation.x;
        if (Math.abs(flU - blU) > 0.05) sawDistinctFLvsBL = true;
        assert.ok(cv.group.getObjectByName('leg_FL_lower').rotation.x >= -1e-4);
        assert.ok(cv.group.getObjectByName('leg_FR_lower').rotation.x >= -1e-4);
        assert.ok(cv.group.getObjectByName('leg_BL_lower').rotation.x <= 1e-4);
        assert.ok(cv.group.getObjectByName('leg_BR_lower').rotation.x <= 1e-4);
      }

      const diag = viewer.getMotionStageV2().getDiagnostics();
      assert.equal(diag.route, 'v2');
      assert.equal(diag.resolvedActivity, 'quadruped_gallop_transverse');
      assert.equal(diag.presentationMode, PRESENTATION_MODES.TREADMILL);
      assert.equal(diag.legacyDoubleWriteCount, 0);
      assert.equal(legacyCalls, 0);
      assert.equal(stabCalls, 0);
      assert.equal(ikCalls, 0);
      assert.equal(cfCalls, 0);
      assert.equal(sawDistinctFLvsBL, true, 'sheep gallop FL and BL must never move in lockstep');
      assert.ok(viewer._treadmillFloorOffsetM < -0.5, 'treadmill floor offset must advance negatively');
      assert.ok(Math.abs(viewer.metricGridGroup.position.z) < 1.0 && viewer.metricGridGroup.position.z !== 0, 'metricGridGroup.position.z must scroll modulo 1m');

      viewer._clearActiveVisual();
      assert.equal(viewer.metricGridGroup.position.z, 0, 'clearActiveVisual must reset treadmill floor grid offset to 0');
    } finally {
      cv.dispose();
      handle.dispose?.();
    }
  }
});

test('Humanoid combat sets (1h_sword, polearm_spear, magic_staff, staff_melee, bow_ranged) execute ActionTimeline phases with zero double-writes', async (t) => {
  registerMotionProgramV2(PROGRAM);
  const { viewer, elements, stageBar } = createHeadlessShowcaseViewer(t);

  const { entry } = await loadRealEntry('pack_hero_avatar_exemplars', 'hero_body_standard_100');
  const handle = entry.buildVisual({ lodLevel: 1 });
  const cv = convertHandleToThreeGroup(handle, false, 1, entry);

  let legacyAnimateCalls = 0;
  const origAnimate = handle.animate.bind(handle);
  handle.animate = (...a) => {
    legacyAnimateCalls += 1;
    return origAnimate(...a);
  };

  try {
    viewer.currentItem = { entry, packId: 'pack_hero_avatar_exemplars', domain: 'races_classes' };
    viewer.activeBuiltHandle = handle;
    viewer.activeConverted = cv;
    viewer.turntableGroup.add(cv.group);
    viewer._configurePreview(handle, false);

    // Humanoid UI exposes presentation mode group AND weapon/magic combat switcher!
    const previewBar = elements.get('preview-controls');
    const modeGroup = previewBar.children.find((el) => el.dataset?.motionModeGroup === '1');
    const combatGroup = previewBar.children.find((el) => el.dataset?.combatSetGroup === '1');
    assert.ok(modeGroup, 'preview-controls must render presentation mode switcher');
    assert.deepEqual(modeGroup.children.map((b) => b.textContent), ['原地', '跑步机', '实走']);
    assert.ok(combatGroup, 'humanoid preview-controls must render weapon/magic combat switcher');
    assert.deepEqual(
      combatGroup.children.map((b) => b.dataset.combatSet),
      [...CURATED_SHOWCASE_COMBAT_SET_IDS],
    );
    assert.ok(stageBar.state.extraToggles.some((x) => x.id === 'motion_v2_mode'));
    assert.ok(stageBar.state.extraToggles.some((x) => x.id === 'motion_v2_combat_set'));
    assert.equal(HUMANOID_COMBAT_SET_OPTIONS.length, 14);

    let stabCalls = 0;
    let ikCalls = 0;
    let cfCalls = 0;
    viewer._anatomicalStabilizer.stabilize = () => { stabCalls += 1; };
    viewer._softIkRig.applySoftIk = () => { ikCalls += 1; };
    viewer._creatureCrossfader.applyBlend = () => { cfCalls += 1; };

    const stage = viewer.getMotionStageV2();
    assert.equal(stage.isHumanoid, true);

    const activeArmSnapshots = new Map();
    for (const setId of ['1h_sword', 'polearm_spear', 'magic_staff', 'staff_melee', 'bow_ranged']) {
      viewer.setHumanoidCombatSet(setId);
      const phasesSeen = [];
      let activePoseArmR = null;

      for (let step = 0; step < 30; step += 1) {
        const res = stage.stepFrame(0.03);
        assert.equal(res.ok, true, `${setId} step ${step} failed: ${res.reason}`);
        assert.equal(res.route, 'v2');
        assert.equal(res.isV2Migrated, true);
        assert.equal(res.legacyDoubleWriteCount, 0);
        if (res.combatPhase && phasesSeen[phasesSeen.length - 1] !== res.combatPhase) {
          phasesSeen.push(res.combatPhase);
        }
        if (res.combatPhase === 'active' && !activePoseArmR) {
          const armR = cv.group.getObjectByName('upper_arm_R') || cv.group.getObjectByName('upperArm.R');
          const foreR = cv.group.getObjectByName('forearm_R') || cv.group.getObjectByName('forearm.R');
          assert.ok(armR && foreR, 'humanoid arm bones must exist');
          assert.ok(foreR.rotation.x <= 1e-4, `${setId} elbow R must not invert (got ${foreR.rotation.x})`);
          activePoseArmR = [armR.rotation.x, armR.rotation.y, armR.rotation.z];
        }
      }

      // Every combat set must traverse all 5 authoritative ActionTimeline phases!
      for (const expectedPhase of ['windup', 'active', 'release', 'recovery', 'cancel_window']) {
        assert.ok(
          phasesSeen.includes(expectedPhase),
          `${setId} missed ActionTimeline phase "${expectedPhase}" (saw: ${phasesSeen.join(' -> ')})`,
        );
      }
      assert.ok(activePoseArmR, `${setId} must sample active arm pose`);
      activeArmSnapshots.set(setId, {
        armR: activePoseArmR,
        layers: stage.getDiagnostics().activeLayers,
      });
    }

    // magic_staff vs staff_melee must resolve to distinct layers & distinct arm poses!
    const magic = activeArmSnapshots.get('magic_staff');
    const melee = activeArmSnapshots.get('staff_melee');
    assert.ok(magic.layers.includes('upper_combat_magic'));
    assert.ok(melee.layers.includes('upper_combat_weapon'));
    const armDiff = Math.hypot(
      magic.armR[0] - melee.armR[0],
      magic.armR[1] - melee.armR[1],
      magic.armR[2] - melee.armR[2],
    );
    assert.ok(armDiff > 0.1, `magic_staff vs staff_melee must have distinct upper-arm poses (diff=${armDiff})`);

    // Also verify 1h_sword vs polearm_spear produce distinct poses
    const sword = activeArmSnapshots.get('1h_sword');
    const spear = activeArmSnapshots.get('polearm_spear');
    const swordSpearDiff = Math.hypot(
      sword.armR[0] - spear.armR[0],
      sword.armR[1] - spear.armR[1],
      sword.armR[2] - spear.armR[2],
    );
    assert.ok(swordSpearDiff > 0.05, `1h_sword vs polearm_spear must differ (diff=${swordSpearDiff})`);

    // Combat timeline cancel transitions cleanly to interrupted
    viewer.setHumanoidCombatSet('1h_sword');
    stage.stepFrame(0.08);
    assert.equal(stage.cancelCombatAction(), true);
    const interrupted = stage.stepFrame(0.03);
    assert.equal(interrupted.combatPhase, 'interrupted');

    // Run viewer._tick() on V2 combat and prove ZERO legacy calls
    viewer.setHumanoidCombatSet('magic_staff');
    viewer.lastTick = performance.now() - 32;
    viewer._tick();
    assert.equal(legacyAnimateCalls, 0);
    assert.equal(stabCalls, 0);
    assert.equal(ikCalls, 0);
    assert.equal(cfCalls, 0);

    // Also verify MotionPreview.previewTiming consumes explicit ActionTimeline on avatar handles (no forced 1.55s)
    const tl = stage.getCombatTimelineState().timeline;
    const tAvatar = previewTiming({ avatar: true }, 'attack', 0, null, {
      timeline: tl,
      simMs: tl.activeAtMs + 20,
    });
    assert.equal(tAvatar.combatPhase, 'active');

    viewer._clearActiveVisual();
  } finally {
    cv.dispose();
    handle.dispose?.();
  }
});

test('Unmigrated legacy actions route cleanly to legacy path, CharacterStudio hook plugs in cleanly, and switching/disposal leaks 0 controllers', async (t) => {
  registerMotionProgramV2(PROGRAM);
  const { viewer, elements, stageBar } = createHeadlessShowcaseViewer(t);

  // 1. CharacterStudio hook slot (WP-AC25)
  const hookEvents = [];
  const unsubStudio = onCharacterStudioChanged((s) => hookEvents.push(Boolean(s)));
  const committedPayloads = [];
  const fakeStudio = {
    buildCharacter: () => ({}),
    previewAppearancePatch: () => ({}),
    equipPreview: () => ({}),
    disposeCharacter: () => {},
    onPoseCommitted: (payload) => committedPayloads.push(payload),
  };
  registerCharacterStudio(fakeStudio);
  assert.equal(getCharacterStudioHook(), fakeStudio);
  assert.deepEqual(hookEvents, [true]);

  // 2. Unmigrated legacy action (`preen` on goose, `dance` on goblin) routes cleanly to legacy path!
  const { entry: gooseEntry } = await loadRealEntry('pack_c10_ambient_wildlife_and_critters', 'c10_amb_riverbend_white_goose');
  const gooseHandle = gooseEntry.buildVisual({ lodLevel: 1 });
  const gooseCv = convertHandleToThreeGroup(gooseHandle, false, 1, gooseEntry);

  const { entry: sparrowEntry } = await loadRealEntry('pack_c2_fauna_natural_wildlife', 'c2_fauna_tree_sparrow');
  assert.equal(sparrowEntry.styleVariants, undefined, 'Single-version consolidated sparrow should not expose retired dual styleVariants');

  try {
    // previewClips tags V2 vs legacy metadata cleanly
    const goosePlan = previewClips(gooseHandle, { motionProgram: PROGRAM, topology: 'avian' });
    const idleChoice = goosePlan.primary.find((c) => c.key === 'idle');
    assert.equal(idleChoice.route, 'legacy');
    assert.equal(idleChoice.isV2Migrated, false);
    assert.equal(goosePlan.presentationModes.length, 3);

    viewer.currentItem = { entry: gooseEntry, packId: 'pack_c10_ambient_wildlife_and_critters', domain: 'fauna' };
    viewer.activeBuiltHandle = gooseHandle;
    viewer.activeConverted = gooseCv;
    viewer.turntableGroup.add(gooseCv.group);
    viewer._configurePreview(gooseHandle, false);

    // Non-humanoid goose MUST NOT render humanoid weapon combat switcher!
    const previewBar = elements.get('preview-controls');
    assert.equal(previewBar.children.some((el) => el.dataset?.combatSetGroup === '1'), false);
    assert.equal(stageBar.state.extraToggles.some((x) => x.id === 'motion_v2_combat_set'), false);

    const gooseStage = viewer.getMotionStageV2();
    assert.equal(gooseStage.getCharacterStudioHook(), fakeStudio);

    // Step 1 V2 frame -> triggers CharacterStudio Stage 10 read-only hook
    gooseStage.setClip('avian_tucked_rest');
    gooseStage.stepFrame(0.03);
    assert.equal(committedPayloads.length, 1);
    assert.ok(committedPayloads[0].poseFrame);
    assert.ok(committedPayloads[0].worldTransforms);

    // Switch back to unmigrated legacy extended clip `ground_peck` (`preen` is trimmed past
    // the 18-item canonical action cap in assetViewerApp.js): legacy bypass turns OFF & legacy passes execute!
    let stabLegacyCalls = 0;
    let ikLegacyCalls = 0;
    let cueLegacyCalls = 0;
    const oStab = viewer._anatomicalStabilizer.stabilize.bind(viewer._anatomicalStabilizer);
    const oIk = viewer._softIkRig.applySoftIk.bind(viewer._softIkRig);
    const oCue = viewer._creatureCueDriver.apply.bind(viewer._creatureCueDriver);
    viewer._anatomicalStabilizer.stabilize = (...a) => { stabLegacyCalls += 1; return oStab(...a); };
    viewer._softIkRig.applySoftIk = (...a) => { ikLegacyCalls += 1; return oIk(...a); };
    viewer._creatureCueDriver.apply = (...a) => { cueLegacyCalls += 1; return oCue(...a); };

    const legacyCueIdx = stageBar.state.items.findIndex((it) => it.clipKey === 'ground_peck');
    assert.ok(legacyCueIdx >= 0);
    stageBar.selectIndex(legacyCueIdx);
    assert.equal(viewer._anatomicalStabilizer.isV2Bypassed(), false);
    assert.equal(viewer._softIkRig.isV2Bypassed(), false);
    assert.equal(viewer._creatureCrossfader.isV2Bypassed(), false);
    assert.equal(viewer._creatureCrossfader.isBlending(), true);

    viewer.lastTick = performance.now() - 32;
    viewer._tick();
    assert.equal(gooseStage.getDiagnostics().route, 'legacy');
    assert.equal(cueLegacyCalls, 1);
    assert.equal(stabLegacyCalls, 1);
    assert.equal(ikLegacyCalls, 1);

    // 3. Clean switching between creatures on canonical single-version catalog with ZERO leaks!
    const sparrowItem = {
      entry: sparrowEntry,
      packId: 'pack_c2_fauna_natural_wildlife',
      domain: 'fauna',
      _hydrated: true,
      hasDualVariant: false,
    };
    viewer.currentItem = sparrowItem;
    const okSparrow1 = await viewer._renderHydratedEntry(sparrowItem, 1);
    assert.equal(okSparrow1, true);
    assert.equal(gooseStage._disposed, true, 'Switching creature must dispose previous MotionStageV2');
    const stageSparrow1 = viewer.getMotionStageV2();
    assert.ok(stageSparrow1 && !stageSparrow1._disposed);

    // Retired dual-variant switch returns cleanly without disposing or leaking active controller
    const swapRes = await viewer.setStyleVariant('v2');
    assert.equal(swapRes.ok, false);
    assert.equal(swapRes.reason, 'not_dual_variant');
    assert.equal(stageSparrow1._disposed, false);
    assert.equal(viewer.getMotionStageV2(), stageSparrow1);

    // Re-switching creature disposes prior controller and allocates a clean replacement
    viewer._selectionToken = 2;
    const okSparrow2 = await viewer._renderHydratedEntry(sparrowItem, 2);
    assert.equal(okSparrow2, true);
    assert.equal(stageSparrow1._disposed, true, 'Re-rendering creature must dispose previous MotionStageV2');
    const stageSparrow2 = viewer.getMotionStageV2();
    assert.ok(stageSparrow2 && stageSparrow2 !== stageSparrow1 && !stageSparrow2._disposed);

    viewer.dispose();
    viewer.dispose();
    assert.equal(stageSparrow2._disposed, true, 'viewer.dispose() must cleanly dispose MotionStageV2 idempotently');
    assert.equal(viewer.getMotionStageV2(), null);
  } finally {
    unsubStudio();
    registerCharacterStudio(null);
    assert.equal(getCharacterStudioHook(), null);
    gooseCv.dispose();
    gooseHandle.dispose?.();
  }
});

test('WP-AC22 strict hygiene: zero three/world imports in MotionStageV2, zero emoji/spaced middle-dot/Copy-IP errors across all 6 files', () => {
  const stageSrc = fs.readFileSync(path.join(REPO_ROOT, 'src/dev/showcase/MotionStageV2.js'), 'utf8');
  const codeOnly = stageSrc.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
  assert.equal(/\bfrom\s+['"]three['"]/.test(codeOnly), false, 'MotionStageV2.js must have ZERO three imports');
  assert.equal(/(?:from\s+|import\s*\(\s*)['"][^'"]*\/world\//.test(codeOnly), false, 'MotionStageV2.js must not import world/');

  const prodFiles = [
    'src/dev/showcase/MotionStageV2.js',
    'src/dev/showcase/Turn24ShowcaseExtensions.js',
    'src/dev/showcase/ShowcaseSoftIk.js',
    'src/dev/MotionPreview.js',
    'src/dev/assetViewerApp.js',
  ];
  const allFiles = [...prodFiles, 'tests/showcase-motion-v2.test.js'];
  const emojiRe = /\p{Extended_Pictographic}/u;
  for (const rel of prodFiles) {
    const src = fs.readFileSync(path.join(REPO_ROOT, rel), 'utf8');
    assert.equal(/backdrop-?filter/i.test(src), false, `Forbidden backdrop-filter in ${rel}`);
    assert.equal(/blur\s*\(/i.test(src), false, `Forbidden blur() in ${rel}`);
    assert.equal(/!important/i.test(src), false, `Forbidden !important in ${rel}`);
  }
  for (const rel of allFiles) {
    const src = fs.readFileSync(path.join(REPO_ROOT, rel), 'utf8');
    assert.equal(src.includes(' \u00b7 '), false, `Forbidden spaced middle-dot in ${rel}`);
    assert.equal(emojiRe.test(src), false, `Forbidden emoji in ${rel}`);
    const hygiene = validateTextHygiene(src, rel);
    assert.equal(hygiene.ok, true, `Text hygiene failed in ${rel}: ${JSON.stringify(hygiene.errors)}`);
    const ipErrors = scanSourceForCopyAndIp(src, rel).filter((x) => x.severity === 'error');
    assert.equal(ipErrors.length, 0, `Copy/IP errors in ${rel}: ${JSON.stringify(ipErrors)}`);
  }
});
