/**
 * @file tests/mega-facade-craft-v2.test.js
 * Verification suite for `MegaFacadeCraftV2` kernel fixes and super-large facade helpers in
 * `src/core/VoxelV3SurfaceCraft.js` and §10 of `docs/voxel_v3_skills/21_UNIFIED_ASSET_STANDARD.md`:
 *  1. Zero 45-degree `u = x + z` diagonal stripes on horizontal slabs/decks/roofs/parapets.
 *  2. 100% backward compatibility with all legacy `paint()` callers & all 12 presets.
 *  3. Block-quantized `dressedBlockColor` / `bandedCourseColor` greedy-mesh vertex efficiency.
 *  4. Course-snapped `verticalWeatheringMod` and discrete-tier `recessedReliefColor`.
 *  5. All 7 distinct `FACADE_GRAMMAR_PRESETS`, chromatic richness (>= 5 hue buckets), anti-clone
 *     distinctness, and `createMegaFacadePainter` real-grid build checks.
 *  6. §10 standard doc synchronization and strict text/import hygiene.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { VoxelCraftGrid } from '../src/core/VoxelCraftKernel.js';
import {
  MASTER,
  MEGA_FACADE_STANDARD_LIMITS,
  FACADE_GRAMMAR_PRESETS,
  paint,
  dressedBlockColor,
  verticalWeatheringMod,
  bandedCourseColor,
  recessedReliefColor,
  createMegaFacadePainter,
} from '../src/core/VoxelV3SurfaceCraft.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');

const SPACED_MIDDLE_DOT_RE = /\s\u00b7|\u00b7\s/;
const EMOJI_RE = /(?:\p{Extended_Pictographic}|[\u{1F1E6}-\u{1F1FF}]|\uFE0F|\u20E3)/u;

const EXPECTED_PRESET_IDS = Object.freeze([
  'OPT1_ASHLAR_WEATHERING',
  'OPT2_POLYCHROME_MOSAIC',
  'OPT3_BUTTRESS_IRON_IVY',
  'OPT4_CLASSICAL_COLONNADE_COFFERED',
  'OPT5_MERCANTILE_TIMBER_COPPER',
  'OPT6_BASALT_FORTRESS_AQUEDUCT',
  'OPT7_TRAVERTINE_LATTICE_HANGING_GARDEN',
]);

const LEGACY_12_PRESETS = Object.freeze([
  'ashlar',
  'plaster',
  'timber',
  'endgrain',
  'tile',
  'thatch',
  'metal',
  'silk',
  'fur',
  'feather',
  'scale',
  'glaze',
]);

function luminance(hex) {
  const r = (hex >> 16) & 255;
  const g = (hex >> 8) & 255;
  const b = hex & 255;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function chromaticHueBucketCount(hexList) {
  const buckets = new Set();
  for (const hex of hexList) {
    const r = (hex >> 16) & 255;
    const g = (hex >> 8) & 255;
    const b = hex & 255;
    const mx = Math.max(r, g, b);
    const mn = Math.min(r, g, b);
    const delta = mx - mn;
    if (delta <= 18) continue;
    let h = 0;
    if (mx === r) h = ((g - b) / delta) % 6;
    else if (mx === g) h = (b - r) / delta + 2;
    else h = (r - g) / delta + 4;
    let deg = Math.round(h * 60);
    if (deg < 0) deg += 360;
    buckets.add(Math.floor(deg / 15) % 24);
  }
  return buckets.size;
}

function collectPresetPaletteHexes(preset) {
  const out = [];
  for (const val of Object.values(preset.palette)) {
    if (typeof val === 'number') out.push(val);
    else if (Array.isArray(val)) out.push(...val);
  }
  return out;
}

/**
 * Measure diagonal `x + z = const` invariance ratio on a flat horizontal slab `y = yConst`.
 * A legacy `u = x + z` bug produces 1.000 (100% identical along every 45-degree diagonal).
 * Orthogonal grid / paver layouts stay well below 0.90 AND produce strictly orthogonal transitions.
 */
