/**
 * @file tests/packs/c8/warfront_and_calamity_setpieces.test.js
 * Unit, contract, static-hygiene, i18n, worldEventStageMeta, 10-layer 4-facade relief,
 * V2 VoxelCraftKernel Baked-AO craft, and 6-BFS connectivity verification suite for
 * Wave 8 Round C8 / Resculpt Wave R4 (R4-08): pack_c8_warfront_and_calamity_setpieces (24 entries).
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import pack, {
  pack as namedPack,
  WARFRONT_ALL_ENTRIES,
  WARFRONT_BUILDING_ENTRIES,
  WARFRONT_SETPIECE_PROP_ENTRIES,
  WARFRONT_EVENT_TRACKS,
  verifyWarfrontSetpiecesPackContract,
} from '../../../src/content/packs/buildings_civic/warfront_and_calamity_setpieces/index.js';
import {
  ASSET_BUDGETS,
  validateAssetPackDescriptor,
  validateNoSmoothPrimitives,
  validateTextHygiene,
} from '../../../src/contracts/validators.js';
import { ResourceScope } from '../../../src/core/ResourceScope.js';
import { registerIntoWorldContentRegistry } from '../../../src/content/packs/PackLoader.js';
import {
  ArchitecturalBuildingBase,
  ArchitecturalMassingAndDecayBase,
  FactionTerritoryBase,
  IsekaiRelicAndGuildArtifactBase,
  SeafaringVesselArchetypeBase,
  WorldContentRegistry,
} from '../../../src/registry/PolymorphicBaseClasses.js';
import { auditPackJsSource } from '../../../scripts/engineering/validate-asset-packs.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');
const SUBPACK_DIR = path.join(
  REPO_ROOT,
  'src/content/packs/buildings_civic/warfront_and_calamity_setpieces'
);

const EXPECTED_SETPIECES = Object.freeze([
  // Track 1: realm_war (8)
  { id: 'c8_war_frontline_command_camp', name: '前线帅帐营', category: 'building', track: 'realm_war' },
  { id: 'c8_war_beacon_signal_tower', name: '烽火信号塔', category: 'building', track: 'realm_war' },
  { id: 'c8_war_field_triage_pavilion', name: '野战包扎棚', category: 'building', track: 'realm_war' },
  { id: 'c8_war_patrol_watch_post', name: '巡防瞭望哨', category: 'building', track: 'realm_war' },
  { id: 'c8_war_counterweight_trebuchet', name: '配重投石车', category: 'prop', track: 'realm_war' },
  { id: 'c8_war_iron_spike_chevaux', name: '铁刺拒马阵', category: 'prop', track: 'realm_war' },
  { id: 'c8_war_ordnance_crate_stack', name: '军械木箱堆', category: 'prop', track: 'realm_war' },
  { id: 'c8_war_defense_supply_wagon', name: '城防补给车', category: 'vessel', track: 'realm_war' },
  // Track 2: calamity_tide (8)
  { id: 'c8_war_calamity_observatory_pavilion', name: '灾潮观测亭', category: 'building', track: 'calamity_tide' },
  { id: 'c8_war_alarm_bronze_belfry', name: '警报铜钟台', category: 'building', track: 'calamity_tide' },
  { id: 'c8_war_calamity_rift_stele', name: '灾潮裂隙碑', category: 'relic', track: 'calamity_tide' },
  { id: 'c8_war_warding_seal_pillar', name: '镇魔封印柱', category: 'relic', track: 'calamity_tide' },
  { id: 'c8_war_amethyst_erosion_cluster', name: '紫晶侵蚀簇', category: 'biome_wonder', track: 'calamity_tide' },
  { id: 'c8_war_purifying_brazier_array', name: '净界火盆阵', category: 'prop', track: 'calamity_tide' },
  { id: 'c8_war_leyline_stabilizer_anchor', name: '地脉稳压锚', category: 'relic', track: 'calamity_tide' },
  { id: 'c8_war_ash_quarantine_barrier', name: '灰烬隔离栏', category: 'prop', track: 'calamity_tide' },
  // Track 3: postwar_rebuild (8)
  { id: 'c8_war_refugee_relief_shelter', name: '难民救济棚', category: 'building', track: 'postwar_rebuild' },
  { id: 'c8_war_postwar_repair_scaffolding', name: '战后脚手架', category: 'building', track: 'postwar_rebuild' },
  { id: 'c8_war_porridge_cauldron_shed', name: '施粥大锅棚', category: 'building', track: 'postwar_rebuild' },
  { id: 'c8_war_donation_supply_depot', name: '募捐物资站', category: 'building', track: 'postwar_rebuild' },
  { id: 'c8_war_wall_repair_hoist_frame', name: '修城滑车架', category: 'prop', track: 'postwar_rebuild' },
  { id: 'c8_war_fallen_heroes_memorial', name: '英烈纪念碑', category: 'prop', track: 'postwar_rebuild' },
  { id: 'c8_war_temporary_timber_pontoon', name: '临时木浮桥', category: 'prop', track: 'postwar_rebuild' },
  { id: 'c8_war_homecoming_waypost', name: '归乡指路牌', category: 'prop', track: 'postwar_rebuild' },
]);

function collectJsFiles(dir) {
  const out = [];
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) out.push(...collectJsFiles(full));
    else if (ent.isFile() && ent.name.endsWith('.js')) out.push(full);
  }
  return out.sort();
}

function pointInsideAabbStrict(pt, box) {
  return (
    pt.x > box.min.x + 1e-4 &&
    pt.x < box.max.x - 1e-4 &&
    pt.y > box.min.y + 1e-4 &&
    pt.y < box.max.y - 1e-4 &&
    pt.z > box.min.z + 1e-4 &&
    pt.z < box.max.z - 1e-4
  );
}

test('pack_c8_warfront_and_calamity_setpieces passes validateAssetPackDescriptor for all 24 entries', () => {
  assert.equal(pack, namedPack);
  assert.equal(pack.contractVersion, 1);
  assert.equal(pack.packId, 'pack_c8_warfront_and_calamity_setpieces');
  assert.equal(pack.packVersion, '1.0.0');
  assert.equal(pack.domain, 'buildings_civic');
  assert.equal(pack.lazyLoadable, true);
  assert.equal(WARFRONT_BUILDING_ENTRIES.length, 10);
  assert.equal(WARFRONT_SETPIECE_PROP_ENTRIES.length, 14);
  assert.equal(WARFRONT_ALL_ENTRIES.length, 24);
  assert.equal(pack.entries.length, 24);

  const check = verifyWarfrontSetpiecesPackContract();
  assert.equal(check.ok, true, JSON.stringify(check.errors, null, 2));
  const checkDirect = validateAssetPackDescriptor(pack);
  assert.equal(checkDirect.ok, true, JSON.stringify(checkDirect.errors, null, 2));
});

test('static hygiene, 4-level import isolation, 0 middle-dot, 0 smooth primitives, and 0 \u004dithril across subpack JS files', () => {
  const allowedExternalSpecs = new Set([
    '../../../../core/VoxelCraftKernel.js',
    '../../../../registry/PolymorphicBaseClasses.js',
    '../../../../contracts/validators.js',
  ]);
  const forbiddenWordRe = /\b(?:sphere|cylinder|cone|torus|capsule|ring|circle|mithril)\b/i;

  const jsFiles = collectJsFiles(SUBPACK_DIR);
  assert.equal(jsFiles.length, 4);

  for (const absPath of jsFiles) {
    const source = fs.readFileSync(absPath, 'utf8');
    const relFromPacks = path
      .relative(path.join(REPO_ROOT, 'src/content/packs'), absPath)
      .split(path.sep)
      .join('/');
    const repoRel = path.relative(REPO_ROOT, absPath).split(path.sep).join('/');

    const auditErrors = auditPackJsSource(source, relFromPacks, {
      repoRoot: REPO_ROOT,
      repoRelPath: repoRel,
    });
    assert.equal(auditErrors.length, 0, `Audit errors in ${repoRel}: ${JSON.stringify(auditErrors)}`);

    const hygiene = validateTextHygiene(source, repoRel);
    assert.equal(hygiene.ok, true, JSON.stringify(hygiene.errors));
    assert.equal(source.includes('\u00b7'), false, `Forbidden middle-dot found in ${repoRel}`);
    assert.equal(forbiddenWordRe.test(source), false, `Forbidden smooth/\u004dithril token in ${repoRel}`);

    const noSmooth = validateNoSmoothPrimitives(source, repoRel);
    assert.equal(noSmooth.ok, true, JSON.stringify(noSmooth.errors));

    const importRe = /\b(?:import|export)\s+(?:[\s\S]*?\s+from\s+)?['"]([^'"]+)['"]/g;
    let m;
    while ((m = importRe.exec(source)) !== null) {
      const spec = m[1];
      const isLocal = spec.startsWith('./') && !spec.includes('..');
      assert.ok(
        isLocal || allowedExternalSpecs.has(spec),
        `Disallowed import "${spec}" in ${repoRel}`
      );
    }
  }
});

test('all 24 entries enforce stable i18nKey, 2-6 pure CJK names, 25-60 char lore, and non-combat worldEventStageMeta', () => {
  const trackCounts = { realm_war: 0, calamity_tide: 0, postwar_rebuild: 0 };
  const phasesSeen = new Set();

  for (let i = 0; i < EXPECTED_SETPIECES.length; i += 1) {
    const exp = EXPECTED_SETPIECES[i];
    const entry = pack.entries[i];

    assert.equal(entry.id, exp.id);
    assert.ok(entry.id.startsWith('c8_war_'));
    assert.equal(entry.name, exp.name);
    assert.match(entry.name, /^[\u4e00-\u9fff]{2,6}$/);
    assert.equal(entry.category, exp.category);
    assert.equal(entry.domain, 'buildings_civic');

    assert.equal(entry.i18nKey, `pack.c8.buildings_civic.${entry.id}.name`);
    assert.equal(entry.i18nLoreKey, `pack.c8.buildings_civic.${entry.id}.lore`);
    assert.ok(
      entry.lore.length >= 25 && entry.lore.length <= 60,
      `${entry.id} lore length=${entry.lore.length} out of [25, 60]`
    );
    assert.equal(entry.lore.includes('\u00b7'), false);

    assert.equal(entry.iconRecipe.recipeId, `icon_${entry.id}`);
    assert.ok(entry.iconRecipe.recipeId.startsWith('icon_c8_war_'));

    const meta = entry.worldEventStageMeta;
    assert.ok(meta, `Missing worldEventStageMeta on ${entry.id}`);
    assert.equal(meta.eventTrack, exp.track);
    assert.ok(WARFRONT_EVENT_TRACKS.includes(meta.eventTrack));
    assert.ok([1, 2, 3].includes(meta.escalationPhase));
    assert.equal(meta.nonCombatInteractable, true);
    assert.ok(typeof meta.civilianAidActionTag === 'string' && meta.civilianAidActionTag.length >= 6);

    trackCounts[meta.eventTrack] += 1;
    phasesSeen.add(meta.escalationPhase);
  }

  assert.deepEqual(trackCounts, {
    realm_war: 8,
    calamity_tide: 8,
    postwar_rebuild: 8,
  });
  assert.deepEqual([...phasesSeen].sort(), [1, 2, 3]);
});

test('registerIntoWorldContentRegistry registers all 24 polymorphic setpieces across 5 base classes and pack.load cleans up handles', async () => {
  const registry = new WorldContentRegistry();
  const report = registerIntoWorldContentRegistry(pack, registry);

  assert.equal(report.packId, 'pack_c8_warfront_and_calamity_setpieces');
  assert.equal(report.domain, 'buildings_civic');
  assert.equal(report.registeredCount, 24);
  assert.deepEqual(report.byBaseClass, {
    ArchitecturalBuildingBase: 5,
    ArchitecturalMassingAndDecayBase: 5,
    FactionTerritoryBase: 9,
    IsekaiRelicAndGuildArtifactBase: 4,
    SeafaringVesselArchetypeBase: 1,
  });

  for (const inst of registry.buildingArchetypes.values()) {
    assert.ok(inst instanceof ArchitecturalBuildingBase);
  }
  for (const inst of registry.architecturalMassingArchetypes.values()) {
    assert.ok(inst instanceof ArchitecturalMassingAndDecayBase);
    const sub = inst.computeMassingSubVolumes(88);
    assert.equal(sub.isMatchboxSingleBox, false);
  }
  for (const inst of registry.factions.values()) {
    assert.ok(inst instanceof FactionTerritoryBase);
  }
  for (const inst of registry.isekaiRelicsAndArtifacts.values()) {
    assert.ok(inst instanceof IsekaiRelicAndGuildArtifactBase);
  }
  for (const inst of registry.seafaringVessels.values()) {
    assert.ok(inst instanceof SeafaringVesselArchetypeBase);
  }

  const scope = new ResourceScope('test_c8_warfront_load');
  const loaded = await pack.load(scope);
  assert.equal(loaded.entryCount, 24);
  assert.equal(loaded.instances.length, 24);
  assert.equal(scope.getStats().activeHandles, 0);
  scope.dispose();
});

test('10 V2 buildings enforce 0.10-0.125m voxel scale, submerged plinth <= -2.0m, 10-layer 4-facade relief, 5000-14000 vertices, distinctColors >= 12, door >= 1.6m, and 0 floating voxels; 14 V2 setpiece props enforce 0.025-0.045m voxel scale, min.y === 0, >= 2400 vertices, distinctColors >= 9, and 0 floating voxels', () => {
  for (const entry of pack.entries) {
    const cap = ASSET_BUDGETS[entry.category];
    assert.ok(entry.budget.maxPrimitives <= cap.maxPrimitives);
    assert.ok(entry.budget.declaredPrimitives <= entry.budget.maxPrimitives);
    assert.ok(entry.budget.maxVertices <= cap.maxVertices);
    assert.ok(entry.budget.declaredVertices <= entry.budget.maxVertices);
    assert.ok(entry.budget.maxDrawCalls <= cap.maxDrawCalls);
    assert.ok(entry.budget.declaredDrawCalls <= entry.budget.maxDrawCalls);
    assert.equal(entry.budget.usesSmoothPrimitives, false);
    assert.deepEqual(entry.pivot, { x: 0, y: 0, z: 0 });

    const scope = new ResourceScope(`scope_${entry.id}`);
    const handle = entry.buildVisual({ scope, variantSeed: 808 });
    const stats = handle.object3D.userData.voxelStats;
    const relief = stats.facadeReliefStats;

    assert.equal(handle.craftTier, 'v2_sculpted', `${entry.id} must report v2_sculpted`);
    assert.equal(stats.hasBakedAO, true, `${entry.id} must use 26-neighbor Baked Vertex AO`);
    assert.equal(stats.prunedFloatingVoxels, 0, `Expected 0 pre-prune floating voxels on ${entry.id}`);
    assert.equal(stats.floatingVoxelsAfterPrune, 0, `Expected 0 floating voxels on ${entry.id}`);
    assert.ok(
      stats.vertexCount >= 2400 &&
        stats.vertexCount <= entry.budget.declaredVertices &&
        stats.vertexCount <= cap.maxVertices &&
        stats.vertexCount <= 18000,
      `${entry.id} vertexCount=${stats.vertexCount} out of cross-gate bounds [2400, ${Math.min(18000, entry.budget.declaredVertices)}]`
    );
    assert.ok(
      stats.primitiveStamps <= entry.budget.declaredPrimitives &&
        stats.primitiveStamps <= cap.maxPrimitives,
      `${entry.id} primitiveStamps=${stats.primitiveStamps} exceeds ${entry.budget.declaredPrimitives}`
    );
    assert.ok(stats.drawCalls >= 2 && stats.drawCalls <= cap.maxDrawCalls);

    for (const child of handle.object3D.children) {
      const bb = child.geometry.boundingBox;
      assert.ok(bb.min.x >= entry.bounds.min.x - 1e-4);
      assert.ok(bb.max.x <= entry.bounds.max.x + 1e-4);
      assert.ok(bb.min.y >= entry.bounds.min.y - 1e-4);
      assert.ok(bb.max.y <= entry.bounds.max.y + 1e-4);
      assert.ok(bb.min.z >= entry.bounds.min.z - 1e-4);
      assert.ok(bb.max.z <= entry.bounds.max.z + 1e-4);
    }

    if (entry.category === 'building') {
      assert.ok(
        entry.budget.voxelSizeMeters >= 0.1 && entry.budget.voxelSizeMeters <= 0.125,
        `${entry.id} building voxelSizeMeters=${entry.budget.voxelSizeMeters} must be in [0.10, 0.125]`
      );
      assert.equal(entry.allowSubmergedBelowZero, true);
      assert.ok(entry.bounds.min.y <= -2.0, `${entry.id} bounds.min.y=${entry.bounds.min.y}`);
      assert.equal(stats.boundsMinY, -2.5);
      assert.ok(
        stats.vertexCount >= 5000 && stats.vertexCount <= 14000,
        `${entry.id} building vertexCount=${stats.vertexCount} must be in [5000, 14000]`
      );
      assert.ok(
        relief.distinctColors >= 12,
        `${entry.id} building distinctColors=${relief.distinctColors} must be >= 12`
      );
      assert.ok(
        relief.posXPlanesCount >= 10 &&
          relief.negXPlanesCount >= 10 &&
          relief.posZPlanesCount >= 10 &&
          relief.negZPlanesCount >= 10,
        `${entry.id} must have >= 10 relief planes on all 4 facades, got +X=${relief.posXPlanesCount} -X=${relief.negXPlanesCount} +Z=${relief.posZPlanesCount} -Z=${relief.negZPlanesCount}`
      );

      const bm = entry.buildingMeta;
      assert.ok(bm.stories >= 1);
      assert.ok(bm.doorClearWidthM >= 1.6);
      assert.ok(Array.isArray(bm.floors) && bm.floors.length === bm.stories);
      assert.equal(bm.zeroFloatingVoxelsVerified, true);

      for (const portal of bm.portals) {
        assert.ok(portal.width >= 1.6);
        const probe = {
          x: portal.center.x - portal.normal.x * 0.25,
          y: 1.0,
          z: portal.center.z - portal.normal.z * 0.25,
        };
        for (const col of entry.colliders) {
          assert.equal(pointInsideAabbStrict(probe, col.bounds), false);
        }
      }
    } else {
      assert.ok(
        entry.budget.voxelSizeMeters >= 0.025 && entry.budget.voxelSizeMeters <= 0.045,
        `${entry.id} setpiece voxelSizeMeters=${entry.budget.voxelSizeMeters} must be in [0.025, 0.045]`
      );
      assert.equal(entry.bounds.min.y, 0);
      assert.equal(stats.boundsMinY, 0);
      assert.ok(
        relief.distinctColors >= 9,
        `${entry.id} setpiece distinctColors=${relief.distinctColors} must be >= 9`
      );
    }

    assert.ok(scope.getStats().activeHandles > 0);
    handle.dispose();
    assert.equal(handle.disposed, true);
    assert.equal(scope.getStats().activeHandles, 0);
    scope.dispose();
  }
});
