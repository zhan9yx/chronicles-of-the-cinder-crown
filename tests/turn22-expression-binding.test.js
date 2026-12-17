/**
 * @file tests/turn22-expression-binding.test.js
 * Turn 22 WP-22M (A14): Shared lazy facial expression binding, strict entry/race/
 * morphology matching, zero human fallback, ownership isolation, real pose
 * transitions & recovery, head scaling, occlusion/first-person suppression,
 * async generation replacement, and idempotent disposal.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';

import { createExpressionBinding } from '../src/avatar/ExpressionBinding.js';
import { createPlayableAvatar } from '../src/avatar/PlayableAvatarRig.js';
import { createFirstPersonView } from '../src/avatar/FirstPersonViewmodel.js';
import {
  RENDER_DOMAINS,
  getObjectRenderDomain,
  validateMeshByRenderDomain,
} from '../src/engine/hybrid/RenderDomainPolicy.js';
import {
  createFacialExpressionRig,
  resolveRaceFacialProfile,
} from '../src/engine/hybrid/FacialExpressionLayer3D.js';
import {
  ROUTE_C_C7_PACK_IDS,
  createRouteCPackAdapter,
} from '../src/engine/hybrid/RouteCPackAdapter.js';
import { pack as REAL_FACE_PACK } from '../src/content/packs/races_classes/race_facial_expressions/index.js';

const FACE_PACK_ID = ROUTE_C_C7_PACK_IDS.RACE_FACIAL_EXPRESSIONS;

function createDeferred() {
  let resolve;
  let reject;
  const promise = new Promise((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

function findFacialRoots(head) {
  return head.children.filter((ch) => getObjectRenderDomain(ch) === RENDER_DOMAINS.FACIAL_EXPRESSION);
}

function snapshotRigNodes(facialRoot) {
  const byName = new Map();
  facialRoot.traverse((node) => {
    if (node.name) byName.set(node.name, node);
  });
  const mouth = byName.get('MouthLips');
  const mouthInner = byName.get('MouthInner');
  const browL = byName.get('Brow_L');
  const browR = byName.get('Brow_R');
  const lidUL = byName.get('UpperEyelid_L');
  const lidLL = byName.get('LowerEyelid_L');
  const scleraL = byName.get('Sclera_L');
  const irisL = byName.get('Iris_L');
  const catchL = byName.get('Catchlight_L');
  return {
    mouthScaleX: mouth.scale.x,
    mouthScaleY: mouth.scale.y,
    mouthRotZ: mouth.rotation.z,
    mouthInnerVisible: mouthInner.visible,
    browLY: browL.position.y,
    browLRotZ: browL.rotation.z,
    browRY: browR.position.y,
    browRRotZ: browR.rotation.z,
    lidULScaleY: lidUL.scale.y,
    lidULVisible: lidUL.visible,
    lidLLScaleY: lidLL.scale.y,
    lidLLVisible: lidLL.visible,
    scleraLVisible: scleraL.visible,
    irisLVisible: irisL.visible,
    catchLVisible: catchL.visible,
  };
}

function assertAllTransformsFinite(root, label) {
  root.traverse((obj) => {
    for (const axis of ['x', 'y', 'z']) {
      assert.ok(Number.isFinite(obj.position[axis]), `${label}: non-finite position.${axis} on ${obj.name}`);
      assert.ok(Number.isFinite(obj.scale[axis]), `${label}: non-finite scale.${axis} on ${obj.name}`);
      assert.ok(Number.isFinite(obj.rotation[axis]), `${label}: non-finite rotation.${axis} on ${obj.name}`);
    }
  });
}

function trackGpuResources(root, counters) {
  const seenGeo = new Set();
  const seenMat = new Set();
  root.traverse((obj) => {
    if (!obj.isMesh) return;
    if (obj.geometry && !seenGeo.has(obj.geometry)) {
      seenGeo.add(obj.geometry);
      counters.geoAllocated += 1;
      obj.geometry.addEventListener('dispose', () => {
        counters.geoDisposed += 1;
      });
    }
    if (obj.material && !seenMat.has(obj.material)) {
      seenMat.add(obj.material);
      counters.matAllocated += 1;
      obj.material.addEventListener('dispose', () => {
        counters.matDisposed += 1;
      });
    }
  });
}

function cloneEntry(entry, mutate) {
  const copy = {
    ...entry,
    facialExpressionMeta: entry.facialExpressionMeta
      ? {
          ...entry.facialExpressionMeta,
          anatomyProfile: entry.facialExpressionMeta.anatomyProfile
            ? {
                ...entry.facialExpressionMeta.anatomyProfile,
                irisPresetsHex: Array.isArray(entry.facialExpressionMeta.anatomyProfile.irisPresetsHex)
                  ? [...entry.facialExpressionMeta.anatomyProfile.irisPresetsHex]
                  : entry.facialExpressionMeta.anatomyProfile.irisPresetsHex,
                browArchetype: { ...entry.facialExpressionMeta.anatomyProfile.browArchetype },
                muzzleAndJawOffset: { ...entry.facialExpressionMeta.anatomyProfile.muzzleAndJawOffset },
                earAndHornOffsets: { ...entry.facialExpressionMeta.anatomyProfile.earAndHornOffsets },
                blinkCadence: { ...entry.facialExpressionMeta.anatomyProfile.blinkCadence },
              }
            : entry.facialExpressionMeta.anatomyProfile,
          emotions: entry.facialExpressionMeta.emotions
            ? Object.fromEntries(
                Object.entries(entry.facialExpressionMeta.emotions).map(([k, v]) => [k, { ...v }])
              )
            : entry.facialExpressionMeta.emotions,
        }
      : entry.facialExpressionMeta,
  };
  if (mutate) mutate(copy);
  return copy;
}

function makePackWith(entries, packId = FACE_PACK_ID) {
  let disposeCalls = 0;
  let disposed = false;
  return {
    packId,
    entries,
    get disposeCalls() {
      return disposeCalls;
    },
    get disposed() {
      return disposed;
    },
    dispose() {
      disposeCalls += 1;
      disposed = true;
    },
  };
}

function makeSpyLoader({ loadedPack = null, defer = false, packToReturn = REAL_FACE_PACK } = {}) {
  let loadCalls = 0;
  let getLoadedCalls = 0;
  let disposeCalls = 0;
  let disposed = false;
  const deferreds = [];
  return {
    get loadCalls() {
      return loadCalls;
    },
    get getLoadedCalls() {
      return getLoadedCalls;
    },
    get disposeCalls() {
      return disposeCalls;
    },
    get disposed() {
      return disposed;
    },
    deferreds,
    getLoaded(packId) {
      getLoadedCalls += 1;
      return packId === FACE_PACK_ID ? loadedPack : null;
    },
    loadPack(packId) {
      loadCalls += 1;
      if (defer) {
        const d = createDeferred();
        deferreds.push({ packId, ...d });
        return d.promise;
      }
      return Promise.resolve(packToReturn);
    },
    dispose() {
      disposeCalls += 1;
      disposed = true;
    },
  };
}

/* ============================================================================
 * 1. Lazy Preparation & Deduplication
 * ========================================================================== */

