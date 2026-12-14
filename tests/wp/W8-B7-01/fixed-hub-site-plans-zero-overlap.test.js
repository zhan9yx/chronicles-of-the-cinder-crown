/**
 * @file tests/wp/W8-B7-01/fixed-hub-site-plans-zero-overlap.test.js
 * Comprehensive mathematical verification of W8-B7-01:
 * Handcrafted Masterplans for All 5 L0 Fixed Core Hubs ("四城一港").
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { createPackRegistry } from '../../../src/content/packs/PackRegistry.js';
import { createPackLoader } from '../../../src/content/packs/PackLoader.js';
import * as HubTopologyModule from '../../../src/world/HubTopology.js';
import {
  FIXED_HUB_IDS,
  FIXED_HUB_SITE_PLANS,
  isFixedHubWithHandcraftedPlan,
  getFixedHubSitePlan,
  listFixedHubSitePlans,
  resolveWorldFixedHubSitePlan,
} from '../../../src/world/FixedHubSitePlans.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');

/* ============================================================================
 * Exact 2D Rotated OBB & Segment Geometry Helpers (Right-Handed +Y Up, +Z Fwd)
 * ========================================================================== */

function computeRotatedObbCorners2D(x, z, yaw, scale, bounds) {
  const s = Number(scale) || 1;
  const minX = bounds.min.x * s;
  const maxX = bounds.max.x * s;
  const minZ = bounds.min.z * s;
  const maxZ = bounds.max.z * s;
  const cos = Math.cos(yaw);
  const sin = Math.sin(yaw);
  const localCorners = [
    [minX, minZ],
    [maxX, minZ],
    [maxX, maxZ],
    [minX, maxZ],
  ];
  return localCorners.map(([lx, lz]) => ({
    x: x + lx * cos + lz * sin,
    z: z - lx * sin + lz * cos,
  }));
}

function projectPolygonOnAxis(corners, ax, az) {
  let min = Infinity;
  let max = -Infinity;
  for (let i = 0; i < corners.length; i++) {
    const proj = corners[i].x * ax + corners[i].z * az;
    if (proj < min) min = proj;
    if (proj > max) max = proj;
  }
  return [min, max];
}

function computeObbPenetrationSAT(cornersA, cornersB) {
  const polys = [cornersA, cornersB];
  let minOverlap = Infinity;
  for (let pIdx = 0; pIdx < polys.length; pIdx++) {
    const poly = polys[pIdx];
    for (let i = 0; i < 2; i++) {
      const p0 = poly[i];
      const p1 = poly[i + 1];
      const ex = p1.x - p0.x;
      const ez = p1.z - p0.z;
      const len = Math.hypot(ex, ez);
      if (len <= 1e-9) continue;
      const nx = -ez / len;
      const nz = ex / len;
      const [minA, maxA] = projectPolygonOnAxis(cornersA, nx, nz);
      const [minB, maxB] = projectPolygonOnAxis(cornersB, nx, nz);
      const overlap = Math.min(maxA, maxB) - Math.max(minA, minB);
      if (overlap <= 0) return 0;
      if (overlap < minOverlap) minOverlap = overlap;
    }
  }
  return minOverlap;
}

function distPointToSegment2D(px, pz, ax, az, bx, bz) {
  const vx = bx - ax;
  const vz = bz - az;
  const lenSq = vx * vx + vz * vz;
  if (lenSq <= 1e-12) return Math.hypot(px - ax, pz - az);
  let t = ((px - ax) * vx + (pz - az) * vz) / lenSq;
  if (t < 0) t = 0;
  else if (t > 1) t = 1;
  return Math.hypot(px - (ax + vx * t), pz - (az + vz * t));
}