function measureHorizontalDiagonalInvariance(sampler, yConst, size = 64) {
  let diagPairs = 0;
  let diagEqual = 0;
  for (let z = 1; z < size; z += 1) {
    for (let x = 0; x < size - 1; x += 1) {
      diagPairs += 1;
      if (sampler(x, yConst, z) === sampler(x + 1, yConst, z - 1)) {
        diagEqual += 1;
      }
    }
  }
  return diagEqual / Math.max(1, diagPairs);
}

/**
 * Verify that color transitions across a horizontal slab `y = yConst` are axis-aligned
 * (not sheared diagonally across `x + z`): every vertical transition along `x` occurs at
 * consistent `x` positions within each `z` strip, and `c(x, y, z)` does not depend on `x + z`.
 */
function assertNoDiagonalStripesOnHorizontalDeck(sampler, yConst, label, size = 64) {
  const diagRatio = measureHorizontalDiagonalInvariance(sampler, yConst, size);
  assert.ok(
    diagRatio < 0.94,
    `${label} at y=${yConst}: diagonal x+z invariance too high (${diagRatio.toFixed(4)}), indicates 45-deg stripe bug`
  );

  // Confirm orthogonal axis variation exists along both X and Z
  let xChanges = 0;
  let zChanges = 0;
  for (let z = 0; z < size; z += 1) {
    for (let x = 0; x < size - 1; x += 1) {
      if (sampler(x, yConst, z) !== sampler(x + 1, yConst, z)) xChanges += 1;
    }
  }
  for (let z = 0; z < size - 1; z += 1) {
    for (let x = 0; x < size; x += 1) {
      if (sampler(x, yConst, z) !== sampler(x, yConst, z + 1)) zChanges += 1;
    }
  }
  assert.ok(xChanges > 0, `${label} at y=${yConst}: expected orthogonal block transitions along X`);
  assert.ok(zChanges > 0, `${label} at y=${yConst}: expected orthogonal block transitions along Z`);

  // Under a pure `u = x + z` diagonal stripe bug, moving (+1, -1) NEVER changes color
  // while moving (+1, 0) and (0, +1) change identically. Verify (+1, -1) DOES cross edges!
  let diagChanges = 0;
  for (let z = 1; z < size; z += 1) {
    for (let x = 0; x < size - 1; x += 1) {
      if (sampler(x, yConst, z) !== sampler(x + 1, yConst, z - 1)) diagChanges += 1;
    }
  }
  assert.ok(
    diagChanges > Math.min(xChanges, zChanges) * 0.5,
    `${label} at y=${yConst}: diagonal (+1,-1) changes (${diagChanges}) too small relative to axis changes (${xChanges}, ${zChanges})`
  );
}

