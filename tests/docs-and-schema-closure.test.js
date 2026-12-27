/**
 * @file tests/docs-and-schema-closure.test.js
 * Wave 6E-1 verification suite:
 *   - appearance.schema.json matches data/characters/face_profiles.json 100%
 *     across all synced enums (FaceStyleId, FacePresetId, EyeShapeId, NoseStyleId,
 *     MouthStyleId, HairstyleId, CatalogHairAssetId, EyebrowId, BeardId,
 *     EarHornAttachmentId, TattooScarId, FaceAccessoryId)
 *   - docs/subsystems/character_pipeline.md reflects Wave 3B + Wave 5B-1 metrics
 *     and stays within the 60..180 line budget
 *   - Both new subsystem guides exist and cover all required canonical paths and invariants
 *   - Zero spaced middots and zero Unicode emoji across all touched/created docs, schema, and test
 */

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import appearanceSchema from '../data/characters/appearance.schema.json' with { type: 'json' };
import faceProfiles from '../data/characters/face_profiles.json' with { type: 'json' };

const REPO_ROOT = fileURLToPath(new URL('../', import.meta.url));
const readText = (rel) => fs.readFileSync(path.join(REPO_ROOT, rel), 'utf8');

const SPACED_MIDDOT = ' \u00b7 ';
const EMOJI_RE = /(?:\p{Extended_Pictographic}|[\u{1F1E6}-\u{1F1FF}]|\uFE0F|\u20E3)/u;

test('1. appearance.schema.json enums match data/characters/face_profiles.json 100%', () => {
  const defs = appearanceSchema.$defs;
  assert.deepEqual(defs.FaceStyleId.enum, Object.keys(faceProfiles.faceStyles));
  assert.deepEqual(defs.FacePresetId.enum, Object.keys(faceProfiles.facePresets));
  assert.deepEqual(defs.EyeShapeId.enum, Object.keys(faceProfiles.eyeShapes));
  assert.deepEqual(defs.NoseStyleId.enum, Object.keys(faceProfiles.noseStyles));
  assert.deepEqual(defs.MouthStyleId.enum, Object.keys(faceProfiles.mouthStyles));
  assert.deepEqual(defs.HairstyleId.enum, Object.keys(faceProfiles.hairstyles));
  assert.deepEqual(
    defs.CatalogHairAssetId.enum,
    faceProfiles.catalogHairAssetIds.wave8bMisfiledHairIds16
  );
  assert.deepEqual(defs.EyebrowId.enum, Object.keys(faceProfiles.eyebrows));
  assert.deepEqual(defs.BeardId.enum, Object.keys(faceProfiles.beards));
  assert.deepEqual(defs.EarHornAttachmentId.enum, Object.keys(faceProfiles.earHornAttachments));
  assert.deepEqual(defs.TattooScarId.enum, Object.keys(faceProfiles.tattooScars));
  assert.deepEqual(defs.FaceAccessoryId.enum, Object.keys(faceProfiles.faceAccessories));

  // Explicit count locks for Wave 5B-1 + Wave 1D parity.
  assert.equal(defs.FacePresetId.enum.length, 12);
  assert.equal(defs.HairstyleId.enum.length, 15);
  assert.equal(defs.CatalogHairAssetId.enum.length, 16);
  assert.equal(defs.EyebrowId.enum.length, 8);
  assert.equal(defs.BeardId.enum.length, 12);
  assert.equal(defs.EarHornAttachmentId.enum.length, 12);
  assert.equal(defs.TattooScarId.enum.length, 14);
  assert.equal(defs.FaceAccessoryId.enum.length, 6);
  assert.ok(defs.FaceAccessoryId.enum.includes('acc_iron_halfmask_01'));
  assert.ok(defs.FaceAccessoryId.enum.includes('acc_scholar_spectacles_01'));

  // HairstyleId and CatalogHairAssetId must stay disjoint so oneOf matches exactly 1 branch.
  const hairSet = new Set(defs.HairstyleId.enum);
  for (const legId of defs.CatalogHairAssetId.enum) {
    assert.equal(hairSet.has(legId), false, `Overlap between HairstyleId and CatalogHairAssetId: ${legId}`);
  }

  // Properties point to the synced $defs.
  assert.equal(appearanceSchema.properties.facePresetId.$ref, '#/$defs/FacePresetId');
  assert.equal(appearanceSchema.properties.eyebrowId.$ref, '#/$defs/EyebrowId');
  assert.deepEqual(appearanceSchema.properties.hairstyleId.oneOf, [
    { $ref: '#/$defs/HairstyleId' },
    { $ref: '#/$defs/CatalogHairAssetId' },
  ]);
  assert.deepEqual(appearanceSchema.properties.beardId.oneOf, [
    { $ref: '#/$defs/BeardId' },
    { type: 'null' },
  ]);
  assert.deepEqual(appearanceSchema.properties.earHornAttachmentId.oneOf, [
    { $ref: '#/$defs/EarHornAttachmentId' },
    { type: 'null' },
  ]);
  assert.deepEqual(appearanceSchema.properties.tattooScarId.oneOf, [
    { $ref: '#/$defs/TattooScarId' },
    { type: 'null' },
  ]);
  assert.deepEqual(appearanceSchema.properties.faceAccessoryId.oneOf, [
    { $ref: '#/$defs/FaceAccessoryId' },
    { type: 'null' },
  ]);

  // Verify no godot mirror exists unless intentionally created later.
  assert.equal(fs.existsSync(path.join(REPO_ROOT, 'godot/data/characters/appearance.schema.json')), false);
});

