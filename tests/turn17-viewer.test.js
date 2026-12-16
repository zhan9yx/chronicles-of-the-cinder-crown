import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import weather from '../src/content/packs/weather_curtains/index.js';
import recipes from '../src/content/packs/weather_curtains/water_cascade_weather_recipes/index.js';
import { buildIronplateSpicySalamanderLoin } from '../src/content/packs/culinary_tableware/mastercraftPart1.js';
import { buildMinerLanternBrassHelm } from '../src/content/packs/cultures/commonwealth_copperanvil/mastercraftPart1.js';
import { buildWearablePreview } from '../src/avatar/WearablePreview.js';
import { AssetMuseumViewer } from '../src/dev/assetViewerApp.js';
import { buildWeatherPreview } from '../src/dev/showcase/WeatherPreview.js';
import { attachThermalPreview } from '../src/dev/showcase/ThermalPreview.js';
import { StageActionBarState } from '../src/dev/showcase/StageActionBar.js';

const storm = weather.entries.find(e => e.id === 'c1_weather_thunder_tempest_deluge');
const hot = 'c2_dish_ironplate_spicy_salamander_loin';
const cold = 'c2_dish_goblet_chilled_slime_berry_parfait';
const helm = 'c3_ca_garment_miner_lantern_brass_helm';
const helmPack = 'pack_c3_culture_commonwealth_copperanvil';

function viewerFor(t) {
  const node = () => ({
    children: [], style: {}, dataset: {}, classList: { toggle() {} },
    setAttribute() {}, removeAttribute() {}, remove() {}, click() { this.onclick(); },
    replaceChildren() { this.children = []; },
    appendChild(child) { this.children.push(child); },
    get childElementCount() { return this.children.length; },
  });
  const controls = node();
  const doc = globalThis.document;
  globalThis.document = {
    getElementById: id => id === 'preview-controls' ? controls : null, createElement: node,
  };
  const viewer = Object.assign(Object.create(AssetMuseumViewer.prototype), {
    _selectionToken: 0, currentLod: 0, lightPresetIdx: 0, autoSpin: false,
    turntableGroup: new THREE.Group(), target: new THREE.Vector3(),
    camera: new THREE.PerspectiveCamera(), sunLight: new THREE.DirectionalLight(), renderer: { render() {} },
    stageActionBar: new StageActionBarState(), _updateRowTierBadge() {}, _updateV2CoveragePill() {},
    _renderInspectorPanel(item, telemetry, error) { this.error = error; },
  });
  t.after(() => {
    viewer._clearActiveVisual();
    if (doc === undefined) delete globalThis.document;
    else globalThis.document = doc;
  });
  return viewer;
}

test('weather gallery uses the selected engine recipe, never the static marker, and drops stale imports', async t => {
  const viewer = viewerFor(t);
  const item = { packId: weather.packId, entry: { ...storm, buildVisual() { throw Error('static marker'); } } };
  const first = viewer._renderEntry(item);
  const second = viewer._renderEntry(item);
  assert.equal(await first, false);
  assert.equal(await second, true);
  assert.equal(viewer.error, null);
  assert.equal(viewer.turntableGroup.children.length, 1);
  assert.equal(viewer.activeTelemetry.engineEffect, '雨幕与冰雹');
  assert.equal(viewer.activeTelemetry.voxelSizeMeters, null);
  assert.equal(viewer.activeTelemetry.dimensions.heightM, 5);
  const clouds = viewer.activeBuiltHandle.group.children;
  const fields = clouds.map(c => c.getObjectByName('GPUWeatherParticleField')).filter(Boolean);
  const sky = clouds.find(c => c.material?.uniforms?.uCloudCover);
  assert.equal(sky.material.uniforms.uCloudCover.value, 0.94);
  assert.equal(fields.length, 2);
  assert.ok(fields.every(f => f.isInstancedMesh && f.visible));
  assert.deepEqual(fields.map(f => f.material.uniforms.uWeatherModeCode.value), [1, 2]);
  assert.ok(viewer.activeTelemetry.vertices >= fields.reduce((n, f) => n + f.count * 4, 0));
  assert.equal(viewer._hasContinuousAnimation(), true);
  viewer.stageActionBar.selectIndex(1);
  viewer.activeConverted.stage.advance(1);
  assert.equal(sky.material.uniforms.uTime.value, 0.25);
  assert.ok(fields.every(f => f.material.uniforms.uTime.value === 0.25));
  viewer._applyPreviewPausedState(true, { fromExternalBar: true });
  viewer._tick();
  assert.equal(viewer._hasContinuousAnimation(), false);
  assert.ok(fields.every(f => f.material.uniforms.uTime.value === 0.25));
  let released = 0;
  fields.forEach(f => f.addEventListener('dispose', () => released++));
  viewer._clearActiveVisual();
  assert.equal(released, 2);
});