test('MFC-1: paint() ashlar and plaster eliminate 45-degree u = x + z diagonal stripes on horizontal slabs', () => {
  const ashlarDefault = paint('ashlar', 0x9b8e7b);
  assertNoDiagonalStripesOnHorizontalDeck(ashlarDefault, 191, 'default paint(ashlar)');
  assertNoDiagonalStripesOnHorizontalDeck(ashlarDefault, 190, 'default paint(ashlar) at y%5===0');

  // Strict rectangular block alignment in default ashlar: every x-edge column is independent of z
  const xEdgesRow0 = [];
  const xEdgesRow1 = [];
  for (let x = 0; x < 63; x += 1) {
    if (ashlarDefault(x, 191, 2) !== ashlarDefault(x + 1, 191, 2)) xEdgesRow0.push(x);
    if (ashlarDefault(x, 191, 5) !== ashlarDefault(x + 1, 191, 5)) xEdgesRow1.push(x);
  }
  assert.deepEqual(xEdgesRow0, xEdgesRow1, 'Default ashlar X block boundaries must stay strictly axis-aligned across Z');

  // Explicit horizontal plane ('xz' / axis 'xz' / 'y')
  const ashlarDeck = paint('ashlar', 0x9b8e7b, { plane: 'xz', blockW: 16, blockD: 12 });
  assertNoDiagonalStripesOnHorizontalDeck(ashlarDeck, 191, 'paint(ashlar, plane:xz)');
  // Explicit xz deck is 100% invariant to y (even at y % 5 === 0)
  for (let x = 0; x < 32; x += 1) {
    for (let z = 0; z < 32; z += 1) {
      assert.equal(ashlarDeck(x, 190, z), ashlarDeck(x, 191, z), 'xz deck must not turn solid mortar on y%courseH===0');
    }
  }

  // Explicit vertical wall planes ('xy' and 'zy') must never turn solid mortar on any orthogonal wall slice
  const ashlarXY = paint('ashlar', 0x9b8e7b, { plane: 'xy', courseH: 8, blockW: 16 });
  const ashlarZY = paint('ashlar', 0x9b8e7b, { plane: 'zy', courseH: 8, blockD: 16 });
  for (let z = 0; z < 32; z += 1) {
    assert.equal(ashlarXY(5, 11, z), ashlarXY(5, 11, 0), 'plane:xy must be invariant across Z');
  }
  for (let x = 0; x < 32; x += 1) {
    assert.equal(ashlarZY(x, 11, 5), ashlarZY(0, 11, 5), 'plane:zy must be invariant across X');
  }

  // Plaster default & explicit xz also free of diagonal x + z stripes
  assertNoDiagonalStripesOnHorizontalDeck(paint('plaster', 0xd6cbb8), 42, 'default paint(plaster)');
  assertNoDiagonalStripesOnHorizontalDeck(paint('plaster', 0xd6cbb8, { axis: 'xz' }), 42, 'paint(plaster, axis:xz)');

  // Timber explicit plane modes work orthogonally without diagonal shear
  const timberDeck = paint('timber', 0x6b472b, { plane: 'xz', plankW: 6, plankLen: 24 });
  assertNoDiagonalStripesOnHorizontalDeck(timberDeck, 12, 'paint(timber, plane:xz)');

  // Direct 5/6-arg paint(kind, base, x, y, z, opts) matches curried form
  assert.equal(
    paint('ashlar', 0x9b8e7b, 17, 191, 23, { plane: 'xz', blockW: 16, blockD: 12 }),
    ashlarDeck(17, 191, 23)
  );
});

test('MFC-2: zero regression to legacy paint() callers, all 12 presets, and VoxelCraftGrid parity', () => {
  assert.equal(MASTER, 'v3_mastercraft');

  // Exact legacy pixel parity for metal at (0, 0, 0) tested by WP-22D-1
  const metal = paint('metal', 0x654321);
  assert.equal(metal(0, 0, 0), 0x734c26);

  // All 12 legacy presets return valid 24-bit integer colors across negative & positive coordinates
  for (const kind of LEGACY_12_PRESETS) {
    const fn = paint(kind, 0x807870);
    for (const [x, y, z] of [[0, 0, 0], [7, 13, 19], [-11, -5, -17], [128, 191, 64]]) {
      const col = fn(x, y, z);
      assert.equal(typeof col, 'number', `paint('${kind}') must return number`);
      assert.ok(Number.isInteger(col) && col >= 0 && col <= 0xffffff, `paint('${kind}') out of 24-bit range: ${col}`);
    }
  }

  // Existing packs passing legacy 3rd-arg options (e.g. courseH, blockW, variance) continue working
  const legacyOptsAshlar = paint('ashlar', 0x8c8478, { courseH: 5, blockW: 11, variance: 0.08 });
  assert.equal(typeof legacyOptsAshlar(12, 18, 24), 'number');

  // Unknown preset throws when sampled (both curried & direct)
  assert.throws(() => paint('unknown_surface_kind_xyz', 0x807870)(0, 0, 0), /Unknown surface/);
  assert.throws(() => paint('unknown_surface_kind_xyz', 0x807870, 0, 0, 0), /Unknown surface/);

  // set vs box parity on VoxelCraftGrid
  const brush = paint('ashlar', 0x7c7468);
  const gSet = new VoxelCraftGrid(8, 8, 8, { voxelSizeMeters: 0.0625 });
  const gBox = new VoxelCraftGrid(8, 8, 8, { voxelSizeMeters: 0.0625 });
  for (let y = 0; y < 8; y += 1) {
    for (let z = 0; z < 8; z += 1) {
      for (let x = 0; x < 8; x += 1) {
        gSet.set(x, y, z, brush, 'ashlar');
      }
    }
  }
  gBox.box(0, 0, 0, 7, 7, 7, brush, 'ashlar');
  assert.deepEqual(gSet.cells, gBox.cells);
});