test('2. character_pipeline.md reflects Wave 3B + Wave 5B-1 metrics cleanly', () => {
  const rel = 'docs/subsystems/character_pipeline.md';
  const text = readText(rel);
  const lines = text.trimEnd().split('\n').length;
  assert.ok(lines >= 60 && lines <= 180, `${rel} must stay 60..180 lines, got ${lines}`);

  for (const token of [
    '**12** `facePresets`',
    '**15** `hairstyles`',
    '**12** `beards`',
    '**8** `eyebrows`',
    '**14** `tattooScars`',
    '**6** `faceAccessories`',
    '347 sculpted_c3 + 361 planar_noir = 708',
    '5.62 MiB',
    'FACE_PRESET_ALLOWLIST_12',
    'goliath_parts.js',
    'half_orc_parts.js',
    'underdark_drow_parts.js',
    'elven_ears_parts.js',
    'gnome_clockwork_parts.js',
    'dwarven_braid_parts.js',
    'MODULAR_RACE_OVERLAY_MODULES',
  ]) {
    assert.ok(text.includes(token), `${rel} missing expected token: ${token}`);
  }
});

test('3. New content_packs_and_craft_standards.md covers canonical classes, invariants, and QA tools', () => {
  const rel = 'docs/subsystems/content_packs_and_craft_standards.md';
  const abs = path.join(REPO_ROOT, rel);
  assert.ok(fs.existsSync(abs), `Missing ${rel}`);
  const text = readText(rel);

  for (const token of [
    'ArchitecturalBuildingBase',
    'PlaceableInteriorFurnishingBase',
    'IsekaiRelicAndGuildArtifactBase',
    'ArticulatedCreatureSculptBase',
    'NaturalFaunaSizeTierArchetypeBase',
    'BiomeAndLandformBase',
    'SubterraneanSparseEnclaveBase',
    'src/registry/PolymorphicBaseClasses.js',
    'src/content/packs/**',
    'matte_voxel',
    'new VoxelCraftGrid',
    'docs/architecture_research/semantic_material_table.json',
    'forbidStaticWater: true',
    'fluidContainers',
    "pruneFloatingVoxels({ policy: 'ground' })",
    'strand(',
    'drawBeam',
    'VoxelCraftGrid.downsample(step)',
    'y = 0..1',
    'scripts/engineering/render-voxel-contact-sheet.mjs',
    'scripts/export/round5-armory.mjs',
    'classifyArmoryEntry',
    'godot/data/armory_v1.json',
  ]) {
    assert.ok(text.includes(token), `${rel} missing expected token: ${token}`);
  }
});