test('WP-22M.1 Construction and hidden updates are strictly lazy; setExpression buffers and prepares once', async () => {
  const head = new THREE.Group();
  const loader = makeSpyLoader({ defer: true });

  const binding = createExpressionBinding({
    head,
    raceId: 'elf',
    packLoader: loader,
    autoPrepare: false,
  });

  assert.equal(binding.getState().status, 'idle');
  assert.equal(loader.loadCalls, 0);
  assert.equal(loader.getLoadedCalls, 0);
  assert.equal(head.children.length, 0);

  binding.update(1 / 60, { visible: true });
  assert.equal(binding.getState().status, 'idle');
  assert.equal(loader.loadCalls, 0);
  binding.dispose();

  const loader2 = makeSpyLoader({ defer: true });
  const binding2 = createExpressionBinding({
    head,
    raceId: 'elf',
    packLoader: loader2,
  });

  // Hidden / first-person / occluded updates must not trigger eager pack loading
  binding2.update(1 / 60, { visible: false });
  binding2.update(1 / 60, { visible: true, firstPerson: true });
  binding2.update(1 / 60, { firstPerson: false, occluded: true });
  assert.equal(binding2.getState().status, 'idle');
  assert.equal(loader2.loadCalls, 0);
  assert.equal(head.children.length, 0);

  // Restore visibility -> triggers lazy load once; repeated prepare() deduplicates
  binding2.update(1 / 60, { occluded: false });
  assert.equal(binding2.getState().status, 'loading');

  const pA = binding2.prepare();
  const pB = binding2.prepare();
  assert.equal(pA, pB);

  // RouteCPackAdapter.loadPack awaits async _ensurePackLoader() before calling loadPack
  await Promise.resolve();
  await Promise.resolve();
  assert.equal(loader2.loadCalls, 1);

  // Buffer expressions while loading; latest wins upon commit
  const s1 = binding2.setExpression('talking', 0.9);
  assert.equal(s1.ok, true);
  assert.equal(s1.ready, false);
  const s2 = binding2.setExpression('happy', 0.75, { immediate: true });
  assert.equal(s2.ok, true);

  loader2.deferreds[0].resolve(REAL_FACE_PACK);
  const res = await pA;
  assert.equal(res.ok, true);
  assert.equal(res.entryId, 'c7_face_elf');
  assert.equal(binding2.getState().expression, 'happy');
  assert.equal(binding2.getState().intensity, 0.75);
  assert.equal(findFacialRoots(head).length, 1);

  // Calling prepare() again without args returns cached result without reloading
  const pC = await binding2.prepare();
  assert.equal(pC, res);
  assert.equal(loader2.loadCalls, 1);

  binding2.dispose();
  assert.equal(loader2.disposeCalls, 0);

  // setExpression alone on an idle binding also triggers lazy preparation
  const loader3 = makeSpyLoader({ defer: false });
  const binding3 = createExpressionBinding({ head, raceId: 'dwarf', packLoader: loader3 });
  assert.equal(loader3.loadCalls, 0);
  const exprRes = binding3.setExpression('talking', 0.85);
  assert.equal(exprRes.ok, true);
  assert.equal(binding3.getState().status, 'loading');
  const p3 = await binding3.prepare();
  assert.equal(p3.ok, true);
  assert.equal(p3.raceKey, 'dwarf');
  assert.equal(binding3.getState().expression, 'talking');
  assert.equal(loader3.loadCalls, 1);
  binding3.dispose();
});

/* ============================================================================
 * 2. All 17 Real C7 Entries & Explicit Race/Subrace Pairings
 * ========================================================================== */

test('WP-22M.2 All 17 real pack_c7_race_facial_expressions entries mount strictly without human fallback', async () => {
  assert.equal(REAL_FACE_PACK.entries.length, 17);
  const borrowedPack = makePackWith(REAL_FACE_PACK.entries, FACE_PACK_ID);
  const spyLoader = makeSpyLoader({ loadedPack: null });
  const sharedAdapter = createRouteCPackAdapter({ packLoader: spyLoader });
  const seenKeys = new Set();

  for (let i = 0; i < REAL_FACE_PACK.entries.length; i += 1) {
    const entry = REAL_FACE_PACK.entries[i];
    const raceKey = entry.facialExpressionMeta.raceKey;

    // Strict profile lookup must never silently return human for non-human races
    const strictProfile = resolveRaceFacialProfile(raceKey, null, { strict: true });
    assert.ok(strictProfile, `Missing strict facial profile for C7 raceKey "${raceKey}"`);
    if (raceKey !== 'human') {
      assert.notEqual(strictProfile.raceId, 'human', `raceKey "${raceKey}" fell back to human`);
    }

    // Inspect target metadata lazily before allocating an avatar
    const probe = createExpressionBinding({ entry });
    const playableRaceId = probe.getState().playableRaceId;
    probe.dispose();
    assert.ok(typeof playableRaceId === 'string' && playableRaceId.length > 0);

    const avatar = createPlayableAvatar({ actorId: `actor_${raceKey}`, raceId: playableRaceId });
    const binding = createExpressionBinding({
      entry,
      avatar,
      pack: borrowedPack,
      packLoader: spyLoader,
      adapter: sharedAdapter,
      seed: 100 + i,
    });

    const res = await binding.prepare();
    assert.equal(res.ok, true, `Failed to bind ${entry.id}: ${JSON.stringify(res)}`);
    assert.equal(res.entryId, entry.id);
    assert.equal(res.raceKey, raceKey);
    assert.equal(res.packId, FACE_PACK_ID);
    seenKeys.add(raceKey);

    const roots = findFacialRoots(avatar.bones.head);
    assert.equal(roots.length, 1, `Expected 1 facial root on ${entry.id}`);
    const facialRoot = roots[0];
    assert.equal(facialRoot.userData.c7FacialExpressionMeta.entryId, entry.id);
    assert.equal(facialRoot.userData.c7FacialExpressionMeta.raceKey, raceKey);
    assert.equal(facialRoot.userData.c7FacialExpressionMeta.fallbackUsed, false);

    const domRes = validateMeshByRenderDomain(facialRoot, RENDER_DOMAINS.FACIAL_EXPRESSION);
    assert.equal(domRes.ok, true, `Domain gate failed on ${entry.id}: ${JSON.stringify(domRes.errors)}`);

    if (entry.id === 'c7_face_woodland_giant') {
      const irisL = facialRoot.getObjectByName('Iris_L');
      assert.ok(irisL.scale.x > irisL.scale.y, 'woodland_giant must render horizontal amber iris');
    }

    binding.dispose();
    assert.equal(findFacialRoots(avatar.bones.head).length, 0);
    avatar.dispose();
  }

  assert.equal(seenKeys.size, 17);
  // Borrowed pack was used directly: zero loadPack calls, zero caching, zero disposal
  assert.equal(spyLoader.loadCalls, 0);
  assert.equal(sharedAdapter.isPackCached(FACE_PACK_ID), false);
  assert.equal(sharedAdapter.disposed, false);
  assert.equal(borrowedPack.disposeCalls, 0);
  assert.equal(borrowedPack.disposed, false);
  sharedAdapter.dispose();
});

