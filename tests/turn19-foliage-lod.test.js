import test from 'node:test';
import assert from 'node:assert/strict';
import {
  Box3, Color, DoubleSide, Group, Matrix4, Scene, ShaderLib, Vector3,
} from 'three';
import { WorldClock } from '../src/time/WorldClock.js';
import { readFrame, subjectKey } from '../src/domain/world/WorldContext.js';
import { sampleEnvironment } from '../src/world/EnvironmentSample.js';
import { surfaceFrame } from '../src/core/asset_runtime/SurfaceFrame.js';
import { ResourceScope } from '../src/core/ResourceScope.js';
import { measureRenderCost } from '../src/core/asset_runtime/DesktopRenderBudgetManager.js';
import { SpatialDomainId } from '../src/physics/SurfaceTypes.js';
import { createRegionRngStreams } from '../src/world/generation/WorldRngStreams.js';
import { evaluateLayer3WaterSurfaceWaveAt } from '../src/world/InstancedMicroFoliage3D.js';
import { compilePlantProfile, plantDevelopment } from '../src/world/botany/PlantDevelopment.js';
import { buildPlant } from '../src/world/botany/PlantStand.js';
import { buildBranchSkeleton, skeletonFoliageAnchors } from '../src/world/botany/BranchSkeleton.js';
import {
  PLANT_BRUSH_CAPACITY,
  PLANT_BRUSH_SHADER,
  plantBrushCapacityForTier,
  plantWindBinding,
  selectPlantBrushes,
} from '../src/world/botany/PlantWind.js';
import * as PlantBatchModule from '../src/world/botany/PlantBatch.js';

const { bindPlantBatch } = PlantBatchModule;

const WORLD_ID = 'world_turn19_foliage';
const SUN_DIR = Object.freeze({ x: 0.36, y: 0.80, z: 0.48 });

const drySoil = (x, z) => ({
  groundY: (x - 4) * 0.03 + (z - 4) * 0.02,
  normal: [-0.03, 1, -0.02],
  material: 'loam',
  waterY: null,
});

const wetMarsh = (x, z) => ({
  groundY: (x - 4) * 0.01,
  normal: [-0.01, 1, 0],
  material: 'silt',
  waterY: 0.16,
});

function makeSurfaceFrame({
  tick = 1,
  simMs = 1000,
  tier = 'MEDIUM',
  wind = { x: 6, z: 2 },
  weather = 'rain',
  shelter = 0,
  paused = false,
  hour = 13,
} = {}) {
  const clock = new WorldClock({ totalGameSeconds: Math.floor(hour * 3600) });
  const frame = readFrame({
    worldId: WORLD_ID,
    authority: 'solo',
    clock,
    tick,
    simMs,
    round: 0,
    paused,
  });
  assert.notEqual(frame.ok, false);
  const sample = sampleEnvironment({
    position: { x: 4, y: 0, z: 4 },
    climate01: 0.55,
    hour,
    weather,
    shelter,
    wind,
    heatSources: [],
  });
  assert.notEqual(sample.ok, false);
  const sf = surfaceFrame({ frame, sample, tier, sunDirection: SUN_DIR });
  assert.notEqual(sf.ok, false, JSON.stringify(sf));
  return sf;
}

function makeMapleProfile() {
  const compiled = compilePlantProfile({
    profileId: 'flora.maple.turn19',
    version: 1,
    secondsPerAge: 3600,
    form: 'tree',
    stages: [
      {
        minAge: 0,
        heightM: [10.0, 10.0],
        radiusM: [4.2, 4.2],
        firstBranchM: [3.2, 3.2],
        branchCount: [12, 12],
        leafDensity: [0, 0],
        flex: [0.16, 0.16],
      },
      {
        minAge: 1,
        heightM: [10.0, 10.0],
        radiusM: [4.2, 4.2],
        firstBranchM: [3.2, 3.2],
        branchCount: [12, 12],
        leafDensity: [0.35, 0.35],
        flex: [0.16, 0.16],
      },
      {
        minAge: 2,
        heightM: [10.0, 10.0],
        radiusM: [4.2, 4.2],
        firstBranchM: [3.2, 3.2],
        branchCount: [12, 12],
        leafDensity: [0.96, 0.96],
        flex: [0.16, 0.16],
      },
    ],
  });
  assert.notEqual(compiled.ok, false, JSON.stringify(compiled));
  return compiled;
}

function makeSimpleProfile(form, leafDensity) {
  const isTree = form === 'tree';
  const stage = {
    minAge: 0,
    heightM: isTree ? [9.0, 9.0] : form === 'reed' ? [1.6, 1.6] : [1.0, 1.0],
    radiusM: isTree ? [2.8, 2.8] : form === 'reed' ? [0.65, 0.65] : [0.8, 0.8],
    branchCount: isTree ? [10, 10] : form === 'reed' ? [10, 10] : [8, 8],
    leafDensity: [leafDensity, leafDensity],
    flex: isTree ? [0.15, 0.15] : form === 'reed' ? [0.85, 0.85] : [0.4, 0.4],
  };
  if (isTree) stage.firstBranchM = [2.4, 2.4];
  const compiled = compilePlantProfile({
    profileId: 'flora.test.' + form + '.' + Math.round(leafDensity * 100),
    version: 1,
    secondsPerAge: 1000,
    form,
    stages: [stage],
  });
  assert.notEqual(compiled.ok, false, JSON.stringify(compiled));
  return compiled;
}

function buildDeveloped(species, profile, gameSec, {
  placementId = species + '_01',
  x = 4,
  z = 4,
  yaw = 0.25,
  sample = species === 'cattail' || species === 'lily' ? wetMarsh : drySoil,
  colors = null,
} = {}) {
  const siteKey = subjectKey({ worldId: WORLD_ID, kind: 'site', id: placementId });
  const dev = plantDevelopment(profile, {
    siteKey,
    initialAge: 0,
    originSec: 0,
    gameSec,
    habitat: { moisture: 0.6, competition: 0.2, exposure: 0.15 },
  });
  assert.notEqual(dev.ok, false, JSON.stringify(dev));
  const plant = buildPlant('turn19-seed', WORLD_ID, {
    regionId: '0,0',
    placementId,
    species,
    at: [x, 0, z],
    yaw,
    habitat: { moisture: 0.6, competition: 0.2, exposure: 0.15 },
    development: { ...dev, profile },
  }, sample);
  assert.equal(plant.ok, true, JSON.stringify(plant));
  if (colors) return { ...plant, colors: [...colors] };
  return plant;
}

function buildLegacy(species, { placementId = species, x = 4, z = 4, yaw = 0, age = 1 } = {}) {
  const sample = species === 'cattail' || species === 'lily' ? wetMarsh : drySoil;
  const plant = buildPlant('turn19-legacy', WORLD_ID, {
    regionId: '0,0',
    placementId,
    species,
    at: [x, 0, z],
    yaw,
    age,
  }, sample);
  assert.equal(plant.ok, true, JSON.stringify(plant));
  return plant;
}

