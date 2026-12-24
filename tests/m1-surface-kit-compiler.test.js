import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import { VoxelCraftGrid } from '../src/core/VoxelCraftKernel.js';
import { build as buildRuttedCobbleMilestone } from '../src/content/packs/biomes/standalone/w7_wonder_c5_bio_rutted_cobble_verge_milestone.js';
import { decodePngHeader } from '../scripts/export/lib/png-encoder.mjs';
import {
  SURFACE_ZONES,
  extractTopColumns,
  validateSurfaceKitGrid,
  validateSurfaceKitSidecar,
} from '../scripts/export/surface-kit/schema.mjs';
import {
  compileSurfaceKit,
  compileSurfaceKitBatch,
  loadSurfaceKitModule,
} from '../scripts/export/surface-kit/compile-surface-kits.mjs';

const repoRoot = fileURLToPath(new URL('../', import.meta.url));

function makeValidSidecar(overrides = {}) {
  return {
    schemaVersion: 1,
    id: 'sk_capital_cobble_carriageway_01',
    sizeM: [4, 4],
    grid: [80, 80],
    voxelSizeM: 0.05,
    zones: ['carriageway', 'shoulder'],
    grades: ['post', 'rural'],
    orientation: 'road_sd',
    seamlessMode: 'tile_xz',
    edgeCodes: ['A', 'B', 'A', 'B'],
    semanticMaterials: ['stone', 'soil', 'foliage'],
    heightRangeMm: [-120, 120],
    supportsWetness: true,
    supportsSnow: true,
    layerIndex: 0,
    ...overrides,
  };
}

/**
 * Creates a seamless 80x80 @ 0.05m micro-voxel cobblestone + mortar + moss grid
 * with 24+ distinct shades, raised stone crowns (y=4), recessed soil mortar (y=2),
 * and periodic tiling across both X and Z (period divides 80 cleanly: 8 & 10).
 */
function buildSeamlessCobbleGrid({ dimX = 80, dimZ = 80, voxelSizeMeters = 0.05 } = {}) {
  const g = new VoxelCraftGrid(dimX, 8, dimZ, { voxelSizeMeters });
  const stonePalette = [
    0x6e6c66, 0x74726b, 0x7b7972, 0x828078,
    0x89877f, 0x908e86, 0x67655f, 0x7f7a70,
    0x857f74, 0x6c6e68, 0x777974, 0x8d8a81,
  ];
  const soilPalette = [0x4b3b2d, 0x524132, 0x453628, 0x594737];
  const mossPalette = [0x4c7a30, 0x578736, 0x62943c, 0x45702b];

  for (let z = 0; z < dimZ; z += 1) {
    const sz = (z + 4) % dimZ;
    const row = Math.floor(sz / 8);
    const lz = sz % 8;
    const xShift = (row & 1) * 4;
    for (let x = 0; x < dimX; x += 1) {
      const sx = (x + 5 + xShift) % dimX;
      const col = Math.floor(sx / 10);
      const lx = sx % 10;

      const isMortar = lz === 0 || lx === 0;
      const isMossPocket = isMortar && ((row + col) % 3 === 0) && (lx === 0 && lz > 2 && lz < 6);

      // Periodic hash for rich color variation that wraps cleanly across x=0/79 and z=0/79
      const tileHash = ((row * 31 + col * 17 + (lx >> 2) * 7 + (lz >> 2) * 13) >>> 0);

      if (isMossPocket) {
        const c = mossPalette[tileHash % mossPalette.length];
        for (let y = 0; y <= 2; y += 1) g.set(x, y, z, c, 'foliage');
      } else if (isMortar) {
        const c = soilPalette[tileHash % soilPalette.length];
        for (let y = 0; y <= 2; y += 1) g.set(x, y, z, c, 'soil');
      } else {
        // Raised stone crown at y=4
        const c = stonePalette[tileHash % stonePalette.length];
        for (let y = 0; y <= 4; y += 1) {
          g.set(x, y, z, y === 4 ? c : soilPalette[0], y === 4 ? 'stone' : 'soil');
        }
      }
    }
  }
  return {
    dimX: g.dimX,
    dimY: g.dimY,
    dimZ: g.dimZ,
    voxelSizeMeters: g.voxelSizeMeters,
    materialKeys: [...g.materialKeys],
    cells: new Uint32Array(g.cells),
  };
}