function isPointInsideConvexQuad2D(px, pz, corners) {
  let sign = 0;
  for (let i = 0; i < 4; i++) {
    const a = corners[i];
    const b = corners[(i + 1) % 4];
    const cross = (b.x - a.x) * (pz - a.z) - (b.z - a.z) * (px - a.x);
    if (Math.abs(cross) <= 1e-9) continue;
    const s = cross > 0 ? 1 : -1;
    if (sign === 0) sign = s;
    else if (sign !== s) return false;
  }
  return true;
}

function distPointToObb2D(px, pz, corners) {
  if (isPointInsideConvexQuad2D(px, pz, corners)) return 0;
  let minD = Infinity;
  for (let i = 0; i < 4; i++) {
    const a = corners[i];
    const b = corners[(i + 1) % 4];
    const d = distPointToSegment2D(px, pz, a.x, a.z, b.x, b.z);
    if (d < minD) minD = d;
  }
  return minD;
}

function computeObbPairSignedClearance2D(cornersA, cornersB) {
  const pen = computeObbPenetrationSAT(cornersA, cornersB);
  if (pen > 0) return -pen;
  let minD = Infinity;
  for (let i = 0; i < 4; i++) {
    const d = distPointToObb2D(cornersA[i].x, cornersA[i].z, cornersB);
    if (d < minD) minD = d;
  }
  for (let i = 0; i < 4; i++) {
    const d = distPointToObb2D(cornersB[i].x, cornersB[i].z, cornersA);
    if (d < minD) minD = d;
  }
  return minD;
}

function computeAvenueCarriagewayCorners2D(ave) {
  const dx = ave.bx - ave.ax;
  const dz = ave.bz - ave.az;
  const len = Math.hypot(dx, dz);
  assert.ok(len > 1, `Avenue ${ave.id} must have non-zero length`);
  const ux = dx / len;
  const uz = dz / len;
  const nx = -uz;
  const nz = ux;
  const hw = ave.widthM * 0.5;
  return [
    { x: ave.ax - nx * hw, z: ave.az - nz * hw },
    { x: ave.bx - nx * hw, z: ave.bz - nz * hw },
    { x: ave.bx + nx * hw, z: ave.bz + nz * hw },
    { x: ave.ax + nx * hw, z: ave.az + nz * hw },
  ];
}

// Shared pack cache across subtests so packs only load once
const sharedRegistry = createPackRegistry();
const sharedLoader = createPackLoader({ registry: sharedRegistry });
const loadedPackEntries = new Map();

async function ensurePackEntriesMap(packId) {
  assert.ok(sharedRegistry.has(packId), `Pack "${packId}" must be registered in PackRegistry`);
  if (!loadedPackEntries.has(packId)) {
    const mod = await sharedLoader.loadPack(packId);
    const byId = new Map();
    for (const entry of mod.entries || []) {
      byId.set(entry.assetId || entry.id, entry);
    }
    loadedPackEntries.set(packId, byId);
  }
  return loadedPackEntries.get(packId);
}