test('MFC-3: dressedBlockColor block coherence and greedy-meshing vertex reduction >= 35%', () => {
  const pal = [0xc4b092, 0xcfbb9b, 0xb29e81, 0xd4c2a2, 0xbfa98b];
  const mortarHex = 0x5d5548;

  // Interior of every 16x8 stone block on plane:'xy' has 100% uniform color (zero intra-block jitter)
  for (let y = 1; y <= 7; y += 1) {
    const expected = dressedBlockColor(1, y, 0, { palette: pal, mortarHex, plane: 'xy', blockW: 16, courseH: 8 });
    for (let x = 1; x <= 15; x += 1) {
      assert.equal(
        dressedBlockColor(x, y, 0, { palette: pal, mortarHex, plane: 'xy', blockW: 16, courseH: 8 }),
        expected,
        `Intra-block color mismatch at (${x}, ${y}) — breaks greedy meshing`
      );
    }
    // Bed & head mortar joints hit cleanly at y=0 and x=0 on even course
    assert.equal(dressedBlockColor(0, y, 0, { palette: pal, mortarHex, plane: 'xy', blockW: 16, courseH: 8 }), mortarHex);
  }
  assert.equal(dressedBlockColor(5, 0, 0, { palette: pal, mortarHex, plane: 'xy', blockW: 16, courseH: 8 }), mortarHex);

  // Horizontal deck coherence (zero diagonal stripes)
  assertNoDiagonalStripesOnHorizontalDeck(
    (x, y, z) => dressedBlockColor(x, y, z, { palette: pal, mortarHex, plane: 'xz', blockW: 16, blockD: 12 }),
    191,
    'dressedBlockColor(plane:xz)'
  );
  assertNoDiagonalStripesOnHorizontalDeck(
    (x, y, z) => dressedBlockColor(x, y, z, { palette: pal, mortarHex, blockW: 16, courseH: 8 }),
    191,
    'dressedBlockColor(default ortho3d)'
  );

  // Stacked sub-part yOffset continuity: upper part y=0 with yOffset=192 matches world y=192
  for (let x = 0; x < 48; x += 3) {
    assert.equal(
      dressedBlockColor(x, 0, 0, { palette: pal, mortarHex, plane: 'xy', blockW: 16, courseH: 8, yOffset: 192 }),
      dressedBlockColor(x, 192, 0, { palette: pal, mortarHex, plane: 'xy', blockW: 16, courseH: 8, yOffset: 0 }),
      `yOffset continuity mismatch at x=${x}`
    );
  }

  // Greedy-mesher benchmark 1: 96x64x8 wall bay (block-quantized dressedBlockColor vs noisy per-voxel static)
  const gBlock = new VoxelCraftGrid(96, 64, 8, { voxelSizeMeters: 0.0625 });
  const gNoisy = new VoxelCraftGrid(96, 64, 8, { voxelSizeMeters: 0.0625 });
  const blockSampler = (x, y, z) => dressedBlockColor(x, y, z, {
    palette: pal,
    mortarHex,
    plane: 'xy',
    blockW: 16,
    courseH: 8,
  });
  const noisySampler = (x, y, z) => {
    const h = ((x * 73856093) ^ (y * 19349663) ^ (z * 83492791)) >>> 0;
    return pal[h % pal.length];
  };
  gBlock.box(0, 0, 0, 95, 63, 7, blockSampler, 'ashlar');
  gNoisy.box(0, 0, 0, 95, 63, 7, noisySampler, 'ashlar');
  const mBlock = gBlock.meshWithBakedAO({ lodStep: 1 });
  const mNoisy = gNoisy.meshWithBakedAO({ lodStep: 1 });
  const wallReduction = 1 - mBlock.stats.vertexCount / mNoisy.stats.vertexCount;
  assert.ok(
    wallReduction >= 0.35,
    `Expected >= 35% LOD0 vertex reduction vs per-voxel noise, got ${(wallReduction * 100).toFixed(1)}% (${mBlock.stats.vertexCount} vs ${mNoisy.stats.vertexCount})`
  );

  // Greedy-mesher benchmark 2: 64x4x64 horizontal parapet deck (fixed orthogonal paint vs legacy u=x+z diagonal)
  const gFixedDeck = new VoxelCraftGrid(64, 4, 64, { voxelSizeMeters: 0.0625 });
  const gLegacyDiag = new VoxelCraftGrid(64, 4, 64, { voxelSizeMeters: 0.0625 });
  gFixedDeck.box(0, 0, 0, 63, 3, 63, paint('ashlar', 0x9b8e7b), 'ashlar');
  const legacyDiagSampler = (x, y, z) => {
    const u = x + z;
    const course = Math.floor(y / 5);
    const seam = (((u + course * 7) % 14) + 14) % 14;
    return seam === 0 ? 0x554e45 : pal[Math.floor((u + course * 7) / 14) % pal.length];
  };
  gLegacyDiag.box(0, 0, 0, 63, 3, 63, legacyDiagSampler, 'ashlar');
  const mFixed = gFixedDeck.meshWithBakedAO({ lodStep: 1 });
  const mDiag = gLegacyDiag.meshWithBakedAO({ lodStep: 1 });
  const deckReduction = 1 - mFixed.stats.vertexCount / mDiag.stats.vertexCount;
  assert.ok(
    deckReduction >= 0.50,
    `Expected >= 50% horizontal deck vertex reduction vs legacy x+z diagonals, got ${(deckReduction * 100).toFixed(1)}% (${mFixed.stats.vertexCount} vs ${mDiag.stats.vertexCount})`
  );
});