/**
 * Extracts a real 80x80 @ 0.05m ground bed fixture derived from the authored
 * w7_wonder_c5_bio_rutted_cobble_verge_milestone.js biome wonder (padding its
 * 80x76 organic island edges with matching seamless border columns).
 */
function buildCroppedMilestoneBedFixture() {
  let rawGrid = null;
  const handle = buildRuttedCobbleMilestone('c5_bio_rutted_cobble_verge_milestone', {
    lodLevel: 0,
    inspectGrid(g, part = 'root') {
      if (part === 'root') rawGrid = g;
    },
  });
  try {
    assert.ok(rawGrid, 'Expected VoxelCraftGrid from milestone build()');
    const out = new VoxelCraftGrid(80, 12, 80, { voxelSizeMeters: 0.05 });
    const strideY = rawGrid.dimX * rawGrid.dimZ;

    // Sample the central 64x64 authored road+verge bed (avoiding tall pillar & organic empty margin)
    // and mirror-tile it cleanly to 80x80 so both X and Z borders wrap continuously.
    const srcX0 = 8;
    const srcZ0 = 8;
    const span = 40;
    for (let z = 0; z < 80; z += 1) {
      const mz = z < span ? z : 79 - z;
      const sz = Math.min(rawGrid.dimZ - 1, srcZ0 + mz);
      for (let x = 0; x < 80; x += 1) {
        const mx = x < span ? x : 79 - x;
        const sx = Math.min(rawGrid.dimX - 1, srcX0 + mx);
        let topCell = 0;
        let topY = 0;
        // Cap Y <= 8 to sample ground bed below the milestone pillar
        for (let y = Math.min(8, rawGrid.dimY - 1); y >= 0; y -= 1) {
          const cell = rawGrid.cells[y * strideY + sz * rawGrid.dimX + sx];
          if (cell) {
            topCell = cell;
            topY = y;
            break;
          }
        }
        if (!topCell) {
          topCell = (1 << 24) | 0x4b3b2d;
          topY = 2;
        }
        const rgb = topCell & 0x00ffffff;
        const rawMat = rawGrid.materialKeys[(topCell >>> 24) - 1] ?? 'soil';
        const matKey = (rawMat === 'iron' || rawMat === 'matte_voxel') ? 'soil' : rawMat;
        const clampedY = Math.min(8, Math.max(1, topY));
        for (let y = 0; y <= clampedY; y += 1) {
          out.set(x, y, z, rgb, matKey);
        }
      }
    }
    return {
      dimX: out.dimX,
      dimY: out.dimY,
      dimZ: out.dimZ,
      voxelSizeMeters: out.voxelSizeMeters,
      materialKeys: [...out.materialKeys],
      cells: new Uint32Array(out.cells),
    };
  } finally {
    handle.dispose();
  }
}

test('surface_kit.v1.schema.json parses cleanly and locks all 15 SurfaceZone names', async () => {
  const schemaPath = path.join(repoRoot, 'data/asset_standards/surface_kit.v1.schema.json');
  const schema = JSON.parse(await readFile(schemaPath, 'utf8'));
  assert.equal(schema.properties.schemaVersion.const, 1);
  assert.equal(schema.properties.voxelSizeM.const, 0.05);
  assert.deepEqual(schema.$defs.surfaceZone.enum, [...SURFACE_ZONES]);
  assert.equal(schema.$defs.surfaceZone.enum.length, 15);
});