test('WP-22M.3 Explicit playable race and subrace mappings resolve cleanly while unpaired wolfkin is rejected', async () => {
  const head = new THREE.Group();
  const cases = [
    [{ raceId: 'elf', subraceId: 'drow' }, 'c7_face_drow', 'drow'],
    [{ raceId: 'elf', subraceId: 'high_elf' }, 'c7_face_elf', 'elf'],
    [{ raceId: 'dwarf', subraceId: 'duergar' }, 'c7_face_duergar', 'duergar'],
    [{ raceId: 'dwarf', subraceId: 'mountain_dwarf' }, 'c7_face_dwarf', 'dwarf'],
    [{ raceId: 'gnome', subraceId: 'deep_gnome' }, 'c7_face_saltcave_gnome', 'saltcave_gnome'],
    [{ raceId: 'gnome', subraceId: 'saltcave_gnome' }, 'c7_face_saltcave_gnome', 'saltcave_gnome'],
    [{ raceId: 'githyanki' }, 'c7_face_clifferry_folk', 'clifferry_folk'],
    [{ raceId: 'aasimar' }, 'c7_face_lampborn', 'lampborn'],
    [{ raceId: 'goliath' }, 'c7_face_ridgeborn', 'ridgeborn'],
    [{ raceId: 'beastkin_ambercat_scout' }, 'c7_face_catfolk', 'catfolk'],
    [{ raceId: 'half_elf_leyline_scholar' }, 'c7_face_half_elf', 'half_elf'],
    [{ raceId: 'hearth_dwarf_gourmet_smith' }, 'c7_face_dwarf', 'dwarf'],
    [{ raceId: 'otherworld_star_traveler' }, 'c7_face_human', 'human'],
  ];

  for (const [input, expectedEntryId, expectedRaceKey] of cases) {
    const b = createExpressionBinding({ head, ...input, pack: REAL_FACE_PACK });
    const res = await b.prepare();
    assert.equal(res.ok, true, `Expected pass for ${JSON.stringify(input)}: ${JSON.stringify(res)}`);
    assert.equal(res.entryId, expectedEntryId);
    assert.equal(res.raceKey, expectedRaceKey);
    b.dispose();
  }

  // Unpaired playable race (wolfkin) must NOT cross-race map onto catfolk or human
  const wolfAvatar = createPlayableAvatar({ actorId: 'wolf_1', raceId: 'beastkin_silverwolf_vanguard' });
  const wolfBinding = createExpressionBinding({ avatar: wolfAvatar, pack: REAL_FACE_PACK });
  const wolfRes = await wolfBinding.prepare();
  assert.equal(wolfRes.ok, false);
  assert.equal(wolfRes.reason, 'unmapped_race');
  assert.equal(findFacialRoots(wolfAvatar.bones.head).length, 0);
  wolfBinding.dispose();
  wolfAvatar.dispose();
});

/* ============================================================================
 * 3. Strict Rejection Paths & Zero Fallback
 * ========================================================================== */

