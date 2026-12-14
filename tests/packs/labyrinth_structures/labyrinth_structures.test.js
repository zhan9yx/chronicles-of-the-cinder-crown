/**
 * @file tests/packs/labyrinth_structures/labyrinth_structures.test.js
 * Unit and contract verification suite for Track C C1-06
 * (`pack_c1_labyrinth_structures_enclaves`).
 */

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import { auditPackJsSource } from '../../../scripts/engineering/validate-asset-packs.mjs';
import { registerIntoWorldContentRegistry } from '../../../src/content/packs/PackLoader.js';
import defaultPack, {
  LABYRINTH_INHABITED_STRUCTURE_ENTRIES,
  SUBTERRANEAN_SPARSE_ENCLAVE_ENTRIES,
  pack,
} from '../../../src/content/packs/labyrinth_structures/index.js';
import { validateAssetPackDescriptor } from '../../../src/contracts/validators.js';
import { ResourceScope } from '../../../src/core/ResourceScope.js';
import {
  LabyrinthInhabitedStructureBase,
  SUBTERRANEAN_FOUR_FACTION_LIST,
  SubterraneanSparseEnclaveBase,
  SubterraneanStratumBiomeBase,
  WorldContentRegistry,
} from '../../../src/registry/PolymorphicBaseClasses.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');
const PACK_DIR = path.join(REPO_ROOT, 'src/content/packs/labyrinth_structures');

const EXPECTED_STRUCTURE_SPECS = [
  ['c1_lab_sunken_stone_timber_cottage', 'semi_sunken_stone_timber_cottage', false],
  ['c1_lab_karst_river_stonewheel_watermill', 'underground_river_watermill', true],
  ['c1_lab_monster_chef_ironpot_safehouse', 'monster_chef_hunter_safehouse', false],
  ['c1_lab_golden_country_hearth_farmhouse', 'subterranean_golden_country_farmhouse', false],
  ['c1_lab_dwarven_runic_ward_stone_lodge', 'dwarven_ward_stone_lodge', false],
  ['c1_lab_orcish_subterranean_granary_cabin', 'orcish_granary_cabin', false],
  ['c1_lab_aquifer_crystal_survey_shelter', 'dwarven_ward_stone_lodge', false],
  ['c1_lab_obsidian_geothermal_forge_hut', 'monster_chef_hunter_safehouse', false],
];

const EXPECTED_ENCLAVE_SPECS = [
  ['c1_lab_enclave_deep_forge_rail_outpost', 'deep_forge_dwarven_guild', 'geothermal_mine_rail'],
  ['c1_lab_enclave_sporelight_myconid_wharf', 'sporelight_myconid_commune', 'underground_river_wharf'],
  ['c1_lab_enclave_sunken_crown_cistern_ward', 'sunken_crown_remnant_wardens', 'karst_cistern_crossing'],
  ['c1_lab_enclave_shadow_caravan_delver_camp', 'shadow_caravan_free_delvers', 'underground_river_wharf'],
];

