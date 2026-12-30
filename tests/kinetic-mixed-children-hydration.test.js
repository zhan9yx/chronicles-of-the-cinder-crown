import test from 'node:test';
import assert from 'node:assert/strict';
import { Group, Box3, Vector3, Scene } from 'three';
import { createRuntimePackLoader } from '../src/core/asset_runtime/RuntimePackLoader.js';
import { PackLoader } from '../src/content/packs/PackLoader.js';
import { convertHandleToThreeGroup } from '../src/dev/assetViewerApp.js';
import { materializePackVisualToThreeGroup } from '../src/systems/InteriorFurnishingAndFurnitureInteraction.js';
import { KineticAndWaterDriver } from '../src/core/asset_runtime/KineticAndWaterDriver.js';
import { MaterialChannels } from '../src/core/asset_runtime/MaterialChannels.js';
import { ResourceScope } from '../src/core/ResourceScope.js';
import { PackWorldHydrator } from '../src/world/PackWorldHydrator.js';
import {
  entryId as la04Id,
  build as buildLa04,
  kineticParts as la04KineticParts,
  frontageSpec as la04FrontageSpec,
} from '../src/content/packs/buildings_civic/la04_griffin_basin_fountain_plaza_pavilion.js';
import {
  build as buildLa01Smithy,
} from '../src/content/packs/settlement_layouts/world_event_and_estate_blueprints/la01_waterwheel_smithy_branch.js';

const SHEET_NAMES = new Set(['cloth_wind', 'glass_window']);

function rawPosArray(src) {
  const pos =
    src?.positions ??
    src?.attributes?.position ??
    src?.geometry?.attributes?.position ??
    src?.geometryData?.positions;
  return pos?.array ?? pos ?? null;
}

function countExpectedSolidMeshes(node) {
  if (!node || typeof node !== 'object') return 0;
  let count = 0;
  const seen = new Set();
  const hasBuffers = Array.isArray(node.buffers) && node.buffers.length > 0;
  if (hasBuffers) {
    for (const buf of node.buffers) {
      const ref = rawPosArray(buf);
      if (ref && ref.length >= 9) {
        seen.add(ref);
        count += 1;
      }
    }
  }
  if (Array.isArray(node.children)) {
    for (const child of node.children) {
      if (!child) continue;
      const chHasBuffers = Array.isArray(child.buffers) && child.buffers.length > 0;
      const chHasChildren = Array.isArray(child.children) && child.children.length > 0;
      const chGeo = child.geometry || child.geometryData;
      const chRef = rawPosArray(chGeo);
      const isMirror = Boolean(hasBuffers && chRef && seen.has(chRef));
      if (isMirror && !chHasBuffers && !chHasChildren) continue;
      if (chHasBuffers || chHasChildren) {
        count += countExpectedSolidMeshes(child);
      } else if (chGeo && !isMirror && chRef && chRef.length >= 9) {
        count += 1;
      }
    }
  }
  return count;
}

function countSolidMeshesAndVertices(root, excludeSet = new Set()) {
  let meshes = 0;
  let vertices = 0;
  root.traverse((obj) => {
    if (!obj.isMesh || obj.isInstancedMesh) return;
    if (SHEET_NAMES.has(obj.name) || obj.userData?.role || excludeSet.has(obj)) return;
    const pos = obj.geometry?.getAttribute?.('position');
    meshes += 1;
    vertices += pos ? pos.count : 0;
  });
  return { meshes, vertices };
}

function countKineticRoots(root, targetName) {
  let count = 0;
  const walk = (obj, insideMatch) => {
    const isMatch = obj !== root && obj.name === targetName;
    if (isMatch && !insideMatch) count += 1;
    const nextInside = insideMatch || isMatch;
    for (const child of obj.children ?? []) {
      walk(child, nextInside);
    }
  };
  walk(root, false);
  return count;
}

function vecToArray(v) {
  if (Array.isArray(v)) return [Number(v[0]) || 0, Number(v[1]) || 0, Number(v[2]) || 0];
  return [Number(v?.x) || 0, Number(v?.y) || 0, Number(v?.z) || 0];
}

