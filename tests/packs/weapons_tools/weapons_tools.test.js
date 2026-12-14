/**
 * @file tests/packs/weapons_tools/weapons_tools.test.js
 * Unit, contract, rig-socket, D&D numerical bound, and micro-voxel visual verification
 * suite for Track C C2-06 (`pack_c2_weapons_tools_instruments`).
 */

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import { auditPackJsSource } from '../../../scripts/engineering/validate-asset-packs.mjs';
import { registerIntoWorldContentRegistry } from '../../../src/content/packs/PackLoader.js';
import defaultPack, {
  ARTISAN_TOOL_ENTRIES,
  MUSICAL_INSTRUMENT_ENTRIES,
  PACK_POLITY_IDS,
  WEAPON_AND_SHIELD_ENTRIES,
  pack,
} from '../../../src/content/packs/weapons_tools/index.js';
import { validateAssetPackDescriptor } from '../../../src/contracts/validators.js';
import { ResourceScope } from '../../../src/core/ResourceScope.js';
import {
  IsekaiRelicAndGuildArtifactBase,
  WorldContentRegistry,
} from '../../../src/registry/PolymorphicBaseClasses.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');
const PACK_DIR = path.join(REPO_ROOT, 'src/content/packs/weapons_tools');

const EXPECTED_IDS = [
  // A. Weapons & Shields (6)
  'c2_wep_morningstar_fluted_longsword',
  'c2_wep_copperanvil_runic_warhammer',
  'c2_wep_emeraldbough_heartwood_longbow',
  'c2_wep_ironthorn_bastion_tower_pavise',
  'c2_wep_steppe_horn_cavalry_recurve_bow',
  'c2_wep_greyharbor_brass_guard_cutlass',
  // B. Artisan Tools (6)
  'c2_wep_tool_mithril_tip_mining_pickaxe',
  'c2_wep_tool_blast_furnace_smith_hammer',
  'c2_wep_tool_dungeon_chef_butcher_cleaver',
  'c2_wep_tool_mistfen_jade_pestle_alembic',
  'c2_wep_tool_pelagic_bamboo_angler_rod',
  'c2_wep_tool_brocade_loom_shuttle_shears',
  // C. Playable Ethnic Instruments (6)
  'c2_wep_inst_pearwood_twelve_string_lute',
  'c2_wep_inst_copperanvil_brass_dulcimer',
  'c2_wep_inst_emeraldbough_willow_harp',
  'c2_wep_inst_steppe_carved_morin_khuur',
  'c2_wep_inst_greyharbor_pearl_concertina',
  'c2_wep_inst_clockwork_polyphonic_hurdy_gurdy',
];

const CANONICAL_SOCKETS = new Set([
  'grip.L',
  'grip.R',
  'back.high',
  'back.low',
  'belt.L',
  'belt.R',
  'cape.root',
]);

const CANONICAL_BONES = new Set([
  'root',
  'pelvis',
  'spine',
  'chest',
  'hand.L',
  'hand.R',
]);

const ALLOWED_EXCLUSIVE_CHANNELS = new Set([
  'BACK_CENTER',
  'BACK_LEFT',
  'BACK_RIGHT',
  'CAPE_VOLUME',
  'HAND_L',
  'HAND_R',
]);

function assertUnitQuaternion(quat, label) {
  assert.ok(quat && typeof quat === 'object', `${label}: missing quaternion`);
  const norm = Math.hypot(quat.x, quat.y, quat.z, quat.w);
  assert.ok(
    Math.abs(norm - 1.0) < 1e-5,
    `${label}: quaternion norm must be 1.0, received ${norm}`
  );
}

function assertValidSocketTransform(st, label) {
  assert.ok(st && typeof st === 'object', `${label}: missing SocketTransform`);
  assert.ok(typeof st.socketId === 'string' && st.socketId.length > 0);
  assert.ok(CANONICAL_BONES.has(st.parentBoneId), `${label}: invalid parentBoneId ${st.parentBoneId}`);
  assert.equal(st.inheritScale, false, `${label}: inheritScale must be false`);
  assert.deepEqual(st.scale, { x: 1, y: 1, z: 1 });
  assertUnitQuaternion(st.rotation, `${label}.rotation`);
  assert.ok(Array.isArray(st.localMatrix) && st.localMatrix.length === 16);
  assert.equal(st.localMatrix[15], 1);
}