test('all 16 C1 and 24 C7 profiles drive native shaders, including moving water and cascade spray', async () => {
  assert.equal(weather.entries.length, 16);
  assert.equal(recipes.entries.length, 24);
  for (const entry of [...weather.entries, ...recipes.entries]) {
    const { handle } = await buildWeatherPreview(entry, { isMobile: true });
    const root = handle.group.children[0];
    const mesh = root.getObjectByName('GPUWeatherParticleField') ?? root.ribbonMesh ?? root;
    if (entry.recipeFamily === 'water_flow') {
      assert.ok(mesh.geometry.attributes.aWaterDepth.array.every(Number.isFinite));
      assert.equal(mesh.material.userData.c7RecipeId, entry.id);
    } else if (entry.recipeFamily === 'cascade_mist') {
      assert.equal(root.userData.c7RecipeId, entry.id);
    } else {
      assert.ok(mesh.count > 0 && mesh.count <= 160);
      if (!entry.recipeFamily) {
        const p = entry.createInstance().particleCurtainSpec;
        assert.equal(mesh.material.uniforms.uParticleColorA.value.getHex(), p.primaryHex);
      }
    }
    handle.stage.advance(0.125);
    assert.equal(mesh.material.uniforms.uTime.value, 0.125, entry.id);
    handle.stage.reset();
    assert.equal(mesh.material.uniforms.uTime.value, 0);
    let released = 0;
    mesh.geometry.addEventListener('dispose', () => released++);
    handle.dispose();
    handle.dispose();
    assert.equal(released, 1, entry.id);
  }
  await assert.rejects(buildWeatherPreview({ id: storm.id }), /气象/);
});

test('iron plate gallery measures food before adding steam, stops on pause/threshold/expiry and restarts explicitly', async t => {
  const viewer = viewerFor(t);
  await viewer._renderEntry({
    packId: 'pack_c2_culinary_tableware_feasts',
    entry: { id: hot, category: 'dish_tableware', buildVisual: ctx => buildIronplateSpicySalamanderLoin(hot, ctx) },
  });
  assert.equal(viewer.error, null);
  const { stage, group } = viewer.activeConverted;
  const plume = group.getObjectByName('meal_steam');
  assert.equal(plume.visible, true);
  assert.ok(plume.position.y < viewer.activeTelemetry.dimensions.heightM);
  const menu = viewer.stageActionBar;
  const command = label => menu.extraToggles.find(c => c.label === label).onToggle();
  command('最后十秒');
  stage.advance(2);
  assert.equal(stage.state.remainingSec, 8);
  viewer._applyPreviewPausedState(true, { fromExternalBar: true });
  stage.advance(1);
  assert.equal(stage.state.remainingSec, 8);
  viewer._applyPreviewPausedState(false, { fromExternalBar: true });
  menu.selectIndex(1);
  assert.equal(plume.visible, false);
  assert.equal(viewer._hasContinuousAnimation(), false);
  menu.selectIndex(0);
  assert.equal(stage.active, true);
  stage.advance(10);
  assert.equal(viewer._hasContinuousAnimation(), false);
  assert.equal(plume.visible, false);
  command('重新上菜');
  assert.equal(stage.active, true);
  command('到期');
  assert.equal(stage.active, false);
  viewer._clearActiveVisual();
  assert.equal(plume.parent, null);
});

