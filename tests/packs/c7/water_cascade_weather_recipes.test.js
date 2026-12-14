/**
 * @file tests/packs/c7/water_cascade_weather_recipes.test.js
 * Contract, source-hygiene, copy/IP gate, i18nKey stability, physical parameter
 * range, and stepped micro-voxel marker verification suite for Wave 7 Round C7
 * Agent 4 (`pack_c7_water_cascade_weather_recipes`, 24 entries).
 */

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import { scanSourceForCopyAndIp } from '../../../scripts/engineering/check-copy-and-ip.mjs';
import { auditPackJsSource } from '../../../scripts/engineering/validate-asset-packs.mjs';
import { registerIntoWorldContentRegistry } from '../../../src/content/packs/PackLoader.js';
import defaultPack, {
  ATMOSPHERE_PARTICLE_RECIPE_ENTRIES,
  CASCADE_MIST_RECIPE_ENTRIES,
  PACK_ID,
  WATER_FLOW_RECIPE_ENTRIES,
  pack,
} from '../../../src/content/packs/weather_curtains/water_cascade_weather_recipes/index.js';
import { validateAssetPackDescriptor } from '../../../src/contracts/validators.js';
import { ResourceScope } from '../../../src/core/ResourceScope.js';
import {
  VolumetricWeatherCurtainProfileBase,
  WorldContentRegistry,
} from '../../../src/registry/PolymorphicBaseClasses.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');
const PACK_DIR = path.join(
  REPO_ROOT,
  'src/content/packs/weather_curtains/water_cascade_weather_recipes'
);

const EXPECTED_WATER_NAMES = [
  '急流河道谱',
  '静谧深湖谱',
  '腐殖沼泽谱',
  '硫磺温泉谱',
  '浅滩海湾谱',
  '暗河荧光谱',
  '冰封裂隙谱',
  '河口咸淡谱',
];

const EXPECTED_CASCADE_NAMES = [
  '双叠白水瀑',
  '断崖轰鸣瀑',
  '苔岩细流瀑',
  '溶洞暗河瀑',
  '地热蒸汽瀑',
  '冰凌垂挂瀑',
];

const EXPECTED_ATMOSPHERE_NAMES = [
  '春谷晨雾谱',
  '夏夜流萤谱',
  '秋林落叶谱',
  '冬岭吹雪谱',
  '火山浮灰谱',
  '落樱花瓣谱',
  '海港咸雾谱',
  '松林金霭谱',
  '沼地夜瘴谱',
  '晴空浮尘谱',
];

const FORBIDDEN_SMOOTH_WORD_REGEX =
  /\b(?:sphere|cylinder|cone|torus|torusknot|capsule|lathe|tube|ring|circle)\b/i;

function isHex24(v) {
  return Number.isInteger(v) && v >= 0 && v <= 0xffffff;
}

