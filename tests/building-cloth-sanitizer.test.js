import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as THREE from 'three';

import {
  auditBuildingClothParts,
  buildSolidOccupancySampler,
  isArchitecturalCategory,
  sanitizeBuildingClothParts,
  sanitizeBuildingClothPartsWithReport,
} from '../src/core/asset_runtime/clothPlacementSanitizer.js';
import { KineticAndWaterDriver } from '../src/core/asset_runtime/KineticAndWaterDriver.js';
import { MaterialChannels } from '../src/core/asset_runtime/MaterialChannels.js';
import { VoxelCraftGrid } from '../src/core/VoxelCraftKernel.js';

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

/**
 * Helper building a hollow 8m x 6m x 6m stone house from solid wall AABBs,
 * with a central 2m wide x 2.6m tall front doorway opening on the +Z face.
 */
function makeHouseWallBoxes() {
  return [
    // Front (+Z) wall left of doorway: x in [-4, -1], y in [0, 6], z in [2.6, 3.0]
    { min: [-4, 0, 2.6], max: [-1, 6, 3.0] },
    // Front (+Z) wall right of doorway: x in [1, 4], y in [0, 6], z in [2.6, 3.0]
    { min: [1, 0, 2.6], max: [4, 6, 3.0] },
    // Front (+Z) lintel above doorway: x in [-1, 1], y in [2.6, 6], z in [2.6, 3.0]
    { min: [-1, 2.6, 2.6], max: [1, 6, 3.0] },
    // Rear (-Z) solid wall: x in [-4, 4], y in [0, 6], z in [-3.0, -2.6]
    { min: [-4, 0, -3.0], max: [4, 6, -2.6] },
    // Left (-X) solid wall: x in [-4.0, -3.6], y in [0, 6], z in [-3.0, 3.0]
    { min: [-4.0, 0, -3.0], max: [-3.6, 6, 3.0] },
    // Right (+X) solid wall: x in [3.6, 4.0], y in [0, 6], z in [-3.0, 3.0]
    { min: [3.6, 0, -3.0], max: [4.0, 6, 3.0] },
    // Roof slab: x in [-4, 4], y in [5.6, 6.0], z in [-3.0, 3.0]
    { min: [-4, 5.6, -3.0], max: [4, 6.0, 3.0] },
  ];
}

test('clothPlacementSanitizer.js is pure-data: zero three imports, zero middle-dot, zero emoji', () => {
  const src = fs.readFileSync(
    path.join(REPO_ROOT, 'src/core/asset_runtime/clothPlacementSanitizer.js'),
    'utf8',
  );
  assert.doesNotMatch(src, /from\s+['"]three(?:\/[^'"]*)?['"]/);
  assert.doesNotMatch(src, / \u00b7 /);
  assert.doesNotMatch(src, /[\u{1F300}-\u{1FAFF}]/u);
  assert.equal(isArchitecturalCategory('building'), true);
  assert.equal(isArchitecturalCategory('complex'), true);
  assert.equal(isArchitecturalCategory('garment'), false);
  assert.equal(isArchitecturalCategory('creature'), false);
});

test('Pattern A: auto-orients side-wall vertical banners missing rotation/rotY flat against +-X walls', () => {
  const boxes = makeHouseWallBoxes();
  const rawCloth = [
    // East (+X) side wall at x=4.0, authored with rot=[0,0,0] (jutting perpendicular!)
    { position: [4.25, 3.5, 0.5], size: [0.8, 1.8], tint: 0xb8860b, pin: 'top', amplitude: 0.06 },
    // West (-X) side wall at x=-4.0, authored with rot=[0,0,0]
    { position: [-4.22, 3.5, -0.5], size: [0.8, 1.8], tint: 0x962626, pin: 'top', amplitude: 0.06 },
  ];

  const { clothParts, report } = sanitizeBuildingClothPartsWithReport(rawCloth, boxes, {
    category: 'building',
  });
  assert.equal(clothParts.length, 2);
  assert.equal(report.reoriented, 2);

  // East banner faces +X (rotY = +PI/2) and sits flush at x = 4.0 + ~0.045
  assert.ok(Math.abs(clothParts[0].rotation[1] - Math.PI * 0.5) < 1e-4);
  assert.ok(clothParts[0].position[0] >= 4.03 && clothParts[0].position[0] <= 4.08);

  // West banner faces -X (rotY = -PI/2) and sits flush at x = -4.0 - ~0.045
  assert.ok(Math.abs(clothParts[1].rotation[1] + Math.PI * 0.5) < 1e-4);
  assert.ok(clothParts[1].position[0] <= -4.03 && clothParts[1].position[0] >= -4.08);

  const audit = auditBuildingClothParts(clothParts, boxes);
  assert.equal(audit.counts.floatingFlag, 0);
  assert.equal(audit.counts.clippingWallOrRoof, 0);
});