test('MFC-4: verticalWeatheringMod course-snapping, luminance zoning, and rain/moss coherence', () => {
  const baseHex = 0xc4b092;
  const wallH = 192;
  const courseH = 8;

  // Every y inside the same 8-voxel stone course must share the exact same weathered color
  for (const courseStart of [0, 8, 40, 96, 152, 184]) {
    const expected = verticalWeatheringMod(baseHex, courseStart, wallH, {
      courseH,
      x: 20,
      mossStrength: 0.35,
      rainStreakStrength: 0.35,
    });
    for (let dy = 1; dy < courseH; dy += 1) {
      assert.equal(
        verticalWeatheringMod(baseHex, courseStart + dy, wallH, {
          courseH,
          x: 20,
          mossStrength: 0.35,
          rainStreakStrength: 0.35,
        }),
        expected,
        `Weathering must stay constant within course y=${courseStart}..${courseStart + courseH - 1}`
      );
    }
  }

  // Vertical tonal zoning without horizontal moss/rain variance: plinth < mid < sun-bleached crown
  const plinthCol = verticalWeatheringMod(baseHex, 4, wallH, { courseH, mossStrength: 0, rainStreakStrength: 0 });
  const midCol = verticalWeatheringMod(baseHex, 100, wallH, { courseH, mossStrength: 0, rainStreakStrength: 0 });
  const crownCol = verticalWeatheringMod(baseHex, 188, wallH, { courseH, mossStrength: 0, rainStreakStrength: 0 });

  assert.ok(luminance(plinthCol) < luminance(midCol) - 10, `Plinth (${plinthCol.toString(16)}) must be darker than mid-wall`);
  assert.equal(midCol, baseHex, 'Mid-wall neutral zone should preserve base stone color');
  assert.ok(luminance(crownCol) > luminance(midCol) + 5, `Crown (${crownCol.toString(16)}) must be sun-bleached brighter than mid-wall`);

  // Verify moss triggers in plinth zone and rain streaks trigger below cornice across a 128-voxel span
  let mossHits = 0;
  let rainHits = 0;
  for (let x = 0; x < 128; x += 1) {
    const cPlinth = verticalWeatheringMod(baseHex, 4, wallH, { courseH, x, mossStrength: 0.6, rainStreakStrength: 0 });
    if (cPlinth !== plinthCol) mossHits += 1;
    const cUnderCornice = verticalWeatheringMod(baseHex, 140, wallH, { courseH, x, mossStrength: 0, rainStreakStrength: 0.5 });
    if (cUnderCornice !== midCol) rainHits += 1;
  }
  assert.ok(mossHits > 0, 'Expected quantized moss patches in damp plinth zone');
  assert.ok(rainHits > 0, 'Expected quantized vertical rain streaks below cornice');
});

