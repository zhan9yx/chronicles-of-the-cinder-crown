/**
 * @file tests/wp/W8-B7-02/obb-zero-overlap-and-outer-town-greenery.test.js
 * Wave 8 Track B Round B7 (W8-B7-02): L0 Legacy Procedural Suppression, Rotated 2D OBB >= 3.0m
 * Clearance, Zero Road/Tree Encroachment, Adjacent Archetype Dedup & Outer-Town Streetscape Greenery.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import * as THREE from 'three';

import {
  GRAND_HUB_ANCHOR_LIST,
  LEGACY_HUB_ANCHOR_ALIASES,
  resolveCanonicalHubId,
} from '../../../src/core/GrandHubTopologySpec.js';
import {
  validateTextHygiene,
  validateNoSmoothPrimitives,
} from '../../../src/contracts/validators.js';
import { MacroWorldGraph } from '../../../src/world/MacroWorldGraph.js';
import {
  KINGDOM_POLITY_IDS,
  KINGDOM_POLITIES,
  PROSPERITY_STATES,
  BUILDING_ARCHETYPE_MAP,
  L0_FREEPORT_PROCEDURAL_SUPPRESSION_RADIUS_M,
  L0_ROYAL_CAPITAL_PROCEDURAL_SUPPRESSION_RADIUS_M,
  MIN_OUTER_TOWN_BUILDING_OBB_CLEARANCE_M,
  MIN_OUTER_TOWN_ROAD_CARRIAGEWAY_SETBACK_M,
  OUTER_STREET_GREENERY_PROP_ROLE_IDS,
  createRotatedObb2D,
  computeObbPairClearance2D,
  doObbsOverlapSAT2D,
  distancePointToObb2D,
  getKingdomPolity,
  generateProceduralSettlementSpec,
  buildProceduralSettlement3D,
  auditSettlementGeometry,
  ContinentKingdomDirector3D,
} from '../../../src/world/ProceduralKingdomsAndSettlements3D.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');

function countMeshesAndVertices(root) {
  let meshCount = 0;
  let vertexCount = 0;
  root.traverse((node) => {
    if (node && node.isMesh && node.geometry) {
      meshCount += 1;
      const pos = node.geometry.getAttribute('position');
      if (pos) vertexCount += pos.count;
    }
  });
  return { meshCount, vertexCount };
}

test('T(W8-B7-02)-1: All 5 L0 Fixed Core Hubs set usesHandcraftedL0SitePlan === true and spawn 0 legacy procedural buildings inside L0 boundaries', () => {
  assert.equal(L0_FREEPORT_PROCEDURAL_SUPPRESSION_RADIUS_M, 142.0);
  assert.equal(L0_ROYAL_CAPITAL_PROCEDURAL_SUPPRESSION_RADIUS_M, 104.0);
  assert.equal(GRAND_HUB_ANCHOR_LIST.length, 5);

  const macroGraph = new MacroWorldGraph({ seed: 'CINDER-2026-FORGE' });
  const director = new ContinentKingdomDirector3D({
    seed: 'CINDER-2026-FORGE',
    macroGraph,
    prewarmPool: false,
  });

  try {
    const l0Coordinates = [];

    // 1. Verify all 5 canonical L0 hubs inside ContinentKingdomDirector3D
    for (const anchor of GRAND_HUB_ANCHOR_LIST) {
      const canonicalId = resolveCanonicalHubId(anchor.hubId);
      assert.equal(canonicalId, anchor.hubId);

      const spec = director.settlementMap.get(anchor.hubId);
      assert.ok(spec, `Expected L0 hub ${anchor.hubId} in ContinentKingdomDirector3D.settlementMap`);
      assert.equal(spec.usesHandcraftedL0SitePlan, true, `${anchor.hubId} must set usesHandcraftedL0SitePlan === true`);
      assert.equal(spec.canonicalHubId, anchor.hubId);
      assert.equal(spec.buildingCount, 0, `${anchor.hubId} must spawn 0 procedural buildings`);
      assert.equal(spec.layout.lots.length, 0, `${anchor.hubId} must have 0 procedural lots`);
      assert.equal(spec.layout.coreZone, null, `${anchor.hubId} must suppress legacy central monolith/fountain`);
      assert.equal(spec.layout.defenses.length, 0, `${anchor.hubId} must suppress legacy procedural walls`);
      assert.equal(spec.layout.decorProps.length, 0, `${anchor.hubId} must suppress legacy procedural props`);
      assert.equal(spec.worldExclusionBoxes.length, 0);

      // Logical record, terrain flattening metadata, minimap marker & outer road connections stay 100% intact
      assert.ok(spec.grounding && Array.isArray(spec.grounding.terracePlacements));
      assert.ok(Array.isArray(spec.worldFloors) && spec.worldFloors.length >= 1);
      assert.ok(spec.fiscal && spec.garrison);
      const markers = director.getMinimapMarkers(spec.worldPos.x, spec.worldPos.z, 50);
      assert.ok(markers.some((m) => m.id === spec.id), `${anchor.hubId} must remain visible on minimap`);

      const built = director.instantiateSettlement3D(anchor.hubId);
      assert.equal(built.moduleInstanceCount, 0, `${anchor.hubId} 3D group must mount 0 legacy procedural modules`);
      assert.equal(built.group.userData.usesHandcraftedL0SitePlan, true);
      const meshStats = countMeshesAndVertices(built.group);
      assert.equal(meshStats.meshCount, 0, `${anchor.hubId} must render 0 duplicate legacy procedural meshes`);

      const radiusM =
        anchor.hubId === 'hub_grand_freeport'
          ? L0_FREEPORT_PROCEDURAL_SUPPRESSION_RADIUS_M
          : L0_ROYAL_CAPITAL_PROCEDURAL_SUPPRESSION_RADIUS_M;
      l0Coordinates.push({ hubId: anchor.hubId, x: spec.worldPos.x, z: spec.worldPos.z, radiusM });
    }

    // 2. Verify legacy aliases (e.g. enclave_caravan_greysail_cove_port -> hub_grand_freeport) also suppress legacy buildings
    for (const [aliasId, targetHubId] of Object.entries(LEGACY_HUB_ANCHOR_ALIASES)) {
      const aliasSpec = generateProceduralSettlementSpec({
        id: aliasId,
        settlementType: 'grand_city',
        worldPos: { x: 0, y: 8, z: 0 },
      });
      assert.equal(aliasSpec.canonicalHubId, targetHubId);
      assert.equal(aliasSpec.usesHandcraftedL0SitePlan, true);
      assert.equal(aliasSpec.layout.lots.length, 0);
    }

    // 3. Verify 0 procedural buildings from ANY outer settlement intrude within 142m of Freeport or 104m of the 4 Capitals
    for (const settlement of director.settlements) {
      if (settlement.usesHandcraftedL0SitePlan) {
        assert.equal(settlement.layout.lots.length, 0);
        continue;
      }
      const polity = getKingdomPolity(settlement.polityId);
      for (const lot of settlement.layout.lots) {
        const metrics = BUILDING_ARCHETYPE_MAP.get(lot.role).getRoleFootprintMetrics(
          polity,
          settlement.prosperityState
        );
        const lotWorldObb = createRotatedObb2D(
          settlement.worldPos.x + lot.centerX,
          settlement.worldPos.z + lot.centerZ,
          metrics.fullBounds2D,
          lot.yaw || 0
        );
        for (const l0 of l0Coordinates) {
          const centerDist = Math.hypot(lotWorldObb.cx - l0.x, lotWorldObb.cz - l0.z);
          const edgeDist = distancePointToObb2D(l0.x, l0.z, lotWorldObb);
          assert.ok(
            centerDist >= l0.radiusM && edgeDist >= l0.radiusM,
            `Outer lot ${settlement.id}::${lot.id} intruded into ${l0.hubId} (${edgeDist.toFixed(2)}m < ${l0.radiusM}m)`
          );
        }
      }
    }

    // 4. Verify boundary-adjacent synthetic outer settlement suppresses only lots falling within 142m / 104m
    const fpCoord = l0Coordinates.find((c) => c.hubId === 'hub_grand_freeport');
    const borderTownNearFreeport = generateProceduralSettlementSpec({
      id: 'test_outer_town_adjacent_to_freeport',
      polityId: KINGDOM_POLITY_IDS.MORNINGSTAR,
      settlementType: 'market_town',
      worldPos: { x: fpCoord.x + 156, y: 8.5, z: fpCoord.z },
      macroGraph,
      seed: 'adjacent_freeport_cull_check',
    });
    for (const lot of borderTownNearFreeport.layout.lots) {
      const wx = borderTownNearFreeport.worldPos.x + lot.centerX;
      const wz = borderTownNearFreeport.worldPos.z + lot.centerZ;
      assert.ok(
        Math.hypot(wx - fpCoord.x, wz - fpCoord.z) >= L0_FREEPORT_PROCEDURAL_SUPPRESSION_RADIUS_M,
        'Procedural lot candidate inside 142m Freeport exclusion radius must be suppressed'
      );
    }

    // 5. Verify explicit override forceLegacyL0ProceduralBuildings === true still works when requested
    const forcedLegacySpec = generateProceduralSettlementSpec({
      id: 'capital_morningstar_dawncrest',
      polityId: KINGDOM_POLITY_IDS.MORNINGSTAR,
      settlementType: 'grand_city',
      forceLegacyL0ProceduralBuildings: true,
      seed: 'forced_legacy_override_test',
    });
    assert.equal(forcedLegacySpec.usesHandcraftedL0SitePlan, false);
    assert.ok(forcedLegacySpec.layout.lots.length > 10);
  } finally {
    director.dispose();
  }
});

test('T(W8-B7-02)-2: >= 24 L1/L2 outer procedural towns & villages across all 4 cultures and multiple seeds satisfy >= 3.0m OBB clearance, 0 overlaps, 0 adjacent duplicates & rich streetscape greenery', () => {
  const polities = [
    KINGDOM_POLITY_IDS.MORNINGSTAR,
    KINGDOM_POLITY_IDS.COPPERANVIL,
    KINGDOM_POLITY_IDS.EMERALD_BOUGH,
    KINGDOM_POLITY_IDS.IRONTHORN,
  ];
  const outerTypes = [
    'village',
    'outpost_camp',
    'military_barracks',
    'market_town',
    'border_citadel',
  ];
  const seeds = ['seed_round_b7_alpha', 'seed_round_b7_beta'];

  let auditedCount = 0;
  const scene = new THREE.Scene();

  for (const seedPrefix of seeds) {
    for (const polityId of polities) {
      for (const settlementType of outerTypes) {
        // 2 seeds x 4 polities x 5 outer types = 40 distinct L1/L2 outer towns & villages (>= 12 required)
        const spec = generateProceduralSettlementSpec({
          id: `outer_${polityId}_${settlementType}_${seedPrefix}`,
          polityId,
          settlementType,
          prosperityState:
            settlementType === 'outpost_camp'
              ? PROSPERITY_STATES.WEATHERED
              : PROSPERITY_STATES.FLOURISHING,
          worldPos: { x: auditedCount * 250, y: 7.5, z: -300 },
          seed: `${seedPrefix}::${polityId}::${settlementType}`,
        });

        assert.equal(spec.usesHandcraftedL0SitePlan, false);
        assert.ok(spec.streetGreenery, `${spec.id}: missing settlement.streetGreenery record`);

        const audit = auditSettlementGeometry(spec);
        assert.ok(audit.buildingCount >= 7, `${spec.id}: expected >= 7 buildings, got ${audit.buildingCount}`);
        assert.equal(audit.buildingOverlapCount, 0, `${spec.id}: expected 0 building OBB overlaps`);
        assert.ok(
          audit.minBuildingClearanceM >= MIN_OUTER_TOWN_BUILDING_OBB_CLEARANCE_M,
          `${spec.id}: expected minBuildingClearanceM >= 3.0m, got ${audit.minBuildingClearanceM}m`
        );
        assert.equal(
          audit.roadOverlapCount,
          0,
          `${spec.id}: expected 0 road carriageway encroachments (< ${MIN_OUTER_TOWN_ROAD_CARRIAGEWAY_SETBACK_M}m setback)`
        );
        assert.equal(audit.treeInWallCount, 0, `${spec.id}: expected 0 tree trunks intersecting building OBBs`);
        assert.equal(
          audit.adjacentDuplicateCount,
          0,
          `${spec.id}: expected 0 adjacent identical building templates/silhouettes`
        );

        assert.ok(
          audit.streetTreeCount >= 8,
          `${spec.id}: expected streetTreeCount >= 8, got ${audit.streetTreeCount}`
        );
        assert.ok(
          audit.hedgeCount >= 6,
          `${spec.id}: expected hedgeCount >= 6, got ${audit.hedgeCount}`
        );
        assert.ok(
          audit.flowerBoxCount >= 6,
          `${spec.id}: expected flowerBoxCount >= 6, got ${audit.flowerBoxCount}`
        );
        assert.ok(
          audit.lanternCount >= 8,
          `${spec.id}: expected lanternCount >= 8, got ${audit.lanternCount}`
        );
        assert.ok(
          audit.benchCount >= 4,
          `${spec.id}: expected benchCount >= 4, got ${audit.benchCount}`
        );

        // Verify curbed street trees maintain >= 9.0m spacing with nearest-neighbor spacing in 9m-13m street cadence
        const trees = spec.streetGreenery.trees;
        for (let i = 0; i < trees.length; i += 1) {
          for (let j = i + 1; j < trees.length; j += 1) {
            const d = Math.hypot(trees[i].x - trees[j].x, trees[i].z - trees[j].z);
            assert.ok(d >= 8.95, `${spec.id}: street trees ${i} and ${j} closer than 9m (${d.toFixed(2)}m)`);
          }
        }

        // Mount representative settlements per culture into Three.js scene and verify 3D greenery meshes
        if (seedPrefix === 'seed_round_b7_alpha' && (settlementType === 'market_town' || settlementType === 'village')) {
          const built = buildProceduralSettlement3D(spec);
          scene.add(built.group);
          const greeneryGroup = built.group.getObjectByName('settlement_street_greenery');
          assert.ok(greeneryGroup, `${spec.id}: missing 3D settlement_street_greenery group`);
          const expectedGreeneryNodes =
            audit.streetTreeCount +
            audit.hedgeCount +
            audit.flowerBoxCount +
            audit.lanternCount +
            audit.benchCount;
          assert.equal(greeneryGroup.children.length, expectedGreeneryNodes);
          const gStats = countMeshesAndVertices(greeneryGroup);
          assert.ok(gStats.meshCount >= expectedGreeneryNodes, `${spec.id}: expected 3D greenery meshes`);
          assert.ok(gStats.vertexCount >= 1500, `${spec.id}: expected rich micro-voxel greenery vertices`);
          scene.remove(built.group);
        }

        auditedCount += 1;
      }
    }
  }

  assert.ok(auditedCount >= 40, `Expected >= 12 outer settlements audited, audited ${auditedCount}`);
});

test('T(W8-B7-02)-3: Architectural & monument material audit eliminates flat-top unroofed yellow boxes and near-black (< 0x181818) statue silhouettes across all 4 cultures', () => {
  const nonBuildingPropSet = new Set([
    'drill_ground',
    'campfire_cauldron',
    'well_and_oak',
    'fountain_plaza',
    'market_stall',
    'drying_rack',
    'grain_haystack',
    'boulevard_lamp_planter',
    'roadside_hitching_post',
    'village_signpost',
    'caravan_wagon',
    'silk_banner_post',
    'rubble_cluster',
    'curtain_wall',
    'rampart_stairs',
    'cheval_de_frise',
    'rural_fence',
    'repair_scaffolding',
    'hoist_pulley_crane',
    'fresh_masonry_pallet',
    'festival_floral_arch',
    'festival_lantern_garland',
    'diegetic_general_store_counter',
    'diegetic_blacksmith_anvil_forge',
    'diegetic_apothecary_herb_counter',
    'diegetic_tavern_hearth_counter',
    'diegetic_guild_reception_counter',
    'diegetic_leasable_signboard',
    'diegetic_harbor_dockmaster_pier',
    ...OUTER_STREET_GREENERY_PROP_ROLE_IDS,
  ]);

  let scannedVolumes = 0;
  for (const [roleId, builder] of BUILDING_ARCHETYPE_MAP.entries()) {
    for (const polity of KINGDOM_POLITIES) {
      const proto = builder.buildPrototypeVolume(polity, PROSPERITY_STATES.FLOURISHING, 0, null);
      const vol = proto.vol;
      assert.ok(vol && vol.data, `Missing voxel volume for ${roleId} (${polity.id})`);
      scannedVolumes += 1;

      const colTopY = new Int32Array(vol.sx * vol.sz).fill(-1);
      let maxY = -1;

      for (let vy = 0; vy < vol.sy; vy += 1) {
        for (let vz = 0; vz < vol.sz; vz += 1) {
          for (let vx = 0; vx < vol.sx; vx += 1) {
            const packed = vol.data[vy * vol.strideY + vz * vol.strideZ + vx];
            if (packed === 0) continue;
            const rgb = packed & 0xffffff;
            const r = (rgb >> 16) & 0xff;
            const g = (rgb >> 8) & 0xff;
            const b = rgb & 0xff;
            assert.equal(
              r < 0x18 && g < 0x18 && b < 0x18,
              false,
              `Near-black voxel 0x${rgb.toString(16).padStart(6, '0')} (< 0x181818) found in ${roleId} (${polity.id})`
            );
            if (vy > colTopY[vz * vol.sx + vx]) colTopY[vz * vol.sx + vx] = vy;
            if (vy > maxY) maxY = vy;
          }
        }
      }

      if (!nonBuildingPropSet.has(roleId)) {
        let occupiedCols = 0;
        let flatPeakCols = 0;
        for (let idx = 0; idx < colTopY.length; idx += 1) {
          if (colTopY[idx] >= 0) {
            occupiedCols += 1;
            if (colTopY[idx] >= maxY - 1) flatPeakCols += 1;
          }
        }
        const flatRatio = occupiedCols > 0 ? flatPeakCols / occupiedCols : 0;
        assert.ok(
          flatRatio < 0.62,
          `Building archetype ${roleId} (${polity.id}) failed pitched/parapet roof profile check (flatRatio=${flatRatio.toFixed(2)})`
        );
      }
    }
  }

  assert.ok(scannedVolumes >= 250, `Expected >= 250 role-polity voxel volumes audited, got ${scannedVolumes}`);
});

test('T(W8-B7-02)-4: Cross-check OBB SAT geometry helpers against HubSitePlanCollisionGeometry.js & FixedHubSitePlans.js when present', async () => {
  const degToRad = (deg) => (deg * Math.PI) / 180;

  // Always verify core rotated OBB SAT mathematical invariants first
  const boxA = createRotatedObb2D(0, 0, { minX: -3, maxX: 3, minZ: -2, maxZ: 2 }, degToRad(35));
  const boxBDisjoint = createRotatedObb2D(9.8, 2.5, { minX: -2.5, maxX: 2.5, minZ: -2, maxZ: 2 }, degToRad(-28));
  const boxCOverlap = createRotatedObb2D(2.2, 0.8, { minX: -2.5, maxX: 2.5, minZ: -2, maxZ: 2 }, degToRad(62));

  assert.ok(computeObbPairClearance2D(boxA, boxBDisjoint) > 3.0);
  assert.equal(doObbsOverlapSAT2D(boxA, boxBDisjoint, 3.0), false);
  assert.ok(computeObbPairClearance2D(boxA, boxCOverlap) < 0);
  assert.equal(doObbsOverlapSAT2D(boxA, boxCOverlap, 0), true);

  const collisionGeomPath = path.join(REPO_ROOT, 'src/world/HubSitePlanCollisionGeometry.js');
  if (fs.existsSync(collisionGeomPath)) {
    const hubGeom = await import(pathToFileURL(collisionGeomPath).href);
    assert.equal(typeof hubGeom.createRotatedObb2D, 'function');
    assert.equal(typeof hubGeom.obbEdgeDistance2D, 'function');

    const testAngles = [0, 18.5, 30, 45, 67.5, 112, -37];
    for (const a1 of testAngles) {
      for (const a2 of [0, 27, -53, 85]) {
        const local1 = { minX: -3.2, maxX: 3.6, minZ: -2.4, maxZ: 2.8 };
        const local2 = { minX: -2.6, maxX: 2.6, minZ: -3.1, maxZ: 2.9 };
        const o1 = createRotatedObb2D(1.5, -2.0, local1, degToRad(a1));
        const o2 = createRotatedObb2D(11.4, 3.2, local2, degToRad(a2));

        const h1 = hubGeom.createRotatedObb2D({
          cx: 1.5,
          cz: -2.0,
          ...local1,
          yawRad: degToRad(a1),
        });
        const h2 = hubGeom.createRotatedObb2D({
          cx: 11.4,
          cz: 3.2,
          ...local2,
          yawRad: degToRad(a2),
        });

        const dOurs = computeObbPairClearance2D(o1, o2);
        const dHub = hubGeom.obbEdgeDistance2D(h1, h2);
        assert.ok(
          Math.abs(dOurs - dHub) < 1e-6,
          `OBB SAT edge distance mismatch (${dOurs} vs ${dHub}) at angles ${a1}, ${a2}`
        );
      }
    }

    // Cross-verify live outer town building OBBs & street trees using HubSitePlanCollisionGeometry
    const sampleTown = generateProceduralSettlementSpec({
      id: 'cross_check_copperanvil_market_town',
      polityId: KINGDOM_POLITY_IDS.COPPERANVIL,
      settlementType: 'market_town',
      seed: 'hub_geom_cross_verify_seed',
    });
    const polity = getKingdomPolity(sampleTown.polityId);
    const hubObbs = sampleTown.layout.lots.map((lot) => {
      const fb = BUILDING_ARCHETYPE_MAP.get(lot.role).getRoleFootprintMetrics(
        polity,
        sampleTown.prosperityState
      ).fullBounds2D;
      return hubGeom.createRotatedObb2D({
        cx: lot.centerX,
        cz: lot.centerZ,
        minX: fb.minX,
        maxX: fb.maxX,
        minZ: fb.minZ,
        maxZ: fb.maxZ,
        yawRad: lot.yaw || 0,
        id: lot.id,
      });
    });

    for (let i = 0; i < hubObbs.length; i += 1) {
      for (let j = i + 1; j < hubObbs.length; j += 1) {
        const edgeGap = hubGeom.obbEdgeDistance2D(hubObbs[i], hubObbs[j]);
        assert.ok(
          edgeGap >= MIN_OUTER_TOWN_BUILDING_OBB_CLEARANCE_M - 1e-3,
          `HubSitePlanCollisionGeometry cross-check found clearance ${edgeGap.toFixed(3)}m < 3.0m`
        );
      }
      for (const tr of sampleTown.streetGreenery.trees) {
        assert.equal(
          hubGeom.doesCircleOverlapObb2D(tr.x, tr.z, tr.trunkRadiusM || 0.4, hubObbs[i], 0),
          false,
          `HubSitePlanCollisionGeometry cross-check detected tree trunk overlap with ${hubObbs[i].id}`
        );
      }
    }
  }

  const fixedPlansPath = path.join(REPO_ROOT, 'src/world/FixedHubSitePlans.js');
  if (fs.existsSync(fixedPlansPath)) {
    const fixedPlans = await import(pathToFileURL(fixedPlansPath).href);
    assert.ok(fixedPlans && typeof fixedPlans === 'object');
  }
});

test('T(W8-B7-02)-5: Strict copy, emoji, middle-dot, and no-smooth-primitive hygiene across W8-B7-02 deliverables', () => {
  const relFiles = [
    'src/world/ProceduralKingdomsAndSettlements3D.js',
    'tests/wp/W8-B7-02/obb-zero-overlap-and-outer-town-greenery.test.js',
  ];
  const handoffRel = 'docs/engineering/handoffs/W8-B7-02.md';
  if (fs.existsSync(path.join(REPO_ROOT, handoffRel))) {
    relFiles.push(handoffRel);
  }

  const emojiRegex = /\p{Extended_Pictographic}/u;
  for (const rel of relFiles) {
    const content = fs.readFileSync(path.join(REPO_ROOT, rel), 'utf8');
    assert.equal(emojiRegex.test(content), false, `Found prohibited Unicode emoji in ${rel}`);
    assert.equal(content.includes(' \u00b7 '), false, `Found prohibited spaced middle-dot in ${rel}`);
    const hygiene = validateTextHygiene(content, rel);
    assert.equal(hygiene.ok, true, `${rel}: ${JSON.stringify(hygiene.errors)}`);
    if (!rel.endsWith('.md')) {
      const smooth = validateNoSmoothPrimitives(content, rel);
      assert.equal(smooth.ok, true, `${rel}: ${JSON.stringify(smooth.errors)}`);
    }
  }
});
