/**
 * @file tests/character-expanded-customization-and-docs.test.js
 * Wave 1D verification suite:
 *   - Expanded character SSOT (15 hairstyles, 8 eyebrows, 12 beards, 14 somatic marks, 6 face accessories)
 *   - catalogHairAssetIds bridge matching Rust WAVE8B_MISFILED_HAIR_IDS_16
 *   - All 17 playable races populated with allowedTattooScarIds & allowedFaceAccessoryIds
 *   - Expanded ancient_dragonborn & sporelight_myconid_kin presets/brows/marks/accessories
 *   - Dual-style geometry checks (sculpted_c3 + planar_noir), zero matte_voxel, connectivity, brow clearance
 *   - Delta-patch mark compression keeping studio_parts_v1.json < 8 MB (~5.1 MB)
 *   - Rust character_v2 allowlist parity
 *   - All 6 subsystem architecture docs + REUSE_AND_SSOT_REGISTRY.md hygiene & links
 */

import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import faceProfiles from '../data/characters/face_profiles.json' with { type: 'json' };
import raceProfiles from '../data/characters/race_appearance_profiles.json' with { type: 'json' };
import {
  buildStandaloneHairComponent,
  buildStandaloneBeardComponent,
  buildStandaloneEyebrowComponent,
  buildStandaloneFaceAccessoryComponent,
} from '../src/avatar/AppearanceComponents.js';
import {
  analyzeConnectivity26,
  buildHumanoidCharacter,
} from '../src/avatar/ReusableHumanoidAnatomyCore.js';
import {
  computeColorBlindOccupancyHash,
  extractOccupancy,
} from '../scripts/engineering/lib/garment-shape-audit.mjs';

const REPO_ROOT = fileURLToPath(new URL('../', import.meta.url));
const readText = (rel) => fs.readFileSync(path.join(REPO_ROOT, rel), 'utf8');

const SPACED_MIDDOT_RE = / \u00b7 /;
const EMOJI_RE = /(?:\p{Extended_Pictographic}|[\u{1F1E6}-\u{1F1FF}]|\uFE0F|\u20E3)/u;

const NEW_HAIR_IDS = [
  'coiled_afro_10',
  'noble_ringlets_11',
  'asymmetric_undercut_12',
  'orc_bone_topknot_13',
  'drow_silver_braids_14',
  'elder_receding_15',
];
const NEW_BEARD_IDS = [
  'dwarf_twin_braids_08',
  'sage_long_beard_09',
  'noble_vandyke_10',
  'alpine_hermit_11',
];
const NEW_BROW_IDS = [
  'bushy_sage_06',
  'scar_split_07',
  'sharp_elven_08',
];
const NEW_MARK_IDS = [
  'mark_goliath_lithic_bands_01',
  'mark_forge_burn_scar_01',
  'mark_frostbite_blush_01',
  'mark_druid_vine_tattoo_01',
  'mark_drow_house_sigil_01',
  'mark_astral_starchart_01',
];
const NEW_ACC_IDS = [
  'acc_iron_halfmask_01',
  'acc_scholar_spectacles_01',
];

const NEW_DOCS = [
  'docs/subsystems/worldgen_and_biomes.md',
  'docs/subsystems/ecology_camps_and_ai.md',
  'docs/subsystems/motion_and_weapons.md',
  'docs/subsystems/character_pipeline.md',
  'docs/subsystems/streaming_and_lighting.md',
  'rust/seed_core/ARCHITECTURE.md',
];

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

function parseRustConstStringArray(source, name) {
  const re = new RegExp(`pub const ${name}:\\s*\\[&str;\\s*\\d+\\]\\s*=\\s*\\[([\\s\\S]*?)\\];`);
  const m = re.exec(source);
  assert.ok(m, `Missing Rust allowlist ${name}`);
  return [...m[1].matchAll(/"([^"]+)"/g)].map((x) => x[1]);
}