test('MFC-5: bandedCourseColor polychrome belts and recessedReliefColor discrete depth tiers', () => {
  // Periodic polychrome banding on XY wall produces distinct primary, secondary, and inlaid accent colors
  const seenInlaid = new Set();
  for (let y = 0; y < 32; y += 1) {
    for (let x = 0; x < 48; x += 1) {
      seenInlaid.add(
        bandedCourseColor(x, y, 0, {
          primaryHex: 0xe3d9c5,
          secondaryHex: 0x2f506e,
          accentHex: 0xd9b04c,
          plane: 'xy',
          courseH: 8,
          blockW: 16,
          periodCourses: 4,
          pattern: 'inlaid_key',
        })
      );
    }
  }
  assert.ok(seenInlaid.has(0xd9b04c), 'inlaid_key banding must emit gilded accent emblems');
  assert.ok(seenInlaid.size >= 4, 'bandedCourseColor must emit rich multi-tone banded masonry');

  // Explicit elevation belt overrides periodic pattern cleanly
  const beltCol = bandedCourseColor(4, 66, 0, {
    primaryHex: 0x484d55,
    secondaryHex: 0xb88644,
    accentHex: 0xffd97d,
    plane: 'xy',
    bands: [{ y0: 64, y1: 69, color: 0xb88644, accentColor: 0xffd97d, pattern: 'bronze_band', accentStep: 12 }],
  });
  assert.ok(beltCol === 0xb88644 || beltCol === 0xffd97d, 'Explicit elevation belt must override wall body');

  // Horizontal deck banding has zero diagonal x+z stripes
  assertNoDiagonalStripesOnHorizontalDeck(
    (x, y, z) => bandedCourseColor(x, y, z, {
      primaryHex: 0xe3d9c5,
      secondaryHex: 0x2f506e,
      plane: 'xz',
      blockW: 16,
      blockD: 12,
      periodCourses: 3,
    }),
    191,
    'bandedCourseColor(plane:xz)'
  );

  // recessedReliefColor: zero preserves exact base; negative darkens; positive brightens; stepSize quantizes
  const stone = 0xc4b092;
  assert.equal(recessedReliefColor(stone, 0), stone);
  const r1 = recessedReliefColor(stone, -1, { stepSize: 2 });
  const r2 = recessedReliefColor(stone, -2, { stepSize: 2 });
  const r4 = recessedReliefColor(stone, -4, { stepSize: 2 });
  const rDeep = recessedReliefColor(stone, -20, { stepSize: 2 });
  const p1 = recessedReliefColor(stone, 1, { stepSize: 2 });
  const p2 = recessedReliefColor(stone, 2, { stepSize: 2 });
  const p6 = recessedReliefColor(stone, 6, { stepSize: 2 });

  assert.equal(r1, r2, 'depth -1 and -2 must snap to the same tier for stepSize=2');
  assert.equal(p1, p2, 'depth +1 and +2 must snap to the same tier for stepSize=2');
  assert.ok(luminance(rDeep) < luminance(r4) && luminance(r4) < luminance(r2) && luminance(r2) < luminance(stone));
  assert.ok(luminance(p6) > luminance(p2) && luminance(p2) > luminance(stone));
});

