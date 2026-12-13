/**
 * @file tests/packs/pets/pets.test.js
 * Verification suite for Track C C2-04 (`pack_c2_pets_companions`).
 *
 * Run with:
 *   node --test tests/packs/pets/pets.test.js
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import defaultPack, { pack } from '../../../src/content/packs/pets/index.js';
import { validateAssetPackDescriptor } from '../../../src/contracts/validators.js';
import { registerIntoWorldContentRegistry } from '../../../src/content/packs/PackLoader.js';
import { ResourceScope } from '../../../src/core/ResourceScope.js';
import {
  NATURAL_FAUNA_SIZE_TIER_SPECS,
  PET_FIELD_SPECIALTIES,
  PET_LATENT_AFFINITY_DEMEANORS,
  TameablePetArchetypeBase,
  WorldContentRegistry,
} from '../../../src/registry/PolymorphicBaseClasses.js';
import { auditPackJsSource } from '../../../scripts/engineering/validate-asset-packs.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');
const PACK_DIR = path.join(REPO_ROOT, 'src/content/packs/pets');

const EXPECTED_PET_IDS = [
  'c2_pet_border_shepherd_dog',
  'c2_pet_golden_retriever_hound',
  'c2_pet_frost_husky_sled_dog',
  'c2_pet_calico_mouser_cat',
  'c2_pet_orange_tabby_hearth_cat',
  'c2_pet_harbor_river_otter',
  'c2_pet_steppe_redtail_falcon',
  'c2_pet_royal_homing_dove',
  'c2_pet_copperanvil_mine_badger',
  'c2_pet_emeraldbough_white_ferret',
  'c2_pet_mistfen_mossback_terrapin',
  'c2_pet_pack_companion_burro',
];

const FORBIDDEN_AFFINITY_NUMERIC_KEYS = [
  'score',
  'affinity',
  'affinityScore',
  'affinityPct',
  'affinityPercent',
  'bond',
  'bondScore',
  'latentBond',
  'internalLatentBond',
  '_hiddenBondLatent',
  'trustScore',
  'trustPct',
  'percentage',
];

test('pack_c2_pets_companions passes validateAssetPackDescriptor 100%', () => {
  assert.equal(pack, defaultPack, 'Named export pack and default export must match');
  assert.equal(pack.contractVersion, 1);
  assert.equal(pack.packId, 'pack_c2_pets_companions');
  assert.equal(pack.packVersion, '1.0.0');
  assert.equal(pack.domain, 'pets');
  assert.equal(pack.lazyLoadable, true);
  assert.deepEqual(pack.baseClassesUsed, ['TameablePetArchetypeBase']);
  assert.equal(Array.isArray(pack.polityIds) && pack.polityIds.length, 9);
  assert.equal(pack.entries.length, 12);

  const validation = validateAssetPackDescriptor(pack);
  assert.equal(
    validation.ok,
    true,
    `Expected 0 contract validation errors, got: ${JSON.stringify(validation.errors, null, 2)}`
  );

  assert.deepEqual(pack.entries.map((e) => e.id), EXPECTED_PET_IDS);

  for (const entry of pack.entries) {
    assert.equal(entry.category, 'pet');
    assert.ok(entry.id.startsWith('c2_pet_'));
    assert.equal(entry.iconRecipe.recipeId, `icon_${entry.id}`);
    assert.ok(entry.iconRecipe.recipeId.startsWith('icon_c2_pet_'));
    assert.deepEqual(entry.pivot, { x: 0, y: 0, z: 0 });
    assert.equal(entry.pivotOrigin, 'feet_bottom_center');
    assert.equal(entry.bounds.min.y, 0);
    assert.equal(entry.creatureMeta.plainNamingVerified, true);
    assert.ok(entry.budget.maxPrimitives <= 110);
    assert.ok(entry.budget.maxVertices <= 5400);
    assert.ok(entry.budget.maxDrawCalls <= 2);
    assert.equal(entry.budget.usesSmoothPrimitives, false);
    assert.ok(Array.isArray(entry.interactionSockets) && entry.interactionSockets.length >= 2);
  }
});

test('auditPackJsSource scans all JS files under src/content/packs/pets with 0 violations', () => {
  const jsFiles = fs
    .readdirSync(PACK_DIR)
    .filter((f) => f.endsWith('.js') || f.endsWith('.mjs'))
    .sort();

  assert.ok(jsFiles.includes('index.js'));

  for (const file of jsFiles) {
    const absPath = path.join(PACK_DIR, file);
    const relFromPacks = `pets/${file}`;
    const repoRelPath = `src/content/packs/pets/${file}`;
    const source = fs.readFileSync(absPath, 'utf8');
    const violations = auditPackJsSource(source, relFromPacks, {
      repoRoot: REPO_ROOT,
      repoRelPath,
    });
    assert.deepEqual(
      violations,
      [],
      `Expected 0 source hygiene/isolation violations in ${repoRelPath}, got: ${JSON.stringify(violations)}`
    );
  }
});

test('registerIntoWorldContentRegistry registers all 12 pets covering all 4 field specialties and 4 follow gaits', () => {
  const registry = new WorldContentRegistry();
  const res = registerIntoWorldContentRegistry(pack, registry);

  assert.equal(res.packId, 'pack_c2_pets_companions');
  assert.equal(res.domain, 'pets');
  assert.equal(res.registeredCount, 12);
  assert.equal(registry.tameablePetArchetypes.size, 12);

  const seenSpecialties = new Set();
  const seenGaits = new Set();

  for (const entry of pack.entries) {
    const pet = registry.tameablePetArchetypes.get(entry.id);
    assert.ok(pet instanceof TameablePetArchetypeBase);
    assert.equal(pet.validatePlainNamingContract().valid, true);

    const tierSpec = NATURAL_FAUNA_SIZE_TIER_SPECS[pet.sizeTier];
    assert.ok(
      pet.bodySizeM >= tierSpec.minSizeM && pet.bodySizeM <= tierSpec.maxSizeM,
      `${pet.id} bodySizeM (${pet.bodySizeM}) out of ${pet.sizeTier} range`
    );

    seenSpecialties.add(pet.fieldSpecialtySpec.specialtyType);
    seenGaits.add(pet.followGaitSpec.gaitStyle);
  }

  for (const reqSpec of Object.values(PET_FIELD_SPECIALTIES)) {
    assert.ok(seenSpecialties.has(reqSpec), `Missing PET_FIELD_SPECIALTIES coverage: ${reqSpec}`);
  }
  for (const reqGait of ['bounding_trot', 'padded_feline_prowl', 'perch_glide_hop', 'waddle_scurry']) {
    assert.ok(seenGaits.has(reqGait), `Missing followGaitSpec.gaitStyle coverage: ${reqGait}`);
  }
});

test('feeding posture upgrades across 4 demeanor tiers with zero raw affinity number or enumerable numeric leak', () => {
  const allowedTags = new Set(Object.values(PET_LATENT_AFFINITY_DEMEANORS));

  for (const entry of pack.entries) {
    const pet = entry.createInstance();
    const favBait = pet.favoriteBaits[0];
    const badBait = pet.dislikedBaitIds[0];

    const v0 = pet.resolveVisibleDemeanor(5);
    assert.equal(v0.demeanorTag, 'wary_sniff');
    assert.equal(v0.exposesRawAffinityNumber, false);

    const f1 = pet.evaluateFeedingInteraction(favBait.itemId, 5);
    const f2 = pet.evaluateFeedingInteraction(favBait.itemId, 34);
    const f3 = pet.evaluateFeedingInteraction(favBait.itemId, 65);
    const fBad = pet.evaluateFeedingInteraction(badBait, 20);

    assert.equal(f1.acceptedBait, true);
    assert.equal(f1.isFavoriteBait, true);
    assert.equal(f1.demeanorTag, 'curious_tilt');
    assert.equal(f2.demeanorTag, 'loyal_trot');
    assert.equal(f3.demeanorTag, 'belly_roll_trust');
    assert.equal(fBad.acceptedBait, false);

    for (const viewObj of [v0, f1, f2, f3, fBad]) {
      assert.equal(viewObj.exposesRawAffinityNumber, false);
      assert.ok(allowedTags.has(viewObj.demeanorTag));
      for (const k of Object.keys(viewObj)) {
        assert.equal(
          FORBIDDEN_AFFINITY_NUMERIC_KEYS.includes(k),
          false,
          `Forbidden affinity key "${k}" leaked on ${pet.id}`
        );
        assert.notEqual(
          typeof viewObj[k],
          'number',
          `Enumerable numeric property "${k}: ${viewObj[k]}" leaked on ${pet.id} interaction view`
        );
      }
    }

    const runtimePetState = {};
    f3.applyInternalStateUpdate(runtimePetState);
    assert.deepEqual(Object.keys(runtimePetState), ['demeanorTag']);
    assert.equal(runtimePetState.demeanorTag, 'belly_roll_trust');
    assert.equal(/\d/.test(JSON.stringify(runtimePetState)), false);
  }
});

test('wilderness specialty checks and shop premises housekeeping gains operate accurately per demeanor', () => {
  for (const entry of pack.entries) {
    const pet = entry.createInstance();

    const waryField = pet.evaluateFieldUtilityCheck({ demeanorTag: 'wary_sniff', targetDistM: 4.0 });
    assert.equal(waryField.triggered, false);

    const trustedField = pet.evaluateFieldUtilityCheck({ demeanorTag: 'belly_roll_trust', targetDistM: 6.0 });
    assert.equal(trustedField.triggered, true);
    assert.equal(trustedField.specialtyType, pet.fieldSpecialtySpec.specialtyType);
    assert.ok(trustedField.effectiveBonus > pet.fieldSpecialtySpec.baseSkillCheckBonus);

    const waryShop = pet.evaluatePremisesHousekeepingEffect({ demeanorTag: 'wary_sniff', hasPetBed: true });
    assert.equal(waryShop.activeOnPremises, false);
    assert.equal(waryShop.customerFootfallMultiplier, 1.0);

    const trustedShop = pet.evaluatePremisesHousekeepingEffect({ demeanorTag: 'belly_roll_trust', hasPetBed: true });
    assert.equal(trustedShop.activeOnPremises, true);
    assert.ok(trustedShop.customerFootfallMultiplier > 1.1);
    assert.ok(trustedShop.spoilageReductionPct > 0);
    assert.ok(trustedShop.nightSecurityBonus > 0);
  }
});

test('buildVisual generates multi-coat stepped greedy micro-voxel meshes within pet budget and disposes cleanly', () => {
  const scope = new ResourceScope('test_pets_visuals');

  for (const entry of pack.entries) {
    const h0 = entry.buildVisual({ scope, variantSeed: 0 });
    const h1 = entry.buildVisual({ scope, variantSeed: 1 });
    const h2 = entry.buildVisual({ scope, variantSeed: 2 });

    assert.notEqual(
      h0.object3D.coatPaletteIndex,
      h1.object3D.coatPaletteIndex,
      `${entry.id} variantSeed 0 and 1 must select distinct coat palettes`
    );

    for (const h of [h0, h1, h2]) {
      assert.equal(h.assetId, entry.id);
      assert.equal(h.object3D.voxelStats.floatingVoxelCount, 0);
      assert.ok(h.object3D.voxelStats.solidVoxelCount > 40);
      assert.equal(h.object3D.mesh.usesSmoothPrimitives, false);
      assert.ok(
        h.object3D.mesh.totalVertices > 0 &&
          h.object3D.mesh.totalVertices <= entry.budget.declaredVertices &&
          h.object3D.mesh.totalVertices <= 5400,
        `${entry.id} vertex count (${h.object3D.mesh.totalVertices}) exceeds budget (${entry.budget.declaredVertices})`
      );
      assert.ok(
        h.object3D.mesh.drawCallCount >= 1 &&
          h.object3D.mesh.drawCallCount <= 2
      );
    }
  }

  const disposeReport = scope.dispose();
  assert.equal(disposeReport.errors.length, 0);
  assert.equal(scope.disposed, true);
});
