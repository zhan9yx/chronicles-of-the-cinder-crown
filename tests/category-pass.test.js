import { after, test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { evaluateCategoryPass, validateCategoryPassPolicy } from '../scripts/engineering/lib/category-pass.mjs';
import { encodePngRgba } from '../scripts/export/lib/png-encoder.mjs';
import { computeSha256Hex } from '../scripts/art/atlas/software-ortho-baker.mjs';
import { createDefaultHumanoidExpressionSpec } from '../src/content/packs/shared/FacialExpressionContract.js';
import registry from '../data/asset_standards/registry.v1.json' with { type: 'json' };
import policy from '../data/asset_standards/pass_and_dropin.v1.json' with { type: 'json' };
import humans from '../data/asset_standards/humanoids.v1.json' with { type: 'json' };

const evidenceRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'category-pass-'));
after(() => fs.rmSync(evidenceRoot, { recursive: true, force: true }));

// Synthetic decoder fixtures only. Production evidence must come from actual renders.
function image(key, size, n) {
  const pixels = new Uint8Array(size * size * 4);
  for (let x = 4; x < size - 4; x++) for (let y = 4; y < size - 4; y++) {
    pixels.set([x, y, n, 255], (x + y * size) * 4);
  }
  const bytes = encodePngRgba(size, size, pixels);
  fs.writeFileSync(path.join(evidenceRoot, key + '.png'), bytes);
  return [key, { path: key + '.png', sha256: computeSha256Hex(bytes) }];
}
const views = Object.fromEntries(policy.reviewViews.map((key, n) => image(key, 128, n)));
const icons = Object.fromEntries(policy.iconSizes.map((key, n) => image(key, key, n)));
const boundsM = { min: [-4, 0, -4], max: [4, 7, 4] };
const anchor = [0, 0, 0];

function receipt(category, standardId, id = 'sample_' + category) {
  const ac = registry.categories[policy.categories[category].acCategory];
  standardId ??= ac.defaultStandardId;
  const spec = registry.standards[standardId];
  return {
    id, category, standardId, author: 'maker',
    metrics: {
      voxelSizeMeters: spec.maxVoxelSizeMeters ?? .02, grid: [128, 180, 128], visibleBaseColors: 24,
      lods: [24000, 12000, 5000].map(vertices => ({ vertices, drawCalls: 2 })),
      voxelCount: 10000, materials: [{ material: 'timber', voxelCount: 10000 }],
      floatingVoxels: 0, bakedWaterVoxels: 0, fluidContainerCount: 0,
      boundsM, supportGapM: 0, placementM: anchor,
    },
    fluidContainers: [],
    review: { entryId: id, reviewer: 'reviewer', verdict: 'pass', views: structuredClone(views) },
  };
}

function accepts(e) {
  const result = evaluateCategoryPass(e, { evidenceRoot });
  assert.equal(result.ok, true, result.errors.join('\n'));
}
function rejects(e, expected) {
  const result = evaluateCategoryPass(e, { evidenceRoot });
  assert.equal(result.ok, false);
  assert.match(result.errors.join('\n'), expected);
}
function rejectMutation(e, change, expected) {
  const copy = structuredClone(e);
  change(copy);
  rejects(copy, expected);
}

test('all 16 desktop classes, explicit body, hair and icon routes, no default bucket or cross-category shortcut', () => {
  const result = validateCategoryPassPolicy();
  assert.ok(result.ok);
  assert.equal(result.categories.length, 19);
  for (const category of result.categories) assert.equal(evaluateCategoryPass({ id: 'x', category, passed: true }).ok, false);
  rejects({ id: 'fake', category: '__proto__' }, /category/);
  rejects(receipt('prop', 'building.standard'), /standardId/);
  rejects(receipt('prop', 'prop.small', 'c2_rc_race_morningstar_human'), /catalog/);
  rejects(receipt('garment', 'garment.headwear', 'c6_rc_hair_wolftail_shag'), /catalog/);
  rejects(receipt('garment', 'garment.headwear'), /wearable/);
});

