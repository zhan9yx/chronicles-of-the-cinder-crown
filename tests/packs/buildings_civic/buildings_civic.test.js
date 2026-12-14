/**
 * @file tests/packs/buildings_civic/buildings_civic.test.js
 * Verification suite for Track C C1-05 + Round C5-07 (`pack_c1_buildings_civic_landmarks`):
 * - 12 preserved `c1_civic_*` landmarks upgraded with 10-layer MagicaVoxel facade relief
 * - 8 new `c5_civ_*` city fortification and streetscape civic facilities (20 entries total)
 *
 * Run with:
 *   node --test tests/packs/buildings_civic/buildings_civic.test.js
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import defaultPack, {
  pack,
  CIVIC_POLITY_IDS,
  CIVIC_ORIGINAL_LANDMARK_ENTRIES,
  CIVIC_STREET_FACILITY_ENTRIES,
  CIVIC_LANDMARK_ENTRIES,
} from '../../../src/content/packs/buildings_civic/index.js';
import {
  ASSET_BUDGETS,
  validateAssetPackDescriptor,
  validateNoSmoothPrimitives,
  validateTextHygiene,
} from '../../../src/contracts/validators.js';
import { registerIntoWorldContentRegistry } from '../../../src/content/packs/PackLoader.js';
import { ResourceScope } from '../../../src/core/ResourceScope.js';
import {
  ArchitecturalBuildingBase,
  ArchitecturalComplexBase,
  ArchitecturalMassingAndDecayBase,
  PROSPERITY_STATE_ORDER,
  WorldContentRegistry,
} from '../../../src/registry/PolymorphicBaseClasses.js';
import { auditPackJsSource } from '../../../scripts/engineering/validate-asset-packs.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');
const PACK_DIR = path.join(REPO_ROOT, 'src/content/packs/buildings_civic');

const EXPECTED_ENTRIES = [
  // 12 Preserved C1-05 Civic & Commercial Landmarks
  {
    id: 'c1_civic_morningstar_stepped_vault_auction_hall',
    baseClass: 'ArchitecturalComplexBase',
    category: 'complex',
    prefix: 'c1_civic_',
  },
  {
    id: 'c1_civic_brocade_silk_couture_atelier',
    baseClass: 'ArchitecturalMassingAndDecayBase',
    category: 'building',
    massingTopology: 'jettied_upper',
    prefix: 'c1_civic_',
  },
  {
    id: 'c1_civic_three_story_banquet_grand_tavern',
    baseClass: 'ArchitecturalComplexBase',
    category: 'complex',
    prefix: 'c1_civic_',
  },
  {
    id: 'c1_civic_greyharbor_gantry_drydock_shipyard',
    baseClass: 'ArchitecturalComplexBase',
    category: 'complex',
    prefix: 'c1_civic_',
  },
  {
    id: 'c1_civic_astral_orrery_alchemical_spire',
    baseClass: 'ArchitecturalMassingAndDecayBase',
    category: 'building',
    massingTopology: 'turret_gable',
    prefix: 'c1_civic_',
  },
  {
    id: 'c1_civic_adventurer_guild_grand_headquarters',
    baseClass: 'ArchitecturalComplexBase',
    category: 'complex',
    prefix: 'c1_civic_',
  },
  {
    id: 'c1_civic_dawn_crown_twin_belfry_sanctuary',
    baseClass: 'ArchitecturalComplexBase',
    category: 'complex',
    prefix: 'c1_civic_',
  },
  {
    id: 'c1_civic_copperanvil_blast_mint_armory',
    baseClass: 'ArchitecturalBuildingBase',
    category: 'building',
    prefix: 'c1_civic_',
  },
  {
    id: 'c1_civic_emeraldbough_conservatory_herbarium',
    baseClass: 'ArchitecturalBuildingBase',
    category: 'building',
    prefix: 'c1_civic_',
  },
  {
    id: 'c1_civic_master_luthier_music_conservatory',
    baseClass: 'ArchitecturalMassingAndDecayBase',
    category: 'building',
    massingTopology: 'L_wing',
    prefix: 'c1_civic_',
  },
  {
    id: 'c1_civic_ironthorn_bastion_magistrate_ward',
    baseClass: 'ArchitecturalBuildingBase',
    category: 'building',
    prefix: 'c1_civic_',
  },
  {
    id: 'c1_civic_royal_coaching_exchange_stables',
    baseClass: 'ArchitecturalMassingAndDecayBase',
    category: 'building',
    massingTopology: 'courtyard_compound',
    prefix: 'c1_civic_',
  },
  // 8 New C5-07 Fortification & Streetscape Civic Facilities
  {
    id: 'c5_civ_twin_turret_portcullis_gatehouse',
    baseClass: 'ArchitecturalComplexBase',
    category: 'complex',
    minDoorWidthM: 2.4,
    prefix: 'c5_civ_',
  },
  {
    id: 'c5_civ_carillon_astronomic_clocktower',
    baseClass: 'ArchitecturalBuildingBase',
    category: 'building',
    prefix: 'c5_civ_',
  },
  {
    id: 'c5_civ_griffin_basin_fountain_plaza_pavilion',
    baseClass: 'ArchitecturalBuildingBase',
    category: 'building',
    prefix: 'c5_civ_',
  },
  {
    id: 'c5_civ_vaulted_colonnade_arcade_market',
    baseClass: 'ArchitecturalComplexBase',
    category: 'complex',
    prefix: 'c5_civ_',
  },
  {
    id: 'c5_civ_bridgehead_customs_guardhouse',
    baseClass: 'ArchitecturalMassingAndDecayBase',
    category: 'building',
    massingTopology: 'L_wing',
    prefix: 'c5_civ_',
  },
  {
    id: 'c5_civ_masonry_sewer_sluice_gate_vault',
    baseClass: 'ArchitecturalBuildingBase',
    category: 'building',
    prefix: 'c5_civ_',
  },
  {
    id: 'c5_civ_wrought_iron_merchant_sign_archway',
    baseClass: 'ArchitecturalMassingAndDecayBase',
    category: 'building',
    massingTopology: 'T_junction',
    prefix: 'c5_civ_',
  },
  {
    id: 'c5_civ_copper_eave_municipal_bulletin_kiosk',
    baseClass: 'ArchitecturalBuildingBase',
    category: 'building',
    prefix: 'c5_civ_',
  },
];

function collectJsFilesInDir(dir) {
  const out = [];
  for (const item of fs.readdirSync(dir, { withFileTypes: true })) {
    const abs = path.join(dir, item.name);
    if (item.isDirectory()) {
      out.push(...collectJsFilesInDir(abs));
    } else if (item.isFile() && item.name.endsWith('.js')) {
      out.push(abs);
    }
  }
  return out.sort();
}

function pointInsideAabbStrict(pt, bounds, eps = 0.02) {
  return (
    pt.x > bounds.min.x + eps &&
    pt.x < bounds.max.x - eps &&
    pt.y > bounds.min.y + eps &&
    pt.y < bounds.max.y - eps &&
    pt.z > bounds.min.z + eps &&
    pt.z < bounds.max.z - eps
  );
}

/**
 * Independently inspects raw BufferGeometry-compatible attributes on `object3D.children`
 * to verify 10-layer facade relief depth planes, pigment diversity, and emissive lighting.
 */
