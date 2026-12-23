import assert from 'node:assert/strict';
import test from 'node:test';
import { Box3, DirectionalLight, Group, Matrix3, Matrix4, Vector3 } from 'three';
import { buildSegmentMeshes, poseSegments } from '../src/avatar/hero/HeroMesh.js';
import { snapshotHeroMesh } from '../scripts/engineering/lib/hero-studio.mjs';
import { AssetMuseumViewer, filterCatalogItems } from '../src/dev/assetViewerApp.js';
import { StageActionBarController } from '../src/dev/showcase/StageActionBar.js';
import { ASSET_ENTRY, buildVisual } from '../src/content/packs/wardrobe/wave17a_v2/c11_mhg_crimsonmane_lionking_battlecoat.js';

function element() {
  return {
    children: [], dataset: {}, style: {}, classList: { toggle() {}, remove() {} },
    appendChild(child) { this.children.push(child); },
    replaceChildren() { this.children = []; },
    get childElementCount() { return this.children.length; },
    setAttribute() {}, removeAttribute() {}, remove() {},
    click() { this.onclick(); },
  };
}

function gallery(t) {
  const controls = element();
  const previous = globalThis.document;
  globalThis.document = {
    getElementById: id => id === 'preview-controls' ? controls : null,
    createElement: element, querySelectorAll: () => [],
  };
  // No real catalog load or GPU. Exercise the gallery's own boot, filter,
  // selection, native converter, action bar and disposal paths.
  const viewer = Object.assign(Object.create(AssetMuseumViewer.prototype), {
    packManifestEntries: [], allEntries: [], filteredEntries: [], _urlParams: {},
    _entryById: new Map(), _entriesByPackId: new Map(), _selectionToken: 0,
    currentIndex: -1, selectedCraftFilter: 'all', currentLod: 0, lightPresetIdx: 0,
    turntableGroup: new Group(), camera: { aspect: 1.5 }, target: new Vector3(),
    sunLight: new DirectionalLight(), stageActionBar: new StageActionBarController(),
    _renderInspectorPanel(_item, _telemetry, error) { assert.ifError(error); },
    _updateRowTierBadge() {}, _drawView() {}, requestRender() {},
  });
  const select = viewer._selectFilteredIndex.bind(viewer);
  viewer._selectFilteredIndex = index => (viewer.pending = select(index));
  t.after(() => {
    viewer._clearActiveVisual(true);
    if (previous === undefined) delete globalThis.document;
    else globalThis.document = previous;
  });
  return viewer;
}

test('hero wardrobe is discoverable without URLs and respects existing gallery filters', t => {
  const viewer = gallery(t);
  viewer._registerHeroWardrobe();
  const rows = viewer.allEntries;
  assert.deepEqual(filterCatalogItems(rows, { topCategory: 'characters' }).map(x => x.heroOutfit),
    ['lion', 'ranger', 'base']);
  for (const capabilityFilter of ['wearable', 'wardrobe']) {
    assert.deepEqual(filterCatalogItems(rows, { capabilityFilter }).map(x => x.heroOutfit), ['lion', 'ranger']);
  }
  assert.deepEqual(filterCatalogItems(rows, { topCategory: 'buildings' }), []);
  assert.equal(filterCatalogItems(rows, { searchQuery: '游侠' })[0].entry.id, 'hero_wardrobe_ranger');
  const civic = { packId: 'pack_buildings_civic' };
  assert.equal(AssetMuseumViewer.prototype._pickDefaultInitialIndex.call({ filteredEntries: [...rows, civic] }), 3);
  viewer.filteredEntries = [...rows, { packId: 'ordinary' }];
  assert.equal(viewer._pickDefaultInitialIndex(), 3);
});

