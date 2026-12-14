/**
 * @file tests/packs/weapons_tools/weapons_tools.test.js
 * Unit, contract, rig-socket, D&D numerical bound, and C5 micro-voxel anatomical
 * hierarchy verification suite for Track C C5-04 (`pack_c2_weapons_tools_instruments`,
 * 18 re-sculpted C2 items + 12 new C5 artisan tools & cultural weapons = 30 assets).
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
  C2_REWORKED_ENTRIES,
  C5_EXPANSION_ENTRIES,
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

const EXPECTED_C2_ORIGINAL_IDS = [
  // A. Original Weapons & Shields (6)
  'c2_wep_morningstar_fluted_longsword',
  'c2_wep_copperanvil_runic_warhammer',
  'c2_wep_emeraldbough_heartwood_longbow',
  'c2_wep_ironthorn_bastion_tower_pavise',
  'c2_wep_steppe_horn_cavalry_recurve_bow',
  'c2_wep_greyharbor_brass_guard_cutlass',
  // B. Original Artisan Tools (6)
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

const EXPECTED_C5_NEW_IDS = [
  // D. Round C5 Daily Artisan Tools (6)
  'c5_wt_tool_joiner_tension_frame_saw',
  'c5_wt_tool_forgesmith_tongs_crosspeen_set',
  'c5_wt_tool_apothecary_brass_herb_shears',
  'c5_wt_tool_prospector_compass_geode_pick',
  'c5_wt_tool_baker_carved_oak_oven_peel',
  'c5_wt_tool_clockmaker_archimedes_hand_drill',
  // E. Round C5 Cultural Signature Weapons & Shields (6)
  'c5_wt_wep_morningstar_flanged_sun_mace',
  'c5_wt_wep_emerald_twin_crescent_glaive',
  'c5_wt_wep_ironthorn_bearded_breach_axe',
  'c5_wt_shd_greyharbor_compass_brass_buckler',
  'c5_wt_wep_steppe_wolfhead_recurved_chakram_whip',
  'c5_wt_wep_astral_starchart_scribe_rapier',
];

const EXPECTED_ALL_30_IDS = [
  ...EXPECTED_C2_ORIGINAL_IDS,
  ...EXPECTED_C5_NEW_IDS,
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
  assert.ok(
    CANONICAL_BONES.has(st.parentBoneId),
    `${label}: invalid parentBoneId ${st.parentBoneId}`
  );
  assert.equal(st.inheritScale, false, `${label}: inheritScale must be false`);
  assert.deepEqual(st.scale, { x: 1, y: 1, z: 1 });
  assertUnitQuaternion(st.rotation, `${label}.rotation`);
  assert.ok(Array.isArray(st.localMatrix) && st.localMatrix.length === 16);
  assert.equal(st.localMatrix[15], 1);
}

test('pack_c2_weapons_tools_instruments (30 entries) passes validateAssetPackDescriptor 100%', () => {
  assert.equal(defaultPack, pack);
  assert.equal(pack.contractVersion, 1);
  assert.equal(pack.packId, 'pack_c2_weapons_tools_instruments');
  assert.equal(pack.packVersion, '1.0.0');
  assert.equal(pack.domain, 'weapons_tools');
  assert.equal(pack.lazyLoadable, true);
  assert.equal(pack.polityIds.length, 9);
  assert.deepEqual(pack.polityIds, PACK_POLITY_IDS);
  assert.deepEqual(pack.baseClassesUsed, ['IsekaiRelicAndGuildArtifactBase']);

  assert.equal(pack.entries.length, 30);
  assert.equal(C2_REWORKED_ENTRIES.length, 18);
  assert.equal(C5_EXPANSION_ENTRIES.length, 12);
  assert.equal(WEAPON_AND_SHIELD_ENTRIES.length, 12);
  assert.equal(ARTISAN_TOOL_ENTRIES.length, 12);
  assert.equal(MUSICAL_INSTRUMENT_ENTRIES.length, 6);

  // Original 18 C2 IDs remain 100% preserved in order, followed by 12 C5 IDs
  assert.deepEqual(
    C2_REWORKED_ENTRIES.map((e) => e.id),
    EXPECTED_C2_ORIGINAL_IDS
  );
  assert.deepEqual(
    C5_EXPANSION_ENTRIES.map((e) => e.id),
    EXPECTED_C5_NEW_IDS
  );
  assert.deepEqual(
    pack.entries.map((e) => e.id),
    EXPECTED_ALL_30_IDS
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

  for (let i = 0; i < pack.entries.length; i += 1) {
    const entry = pack.entries[i];
    if (i < 18) {
      assert.ok(entry.id.startsWith('c2_wep_'));
      assert.ok(entry.iconRecipe.recipeId.startsWith('icon_c2_wep_'));
    } else {
      assert.ok(entry.id.startsWith('c5_wt_'));
      assert.ok(entry.iconRecipe.recipeId.startsWith('icon_c5_wt_'));
    }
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

  // All 9 canonical polities are represented across the 30 entries
  assert.deepEqual([...coveredPolities].sort(), [...PACK_POLITY_IDS].sort());
});

test('auditPackJsSource scans all JS files in src/content/packs/weapons_tools with 0 violations', () => {
  const jsFiles = fs
    .readdirSync(PACK_DIR)
    .filter((name) => name.endsWith('.js'))
    .sort();

  assert.ok(jsFiles.includes('index.js'));
  assert.ok(jsFiles.includes('c5ExpansionSpecs.js'));
  assert.ok(jsFiles.length >= 5);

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
    assert.equal(
      source.includes('\u00b7'),
      false,
      `${repoRelPath} must contain zero middle-dot characters`
    );
  }
});

test('attachmentProfile, gripSockets, and interactionSockets enforce unit quaternions and two-hand/stow channels across all 30 items', () => {
  const twoHandRequiredIds = new Set([
    'c2_wep_emeraldbough_heartwood_longbow',
    'c2_wep_steppe_horn_cavalry_recurve_bow',
    'c2_wep_tool_mithril_tip_mining_pickaxe',
    'c2_wep_tool_mistfen_jade_pestle_alembic',
    'c2_wep_tool_pelagic_bamboo_angler_rod',
    'c2_wep_tool_brocade_loom_shuttle_shears',
    'c5_wt_tool_joiner_tension_frame_saw',
    'c5_wt_tool_forgesmith_tongs_crosspeen_set',
    'c5_wt_tool_prospector_compass_geode_pick',
    'c5_wt_tool_baker_carved_oak_oven_peel',
    'c5_wt_tool_clockmaker_archimedes_hand_drill',
    'c5_wt_wep_emerald_twin_crescent_glaive',
    'c5_wt_wep_ironthorn_bearded_breach_axe',
    ...MUSICAL_INSTRUMENT_ENTRIES.map((e) => e.id),
  ]);

  for (const entry of pack.entries) {
    const ap = entry.attachmentProfile;
    assert.ok(ap && typeof ap === 'object', `${entry.id}: missing attachmentProfile`);
    assert.ok(
      CANONICAL_SOCKETS.has(ap.primarySocket),
      `${entry.id}: invalid primarySocket ${ap.primarySocket}`
    );
    assert.ok(
      CANONICAL_SOCKETS.has(ap.stowSocket),
      `${entry.id}: invalid stowSocket ${ap.stowSocket}`
    );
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
        `${entry.id}: two-handed weapon/tool/instrument requires secondarySocket`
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

  // Both shields equip on left hand (grip.L)
  const pavise = pack.entries.find((e) => e.id === 'c2_wep_ironthorn_bastion_tower_pavise');
  assert.equal(pavise.attachmentProfile.primarySocket, 'grip.L');
  assert.equal(pavise.attachmentProfile.stowSocket, 'back.high');

  const buckler = pack.entries.find(
    (e) => e.id === 'c5_wt_shd_greyharbor_compass_brass_buckler'
  );
  assert.equal(buckler.attachmentProfile.primarySocket, 'grip.L');
  assert.equal(buckler.attachmentProfile.stowSocket, 'belt.L');
});

test('registerIntoWorldContentRegistry registers all 30 IsekaiRelicAndGuildArtifactBase items within D&D enchantment and price caps', async () => {
  const registry = new WorldContentRegistry();
  const report = registerIntoWorldContentRegistry(pack, registry);

  assert.equal(report.packId, 'pack_c2_weapons_tools_instruments');
  assert.equal(report.domain, 'weapons_tools');
  assert.equal(report.registeredCount, 30);
  assert.equal(report.byBaseClass.IsekaiRelicAndGuildArtifactBase, 30);
  assert.equal(registry.isekaiRelicsAndArtifacts.size, 30);

  for (const entry of pack.entries) {
    const meta = entry.equipmentMeta;
    assert.ok(
      Number.isInteger(meta.enchantmentBonus) &&
        meta.enchantmentBonus >= 0 &&
        meta.enchantmentBonus <= 3,
      `${entry.id}: enchantmentBonus (${meta.enchantmentBonus}) must be in [0, 3]`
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

  const loadScope = new ResourceScope('test_c5_wep_load');
  const loaded = await pack.load(loadScope);
  assert.equal(loaded.instances.length, 30);
  loadScope.dispose();
});

test('buildVisual lazily constructs y=0 grounded 3D anatomical micro-voxel meshes (>=4 color strata, 3 texture tiers in <=2 DrawCalls, variable cross-section relief) within weapon_tool budget', () => {
  const scope = new ResourceScope('test_c5_wep_visuals');
  const handles = [];

  for (const entry of pack.entries) {
    const handle = entry.buildVisual({ scope });
    handles.push(handle);

    assert.equal(handle.assetId, entry.id);
    assert.equal(handle.craftTier, 'v2_sculpted');
    assert.equal(handle.stats.hasBakedAO, true);
    assert.ok(
      entry.budget.voxelSizeMeters >= 0.012 && entry.budget.voxelSizeMeters <= 0.020,
      `${entry.id}: voxelSizeMeters ${entry.budget.voxelSizeMeters} outside [0.012, 0.020]`
    );
    assert.equal(handle.disposed, false);

    const ud = handle.object3D.userData;
    assert.equal(ud.zeroFloatingVoxelsVerified, true);
    assert.equal(ud.floatingVoxelCount, 0);
    assert.equal(
      ud.computedBounds.min.y,
      0,
      `${entry.id} mesh min.y must sit exactly at y = 0`
    );

    // Exact computed AABB alignment with declared entry.bounds
    for (const corner of ['min', 'max']) {
      for (const axis of ['x', 'y', 'z']) {
        assert.ok(
          Math.abs(ud.computedBounds[corner][axis] - entry.bounds[corner][axis]) <= 1e-3,
          `${entry.id}: computedBounds.${corner}.${axis} (${ud.computedBounds[corner][axis]}) != declared (${entry.bounds[corner][axis]})`
        );
      }
    }

    // Strict weapon_tool budget compliance
    assert.ok(
      ud.primitiveCount >= 20 &&
        ud.primitiveCount <= entry.budget.declaredPrimitives &&
        ud.primitiveCount <= 64,
      `${entry.id}: primitiveCount ${ud.primitiveCount} outside [20, min(${entry.budget.declaredPrimitives}, 64)]`
    );
    assert.ok(
      ud.vertexCount >= 800 &&
        ud.vertexCount <= 2500 &&
        ud.vertexCount <= entry.budget.declaredVertices &&
        ud.vertexCount <= 3000,
      `${entry.id}: vertexCount ${ud.vertexCount} outside [800, 2500]`
    );
    assert.equal(
      ud.drawCallCount,
      2,
      `${entry.id}: drawCallCount (${ud.drawCallCount}) must merge 3 material tiers into exactly 2 DrawCalls (<= 2)`
    );
    assert.equal(handle.object3D.children.length, ud.drawCallCount);

    // Micro-voxel anatomical color stratification (>= 4 distinct hex colors across metal/wood-leather/rune)
    assert.ok(
      ud.distinctColorCount >= 4,
      `${entry.id}: expected >= 4 distinct anatomical hex colors, got ${ud.distinctColorCount}`
    );
    assert.ok(
      Array.isArray(ud.distinctPaletteHexes) && ud.distinctPaletteHexes.length >= 4
    );

    // Verify vertex colors inside compiled mesh buffers also span >= 4 unique RGB triplets
    const meshRgbTriplets = new Set();
    for (const child of handle.object3D.children) {
      const colArr = child.geometry.attributes.color.array;
      for (let i = 0; i < colArr.length; i += 3) {
        const key = `${Math.round(colArr[i] * 255)},${Math.round(colArr[i + 1] * 255)},${Math.round(colArr[i + 2] * 255)}`;
        meshRgbTriplets.add(key);
      }
    }
    assert.ok(
      meshRgbTriplets.size >= 4,
      `${entry.id}: compiled mesh vertex buffer must contain >= 4 distinct RGB colors, got ${meshRgbTriplets.size}`
    );

    // All 3 visual texture tiers present (matte wood/leather + forged metal + rune/string/temper glow)
    assert.ok(
      ud.tierVoxelCounts.matteWoodLeatherVoxels > 0,
      `${entry.id}: missing matte hardwood / wrapped leather tier voxels`
    );
    assert.ok(
      ud.tierVoxelCounts.forgedMetalVoxels > 0,
      `${entry.id}: missing forged metal / brass tier voxels`
    );
    assert.ok(
      ud.tierVoxelCounts.runeStringTemperGlowVoxels > 0,
      `${entry.id}: missing rune inlay / string sheen / temper glow tier voxels`
    );

    // Non-flat 3D stepped cross-section relief (proves guards, fullers, bevels, grips, bosses)
    const csp = ud.crossSectionProfile;
    assert.equal(
      csp.hasSteppedThreeDimensionalRelief,
      true,
      `${entry.id}: item lacks 3D stepped cross-section relief (${JSON.stringify(csp)})`
    );
    assert.ok(csp.maxSpanZ >= 3, `${entry.id}: maxSpanZ (${csp.maxSpanZ}) must be >= 3 voxels`);
    assert.ok(
      csp.distinctZSpans >= 2,
      `${entry.id}: distinctZSpans (${csp.distinctZSpans}) must vary across height slices`
    );
    assert.ok(
      csp.distinctXSpans >= 3,
      `${entry.id}: distinctXSpans (${csp.distinctXSpans}) must vary across height slices`
    );
  }

  const disposeReport = scope.dispose();
  assert.equal(disposeReport.errors.length, 0);
  for (const handle of handles) {
    assert.equal(handle.disposed, true);
    assert.equal(handle.object3D.children.length, 0);
  }
});