test('validateSurfaceKitSidecar accepts valid sidecar and rejects schema violations', () => {
  const ok = validateSurfaceKitSidecar(makeValidSidecar());
  assert.equal(ok.valid, true, ok.errors.join('; '));

  const badGrid = validateSurfaceKitSidecar(makeValidSidecar({ grid: [64, 64] }));
  assert.equal(badGrid.valid, false);
  assert.match(badGrid.errors.join(' '), /80, 80/);

  const badPitch = validateSurfaceKitSidecar(makeValidSidecar({ voxelSizeM: 0.0625 }));
  assert.equal(badPitch.valid, false);

  const badZone = validateSurfaceKitSidecar(makeValidSidecar({ zones: ['not_a_zone'] }));
  assert.equal(badZone.valid, false);

  const badFluidMat = validateSurfaceKitSidecar(makeValidSidecar({ semanticMaterials: ['stone', 'water'] }));
  assert.equal(badFluidMat.valid, false);
  assert.match(badFluidMat.errors.join(' '), /fluid placeholder/i);

  const extraProp = validateSurfaceKitSidecar(makeValidSidecar({ unexpectedField: true }));
  assert.equal(extraProp.valid, false);
});

test('validateSurfaceKitGrid rejects wrong size, <12-color flat camo, fluid voxels, and broken seams', () => {
  const sidecar = makeValidSidecar();

  // 1. Wrong grid size (64x64)
  const smallGrid = buildSeamlessCobbleGrid({ dimX: 64, dimZ: 64 });
  const smallCols = extractTopColumns(smallGrid);
  const smallRes = validateSurfaceKitGrid(smallGrid, sidecar, smallCols);
  assert.equal(smallRes.valid, false);
  assert.match(smallRes.errors.join(' '), /80x80/);

  // 2. Flat 2-color camo (<12 distinct RGB shades)
  const camo = new VoxelCraftGrid(80, 4, 80, { voxelSizeMeters: 0.05 });
  for (let z = 0; z < 80; z += 1) {
    for (let x = 0; x < 80; x += 1) {
      camo.set(x, 0, z, ((x + z) & 1) ? 0x707070 : 0x505050, 'stone');
    }
  }
  const camoSnap = {
    dimX: camo.dimX,
    dimY: camo.dimY,
    dimZ: camo.dimZ,
    voxelSizeMeters: camo.voxelSizeMeters,
    materialKeys: [...camo.materialKeys],
    cells: new Uint32Array(camo.cells),
  };
  const camoRes = validateSurfaceKitGrid(camoSnap, sidecar, extractTopColumns(camoSnap));
  assert.equal(camoRes.valid, false);
  assert.match(camoRes.errors.join(' '), />= 12 distinct/);

  // 3. Broken tile_xz wrap seam (x=0 high bright stone vs x=79 low dark soil)
  const broken = buildSeamlessCobbleGrid();
  const strideY = broken.dimX * broken.dimZ;
  for (let z = 0; z < 80; z += 1) {
    // Strip x=79 down to y=0 dark soil while x=0 remains y=4 stone
    for (let y = 1; y < broken.dimY; y += 1) {
      broken.cells[y * strideY + z * 80 + 79] = 0;
    }
    broken.cells[0 * strideY + z * 80 + 79] = (2 << 24) | 0x101010;
  }
  const brokenRes = validateSurfaceKitGrid(broken, sidecar, extractTopColumns(broken));
  assert.equal(brokenRes.valid, false);
  assert.match(brokenRes.errors.join(' '), /Broken X wrap seam/);

  // 4. Forbidden fluid placeholder voxel (dry-shell violation)
  const wet = buildSeamlessCobbleGrid();
  wet.materialKeys.push('water');
  const waterMatId = wet.materialKeys.length;
  wet.cells[4 * strideY + 10 * 80 + 10] = ((waterMatId & 0xff) << 24) | 0x2060a0;
  const wetRes = validateSurfaceKitGrid(wet, sidecar, extractTopColumns(wet));
  assert.equal(wetRes.valid, false);
  assert.match(wetRes.errors.join(' '), /fluid placeholder/i);
});