test('gallery mounts both outfits and the full base, poses the actual meshes and releases the old look', async t => {
  const viewer = gallery(t);
  await viewer._bootCatalogInternal();
  assert.equal(await viewer.pending, true);
  assert.equal(viewer.currentItem.heroOutfit, 'lion');
  const bar = viewer.stageActionBar;
  const command = label => bar.state.extraToggles.find(toggle => toggle.label === label).onToggle();
  const width = () => new Box3().setFromObject(viewer.activeConverted.group, true).getSize(new Vector3()).x;
  for (const id of ['lion', 'ranger']) {
    const handle = viewer.activeBuiltHandle;
    assert.equal(viewer.currentItem.heroOutfit, id);
    assert.equal(handle.heroModel.garments.length, 7);
    const meshes = handle.group.children;
    assert.ok(meshes.some(m => !m.userData.garmentId && !m.isSkinnedMesh));
    for (const garment of handle.heroModel.garments) {
      const draws = meshes.filter(m => m.userData.garmentId === garment.id);
      assert.equal(draws.length, garment.clothPanel ? 2 : 1);
      assert.ok(draws.every(m => m.visible && m.isMesh && !Array.isArray(m.material) && !m.geometry.groups.length));
      assert.ok(draws.reduce((n, m) => n + m.geometry.attributes.position.count, 0) <= 90000);
      if (garment.clothPanel) assert.ok(draws.some(m => m.userData.cloth && !m.isSkinnedMesh));
    }
    assert.ok(handle.heroModel.fitted.report.passed);
    assert.match(viewer._stageStatus.textContent, /可穿戴实装.*7/);
    assert.ok(viewer.activeConverted.stats.totalTriangles > 0);
    assert.ok(handle.heroModel.garments.every(g => viewer._renderStageInspectionHtml().includes(g.name)));
    const rest = width();
    const sleeve = meshes.find(m => m.skeleton?.bones.some(b => b.name === 'upperArm.R'));
    const arm = sleeve.skeleton.bones.find(b => b.name === 'upperArm.R');
    const bodyArm = meshes.find(m => !m.userData.garmentId && m.userData.bone === arm.name);
    const bind = arm.matrix.clone();
    const position = sleeve.geometry.attributes.position;
    bar.selectIndex(1);
    assert.ok(width() > rest + 0.2);
    assert.ok(!arm.matrix.equals(bind));
    assert.ok(arm.matrix.equals(bodyArm.matrix));
    bar.selectIndex(4);
    const stage = viewer.activeConverted.stage;
    assert.equal(stage.active, true);
    stage.advance(0.3);
    assert.ok(!arm.matrix.equals(bind));
    assert.ok(arm.matrix.equals(bodyArm.matrix));
    assert.equal(sleeve.geometry.attributes.position, position);
    assert.equal(position.version, 0);
    viewer._applyPreviewPausedState(true);
    assert.equal(stage.active, false);
    bar.selectIndex(0);
    assert.equal(width(), rest);
    command('背面');
    assert.equal(viewer.yaw, Math.PI);
    command('头肩');
    assert.ok(viewer.target.y > 1.5);
    sleeve.skeleton.computeBoneTexture();
    command(id === 'lion' ? '林地游侠' : '八头身素体');
    assert.equal(await viewer.pending, true);
    assert.equal(handle.disposed, true);
    assert.equal(sleeve.skeleton.boneTexture, null);
    assert.equal(stage.active, false);
  }
  const base = viewer.activeBuiltHandle.heroModel;
  assert.equal(base.garments.length, 0);
  assert.equal(base.fitted.report.retainedBodyCells, base.body.voxels.length);
  assert.match(viewer._stageStatus.textContent, /素体/);
});

