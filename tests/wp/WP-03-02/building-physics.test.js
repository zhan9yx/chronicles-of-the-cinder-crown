/**
 * @file tests/wp/WP-03-02/building-physics.test.js
 * T(03-02): Automated verification suite for WP-03-02 (Unified Rotated-OBB Building Physics,
 * 4-Piece Doorway Frame Decomposition, Multi-Story Floor/Stair Support, RoomVolume Cutaway
 * Isolation, Dynamic Portal/Furniture Updates, and Kingdom/Roadside Physics Export).
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  CONTRACT_VERSION,
  validateTextHygiene,
  validateNoSmoothPrimitives,
} from '../../../src/contracts/validators.js';

import {
  BuildingPhysicsRegistry,
  BuildingCollisionLayer,
  SpatialDomainId,
  SurfaceFlags,
  STANDARD_CHARACTER_CAPSULE,
  MIN_SINGLE_PORTAL_CLEAR_WIDTH_M,
  MIN_PUBLIC_PORTAL_CLEAR_WIDTH_M,
  MIN_PORTAL_CLEAR_HEIGHT_M,
  DEFAULT_SPATIAL_HASH_CELL_SIZE_M,
  compileBuildingPhysics,
  validateBuildingPhysicsPayload,
  isPortalPassableForCapsule,
  sweepSphereAgainstBuilding,
  testCapsuleOverlap,
  localPointToWorld,
  worldPointToLocal,
} from '../../../src/physics/BuildingPhysics.js';

import * as KingdomsModule from '../../../src/world/ProceduralKingdomsAndSettlements3D.js';
import * as ScenicModule from '../../../src/world/RoadsideAndScenicArchitecture3D.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');

const degToRad = (deg) => (deg * Math.PI) / 180;

test('T(03-02).1 Spatial.d.ts contract alignment, 8m spatial hash, and 4-piece doorway clearance gates', () => {
  assert.equal(CONTRACT_VERSION, 1);
  const registry = new BuildingPhysicsRegistry();
  assert.equal(registry.contractVersion, 1);
  assert.equal(registry.cellSizeM, DEFAULT_SPATIAL_HASH_CELL_SIZE_M);
  assert.equal(registry.cellSizeM, 8.0);

  // Strict portal clearance rejection checks
  assert.throws(
    () =>
      compileBuildingPhysics(
        {
          buildingId: 'invalid_narrow_single_door',
          localMinX: -3,
          localMaxX: 3,
          localMinZ: -3,
          localMaxZ: 3,
          doorClearWidthM: 0.78,
        },
        { strictValidation: true }
      ),
    /clearWidth/
  );

  assert.throws(
    () =>
      compileBuildingPhysics(
        {
          buildingId: 'invalid_narrow_public_door',
          localMinX: -4,
          localMaxX: 4,
          localMinZ: -4,
          localMaxZ: 4,
          isPublicBuilding: true,
          doorClearWidthM: 1.20,
        },
        { strictValidation: true }
      ),
    /clearWidth/
  );

  assert.throws(
    () =>
      compileBuildingPhysics(
        {
          buildingId: 'invalid_low_door',
          localMinX: -3,
          localMaxX: 3,
          localMinZ: -3,
          localMaxZ: 3,
          doorClearHeightM: 1.95,
        },
        { strictValidation: true }
      ),
    /clearHeight/
  );

  // Valid single-door cottage and public double-door guild hall
  const cottage = compileBuildingPhysics({
    buildingId: 'valid_cottage',
    role: 'cottage',
    position: { x: 0, y: 0, z: 0 },
    yawRad: degToRad(30),
    localMinX: -2.6,
    localMaxX: 2.6,
    localMinZ: -2.4,
    localMaxZ: 2.4,
    stories: 1,
    isPublicBuilding: false,
  });
  const guildHall = compileBuildingPhysics({
    buildingId: 'valid_guild_hall',
    role: 'guild_hall',
    position: { x: 40, y: 0, z: 0 },
    yawRad: degToRad(67.5),
    localMinX: -4.2,
    localMaxX: 4.2,
    localMinZ: -3.8,
    localMaxZ: 3.8,
    heightM: 11.0,
    stories: 2,
    isPublicBuilding: true,
  });

  for (const payload of [cottage, guildHall]) {
    const check = validateBuildingPhysicsPayload(payload);
    assert.equal(check.ok, true, JSON.stringify(check.errors));
    assert.equal(payload.portals.length, 1);
    const portal = payload.portals[0];
    assert.equal(isPortalPassableForCapsule(portal, STANDARD_CHARACTER_CAPSULE), true);

    const minW = portal.isPublicEntrance
      ? MIN_PUBLIC_PORTAL_CLEAR_WIDTH_M
      : MIN_SINGLE_PORTAL_CLEAR_WIDTH_M;
    assert.ok(portal.clearWidth >= minW);
    assert.ok(portal.width >= minW);
    assert.ok(portal.clearHeight >= MIN_PORTAL_CLEAR_HEIGHT_M);
    assert.ok(portal.height >= MIN_PORTAL_CLEAR_HEIGHT_M);

    // Verify 4-piece doorframe OBBs exist and lintel sits strictly at or above thresholdY + clearHeight
    const byId = new Map(payload.colliders.map((c) => [c.id, c]));
    const left = byId.get(portal.frameColliderIds.leftWallId);
    const right = byId.get(portal.frameColliderIds.rightWallId);
    const lintel = byId.get(portal.frameColliderIds.lintelId);
    const leaf = byId.get(portal.frameColliderIds.doorLeafId);
    assert.ok(left && left.kind === 'obb');
    assert.ok(right && right.kind === 'obb');
    assert.ok(lintel && lintel.kind === 'obb');
    assert.ok(leaf && leaf.kind === 'obb');
    assert.ok(lintel.bounds.center.y - lintel.bounds.halfExtents.y >= portal.thresholdY + portal.clearHeight - 1e-4);
    assert.equal(leaf.enabled, false);
    assert.equal(leaf.layerMask, 0);
  }

  registry.registerBuildings([cottage, guildHall]);
  const nearCottage = registry.queryCollidersInAabb({
    min: { x: -5, y: -1, z: -5 },
    max: { x: 5, y: 6, z: 5 },
  });
  assert.ok(nearCottage.length >= 4);
  assert.ok(nearCottage.every((c) => c.ownerId === 'valid_cottage'));
});

test('T(03-02).2 1,000+ continuous capsule sweeps across all 4 kingdoms and roadside buildings at arbitrary rotations (0, 25, 30, 45, 60, 67.5, 120, 135 deg)', () => {
  const testAnglesDeg = [0, 25, 30, 45, 60, 67.5, 120, 135];
  const polities = ['morningstar', 'copperanvil', 'emerald_bough', 'ironthorn'];
  const kingdomRoles = [
    'cottage',
    'townhouse',
    'tavern_inn',
    'guild_hall',
    'grand_cathedral',
    'smithy_forge',
    'isekai_adventurer_guild_grand_hall',
    'grand_domed_auction_house',
    'barbican_gatehouse',
  ];
  const scenicClasses = [
    ScenicModule.CrossroadsCoachingInnCourtyard,
    ScenicModule.CaravanRelayPostGrandHostelry,
    ScenicModule.AlpineStonePassRefugeCabin,
    ScenicModule.WaysidePilgrimStoneShrine,
    ScenicModule.MountainSwitchbackCliffWatchpost,
    ScenicModule.CoastalBeaconLighthouseTower,
    ScenicModule.VolcanicGeothermalForgeShrine,
    ScenicModule.RiversideWaterwheelHerbalTeaHouse3D,
    ScenicModule.FortifiedTollgateArchway,
  ];

  let totalSweeps = 0;

  // Part A: Kingdom archetypes across all 4 polities & all 8 rotation angles
  for (let pIdx = 0; pIdx < polities.length; pIdx += 1) {
    const polityObj = KingdomsModule.getKingdomPolity(polities[pIdx]);
    for (let rIdx = 0; rIdx < kingdomRoles.length; rIdx += 1) {
      const roleId = kingdomRoles[rIdx];
      const builder = KingdomsModule.BUILDING_ARCHETYPE_MAP.get(roleId);
      assert.ok(builder, `Missing builder for ${roleId}`);
      const metrics = builder.getRoleFootprintMetrics(polityObj, 'flourishing');
      assert.ok(metrics.physicsProfile, `Missing physicsProfile for ${roleId}`);

      for (let aIdx = 0; aIdx < testAnglesDeg.length; aIdx += 1) {
        const angleDeg = testAnglesDeg[aIdx];
        const yawRad = degToRad(angleDeg);
        const registry = new BuildingPhysicsRegistry();
        const wx = (pIdx * 10 + rIdx) * 35;
        const wz = aIdx * 35;
        const wy = 4.0;

        const payload = registry.registerBuilding({
          ...metrics.physicsProfile,
          buildingId: `k_${polities[pIdx]}_${roleId}_${angleDeg}`,
          role: roleId,
          position: { x: wx, y: wy, z: wz },
          yawRad,
        });

        const v = validateBuildingPhysicsPayload(payload);
        assert.equal(v.ok, true, `${payload.buildingId}: ${JSON.stringify(v.errors)}`);
        assert.ok(payload.portals.length >= 1);

        const portal = payload.portals[0];
        const nx = portal.normal.x;
        const nz = portal.normal.z;
        // Tangent orthogonal to doorway normal in horizontal XZ plane
        const tx = nz;
        const tz = -nx;

        // 1. Open doorway centerline sweep (must NEVER be blocked by outer rotated AABB!)
        const startOutside = {
          x: portal.center.x + nx * 2.1,
          y: portal.thresholdY + 0.005,
          z: portal.center.z + nz * 2.1,
        };
        const deltaIn = { x: -nx * 3.2, y: 0, z: -nz * 3.2 };
        const openCenterHit = registry.sweepCapsule(startOutside, STANDARD_CHARACTER_CAPSULE, deltaIn);
        totalSweeps += 1;
        assert.equal(
          openCenterHit,
          null,
          `Open doorway centerline blocked on ${payload.buildingId} at ${angleDeg} deg by ${openCenterHit?.colliderId}`
        );

        // 2. Open doorway off-axis lateral sweep within safe clear margin
        const safeLateralOffset = Math.min(0.22, portal.clearWidth * 0.5 - STANDARD_CHARACTER_CAPSULE.radius - 0.05);
        const startOffAxis = {
          x: startOutside.x + tx * safeLateralOffset,
          y: portal.thresholdY + 0.005,
          z: startOutside.z + tz * safeLateralOffset,
        };
        const openOffAxisHit = registry.sweepCapsule(startOffAxis, STANDARD_CHARACTER_CAPSULE, deltaIn);
        totalSweeps += 1;
        assert.equal(
          openOffAxisHit,
          null,
          `Open doorway off-axis sweep blocked on ${payload.buildingId} at ${angleDeg} deg`
        );

        // 3. Closed and locked doorway must 100% block traversal, then re-open cleanly
        const revBefore = registry.revision;
        registry.setPortalState(portal.id, 'closed');
        assert.ok(registry.revision > revBefore);
        const closedHit = registry.sweepCapsule(startOutside, STANDARD_CHARACTER_CAPSULE, deltaIn);
        totalSweeps += 1;
        assert.ok(closedHit !== null, `Closed door failed to block on ${payload.buildingId}`);
        assert.ok(closedHit.toi < 0.85);

        const revClosed = registry.revision;
        registry.setPortalState(portal.id, 'locked');
        assert.ok(registry.revision > revClosed);
        const lockedHit = registry.sweepCapsule(startOutside, STANDARD_CHARACTER_CAPSULE, deltaIn);
        totalSweeps += 1;
        assert.ok(lockedHit !== null, `Locked door failed to block on ${payload.buildingId}`);

        registry.setPortalState(portal.id, 'open');
        const reopenedHit = registry.sweepCapsule(startOutside, STANDARD_CHARACTER_CAPSULE, deltaIn);
        totalSweeps += 1;
        assert.equal(reopenedHit, null, `Re-opened door stayed blocked on ${payload.buildingId}`);

        // 4. Solid wall, angled wall, corner, and jamb collision sweep & slide (zero wall penetration)
        if (metrics.physicsProfile.archetypeKind === 'enclosed_building') {
          const halfW = 0.5 * (metrics.physicsProfile.localMaxX - metrics.physicsProfile.localMinX);
          const halfD = 0.5 * (metrics.physicsProfile.localMaxZ - metrics.physicsProfile.localMinZ);

          // Exterior rear wall (-Z local) high-speed charge (12 m/s equivalent frame delta)
          const rearOutside = localPointToWorld(
            { x: 0.35, y: 0.255, z: -(halfD + 2.0) },
            { x: wx, y: wy, z: wz },
            yawRad
          );
          const rearTarget = localPointToWorld(
            { x: -0.25, y: 0.255, z: 0.5 },
            { x: wx, y: wy, z: wz },
            yawRad
          );
          const rearMove = registry.moveCapsule(
            { position: rearOutside, capsule: STANDARD_CHARACTER_CAPSULE, currentFloorId: 0 },
            {
              x: rearTarget.x - rearOutside.x,
              y: 0,
              z: rearTarget.z - rearOutside.z,
            },
            { resolveGround: false }
          );
          totalSweeps += 1;
          assert.equal(rearMove.collided, true);
          assert.equal(registry.testCapsuleOverlap(rearMove.position, STANDARD_CHARACTER_CAPSULE), false);
          const rearEndLocal = worldPointToLocal(rearMove.position, { x: wx, y: wy, z: wz }, yawRad);
          assert.ok(
            rearEndLocal.z <= metrics.physicsProfile.localMinZ - STANDARD_CHARACTER_CAPSULE.radius + 0.02,
            `Penetrated rear wall on ${payload.buildingId}: localZ=${rearEndLocal.z} vs minZ=${metrics.physicsProfile.localMinZ}`
          );

          // Interior corner & heavy furniture sweep (from interior room center into back/east walls & furniture)
          const roomStart = localPointToWorld(
            { x: 0.0, y: 0.255, z: Math.min(0.8, halfD * 0.35) },
            { x: wx, y: wy, z: wz },
            yawRad
          );
          const cornerGoal = localPointToWorld(
            { x: halfW + 1.8, y: 0.255, z: -(halfD + 1.8) },
            { x: wx, y: wy, z: wz },
            yawRad
          );
          const cornerMove = registry.moveCapsule(
            { position: roomStart, capsule: STANDARD_CHARACTER_CAPSULE, currentFloorId: 0 },
            {
              x: cornerGoal.x - roomStart.x,
              y: 0,
              z: cornerGoal.z - roomStart.z,
            }
          );
          totalSweeps += 1;
          assert.equal(cornerMove.collided, true);
          assert.equal(registry.testCapsuleOverlap(cornerMove.position, STANDARD_CHARACTER_CAPSULE), false);
          const cornerEndLocal = worldPointToLocal(cornerMove.position, { x: wx, y: wy, z: wz }, yawRad);
          assert.ok(
            cornerEndLocal.x <= metrics.physicsProfile.localMaxX &&
              cornerEndLocal.z >= metrics.physicsProfile.localMinZ,
            `Escaped interior corner on ${payload.buildingId}: (${cornerEndLocal.x}, ${cornerEndLocal.z})`
          );
        }
      }
    }
  }

  // Part B: Roadside & Scenic buildings across arbitrary oblique angles (0, 25, 45, 60, 120 deg)
  const scenicAngles = [0, 25, 45, 60, 120];
  for (let sIdx = 0; sIdx < scenicClasses.length; sIdx += 1) {
    const Cls = scenicClasses[sIdx];
    const arch = new Cls();
    for (let aIdx = 0; aIdx < scenicAngles.length; aIdx += 1) {
      const angleDeg = scenicAngles[aIdx];
      const yawRad = degToRad(angleDeg);
      const registry = new BuildingPhysicsRegistry();
      const payloads = ScenicModule.registerIntoBuildingPhysics(registry, arch, {
        id: `scenic_${arch.id}_${angleDeg}`,
        x: -200 + sIdx * 40,
        y: 6.0,
        z: -200 + aIdx * 40,
        yaw: yawRad,
      });
      assert.equal(payloads.length, 1);
      const payload = payloads[0];
      const v = validateBuildingPhysicsPayload(payload);
      assert.equal(v.ok, true, `${payload.buildingId}: ${JSON.stringify(v.errors)}`);
      assert.ok(payload.portals.length >= 1);

      const portal = payload.portals[0];
      const nx = portal.normal.x;
      const nz = portal.normal.z;
      const startOutside = {
        x: portal.center.x + nx * 2.4,
        y: portal.thresholdY + 0.005,
        z: portal.center.z + nz * 2.4,
      };
      const deltaIn = { x: -nx * 3.4, y: 0, z: -nz * 3.4 };

      // Open door entry
      const hitOpen = registry.sweepCapsule(startOutside, STANDARD_CHARACTER_CAPSULE, deltaIn);
      totalSweeps += 1;
      assert.equal(hitOpen, null, `Roadside open doorway blocked on ${payload.buildingId}`);

      // Sphere sweep check against building (open doorway clear, jamb blocked)
      const sphereOpen = sweepSphereAgainstBuilding(
        payload,
        { x: startOutside.x, y: portal.thresholdY + 1.0, z: startOutside.z },
        0.30,
        deltaIn
      );
      totalSweeps += 1;
      assert.equal(sphereOpen, null);

      // Closed door blocks both capsule and sphere sweeps
      registry.setPortalState(portal.id, 'closed');
      const hitClosed = registry.sweepCapsule(startOutside, STANDARD_CHARACTER_CAPSULE, deltaIn);
      const sphereClosed = registry.sweepSphereAgainstBuilding(
        payload.buildingId,
        { x: startOutside.x, y: portal.thresholdY + 1.0, z: startOutside.z },
        0.30,
        deltaIn
      );
      totalSweeps += 2;
      assert.ok(hitClosed !== null);
      assert.ok(sphereClosed !== null);

      // Furniture collision check on enclosed roadside inns/cabins/shrines
      registry.setPortalState(portal.id, 'open');
      const furnColliders = payload.colliders.filter((c) => c.partKind === 'furniture');
      if (furnColliders.length > 0) {
        const fc = furnColliders[0];
        const approachStart = {
          x: portal.center.x - nx * 0.4,
          y: fc.bounds.center.y - fc.bounds.halfExtents.y + 0.01,
          z: portal.center.z - nz * 0.4,
        };
        const toFurn = {
          x: (fc.bounds.center.x - approachStart.x) * 1.35,
          y: 0,
          z: (fc.bounds.center.z - approachStart.z) * 1.35,
        };
        const furnHit = registry.sweepCapsule(
          approachStart,
          STANDARD_CHARACTER_CAPSULE,
          toFurn,
          BuildingCollisionLayer.FURNITURE
        );
        totalSweeps += 1;
        assert.ok(furnHit !== null, `Expected furniture hit on ${fc.id}`);
      }
    }
  }

  assert.ok(
    totalSweeps >= 1000,
    `Expected >= 1,000 continuous sweep trials, executed ${totalSweeps}`
  );
});

test('T(03-02).3 Multi-story staircase continuous 100-cycle floor transitions and RoomVolume cutaway physical invariance', () => {
  const angles = [0, 35, 60, 120];
  for (const angleDeg of angles) {
    const yawRad = degToRad(angleDeg);
    const origin = { x: 50, y: 10, z: -30 };
    const registry = new BuildingPhysicsRegistry();

    const payload = registry.registerBuilding({
      buildingId: `two_story_inn_${angleDeg}`,
      role: 'tavern_inn',
      position: origin,
      yawRad,
      localMinX: -4.2,
      localMaxX: 4.2,
      localMinZ: -4.0,
      localMaxZ: 4.0,
      groundFloorLocalY: 0.25,
      storyHeightM: 2.90,
      heightM: 8.8,
      stories: 2,
      isPublicBuilding: true,
    });

    assert.equal(payload.rooms.length, 2);
    const stairSpans = payload.floors.filter((f) => (f.flags & SurfaceFlags.STAIRS) !== 0 && f.kind === 'stair_ramp');
    assert.equal(stairSpans.length, 2, 'Expected lower and upper abutting stair SurfaceSpans');

    const lowerStair = stairSpans.find((f) => f.floorId === 0);
    const upperStair = stairSpans.find((f) => f.floorId === 1);
    assert.ok(lowerStair && upperStair);

    const stairCenterX = 0.5 * (lowerStair.localRect.minX + lowerStair.localRect.maxX);
    const bottomLandingZ = lowerStair.ramp.startCoord + 0.35;
    const topLandingZ = upperStair.ramp.endCoord - 0.35;
    const groundWorldY = origin.y + 0.25;
    const upperWorldY = origin.y + 0.25 + 2.90;

    // Verify Floor 0 walker outside stairwell NEVER cross-snaps to Floor 1
    const floor0HallPt = localPointToWorld({ x: 0.6, y: 0.25, z: 0.4 }, origin, yawRad);
    const hallSupport = registry.querySupport({
      x: floor0HallPt.x,
      z: floor0HallPt.z,
      feetY: groundWorldY,
      radius: 0.30,
      height: 1.75,
      currentFloorId: 0,
      domainId: SpatialDomainId.OVERWORLD,
      maxStepUp: 0.38,
      maxSnapDown: 0.45,
      locomotion: 'walk',
    });
    assert.ok(hallSupport);
    assert.equal(hallSupport.floorId, 0);
    assert.ok(Math.abs(hallSupport.surfaceY - groundWorldY) < 0.02);

    // Run 25 continuous up-and-down round trips per angle (4 angles x 25 = 100 full round trips!)
    const actor = {
      position: localPointToWorld({ x: stairCenterX, y: 0.25, z: bottomLandingZ }, origin, yawRad),
      currentFloorId: 0,
      capsule: STANDARD_CHARACTER_CAPSULE,
    };
    actor.position.y = groundWorldY;

    const stepsPerLeg = 24;
    for (let cycle = 0; cycle < 25; cycle += 1) {
      // Ascend Floor 0 -> Floor 1
      for (let s = 1; s <= stepsPerLeg; s += 1) {
        const u = s / stepsPerLeg;
        const lz = bottomLandingZ + (topLandingZ - bottomLandingZ) * u;
        const targetXZ = localPointToWorld({ x: stairCenterX, y: 0, z: lz }, origin, yawRad);
        const res = registry.moveCapsule(actor, {
          x: targetXZ.x - actor.position.x,
          y: 0,
          z: targetXZ.z - actor.position.z,
        });
        assert.ok(res.support !== null, `Void drop ascending at step ${s}, angle ${angleDeg}`);
        assert.ok(Math.abs(res.position.y - actor.position.y) <= 0.38, 'Excessive vertical jump ascending');
        actor.position = res.position;
        actor.currentFloorId = res.currentFloorId;
      }
      assert.equal(actor.currentFloorId, 1);
      assert.ok(Math.abs(actor.position.y - upperWorldY) < 0.03);

      // Descend Floor 1 -> Floor 0
      for (let s = 1; s <= stepsPerLeg; s += 1) {
        const u = s / stepsPerLeg;
        const lz = topLandingZ + (bottomLandingZ - topLandingZ) * u;
        const targetXZ = localPointToWorld({ x: stairCenterX, y: 0, z: lz }, origin, yawRad);
        const res = registry.moveCapsule(actor, {
          x: targetXZ.x - actor.position.x,
          y: 0,
          z: targetXZ.z - actor.position.z,
        });
        assert.ok(res.support !== null, `Void drop descending at step ${s}, angle ${angleDeg}`);
        assert.ok(Math.abs(res.position.y - actor.position.y) <= 0.45, 'Excessive vertical drop descending');
        actor.position = res.position;
        actor.currentFloorId = res.currentFloorId;
      }
      assert.equal(actor.currentFloorId, 0);
      assert.ok(Math.abs(actor.position.y - groundWorldY) < 0.03);
    }

    // Verify RoomVolume cutaway hides roof & upper story + camera-occluding wall WITHOUT weakening physical colliders
    const insideFloor0 = localPointToWorld({ x: 0.4, y: 0.25, z: 0.4 }, origin, yawRad);
    insideFloor0.y = groundWorldY;
    const cameraOutside = localPointToWorld({ x: 0.4, y: 5.5, z: -9.5 }, origin, yawRad);
    cameraOutside.y = origin.y + 5.5;

    const colliderCountBefore = registry.colliderCount;
    const cutaway = registry.evaluateCutaway(insideFloor0, cameraOutside);
    assert.equal(cutaway.insideRoom, true);
    assert.equal(cutaway.activeFloorIndex, 0);
    assert.ok(cutaway.hiddenRoofIds.length >= 2);
    assert.ok(cutaway.hiddenRoofTags.some((t) => t.includes('ceiling:') || t.includes('roof:')));
    assert.ok(cutaway.fadedWallTags.some((t) => t.includes(':-z')));
    assert.equal(registry.colliderCount, colliderCountBefore);

    // Sweeping toward the faded -Z wall must STILL collide 100% identically
    const rearGoal = localPointToWorld({ x: 0.4, y: 0.25, z: -6.0 }, origin, yawRad);
    const hitFadedWall = registry.sweepCapsule(insideFloor0, STANDARD_CHARACTER_CAPSULE, {
      x: rearGoal.x - insideFloor0.x,
      y: 0,
      z: rearGoal.z - insideFloor0.z,
    });
    assert.ok(hitFadedWall !== null, 'Cutaway faded wall must retain 100% physical collision');
  }
});

test('T(03-02).4 Dynamic shop furniture lifecycle (registerFurnitureCollider / removeFurnitureCollider) and revision tracking', () => {
  const registry = new BuildingPhysicsRegistry();
  const shop = registry.registerBuilding({
    buildingId: 'leased_shop_01',
    role: 'cottage',
    position: { x: 10, y: 2, z: 15 },
    yawRad: degToRad(45),
    localMinX: -3.6,
    localMaxX: 3.6,
    localMinZ: -3.6,
    localMaxZ: 3.6,
    stories: 1,
    autoGenerateFurniture: false,
  });

  const origin = { x: 10, y: 2, z: 15 };
  const yaw = degToRad(45);
  const start = localPointToWorld({ x: 0, y: 0.255, z: 1.8 }, origin, yaw);
  const end = localPointToWorld({ x: 0, y: 0.255, z: -1.8 }, origin, yaw);
  const sweepDelta = { x: end.x - start.x, y: 0, z: end.z - start.z };

  // Empty room centerline is initially clear
  assert.equal(registry.sweepCapsule(start, STANDARD_CHARACTER_CAPSULE, sweepDelta), null);

  // Visual-only rug must NOT block movement
  const rev0 = registry.revision;
  registry.registerFurnitureCollider(shop.buildingId, {
    id: 'shop_rug_01',
    slotType: 'rug',
    isVisualOnly: true,
    minX: -1.2,
    maxX: 1.2,
    minY: 0.25,
    maxY: 0.28,
    minZ: -1.2,
    maxZ: 1.2,
  });
  assert.ok(registry.revision > rev0);
  assert.equal(registry.sweepCapsule(start, STANDARD_CHARACTER_CAPSULE, sweepDelta), null);

  // Place solid oak shop counter across room center -> blocks sweep and increments revision
  const rev1 = registry.revision;
  const counterCol = registry.registerFurnitureCollider(shop.buildingId, {
    id: 'shop_counter_01',
    slotType: 'counter',
    minX: -1.1,
    maxX: 1.1,
    minY: 0.25,
    maxY: 1.30,
    minZ: -0.40,
    maxZ: 0.40,
  });
  assert.equal(counterCol.kind, 'obb');
  assert.ok(registry.revision > rev1);

  const hitCounter = registry.sweepCapsule(start, STANDARD_CHARACTER_CAPSULE, sweepDelta);
  assert.ok(hitCounter !== null);
  assert.equal(hitCounter.colliderId, 'shop_counter_01');

  // Move counter to east wall (re-registering same ID) -> center path becomes clear again!
  const rev2 = registry.revision;
  registry.registerFurnitureCollider(shop.buildingId, {
    id: 'shop_counter_01',
    slotType: 'counter',
    minX: 1.8,
    maxX: 2.8,
    minY: 0.25,
    maxY: 1.30,
    minZ: -0.8,
    maxZ: 0.8,
  });
  assert.ok(registry.revision > rev2);
  assert.equal(registry.sweepCapsule(start, STANDARD_CHARACTER_CAPSULE, sweepDelta), null);

  // Remove counter -> returns true and bumps revision
  const rev3 = registry.revision;
  const removed = registry.removeFurnitureCollider('shop_counter_01');
  assert.equal(removed, true);
  assert.ok(registry.revision > rev3);
});

test('T(03-02).5 Full settlement & roadside generator integration, legacy export compatibility, and multi-floor queryWalkableFloorY', () => {
  // Verify 100% preservation of legacy export symbols
  assert.equal(typeof KingdomsModule.getLoadedSettlementExclusionBoxes, 'function');
  assert.equal(typeof KingdomsModule.getLoadedSettlementGuildHalls, 'function');
  assert.equal(typeof KingdomsModule.generateProceduralSettlementSpec, 'function');
  assert.equal(typeof KingdomsModule.buildProceduralSettlement3D, 'function');
  assert.equal(typeof KingdomsModule.ContinentKingdomDirector3D, 'function');
  assert.equal(typeof KingdomsModule.exportBuildingPhysicsPayloads, 'function');
  assert.equal(typeof KingdomsModule.registerIntoBuildingPhysics, 'function');

  assert.equal(typeof ScenicModule.ScenicArchitectureDirector3D, 'function');
  assert.equal(typeof ScenicModule.getRoadsideInteractiveServiceNodes, 'function');
  assert.equal(typeof ScenicModule.exportBuildingPhysicsPayloads, 'function');
  assert.equal(typeof ScenicModule.registerIntoBuildingPhysics, 'function');
  assert.equal(typeof ScenicModule.default.exportBuildingPhysicsPayloads, 'function');
  assert.equal(typeof ScenicModule.default.registerIntoBuildingPhysics, 'function');

  // Generate settlements for all 4 Kingdoms and register into BuildingPhysicsRegistry
  const registry = new BuildingPhysicsRegistry();
  for (const polityId of ['morningstar', 'copperanvil', 'emerald_bough', 'ironthorn']) {
    const spec = KingdomsModule.generateProceduralSettlementSpec({
      id: `settlement_${polityId}_verify`,
      polityId,
      settlementType: 'village',
      worldPos: { x: 0, y: 6, z: 0 },
      seed: `seed_${polityId}_03_02`,
    });
    const legacyBoxes = KingdomsModule.getLoadedSettlementExclusionBoxes(spec);
    assert.ok(legacyBoxes.length > 0);

    const payloads = KingdomsModule.exportBuildingPhysicsPayloads(spec);
    assert.ok(payloads.length >= spec.layout.lots.length);
    for (const p of payloads) {
      const check = validateBuildingPhysicsPayload(p);
      assert.equal(check.ok, true, `${p.buildingId}: ${JSON.stringify(check.errors)}`);
    }
    KingdomsModule.registerIntoBuildingPhysics(registry, spec);
  }
  assert.ok(registry.buildingCount > 15);

  // Verify every single registered ScenicArchitectureArchetypeBase subclass compiles valid BuildingPhysics
  for (const Cls of ScenicModule.SCENIC_ARCHITECTURE_ARCHETYPE_CLASSES) {
    const inst = new Cls();
    const payload = inst.exportBuildingPhysicsPayload({
      id: `audit_${inst.id}`,
      x: 15,
      y: 4,
      z: -20,
      yaw: degToRad(42),
    });
    const check = validateBuildingPhysicsPayload(payload);
    assert.equal(check.ok, true, `${inst.id}: ${JSON.stringify(check.errors)}`);
  }

  // Verify ScenicArchitectureDirector3D.queryWalkableFloorY resolves ground vs 2nd floor by refY without teleporting
  const innArch = new ScenicModule.CrossroadsCoachingInnCourtyard();
  const innPayload = innArch.exportBuildingPhysicsPayload({
    id: 'inn_floor_query',
    x: 0,
    y: 5.0,
    z: 0,
    yaw: degToRad(25),
  });
  const fakeDirector = Object.create(ScenicModule.ScenicArchitectureDirector3D.prototype);
  fakeDirector.placements = [
    {
      id: 'inn_floor_query',
      x: 0,
      y: 5.0,
      z: 0,
      yaw: degToRad(25),
      footprintRadius: innArch.footprintRadius,
      walkableSurfaces: innArch.getWalkableSurfaces(),
      buildingPhysicsPayload: innPayload,
    },
  ];
  const probeWorld = localPointToWorld({ x: 1.5, y: 0, z: -1.5 }, { x: 0, y: 5.0, z: 0 }, degToRad(25));
  const yNoRef = fakeDirector.queryWalkableFloorY(probeWorld.x, probeWorld.z);
  const yGroundRef = fakeDirector.queryWalkableFloorY(probeWorld.x, probeWorld.z, 5.24);
  const yUpperRef = fakeDirector.queryWalkableFloorY(probeWorld.x, probeWorld.z, 8.19);
  assert.ok(Math.abs(yNoRef - 5.24) < 0.05, `Expected ground floor without refY, got ${yNoRef}`);
  assert.ok(Math.abs(yGroundRef - 5.24) < 0.05);
  assert.ok(Math.abs(yUpperRef - 8.19) < 0.08);
});

test('T(03-02).6 Strict hygiene gate: zero Unicode emoji, zero spaced middle-dots, zero smooth primitives, and no src/physics/index.js', () => {
  assert.equal(
    fs.existsSync(path.join(REPO_ROOT, 'src/physics/index.js')),
    false,
    'src/physics/index.js must NOT be created in WP-03-02'
  );

  const filesToAudit = [
    'src/physics/BuildingPhysics.js',
    'src/world/ProceduralKingdomsAndSettlements3D.js',
    'src/world/RoadsideAndScenicArchitecture3D.js',
    'tests/wp/WP-03-02/building-physics.test.js',
  ];
  const handoffRel = 'docs/engineering/handoffs/WP-03-02.md';
  if (fs.existsSync(path.join(REPO_ROOT, handoffRel))) {
    filesToAudit.push(handoffRel);
  }

  for (const rel of filesToAudit) {
    const content = fs.readFileSync(path.join(REPO_ROOT, rel), 'utf8');
    const hygiene = validateTextHygiene(content, rel);
    assert.equal(hygiene.ok, true, `${rel} text hygiene failed: ${JSON.stringify(hygiene.errors)}`);
    if (!rel.endsWith('.md')) {
      const smooth = validateNoSmoothPrimitives(content, rel);
      assert.equal(smooth.ok, true, `${rel} smooth primitive check failed: ${JSON.stringify(smooth.errors)}`);
    }
  }
});