function collectNodePositions(node, out = new Map()) {
  if (!node || typeof node !== 'object') return out;
  for (const child of node.children ?? []) {
    if (!child) continue;
    if (child.name && child.position && (child.isBone || child.isGroup || child.type === 'Group')) {
      out.set(child.name, vecToArray(child.position));
    }
    collectNodePositions(child, out);
  }
  return out;
}

function assertCloseVec3(actual, expected, tol = 1e-4, label = 'vec3') {
  for (let i = 0; i < 3; i += 1) {
    assert.ok(
      Math.abs(actual[i] - expected[i]) <= tol,
      `${label}[${i}]: expected ${expected[i]}, got ${actual[i]}`
    );
  }
}

test('all 23 kinetic entries in pack_c8 hydrate identically via materializePackVisualToThreeGroup and convertHandleToThreeGroup with zero double-renders and clean dispose', async () => {
  const loader = createRuntimePackLoader(PackLoader);
  const c8 = await loader.loadPack('pack_c8_interior_shops_and_guild_rooms');
  assert.ok(c8?.entries?.length > 0, 'pack_c8 should load entries');

  const kineticEntries = [];
  for (const entry of c8.entries) {
    const probe = entry.buildVisual?.({ lodLevel: 0 });
    const kp = probe?.kineticParts ?? entry.kineticParts ?? [];
    if (Array.isArray(kp) && kp.length > 0) {
      kineticEntries.push(entry);
    }
    probe?.dispose?.();
  }

  assert.equal(kineticEntries.length, 23, 'expected all 23 kinetic entries in pack_c8');

  const channels = new MaterialChannels();
  const driver = new KineticAndWaterDriver(channels);
  try {
    for (const entry of kineticEntries) {
      const vis = entry.buildVisual({ lodLevel: 0 });
      const kp = vis.kineticParts ?? entry.kineticParts ?? [];
      const expectedMeshes = countExpectedSolidMeshes(vis.object3D);
      const declaredPositions = collectNodePositions(vis.object3D);

      // 1. Reference path: convertHandleToThreeGroup
      const viewer = convertHandleToThreeGroup(vis, false, 0, entry);
      const viewerWaterSet = new Set(viewer.binding?.water?.meshes ?? []);
      const viewerStats = countSolidMeshesAndVertices(viewer.group, viewerWaterSet);
      assert.equal(
        viewerStats.meshes,
        expectedMeshes,
        `${entry.id}: viewer solid mesh count mismatch`
      );
      for (const part of kp) {
        assert.equal(
          countKineticRoots(viewer.group, part.node),
          1,
          `${entry.id}: viewer expected exactly 1 kinetic root named ${part.node}`
        );
        assert.ok(
          viewer.binding?.nodes?.has(part.node),
          `${entry.id}: viewer missing kinetic binding ${part.node}`
        );
      }
      viewer.dispose();
      vis.dispose();
      if ('disposed' in vis) {
        assert.equal(vis.disposed, true, `${entry.id}: visual handle should dispose`);
      }

      // 2. Interior furnishing path: materializePackVisualToThreeGroup + KineticAndWaterDriver.bind
      const scope = new ResourceScope(`c8_${entry.id}`);
      const hostScene = new Group();
      let bound = null;
      const rootGroup = materializePackVisualToThreeGroup(entry, scope, {
        featureDriver: driver,
        onBinding: (b) => {
          bound = b;
        },
      });
      hostScene.add(rootGroup);

      assert.ok(bound, `${entry.id}: materializePackVisualToThreeGroup should bind kinetic driver`);
      const furnWaterSet = new Set(bound.water?.meshes ?? []);
      const furnStats = countSolidMeshesAndVertices(rootGroup, furnWaterSet);
      assert.equal(
        furnStats.meshes,
        expectedMeshes,
        `${entry.id}: furnishing solid mesh count mismatch (possible double-render or dropped child)`
      );
      assert.equal(
        furnStats.vertices,
        viewerStats.vertices,
        `${entry.id}: furnishing vertex count must match convertHandleToThreeGroup`
      );

      for (const part of kp) {
        assert.equal(
          countKineticRoots(rootGroup, part.node),
          1,
          `${entry.id}: furnishing expected exactly 1 kinetic root named ${part.node}`
        );
        assert.ok(
          bound.nodes?.has(part.node),
          `${entry.id}: furnishing missing kinetic binding ${part.node}`
        );
        if (declaredPositions.has(part.node)) {
          const mounted = rootGroup.getObjectByName(part.node);
          assertCloseVec3(
            mounted.position.toArray(),
            declaredPositions.get(part.node),
            1e-4,
            `${entry.id}.${part.node}.position`
          );
        }
      }

      driver.update(1.25, 12, { x: 0, y: 0, z: 0 });
      scope.dispose();
      assert.equal(rootGroup.children.length, 0, `${entry.id}: dispose must leave zero leaked children`);
      assert.equal(hostScene.children.length, 0, `${entry.id}: dispose must detach rootGroup`);
      assert.equal(driver.bindings.size, 0, `${entry.id}: dispose must release kinetic binding`);
    }
  } finally {
    driver.dispose();
    channels.dispose();
  }
});