test('chilled preview counts inactive foreground time without a timer and excludes suspended time', () => {
  const group = new THREE.Group();
  const item = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.2, 0.12), new THREE.MeshBasicMaterial());
  group.add(item);
  const converted = { group, dispose() { item.geometry.dispose(); item.material.dispose(); } };
  let time = 0;
  attachThermalPreview(converted, cold, () => time);
  const { stage } = converted;
  stage.reset();
  assert.equal(stage.state.effect, 'mist');
  const start = stage.state.remainingSec;
  stage.choices[1][1]();
  assert.equal(stage.active, false);
  time = 15000;
  stage.setSuspended(true);
  time += 20000;
  stage.setSuspended(false);
  time += 5000;
  stage.choices[0][1]();
  assert.equal(stage.state.remainingSec, start - 20);
  assert.equal(stage.state.effect, 'mist');
  converted.dispose();
  assert.equal(group.getObjectByName('meal_cold_mist'), undefined);
});

test('both miner helmet levels retain the lamp, lose the pedestal and move with the head', () => {
  const entry = {
    id: helm, garmentMeta: { slot: 'headwear_hat', requiredBones: ['head', 'neck'], shellLayer: 3 },
    buildVisual: ctx => buildMinerLanternBrassHelm(helm, ctx),
  };
  let nearCount;
  for (const lodLevel of [0, 1]) {
    let original;
    const { handle } = buildWearablePreview({ entry, packId: helmPack }, {
      lodLevel, inspectGrid(g) { original = g; },
    });
    assert.equal(original.isSolid(29, 40, 28), 1);
    const { avatar, mounts } = handle;
    const parts = mounts.equipped.get('headwear_hat').nodes;
    assert.deepEqual(parts.map(p => p.mesh.material.name).sort(), ['emissive_rune', 'metallic_forged']);
    const count = parts[0].mesh.geometry.attributes.position.count;
    if (!lodLevel) nearCount = count;
    else assert.ok(count < nearCount);
    const head = avatar.bones.head.getObjectByName('headMesh').geometry;
    head.computeBoundingBox();
    const headBox = head.boundingBox.clone().translate(avatar.sockets['head.crown'].position.clone().negate());
    const face = new THREE.Triangle();
    for (const { mesh } of parts) {
      assert.equal(mesh.parent, avatar.sockets['head.crown']);
      assert.equal(mesh.parent.parent, avatar.bones.head);
      assert.equal(mesh.userData.itemId, helm);
      mesh.geometry.computeBoundingBox();
      assert.ok(mesh.geometry.boundingBox.min.y > headBox.min.y, 'stand below the head');
      const points = mesh.geometry.attributes.position, index = mesh.geometry.index.array;
      for (let i = 0; i < index.length; i += 3) {
        face.setFromAttributeAndIndices(points, index[i], index[i + 1], index[i + 2]);
        assert.equal(headBox.intersectsTriangle(face), false, 'triangle through the canonical head');
      }
    }
    const before = parts[0].mesh.matrixWorld.clone();
    handle.animate(0.4, 'crouch');
    handle.group.updateMatrixWorld(true);
    assert.ok(!parts[0].mesh.matrixWorld.equals(before));
    assert.ok(parts[0].mesh.matrixWorld.equals(avatar.sockets['head.crown'].matrixWorld));
    handle.dispose();
    handle.dispose();
    assert.equal(mounts.equipped.size, 0);
  }
});

test('an unconverted garment stays an exhibit, while an explicit independent descriptor takes precedence', () => {
  const entry = { id: 'sample', garmentMeta: { slot: 'headwear_hat' }, buildVisual: () => ({}) };
  const legacy = buildWearablePreview({ entry, packId: helmPack }, {});
  assert.equal(legacy.wearableGap, true);
  assert.equal(legacy.handle.avatar, undefined);
  let disposed = false;
  entry.buildVisual = ({ mode }) => {
    assert.equal(mode, 'wearable');
    return {
      rigSchema: 'voxel_v3_wearable', garmentMeta: { ...entry.garmentMeta, id: entry.id },
      wearableParts: { head: [{ positions: [0, 0.36, 0, 0.1, 0.36, 0, 0, 0.36, 0.1] }] },
      dispose() { disposed = true; },
    };
  };
  const { handle } = buildWearablePreview({ entry, packId: helmPack }, {});
  assert.equal(disposed, true);
  assert.equal(handle.mounts.equipped.size, 1);
  handle.dispose();
});
