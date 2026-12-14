/**
 * @file tests/wp/WP-03-08/maritime-hull-collision.test.js
 * T(03-08) Automated verification suite for WP-03-08:
 * Multi-point hull draft bathymetry, 2D convex hull sweep-and-slide collision
 * across 144 all-angle trajectories (shoaling beach, reefs, L-shaped cove, harbor pier OBB),
 * unified helm propulsion/steering controls, <= 2cm helmsman deck & wheel socket
 * alignment, and harbor docking matrix solver.
 */

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as THREE from 'three';

import {
  validateNoSmoothPrimitives,
  validateTextHygiene,
} from '../../../src/contracts/validators.js';
import { SEA_LEVEL_Y } from '../../../src/world/MacroWorldGraph.js';
import {
  COLLIDER_LAYER_MARITIME_OBSTACLE,
  DRAFT_SAMPLE_ROLES_9,
  HullCollisionSolver,
  MIN_UNDER_KEEL_CLEARANCE_M,
  SPATIAL_DOMAIN_VESSEL_DECK,
  SURFACE_FLAGS,
  createHarborPierColliderAndDockSocket,
  createHullProfile,
  eulerYXZToQuat,
  multiplyMatrix4,
  obbColliderToWorldPolygon2D,
  satConvexPolygons2D,
  transformHullPolygonWorld,
} from '../../../src/physics/HullCollision.js';
import MaritimeSeafaringDirector3D, {
  CoastalWoodenSkiffArchetype,
  DwarvenSteamPaddleBargeArchetype,
  LateenMerchantCutterArchetype,
  MARITIME_INTERACTION_RANGES_M,
  OFFSHORE_ISLANDS_AND_REEFS,
  SEAFARING_VESSELS_BY_ID,
  SEAFARING_VESSELS_CATALOG,
  SIX_COASTAL_HARBOR_WHARVES,
  TwinMastArmedCaravelArchetype,
  buildSeafaringVessel3D,
  computeSailPolarEfficiency,
  evaluateShipboardSeaShantySynergy,
  harvestPelagicIslandSpecialtyNode,
  repairVesselHullAtHarborSlipway,
} from '../../../src/systems/MaritimeSeafaringAndShips3D.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');

const VESSEL_IDS_4 = [
  'coastal_wooden_skiff',
  'lateen_merchant_cutter',
  'twin_mast_armed_caravel',
  'dwarven_steam_paddle_barge',
];

function assertStrictlyConvexPolygon2D(poly) {
  assert.equal(Array.isArray(poly), true);
  assert.equal(poly.length >= 9, true);
  let sign = 0;
  for (let i = 0; i < poly.length; i += 1) {
    const a = poly[i];
    const b = poly[(i + 1) % poly.length];
    const c = poly[(i + 2) % poly.length];
    const cross = (b.x - a.x) * (c.z - b.z) - (b.z - a.z) * (c.x - b.x);
    assert.equal(Math.abs(cross) > 1e-7, true, `Degenerate collinear vertex at index ${i}`);
    const curSign = cross > 0 ? 1 : -1;
    if (sign === 0) sign = curSign;
    else assert.equal(curSign, sign, `Non-convex turn detected at vertex ${i}`);
  }
}