test('baker rejects arbitrary non-integer resolutions', () => {
  const grid = buildSeamlessCobbleGrid();
  const sidecar = makeValidSidecar();
  assert.throws(
    () => compileSurfaceKit({ grid, sidecar }, { resolution: 256 }),
    /Invalid resolution 256/
  );
});

test('end-to-end compileSurfaceKitBatch bakes 160x160 PNGs, beveled normals, normalized mips, ORMH channels, and deterministic SHA-256', async () => {
  const cobbleGrid = buildSeamlessCobbleGrid();
  const cobbleSidecar = makeValidSidecar({
    id: 'sk_capital_cobble_carriageway_01',
    layerIndex: 0,
  });

  const milestoneGrid = buildCroppedMilestoneBedFixture();
  const milestoneSidecar = makeValidSidecar({
    id: 'sk_rural_rutted_cobble_verge_01',
    zones: ['carriageway', 'shoulder', 'natural'],
    grades: ['rural', 'post'],
    orientation: 'road_sd',
    seamlessMode: 'tile_xz',
    semanticMaterials: ['stone', 'soil', 'foliage'],
    heightRangeMm: [-200, 200],
    layerIndex: 1,
  });

  const tmpA = await mkdtemp(path.join(os.tmpdir(), 'm1-surface-kit-a-'));
  const tmpB = await mkdtemp(path.join(os.tmpdir(), 'm1-surface-kit-b-'));

  try {
    const batchA = await compileSurfaceKitBatch(
      [
        { grid: cobbleGrid, sidecar: cobbleSidecar },
        { grid: milestoneGrid, sidecar: milestoneSidecar },
      ],
      { outDir: tmpA, resolution: 160, writeMips: true }
    );

    const batchB = await compileSurfaceKitBatch(
      [
        { grid: cobbleGrid, sidecar: cobbleSidecar },
        { grid: milestoneGrid, sidecar: milestoneSidecar },
      ],
      { outDir: tmpB, resolution: 160, writeMips: true }
    );

    // 1. Deterministic SHA-256 repeatability across runs
    assert.equal(batchA.manifestSha256, batchB.manifestSha256);
    assert.equal(batchA.compiled.length, 2);
    for (const [relPath, bytesA] of batchA.files.entries()) {
      const bytesB = batchB.files.get(relPath);
      assert.ok(bytesB, `Missing ${relPath} in second run`);
      const shaA = createHash('sha256').update(bytesA).digest('hex');
      const shaB = createHash('sha256').update(bytesB).digest('hex');
      assert.equal(shaA, shaB, `Non-deterministic output for ${relPath}`);
    }

    // Verify --check mode passes against tmpA
    await compileSurfaceKitBatch(
      [
        { grid: cobbleGrid, sidecar: cobbleSidecar },
        { grid: milestoneGrid, sidecar: milestoneSidecar },
      ],
      { outDir: tmpA, resolution: 160, writeMips: true, check: true }
    );

    // 2. Exact 160x160 PNG headers on disk
    const kit0 = batchA.compiled[0];
    for (const mapName of ['albedo', 'normal', 'ormh']) {
      const filePath = path.join(tmpA, batchA.manifest.layers[0].textures[mapName].file);
      const pngBytes = await readFile(filePath);
      const hdr = decodePngHeader(pngBytes);
      assert.equal(hdr.valid, true, `${mapName} PNG header invalid: ${hdr.errors.join('; ')}`);
      assert.equal(hdr.width, 160);
      assert.equal(hdr.height, 160);
      assert.equal(hdr.bitDepth, 8);
      assert.equal(hdr.colorType, 6); // RGBA8
    }

    // 3. Non-flat 1-texel normal bevel vectors at voxel height steps
    // In buildSeamlessCobbleGrid: for z=0..3, sz=(z+4)%80 => row=0, xShift=0, lz=4..7 (stone).
    //   sx=(x+5)%80 => x=5 has lx=0 (recessed mortar, y=2), x=6 has lx=1 (raised stone, y=4).
    //   So voxel (vx=6, vz=2) has its left edge (sx=0 -> px=12, py=4) dropping off to recessed mortar at vx=5!
    //   Meanwhile interior stone voxel (vx=9, vz=1) has flat stone neighbors on all 4 sides -> flat (0, 0, 1).
    const normalRgba = kit0.baked.normal.rgba;
    const decodeNormalAt = (px, py) => {
      const off = (py * 160 + px) * 4;
      const nx = (normalRgba[off] / 255) * 2 - 1;
      const ny = (normalRgba[off + 1] / 255) * 2 - 1;
      const nz = (normalRgba[off + 2] / 255) * 2 - 1;
      return { nx, ny, nz, len: Math.hypot(nx, ny, nz) };
    };

    const bevelEdge = decodeNormalAt(6 * 2 + 0, 2 * 2 + 0); // left edge of raised stone dropping to -X mortar
    const flatCenter = decodeNormalAt(9 * 2 + 0, 1 * 2 + 0); // interior of raised stone block

    assert.ok(bevelEdge.nx < -0.35, `Expected strong -X bevel normal at stone drop-off, got nx=${bevelEdge.nx}`);
    assert.ok(Math.abs(bevelEdge.len - 1.0) < 0.02, `Bevel normal not unit length: ${bevelEdge.len}`);
    assert.ok(Math.abs(flatCenter.nx) < 0.02 && Math.abs(flatCenter.ny) < 0.02 && flatCenter.nz > 0.99,
      `Expected flat (0,0,1) normal on interior stone, got (${flatCenter.nx}, ${flatCenter.ny}, ${flatCenter.nz})`);

    // 4. Valid unit-renormalized normal mip chain across all levels (160 -> 80 -> 40 -> 20 -> 10 -> 5 -> 2 -> 1)
    const normalMips = kit0.baked.normal.mips;
    assert.equal(normalMips.length, 8);
    assert.deepEqual(normalMips.map((m) => m.width), [160, 80, 40, 20, 10, 5, 2, 1]);
    for (const mip of normalMips) {
      for (let i = 0; i < mip.rgba.length; i += 4) {
        const nx = (mip.rgba[i] / 255) * 2 - 1;
        const ny = (mip.rgba[i + 1] / 255) * 2 - 1;
        const nz = (mip.rgba[i + 2] / 255) * 2 - 1;
        const len = Math.hypot(nx, ny, nz);
        assert.ok(
          Math.abs(len - 1.0) < 0.035,
          `Normal mip level ${mip.level} (${mip.width}x${mip.height}) non-unit vector len=${len}`
        );
      }
    }

    // 5. Valid ORMH channels: recessed mortar joints have lower AO (R), higher puddle mask (B), lower height (A)
    const ormhRgba = kit0.baked.ormh.rgba;
    const sampleOrmh = (vx, vz) => {
      const off = (vz * 2 * 160 + vx * 2) * 4;
      return {
        ao: ormhRgba[off],
        rough: ormhRgba[off + 1],
        puddle: ormhRgba[off + 2],
        height: ormhRgba[off + 3],
      };
    };

    const mortarJoint = sampleOrmh(5, 2); // recessed soil joint at y=2 flanked by y=4 stone
    const stoneCrown = sampleOrmh(9, 1);  // raised stone center at y=4

    assert.ok(
      mortarJoint.ao < stoneCrown.ao - 25,
      `Expected recessed mortar AO (${mortarJoint.ao}) < stone crown AO (${stoneCrown.ao})`
    );
    assert.ok(
      mortarJoint.puddle > stoneCrown.puddle + 25,
      `Expected recessed mortar puddle mask (${mortarJoint.puddle}) > stone crown puddle mask (${stoneCrown.puddle})`
    );
    assert.ok(
      mortarJoint.height < stoneCrown.height,
      `Expected recessed mortar relative height (${mortarJoint.height}) < stone crown height (${stoneCrown.height})`
    );

    // 6. Manifest structure ready for Godot 4.7 Texture2DArray + Rust lookup
    assert.equal(batchA.manifest.filterTarget, 'filter_nearest_mipmap_anisotropic');
    assert.equal(batchA.manifest.textureArrays.surface_albedo.layers.length, 2);
    assert.equal(batchA.manifest.textureArrays.surface_normal.renormalizedMips, true);
    assert.deepEqual(batchA.manifest.zoneLookup.carriageway, [0, 1]);
    assert.deepEqual(batchA.manifest.zoneLookup.natural, [1]);
  } finally {
    await rm(tmpA, { recursive: true, force: true });
    await rm(tmpB, { recursive: true, force: true });
  }
});

