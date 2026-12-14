/**
 * @file tests/packs/races_classes/races_classes.test.js
 * Comprehensive contract, BodyProfile, static source hygiene, WorldContentRegistry,
 * D&D 5e RaceAndSubraceBase (`applyToCharacter`), ClassAndSubclassBase (`getUnlockedActionsForLevel`),
 * anatomical micro-voxel morph differentiation, and leak-free ResourceScope lifecycle tests
 * for Track C `pack_c2_races_classes_builds` (`src/content/packs/races_classes/`).
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import packDefault, { pack, NINE_POLITY_IDS } from '../../../src/content/packs/races_classes/index.js';
import {
  validateAssetEntryDescriptor,
  validateAssetPackDescriptor,
  validateBodyProfile,
} from '../../../src/contracts/validators.js';
import { auditPackJsSource } from '../../../scripts/engineering/validate-asset-packs.mjs';
import { registerIntoWorldContentRegistry } from '../../../src/content/packs/PackLoader.js';
import {
  ClassAndSubclassBase,
  RaceAndSubraceBase,
  WorldContentRegistry,
} from '../../../src/registry/PolymorphicBaseClasses.js';
import { ResourceScope } from '../../../src/core/ResourceScope.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');
const PACK_DIR = path.join(REPO_ROOT, 'src/content/packs/races_classes');

const EXPECTED_RACE_IDS = [
  'c2_rc_race_morningstar_human',
  'c2_rc_race_steppe_nomad_human',
  'c2_rc_race_wood_elf',
  'c2_rc_race_astral_high_elf',
  'c2_rc_race_underdark_drow',
  'c2_rc_race_copperanvil_shield_dwarf',
  'c2_rc_race_deepforge_gold_dwarf',
  'c2_rc_race_rivervale_lightfoot_halfling',
  'c2_rc_race_clockwork_rock_gnome',
  'c2_rc_race_diplomat_half_elf',
  'c2_rc_race_ironthorn_half_orc',
  'c2_rc_race_dawn_aasimar',
  'c2_rc_race_cinder_tiefling',
  'c2_rc_race_ancient_dragonborn',
  'c2_rc_race_frostspine_goliath',
  'c2_rc_race_astral_bladekin',
  'c2_rc_race_sporelight_myconid_kin',
];

const EXPECTED_CLASS_IDS = [
  'c2_rc_class_bastion_paladin',
  'c2_rc_class_frost_barbarian',
  'c2_rc_class_anvil_fighter',
  'c2_rc_class_bough_ranger',
  'c2_rc_class_shadow_rogue',
  'c2_rc_class_dawn_cleric',
  'c2_rc_class_mistfen_druid',
  'c2_rc_class_astral_wizard',
  'c2_rc_class_cinder_sorcerer',
  'c2_rc_class_abyssal_warlock',
  'c2_rc_class_luthier_bard',
  'c2_rc_class_monastic_monk',
];

const EXPECTED_POLITY_IDS = [
  'kingdom_morningstar',
  'commonwealth_copperanvil',
  'concord_emerald_bough',
  'marches_ironthorn',
  'neutral_steppe_nomad_khanate',
  'kingdom_greyharbor_south',
  'neutral_astral_monastic_order',
  'neutral_mistfen_apothecary_coven',
  'neutral_clockwork_relic_expedition',
];

function listJsFilesRecursive(dir) {
  const files = [];
  for (const item of fs.readdirSync(dir, { withFileTypes: true })) {
    const abs = path.join(dir, item.name);
    if (item.isDirectory()) {
      files.push(...listJsFilesRecursive(abs));
    } else if (item.isFile() && item.name.endsWith('.js')) {
      files.push(abs);
    }
  }
  return files.sort();
}

test('pack_c2_races_classes_builds passes validateAssetPackDescriptor and validateBodyProfile across 29 entries', () => {
  assert.equal(pack, packDefault, 'Named `pack` and default export must be identical');
  assert.equal(pack.contractVersion, 1);
  assert.equal(pack.packId, 'pack_c2_races_classes_builds');
  assert.equal(pack.packVersion, '1.0.0');
  assert.equal(pack.domain, 'races_classes');
  assert.equal(pack.lazyLoadable, true);
  assert.deepEqual([...pack.baseClassesUsed], ['RaceAndSubraceBase', 'ClassAndSubclassBase']);
  assert.deepEqual([...pack.polityIds], EXPECTED_POLITY_IDS);
  assert.deepEqual([...NINE_POLITY_IDS], EXPECTED_POLITY_IDS);

  const packVal = validateAssetPackDescriptor(pack);
  assert.equal(packVal.ok, true, `Pack validation failed: ${JSON.stringify(packVal.errors)}`);
  assert.equal(packVal.errors.length, 0);

  assert.equal(pack.entries.length, 29);
  const raceEntries = pack.entries.filter((e) => e.baseClass === 'RaceAndSubraceBase');
  const classEntries = pack.entries.filter((e) => e.baseClass === 'ClassAndSubclassBase');
  assert.equal(raceEntries.length, 17);
  assert.equal(classEntries.length, 12);
  assert.deepEqual(raceEntries.map((e) => e.id), EXPECTED_RACE_IDS);
  assert.deepEqual(classEntries.map((e) => e.id), EXPECTED_CLASS_IDS);

  for (const entry of pack.entries) {
    const entryVal = validateAssetEntryDescriptor(entry);
    assert.equal(entryVal.ok, true, `Entry ${entry.id} failed validation: ${JSON.stringify(entryVal.errors)}`);
    assert.equal(entry.id.startsWith('c2_rc_'), true);
    assert.equal(entry.iconRecipe.recipeId, `icon_${entry.id}`);
    assert.equal(entry.iconRecipe.recipeId.startsWith('icon_c2_rc_'), true);
    assert.equal(entry.iconRecipe.assetId, entry.id);
    assert.deepEqual(entry.pivot, { x: 0, y: 0, z: 0 });
    assert.equal(entry.bounds.min.y, 0);
    assert.equal(entry.budget.usesSmoothPrimitives, false);
    assert.deepEqual(
      [...entry.budget.geometryPrimitives],
      ['greedy_voxel_quads', 'stepped_micro_voxel_boxes']
    );
  }

  for (const raceEntry of raceEntries) {
    assert.equal(raceEntry.category, 'creature');
    const cm = raceEntry.creatureMeta;
    assert.ok(cm, `${raceEntry.id} missing creatureMeta`);
    assert.equal(cm.rigCategory, 'biped');
    assert.ok(cm.voxelSizeMeters >= 0.018 && cm.voxelSizeMeters <= 0.028);
    assert.equal(cm.plainNamingVerified, true);
    assert.deepEqual([...cm.animateStates], ['idle', 'walk', 'combat_ready', 'cast']);

    const bpVal = validateBodyProfile(cm.bodyProfile);
    assert.equal(bpVal.ok, true, `${raceEntry.id} BodyProfile failed: ${JSON.stringify(bpVal.errors)}`);
    assert.equal(cm.bodyProfile.footPlaneY, 0);

    const socketIds = cm.sockets.map((s) => s.socketId);
    assert.deepEqual(socketIds, ['head', 'grip.R', 'grip.L', 'back.high']);
    assert.ok(raceEntry.budget.declaredPrimitives <= 160);
    assert.ok(raceEntry.budget.declaredVertices <= 8000);
  }

  // Verify small sizeTier on Halfling and Gnome
  const halfling = pack.entries.find((e) => e.id === 'c2_rc_race_rivervale_lightfoot_halfling');
  const gnome = pack.entries.find((e) => e.id === 'c2_rc_race_clockwork_rock_gnome');
  assert.equal(halfling.creatureMeta.sizeTier, 'small');
  assert.equal(gnome.creatureMeta.sizeTier, 'small');

  for (const clsEntry of classEntries) {
    assert.equal(clsEntry.category, 'prop');
    assert.ok(clsEntry.budget.declaredPrimitives <= 64);
    assert.ok(clsEntry.budget.declaredVertices <= 3200);
  }
});

test('all JS files in src/content/packs/races_classes/ pass auditPackJsSource with 0 violations', () => {
  const jsFiles = listJsFilesRecursive(PACK_DIR);
  assert.ok(jsFiles.length >= 4, 'Expected index.js, raceSpecs.js, classSpecs.js, voxelSculptEngine.js');

  for (const absPath of jsFiles) {
    const source = fs.readFileSync(absPath, 'utf8');
    const relFromPacks = path.relative(path.join(REPO_ROOT, 'src/content/packs'), absPath).split(path.sep).join('/');
    const repoRelPath = path.relative(REPO_ROOT, absPath).split(path.sep).join('/');
    const violations = auditPackJsSource(source, relFromPacks, {
      repoRoot: REPO_ROOT,
      repoRelPath,
    });
    assert.deepEqual(
      violations,
      [],
      `Static gatekeeper violations in ${repoRelPath}: ${JSON.stringify(violations)}`
    );
  }
});

test('registerIntoWorldContentRegistry registers 17 races and 12 classes with working applyToCharacter and getUnlockedActionsForLevel', () => {
  const registry = new WorldContentRegistry();
  const report = registerIntoWorldContentRegistry(pack, registry);

  assert.equal(report.packId, 'pack_c2_races_classes_builds');
  assert.equal(report.domain, 'races_classes');
  assert.equal(report.registeredCount, 29);
  assert.equal(report.byBaseClass.RaceAndSubraceBase, 17);
  assert.equal(report.byBaseClass.ClassAndSubclassBase, 12);
  assert.equal(registry.races.size, 17);
  assert.equal(registry.classes.size, 12);

  // Check mandatory racial morph traits requested in specification
  const expectedMorphChecks = [
    ['c2_rc_race_wood_elf', 'earType', 'elf_long'],
    ['c2_rc_race_astral_high_elf', 'earType', 'elf_long'],
    ['c2_rc_race_underdark_drow', 'earType', 'drow_long'],
    ['c2_rc_race_copperanvil_shield_dwarf', 'beardType', 'dwarf_braided'],
    ['c2_rc_race_deepforge_gold_dwarf', 'beardType', 'dwarf_braided'],
    ['c2_rc_race_clockwork_rock_gnome', 'earType', 'gnomish'],
    ['c2_rc_race_ironthorn_half_orc', 'snoutType', 'orc_tusks'],
    ['c2_rc_race_dawn_aasimar', 'auraType', 'aasimar_halo'],
    ['c2_rc_race_cinder_tiefling', 'hornType', 'tiefling_swept'],
    ['c2_rc_race_ancient_dragonborn', 'snoutType', 'dragonborn'],
    ['c2_rc_race_ancient_dragonborn', 'hornType', 'dragon_crest'],
    ['c2_rc_race_astral_bladekin', 'auraType', 'astral_psionic'],
    ['c2_rc_race_sporelight_myconid_kin', 'auraType', 'spore_glow'],
  ];

  for (const [raceId, field, expectedVal] of expectedMorphChecks) {
    const race = registry.races.get(raceId);
    assert.ok(race instanceof RaceAndSubraceBase);
    assert.equal(race.voxelMorph[field], expectedVal, `${raceId} voxelMorph.${field} mismatch`);
  }

  // Exercise applyToCharacter across all 17 races & subraces
  for (const raceId of EXPECTED_RACE_IDS) {
    const race = registry.races.get(raceId);
    assert.ok(race instanceof RaceAndSubraceBase);
    assert.ok(race.subraces.length >= 2, `${raceId} should provide subrace options`);

    const sheet = {
      abilities: { STR: 10, DEX: 10, CON: 10, INT: 10, WIS: 10, CHA: 10 },
      resistances: [],
      knownActions: [],
      dialogueTags: [],
    };
    const subId = race.subraces[0].id;
    const applied = race.applyToCharacter(sheet, subId);
    assert.equal(applied, sheet);
    const totalScore = Object.values(sheet.abilities).reduce((acc, v) => acc + v, 0);
    assert.ok(totalScore >= 63, `${raceId} applyToCharacter must grant positive ability bonuses`);
    assert.ok(sheet.baseMoveSpeed >= 7.5 && sheet.baseMoveSpeed <= 11.0);
    assert.ok(sheet.dialogueTags.includes(race.dialogueTag));
    assert.ok(sheet.voxelMorph && typeof sheet.voxelMorph.skinHex === 'number');
  }

  // Exercise getUnlockedActionsForLevel and balance caps across all 12 classes
  for (const classId of EXPECTED_CLASS_IDS) {
    const cls = registry.classes.get(classId);
    assert.ok(cls instanceof ClassAndSubclassBase);
    assert.ok(cls.baseAC >= 10 && cls.baseAC <= 18, `${classId} baseAC (${cls.baseAC}) must be <= 18`);
    assert.ok(cls.hitDie >= 6 && cls.hitDie <= 12, `${classId} hitDie (${cls.hitDie}) must be in [6, 12]`);
    assert.equal(cls.subclasses.length, 2, `${classId} must define dual subclasses`);

    for (let lv = 1; lv <= 6; lv += 1) {
      assert.ok(
        Array.isArray(cls.levelUnlocks[lv]) && cls.levelUnlocks[lv].length >= 1,
        `${classId} must define levelUnlocks[${lv}]`
      );
    }

    const lv1Actions = cls.getUnlockedActionsForLevel(1);
    const lv3SubA = cls.getUnlockedActionsForLevel(3, cls.subclasses[0].id);
    const lv6SubA = cls.getUnlockedActionsForLevel(6, cls.subclasses[0].id);
    const lv6SubB = cls.getUnlockedActionsForLevel(6, cls.subclasses[1].id);

    assert.ok(lv1Actions.length >= 2);
    assert.ok(lv3SubA.length > lv1Actions.length);
    assert.ok(lv6SubA.length > lv3SubA.length);
    assert.notDeepEqual(lv6SubA, lv6SubB, `${classId} dual subclasses must unlock distinct level 3-6 actions`);
  }
});

test('ResourceScope lifecycle: pack.load(scope), 29 buildVisual({ scope, variantSeed: 7 }) constructs, anatomical differentiation, and leak-free dispose()', async () => {
  const scope = new ResourceScope('test:races_classes');
  const loaded = await pack.load(scope);

  assert.equal(loaded.packId, 'pack_c2_races_classes_builds');
  assert.equal(loaded.entries.length, 29);
  assert.equal(loaded.instances.length, 29);

  const handlesById = new Map();

  for (const entry of pack.entries) {
    const handle = entry.buildVisual({ scope, variantSeed: 7 });
    assert.equal(handle.assetId, entry.id);

    const obj = handle.object3D;
    assert.equal(obj.isMicroVoxelConstruct, true);
    assert.equal(obj.castShadow, true);
    assert.equal(obj.receiveShadow, true);
    assert.equal(obj.disposed, false);
    assert.equal(obj.bounds.min.y, 0, `${entry.id} greedy mesh bounds.min.y must sit strictly on y = 0`);
    assert.ok(obj.bounds.max.y <= entry.bounds.max.y + 1e-6);

    const geo = obj.geometryData;
    assert.ok(geo.positions instanceof Float32Array);
    assert.ok(geo.normals instanceof Float32Array);
    assert.ok(geo.colors instanceof Float32Array);
    assert.equal(handle.craftTier, 'v2_sculpted');
    assert.equal(handle.stats.hasBakedAO, true);
    assert.ok(entry.budget.voxelSizeMeters >= 0.018 && entry.budget.voxelSizeMeters <= 0.028);
    assert.ok(geo.indices instanceof Uint32Array || geo.indices instanceof Uint16Array);
    assert.ok(geo.quadCount > 0);
    assert.equal(geo.vertexCount, geo.quadCount * 4);
    assert.ok(
      geo.vertexCount >= 1650 && geo.vertexCount <= Math.min(2900, entry.budget.maxVertices),
      `${entry.id} vertexCount (${geo.vertexCount}) must sit inside V2 window [1650, ${Math.min(2900, entry.budget.maxVertices)}]`
    );
    assert.equal(geo.positions.length, geo.vertexCount * 3);
    assert.equal(geo.normals.length, geo.vertexCount * 3);
    assert.equal(geo.colors.length, geo.vertexCount * 3);
    assert.equal(geo.indices.length, geo.quadCount * 6);

    // Outward CCW winding check
    for (let q = 0; q < geo.quadCount; q += 1) {
      const i0 = geo.indices[q * 6] * 3;
      const i1 = geo.indices[q * 6 + 1] * 3;
      const i2 = geo.indices[q * 6 + 2] * 3;
      const e1x = geo.positions[i1] - geo.positions[i0];
      const e1y = geo.positions[i1 + 1] - geo.positions[i0 + 1];
      const e1z = geo.positions[i1 + 2] - geo.positions[i0 + 2];
      const e2x = geo.positions[i2] - geo.positions[i0];
      const e2y = geo.positions[i2 + 1] - geo.positions[i0 + 1];
      const e2z = geo.positions[i2 + 2] - geo.positions[i0 + 2];
      const cx = e1y * e2z - e1z * e2y;
      const cy = e1z * e2x - e1x * e2z;
      const cz = e1x * e2y - e1y * e2x;
      const dot = cx * geo.normals[i0] + cy * geo.normals[i0 + 1] + cz * geo.normals[i0 + 2];
      assert.ok(dot > 0, `${entry.id} quad ${q} winding mismatch`);
    }

    // 3-tier monotonic LOD reduction
    assert.equal(obj.lodLevels.length, 3);
    const [lod0, lod1, lod2] = obj.lodLevels;
    assert.ok(
      lod0.quadCount > lod1.quadCount && lod1.quadCount >= lod2.quadCount && lod2.quadCount > 0,
      `${entry.id} LODs not monotonic: [${lod0.quadCount}, ${lod1.quadCount}, ${lod2.quadCount}]`
    );

    handlesById.set(entry.id, handle);
  }

  // Verify anatomical height & silhouette differentiation across small, dwarf, medium, and tall races
  const halflingY = handlesById.get('c2_rc_race_rivervale_lightfoot_halfling').object3D.bounds.max.y;
  const dwarfY = handlesById.get('c2_rc_race_copperanvil_shield_dwarf').object3D.bounds.max.y;
  const humanY = handlesById.get('c2_rc_race_morningstar_human').object3D.bounds.max.y;
  const goliathY = handlesById.get('c2_rc_race_frostspine_goliath').object3D.bounds.max.y;
  assert.ok(
    halflingY < dwarfY && dwarfY < humanY && humanY < goliathY,
    `Expected ascending sculpted stature: halfling(${halflingY}) < dwarf(${dwarfY}) < human(${humanY}) < goliath(${goliathY})`
  );

  const dragonbornBounds = handlesById.get('c2_rc_race_ancient_dragonborn').object3D.bounds;
  const humanBounds = handlesById.get('c2_rc_race_morningstar_human').object3D.bounds;
  assert.ok(
    (dragonbornBounds.max.z - dragonbornBounds.min.z) > (humanBounds.max.z - humanBounds.min.z),
    'Dragonborn snout + tail depth must exceed standard human depth'
  );

  // Verify manual idempotent dispose() + scope.dispose() clean up all 30 callbacks (1 pack + 29 handles)
  assert.equal(scope.getStats().activeCallbacks, 30);

  const allHandles = Array.from(handlesById.values());
  for (let i = 0; i < 10; i += 1) {
    allHandles[i].dispose();
    allHandles[i].dispose();
    assert.equal(allHandles[i].object3D.disposed, true);
    assert.equal(allHandles[i].object3D.geometryData.quadCount, 0);
  }
  assert.equal(scope.getStats().activeCallbacks, 20);

  const disposeReport = scope.dispose();
  assert.equal(disposeReport.errors.length, 0);
  assert.equal(loaded.disposed, true);

  for (const h of allHandles) {
    assert.equal(h.object3D.disposed, true);
    assert.equal(h.object3D.geometryData.quadCount, 0);
  }

  const finalStats = scope.getStats();
  assert.equal(finalStats.disposed, true);
  assert.equal(finalStats.activeHandles, 0);
  assert.equal(finalStats.activeCallbacks, 0);
  assert.equal(finalStats.activeChildScopes, 0);
  assert.equal(finalStats.errorsCount, 0);
});