test('WP-22M.4 Rejects unknown races, prototype keys, mismatched entries/races/subraces, non-facial entries, and accessor traps', async () => {
  const head = new THREE.Group();
  const elfEntry = REAL_FACE_PACK.entries.find((e) => e.id === 'c7_face_elf');
  const dragonEntry = REAL_FACE_PACK.entries.find((e) => e.id === 'c7_face_dragonborn');
  const humanEntry = REAL_FACE_PACK.entries.find((e) => e.id === 'c7_face_human');

  // Strict profile & rig reject unknown races (legacy default still preserved)
  assert.equal(resolveRaceFacialProfile('unknown_alien').raceId, 'human');
  assert.equal(resolveRaceFacialProfile('unknown_alien', null, { strict: true }), null);
  assert.equal(resolveRaceFacialProfile('constructor', null, { strict: true }), null);
  assert.equal(resolveRaceFacialProfile('toString', null, { strict: true }), null);
  assert.throws(() => createFacialExpressionRig({ raceId: 'unknown_alien', strict: true }), RangeError);

  // Unknown races & prototype pollution keys
  for (const badRace of [
    'nonexistent_space_jelly',
    'goblin',
    'orc',
    'gnoll',
    'lizardfolk',
    'automaton',
    'c2_rc_race_sporelight_myconid_kin',
    'constructor',
    'toString',
    '__proto__',
  ]) {
    const b = createExpressionBinding({ head, raceId: badRace, pack: REAL_FACE_PACK });
    const res = await b.prepare();
    assert.equal(res.ok, false, `Expected rejection for race "${badRace}"`);
    assert.equal(res.reason, 'unmapped_race');
    b.dispose();
  }

  for (const badEmpty of ['', '   ', 42]) {
    const b = createExpressionBinding({ head, raceId: badEmpty, pack: REAL_FACE_PACK });
    const res = await b.prepare();
    assert.equal(res.ok, false);
    assert.equal(res.reason, 'invalid_race_id');
    b.dispose();
  }

  // Missing target
  {
    const b = createExpressionBinding({ head, pack: REAL_FACE_PACK });
    assert.equal((await b.prepare()).reason, 'missing_target');
    b.dispose();
  }

  // Entry / race / subrace mismatches
  const mismatchCases = [
    [{ entryId: 'c7_face_elf', raceId: 'dwarf' }, 'entry_race_mismatch'],
    [{ entryId: 'c7_face_drow', raceId: 'elf' }, 'entry_race_mismatch'],
    [{ entryId: 'c7_face_woodland_giant', raceId: 'goliath' }, 'entry_race_mismatch'],
    [{ entry: elfEntry, entryId: 'c7_face_dwarf' }, 'entry_id_mismatch'],
    [{ entryId: 'C7_FACE_ELF' }, 'entry_not_supported'],
    [{ entryId: ' c7_face_elf ' }, 'entry_not_supported'],
    [{ entryId: 'c7_face_unknown' }, 'entry_not_supported'],
    [{ raceId: 'elf', subraceId: 'duergar' }, 'subrace_race_mismatch'],
    [{ raceId: 'elf', subraceId: 'unknown_sub' }, 'unmapped_subrace'],
    [{ packId: 'pack_c1_weather_curtains_volumetric', entryId: 'c7_face_elf' }, 'pack_id_mismatch'],
  ];
  for (const [opts, expectedReason] of mismatchCases) {
    const b = createExpressionBinding({ head, ...opts, pack: REAL_FACE_PACK });
    const res = await b.prepare();
    assert.equal(res.ok, false, `Expected failure for ${JSON.stringify(opts)}`);
    assert.equal(res.reason, expectedReason, `Mismatch reason for ${JSON.stringify(opts)}`);
    b.dispose();
  }

  // Avatar body race mismatch
  const dwarfAvatar = createPlayableAvatar({ actorId: 'dwarf_1', raceId: 'dwarf' });
  {
    const b = createExpressionBinding({ avatar: dwarfAvatar, entryId: 'c7_face_elf', pack: REAL_FACE_PACK });
    assert.equal((await b.prepare()).reason, 'avatar_race_mismatch');
    b.dispose();
  }
  dwarfAvatar.dispose();

  // Non-facial entries rejected
  const nonFacialEntries = [
    { id: 'c1_weather_rain', category: 'weather_curtain' },
    { id: 'c7_wzone_atlas_01' },
    { id: 'c1_settle_planner_01' },
    { id: 'c1_settle_polity_01', baseClass: 'PolityNationArchetype' },
    { id: 'c7_story_01', category: 'narrative' },
    { id: 'c2_sea_encounter_humpback_whale_spout_pod' },
  ];
  for (const badEntry of nonFacialEntries) {
    const b = createExpressionBinding({ head, entry: badEntry, pack: REAL_FACE_PACK });
    const res = await b.prepare();
    assert.equal(res.ok, false);
    assert.equal(res.reason, 'non_facial_entry');
    b.dispose();
  }

  // Morphology mismatches
  const morphBad = [
    [{ entry: humanEntry, morphology: { pupilShape: 'vertical_slit' } }, 'morphology_mismatch'],
    [{ entry: dragonEntry, morphology: { hasSnout: false } }, 'morphology_mismatch'],
    [{ entryId: 'c7_face_dwarf', morphology: { hasBeard: false } }, 'morphology_mismatch'],
    [{ entryId: 'c7_face_half_orc', morphology: { hasTusks: false } }, 'morphology_mismatch'],
    [{ entry: humanEntry, morphology: { hasMovableEars: true } }, 'morphology_mismatch'],
    [{ entry: humanEntry, morphology: { pupilShape: 'hex_laser' } }, 'invalid_morphology'],
    [{ entry: humanEntry, morphology: 'bad' }, 'invalid_morphology'],
  ];
  for (const [opts, expectedReason] of morphBad) {
    const b = createExpressionBinding({ head, ...opts, pack: REAL_FACE_PACK });
    const res = await b.prepare();
    assert.equal(res.ok, false);
    assert.equal(res.reason, expectedReason);
    b.dispose();
  }

  // Accessor traps must never be invoked
  let getterFired = 0;
  const trappedEntry = {};
  Object.defineProperty(trappedEntry, 'id', {
    enumerable: true,
    get() {
      getterFired += 1;
      return 'c7_face_human';
    },
  });
  {
    const b = createExpressionBinding({ head, entry: trappedEntry, pack: REAL_FACE_PACK });
    const res = await b.prepare();
    assert.equal(res.ok, false);
    assert.equal(res.reason, 'invalid_entry_accessor');
    assert.equal(getterFired, 0);
    b.dispose();
  }

  // Missing / invalid / detached head
  for (const [opts, expectedReason] of [
    [{ raceId: 'elf' }, 'missing_head'],
    [{ head: null, raceId: 'elf' }, 'missing_head'],
    [{ head: {}, raceId: 'elf' }, 'invalid_head'],
    [{ head: new THREE.Group(), avatar: createPlayableAvatar({ actorId: 'det', raceId: 'elf' }), raceId: 'elf' }, 'detached_head'],
  ]) {
    const b = createExpressionBinding({ ...opts, pack: REAL_FACE_PACK });
    const res = await b.prepare();
    assert.equal(res.ok, false);
    assert.equal(res.reason, expectedReason);
    b.dispose();
    if (opts.avatar) opts.avatar.dispose();
  }

  // Invalid numeric / slotMask / expression options
  for (const [opts, expectedReason] of [
    [{ headScale: 0 }, 'invalid_head_scale'],
    [{ headScale: -1 }, 'invalid_head_scale'],
    [{ headScale: Number.NaN }, 'invalid_head_scale'],
    [{ voxelSize: 0 }, 'invalid_voxel_size'],
    [{ offset: { x: Number.NaN } }, 'invalid_offset'],
    [{ slotMask: 'mouth' }, 'invalid_slot_mask'],
    [{ slotMask: ['nose'] }, 'invalid_slot_mask'],
  ]) {
    const b = createExpressionBinding({ head, raceId: 'elf', pack: REAL_FACE_PACK, ...opts });
    const res = await b.prepare();
    assert.equal(res.ok, false);
    assert.equal(res.reason, expectedReason);
    b.dispose();
  }

  const valid = createExpressionBinding({ head, raceId: 'elf', pack: REAL_FACE_PACK });
  assert.equal((await valid.prepare()).ok, true);
  assert.equal(valid.setExpression('unknown_emote').reason, 'invalid_expression_state');
  assert.equal(valid.setExpression('constructor').reason, 'invalid_expression_state');
  assert.equal(valid.setExpression('talking', Number.NaN).reason, 'invalid_intensity');
  assert.equal(valid.setExpression('talking', 'loud').reason, 'invalid_intensity');
  assert.equal(valid.getState().expression, 'neutral');
  valid.update(Number.NaN);
  valid.update(-1);
  valid.update(Number.POSITIVE_INFINITY);
  assertAllTransformsFinite(head, 'after_bad_dt');
  valid.dispose();

  assert.equal(head.children.length, 0);
});

