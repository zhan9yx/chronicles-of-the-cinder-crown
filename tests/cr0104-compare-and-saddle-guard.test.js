import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as THREE from 'three';

import { packSources, readDescriptor } from '../src/core/asset_runtime/PackSources.js';
import { compileBodyBindings } from '../src/core/creature_motion/BodyBindings.js';
import { familyBindings } from '../src/core/creature_motion/FamilyBindings.js';
import {
  attachMountSaddle,
  findMountTorsoBone,
  getMountSaddleCatalog,
  getMountSaddleRecord,
  isRideableMount,
  removeMountSaddle,
} from '../src/core/asset_runtime/MountSaddleRuntime.js';
import {
  STUDIO_LIGHT_PRESETS,
  convertHandleToThreeGroup,
} from '../src/dev/assetViewerApp.js';
import {
  CR0104_HOST_PACK_IDS,
  CR0104_MOUNT_IDS,
  CR0104_SHADOW_CATALOG,
  CR0104_SOURCE_COMMIT,
  CR0104_STRIPPED_MOUNT_IDS,
  buildCr0104ComparisonPairs,
  loadCr0104ShadowModule,
  resolveShadowBuilder,
} from '../src/dev/cr0104_shadow/cr0104ShadowCatalog.js';
import {
  COMPARE_ACTIONS,
  COMPARE_BUCKETS,
  COMPARE_EXPORT_SCHEMA,
  COMPARE_STORAGE_KEY,
  CR0104_COMPARE_EXPORT_SCHEMA,
  CR0104_COMPARE_STORAGE_KEY,
  CreatureCompareMode,
  buildVerdictExportPayload,
  filterComparisonPairs,
  formatVerdictExportFilename,
  loadVerdictsFromStorage,
  parseCompareBucketFromSearch,
  saveVerdictsToStorage,
  summarizeVerdicts,
} from '../src/dev/creatureCompareMode.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');

const FLAGGED_10_MOUNT_IDS = Object.freeze([
  'c8_rnch_hardy_grey_pack_mule',
  'c2_pet_pack_companion_burro',
  'c5_pet_pack_grey_donkey',
  'c9_pet_greysail_twinsaddle_mule',
  'c9_pet_copperplate_gear_steed',
  'c8_rnch_gentle_fleece_alpaca',
  'c8_rnch_curved_horn_goat',
  'c2_fauna_plow_water_ox',
  'c8_rnch_gentle_plow_draft_ox',
  'c9_pet_blackhorn_plate_rhino',
]);

let cachedMainEntries = null;

async function loadCr0104MainEntries() {
  if (cachedMainEntries) return cachedMainEntries;
  const hostSet = new Set(CR0104_HOST_PACK_IDS);
  const byId = new Map();
  for (const rec of packSources()) {
    if (!hostSet.has(rec.packId)) continue;
    const pack = await readDescriptor(rec);
    for (const entry of pack.entries || []) {
      if (entry?.id) byId.set(entry.id, entry);
    }
  }
  cachedMainEntries = byId;
  return byId;
}

function createMemoryStorage() {
  const store = new Map();
  return {
    getItem(k) {
      return store.has(k) ? store.get(k) : null;
    },
    setItem(k, v) {
      store.set(k, String(v));
    },
    removeItem(k) {
      store.delete(k);
    },
  };
}