test('three LODs and complete occupied material coverage, no missing metrics, strings, fallback or wet geometry', () => {
  const e = receipt('prop');
  accepts(e);
  for (const key of policy.measurements) {
    const bad = structuredClone(e);
    delete bad.metrics[key];
    assert.equal(evaluateCategoryPass(bad, { evidenceRoot }).ok, false, key);
  }
  rejectMutation(e, x => x.metrics.voxelSizeMeters = '0.007', /voxelSize/);
  rejectMutation(e, x => x.metrics.lods[0].vertices = 80001, /vertices/);
  rejectMutation(e, x => x.metrics.lods[2].drawCalls = 4, /drawCalls/);
  rejectMutation(e, x => x.metrics.lods[1].vertices = 24000, /reduction/);
  rejectMutation(e, x => x.metrics.voxelCount++, /coverage/);
  for (const material of ['unknown_solid', 'matte_voxel', 'water', 'not_a_key']) {
    rejectMutation(e, x => x.metrics.materials[0].material = material, /semantic/);
  }
});

test('review needs named, matching and distinct decoded evidence, contained real paths and correct SHA-256', () => {
  const e = receipt('relic');
  accepts(e);
  rejectMutation(e, x => x.review.reviewer = x.author, /review/);
  rejectMutation(e, x => x.review.entryId = 'other', /review/);
  rejectMutation(e, x => delete x.review.views.top, /top/);
  rejectMutation(e, x => x.review.views.left.sha256 = 'a'.repeat(64), /SHA-256/);
  rejectMutation(e, x => x.review.views.left = x.review.views.right, /duplicate pixels/);
  fs.symlinkSync(import.meta.filename, path.join(evidenceRoot, 'escape.png'));
  rejectMutation(e, x => x.review.views.top.path = 'escape.png', /outside/);
});

function container(e) {
  const base = ['#####', '#####', '#####', '#####', '#####'];
  const wall = ['#####', '#...#', '#...#', '#...#', '#####'];
  e.fluidContainers = [{
    id: 'bowl', closedShell: true, initialMass: 0, capacityLiters: 18 * e.metrics.voxelSizeMeters ** 3 * 1000,
    rimHeightM: .02, innerBounds: boundsM, inlet: [0, .01, 0], outlet: [0, 0, 0], overflow: [0, .02, 0],
    slices: [base, [...wall], [...wall]], openingCell: [2, 2, 2],
  }];
  e.metrics.fluidContainerCount = 1;
}

test('dry shell checks actual opening, flood-filled bottom and walls, capacity and port positions', () => {
  const e = receipt('dish_tableware');
  e.subType = 'bowl';
  rejects(e, /fluidContainers/);
  container(e);
  accepts(e);
  for (const [y, z, row] of [[0, 1, '##.##'], [1, 1, '#....'], [2, 2, '#####']]) {
    rejectMutation(e, x => x.fluidContainers[0].slices[y][z] = row, /leak|opening/);
  }
  rejectMutation(e, x => x.fluidContainers[0].initialMass = 1, /closed dry/);
  rejectMutation(e, x => x.fluidContainers[0].capacityLiters = 100, /capacity/);
  rejectMutation(e, x => x.fluidContainers[0].overflow = [0, 80, 0], /ports/);
});

function building(category) {
  const e = receipt(category);
  Object.assign(e.metrics, {
    voxelCount: 200000, materials: [{ material: 'ashlar', voxelCount: 199000 }, { material: 'glass', voxelCount: 1000 }],
    uniqueColors: 2200, reliefVoxels: 500, paintedVoxels: 150000, flatFacadeCount: 0, overhangCount: 1,
    unaccountedOverhangs: 0, unsupportedVoxels: 0, bearingContactAreaM2: 4, storeys: 2, storyHeightM: 3,
    ceilingHeightM: 2.8, levelsDisconnected: 0, stairSteps: 16, stairWidthM: 1, riserM: .19, treadM: .26,
    headroomM: 2.2, windowCount: 4,
  });
  e.metrics.lods[0].vertices = 100000;
  const polygonXZ = [[-3, -3], [3, -3], [3, 3], [-3, 3]];
  e.worldgenSurvey = {
    boundsM, floorYM: 0, bearingLoopsXZ: [polygonXZ], voidLoopsXZ: [], belowGrade: [],
    supports: [{ id: 'base', polygonXZ, minY: 0, maxY: .3, groundGapM: 0 }],
    overhangs: [{ id: 'eave', polygonXZ: [[-3, 3], [3, 3], [3, 3.5], [-3, 3.5]], minY: 5, maxY: 6, projectionM: .5 }],
    entries: [{ id: 'door', primary: true, thresholdM: [0, 0, 3], widthM: 1.3, heightM: 2.4, normalXZ: [0, 1], blockedVoxels: 0 }],
    warmWindows: [{ id: 'pane', centerM: [1.5, 1.7, 2.9], widthM: 1, heightM: 1, recessM: .1,
      emissivePartId: 'lamp', unlitEmission: 0, litEmission: 3, blockedVoxels: 0 }],
  };
  return e;
}

