/**
 * @file tests/packs/c11/mh_ecosystem_mid_tier_beasts.test.js
 * Contract, discoveryMeta validation, source-hygiene, strict copy/IP zero-warning,
 * stable i18nKey/i18nLoreKey, 8-biome 32 mid-tier ecosystem hunting beasts + 8 field
 * tracking traces/nests + 8 carveable monster part relics (48 total entries),
 * >=11 distinct exposed colors, y=0 grounded 6-BFS 0-floating voxels, and 0-leak
 * ResourceScope disposal suite for Wave 8 Round C11 Subagent 6
 * (pack_c11_mh_ecosystem_mid_tier_beasts).
 */

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import { scanSourceForCopyAndIp } from '../../../scripts/engineering/check-copy-and-ip.mjs';
import { parseModuleImports } from '../../../scripts/engineering/scan-modules.mjs';
import { auditPackJsSource } from '../../../scripts/engineering/validate-asset-packs.mjs';
import { registerIntoWorldContentRegistry } from '../../../src/content/packs/PackLoader.js';
import defaultPack, {
  EIGHT_ECOSYSTEM_BIOMES,
  MID_TIER_BEAST_ENTRIES,
  MID_TIER_CARVED_PART_ENTRIES,
  MID_TIER_HUNTING_BEAST_SPECS,
  MID_TIER_TRACK_ENTRIES,
  PACK_ID,
  pack,
} from '../../../src/content/packs/monsters/mh_ecosystem_mid_tier_beasts/index.js';
import {
  validateAssetDiscoveryMeta,
  validateAssetPackDescriptor,
  validateNoSmoothPrimitives,
  validateTextHygiene,
} from '../../../src/contracts/validators.js';
import { ResourceScope } from '../../../src/core/ResourceScope.js';
import {
  BiomeAndLandformBase,
  IsekaiMonsterEcologyArchetypeBase,
  IsekaiRelicAndGuildArtifactBase,
  WorldContentRegistry,
} from '../../../src/registry/PolymorphicBaseClasses.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');
const PACK_DIR = path.join(
  REPO_ROOT,
  'src/content/packs/monsters/mh_ecosystem_mid_tier_beasts'
);

const EXPECTED_32_BEAST_NAMES = [
  // Temperate Woodland (4)
  '铁鬃裂木猪',
  '毒棘飞冠蜥',
  '青苔重锤熊',
  '双尾镰风鼬',
  // Alpine Snowline (4)
  '冰牙雪原狼',
  '霜甲滚石犰',
  '寒冠白毛猿',
  '雪峰钩爪鹫',
  // Coastal Reef Bay (4)
  '锯螯礁巨蟹',
  '电鳍虎纹鲨',
  '盐壳喷水兽',
  '珊瑚刺背龟',
  // Dune Redrock (4)
  '沙潜镰尾蝎',
  '红岩撞角龙',
  '金鳞响尾蟒',
  '热风翼沙鳐',
  // Volcanic Scorch (4)
  '熔壳滚岩兽',
  '灰烬喷火蜥',
  '黑曜碎骨犬',
  '硫烟双角牛',
  // Swamp Mistwood (4)
  '毒囊鼓腹蛙',
  '泥铠鳄龟兽',
  '雾林拟态螳',
  '瘴气骨刺鲵',
  // Underworld Deep Cavern (4)
  '晶背掘地虫',
  '盲眼钩爪螈',
  '荧光毒丝蛛',
  '吸铁岩甲兽',
  // Steppe Canyon (4)
  '雷蹄奔雷兽',
  '铁羽扑击雕',
  '赤鬃裂岩狮',
  '风刃角龙兽',
];

const EXPECTED_8_TRACK_NAMES = [
  '裂木猪泥爪印',
  '飞冠蜥棘皮蜕',
  '雪原狼冰骨窝',
  '礁巨蟹碎壳滩',
  '镰尾蝎沙漏穴',
  '滚岩兽熔渣巢',
  '毒丝蛛茧丝窟',
  '扑击雕崖骨巢',
];

const EXPECTED_8_CARVED_PART_NAMES = [
  '重锤熊厚掌革',
  '霜甲犰冰棱壳',
  '锯螯蟹巨钳甲',
  '撞角龙红岩角',
  '喷火蜥炎喉囊',
  '拟态螳翠镰刃',
  '掘地虫紫晶背',
  '奔雷兽蓄电角',
];