test('CR-01..04 shadow catalog stages all 4 rig kits + 60 lazy creature modules with zero three imports', () => {
  assert.equal(CR0104_SOURCE_COMMIT, '76e1ab45');
  assert.equal(CR0104_SHADOW_CATALOG.length, 60, 'Must stage exactly 60 CR-01..04 creatures');
  assert.equal(CR0104_MOUNT_IDS.length, 19, 'Must recognize all 19 mount-catalog IDs in CR-01..04');

  const waveCounts = { 'CR-01': 0, 'CR-02': 0, 'CR-03': 0, 'CR-04': 0 };
  const seenIds = new Set();
  for (const rec of CR0104_SHADOW_CATALOG) {
    assert.ok(!seenIds.has(rec.assetId), `Duplicate shadow assetId: ${rec.assetId}`);
    seenIds.add(rec.assetId);
    waveCounts[rec.wave] += 1;
    const absPath = path.join(REPO_ROOT, rec.shadowFile);
    assert.ok(fs.existsSync(absPath), `Missing staged shadow file: ${rec.shadowFile}`);
    const src = fs.readFileSync(absPath, 'utf8');
    assert.doesNotMatch(src, /from\s+['"]three['"]/, `${rec.shadowFile} must have zero three imports`);
  }
  assert.deepEqual(waveCounts, { 'CR-01': 16, 'CR-02': 16, 'CR-03': 12, 'CR-04': 16 });

  const sharedDir = path.join(REPO_ROOT, 'src/dev/cr0104_shadow/shared');
  const expectedKits = [
    'pastoralPackRigKit.js',
    'megafaunaBeastRigKit.js',
    'mythicHumanoidRigKit.js',
    'hostileBipedRigKit.js',
  ];
  for (const kit of expectedKits) {
    const kitPath = path.join(sharedDir, kit);
    assert.ok(fs.existsSync(kitPath), `Missing staged shared rig kit: ${kit}`);
    const src = fs.readFileSync(kitPath, 'utf8');
    assert.doesNotMatch(src, /from\s+['"]three['"]/, `${kit} must have zero three imports`);
  }
});

test('All 60/60 CR shadow builders instantiate lazily with 0 matte_voxel, 0 pseudo_socket_parent, 0 rawPruned, and valid bounds', async () => {
  const compiledBindings = compileBodyBindings(familyBindings);

  let builtCount = 0;
  const matteViolations = [];
  const pseudoSocketViolations = [];
  const boundsViolations = [];
  const prunedViolations = [];

  for (const rec of CR0104_SHADOW_CATALOG) {
    const mod = await loadCr0104ShadowModule(rec.assetId);
    const buildFn = resolveShadowBuilder(mod);
    assert.equal(typeof buildFn, 'function', `Missing builder function for ${rec.assetId}`);

    const h0 = buildFn({ lodLevel: 0 });
    const h1 = buildFn({ lodLevel: 1 });
    try {
      const mats = new Set();
      for (const buf of h0.buffers || []) {
        if (buf?.materialKey) mats.add(buf.materialKey);
      }
      if (Array.isArray(h0.materialKeys)) {
        for (const k of h0.materialKeys) mats.add(k);
      }
      if (mats.has('matte_voxel')) {
        matteViolations.push(rec.assetId);
      }

      const b = h0.bounds;
      const validBounds =
        b &&
        b.min &&
        b.max &&
        Number.isFinite(b.min.x) &&
        Number.isFinite(b.max.x) &&
        b.max.x > b.min.x &&
        Number.isFinite(b.min.y) &&
        Number.isFinite(b.max.y) &&
        b.max.y > b.min.y &&
        Number.isFinite(b.min.z) &&
        Number.isFinite(b.max.z) &&
        b.max.z > b.min.z;
      if (!validBounds) {
        boundsViolations.push({ id: rec.assetId, bounds: b });
      }

      if ((h0.stats?.rawPruned ?? 0) > 0 || (h1.stats?.rawPruned ?? 0) > 0) {
        prunedViolations.push({
          id: rec.assetId,
          lod0: h0.stats?.rawPruned ?? 0,
          lod1: h1.stats?.rawPruned ?? 0,
        });
      }

      const entry = mod.ASSET_ENTRY || { id: rec.assetId };
      const resolved = compiledBindings.resolve({
        entry,
        nodes: h0.joints,
        lodStep: h0.lodStep ?? 1,
      });
      if ((resolved.gaps ?? []).some((g) => g.reason === 'pseudo_socket_parent')) {
        pseudoSocketViolations.push(rec.assetId);
      }

      const converted = convertHandleToThreeGroup(h0, false, 0, {
        id: rec.cloudId,
        name: rec.nameZh,
        category: 'creature',
      });
      assert.equal(converted.isDataOnly, false, `${rec.assetId} must not be data-only`);
      assert.ok(converted.stats.totalVertices > 0, `${rec.assetId} has 0 vertices`);
      assert.ok(converted.stats.drawCalls > 0, `${rec.assetId} has 0 draw calls`);
      converted.dispose();

      builtCount += 1;
    } finally {
      h0.dispose?.();
      h1.dispose?.();
    }
  }

  assert.equal(builtCount, 60);
  assert.deepEqual(matteViolations, [], 'All 60 CR shadow builders must emit 0 matte_voxel');
  assert.deepEqual(pseudoSocketViolations, [], 'All 60 CR shadow builders must have 0 pseudo_socket_parent');
  assert.deepEqual(boundsViolations, [], 'All 60 CR shadow builders must emit valid positive bounds');
  assert.deepEqual(prunedViolations, [], 'All 60 CR shadow builders must have 0 rawPruned at LOD0/LOD1');
});

test('All 19/19 mount-catalog IDs in CR-01..04 have 0 baked saddles/blankets/panniers/tack and preserve bare-back decoupled saddle attachment', async () => {
  const mountCatalog = getMountSaddleCatalog();
  const catalogMountIds = new Set(mountCatalog.mounts.map((m) => m.id));
  const crMounts = CR0104_SHADOW_CATALOG.filter((rec) => catalogMountIds.has(rec.assetId));

  assert.equal(crMounts.length, 19, 'Expected exactly 19 mount-catalog IDs inside CR-01..04');
  for (const flaggedId of FLAGGED_10_MOUNT_IDS) {
    assert.ok(
      CR0104_STRIPPED_MOUNT_IDS.includes(flaggedId),
      `Flagged mount ${flaggedId} must be in CR0104_STRIPPED_MOUNT_IDS`
    );
  }

  const FORBIDDEN_TACK_SOURCE_RE =
    /\bsculptPackGear\s*\(|mode:\s*['"](?:pack_panniers|twin_saddle|plow_yoke|collar_bell)['"]|blanketShader|saddleShader/;
  const FORBIDDEN_TACK_MATS = new Set(['fabric', 'silk', 'timber']);

  for (const rec of crMounts) {
    assert.equal(isRideableMount(rec.assetId), true, `${rec.assetId} must be a canonical rideable mount`);
    const src = fs.readFileSync(path.join(REPO_ROOT, rec.shadowFile), 'utf8');
    assert.equal(
      FORBIDDEN_TACK_SOURCE_RE.test(src),
      false,
      `${rec.assetId} (${rec.shadowFile}) must not invoke baked pack/saddle/blanket/yoke/collar builders`
    );

    const mod = await loadCr0104ShadowModule(rec.assetId);
    const buildFn = resolveShadowBuilder(mod);
    const h0 = buildFn({ lodLevel: 0 });
    try {
      const emittedMats = new Set((h0.buffers || []).map((b) => b?.materialKey).filter(Boolean));
      for (const badMat of FORBIDDEN_TACK_MATS) {
        assert.equal(
          emittedMats.has(badMat),
          false,
          `${rec.assetId} must emit 0 baked tack material '${badMat}', found: ${[...emittedMats].join(', ')}`
        );
      }

      if (rec.bakedTackStripped) {
        const sock = h0.saddleSocket ?? mod.ASSET_ENTRY?.sockets?.find?.((s) => s?.socketId === 'saddle_seat') ?? null;
        assert.ok(
          sock &&
            sock.socketId === 'saddle_seat' &&
            Number.isFinite(sock.position?.y) &&
            sock.position.y > 0.4 &&
            typeof sock.parentBoneId === 'string' &&
            Boolean(h0.joints?.[sock.parentBoneId]),
          `Stripped mount ${rec.assetId} must preserve valid saddle_seat socket metadata on an existing joint`
        );
      }

      // Verify decoupled swappable 3D saddle attaches rigidly onto animated torso bone
      const converted = convertHandleToThreeGroup(h0, false, 0);
      const mountRec = getMountSaddleRecord(rec.assetId);
      const torsoBone = findMountTorsoBone(converted.group, mountRec.mountSaddleSocket.torsoBoneName);
      assert.ok(torsoBone && torsoBone !== converted.group, `${rec.assetId} must expose animated torso bone`);

      const attached = attachMountSaddle(
        converted.group,
        mountRec.mountSaddleSocket.defaultSaddleId,
        null,
        { mountId: rec.assetId }
      );
      assert.equal(attached.ok, true, `${rec.assetId} decoupled saddle attach failed`);
      assert.equal(
        attached.attachedToAnimatedTorsoBone,
        true,
        `${rec.assetId} saddle must attach directly to animated torso bone`
      );
      removeMountSaddle(converted.group);
      converted.dispose();
    } finally {
      h0.dispose?.();
    }
  }
});

test('CreatureCompareMode supports switching to 60-pair CR-01..04 bucket with isolated storage, JSON export, and synchronized dual-rig playback', async () => {
  const mainEntriesById = await loadCr0104MainEntries();
  const crPairs = await buildCr0104ComparisonPairs(mainEntriesById);
  assert.equal(crPairs.length, 60, 'buildCr0104ComparisonPairs() must resolve all 60 pairs against main');

  assert.equal(COMPARE_BUCKETS.length, 2);
  assert.equal(parseCompareBucketFromSearch('?compare60=1').bucketId, 'cr0104');
  assert.equal(parseCompareBucketFromSearch('?compare60=1').autoEnter, true);
  assert.equal(parseCompareBucketFromSearch('?preset=compare60').bucketId, 'cr0104');
  assert.equal(parseCompareBucketFromSearch('?bucket=cr0104').bucketId, 'cr0104');
  assert.equal(parseCompareBucketFromSearch('?compare57=1').bucketId, 'bucket1');

  // Verify isolated storage keys & export schemas between Bucket-1 and CR-01..04
  const storage = createMemoryStorage();
  const b1Verdicts = { c6_mnt_barded_warhorse: { decision: 'keep_legacy', note: 'b1 note' } };
  const crVerdicts = {
    [crPairs[0].legacyId]: { decision: 'keep_cloud', note: 'CR rebuild cleaner proportions' },
    [crPairs[1].legacyId]: { decision: 'keep_legacy', note: '' },
    [crPairs[2].legacyId]: { decision: 'keep_both', note: 'Keep both morphs' },
  };
  assert.equal(saveVerdictsToStorage(b1Verdicts, storage, 'bucket1'), true);
  assert.equal(saveVerdictsToStorage(crVerdicts, storage, 'cr0104'), true);
  assert.ok(storage.getItem(COMPARE_STORAGE_KEY));
  assert.ok(storage.getItem(CR0104_COMPARE_STORAGE_KEY));

  const restoredCr = loadVerdictsFromStorage(storage, 'cr0104');
  assert.equal(restoredCr[crPairs[0].legacyId].decision, 'keep_cloud');
  assert.equal(restoredCr.c6_mnt_barded_warhorse, undefined, 'Bucket-1 and CR-01..04 storage must be isolated');

  const summary = summarizeVerdicts(crPairs, restoredCr);
  assert.equal(summary.totalPairs, 60);
  assert.equal(summary.decidedCount, 3);
  assert.deepEqual(summary.summary, {
    keep_legacy: 1,
    keep_cloud: 1,
    keep_both: 1,
    undecided: 57,
  });
  assert.equal(filterComparisonPairs(crPairs, restoredCr, 'undecided').length, 57);

  const exportPayload = buildVerdictExportPayload(crPairs, restoredCr, {
    generatedAt: '2026-12-29T20:30:00.000Z',
    bucketId: 'cr0104',
  });
  assert.equal(exportPayload.schema, CR0104_COMPARE_EXPORT_SCHEMA);
  assert.notEqual(exportPayload.schema, COMPARE_EXPORT_SCHEMA);
  assert.equal(exportPayload.bucket, 'cr0104');
  assert.equal(exportPayload.sourceCommit, '76e1ab45');
  assert.equal(exportPayload.totalPairs, 60);
  assert.equal(exportPayload.verdicts.length, 60);
  assert.equal(exportPayload.verdicts[0].wave, crPairs[0].wave);
  assert.equal(exportPayload.verdicts[0].sourceFile, crPairs[0].sourceFile);
  assert.equal(exportPayload.verdicts[0].shadowFile, crPairs[0].shadowFile);
  assert.equal(
    formatVerdictExportFilename(new Date('2026-12-29T12:00:00Z'), 'cr0104'),
    'cr0104-creature-verdicts-20261229.json'
  );

  // Verify ALL 60 CR pairs build BOTH legacy (main) and cloud (CR-01..04 shadow) geometries
  let bothBuilt = 0;
  for (const pair of crPairs) {
    const legH = pair.legacyBuildVisual({ lodLevel: 0 });
    const legC = convertHandleToThreeGroup(legH, false, 0, {
      id: pair.legacyId,
      name: pair.legacyName,
      category: pair.legacyCategory,
    });
    const shdH = pair.cloudBuildVisual({ lodLevel: 0 });
    const shdC = convertHandleToThreeGroup(shdH, false, 0, {
      id: pair.cloudId,
      name: pair.cloudName,
      category: pair.legacyCategory,
    });
    assert.ok(legC.stats.totalVertices > 0, `Main ${pair.legacyId} has 0 vertices`);
    assert.ok(shdC.stats.totalVertices > 0, `Shadow ${pair.cloudId} has 0 vertices`);
    bothBuilt += 1;
    legC.dispose();
    legH?.dispose?.();
    shdC.dispose();
    shdH?.dispose?.();
  }
  assert.equal(bothBuilt, 60, 'All 60 main-vs-CR-shadow pairs must render cleanly');

  // Verify synchronized dual-rig playback inside CreatureCompareMode on a stripped CR mount pair
  const mockViewer = {
    wireframe: false,
    showMetricGrid: true,
    showScaleRef: true,
    lightPresetIdx: 0,
    autoSpin: false,
    yaw: 0,
    pitch: 0,
    distance: 4,
    target: new THREE.Vector3(),
    camera: { aspect: 1.6 },
    turntableGroup: new THREE.Group(),
    scaleRefGroup: new THREE.Group(),
    sunLight: { shadow: { camera: { updateProjectionMatrix() {} } } },
    requestRender() {},
    _setStatus() {},
  };

  const mode = new CreatureCompareMode(mockViewer, {
    convertHandleToThreeGroup,
    lightPresets: STUDIO_LIGHT_PRESETS,
  });
  mode.active = true;
  mode.activeBucketId = 'cr0104';
  mode._bucketPairsCache.set('cr0104', crPairs);
  mode.pairs = crPairs;
  mode.filteredPairs = crPairs;

  const mulePair = crPairs.find((p) => p.legacyId === 'c8_rnch_hardy_grey_pack_mule');
  assert.ok(mulePair, 'c8_rnch_hardy_grey_pack_mule must exist in CR-01..04 pairs');
  const mounted = await mode.selectPairById(mulePair.legacyId);
  assert.equal(mounted, true);
  assert.ok(mode.leftRig && mode.rightRig);

  for (const act of COMPARE_ACTIONS) {
    mode.setAction(act.key);
    const res = mode.tick(0.05);
    assert.equal(res.moved, true, `CR-01..04 dual rigs must tick cleanly during ${act.key}`);
  }
  mode.dispose();

  // Verify CLAUDE.md §7 clean UI copy in touched UI modules (zero spaced middot, zero monospace, zero emoji)
  const cmpJs = fs.readFileSync(path.join(REPO_ROOT, 'src/dev/creatureCompareMode.js'), 'utf8');
  const portalJs = fs.readFileSync(path.join(REPO_ROOT, 'src/dev/showcase/showcasePortalApp.js'), 'utf8');
  const SPACED_MIDDOT_RE = /\s\u00b7|\u00b7\s/;
  const EMOJI_RE = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;
  assert.equal(SPACED_MIDDOT_RE.test(cmpJs), false);
  assert.equal(SPACED_MIDDOT_RE.test(portalJs), false);
  assert.equal(EMOJI_RE.test(cmpJs), false);
  assert.equal(EMOJI_RE.test(portalJs), false);
  assert.equal(/\bmonospace\b|font-mono|ui-monospace/i.test(cmpJs), false);
  assert.equal(/\bmonospace\b|font-mono|ui-monospace/i.test(portalJs), false);
});