function inspectRawMeshFacadeRelief(object3D) {
  const xPlanes = new Set();
  const zPlanes = new Set();
  const posXPlanes = new Set();
  const negXPlanes = new Set();
  const posZPlanes = new Set();
  const negZPlanes = new Set();
  const colors = new Set();
  let emissiveVerts = 0;
  let metalVerts = 0;

  for (const child of object3D.children) {
    const pos = child.geometry.attributes.position.array;
    const norm = child.geometry.attributes.normal.array;
    const col = child.geometry.attributes.color.array;
    const vertCount = child.geometry.attributes.position.count;

    if (child.material && child.material.key === 'civic_warm_emissive') {
      emissiveVerts += vertCount;
    }
    if (child.material && child.material.key === 'civic_forged_metal') {
      metalVerts += vertCount;
    }

    for (let v = 0; v < vertCount; v += 4) {
      const i = v * 3;
      const maxY = Math.max(pos[i + 1], pos[i + 4], pos[i + 7], pos[i + 10]);
      const px = Math.round(pos[i] * 100) / 100;
      const pz = Math.round(pos[i + 2] * 100) / 100;
      const nx = norm[i];
      const nz = norm[i + 2];

      if (maxY > 0.01) {
        if (Math.abs(nx) > 0.5) {
          xPlanes.add(px);
          if (nx > 0) posXPlanes.add(px);
          else negXPlanes.add(px);
        } else if (Math.abs(nz) > 0.5) {
          zPlanes.add(pz);
          if (nz > 0) posZPlanes.add(pz);
          else negZPlanes.add(pz);
        }
      }

      const r = Math.round(col[i] * 255);
      const g = Math.round(col[i + 1] * 255);
      const b = Math.round(col[i + 2] * 255);
      colors.add((r << 16) | (g << 8) | b);
    }
  }

  return {
    xPlanesCount: xPlanes.size,
    zPlanesCount: zPlanes.size,
    posXPlanesCount: posXPlanes.size,
    negXPlanesCount: negXPlanes.size,
    posZPlanesCount: posZPlanes.size,
    negZPlanesCount: negZPlanes.size,
    distinctColors: colors.size,
    emissiveVerts,
    metalVerts,
  };
}