test('pack_c1_labyrinth_structures_enclaves passes validateAssetPackDescriptor 100%', () => {
  assert.equal(defaultPack, pack);
  assert.equal(pack.contractVersion, 1);
  assert.equal(pack.packId, 'pack_c1_labyrinth_structures_enclaves');
  assert.equal(pack.packVersion, '1.0.0');
  assert.equal(pack.domain, 'labyrinth_structures');
  assert.equal(pack.lazyLoadable, true);
  assert.deepEqual(pack.polityIds, [
    'commonwealth_copperanvil',
    'neutral_mistfen_apothecary_coven',
    'kingdom_morningstar',
    'marches_ironthorn',
  ]);
  assert.deepEqual(pack.baseClassesUsed, [
    'LabyrinthInhabitedStructureBase',
    'SubterraneanSparseEnclaveBase',
  ]);
  assert.equal(pack.entries.length, 12);
  assert.equal(LABYRINTH_INHABITED_STRUCTURE_ENTRIES.length, 8);
  assert.equal(SUBTERRANEAN_SPARSE_ENCLAVE_ENTRIES.length, 4);

  const validation = validateAssetPackDescriptor(pack);
  assert.equal(
    validation.ok,
    true,
    `Expected 0 contract validation errors, got: ${JSON.stringify(validation.errors)}`
  );
  assert.equal(validation.errors.length, 0);

  const recipeIds = new Set();
  for (const entry of pack.entries) {
    assert.ok(entry.id.startsWith('c1_lab_'), `Entry id must start with c1_lab_: ${entry.id}`);
    assert.ok(
      entry.iconRecipe.recipeId.startsWith('icon_c1_lab_'),
      `iconRecipe.recipeId must start with icon_c1_lab_: ${entry.iconRecipe.recipeId}`
    );
    assert.equal(recipeIds.has(entry.iconRecipe.recipeId), false);
    recipeIds.add(entry.iconRecipe.recipeId);

    assert.equal(entry.allowSubmergedBelowZero, true);
    assert.ok(
      entry.craftTier === 'v3_mastercraft' ? entry.bounds.min.y === -.25 : entry.bounds.min.y <= -2.4,
      `${entry.id} bounds.min.y (${entry.bounds.min.y}) must be <= -2.4m`
    );
    assert.ok(entry.buildingMeta.doorClearWidthM >= 1.25);
    assert.equal(entry.buildingMeta.zeroFloatingVoxelsVerified, true);
    assert.ok(entry.buildingMeta.floors.length >= 1);
    assert.ok(entry.buildingMeta.colliders.length >= 5);
    assert.ok(entry.buildingMeta.portals.length >= 1);
    assert.ok(Array.isArray(entry.interactionSockets) && entry.interactionSockets.length >= 4);
    assert.deepEqual(entry.budget.geometryPrimitives, [
      'greedy_voxel_quads',
      'stepped_micro_voxel_boxes',
    ]);
  }
});

test('auditPackJsSource scans all JS files in src/content/packs/labyrinth_structures with 0 violations', () => {
  const jsFiles = fs
    .readdirSync(PACK_DIR)
    .filter((name) => name.endsWith('.js'))
    .sort();

  assert.ok(jsFiles.includes('index.js'));
  assert.ok(jsFiles.length >= 4);

  for (const fileName of jsFiles) {
    const absPath = path.join(PACK_DIR, fileName);
    const source = fs.readFileSync(absPath, 'utf8');
    const relFromPacks = `labyrinth_structures/${fileName}`;
    const repoRelPath = `src/content/packs/labyrinth_structures/${fileName}`;
    const errors = auditPackJsSource(source, relFromPacks, {
      repoRoot: REPO_ROOT,
      repoRelPath,
    });
    assert.deepEqual(
      errors,
      [],
      `Expected 0 auditPackJsSource violations in ${repoRelPath}, got: ${JSON.stringify(errors)}`
    );
    assert.equal(source.includes('\u00b7'), false, `${repoRelPath} must contain zero middle-dot characters`);
  }
});

test('registerIntoWorldContentRegistry registers 8 inhabited structures and 4 sparse enclaves', async () => {
  const registry = new WorldContentRegistry();
  const report = registerIntoWorldContentRegistry(pack, registry);

  assert.equal(report.packId, 'pack_c1_labyrinth_structures_enclaves');
  assert.equal(report.domain, 'labyrinth_structures');
  assert.equal(report.registeredCount, 12);
  assert.equal(report.byBaseClass.LabyrinthInhabitedStructureBase, 8);
  assert.equal(report.byBaseClass.SubterraneanSparseEnclaveBase, 4);

  assert.equal(registry.labyrinthInhabitedStructures.size, 8);
  assert.equal(registry.subterraneanSparseEnclaves.size, 4);

  for (const [id, archetype, requiresRiverbank] of EXPECTED_STRUCTURE_SPECS) {
    const inst = registry.labyrinthInhabitedStructures.get(id);
    assert.ok(inst instanceof LabyrinthInhabitedStructureBase, `Missing structure ${id}`);
    assert.equal(inst.structureArchetype, archetype);
    assert.equal(inst.requiresRiverbank, requiresRiverbank);
    assert.ok(inst.foundationSkirtDepthM >= 2.4);
  }

  const coveredFactions = new Set();
  for (const [id, factionId, infraType] of EXPECTED_ENCLAVE_SPECS) {
    const inst = registry.subterraneanSparseEnclaves.get(id);
    assert.ok(inst instanceof SubterraneanSparseEnclaveBase, `Missing enclave ${id}`);
    assert.equal(inst.subterraneanFactionId, factionId);
    assert.equal(inst.causalInfrastructureType, infraType);
    assert.ok(inst.minEnclaveSpacingM >= 280);
    assert.ok(inst.coverageDensityRatioVsSurface <= 0.24);
    coveredFactions.add(inst.subterraneanFactionId);
  }
  assert.deepEqual([...coveredFactions].sort(), [...SUBTERRANEAN_FOUR_FACTION_LIST].sort());

  const loadScope = new ResourceScope('test_pack_load');
  const loaded = await pack.load(loadScope);
  assert.equal(loaded.instances.length, 12);
  loadScope.dispose();
});