test('W8-B7-01.1: HubTopology preserves 100% of existing exports and adds getFixedHubExclusionRadiusM + isPointInsideFixedL0Hub', () => {
  const requiredExports = [
    'GRAND_HUB_TOPOLOGY_VERSION',
    'LEGACY_HUB_ANCHOR_ALIASES',
    'OFFICIAL_STANDARD_WORLD_PRESETS',
    'HUB_TOPOLOGY_LAYERS',
    'CANONICAL_L0_HUB_IDS',
    'NORMALIZED_GRAND_HUB_ANCHORS',
    'NORMALIZED_GRAND_HUB_ANCHOR_LIST',
    'deriveWorldDeepwellId',
    'normalizeGrandHubToContractAnchor',
    'getHubAnchor',
    'listHubAnchors',
    'isFixedCoreHubId',
    'localToWorld',
    'worldToLocal',
    'localYawToWorld',
    'worldYawToLocal',
    'transformLocalPolygonToWorld',
    'transformLocalAabbToWorld',
    'distancePointToSegment2D',
    'isPointInPolygon2D',
    'distancePointToPolygon2D',
    'doesCircleOverlapPolygon2D',
    'testHubProtectedZoneExclusion',
    'createPlacedHubInstance',
    'HubTopologyRegistry',
    'getFixedHubExclusionRadiusM',
    'isPointInsideFixedL0Hub',
  ];
  for (const expName of requiredExports) {
    assert.ok(
      Object.prototype.hasOwnProperty.call(HubTopologyModule, expName),
      `HubTopology.js must export ${expName}`
    );
  }

  const { getFixedHubExclusionRadiusM, isPointInsideFixedL0Hub, HubTopologyRegistry } =
    HubTopologyModule;

  assert.equal(getFixedHubExclusionRadiusM('hub_grand_freeport'), 142);
  assert.equal(getFixedHubExclusionRadiusM('enclave_caravan_greysail_cove_port'), 142);
  assert.equal(getFixedHubExclusionRadiusM('capital_morningstar_dawncrest'), 104);
  assert.equal(getFixedHubExclusionRadiusM('capital_emeraldbough_whitebirch'), 104);
  assert.equal(getFixedHubExclusionRadiusM('capital_copperanvil_ironvein'), 104);
  assert.equal(getFixedHubExclusionRadiusM('capital_ironthorn_frostgate'), 104);
  assert.equal(getFixedHubExclusionRadiusM('town_seagull_estuary_harbor'), 0);
  assert.equal(getFixedHubExclusionRadiusM('village_riverbend_mill'), 0);
  assert.equal(getFixedHubExclusionRadiusM(null), 0);

  const placements = [
    { id: 'enclave_caravan_greysail_cove_port', x: 50, z: 620 },
    { id: 'capital_morningstar_dawncrest', x: 250, z: 425 },
    { id: 'capital_emeraldbough_whitebirch', x: 935, z: 35 },
    { id: 'capital_copperanvil_ironvein', x: -685, z: 95 },
    { id: 'capital_ironthorn_frostgate', x: -85, z: -730 },
    { id: 'town_seagull_estuary_harbor', x: 0, z: 0 }, // Non-L0 town must be ignored
  ];

  // Starter spawn (0,0) near non-L0 town must NOT be flagged as L0 hub
  const atOrigin = isPointInsideFixedL0Hub(0, 0, placements);
  assert.equal(atOrigin.inside, false);
  assert.equal(atOrigin.hubId, null);

  // Inside Freeport radius 142m
  const inFreeport = isPointInsideFixedL0Hub(50 + 138, 620, placements);
  assert.equal(inFreeport.inside, true);
  assert.equal(inFreeport.hubId, 'hub_grand_freeport');
  assert.equal(inFreeport.exclusionRadiusM, 142);

  // Outside Freeport radius 142m, inside with extraMarginM = 12m
  const borderFreeport = isPointInsideFixedL0Hub(50 + 149, 620, placements, 0);
  assert.equal(borderFreeport.inside, false);
  const borderFreeportWithMargin = isPointInsideFixedL0Hub(50 + 149, 620, placements, 12);
  assert.equal(borderFreeportWithMargin.inside, true);
  assert.equal(borderFreeportWithMargin.hubId, 'hub_grand_freeport');
  assert.equal(borderFreeportWithMargin.exclusionRadiusM, 154);

  // Works with HubTopologyRegistry and polygon protectedZones
  const topo = new HubTopologyRegistry({
    seed: 'CINDER-STD-01-GREYBAYS-4917',
    placements: [
      { hubId: 'capital_copperanvil_ironvein', worldOrigin: { x: -685, y: 22, z: 95 }, worldYawRad: 0 },
    ],
  });
  const inIronvein = isPointInsideFixedL0Hub(-685 + 70, 95 - 60, topo);
  assert.equal(inIronvein.inside, true);
  assert.equal(inIronvein.hubId, 'capital_copperanvil_ironvein');
});