function compileProgram(material, libKey) {
  const base = ShaderLib[libKey];
  const program = {
    uniforms: {},
    vertexShader: base.vertexShader,
    fragmentShader: base.fragmentShader,
  };
  material.onBeforeCompile(program);
  return program;
}

function computeInstancedWorldBox(mesh) {
  const box = new Box3();
  const mat = new Matrix4();
  const pos = new Vector3();
  const attr = mesh.geometry.attributes.position;
  for (let i = 0; i < mesh.count; i += 1) {
    mesh.getMatrixAt(i, mat);
    for (let v = 0; v < attr.count; v += 1) {
      pos.fromBufferAttribute(attr, v).applyMatrix4(mat);
      box.expandByPoint(pos);
    }
  }
  return box;
}

function isDeepFrozen(value, seen = new Set()) {
  if (value === null || typeof value !== 'object') return true;
  if (seen.has(value)) return true;
  seen.add(value);
  if (!Object.isFrozen(value)) return false;
  for (const key of Reflect.ownKeys(value)) {
    if (!isDeepFrozen(value[key], seen)) return false;
  }
  return true;
}

function makeBrush(key, x, y, z, radiusM = 1.0, strength01 = 1.0, domainId) {
  const out = { key, position: { x, y, z }, radiusM, strength01 };
  if (domainId !== undefined) out.domainId = domainId;
  return out;
}