test('WP-22M.5 Rejects tampered/incomplete pack entries in strict adapter mode and disposes candidate rigs', async () => {
  const head = new THREE.Group();
  const dragon = REAL_FACE_PACK.entries.find((e) => e.id === 'c7_face_dragonborn');
  const elf = REAL_FACE_PACK.entries.find((e) => e.id === 'c7_face_elf');

  const badPacks = [
    [makePackWith([cloneEntry(dragon, (e) => { e.facialExpressionMeta.anatomyProfile.pupilShape = 'round_voxel'; })]), 'c7_face_dragonborn', 'morphology_mismatch'],
    [makePackWith([cloneEntry(dragon, (e) => { e.facialExpressionMeta.anatomyProfile.pupilShape = 'laser_orb'; })]), 'c7_face_dragonborn', 'invalid_pupil_shape'],
    [makePackWith([cloneEntry(dragon, (e) => { e.facialExpressionMeta.anatomyProfile.muzzleAndJawOffset.muzzleForwardM = 0; })]), 'c7_face_dragonborn', 'morphology_mismatch'],
    [makePackWith([cloneEntry(elf, (e) => { delete e.facialExpressionMeta.emotions.talk; })]), 'c7_face_elf', 'incomplete_emotions'],
    [makePackWith([cloneEntry(elf, (e) => { e.facialExpressionMeta.entryId = 'c7_face_human'; })]), 'c7_face_elf', 'entry_meta_mismatch'],
    [makePackWith([cloneEntry(elf, (e) => { e.facialExpressionMeta.raceKey = 'human'; })]), 'c7_face_elf', 'race_mismatch'],
    [makePackWith([elf, cloneEntry(elf)]), 'c7_face_elf', 'ambiguous_entry_id'],
    [makePackWith([cloneEntry(elf, (e) => { delete e.facialExpressionMeta; })]), 'c7_face_elf', 'invalid_facial_meta'],
    [makePackWith([elf], 'pack_wrong_id'), 'c7_face_elf', 'pack_id_mismatch'],
    [{ entries: [elf] }, 'c7_face_elf', 'pack_id_mismatch'],
    [makePackWith([]), 'c7_face_elf', 'entry_not_found'],
  ];

  // Accessor trap inside pack entry
  let packGetterCalls = 0;
  const trappedMetaEntry = cloneEntry(elf);
  Object.defineProperty(trappedMetaEntry.facialExpressionMeta.anatomyProfile, 'pupilShape', {
    enumerable: true,
    get() {
      packGetterCalls += 1;
      return 'round_voxel';
    },
  });
  badPacks.push([makePackWith([trappedMetaEntry]), 'c7_face_elf', 'invalid_anatomy_profile']);

  const realAdapter = createRouteCPackAdapter();
  const counters = { geoAllocated: 0, geoDisposed: 0, matAllocated: 0, matDisposed: 0 };
  const trackingAdapter = {
    get disposed() {
      return realAdapter.disposed;
    },
    async loadAndApplyRaceFacialExpressions(rig, raceId, opts) {
      trackGpuResources(rig.root, counters);
      return realAdapter.loadAndApplyRaceFacialExpressions(rig, raceId, opts);
    },
  };

  for (const [badPack, entryId, expectedReason] of badPacks) {
    const b = createExpressionBinding({ head, entryId, pack: badPack, adapter: trackingAdapter });
    const res = await b.prepare();
    assert.equal(res.ok, false, `Expected failure (${expectedReason}) for ${entryId}`);
    assert.equal(res.reason, expectedReason);
    assert.equal(head.children.length, 0);
    b.dispose();
  }

  assert.equal(packGetterCalls, 0);
  assert.equal(counters.geoAllocated, counters.geoDisposed);
  assert.equal(counters.matAllocated, counters.matDisposed);

  // Direct strict adapter check: zero fallback vs legacy compatibility
  const strictRig = createFacialExpressionRig({ raceId: 'elf', strict: true });
  const strictRes = await realAdapter.loadAndApplyRaceFacialExpressions(strictRig, 'nonexistent', {
    strict: true,
    pack: REAL_FACE_PACK,
  });
  assert.equal(strictRes.applied, false);
  assert.equal(strictRes.reason, 'RACE_NOT_FOUND');
  assert.equal(strictRig.root.userData.c7FacialExpressionMeta, undefined);
  strictRig.dispose();

  const legacyRig = createFacialExpressionRig({ raceId: 'elf' });
  const legacyRes = await realAdapter.loadAndApplyRaceFacialExpressions(legacyRig, 'nonexistent', {
    pack: REAL_FACE_PACK,
  });
  assert.equal(legacyRes.applied, true);
  assert.equal(legacyRes.fallbackUsed, true);
  assert.equal(legacyRes.resolvedRaceKey, 'human');
  legacyRig.dispose();

  realAdapter.dispose();
});

/* ============================================================================
 * 4. Ownership Isolation & Already-Loaded Pack Borrowing
 * ========================================================================== */

test('WP-22M.6 Enforces borrowed resource ownership, rejects foreign head layer, and cleans up on avatar-dispose', async () => {
  const head = new THREE.Group();
  const marker = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 0.1), new THREE.MeshBasicMaterial());
  marker.name = 'UnrelatedHeadMarker';
  head.add(marker);

  // Borrow already-loaded pack from packLoader.getLoaded without invoking loadPack
  const preloaded = makePackWith(REAL_FACE_PACK.entries);
  const loader = makeSpyLoader({ loadedPack: preloaded });
  const b1 = createExpressionBinding({ head, raceId: 'elf', packLoader: loader });
  assert.equal((await b1.prepare()).ok, true);
  assert.equal(loader.loadCalls, 0);
  assert.ok(loader.getLoadedCalls >= 1);

  // Second independent binding on the same head must be rejected without touching b1
  const b2 = createExpressionBinding({ head, raceId: 'dwarf', pack: preloaded });
  const r2 = await b2.prepare();
  assert.equal(r2.ok, false);
  assert.equal(r2.reason, 'head_already_bound');
  const rootsAfterConflict = findFacialRoots(head);
  assert.equal(rootsAfterConflict.length, 1);
  assert.equal(rootsAfterConflict[0].userData.c7FacialExpressionMeta.raceKey, 'elf');

  // After b1 disposes, b2 can mount cleanly; marker and borrowed resources survive
  b1.dispose();
  assert.equal(loader.disposeCalls, 0);
  assert.equal(preloaded.disposeCalls, 0);
  assert.equal(head.children.includes(marker), true);
  assert.equal(findFacialRoots(head).length, 0);

  assert.equal((await b2.prepare()).ok, true);
  assert.equal(findFacialRoots(head)[0].userData.c7FacialExpressionMeta.raceKey, 'dwarf');
  b2.dispose();
  assert.equal(preloaded.disposeCalls, 0);

  // Disposed borrowed pack / loader / adapter are rejected
  const deadPack = makePackWith(REAL_FACE_PACK.entries);
  deadPack.dispose();
  const bDeadPack = createExpressionBinding({ head, raceId: 'elf', pack: deadPack });
  assert.equal((await bDeadPack.prepare()).reason, 'pack_disposed');
  bDeadPack.dispose();

  const deadLoader = makeSpyLoader();
  deadLoader.dispose();
  const bDeadLoader = createExpressionBinding({ head, raceId: 'elf', packLoader: deadLoader });
  assert.equal((await bDeadLoader.prepare()).reason, 'pack_loader_disposed');
  bDeadLoader.dispose();

  const deadAdapter = createRouteCPackAdapter();
  deadAdapter.dispose();
  const bDeadAdapter = createExpressionBinding({ head, raceId: 'elf', pack: preloaded, adapter: deadAdapter });
  assert.equal((await bDeadAdapter.prepare()).reason, 'adapter_disposed');
  bDeadAdapter.dispose();

  // avatar.dispose() triggers automatic cleanup via avatar-dispose event
  const avatar = createPlayableAvatar({ actorId: 'auto_cleanup', raceId: 'human' });
  const bAuto = createExpressionBinding({ avatar, pack: preloaded });
  assert.equal((await bAuto.prepare()).ok, true);
  const counters = { geoAllocated: 0, geoDisposed: 0, matAllocated: 0, matDisposed: 0 };
  trackGpuResources(findFacialRoots(avatar.bones.head)[0], counters);
  avatar.dispose();
  assert.equal(bAuto.getState().disposed, true);
  assert.equal(counters.geoDisposed, counters.geoAllocated);
  assert.equal(counters.matDisposed, counters.matAllocated);
  // Idempotent after avatar-dispose
  bAuto.dispose();
  assert.equal(counters.geoDisposed, counters.geoAllocated);

  marker.geometry.dispose();
  marker.material.dispose();
});

