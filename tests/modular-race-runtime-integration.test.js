/**
 * @file tests/modular-race-runtime-integration.test.js
 * Wave 3B-2 runtime integration tests for the 5 modular race anatomy and ornament
 * suites wired into `RaceAppearanceAdapter.js`, `CharacterAssembler.js`, and
 * `_modular_race_runtime.js` across all 7 covered races in both `sculpted_c3` and
 * `planar_noir` face styles.
 *
 * Verifies:
 *   - 14 live `CharacterAssembler` builds (7 races x 2 face styles) with non-zero
 *     modular overlay voxel counts, distinct style silhouettes, 1 connected component,
 *     0 floating voxels, 0 `matte_voxel`, intact `eye_cornea` sockets, and finite buffers
 *   - Dwarf `metalVariant` routing (`copperanvil_bronze` vs `deepforge_gold`)
 *   - Gnome `hideWithHat` occlusion on hat/helmet equip, unequip, bald-with-hat,
 *     `headwearMode: 'fur_cap'`, explicit `recipe.hideWithHat`, and standalone builds
 *   - Standalone `_modular_race_runtime.js` overlay invocation across all 7 races
 *     (`modular_v2`, `modular_v2_base_body`, `modular_v2_hat_off`)
 *   - Static hygiene: zero `three` imports in packs, zero `matte_voxel` literals,
 *     zero spaced middots, zero Unicode emoji
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  MODULAR_RACE_OVERLAY_MODULES,
  SPECIES_SCULPT_SPLIT_MODULES,
  adaptRaceAppearance,
  getModularRaceOverlaySpec,
  inspectModularRaceOverlayParity,
} from '../src/avatar/RaceAppearanceAdapter.js';
import {
  buildCharacter,
  countLiveSceneNodes,
  createStudioSceneNode,
  disposeCharacter,
  equipCharacterGarment,
  patchCharacterAppearance,
  unequipCharacterGarment,
} from '../src/avatar/CharacterAssembler.js';
import {
  computeColorBlindOccupancyHash,
  extractOccupancy,
} from '../scripts/engineering/lib/garment-shape-audit.mjs';
import { detectThreeImports, scanPackThreeImports } from '../scripts/engineering/check-no-new-pack-three.mjs';
import { auditPackJsSource } from '../scripts/engineering/validate-asset-packs.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..');

const EMOJI_RE = /(?:\p{Extended_Pictographic}|[\u{1F1E6}-\u{1F1FF}]|\uFE0F|\u20E3)/u;
const SPACED_MIDDOT = ' \u00b7 ';
const MATTE_LITERAL_RE = /['"]matte_voxel['"]/;

const OVERLAY_RACES = Object.freeze([
  {
    raceId: 'c2_rc_race_ironthorn_half_orc',
    modulePath: 'src/content/packs/races_classes/modular_parts/half_orc_parts.js',
    sculptorExport: 'sculptHalfOrcParts',
    standaloneModulePath: 'src/content/packs/races_classes/standalone/race_ironthorn_half_orc.js',
    expectedParts: ['species_module_half_orc_tusks', 'species_module_half_orc_brow_scars'],
  },
  {
    raceId: 'c2_rc_race_underdark_drow',
    modulePath: 'src/content/packs/races_classes/modular_parts/underdark_drow_parts.js',
    sculptorExport: 'sculptUnderdarkDrowParts',
    standaloneModulePath: 'src/content/packs/races_classes/standalone/race_underdark_drow.js',
    expectedParts: ['species_module_drow_swept_ears', 'species_module_drow_house_ear_cuffs'],
  },
  {
    raceId: 'c2_rc_race_astral_high_elf',
    modulePath: 'src/content/packs/races_classes/modular_parts/elven_ears_parts.js',
    sculptorExport: 'sculptHighElfStarEars',
    standaloneModulePath: 'src/content/packs/races_classes/standalone/race_astral_high_elf.js',
    expectedParts: ['species_module_high_elf_star_ears'],
  },
  {
    raceId: 'c2_rc_race_wood_elf',
    modulePath: 'src/content/packs/races_classes/modular_parts/elven_ears_parts.js',
    sculptorExport: 'sculptWoodElfLeafEars',
    standaloneModulePath: 'src/content/packs/races_classes/standalone/race_wood_elf.js',
    expectedParts: ['species_module_wood_elf_leaf_ears'],
  },
  {
    raceId: 'c2_rc_race_clockwork_rock_gnome',
    modulePath: 'src/content/packs/races_classes/modular_parts/gnome_clockwork_parts.js',
    sculptorExport: 'sculptGnomeClockworkParts',
    standaloneModulePath: 'src/content/packs/races_classes/standalone/race_clockwork_rock_gnome.js',
    expectedParts: ['species_module_gnome_rounded_point_ears', 'species_module_gnome_forehead_goggles'],
    respectsHideWithHat: true,
  },
  {
    raceId: 'c2_rc_race_copperanvil_shield_dwarf',
    modulePath: 'src/content/packs/races_classes/modular_parts/dwarven_braid_parts.js',
    sculptorExport: 'sculptDwarvenBraidParts',
    standaloneModulePath: 'src/content/packs/races_classes/standalone/race_copperanvil_shield_dwarf.js',
    expectedParts: ['species_module_dwarven_beard_clasps', 'species_module_dwarven_rune_brow_beads'],
    expectedMetalVariant: 'copperanvil_bronze',
  },
  {
    raceId: 'c2_rc_race_deepforge_gold_dwarf',
    modulePath: 'src/content/packs/races_classes/modular_parts/dwarven_braid_parts.js',
    sculptorExport: 'sculptDwarvenBraidParts',
    standaloneModulePath: 'src/content/packs/races_classes/standalone/race_deepforge_gold_dwarf.js',
    expectedParts: ['species_module_dwarven_beard_clasps', 'species_module_dwarven_rune_brow_beads'],
    expectedMetalVariant: 'deepforge_gold',
  },
]);

function collectUsedMaterials(grid) {
  const used = new Set();
  for (let i = 0; i < grid.cells.length; i += 1) {
    const v = grid.cells[i];
    if (!v) continue;
    const matIdx = (v >>> 24) - 1;
    if (matIdx >= 0 && matIdx < grid.materialKeys.length) {
      used.add(grid.materialKeys[matIdx]);
    }
  }
  return used;
}

function assertValidFiniteBuffers(assetHandle, label) {
  const buffers = assetHandle?.object3D?.buffers || [];
  assert.ok(buffers.length > 0, `${label}: expected non-empty mesh buffers`);
  let totalVerts = 0;
  for (const buf of buffers) {
    assert.ok(buf.positions && buf.positions.length > 0, `${label}: buffer ${buf.materialKey} empty positions`);
    for (let i = 0; i < buf.positions.length; i += 1) {
      assert.ok(Number.isFinite(buf.positions[i]), `${label}: buffer ${buf.materialKey} non-finite position at ${i}`);
    }
    if (buf.normals) {
      for (let i = 0; i < buf.normals.length; i += 1) {
        assert.ok(Number.isFinite(buf.normals[i]), `${label}: buffer ${buf.materialKey} non-finite normal at ${i}`);
      }
    }
    totalVerts += buf.positions.length / 3;
  }
  assert.ok(totalVerts > 100, `${label}: unexpectedly few vertices (${totalVerts})`);
  return totalVerts;
}

test('static hygiene and pack audit pass for Wave 3B-2 integration files', () => {
  const checkedFiles = [
    'src/avatar/RaceAppearanceAdapter.js',
    'src/avatar/CharacterAssembler.js',
    'src/content/packs/races_classes/modular_parts/_modular_race_runtime.js',
    'tests/modular-race-runtime-integration.test.js',
  ];

  for (const rel of checkedFiles) {
    const abs = path.join(REPO_ROOT, rel);
    const src = fs.readFileSync(abs, 'utf8');
    assert.equal(src.includes(SPACED_MIDDOT), false, `${rel} contains spaced middot`);
    assert.equal(EMOJI_RE.test(src), false, `${rel} contains Unicode emoji`);
    assert.deepEqual(detectThreeImports(src), [], `${rel} must not import three`);
    if (rel.startsWith('src/content/packs/')) {
      const relFromPacks = rel.slice('src/content/packs/'.length);
      const violations = auditPackJsSource(src, relFromPacks, { repoRoot: REPO_ROOT, repoRelPath: rel });
      assert.deepEqual(violations, [], `${rel} pack violations: ${JSON.stringify(violations)}`);
    }
  }

  // Ensure modular runtime does not emit matte_voxel literals in overlay path
  const runtimeSrc = fs.readFileSync(
    path.join(REPO_ROOT, 'src/content/packs/races_classes/modular_parts/_modular_race_runtime.js'),
    'utf8'
  );
  assert.equal(MATTE_LITERAL_RE.test(runtimeSrc), false, '_modular_race_runtime.js must not reference matte_voxel');

  const gate = scanPackThreeImports({ rootDir: REPO_ROOT });
  assert.equal(gate.ok, true);
  assert.equal(gate.violationCount, 0);
});

test('RaceAppearanceAdapter registers all 7 modular overlay races without altering 5 split species', async () => {
  // Backward compatibility: SPECIES_SCULPT_SPLIT_MODULES stays strictly the 5 needs_sculpt_split races
  assert.equal(Object.keys(SPECIES_SCULPT_SPLIT_MODULES).length, 5);

  const parity = inspectModularRaceOverlayParity();
  assert.equal(parity.totalOverlayRaces, 7);
  assert.equal(parity.standaloneRuntimeWiredCount, 7);
  assert.equal(parity.assemblerProjectionWiredCount, 7);
  assert.equal(parity.totalOverlayPartIds, 12);
  assert.equal(Object.keys(MODULAR_RACE_OVERLAY_MODULES).length, 7);

  for (const cfg of OVERLAY_RACES) {
    const spec = getModularRaceOverlaySpec(cfg.raceId);
    assert.ok(spec, `Missing overlay spec for ${cfg.raceId}`);
    assert.equal(spec.modulePath, cfg.modulePath);
    assert.equal(spec.sculptorExport, cfg.sculptorExport);
    assert.equal(spec.standaloneModulePath, cfg.standaloneModulePath);
    assert.deepEqual([...spec.overlayPartIds], cfg.expectedParts);
    assert.deepEqual([...spec.supportedFaceStyles], ['sculpted_c3', 'planar_noir']);
    assert.equal(spec.respectsHideWithHat, Boolean(cfg.respectsHideWithHat));
    assert.equal(spec.standaloneRuntimeHookWired, true);
    assert.equal(spec.assemblerProjectionWired, true);
    assert.equal(spec.parityStatus, 'standalone_and_assembler_wired');
    if (cfg.expectedMetalVariant) {
      assert.equal(spec.defaultOpts.metalVariant, cfg.expectedMetalVariant);
    }

    const absMod = path.join(REPO_ROOT, spec.modulePath);
    assert.ok(fs.existsSync(absMod), `Missing ${spec.modulePath}`);
    const mod = await import(new URL(`../${spec.modulePath}`, import.meta.url));
    assert.equal(typeof mod[spec.sculptorExport], 'function', `${spec.modulePath} missing ${spec.sculptorExport}`);

    const adapted = adaptRaceAppearance(cfg.raceId);
    assert.equal(adapted.ok, true);
    assert.equal(adapted.modularOverlayParityStatus, 'standalone_and_assembler_wired');
    assert.deepEqual(adapted.modularOverlaySpec, spec);
  }

  assert.equal(getModularRaceOverlaySpec('c2_rc_race_steppe_nomad_human'), null);
});

test('all 7 races assemble cleanly in CharacterAssembler for BOTH sculpted_c3 and planar_noir (14 builds)', () => {
  const scene = createStudioSceneNode('wave3b2_all14_scene', 'Group');
  const handles = [];
  const metrics = [];

  for (const cfg of OVERLAY_RACES) {
    const sigByStyle = {};
    for (const faceStyle of ['sculpted_c3', 'planar_noir']) {
      const adapted = adaptRaceAppearance(cfg.raceId, { faceStyle }, 'bare');
      assert.equal(adapted.ok, true, `adapt failed for ${cfg.raceId} (${faceStyle})`);

      const h = buildCharacter(adapted.projectedRecipe, 'bare', null, { scene, strictRecipe: true });
      handles.push(h);

      const label = `${cfg.raceId}:${faceStyle}`;
      assert.equal(h.recipe.faceStyle, faceStyle);
      assert.equal(h.headMeta.faceStyle, faceStyle);
      assert.equal(h.connectivity26.componentCount, 1, `${label}: expected 1 connected component`);
      assert.equal(h.connectivity26.floatingVoxels, 0, `${label}: expected 0 floating voxels`);

      const usedMats = collectUsedMaterials(h.grid);
      assert.equal(usedMats.has('matte_voxel'), false, `${label}: emitted matte_voxel`);
      assert.equal(usedMats.has('eye_cornea'), true, `${label}: missing eye_cornea channel`);
      assert.equal(h.eyeSockets.length, 2, `${label}: expected 2 eyeSockets`);

      const verts = assertValidFiniteBuffers(h.assetHandle, label);

      // Verify modularParts emitted on both handle & contracts
      const actualIds = h.modularParts.map((m) => m.partId);
      assert.deepEqual(actualIds, cfg.expectedParts, `${label}: handle.modularParts mismatch`);
      assert.deepEqual(
        h.contracts.modularParts.map((m) => m.partId),
        cfg.expectedParts,
        `${label}: contracts.modularParts mismatch`
      );
      for (const part of h.modularParts) {
        assert.ok(part.placedVoxels > 0, `${label}: part ${part.partId} placedVoxels must be > 0`);
        assert.equal(part.overlay, true, `${label}: part ${part.partId} overlay flag`);
        assert.equal(part.faceStyle, faceStyle, `${label}: part ${part.partId} faceStyle`);
        if (cfg.expectedMetalVariant) {
          assert.equal(part.metalVariant, cfg.expectedMetalVariant, `${label}: ${part.partId} metalVariant`);
        }
      }

      sigByStyle[faceStyle] = computeColorBlindOccupancyHash(extractOccupancy(h.grid)).relativeShapeHash;
      metrics.push({
        race: cfg.raceId.replace('c2_rc_race_', ''),
        style: faceStyle,
        verts,
        parts: h.modularParts.map((p) => `${p.partId.replace('species_module_', '')}:${p.placedVoxels}`).join(','),
      });
    }

    assert.notEqual(
      sigByStyle.sculpted_c3,
      sigByStyle.planar_noir,
      `${cfg.raceId}: sculpted_c3 and planar_noir must have distinct 3D geometry`
    );
  }

  // Live style switching preserves overlay parts cleanly
  const switcher = handles[0];
  const r1 = patchCharacterAppearance(switcher, { faceStyle: 'planar_noir' }, { strict: true });
  assert.equal(r1.ok, true);
  assert.deepEqual(switcher.modularParts.map((m) => m.partId), OVERLAY_RACES[0].expectedParts);
  assert.equal(switcher.modularParts.every((m) => m.faceStyle === 'planar_noir' && m.placedVoxels > 0), true);

  const r2 = patchCharacterAppearance(switcher, { faceStyle: 'sculpted_c3' }, { strict: true });
  assert.equal(r2.ok, true);
  assert.equal(switcher.modularParts.every((m) => m.faceStyle === 'sculpted_c3' && m.placedVoxels > 0), true);

  for (const h of handles) {
    const disp = disposeCharacter(h);
    assert.equal(disp.ok, true);
    assert.equal(disp.leakedNodes, 0);
  }
  assert.equal(countLiveSceneNodes(scene), 1, 'Zero leaked nodes after disposing all 14 builds');
  assert.equal(metrics.length, 14);
});

test('gnome forehead goggles propagate hideWithHat cleanly across equip/unequip, bald-with-hat, fur_cap, and explicit recipe override', () => {
  for (const faceStyle of ['sculpted_c3', 'planar_noir']) {
    const gnome = buildCharacter({ raceId: 'c2_rc_race_clockwork_rock_gnome', faceStyle }, 'bare', null, {
      strictRecipe: true,
    });
    const bareGoggles = gnome.modularParts.find((m) => m.partId === 'species_module_gnome_forehead_goggles');
    const bareEars = gnome.modularParts.find((m) => m.partId === 'species_module_gnome_rounded_point_ears');
    assert.equal(bareGoggles.hiddenByHat, false);
    assert.ok(bareGoggles.placedVoxels > 0, `gnome ${faceStyle}: bare goggles voxels`);
    assert.ok(bareEars.placedVoxels > 0, `gnome ${faceStyle}: bare ears voxels`);
    const bareHash = computeColorBlindOccupancyHash(extractOccupancy(gnome.grid)).relativeShapeHash;

    // Equip hat -> goggles suppressed, ears preserved
    const eqRes = equipCharacterGarment(gnome, 'steppe_deel_hat_a');
    assert.equal(eqRes.ok, true);
    const hatGoggles = gnome.modularParts.find((m) => m.partId === 'species_module_gnome_forehead_goggles');
    const hatEars = gnome.modularParts.find((m) => m.partId === 'species_module_gnome_rounded_point_ears');
    assert.equal(hatGoggles.hiddenByHat, true, `gnome ${faceStyle}: hat must suppress goggles`);
    assert.equal(hatGoggles.seam, 'suppressed_by_hat');
    assert.equal(hatGoggles.placedVoxels, 0);
    assert.ok(hatEars.placedVoxels > 0, `gnome ${faceStyle}: ears stay visible with hat`);
    assert.equal(gnome.connectivity26.componentCount, 1);
    assert.equal(gnome.connectivity26.floatingVoxels, 0);
    assert.equal(collectUsedMaterials(gnome.grid).has('matte_voxel'), false);
    assertValidFiniteBuffers(gnome.assetHandle, `gnome:${faceStyle}:with_hat`);

    // Unequip hat -> goggles restored identically
    const unRes = unequipCharacterGarment(gnome, 'steppe_deel_hat_a');
    assert.equal(unRes.ok, true);
    const restGoggles = gnome.modularParts.find((m) => m.partId === 'species_module_gnome_forehead_goggles');
    assert.equal(restGoggles.hiddenByHat, false);
    assert.equal(restGoggles.placedVoxels, bareGoggles.placedVoxels);
    assert.equal(computeColorBlindOccupancyHash(extractOccupancy(gnome.grid)).relativeShapeHash, bareHash);
    disposeCharacter(gnome);

    // Bald gnome wearing hat still suppresses goggles
    const baldHat = buildCharacter(
      { raceId: 'c2_rc_race_clockwork_rock_gnome', faceStyle, hairstyleId: null },
      ['steppe_deel_hat_a'],
      null,
      { strictRecipe: true }
    );
    const baldGoggles = baldHat.modularParts.find((m) => m.partId === 'species_module_gnome_forehead_goggles');
    assert.equal(baldGoggles.hiddenByHat, true);
    assert.equal(baldGoggles.placedVoxels, 0);
    disposeCharacter(baldHat);

    // Falconer fur_cap mode maps to mount slot 'hat' and suppresses goggles
    const furCap = buildCharacter(
      { raceId: 'c2_rc_race_clockwork_rock_gnome', faceStyle },
      { pieces: ['steppe_falconer_headband_b'], headwearMode: 'fur_cap' },
      null,
      { strictRecipe: true }
    );
    const furGoggles = furCap.modularParts.find((m) => m.partId === 'species_module_gnome_forehead_goggles');
    assert.equal(furGoggles.hiddenByHat, true);
    assert.equal(furGoggles.placedVoxels, 0);
    disposeCharacter(furCap);

    // Explicit hideWithHat recipe option suppresses goggles on bare gnome
    const explicitHide = buildCharacter(
      { raceId: 'c2_rc_race_clockwork_rock_gnome', faceStyle, hideWithHat: true },
      'bare',
      null,
      { strictRecipe: true }
    );
    const expGoggles = explicitHide.modularParts.find((m) => m.partId === 'species_module_gnome_forehead_goggles');
    assert.equal(expGoggles.hiddenByHat, true);
    assert.equal(expGoggles.placedVoxels, 0);
    disposeCharacter(explicitHide);
  }
});

test('standalone _modular_race_runtime.js mounts modular overlays non-destructively across all 7 races', async () => {
  for (const cfg of OVERLAY_RACES) {
    const { ASSET_ENTRY } = await import(new URL(`../${cfg.standaloneModulePath}`, import.meta.url));
    for (const variant of ['modular_v2', 'modular_v2_base_body', 'modular_v2_hat_off']) {
      let rootGrid;
      const handle = ASSET_ENTRY.buildVisual({
        styleVariant: variant,
        inspectGrid(g, part) {
          if (part === 'root') rootGrid = g;
        },
      });
      try {
        const label = `standalone:${cfg.raceId}:${variant}`;
        assert.ok(rootGrid, `${label}: missing root grid`);
        assert.equal(handle.connectivity26.componentCount, 1, `${label}: expected 1 connected component`);
        assert.equal(handle.connectivity26.floatingVoxels, 0, `${label}: expected 0 floating voxels`);
        const usedMats = collectUsedMaterials(rootGrid);
        assert.equal(usedMats.has('matte_voxel'), false, `${label}: emitted matte_voxel`);
        assert.equal(usedMats.has('eye_cornea'), true, `${label}: missing eye_cornea`);
        assertValidFiniteBuffers(handle, label);

        const actualIds = handle.modularParts.map((m) => m.partId);
        assert.deepEqual(actualIds, cfg.expectedParts, `${label}: modularParts mismatch`);
        for (const part of handle.modularParts) {
          if (cfg.respectsHideWithHat && part.partId === 'species_module_gnome_forehead_goggles' && variant === 'modular_v2') {
            assert.equal(part.hiddenByHat, true, `${label}: gnome diadem/hat should suppress goggles`);
            assert.equal(part.placedVoxels, 0);
          } else {
            assert.ok(part.placedVoxels > 0, `${label}: part ${part.partId} placedVoxels must be > 0`);
          }
          if (cfg.expectedMetalVariant) {
            assert.equal(part.metalVariant, cfg.expectedMetalVariant);
          }
        }
      } finally {
        handle.dispose();
      }
    }
  }
});