function assertHullStrictlySafeEverywhere(solver, profile, pose, extraObbs = []) {
  const minReqDepth = profile.draftMeters + MIN_UNDER_KEEL_CLEARANCE_M - 1e-5;

  // 1. Check all >= 9 draft samplePointsLocal
  const draftRes = solver.evaluateDraftSamples(profile, pose, 0);
  for (const s of draftRes.samples) {
    assert.equal(
      s.waterDepth >= minReqDepth,
      true,
      `[${profile.vesselId}] Draft sample "${s.role}" grounded at (${s.worldX.toFixed(2)}, ${s.worldZ.toFixed(2)}): depth=${s.waterDepth.toFixed(4)}m < required=${minReqDepth.toFixed(4)}m`
    );
  }

  // 2. Check EVERY vertex of the 2D hull convex polygon against waterDepth >= draft + 0.25m
  const worldPoly = transformHullPolygonWorld(
    profile.localPolygon,
    pose.x,
    pose.z,
    pose.headingYaw ?? pose.yaw
  );
  for (const v of worldPoly) {
    const { waterDepth } = solver.sampleWaterDepth(v.x, v.z);
    assert.equal(
      waterDepth >= minReqDepth,
      true,
      `[${profile.vesselId}] Hull polygon vertex "${v.role}" crossed grounding contour at (${v.x.toFixed(2)}, ${v.z.toFixed(2)}): depth=${waterDepth.toFixed(4)}m < ${minReqDepth.toFixed(4)}m`
    );
  }

  // 3. Check ZERO penetration into every registered or passed OBB collider
  for (const obb of extraObbs) {
    const obsPoly = obbColliderToWorldPolygon2D(obb);
    const sat = satConvexPolygons2D(worldPoly, obsPoly, 0);
    assert.equal(
      sat.intersecting,
      false,
      `[${profile.vesselId}] Hull polygon penetrated OBB "${obb.id}" by ${sat.penetration.toFixed(4)}m`
    );
  }
}

describe('WP-03-08 | HullProfile contract compliance & multi-point draft enforcement', () => {
  it('constructs Spatial.d.ts-compliant HullProfiles with convex localPolygon, >= 9 draft points, and multi-layer SurfaceSpans', () => {
    for (const vesselId of VESSEL_IDS_4) {
      const spec = SEAFARING_VESSELS_BY_ID[vesselId];
      const profile = createHullProfile(spec);

      assert.equal(profile.vesselId, vesselId);
      assert.equal(profile.lengthMeters, spec.hullLengthM);
      assert.equal(profile.beamMeters, spec.hullBeamM);
      assert.equal(profile.draftMeters, spec.draftDepthM);
      assert.equal(profile.samplePointsLocal.length >= 9, true);

      const rolesPresent = new Set(profile.samplePointsLocal.map((p) => p.role));
      for (const reqRole of DRAFT_SAMPLE_ROLES_9) {
        assert.equal(
          rolesPresent.has(reqRole),
          true,
          `Missing required draft sample role "${reqRole}" on ${vesselId}`
        );
      }

      assertStrictlyConvexPolygon2D(profile.localPolygon);

      // Verify multi-layer SurfaceSpan[] fields match Spatial.d.ts
      assert.equal(profile.deckFloors.length >= 2, true);
      for (const span of profile.deckFloors) {
        assert.equal(typeof span.id, 'number');
        assert.equal(span.domainId, SPATIAL_DOMAIN_VESSEL_DECK);
        assert.equal(Number.isInteger(span.floorId), true);
        assert.equal(typeof span.ownerId, 'number');
        assert.equal(span.bottomY < span.topY, true);
        assert.equal(span.normalY, 1);
        assert.equal((span.flags & SURFACE_FLAGS.WALKABLE) !== 0, true);
        assert.equal((span.flags & SURFACE_FLAGS.MOVING) !== 0, true);
      }
    }
  });

  it('forbids center-only depth checks when ship center is in deep water but bow overhangs a shoal', () => {
    const caravelProfile = createHullProfile(SEAFARING_VESSELS_BY_ID.twin_mast_armed_caravel);
    const solver = new HullCollisionSolver({
      seaLevelY: SEA_LEVEL_Y,
      sampleWaterSurfaceY: () => SEA_LEVEL_Y,
      sampleSeabedY: (_x, z) => (z >= 5.0 ? SEA_LEVEL_Y - 1.2 : SEA_LEVEL_Y - 18.0),
    });

    // Ship center at (0, 0) is in 18m deep water, but bow (+8.8m) overhangs 1.2m shallow shoal (< 2.20m required)
    const centerDeepBowShallowPose = { x: 0, z: 0, yaw: 0 };
    assert.equal(solver.sampleWaterDepth(0, 0).waterDepth, 18.0);

    const draftReport = solver.evaluateDraftSamples(caravelProfile, centerDeepBowShallowPose);
    assert.equal(draftReport.ok, false);
    const bowSample = draftReport.samples.find((s) => s.role === 'bow');
    assert.equal(bowSample.ok, false);

    const contactReport = solver.evaluatePoseContacts(caravelProfile, centerDeepBowShallowPose);
    assert.equal(contactReport.valid, false);
    assert.equal(contactReport.grounded, true);
  });
});