test('pack_c1_buildings_civic_landmarks passes validateAssetPackDescriptor for all 20 entries (12 c1_civic_* + 8 c5_civ_*)', () => {
  assert.equal(pack, defaultPack);
  assert.equal(pack.contractVersion, 1);
  assert.equal(pack.packId, 'pack_c1_buildings_civic_landmarks');
  assert.equal(pack.domain, 'buildings_civic');
  assert.equal(pack.lazyLoadable, true);
  assert.equal(CIVIC_POLITY_IDS.length, 9);
  assert.deepEqual(pack.polityIds, CIVIC_POLITY_IDS);
  assert.deepEqual(pack.baseClassesUsed, [
    'ArchitecturalBuildingBase',
    'ArchitecturalComplexBase',
    'ArchitecturalMassingAndDecayBase',
  ]);
  assert.equal(CIVIC_ORIGINAL_LANDMARK_ENTRIES.length, 12);
  assert.equal(CIVIC_STREET_FACILITY_ENTRIES.length, 8);
  assert.equal(pack.entries.length, 20);
  assert.equal(pack.entries, CIVIC_LANDMARK_ENTRIES);

  const validation = validateAssetPackDescriptor(pack);
  assert.equal(validation.ok, true, JSON.stringify(validation.errors, null, 2));
  assert.equal(validation.errors.length, 0);

  for (let i = 0; i < EXPECTED_ENTRIES.length; i += 1) {
    const exp = EXPECTED_ENTRIES[i];
    const entry = pack.entries[i];
    assert.equal(entry.id, exp.id);
    assert.ok(entry.id.startsWith(exp.prefix));
    assert.equal(entry.baseClass, exp.baseClass);
    assert.equal(entry.category, exp.category);
    assert.equal(entry.domain, 'buildings_civic');
    assert.equal(entry.iconRecipe.recipeId, `icon_${exp.id}`);
    assert.ok(entry.iconRecipe.recipeId.startsWith(`icon_${exp.prefix}`));
    assert.equal(entry.iconRecipe.assetId, exp.id);
    assert.equal(entry.iconRecipe.geometryId, `geo_${exp.id}`);
    assert.equal(entry.iconRecipe.track, 'atlas');
    assert.equal(entry.iconRecipe.projection, 'orthographic');
    assert.equal(entry.iconRecipe.bakeResolutionPx, 256);
    assert.equal(entry.iconRecipe.outputSizePx, 128);
    assert.deepEqual(entry.iconRecipe.tintChannels, ['primary', 'secondary', 'fixed']);
  }
});

test('auditPackJsSource scans all JS files in src/content/packs/buildings_civic with 0 violations', () => {
  const jsFiles = collectJsFilesInDir(PACK_DIR);
  assert.ok(jsFiles.length >= 6, 'Expected modular JS files under buildings_civic/');

  for (const absPath of jsFiles) {
    const source = fs.readFileSync(absPath, 'utf8');
    const relFromPacks = path.relative(path.join(REPO_ROOT, 'src/content/packs'), absPath).split(path.sep).join('/');
    const repoRelPath = path.relative(REPO_ROOT, absPath).split(path.sep).join('/');

    const errors = auditPackJsSource(source, relFromPacks, {
      repoRoot: REPO_ROOT,
      repoRelPath,
    });
    assert.equal(errors.length, 0, `Violations in ${repoRelPath}: ${JSON.stringify(errors, null, 2)}`);

    const hygiene = validateTextHygiene(source, repoRelPath);
    assert.equal(hygiene.ok, true, JSON.stringify(hygiene.errors));

    const noSmooth = validateNoSmoothPrimitives(source, repoRelPath);
    assert.equal(noSmooth.ok, true, JSON.stringify(noSmooth.errors));
  }
});