test('Pattern B: snaps floating wall banners flush (0.03-0.06m) and omits detached mid-air orphans and [0,2,0] duplicates', () => {
  const boxes = makeHouseWallBoxes();
  const rawCloth = [
    // Floating 0.38m off the front (+Z) stone pier at x = -2.5
    { position: [-2.5, 3.4, 3.38], size: [0.8, 1.8], rotation: [0, 0, 0], tint: 0x962626, pin: 'top' },
    // Detached mid-air orphan 2.8m away from the building
    { position: [8.0, 4.0, 8.0], size: [0.8, 1.6], rotation: [0, 0, 0], tint: 0x2255aa, pin: 'top' },
    // Corrupt interior-collapsed [0, 2, 0] duplicate pair
    { position: [0, 2, 0], size: [0.5, 1.3], rotation: [0, 0, 0], tint: 0x8b3a2e, pin: 'top' },
    { position: [0, 2, 0], size: [0.5, 1.3], rotation: [0, Math.PI, 0], tint: 0x8b3a2e, pin: 'top' },
  ];

  const { clothParts, report } = sanitizeBuildingClothPartsWithReport(rawCloth, boxes, {
    category: 'building',
  });
  assert.equal(clothParts.length, 1);
  assert.equal(report.droppedOrphan, 1);
  assert.equal(report.droppedDuplicateInterior, 2);
  assert.ok(clothParts[0].position[2] >= 3.03 && clothParts[0].position[2] <= 3.07);

  const audit = auditBuildingClothParts(clothParts, boxes);
  assert.equal(audit.counts.floatingFlag, 0);
  assert.equal(audit.counts.clippingWallOrRoof, 0);
});

test('Pattern C: declips wall-embedded banners and shifts banners off open doorways and glass windows onto solid piers', () => {
  const boxes = makeHouseWallBoxes();
  const glassPanes = [
    // Window centered at x = 2.5, y = 3.2 on the front (+Z) wall
    { position: [2.5, 3.2, 2.95], size: [1.0, 1.4], rotation: [0, 0, 0], tint: 0x8eb8d9 },
  ];
  const rawCloth = [
    // Embedded INSIDE the front left stone pier (z = 2.80 inside [2.6..3.0])
    { position: [-2.5, 3.4, 2.8], size: [0.75, 1.6], rotation: [0, 0, 0], tint: 0x962626, pin: 'top' },
    // Blocking the open central doorway (x = 0, y = 1.6, z = 3.05)
    { position: [0, 1.6, 3.05], size: [0.8, 1.7], rotation: [0, 0, 0], tint: 0xc9a44f, pin: 'top' },
    // Directly covering the front-right glass window (x = 2.5, y = 3.2, z = 3.05)
    { position: [2.5, 3.2, 3.05], size: [0.75, 1.6], rotation: [0, 0, 0], tint: 0x3d6e54, pin: 'top' },
  ];

  const before = auditBuildingClothParts(rawCloth, boxes, { glassPanes });
  assert.ok(before.counts.clippingWallOrRoof >= 1);
  assert.ok(before.counts.doorwayOrWindowObstruction >= 1);

  const { clothParts } = sanitizeBuildingClothPartsWithReport(rawCloth, boxes, {
    category: 'building',
    glassPanes,
  });
  assert.ok(clothParts.length >= 2);

  // Banner 0 pushed outside z = 3.0
  assert.ok(clothParts[0].position[2] >= 3.03 && clothParts[0].position[2] <= 3.08);
  // None of the remaining banners obstruct the doorway void or glass pane
  for (const p of clothParts) {
    const blocksDoorway = Math.abs(p.position[0]) < 0.9 && p.position[1] < 2.5;
    assert.equal(blocksDoorway, false, 'Sanitized banner must not hang across doorway opening');
  }

  const after = auditBuildingClothParts(clothParts, boxes, { glassPanes });
  assert.equal(after.counts.clippingWallOrRoof, 0);
  assert.equal(after.counts.floatingFlag, 0);
  assert.equal(after.counts.doorwayOrWindowObstruction, 0);
});