test('loadSurfaceKitModule loads a standalone JS surface kit module and compiles at 320x320', async () => {
  const tmpDir = await mkdtemp(path.join(os.tmpdir(), 'm1-surface-kit-mod-'));
  const kernelUrl = new URL('../src/core/VoxelCraftKernel.js', import.meta.url).href;
  const modPath = path.join(tmpDir, 'sk_test_plaza_hub.mjs');

  const moduleSource = `
import { VoxelCraftGrid } from ${JSON.stringify(kernelUrl)};

export const entryId = 'sk_test_plaza_hub_01';
export const surfaceKit = {
  schemaVersion: 1,
  id: entryId,
  sizeM: [4, 4],
  grid: [80, 80],
  voxelSizeM: 0.05,
  zones: ['plaza', 'crossing'],
  grades: ['ceremonial'],
  orientation: 'polar_plaza',
  seamlessMode: 'hub_4way',
  edgeCodes: ['P1', 'P1', 'P1', 'P1'],
  semanticMaterials: ['ashlar', 'soil'],
  heightRangeMm: [-100, 100],
  supportsWetness: true,
  supportsSnow: true,
  layerIndex: 3,
};

export function buildVisual(ctx = {}) {
  const g = new VoxelCraftGrid(80, 6, 80, { voxelSizeMeters: 0.05 });
  const palette = [
    0x9a968c, 0xa29e94, 0x8f8b82, 0x969288,
    0xaba79d, 0x88847b, 0x9f9b91, 0x928e85,
    0xa6a298, 0x8c887f, 0x9c988e, 0xa8a49a,
  ];
  for (let z = 0; z < 80; z += 1) {
    const dz = Math.min(z, 79 - z);
    for (let x = 0; x < 80; x += 1) {
      const dx = Math.min(x, 79 - x);
      const isSeam = (dx % 10 === 0) || (dz % 10 === 0);
      // 4-way symmetric tone index: depends only on unordered pair {dx, dz}
      const lo = Math.min(dx, dz);
      const hi = Math.max(dx, dz);
      const color = isSeam ? 0x52483c : palette[(lo * 3 + hi * 5) % palette.length];
      const top = isSeam ? 2 : 3;
      const mat = isSeam ? 'soil' : 'ashlar';
      for (let y = 0; y <= top; y += 1) {
        g.set(x, y, z, color, mat);
      }
    }
  }
  if (typeof ctx.inspectGrid === 'function') ctx.inspectGrid(g, 'root');
  return { assetId: entryId, grid: g, dispose() {} };
}
`;

  try {
    await writeFile(modPath, moduleSource, 'utf8');
    const loaded = await loadSurfaceKitModule(modPath);
    const compiled = compileSurfaceKit(loaded, { resolution: 320 });
    assert.equal(compiled.baked.resolution, 320);
    assert.equal(compiled.baked.texelsPerVoxel, 4);
    const hdr = decodePngHeader(compiled.baked.albedo.png);
    assert.equal(hdr.valid, true);
    assert.equal(hdr.width, 320);
    assert.equal(hdr.height, 320);
    assert.equal(compiled.baked.normal.mips.length, 9);
  } finally {
    await rm(tmpDir, { recursive: true, force: true });
  }
});