describe('WP-03-08 | 144 All-Angle Full-Speed Trajectories (Beach, Reefs, L-Bay, Pier OBB)', () => {
  it('passes 144 full-speed trajectories with 0 shore crossings, 0 pier OBB penetrations, and smooth tangential sliding', () => {
    let totalTrajectoriesExecuted = 0;

    // -------------------------------------------------------------------------
    // Scenario A (48 trajectories): Gradually shoaling sandy beach coastline
    // Water depth decreases smoothly northward (+Z): depth(z) = 12.0 - 0.15 * z.
    // -------------------------------------------------------------------------
    const beachSolver = new HullCollisionSolver({
      seaLevelY: SEA_LEVEL_Y,
      sampleWaterSurfaceY: () => SEA_LEVEL_Y,
      sampleSeabedY: (_x, z) => SEA_LEVEL_Y - Math.max(-2.0, 12.0 - 0.15 * z),
    });

    const incidentAnglesDeg = [-75, -60, -45, -35, -25, -15, 0, 15, 25, 35, 60, 180];
    for (const vesselId of VESSEL_IDS_4) {
      const spec = SEAFARING_VESSELS_BY_ID[vesselId];
      const profile = createHullProfile(spec);
      const zContour = (12.0 - (profile.draftMeters + MIN_UNDER_KEEL_CLEARANCE_M)) / 0.15;

      for (const deg of incidentAnglesDeg) {
        totalTrajectoriesExecuted += 1;
        const isReverse = deg === 180;
        const headingYaw = isReverse ? Math.PI : (deg * Math.PI) / 180;
        // Position each vessel 5.5m seaward of its exact grounding isobath contour so even 75-deg grazing hits & slides
        const startZ = zContour - (profile.lengthMeters * 0.5 + 5.5);
        let pose = { x: 0, y: SEA_LEVEL_Y, z: startZ, headingYaw };
        assertHullStrictlySafeEverywhere(beachSolver, profile, pose);

        const startX = pose.x;
        const speed = isReverse ? -spec.baseSpeedMps * 0.42 : spec.baseSpeedMps * 1.45;
        let sawContact = false;

        for (let frame = 0; frame < 160; frame += 1) {
          const step = beachSolver.sweepAndSlide(
            profile,
            pose,
            { speedMps: speed, angularVelocity: 0 },
            0.05
          );
          pose = step.pose;
          if (step.collided) sawContact = true;
          assertHullStrictlySafeEverywhere(beachSolver, profile, pose);
        }

        assert.equal(sawContact, true, `Trajectory (${vesselId}, ${deg} deg) should reach shoaling contour`);
        if (!isReverse && Math.abs(deg) >= 25 && Math.abs(deg) <= 75) {
          const lateralSlideM = Math.abs(pose.x - startX);
          assert.equal(
            lateralSlideM > 4.0,
            true,
            `Expected smooth coastal slide for ${vesselId} at ${deg} deg, got ${lateralSlideM.toFixed(2)}m`
          );
        }
      }
    }

    // -------------------------------------------------------------------------
    // Scenario B (36 trajectories): Isolated jagged reef cluster (shoal mounds + rock OBBs)
    // -------------------------------------------------------------------------
    const reefObbs = [
      {
        id: 'reef_fang_obb_center',
        kind: 'obb',
        layerMask: COLLIDER_LAYER_MARITIME_OBSTACLE,
        isTrigger: false,
        ownerId: 'reef_cluster',
        floorId: 0,
        revision: 1,
        bounds: {
          center: { x: 0, y: SEA_LEVEL_Y, z: 0 },
          halfExtents: { x: 4.5, y: 3.0, z: 3.2 },
          orientation: eulerYXZToQuat(0, 0.42, 0),
        },
      },
      {
        id: 'reef_fang_obb_east',
        kind: 'obb',
        layerMask: COLLIDER_LAYER_MARITIME_OBSTACLE,
        isTrigger: false,
        ownerId: 'reef_cluster',
        floorId: 0,
        revision: 1,
        bounds: {
          center: { x: 11.0, y: SEA_LEVEL_Y, z: 3.5 },
          halfExtents: { x: 2.8, y: 3.0, z: 2.4 },
          orientation: eulerYXZToQuat(0, -0.55, 0),
        },
      },
    ];

    const reefSolver = new HullCollisionSolver({
      seaLevelY: SEA_LEVEL_Y,
      colliders: reefObbs,
      sampleWaterSurfaceY: () => SEA_LEVEL_Y,
      sampleSeabedY: (x, z) => {
        const dShoal = Math.hypot(x + 9.0, z + 4.0);
        if (dShoal < 11.0) {
          return SEA_LEVEL_Y - (0.2 + (dShoal / 11.0) * 6.0);
        }
        return SEA_LEVEL_Y - 22.0;
      },
    });

    for (let k = 0; k < 36; k += 1) {
      totalTrajectoriesExecuted += 1;
      const vesselId = VESSEL_IDS_4[k % 4];
      const spec = SEAFARING_VESSELS_BY_ID[vesselId];
      const profile = createHullProfile(spec);

      const angle = (k / 36) * Math.PI * 2;
      const lateralOffset = ((k % 3) - 1) * 4.2;
      const startR = 38.0;
      const perpX = -Math.sin(angle);
      const perpZ = Math.cos(angle);
      const sx = Math.cos(angle) * startR + perpX * lateralOffset;
      const sz = Math.sin(angle) * startR + perpZ * lateralOffset;
      const headingToCenter = Math.atan2(-sx, -sz);

      let pose = { x: sx, y: SEA_LEVEL_Y, z: sz, headingYaw: headingToCenter };
      assertHullStrictlySafeEverywhere(reefSolver, profile, pose, reefObbs);

      for (let frame = 0; frame < 120; frame += 1) {
        const step = reefSolver.sweepAndSlide(
          profile,
          pose,
          { speedMps: spec.baseSpeedMps * 1.4, angularVelocity: 0 },
          0.05
        );
        pose = step.pose;
        assertHullStrictlySafeEverywhere(reefSolver, profile, pose, reefObbs);
      }
    }

    // -------------------------------------------------------------------------
    // Scenario C (24 trajectories): L-shaped concave cove corner (North + East walls)
    // -------------------------------------------------------------------------
    const lBaySolver = new HullCollisionSolver({
      seaLevelY: SEA_LEVEL_Y,
      sampleWaterSurfaceY: () => SEA_LEVEL_Y,
      sampleSeabedY: (x, z) => {
        const depthNorth = 14.0 - 0.25 * Math.max(0, z);
        const depthEast = 14.0 - 0.25 * Math.max(0, x);
        const effDepth = Math.min(depthNorth, depthEast);
        return SEA_LEVEL_Y - effDepth;
      },
    });

    for (let k = 0; k < 24; k += 1) {
      totalTrajectoriesExecuted += 1;
      const vesselId = VESSEL_IDS_4[k % 4];
      const spec = SEAFARING_VESSELS_BY_ID[vesselId];
      const profile = createHullProfile(spec);

      const yaw = (10 + (k * 75) / 23) * (Math.PI / 180);
      let pose = {
        x: -10 + (k % 4) * 4,
        y: SEA_LEVEL_Y,
        z: -10 + Math.floor(k / 4) * 3,
        headingYaw: yaw,
      };

      for (let frame = 0; frame < 160; frame += 1) {
        const step = lBaySolver.sweepAndSlide(
          profile,
          pose,
          { speedMps: spec.baseSpeedMps * 1.45, angularVelocity: k % 2 === 0 ? 0.15 : -0.15 },
          0.05
        );
        pose = step.pose;
        assert.equal(Number.isFinite(pose.x) && Number.isFinite(pose.z), true);
        assertHullStrictlySafeEverywhere(lBaySolver, profile, pose);
      }
    }

    // -------------------------------------------------------------------------
    // Scenario D (36 trajectories): Harbor wooden pier OBB + stone jetty breakwater
    // -------------------------------------------------------------------------
    const harborSpec = SIX_COASTAL_HARBOR_WHARVES[1];
    const pierInfo = createHarborPierColliderAndDockSocket(harborSpec, { seaLevelY: SEA_LEVEL_Y });
    const jettyObb = {
      id: 'harbor_stone_breakwater_obb',
      kind: 'obb',
      layerMask: COLLIDER_LAYER_MARITIME_OBSTACLE,
      isTrigger: false,
      ownerId: harborSpec.id,
      floorId: 0,
      revision: 1,
      bounds: {
        center: { x: harborSpec.x - 16.0, y: SEA_LEVEL_Y, z: harborSpec.z + 10.0 },
        halfExtents: { x: 2.5, y: 3.0, z: 11.0 },
        orientation: eulerYXZToQuat(0, harborSpec.seawardYaw + 0.15, 0),
      },
    };
    const harborObbs = [pierInfo.pierCollider, jettyObb];

    const harborSolver = new HullCollisionSolver({
      seaLevelY: SEA_LEVEL_Y,
      colliders: harborObbs,
      sampleWaterSurfaceY: () => SEA_LEVEL_Y,
      sampleSeabedY: (_x, z) =>
        z < harborSpec.z - 2.0
          ? SEA_LEVEL_Y - Math.max(-1.5, 4.0 + (z - (harborSpec.z - 2.0)) * 0.45)
          : SEA_LEVEL_Y - 16.0,
    });

    const pierCenter = pierInfo.pierCollider.bounds.center;
    for (let k = 0; k < 36; k += 1) {
      totalTrajectoriesExecuted += 1;
      const vesselId = VESSEL_IDS_4[k % 4];
      const spec = SEAFARING_VESSELS_BY_ID[vesselId];
      const profile = createHullProfile(spec);

      const arcAngle = -Math.PI * 0.44 + (k / 35) * Math.PI * 0.88;
      const distOut = 32.0;
      const sx = pierCenter.x + Math.sin(arcAngle) * distOut;
      const sz = pierCenter.z + Math.cos(arcAngle) * distOut;
      const aimYaw = Math.atan2(pierCenter.x - sx, pierCenter.z - sz);

      let pose = { x: sx, y: SEA_LEVEL_Y, z: sz, headingYaw: aimYaw };
      assertHullStrictlySafeEverywhere(harborSolver, profile, pose, harborObbs);

      for (let frame = 0; frame < 130; frame += 1) {
        const rudderOmega = frame >= 60 && frame <= 95 ? (k % 2 === 0 ? 0.75 : -0.75) : 0;
        const step = harborSolver.sweepAndSlide(
          profile,
          pose,
          { speedMps: spec.baseSpeedMps * 1.35, angularVelocity: rudderOmega },
          0.05
        );
        pose = step.pose;
        assertHullStrictlySafeEverywhere(harborSolver, profile, pose, harborObbs);
      }
    }

    assert.equal(totalTrajectoriesExecuted >= 120, true);
    assert.equal(totalTrajectoriesExecuted, 144);
  });
});

