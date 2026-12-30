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
    assert.equal(raceEntry.craftTier, 'v3_mastercraft');
    const cm = raceEntry.creatureMeta;
    assert.ok(cm, `${raceEntry.id} missing creatureMeta`);
    assert.equal(cm.rigCategory, 'biped');
    // Descriptor voxelSizeMeters reflects 10mm modular_v2 standalone export pitch
    // (phase2Wire.js prefers mod.VOXEL_SIZE_METERS over _PHASE2_OVERRIDES.vs = 0.0125).
    assert.equal(cm.voxelSizeMeters, 0.01, `${raceEntry.id} creatureMeta.voxelSizeMeters mismatch`);
    assert.equal(raceEntry.budget.voxelSizeMeters, cm.voxelSizeMeters);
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
    assert.equal(clsEntry.craftTier, 'v3_mastercraft');
    assert.equal(clsEntry.budget.voxelSizeMeters, 0.007, `${clsEntry.id} class shrine pitch mismatch`);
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
    const handle = entry.buildVisual({ scope, variantSeed: 7, lod: 0, lodLevel: 0 });
    assert.equal(handle.assetId, entry.id);

    const obj = handle.object3D;
    assert.equal(obj.isObject3D, true);
    assert.equal(obj.disposed, false);
    assert.equal(obj.bounds.min.y, 0, `${entry.id} mesh bounds.min.y must sit strictly on y = 0`);
    assert.ok(
      obj.bounds.max.y <= entry.bounds.max.y + 1e-3,
      `${entry.id} bounds.max.y (${obj.bounds.max.y}) exceeds entry.bounds.max.y (${entry.bounds.max.y})`
    );

    assert.equal(handle.craftTier, 'v3_mastercraft');
    assert.equal(handle.stats.hasBakedAO, true);
    if (entry.baseClass === 'RaceAndSubraceBase') {
      assert.equal(handle.styleId, 'teardown_v7_option3');
      assert.ok(handle.stats.voxelSizeMeters >= 0.01 && handle.stats.voxelSizeMeters <= 0.014);
      assert.ok(handle.stats.headPitchMeters >= 0.01 && handle.stats.headPitchMeters <= 0.014);
      assert.ok(handle.stats.bodyPitchMeters >= 0.02 && handle.stats.bodyPitchMeters <= 0.032);
      assert.ok(handle.stats.headPitchMeters < handle.stats.bodyPitchMeters);
      if (entry.id === 'c2_rc_race_morningstar_human' || entry.id === 'c2_rc_race_steppe_nomad_human') {
        assert.equal(handle.stats.bodyPitchMeters, 0.03125);
        assert.equal(handle.stats.headPitchMeters, 0.0125);
      }
    } else {
      assert.equal(handle.stats.voxelSizeMeters, 0.007);
    }

    assert.ok(Array.isArray(obj.buffers) && obj.buffers.length > 0, `${entry.id} missing sub-mesh buffers`);
    const meshChildren = (obj.children || []).filter((c) => c.isMesh);
    assert.equal(meshChildren.length, obj.buffers.length, `${entry.id} mesh child count must match buffer count`);
    for (const mesh of meshChildren) {
      assert.equal(mesh.castShadow, true, `${entry.id} mesh ${mesh.name} castShadow must be true`);
      assert.equal(mesh.receiveShadow, true, `${entry.id} mesh ${mesh.name} receiveShadow must be true`);
    }

    let totalQuads = 0;
    let totalVertices = 0;
    for (const buf of obj.buffers) {
      assert.ok(buf.positions instanceof Float32Array);
      assert.ok(buf.normals instanceof Float32Array);
      assert.ok(buf.colors instanceof Float32Array);
      assert.ok(buf.indices instanceof Uint32Array || buf.indices instanceof Uint16Array);
      assert.ok(buf.quadCount > 0);
      assert.equal(buf.vertexCount, buf.quadCount * 4);
      assert.equal(buf.positions.length, buf.vertexCount * 3);
      assert.equal(buf.normals.length, buf.vertexCount * 3);
      assert.equal(buf.colors.length, buf.vertexCount * 3);
      assert.equal(buf.indices.length, buf.quadCount * 6);
      totalQuads += buf.quadCount;
      totalVertices += buf.vertexCount;

      // Outward CCW winding check across every sub-mesh quad
      for (let q = 0; q < buf.quadCount; q += 1) {
        const i0 = buf.indices[q * 6] * 3;
        const i1 = buf.indices[q * 6 + 1] * 3;
        const i2 = buf.indices[q * 6 + 2] * 3;
        const e1x = buf.positions[i1] - buf.positions[i0];
        const e1y = buf.positions[i1 + 1] - buf.positions[i0 + 1];
        const e1z = buf.positions[i1 + 2] - buf.positions[i0 + 2];
        const e2x = buf.positions[i2] - buf.positions[i0];
        const e2y = buf.positions[i2 + 1] - buf.positions[i0 + 1];
        const e2z = buf.positions[i2 + 2] - buf.positions[i0 + 2];
        const cx = e1y * e2z - e1z * e2y;
        const cy = e1z * e2x - e1x * e2z;
        const cz = e1x * e2y - e1y * e2x;
        const dot = cx * buf.normals[i0] + cy * buf.normals[i0 + 1] + cz * buf.normals[i0 + 2];
        assert.ok(dot > 0, `${entry.id} buffer ${buf.materialKey} quad ${q} winding mismatch`);
      }
    }
    assert.equal(totalQuads, handle.stats.quadCount);
    assert.equal(totalVertices, handle.stats.vertexCount);

    // 3-tier monotonic LOD reduction (isolated scope so main scope tracks 1 pack + 29 handles)
    const lodScope = new ResourceScope(`test:races_classes:lod:${entry.id}`);
    const hLod1 = entry.buildVisual({ scope: lodScope, variantSeed: 7, lod: 1, lodLevel: 1 });
    const hLod2 = entry.buildVisual({ scope: lodScope, variantSeed: 7, lod: 2, lodLevel: 2 });
    const q0 = handle.stats.quadCount;
    const q1 = hLod1.stats.quadCount;
    const q2 = hLod2.stats.quadCount;
    assert.ok(
      q0 > q1 && q1 >= q2 && q2 > 0,
      `${entry.id} LODs not monotonic: [${q0}, ${q1}, ${q2}]`
    );
    assert.equal(lodScope.dispose().errors.length, 0);
    assert.equal(lodScope.getStats().activeCallbacks, 0);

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

  // Verify manual idempotent dispose() + scope.dispose() clean up all 31 callbacks:
  // 2 pack hooks (phase2Wire.js outer wrapper + basePack.load inner hook) + 29 handles.
  assert.equal(scope.getStats().activeCallbacks, 31);

  const allHandles = Array.from(handlesById.values());
  for (let i = 0; i < 10; i += 1) {
    allHandles[i].dispose();
    allHandles[i].dispose();
    assert.equal(allHandles[i].object3D.disposed, true);
    assert.equal(allHandles[i].object3D.buffers.length, 0);
    assert.equal(allHandles[i].object3D.children.length, 0);
  }
  assert.equal(scope.getStats().activeCallbacks, 21);

  const disposeReport = scope.dispose();
  assert.equal(disposeReport.errors.length, 0);
  assert.equal(loaded.disposed, true);

  for (const h of allHandles) {
    assert.equal(h.object3D.disposed, true);
    assert.equal(h.object3D.buffers.length, 0);
    assert.equal(h.object3D.children.length, 0);
  }

  const finalStats = scope.getStats();
  assert.equal(finalStats.disposed, true);
  assert.equal(finalStats.activeHandles, 0);
  assert.equal(finalStats.activeCallbacks, 0);
  assert.equal(finalStats.activeChildScopes, 0);
  assert.equal(finalStats.errorsCount, 0);
});
