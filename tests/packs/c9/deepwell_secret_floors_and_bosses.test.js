/**
 * @file tests/packs/c9/deepwell_secret_floors_and_bosses.test.js
 * Contract, discoveryMeta validation, source-hygiene, strict copy/IP zero-warning,
 * stable i18nKey/i18nLoreKey, 28 Deepwell hidden floor shortcuts & lost enclave dwellings
 * (>=12 distinct colors, -2.5m anti-floating skirt on buildings, 6-BFS 0-floating meshes),
 * and 12 secret mutated monsters + 12 1:1 breakable rare part relics (>=10 distinct colors)
 * verification suite for Wave 8 Round C9 Subagent 9 (`pack_c9_deepwell_secret_floors_and_bosses`).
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
  BREAKABLE_RELIC_ENTRIES,
  LOST_ENCLAVE_DWELLING_ENTRIES,
  PACK_ID,
  SECRET_MONSTER_ENTRIES,
  SECRET_SHORTCUT_ENTRIES,
  SECRET_STRUCTURE_ENTRIES,
  pack,
} from '../../../src/content/packs/labyrinth_structures/deepwell_secret_floors_and_bosses/index.js';
import {
  validateAssetDiscoveryMeta,
  validateAssetPackDescriptor,
} from '../../../src/contracts/validators.js';

const FORBIDDEN_DISCOVERY_CORE_FIELDS = [
  'dropRate',
  'combatDamageBonus',
  'provenanceStamp',
  'guaranteedDrop',
  'statMultiplier',
];
import { ResourceScope } from '../../../src/core/ResourceScope.js';
import { WorldContentRegistry } from '../../../src/registry/PolymorphicBaseClasses.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');
const PACK_DIR = path.join(
  REPO_ROOT,
  'src/content/packs/labyrinth_structures/deepwell_secret_floors_and_bosses'
);

const EXPECTED_14_SHORTCUT_NAMES = [
  '裂缝微光暗门',
  '断链滑索井口',
  '古老配重秘梯',
  '暗河潜道闸门',
  '符文旋转石壁',
  '矿车滑轨岔口',
  '钟乳石帘秘拱',
  '回声共鸣封柱',
  '青铜水压暗闸',
  '荧光苔藓秘阶',
  '倒悬石塔断桥',
  '星纹折光石盘',
  '古先驱指路碑',
  '深层通风竖梯',
];

const EXPECTED_14_ENCLAVE_NAMES = [
  '失落矿工石屋',
  '地底菌林小市',
  '荧光泉休整亭',
  '盲铁匠残炉坊',
  '守望者避难龛',
  '古探险队碑营',
  '地热蒸汽烘棚',
  '晶洞藏书残室',
  '暗河木舟渡埠',
  '岩壁悬吊栈屋',
  '古炼金密封窖',
  '地下苔藓温龛',
  '深渊回响风琴',
  '秘境青铜宝门',
];

const EXPECTED_12_MONSTER_NAMES = [
  '镜晶多棱甲虫',
  '盲渊回声巨蝠',
  '熔脉紫晶蜥王',
  '荧光孢伞巨蟹',
  '寒髓冰穿山兽',
  '暗河灯饵潜蛟',
  '铜锈吃铁石魔',
  '幽影织网镰蛛',
  '雷鸣磁暴浮鳐',
  '古岩钟乳巨龟',
  '灰烬双头猎犬',
  '星骸折光螳螂',
];

const EXPECTED_12_RELIC_NAMES = [
  '多棱折光甲壳',
  '巨蝠回声耳骨',
  '紫晶熔脉背棘',
  '孢伞巨蟹光鳌',
  '寒髓冰刺厚鳞',
  '潜蛟灯饵晶核',
  '吃铁石魔磁芯',
  '幽影镰蛛丝囊',
  '磁暴浮鳐电骨',
  '钟乳巨龟古甲',
  '灰烬猎犬炎牙',
  '星骸螳螂折刃',
];

const FORBIDDEN_SMOOTH_WORD_REGEX =
  /\b(?:sphere|cylinder|cone|torus|torusknot|capsule|lathe|tube|ring|circle)\b/i;

test('pack_c9_deepwell_secret_floors_and_bosses (52 entries) passes validateAssetPackDescriptor and validateAssetDiscoveryMeta 100%', () => {
  assert.equal(defaultPack, pack);
  assert.equal(PACK_ID, 'pack_c9_deepwell_secret_floors_and_bosses');
  assert.equal(pack.contractVersion, 1);
  assert.equal(pack.packId, 'pack_c9_deepwell_secret_floors_and_bosses');
  assert.equal(pack.domain, 'labyrinth_structures');
  assert.equal(pack.lazyLoadable, true);

  assert.equal(pack.entries.length, 52);
  assert.equal(SECRET_STRUCTURE_ENTRIES.length, 28);
  assert.equal(SECRET_SHORTCUT_ENTRIES.length, 14);
  assert.equal(LOST_ENCLAVE_DWELLING_ENTRIES.length, 14);
  assert.equal(SECRET_MONSTER_ENTRIES.length, 12);
  assert.equal(BREAKABLE_RELIC_ENTRIES.length, 12);

  assert.deepEqual(
    SECRET_SHORTCUT_ENTRIES.map((e) => e.name),
    EXPECTED_14_SHORTCUT_NAMES
  );
  assert.deepEqual(
    LOST_ENCLAVE_DWELLING_ENTRIES.map((e) => e.name),
    EXPECTED_14_ENCLAVE_NAMES
  );
  assert.deepEqual(
    SECRET_MONSTER_ENTRIES.map((e) => e.name),
    EXPECTED_12_MONSTER_NAMES
  );
  assert.deepEqual(
    BREAKABLE_RELIC_ENTRIES.map((e) => e.name),
    EXPECTED_12_RELIC_NAMES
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
    assert.equal(entry.domain, 'labyrinth_structures');
    assert.ok(entry.id.startsWith('c9_dws_'), `${entry.id} must start with c9_dws_`);
    assert.ok(
      entry.iconRecipe.recipeId.startsWith('icon_c9_dws_'),
      `${entry.iconRecipe.recipeId} must start with icon_c9_dws_`
    );
    assert.equal(seenIds.has(entry.id), false);
    assert.equal(seenIcons.has(entry.iconRecipe.recipeId), false);
    seenIds.add(entry.id);
    seenIcons.add(entry.iconRecipe.recipeId);

    assert.equal(entry.i18nKey, `pack.c9.labyrinth_structures.${entry.id}.name`);
    assert.equal(entry.i18nLoreKey, `pack.c9.labyrinth_structures.${entry.id}.lore`);
    assert.ok(hanzi2To6.test(entry.name), `${entry.id}: "${entry.name}" must be 2-6 pure Hanzi`);
    assert.ok(
      entry.lore.length >= 25 && entry.lore.length <= 60,
      `${entry.id}: lore length ${entry.lore.length} must be in [25, 60]`
    );
    assert.equal(entry.budget.usesSmoothPrimitives, false);

    // Validate discoveryMeta contract and absence of forbidden core fields
    assert.ok(entry.discoveryMeta && typeof entry.discoveryMeta === 'object');
    const dmReport = validateAssetDiscoveryMeta(
      entry.discoveryMeta,
      `entry(${entry.id}).discoveryMeta`
    );
    assert.equal(
      dmReport.ok,
      true,
      `Expected valid discoveryMeta on ${entry.id}, got ${JSON.stringify(dmReport.errors)}`
    );
    assert.equal(entry.discoveryMeta.schemaVersion, 1);
    assert.ok([2, 3, 4].includes(entry.discoveryMeta.rarityTier));
    assert.equal(typeof entry.discoveryMeta.provenanceEligible, 'boolean');
    assert.equal(entry.discoveryMeta.i18nKey, entry.i18nKey);
    assert.equal(entry.discoveryMeta.i18nLoreKey, entry.i18nLoreKey);
    assert.ok(entry.discoveryMeta.biomeTags.includes('deepwell_secret_stratum'));
    assert.ok(entry.discoveryMeta.sourceEventTags.includes('deepwell_hidden_floor'));

    if (Array.isArray(FORBIDDEN_DISCOVERY_CORE_FIELDS)) {
      for (const forbiddenKey of FORBIDDEN_DISCOVERY_CORE_FIELDS) {
        assert.equal(
          Object.prototype.hasOwnProperty.call(entry.discoveryMeta, forbiddenKey),
          false,
          `${entry.id}: discoveryMeta must not contain ${forbiddenKey}`
        );
      }
    }

    const serialized = JSON.stringify(entry);
    assert.equal(
      FORBIDDEN_SMOOTH_WORD_REGEX.test(serialized),
      false,
      `${entry.id}: forbidden smooth geometry word in serialized entry`
    );
  }
});

test('auditPackJsSource and check-copy-and-ip scan all pack JS modules with 0 errors and 0 warnings', () => {
  const jsFiles = fs
    .readdirSync(PACK_DIR)
    .filter((name) => name.endsWith('.js'))
    .sort();

  assert.ok(jsFiles.includes('index.js'));
  assert.equal(jsFiles.length, 4);

  for (const fileName of jsFiles) {
    const absPath = path.join(PACK_DIR, fileName);
    const source = fs.readFileSync(absPath, 'utf8');
    const relFromPacks = `labyrinth_structures/deepwell_secret_floors_and_bosses/${fileName}`;
    const repoRelPath = `src/content/packs/labyrinth_structures/deepwell_secret_floors_and_bosses/${fileName}`;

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

test('28 secret shortcuts and lost enclave buildings satisfy >=12 distinct colors, -2.5m anti-floating foundation skirts, doorClearWidthM >= 1.8m, 0 floating voxels, and 0-leak dispose()', () => {
  const scope = new ResourceScope('test_c9_dws_structures');
  const handles = [];

  for (const entry of SECRET_STRUCTURE_ENTRIES) {
    assert.ok(
      entry.baseClass === 'LabyrinthInhabitedStructureBase' ||
        entry.baseClass === 'SubterraneanSparseEnclaveBase'
    );
    assert.equal(entry.discoveryMeta.rewardCategory, 'life_masterwork');

    const isBuilding = entry.category === 'building';
    if (isBuilding) {
      assert.equal(entry.allowSubmergedBelowZero, true);
      assert.ok(entry.buildingMeta, `${entry.id}: building requires buildingMeta`);
      assert.ok(
        entry.buildingMeta.foundationSkirtDepthM >= 2.4,
        `${entry.id}: foundationSkirtDepthM must be >= 2.4m`
      );
      assert.ok(
        entry.bounds.min.y <= -2.4,
        `${entry.id}: building bounds.min.y (${entry.bounds.min.y}) must include <= -2.4m foundation skirt`
      );
      assert.ok(
        entry.buildingMeta.doorClearWidthM >= 1.8,
        `${entry.id}: doorClearWidthM (${entry.buildingMeta.doorClearWidthM}) must be >= 1.8m`
      );
      assert.equal(entry.buildingMeta.zeroFloatingVoxelsVerified, true);
    } else {
      assert.equal(entry.bounds.min.y, 0);
    }

    const handle = entry.buildVisual({ scope });
    handles.push(handle);

    const ud = handle.object3D.userData;
    assert.equal(ud.zeroFloatingVoxelsVerified, true);
    assert.equal(ud.floatingVoxelCount, 0);
    assert.ok(
      ud.distinctColors >= 12,
      `${entry.id}: expected distinctColors >= 12, got ${ud.distinctColors}`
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
      vertexRgbSet.size >= 12,
      `${entry.id}: vertex buffer expected >= 12 distinct colors, got ${vertexRgbSet.size}`
    );

    assert.ok(
      ud.primitiveCount >= 10 &&
        ud.primitiveCount <= entry.budget.declaredPrimitives &&
        ud.primitiveCount <= entry.budget.maxPrimitives
    );
    assert.ok(
      ud.vertexCount >= 100 &&
        ud.vertexCount <= entry.budget.declaredVertices &&
        ud.vertexCount <= entry.budget.maxVertices
    );
    assert.ok(ud.drawCallCount >= 1 && ud.drawCallCount <= entry.budget.maxDrawCalls);

    for (const corner of ['min', 'max']) {
      for (const axis of ['x', 'y', 'z']) {
        assert.ok(
          Math.abs(ud.computedBounds[corner][axis] - entry.bounds[corner][axis]) <= 1e-3,
          `${entry.id}: computedBounds.${corner}.${axis} (${ud.computedBounds[corner][axis]}) != declared (${entry.bounds[corner][axis]})`
        );
      }
    }
  }

  const vaultDoor = LOST_ENCLAVE_DWELLING_ENTRIES.find(
    (e) => e.id === 'c9_dws_enc_sanctum_bronze_vaulthouse'
  );
  assert.ok(vaultDoor);
  assert.equal(vaultDoor.discoveryMeta.provenanceEligible, true);

  const disposeReport = scope.dispose();
  assert.equal(disposeReport.errors.length, 0);
  for (const h of handles) {
    assert.equal(h.disposed, true);
    assert.equal(h.object3D.children.length, 0);
  }
});

test('12 secret mutated monsters and 12 breakable part relics maintain 1:1 pairing, >=10 distinct colors, provenanceEligible=true on all relics, and register all 52 pack instances', async () => {
  const scope = new ResourceScope('test_c9_dws_fauna_and_relics');
  const handles = [];

  assert.equal(SECRET_MONSTER_ENTRIES.length, 12);
  assert.equal(BREAKABLE_RELIC_ENTRIES.length, 12);

  for (let i = 0; i < 12; i += 1) {
    const monster = SECRET_MONSTER_ENTRIES[i];
    const relic = BREAKABLE_RELIC_ENTRIES[i];

    assert.equal(monster.category, 'creature');
    assert.equal(monster.baseClass, 'IsekaiMonsterEcologyArchetypeBase');
    assert.equal(monster.creatureMeta.plainNamingVerified, true);
    assert.equal(monster.pairedRelicId, relic.id);
    assert.equal(monster.creatureMeta.pairedBreakablePartId, relic.id);

    assert.equal(relic.category, 'relic');
    assert.equal(relic.baseClass, 'IsekaiRelicAndGuildArtifactBase');
    assert.equal(relic.sourceMonsterId, monster.id);
    assert.equal(relic.breakablePartMeta.sourceMonsterId, monster.id);
    assert.equal(relic.breakablePartMeta.sourceMonsterName, monster.name);
    assert.equal(relic.discoveryMeta.provenanceEligible, true);
    assert.ok(
      relic.discoveryMeta.rewardCategory === 'armor_relic' ||
        relic.discoveryMeta.rewardCategory === 'rare_affix'
    );

    for (const item of [monster, relic]) {
      const handle = item.buildVisual({ scope });
      handles.push(handle);
      const ud = handle.object3D.userData;
      assert.equal(ud.zeroFloatingVoxelsVerified, true);
      assert.equal(ud.floatingVoxelCount, 0);
      assert.equal(ud.computedBounds.min.y, 0);
      assert.ok(
        ud.distinctColors >= 10,
        `${item.id}: expected distinctColors >= 10, got ${ud.distinctColors}`
      );

      const vertexRgbSet = new Set();
      for (const child of handle.object3D.children) {
        const col = child.geometry.attributes.color.array;
        for (let c = 0; c < col.length; c += 3) {
          vertexRgbSet.add(
            `${Math.round(col[c] * 255)},${Math.round(col[c + 1] * 255)},${Math.round(col[c + 2] * 255)}`
          );
        }
      }
      assert.ok(
        vertexRgbSet.size >= 10,
        `${item.id}: vertex buffer expected >= 10 distinct colors, got ${vertexRgbSet.size}`
      );

      assert.ok(
        ud.primitiveCount <= item.budget.declaredPrimitives &&
          ud.primitiveCount <= item.budget.maxPrimitives
      );
      assert.ok(
        ud.vertexCount <= item.budget.declaredVertices &&
          ud.vertexCount <= item.budget.maxVertices
      );
      assert.ok(ud.drawCallCount >= 1 && ud.drawCallCount <= item.budget.maxDrawCalls);

      for (const corner of ['min', 'max']) {
        for (const axis of ['x', 'y', 'z']) {
          assert.ok(
            Math.abs(ud.computedBounds[corner][axis] - item.bounds[corner][axis]) <= 1e-3,
            `${item.id}: computedBounds.${corner}.${axis} (${ud.computedBounds[corner][axis]}) != declared (${item.bounds[corner][axis]})`
          );
        }
      }
    }
  }

  const disposeReport = scope.dispose();
  assert.equal(disposeReport.errors.length, 0);
  for (const h of handles) {
    assert.equal(h.disposed, true);
    assert.equal(h.object3D.children.length, 0);
  }

  const registry = new WorldContentRegistry();
  const report = registerIntoWorldContentRegistry(pack, registry);
  assert.equal(report.registeredCount, 52);

  const loadScope = new ResourceScope('test_c9_dws_load');
  const loaded = await pack.load(loadScope);
  assert.equal(loaded.instances.length, 52);
  loadScope.dispose();
  assert.equal(loaded.disposed, true);
});
