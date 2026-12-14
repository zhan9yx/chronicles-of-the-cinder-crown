/**
 * @file tests/packs/c6/mh_monster_ecology_parts.test.js
 * Contract, hygiene, IP cleanliness, 1-to-1 ecology pairing, V2 Baked-AO micro-voxel anatomy,
 * and zero-leak lifecycle suite for Round C6 — Agent 4 (`pack_c6_mh_monster_ecology_parts`).
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import defaultPack, { pack } from '../../../src/content/packs/monsters/mh_monster_ecology_parts/index.js';
import {
  validateAssetPackDescriptor,
  validateNoSmoothPrimitives,
  validateTextHygiene,
} from '../../../src/contracts/validators.js';
import { registerIntoWorldContentRegistry } from '../../../src/content/packs/PackLoader.js';
import { ResourceScope } from '../../../src/core/ResourceScope.js';
import {
  IsekaiMonsterEcologyArchetypeBase,
  IsekaiRelicAndGuildArtifactBase,
  WorldContentRegistry,
} from '../../../src/registry/PolymorphicBaseClasses.js';
import { auditPackJsSource } from '../../../scripts/engineering/validate-asset-packs.mjs';
import { parseModuleImports } from '../../../scripts/engineering/scan-modules.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');
const PACK_DIR = path.join(REPO_ROOT, 'src/content/packs/monsters/mh_monster_ecology_parts');

const LOCKED_24_MONSTER_ECOLOGY_PAIRS = [
  { slug: 'cragback_lizard', monsterZh: '岩背巨蜥', partZh: '巨蜥锤尾', partKind: 'carvable_trophy' },
  { slug: 'frosthorn_stag', monsterZh: '霜角古鹿', partZh: '古鹿霜角', partKind: 'carvable_trophy' },
  { slug: 'redscale_wyvern', monsterZh: '赤鳞飞龙', partZh: '飞龙赤鳞', partKind: 'carvable_trophy' },
  { slug: 'mire_king_crab', monsterZh: '沼泥蟹王', partZh: '蟹王巨螯', partKind: 'carvable_trophy' },
  { slug: 'prism_beetle', monsterZh: '晶壳甲虫', partZh: '甲虫晶壳', partKind: 'carvable_trophy' },
  { slug: 'shadow_strigibear', monsterZh: '影翼枭熊', partZh: '枭熊爪痕', partKind: 'field_track' },
  { slug: 'thunder_mane_lion', monsterZh: '雷鬃山狮', partZh: '山狮雷鬃', partKind: 'carvable_trophy' },
  { slug: 'magmacore_tortoise', monsterZh: '熔核铁龟', partZh: '铁龟熔核', partKind: 'carvable_trophy' },
  { slug: 'thorn_sand_scorpion', monsterZh: '棘尾沙蝎', partZh: '沙蝎毒针', partKind: 'carvable_trophy' },
  { slug: 'mist_scythe_mantis', monsterZh: '雾镰螳螂', partZh: '螳螂前镰', partKind: 'carvable_trophy' },
  { slug: 'gale_crest_hawk', monsterZh: '青羽岚鹰', partZh: '岚鹰风翎', partKind: 'carvable_trophy' },
  { slug: 'obsidian_boar', monsterZh: '黑曜野猪', partZh: '野猪泥蹄', partKind: 'field_track' },
  { slug: 'silversilk_spider', monsterZh: '银丝洞蛛', partZh: '洞蛛丝茧', partKind: 'field_track' },
  { slug: 'mossback_bear', monsterZh: '苔背岩熊', partZh: '岩熊厚掌', partKind: 'carvable_trophy' },
  { slug: 'venomcrest_salamander', monsterZh: '毒冠火蜥', partZh: '火蜥毒腺', partKind: 'carvable_trophy' },
  { slug: 'goldhorn_sandwyrm', monsterZh: '金角沙蛟', partZh: '沙蛟金角', partKind: 'carvable_trophy' },
  { slug: 'abyss_lantern_shark', monsterZh: '深海灯鲛', partZh: '灯鲛荧球', partKind: 'carvable_trophy' },
  { slug: 'whitefur_snow_ape', monsterZh: '白毛雪猿', partZh: '雪猿拳印', partKind: 'field_track' },
  { slug: 'ironscale_pangolin', monsterZh: '铁甲穿山', partZh: '穿山铁鳞', partKind: 'carvable_trophy' },
  { slug: 'gloomglow_medusa', monsterZh: '幽荧浮母', partZh: '浮母魔核', partKind: 'carvable_trophy' },
  { slug: 'redhorn_aurochs', monsterZh: '赤角蛮牛', partZh: '蛮牛赤角', partKind: 'carvable_trophy' },
  { slug: 'greywing_stonebeast', monsterZh: '灰翼石兽', partZh: '石兽翼骨', partKind: 'carvable_trophy' },
  { slug: 'sandstone_boa', monsterZh: '砂岩土蟒', partZh: '土蟒蜕皮', partKind: 'field_track' },
  { slug: 'jadescale_waterbeast', monsterZh: '翠鳞水兽', partZh: '水兽巢卵', partKind: 'field_track' },
];

const FORBIDDEN_EXTERNAL_IP_TERMS = [
  'rathalos',
  'rathian',
  'nergigante',
  'zinogre',
  'tigrex',
  'diablos',
  'lagiacrus',
  'gore magala',
  'fatalis',
  'owlbear',
  'beholder',
  'mind flayer',
  'illithid',
  'githyanki',
  'displacer beast',
  'aincrad',
  'chocobo',
  'moogle',
  'rimuru',
  'dungeon meshi',
  '雄火龙',
  '雌火龙',
  '灭尽龙',
  '雷狼龙',
  '轰龙',
  '角龙',
  '海龙',
  '黑蚀龙',
  '眼魔',
  '\u593a心魔',
  '\u5409斯洋基',
  '\u9646行鸟',
  '莫古力',
  '利姆鲁',
  '\u8ff7宫饭',
];

function collectJsFilesRecursive(dirPath) {
  const out = [];
  for (const item of fs.readdirSync(dirPath, { withFileTypes: true })) {
    const abs = path.join(dirPath, item.name);
    if (item.isDirectory()) {
      out.push(...collectJsFilesRecursive(abs));
    } else if (item.isFile() && item.name.endsWith('.js')) {
      out.push(abs);
    }
  }
  return out.sort();
}

test('pack_c6_mh_monster_ecology_parts passes validateAssetPackDescriptor 100% with 48 domain=monsters entries', () => {
  assert.equal(pack, defaultPack);
  const validation = validateAssetPackDescriptor(pack);
  assert.equal(
    validation.ok,
    true,
    `Expected 0 contract errors, got: ${JSON.stringify(validation.errors, null, 2)}`
  );
  assert.equal(validation.errors.length, 0);

  assert.equal(pack.contractVersion, 1);
  assert.equal(pack.packId, 'pack_c6_mh_monster_ecology_parts');
  assert.equal(pack.packVersion, '1.0.0');
  assert.equal(pack.domain, 'monsters');
  assert.equal(pack.lazyLoadable, true);
  assert.equal(pack.polityIds.length, 9);
  assert.deepEqual(pack.baseClassesUsed, [
    'IsekaiMonsterEcologyArchetypeBase',
    'IsekaiRelicAndGuildArtifactBase',
  ]);
  assert.equal(pack.entries.length, 48);

  for (const entry of pack.entries) {
    assert.equal(entry.domain, 'monsters', `entry.domain must be 'monsters' on ${entry.id}`);
    assert.ok(entry.id.startsWith('c6_mhe_'), `entry.id must start with c6_mhe_ on ${entry.id}`);
    assert.equal(entry.iconRecipe.recipeId, `icon_${entry.id}`);
    assert.ok(entry.iconRecipe.recipeId.startsWith('icon_c6_mhe_'));
    assert.equal(entry.units, 'meter');
    assert.equal(entry.upAxis, '+Y');
    assert.equal(entry.forwardAxis, '+Z');
    assert.equal(entry.pivotOrigin, 'feet_bottom_center');
    assert.deepEqual(entry.pivot, { x: 0, y: 0, z: 0 });
    assert.equal(entry.bounds.min.y, 0, `bounds.min.y must be 0 on ${entry.id}`);
    assert.ok(entry.budget.voxelSizeMeters <= 0.075, `voxelSizeMeters (${entry.budget.voxelSizeMeters}) exceeds 0.075m on ${entry.id}`);
    if (entry.creatureMeta) {
      assert.equal(entry.creatureMeta.voxelSizeMeters, entry.budget.voxelSizeMeters);
    }
    assert.equal(entry.budget.geometryMode, 'greedy_micro_voxel');
    assert.equal(entry.budget.usesSmoothPrimitives, false);
    assert.deepEqual(entry.budget.geometryPrimitives, [
      'greedy_voxel_quads',
      'stepped_micro_voxel_boxes',
    ]);
  }
});

test('auditPackJsSource and strict 4-level import isolation pass with 0 violations across all subpack JS files', () => {
  const jsFiles = collectJsFilesRecursive(PACK_DIR);
  assert.equal(jsFiles.length, 4);

  const allowedSharedImports = new Set([
    'src/registry/PolymorphicBaseClasses.js',
    'src/contracts/validators.js',
    'src/core/VoxelCraftKernel.js',
  ]);

  for (const absFile of jsFiles) {
    const source = fs.readFileSync(absFile, 'utf8');
    const relFromPacks = path.relative(path.join(REPO_ROOT, 'src/content/packs'), absFile).split(path.sep).join('/');
    const repoRelPath = path.relative(REPO_ROOT, absFile).split(path.sep).join('/');

    const violations = auditPackJsSource(source, relFromPacks, {
      repoRoot: REPO_ROOT,
      repoRelPath,
    });
    assert.deepEqual(
      violations,
      [],
      `auditPackJsSource violations in ${repoRelPath}: ${JSON.stringify(violations)}`
    );

    const hygiene = validateTextHygiene(source, repoRelPath);
    assert.equal(hygiene.ok, true, JSON.stringify(hygiene.errors));
    assert.equal(source.includes('\u00b7'), false, `${repoRelPath} must contain zero middle-dot characters`);

    const smoothCheck = validateNoSmoothPrimitives(source, repoRelPath);
    assert.equal(smoothCheck.ok, true, JSON.stringify(smoothCheck.errors));

    const parsedImports = parseModuleImports(source, repoRelPath, REPO_ROOT);
    assert.equal(parsedImports.dynamicImports.length, 0);
    for (const imp of parsedImports.staticImports) {
      assert.ok(imp.resolved, `Unresolved import "${imp.specifier}" in ${repoRelPath}`);
      const isSameSubpack = imp.resolved.startsWith('src/content/packs/monsters/mh_monster_ecology_parts/');
      const isAllowedShared = allowedSharedImports.has(imp.resolved);
      assert.equal(
        isSameSubpack || isAllowedShared,
        true,
        `Forbidden import "${imp.resolved}" (${imp.specifier}) in ${repoRelPath}`
      );
    }
  }
});

test('all 48 entries enforce 2-6 CJK name length, 25-60 char grounded lore length, and 100% original IP cleanliness', () => {
  const pureCjk2To6Regex = /^[\u4e00-\u9fff]{2,6}$/;

  for (const entry of pack.entries) {
    assert.equal(
      pureCjk2To6Regex.test(entry.name),
      true,
      `entry.name "${entry.name}" (${entry.id}) must be 2-6 pure Chinese characters without spaces or punctuation`
    );
    assert.ok(
      entry.lore.length >= 25 && entry.lore.length <= 60,
      `entry.lore length (${entry.lore.length}) on ${entry.id} must be within [25, 60]: "${entry.lore}"`
    );

    const combinedText = [
      entry.id,
      entry.name,
      entry.nameEn,
      entry.lore,
      ...entry.tags,
    ]
      .join(' | ')
      .toLowerCase();

    for (const forbidden of FORBIDDEN_EXTERNAL_IP_TERMS) {
      assert.equal(
        combinedText.includes(forbidden.toLowerCase()),
        false,
        `Forbidden external IP term "${forbidden}" detected in ${entry.id}`
      );
    }
  }

  const strigibear = pack.entries.find((e) => e.id === 'c6_mhe_shadow_strigibear');
  assert.ok(strigibear);
  assert.equal(strigibear.name, '影翼枭熊');
  assert.equal(strigibear.nameEn, 'Shadowwing Strigibear');

  const pangolin = pack.entries.find((e) => e.id === 'c6_mhe_ironscale_pangolin');
  assert.ok(pangolin);
  assert.equal(pangolin.name, '铁甲穿山');
  assert.equal(pangolin.nameEn, 'Ironscale Pangolin Beast');
});

test('24 monsters and 24 tracks/trophies pair 1-to-1 via locked monsterSlug and register cleanly into WorldContentRegistry', async () => {
  const monsters = pack.entries.filter((e) => e.category === 'creature');
  const partsAndTracks = pack.entries.filter((e) => e.category === 'relic' || e.category === 'prop');

  assert.equal(monsters.length, 24);
  assert.equal(partsAndTracks.length, 24);

  const monsterBySlug = new Map();
  for (const m of monsters) {
    assert.ok(m.ecologyMeta, `${m.id} missing ecologyMeta`);
    assert.ok(m.ecologyMeta.monsterSlug);
    assert.ok(m.ecologyMeta.threatRank);
    assert.ok(m.ecologyMeta.habitatBiome);
    assert.ok(Array.isArray(m.ecologyMeta.breakableParts) && m.ecologyMeta.breakableParts.length >= 1);
    assert.ok(m.ecologyMeta.weaknessDamageType);
    monsterBySlug.set(m.ecologyMeta.monsterSlug, m);
  }

  const partBySlug = new Map();
  for (const p of partsAndTracks) {
    assert.ok(p.partMeta, `${p.id} missing partMeta`);
    assert.ok(p.partMeta.monsterSlug);
    assert.ok(p.partMeta.partKind === 'field_track' || p.partMeta.partKind === 'carvable_trophy');
    assert.ok(typeof p.partMeta.craftUsage === 'string' && p.partMeta.craftUsage.length > 0);
    partBySlug.set(p.partMeta.monsterSlug, p);
  }

  assert.equal(monsterBySlug.size, 24);
  assert.equal(partBySlug.size, 24);

  for (const expected of LOCKED_24_MONSTER_ECOLOGY_PAIRS) {
    const m = monsterBySlug.get(expected.slug);
    const p = partBySlug.get(expected.slug);
    assert.ok(m, `Missing monster for locked slug "${expected.slug}"`);
    assert.ok(p, `Missing track/part for locked slug "${expected.slug}"`);
    assert.equal(m.name, expected.monsterZh);
    assert.equal(p.name, expected.partZh);
    assert.equal(p.partMeta.partKind, expected.partKind);
  }

  const registry = new WorldContentRegistry();
  const regSummary = registerIntoWorldContentRegistry(pack, registry);
  assert.equal(regSummary.packId, 'pack_c6_mh_monster_ecology_parts');
  assert.equal(regSummary.domain, 'monsters');
  assert.equal(regSummary.registeredCount, 48);
  assert.deepEqual(regSummary.byBaseClass, {
    IsekaiMonsterEcologyArchetypeBase: 24,
    IsekaiRelicAndGuildArtifactBase: 24,
  });
  assert.equal(registry.isekaiMonsterEcologies.size, 24);
  assert.equal(registry.isekaiRelicsAndArtifacts.size, 24);

  for (const m of monsters) {
    const inst = registry.isekaiMonsterEcologies.get(m.id);
    assert.ok(inst instanceof IsekaiMonsterEcologyArchetypeBase);
    assert.equal(inst.ecologyMeta.monsterSlug, m.ecologyMeta.monsterSlug);
  }
  for (const p of partsAndTracks) {
    const inst = registry.isekaiRelicsAndArtifacts.get(p.id);
    assert.ok(inst instanceof IsekaiRelicAndGuildArtifactBase);
    assert.equal(inst.partMeta.monsterSlug, p.partMeta.monsterSlug);
    const appraised = inst.attemptTrueEyeAppraisal({ hasTrueSight: true });
    assert.equal(appraised.appraised, true);
    assert.equal(appraised.view.displayNameZh, p.name);
  }

  const loadScope = new ResourceScope('test_c6_mhe_load');
  const loaded = await pack.load(loadScope);
  assert.equal(loaded.instances.length, 48);
  loadScope.dispose();
  assert.equal(loadScope.disposed, true);
});

test('buildVisual(ctx) constructs V2 Baked-AO high-relief micro-voxel meshes within budget for all 48 entries and disposes with 0 leaks', () => {
  const scope = new ResourceScope('test_c6_mhe_visuals');

  for (const entry of pack.entries) {
    const handle = entry.buildVisual({ scope, variantSeed: 7, lod: 0 });
    assert.equal(handle.assetId, entry.id);
    assert.equal(handle.craftTier, 'v2_sculpted');
    assert.equal(handle.isDisposed(), false);

    const root = handle.object3D;
    assert.equal(root.isObject3D, true);
    assert.equal(root.isGroup, true);
    assert.equal(root.craftTier, 'v2_sculpted');
    assert.ok(root.children.length >= 2, `${entry.id} must emit multi-material micro-voxel submeshes`);

    const s0 = handle.stats;
    assert.equal(s0.hasBakedAO, true, `${entry.id} must have 26-neighbor Baked Vertex AO`);
    assert.ok(s0.aoModulatedVertexRatio > 0.1, `${entry.id} AO modulation ratio must be > 0.1`);
    assert.equal(
      s0.prunedFloatingVoxels,
      0,
      `${entry.id} sculpt must be single-component 6-connected without disconnected voxels (pruned=${s0.prunedFloatingVoxels})`
    );
    assert.equal(s0.floatingVoxelCount, 0);
    assert.equal(s0.bounds.min.y, 0, `${entry.id} mesh bottom must rest on y = 0`);
    assert.deepEqual(s0.bounds, entry.bounds, `${entry.id} static bounds must match exact LOD0 mesh bounds`);

    assert.ok(
      s0.distinctColorCount >= 7,
      `${entry.id} must have >= 7 distinct anatomical/material shades, got ${s0.distinctColorCount}`
    );

    assert.ok(
      s0.steppedPrimitives > 0 &&
        s0.steppedPrimitives <= entry.budget.declaredPrimitives &&
        s0.steppedPrimitives <= entry.budget.maxPrimitives,
      `${entry.id} steppedPrimitives (${s0.steppedPrimitives}) exceeds budget (${entry.budget.declaredPrimitives})`
    );
    assert.ok(
      s0.vertexCount >= 1600 &&
        s0.vertexCount <= entry.budget.declaredVertices &&
        s0.vertexCount <= entry.budget.maxVertices,
      `${entry.id} vertexCount (${s0.vertexCount}) out of V2 craft range [1600, ${entry.budget.declaredVertices}]`
    );
    assert.ok(
      s0.drawCalls >= 2 &&
        s0.drawCalls <= entry.budget.declaredDrawCalls &&
        s0.drawCalls <= entry.budget.maxDrawCalls,
      `${entry.id} drawCalls (${s0.drawCalls}) out of budget`
    );

    // LOD 1 modal downsampling must reduce vertex count while preserving y = 0 grounding
    const prevFirstGeo = root.children[0].geometry;
    const s1 = handle.setLod(1);
    assert.equal(prevFirstGeo.disposed, true);
    assert.ok(s1.vertexCount < s0.vertexCount, `LOD 1 must reduce vertices on ${entry.id} (${s1.vertexCount} vs ${s0.vertexCount})`);
    assert.equal(s1.bounds.min.y, 0);

    const activeGeos = root.children.map((m) => m.geometry);
    handle.dispose();
    handle.dispose();
    assert.equal(handle.isDisposed(), true);
    assert.equal(root.disposed, true);
    assert.equal(root.children.length, 0);
    for (const g of activeGeos) {
      assert.equal(g.disposed, true);
    }
    assert.equal(
      scope.getStats().activeHandles,
      0,
      `Disposing ${entry.id} must leave 0 active handles in ResourceScope`
    );
  }

  scope.dispose();
  assert.equal(scope.getStats().errorsCount, 0);
});