test('pack_c2_weapons_tools_instruments passes validateAssetPackDescriptor 100%', () => {
  assert.equal(defaultPack, pack);
  assert.equal(pack.contractVersion, 1);
  assert.equal(pack.packId, 'pack_c2_weapons_tools_instruments');
  assert.equal(pack.packVersion, '1.0.0');
  assert.equal(pack.domain, 'weapons_tools');
  assert.equal(pack.lazyLoadable, true);
  assert.equal(pack.polityIds.length, 9);
  assert.deepEqual(pack.polityIds, PACK_POLITY_IDS);
  assert.deepEqual(pack.baseClassesUsed, ['IsekaiRelicAndGuildArtifactBase']);

  assert.equal(pack.entries.length, 18);
  assert.equal(WEAPON_AND_SHIELD_ENTRIES.length, 6);
  assert.equal(ARTISAN_TOOL_ENTRIES.length, 6);
  assert.equal(MUSICAL_INSTRUMENT_ENTRIES.length, 6);
  assert.deepEqual(
    pack.entries.map((e) => e.id),
    EXPECTED_IDS
  );

  const validation = validateAssetPackDescriptor(pack);
  assert.equal(
    validation.ok,
    true,
    `Expected 0 validation errors, got: ${JSON.stringify(validation.errors)}`
  );
  assert.equal(validation.errors.length, 0);

  const seenRecipes = new Set();
  const coveredPolities = new Set();

  for (const entry of pack.entries) {
    assert.ok(entry.id.startsWith('c2_wep_'));
    assert.ok(entry.iconRecipe.recipeId.startsWith('icon_c2_wep_'));
    assert.equal(seenRecipes.has(entry.iconRecipe.recipeId), false);
    seenRecipes.add(entry.iconRecipe.recipeId);
    coveredPolities.add(entry.polityId);

    assert.equal(entry.category, 'weapon_tool');
    assert.equal(entry.domain, 'weapons_tools');
    assert.equal(entry.baseClass, 'IsekaiRelicAndGuildArtifactBase');
    assert.deepEqual(entry.pivot, { x: 0, y: 0, z: 0 });
    assert.equal(entry.bounds.min.y, 0);
    assert.equal(entry.budget.maxPrimitives, 64);
    assert.equal(entry.budget.maxVertices, 3000);
    assert.equal(entry.budget.maxDrawCalls, 2);
    assert.equal(entry.budget.usesSmoothPrimitives, false);
    assert.deepEqual(entry.budget.geometryPrimitives, [
      'greedy_voxel_quads',
      'stepped_micro_voxel_boxes',
    ]);
  }

  // All 9 canonical polities are represented across the 18 entries
  assert.deepEqual([...coveredPolities].sort(), [...PACK_POLITY_IDS].sort());
});

test('auditPackJsSource scans all JS files in src/content/packs/weapons_tools with 0 violations', () => {
  const jsFiles = fs
    .readdirSync(PACK_DIR)
    .filter((name) => name.endsWith('.js'))
    .sort();

  assert.ok(jsFiles.includes('index.js'));
  assert.ok(jsFiles.length >= 4);

  for (const fileName of jsFiles) {
    const absPath = path.join(PACK_DIR, fileName);
    const source = fs.readFileSync(absPath, 'utf8');
    const relFromPacks = `weapons_tools/${fileName}`;
    const repoRelPath = `src/content/packs/weapons_tools/${fileName}`;
    const errors = auditPackJsSource(source, relFromPacks, {
      repoRoot: REPO_ROOT,
      repoRelPath,
    });
    assert.deepEqual(
      errors,
      [],
      `Expected 0 source hygiene violations in ${repoRelPath}, got: ${JSON.stringify(errors)}`
    );
    assert.equal(source.includes('\u00b7'), false, `${repoRelPath} must contain zero middle-dot characters`);
  }
});

