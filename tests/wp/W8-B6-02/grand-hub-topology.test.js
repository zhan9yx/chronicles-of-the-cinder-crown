/**
 * @file tests/wp/W8-B6-02/grand-hub-topology.test.js
 * Verification suite for W8-B6-02: Grand Four-Capitals + Neutral Freeport L0 Fixed Core Topology
 * (`src/world/HubTopology.js` & `src/world/MacroWorldGraph.js`).
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { validateHubAnchor, validateTextHygiene } from '../../../src/contracts/validators.js';
import {
  GRAND_HUB_ANCHOR_LIST,
  getOfficialWorldPreset,
  validateGrandHubAnchor,
} from '../../../src/core/GrandHubTopologySpec.js';
import { scanSourceForCopyAndIp } from '../../../scripts/engineering/check-copy-and-ip.mjs';
import {
  CANONICAL_L0_HUB_IDS,
  HUB_TOPOLOGY_LAYERS,
  deriveWorldDeepwellId,
  doesCircleOverlapPolygon2D,
  getHubAnchor,
  isFixedCoreHubId,
  listHubAnchors,
  localToWorld,
  worldToLocal,
} from '../../../src/world/HubTopology.js';
import {
  MacroWorldGraph,
  computePelagicSeaLaneRoute,
  computeStagecoachRouteQuote,
  getSharedMacroWorldGraph,
} from '../../../src/world/MacroWorldGraph.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');

const TEST_SEEDS = Object.freeze([
  'CINDER-1001-CROWN',
  'CINDER-4096-ANVIL',
  'CINDER-8848-VERDANT',
]);

test('W8-B6-02.1: All 5 normalized L0 Fixed Core Hubs pass BOTH validateHubAnchor and validateGrandHubAnchor', () => {
  const anchors = listHubAnchors();
  assert.equal(anchors.length, 5);
  assert.deepEqual(
    anchors.map((a) => a.hubId),
    CANONICAL_L0_HUB_IDS
  );

  for (const anchor of anchors) {
    const contractRes = validateHubAnchor(anchor);
    assert.equal(
      contractRes.ok,
      true,
      `validateHubAnchor failed for ${anchor.hubId}: ${JSON.stringify(contractRes.errors)}`
    );

    const grandRes = validateGrandHubAnchor(anchor);
    assert.equal(
      grandRes.valid,
      true,
      `validateGrandHubAnchor failed for ${anchor.hubId}: ${JSON.stringify(grandRes.errors)}`
    );

    const hygiene = validateTextHygiene(anchor);
    assert.equal(hygiene.ok, true, JSON.stringify(hygiene.errors));
  }

  // Verify 9-district 3-terrace 220m x 180m Grand Freeport & bidirectional legacy alias
  const freeport = getHubAnchor('hub_grand_freeport');
  const legacyFreeport = getHubAnchor('enclave_caravan_greysail_cove_port');
  assert.ok(freeport);
  assert.equal(freeport, legacyFreeport);
  assert.equal(isFixedCoreHubId('hub_grand_freeport'), true);
  assert.equal(isFixedCoreHubId('enclave_caravan_greysail_cove_port'), true);
  assert.equal(freeport.protectedCoreFootprintM.width, 220);
  assert.equal(freeport.protectedCoreFootprintM.depth, 180);
  assert.equal(freeport.elevationTerraces.length, 3);
  assert.equal(freeport.districts.length, 9);
  assert.ok(freeport.serviceSockets.length >= 20);
  assert.equal(freeport.arrivalSockets.length, 5);
  assert.equal(freeport.roadPorts.length, 3);
  assert.equal(freeport.harborPorts.length, 3);
  assert.equal(freeport.exhibitDisplaySockets.length, 7);
});

test('W8-B6-02.2: localToWorld / worldToLocal transforms and polygon exclusion margin geometry are exact', () => {
  const placement = {
    worldOrigin: { x: 124.5, y: 6.25, z: 742.0 },
    worldYawRad: 0.62,
  };
  const samples = [
    { x: 0, y: 0, z: 0 },
    { x: -108, y: 11.5, z: 86 },
    { x: 74, y: 5.5, z: -60 },
  ];
  for (const pt of samples) {
    const worldPt = localToWorld(placement, pt);
    const roundTrip = worldToLocal(placement, worldPt);
    assert.ok(Math.abs(roundTrip.x - pt.x) < 1e-3);
    assert.ok(Math.abs(roundTrip.y - pt.y) < 1e-3);
    assert.ok(Math.abs(roundTrip.z - pt.z) < 1e-3);
  }

  const rect = [
    { x: -110, z: -90 },
    { x: 110, z: -90 },
    { x: 110, z: 90 },
    { x: -110, z: 90 },
  ];
  assert.equal(doesCircleOverlapPolygon2D(0, 0, 1, rect, 18), true);
  assert.equal(doesCircleOverlapPolygon2D(125, 0, 0, rect, 18), true); // 15m outside < 18m margin
  assert.equal(doesCircleOverlapPolygon2D(130, 0, 0, rect, 18), false); // 20m outside > 18m margin
});

test('W8-B6-02.3: Official curated world preset standard_01 and multiple random seeds anchor all 5 L0 hubs with ZERO procedural intrusion', () => {
  const stdPreset = getOfficialWorldPreset('standard_01');
  assert.ok(stdPreset);

  const graphsToVerify = [
    { label: 'standard_01_by_id', graph: new MacroWorldGraph('standard_01'), expectOfficial: true },
    { label: 'standard_01_by_preset', graph: MacroWorldGraph.fromOfficialPreset('standard_01'), expectOfficial: true },
    ...TEST_SEEDS.map((seed) => ({ label: seed, graph: getSharedMacroWorldGraph(seed), expectOfficial: false })),
  ];

  assert.equal(
    graphsToVerify[0].graph.seed,
    stdPreset.worldSeed,
    'standard_01 MacroWorldGraph must use official preset worldSeed'
  );
  assert.equal(graphsToVerify[0].graph.worldMode, 'official_standard');
  assert.equal(graphsToVerify[0].graph.presetId, 'standard_01');

  for (const { label, graph, expectOfficial } of graphsToVerify) {
    assert.equal(graph.worldMode, expectOfficial ? 'official_standard' : 'free_random', label);

    const topo = graph.getHubTopology();
    assert.ok(topo, `Missing hubTopology on ${label}`);
    const hubs = graph.getFixedCoreHubs();
    assert.equal(hubs.length, 5, `Expected 5 L0 fixed core hubs on ${label}`);

    // Bidirectional Freeport & Legacy Greysail Cove lookup
    const fpCanonical = graph.getFixedHubById('hub_grand_freeport');
    const fpLegacy = graph.getFixedHubById('enclave_caravan_greysail_cove_port');
    assert.ok(fpCanonical, `Missing hub_grand_freeport on ${label}`);
    assert.equal(fpCanonical, fpLegacy, `Legacy Greysail alias mismatch on ${label}`);
    assert.ok(graph.getAnchorById('hub_grand_freeport'));
    assert.ok(graph.getAnchorById('enclave_caravan_greysail_cove_port'));
    assert.equal(
      graph.getAnchorById('hub_grand_freeport').x,
      graph.getAnchorById('enclave_caravan_greysail_cove_port').x
    );
    assert.equal(
      graph.getAnchorById('hub_grand_freeport').z,
      graph.getAnchorById('enclave_caravan_greysail_cove_port').z
    );

    // Every hub center classifies as L0_fixed_core
    for (const h of hubs) {
      assert.equal(
        graph.classifyTopologyLayerAt(h.worldOrigin.x, h.worldOrigin.z),
        HUB_TOPOLOGY_LAYERS.L0_FIXED_CORE,
        `${label}: ${h.hubId} origin must classify as L0_fixed_core`
      );
      assert.equal(h.placement.verifiedClearOfProceduralOverlap, true);
      assert.ok(
        h.placement.connectedRoadIds.length >= 1,
        `${label}: ${h.hubId} must connect roadPorts into 4-tier road network`
      );
    }

    // Freeport must also connect harborPorts into coastal/pelagic sea lanes
    assert.ok(
      fpCanonical.placement.connectedSeaLaneIds.length >= 2,
      `${label}: hub_grand_freeport must connect harborPorts into sea lanes`
    );

    // Verify ZERO procedural L1/L2 outer nodes intrude into any of the 5 L0 hubs' protectedZones + exclusionMarginM!
    const proceduralCandidates = [
      ...graph.mediumTowns.map((t) => ({ id: t.id, x: t.x, z: t.z, r: t.radius || 38 })),
      ...graph.smallVillages.map((v) => ({ id: v.id, x: v.x, z: v.z, r: v.radius || 24 })),
      ...graph.hostileFactionDomains.map((d) => ({ id: d.id, x: d.x, z: d.z, r: d.radius || 110 })),
      ...graph.getMacroGrandArenaSites().map((a) => ({ id: a.id, x: a.x, z: a.z, r: a.rimRadiusM || 55 })),
      ...graph.neutralFactionEnclaves
        .filter((e) => e.id !== 'enclave_caravan_greysail_cove_port')
        .map((e) => ({ id: e.id, x: e.x, z: e.z, r: e.coreRadiusM || 24 })),
      ...graph.wildSites.map((w) => ({ id: w.id, x: w.x, z: w.z, r: w.radius || 11 })),
      ...graph.getLabyrinthSurfaceEntrances().map((l) => ({ id: l.id, x: l.x, z: l.z, r: l.rimRadiusM || 18 })),
    ];

    for (const node of proceduralCandidates) {
      const check = topo.testExclusion(node.x, node.z, node.r);
      assert.equal(
        check.blocked,
        false,
        `${label}: Procedural node ${node.id} at (${node.x}, ${node.z}, r=${node.r}) intruded into L0 hub ${check.hubId} (${check.matchedZoneId}, clearance=${check.signedClearanceM}m)`
      );
    }
  }
});

test('W8-B6-02.4: Unified Hundred-Floor Deepwell (deepwellId), Freeport sockets, road network & sea-lane routing work end-to-end', () => {
  const graph = new MacroWorldGraph('standard_01');
  const expectedDeepwellId = deriveWorldDeepwellId(graph.seed);
  assert.equal(graph.getDeepwellId(), expectedDeepwellId);

  const deepwellNet = graph.getDeepwellNetwork();
  assert.equal(deepwellNet.deepwellId, expectedDeepwellId);
  assert.equal(deepwellNet.totalFloors, 100);
  assert.equal(deepwellNet.mainEntranceHubId, 'hub_grand_freeport');
  assert.ok(deepwellNet.mainEntranceSocket);
  assert.equal(deepwellNet.mainEntranceSocket.socketId, 'fp_srv_deepwell_winch');
  assert.equal(deepwellNet.mainEntranceSocket.deepwellId, expectedDeepwellId);
  assert.ok(deepwellNet.returnArrivalSocket);
  assert.equal(deepwellNet.returnArrivalSocket.socketId, 'fp_arr_deepwell_surface');

  // Verify Freeport exposes Grand Adventurers Guild, Auction House, Cross-World Rendezvous & Estate Visit sockets
  assert.ok(deepwellNet.freeportCoreSockets.grandAdventurersGuild.length >= 3);
  assert.ok(deepwellNet.freeportCoreSockets.auctionHouse.length >= 2);
  assert.equal(deepwellNet.freeportCoreSockets.crossWorldRendezvous.length, 5);
  assert.ok(deepwellNet.freeportCoreSockets.estateVisitStation.length >= 3);

  // Every outer surface labyrinth entrance in the same world shares the exact same deepwellId as a side shaft
  const entrances = graph.getLabyrinthSurfaceEntrances();
  assert.equal(entrances.length, 12);
  assert.equal(deepwellNet.sideEntrances.length, 12);
  for (const ent of entrances) {
    assert.equal(ent.deepwellId, expectedDeepwellId);
    assert.equal(ent.deepwellEntryRole, 'outer_side_shaft');
    assert.equal(ent.isSideShaftShortcut, true);
    assert.equal(ent.primaryDeepwellHubId, 'hub_grand_freeport');
  }

  // Different world seed gets a distinct deepwellId
  const otherGraph = getSharedMacroWorldGraph('CINDER-1001-CROWN');
  assert.notEqual(otherGraph.getDeepwellId(), expectedDeepwellId);

  // Pelagic sea-lane & stagecoach route resolution from hub_grand_freeport and legacy alias
  const seaRouteCanonical = graph.computePelagicSeaLaneRoute(
    'hub_grand_freeport',
    'island_01_cliff_lighthouse_islet'
  );
  const seaRouteLegacy = computePelagicSeaLaneRoute(
    'enclave_caravan_greysail_cove_port',
    'island_02_coral_atoll_pearl_lagoon'
  );
  assert.equal(seaRouteCanonical.reachable, true);
  assert.equal(seaRouteLegacy.reachable, true);

  const coachRoute = computeStagecoachRouteQuote(
    'hub_grand_freeport',
    'capital_morningstar_dawncrest'
  );
  assert.equal(coachRoute.reachable, true);
  assert.ok(coachRoute.totalDistanceM > 0);
});

test('W8-B6-02.5: Copy/IP hygiene (0 errors, 0 warnings) and 0 static circular imports', () => {
  for (const relPath of ['src/world/HubTopology.js', 'src/world/MacroWorldGraph.js']) {
    const absPath = path.join(REPO_ROOT, relPath);
    const source = fs.readFileSync(absPath, 'utf8');
    const issues = scanSourceForCopyAndIp(source, relPath);
    assert.equal(
      issues.length,
      0,
      `Expected 0 copy/IP issues in ${relPath}, got: ${JSON.stringify(issues)}`
    );
    const hygiene = validateTextHygiene(source, relPath);
    assert.equal(hygiene.ok, true, JSON.stringify(hygiene.errors));
  }

  // Verify HubTopology.js does NOT import MacroWorldGraph.js (strict DAG, 0 circular imports)
  const hubTopoSrc = fs.readFileSync(path.join(REPO_ROOT, 'src/world/HubTopology.js'), 'utf8');
  assert.equal(/MacroWorldGraph/.test(hubTopoSrc), false, 'HubTopology.js must have 0 imports from MacroWorldGraph.js');
});