test('W8-B7-01.2: 100% of (packId, assetId) across all 5 L0 hubs resolve in PackRegistry with verified real bounds', async () => {
  assert.equal(FIXED_HUB_IDS.length, 5);
  assert.equal(listFixedHubSitePlans().length, 5);

  for (const hubId of FIXED_HUB_IDS) {
    assert.equal(isFixedHubWithHandcraftedPlan(hubId), true);
    const plan = getFixedHubSitePlan(hubId);
    assert.ok(plan, `Missing site plan for ${hubId}`);

    const checkAsset = async (packId, assetId, contextLabel, storedBounds = null) => {
      const packMap = await ensurePackEntriesMap(packId);
      const entry = packMap.get(assetId);
      assert.ok(
        entry,
        `[${hubId}] ${contextLabel} references missing asset "${assetId}" in pack "${packId}"`
      );
      assert.ok(entry.bounds && entry.bounds.min && entry.bounds.max, `Missing bounds on ${assetId}`);
      if (storedBounds) {
        assert.ok(Math.abs(storedBounds.min.x - entry.bounds.min.x) <= 0.01);
        assert.ok(Math.abs(storedBounds.max.x - entry.bounds.max.x) <= 0.01);
        assert.ok(Math.abs(storedBounds.min.z - entry.bounds.min.z) <= 0.01);
        assert.ok(Math.abs(storedBounds.max.z - entry.bounds.max.z) <= 0.01);
      }
      return entry;
    };

    await checkAsset(
      plan.centerpiece.packId,
      plan.centerpiece.assetId,
      `centerpiece(${plan.centerpiece.placementId})`,
      plan.centerpiece.localBounds
    );

    for (const b of plan.buildings) {
      await checkAsset(b.packId, b.assetId, `building(${b.placementId})`, b.localBounds);
    }
    for (const t of plan.streetTrees) {
      await checkAsset(t.packId, t.assetId, `streetTree(${t.placementId})`, t.localBounds);
    }
    for (const f of plan.streetFurniture) {
      await checkAsset(f.packId, f.assetId, `streetFurniture(${f.placementId})`, f.localBounds);
    }
    for (const n of plan.npcs) {
      await checkAsset(n.packId, n.assetId, `npc(${n.npcId})`);
    }
    for (const s of plan.onlinePresencePreviewSlots) {
      await checkAsset('pack_c2_races_classes_builds', s.raceAssetId, `onlineSlot.race(${s.slotId})`);
      if (s.mountAssetId) {
        await checkAsset(
          'pack_c6_wow_mounts_caravans_companions',
          s.mountAssetId,
          `onlineSlot.mount(${s.slotId})`
        );
      }
    }
  }
});