test('PlantBatch exports remain minimal and legacy solid-box path stays compatible without mutating rows', () => {
  assert.deepEqual(Object.keys(PlantBatchModule), ['bindPlantBatch']);

  const allSpecies = ['maple', 'spruce', 'yarrow', 'bramble', 'cattail', 'lily', 'log', 'stump'];
  const rows = allSpecies.map((sp, i) => Object.freeze({
    plant: buildLegacy(sp, { x: 2 + i * 2, z: 4 + (i % 2) * 3, yaw: i * 0.3 }),
    lod: 0,
    stage: 'ready',
    visible: true,
  }));

  const legacyRoot = new Group();
  const hybridRoot = new Group();
  const disabledHybridRoot = new Group();
  const legacyBatch = bindPlantBatch(legacyRoot);
  const disabledBatch = bindPlantBatch(disabledHybridRoot, { hybrid: { enabled: false } });
  const hybridBatch = bindPlantBatch(hybridRoot, { hybrid: true });

  try {
    const res = legacyBatch.sync(rows);
    assert.equal(res.ok, true);
    assert.equal(res.repacked, 8);
    assert.equal(res.uploaded, true);
    assert.equal(legacyRoot.children.length, 1);
    assert.equal(legacyBatch.foliageMesh, null);
    assert.equal(legacyBatch.bladeMesh, null);
    assert.equal(legacyBatch.mesh.name, 'Harvestable plants');
    assert.equal(legacyBatch.mesh.isInstancedMesh, true);
    assert.equal(legacyBatch.mesh.castShadow, false);
    assert.equal(legacyBatch.mesh.customDepthMaterial, undefined);
    assert.equal(legacyBatch.mesh.geometry.attributes.aPlantWind.itemSize, 4);
    assert.equal(legacyBatch.mesh.geometry.attributes.aPlantSite.itemSize, 4);
    assert.equal(legacyBatch.mesh.geometry.attributes.aPlantBase.itemSize, 3);

    // Match turn14-plant-world caller passing only vertexShader (no fragmentShader).
    const shader = { uniforms: {}, vertexShader: ShaderLib.lambert.vertexShader };
    legacyBatch.mesh.material.onBeforeCompile(shader);
    assert.match(shader.vertexShader, /plantWorld\.xyz \+= plantWindOffset/);
    assert.doesNotMatch(shader.vertexShader, /#include <project_vertex>/);

    const upRes = legacyBatch.update({ seconds: 4.5, wind: [3, 0, -2] });
    assert.equal(upRes.ok, true);
    assert.equal(shader.uniforms.uPlantSeconds.value, 4.5);

    const legacyStats = legacyBatch.stats;
    assert.equal(isDeepFrozen(legacyStats), true);
    assert.deepEqual(structuredClone(legacyStats), legacyStats);
    assert.equal(legacyStats.mode, 'legacy');
    assert.equal(legacyStats.drawCalls, 1);
    assert.equal(legacyStats.alphaTest, null);
    assert.equal(legacyStats.overdraw, 'unknown');
    assert.equal(legacyStats.gpuTimeMs, 'unknown');
    assert.equal(legacyStats.overdrawRequiresHardwareCheck, false);

    // Explicit hybrid: { enabled: false } matches legacy byte-for-byte.
    disabledBatch.sync(rows);
    assert.equal(disabledBatch.mesh.count, legacyBatch.mesh.count);
    assert.equal(disabledBatch.stats.mode, 'legacy');

    // A/B hybrid on the exact same frozen rows succeeds without colliding with legacy cache.
    hybridBatch.sync(rows);
    assert.equal(hybridBatch.stats.mode, 'hybrid');
    assert.ok(hybridRoot.children.length === 3);
    assert.ok(hybridBatch.stats.banks.solid.instances > 0);
    assert.ok(hybridBatch.stats.banks.foliage.instances > 0);
    assert.ok(hybridBatch.stats.banks.blade.instances > 0);
    assert.equal(hybridBatch.stats.drawCalls, 3);
    assert.equal(hybridBatch.stats.overdraw, 'unknown');
    assert.equal(hybridBatch.stats.overdrawRequiresHardwareCheck, true);
    assert.equal(legacyBatch.mesh.count, disabledBatch.mesh.count);

    // measureRenderCost agrees with batch stats on both legacy and hybrid roots.
    for (const [root, batch] of [[legacyRoot, legacyBatch], [hybridRoot, hybridBatch]]) {
      const measured = measureRenderCost(root);
      assert.equal(measured.triangles, batch.stats.triangles);
      assert.equal(measured.calls, batch.stats.drawCalls);
      assert.equal(measured.shadows, batch.stats.shadowDrawCalls);
    }
  } finally {
    legacyBatch.dispose();
    disabledBatch.dispose();
    hybridBatch.dispose();
  }
});

test('same maple tree preserves branches near, crown silhouette at mid, merges clusters far, and culls at LOD 3', () => {
  const profile = makeMapleProfile();
  const maple = buildDeveloped('maple', profile, 2 * 3600);

  // BranchSkeleton return shape contract stays untouched.
  const skel0 = maple.skeleton(0);
  const skel1 = maple.skeleton(1);
  assert.deepEqual(Object.keys(skel0).sort(), ['clusters', 'segments']);
  assert.deepEqual(Object.keys(skel0.segments[0]).sort(), ['from', 'id', 'parentId', 'radiusM', 'to']);
  assert.deepEqual(Object.keys(skel0.clusters[0]).sort(), ['at', 'radii', 'segmentId']);

  const unmerged = skeletonFoliageAnchors(skel1, { merge: false });
  const merged = skeletonFoliageAnchors(skel1, { merge: true });
  assert.ok(Array.isArray(unmerged) && Array.isArray(merged));
  assert.ok(merged.length < unmerged.length, `expected ${merged.length} < ${unmerged.length}`);

  // Merged terminal AABB conservatively encloses every unmerged cluster.
  const aabbOf = list => {
    const box = new Box3();
    for (const a of list) {
      box.expandByPoint(new Vector3(a.at[0] - a.radii[0], a.at[1] - a.radii[1], a.at[2] - a.radii[2]));
      box.expandByPoint(new Vector3(a.at[0] + a.radii[0], a.at[1] + a.radii[1], a.at[2] + a.radii[2]));
    }
    return box;
  };
  const unmergedBox = aabbOf(unmerged);
  const mergedBox = aabbOf(merged);
  for (const axis of ['x', 'y', 'z']) {
    assert.ok(mergedBox.min[axis] <= unmergedBox.min[axis] + 1e-6);
    assert.ok(mergedBox.max[axis] >= unmergedBox.max[axis] - 1e-6);
  }

  const root = new Group();
  const batch = bindPlantBatch(root, { hybrid: true });
  try {
    const row = { plant: maple, lod: 0, stage: 'ready', visible: true };
    batch.sync([row]);
    const s0 = batch.stats;
    const crown0 = computeInstancedWorldBox(batch.foliageMesh);
    assert.ok(s0.banks.solid.instances >= skel0.segments.length);
    assert.ok(s0.banks.foliage.instances > 0);
    assert.equal(s0.banks.foliage.triangles, s0.banks.foliage.instances * 6);
    assert.equal(s0.byLod.near.rows, 1);
    assert.equal(s0.byLod.near.instances, s0.instances);
    assert.equal(s0.drawCalls, 2);

    row.lod = 1;
    batch.sync([row]);
    const s1 = batch.stats;
    const crown1 = computeInstancedWorldBox(batch.foliageMesh);
    assert.ok(s1.banks.solid.instances < s0.banks.solid.instances, 'mid LOD drops fine twigs');
    assert.ok(s1.banks.solid.instances >= skel1.segments.length, 'mid LOD keeps permanent skeleton');
    assert.ok(s1.banks.foliage.instances < s0.banks.foliage.instances);
    assert.ok(s1.triangles < s0.triangles);
    assert.equal(s1.byLod.mid.rows, 1);

    // Mid-range crown silhouette retains near crown center and generous span.
    const c0 = crown0.getCenter(new Vector3());
    const c1 = crown1.getCenter(new Vector3());
    const sz0 = crown0.getSize(new Vector3());
    const sz1 = crown1.getSize(new Vector3());
    assert.ok(c0.distanceTo(c1) < 1.2, `crown shifted by ${c0.distanceTo(c1)}`);
    assert.ok(sz1.x >= sz0.x * 0.72 && sz1.y >= sz0.y * 0.72 && sz1.z >= sz0.z * 0.72);

    row.lod = 2;
    batch.sync([row]);
    const s2 = batch.stats;
    assert.ok(s2.banks.solid.instances < s1.banks.solid.instances);
    assert.ok(s2.banks.foliage.instances < s1.banks.foliage.instances);
    assert.equal(s2.banks.foliage.instances, merged.length);
    assert.ok(s2.triangles < s1.triangles);
    assert.equal(s2.byLod.far.rows, 1);

    row.lod = 'culled';
    batch.sync([row]);
    const s3 = batch.stats;
    assert.equal(s3.instances, 0);
    assert.equal(s3.triangles, 0);
    assert.equal(s3.drawCalls, 0);
    assert.equal(s3.rows.culled, 1);
    assert.equal(s3.byLod.culled.rows, 1);
    assert.equal(batch.mesh.visible, false);
    assert.equal(batch.foliageMesh.visible, false);
  } finally {
    batch.dispose();
  }
});

test('foliage frames align to branch axes without camera billboarding, blades taper from root, and pads heave with waves', () => {
  const maple = buildLegacy('maple', { yaw: 0.4 });
  const skel = maple.skeleton(1);
  const segById = new Map(skel.segments.map(s => [s.id, s]));
  const anchors = skeletonFoliageAnchors(skel);
  const uniqueAxes = new Set();
  for (const a of anchors) {
    const seg = segById.get(a.segmentId);
    const dir = new Vector3(seg.to[0] - seg.from[0], seg.to[1] - seg.from[1], seg.to[2] - seg.from[2]).normalize();
    const axis = new Vector3(...a.axis);
    const right = new Vector3(...a.right);
    const forward = new Vector3(...a.forward);
    assert.ok(Math.abs(axis.length() - 1) < 1e-12);
    assert.ok(Math.abs(right.length() - 1) < 1e-12);
    assert.ok(Math.abs(forward.length() - 1) < 1e-12);
    assert.ok(Math.abs(axis.dot(right)) < 1e-12);
    assert.ok(Math.abs(axis.dot(forward)) < 1e-12);
    assert.ok(Math.abs(right.dot(forward)) < 1e-12);
    const det = new Matrix4().makeBasis(right, axis, forward).determinant();
    assert.ok(Math.abs(det - 1) < 1e-12);
    assert.ok(axis.dot(dir) > 1 - 1e-12);
    uniqueAxes.add(a.axis.map(n => n.toFixed(3)).join(','));
  }
  assert.ok(uniqueAxes.size > 4, 'cards vary orientation along distinct branch axes');

  const lily = buildLegacy('lily', { x: 4, z: 12 });
  const cattail = buildLegacy('cattail', { x: 7, z: 12 });
  const root = new Group();
  const batch = bindPlantBatch(root, { hybrid: true });
  try {
    batch.sync([
      { plant: maple, lod: 0, stage: 'ready', visible: true },
      { plant: lily, lod: 0, stage: 'ready', visible: true },
      { plant: cattail, lod: 0, stage: 'ready', visible: true },
    ]);

    // Blade geometry starts at y=0 (root/joint) and tapers to a single tip at y=1.
    const bladePos = batch.bladeMesh.geometry.attributes.position;
    assert.equal(bladePos.count, 7);
    assert.equal(batch.bladeMesh.geometry.index.count, 15);
    assert.equal(bladePos.getY(0), 0);
    assert.equal(bladePos.getY(1), 0);
    assert.equal(bladePos.getY(6), 1);
    assert.equal(bladePos.getX(6), 0);

    // Foliage crossed card has 3 planes (6 tris, 12 verts) with shared UV buffer under aPlantUv.
    const fGeo = batch.foliageMesh.geometry;
    assert.equal(fGeo.attributes.position.count, 12);
    assert.equal(fGeo.index.count, 18);
    assert.equal(fGeo.attributes.aPlantUv.array, fGeo.attributes.uv.array);
    assert.equal(fGeo.attributes.aPlantPlane.itemSize, 1);

    // Floating lily pads carry cardKind 3 and update aPlantSite.w heave on both solid and foliage banks.
    const cards = fGeo.attributes.aPlantCard;
    let padCount = 0;
    for (let i = 0; i < batch.foliageMesh.count; i += 1) {
      if (cards.getX(i) === 3) padCount += 1;
    }
    assert.ok(padCount > 0);

    const waveSec = 2.75;
    batch.update({ seconds: waveSec, wind: [1, 0, 0], waterSeconds: waveSec });
    const [lx, ly, lz] = lily.fit.at;
    const expectedWave = evaluateLayer3WaterSurfaceWaveAt(lx, lz, ly, waveSec, {
      depthM: ly - lily.fit.center.groundY,
    }).lilyAnchorY - ly;
    assert.ok(Math.abs(lily.wind.attributes.aPlantSite[3] - expectedWave) < 1e-6);

    const fSite = fGeo.attributes.aPlantSite;
    let foundHeavedPad = false;
    for (let i = 0; i < batch.foliageMesh.count; i += 1) {
      if (cards.getX(i) === 3 && Math.abs(fSite.getW(i) - expectedWave) < 1e-6) {
        foundHeavedPad = true;
        break;
      }
    }
    assert.equal(foundHeavedPad, true);
  } finally {
    batch.dispose();
  }
});

test('color, depth, and distance shadow materials share identical cutout masks, uniforms, and deformation', () => {
  const maple = buildLegacy('maple');
  const cattail = buildLegacy('cattail', { x: 8, z: 4 });
  const root = new Group();
  const batch = bindPlantBatch(root, { hybrid: { alphaTest: 0.62 } });
  try {
    batch.sync([
      { plant: maple, lod: 0, stage: 'ready', visible: true },
      { plant: cattail, lod: 0, stage: 'ready', visible: true },
    ]);

    for (const mesh of [batch.foliageMesh, batch.bladeMesh]) {
      assert.equal(mesh.castShadow, true);
      assert.equal(mesh.receiveShadow, true);
      assert.equal(mesh.material.transparent, false);
      assert.equal(mesh.material.depthWrite, true);
      assert.equal(mesh.material.side, DoubleSide);
      assert.equal(mesh.material.alphaTest, 0.62);
      assert.equal(mesh.customDepthMaterial.side, DoubleSide);
      assert.equal(mesh.customDepthMaterial.alphaTest, 0.62);
      assert.equal(mesh.customDistanceMaterial.side, DoubleSide);
      assert.equal(mesh.customDistanceMaterial.alphaTest, 0.62);
      assert.deepEqual(mesh.customDepthMaterial.userData.plantCutout, mesh.material.userData.plantCutout);
      assert.deepEqual(mesh.customDistanceMaterial.userData.plantCutout, mesh.material.userData.plantCutout);

      const colorProg = compileProgram(mesh.material, 'lambert');
      const depthProg = compileProgram(mesh.customDepthMaterial, 'depth');
      const distProg = compileProgram(mesh.customDistanceMaterial, 'distanceRGBA');

      for (const key of [
        'uPlantAlphaCutoff', 'uPlantSeconds', 'uPlantWind',
        'uPlantBrushPosRadius', 'uPlantBrushState', 'uPlantBrushCount',
      ]) {
        assert.equal(depthProg.uniforms[key], colorProg.uniforms[key], key + ' depth ref');
        assert.equal(distProg.uniforms[key], colorProg.uniforms[key], key + ' distance ref');
      }
      assert.equal(colorProg.uniforms.uPlantAlphaCutoff.value, 0.62);

      for (const prog of [colorProg, depthProg, distProg]) {
        assert.match(prog.vertexShader, /plantWindOffset/);
        assert.match(prog.vertexShader, /plantBrushOffset/);
        assert.match(prog.vertexShader, /attribute vec2 aPlantUv/);
        assert.doesNotMatch(prog.vertexShader, /#include <project_vertex>/);
        assert.doesNotMatch(prog.vertexShader, /cameraPosition|mvPosition\.xy\s*\+=/);
        assert.match(prog.fragmentShader, /float plantFoliageMask\(vec2 uv, float kind\)/);
        assert.match(prog.fragmentShader, /if \(plantAlpha < uPlantAlphaCutoff\) discard;/);
      }

      // Program cache keys are static and exclude time, tier, and wind.
      const k0 = mesh.material.customProgramCacheKey();
      const kd0 = mesh.customDepthMaterial.customProgramCacheKey();
      const definesBefore = structuredClone(mesh.material.defines ?? null);
      batch.update({ surfaceFrame: makeSurfaceFrame({ tick: 1, simMs: 1000, tier: 'LOW' }) });
      batch.update({ surfaceFrame: makeSurfaceFrame({ tick: 2, simMs: 9000, tier: 'HIGH' }) });
      assert.equal(mesh.material.customProgramCacheKey(), k0);
      assert.equal(mesh.customDepthMaterial.customProgramCacheKey(), kd0);
      assert.deepEqual(mesh.material.defines ?? null, definesBefore);
    }

    // Solid mesh also gets wind + brush vertex deformation on its shadow materials.
    const solidDepth = compileProgram(batch.mesh.customDepthMaterial, 'depth');
    assert.match(solidDepth.vertexShader, /plantBrushOffset/);
    assert.doesNotMatch(solidDepth.fragmentShader, /plantFoliageMask/);
  } finally {
    batch.dispose();
  }
});

test('foliage density and colors follow the plant profile, including zero-cover dormancy on spruce and cattail', () => {
  const mapleProfile = makeMapleProfile();
  const bare = buildDeveloped('maple', mapleProfile, 0, { placementId: 'maple_bare' });
  const sparse = buildDeveloped('maple', mapleProfile, 3600, { placementId: 'maple_sparse' });
  const lush = buildDeveloped('maple', mapleProfile, 2 * 3600, { placementId: 'maple_lush' });

  const root = new Group();
  const batch = bindPlantBatch(root, { hybrid: true });
  try {
    batch.sync([{ plant: bare, lod: 0, stage: 'ready', visible: true }]);
    const bareStats = batch.stats;
    assert.equal(bareStats.banks.foliage.instances, 0);
    assert.ok(bareStats.banks.solid.instances > 0, 'dormant maple retains bare solid skeleton');

    batch.sync([{ plant: sparse, lod: 0, stage: 'ready', visible: true }]);
    const sparseStats = batch.stats;
    assert.ok(sparseStats.banks.foliage.instances > 0);

    batch.sync([{ plant: lush, lod: 0, stage: 'ready', visible: true }]);
    const lushStats = batch.stats;
    assert.ok(lushStats.banks.foliage.instances > sparseStats.banks.foliage.instances);

    // Spruce needles and cattail blades also obey leafDensity === 0 in hybrid mode.
    const bareSpruce = buildDeveloped('spruce', makeSimpleProfile('tree', 0), 0, { placementId: 'sp_0' });
    const bareReed = buildDeveloped('cattail', makeSimpleProfile('reed', 0), 0, { placementId: 'rd_0' });
    batch.sync([
      { plant: bareSpruce, lod: 0, stage: 'ready', visible: true },
      { plant: bareReed, lod: 0, stage: 'ready', visible: true },
    ]);
    assert.equal(batch.stats.banks.foliage.instances, 0);
    assert.equal(batch.stats.banks.blade.instances, 0);
    assert.ok(batch.stats.banks.solid.instances > 0);

    // Foliage colors follow plant.colors rather than a hardcoded green.
    const crimson = buildDeveloped('maple', mapleProfile, 2 * 3600, {
      placementId: 'maple_red',
      colors: [0x4a3222, 0xc82820, 0xff5a36],
    });
    const emerald = buildDeveloped('maple', mapleProfile, 2 * 3600, {
      placementId: 'maple_green',
      colors: [0x4a3222, 0x208830, 0x56c850],
    });
    const avgColor = mesh => {
      const c = new Color();
      let r = 0, g = 0, b = 0;
      for (let i = 0; i < mesh.count; i += 1) {
        mesh.getColorAt(i, c);
        r += c.r;
        g += c.g;
        b += c.b;
      }
      return { r: r / mesh.count, g: g / mesh.count, b: b / mesh.count };
    };
    const row = { plant: crimson, lod: 0, stage: 'ready', visible: true };
    batch.sync([row]);
    const redAvg = avgColor(batch.foliageMesh);
    assert.ok(redAvg.r > redAvg.g * 3, JSON.stringify(redAvg));

    row.plant = emerald;
    const repacked = batch.sync([row]);
    assert.equal(repacked.repacked, 1);
    const greenAvg = avgColor(batch.foliageMesh);
    assert.ok(greenAvg.g > greenAvg.r * 3, JSON.stringify(greenAvg));
  } finally {
    batch.dispose();
  }
});

test('reed walk-through bends away, rebounds over sim time, pins roots, and never drifts trunks or harvest data', () => {
  const maple = buildLegacy('maple', { x: 4, z: 4, yaw: 0.3 });
  const spruce = buildLegacy('spruce', { x: 9, z: 4 });
  const bramble = buildLegacy('bramble', { x: 4, z: 9 });
  const log = buildLegacy('log', { x: 10, z: 9 });
  const cattail = buildLegacy('cattail', { x: 6, z: 12 });

  const snapshot = p => structuredClone({
    id: p.id,
    fit: p.fit,
    site: p.site,
    habit: p.habit,
    permanent: p.permanent,
    shape: p.shape,
    colors: p.colors,
  });
  const before = [maple, spruce, bramble, log, cattail].map(snapshot);

  const root = new Group();
  const batch = bindPlantBatch(root, { hybrid: { reboundRate: 6.0 } });
  try {
    // Verify brushResponse (aPlantBase.w) is strictly zero on solid rigid trees/logs/spruce sap/bramble berries.
    batch.sync([
      { plant: log, lod: 0, stage: 'ready', visible: true },
      { plant: maple, lod: 1, stage: 'ready', visible: true },
      { plant: spruce, lod: 1, stage: 'ready', visible: true },
      { plant: bramble, lod: 0, stage: 'ready', visible: true },
    ]);
    const solidBase = batch.mesh.geometry.attributes.aPlantBase;
    for (let i = 0; i < batch.mesh.count; i += 1) {
      assert.equal(solidBase.getW(i), 0, 'rigid trunk/root/branch/sap/berry brushResponse must be 0');
    }

    // Cattail reed stems and blades respond to brushes; roots are pinned in PlantWind.
    batch.sync([
      { plant: cattail, lod: 0, stage: 'ready', visible: true },
      { plant: maple, lod: 0, stage: 'ready', visible: true },
    ]);
    const bladeBase = batch.bladeMesh.geometry.attributes.aPlantBase;
    for (let i = 0; i < batch.bladeMesh.count; i += 1) {
      assert.equal(bladeBase.getW(i), 1);
    }

    const prog = compileProgram(batch.bladeMesh.material, 'lambert');
    const hero = makeBrush('actor:hero', 6.0, 0.2, 11.7, 1.2, 1.0);

    // Step 1: hero walks into reed.
    assert.deepEqual(batch.update({ seconds: 1.0, wind: [0, 0, 0], brushes: [hero] }), { ok: true, applied: true });
    assert.equal(batch.stats.activeBrushes, 1);
    assert.equal(batch.stats.brushSlotsUsed, 1);
    assert.equal(prog.uniforms.uPlantBrushCount.value, 1);
    assert.equal(prog.uniforms.uPlantBrushState.value[0].x, 1);

    // Step 2: hero departs; reed smoothly rebounds over positive dt.
    assert.deepEqual(batch.update({ seconds: 1.2, wind: [0, 0, 0], brushes: [] }), { ok: true, applied: true });
    const midStrength = prog.uniforms.uPlantBrushState.value[0].x;
    assert.equal(batch.stats.activeBrushes, 0);
    assert.equal(batch.stats.releasingBrushes, 1);
    assert.ok(midStrength > 0.2 && midStrength < 0.4, `expected ~0.301, got ${midStrength}`);

    // Step 3: paused repeat mid-rebound holds steady.
    assert.deepEqual(batch.update({ seconds: 1.2, wind: [0, 0, 0], brushes: [] }), { ok: true, applied: false });
    assert.equal(prog.uniforms.uPlantBrushState.value[0].x, midStrength);

    // Step 4: after enough time, reed finishes rebounding to exact zero.
    assert.deepEqual(batch.update({ seconds: 3.5, wind: [0, 0, 0], brushes: [] }), { ok: true, applied: true });
    assert.equal(batch.stats.brushSlotsUsed, 0);
    assert.equal(batch.stats.releasingBrushes, 0);
    assert.equal(prog.uniforms.uPlantBrushCount.value, 0);
    assert.equal(prog.uniforms.uPlantBrushState.value[0].x, 0);

    // Step 5: time rewind clears lingering wakes deterministically.
    batch.update({ seconds: 5.0, wind: [0, 0, 0], brushes: [hero] });
    batch.update({ seconds: 5.1, wind: [0, 0, 0], brushes: [] });
    assert.equal(batch.stats.releasingBrushes, 1);
    batch.update({ seconds: 4.0, wind: [0, 0, 0], brushes: [] });
    assert.equal(batch.stats.releasingBrushes, 0);
    assert.equal(prog.uniforms.uPlantBrushCount.value, 0);

    // CPU reference probe matching PLANT_BRUSH_SHADER: bends away, droops above collar, pins roots.
    const reed = plantWindBinding(cattail.habit, cattail.fit);
    try {
      assert.equal(reed.attributes.aPlantWind.byteLength + reed.attributes.aPlantSite.byteLength, 32);
      assert.match(PLANT_BRUSH_SHADER, /vec3 plantBrushOffset/);
      const tip = [0, cattail.habit.heightM, 0];
      const [rx, ry, rz] = cattail.fit.at;
      const pushBrush = makeBrush('actor:hero', rx, ry + 0.3, rz - 0.35, 1.2, 1.0);
      const bent = reed.offset(tip, { seconds: 1.0, wind: [0, 0, 0], brushes: [pushBrush] });
      assert.ok(bent[2] > 0.05, `expected +Z push away from hero, got ${bent}`);
      assert.ok(bent[1] < 0, 'arc-length droop lowers tip slightly');
      assert.ok(tip[1] + bent[1] > reed.attributes.aPlantWind[1], 'bent tip stays above collar');

      // Dead-center brush yields deterministic finite non-zero outward push (no NaN).
      const centerBrush = makeBrush('actor:hero', rx, ry + 0.3, rz, 1.2, 1.0);
      const centered = reed.offset(tip, { seconds: 1.0, wind: [0, 0, 0], brushes: [centerBrush] });
      assert.ok(centered.every(Number.isFinite) && Math.hypot(centered[0], centered[2]) > 0.05);

      // Stacked 8 brushes remain strictly bounded.
      const swarm = Array.from({ length: PLANT_BRUSH_CAPACITY }, (_, i) =>
        makeBrush('actor:' + i, rx, ry + 0.2, rz - 0.1, 2.0, 1.0));
      const maxBent = reed.offset(tip, { seconds: 1.0, wind: [0, 0, 0], brushes: swarm });
      const span = reed.attributes.aPlantWind[0] - reed.attributes.aPlantWind[1];
      assert.ok(Math.hypot(maxBent[0], maxBent[2]) <= Math.min(span * 0.72, 1.25) + 1e-6);

      // Every fitted root stays strictly [0, 0, 0] even under storm wind + 8 stacked brushes.
      for (const c of cattail.fit.contacts) {
        assert.deepEqual(reed.offset(c.local, {
          seconds: 2.0, wind: [12, 0, 8], brushes: swarm,
        }), [0, 0, 0]);
      }

      // Rigid brushResponse === 0 returns pure wind only (zero brush drift).
      assert.deepEqual(reed.offset(tip, {
        seconds: 1.0, wind: [0, 0, 0], brushes: swarm, brushResponse: 0,
      }), [0, 0, 0]);

      // Ground-level walker cannot push a 10m maple canopy.
      const treeWind = plantWindBinding(maple.habit, maple.fit);
      try {
        const [mx, my, mz] = maple.fit.at;
        const groundWalker = makeBrush('actor:hero', mx, my, mz - 0.2, 1.0, 1.0);
        const canopyOffset = treeWind.offset([0, maple.habit.heightM, 0], {
          seconds: 1.0, wind: [0, 0, 0], brushes: [groundWalker],
        });
        assert.deepEqual(canopyOffset, [0, 0, 0]);
      } finally {
        treeWind.dispose();
      }
    } finally {
      reed.dispose();
    }

    // 60 simulated updates leave all authoritative plant geometry, roots, colliders, and site keys untouched.
    const updatesBefore = batch.stats.repackedRows;
    const uploadsBefore = batch.stats.uploads;
    for (let f = 0; f < 60; f += 1) {
      batch.update({
        seconds: 10 + f * 0.05,
        wind: [Math.sin(f * 0.1) * 4, 0, 2],
        brushes: [makeBrush('actor:hero', 4 + f * 0.1, 0, 12, 1.1, 0.9)],
      });
    }
    assert.equal(batch.stats.repackedRows, updatesBefore, 'update never repacks instances');
    assert.equal(batch.stats.uploads, uploadsBefore, 'non-floating update never re-uploads instance buffers');
    const after = [maple, spruce, bramble, log, cattail].map(snapshot);
    assert.deepEqual(after, before);
  } finally {
    batch.dispose();
  }
});

test('brushes filter by domain, sort by distance then key, honor tier budgets, and consume SurfaceFrame without double-damping', () => {
  assert.equal(plantBrushCapacityForTier('LOW'), 2);
  assert.equal(plantBrushCapacityForTier('MEDIUM'), 4);
  assert.equal(plantBrushCapacityForTier('HIGH'), 8);
  assert.equal(plantBrushCapacityForTier('HIGH', 3), 3);

  const raw = [
    makeBrush('actor_far', 20, 0, 0),
    makeBrush('actor_b', 3, 0, 0),
    makeBrush('actor_a', 0, 0, 3), // tied distance with actor_b (3m)
    makeBrush('actor_near', 1, 0, 0),
    makeBrush('actor_indoor', 0.1, 0, 0, 1.0, 1.0, SpatialDomainId.INTERIOR_INSTANCE),
    makeBrush('actor_cave', 0.2, 0, 0, 1.0, 1.0, SpatialDomainId.SUBTERRANEAN),
    makeBrush('actor_zero_r', 0.5, 0, 0, 0, 1.0),
    makeBrush('actor_zero_s', 0.5, 0, 0, 1.0, 0),
    makeBrush('actor_04', 4, 0, 0),
    makeBrush('actor_05', 5, 0, 0),
    makeBrush('actor_06', 6, 0, 0),
    makeBrush('actor_07', 7, 0, 0),
    makeBrush('actor_08', 8, 0, 0),
    makeBrush('actor_09', 9, 0, 0),
  ];
  const sel = selectPlantBrushes(raw, {
    reference: { x: 0, y: 0, z: 0 },
    capacity: 4,
    domainId: SpatialDomainId.OVERWORLD,
  });
  assert.equal(sel.ok, true);
  assert.equal(sel.filteredDomain, 2);
  assert.deepEqual(sel.selected.map(b => b.key), ['actor_near', 'actor_a', 'actor_b', 'actor_04']);
  assert.equal(sel.truncated, 6);

  const cattail = buildLegacy('cattail', { x: 0, z: 0 });
  const root = new Group();
  const batch = bindPlantBatch(root, { hybrid: true, domainId: SpatialDomainId.OVERWORLD });
  try {
    batch.sync([{ plant: cattail, lod: 0, stage: 'ready', visible: true }]);
    const matsBefore = batch.stats.materialsCreated;
    const prog = compileProgram(batch.bladeMesh.material, 'lambert');

    // LOW tier caps at 2.
    const sfLow = makeSurfaceFrame({ tick: 1, simMs: 1000, tier: 'LOW', wind: { x: 8, z: 0 }, shelter: 0.5 });
    batch.update({ surfaceFrame: sfLow, brushes: raw, focus: { x: 0, y: 0, z: 0 } });
    assert.equal(batch.stats.brushCapacity, 2);
    assert.deepEqual(batch.stats.brushKeys, ['actor_near', 'actor_a']);
    assert.equal(batch.stats.brushesFilteredDomain, 2);
    // No double-damping: uPlantWind and uPlantWetness match sampleEnvironment output directly.
    assert.equal(prog.uniforms.uPlantWind.value.x, sfLow.wind.x);
    assert.equal(prog.uniforms.uPlantWind.value.z, sfLow.wind.z);
    assert.equal(prog.uniforms.uPlantWetness.value, sfLow.rain01);
    assert.equal(prog.uniforms.uPlantSeconds.value, 1.0);

    // Same surfaceFrame and brushes skip redundant upload.
    const uniformsBefore = batch.stats.uniformUploads;
    const dup = batch.update({ surfaceFrame: sfLow, brushes: raw, focus: { x: 0, y: 0, z: 0 } });
    assert.deepEqual(dup, { ok: true, applied: false });
    assert.equal(batch.stats.uniformUploads, uniformsBefore);
    assert.equal(batch.stats.updatesSkipped, 1);

    // MEDIUM -> 4, HIGH -> 8, with zero new material allocations.
    batch.update({
      surfaceFrame: makeSurfaceFrame({ tick: 2, simMs: 2000, tier: 'MEDIUM' }),
      brushes: raw,
      focus: { x: 0, y: 0, z: 0 },
    });
    assert.equal(batch.stats.brushCapacity, 4);
    assert.equal(batch.stats.activeBrushes, 4);

    batch.update({
      surfaceFrame: makeSurfaceFrame({ tick: 3, simMs: 3000, tier: 'HIGH' }),
      brushes: raw,
      focus: { x: 0, y: 0, z: 0 },
    });
    assert.equal(batch.stats.brushCapacity, 8);
    assert.equal(batch.stats.activeBrushes, 8);
    assert.deepEqual(batch.stats.brushKeys, [
      'actor_near', 'actor_a', 'actor_b', 'actor_04', 'actor_05', 'actor_06', 'actor_07', 'actor_08',
    ]);
    assert.equal(batch.stats.materialsCreated, matsBefore);

    // Redundant sync with identical rows skips re-packing and re-uploading.
    const row = { plant: cattail, lod: 0, stage: 'ready', visible: true };
    batch.sync([row]);
    const uploadsSnap = batch.stats.uploads;
    const skipped = batch.sync([row]);
    assert.deepEqual(skipped, { ok: true, repacked: 0, uploaded: false });
    assert.equal(batch.stats.uploads, uploadsSnap);
    assert.equal(batch.stats.syncsSkipped, 1);
  } finally {
    batch.dispose();
  }
});

test('malformed options, frames, surfaceFrames, brushes, and accessors are rejected without mutating prior state', () => {
  const root = new Group();
  let getterReads = 0;
  const badHybridAccessor = {};
  Object.defineProperty(badHybridAccessor, 'alphaTest', {
    enumerable: true,
    get() { getterReads += 1; return 0.5; },
  });

  assert.throws(() => bindPlantBatch(null), TypeError);
  assert.throws(() => bindPlantBatch(root, { unknown: 1 }), TypeError);
  assert.throws(() => bindPlantBatch(root, { hybrid: { alphaTest: 0 } }), TypeError);
  assert.throws(() => bindPlantBatch(root, { hybrid: { alphaTest: 1 } }), TypeError);
  assert.throws(() => bindPlantBatch(root, { hybrid: { alphaTest: NaN } }), TypeError);
  assert.throws(() => bindPlantBatch(root, { hybrid: { tier: 'ultra' } }), TypeError);
  assert.throws(() => bindPlantBatch(root, { hybrid: { maxBrushes: 99 } }), TypeError);
  assert.throws(() => bindPlantBatch(root, { hybrid: { densityScale: 1.5 } }), TypeError);
  assert.throws(() => bindPlantBatch(root, { hybrid: { extra: true } }), TypeError);
  assert.throws(() => bindPlantBatch(root, { domainId: 'overworld' }), TypeError);
  assert.throws(() => bindPlantBatch(root, { hybrid: badHybridAccessor }), TypeError);
  assert.equal(getterReads, 0);

  assert.deepEqual(skeletonFoliageAnchors(null), { ok: false, reason: 'invalid_skeleton' });
  assert.deepEqual(skeletonFoliageAnchors({
    segments: [],
    clusters: [{ at: [0, 1, 0], radii: [1, 1, 1], segmentId: 'missing' }],
  }), { ok: false, reason: 'invalid_skeleton' });

  const batch = bindPlantBatch(root, { hybrid: true });
  try {
    const reed = buildLegacy('cattail');
    batch.sync([{ plant: reed, lod: 0, stage: 'ready', visible: true }]);
    const prog = compileProgram(batch.bladeMesh.material, 'lambert');
    const goodBrush = makeBrush('actor:ok', 1, 0, 1, 1.0, 0.75);
    assert.deepEqual(batch.update({ seconds: 2, wind: [3, 0, 1], brushes: [goodBrush] }), { ok: true, applied: true });

    const brushWithGetter = {
      key: 'actor:trap',
      position: { x: 0, y: 0, z: 0 },
      radiusM: 1,
      strength01: 1,
    };
    Object.defineProperty(brushWithGetter, 'strength01', {
      enumerable: true,
      get() { getterReads += 1; return 1; },
    });
    const dangerousBrush = JSON.parse('{"__proto__":1,"key":"x","position":{"x":0,"y":0,"z":0},"radiusM":1,"strength01":1}');
    const sparse = [];
    sparse[1] = goodBrush;
    const tooMany = Array.from({ length: 1025 }, (_, i) => makeBrush('k' + i, i, 0, 0));

    const badUpdates = [
      [undefined, 'invalid_frame'],
      [null, 'invalid_frame'],
      [{ seconds: -1, wind: [0, 0, 0] }, 'invalid_frame'],
      [{ seconds: 2, wind: [1, NaN, 0] }, 'invalid_frame'],
      [{ surfaceFrame: null }, 'missing_frame'],
      [{ surfaceFrame: { tick: 1 } }, 'invalid_surface_frame'],
      [{ seconds: 3, wind: [0, 0, 0], focus: new Vector3() }, 'invalid_focus'],
      [{ seconds: 3, wind: [0, 0, 0], brushes: null }, 'invalid_brushes'],
      [{ seconds: 3, wind: [0, 0, 0], brushes: sparse }, 'invalid_brushes'],
      [{ seconds: 3, wind: [0, 0, 0], brushes: tooMany }, 'too_many_brushes'],
      [{ seconds: 3, wind: [0, 0, 0], brushes: [brushWithGetter] }, 'accessor_property'],
      [{ seconds: 3, wind: [0, 0, 0], brushes: [dangerousBrush] }, 'dangerous_property'],
      [{ seconds: 3, wind: [0, 0, 0], brushes: [{ ...goodBrush, extra: 1 }] }, 'unknown_field'],
      [{ seconds: 3, wind: [0, 0, 0], brushes: [{ ...goodBrush, position: new Vector3() }] }, 'invalid_brush'],
      [{ seconds: 3, wind: [0, 0, 0], brushes: [{ ...goodBrush, radiusM: -0.1 }] }, 'invalid_brush'],
      [{ seconds: 3, wind: [0, 0, 0], brushes: [{ ...goodBrush, strength01: 1.1 }] }, 'invalid_brush'],
      [{ seconds: 3, wind: [0, 0, 0], brushes: [{ ...goodBrush, domainId: 'bad' }] }, 'invalid_brush'],
      [{ seconds: 3, wind: [0, 0, 0], brushes: [goodBrush, { ...goodBrush }] }, 'duplicate_brush_key'],
    ];
    for (const [payload, expectedReason] of badUpdates) {
      const res = batch.update(payload);
      assert.equal(res.ok, false, 'expected rejection: ' + expectedReason);
      assert.equal(res.reason, expectedReason);
      assert.equal(prog.uniforms.uPlantSeconds.value, 2);
      assert.deepEqual(batch.stats.brushKeys, ['actor:ok']);
    }
    assert.equal(getterReads, 0);

    assert.deepEqual(batch.sync(null), { ok: false, reason: 'invalid_rows' });
    assert.deepEqual(batch.sync([{ visible: true, plant: null }]), { ok: false, reason: 'invalid_rows' });
    assert.ok(batch.stats.instances > 0, 'rejected sync keeps prior live instances intact');

    // Also verify PlantWind preserves exact error semantics on invalid frames.
    const w = plantWindBinding(reed.habit, reed.fit);
    assert.deepEqual(w.update({ seconds: -1, wind: [0, 0, 0] }), { ok: false, reason: 'invalid_frame' });
    assert.deepEqual(w.offset([0, 1, NaN]), { ok: false, reason: 'invalid_point' });
    w.dispose();
  } finally {
    batch.dispose();
  }
});

test('BufferOwnership tracks capacity growth releases and idempotent disposal leaves zero leaks', () => {
  const scope = new ResourceScope('test_foliage_scope');
  const root = new Group();
  const batch = bindPlantBatch(root, { hybrid: true, scope });

  const maple = buildLegacy('maple', { x: 0, z: 0 });
  batch.sync([{ plant: maple, lod: 2, stage: 'ready', visible: true }]);
  const sSmall = batch.stats;
  assert.equal(sSmall.liveGeometries, sSmall.allocations - sSmall.releases);
  assert.equal(sSmall.banks.solid.capacity, 128);
  assert.ok(sSmall.liveBytes > 0);
  const allocsSmall = sSmall.allocations;

  // Grow well past 128 solid instances across 12 maples to trigger reallocation and release of old geometry.
  const grove = Array.from({ length: 12 }, (_, i) => ({
    plant: buildLegacy('maple', { placementId: 'm_' + i, x: i * 8, z: 0 }),
    lod: 0,
    stage: 'ready',
    visible: true,
  }));
  batch.sync(grove);
  const sBig = batch.stats;
  assert.ok(sBig.banks.solid.capacity > 128);
  assert.ok(sBig.allocations > allocsSmall);
  assert.ok(sBig.releases > 0, 'old smaller geometry was released on growth');
  assert.equal(sBig.liveGeometries, 2); // solid + foliage
  assert.equal(sBig.liveMaterials, 6);  // 2 banks * (color + depth + distance)

  batch.dispose();
  const sDone = batch.stats;
  assert.equal(sDone.disposed, true);
  assert.equal(root.children.length, 0);
  assert.equal(sDone.liveGeometries, 0);
  assert.equal(sDone.liveMaterials, 0);
  assert.equal(sDone.liveBytes, 0);
  assert.equal(sDone.releases, sDone.allocations);
  assert.equal(sDone.materialsDisposed, sDone.materialsCreated);
  assert.equal(scope.disposed, false, 'batch.dispose must not dispose caller-owned scope');

  // Second dispose is strictly idempotent; post-dispose sync/update are rejected.
  batch.dispose();
  assert.equal(batch.stats.releases, sDone.releases);
  assert.equal(batch.stats.materialsDisposed, sDone.materialsDisposed);
  assert.deepEqual(batch.sync(grove), { ok: false, reason: 'disposed' });
  assert.deepEqual(batch.update({ seconds: 1, wind: [0, 0, 0] }), { ok: false, reason: 'disposed' });
  assert.equal(root.children.length, 0);

  // Disposing the external scope also tears down a live batch cleanly.
  const batch2 = bindPlantBatch(root, { hybrid: true, scope });
  batch2.sync([{ plant: maple, lod: 0, stage: 'ready', visible: true }]);
  assert.equal(root.children.length, 2);
  scope.dispose();
  assert.equal(batch2.stats.disposed, true);
  assert.equal(root.children.length, 0);
  assert.equal(batch2.stats.liveGeometries, 0);
  assert.equal(batch2.stats.liveMaterials, 0);
});

test('mixed-LOD scene and BranchSkeleton legacy parity hold across all forms', () => {
  const rng = createRegionRngStreams({ worldSeed: 'parity', regionId: 'r0', generatorVersion: 1 }).ecology;
  const h = {
    id: 'tree:0',
    form: 'tree',
    heightM: 9,
    radiusM: 3.5,
    firstBranchM: 2.8,
    rootOffsets: [[1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1]],
    branchCount: 8,
    leafDensity: 0.7,
    flex: 0.2,
  };
  const near = buildBranchSkeleton(h, { rng, lod: 0 });
  const far = buildBranchSkeleton(h, { rng, lod: 1 });
  assert.deepEqual(buildBranchSkeleton(h, { rng, lod: 'near' }), near);
  assert.deepEqual(buildBranchSkeleton(h, { rng, lod: 'far' }), far);
  assert.deepEqual(buildBranchSkeleton(h, { rng, lod: 2 }), far);

  const scene = new Scene();
  const root = new Group();
  scene.add(root);
  const batch = bindPlantBatch(root, { hybrid: { maxBrushes: 3 } });
  try {
    batch.sync([
      { plant: buildLegacy('maple', { placementId: 'a', x: 0, z: 0 }), lod: 0, stage: 'ready', visible: true },
      { plant: buildLegacy('maple', { placementId: 'b', x: 25, z: 0 }), lod: 1, stage: 'ready', visible: true },
      { plant: buildLegacy('maple', { placementId: 'c', x: 60, z: 0 }), lod: 2, stage: 'ready', visible: true },
      { plant: buildLegacy('maple', { placementId: 'd', x: 120, z: 0 }), lod: 3, stage: 'ready', visible: true },
    ]);
    const st = batch.stats;
    assert.equal(st.rows.total, 4);
    assert.equal(st.rows.visible, 4);
    assert.equal(st.rows.culled, 1);
    assert.equal(st.byLod.near.rows, 1);
    assert.equal(st.byLod.mid.rows, 1);
    assert.equal(st.byLod.far.rows, 1);
    assert.equal(st.byLod.culled.rows, 1);
    assert.equal(st.byLod.near.instances + st.byLod.mid.instances + st.byLod.far.instances, st.instances);
    assert.equal(st.byLod.near.triangles + st.byLod.mid.triangles + st.byLod.far.triangles, st.triangles);
    assert.equal(st.drawCalls, 2); // all LODs share 1 solid + 1 foliage InstancedMesh
    assert.ok(st.byLod.near.triangles > st.byLod.mid.triangles);
    assert.ok(st.byLod.mid.triangles > st.byLod.far.triangles);
    assert.equal(st.byLod.culled.triangles, 0);
  } finally {
    batch.dispose();
  }
});
