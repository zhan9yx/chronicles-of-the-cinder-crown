/**
 * @file tests/packs/c8/seasonal_festivals_and_fairs.test.js
 * Unit and contract verification suite for Wave 8 Round C8 Agent 4:
 * `pack_c8_seasonal_festivals_and_fairs` (24 four-season festival, harvest fair,
 * lantern night, and winter solstice scene decorations, interactive market stalls,
 * and walkable architectural pavilions across the Four Kingdoms and Free Territories).
 *
 * Run with:
 *   node --test tests/packs/c8/seasonal_festivals_and_fairs.test.js
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import packDefault, {
  pack,
  C8_FESTIVAL_POLITY_IDS,
  C8_SEASONAL_FESTIVAL_ENTRIES,
} from '../../../src/content/packs/cultures/seasonal_festivals_and_fairs/index.js';
import {
  ASSET_BUDGETS,
  validateAssetPackDescriptor,
  validateNoSmoothPrimitives,
  validateTextHygiene,
} from '../../../src/contracts/validators.js';
import {
  ArchitecturalBuildingBase,
  IsekaiRelicAndGuildArtifactBase,
  PlaceableInteriorFurnishingBase,
  WorldContentRegistry,
} from '../../../src/registry/PolymorphicBaseClasses.js';
import {
  PackLoader,
  registerIntoWorldContentRegistry,
} from '../../../src/content/packs/PackLoader.js';
import { PackRegistry } from '../../../src/content/packs/PackRegistry.js';
import { ResourceScope } from '../../../src/core/ResourceScope.js';
import { auditPackJsSource } from '../../../scripts/engineering/validate-asset-packs.mjs';
import { parseModuleImports } from '../../../scripts/engineering/scan-modules.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');
const PACKS_ROOT = path.join(REPO_ROOT, 'src/content/packs');
const SUBPACK_DIR = path.join(PACKS_ROOT, 'cultures/seasonal_festivals_and_fairs');

const CANONICAL_9_POLITIES = Object.freeze([
  'kingdom_morningstar',
  'commonwealth_copperanvil',
  'concord_emerald_bough',
  'marches_ironthorn',
  'neutral_steppe_nomad_khanate',
  'kingdom_greyharbor_south',
  'neutral_astral_monastic_order',
  'neutral_mistfen_apothecary_coven',
  'neutral_clockwork_relic_expedition',
]);

const EXPECTED_24_NAMES = Object.freeze([
  // 1. 春耕百花祭 (6)
  '春耕彩旗门',
  '百花巡游车',
  '祈年风车架',
  '新茶品茗摊',
  '踏青秋千架',
  '彩绘花篮摊',
  // 2. 夏夜河灯与海港夜市 (6)
  '河灯许愿埠',
  '夏夜烟火架',
  '冰镇果饮摊',
  '街头杂耍台',
  '面具夜市摊',
  '篝火舞会圈',
  // 3. 秋收丰年祭与比武会 (6)
  '丰收麦垛坛',
  '百味试吃桌',
  '射箭套圈摊',
  '新酒开桶台',
  '南瓜灯笼廊',
  '力士角力台',
  // 4. 冬至暖炉会与冰雪灯节 (6)
  '冬至暖炉亭',
  '冰雕琉璃柱',
  '热汤施粥棚',
  '松枝花环门',
  '雪橇礼盒堆',
  '迎新铜钟架',
]);

const FORBIDDEN_EXTERNAL_IP_AND_JARGON_TERMS = Object.freeze([
  'mithril',
  '\u8ff7宫饭',
  'dungeon meshi',
  '猫饭',
  'palico',
  'felyne',
  'monster hunter',
  '怪猎',
  'aincrad',
  'chocobo',
  'moogle',
  'rimuru',
  'bg3',
  'baldur',
  'sword coast',
  'faerun',
  'githyanki',
  'mind flayer',
  'beholder',
  'teyvat',
  'genshin',
  'hyrule',
  'zelda',
  '微体素',
]);

function countDistinctRgbColors(colorFloatArray) {
  const seen = new Set();
  for (let i = 0; i < colorFloatArray.length; i += 3) {
    const r = Math.round(colorFloatArray[i] * 255);
    const g = Math.round(colorFloatArray[i + 1] * 255);
    const b = Math.round(colorFloatArray[i + 2] * 255);
    seen.add((r << 16) | (g << 8) | b);
  }
  return seen.size;
}

function aabbIntersects(a, b) {
  return (
    a.min.x < b.max.x &&
    a.max.x > b.min.x &&
    a.min.y < b.max.y &&
    a.max.y > b.min.y &&
    a.min.z < b.max.z &&
    a.max.z > b.min.z
  );
}

test('1. Contract, domain, 9 polities & i18nKey validation: validateAssetPackDescriptor(pack) passes 100% with 0 errors', () => {
  assert.strictEqual(pack, packDefault);
  assert.equal(pack.contractVersion, 1);
  assert.equal(pack.packId, 'pack_c8_seasonal_festivals_and_fairs');
  assert.equal(pack.packVersion, '1.0.0');
  assert.equal(pack.domain, 'cultures');
  assert.equal(pack.lazyLoadable, true);
  assert.deepEqual(pack.polityIds, CANONICAL_9_POLITIES);
  assert.strictEqual(pack.polityIds, C8_FESTIVAL_POLITY_IDS);
  assert.deepEqual(pack.baseClassesUsed, [
    'PlaceableInteriorFurnishingBase',
    'ArchitecturalBuildingBase',
    'IsekaiRelicAndGuildArtifactBase',
  ]);
  assert.equal(pack.entries.length, 24);
  assert.strictEqual(pack.entries, C8_SEASONAL_FESTIVAL_ENTRIES);

  const validation = validateAssetPackDescriptor(pack);
  assert.equal(
    validation.ok,
    true,
    `Expected 0 contract validation errors, got: ${JSON.stringify(validation.errors, null, 2)}`
  );
  assert.equal(validation.errors.length, 0);

  const seenIds = new Set();
  const seenRecipes = new Set();
  const seenI18nKeys = new Set();
  const countsByBaseClass = {};

  for (const entry of pack.entries) {
    assert.ok(entry.id.startsWith('c8_fest_'), `${entry.id} must start with c8_fest_`);
    assert.equal(entry.domain, 'cultures');
    assert.equal(entry.i18nKey, `pack.c8.cultures.${entry.id}.name`);
    assert.equal(entry.i18nLoreKey, `pack.c8.cultures.${entry.id}.lore`);
    assert.equal(entry.iconRecipe.recipeId, `icon_${entry.id}`);
    assert.ok(entry.iconRecipe.recipeId.startsWith('icon_c8_fest_'));

    assert.equal(seenIds.has(entry.id), false);
    assert.equal(seenRecipes.has(entry.iconRecipe.recipeId), false);
    assert.equal(seenI18nKeys.has(entry.i18nKey), false);
    seenIds.add(entry.id);
    seenRecipes.add(entry.iconRecipe.recipeId);
    seenI18nKeys.add(entry.i18nKey);

    countsByBaseClass[entry.baseClass] = (countsByBaseClass[entry.baseClass] ?? 0) + 1;

    assert.equal(entry.units, 'meter');
    assert.equal(entry.upAxis, '+Y');
    assert.equal(entry.forwardAxis, '+Z');
    assert.equal(entry.pivotOrigin, 'feet_bottom_center');
    assert.deepEqual(entry.pivot, { x: 0, y: 0, z: 0 });

    const cap = ASSET_BUDGETS[entry.category];
    const b = entry.budget;
    assert.equal(b.geometryMode, 'greedy_micro_voxel');
    assert.equal(b.maxPrimitives, cap.maxPrimitives);
    assert.equal(b.maxVertices, cap.maxVertices);
    assert.equal(b.maxDrawCalls, cap.maxDrawCalls);
    assert.equal(b.declaredDrawCalls, 1);
    assert.ok(b.declaredPrimitives > 0 && b.declaredPrimitives <= cap.maxPrimitives);
    assert.ok(b.declaredVertices > 0 && b.declaredVertices <= cap.maxVertices);
    assert.equal(b.usesSmoothPrimitives, false);
    assert.deepEqual(b.geometryPrimitives, [
      'greedy_voxel_quads',
      'stepped_micro_voxel_boxes',
    ]);

    if (entry.category === 'building') {
      assert.equal(entry.baseClass, 'ArchitecturalBuildingBase');
      assert.equal(entry.allowSubmergedBelowZero, true);
      assert.ok(entry.bounds.min.y <= -0.5, `${entry.id} building must have anti-float submerged skirt`);
      assert.ok(
        entry.buildingMeta.doorClearWidthM >= 1.6,
        `${entry.id} doorClearWidthM (${entry.buildingMeta.doorClearWidthM}) must be >= 1.6m`
      );
      assert.equal(entry.buildingMeta.zeroFloatingVoxelsVerified, true);
    } else {
      assert.equal(entry.bounds.min.y, 0, `${entry.id} (${entry.category}) must sit at bounds.min.y === 0`);
    }
  }

  assert.equal(countsByBaseClass.PlaceableInteriorFurnishingBase, 14);
  assert.equal(countsByBaseClass.ArchitecturalBuildingBase, 4);
  assert.equal(countsByBaseClass.IsekaiRelicAndGuildArtifactBase, 6);
});

test('2. Source hygiene & 4-level relative import isolation: auditPackJsSource reports 0 violations and 0 forbidden imports', () => {
  const jsFiles = fs
    .readdirSync(SUBPACK_DIR)
    .filter((f) => f.endsWith('.js') || f.endsWith('.mjs'))
    .sort();

  assert.ok(jsFiles.includes('index.js'));
  assert.equal(jsFiles.length, 4);

  const allowedExternalTargets = new Set([
    'src/registry/PolymorphicBaseClasses.js',
    'src/contracts/validators.js',
    'src/core/VoxelCraftKernel.js',
  ]);

  const smoothWordRegex = /\b(SphereGeometry|CylinderGeometry|ConeGeometry|CapsuleGeometry|TorusGeometry|RingGeometry|CircleGeometry|sphere|cylinder|cone|torus|capsule|ring|circle)\b/;

  for (const fileName of jsFiles) {
    const absPath = path.join(SUBPACK_DIR, fileName);
    const source = fs.readFileSync(absPath, 'utf8');
    const relFromPacks = `cultures/seasonal_festivals_and_fairs/${fileName}`;
    const repoRelPath = `src/content/packs/cultures/seasonal_festivals_and_fairs/${fileName}`;

    const auditErrors = auditPackJsSource(source, relFromPacks, {
      repoRoot: REPO_ROOT,
      repoRelPath,
    });
    assert.deepEqual(
      auditErrors,
      [],
      `auditPackJsSource violations in ${repoRelPath}: ${JSON.stringify(auditErrors)}`
    );

    assert.equal(validateTextHygiene(source, repoRelPath).ok, true);
    assert.equal(validateNoSmoothPrimitives(source, repoRelPath).ok, true);
    assert.equal(source.includes('\u00b7'), false, `${repoRelPath} must contain 0 middle-dot characters`);
    assert.equal(/\bMithril\b/.test(source), false, `${repoRelPath} must not contain \u004dithril`);
    assert.equal(smoothWordRegex.test(source), false, `${repoRelPath} must contain 0 smooth geometry words`);

    const parsed = parseModuleImports(source, repoRelPath, REPO_ROOT);
    for (const imp of [...parsed.staticImports, ...parsed.dynamicImports]) {
      assert.equal(imp.exists, true, `Unresolved import "${imp.specifier}" in ${repoRelPath}`);
      const isLocalSubdir =
        imp.specifier.startsWith('./') &&
        typeof imp.resolved === 'string' &&
        imp.resolved.startsWith('src/content/packs/cultures/seasonal_festivals_and_fairs/');
      const isFourLevelContractOrRegistry =
        imp.specifier.startsWith('../../../../') && allowedExternalTargets.has(imp.resolved);
      assert.equal(
        isLocalSubdir || isFourLevelContractOrRegistry,
        true,
        `Disallowed import "${imp.specifier}" -> "${imp.resolved}" in ${repoRelPath}`
      );
    }
  }
});

test('3. Human naming (2-6 pure Han chars, all 24 <= 5 chars), folk lore (25-60 chars), 100% IP cleanliness & 365-day festivalCalendarMeta', () => {
  assert.deepEqual(
    pack.entries.map((e) => e.name),
    EXPECTED_24_NAMES
  );

  const seasonCounts = { spring: 0, summer: 0, autumn: 0, winter: 0 };
  const hostPolityUnion = new Set();

  for (const entry of pack.entries) {
    assert.ok(
      entry.name.length >= 2 && entry.name.length <= 5,
      `${entry.id} name "${entry.name}" length ${entry.name.length} must be 2..5`
    );
    assert.match(
      entry.name,
      /^[\u4e00-\u9fff]{2,6}$/,
      `${entry.id} name "${entry.name}" must contain pure Chinese characters`
    );

    assert.ok(
      entry.lore.length >= 25 && entry.lore.length <= 60,
      `${entry.id} lore length ${entry.lore.length} must be 25..60: "${entry.lore}"`
    );

    // Verify festivalCalendarMeta contract
    const fm = entry.festivalCalendarMeta;
    assert.ok(fm && typeof fm === 'object', `${entry.id} must declare festivalCalendarMeta`);
    assert.ok(['spring', 'summer', 'autumn', 'winter'].includes(fm.season));
    seasonCounts[fm.season] += 1;

    assert.ok(Array.isArray(fm.calendarWindowDays) && fm.calendarWindowDays.length === 2);
    const [startDay, endDay] = fm.calendarWindowDays;
    assert.ok(
      Number.isInteger(startDay) &&
        Number.isInteger(endDay) &&
        startDay >= 1 &&
        endDay <= 365 &&
        startDay < endDay,
      `${entry.id} invalid calendarWindowDays [${startDay}, ${endDay}]`
    );

    assert.ok(Array.isArray(fm.hostPolityIds) && fm.hostPolityIds.length >= 2);
    for (const pid of fm.hostPolityIds) {
      assert.ok(CANONICAL_9_POLITIES.includes(pid), `Unknown polityId "${pid}" on ${entry.id}`);
      hostPolityUnion.add(pid);
    }

    assert.ok(typeof fm.interactiveActivityId === 'string' && fm.interactiveActivityId.startsWith('act_'));
    assert.ok(typeof fm.townProsperityBoost === 'number' && fm.townProsperityBoost > 0);

    const searchableBlob = [
      entry.id,
      entry.i18nKey,
      entry.i18nLoreKey,
      entry.name,
      entry.nameEn,
      entry.lore,
      fm.interactiveActivityId,
      ...entry.tags,
    ]
      .join(' ')
      .toLowerCase();

    for (const term of FORBIDDEN_EXTERNAL_IP_AND_JARGON_TERMS) {
      assert.equal(
        searchableBlob.includes(term.toLowerCase()),
        false,
        `${entry.id} contains forbidden external IP or dev jargon term "${term}"`
      );
    }
  }

  assert.deepEqual(seasonCounts, { spring: 6, summer: 6, autumn: 6, winter: 6 });
  assert.equal(hostPolityUnion.size, 9, 'All 9 canonical polities must host seasonal festival modules');
});

test('4. WorldContentRegistry, PackLoader, and polymorphic runtime behavior across Furnishing, Building, and Relic/Prop base classes', async () => {
  const registry = new WorldContentRegistry();
  const report = registerIntoWorldContentRegistry(pack, registry);
  assert.equal(report.packId, 'pack_c8_seasonal_festivals_and_fairs');
  assert.equal(report.domain, 'cultures');
  assert.equal(report.registeredCount, 24);
  assert.equal(registry.interiorFurnishings.size, 14);
  assert.equal(registry.buildingArchetypes.size, 4);
  assert.equal(registry.isekaiRelicsAndArtifacts.size, 6);

  for (const entry of pack.entries) {
    const inst = entry.createInstance();
    assert.deepEqual(inst.festivalCalendarMeta, entry.festivalCalendarMeta);

    if (entry.baseClass === 'PlaceableInteriorFurnishingBase') {
      assert.ok(inst instanceof PlaceableInteriorFurnishingBase);
      const fp = inst.getRotatedFootprintBox(2, 3, 1);
      assert.equal(fp.occupiedCells.length, inst.footprintW * inst.footprintD);
    } else if (entry.baseClass === 'ArchitecturalBuildingBase') {
      assert.ok(inst instanceof ArchitecturalBuildingBase);
      assert.equal(inst.stories, 1);
      // Walkthrough doorway clearance check against colliders at player torso box [-0.75..0.75, 0.1..2.2, -0.5..0.5]
      const playerWalkBox = {
        min: { x: -0.75, y: 0.1, z: -0.5 },
        max: { x: 0.75, y: 2.2, z: 0.5 },
      };
      for (const col of entry.colliders) {
        assert.equal(
          aabbIntersects(col.bounds, playerWalkBox),
          false,
          `${entry.id} collider ${col.id} blocks central 1.6m+ walkthrough doorway`
        );
      }
    } else {
      assert.ok(inst instanceof IsekaiRelicAndGuildArtifactBase);
      const unappraised = inst.inspectArtifactView(false);
      const appraised = inst.inspectArtifactView(true);
      assert.ok(unappraised.displayNameZh.length <= 10);
      assert.equal(appraised.displayNameZh, entry.name);
      assert.equal(appraised.isCursed, false);
    }
  }

  const packRegistry = new PackRegistry({
    manifest: {
      schemaVersion: 1,
      contractVersion: 1,
      packs: [
        {
          packId: pack.packId,
          domain: pack.domain,
          modulePath: './cultures/seasonal_festivals_and_fairs/index.js',
          loader: async () => ({ pack, default: pack }),
        },
      ],
    },
  });
  const loader = new PackLoader({ registry: packRegistry, sessionId: 'test_c8_seasonal_festivals' });
  const loadedRecord = await loader.loadPack(pack.packId);
  assert.equal(loadedRecord.loaded.instances.length, 24);
  loader.dispose();
  assert.equal(loader.disposed, true);
});

test('5. buildVisual(ctx) verifies buffers.length === 1, distinctColors >= 10, 6-BFS 0 floating voxels, grounded/skirt bounds, outward normals & zero-leak dispose()', () => {
  const scope = new ResourceScope('test_c8_festivals_visual_scope');
  const sharedMaterials = {
    voxel_cultures_seasonal_festival_shared: {
      key: 'voxel_cultures_seasonal_festival_shared',
      shared: true,
    },
  };

  const handles = [];

  for (const entry of pack.entries) {
    const handle = entry.buildVisual({
      scope,
      variantSeed: 0,
      prosperityState: 'flourishing',
      sharedMaterials,
    });
    handles.push(handle);

    assert.equal(handle.assetId, entry.id);
    assert.equal(handle.disposed, false);
    assert.ok(Array.isArray(handle.buffers));
    assert.equal(handle.buffers.length, 1, `${entry.id} must merge into single vertex-colored buffer`);
    assert.equal(handle.object3D.buffers.length, 1);
    assert.equal(handle.object3D.children.length, 1);

    const stats = handle.object3D.stats;
    assert.equal(handle.craftTier, 'v2_sculpted');
    assert.equal(stats.hasBakedAO, true);
    assert.equal(stats.drawCalls, 1);
    assert.equal(stats.usesSmoothPrimitives, false);
    assert.equal(stats.floatingVoxelsPruned, 0, `${entry.id} must have 0 floating voxels`);
    assert.equal(stats.zeroFloatingVoxelsVerified, true);
    assert.deepEqual(handle.object3D.bounds, entry.bounds);

    if (entry.category === 'building') {
      assert.equal(handle.object3D.bounds.min.y, -0.84);
    } else {
      assert.equal(handle.object3D.bounds.min.y, 0);
    }

    assert.equal(stats.primitiveCount, entry.budget.declaredPrimitives);
    assert.ok(stats.primitiveCount <= entry.budget.maxPrimitives);
    assert.equal(stats.vertexCount, entry.budget.declaredVertices);
    assert.ok(stats.vertexCount > 0 && stats.vertexCount <= entry.budget.maxVertices);

    // Rich festive palette gate: distinctColors >= 10 on every single entry
    const buf = handle.buffers[0];
    const actualDistinctColors = countDistinctRgbColors(buf.colors);
    assert.equal(stats.distinctColors, actualDistinctColors);
    assert.ok(
      actualDistinctColors >= 10,
      `${entry.id} (${entry.name}) expected >= 10 distinct festive RGB colors, got ${actualDistinctColors}`
    );

    // Outward right-handed triangle normal winding check
    const pos = buf.positions;
    const nrm = buf.normals;
    const idx = buf.indices;
    for (let t = 0; t < idx.length; t += 3) {
      const i0 = idx[t] * 3;
      const i1 = idx[t + 1] * 3;
      const i2 = idx[t + 2] * 3;
      const ux = pos[i1] - pos[i0];
      const uy = pos[i1 + 1] - pos[i0 + 1];
      const uz = pos[i1 + 2] - pos[i0 + 2];
      const vx = pos[i2] - pos[i0];
      const vy = pos[i2 + 1] - pos[i0 + 1];
      const vz = pos[i2 + 2] - pos[i0 + 2];
      const cx = uy * vz - uz * vy;
      const cy = uz * vx - ux * vz;
      const cz = ux * vy - uy * vx;
      const dot = cx * nrm[i0] + cy * nrm[i0 + 1] + cz * nrm[i0 + 2];
      assert.ok(dot > 0, `Inward or degenerate triangle on ${entry.id}`);
    }
  }

  assert.equal(scope.getStats().activeHandles, 24);

  // Idempotent single-handle release
  handles[0].dispose();
  handles[0].dispose();
  assert.equal(handles[0].disposed, true);
  assert.equal(handles[0].buffers.length, 0);
  assert.equal(scope.getStats().activeHandles, 23);

  // Full ResourceScope release
  scope.dispose();
  assert.equal(scope.disposed, true);
  assert.equal(scope.getStats().activeHandles, 0);
  assert.equal(scope.getStats().totalEstimatedGpuBytes, 0);

  for (const h of handles) {
    assert.equal(h.disposed, true);
    assert.equal(h.buffers.length, 0);
    const geom = h.object3D.children[0].geometry;
    assert.equal(geom.disposed, true);
    assert.equal(geom.attributes.position.array.length, 0);
    assert.equal(geom.index.array.length, 0);
  }
});