test('MFC-6: all 7 FACADE_GRAMMAR_PRESETS are frozen, distinct, >= 5 chromatic hue buckets, and build cleanly', () => {
  assert.deepEqual(Object.keys(FACADE_GRAMMAR_PRESETS), EXPECTED_PRESET_IDS);
  assert.equal(Object.isFrozen(FACADE_GRAMMAR_PRESETS), true);
  assert.equal(Object.isFrozen(MEGA_FACADE_STANDARD_LIMITS), true);
  assert.equal(MEGA_FACADE_STANDARD_LIMITS.voxelSizeMeters, 0.0625);
  assert.equal(MEGA_FACADE_STANDARD_LIMITS.maxLod0Verts, 330000);

  const wallSignatures = new Set();
  const motifSignatures = new Set();

  for (const id of EXPECTED_PRESET_IDS) {
    const preset = FACADE_GRAMMAR_PRESETS[id];
    assert.equal(preset.id, id);
    assert.equal(Object.isFrozen(preset), true);
    assert.equal(Object.isFrozen(preset.palette), true);
    assert.equal(preset.budgets.voxelSizeMeters, 0.0625);
    assert.ok(preset.budgets.maxLod0Verts <= 330000);
    assert.ok(preset.block.blockW >= 8 && preset.block.courseH >= 4, `${id}: block quantum too small for greedy mesh`);
    assert.ok(preset.relief.minDepthVoxels >= 2 && preset.relief.heroDepthVoxels >= 10, `${id}: weak relief depth target`);
    assert.ok(preset.materials.length >= 6, `${id}: expected rich semantic materials`);
    assert.equal(preset.materials.includes('water'), false, `${id}: static water material forbidden`);
    assert.equal(preset.materials.includes('matte_voxel'), false, `${id}: bare matte_voxel fallback forbidden`);

    const hueBuckets = chromaticHueBucketCount(collectPresetPaletteHexes(preset));
    assert.ok(
      hueBuckets >= 5,
      `${id}: expected >= 5 chromatic hue buckets, got ${hueBuckets}`
    );

    // Anti-clone distinctness: every preset has unique wall palette & motif set
    const wallSig = preset.palette.wall.map((h) => h.toString(16)).join(',');
    const motifSig = [...preset.relief.motifs].sort().join('|');
    assert.equal(wallSignatures.has(wallSig), false, `${id}: duplicate wall palette signature`);
    assert.equal(motifSignatures.has(motifSig), false, `${id}: duplicate architectural motif signature`);
    wallSignatures.add(wallSig);
    motifSignatures.add(motifSig);

    // Smoke-build a 48x48x12 wall + plinth + top deck bay for each preset via createMegaFacadePainter
    const g = new VoxelCraftGrid(48, 48, 12, {
      voxelSizeMeters: 0.0625,
      materialKeys: preset.materials,
    });
    const plinthFn = createMegaFacadePainter(id, { mode: 'plinth', plane: 'xy', wallHeight: 48 });
    const wallFn = createMegaFacadePainter(id, { plane: 'xy', wallHeight: 48 });
    const deckFn = createMegaFacadePainter(id, { mode: 'deck', plane: 'xz' });
    g.box(0, 0, 0, 47, 9, 11, plinthFn, 'stone');
    g.box(0, 10, 0, 47, 45, 11, wallFn, 'ashlar');
    g.box(0, 46, 0, 47, 47, 11, deckFn, 'ashlar');
    const meshed = g.meshWithBakedAO({ lodStep: 1 });
    assert.ok(meshed.stats.vertexCount > 0 && meshed.stats.vertexCount < 25000, `${id}: unexpected bay vertex count ${meshed.stats.vertexCount}`);
    assert.ok(meshed.stats.distinctColorCount >= 8, `${id}: too few distinct colors (${meshed.stats.distinctColorCount})`);

    // Deck mode must never produce diagonal stripes
    assertNoDiagonalStripesOnHorizontalDeck(deckFn, 47, `${id} deck`);
  }

  assert.throws(() => createMegaFacadePainter('OPT99_DOES_NOT_EXIST'), /Unknown MegaFacadeCraftV2 preset/);
});