test('Fixes BURIED_OR_GROUND_CLIPPING and DISPROPORTIONATE_SIZE relative to host building', () => {
  const tallTower = [{ min: [-2.5, 0, -2.5], max: [2.5, 14.0, 2.5] }];
  const rawCloth = [
    // Ground-buried hem: yCenter=0.95, h=2.2 -> yBottom = -0.15m (< 0.05m!)
    { position: [-1.2, 0.95, 2.55], size: [0.8, 2.2], rotation: [0, 0, 0], tint: 0x962626, pin: 'top' },
    // Extreme ribbon aspect ratio on small wall: [4.6, 0.36] (w/h = 12.7)
    { position: [0.0, 6.0, 2.55], size: [4.6, 0.36], rotation: [0, 0, 0], tint: 0x3b5c6e, pin: 'top' },
    // Tiny postage-stamp flag on 14m watchtower: [0.42, 0.24], pin='left'
    { position: [2.75, 12.0, 2.55], size: [0.42, 0.24], rotation: [0, 0, 0], tint: 0xd4a437, pin: 'left' },
  ];

  const before = auditBuildingClothParts(rawCloth, tallTower);
  assert.equal(before.counts.buriedOrGroundClipping, 1);
  assert.equal(before.counts.disproportionateSize, 2);

  const { clothParts, report } = sanitizeBuildingClothPartsWithReport(rawCloth, tallTower, {
    category: 'building',
  });
  assert.equal(clothParts.length, 3);
  assert.ok(report.groundClamped >= 1);
  assert.ok(report.sizeClamped >= 2);

  for (const p of clothParts) {
    assert.ok(p.position[1] - p.size[1] * 0.5 >= 0.05, 'Hem must clear ground >= 0.05m');
  }

  const after = auditBuildingClothParts(clothParts, tallTower);
  assert.equal(after.counts.buriedOrGroundClipping, 0);
  assert.equal(after.counts.disproportionateSize, 0);
  assert.equal(after.counts.floatingFlag, 0);
  assert.equal(after.counts.clippingWallOrRoof, 0);
});

test('Preserves intentional sloped awnings, awning kinds, XPBD garment panels, and non-building categories', () => {
  const boxes = makeHouseWallBoxes();
  const slopedAwning = {
    position: [-2.4, 3.2, 3.25],
    size: [1.4, 0.72],
    rotation: [0.45, 0, 0],
    tint: 0xc9be9f,
    pin: 'top',
    amplitude: 0.04,
  };
  const namedCanopy = {
    id: 'market_canopy',
    kind: 'awning',
    position: [2.4, 3.2, 3.25],
    size: [1.4, 0.72],
    rotation: [0.1, 0, 0],
    tint: 0x3d6e54,
    pin: 'top',
  };
  const xpbdPanel = {
    id: 'cloak_panel',
    socketId: 'BACK_CAPE',
    pinnedEdge: 'top',
    minClearanceM: 0.03,
    maxBackwardPenetrationM: 0,
    anchorOffset: [0, 1.2, -0.2],
    widthM: 0.6,
    heightM: 1.1,
    materialId: 'wool_cloak',
  };

  const { clothParts, report } = sanitizeBuildingClothPartsWithReport(
    [slopedAwning, namedCanopy, xpbdPanel],
    boxes,
    { category: 'building' },
  );
  assert.equal(clothParts.length, 3);
  assert.equal(report.preservedAwning, 2);
  assert.equal(report.preservedXpbd, 1);
  assert.deepEqual(clothParts[0].position, slopedAwning.position);
  assert.deepEqual(clothParts[0].rotation, slopedAwning.rotation);
  assert.equal(clothParts[2].socketId, 'BACK_CAPE');

  // Non-architectural category returns untouched
  const garmentOut = sanitizeBuildingClothParts(
    [{ position: [8, 8, 8], size: [0.6, 1.0], rotation: [0, 0, 0], tint: 0x993333, pin: 'top' }],
    boxes,
    { category: 'garment' },
  );
  assert.equal(garmentOut.length, 1);
  assert.deepEqual(garmentOut[0].position, [8, 8, 8]);
});

