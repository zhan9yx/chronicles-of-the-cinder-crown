/**
 * @file tests/modular-race-parts-wave3.test.js
 * Wave 3B-1 unit and integration tests for modular race anatomy and ornament parts:
 *   - half_orc_parts.js
 *   - underdark_drow_parts.js
 *   - elven_ears_parts.js
 *   - gnome_clockwork_parts.js
 *   - dwarven_braid_parts.js
 *
 * Verifies dual face-style support (`sculpted_c3` and `planar_noir`), non-zero voxel
 * placement, exact left/right X mirror symmetry, zero overwrite of occupied voxels,
 * 26-connectivity (zero floating voxels), zero `matte_voxel`, zero `three` imports,
 * zero spaced middots, zero Unicode emoji, and `opts.hideWithHat` suppression.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  HUMANOID_MATERIAL_KEYS,
  VOXEL_SIZE_METERS,
  VoxelCraftGrid,
  analyzeConnectivity26,
  buildBodyCage,
  createMeterVoxelBrush,
  sculptReusableHumanoidCore,
} from '../src/avatar/ReusableHumanoidAnatomyCore.js';
import { sculptHeadModule } from '../src/avatar/HeadModule.js';
import { computeSteppeCanvasLayout } from '../src/avatar/SteppeNomadBody.js';

import {
  sculptHalfOrcBrowScars,
  sculptHalfOrcParts,
  sculptHalfOrcTusks,
} from '../src/content/packs/races_classes/modular_parts/half_orc_parts.js';
import {
  sculptDrowHouseEarCuffs,
  sculptDrowSweptEars,
  sculptUnderdarkDrowParts,
} from '../src/content/packs/races_classes/modular_parts/underdark_drow_parts.js';
import {
  sculptElvenEarParts,
  sculptHighElfStarEars,
  sculptWoodElfLeafEars,
} from '../src/content/packs/races_classes/modular_parts/elven_ears_parts.js';
import {
  sculptGnomeClockworkParts,
  sculptGnomeForeheadGoggles,
  sculptGnomeRoundedPointEars,
} from '../src/content/packs/races_classes/modular_parts/gnome_clockwork_parts.js';
import {
  sculptDwarvenBeardClasps,
  sculptDwarvenBraidParts,
  sculptDwarvenRuneBrowBeads,
} from '../src/content/packs/races_classes/modular_parts/dwarven_braid_parts.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..');

const PART_FILES = [
  'src/content/packs/races_classes/modular_parts/half_orc_parts.js',
  'src/content/packs/races_classes/modular_parts/underdark_drow_parts.js',
  'src/content/packs/races_classes/modular_parts/elven_ears_parts.js',
  'src/content/packs/races_classes/modular_parts/gnome_clockwork_parts.js',
  'src/content/packs/races_classes/modular_parts/dwarven_braid_parts.js',
];

function createHeadRig({ raceId, faceStyle, facePresetId = 'steppe_heroic_01', skinToneHex = 0xdca57c, eyeIrisHex = 0x38bdf8 }) {
  const cage = buildBodyCage({ raceId, heightScale: 1.0 });
  const lm = cage.landmarks;
  const dimX = 48;
  const dimY = Math.ceil((lm.headCrownY + 0.24) / VOXEL_SIZE_METERS);
  const dimZ = 48;
  const cx = Math.floor(dimX / 2);
  const cz = Math.floor(dimZ / 2);

  const grid = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: [...HUMANOID_MATERIAL_KEYS],
  });
  const brush = createMeterVoxelBrush(grid, cx, cz, VOXEL_SIZE_METERS);

  const headMeta = sculptHeadModule(brush, {
    faceStyle,
    facePresetId,
    raceId,
    landmarks: lm,
    skinToneHex,
    eyeIrisHex,
    blinkState: 'open',
    expression: 'neutral',
  });

  return { grid, brush, cx, cz, lm, headMeta, faceMetrics: headMeta.faceMetrics };
}

function snapshotGrid(grid) {
  return new Uint32Array(grid.cells);
}

function diffGrid(before, grid, cx, cz) {
  const plane = grid.dimX * grid.dimZ;
  const added = [];
  const overwritten = [];
  const matteId = grid._matIndexByKey?.get('matte_voxel') ?? -1;

  let matteCount = 0;
  for (let i = 0; i < grid.cells.length; i += 1) {
    const prev = before[i];
    const next = grid.cells[i];
    if (prev === next) continue;
    const y = Math.floor(i / plane);
    const rem = i % plane;
    const z = Math.floor(rem / grid.dimX);
    const x = rem % grid.dimX;
    const matId = (next >>> 24) & 0xff;
    const matKey = grid.materialKeys[matId - 1] ?? null;
    if (prev !== 0) {
      overwritten.push({ x: x - cx, y, z: z - cz, prev, next, matKey });
    } else {
      added.push({ x: x - cx, y, z: z - cz, packed: next, color: next & 0xffffff, matId, matKey });
      if (matId === matteId || matKey === 'matte_voxel') matteCount += 1;
    }
  }
  return { added, overwritten, matteCount };
}

function assertMirrorSymmetryX(added, label) {
  const byKey = new Map();
  for (const v of added) {
    byKey.set(`${v.x},${v.y},${v.z}`, v);
  }
  for (const v of added) {
    if (v.x === 0) continue;
    const mirror = byKey.get(`${-v.x},${v.y},${v.z}`);
    assert.ok(mirror, `${label}: missing X-mirror voxel for (${v.x},${v.y},${v.z})`);
    assert.equal(mirror.matKey, v.matKey, `${label}: material mismatch at (${v.x},${v.y},${v.z}) vs mirror`);
    assert.equal(mirror.color, v.color, `${label}: color mismatch at (${v.x},${v.y},${v.z}) vs mirror`);
  }
}

function createMockBrush() {
  const calls = [];
  return {
    calls,
    setM(x, y, z, col, mat) {
      calls.push({ x, y, z, col, mat });
    },
  };
}

function assertNoFloatingAdded(grid, label) {
  const conn = analyzeConnectivity26(grid);
  assert.equal(conn.componentCount, 1, `${label}: expected 1 connected component, got ${conn.componentCount} (floating=${conn.floatingVoxels ?? conn.isolatedCount ?? 0})`);
}

test('static hygiene: zero three imports, zero matte_voxel literals, zero middots, zero emoji', () => {
  const emojiRe = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;
  const middotRe = / \u00b7 /;
  const threeImportRe = /from\s+['"]three['"]|require\(\s*['"]three['"]\s*\)/;
  const matteUseRe = /['"]matte_voxel['"]/;

  for (const rel of PART_FILES) {
    const abs = path.join(REPO_ROOT, rel);
    const src = fs.readFileSync(abs, 'utf8');
    assert.equal(threeImportRe.test(src), false, `${rel} must not import three`);
    assert.equal(matteUseRe.test(src), false, `${rel} must not reference matte_voxel`);
    assert.equal(middotRe.test(src), false, `${rel} must not contain spaced middot`);
    assert.equal(emojiRe.test(src), false, `${rel} must not contain Unicode emoji`);
  }
});

test('mock brush without opts.grid works cleanly for all 5 modules with zero matte_voxel', () => {
  const lm = { chinY: 1.50, headCrownY: 1.74, eyeCenterY: 1.61, earX: 0.095, earY: 1.60, earZ: -0.01, faceFrontZ: 0.10 };
  const cases = [
    ['half_orc_tusks', (b) => sculptHalfOrcTusks(b, lm, { tuskCap: true })],
    ['half_orc_brow', (b) => sculptHalfOrcBrowScars(b, lm, {})],
    ['drow_ears', (b) => sculptDrowSweptEars(b, lm, {})],
    ['drow_cuffs', (b) => sculptDrowHouseEarCuffs(b, lm, {})],
    ['high_elf_ears', (b) => sculptHighElfStarEars(b, lm, {})],
    ['wood_elf_ears', (b) => sculptWoodElfLeafEars(b, lm, {})],
    ['gnome_ears', (b) => sculptGnomeRoundedPointEars(b, lm, {})],
    ['gnome_goggles', (b) => sculptGnomeForeheadGoggles(b, lm, {})],
    ['dwarf_clasps', (b) => sculptDwarvenBeardClasps(b, lm, { metalVariant: 'deepforge' })],
    ['dwarf_temple', (b) => sculptDwarvenRuneBrowBeads(b, lm, { metalVariant: 'copperanvil' })],
  ];

  for (const [name, fn] of cases) {
    const mock = createMockBrush();
    const meta = fn(mock);
    assert.ok(meta.placedVoxels > 0, `${name} should report > 0 placedVoxels without grid`);
    assert.ok(mock.calls.length > 0, `${name} should invoke brush.setM without grid`);
    for (const c of mock.calls) {
      assert.notEqual(c.mat, 'matte_voxel', `${name} must not emit matte_voxel`);
    }
  }
});

test('Half-Orc tusks (plain, iron cap, brass cap) and brow scars in sculpted_c3 and planar_noir', () => {
  for (const faceStyle of ['sculpted_c3', 'planar_noir']) {
    // 1. Plain tusks + brow scars
    const rig = createHeadRig({
      raceId: 'c2_rc_race_ironthorn_half_orc',
      faceStyle,
      facePresetId: 'nordic_square_04',
      skinToneHex: 0x768d68,
      eyeIrisHex: 0xf59e0b,
    });
    const before = snapshotGrid(rig.grid);
    const meta = sculptHalfOrcParts(rig.brush, rig.lm, {
      grid: rig.grid,
      faceStyle,
      faceMetrics: rig.faceMetrics,
      skinToneHex: 0x768d68,
    });
    const diff = diffGrid(before, rig.grid, rig.cx, rig.cz);

    assert.equal(diff.overwritten.length, 0, `half_orc ${faceStyle}: zero overwrites`);
    assert.equal(diff.matteCount, 0, `half_orc ${faceStyle}: zero matte_voxel`);
    assert.ok(meta.modularParts[0].placedVoxels > 0, `half_orc tusks ${faceStyle}`);
    assert.ok(meta.modularParts[1].placedVoxels > 0, `half_orc brow scars ${faceStyle}`);
    assert.equal(diff.added.length, meta.modularParts[0].placedVoxels + meta.modularParts[1].placedVoxels);
    assertMirrorSymmetryX(diff.added, `half_orc ${faceStyle}`);
    assertNoFloatingAdded(rig.grid, `half_orc ${faceStyle}`);

    // 2. Iron tusk cap & brass tusk cap
    for (const [capMode, expectedMat] of [[true, 'forged_metal'], ['brass', 'brass_metal']]) {
      const capRig = createHeadRig({
        raceId: 'c2_rc_race_ironthorn_half_orc',
        faceStyle,
        facePresetId: 'nordic_square_04',
        skinToneHex: 0x768d68,
      });
      const b2 = snapshotGrid(capRig.grid);
      const tMeta = sculptHalfOrcTusks(capRig.brush, capRig.lm, {
        grid: capRig.grid,
        faceStyle,
        faceMetrics: capRig.faceMetrics,
        tuskCap: capMode,
      });
      const d2 = diffGrid(b2, capRig.grid, capRig.cx, capRig.cz);
      assert.equal(d2.overwritten.length, 0);
      assert.equal(d2.matteCount, 0);
      assert.ok(tMeta.capVoxels > 0, `half_orc tuskCap=${capMode} ${faceStyle} should add cap voxels`);
      assert.ok(d2.added.some((v) => v.matKey === expectedMat), `half_orc tuskCap=${capMode} should use ${expectedMat}`);
      assertMirrorSymmetryX(d2.added, `half_orc tuskCap=${capMode} ${faceStyle}`);
      assertNoFloatingAdded(capRig.grid, `half_orc tuskCap=${capMode} ${faceStyle}`);
    }
  }
});

test('Underdark Drow swept ears and silver/violet ear cuffs in sculpted_c3 and planar_noir + hair protection', () => {
  for (const faceStyle of ['sculpted_c3', 'planar_noir']) {
    const rig = createHeadRig({
      raceId: 'c2_rc_race_underdark_drow',
      faceStyle,
      facePresetId: 'steppe_heroic_01',
      skinToneHex: 0x4b435c,
      eyeIrisHex: 0xe11d74,
    });
    const hairY = Math.round((rig.lm.chinY + 0.14) / VOXEL_SIZE_METERS);
    const earAnchor = {
      ...rig.lm,
      earX: rig.faceMetrics.earX,
      earY: rig.faceMetrics.earY,
      earZ: -0.01,
    };
    // Paint a small occupied hair lock flush on the upper temple to prove zero overwrite of hair voxels
    let templeX = 9;
    for (let ax = 15; ax >= 6; ax -= 1) {
      if (rig.grid.isSolid(rig.cx + ax, hairY, rig.cz - 2)) { templeX = ax + 1; break; }
    }
    rig.brush.setV(templeX, hairY, -2, 0xf1f5f9, 'fur');
    rig.brush.setV(-templeX, hairY, -2, 0xf1f5f9, 'fur');

    const before = snapshotGrid(rig.grid);
    const meta = sculptUnderdarkDrowParts(rig.brush, earAnchor, {
      grid: rig.grid,
      faceStyle,
      faceMetrics: rig.faceMetrics,
      skinToneHex: 0x4b435c,
    });
    const diff = diffGrid(before, rig.grid, rig.cx, rig.cz);

    assert.equal(diff.overwritten.length, 0, `drow ${faceStyle}: zero overwrites`);
    assert.equal(diff.matteCount, 0, `drow ${faceStyle}: zero matte_voxel`);
    assert.ok(meta.modularParts[0].placedVoxels > 0, `drow ears ${faceStyle}`);
    assert.ok(meta.modularParts[1].placedVoxels > 0, `drow cuffs ${faceStyle}`);
    assert.ok(diff.added.some((v) => v.matKey === 'forged_metal'), `drow cuffs ${faceStyle} silver filigree`);
    assert.ok(diff.added.some((v) => v.matKey === 'glaze_gem'), `drow cuffs ${faceStyle} violet crystal`);
    assertMirrorSymmetryX(diff.added, `drow ${faceStyle}`);
    assertNoFloatingAdded(rig.grid, `drow ${faceStyle}`);
  }
});

test('Elven ears (High Elf star-wire clip & Wood Elf braided leaf charm) in sculpted_c3 and planar_noir', () => {
  for (const faceStyle of ['sculpted_c3', 'planar_noir']) {
    // High Elf
    const highRig = createHeadRig({
      raceId: 'c2_rc_race_astral_high_elf',
      faceStyle,
      facePresetId: 'elven_refined_05',
      skinToneHex: 0xf2dfd0,
      eyeIrisHex: 0x38bdf8,
    });
    const bHigh = snapshotGrid(highRig.grid);
    const highMeta = sculptElvenEarParts(highRig.brush, highRig.lm, {
      grid: highRig.grid,
      raceId: 'c2_rc_race_astral_high_elf',
      faceStyle,
      faceMetrics: highRig.faceMetrics,
      skinToneHex: 0xf2dfd0,
    });
    const dHigh = diffGrid(bHigh, highRig.grid, highRig.cx, highRig.cz);

    assert.equal(dHigh.overwritten.length, 0, `high_elf ${faceStyle}: zero overwrites`);
    assert.equal(dHigh.matteCount, 0, `high_elf ${faceStyle}: zero matte_voxel`);
    assert.ok(highMeta.modularParts[0].placedVoxels > 0, `high_elf ${faceStyle}`);
    assert.ok(dHigh.added.some((v) => v.matKey === 'forged_metal' || v.matKey === 'brass_metal'));
    assert.ok(dHigh.added.some((v) => v.matKey === 'glaze_gem'));
    assertMirrorSymmetryX(dHigh.added, `high_elf ${faceStyle}`);
    assertNoFloatingAdded(highRig.grid, `high_elf ${faceStyle}`);

    // Wood Elf
    const woodRig = createHeadRig({
      raceId: 'c2_rc_race_wood_elf',
      faceStyle,
      facePresetId: 'elven_refined_05',
      skinToneHex: 0xd8ae88,
      eyeIrisHex: 0x16a34a,
    });
    const bWood = snapshotGrid(woodRig.grid);
    const woodMeta = sculptElvenEarParts(woodRig.brush, woodRig.lm, {
      grid: woodRig.grid,
      raceId: 'c2_rc_race_wood_elf',
      faceStyle,
      faceMetrics: woodRig.faceMetrics,
      skinToneHex: 0xd8ae88,
    });
    const dWood = diffGrid(bWood, woodRig.grid, woodRig.cx, woodRig.cz);

    assert.equal(dWood.overwritten.length, 0, `wood_elf ${faceStyle}: zero overwrites`);
    assert.equal(dWood.matteCount, 0, `wood_elf ${faceStyle}: zero matte_voxel`);
    assert.ok(woodMeta.modularParts[0].placedVoxels > 0, `wood_elf ${faceStyle}`);
    assert.ok(dWood.added.some((v) => v.matKey === 'silk_trim'), `wood_elf ${faceStyle} leaf charm`);
    assert.ok(dWood.added.some((v) => v.matKey === 'tanned_leather'), `wood_elf ${faceStyle} braided cord`);
    assertMirrorSymmetryX(dWood.added, `wood_elf ${faceStyle}`);
    assertNoFloatingAdded(woodRig.grid, `wood_elf ${faceStyle}`);
  }
});

test('Gnome rounded-point ears & forehead goggles (cyan, amber, hideWithHat) in sculpted_c3 and planar_noir', () => {
  for (const faceStyle of ['sculpted_c3', 'planar_noir']) {
    for (const lensTheme of ['cyan', 'amber']) {
      const rig = createHeadRig({
        raceId: 'c2_rc_race_clockwork_rock_gnome',
        faceStyle,
        facePresetId: 'heartland_oval_03',
        skinToneHex: 0xe6c7a8,
        eyeIrisHex: 0x0ea5e9,
      });
      const before = snapshotGrid(rig.grid);
      const meta = sculptGnomeClockworkParts(rig.brush, rig.lm, {
        grid: rig.grid,
        faceStyle,
        faceMetrics: rig.faceMetrics,
        skinToneHex: 0xe6c7a8,
        lensTheme,
      });
      const diff = diffGrid(before, rig.grid, rig.cx, rig.cz);

      assert.equal(diff.overwritten.length, 0, `gnome ${faceStyle} ${lensTheme}: zero overwrites`);
      assert.equal(diff.matteCount, 0, `gnome ${faceStyle} ${lensTheme}: zero matte_voxel`);
      assert.ok(meta.modularParts[0].placedVoxels > 0, `gnome ears ${faceStyle}`);
      assert.ok(meta.modularParts[1].placedVoxels > 0, `gnome goggles ${faceStyle} ${lensTheme}`);
      assert.ok(diff.added.some((v) => v.matKey === 'brass_metal'));
      assert.ok(diff.added.some((v) => v.matKey === 'glaze_gem'));
      assert.ok(diff.added.some((v) => v.matKey === 'tanned_leather'));
      assert.equal(meta.modularParts[1].lensTheme, lensTheme);
      assertMirrorSymmetryX(diff.added, `gnome ${faceStyle} ${lensTheme}`);
      assertNoFloatingAdded(rig.grid, `gnome ${faceStyle} ${lensTheme}`);
    }

    // Hat suppression test: hideWithHat === true places zero goggle voxels and leaves grid untouched
    const hatRig = createHeadRig({
      raceId: 'c2_rc_race_clockwork_rock_gnome',
      faceStyle,
      facePresetId: 'heartland_oval_03',
      skinToneHex: 0xe6c7a8,
    });
    const bHat = snapshotGrid(hatRig.grid);
    const hiddenMeta = sculptGnomeForeheadGoggles(hatRig.brush, hatRig.lm, {
      grid: hatRig.grid,
      faceStyle,
      faceMetrics: hatRig.faceMetrics,
      hideWithHat: true,
    });
    const dHat = diffGrid(bHat, hatRig.grid, hatRig.cx, hatRig.cz);
    assert.equal(hiddenMeta.hiddenByHat, true);
    assert.equal(hiddenMeta.placedVoxels, 0);
    assert.equal(dHat.added.length, 0);
    assert.equal(dHat.overwritten.length, 0);
  }
});

test('Dwarven beard clasps (copperanvil bronze & deepforge gold) and temple braid rings in sculpted_c3 and planar_noir', () => {
  const variants = [
    { raceId: 'c2_rc_race_copperanvil_shield_dwarf', expected: 'copperanvil_bronze' },
    { raceId: 'c2_rc_race_deepforge_gold_dwarf', expected: 'deepforge_gold' },
  ];

  for (const faceStyle of ['sculpted_c3', 'planar_noir']) {
    for (const v of variants) {
      const rig = createHeadRig({
        raceId: v.raceId,
        faceStyle,
        facePresetId: 'hearth_broad_06',
        skinToneHex: 0xd9ad88,
        eyeIrisHex: 0xfbbf24,
      });
      const before = snapshotGrid(rig.grid);
      const meta = sculptDwarvenBraidParts(rig.brush, rig.lm, {
        grid: rig.grid,
        raceId: v.raceId,
        faceStyle,
        faceMetrics: rig.faceMetrics,
      });
      const diff = diffGrid(before, rig.grid, rig.cx, rig.cz);

      assert.equal(diff.overwritten.length, 0, `dwarf ${v.expected} ${faceStyle}: zero overwrites`);
      assert.equal(diff.matteCount, 0, `dwarf ${v.expected} ${faceStyle}: zero matte_voxel`);
      assert.equal(meta.modularParts[0].metalVariant, v.expected);
      assert.equal(meta.modularParts[1].metalVariant, v.expected);
      assert.ok(meta.modularParts[0].placedVoxels > 0, `dwarf clasps ${v.expected} ${faceStyle}`);
      assert.ok(meta.modularParts[1].placedVoxels > 0, `dwarf temple rings ${v.expected} ${faceStyle}`);
      assert.ok(diff.added.some((x) => x.matKey === 'brass_metal'));
      assert.ok(diff.added.some((x) => x.matKey === 'forged_metal'));
      assert.ok(diff.added.some((x) => x.matKey === 'glaze_gem'));
      assertMirrorSymmetryX(diff.added, `dwarf ${v.expected} ${faceStyle}`);
      assertNoFloatingAdded(rig.grid, `dwarf ${v.expected} ${faceStyle}`);
    }
  }
});

test('full ReusableHumanoidAnatomyCore integration: zero overwrites and non-zero voxel placement for all 5 sets', () => {
  const suites = [
    { name: 'half_orc', raceId: 'c2_rc_race_ironthorn_half_orc', fn: (b, lm, opts) => sculptHalfOrcParts(b, lm, { ...opts, tuskCap: true }) },
    { name: 'underdark_drow', raceId: 'c2_rc_race_underdark_drow', fn: sculptUnderdarkDrowParts },
    { name: 'astral_high_elf', raceId: 'c2_rc_race_astral_high_elf', fn: (b, lm, opts) => sculptElvenEarParts(b, lm, { ...opts, raceId: 'c2_rc_race_astral_high_elf' }) },
    { name: 'wood_elf', raceId: 'c2_rc_race_wood_elf', fn: (b, lm, opts) => sculptElvenEarParts(b, lm, { ...opts, raceId: 'c2_rc_race_wood_elf' }) },
    { name: 'rock_gnome', raceId: 'c2_rc_race_clockwork_rock_gnome', fn: sculptGnomeClockworkParts },
    { name: 'shield_dwarf', raceId: 'c2_rc_race_copperanvil_shield_dwarf', fn: (b, lm, opts) => sculptDwarvenBraidParts(b, lm, { ...opts, raceId: 'c2_rc_race_copperanvil_shield_dwarf' }) },
    { name: 'gold_dwarf', raceId: 'c2_rc_race_deepforge_gold_dwarf', fn: (b, lm, opts) => sculptDwarvenBraidParts(b, lm, { ...opts, raceId: 'c2_rc_race_deepforge_gold_dwarf' }) },
  ];

  const report = [];
  for (const s of suites) {
    const bodyCage = buildBodyCage({ raceId: s.raceId, heightScale: 1.0 });
    const lm = bodyCage.landmarks;
    const layout = computeSteppeCanvasLayout(bodyCage, { voxelSizeMeters: VOXEL_SIZE_METERS });
    const grid = new VoxelCraftGrid(layout.dimX, layout.dimY, layout.dimZ, {
      voxelSizeMeters: VOXEL_SIZE_METERS,
      materialKeys: [...HUMANOID_MATERIAL_KEYS],
    });
    const brush = createMeterVoxelBrush(grid, layout.cx, layout.cz, VOXEL_SIZE_METERS);
    const sculpted = sculptReusableHumanoidCore(brush, {
      bodyProfile: bodyCage.bodyProfile || { raceId: s.raceId, heightScale: 1.0 },
      landmarks: lm,
      attireMode: 'under_layer',
      hairstyleId: 'shoulder_waves_04',
      beardId: s.name.includes('dwarf') ? 'braided_twin_02' : 'none',
      earHornAttachmentId: 'human_default',
    });

    const before = snapshotGrid(grid);
    const meta = s.fn(brush, lm, {
      grid,
      faceMetrics: sculpted.headMeta?.faceMetrics,
    });
    const diff = diffGrid(before, grid, layout.cx, layout.cz);

    assert.equal(diff.overwritten.length, 0, `full-body ${s.name}: zero overwrites`);
    assert.equal(diff.matteCount, 0, `full-body ${s.name}: zero matte_voxel`);
    assert.ok(diff.added.length > 0, `full-body ${s.name}: placed > 0 voxels`);
    const conn = analyzeConnectivity26(grid);
    report.push({
      name: s.name,
      added: diff.added.length,
      parts: meta.modularParts.map((p) => `${p.partId}:${p.placedVoxels}`),
      components: conn.componentCount,
    });
  }

  // Diagnostic output visible during test run for coordinator reporting
  for (const r of report) {
    assert.ok(r.added > 0);
  }
});
