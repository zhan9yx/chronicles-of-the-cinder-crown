/**
 * @file tests/species-sculpt-split-parity.test.js
 * Contract verification suite for W4-2 5-race modular sculpt split parity:
 *   1. c2_rc_race_dawn_aasimar (species_module_aasimar_celestial_halo)
 *   2. c2_rc_race_cinder_tiefling (species_module_tiefling_tail_pelvis, dual_ear_horn_slot_coexistence)
 *   3. c2_rc_race_ancient_dragonborn (species_head_module_draconic_snout, species_module_draconic_tail, species_surface_scaled_hide)
 *   4. c2_rc_race_astral_bladekin (species_module_astral_psionic_brow_crest)
 *   5. c2_rc_race_sporelight_myconid_kin (species_head_module_myconid_gill_cap, species_module_fungal_ear_frills, species_surface_bioluminescent_spores)
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import raceProfiles from '../data/characters/race_appearance_profiles.json' with { type: 'json' };
import {
  SPECIES_SCULPT_SPLIT_MODULES,
  adaptRaceAppearance,
  emitModularityGapInventory,
  getSpeciesSculptSplitSpec,
  inspectSpeciesSculptSplitParity,
} from '../src/avatar/RaceAppearanceAdapter.js';
import { computeIrisRelativeLuminance } from '../src/content/packs/races_classes/modular_parts/_modular_race_runtime.js';
import { sculptAasimarCelestialHalo } from '../src/content/packs/races_classes/modular_parts/aasimar_parts.js';
import { buildExportBodyCage } from '../scripts/export/lib/body-cage.mjs';
import {
  classifyBodySurface,
  indexAnatomyGrid,
  measureSpeciesBodyCage,
} from '../scripts/export/wardrobe/bind-fit.mjs';
import { detectThreeImports, scanPackThreeImports } from '../scripts/engineering/check-no-new-pack-three.mjs';
import { scanSourceForCopyAndIp } from '../scripts/engineering/check-copy-and-ip.mjs';
import { auditPackJsSource } from '../scripts/engineering/validate-asset-packs.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');

const EMOJI_RE = /(?:\p{Extended_Pictographic}|[\u{1F1E6}-\u{1F1FF}]|\uFE0F|\u20E3)/u;
const SPACED_MIDDLE_DOT = ' \u00b7 ';

const W4_2_FILES = Object.freeze([
  'src/content/packs/races_classes/modular_parts/_modular_race_runtime.js',
  'src/content/packs/races_classes/modular_parts/aasimar_parts.js',
  'src/content/packs/races_classes/modular_parts/tiefling_parts.js',
  'src/content/packs/races_classes/modular_parts/dragonborn_parts.js',
  'src/content/packs/races_classes/modular_parts/astral_bladekin_parts.js',
  'src/content/packs/races_classes/modular_parts/myconid_kin_parts.js',
  'src/content/packs/races_classes/standalone/race_dawn_aasimar.js',
  'src/content/packs/races_classes/standalone/race_cinder_tiefling.js',
  'src/content/packs/races_classes/standalone/race_ancient_dragonborn.js',
  'src/content/packs/races_classes/standalone/race_astral_bladekin.js',
  'src/content/packs/races_classes/standalone/race_sporelight_myconid_kin.js',
  'src/avatar/RaceAppearanceAdapter.js',
  'tests/species-sculpt-split-parity.test.js',
]);

const EXPECTED_SPLIT_RACES = Object.freeze({
  c2_rc_race_dawn_aasimar: {
    partIds: ['species_module_aasimar_celestial_halo'],
    clothedPartIds: ['species_module_aasimar_celestial_halo', 'species_module_aasimar_shoulder_clasps'],
    pupilStyle: 'glowing_core',
    pupilShape: 'GlowingCore',
    pelvisGuard: false,
    expectedOrganKinds: ['halo'],
    expectedBaseComponents: 2,
    expectedFloating: 1,
  },
  c2_rc_race_cinder_tiefling: {
    partIds: ['species_module_tiefling_tail_pelvis', 'species_module_tiefling_horn_accents', 'dual_ear_horn_slot_coexistence'],
    clothedPartIds: ['species_module_tiefling_tail_pelvis', 'species_module_tiefling_horn_accents', 'dual_ear_horn_slot_coexistence'],
    pupilStyle: 'vertical_slit',
    pupilShape: 'VerticalSlit',
    pelvisGuard: true,
    expectedOrganKinds: ['horns', 'long_ears', 'tail'],
    expectedBaseComponents: 1,
    expectedFloating: 0,
  },
  c2_rc_race_ancient_dragonborn: {
    partIds: ['species_head_module_draconic_snout', 'species_module_draconic_tail', 'species_surface_dorsal_scales', 'species_surface_scaled_hide'],
    clothedPartIds: ['species_head_module_draconic_snout', 'species_module_draconic_tail', 'species_surface_dorsal_scales', 'species_surface_scaled_hide'],
    pupilStyle: 'vertical_slit',
    pupilShape: 'VerticalSlit',
    pelvisGuard: true,
    expectedOrganKinds: ['horns', 'snout', 'tail'],
    expectedBaseComponents: 1,
    expectedFloating: 0,
  },
  c2_rc_race_astral_bladekin: {
    partIds: ['species_module_astral_psionic_brow_crest', 'mark_overlay_astral_forearm_runes'],
    clothedPartIds: ['species_module_astral_psionic_brow_crest', 'mark_overlay_astral_forearm_runes'],
    pupilStyle: 'glowing_core',
    pupilShape: 'GlowingCore',
    pelvisGuard: false,
    expectedOrganKinds: ['long_ears', 'crest'],
    expectedBaseComponents: 1,
    expectedFloating: 0,
  },
  c2_rc_race_sporelight_myconid_kin: {
    partIds: ['species_head_module_myconid_gill_cap', 'species_module_fungal_ear_frills', 'species_surface_bioluminescent_spores'],
    clothedPartIds: ['species_head_module_myconid_gill_cap', 'species_module_fungal_ear_frills', 'species_surface_bioluminescent_spores'],
    pupilStyle: 'glowing_core',
    pupilShape: 'GlowingCore',
    pelvisGuard: false,
    expectedOrganKinds: ['fungal_cap'],
    expectedBaseComponents: 1,
    expectedFloating: 0,
  },
});

function collectUsedMaterials(grid) {
  const used = new Set();
  for (let i = 0; i < grid.cells.length; i += 1) {
    const v = grid.cells[i];
    if (!v) continue;
    used.add(grid.materialKeys[(v >>> 24) - 1]);
  }
  return used;
}

test('W4-2 files pass zero-three, zero-middot, zero-emoji, copy/IP, and pack static gates', () => {
  for (const rel of W4_2_FILES) {
    const abs = path.join(REPO_ROOT, rel);
    assert.equal(fs.existsSync(abs), true, `Missing file: ${rel}`);
    const content = fs.readFileSync(abs, 'utf8');
    assert.equal(content.includes(SPACED_MIDDLE_DOT), false, `${rel} contains spaced middot`);
    assert.equal(EMOJI_RE.test(content), false, `${rel} contains Unicode emoji`);

    const threeHits = detectThreeImports(content);
    assert.equal(threeHits.length, 0, `${rel} contains three imports: ${JSON.stringify(threeHits)}`);

    const copyErrors = scanSourceForCopyAndIp(content, rel).filter((x) => x.severity === 'error');
    assert.equal(copyErrors.length, 0, `${rel} copy/IP errors: ${JSON.stringify(copyErrors)}`);

    if (rel.startsWith('src/content/packs/') && rel.endsWith('.js')) {
      const relFromPacks = rel.slice('src/content/packs/'.length);
      const violations = auditPackJsSource(content, relFromPacks, {
        repoRoot: REPO_ROOT,
        repoRelPath: rel,
      });
      assert.deepEqual(violations, [], `${rel} pack violations: ${JSON.stringify(violations)}`);
    }
  }

  const gate = scanPackThreeImports({ rootDir: REPO_ROOT });
  assert.equal(gate.ok, true);
  assert.equal(gate.violationCount, 0);
});

test('RaceAppearanceAdapter exposes honest 5-race split registry and verifies all 5 are wired in CharacterAssembler', async () => {
  const parity = inspectSpeciesSculptSplitParity();
  assert.equal(parity.totalSpeciesSplitRaces, 5);
  assert.equal(parity.standaloneWiredCount, 5);
  assert.equal(parity.assemblerProjectionWiredCount, 5);
  assert.equal(parity.totalSplitPartIds, 10);

  const expectedIds = Object.keys(EXPECTED_SPLIT_RACES);
  const profileSplitIds = raceProfiles.raceOrder.filter(
    (id) => raceProfiles.races[id].modularity.modularityTier === 'needs_sculpt_split'
  );
  assert.deepEqual(Object.keys(SPECIES_SCULPT_SPLIT_MODULES), profileSplitIds);
  assert.deepEqual(expectedIds, profileSplitIds);

  const gapInv = emitModularityGapInventory({ tier: 'needs_sculpt_split' });
  assert.equal(gapInv.filteredGapCount, 5);

  for (const raceId of expectedIds) {
    const spec = getSpeciesSculptSplitSpec(raceId);
    assert.ok(spec, `Missing split spec for ${raceId}`);
    assert.equal(spec.standaloneSplitWired, true);
    assert.equal(spec.assemblerProjectionWired, true);
    assert.equal(spec.parityStatus, 'standalone_and_assembler_wired');
    assert.ok(fs.existsSync(path.join(REPO_ROOT, spec.modulePath)), `Missing ${spec.modulePath}`);
    assert.ok(fs.existsSync(path.join(REPO_ROOT, spec.standaloneModulePath)), `Missing ${spec.standaloneModulePath}`);

    const mod = await import(new URL(`../${spec.modulePath}`, import.meta.url));
    assert.equal(typeof mod[spec.sculptorExport], 'function', `${spec.modulePath} missing ${spec.sculptorExport}`);

    const gap = gapInv.legacyRaceGaps.find((g) => g.raceId === raceId);
    assert.equal(gap.standaloneSplitWired, true);
    assert.equal(gap.standaloneSplitModulePath, spec.modulePath);
    assert.equal(gap.assemblerProjectionWired, true);
    assert.equal(gap.speciesSplitParityStatus, 'standalone_and_assembler_wired');

    const strict = adaptRaceAppearance(raceId, {}, null, { strictSpeciesFidelity: true });
    assert.equal(strict.ok, true);
    assert.equal(strict.speciesSplitSpec?.standaloneSplitWired, true);
    assert.equal(strict.speciesSplitSpec?.assemblerProjectionWired, true);
    assert.equal(strict.speciesSplitParityStatus, 'standalone_and_assembler_wired');
    assert.ok(strict.speciesSplitSpec);

    const adapted = adaptRaceAppearance(raceId);
    assert.equal(adapted.ok, true);
    assert.equal(adapted.speciesSplitParityStatus, 'standalone_and_assembler_wired');
    assert.deepEqual(adapted.speciesSplitSpec, spec);
  }
});

test('all 5 standalone races emit real modular split parts, zero matte_voxel, crisp eyes, and protected feature guards', async () => {
  for (const [raceId, expectCfg] of Object.entries(EXPECTED_SPLIT_RACES)) {
    const profile = raceProfiles.races[raceId];
    const { ASSET_ENTRY } = await import(new URL(`../${profile.standaloneModulePath}`, import.meta.url));
    assert.equal(ASSET_ENTRY.id, raceId);

    // Explicitly select the 10mm modular_v2 variants (default buildVisual now routes to v7).
    for (const [label, opts, expectedParts] of [
      ['base_body', { styleVariant: 'modular_v2_base_body', outfitId: 'base_body' }, expectCfg.partIds],
      ['clothed', { styleVariant: 'modular_v2' }, expectCfg.clothedPartIds],
    ]) {
      let grid;
      const handle = ASSET_ENTRY.buildVisual({
        lod: 0,
        ...opts,
        inspectGrid(g, part) {
          if (part === 'root') grid = g;
        },
      });
      try {
        assert.ok(grid, `${raceId} ${label} did not expose root grid`);
        const usedMats = collectUsedMaterials(grid);
        assert.equal(usedMats.has('matte_voxel'), false, `${raceId} ${label} leaked matte_voxel`);
        assert.equal(handle.bounds.min.y, 0, `${raceId} ${label} foot grounding minY must be 0`);
        assert.equal(handle.connectivity26.componentCount, expectCfg.expectedBaseComponents, `${raceId} ${label} componentCount`);
        assert.equal(handle.floatingAccentParts.length, expectCfg.expectedFloating, `${raceId} ${label} floatingAccentParts`);

        // Crisp 17-race pupil & iris luminance preservation
        assert.equal(handle.eyeSockets.length, 2, `${raceId} ${label} eyeSockets`);
        for (const eye of handle.eyeSockets) {
          assert.equal(eye.pupilStyle, expectCfg.pupilStyle, `${raceId} ${label} ${eye.id} pupilStyle`);
          assert.equal(eye.pupilShape, expectCfg.pupilShape, `${raceId} ${label} ${eye.id} pupilShape`);
          assert.ok(
            computeIrisRelativeLuminance(eye.irisHex) >= 0.35,
            `${raceId} ${label} ${eye.id} iris too dark: ${eye.irisHex}`
          );
        }

        // Real modular split metadata emitted on assembled handle
        const actualParts = handle.modularParts.map((m) => m.partId);
        assert.deepEqual(actualParts, expectedParts, `${raceId} ${label} modularParts`);

        if (raceId === 'c2_rc_race_ancient_dragonborn') {
          const scaled = handle.surfaceMaterialOverlays.find((o) => o.partId === 'species_surface_scaled_hide');
          assert.ok(scaled, 'dragonborn must expose species_surface_scaled_hide overlay');
          assert.equal(scaled.materialKey, 'scale');
          const snout = handle.modularParts.find((m) => m.partId === 'species_head_module_draconic_snout');
          const tail = handle.modularParts.find((m) => m.partId === 'species_module_draconic_tail');
          assert.ok(snout.placedVoxels > 0, 'dragonborn snout placedVoxels > 0');
          assert.ok(tail.placedVoxels > 0 && tail.bone === 'tail.root', 'dragonborn tail bound to tail.root');
        }

        if (raceId === 'c2_rc_race_astral_bladekin') {
          const brow = handle.modularParts.find((m) => m.partId === 'species_module_astral_psionic_brow_crest');
          const runes = handle.surfaceMaterialOverlays.find((o) => o.partId === 'mark_overlay_astral_forearm_runes');
          assert.ok(brow.placedVoxels > 0 && brow.bone === 'head', 'bladekin brow crest placedVoxels > 0');
          assert.ok(runes && runes.clothingOcclusionAware === true, 'bladekin forearm runes occlusion-aware');
        }

        if (raceId === 'c2_rc_race_sporelight_myconid_kin') {
          assert.equal(handle.contracts.components.hair, null, 'myconid must not mount human hair');
          const cap = handle.modularParts.find((m) => m.partId === 'species_head_module_myconid_gill_cap');
          const frills = handle.modularParts.find((m) => m.partId === 'species_module_fungal_ear_frills');
          const spores = handle.modularParts.find((m) => m.partId === 'species_surface_bioluminescent_spores');
          assert.ok(cap.placedVoxels > 0, 'myconid gill cap placedVoxels > 0');
          assert.ok(frills.placedVoxels > 0, 'myconid ear frills placedVoxels > 0');
          if (label === 'clothed') {
            assert.ok(spores.placedVoxels > 0, 'myconid clothed shoulder spores placedVoxels > 0');
          }
        }

        if (label === 'base_body') {
          const origin = [Math.floor(grid.dimX / 2), 0, Math.floor(grid.dimZ / 2)];
          const anatomy = indexAnatomyGrid(grid, origin);
          const cage = buildExportBodyCage(handle.contracts.bodyProfile);
          const speciesCage = measureSpeciesBodyCage(
            {
              id: raceId,
              rigProfileId: profile.rigProfileId,
              anatomicalTraits: profile.anatomicalTraits,
              requiredAccommodations: profile.requiredAccommodations,
            },
            cage,
            anatomy
          );
          const masks = classifyBodySurface(speciesCage);
          for (const reg of ['HEAD', 'NECK', 'HAND_L', 'HAND_R']) {
            assert.equal(masks[reg].maskClass, 'always_visible', `${raceId} ${reg} must remain always_visible`);
          }
          if (expectCfg.pelvisGuard) {
            assert.equal(masks.PELVIS.maskClass, 'species_feature_guard', `${raceId} PELVIS must remain species_feature_guard`);
          }
          const organKinds = new Set(speciesCage.protectedOrgans.map((o) => o.kind));
          for (const kind of expectCfg.expectedOrganKinds) {
            assert.ok(organKinds.has(kind), `${raceId} missing protected organ ${kind}`);
          }
        }
      } finally {
        handle.dispose();
      }
    }
  }
});

test('aasimar preserves exact bake-runtime-wardrobe extractAasimar halo/clasp invariants', async () => {
  const { ASSET_ENTRY } = await import('../src/content/packs/races_classes/standalone/race_dawn_aasimar.js');
  const vox = 0.01;
  const key = (x, y, z) => `${x},${y},${z}`;
  for (const withOutfit of [false, true]) {
    let grid;
    const handle = ASSET_ENTRY.buildVisual({
      styleVariant: withOutfit ? 'modular_v2_hat_off' : 'modular_v2_base_body',
      outfitId: withOutfit ? 'hat_off' : 'base_body',
      showHat: false,
      lod: 0,
      appearanceRecipe: {
        raceId: 'c2_rc_race_dawn_aasimar',
        buildId: 'standard',
        heightScale: 1,
        ...(withOutfit ? {} : { hairstyleId: '' }),
      },
      inspectGrid(g, part) {
        if (part === 'root') grid = g;
      },
    });
    try {
      const cx = Math.floor(grid.dimX / 2);
      const cz = Math.floor(grid.dimZ / 2);
      const plane = grid.dimX * grid.dimZ;
      const source = new Map();
      for (let i = 0; i < grid.cells.length; i += 1) {
        const p = grid.cells[i];
        if (!p) continue;
        const inP = i % plane;
        const cell = {
          x: (inP % grid.dimX) - cx,
          y: Math.floor(i / plane),
          z: Math.floor(inP / grid.dimX) - cz,
          color: p & 0xffffff,
          material: grid.materialKeys[(p >>> 24) - 1],
        };
        source.set(key(cell.x, cell.y, cell.z), cell);
      }
      const lm = handle.contracts.bodyCage.landmarks;
      const painted = new Map();
      const mat = { metal_gold: 'brass_metal', gem_emissive: 'glaze_gem' };
      const brush = {
        setM(x, y, z, color, kind) {
          const ix = Math.round(cx + x / vox) - cx;
          const iy = Math.round(y / vox);
          const iz = Math.round(cz + z / vox) - cz;
          painted.set(key(ix, iy, iz), { x: ix, y: iy, z: iz, color, material: mat[kind] });
        },
      };
      sculptAasimarCelestialHalo(brush, lm, { isBaseBody: true });
      const halo = new Map(painted);
      assert.equal(halo.size, 198);
      for (const [k, cell] of halo) {
        assert.deepEqual(source.get(k), cell);
        source.delete(k);
      }
      const solid = (x, y, z) => source.has(key(x, y, z));
      const touchCount = (arr) => arr.filter(({ x, y, z }) =>
        [[-1, 0, 0], [1, 0, 0], [0, -1, 0], [0, 1, 0], [0, 0, -1], [0, 0, 1]].some(([dx, dy, dz]) => solid(x + dx, y + dy, z + dz))
      ).length;
      assert.equal(touchCount([...halo.values()]), 0);
      if (withOutfit) {
        const shw = Math.abs(lm.arm.shoulder[0]);
        sculptAasimarCelestialHalo(brush, { ...lm, shoulderHalfWidth: shw }, { isBaseBody: false });
        for (const k of halo.keys()) painted.delete(k);
        const clasps = new Map();
        for (const cell of painted.values()) {
          const y0 = Math.round((lm.shoulderY + 0.01) / vox);
          let surface = y0 + 4;
          while (!solid(cell.x, surface, cell.z) && surface >= y0 - 4) surface -= 1;
          assert.ok(surface >= y0 - 4);
          const next = { ...cell, y: surface + 1 + (cell.y - y0) };
          clasps.set(key(next.x, next.y, next.z), next);
        }
        assert.equal(clasps.size, 20);
        assert.equal(touchCount([...clasps.values()]), 10);
      }
    } finally {
      handle.dispose();
    }
  }
});

test('tiefling supports dual ear and horn slot coexistence without collision or floating voxels', async () => {
  const { ASSET_ENTRY } = await import('../src/content/packs/races_classes/standalone/race_cinder_tiefling.js');
  const stockHandle = ASSET_ENTRY.buildVisual({
    styleVariant: 'modular_v2_base_body',
    outfitId: 'base_body',
    lod: 0,
  });
  const earSwapHandle = ASSET_ENTRY.buildVisual({
    styleVariant: 'modular_v2_base_body',
    outfitId: 'base_body',
    lod: 0,
    appearanceRecipe: { earHornAttachmentId: 'elf_pointed_01' },
  });
  try {
    assert.equal(stockHandle.connectivity26.componentCount, 1);
    assert.equal(stockHandle.connectivity26.floatingVoxels, 0);
    assert.equal(stockHandle.dualSlotCoexistence.slotCollision, false);
    assert.equal(stockHandle.dualSlotCoexistence.activeEarHornAttachmentId, 'tiefling_swept_horns_01');
    assert.deepEqual(stockHandle.dualSlotCoexistence.hornsAnchor, ['head.horn.L', 'head.horn.R']);
    assert.deepEqual(stockHandle.dualSlotCoexistence.earsAnchor, ['head.ear.L', 'head.ear.R']);

    assert.equal(earSwapHandle.connectivity26.componentCount, 1);
    assert.equal(earSwapHandle.connectivity26.floatingVoxels, 0);
    assert.equal(earSwapHandle.dualSlotCoexistence.slotCollision, false);
    assert.equal(earSwapHandle.dualSlotCoexistence.activeEarHornAttachmentId, 'elf_pointed_01');
    assert.equal(earSwapHandle.contracts.components.earHorn.attachmentId, 'elf_pointed_01');
    const tailPart = earSwapHandle.modularParts.find((m) => m.partId === 'species_module_tiefling_tail_pelvis');
    const hornPart = earSwapHandle.modularParts.find((m) => m.partId === 'species_module_tiefling_horn_accents');
    assert.ok(tailPart.placedVoxels > 0 && tailPart.bone === 'tail.root');
    assert.ok(hornPart.placedVoxels > 0 && hornPart.bone === 'head');
  } finally {
    stockHandle.dispose();
    earSwapHandle.dispose();
  }
});
