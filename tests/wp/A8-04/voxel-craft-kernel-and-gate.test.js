/**
 * @file tests/wp/A8-04/voxel-craft-kernel-and-gate.test.js
 * Verification suite for the shared VoxelCraftKernel (26-neighbor Baked Vertex AO,
 * AO-aware greedy meshing, organic/architectural sculptors) and quantitative
 * check-asset-craft gate.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  computeCornerAOIndex,
  lerpColorHex,
  shadeColorHex,
} from '../../../src/core/index.js';
import { validateTextHygiene } from '../../../src/contracts/validators.js';
import { runAssetCraftAudit, CRAFT_CATEGORY_RULES } from '../../../scripts/engineering/check-asset-craft.mjs';

test('A8-04-1: computeCornerAOIndex and 26-neighbor Baked Vertex AO modulate recessed corners without adding vertices', () => {
  assert.equal(computeCornerAOIndex(0, 0, 0), 3);
  assert.equal(computeCornerAOIndex(1, 0, 0), 2);
  assert.equal(computeCornerAOIndex(1, 0, 1), 1);
  assert.equal(computeCornerAOIndex(1, 1, 0), 0);

  // Build an L-shaped architectural wall with a recessed window niche
  const grid = new VoxelCraftGrid(24, 20, 24, {
    voxelSizeMeters: 0.08,
    materialKeys: ['wall', 'timber', 'emissive_glass', 'roof'],
  });
  grid.box(4, 0, 4, 19, 10, 19, 0xd4cab8, 'wall');
  grid.clearBox(6, 1, 6, 17, 9, 17);
  grid.sculptRecessedWindow({
    axis: 'z',
    sign: 1,
    wallCoord: 19,
    uCenter: 11,
    yBottom: 3,
    width: 4,
    height: 5,
  });
  grid.sculptPitchedGableRoof({
    x0: 4,
    x1: 19,
    yBase: 11,
    z0: 4,
    z1: 19,
    overhang: 2,
    pitchSlope: 0.65,
  });

  const handle = buildCraftAssetHandle('test_v2_cottage', grid, { lodLevel: 0 });
  assert.equal(handle.craftTier, 'v2_sculpted');
  assert.equal(handle.stats.hasBakedAO, true);
  assert.ok(handle.stats.aoModulatedVertexRatio > 0.15, `Expected AO modulation > 15%, got ${handle.stats.aoModulatedVertexRatio}`);
  assert.ok(handle.stats.greedyCompressionRatio < 0.65, `Expected greedy meshing to compress faces, got ${handle.stats.greedyCompressionRatio}`);
  assert.ok(handle.stats.drawCalls >= 2 && handle.stats.drawCalls <= 5);
  assert.ok(handle.bounds.max.y > handle.bounds.min.y + 1.1, 'Roof must reach full mathematical height, not flat shoebox');
  handle.dispose();
  assert.equal(handle.isDisposed(), true);
});

test('A8-04-2: Organic fish & flora sculpting produce tapered silhouettes, 1-voxel fins, airy canopy, and zero fish legs', () => {
  // Fine 1.2cm brook trout (no standing legs!)
  const fishGrid = new VoxelCraftGrid(20, 22, 42, { voxelSizeMeters: 0.012, materialKeys: ['scales', 'fin'] });
  fishGrid.sculptTaperedSpine(
    [
      { x: 10, y: 11, z: 36, rx: 1.5, ry: 2.0, rz: 1.6, color: 0x6a8068 },
      { x: 10, y: 11, z: 24, rx: 3.4, ry: 5.2, rz: 3.0, color: 0x4f6f4c },
      { x: 10, y: 11, z: 12, rx: 2.0, ry: 3.0, rz: 2.2, color: 0x627c5c },
      { x: 10, y: 11, z: 6, rx: 0.8, ry: 1.2, rz: 1.0, color: 0x7a8d74 },
    ],
    {
      matKey: 'scales',
      colorFn: (_x, y, _z, t) => (y < 9 ? 0xd9cbb6 : y > 13 ? 0x3b583a : lerpColorHex(0x637e5b, 0xb8524c, t * 0.4)),
    }
  );
  // 1-voxel thin forked tail & dorsal fin
  fishGrid.sculptThinMembrane({ x: 10, y: 11, z: 6 }, { x: 10, y: 16, z: 1 }, { x: 10, y: 11, z: 3 }, { color: 0xc2955d, matKey: 'fin' });
  fishGrid.sculptThinMembrane({ x: 10, y: 11, z: 6 }, { x: 10, y: 6, z: 1 }, { x: 10, y: 11, z: 3 }, { color: 0xc2955d, matKey: 'fin' });
  // Add a stray floating voxel and verify largest_component keeps fish body without needing y=0 legs
  fishGrid.set(1, 1, 1, 0xff0000, 'fin');
  const prune = fishGrid.pruneFloatingVoxels({ policy: 'largest_component' });
  assert.equal(prune.pruned, 1);

  const fishHandle = buildCraftAssetHandle('test_v2_trout', fishGrid, { lodLevel: 0 });
  const lenM = fishHandle.bounds.max.z - fishHandle.bounds.min.z;
  assert.ok(lenM >= 0.25 && lenM <= 0.55, `Realistic trout length expected 0.25-0.55m, got ${lenM.toFixed(3)}m`);
  assert.ok(fishHandle.stats.vertexCount >= CRAFT_CATEGORY_RULES.fish.minVertices, `vertices=${fishHandle.stats.vertexCount}`);
  assert.equal(fishHandle.stats.hasBakedAO, true);
  fishHandle.dispose();

  // Airy layered tree canopy + curved trunk
  const treeGrid = new VoxelCraftGrid(36, 48, 36, { voxelSizeMeters: 0.04, materialKeys: ['bark', 'foliage'] });
  treeGrid.sculptTaperedSpine(
    [
      { x: 18, y: 0, z: 18, rx: 3.2, ry: 2.0, rz: 3.2, color: 0x5c422e },
      { x: 17, y: 12, z: 18, rx: 2.0, ry: 2.0, rz: 2.0, color: 0x6b4e38 },
      { x: 19, y: 24, z: 17, rx: 1.4, ry: 1.5, rz: 1.4, color: 0x735640 },
    ],
    { matKey: 'bark' }
  );
  treeGrid.sculptLayeredCanopy(18, 32, 18, 13, 11, 13, {
    baseColor: 0x4d7e3c,
    accentColor: 0xe2b84e,
    clusters: 8,
    seed: 42,
  });
  const treeHandle = buildCraftAssetHandle('test_v2_birch_tree', treeGrid, { lodLevel: 0 });
  assert.ok(treeHandle.stats.vertexCount >= CRAFT_CATEGORY_RULES.flora.minVertices);
  assert.ok(treeHandle.stats.distinctColorCount >= 6);
  treeHandle.dispose();
});

test('A8-04-3: Tapered blade sculptor & check-asset-craft gate detect legacy v1 flaws accurately', async () => {
  const bladeGrid = new VoxelCraftGrid(18, 56, 12, { voxelSizeMeters: 0.018, materialKeys: ['metal', 'grip'] });
  bladeGrid.box(8, 2, 5, 10, 12, 7, 0x583a26, 'grip');
  bladeGrid.box(4, 13, 4, 14, 15, 8, shadeColorHex(0xc8a45c, 1.0), 'metal');
  bladeGrid.sculptTaperedBlade({ cx: 9, cz: 6, yStart: 16, yTip: 54, baseHalfW: 3 });
  const bladeHandle = buildCraftAssetHandle('test_v2_greatsword', bladeGrid, { lodLevel: 0 });
  assert.ok(bladeHandle.stats.vertexCount >= CRAFT_CATEGORY_RULES.weapon_tool.minVertices);
  bladeHandle.dispose();

  // The production crop pack now has baked AO. Exercise it and inject a missing-AO regression separately.
  const audit = await runAssetCraftAudit({
    packId: 'pack_c7_seasonal_crops_orchards_fish',
    samplePerPack: 2,
    strictV2: false,
  });
  assert.equal(audit.summary.packsAudited, 1);
  assert.ok(audit.summary.entriesSampled >= 2);
  assert.equal(audit.summary.bakedAoCount, 2);
  const legacy = await runAssetCraftAudit({
    packId: 'pack_c7_seasonal_crops_orchards_fish',
    samplePerPack: 2,
    strictV2: true,
    async loadModule(url) {
      const {pack} = await import(url);
      return {pack:{...pack, entries:pack.entries.map(e=>({...e, buildVisual(ctx){
        const h=e.buildVisual(ctx);
        return {object3D:{buffers:h.object3D.buffers},dispose:()=>h.dispose()};
      }}))}};
    },
  });
  assert.equal(legacy.ok, false);
  assert.ok(
    legacy.summary.violations.some((v) => v.issues.some((i) => i.code === 'MISSING_BAKED_AO')),
    'Craft gate must flag legacy v1 packs missing 26-neighbor baked AO'
  );

  // Hygiene check on new kernel & standards doc
  const kernelSrc = fs.readFileSync(path.join(process.cwd(), 'src/core/VoxelCraftKernel.js'), 'utf8');
  assert.equal(validateTextHygiene(kernelSrc, 'src/core/VoxelCraftKernel.js').ok, true);
});