describe('WP-03-08 | Unified helm input controls, <= 2cm helmsman socket precision, and harbor docking matrix', () => {
  it('drives throttle, sailTrim, speedMps, and displacement from both canonical and legacy W/S/A/D inputs', () => {
    const director = new MaritimeSeafaringDirector3D({
      headlessMetadataOnly: true,
      disableDefaultIslandBathymetry: true,
    });

    director.placeVesselAtOceanPose({
      vesselId: 'lateen_merchant_cutter',
      x: 0,
      y: SEA_LEVEL_Y,
      z: 950,
      headingYaw: 0,
      throttle: 0.25,
      speedMps: 0,
      isAnchored: false,
    });

    const v = director.activeVessel;
    assert.equal(v.throttle, 0.25);
    assert.equal(v.sailTrim, 0.25);

    // 1. Legacy main.js:21870 KeyW pattern: setHelmControls({ sailTrim: cur + 0.15 })
    director.setHelmControls({ sailTrim: v.sailTrim + 0.15 });
    assert.equal(Math.abs(v.throttle - 0.4) < 1e-9, true);
    assert.equal(Math.abs(v.sailTrim - 0.4) < 1e-9, true);

    // 2. Legacy discrete { w: true } & { forward: 1 }
    director.setHelmControls({ w: true });
    assert.equal(Math.abs(v.throttle - 0.6) < 1e-9, true);
    director.setHelmControls({ forward: 1 });
    assert.equal(Math.abs(v.throttle - 0.8) < 1e-9, true);

    // 3. Canonical { throttle: 1.0, rudder: 0.5 }
    director.setHelmControls({ throttle: 1.0, rudder: 0.5 });
    assert.equal(v.throttle, 1.0);
    assert.equal(v.sailTrim, 1.0);
    assert.equal(v.rudder, 0.5);
    assert.equal(v.rudderInput, 0.5);

    const startX = v.x;
    const startZ = v.z;
    const startYaw = v.headingYaw;
    for (let i = 0; i < 40; i += 1) {
      director.update(0.05);
    }

    const distMoved = Math.hypot(v.x - startX, v.z - startZ);
    assert.equal(v.speedMps > 2.5, true);
    assert.equal(distMoved > 5.0, true);
    assert.equal(v.headingYaw > startYaw, true);
    assert.equal(v.headingRad, v.headingYaw);

    // 4. Brake & anchor canonical controls
    director.setHelmControls({ brake: true });
    assert.equal(v.throttle, 0);
    assert.equal(v.sailTrim, 0);
    assert.equal(v.speedMps, 0);

    director.setHelmControls({ anchor: true });
    assert.equal(v.isAnchored, true);
    director.setHelmControls({ anchor: false, throttle: 0.7 });
    assert.equal(v.isAnchored, false);
    assert.equal(v.throttle, 0.7);
  });

  it('maintains <= 0.02m (2cm) helmsman feet-to-deck and hand-to-wheel alignment across waves and headings with 0 yaw lag', () => {
    const director = new MaritimeSeafaringDirector3D({
      headlessMetadataOnly: false,
      disableDefaultIslandBathymetry: true,
    });

    const testHeadings = [0, 0.73, -1.24, 2.35, -2.88, Math.PI * 0.5];
    const testRudders = [-1.0, -0.45, 0.0, 0.65, 1.0];

    for (const vesselId of VESSEL_IDS_4) {
      for (const yaw of testHeadings) {
        director.placeVesselAtOceanPose({
          vesselId,
          x: 120,
          y: SEA_LEVEL_Y,
          z: 980,
          headingYaw: yaw,
          throttle: 0.85,
          isAnchored: false,
          force3D: true,
        });

        const v = director.activeVessel;
        assert.notEqual(v.meshGroup, null);
        const rig = v.meshGroup.userData.vesselRig;
        assert.notEqual(rig.helmWheel, null);

        for (const rud of testRudders) {
          director.setHelmControls({ rudder: rud, throttle: 0.85 });
          director.waveAmplitudeScale = 1.8;
          for (let f = 0; f < 6; f += 1) {
            director.update(0.032);
          }

          assert.equal(v.headingRad, v.headingYaw);
          assert.equal(v.meshGroup.rotation.y, v.headingYaw);

          const stations = director.getActiveVesselWorldDeckStations();
          assert.equal(stations.headingRad, v.headingYaw);
          assert.equal(stations.headingYaw, v.headingYaw);
          assert.deepEqual(stations.helm, stations.helmsmanPos);
          assert.deepEqual(stations.helmWorldPos, stations.helmsmanPos);

          const hs = stations.helmSocket;

          // 1. Feet-to-poop/bridge-deck error <= 0.02m (2cm) in 3D pitched/rolled world space
          const deckErrM = Math.hypot(
            hs.feetWorldPos.x - hs.deckSurfaceWorldPos.x,
            hs.feetWorldPos.y - hs.deckSurfaceWorldPos.y,
            hs.feetWorldPos.z - hs.deckSurfaceWorldPos.z
          );
          assert.equal(
            deckErrM <= 0.02,
            true,
            `[${vesselId}] Helmsman feet-to-deck error ${deckErrM}m exceeds 0.02m`
          );

          const supportHit = director.queryActiveVesselDeckSupport({
            x: hs.feetWorldPos.x,
            z: hs.feetWorldPos.z,
            feetY: hs.feetWorldPos.y,
            currentFloorId: 1,
          });
          assert.notEqual(supportHit, null);
          assert.equal(supportHit.domainId, SPATIAL_DOMAIN_VESSEL_DECK);
          assert.equal(Math.abs(supportHit.surfaceY - hs.feetWorldPos.y) <= 0.02, true);

          // 2. Left & Right hand grip alignment against actual Three.js 3D helmWheel spoke pins <= 0.02m (2cm)
          v.meshGroup.updateMatrixWorld(true);
          rig.helmWheel.updateMatrixWorld(true);
          const gripR = v.hullProfile.helmSocketLocal.wheelGripRadiusM;

          const actualLeftPin = new THREE.Vector3(-gripR, 0, 0).applyMatrix4(rig.helmWheel.matrixWorld);
          const actualRightPin = new THREE.Vector3(gripR, 0, 0).applyMatrix4(rig.helmWheel.matrixWorld);
          const actualHub = new THREE.Vector3(0, 0, 0).applyMatrix4(rig.helmWheel.matrixWorld);

          const hubErrM = Math.hypot(
            hs.wheelHubWorldPos.x - actualHub.x,
            hs.wheelHubWorldPos.y - actualHub.y,
            hs.wheelHubWorldPos.z - actualHub.z
          );
          const leftHandErrM = Math.hypot(
            hs.handTargetsWorld.leftHand.x - actualLeftPin.x,
            hs.handTargetsWorld.leftHand.y - actualLeftPin.y,
            hs.handTargetsWorld.leftHand.z - actualLeftPin.z
          );
          const rightHandErrM = Math.hypot(
            hs.handTargetsWorld.rightHand.x - actualRightPin.x,
            hs.handTargetsWorld.rightHand.y - actualRightPin.y,
            hs.handTargetsWorld.rightHand.z - actualRightPin.z
          );

          assert.equal(
            hubErrM <= 0.02,
            true,
            `[${vesselId}] Wheel hub world error ${hubErrM}m exceeds 0.02m`
          );
          assert.equal(
            leftHandErrM <= 0.02,
            true,
            `[${vesselId}] Left hand grip error ${leftHandErrM}m exceeds 0.02m`
          );
          assert.equal(
            rightHandErrM <= 0.02,
            true,
            `[${vesselId}] Right hand grip error ${rightHandErrM}m exceeds 0.02m`
          );
        }
      }
    }

    director.dispose();
  });

  it('solves exact harbor docking matrices W_ship = W_pierDock * inv(L_shipDock) across all 6 harbors x 4 vessels with 0 pier penetration', () => {
    const director = new MaritimeSeafaringDirector3D({
      headlessMetadataOnly: true,
      disableDefaultIslandBathymetry: true,
    });

    for (const harbor of SIX_COASTAL_HARBOR_WHARVES) {
      for (const vesselId of VESSEL_IDS_4) {
        const res = director.solveHarborDocking(harbor.id, vesselId);
        assert.equal(res.ok, true, `Docking failed for ${vesselId} at ${harbor.id}: ${res.reason}`);

        const recomposedPierDock = multiplyMatrix4(res.shipWorldMatrix, res.shipDockSocketLocal);
        for (let i = 0; i < 16; i += 1) {
          assert.equal(
            Math.abs(recomposedPierDock[i] - res.pierDockSocketWorld[i]) < 1e-9,
            true,
            `Matrix mismatch at element ${i} for ${vesselId} @ ${harbor.id}`
          );
        }

        const profile = director.getHullProfile(vesselId);
        assertHullStrictlySafeEverywhere(director.hullSolver, profile, res.pose, [res.pierCollider]);

        const hasGangplankSpan = res.deckSpansWorld.some(
          (s) => (s.flags & SURFACE_FLAGS.BRIDGE) !== 0 && (s.flags & SURFACE_FLAGS.WALKABLE) !== 0
        );
        assert.equal(hasGangplankSpan, true);
      }
    }

    const h4 = SIX_COASTAL_HARBOR_WHARVES[3];
    director.placeVesselAtOceanPose({
      vesselId: 'dwarven_steam_paddle_barge',
      x: h4.x + 12,
      y: SEA_LEVEL_Y,
      z: h4.z + 28,
      headingYaw: Math.PI,
      throttle: 0.5,
    });
    const moorRes = director.moorAtHarbor(h4.id);
    assert.equal(moorRes.ok, true);
    const v = director.activeVessel;
    const h4Rec = director.harborById.get(h4.id);
    assertHullStrictlySafeEverywhere(
      director.hullSolver,
      v.hullProfile,
      { x: v.x, z: v.z, yaw: v.headingYaw },
      [h4Rec.pierCollider]
    );
  });
});