test('buildVisual lazily constructs -2.4m skirt micro-voxel meshes with 6-BFS zero floating voxels across all 12 entries', () => {
  const scope = new ResourceScope('test_labyrinth_visuals');

  // Exercise every original budget renderer, including the dual-tier entries.
  for (const asset of pack.entries) {
    const entry = asset.budgetVariant ?? asset;
    const handle = entry.buildVisual({
      scope,
      prosperityState: 'flourishing',
    });

    assert.equal(handle.assetId, entry.id);
    assert.equal(handle.disposed, false);
    const ud = handle.object3D.userData;

    assert.equal(ud.zeroFloatingVoxelsVerified, true);
    assert.equal(ud.floatingVoxelCount, 0);
    assert.ok(ud.solidVoxelCount > 200);
    assert.ok(
      ud.computedBounds.min.y <= -2.4,
      `${entry.id} mesh min.y (${ud.computedBounds.min.y}) must reach <= -2.4m`
    );
    assert.ok(
      ud.primitiveCount <= entry.budget.declaredPrimitives &&
        ud.primitiveCount <= entry.budget.maxPrimitives,
      `${entry.id} primitiveCount ${ud.primitiveCount} exceeded budget ${entry.budget.declaredPrimitives}`
    );
    assert.ok(
      ud.vertexCount <= entry.budget.declaredVertices &&
        ud.vertexCount <= entry.budget.maxVertices,
      `${entry.id} vertexCount ${ud.vertexCount} exceeded budget ${entry.budget.declaredVertices}`
    );
    assert.ok(
      ud.drawCallCount >= 1 &&
        ud.drawCallCount <= entry.budget.declaredDrawCalls &&
        ud.drawCallCount <= entry.budget.maxDrawCalls
    );
  }

  // Also verify ruined decay mask pruning preserves 0 floating voxels
  const ruinedHandle = LABYRINTH_INHABITED_STRUCTURE_ENTRIES[0].buildVisual({
    scope,
    prosperityState: 'ruined',
  });
  assert.equal(ruinedHandle.object3D.userData.floatingVoxelCount, 0);
  assert.equal(ruinedHandle.object3D.userData.zeroFloatingVoxelsVerified, true);

  const report = scope.dispose();
  assert.equal(report.errors.length, 0);
  assert.equal(ruinedHandle.disposed, true);
});