test('Works directly on VoxelCraftGrid, Three.js Group via KineticAndWaterDriver, and is 100% deterministic', (t) => {
  // Build a real 0.0625m VoxelCraftGrid wall block (4m x 4m x 2m)
  const g = new VoxelCraftGrid(64, 64, 32, { voxelSizeMeters: 0.0625 });
  g.box(0, 0, 0, 63, 63, 31, 0x7c848c);

  const rawCloth = [
    // Side-wall banner missing rotY on +X face (x = +2.0m)
    { position: [2.28, 2.4, 0.0], size: [0.7, 1.4], rotation: [0, 0, 0], tint: 0x962626, pin: 'top' },
  ];

  const run1 = sanitizeBuildingClothParts(rawCloth, g, { category: 'building' });
  const run2 = sanitizeBuildingClothParts(rawCloth, g, { category: 'building' });
  assert.deepEqual(run1, run2);
  assert.equal(run1.length, 1);
  assert.ok(Math.abs(run1[0].rotation[1] - Math.PI * 0.5) < 1e-4);
  assert.ok(run1[0].position[0] >= 2.02 && run1[0].position[0] <= 2.07);

  // Integration test through KineticAndWaterDriver.bind with real Three.js Group mesh
  const materials = new MaterialChannels();
  const driver = new KineticAndWaterDriver(materials);
  t.after(() => {
    driver.dispose();
    materials.dispose();
  });

  const root = new THREE.Group();
  const wallGeo = new THREE.BoxGeometry(4, 4, 2);
  wallGeo.translate(0, 2, 0);
  const wallMesh = new THREE.Mesh(wallGeo, materials.get('opaque_voxel'));
  root.add(wallMesh);
  t.after(() => wallGeo.dispose());

  const binding = driver.bind(root, { clothParts: rawCloth }, { category: 'building' });
  assert.equal(binding.clothParts.length, 1);
  assert.ok(Math.abs(binding.clothParts[0].rotation[1] - Math.PI * 0.5) < 1e-4);
  assert.ok(binding.clothParts[0].position[0] >= 2.02 && binding.clothParts[0].position[0] <= 2.07);

  const clothMesh = root.getObjectByName('cloth_wind');
  assert.ok(clothMesh && clothMesh.count === 1);
  const mat = new THREE.Matrix4();
  clothMesh.getMatrixAt(0, mat);
  const pos = new THREE.Vector3().setFromMatrixPosition(mat);
  assert.ok(Math.abs(pos.x - binding.clothParts[0].position[0]) < 1e-4);
});

test('Non-cloth QA Wave 7 fixes: megacity stats.distinctColorCount > 0 and roof ridge beams seated cleanly', async () => {
  const { default: kitPack } = await import('../src/content/packs/buildings_civic/megacity_pilot_kit/index.js');
  const { default: lmPack } = await import('../src/content/packs/buildings_civic/megacity_pilot_landmarks/index.js');

  for (const entry of [kitPack.entries[0], kitPack.entries[2], lmPack.entries[0]]) {
    const h = entry.buildVisual({ lodLevel: 0 });
    assert.ok(
      Number.isInteger(h.stats?.distinctColorCount) && h.stats.distinctColorCount >= 6,
      `${entry.id} must emit honest stats.distinctColorCount >= 6 (got ${h.stats?.distinctColorCount})`,
    );
    h.dispose?.();
  }

  // Verify c8_war_refugee_relief_shelter & c1_civic_dawn_crown_twin_belfry_sanctuary have no floating ridge bar
  const shelterMod = await import('../src/content/packs/buildings_civic/warfront_and_calamity_setpieces/la14_refugee_relief_shelter.js');
  const shelterHandle = shelterMod.build({ lodLevel: 0 });
  const shelterSampler = buildSolidOccupancySampler(shelterHandle);
  // Former floating rod sat near x = +-3.2m (PLAN_A + 32 = 64), y = (PLATE+35-GRADE)*VS = 6.06m, z = 0
  assert.equal(
    shelterSampler.isInsideSolid(-3.2, 6.06, 0),
    false,
    'Refugee relief shelter must not have floating horizontal roof rod above hip slope',
  );
  shelterHandle.dispose?.();

  const belfryMod = await import('../src/content/packs/buildings_civic/la02_dawn_crown_twin_belfry_sanctuary.js');
  const belfryHandle = belfryMod.build({ lodLevel: 0 });
  const belfrySampler = buildSolidOccupancySampler(belfryHandle);
  // Former perpendicular Z ridge bar protruded at x = 0, y = (PLATE+56-GRADE)*VS = 13.75m, z = +-4.5m
  assert.equal(
    belfrySampler.isInsideSolid(0, 13.75, 4.5),
    false,
    'Dawn Crown Twin Belfry Sanctuary must not have perpendicular ridge bar protruding past gable slope',
  );
  belfryHandle.dispose?.();
});