test('pack_c7_water_cascade_weather_recipes passes validateAssetPackDescriptor 100% with stable i18nKeys and plain naming', () => {
  assert.equal(defaultPack, pack);
  assert.equal(PACK_ID, 'pack_c7_water_cascade_weather_recipes');
  assert.equal(pack.contractVersion, 1);
  assert.equal(pack.packId, 'pack_c7_water_cascade_weather_recipes');
  assert.equal(pack.domain, 'weather_curtains');
  assert.equal(pack.lazyLoadable, true);
  assert.equal(pack.entries.length, 24);
  assert.equal(WATER_FLOW_RECIPE_ENTRIES.length, 8);
  assert.equal(CASCADE_MIST_RECIPE_ENTRIES.length, 6);
  assert.equal(ATMOSPHERE_PARTICLE_RECIPE_ENTRIES.length, 10);

  assert.deepEqual(
    WATER_FLOW_RECIPE_ENTRIES.map((e) => e.name),
    EXPECTED_WATER_NAMES
  );
  assert.deepEqual(
    CASCADE_MIST_RECIPE_ENTRIES.map((e) => e.name),
    EXPECTED_CASCADE_NAMES
  );
  assert.deepEqual(
    ATMOSPHERE_PARTICLE_RECIPE_ENTRIES.map((e) => e.name),
    EXPECTED_ATMOSPHERE_NAMES
  );

  const validation = validateAssetPackDescriptor(pack);
  assert.equal(
    validation.ok,
    true,
    `Expected 0 validation errors, got: ${JSON.stringify(validation.errors)}`
  );
  assert.equal(validation.errors.length, 0);

  const hanzi2To6 = /^[\u4e00-\u9fff]{2,6}$/;
  const seenIds = new Set();
  const seenIcons = new Set();

  for (const entry of pack.entries) {
    assert.equal(entry.domain, 'weather_curtains');
    assert.equal(entry.category, 'weather_curtain');
    assert.equal(entry.baseClass, 'VolumetricWeatherCurtainProfileBase');
    assert.ok(entry.id.startsWith('c7_atmo_'));
    assert.ok(entry.iconRecipe.recipeId.startsWith('icon_c7_atmo_'));
    assert.equal(seenIds.has(entry.id), false);
    assert.equal(seenIcons.has(entry.iconRecipe.recipeId), false);
    seenIds.add(entry.id);
    seenIcons.add(entry.iconRecipe.recipeId);

    assert.equal(entry.i18nKey, `pack.c7.weather_curtains.${entry.id}.name`);
    assert.equal(entry.i18nLoreKey, `pack.c7.weather_curtains.${entry.id}.lore`);
    assert.ok(hanzi2To6.test(entry.name), `${entry.id}: name "${entry.name}" must be 2-6 Hanzi`);
    assert.ok(
      entry.lore.length >= 25 && entry.lore.length <= 60,
      `${entry.id}: lore length ${entry.lore.length} must be in [25, 60]`
    );
    assert.equal(entry.bounds.min.y, 0);
    assert.equal(entry.budget.usesSmoothPrimitives, false);
    assert.equal(entry.budget.maxPrimitives, 32);
    assert.equal(entry.budget.maxVertices, 1600);
    assert.equal(entry.budget.maxDrawCalls, 2);
    assert.equal(entry.budget.voxelSizeMeters, 0.025);
    assert.ok(entry.budget.voxelSizeMeters <= 0.035);

    const serialized = JSON.stringify(entry);
    assert.equal(
      FORBIDDEN_SMOOTH_WORD_REGEX.test(serialized),
      false,
      `${entry.id}: forbidden smooth geometry word in serialized descriptor`
    );
  }
});

test('auditPackJsSource and check-copy-and-ip scan all pack JS modules with 0 errors and 0 warnings', () => {
  const jsFiles = fs
    .readdirSync(PACK_DIR)
    .filter((name) => name.endsWith('.js'))
    .sort();

  assert.ok(jsFiles.includes('index.js'));
  assert.ok(jsFiles.length >= 3);

  for (const fileName of jsFiles) {
    const absPath = path.join(PACK_DIR, fileName);
    const source = fs.readFileSync(absPath, 'utf8');
    const relFromPacks = `weather_curtains/water_cascade_weather_recipes/${fileName}`;
    const repoRelPath = `src/content/packs/weather_curtains/water_cascade_weather_recipes/${fileName}`;

    const hygieneErrors = auditPackJsSource(source, relFromPacks, {
      repoRoot: REPO_ROOT,
      repoRelPath,
    });
    assert.deepEqual(
      hygieneErrors,
      [],
      `Expected 0 auditPackJsSource errors in ${repoRelPath}, got ${JSON.stringify(hygieneErrors)}`
    );

    const copyIpIssues = scanSourceForCopyAndIp(source, repoRelPath);
    assert.deepEqual(
      copyIpIssues,
      [],
      `Expected 0 copy/IP errors or warnings in ${repoRelPath}, got ${JSON.stringify(copyIpIssues)}`
    );

    assert.equal(source.includes('\u00b7'), false);
    assert.equal(
      FORBIDDEN_SMOOTH_WORD_REGEX.test(source),
      false,
      `${repoRelPath} must contain zero smooth geometry words`
    );
  }
});