test('rigid batches preserve hard edges, tint seams, joint faces and world-space proof normals', () => {
  const voxels = [0, 1, 2, 3].map(x => ({
    x, y: 0, z: 0, garmentId: 'sleeve', bone: x < 3 ? 'upperArm.R' : 'forearm.R',
    color: x < 2 ? 0xff0000 : 0x00ff00,
  }));
  const root = buildSegmentMeshes({ voxels, cage: { voxelSizeMeters: 0.01 } });
  const mesh = root.children[0];
  assert.equal(root.children.length, 1);
  assert.ok(mesh.isSkinnedMesh);
  const { position, normal, skinIndex, skinWeight } = mesh.geometry.attributes;
  // 14 + 6 exposed quads. The two differently tinted neighbours keep
  // distinct corners. Only the four coplanar, same-tint edges are welded.
  assert.equal(mesh.geometry.index.count, 20 * 6);
  assert.equal(position.count, 20 * 4 - 4 * 2);
  root.rotation.y = 0.32;
  root.scale.set(1.2, 0.8, 1);
  const matrices = {
    'upperArm.R': new Matrix4().makeRotationZ(-0.81).toArray(),
    'forearm.R': new Matrix4().makeRotationX(0.44).setPosition(0, 0.05, 0).toArray(),
  };
  poseSegments(root, matrices, {});
  const [proof] = snapshotHeroMesh(root);
  assert.equal(proof.indices, mesh.geometry.index.array);
  for (let i = 0; i < position.count; i++) {
    assert.deepEqual(Array.from(skinWeight.array.subarray(4 * i, 4 * i + 4)), [1, 0, 0, 0]);
    const name = mesh.skeleton.bones[skinIndex.getX(i)].name;
    const world = new Matrix4().fromArray(matrices[name]).premultiply(root.matrixWorld);
    const p = new Vector3().fromBufferAttribute(position, i).applyMatrix4(world);
    const n = new Vector3().fromBufferAttribute(normal, i).applyNormalMatrix(new Matrix3().getNormalMatrix(world));
    assert.ok(p.distanceTo(new Vector3().fromArray(proof.vertices, i * 3)) < 1e-7);
    assert.ok(n.distanceTo(new Vector3().fromArray(proof.directions, i * 3)) < 1e-7);
  }
  mesh.skeleton.dispose();
  mesh.geometry.dispose();
  mesh.material.dispose();
});

test('single body-cage parts mount directly or via a factory, while the old shell stays on exhibit', async t => {
  const viewer = gallery(t);
  const { buildWearablePreview } = await import('../src/avatar/WearablePreview.js');
  const { buildHeroBody } = await import('../src/avatar/hero/HeroBody.js');
  const { buildHeroOutfit } = await import('../src/avatar/hero/HeroOutfits.js');
  const body = buildHeroBody();
  const garment = buildHeroOutfit('lion', body).find(g => g.mountSlot === 'outer_top');
  await viewer._renderEntry({ entry: garment, packId: 'fixture' });
  assert.equal(viewer.activeConverted.wearableGap, false);
  assert.deepEqual(viewer.activeBuiltHandle.heroModel.garments.map(g => g.id), [garment.id]);
  assert.match(viewer._stageStatus.textContent, /可穿戴实装.*1/);
  let releases = 0;
  const factory = {
    id: garment.id, category: 'garment',
    buildVisual({ mode }) {
      assert.equal(mode, 'wearable');
      return { ...garment, dispose() { releases++; } };
    },
  };
  await viewer._renderEntry({ entry: factory, packId: 'fixture' });
  assert.equal(releases, 1);
  assert.equal(viewer.activeBuiltHandle.heroModel.garments.length, 1);
  assert.throws(() => buildWearablePreview({ entry: { ...factory, id: 'different' } }),
    { code: 'WEARABLE_ID_MISMATCH' });
  assert.equal(releases, 2);
  const conflict = structuredClone(garment);
  const part = conflict.wearableParts.find(p => p.bone === 'upperArm.R');
  const { x, y, z } = body.voxels.find(v => v.bone === part.bone);
  part.voxels.push({ ...part.voxels[0], x, y, z });
  await viewer._renderEntry({ entry: conflict, packId: 'fixture' });
  assert.equal(viewer.activeConverted.wearableGap, true);
  assert.ok(viewer.activeConverted.stage.inspection.report.bindBodyConflicts > 0);
  assert.doesNotMatch(viewer._stageStatus.textContent, /可穿戴实装/);
  const legacyBuildVisual = (opts = {}) => {
    const handle = buildVisual({ ...opts, mode: 'showcase' });
    delete handle.wearable;
    return handle;
  };
  await viewer._renderEntry({
    entry: { id: ASSET_ENTRY.id, category: 'garment', garmentMeta: ASSET_ENTRY, buildVisual: legacyBuildVisual },
    packId: 'fixture',
  });
  assert.equal(viewer.activeConverted.wearableGap, true);
  assert.equal(viewer.activeBuiltHandle.heroModel, undefined);
  assert.equal(viewer.activeBuiltHandle.avatar, undefined);
  assert.ok(viewer.activeConverted.stats.totalTriangles > 0);
  assert.match(viewer._stageStatus.textContent, /旧单壳.*待云端分骨升级/);
});