test('c5_civ_griffin_basin_fountain_plaza_pavilion mounts both kinetic parts via PackWorldHydrator with exact pivots and zero double-renders', async () => {
  const la04Entry = {
    id: la04Id,
    category: 'building',
    kineticParts: la04KineticParts,
    frontageSpec: la04FrontageSpec,
    buildVisual: (ctx) => buildLa04(la04Id, ctx),
  };

  const hydrator = new PackWorldHydrator({
    scene: new Scene(),
    packLoader: {
      loadPack: async () => ({ entries: [la04Entry] }),
    },
  });
  try {
    await hydrator.preloadPacks(['pack_civic_test']);
    const instance = hydrator._instantiatePackAssetSync('pack_civic_test', la04Id, { lodLevel: 0 });
    assert.ok(instance, 'PackWorldHydrator should materialize la04 instance');

    const binding = hydrator.assetRuntime.bindFeatures(instance);
    assert.ok(binding, 'PackAssetRuntime.bindFeatures should bind la04 kinetic parts');

    const waterSet = new Set(binding.water?.meshes ?? []);
    const stats = countSolidMeshesAndVertices(instance, waterSet);
    // 6 static main buffers + 2 valve wheel buffers + 2 weathervane buffers = 10 unique meshes
    assert.equal(stats.meshes, 10, 'la04 should mount exactly 10 solid meshes with zero mirror duplicates');

    const rawHandle = buildLa04(la04Id, { lodLevel: 0 });
    const viewer = convertHandleToThreeGroup(rawHandle, false, 0, la04Entry);
    const viewerWaterSet = new Set(viewer.binding?.water?.meshes ?? []);
    const viewerStats = countSolidMeshesAndVertices(viewer.group, viewerWaterSet);
    assert.equal(stats.meshes, viewerStats.meshes, 'la04 hydrator mesh count must match viewer');
    assert.equal(stats.vertices, viewerStats.vertices, 'la04 hydrator vertex count must match viewer');
    viewer.dispose();
    rawHandle.dispose();

    const fixtureByKind = new Map(
      la04FrontageSpec.fixtureSockets.map((s) => [s.kind, s.at])
    );
    const expectedFixtures = {
      griffin_fountain_valve_wheel: fixtureByKind.get('valve_control'),
      griffin_pavilion_weathervane: fixtureByKind.get('finial_vane'),
    };

    const centersBefore = new Map();
    for (const part of la04KineticParts) {
      assert.equal(
        countKineticRoots(instance, part.node),
        1,
        `la04 hydrator expected exactly 1 kinetic root named ${part.node}`
      );
      assert.ok(
        binding.nodes.has(part.node),
        `la04 kinetic binding missing ${part.node}`
      );
      const mounted = instance.getObjectByName(part.node);
      assertCloseVec3(
        mounted.userData?.pivot,
        part.pivot,
        1e-5,
        `${part.node}.userData.pivot`
      );
      assertCloseVec3(
        part.pivot,
        expectedFixtures[part.node],
        1e-5,
        `${part.node}.fixtureSocket`
      );
      instance.updateMatrixWorld(true);
      const box = new Box3().setFromObject(mounted);
      const center = box.getCenter(new Vector3()).toArray();
      assertCloseVec3(center, part.pivot, 1e-4, `${part.node}.bboxCenter`);
      centersBefore.set(part.node, mounted.quaternion.clone());
    }

    hydrator.assetRuntime.driver.update(1.5, 12, { x: 0, y: 0, z: 0 });
    for (const part of la04KineticParts) {
      const mounted = instance.getObjectByName(part.node);
      const prev = centersBefore.get(part.node);
      assert.ok(
        mounted.quaternion.angleTo(prev) > 0.05,
        `${part.node} should rotate during driver.update`
      );
    }

    binding.dispose();
    assert.equal(hydrator.assetRuntime.driver.bindings.size, 0, 'la04 binding should release cleanly');
  } finally {
    hydrator.dispose();
  }
});