test('registerIntoWorldContentRegistry registers all 20 civic buildings and complexes with exact topologies', async () => {
  const registry = new WorldContentRegistry();
  const report = registerIntoWorldContentRegistry(pack, registry);

  assert.equal(report.packId, 'pack_c1_buildings_civic_landmarks');
  assert.equal(report.domain, 'buildings_civic');
  assert.equal(report.registeredCount, 20);
  assert.equal(report.entryIds.length, 20);
  assert.deepEqual(report.byBaseClass, {
    ArchitecturalComplexBase: 7,
    ArchitecturalMassingAndDecayBase: 6,
    ArchitecturalBuildingBase: 7,
  });

  const counts = registry.getSummaryCounts();
  assert.equal(counts.architecturalComplexes, 7);
  assert.equal(counts.architecturalMassingArchetypes, 6);
  assert.equal(counts.buildingArchetypes, 7);

  for (const complexInst of registry.architecturalComplexes.values()) {
    assert.ok(complexInst instanceof ArchitecturalComplexBase);
    const topFloorY = complexInst.queryWalkableFloorY(0, 0);
    assert.ok(typeof topFloorY === 'number' && topFloorY >= 6.5);
  }

  for (const exp of EXPECTED_ENTRIES) {
    if (exp.baseClass === 'ArchitecturalMassingAndDecayBase') {
      const massingInst = registry.architecturalMassingArchetypes.get(exp.id);
      assert.ok(massingInst instanceof ArchitecturalMassingAndDecayBase);
      assert.equal(massingInst.massingTopology, exp.massingTopology);
      const massing = massingInst.computeMassingSubVolumes(42);
      assert.equal(massing.isMatchboxSingleBox, false);
      assert.ok(massing.subVolumeCount >= 2);
      const anchors = massingInst.getDiegeticInteractionAnchors({ x: 10, y: 0, z: -5, rotationY: 0 });
      assert.ok(anchors.length >= 2);
    }
  }

  for (const bldInst of registry.buildingArchetypes.values()) {
    assert.ok(bldInst instanceof ArchitecturalBuildingBase);
  }

  const scope = new ResourceScope('test_civic_pack_load_c5');
  const loaded = await pack.load(scope);
  assert.equal(loaded.packId, 'pack_c1_buildings_civic_landmarks');
  assert.equal(loaded.instances.length, 20);
  scope.dispose();
});