test('attachmentProfile, gripSockets, and interactionSockets enforce unit quaternions and two-hand/stow channels', () => {
  const twoHandRequiredIds = new Set([
    'c2_wep_emeraldbough_heartwood_longbow',
    'c2_wep_steppe_horn_cavalry_recurve_bow',
    'c2_wep_tool_mithril_tip_mining_pickaxe',
    'c2_wep_tool_mistfen_jade_pestle_alembic',
    'c2_wep_tool_pelagic_bamboo_angler_rod',
    'c2_wep_tool_brocade_loom_shuttle_shears',
    ...MUSICAL_INSTRUMENT_ENTRIES.map((e) => e.id),
  ]);

  for (const entry of pack.entries) {
    const ap = entry.attachmentProfile;
    assert.ok(ap && typeof ap === 'object', `${entry.id}: missing attachmentProfile`);
    assert.ok(CANONICAL_SOCKETS.has(ap.primarySocket), `${entry.id}: invalid primarySocket ${ap.primarySocket}`);
    assert.ok(CANONICAL_SOCKETS.has(ap.stowSocket), `${entry.id}: invalid stowSocket ${ap.stowSocket}`);
    assert.equal(ap.inheritScale, false);
    assert.ok(Array.isArray(ap.clearanceShapes) && ap.clearanceShapes.length >= 1);
    assert.ok(Array.isArray(ap.exclusiveChannels) && ap.exclusiveChannels.length >= 1);
    for (const ch of ap.exclusiveChannels) {
      assert.ok(ALLOWED_EXCLUSIVE_CHANNELS.has(ch), `${entry.id}: invalid channel ${ch}`);
    }

    assertValidSocketTransform(ap.primaryGrip, `${entry.id}.primaryGrip`);
    assertValidSocketTransform(ap.stowGrip, `${entry.id}.stowGrip`);

    assert.ok(Array.isArray(entry.gripSockets) && entry.gripSockets.length >= 2);
    for (let i = 0; i < entry.gripSockets.length; i += 1) {
      assertValidSocketTransform(entry.gripSockets[i], `${entry.id}.gripSockets[${i}]`);
    }

    if (twoHandRequiredIds.has(entry.id)) {
      assert.ok(
        CANONICAL_SOCKETS.has(ap.secondarySocket),
        `${entry.id}: two-handed bow/tool/instrument requires secondarySocket`
      );
      assert.notEqual(ap.secondarySocket, ap.primarySocket);
      assertValidSocketTransform(ap.secondaryGrip, `${entry.id}.secondaryGrip`);
      assert.ok(ap.exclusiveChannels.includes('HAND_L'));
      assert.ok(ap.exclusiveChannels.includes('HAND_R'));
      assert.equal(entry.gripSockets.length, 3);
    }

    assert.ok(Array.isArray(entry.interactionSockets) && entry.interactionSockets.length >= 3);
    for (const sock of entry.interactionSockets) {
      assertUnitQuaternion(sock.approachLocal.rotation, `${sock.id}.approach`);
      assertUnitQuaternion(sock.contactLocal.rotation, `${sock.id}.contact`);
      assertUnitQuaternion(sock.exitLocal.rotation, `${sock.id}.exit`);
    }
  }

  // Tower pavise is left-hand shield + back stow
  const pavise = pack.entries.find((e) => e.id === 'c2_wep_ironthorn_bastion_tower_pavise');
  assert.equal(pavise.attachmentProfile.primarySocket, 'grip.L');
  assert.equal(pavise.attachmentProfile.stowSocket, 'back.high');
});

