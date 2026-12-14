/**
 * @file tests/packs/c11/artisan_workshops_and_machines.test.js
 * Unit, architectural relief, greedy micro-voxel, discoveryMeta, and contract verification
 * suite for Wave 8 Track C Round C11 Subagent 3:
 * `pack_c11_artisan_workshops_and_machines` (`domain: 'premises'`, 32 entries, `c11_mch_`).
 *
 * Run with:
 *   node --test tests/packs/c11/artisan_workshops_and_machines.test.js
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  ASSET_BUDGETS,
  validateAssetDiscoveryMeta,
  validateAssetPackDescriptor,
  validateNoSmoothPrimitives,
  validateTextHygiene,
} from '../../../src/contracts/validators.js';
import {
  IsekaiRelicAndGuildArtifactBase,
  LeasablePremisesArchetypeBase,
  PlaceableInteriorFurnishingBase,
  WorldContentRegistry,
} from '../../../src/registry/PolymorphicBaseClasses.js';
import {
  PackLoader,
  PackRegistry,
  registerIntoWorldContentRegistry,
} from '../../../src/content/packs/index.js';
import { ResourceScope } from '../../../src/core/ResourceScope.js';
import { auditPackJsSource } from '../../../scripts/engineering/validate-asset-packs.mjs';

import defaultPack, {
  NINE_CANONICAL_POLITY_IDS,
  WORKSHOP_CATALOG_SPECS,
  inspectWorkshopFacadeRelief,
  pack,
} from '../../../src/content/packs/premises/artisan_workshops_and_machines/index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');
const PACK_DIR = path.join(
  REPO_ROOT,
  'src/content/packs/premises/artisan_workshops_and_machines'
);

const FORBIDDEN_CORE_DISCOVERY_FIELDS = Object.freeze([
  'dropRate',
  'dropProbability',
  'worldUniqueGuaranteed',
  'combatDamageBonus',
  'verifiedSignature',
  'provenanceStamp',
  'grantWeightOverride',
]);

const BANNED_ORE_TERM_RE = new RegExp('mith' + 'ril', 'i');

function pointInsideAabb(pt, bounds) {
  return (
    pt.x > bounds.min.x &&
    pt.x < bounds.max.x &&
    pt.y > bounds.min.y &&
    pt.y < bounds.max.y &&
    pt.z > bounds.min.z &&
    pt.z < bounds.max.z
  );
}

test('1. Pack identity, 32 c11_mch_ entries, icon recipes, and validateAssetPackDescriptor contract gate', () => {
  assert.equal(defaultPack, pack);
  assert.equal(pack.contractVersion, 1);
  assert.equal(pack.packId, 'pack_c11_artisan_workshops_and_machines');
  assert.equal(pack.packVersion, '1.0.0');
  assert.equal(pack.domain, 'premises');
  assert.equal(pack.lazyLoadable, true);
  assert.deepEqual(pack.polityIds, NINE_CANONICAL_POLITY_IDS);
  assert.equal(pack.polityIds.length, 9);
  assert.deepEqual(pack.baseClassesUsed, [
    'PlaceableInteriorFurnishingBase',
    'LeasablePremisesArchetypeBase',
    'IsekaiRelicAndGuildArtifactBase',
  ]);
  assert.equal(pack.entries.length, 32);
  assert.equal(WORKSHOP_CATALOG_SPECS.length, 32);

  const validation = validateAssetPackDescriptor(pack);
  assert.equal(
    validation.ok,
    true,
    `Expected 0 descriptor errors, got: ${JSON.stringify(validation.errors, null, 2)}`
  );
  assert.equal(validation.errors.length, 0);

  const seenIds = new Set();
  const seenNames = new Set();
  for (const entry of pack.entries) {
    assert.ok(entry.id.startsWith('c11_mch_'), `Entry id "${entry.id}" must start with c11_mch_`);
    assert.equal(seenIds.has(entry.id), false, `Duplicate entry id "${entry.id}"`);
    seenIds.add(entry.id);

    assert.equal(seenNames.has(entry.name), false, `Duplicate entry name "${entry.name}"`);
    seenNames.add(entry.name);

    assert.equal(entry.domain, 'premises');
    assert.equal(entry.i18nKey, `pack.c11.premises.${entry.id}.name`);
    assert.equal(entry.i18nLoreKey, `pack.c11.premises.${entry.id}.lore`);
    assert.equal(entry.iconRecipe.recipeId, `icon_${entry.id}`);
    assert.ok(entry.iconRecipe.recipeId.startsWith('icon_c11_mch_'));
    assert.equal(entry.iconRecipe.geometryId, `geo_${entry.id}`);
    assert.equal(entry.iconRecipe.track, 'atlas');
    assert.equal(entry.iconRecipe.projection, 'orthographic');
  }
});

test('2. 4-level import isolation & code hygiene across src/content/packs/premises/artisan_workshops_and_machines/**', () => {
  const jsFiles = fs
    .readdirSync(PACK_DIR)
    .filter((f) => f.endsWith('.js'))
    .map((f) => path.join(PACK_DIR, f));
  assert.equal(jsFiles.length, 4);

  const allowedExternalTargets = new Set([
    path.join(REPO_ROOT, 'src/registry/PolymorphicBaseClasses.js'),
    path.join(REPO_ROOT, 'src/contracts/validators.js'),
    path.join(REPO_ROOT, 'src/core/VoxelCraftKernel.js'),
  ]);

  for (const absFile of jsFiles) {
    const source = fs.readFileSync(absFile, 'utf8');
    const relFromPacks = path
      .relative(path.join(REPO_ROOT, 'src/content/packs'), absFile)
      .split(path.sep)
      .join('/');
    const repoRelPath = path.relative(REPO_ROOT, absFile).split(path.sep).join('/');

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
    assert.equal(source.includes('\u00b7'), false, `${repoRelPath} must contain zero middle-dots`);
    assert.equal(BANNED_ORE_TERM_RE.test(source), false, `${repoRelPath} must use Veinsilver`);

    const importRegex = /\bfrom\s+['"]([^'"]+)['"]/g;
    let match;
    while ((match = importRegex.exec(source)) !== null) {
      const spec = match[1];
      const resolvedAbs = path.resolve(path.dirname(absFile), spec);
      const isSameDir =
        spec.startsWith('./') &&
        path.dirname(resolvedAbs) === PACK_DIR &&
        spec.endsWith('.js');
      const isFourLevelAllowed =
        (spec === '../../../../registry/PolymorphicBaseClasses.js' ||
          spec === '../../../../contracts/validators.js' ||
          spec === '../../../../core/VoxelCraftKernel.js') &&
        allowedExternalTargets.has(resolvedAbs);
      assert.ok(
        isSameDir || isFourLevelAllowed,
        `Forbidden import "${spec}" in ${repoRelPath}`
      );
    }
  }
});

test('3. Human naming (2-6 pure CJK), craft lore (25-60 chars), 3 group coverage, and full C11 discoveryMeta contract', () => {
  const familyCounts = {
    metallurgy_glass_horology: 0,
    textile_print_woodcraft: 0,
    milling_brewing_processing: 0,
  };

  for (const entry of pack.entries) {
    assert.match(
      entry.name,
      /^[\u4e00-\u9fff]{2,6}$/,
      `Entry "${entry.id}" name "${entry.name}" must be 2-6 pure Chinese characters`
    );
    assert.ok(
      entry.lore.length >= 25 && entry.lore.length <= 60,
      `Entry "${entry.id}" lore length (${entry.lore.length}) must be within 25..60 chars`
    );

    const dm = entry.discoveryMeta;
    assert.ok(dm, `Missing discoveryMeta on "${entry.id}"`);
    const dmCheck = validateAssetDiscoveryMeta(dm, `${entry.id}.discoveryMeta`);
    assert.equal(
      dmCheck.ok,
      true,
      `Invalid discoveryMeta on ${entry.id}: ${JSON.stringify(dmCheck.errors)}`
    );

    assert.equal(dm.schemaVersion, 1);
    assert.ok(Number.isInteger(dm.rarityTier) && dm.rarityTier >= 1 && dm.rarityTier <= 3);
    assert.equal(dm.provenanceEligible, true);
    assert.equal(dm.rewardCategory, 'life_masterwork');
    assert.equal(dm.variantId, entry.id);
    assert.equal(dm.blueprintEligible, true);
    assert.equal(dm.companionEligible, false);
    assert.equal(dm.i18nKey, entry.i18nKey);
    assert.equal(dm.i18nLoreKey, entry.i18nLoreKey);
    assert.ok(dm.biomeTags.includes('urban_workshop'));
    assert.ok(dm.biomeTags.includes('artisan_quarter'));
    assert.ok(dm.cultureTags.includes('polity_copperanvil'));
    assert.ok(dm.cultureTags.includes('neutral_free_caravan_harbor_league'));

    for (const forbidden of FORBIDDEN_CORE_DISCOVERY_FIELDS) {
      assert.equal(forbidden in dm, false, `Forbidden core field "${forbidden}" on ${entry.id}`);
    }

    assert.ok(dm.familyId in familyCounts, `Unexpected familyId "${dm.familyId}"`);
    familyCounts[dm.familyId] += 1;
  }

  assert.deepEqual(familyCounts, {
    metallurgy_glass_horology: 11,
    textile_print_woodcraft: 10,
    milling_brewing_processing: 11,
  });
});

test('4. Polymorphic categories: 24 furnishing, 6 prop apparatuses, and 2 enterable workshop buildings (-2.25m skirt, >=1.8m doorway, >=10 relief layers)', () => {
  const furnishings = pack.entries.filter((e) => e.category === 'furnishing');
  const props = pack.entries.filter((e) => e.category === 'prop');
  const buildings = pack.entries.filter((e) => e.category === 'building');

  assert.equal(furnishings.length, 24);
  assert.equal(props.length, 6);
  assert.equal(buildings.length, 2);

  for (const f of furnishings) {
    assert.equal(f.baseClass, 'PlaceableInteriorFurnishingBase');
    assert.equal(f.bounds.min.y, 0);
    assert.ok(f.furnishingMeta);
    assert.equal(f.furnishingMeta.zeroFloatingVoxelsVerified, true);
    assert.ok(f.interactionSockets.length >= 2);
    const inst = f.createInstance();
    assert.ok(inst instanceof PlaceableInteriorFurnishingBase);
    const rot = inst.getRotatedFootprintBox(2, 3, 1);
    assert.equal(rot.spanW, f.furnishingMeta.footprintD);
    assert.equal(rot.spanD, f.furnishingMeta.footprintW);
    const meshSnap = inst.buildVoxelMeshFn();
    assert.equal(meshSnap.floatingVoxelsPruned, 0);
  }

  for (const p of props) {
    assert.equal(p.baseClass, 'IsekaiRelicAndGuildArtifactBase');
    assert.equal(p.bounds.min.y, 0);
    assert.ok(p.interactionSockets.length >= 2);
    const inst = p.createInstance();
    assert.ok(inst instanceof IsekaiRelicAndGuildArtifactBase);
    const maskedView = inst.inspectArtifactView(false);
    assert.equal(maskedView.isAppraised, false);
    const appraised = inst.attemptTrueEyeAppraisal({ hasTrueSight: true });
    assert.equal(appraised.appraised, true);
    assert.equal(appraised.view.displayNameZh, p.name);
  }

  for (const b of buildings) {
    assert.equal(b.baseClass, 'LeasablePremisesArchetypeBase');
    assert.equal(b.allowSubmergedBelowZero, true);
    assert.equal(b.bounds.min.y, -2.25);
    assert.ok(b.bounds.max.y >= 5.5);

    const bm = b.buildingMeta;
    assert.ok(bm);
    assert.ok(bm.doorClearWidthM >= 1.8, `${b.id} doorClearWidthM must be >= 1.8m`);
    assert.ok(bm.doorClearHeightM >= 2.25);
    assert.equal(bm.zeroFloatingVoxelsVerified, true);
    assert.ok(bm.floors.length >= 1);
    assert.ok(bm.portals.length >= 2);
    assert.ok(bm.rooms.length >= 2);

    const mainPortal = bm.portals[0];
    assert.ok(mainPortal.width >= 1.8);
    for (const offsetX of [-0.85, 0, 0.85]) {
      for (const offsetZ of [-0.4, 0, 0.4, 0.9]) {
        const pt = {
          x: mainPortal.center.x + offsetX,
          y: 1.15,
          z: mainPortal.center.z + offsetZ,
        };
        for (const col of b.colliders) {
          assert.equal(
            pointInsideAabb(pt, col.bounds),
            false,
            `Doorway corridor point (${pt.x}, ${pt.z}) blocked by collider ${col.id} in ${b.id}`
          );
        }
      }
    }

    const socketRoles = new Set(b.interactionSockets.map((s) => s.socketRole));
    assert.equal(socketRoles.has('premises_main_entrance'), true);
    assert.equal(socketRoles.has('premises_primary_workstation'), true);
    assert.equal(socketRoles.has('premises_lease_plaque'), true);

    const inst = b.createInstance();
    assert.ok(inst instanceof LeasablePremisesArchetypeBase);
  }
});

test('5. Live 3D greedy micro-voxel meshing, 0 floating voxels, >=12 colors, >=10 building facade relief planes, ResourceScope & registry integration', async () => {
  for (const entry of pack.entries) {
    const scope = new ResourceScope(`test:${entry.id}`);
    const cap = ASSET_BUDGETS[entry.category];
    const handle = entry.buildVisual({ scope, prosperityState: 'flourishing' });

    assert.equal(handle.assetId, entry.id);
    assert.equal(handle.craftTier, 'v2_sculpted');
    assert.equal(handle.object3D.stats.hasBakedAO, true);
    assert.ok(handle.buffers.length >= 2 && handle.buffers.length <= 3);
    assert.equal(handle.buffers.length, entry.budget.declaredDrawCalls);
    assert.ok(entry.budget.declaredDrawCalls <= cap.maxDrawCalls);

    const st = handle.object3D.stats;
    assert.equal(st.floatingVoxelsPruned, 0, `${entry.id} pruned floating voxels`);
    assert.equal(st.zeroFloatingVoxelsVerified, true);
    assert.equal(st.usesSmoothPrimitives, false);
    assert.ok(
      st.distinctColors >= 12,
      `${entry.id} distinctColors (${st.distinctColors}) must be >= 12`
    );
    assert.equal(st.primitiveCount, entry.budget.declaredPrimitives);
    assert.equal(st.vertexCount, entry.budget.declaredVertices);
    assert.ok(st.primitiveCount <= cap.maxPrimitives);
    assert.ok(st.vertexCount <= cap.maxVertices);
    assert.deepEqual(handle.object3D.bounds, entry.bounds);

    if (entry.category === 'building') {
      const relief = inspectWorkshopFacadeRelief(handle.object3D);
      assert.ok(relief.posX >= 10, `${entry.id} +X relief (${relief.posX}) < 10`);
      assert.ok(relief.negX >= 10, `${entry.id} -X relief (${relief.negX}) < 10`);
      assert.ok(relief.posZ >= 10, `${entry.id} +Z relief (${relief.posZ}) < 10`);
      assert.ok(relief.negZ >= 10, `${entry.id} -Z relief (${relief.negZ}) < 10`);
      assert.ok(relief.yElevations >= 10, `${entry.id} Y elevations (${relief.yElevations}) < 10`);
    }

    const statsBefore = scope.getStats();
    assert.equal(statsBefore.activeHandles, 1);
    assert.ok(statsBefore.totalEstimatedGpuBytes > 0);

    const disposeReport = scope.dispose();
    assert.ok(disposeReport.releasedCount >= 1);
    assert.equal(disposeReport.errors.length, 0);
    assert.equal(scope.getStats().activeHandles, 0);
    assert.equal(handle.disposed, true);
    assert.equal(handle.object3D.children[0].geometry.attributes.position.array.length, 0);
  }

  // Verify PackRegistry, PackLoader, and WorldContentRegistry integration
  const loadScope = new ResourceScope('test:pack_c11_artisan_workshops_and_machines');
  const packRegistry = new PackRegistry({
    manifest: {
      schemaVersion: 1,
      contractVersion: 1,
      packs: [
        {
          packId: pack.packId,
          domain: pack.domain,
          modulePath: './premises/artisan_workshops_and_machines/index.js',
          enabled: true,
          loader: async () => ({ pack }),
        },
      ],
    },
  });
  const loader = new PackLoader({ registry: packRegistry, resourceScope: loadScope });
  const loadedRecord = await loader.loadPack(pack.packId);
  assert.equal(loadedRecord.entries.length, 32);
  assert.equal(loadedRecord.loaded.instances.length, 32);

  const worldRegistry = new WorldContentRegistry();
  const regResult = registerIntoWorldContentRegistry(pack, worldRegistry);
  assert.equal(regResult.registeredCount, 32);
  assert.equal(worldRegistry.interiorFurnishings.size, 24);
  assert.equal(worldRegistry.leasablePremisesArchetypes.size, 2);
  assert.equal(worldRegistry.isekaiRelicsAndArtifacts.size, 6);

  loader.unloadPack(pack.packId);
  assert.equal(loader.isLoaded(pack.packId), false);
  loadScope.dispose();
});