test('W8-B7-01.3: Zero building OBB overlaps, >= 3.0m (and >= 3.2m) pairwise clearance, zero avenue encroachment & zero tree trunk overlap', async () => {
  for (const hubId of FIXED_HUB_IDS) {
    // Test under a non-trivial rotated + translated world origin to verify rigid Euclidean invariance
    const worldPlan = resolveWorldFixedHubSitePlan(hubId, {
      x: 320.5,
      y: 14.25,
      z: -480.75,
      yawRad: 0.48,
    });
    assert.ok(worldPlan);
    assert.equal(
      worldPlan.suppressionRadiusM,
      hubId === 'hub_grand_freeport' ? 142 : 104,
      `Unexpected suppressionRadiusM for ${hubId}`
    );

    // Build exact rotated 2D OBBs from live PackLoader entry.bounds
    const majorStructures = [worldPlan.centerpiece, ...worldPlan.buildings];
    const obbs = [];
    for (const item of majorStructures) {
      const packMap = await ensurePackEntriesMap(item.packId);
      const liveBounds = packMap.get(item.assetId).bounds;
      const corners = computeRotatedObbCorners2D(item.x, item.z, item.yaw, item.scale, liveBounds);
      obbs.push({
        id: item.placementId,
        assetId: item.assetId,
        x: item.x,
        z: item.z,
        yaw: item.yaw,
        corners,
      });
    }

    // 1. Pairwise building-to-building and building-to-centerpiece OBB clearance >= 3.2m (> 3.0m)
    let minPairwiseClearanceM = Infinity;
    let closestPairLabel = '';
    for (let i = 0; i < obbs.length; i++) {
      for (let j = i + 1; j < obbs.length; j++) {
        const clearance = computeObbPairSignedClearance2D(obbs[i].corners, obbs[j].corners);
        if (clearance < minPairwiseClearanceM) {
          minPairwiseClearanceM = clearance;
          closestPairLabel = `${obbs[i].id} <-> ${obbs[j].id}`;
        }
        assert.ok(
          clearance >= 3.2,
          `[${hubId}] OBB clearance violation between ${obbs[i].id} (${obbs[i].assetId}) and ${obbs[j].id} (${obbs[j].assetId}): ${clearance.toFixed(3)}m < 3.2m`
        );
      }
    }
    assert.ok(
      minPairwiseClearanceM >= 3.0,
      `[${hubId}] Minimum pairwise OBB clearance ${minPairwiseClearanceM.toFixed(2)}m (${closestPairLabel}) must be >= 3.0m`
    );

    // 2. Zero building OBB encroaching into any avenues[] carriageway (widthM >= 7.5m)
    assert.ok(worldPlan.avenues.length >= 4, `[${hubId}] Must define major curbed avenues`);
    for (const ave of worldPlan.avenues) {
      assert.ok(
        ave.widthM >= 7.5,
        `[${hubId}] Avenue ${ave.id} widthM=${ave.widthM} must be >= 7.5m`
      );
      assert.ok(ave.curbWidthM >= 0.35 && ave.curbHeightM >= 0.1);
      const aveCorners = computeAvenueCarriagewayCorners2D(ave);
      for (const bObb of obbs) {
        const aveClearance = computeObbPairSignedClearance2D(bObb.corners, aveCorners);
        assert.ok(
          aveClearance > 0.25,
          `[${hubId}] Structure ${bObb.id} encroaches into avenue ${ave.id} carriageway (clearance=${aveClearance.toFixed(3)}m)`
        );
      }
    }

    // 3. Zero streetTree trunk (radius 0.85m) overlapping any building OBB or avenue carriageway center
    for (const tree of worldPlan.streetTrees) {
      assert.equal(tree.hasStonePlanter, true);
      assert.equal(tree.planterWidthM, 1.9);
      for (const bObb of obbs) {
        const distToBuilding = distPointToObb2D(tree.x, tree.z, bObb.corners);
        assert.ok(
          distToBuilding > 0.85,
          `[${hubId}] Tree ${tree.placementId} trunk (0.85m) overlaps building ${bObb.id} (dist=${distToBuilding.toFixed(3)}m)`
        );
      }
      for (const ave of worldPlan.avenues) {
        const distToCenterline = distPointToSegment2D(tree.x, tree.z, ave.ax, ave.az, ave.bx, ave.bz);
        assert.ok(
          distToCenterline > ave.widthM * 0.5 + 0.85,
          `[${hubId}] Tree ${tree.placementId} encroaches into avenue ${ave.id} carriageway`
        );
      }
    }

    // 4. SpawnPoint sits on open walkable plaza ring 7m-11m from plaza center and clear of centerpiece
    const sp = worldPlan.plazaSpec.spawnPoint;
    const distFromPlazaCenter = Math.hypot(
      sp.x - worldPlan.plazaSpec.x,
      sp.z - worldPlan.plazaSpec.z
    );
    assert.ok(
      distFromPlazaCenter >= 7.0 && distFromPlazaCenter <= 11.0,
      `[${hubId}] spawnPoint distance ${distFromPlazaCenter.toFixed(2)}m must be in [7.0, 11.0]`
    );
    const cpObb = obbs[0];
    assert.ok(
      distPointToObb2D(sp.x, sp.z, cpObb.corners) >= 2.0,
      `[${hubId}] spawnPoint must have >= 2.0m walkable clearance from centerpiece OBB`
    );
  }
});