test('getStructureFootprintAndJournalAnchor and evaluateCausalTerracePlacement enforce -2.4m skirt and riverbank causality', () => {
  const registry = new WorldContentRegistry();
  registerIntoWorldContentRegistry(pack, registry);

  for (const [id, structure] of registry.labyrinthInhabitedStructures.entries()) {
    const anchor = structure.getStructureFootprintAndJournalAnchor({
      x: 120,
      y: -18,
      z: -45,
      rotationY: Math.PI * 0.5,
    });
    assert.equal(anchor.structureId, id);
    assert.equal(anchor.isEnterableInterior, true);
    assert.ok(anchor.foundationSkirtDepthM >= 2.4);
    assert.ok(anchor.foundationBottomLocalY <= -2.4);
    assert.equal(
      anchor.foundationBottomWorldY,
      Math.round((-18 - structure.foundationSkirtDepthM) * 1000) / 1000
    );
    assert.equal(anchor.hasHearthChimneySmoke, true);
    assert.equal(anchor.hasWarmWindowGlow, true);
    assert.ok(anchor.primaryJournalAnchor !== null);
    assert.ok(anchor.primaryJournalAnchor.excerptZh.length >= 20);
    assert.equal(anchor.walkableInteriorLocal.doorwayWidthM, 1.25);
  }

  // Combine with SubterraneanStratumBiomeBase (Stratum 2 karst river & Stratum 6 magma rift)
  const karstStratum = new SubterraneanStratumBiomeBase({
    id: 'test_stratum_2_karst_river',
    name: '钟乳暗河测试层',
    stratumIndex: 2,
    terrainMorphology: {
      baseFloorY: -40,
      ceilingSpanM: 22,
      hillAmplitudeM: 2.2,
      terraceStepHeightM: 1.2,
      terraceBlendWeight: 0.55,
      riverChannelWidthM: 6.0,
      riverDepthM: 1.4,
      waterSurfaceOffsetM: -0.65,
      hasLavaRift: false,
    },
  });

  const cottage = registry.labyrinthInhabitedStructures.get('c1_lab_sunken_stone_timber_cottage');
  const watermill = registry.labyrinthInhabitedStructures.get('c1_lab_karst_river_stonewheel_watermill');

  // 1. Watermill far from underground river channel must be rejected
  const dryMillCheck = watermill.evaluateCausalTerracePlacement(karstStratum, 0, 58, 42);
  assert.equal(dryMillCheck.valid, false);
  assert.equal(dryMillCheck.reason, 'watermill_requires_underground_riverbank');

  // 2. Dry terrace away from river accepts non-river cottage with zeroFloatingGuaranteed === true
  let foundValidTerrace = null;
  for (let gx = -60; gx <= 60 && !foundValidTerrace; gx += 12) {
    for (let gz = 35; gz <= 75 && !foundValidTerrace; gz += 10) {
      const res = cottage.evaluateCausalTerracePlacement(karstStratum, gx, gz, 42);
      if (res.valid) foundValidTerrace = res;
    }
  }
  assert.ok(foundValidTerrace !== null, 'Expected cottage to find valid subterranean terrace');
  assert.equal(foundValidTerrace.zeroFloatingGuaranteed, true);

  // 3. Riverbank scan accepts watermill adjacent to the meandering subterranean river channel
  let foundValidMillSite = null;
  for (let gx = -80; gx <= 80 && !foundValidMillSite; gx += 4) {
    for (let gz = -26; gz <= 26 && !foundValidMillSite; gz += 1.5) {
      const res = watermill.evaluateCausalTerracePlacement(karstStratum, gx, gz, 42);
      if (res.valid) foundValidMillSite = res;
    }
  }
  assert.ok(
    foundValidMillSite !== null,
    'Expected watermill with -2.8m skirt to find valid underground riverbank placement'
  );
  assert.equal(foundValidMillSite.zeroFloatingGuaranteed, true);

  // 4. Lava rift stratum blocks placement on magma rift spine
  const magmaStratum = new SubterraneanStratumBiomeBase({
    id: 'test_stratum_6_magma',
    name: '熔岩裂谷测试层',
    stratumIndex: 6,
    terrainMorphology: {
      baseFloorY: -130,
      ceilingSpanM: 24,
      hillAmplitudeM: 2.0,
      hasLavaRift: true,
      lavaRiftWidthM: 8.0,
    },
  });
  let blockedByLava = false;
  for (let gz = -24; gz <= 24; gz += 1) {
    const res = cottage.evaluateCausalTerracePlacement(magmaStratum, 0, gz, 7);
    if (res.reason === 'blocked_by_lava_rift') {
      blockedByLava = true;
      break;
    }
  }
  assert.equal(blockedByLava, true);
});