test('la01_waterwheel_smithy_branch deduplicates mirror buffers and mounts smithy_waterwheel once across all three loaders', async () => {
  const id = 'c9_blp_waterwheel_smithy_branch';
  const entry = {
    id,
    category: 'building',
    buildVisual: (ctx) => buildLa01Smithy(id, ctx),
  };

  const probe = entry.buildVisual({ lodLevel: 0 });
  const expectedMeshes = countExpectedSolidMeshes(probe.object3D);
  const viewer = convertHandleToThreeGroup(probe, false, 0, entry);
  const viewerStats = countSolidMeshesAndVertices(viewer.group, new Set(viewer.binding?.water?.meshes ?? []));
  assert.equal(viewerStats.meshes, expectedMeshes);
  assert.equal(countKineticRoots(viewer.group, 'smithy_waterwheel'), 1);
  viewer.dispose();
  probe.dispose();

  const channels = new MaterialChannels();
  const driver = new KineticAndWaterDriver(channels);
  const scope = new ResourceScope('la01_smithy');
  const hydrator = new PackWorldHydrator({
    scene: new Scene(),
    packLoader: { loadPack: async () => ({ entries: [entry] }) },
  });
  try {
    let furnBinding = null;
    const furnGroup = materializePackVisualToThreeGroup(entry, scope, {
      featureDriver: driver,
      onBinding: (b) => {
        furnBinding = b;
      },
    });
    const furnStats = countSolidMeshesAndVertices(furnGroup, new Set(furnBinding?.water?.meshes ?? []));
    assert.equal(furnStats.meshes, expectedMeshes);
    assert.equal(furnStats.vertices, viewerStats.vertices);
    assert.equal(countKineticRoots(furnGroup, 'smithy_waterwheel'), 1);
    assert.ok(furnBinding?.nodes?.has('smithy_waterwheel'));

    await hydrator.preloadPacks(['pack_la01_test']);
    const hydrated = hydrator._instantiatePackAssetSync('pack_la01_test', id, { lodLevel: 0 });
    const hydBinding = hydrator.assetRuntime.bindFeatures(hydrated);
    const hydStats = countSolidMeshesAndVertices(hydrated, new Set(hydBinding?.water?.meshes ?? []));
    assert.equal(hydStats.meshes, expectedMeshes);
    assert.equal(hydStats.vertices, viewerStats.vertices);
    assert.equal(countKineticRoots(hydrated, 'smithy_waterwheel'), 1);
    assert.ok(hydBinding?.nodes?.has('smithy_waterwheel'));

    hydBinding.dispose();
    scope.dispose();
    assert.equal(furnGroup.children.length, 0);
    assert.equal(driver.bindings.size, 0);
  } finally {
    hydrator.dispose();
    driver.dispose();
    channels.dispose();
  }
});