test('1. Expanded face_profiles.json counts, catalogHairAssetIds bridge, and all 17 race pools', () => {
  assert.equal(Object.keys(faceProfiles.hairstyles).length, 15);
  assert.equal(Object.keys(faceProfiles.eyebrows).length, 8);
  assert.equal(Object.keys(faceProfiles.beards).length, 12);
  assert.equal(Object.keys(faceProfiles.tattooScars).length, 14);
  assert.equal(Object.keys(faceProfiles.faceAccessories).length, 6);

  const rustTypes = readText('rust/seed_core/src/character_v2/types.rs');
  const rustWave8b = parseRustConstStringArray(rustTypes, 'WAVE8B_MISFILED_HAIR_IDS_16');
  assert.deepEqual(faceProfiles.catalogHairAssetIds.wave8bMisfiledHairIds16, rustWave8b);
  assert.equal(rustWave8b.length, 16);
  for (const legId of rustWave8b) {
    const mapped = faceProfiles.catalogHairAssetIds.proceduralBridgeMap[legId];
    assert.ok(mapped && mapped in faceProfiles.hairstyles, `Bad proceduralBridgeMap for ${legId}: ${mapped}`);
  }

  assert.equal(raceProfiles.raceOrder.length, 17);
  for (const raceId of raceProfiles.raceOrder) {
    const r = raceProfiles.races[raceId];
    assert.ok(Array.isArray(r.allowedTattooScarIds) && r.allowedTattooScarIds.filter(Boolean).length >= 5, `${raceId} needs >= 5 marks`);
    assert.ok(Array.isArray(r.allowedFaceAccessoryIds) && r.allowedFaceAccessoryIds.filter(Boolean).length >= 4, `${raceId} needs >= 4 face accessories`);
    for (const id of r.allowedHairstyleIds) assert.ok(id === null || id in faceProfiles.hairstyles, `${raceId} bad hair ${id}`);
    for (const id of r.allowedEyebrowIds) assert.ok(id === null || id in faceProfiles.eyebrows, `${raceId} bad brow ${id}`);
    for (const id of r.allowedBeardIds) assert.ok(id === null || id in faceProfiles.beards, `${raceId} bad beard ${id}`);
    for (const id of r.allowedTattooScarIds) assert.ok(id === null || id in faceProfiles.tattooScars, `${raceId} bad mark ${id}`);
    for (const id of r.allowedFaceAccessoryIds) assert.ok(id === null || id in faceProfiles.faceAccessories, `${raceId} bad acc ${id}`);
  }

  const dragon = raceProfiles.races.c2_rc_race_ancient_dragonborn;
  const myconid = raceProfiles.races.c2_rc_race_sporelight_myconid_kin;
  assert.ok(dragon.allowedFacePresetIds.length >= 5, 'ancient_dragonborn presets expanded');
  assert.ok(dragon.allowedEyebrowIds.length >= 4, 'ancient_dragonborn brows expanded');
  assert.ok(myconid.allowedFacePresetIds.length >= 5, 'sporelight_myconid_kin presets expanded');
  assert.ok(myconid.allowedEyebrowIds.length >= 4, 'sporelight_myconid_kin brows expanded');
});

