import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as THREE from 'three';

import {
  SADDLE_MATERIAL_KEYS,
  SADDLE_VOXEL_SIZE_METERS,
  SWAPPABLE_SADDLE_DEFINITIONS,
  SWAPPABLE_SADDLE_IDS,
  buildSwappableSaddleHandle,
  getSwappableSaddleDefinition,
  normalizeSaddleSocket,
} from '../src/content/packs/mounts/swappableSaddles.js';
import {
  BARE_SADDLE_ID,
  DECOUPLED_SADDLE_NODE_NAME,
  attachMountSaddle,
  findMountTorsoBone,
  getAttachedMountSaddle,
  getMountSaddleCatalog,
  getMountSaddleRecord,
  isRideableMount,
  listSwappableSaddles,
  removeMountSaddle,
  resolveMountSaddleSocket,
  resolveRiderSeatWorldPosition,
  swapMountSaddle,
} from '../src/core/asset_runtime/MountSaddleRuntime.js';
import { convertHandleToThreeGroup } from '../src/dev/assetViewerApp.js';
import { buildSteppePaintedMustangStallionVisual } from '../src/content/packs/fauna/steppe_and_canyon_wild_beasts/crt_steppe_painted_mustang_stallion.js';
import { buildAlpineFrostMammothBullVisual } from '../src/content/packs/fauna/alpine_and_glacier_beasts/crt_alpine_frost_mammoth_bull.js';
import { buildCrownedElderStagVisual } from '../src/content/packs/fauna/wilderness_megafauna_expansion/cfam_for_crowned_elder_stag.js';
import { buildFrostgateArmoredSnowBearVisual } from '../src/content/packs/fauna/alpine_and_glacier_beasts/crt_frostgate_armored_snow_bear.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');

test('Canonical mount_saddle_catalog.v1.json covers all 115 audited mounts and 10 mount classes', () => {
  const catalog = getMountSaddleCatalog();
  assert.equal(catalog.schemaVersion, 1);
  assert.equal(catalog.auditedCatalogTotalEntries, 4090);
  assert.equal(catalog.mounts.length, 115);
  assert.equal(catalog.saddles.length, 8);
  assert.equal(
    catalog.summary.bakedSaddleCount + catalog.summary.bareWildCount,
    catalog.mounts.length,
    'baked + bare counts must sum to totalRideableMounts'
  );

  const expectedClasses = new Set([
    'equine',
    'cervid',
    'camelid',
    'bovine_yak',
    'caprine_ram',
    'suid_boar',
    'canine_wolf',
    'ursine_bear',
    'proboscid_mammoth',
    'avian_exotic',
  ]);
  const seenClasses = new Set();
  const seenIds = new Set();
  const saddleIdSet = new Set(SWAPPABLE_SADDLE_IDS);

  for (const m of catalog.mounts) {
    assert.ok(!seenIds.has(m.id), `Duplicate mount id: ${m.id}`);
    seenIds.add(m.id);
    assert.ok(expectedClasses.has(m.mountClass), `Unexpected mountClass ${m.mountClass} on ${m.id}`);
    seenClasses.add(m.mountClass);
    assert.equal(typeof m.hasBakedSaddle, 'boolean');
    assert.ok(m.displayNameZh.length > 0, `Missing displayNameZh on ${m.id}`);
    assert.ok(m.sourceFile.length > 0, `Missing sourceFile on ${m.id}`);
    assert.ok(m.voxelSizeM > 0 && m.voxelSizeM < 0.2, `Invalid voxelSizeM on ${m.id}`);

    const sock = m.mountSaddleSocket;
    assert.ok(sock, `Missing mountSaddleSocket on ${m.id}`);
    assert.equal(sock.anchorLocal.length, 3);
    assert.ok(sock.anchorLocal.every(Number.isFinite), `Non-finite anchorLocal on ${m.id}`);
    assert.ok(sock.torsoBackY > 0.25 && sock.torsoBackY < 4.5, `Out-of-range torsoBackY on ${m.id}: ${sock.torsoBackY}`);
    assert.ok(sock.backLengthM > 0.2 && sock.backLengthM < 3.0, `Out-of-range backLengthM on ${m.id}`);
    assert.ok(sock.torsoWidthM > 0.18 && sock.torsoWidthM < 2.6, `Out-of-range torsoWidthM on ${m.id}`);
    assert.ok(sock.girthHeightM > 0.18 && sock.girthHeightM < 2.6, `Out-of-range girthHeightM on ${m.id}`);
    assert.ok(['none', 'single', 'double'].includes(sock.humpType), `Invalid humpType on ${m.id}`);
    assert.ok(saddleIdSet.has(sock.defaultSaddleId), `Invalid defaultSaddleId ${sock.defaultSaddleId} on ${m.id}`);
    assert.equal(sock.riderSeatOffset.length, 3);
  }
  assert.equal(seenClasses.size, expectedClasses.size, 'All 10 canonical mount classes must be represented');
});

