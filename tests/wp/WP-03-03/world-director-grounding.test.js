/**
 * @file tests/wp/WP-03-03/world-director-grounding.test.js
 * T(03-03) Integration & Audit Bug Regression Tests for UnifiedOpenWorldDirector:
 * - Eliminates Fatal Audit Bug 1: Building floor or bridge deck hits NEVER bypass wall/door/headroom blocking
 * - Eliminates Fatal Audit Bug 2: Missing or contextual referenceY NEVER teleports under-bridge / Floor-1 actors onto bridges / Floor 2 / high roost perches
 * - Verifies getSpatialWorld(), setGroundingContext(), queryWalkableSupport(), and moveCharacterCapsule() on real continent seed
 * - Verifies zero-emoji, zero-spaced-middle-dot, and zero-smooth-primitive hygiene across all WP-03-03 files
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as THREE from 'three';

import { MacroWorldGraph } from '../../../src/world/MacroWorldGraph.js';
import { UnifiedOpenWorldDirector } from '../../../src/world/UnifiedOpenWorldDirector.js';
import {
  SpatialDomainId,
  SurfaceFlags,
} from '../../../src/physics/SpatialWorld.js';
import { createCapsuleState } from '../../../src/physics/CharacterGrounding.js';
import {
  validateTextHygiene,
  validateNoSmoothPrimitives,
} from '../../../src/contracts/validators.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');

const SHARED_SEED = 'CINDER-7042-GORGE';
const SHARED_MACRO_GRAPH = new MacroWorldGraph(SHARED_SEED);

test('WP-03-03: UnifiedOpenWorldDirector fixes floor-bypassing-wall bug and under-bridge / 2-story cross-floor snap bugs', () => {
  const scene = new THREE.Scene();
  const director = new UnifiedOpenWorldDirector({
    scene,
    seed: SHARED_SEED,
    macroGraph: SHARED_MACRO_GRAPH,
    fastBoot: true,
    primeInitialChunks: false,
    enableFauna: false,
  });

  const spatialWorld = director.getSpatialWorld();
  assert.ok(spatialWorld, 'director.getSpatialWorld() must return active SpatialWorld instance');
  assert.equal(typeof spatialWorld.querySupport, 'function');
  assert.equal(typeof spatialWorld.raycast, 'function');
  assert.equal(typeof spatialWorld.sweepCapsule, 'function');
  assert.equal(typeof spatialWorld.queryCollidersInAabb, 'function');
  assert.equal(typeof spatialWorld.hasLineOfSight, 'function');

  // 1. Real Continent Griffon Roost regression at (42.0, 36.0):
  //    Ground terrain is ~5.27m while overhead Griffon perch deck is ~8.13m (+2.86m overhead).
  //    Previously getWalkableY(42, 36, 2.5) AND getWalkableY(42, 36, null) snapped ground actors onto 8.13m!
  const roostGroundY = director._sampleRawTerrainElevation(42.0, 36.0);
  const yAtGroundRef = director.getWalkableY(42.0, 36.0, roostGroundY);
  const yUnreferenced = director.getWalkableY(42.0, 36.0, null);
  const yAtPerchRef = director.getWalkableY(42.0, 36.0, 8.13);

  assert.ok(
    Math.abs(yAtGroundRef - roostGroundY) < 0.40,
    `Ground-level actor under Griffon Roost must stay on ground (~${roostGroundY.toFixed(2)}m), got ${yAtGroundRef}`
  );
  assert.ok(
    Math.abs(yUnreferenced - roostGroundY) < 0.40,
    `Unreferenced query over walkable ground must NOT snap up to 8.13m perch, got ${yUnreferenced}`
  );
  assert.ok(
    yAtPerchRef > roostGroundY + 2.0,
    `Actor explicitly on Griffon perch (refY=8.13) must stay on perch deck, got ${yAtPerchRef}`
  );

  // 2. Mount a 2-story indoor building + overhead bridge over walkable ground at (120.0, 80.0)
  const bx = 120.0;
  const bz = 80.0;
  const terrainY = director._sampleRawTerrainElevation(bx, bz);
  const floor1Y = terrainY + 0.20;
  const floor2Y = terrainY + 3.80;

  spatialWorld.registerBuildingPhysics({
    buildingId: 'audit_two_story_hall',
    floors: [
      {
        id: 5001,
        domainId: SpatialDomainId.OVERWORLD,
        floorId: 1,
        ownerId: 50,
        topY: floor1Y,
        bottomY: floor1Y - 0.30,
        flags: SurfaceFlags.WALKABLE | SurfaceFlags.INDOOR,
        minX: bx - 6.0,
        maxX: bx + 6.0,
        minZ: bz - 6.0,
        maxZ: bz + 6.0,
      },
      {
        id: 5002,
        domainId: SpatialDomainId.OVERWORLD,
        floorId: 2,
        ownerId: 50,
        topY: floor2Y,
        bottomY: floor2Y - 0.28,
        flags: SurfaceFlags.WALKABLE | SurfaceFlags.INDOOR,
        minX: bx - 6.0,
        maxX: bx + 6.0,
        minZ: bz - 6.0,
        maxZ: bz + 6.0,
      },
    ],
    // Solid interior partition wall on Floor 1 ONLY (z in [bz - 0.12, bz + 0.12], y from floor1Y to floor2Y - 0.28).
    // Floor 2 directly above (bx, bz) is completely open!
    colliders: [
      {
        id: 'floor1_partition_wall',
        kind: 'aabb',
        floorId: 1,
        domainId: SpatialDomainId.OVERWORLD,
        surfaceFlags: SurfaceFlags.NONE,
        bounds: {
          min: { x: bx - 5.0, y: floor1Y, z: bz - 0.12 },
          max: { x: bx + 5.0, y: floor2Y - 0.28, z: bz + 0.12 },
        },
      },
    ],
    portals: [],
  });

  // 2A. Floor-1 vs Floor-2 height disambiguation & GroundingContext propagation
  assert.ok(
    Math.abs(director.getWalkableY(bx, bz - 2.0, null) - floor1Y) < 1e-3,
    'Unreferenced 2-story building query must resolve Floor 1 (never teleport to Floor 2)'
  );
  assert.ok(
    Math.abs(director.getWalkableY(bx, bz - 2.0, floor1Y) - floor1Y) < 1e-3,
    'Floor-1 refY must lock to Floor 1'
  );
  assert.ok(
    Math.abs(director.getWalkableY(bx, bz - 2.0, floor2Y) - floor2Y) < 1e-3,
    'Floor-2 refY must lock to Floor 2'
  );

  // Propagating GroundingContext keeps legacy 2-arg getWalkableY(wx, wz) locked to Floor 2!
  const ctxFloor2Y = director.withGroundingContext(
    { referenceY: floor2Y, currentFloorId: 2 },
    () => director.getWalkableY(bx, bz - 2.0)
  );
  assert.ok(
    Math.abs(ctxFloor2Y - floor2Y) < 1e-3,
    `withGroundingContext(Floor 2) must lock 2-arg getWalkableY to Floor 2 (${floor2Y}), got ${ctxFloor2Y}`
  );

  // 2B. Fatal Bug 1 Verification: Floor-1 hit at (bx, bz) MUST NOT bypass Floor-1 wall blocking!
  assert.equal(
    director.isWalkable(bx, bz - 2.0, floor1Y),
    true,
    'Open Floor-1 room space before wall must be walkable'
  );
  assert.equal(
    director.isWalkable(bx, bz, floor1Y),
    false,
    'Floor-1 wall coordinate MUST NOT be walkable even though Floor-1 and Floor-2 slabs exist!'
  );
  assert.equal(
    director.isWalkable(bx, bz, floor2Y),
    true,
    'Unobstructed Floor-2 space directly above the Floor-1 wall must remain walkable'
  );

  // 2C. Drive character capsule on Floor 1 at 12 m/s (30 FPS) straight into the Floor-1 wall:
  //     Must stop/slide at Floor-1 wall, NEVER tunnel through, and NEVER snap up to Floor 2!
  const floor1Actor = createCapsuleState({
    position: { x: bx, y: floor1Y, z: bz - 2.5 },
    floorId: 1,
  });
  for (let f = 0; f < 30; f++) {
    director.moveCharacterCapsule(floor1Actor, { x: 1.5, y: 0, z: 12.0 }, 1 / 30);
    assert.equal(floor1Actor.floorId, 1, 'Floor-1 actor hitting wall must stay on Floor 1');
    assert.ok(
      Math.abs(floor1Actor.position.y - floor1Y) < 1e-3,
      `Floor-1 actor must stay at y=${floor1Y}, got ${floor1Actor.position.y}`
    );
    assert.ok(
      floor1Actor.position.z <= bz - 0.12 - 0.30 + 0.006,
      `Floor-1 actor tunneled into wall: z=${floor1Actor.position.z}`
    );
  }
  assert.ok(floor1Actor.position.x > bx + 0.8, 'Floor-1 actor must slide smoothly along interior wall');

  // 2D. Drive a second character capsule on Floor 2 right across z = bz (above the Floor-1 wall):
  //     Must pass unimpeded and remain locked on Floor 2!
  const floor2Actor = createCapsuleState({
    position: { x: bx, y: floor2Y, z: bz - 2.5 },
    floorId: 2,
  });
  for (let f = 0; f < 30; f++) {
    director.moveCharacterCapsule(floor2Actor, { x: 0, y: 0, z: 4.0 }, 1 / 60);
  }
  assert.equal(floor2Actor.floorId, 2);
  assert.ok(Math.abs(floor2Actor.position.y - floor2Y) < 1e-3);
  assert.ok(floor2Actor.position.z > bz - 0.6, 'Floor-2 actor must walk smoothly across open upper story');

  director.dispose();
  assert.equal(scene.children.length, 0, 'director.dispose() must leave 0 residual scene nodes');
});

test('WP-03-03: All WP-03-03 files satisfy zero-emoji, zero-spaced-middle-dot, and zero-smooth-primitive hygiene', () => {
  const wpFiles = [
    'src/physics/SpatialWorld.js',
    'src/physics/KinematicCapsule.js',
    'src/physics/CharacterGrounding.js',
    'src/world/UnifiedOpenWorldDirector.js',
    'tests/wp/WP-03-03/spatial-capsule-grounding.test.js',
    'tests/wp/WP-03-03/world-director-grounding.test.js',
    'docs/engineering/handoffs/WP-03-03.md',
  ];

  for (const rel of wpFiles) {
    const abs = path.join(REPO_ROOT, rel);
    if (!fs.existsSync(abs)) continue;
    const content = fs.readFileSync(abs, 'utf8');

    const hygiene = validateTextHygiene(content, rel);
    assert.equal(
      hygiene.ok,
      true,
      `${rel} failed text hygiene: ${JSON.stringify(hygiene.errors)}`
    );

    const smooth = validateNoSmoothPrimitives(content, rel);
    assert.equal(
      smooth.ok,
      true,
      `${rel} failed smooth-primitive validation: ${JSON.stringify(smooth.errors)}`
    );
  }
});