test('every civic facility enforces -3.25m foundation, doorClearWidthM >= 1.6 (>= 2.4 on gatehouse), unobstructed portals, and budgets', () => {
  for (let i = 0; i < pack.entries.length; i += 1) {
    const entry = pack.entries[i];
    const exp = EXPECTED_ENTRIES[i];

    assert.equal(entry.units, 'meter');
    assert.equal(entry.upAxis, '+Y');
    assert.equal(entry.forwardAxis, '+Z');
    assert.equal(entry.pivotOrigin, 'feet_bottom_center');
    assert.deepEqual(entry.pivot, { x: 0, y: 0, z: 0 });
    assert.equal(entry.allowSubmergedBelowZero, true);
    assert.equal(entry.bounds.min.y, -3.25);
    assert.ok(entry.bounds.max.y >= 10.0);

    const bm = entry.buildingMeta;
    assert.ok(bm, `Missing buildingMeta on ${entry.id}`);
    assert.ok(bm.stories >= 2 && bm.stories <= 4, `${entry.id} stories=${bm.stories}`);

    const minRequiredDoorW = exp.minDoorWidthM ?? 1.6;
    assert.ok(
      bm.doorClearWidthM >= minRequiredDoorW,
      `${entry.id} doorClearWidthM=${bm.doorClearWidthM} must be >= ${minRequiredDoorW}`
    );
    assert.ok(bm.doorClearHeightM >= 2.6, `${entry.id} doorClearHeightM=${bm.doorClearHeightM} must be >= 2.6`);
    assert.equal(bm.zeroFloatingVoxelsVerified, true);

    assert.equal(bm.floors.length, bm.stories);
    for (let f = 0; f < bm.floors.length; f += 1) {
      const span = bm.floors[f];
      assert.equal(span.floorId, f);
      assert.ok(Number.isInteger(span.floorId));
      if (f === 0) {
        assert.equal(span.topY, 0);
        assert.equal(span.bottomY, -3.25);
      } else {
        assert.ok(span.topY > bm.floors[f - 1].topY);
      }
    }

    assert.ok(Array.isArray(bm.portals) && bm.portals.length >= 2);
    for (const portal of bm.portals) {
      assert.ok(portal.width >= 1.6, `${portal.id} width=${portal.width} must be >= 1.6`);
      assert.ok(portal.height >= 2.6, `${portal.id} height=${portal.height} must be >= 2.6`);
      const probe = {
        x: portal.center.x - portal.normal.x * 0.25,
        y: 1.0,
        z: portal.center.z - portal.normal.z * 0.25,
      };
      for (const col of entry.colliders) {
        if (!col.isTrigger) {
          assert.equal(
            pointInsideAabbStrict(probe, col.bounds),
            false,
            `Portal ${portal.id} blocked by collider ${col.id}`
          );
        }
      }
    }

    assert.ok(Array.isArray(entry.interactionSockets) && entry.interactionSockets.length >= 2);
    for (const sock of entry.interactionSockets) {
      assert.equal(sock.entityId, entry.id);
      assert.ok(Number.isInteger(sock.floorId) && sock.floorId >= 0 && sock.floorId < bm.stories);
      assert.equal(sock.occupancy, 'free');
    }

    const cap = ASSET_BUDGETS[entry.category];
    assert.ok(entry.budget.maxPrimitives <= cap.maxPrimitives);
    assert.ok(entry.budget.declaredPrimitives <= entry.budget.maxPrimitives);
    assert.ok(entry.budget.maxVertices <= cap.maxVertices);
    assert.ok(entry.budget.declaredVertices <= entry.budget.maxVertices);
    assert.ok(entry.budget.maxDrawCalls <= cap.maxDrawCalls);
    assert.ok(entry.budget.declaredDrawCalls <= entry.budget.maxDrawCalls);
    assert.equal(entry.craftTier, 'v2_sculpted');
    assert.equal(entry.budget.usesSmoothPrimitives, false);
    assert.equal(entry.budget.voxelSizeMeters, 0.125);
    assert.ok(entry.budget.voxelSizeMeters <= 0.125);
    assert.deepEqual(entry.budget.geometryPrimitives, [
      'greedy_voxel_quads',
      'stepped_micro_voxel_boxes',
    ]);
  }
});