test('all 24 waterFlowRecipe, cascadeMistRecipe, and atmosphereParticleRecipe entries satisfy physical W7-A ranges', async () => {
  // 1. 8 Water Flow Map & Optical Palette Recipes
  for (const entry of WATER_FLOW_RECIPE_ENTRIES) {
    const wf = entry.waterFlowRecipe;
    assert.ok(wf && typeof wf === 'object', `${entry.id}: missing waterFlowRecipe`);
    assert.ok(typeof wf.waterArchetype === 'string' && wf.waterArchetype.length >= 4);
    assert.ok(wf.flowSpeedMps >= 0.02 && wf.flowSpeedMps <= 10.0);
    assert.ok(wf.flowDirectionVariance >= 0 && wf.flowDirectionVariance <= 1.0);
    assert.ok(Number.isInteger(wf.turbulenceOctaves) && wf.turbulenceOctaves >= 1 && wf.turbulenceOctaves <= 6);
    assert.ok(wf.shoreFoamWidthM >= 0 && wf.shoreFoamWidthM <= 5.0);
    assert.ok(wf.refractionIndex >= 1.3 && wf.refractionIndex <= 1.45);
    assert.ok(isHex24(wf.shallowColorHex));
    assert.ok(isHex24(wf.deepColorHex));
    assert.ok(isHex24(wf.foamColorHex));
    assert.ok(wf.absorptionPerMeter > 0 && wf.absorptionPerMeter <= 4.0);
    assert.ok(wf.causticsStrength >= 0 && wf.causticsStrength <= 1.0);
    assert.ok(wf.surfaceRippleScale > 0 && wf.surfaceRippleScale <= 4.0);
  }

  // 2. 6 Multi-Tier Waterfall Cascade & Plunge-Mist Recipes
  for (const entry of CASCADE_MIST_RECIPE_ENTRIES) {
    const cm = entry.cascadeMistRecipe;
    assert.ok(cm && typeof cm === 'object', `${entry.id}: missing cascadeMistRecipe`);
    assert.ok(Number.isInteger(cm.tierCount) && cm.tierCount >= 1 && cm.tierCount <= 6);
    assert.ok(cm.totalDropHeightM >= 2.0 && cm.totalDropHeightM <= 80.0);
    assert.ok(cm.crestVelocityMps >= 0.5 && cm.crestVelocityMps <= 15.0);
    assert.ok(cm.whitewaterRatio >= 0.1 && cm.whitewaterRatio <= 1.0);
    assert.ok(cm.plungePoolFoamRadiusM >= 0.5 && cm.plungePoolFoamRadiusM <= 20.0);
    assert.ok(cm.mistPlumeHeightM >= 0.5 && cm.mistPlumeHeightM <= 30.0);
    assert.ok(cm.mistDriftSpeedMps >= 0.1 && cm.mistDriftSpeedMps <= 10.0);
    assert.ok(cm.mistOpacity > 0 && cm.mistOpacity <= 1.0);
    assert.ok(cm.dropletVoxelSizeM >= 0.02 && cm.dropletVoxelSizeM <= 0.2);
  }

  // 3. 10 Four-Season Height Fog & GPU Atmospheric Particle Recipes
  const validSeasons = new Set(['spring', 'summer', 'autumn', 'winter', 'aseasonal']);
  for (const entry of ATMOSPHERE_PARTICLE_RECIPE_ENTRIES) {
    const ap = entry.atmosphereParticleRecipe;
    assert.ok(ap && typeof ap === 'object', `${entry.id}: missing atmosphereParticleRecipe`);
    assert.ok(validSeasons.has(ap.seasonTag), `${entry.id}: invalid seasonTag ${ap.seasonTag}`);

    const hf = ap.heightFog;
    assert.ok(hf && typeof hf === 'object');
    assert.ok(Number.isFinite(hf.baseElevationM) && hf.baseElevationM >= -20 && hf.baseElevationM <= 100);
    assert.ok(hf.falloffPerMeter > 0 && hf.falloffPerMeter <= 1.0);
    assert.ok(hf.maxDensity > 0 && hf.maxDensity <= 1.0);
    assert.ok(isHex24(hf.inscatterHex));
    assert.ok(isHex24(hf.horizonBlendHex));

    const gp = ap.gpuParticles;
    assert.ok(gp && typeof gp === 'object');
    assert.ok(typeof gp.emitterKind === 'string' && gp.emitterKind.length >= 4);
    assert.ok(Number.isInteger(gp.maxActiveQuads) && gp.maxActiveQuads >= 100 && gp.maxActiveQuads <= 5000);
    assert.ok(gp.spawnRatePerSec > 0 && gp.spawnRatePerSec <= 2000);
    assert.ok(gp.velocityMinMps >= 0 && gp.velocityMaxMps > gp.velocityMinMps);
    assert.ok(gp.flutterFreqHz >= 0 && gp.flutterFreqHz <= 10.0);
    assert.ok(gp.quadSizeMeters >= 0.02 && gp.quadSizeMeters <= 0.5);
    assert.ok(Array.isArray(gp.colorRampHex) && gp.colorRampHex.length >= 2 && gp.colorRampHex.every(isHex24));
    assert.ok(gp.emissiveStrength >= 0 && gp.emissiveStrength <= 2.5);
  }

  // Registry registration & lazy load lifecycle
  const registry = new WorldContentRegistry();
  const report = registerIntoWorldContentRegistry(pack, registry);
  assert.equal(report.registeredCount, 24);
  assert.equal(report.byBaseClass.VolumetricWeatherCurtainProfileBase, 24);

  const scope = new ResourceScope('test_c7_atmo_load');
  const loaded = await pack.load(scope);
  assert.equal(loaded.instances.length, 24);
  for (const inst of loaded.instances) {
    assert.ok(inst instanceof VolumetricWeatherCurtainProfileBase);
    assert.ok(inst.i18nKey.startsWith('pack.c7.weather_curtains.c7_atmo_'));
  }
  scope.dispose();
  assert.equal(loaded.disposed, true);
});