const FORBIDDEN_SMOOTH_WORD_REGEX =
  /\b(?:sphere|cylinder|cone|torus|torusknot|capsule|lathe|tube|ring|circle)\b/i;

const FORBIDDEN_DISCOVERY_CORE_FIELDS = [
  'dropRate',
  'combatDamageBonus',
  'provenanceStamp',
  'guaranteedDrop',
  'statMultiplier',
];

test('pack_c11_mh_ecosystem_mid_tier_beasts (48 entries) passes validateAssetPackDescriptor and validateAssetDiscoveryMeta 100%', () => {
  assert.equal(defaultPack, pack);
  assert.equal(PACK_ID, 'pack_c11_mh_ecosystem_mid_tier_beasts');
  assert.equal(pack.contractVersion, 1);
  assert.equal(pack.packId, 'pack_c11_mh_ecosystem_mid_tier_beasts');
  assert.equal(pack.domain, 'monsters');
  assert.equal(pack.lazyLoadable, true);

  assert.equal(pack.entries.length, 48);
  assert.equal(MID_TIER_BEAST_ENTRIES.length, 32);
  assert.equal(MID_TIER_TRACK_ENTRIES.length, 8);
  assert.equal(MID_TIER_CARVED_PART_ENTRIES.length, 8);

  assert.deepEqual(
    MID_TIER_BEAST_ENTRIES.map((e) => e.name),
    EXPECTED_32_BEAST_NAMES
  );
  assert.deepEqual(
    MID_TIER_TRACK_ENTRIES.map((e) => e.name),
    EXPECTED_8_TRACK_NAMES
  );
  assert.deepEqual(
    MID_TIER_CARVED_PART_ENTRIES.map((e) => e.name),
    EXPECTED_8_CARVED_PART_NAMES
  );

  // Verify 4 beasts per ecosystem biome across all 8 biomes
  const countsByBiome = new Map();
  for (const b of EIGHT_ECOSYSTEM_BIOMES) countsByBiome.set(b, 0);
  for (const entry of MID_TIER_BEAST_ENTRIES) {
    assert.equal(entry.category, 'creature');
    assert.equal(entry.baseClass, 'IsekaiMonsterEcologyArchetypeBase');
    assert.equal(entry.creatureMeta.plainNamingVerified, true);
    countsByBiome.set(
      entry.ecosystemBiome,
      (countsByBiome.get(entry.ecosystemBiome) || 0) + 1
    );
  }
  for (const b of EIGHT_ECOSYSTEM_BIOMES) {
    assert.equal(countsByBiome.get(b), 4, `Expected 4 beasts in biome ${b}`);
  }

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
    assert.equal(entry.domain, 'monsters');
    assert.ok(entry.id.startsWith('c11_mhb_'), `${entry.id} must start with c11_mhb_`);
    assert.ok(
      entry.iconRecipe.recipeId.startsWith('icon_c11_mhb_'),
      `${entry.iconRecipe.recipeId} must start with icon_c11_mhb_`
    );
    assert.equal(seenIds.has(entry.id), false);
    assert.equal(seenIcons.has(entry.iconRecipe.recipeId), false);
    seenIds.add(entry.id);
    seenIcons.add(entry.iconRecipe.recipeId);

    assert.equal(entry.i18nKey, `pack.c11.monsters.${entry.id}.name`);
    assert.equal(entry.i18nLoreKey, `pack.c11.monsters.${entry.id}.lore`);
    assert.ok(hanzi2To6.test(entry.name), `${entry.id}: "${entry.name}" must be 2-6 pure Hanzi`);
    assert.ok(
      entry.lore.length >= 25 && entry.lore.length <= 60,
      `${entry.id}: lore length ${entry.lore.length} must be in [25, 60]`
    );
    assert.equal(entry.bounds.min.y, 0);
    assert.equal(entry.budget.usesSmoothPrimitives, false);

    // discoveryMeta validation
    const dm = entry.discoveryMeta;
    assert.ok(dm && typeof dm === 'object');
    const dmReport = validateAssetDiscoveryMeta(dm, `entry(${entry.id}).discoveryMeta`);
    assert.equal(
      dmReport.ok,
      true,
      `Expected valid discoveryMeta on ${entry.id}, got ${JSON.stringify(dmReport.errors)}`
    );
    assert.equal(dm.schemaVersion, 1);
    assert.ok([1, 2, 3].includes(dm.rarityTier));
    assert.equal(typeof dm.provenanceEligible, 'boolean');
    assert.equal(dm.blueprintEligible, false);
    assert.equal(dm.companionEligible, false);
    assert.equal(dm.i18nKey, entry.i18nKey);
    assert.equal(dm.i18nLoreKey, entry.i18nLoreKey);

    if (entry.category === 'relic') {
      assert.equal(dm.provenanceEligible, true);
      assert.equal(dm.rewardCategory, 'armor_relic');
    } else {
      assert.equal(dm.rewardCategory, 'rare_affix');
    }

    for (const forbiddenKey of FORBIDDEN_DISCOVERY_CORE_FIELDS) {
      assert.equal(
        Object.prototype.hasOwnProperty.call(dm, forbiddenKey),
        false,
        `${entry.id}: discoveryMeta must not contain ${forbiddenKey}`
      );
    }

    const serialized = JSON.stringify(entry);
    assert.equal(
      FORBIDDEN_SMOOTH_WORD_REGEX.test(serialized),
      false,
      `${entry.id}: forbidden smooth word in serialized entry`
    );
  }
});