/* ============================================================================
 * 5. Real Node Poses: Neutral -> Talking -> Injured -> Neutral Recovery & Blink
 * ========================================================================== */

test('WP-22M.7 Real rig nodes distinguish neutral, talking, and injured poses and recover cleanly to neutral', async () => {
  const avatar = createPlayableAvatar({ actorId: 'speaker_1', raceId: 'human' });
  const binding = createExpressionBinding({
    avatar,
    raceId: 'human',
    pack: REAL_FACE_PACK,
    seed: 12345, // deterministic blink timer well past initial window
  });
  assert.equal((await binding.prepare()).ok, true);
  const facialRoot = findFacialRoots(avatar.bones.head)[0];

  // Settle neutral
  binding.setExpression('calm', 1.0, { immediate: true });
  binding.update(0, { cameraDistanceM: 2.5 });
  const restSnap = snapshotRigNodes(facialRoot);
  assert.equal(restSnap.mouthInnerVisible, false);

  // Transition to talking and sample multiple frames for lip-sync motion
  assert.equal(binding.setExpression('talk', 1.0).ok, true);
  const talkHeights = new Set();
  for (let i = 0; i < 30; i += 1) {
    binding.update(1 / 60, { cameraDistanceM: 2.5 });
    talkHeights.add(Number(facialRoot.getObjectByName('MouthLips').scale.y.toFixed(4)));
  }
  const talkSnap = snapshotRigNodes(facialRoot);
  assert.equal(talkSnap.mouthInnerVisible, true);
  assert.ok(talkHeights.size >= 5, `Expected talking syllable oscillation, got ${talkHeights.size} distinct heights`);
  assert.ok(
    Math.abs(talkSnap.browLY - restSnap.browLY) > 1e-4 ||
      Math.abs(talkSnap.browLRotZ - restSnap.browLRotZ) > 1e-3,
    'Talking must visibly shift brows vs neutral'
  );

  // Transition to injured
  assert.equal(binding.setExpression('hurt', 1.0).ok, true);
  for (let i = 0; i < 40; i += 1) {
    binding.update(1 / 60, { cameraDistanceM: 2.5 });
  }
  const hurtSnap = snapshotRigNodes(facialRoot);
  assert.ok(hurtSnap.lidULScaleY > restSnap.lidULScaleY * 2.0, 'Injured must strongly close upper eyelid');
  assert.ok(Math.abs(hurtSnap.mouthRotZ) > 0.05, 'Injured must roll mouth corner asymmetrically');
  assert.ok(Math.abs(hurtSnap.browLRotZ - talkSnap.browLRotZ) > 0.05, 'Injured brow differs from talking');

  // Recover smoothly to neutral via update(dt) alone (no immediate snap)
  assert.equal(binding.setExpression('neutral', 1.0).ok, true);
  for (let i = 0; i < 60; i += 1) {
    binding.update(1 / 30, { cameraDistanceM: 2.5 });
  }
  const recoveredSnap = snapshotRigNodes(facialRoot);
  assert.equal(recoveredSnap.mouthInnerVisible, false);
  assert.ok(Math.abs(recoveredSnap.mouthScaleY - restSnap.mouthScaleY) < 1e-4);
  assert.ok(Math.abs(recoveredSnap.mouthScaleX - restSnap.mouthScaleX) < 1e-4);
  assert.ok(Math.abs(recoveredSnap.mouthRotZ - restSnap.mouthRotZ) < 1e-5);
  assert.ok(Math.abs(recoveredSnap.browLY - restSnap.browLY) < 1e-5);
  assert.ok(Math.abs(recoveredSnap.browLRotZ - restSnap.browLRotZ) < 1e-5);

  // Trigger blink and confirm upper eyelid peaks and returns
  binding.setExpression('neutral', 1.0, { immediate: true, triggerBlink: true });
  let peakLidY = 0;
  for (let i = 0; i < 20; i += 1) {
    binding.update(0.02, { cameraDistanceM: 2.5 });
    peakLidY = Math.max(peakLidY, facialRoot.getObjectByName('UpperEyelid_L').scale.y);
  }
  assert.ok(peakLidY > restSnap.lidULScaleY * 3.0, 'Triggered blink must sweep upper eyelid downward');
  assertAllTransformsFinite(avatar.root, 'pose_recovery');

  binding.dispose();
  avatar.dispose();
});

/* ============================================================================
 * 6. Head Scaling & Portrait Eye-Plane Alignment
 * ========================================================================== */

test('WP-22M.8 Scales proportionally with head frame and aligns eyes between portrait face and eye anchor', async () => {
  const specs = [
    { raceId: 'halfling', heightScale: 0.88 },
    { raceId: 'human', heightScale: 1.0 },
    { raceId: 'elf', heightScale: 1.0 },
    { raceId: 'dragonborn', heightScale: 1.0 },
    { raceId: 'goliath', heightScale: 1.14 },
  ];

  const wpEye = new THREE.Vector3();
  const wpSclera = new THREE.Vector3();
  const wpLid = new THREE.Vector3();
  const wpEyeGroup = new THREE.Vector3();
  const wpHead = new THREE.Vector3();
  const scales = {};

  for (const { raceId, heightScale } of specs) {
    const avatar = createPlayableAvatar({ actorId: `scale_${raceId}`, raceId, heightScale });
    const headFactor = avatar.frames.head.scale[0];
    const binding = createExpressionBinding({ avatar, raceId, pack: REAL_FACE_PACK });
    const res = await binding.prepare();
    assert.equal(res.ok, true);

    const facialRoot = findFacialRoots(avatar.bones.head)[0];
    scales[`${raceId}_${heightScale}`] = facialRoot.scale.x;
    assert.ok(Math.abs(facialRoot.scale.x - headFactor * 0.78) < 1e-6);
    assert.equal(avatar.bones.head.scale.x, 1);

    avatar.root.updateMatrixWorld(true);
    avatar.bones.head.getWorldPosition(wpHead);
    avatar.eye.getWorldPosition(wpEye);
    facialRoot.getObjectByName('Eye_L').getWorldPosition(wpEyeGroup);
    facialRoot.getObjectByName('Sclera_L').getWorldPosition(wpSclera);
    facialRoot.getObjectByName('UpperEyelid_L').getWorldPosition(wpLid);

    const portraitFrontZ = wpHead.z + 0.17 * headFactor;
    assert.ok(
      wpSclera.z > portraitFrontZ,
      `${raceId}: sclera Z (${wpSclera.z}) must sit proud of portrait face (${portraitFrontZ})`
    );
    assert.ok(
      wpLid.z < wpEye.z,
      `${raceId}: eyelid Z (${wpLid.z}) must remain behind first-person eye anchor (${wpEye.z})`
    );
    assert.ok(
      Math.abs(wpEyeGroup.y - wpEye.y) < 0.001,
      `${raceId}: eye group Y (${wpEyeGroup.y}) must align with avatar.eye Y (${wpEye.y})`
    );

    binding.dispose();
    avatar.dispose();
  }

  assert.ok(scales['halfling_0.88'] < scales['human_1']);
  assert.ok(scales['human_1'] < scales['goliath_1.14']);

  // Explicit headScale, voxelSize, offset, and dynamic headScale update on bare headPivot
  const bareHead = new THREE.Group();
  const bBare = createExpressionBinding({
    head: bareHead,
    raceId: 'elf',
    voxelSize: 0.018,
    offset: { x: 0.01, y: 0.02, z: 0.03 },
    pack: REAL_FACE_PACK,
  });
  assert.equal((await bBare.prepare()).ok, true);
  const root = findFacialRoots(bareHead)[0];
  assert.ok(Math.abs(root.scale.x - 0.5) < 1e-6);
  assert.ok(Math.abs(root.position.x - 0.01) < 1e-6);
  assert.ok(Math.abs(root.position.y - 0.02) < 1e-6);
  assert.ok(Math.abs(root.position.z - 0.03) < 1e-6);
  bBare.update(0, { headScale: 1.4 });
  assert.ok(Math.abs(root.scale.x - 1.4) < 1e-6);
  // Invalid dynamic headScale is ignored without producing NaN
  bBare.update(0, { headScale: Number.NaN });
  assert.ok(Math.abs(root.scale.x - 1.4) < 1e-6);
  bBare.dispose();
});