test('2. All 21 new parts sculpt cleanly in both sculpted_c3 and planar_noir with zero matte_voxel', () => {
  for (const faceStyle of ['sculpted_c3', 'planar_noir']) {
    const hairSigs = new Set();
    for (const hairstyleId of NEW_HAIR_IDS) {
      for (const hairVariant of ['hair.default', 'hair.under_hat', 'hair.under_helmet']) {
        const standalone = buildStandaloneHairComponent({ hairstyleId, hairVariant, faceStyle });
        assert.equal(collectUsedMaterials(standalone.grid).has('matte_voxel'), false, `${faceStyle} ${hairstyleId}/${hairVariant} matte_voxel`);
        const expectedMinShifted = 0.24 + (1.645 - 1.50);
        assert.ok(standalone.meta.browClearanceMinYM >= expectedMinShifted, `${faceStyle} ${hairstyleId} shifted brow clearance ${standalone.meta.browClearanceMinYM} < ${expectedMinShifted}`);
        assert.ok(faceProfiles.hairstyles[hairstyleId].browClearanceMinYM >= 1.645, `${hairstyleId} canonical browClearanceMinYM < 1.645`);
      }
      const mounted = buildHumanoidCharacter({ faceStyle, hairstyleId });
      assert.equal(mounted.connectivity26.componentCount, 1, `${faceStyle} hair ${hairstyleId} disconnected`);
      assert.equal(mounted.expressionCollision.ok, true, `${faceStyle} hair ${hairstyleId} expr collision`);
      assert.equal(collectUsedMaterials(mounted.grid).has('matte_voxel'), false);
      hairSigs.add(computeColorBlindOccupancyHash(extractOccupancy(mounted.grid)).relativeShapeHash);
    }
    assert.equal(hairSigs.size, NEW_HAIR_IDS.length, `${faceStyle}: all 6 new hairstyles must be geometrically distinct`);

    const beardSigs = new Set();
    for (const beardId of NEW_BEARD_IDS) {
      const standalone = buildStandaloneBeardComponent({ beardId, faceStyle });
      assert.equal(collectUsedMaterials(standalone.grid).has('matte_voxel'), false);
      const mounted = buildHumanoidCharacter({ faceStyle, hairstyleId: 'short_crop_01', beardId });
      assert.equal(mounted.connectivity26.componentCount, 1, `${faceStyle} beard ${beardId} disconnected`);
      assert.equal(mounted.expressionCollision.ok, true);
      beardSigs.add(computeColorBlindOccupancyHash(extractOccupancy(mounted.grid)).relativeShapeHash);
    }
    assert.equal(beardSigs.size, NEW_BEARD_IDS.length, `${faceStyle}: all 4 new beards must be geometrically distinct`);

    for (const eyebrowId of NEW_BROW_IDS) {
      const standalone = buildStandaloneEyebrowComponent({ eyebrowId, faceStyle });
      assert.ok(standalone.meta.maxAdjacentDy <= 1, `${faceStyle} brow ${eyebrowId} dy > 1`);
      assert.ok(standalone.meta.reliefZ <= 2, `${faceStyle} brow ${eyebrowId} reliefZ > 2`);
      assert.equal(collectUsedMaterials(standalone.grid).has('matte_voxel'), false);
      const mounted = buildHumanoidCharacter({ faceStyle, eyebrowId });
      assert.equal(mounted.connectivity26.componentCount, 1, `${faceStyle} brow ${eyebrowId} disconnected`);
    }

    for (const tattooScarId of NEW_MARK_IDS) {
      const mounted = buildHumanoidCharacter({ faceStyle, hairstyleId: 'shaved_close_07', tattooScarId });
      assert.ok(mounted.components.tattooScar.voxelsTinted >= 4, `${faceStyle} mark ${tattooScarId} tinted ${mounted.components.tattooScar.voxelsTinted}`);
      assert.equal(mounted.connectivity26.componentCount, 1);
      assert.equal(collectUsedMaterials(mounted.grid).has('matte_voxel'), false);
    }

    for (const faceAccessoryId of NEW_ACC_IDS) {
      const standalone = buildStandaloneFaceAccessoryComponent({ faceAccessoryId, faceStyle });
      assert.equal(collectUsedMaterials(standalone.grid).has('matte_voxel'), false);
      assert.equal(analyzeConnectivity26(standalone.grid).componentCount, 1, `${faceStyle} standalone accessory ${faceAccessoryId} disconnected`);
      const mounted = buildHumanoidCharacter({ faceStyle, hairstyleId: 'short_crop_01', faceAccessoryId });
      assert.equal(mounted.connectivity26.componentCount, 1, `${faceStyle} mounted accessory ${faceAccessoryId} disconnected`);
      assert.equal(collectUsedMaterials(mounted.grid).has('matte_voxel'), false);
    }
  }
});