test('all JS modules in mh_ecosystem_mid_tier_beasts pass auditPackJsSource, check-copy-and-ip, zero middle-dots, zero dynamic imports, and strict 4-level import isolation', () => {
  const jsFiles = fs
    .readdirSync(PACK_DIR)
    .filter((name) => name.endsWith('.js'))
    .sort();

  assert.ok(jsFiles.includes('index.js'));
  assert.equal(jsFiles.length, 4);

  const allowedResolvedImports = new Set([
    'src/registry/PolymorphicBaseClasses.js',
    'src/contracts/validators.js',
    'src/core/VoxelCraftKernel.js',
  ]);

  for (const fileName of jsFiles) {
    const absPath = path.join(PACK_DIR, fileName);
    const source = fs.readFileSync(absPath, 'utf8');
    const relFromPacks = `monsters/mh_ecosystem_mid_tier_beasts/${fileName}`;
    const repoRelPath = `src/content/packs/monsters/mh_ecosystem_mid_tier_beasts/${fileName}`;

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

    const textCheck = validateTextHygiene(source, repoRelPath);
    assert.equal(textCheck.ok, true, JSON.stringify(textCheck.errors));
    assert.equal(source.includes('\u00b7'), false);

    const smoothCheck = validateNoSmoothPrimitives(source, repoRelPath);
    assert.equal(smoothCheck.ok, true, JSON.stringify(smoothCheck.errors));
    assert.equal(
      FORBIDDEN_SMOOTH_WORD_REGEX.test(source),
      false,
      `${repoRelPath} must contain zero smooth geometry words`
    );

    const parsedImports = parseModuleImports(source, repoRelPath, REPO_ROOT);
    assert.equal(parsedImports.dynamicImports.length, 0);
    for (const imp of parsedImports.staticImports) {
      assert.ok(imp.resolved);
      const isSameSubdir = imp.resolved.startsWith(
        'src/content/packs/monsters/mh_ecosystem_mid_tier_beasts/'
      );
      const isWhitelistedShared = allowedResolvedImports.has(imp.resolved);
      assert.equal(isSameSubdir || isWhitelistedShared, true);
    }
  }
});