test('buildVisual across all 20 entries x 4 prosperity states enforces 0 floating voxels, 10-layer facade relief density, bounds containment, budgets, and 0-leak dispose()', () => {
  for (let idx = 0; idx < pack.entries.length; idx += 1) {
    const entry = pack.entries[idx];
    const overridePolity = CIVIC_POLITY_IDS[idx % CIVIC_POLITY_IDS.length];

    for (const state of PROSPERITY_STATE_ORDER) {
      const scope = new ResourceScope(`scope_${entry.id}_${state}`);
      const handle = entry.buildVisual({
        scope,
        prosperityState: state,
        polityId: state === 'prosperous' ? overridePolity : entry.buildingMeta.polityId,
        variantSeed: 100 + idx,
      });

      assert.equal(handle.assetId, entry.id);
      assert.ok(handle.object3D && handle.object3D.isGroup === true);
      assert.ok(handle.object3D.children.length >= 2);

      const stats = handle.object3D.userData.voxelStats;
      assert.ok(stats, `Missing voxelStats on ${entry.id} (${state})`);
      assert.equal(
        stats.floatingVoxelsAfterPrune,
        0,
        `Floating voxels detected on ${entry.id} in state=${state}`
      );
      assert.ok(stats.solidVoxels > 1000, `${entry.id} solidVoxels=${stats.solidVoxels}`);
      assert.equal(stats.boundsMinY, -3.25, `${entry.id} (${state}) plinth must reach -3.25m`);
      assert.equal(handle.craftTier, 'v2_sculpted');
      assert.equal(handle.stats.hasBakedAO, true);
      assert.equal(stats.hasBakedAO, true);
      assert.ok(
        stats.vertexCount >= 2400 &&
          stats.vertexCount <= 18000 &&
          stats.vertexCount <= entry.budget.declaredVertices &&
          stats.vertexCount <= entry.budget.maxVertices,
        `${entry.id} (${state}) vertexCount=${stats.vertexCount} outside V2 [2400, 18000] or declared=${entry.budget.declaredVertices}`
      );
      for (const child of handle.object3D.children) {
        const pos = child.geometry.attributes.position.array;
        const nrm = child.geometry.attributes.normal.array;
        const idxArr = child.geometry.index.array;
        for (let ti = 0; ti + 2 < idxArr.length; ti += 3) {
          const a = idxArr[ti] * 3;
          const b = idxArr[ti + 1] * 3;
          const c = idxArr[ti + 2] * 3;
          const ux = pos[b] - pos[a];
          const uy = pos[b + 1] - pos[a + 1];
          const uz = pos[b + 2] - pos[a + 2];
          const vx = pos[c] - pos[a];
          const vy = pos[c + 1] - pos[a + 1];
          const vz = pos[c + 2] - pos[a + 2];
          const dot =
            (uy * vz - uz * vy) * nrm[a] +
            (uz * vx - ux * vz) * nrm[a + 1] +
            (ux * vy - uy * vx) * nrm[a + 2];
          assert.ok(dot > 0, `${entry.id} (${state}) inward triangle detected`);
        }
      }
      assert.ok(
        stats.drawCalls >= 2 && stats.drawCalls <= entry.budget.maxDrawCalls,
        `${entry.id} (${state}) drawCalls=${stats.drawCalls} out of range`
      );

      // Verify all greedy sub-mesh vertices (including street props, awnings, signs) fit inside entry.bounds
      for (const child of handle.object3D.children) {
        const bb = child.geometry.boundingBox;
        assert.ok(bb.min.x >= entry.bounds.min.x - 1e-4, `${entry.id} min.x overflow: ${bb.min.x} < ${entry.bounds.min.x}`);
        assert.ok(bb.max.x <= entry.bounds.max.x + 1e-4, `${entry.id} max.x overflow: ${bb.max.x} > ${entry.bounds.max.x}`);
        assert.ok(bb.min.y >= entry.bounds.min.y - 1e-4, `${entry.id} min.y overflow: ${bb.min.y} < ${entry.bounds.min.y}`);
        assert.ok(bb.max.y <= entry.bounds.max.y + 1e-4, `${entry.id} max.y overflow: ${bb.max.y} > ${entry.bounds.max.y}`);
        assert.ok(bb.min.z >= entry.bounds.min.z - 1e-4, `${entry.id} min.z overflow: ${bb.min.z} < ${entry.bounds.min.z}`);
        assert.ok(bb.max.z <= entry.bounds.max.z + 1e-4, `${entry.id} max.z overflow: ${bb.max.z} > ${entry.bounds.max.z}`);
      }

      // 10-Layer Facade Relief Density Assertions (verified directly on raw typed-array mesh buffers)
      const relief = inspectRawMeshFacadeRelief(handle.object3D);
      assert.ok(
        relief.xPlanesCount >= 4,
        `${entry.id} (${state}) X-normal plane depth offsets=${relief.xPlanesCount} must be >= 4`
      );
      assert.ok(
        relief.zPlanesCount >= 4,
        `${entry.id} (${state}) Z-normal plane depth offsets=${relief.zPlanesCount} must be >= 4`
      );
      assert.ok(
        relief.posXPlanesCount >= 4 &&
          relief.negXPlanesCount >= 4 &&
          relief.posZPlanesCount >= 4 &&
          relief.negZPlanesCount >= 4,
        `${entry.id} (${state}) cardinal facade relief planes must all be >= 4, got +X=${relief.posXPlanesCount} -X=${relief.negXPlanesCount} +Z=${relief.posZPlanesCount} -Z=${relief.negZPlanesCount}`
      );
      assert.ok(
        relief.distinctColors >= 8,
        `${entry.id} (${state}) distinct architectural colors=${relief.distinctColors} must be >= 8`
      );
      assert.ok(
        relief.emissiveVerts > 0,
        `${entry.id} (${state}) expected non-zero warm emissive lantern/window vertices`
      );
      assert.ok(
        relief.metalVerts > 0,
        `${entry.id} (${state}) expected non-zero forged metal signboard/hardware vertices`
      );

      assert.ok(scope.getStats().activeHandles > 0);
      handle.dispose();
      assert.equal(handle.disposed, true);
      assert.equal(handle.object3D.children.length, 0);
      assert.equal(scope.getStats().activeHandles, 0);
      handle.dispose();
      scope.dispose();
    }
  }
});