test('architecture checks occupied ground contact, real openings, stairs, warm window switching and counted overhang', () => {
  const e = building('building');
  accepts(e);
  accepts(building('complex'));
  rejectMutation(e, x => x.metrics.voxelSizeMeters = .06, /voxelSize/);
  rejectMutation(e, x => x.metrics.uniqueColors = 22, /paint/);
  rejectMutation(e, x => x.worldgenSurvey.supports[0].groundGapM = .25, /supports/);
  rejectMutation(e, x => x.worldgenSurvey.warmWindows[0].unlitEmission = 1, /windows/);
  rejectMutation(e, x => x.worldgenSurvey.overhangs[0].polygonXZ[2][1] = 5, /overhangs/);
  rejectMutation(e, x => x.worldgenSurvey.overhangs = [], /overhang/);
  rejectMutation(e, x => x.metrics.riserM = .22, /stair/);
  rejectMutation(e, x => x.worldgenSurvey.entries[0].widthM = 1, /entry/);
});

function living(category, standardId) {
  const e = receipt(category, standardId);
  const human = category === 'races_classes';
  e.metrics.materials = [{ material: 'skin_living', voxelCount: 9950 }, { material: 'eye_cornea', voxelCount: 16 },
    { material: 'eyelid_skin', voxelCount: 34 }];
  e.eyeSockets = [-1, 1].map(sign => ({
    id: sign < 0 ? 'L' : 'R', position: [sign * .05, 1.67, .1], facing: human ? [0, 0, 1] : [sign, 0, 0],
    recessDepthV: 1, catchlights: 1, exposedCorneaVoxels: 8, irisHex: '#d9b651', pupilFillRatio: .5,
    widthV: 4, heightV: 2, backingDepthV: 2,
  }));
  e.anatomy = {
    species: 'horse', archetype: 'quadruped', buriedEyes: 0, duplicateEyes: 0, detachedParts: 0, jointGaps: 0,
    bones: ['root', 'pelvis', 'head', 'jaw', 'neck'], gumBleedVoxels: 0, detachedJawVoxels: 0,
    lengthMeters: 2.5, heightMeters: 1.9, withersMeters: 1.57, bellyToWithersRatio: .5, cannonVoxels: 8,
    ellipsoidRings: 0, steepNeckSlices: 0,
  };
  e.motion = {
    sampleHz: 30, frames: 90, movingBones: 4, actions: ['idle', 'walk', 'run', 'rest', 'attack'],
    gallopPhases: [0, .12, .375, .505], restPolicy: 'standing_doze_primary', idleRootDriftM: .002, idleLegJitterDeg: 2,
    idleLegVelocityDegSec: 16, kneeSignFlips: 0, limitViolations: 0, intersections: 0,
  };
  if (human) {
    const rig = humans.rigAndMaskContract;
    Object.assign(e.anatomy, {
      species: 'human', archetype: 'biped', bones: [...rig.bodyBones, ...rig.facialBones], sockets: rig.baseSockets,
      soleYM: 0, headCrownYM: 1.79, chinYM: 1.565, baselineStatureM: 1.79, weldedOuterVoxels: 0, closedEyeLeaks: 0,
    });
    e.expressionSpec = createDefaultHumanoidExpressionSpec();
    e.motion.actions = ['idle', 'walk', 'raise', 'step'];
  }
  return e;
}

test('living classes enforce species anatomy, actual cornea coverage, eye facing and sampled motion', () => {
  const e = living('creature', 'creature.quadruped.mount');
  accepts(e);
  accepts(living('fauna', 'creature.quadruped'));
  accepts(living('pet', 'creature.quadruped'));
  rejectMutation(e, x => x.eyeSockets[0].facing = [0, 0, 1], /eyes/);
  rejectMutation(e, x => x.metrics.materials[1].material = 'stone', /eyes/);
  rejectMutation(e, x => x.anatomy.cannonVoxels = 5, /cannon/);
  rejectMutation(e, x => x.motion.gallopPhases[1] = 0, /lockstep/);
  rejectMutation(e, x => x.motion.sampleHz = 24, /motion/);
  rejectMutation(e, x => x.motion.idleRootDriftM = .1, /motion/);
  rejectMutation(e, x => x.anatomy.withersMeters = 3.2, /withers/);
});