test('4. New combat_vfx_and_audio_pipeline.md covers spine, shaders, spells, styles, and invariants', () => {
  const rel = 'docs/subsystems/combat_vfx_and_audio_pipeline.md';
  const abs = path.join(REPO_ROOT, rel);
  assert.ok(fs.existsSync(abs), `Missing ${rel}`);
  const text = readText(rel);

  for (const token of [
    'CombatFeedback',
    'EffectRoutes',
    'VfxPool',
    'SeedAudioDirector',
    'u_local_time',
    'seed_vfx_slash.gdshader',
    'seed_vfx_beam_bolt.gdshader',
    'seed_vfx_volume_cel.gdshader',
    'seed_vfx_sigil.gdshader',
    'seed_hit_flash_overlay.gdshader',
    'seed_blade_ribbon.gdshader',
    'combat_blade_ribbon.gd',
    'armory_v1.json',
    'grip_m',
    'tip_m',
    'MultiMeshInstance3D',
    'chamfered_debris',
    'faceted_shard',
    'diamond_spark',
    'SPELL_SCHOOL_PROFILES',
    'WEAPON_STYLE_PROFILES',
    'MONSTER_WEAPON_VARIANT_STYLE_MAP',
    'combat-vfx-lab.html',
    'ParticleProcessMaterial',
    'WEAPON_INTENT_CUES',
    '11',
    'ELEMENTAL_FAMILY_PROFILES',
    '4',
    'CUE_IDS == 26',
    'active_rid_holders == 0',
  ]) {
    assert.ok(text.includes(token), `${rel} missing expected token: ${token}`);
  }

  // Verify live source files match documented hard invariants.
  const cf = readText('godot/scripts/combat_feedback.gd');
  const wi = cf.match(/const WEAPON_INTENT_CUES: Dictionary = \{([\s\S]*?)\n\}/);
  assert.ok(wi, 'Missing WEAPON_INTENT_CUES');
  assert.equal([...wi[1].matchAll(/^\t"[a-z0-9_]+":/gm)].length, 11);

  const ef = cf.match(/const ELEMENTAL_FAMILY_PROFILES: Dictionary = \{([\s\S]*?)\n\}/);
  assert.ok(ef, 'Missing ELEMENTAL_FAMILY_PROFILES');
  assert.equal([...ef[1].matchAll(/^\t"[a-z0-9_]+":/gm)].length, 4);

  const ws = cf.match(/const WEAPON_STYLE_PROFILES: Dictionary = \{([\s\S]*?)\n\}/);
  assert.ok(ws, 'Missing WEAPON_STYLE_PROFILES');
  assert.equal([...ws[1].matchAll(/^\t"[a-z0-9_]+":\s*\{/gm)].length, 14);

  const mv = cf.match(/const MONSTER_WEAPON_VARIANT_STYLE_MAP: Dictionary = \{([\s\S]*?)\n\}/);
  assert.ok(mv, 'Missing MONSTER_WEAPON_VARIANT_STYLE_MAP');
  assert.equal([...mv[1].matchAll(/^\t"[a-z0-9_]+":/gm)].length, 7);

  const sp = cf.match(/const SPELL_SCHOOL_PROFILES: Dictionary = \{([\s\S]*?)\n\}/);
  assert.ok(sp, 'Missing SPELL_SCHOOL_PROFILES');
  assert.equal([...sp[1].matchAll(/^\t"[a-z0-9_]+":\s*\{/gm)].length, 9);

  const ad = readText('godot/scripts/seed_audio_director.gd');
  const cues = ad.match(/const CUE_IDS: Array\[String\] = \[([\s\S]*?)\]/);
  assert.ok(cues, 'Missing CUE_IDS');
  assert.equal([...cues[1].matchAll(/"([^"]+)"/g)].length, 26);
});

test('5. All Wave 6E-1 docs, schema, Rust test, and JS test enforce zero spaced middots and zero emoji', () => {
  const files = [
    'data/characters/appearance.schema.json',
    'docs/subsystems/character_pipeline.md',
    'docs/subsystems/content_packs_and_craft_standards.md',
    'docs/subsystems/combat_vfx_and_audio_pipeline.md',
    'rust/seed_core/tests/w6_humanoid_actions_and_customizer.rs',
    'tests/docs-and-schema-closure.test.js',
  ];

  for (const rel of files) {
    const text = readText(rel);
    assert.equal(text.includes(SPACED_MIDDOT), false, `${rel} contains spaced middot`);
    assert.equal(EMOJI_RE.test(text), false, `${rel} contains Unicode emoji`);
  }
});