test('MFC-7: §10 documentation synchronization and strict character/import hygiene', () => {
  const craftPath = path.join(REPO_ROOT, 'src/core/VoxelV3SurfaceCraft.js');
  const docPath = path.join(REPO_ROOT, 'docs/voxel_v3_skills/21_UNIFIED_ASSET_STANDARD.md');
  const testPath = path.join(REPO_ROOT, 'tests/mega-facade-craft-v2.test.js');

  const craftSrc = fs.readFileSync(craftPath, 'utf8');
  const docSrc = fs.readFileSync(docPath, 'utf8');
  const testSrc = fs.readFileSync(testPath, 'utf8');

  // Strict hygiene across all 3 files: zero spaced middle dot, zero emoji
  for (const [label, content] of [
    ['src/core/VoxelV3SurfaceCraft.js', craftSrc],
    ['docs/voxel_v3_skills/21_UNIFIED_ASSET_STANDARD.md', docSrc],
    ['tests/mega-facade-craft-v2.test.js', testSrc],
  ]) {
    assert.equal(SPACED_MIDDLE_DOT_RE.test(content), false, `Spaced middle-dot found in ${label}`);
    assert.equal(EMOJI_RE.test(content), false, `Emoji found in ${label}`);
  }

  // Zero `three` imports in VoxelV3SurfaceCraft.js
  assert.equal(/\bfrom\s*['"]three(?:\/[^'"]*)?['"]/.test(craftSrc), false, 'VoxelV3SurfaceCraft must remain zero-three');

  // §10 documents all 7 presets, helper APIs, budgets, and anti-clone rules
  for (const needle of [
    '## 10.',
    'MegaFacadeCraftV2',
    '330,000',
    '0.0625',
    'u = x + z',
    'fluidContainers',
    'dressedBlockColor',
    'verticalWeatheringMod',
    'bandedCourseColor',
    'recessedReliefColor',
    'FACADE_GRAMMAR_PRESETS',
    'createMegaFacadePainter',
    'MEGA_FACADE_STANDARD_LIMITS',
    ...EXPECTED_PRESET_IDS,
  ]) {
    assert.ok(docSrc.includes(needle), `21_UNIFIED_ASSET_STANDARD.md missing required §10 clause: ${needle}`);
  }

  // Zero broken relative markdown links in 21_UNIFIED_ASSET_STANDARD.md
  const docDir = path.dirname(docPath);
  for (const m of docSrc.matchAll(/\[[^\]]*\]\(([^)]+)\)/g)) {
    const raw = m[1].trim();
    if (/^(?:https?:|mailto:|#)/i.test(raw)) continue;
    const clean = raw.split('#')[0].split('?')[0];
    if (!clean) continue;
    assert.ok(fs.existsSync(path.resolve(docDir, clean)), `Broken relative link '${raw}' in 21_UNIFIED_ASSET_STANDARD.md`);
  }
});