/* ============================================================================
 * 7. First-Person, Occlusion, slotMask, preserveOriginalEyes & LOD
 * ========================================================================== */

test('WP-22M.9 Suppresses facial meshes in first-person, occlusion, slotMask, preserveOriginalEyes, and far LOD', async () => {
  const avatar = createPlayableAvatar({ actorId: 'fp_hero', raceId: 'elf' });
  const view = createFirstPersonView(avatar);

  // Start already in first-person BEFORE mounting expression binding
  view.setFirstPerson(true);

  const binding = createExpressionBinding({
    avatar,
    raceId: 'elf',
    subraceId: 'drow',
    pack: REAL_FACE_PACK,
    lodHideDistanceM: 15,
    preserveOriginalEyes: true,
    seed: 99999,
  });
  assert.equal((await binding.prepare()).ok, true);
  const facialRoot = findFacialRoots(avatar.bones.head)[0];

  // Every facial mesh must be tagged boneId='head', castShadow=false, and disabled in 1P layers
  let meshCount = 0;
  facialRoot.traverse((n) => {
    if (!n.isMesh) return;
    meshCount += 1;
    assert.equal(n.userData.boneId, 'head');
    assert.equal(n.castShadow, false);
    assert.equal(n.receiveShadow, false);
    assert.equal(n.layers.mask, 0, `${n.name} must be hidden by FirstPersonViewmodel when 1P is active`);
  });
  assert.ok(meshCount >= 10);

  // Zero shadow proxies spawned for facial meshes
  const facialProxies = [];
  avatar.root.traverse((n) => {
    if (n.userData?.isShadowProxy && /Sclera|Iris|Eyelid|Brow|Mouth|Catchlight/.test(n.name)) {
      facialProxies.push(n);
    }
  });
  assert.equal(facialProxies.length, 0);

  // Back to third-person -> layers restored
  view.setFirstPerson(false);
  facialRoot.traverse((n) => {
    if (n.isMesh) assert.equal(n.layers.mask, 1);
  });

  // Explicit firstPerson / occluded / visible flags override LOD distance visibility
  binding.update(1 / 60, { firstPerson: true, cameraDistanceM: 1.0 });
  assert.equal(facialRoot.visible, false);
  binding.update(1 / 60, { firstPerson: false, occluded: true, cameraDistanceM: 1.0 });
  assert.equal(facialRoot.visible, false);
  binding.update(1 / 60, { occluded: false, visible: false, cameraDistanceM: 1.0 });
  assert.equal(facialRoot.visible, false);
  binding.update(1 / 60, { visible: true, cameraDistanceM: 20.0 });
  assert.equal(facialRoot.visible, false);
  binding.update(1 / 60, { cameraDistanceM: 2.0 });
  assert.equal(facialRoot.visible, true);

  // preserveOriginalEyes on drow (resting lidBase = 0.80 -> upperLidClose = 0.20)
  binding.setExpression('neutral', 1.0, { immediate: true });
  binding.update(0, { cameraDistanceM: 2.0 });
  const openSnap = snapshotRigNodes(facialRoot);
  assert.equal(openSnap.scleraLVisible, false);
  assert.equal(openSnap.irisLVisible, false);
  assert.equal(openSnap.catchLVisible, false);
  assert.equal(openSnap.lidULVisible, false);
  assert.equal(openSnap.lidLLVisible, false);

  // Injured / blinking shows eyelids while keeping sclera/iris hidden
  binding.setExpression('injured', 1.0, { immediate: true });
  binding.update(0, { cameraDistanceM: 2.0 });
  const hurtSnap = snapshotRigNodes(facialRoot);
  assert.equal(hurtSnap.scleraLVisible, false);
  assert.equal(hurtSnap.irisLVisible, false);
  assert.equal(hurtSnap.lidULVisible, true);

  // Toggle preserveOriginalEyes off -> sclera/iris visible again in neutral
  binding.setExpression('neutral', 1.0, { immediate: true });
  binding.update(0, { preserveOriginalEyes: false, cameraDistanceM: 2.0 });
  const overlaySnap = snapshotRigNodes(facialRoot);
  assert.equal(overlaySnap.scleraLVisible, true);
  assert.equal(overlaySnap.irisLVisible, true);
  assert.equal(overlaySnap.catchLVisible, true);

  // slotMask occlusion (upper mask vs lower mask vs full helm vs clear)
  const brows = facialRoot.getObjectByName('FacialBrows');
  const eyes = facialRoot.getObjectByName('FacialEyes');
  const mouth = facialRoot.getObjectByName('FacialMouth');

  binding.update(0, { slotMask: ['brow', 'eyelid'] });
  assert.equal(brows.visible, true);
  assert.equal(eyes.visible, true);
  assert.equal(mouth.visible, false);

  binding.update(0, { slotMask: ['mouth'] });
  assert.equal(brows.visible, false);
  assert.equal(eyes.visible, false);
  assert.equal(mouth.visible, true);

  binding.update(0, { slotMask: [] });
  assert.equal(brows.visible, false);
  assert.equal(eyes.visible, false);
  assert.equal(mouth.visible, false);

  binding.update(0, { slotMask: null });
  assert.equal(brows.visible, true);
  assert.equal(eyes.visible, true);
  assert.equal(mouth.visible, true);

  binding.dispose();
  view.dispose();
  avatar.dispose();
});