describe('WP-03-08 | Export preservation, keepNames, zero-emoji, and zero-smooth-primitive hygiene', () => {
  it('preserves 100% of legacy exports, class names, text hygiene, and stepped voxel geometry gates', () => {
    assert.equal(HullCollisionSolver.name, 'HullCollisionSolver');
    assert.equal(MaritimeSeafaringDirector3D.name, 'MaritimeSeafaringDirector3D');
    assert.equal(CoastalWoodenSkiffArchetype.name, 'CoastalWoodenSkiffArchetype');
    assert.equal(LateenMerchantCutterArchetype.name, 'LateenMerchantCutterArchetype');
    assert.equal(TwinMastArmedCaravelArchetype.name, 'TwinMastArmedCaravelArchetype');
    assert.equal(DwarvenSteamPaddleBargeArchetype.name, 'DwarvenSteamPaddleBargeArchetype');

    assert.equal(SEAFARING_VESSELS_CATALOG.length, 4);
    assert.equal(SIX_COASTAL_HARBOR_WHARVES.length, 6);
    assert.equal(OFFSHORE_ISLANDS_AND_REEFS.length, 8);
    assert.equal(typeof MARITIME_INTERACTION_RANGES_M.DOCKMASTER_TALK_MAX_M, 'number');
    assert.equal(typeof buildSeafaringVessel3D, 'function');
    assert.equal(typeof computeSailPolarEfficiency, 'function');
    assert.equal(typeof evaluateShipboardSeaShantySynergy, 'function');
    assert.equal(typeof harvestPelagicIslandSpecialtyNode, 'function');
    assert.equal(typeof repairVesselHullAtHarborSlipway, 'function');

    const filesToAudit = [
      'src/physics/HullCollision.js',
      'src/systems/MaritimeSeafaringAndShips3D.js',
      'tests/wp/WP-03-08/maritime-hull-collision.test.js',
      'docs/engineering/handoffs/WP-03-08.md',
    ];

    for (const rel of filesToAudit) {
      const abs = path.join(REPO_ROOT, rel);
      if (rel.endsWith('.md') && !fs.existsSync(abs)) continue;
      assert.equal(fs.existsSync(abs), true, `Missing expected file ${rel}`);
      const content = fs.readFileSync(abs, 'utf8');
      assert.deepEqual(validateTextHygiene(content, rel), { ok: true, errors: [] });
      if (rel.endsWith('.js')) {
        assert.deepEqual(validateNoSmoothPrimitives(content, rel), { ok: true, errors: [] });
      }
    }
  });
});