test('W8-B7-01.4: Zero adjacent duplicate assetIds, 24/24 Freeport C9 landmarks, 24/24 Capital C9 landmarks & per-hub quotas', async () => {
  const freeportPack = await ensurePackEntriesMap('pack_c9_grand_freeport_landmarks');
  const capitalPack = await ensurePackEntriesMap('pack_c9_grand_capital_core_plazas');
  assert.equal(freeportPack.size, 24);
  assert.equal(capitalPack.size, 24);

  const usedFreeportC9 = new Set();
  const usedCapitalC9 = new Set();

  for (const hubId of FIXED_HUB_IDS) {
    const plan = FIXED_HUB_SITE_PLANS[hubId];
    const allMajor = [plan.centerpiece, ...plan.buildings];

    // Nearest-neighbor anti-clone assertion: 0 adjacent nearest-neighbor buildings sharing assetId
    for (let i = 0; i < plan.buildings.length; i++) {
      const bi = plan.buildings[i];
      let nearestIdx = -1;
      let nearestDist = Infinity;
      for (let j = 0; j < plan.buildings.length; j++) {
        if (i === j) continue;
        const bj = plan.buildings[j];
        const d = Math.hypot(bi.x - bj.x, bi.z - bj.z);
        if (d < nearestDist) {
          nearestDist = d;
          nearestIdx = j;
        }
      }
      assert.ok(nearestIdx >= 0);
      assert.notEqual(
        bi.assetId,
        plan.buildings[nearestIdx].assetId,
        `[${hubId}] Adjacent nearest-neighbor buildings ${bi.placementId} and ${plan.buildings[nearestIdx].placementId} share duplicate assetId "${bi.assetId}"`
      );
    }

    for (const s of allMajor) {
      if (s.packId === 'pack_c9_grand_freeport_landmarks') usedFreeportC9.add(s.assetId);
      if (s.packId === 'pack_c9_grand_capital_core_plazas') usedCapitalC9.add(s.assetId);
    }

    // Verify streetscape quotas
    const kindCounts = {
      flower_box: 0,
      lamppost: 0,
      bench: 0,
      market_stall: 0,
      social_exhibit: 0,
      bridge_quay: 0,
      harbor_vessel: 0,
    };
    const allowedKinds = new Set(Object.keys(kindCounts));
    for (const f of plan.streetFurniture) {
      assert.ok(allowedKinds.has(f.kind), `[${hubId}] Invalid streetFurniture kind: ${f.kind}`);
      kindCounts[f.kind] += 1;
    }

    assert.ok(plan.streetTrees.length >= 22, `[${hubId}] trees=${plan.streetTrees.length} < 22`);
    assert.ok(kindCounts.lamppost >= 16, `[${hubId}] lampposts=${kindCounts.lamppost} < 16`);
    assert.ok(kindCounts.flower_box >= 14, `[${hubId}] flower_box=${kindCounts.flower_box} < 14`);
    assert.ok(kindCounts.bench >= 10, `[${hubId}] bench=${kindCounts.bench} < 10`);
    assert.ok(
      kindCounts.market_stall + kindCounts.social_exhibit >= 10,
      `[${hubId}] stalls+exhibits=${kindCounts.market_stall + kindCounts.social_exhibit} < 10`
    );
    assert.ok(plan.npcs.length >= 6, `[${hubId}] npcs=${plan.npcs.length} < 6`);
    assert.ok(plan.onlinePresencePreviewSlots.length >= 4);
  }

  // Verify 24/24 Freeport C9 landmarks & 24/24 Capital C9 landmarks
  assert.equal(usedFreeportC9.size, 24, 'hub_grand_freeport must place all 24/24 C9 landmarks');
  assert.equal(usedCapitalC9.size, 24, 'The 4 Royal Capitals must place all 24/24 C9 landmarks');

  // Hub-specific architectural & visual mandates
  const fp = FIXED_HUB_SITE_PLANS.hub_grand_freeport;
  assert.equal(fp.terraces.length, 3);
  assert.equal(fp.centerpiece.assetId, 'c9_fpt_realms_compass_fountain');
  assert.ok(fp.streetTrees.length >= 32);
  assert.ok(fp.streetFurniture.filter((f) => f.kind === 'flower_box').length >= 22);
  assert.ok(fp.streetFurniture.filter((f) => f.kind === 'lamppost').length >= 26);
  assert.ok(fp.streetFurniture.filter((f) => f.kind === 'bench').length >= 14);
  assert.ok(
    fp.streetFurniture.filter((f) => f.kind === 'market_stall' || f.kind === 'social_exhibit')
      .length >= 14
  );
  assert.equal(fp.onlinePresencePreviewSlots.length, 5);

  const wb = FIXED_HUB_SITE_PLANS.capital_emeraldbough_whitebirch;
  assert.equal(wb.centerpiece.assetId, 'c9_cap_wb_silvermirror_moon_pavilion');
  assert.ok(wb.streetTrees.length >= 30);
  assert.ok(wb.streetFurniture.filter((f) => f.kind === 'flower_box').length >= 20);
  assert.ok(wb.streetFurniture.filter((f) => f.kind === 'lamppost').length >= 18);

  const iv = FIXED_HUB_SITE_PLANS.capital_copperanvil_ironvein;
  assert.equal(iv.centerpiece.assetId, 'c9_cap_iv_brass_gear_clocktower');
  assert.ok(iv.streetTrees.length >= 24);
  assert.ok(
    iv.accentLights.filter((l) => l.colorHex === 0xffb347 && l.intensity >= 2.5 && l.distanceM >= 26)
      .length >= 4,
    'Ironvein must include >= 4 warm copper-gold accentLights around the clockwork centerpiece'
  );

  const dc = FIXED_HUB_SITE_PLANS.capital_morningstar_dawncrest;
  assert.equal(dc.centerpiece.assetId, 'c9_cap_dc_sundial_obelisk_fountain');
  assert.ok(dc.streetTrees.length >= 28);
  const enterableDawncrestShops = dc.buildings.filter(
    (b) => typeof b.interiorRoomPresetId === 'string' && b.interiorRoomPresetId.length > 0
  );
  assert.ok(
    enterableDawncrestShops.length >= 2,
    'Dawncrest must include >= 2 avenue-fronting shops with interiorRoomPresetId metadata'
  );

  const fg = FIXED_HUB_SITE_PLANS.capital_ironthorn_frostgate;
  assert.equal(fg.centerpiece.assetId, 'c9_cap_fg_beast_hunt_monument');
  assert.ok(fg.streetTrees.length >= 22);
  assert.ok(fg.accentLights.length >= 4);
});

test('W8-B7-01.5: Strict copy hygiene (zero emojis, zero spaced middle-dots) across owned files', () => {
  const ownedRelPaths = [
    'src/world/FixedHubSitePlans.js',
    'src/world/HubTopology.js',
    'tests/wp/W8-B7-01/fixed-hub-site-plans-zero-overlap.test.js',
  ];
  const emojiRegex = /[\p{Extended_Pictographic}\u{1F300}-\u{1FAFF}]/u;

  for (const rel of ownedRelPaths) {
    const content = fs.readFileSync(path.join(REPO_ROOT, rel), 'utf8');
    assert.equal(
      content.includes(' \u00b7 '),
      false,
      `Forbidden spaced middle-dot found in ${rel}`
    );
    assert.equal(emojiRegex.test(content), false, `Forbidden Unicode emoji found in ${rel}`);
  }
});