test('adult stature, rig completeness, expression contract and eye backing are strict', () => {
  const e = living('races_classes', 'humanoid.body');
  accepts(e);
  rejectMutation(e, x => x.anatomy.chinYM = 1.4, /head ratio/);
  rejectMutation(e, x => x.anatomy.bones.pop(), /AvatarRig/);
  rejectMutation(e, x => x.eyeSockets[1].backingDepthV = 1, /eyes/);
  rejectMutation(e, x => x.expressionSpec = {}, /expression/);
});

test('avian pose and flight checks reject leg extrusion and static preening', () => {
  const e = living('fauna', 'creature.avian');
  e.metrics.voxelSizeMeters = .015;
  Object.assign(e.anatomy, { archetype: 'avian_winged', species: 'chicken', heightMeters: .42 });
  Object.assign(e.motion, {
    actions: ['idle', 'rest', 'fly', 'preen', 'attack'], restPolicy: 'ground_brood_sit',
    restLegFoldDirection: 'backward_z_fold', feetAheadOfChestFrames: 0, restVisibleTibiaRatio: .12,
    idleWingWristDeg: 25, preenWingDeg: 20, preenHeadDeg: 28, flyFlapDeg: 45,
  });
  accepts(e);
  rejectMutation(e, x => x.motion.feetAheadOfChestFrames = 1, /avian/);
  rejectMutation(e, x => x.motion.preenWingDeg = 0, /avian/);
  rejectMutation(e, x => x.motion.restLegFoldDirection = 'forward', /avian/);
});

test('domain-specific numeric probes are mandatory independently of the geometry budget', () => {
  const port = { version: 1, ports: [{ id: 'hold', contactLocal: anchor }] };
  for (const [category, extra, metrics] of [
    ['vessel', { atomicSpec: port }, { kineticParts: 1, sweepSamples: 18, sweepCollisions: 0, walkableDeckM2: 6,
      hullLeaks: 0, buoyancyCenterM: [0, 1, 0] }],
    ['furnishing', { atomicSpec: port }, { supportGapM: 0 }],
    ['hair', { mountSlot: 'hair', bone: 'head', variants: ['hair.default', 'hair.under_hat', 'hair.under_helmet'] },
      { headwearPoseFrames: 30, scalpHoles: 0, headwearIntersections: 0 }],
    ['flora', {}, { rootM: anchor, rootDriftM: 0, foliageClusters: 3, flatLeafSheets: 0, sphericalCrowns: 0 }],
    ['biome_wonder', {}, { groundContacts: 12, ovalDisks: 0, halfCylinderCliffs: 0 }],
    ['weather_curtain', { weatherProfile: { mode: 'volumetric_fog' }, previewAdapter: 'fog' },
      { solidFillRatio: .1, opacity: .3, windResponseM: .2 }],
    ['weapon_tool', {}, { gripM: anchor, gripPoseFrames: 20, clippedFrames: 0, gripSlipM: 0 }],
  ]) {
    const e = Object.assign(receipt(category, category === 'hair' ? 'component.hair' : undefined), extra);
    Object.assign(e.metrics, metrics);
    if (category === 'vessel') container(e);
    accepts(e);
    delete e.metrics[Object.keys(metrics)[0]];
    rejects(e, /placement|vehicle|hair|botany|terrain|weather|grip/);
  }
});

test('data-only narrative cannot skip a registered physical preview. Icons require actual uncropped transparent sizes', () => {
  const e = receipt('narrative');
  Object.assign(e, { previewAdapter: 'story', executableState: 'active', nonphysicalSystem: 'story_data', meshCount: 0, voxelCount: 0 });
  delete e.metrics;
  accepts(e);
  rejectMutation(e, x => x.meshCount = 1, /narrative/);
  rejectMutation(e, x => x.id = x.review.entryId = 'c6_enc_black_market_fence', /preview/);
  const id = 'c10_alp_crow_perch_weathered_crag';
  const icon = {
    id, author: 'maker', category: 'ui_icon', sourceEntryId: id, resourceKey: 'crag', projection: 'orthographic',
    yawDeg: 45, pitchDeg: 30, bakedTextCount: 0, bakedOverlayCount: 0,
    review: { entryId: id, reviewer: 'reviewer', verdict: 'pass', views: icons },
  };
  accepts(icon);
  rejectMutation(icon, x => x.review.views[32] = icons[256], /dimensions/);
  rejectMutation(icon, x => x.bakedOverlayCount = 1, /icon/);
});