test('registerIntoWorldContentRegistry registers 18 IsekaiRelicAndGuildArtifactBase items within D&D enchantment and price caps', async () => {
  const registry = new WorldContentRegistry();
  const report = registerIntoWorldContentRegistry(pack, registry);

  assert.equal(report.packId, 'pack_c2_weapons_tools_instruments');
  assert.equal(report.domain, 'weapons_tools');
  assert.equal(report.registeredCount, 18);
  assert.equal(report.byBaseClass.IsekaiRelicAndGuildArtifactBase, 18);
  assert.equal(registry.isekaiRelicsAndArtifacts.size, 18);

  for (const entry of pack.entries) {
    const meta = entry.equipmentMeta;
    assert.ok(
      Number.isInteger(meta.enchantmentBonus) &&
        meta.enchantmentBonus >= 0 &&
        meta.enchantmentBonus <= 3 &&
        meta.enchantmentBonus <= 5,
      `${entry.id}: enchantmentBonus (${meta.enchantmentBonus}) must be in [0, 3] <= +5`
    );
    assert.ok(meta.buyPrice > 0, `${entry.id}: buyPrice must be > 0`);
    assert.ok(
      meta.sellPrice > 0 && meta.sellPrice <= 0.75 * meta.buyPrice,
      `${entry.id}: sellPrice (${meta.sellPrice}) must be <= 0.75 * buyPrice (${meta.buyPrice})`
    );

    const inst = registry.isekaiRelicsAndArtifacts.get(entry.id);
    assert.ok(inst instanceof IsekaiRelicAndGuildArtifactBase);
    assert.equal(inst.attachmentProfile, entry.attachmentProfile);
    assert.equal(inst.gripSockets, entry.gripSockets);

    const maskedView = inst.inspectArtifactView(false);
    assert.equal(maskedView.isAppraised, false);

    const appraisal = inst.attemptTrueEyeAppraisal({ hasTrueSight: true });
    assert.equal(appraisal.appraised, true);
    assert.equal(appraisal.view.displayNameZh, entry.name);
    assert.ok(appraisal.view.stats.enchantmentBonus <= 3);
    assert.ok(appraisal.view.stats.sellPrice <= 0.75 * appraisal.view.stats.buyPrice);

    const equipHighRank = inst.canEquipWithGuildPlate('A', true);
    assert.equal(equipHighRank.allowed, true);
  }

  const loadScope = new ResourceScope('test_c2_wep_load');
  const loaded = await pack.load(loadScope);
  assert.equal(loaded.instances.length, 18);
  loadScope.dispose();
});

test('buildVisual lazily constructs y=0 grounded micro-voxel greedy meshes within weapon_tool budget and disposes cleanly', () => {
  const scope = new ResourceScope('test_c2_wep_visuals');
  const handles = [];

  for (const entry of pack.entries) {
    const handle = entry.buildVisual({ scope });
    handles.push(handle);

    assert.equal(handle.assetId, entry.id);
    assert.equal(handle.disposed, false);

    const ud = handle.object3D.userData;
    assert.equal(ud.zeroFloatingVoxelsVerified, true);
    assert.equal(ud.floatingVoxelCount, 0);
    assert.equal(ud.computedBounds.min.y, 0, `${entry.id} mesh min.y must sit exactly at y = 0`);

    assert.ok(
      ud.primitiveCount >= 8 &&
        ud.primitiveCount <= entry.budget.declaredPrimitives &&
        ud.primitiveCount <= 64,
      `${entry.id}: primitiveCount ${ud.primitiveCount} exceeded declared ${entry.budget.declaredPrimitives} or cap 64`
    );
    assert.ok(
      ud.vertexCount >= 60 &&
        ud.vertexCount <= entry.budget.declaredVertices &&
        ud.vertexCount <= 3000,
      `${entry.id}: vertexCount ${ud.vertexCount} exceeded declared ${entry.budget.declaredVertices} or cap 3000`
    );
    assert.ok(
      ud.drawCallCount >= 1 &&
        ud.drawCallCount <= entry.budget.declaredDrawCalls &&
        ud.drawCallCount <= 2,
      `${entry.id}: drawCallCount ${ud.drawCallCount} exceeded cap 2`
    );
    assert.equal(handle.object3D.children.length, ud.drawCallCount);
  }

  const disposeReport = scope.dispose();
  assert.equal(disposeReport.errors.length, 0);
  for (const handle of handles) {
    assert.equal(handle.disposed, true);
    assert.equal(handle.object3D.children.length, 0);
  }
});