test('3. Delta-patch marks keep studio_parts_v1.json well under 8 MB, mirrors pass --check, and Rust allowlists match', () => {
  execFileSync('node', ['scripts/export/wardrobe/package-character-data.mjs', '--check'], { cwd: REPO_ROOT, stdio: 'pipe' });
  execFileSync('node', ['scripts/export/wardrobe/compile-studio-parts.mjs', '--check'], { cwd: REPO_ROOT, stdio: 'pipe' });

  const stat = fs.statSync(path.join(REPO_ROOT, 'godot/data/studio_parts_v1.json'));
  assert.ok(stat.size < 6 * 1024 * 1024, `Expected delta-patch studio_parts_v1.json < 6 MB, got ${stat.size} bytes`);

  const bake = JSON.parse(readText('godot/data/studio_parts_v1.json'));
  for (const markId of NEW_MARK_IDS) {
    const entryC3 = bake.parts[`steppe_heroic_01/${markId}`];
    const entryPN = bake.styleParts.planar_noir[`steppe_heroic_01/${markId}`];
    assert.ok(entryC3 && entryC3.glb.length < 12000, `Mark patch sculpted_c3 ${markId} too large: ${entryC3?.glb.length}`);
    assert.ok(entryPN && entryPN.glb.length < 12000, `Mark patch planar_noir ${markId} too large: ${entryPN?.glb.length}`);
  }

  const rustApp = readText('rust/seed_core/src/character_v2/appearance.rs');
  assert.deepEqual(parseRustConstStringArray(rustApp, 'HAIRSTYLE_ALLOWLIST_15'), Object.keys(faceProfiles.hairstyles));
  assert.deepEqual(parseRustConstStringArray(rustApp, 'EYEBROW_ALLOWLIST_8'), Object.keys(faceProfiles.eyebrows));
  assert.deepEqual(parseRustConstStringArray(rustApp, 'BEARD_ALLOWLIST_12'), Object.keys(faceProfiles.beards));
  assert.deepEqual(parseRustConstStringArray(rustApp, 'TATTOO_SCAR_ALLOWLIST_14'), Object.keys(faceProfiles.tattooScars));
  assert.deepEqual(parseRustConstStringArray(rustApp, 'FACE_ACCESSORY_ALLOWLIST_6'), Object.keys(faceProfiles.faceAccessories));
});

test('4. All 6 new subsystem architecture docs exist, stay concise, pass hygiene, and are indexed', () => {
  const registry = readText('docs/REUSE_AND_SSOT_REGISTRY.md');
  assert.equal(SPACED_MIDDOT_RE.test(registry), false, 'REUSE_AND_SSOT_REGISTRY.md has spaced middot');
  assert.equal(EMOJI_RE.test(registry), false, 'REUSE_AND_SSOT_REGISTRY.md has emoji');
  assert.equal(registry.includes('differs from `data/characters/cultural_wardrobes.json`'), false, 'Stale cultural_wardrobes note must be cleared');

  for (const rel of NEW_DOCS) {
    const abs = path.join(REPO_ROOT, rel);
    assert.ok(fs.existsSync(abs), `Missing doc: ${rel}`);
    const text = fs.readFileSync(abs, 'utf8');
    const lines = text.trimEnd().split('\n').length;
    assert.ok(lines >= 60 && lines <= 180, `${rel} should be concise 60..180 lines, got ${lines}`);
    assert.equal(SPACED_MIDDOT_RE.test(text), false, `${rel} contains spaced middot`);
    assert.equal(EMOJI_RE.test(text), false, `${rel} contains Unicode emoji`);
    const base = path.basename(rel);
    assert.ok(registry.includes(base), `REUSE_AND_SSOT_REGISTRY.md must link ${base}`);
  }
});