test('evaluateSubterraneanEnclaveSiting rejects < 260m spacing and > 0.28 density, accepts >= 280m sparse causal sites', () => {
  const registry = new WorldContentRegistry();
  registerIntoWorldContentRegistry(pack, registry);

  const railEnclave = registry.subterraneanSparseEnclaves.get('c1_lab_enclave_deep_forge_rail_outpost');
  const wharfEnclave = registry.subterraneanSparseEnclaves.get('c1_lab_enclave_sporelight_myconid_wharf');
  const cisternEnclave = registry.subterraneanSparseEnclaves.get('c1_lab_enclave_sunken_crown_cistern_ward');
  const caravanEnclave = registry.subterraneanSparseEnclaves.get('c1_lab_enclave_shadow_caravan_delver_camp');

  const existing = [{ x: 0, z: 0, minEnclaveSpacingM: 280 }];

  // 1. Spacing < 260m must be rejected
  const tooClose220 = wharfEnclave.evaluateSubterraneanEnclaveSiting(
    {
      x: 220,
      z: 0,
      stratumIndex: 4,
      nearUndergroundRiver: true,
      proposedBuildingFootprintM2: 110,
      surfaceReferenceCoverage: 0.42,
      headroomM: 16,
    },
    existing
  );
  assert.equal(tooClose220.valid, false);
  assert.ok(tooClose220.reasons.includes('violates_min_260m_sparse_enclave_spacing'));

  // 2. Excess building density (> 0.28x surface coverage) must be rejected
  const tooDense = wharfEnclave.evaluateSubterraneanEnclaveSiting(
    {
      x: 340,
      z: 0,
      stratumIndex: 4,
      nearUndergroundRiver: true,
      proposedBuildingFootprintM2: 640,
      surfaceReferenceCoverage: 0.42,
      headroomM: 16,
    },
    existing
  );
  assert.equal(tooDense.valid, false);
  assert.ok(tooDense.reasons.includes('exceeds_0.28x_surface_coverage_density_cap'));

  // 3. Missing causal infrastructure must be rejected
  const noGeothermal = railEnclave.evaluateSubterraneanEnclaveSiting(
    {
      x: 360,
      z: 0,
      stratumIndex: 5,
      nearGeothermalVeinOrOreTerrace: false,
      proposedBuildingFootprintM2: 120,
      surfaceReferenceCoverage: 0.42,
      headroomM: 16,
    },
    existing
  );
  assert.equal(noGeothermal.valid, false);
  assert.ok(noGeothermal.reasons.includes('mine_rail_enclave_requires_geothermal_or_ore_terrace'));

  // 4. Valid sparse placements (>= 280m..320m spacing, density <= 0.24 <= 0.28) pass across all 4 factions
  const validRail = railEnclave.evaluateSubterraneanEnclaveSiting(
    {
      x: 320,
      z: 0,
      stratumIndex: 5,
      nearGeothermalVeinOrOreTerrace: true,
      proposedBuildingFootprintM2: 120,
      surfaceReferenceCoverage: 0.42,
      headroomM: 16,
    },
    existing
  );
  assert.equal(validRail.valid, true, JSON.stringify(validRail));
  assert.ok(validRail.effectiveDensityRatioVsSurface <= 0.28);

  const validWharf = wharfEnclave.evaluateSubterraneanEnclaveSiting(
    {
      x: 0,
      z: 305,
      stratumIndex: 4,
      nearUndergroundRiver: true,
      proposedBuildingFootprintM2: 115,
      surfaceReferenceCoverage: 0.42,
      headroomM: 15,
    },
    existing
  );
  assert.equal(validWharf.valid, true, JSON.stringify(validWharf));
  assert.ok(validWharf.effectiveDensityRatioVsSurface <= 0.28);

  const validCistern = cisternEnclave.evaluateSubterraneanEnclaveSiting(
    {
      x: -330,
      z: 0,
      stratumIndex: 3,
      proposedBuildingFootprintM2: 120,
      surfaceReferenceCoverage: 0.42,
      headroomM: 15,
    },
    existing
  );
  assert.equal(validCistern.valid, true, JSON.stringify(validCistern));

  const validCaravan = caravanEnclave.evaluateSubterraneanEnclaveSiting(
    {
      x: 0,
      z: -295,
      stratumIndex: 2,
      nearUndergroundRiver: true,
      proposedBuildingFootprintM2: 118,
      surfaceReferenceCoverage: 0.42,
      headroomM: 14,
    },
    existing
  );
  assert.equal(validCaravan.valid, true, JSON.stringify(validCaravan));

  // Verify rotated trade and rest station anchors
  const anchors = caravanEnclave.getEnclaveTradeAndRestAnchors({
    x: 40,
    y: -25,
    z: 80,
    rotationY: Math.PI,
  });
  assert.equal(anchors.length, 3);
  assert.equal(anchors[0].stationType, 'trade_counter');
  assert.equal(anchors[1].stationType, 'rest_hearth_bunk');
  assert.equal(anchors[2].stationType, 'underground_river_wharf');
});