test('all 48 mid-tier beast, field track/nest, and carved part visuals satisfy >=11 distinct exposed colors, y=0 grounded 6-BFS 0-floating voxels, exact bounds, and 0-leak dispose()', () => {
  const scope = new ResourceScope('test_c11_mhb_visuals');
  const handles = [];

  for (const entry of pack.entries) {
    const handle = entry.buildVisual({ scope });
    handles.push(handle);

    const ud = handle.object3D.userData;
    assert.equal(ud.zeroFloatingVoxelsVerified, true);
    assert.equal(ud.floatingVoxelCount, 0);
    assert.equal(ud.computedBounds.min.y, 0);
    assert.ok(
      ud.distinctColors >= 11,
      `${entry.id}: expected distinctColors >= 11, got ${ud.distinctColors}`
    );

    const vertexRgbSet = new Set();
    for (const child of handle.object3D.children) {
      const col = child.geometry.attributes.color.array;
      for (let i = 0; i < col.length; i += 3) {
        vertexRgbSet.add(
          `${Math.round(col[i] * 255)},${Math.round(col[i + 1] * 255)},${Math.round(col[i + 2] * 255)}`
        );
      }
    }
    assert.ok(
      vertexRgbSet.size >= 11,
      `${entry.id}: vertex buffer expected >= 11 distinct colors, got ${vertexRgbSet.size}`
    );

    assert.ok(
      ud.primitiveCount >= 12 &&
        ud.primitiveCount <= entry.budget.declaredPrimitives &&
        ud.primitiveCount <= entry.budget.maxPrimitives
    );
    assert.ok(
      ud.vertexCount >= 120 &&
        ud.vertexCount <= entry.budget.declaredVertices &&
        ud.vertexCount <= entry.budget.maxVertices
    );
    assert.ok(ud.drawCallCount >= 1 && ud.drawCallCount <= entry.budget.maxDrawCalls);

    for (const corner of ['min', 'max']) {
      for (const axis of ['x', 'y', 'z']) {
        assert.ok(
          Math.abs(ud.computedBounds[corner][axis] - entry.bounds[corner][axis]) <= 1e-4,
          `${entry.id}: computedBounds.${corner}.${axis} (${ud.computedBounds[corner][axis]}) != declared (${entry.bounds[corner][axis]})`
        );
      }
    }
  }

  const disposeReport = scope.dispose();
  assert.equal(disposeReport.errors.length, 0);
  for (const h of handles) {
    assert.equal(h.disposed, true);
    assert.equal(h.object3D.children.length, 0);
  }
});

test('8 field tracks/nests and 8 carved parts link to valid mid-tier beasts, and registerIntoWorldContentRegistry registers all 48 polymorphic instances', async () => {
  const beastById = new Map(MID_TIER_BEAST_ENTRIES.map((e) => [e.id, e]));

  for (const track of MID_TIER_TRACK_ENTRIES) {
    assert.ok(track.category === 'prop' || track.category === 'biome_wonder');
    assert.equal(track.baseClass, 'BiomeAndLandformBase');
    const src = beastById.get(track.sourceMonsterId);
    assert.ok(src, `${track.id}: missing sourceMonsterId ${track.sourceMonsterId}`);
    assert.equal(track.trackingTraceMeta.sourceMonsterName, src.name);
  }

  for (const part of MID_TIER_CARVED_PART_ENTRIES) {
    assert.equal(part.category, 'relic');
    assert.equal(part.baseClass, 'IsekaiRelicAndGuildArtifactBase');
    const src = beastById.get(part.sourceMonsterId);
    assert.ok(src, `${part.id}: missing sourceMonsterId ${part.sourceMonsterId}`);
    assert.equal(part.carvedPartMeta.sourceMonsterName, src.name);
  }

  const registry = new WorldContentRegistry();
  const report = registerIntoWorldContentRegistry(pack, registry);
  assert.equal(report.registeredCount, 48);
  assert.equal(registry.isekaiMonsterEcologies.size, 32);
  assert.equal(registry.biomes.size, 8);
  assert.equal(registry.isekaiRelicsAndArtifacts.size, 8);

  for (const spec of MID_TIER_HUNTING_BEAST_SPECS) {
    const inst = registry.isekaiMonsterEcologies.get(spec.id);
    assert.ok(inst instanceof IsekaiMonsterEcologyArchetypeBase);
    const hit = inst.evaluateEcologicalWeaknessTrigger({
      tags: [spec.weaknessTag],
      skillRoll: 18,
    });
    assert.equal(hit.triggered, true);
  }

  for (const track of MID_TIER_TRACK_ENTRIES) {
    assert.ok(registry.biomes.get(track.id) instanceof BiomeAndLandformBase);
  }
  for (const part of MID_TIER_CARVED_PART_ENTRIES) {
    assert.ok(
      registry.isekaiRelicsAndArtifacts.get(part.id) instanceof IsekaiRelicAndGuildArtifactBase
    );
  }

  const loadScope = new ResourceScope('test_c11_mhb_load');
  const loaded = await pack.load(loadScope);
  assert.equal(loaded.instances.length, 48);
  loadScope.dispose();
  assert.equal(loaded.disposed, true);
});