test('garment pass recomputes the actual fitted mesh, palette counts and pose audit', async () => {
  const { buildHeroBody } = await import('../src/avatar/hero/HeroBody.js');
  const { buildHeroOutfit } = await import('../src/avatar/hero/HeroOutfits.js');
  const { checkHeroWearable } = await import('../scripts/engineering/check-hero-wearable.mjs');
  const body = buildHeroBody();
  const wearable = buildHeroOutfit('lion', body).find(g => g.mountSlot === 'crown');
  const { measurements: actual } = checkHeroWearable(wearable, { body });
  const e = receipt('garment', 'garment.headwear', wearable.id);
  e.wearable = wearable;
  e.hostSlot = wearable.hostSlot;
  Object.assign(e.metrics, {
    voxelCount: actual.voxelCount, materials: actual.materials, visibleBaseColors: actual.visibleBaseColors,
    lods: [1, 2, 4].map(step => ({ vertices: Math.floor(actual.vertexCount / step), drawCalls: actual.drawCalls })),
  });
  accepts(e);
  rejectMutation(e, x => x.metrics.materials[0].material = 'timber', /fitted mesh/);
  e.metrics.fittedLod0 = { ...e.metrics.lods[0], visibleBaseColors: actual.visibleBaseColors };
  e.metrics.lods[0].vertices -= 4;
  accepts(e);
  rejectMutation(e, x => x.metrics.fittedLod0.vertices++, /fitted mesh/);
  rejectMutation(e, x => x.wearable.wearableParts[0].bone = 'foot.R', /wearable/);
});

test('real CLI passes a measured receipt and rejects missing evidence or ambiguous modes without --strict', () => {
  const file = path.join(evidenceRoot, 'receipt.json');
  const run = (...args) => spawnSync(process.execPath, ['scripts/engineering/check-asset-standard.mjs', '--pass', file, '--json', ...args], { encoding: 'utf8' });
  fs.writeFileSync(file, JSON.stringify(receipt('prop')));
  const ok = run();
  assert.equal(ok.status, 0, ok.stderr + ok.stdout);
  assert.equal(JSON.parse(ok.stdout).mode, 'pass');
  assert.equal(run('--check-freeze', 'prop').status, 1);
  fs.writeFileSync(file, JSON.stringify({ id: 'fake', category: 'prop', standardId: 'prop.small' }));
  assert.equal(run().status, 1);
});

test('batch mode checks exact assigned IDs, prohibits shared review images and checks every row', () => {
  const file = path.join(evidenceRoot, 'batch.json');
  const row = id => {
    const e = receipt('prop', 'prop.small', id);
    e.review.sourceSha256 = 'c'.repeat(64);
    return { ...e, packId: 'demo', sourceSha256: e.review.sourceSha256, sourceModule: 'src/content/packs/demo/' + id + '.js' };
  };
  const run = (assignedIds, ...entries) => {
    fs.writeFileSync(file, JSON.stringify({ version: 1, assignedIds, entries }));
    const result = spawnSync(process.execPath, ['scripts/engineering/check-asset-standard.mjs',
      '--pass-manifest', file, '--json'], { encoding: 'utf8' });
    assert.ok(result.stdout, result.stderr);
    return JSON.parse(result.stdout);
  };
  assert.equal(run(['one'], row('one')).ok, true);
  assert.equal(run(['one'], { ...row('one'), sourceSha256: 'd'.repeat(64) }).ok, false);
  assert.equal(run(['one', 'two'], row('one')).ok, false);
  assert.equal(run(['one'], row('one'), row('one')).ok, false);
  assert.match(run(['one', 'two'], row('one'), row('two')).errors.join(' '), /reused/);
  const second = row('two');
  delete second.metrics;
  assert.equal(run(['one', 'two'], row('one'), second).passed, 1);
});