test('buildVisual constructs y=0 grounded stepped micro-voxel preview markers within weather_curtain budget and disposes cleanly', () => {
  const scope = new ResourceScope('test_c7_atmo_visuals');
  const handles = [];

  for (const entry of pack.entries) {
    const handle = entry.buildVisual({ scope });
    handles.push(handle);

    assert.equal(handle.assetId, entry.id);
    assert.equal(handle.disposed, false);

    const ud = handle.object3D.userData;
    assert.equal(handle.craftTier, 'v2_sculpted');
    assert.equal(ud.hasBakedAO, true);
    assert.equal(ud.zeroFloatingVoxelsVerified, true);
    assert.equal(ud.floatingVoxelCount, 0);
    assert.equal(ud.computedBounds.min.y, 0);
    assert.equal(ud.i18nKey, entry.i18nKey);
    assert.equal(ud.i18nLoreKey, entry.i18nLoreKey);

    assert.ok(
      ud.primitiveCount >= 6 &&
        ud.primitiveCount <= entry.budget.declaredPrimitives &&
        ud.primitiveCount <= 32,
      `${entry.id}: primitiveCount ${ud.primitiveCount} exceeded cap 32`
    );
    assert.ok(
      ud.vertexCount >= 60 &&
        ud.vertexCount <= entry.budget.declaredVertices &&
        ud.vertexCount <= 1600,
      `${entry.id}: vertexCount ${ud.vertexCount} exceeded cap 1600`
    );
    assert.ok(ud.drawCallCount >= 1 && ud.drawCallCount <= 2);
    assert.equal(handle.object3D.children.length, ud.drawCallCount);

    for (const corner of ['min', 'max']) {
      for (const axis of ['x', 'y', 'z']) {
        assert.ok(
          Math.abs(ud.computedBounds[corner][axis] - entry.bounds[corner][axis]) <= 1e-3,
          `${entry.id}: computedBounds.${corner}.${axis} (${ud.computedBounds[corner][axis]}) != declared (${entry.bounds[corner][axis]})`
        );
      }
    }
  }

  const disposeReport = scope.dispose();
  assert.equal(disposeReport.errors.length, 0);
  for (const handle of handles) {
    assert.equal(handle.disposed, true);
    assert.equal(handle.object3D.children.length, 0);
  }
});