/* ============================================================================
 * 8. Async Generation Replacement & Repeated Disposal
 * ========================================================================== */

test('WP-22M.10 Late cross-race load cannot overwrite active face; mid-flight dispose and repeated dispose leak zero resources', async () => {
  const head = new THREE.Group();
  const realAdapter = createRouteCPackAdapter();
  const pending = [];
  const counters = { geoAllocated: 0, geoDisposed: 0, matAllocated: 0, matDisposed: 0 };

  const gatedAdapter = {
    get disposed() {
      return realAdapter.disposed;
    },
    loadAndApplyRaceFacialExpressions(rig, raceId, opts) {
      trackGpuResources(rig.root, counters);
      const gate = createDeferred();
      pending.push({ rig, raceId, opts, gate });
      return gate.promise.then(() => realAdapter.loadAndApplyRaceFacialExpressions(rig, raceId, opts));
    },
  };

  const binding = createExpressionBinding({
    head,
    raceId: 'dragonborn',
    pack: REAL_FACE_PACK,
    adapter: gatedAdapter,
  });

  // Start gen 1 (dragonborn), then supersede with gen 2 (dwarf)
  const p1 = binding.prepare();
  const p2 = binding.prepare({ raceId: 'dwarf' });
  assert.equal(pending.length, 2);

  // Gen 2 finishes first -> dwarf mounts
  pending[1].gate.resolve();
  const r2 = await p2;
  assert.equal(r2.ok, true);
  assert.equal(r2.raceKey, 'dwarf');
  assert.equal(findFacialRoots(head).length, 1);
  assert.equal(findFacialRoots(head)[0].userData.c7FacialExpressionMeta.raceKey, 'dwarf');

  // Gen 1 (dragonborn) arrives late -> discarded and disposed; dwarf stays mounted
  pending[0].gate.resolve();
  const r1 = await p1;
  assert.equal(r1.ok, false);
  assert.equal(r1.stale, true);
  assert.equal(r1.reason, 'stale_generation');
  assert.equal(pending[0].rig.getState().disposed, true);
  assert.equal(findFacialRoots(head).length, 1);
  assert.equal(findFacialRoots(head)[0].userData.c7FacialExpressionMeta.raceKey, 'dwarf');

  // Gen 3 starts and is superseded by gen 4; gen 3 rejects late without disturbing gen 4
  const p3 = binding.prepare({ raceId: 'tiefling' });
  const p4 = binding.prepare({ raceId: 'elf' });
  pending[3].gate.resolve();
  assert.equal((await p4).raceKey, 'elf');
  pending[2].gate.reject(new Error('network_timeout'));
  const r3 = await p3;
  assert.equal(r3.ok, false);
  assert.equal(r3.stale, true);
  assert.equal(pending[2].rig.getState().disposed, true);
  assert.equal(findFacialRoots(head)[0].userData.c7FacialExpressionMeta.raceKey, 'elf');

  // Switching to an invalid race clears previous active face so no wrong-race face lingers
  const rInvalid = await binding.prepare({ raceId: 'unknown_alien' });
  assert.equal(rInvalid.ok, false);
  assert.equal(rInvalid.reason, 'unmapped_race');
  assert.equal(findFacialRoots(head).length, 0);

  // Start gen 6 and dispose mid-flight; late resolution disposes candidate cleanly
  const p6 = binding.prepare({ raceId: 'human' });
  binding.dispose();
  pending[4].gate.resolve();
  const r6 = await p6;
  assert.equal(r6.ok, false);
  assert.equal(r6.stale, true);
  assert.equal(r6.reason, 'disposed');
  assert.equal(pending[4].rig.getState().disposed, true);
  assert.equal(head.children.length, 0);

  // Repeated dispose calls are idempotent and post-dispose calls are safe
  for (let i = 0; i < 10; i += 1) {
    binding.dispose();
  }
  assert.equal(binding.setExpression('happy').reason, 'disposed');
  binding.update(1 / 60);
  assert.equal((await binding.prepare({ raceId: 'elf' })).reason, 'disposed');

  // Every single allocated geometry & material was disposed exactly once
  assert.equal(counters.geoAllocated, 5);
  assert.equal(counters.geoDisposed, 5);
  assert.equal(counters.matAllocated, counters.matDisposed);

  // Repeated create/prepare/dispose cycles across 20 iterations leak zero resources
  const cycleCounters = { geoAllocated: 0, geoDisposed: 0, matAllocated: 0, matDisposed: 0 };
  const directAdapter = {
    get disposed() {
      return realAdapter.disposed;
    },
    loadAndApplyRaceFacialExpressions(rig, raceId, opts) {
      trackGpuResources(rig.root, cycleCounters);
      return realAdapter.loadAndApplyRaceFacialExpressions(rig, raceId, opts);
    },
  };
  for (let i = 0; i < 20; i += 1) {
    const entry = REAL_FACE_PACK.entries[i % REAL_FACE_PACK.entries.length];
    const b = createExpressionBinding({ head, entry, pack: REAL_FACE_PACK, adapter: directAdapter });
    assert.equal((await b.prepare()).ok, true);
    b.setExpression('talking');
    b.update(1 / 60, { cameraDistanceM: 2.0 });
    b.dispose();
    b.dispose();
  }
  assert.equal(head.children.length, 0);
  assert.equal(cycleCounters.geoAllocated, 20);
  assert.equal(cycleCounters.geoDisposed, 20);
  assert.equal(cycleCounters.matAllocated, cycleCounters.matDisposed);

  realAdapter.dispose();
});

test('WP-22M.11 Head detached mid-async load is rejected and candidate rig is disposed', async () => {
  const avatar = createPlayableAvatar({ actorId: 'detach_mid', raceId: 'elf' });
  const realAdapter = createRouteCPackAdapter();
  const gate = createDeferred();
  let capturedRig = null;

  const gatedAdapter = {
    get disposed() {
      return realAdapter.disposed;
    },
    loadAndApplyRaceFacialExpressions(rig, raceId, opts) {
      capturedRig = rig;
      return gate.promise.then(() => realAdapter.loadAndApplyRaceFacialExpressions(rig, raceId, opts));
    },
  };

  const binding = createExpressionBinding({
    avatar,
    raceId: 'elf',
    pack: REAL_FACE_PACK,
    adapter: gatedAdapter,
  });

  const p = binding.prepare();
  // Detach head from avatar hierarchy while load is in flight
  const head = avatar.bones.head;
  head.removeFromParent();
  gate.resolve();

  const res = await p;
  assert.equal(res.ok, false);
  assert.equal(res.reason, 'detached_head');
  assert.equal(capturedRig.getState().disposed, true);
  assert.equal(findFacialRoots(head).length, 0);

  binding.dispose();
  avatar.dispose();
  realAdapter.dispose();
});