test('swappableSaddles.js obeys zero-Three.js, zero-matte_voxel, 0.025m craft, and hump conformance', () => {
  const srcPath = path.join(REPO_ROOT, 'src/content/packs/mounts/swappableSaddles.js');
  const srcText = fs.readFileSync(srcPath, 'utf8');
  assert.doesNotMatch(srcText, /from\s+['"]three['"]/, 'swappableSaddles.js must have ZERO three imports');
  assert.equal(SADDLE_VOXEL_SIZE_METERS, 0.025);
  assert.equal(SWAPPABLE_SADDLE_DEFINITIONS.length, 8);
  assert.equal(listSwappableSaddles().length, 8);

  const allowedMats = new Set(SADDLE_MATERIAL_KEYS);
  const testSockets = [
    { label: 'equine', torsoWidthM: 0.45, girthHeightM: 0.48, backLengthM: 0.80, torsoBackY: 1.23, humpType: 'none', humpClearance: 0 },
    { label: 'camel_single', torsoWidthM: 0.72, girthHeightM: 0.90, backLengthM: 0.78, torsoBackY: 1.83, humpType: 'single', humpClearance: 0.18 },
    { label: 'camel_double', torsoWidthM: 0.72, girthHeightM: 0.90, backLengthM: 0.78, torsoBackY: 1.68, humpType: 'double', humpClearance: 0.15 },
    { label: 'mammoth', torsoWidthM: 1.30, girthHeightM: 1.65, backLengthM: 1.45, torsoBackY: 2.28, humpType: 'none', humpClearance: 0 },
  ];

  for (const saddleId of SWAPPABLE_SADDLE_IDS) {
    assert.ok(getSwappableSaddleDefinition(saddleId), `Missing definition for ${saddleId}`);
    for (const sock of testSockets) {
      const handle = buildSwappableSaddleHandle(saddleId, sock, { lodLevel: 0 });
      assert.equal(handle.saddleId, saddleId);
      assert.ok(handle.buffers.length >= 2, `${saddleId} (${sock.label}) should emit multi-material buffers`);
      assert.ok(handle.stats.vertexCount > 500, `${saddleId} (${sock.label}) vertex count too low`);
      assert.equal(handle.stats.hasBakedAO, true);
      assert.ok(handle.bounds.min.y < -0.15, `${saddleId} (${sock.label}) skirts/girth must drape below y=0`);
      assert.ok(handle.bounds.max.y > 0.08, `${saddleId} (${sock.label}) pommel/cantle must rise above y=0`);
      for (const buf of handle.buffers) {
        assert.notEqual(buf.materialKey, 'matte_voxel', `${saddleId} must NEVER emit matte_voxel`);
        assert.ok(allowedMats.has(buf.materialKey), `Unexpected saddle material key: ${buf.materialKey}`);
      }
      // Verify parametric width adapts to barrel width (mammoth must be substantially wider than equine)
      if (sock.label === 'mammoth') {
        assert.ok((handle.bounds.max.x - handle.bounds.min.x) > 1.25, `${saddleId} must expand for mammoth width`);
      }
      handle.dispose();
      assert.equal(handle.isDisposed(), true);
    }
  }

  assert.throws(() => buildSwappableSaddleHandle('nonexistent_saddle_id'), RangeError);
  const norm = normalizeSaddleSocket({ torsoWidthM: 99, humpType: 'invalid' });
  assert.equal(norm.humpType, 'none');
  assert.ok(norm.torsoWidthM <= 1.85);
});

test('MountSaddleRuntime parents saddles to animated torso bone and moves in lockstep during gait', () => {
  const realMounts = [
    { id: 'crt_steppe_painted_mustang_stallion', build: buildSteppePaintedMustangStallionVisual },
    { id: 'cfam_for_crowned_elder_stag', build: buildCrownedElderStagVisual },
    { id: 'crt_frostgate_armored_snow_bear', build: buildFrostgateArmoredSnowBearVisual },
    { id: 'crt_alpine_frost_mammoth_bull', build: buildAlpineFrostMammothBullVisual },
  ];

  for (const m of realMounts) {
    assert.equal(isRideableMount(m.id), true, `${m.id} must be recognized as rideable`);
    const rec = getMountSaddleRecord(m.id);
    assert.equal(rec.hasBakedSaddle, false, `${m.id} should be a bare wild base mount`);

    const handle = m.build({ lodLevel: 0 });
    const converted = convertHandleToThreeGroup(handle, false, 0);
    const mountRoot = converted.group;

    const torsoBone = findMountTorsoBone(mountRoot, rec.mountSaddleSocket.torsoBoneName);
    assert.ok(torsoBone && torsoBone !== mountRoot, `${m.id} must resolve animated torso bone, not static root`);

    // Attach Knight saddle
    const r1 = attachMountSaddle(mountRoot, 'saddle_morningstar_knight', null, { mountId: m.id });
    assert.equal(r1.ok, true);
    assert.equal(r1.attachedToAnimatedTorsoBone, true);
    assert.equal(r1.saddleGroup.parent, torsoBone, 'Saddle must be parented directly onto animated torso bone');
    assert.equal(r1.saddleGroup.name, DECOUPLED_SADDLE_NODE_NAME);

    // Measure rider seat position at idle t=0 vs active running gait
    handle.animate(0, { action: 'run' });
    converted.syncPose();
    const seatAt0 = resolveRiderSeatWorldPosition(mountRoot, new THREE.Vector3());
    assert.ok(seatAt0 && seatAt0.y > rec.mountSaddleSocket.torsoBackY * 0.85, 'Rider seat must sit above mount back');

    // Simulate torso pitch/heave during gallop and verify saddle stays rigidly locked to torso bone
    const savedLocal = r1.saddleGroup.position.clone();
    torsoBone.position.y += 0.14;
    torsoBone.rotation.x += 0.18;
    const seatAfterMove = resolveRiderSeatWorldPosition(mountRoot, new THREE.Vector3());
    assert.ok(seatAfterMove.distanceTo(seatAt0) > 0.05, 'Saddle must move in world space when torso bone animates');
    assert.deepEqual(
      [r1.saddleGroup.position.x, r1.saddleGroup.position.y, r1.saddleGroup.position.z],
      [savedLocal.x, savedLocal.y, savedLocal.z],
      'Saddle local anchor on torso bone must stay rigidly locked (zero sliding)'
    );

    // Swap through all 8 saddles sequentially -> always exactly 1 decoupled saddle child
    for (const sid of SWAPPABLE_SADDLE_IDS) {
      const swapped = swapMountSaddle(mountRoot, sid, null, { mountId: m.id });
      assert.equal(swapped.ok, true);
      assert.equal(swapped.saddleId, sid);
      let saddleNodeCount = 0;
      mountRoot.traverse((obj) => {
        if (obj.name === DECOUPLED_SADDLE_NODE_NAME) saddleNodeCount += 1;
      });
      assert.equal(saddleNodeCount, 1, `Expected strictly 1 saddle node after swapping to ${sid}`);
    }

    // Strip back to bare wild form via 'none' and removeMountSaddle
    const stripped = swapMountSaddle(mountRoot, BARE_SADDLE_ID, null, { mountId: m.id });
    assert.equal(stripped.ok, true);
    assert.equal(stripped.saddleId, null);
    assert.equal(getAttachedMountSaddle(mountRoot), null);
    const noopRemove = removeMountSaddle(mountRoot);
    assert.equal(noopRemove.ok, true);
    assert.equal(noopRemove.removed, false);

    converted.dispose();
    handle.dispose?.();
  }
});

test('Showcase HTML/CSS/JS expose clean Saddle Swap UI with zero mono font additions', () => {
  const html = fs.readFileSync(path.join(REPO_ROOT, 'asset-viewer.html'), 'utf8');
  const css = fs.readFileSync(path.join(REPO_ROOT, 'src/dev/assetViewer.css'), 'utf8');
  const appJs = fs.readFileSync(path.join(REPO_ROOT, 'src/dev/assetViewerApp.js'), 'utf8');

  assert.match(html, /id="mount-saddle-bar"/, 'asset-viewer.html must include #mount-saddle-bar');
  assert.match(html, /id="mount-saddle-select"/, 'asset-viewer.html must include #mount-saddle-select');
  assert.match(html, /坐垫切换/, 'asset-viewer.html must label saddle bar cleanly as 坐垫切换');
  assert.match(css, /\.lg-saddle-bar/, 'assetViewer.css must style .lg-saddle-bar');
  assert.doesNotMatch(css, /monospace|ui-monospace/i, 'assetViewer.css must strictly obey CLAUDE.md §7 (zero mono font)');
  assert.match(appJs, /无坐垫 \(原始野生\)/, 'assetViewerApp.js must offer 无坐垫 (原始野生) option');
  assert.match(appJs, /_configureMountSaddleSwitcher/, 'assetViewerApp.js must wire _configureMountSaddleSwitcher');

  const sock = resolveMountSaddleSocket('mnt_des_caravan_dromedary_camel');
  assert.equal(sock.humpType, 'single');
  assert.equal(sock.defaultSaddleId, 'saddle_caravan_pack');
});
