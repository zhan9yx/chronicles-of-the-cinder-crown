/**
 * @file tests/godot-character-customizer-8axis.test.js
 * Static + compiler-parity verification suite for W7-1:
 *   - `compile-studio-parts.mjs --check` passes deterministically
 *   - `godot/data/studio_parts_v1.json` size < 8 MB with full 347-part 8-axis coverage
 *   - Exact ID parity across face_profiles.json, studio_parts_v1.json, appearance_draft.gd,
 *     character_save_adapter.gd, studio_stage_cosmetics.gd, and npc_appearance_presenter.gd
 *   - All 5 split non-humanoid species & Myconid default hair suppression in studio_stage_avatar.gd
 *   - Live expression preview (8 expressions via FacialChannels) and 10 refined poses (+ legacy aliases)
 *   - GDScript hygiene (zero static Seed*Node types, zero spaced middots, zero emoji, balanced delimiters)
 *   - CLAUDE.md section 7 UI hygiene (zero monospace fonts in player-facing studio UI)
 *   - Zero wardrobe/garment modifications
 */

import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const REPO_ROOT = fileURLToPath(new URL('../', import.meta.url));
const readText = (rel) => fs.readFileSync(path.join(REPO_ROOT, rel), 'utf8');
const readJson = (rel) => JSON.parse(readText(rel));

const SPACED_MIDDOT_RE = / \u00b7 /;
const EMOJI_RE = /(?:\p{Extended_Pictographic}|[\u{1F1E6}-\u{1F1FF}]|\uFE0F|\u20E3)/u;
const STATIC_GDEXT_TYPE_RE =
  /(?::\s*|->\s*|as\s+)(Seed(?:Runtime|WorldGen|Save|QuestRuntime|FluidExchange|TerrainEdits|Settlement|NpcAgent|SubsystemHub|Combat|CharacterMotion)Node)\b/;

const W71_GD_FILES = [
  'godot/scripts/appearance_draft.gd',
  'godot/scripts/character_customizer.gd',
  'godot/scripts/studio_ui.gd',
  'godot/scripts/studio_stage_avatar.gd',
  'godot/scripts/studio_stage_cosmetics.gd',
  'godot/scripts/studio_stage.gd',
  'godot/scripts/character_save_adapter.gd',
  'godot/scripts/npc_appearance_presenter.gd',
  'godot/tests/headless_character_customizer_8axis.gd',
];

const SPLIT_SPECIES_5 = [
  'c2_rc_race_dawn_aasimar',
  'c2_rc_race_cinder_tiefling',
  'c2_rc_race_ancient_dragonborn',
  'c2_rc_race_astral_bladekin',
  'c2_rc_race_sporelight_myconid_kin',
];

const EXPECTED_EXPRESSIONS = [
  'neutral',
  'happy',
  'angry',
  'determined',
  'surprised',
  'talking',
  'blink_closed',
  'sleepy',
];

const EXPECTED_POSES = [
  'idle',
  'walk',
  'run',
  'combo_slash_1',
  'bow_draw',
  'cast_channel',
  'wave_greet',
  'sit_chair',
  'smith_hammer',
  'play_lute',
];

function extractConstStringArray(source, constName) {
  const re = new RegExp(`const\\s+${constName}[^=]*=\\s*\\[([\\s\\S]*?)\\]`);
  const match = re.exec(source);
  assert.ok(match, `Missing const array ${constName}`);
  return [...match[1].matchAll(/"([^"]+)"/g)].map((m) => m[1]);
}

function checkBalancedDelimiters(source, relPath) {
  const stack = [];
  const pairs = { '(': ')', '[': ']', '{': '}' };
  let inStr = false;
  let inTriple = false;
  let quote = '';
  let line = 1;
  for (let i = 0; i < source.length; i += 1) {
    const ch = source[i];
    if (ch === '\n') {
      line += 1;
      if (inStr && !inTriple) {
        inStr = false;
        quote = '';
      }
      continue;
    }
    if (inTriple) {
      if (source.slice(i, i + 3) === '"""') {
        inTriple = false;
        i += 2;
      }
      continue;
    }
    if (inStr) {
      if (ch === '\\') {
        i += 1;
        continue;
      }
      if (ch === quote) {
        inStr = false;
        quote = '';
      }
      continue;
    }
    if (ch === '#') {
      while (i < source.length && source[i] !== '\n') i += 1;
      line += 1;
      continue;
    }
    if (source.slice(i, i + 3) === '"""') {
      inTriple = true;
      i += 2;
      continue;
    }
    if (ch === '"' || ch === "'") {
      inStr = true;
      quote = ch;
      continue;
    }
    if (pairs[ch]) {
      stack.push({ open: ch, expect: pairs[ch], line });
    } else if (ch === ')' || ch === ']' || ch === '}') {
      const top = stack.pop();
      assert.ok(
        top && ch === top.expect,
        `${relPath}:${line} unbalanced '${ch}' (expected '${top?.expect ?? 'none'}' from line ${top?.line ?? '?'})`
      );
    }
  }
  assert.equal(stack.length, 0, `${relPath}: unclosed delimiter(s): ${JSON.stringify(stack.slice(0, 3))}`);
}

test('1. compile-studio-parts.mjs --check passes and studio_parts_v1.json covers all 347 parts under 8 MB', () => {
  execFileSync('node', ['scripts/export/wardrobe/compile-studio-parts.mjs', '--check'], {
    cwd: REPO_ROOT,
    stdio: 'pipe',
  });

  const stat = fs.statSync(path.join(REPO_ROOT, 'godot/data/studio_parts_v1.json'));
  assert.ok(stat.size < 8 * 1024 * 1024, `studio_parts_v1.json must be < 8 MB, got ${stat.size} bytes`);

  const faceProfiles = readJson('data/characters/face_profiles.json');
  const bake = readJson('godot/data/studio_parts_v1.json');

  assert.equal(bake.version, 1);
  assert.ok(bake.hero && typeof bake.hero.gzip === 'string' && bake.hero.bytes > 0);
  assert.ok(bake.faceOffsets && typeof bake.faceOffsets === 'object');

  const faceIds = Object.keys(faceProfiles.facePresets);
  const eyeShapeIds = Object.keys(faceProfiles.eyeShapes);
  const noseIds = Object.keys(faceProfiles.noseStyles);
  const mouthIds = Object.keys(faceProfiles.mouthStyles);
  const hairIds = Object.keys(faceProfiles.hairstyles);
  const browIds = Object.keys(faceProfiles.eyebrows);
  const beardIds = Object.keys(faceProfiles.beards);
  const earHornIds = Object.keys(faceProfiles.earHornAttachments);
  const markIds = Object.keys(faceProfiles.tattooScars);
  const accIds = Object.keys(faceProfiles.faceAccessories);
  const pupilIds = ['round', 'vertical_slit', 'horizontal_rect', 'glowing_core'];

  assert.equal(faceIds.length, 12);
  assert.equal(eyeShapeIds.length, 6);
  assert.equal(noseIds.length, 6);
  assert.equal(mouthIds.length, 6);
  assert.equal(hairIds.length, 15);
  assert.equal(browIds.length, 8);
  assert.equal(beardIds.length, 12);
  assert.equal(earHornIds.length, 12);
  assert.equal(markIds.length, 14);
  assert.equal(accIds.length, 6);

  assert.equal(bake.faceOffsets.coastal_angular_07?.yOffsetV, 1);
  assert.equal(bake.faceOffsets.noble_chiseled_08?.yOffsetV, 1);
  assert.equal(bake.faceOffsets.veteran_weathered_09?.yOffsetV, 1);
  assert.equal(bake.faceOffsets.noble_aquiline_10?.yOffsetV, 1);
  assert.equal(bake.faceOffsets.rugged_frontier_11?.yOffsetV, 0);
  assert.equal(bake.faceOffsets.ethereal_serene_12?.yOffsetV, 0);
  assert.equal(bake.faceOffsets.steppe_heroic_01?.yOffsetV, 0);

  const expectedKeys = [];
  for (const f of faceIds) {
    expectedKeys.push(f);
    for (const p of pupilIds) expectedKeys.push(`${f}/eyes/${p}`);
    for (const m of markIds) expectedKeys.push(`${f}/${m}`);
  }
  for (const es of eyeShapeIds) {
    for (const p of pupilIds) expectedKeys.push(`eye_shape/${es}/${p}`);
  }
  for (const n of noseIds) expectedKeys.push(`nose/${n}`);
  for (const mo of mouthIds) expectedKeys.push(`mouth/${mo}`);
  for (const h of hairIds) {
    for (const v of ['hair.default', 'hair.under_hat', 'hair.under_helmet']) expectedKeys.push(`${h}/${v}`);
  }
  for (const b of browIds) expectedKeys.push(b);
  for (const bd of beardIds) expectedKeys.push(bd);
  for (const eh of earHornIds) expectedKeys.push(eh);
  for (const ac of accIds) expectedKeys.push(ac);

  assert.equal(expectedKeys.length, 347);
  assert.equal(Object.keys(bake.parts).length, 347);
  for (const key of expectedKeys) {
    const entry = bake.parts[key];
    assert.ok(entry && entry.bytes > 0 && typeof entry.glb === 'string' && entry.glb.length > 0, `Missing/empty baked part: ${key}`);
  }
});

test('2. GDScript hygiene, balanced delimiters, duplicate funcs, preload integrity, and zero static Seed*Node types', () => {
  for (const rel of W71_GD_FILES) {
    const src = readText(rel);
    assert.equal(SPACED_MIDDOT_RE.test(src), false, `${rel} contains spaced middot`);
    assert.equal(EMOJI_RE.test(src), false, `${rel} contains Unicode emoji`);
    assert.equal(STATIC_GDEXT_TYPE_RE.test(src), false, `${rel} uses static Seed*Node annotation`);
    checkBalancedDelimiters(src, rel);

    const seenFuncs = new Set();
    for (const m of src.matchAll(/^(?:static\s+)?func\s+([A-Za-z0-9_]+)\s*\(/gm)) {
      const fn = m[1];
      assert.equal(seenFuncs.has(fn), false, `${rel} duplicate top-level func: ${fn}`);
      seenFuncs.add(fn);
    }

    for (const pm of src.matchAll(/preload\("res:\/\/([^"]+)"\)/g)) {
      const diskPath = path.join(REPO_ROOT, 'godot', pm[1]);
      assert.ok(fs.existsSync(diskPath), `${rel} broken preload res://${pm[1]}`);
    }
  }
  assert.equal(readText('godot/scripts/studio_stage_cosmetics.gd').includes('matte_voxel'), false);
});

test('3. Exact 8-axis ID parity across face_profiles.json, appearance_draft.gd, character_save_adapter.gd, cosmetics, and NPC presenter', () => {
  const fp = readJson('data/characters/face_profiles.json');
  const draftSrc = readText('godot/scripts/appearance_draft.gd');
  const saveSrc = readText('godot/scripts/character_save_adapter.gd');
  const cosSrc = readText('godot/scripts/studio_stage_cosmetics.gd');
  const npcSrc = readText('godot/scripts/npc_appearance_presenter.gd');

  const eyeShapeIds = Object.keys(fp.eyeShapes);
  const noseIds = Object.keys(fp.noseStyles);
  const mouthIds = Object.keys(fp.mouthStyles);
  const accIds = Object.keys(fp.faceAccessories);
  const pupilIds = ['round', 'vertical_slit', 'horizontal_rect', 'glowing_core'];

  assert.deepEqual(extractConstStringArray(draftSrc, 'ALLOWED_EYE_SHAPE_IDS'), eyeShapeIds);
  assert.deepEqual(extractConstStringArray(draftSrc, 'ALLOWED_NOSE_STYLE_IDS'), noseIds);
  assert.deepEqual(extractConstStringArray(draftSrc, 'ALLOWED_MOUTH_STYLE_IDS'), mouthIds);
  assert.deepEqual(extractConstStringArray(draftSrc, 'ALLOWED_FACE_ACCESSORY_IDS'), accIds);
  assert.deepEqual(extractConstStringArray(draftSrc, 'ALLOWED_EYE_PUPIL_STYLES'), pupilIds);

  assert.deepEqual(extractConstStringArray(saveSrc, 'VALID_EYE_SHAPE_IDS'), eyeShapeIds);
  assert.deepEqual(extractConstStringArray(saveSrc, 'VALID_NOSE_STYLE_IDS'), noseIds);
  assert.deepEqual(extractConstStringArray(saveSrc, 'VALID_MOUTH_STYLE_IDS'), mouthIds);
  assert.deepEqual(extractConstStringArray(saveSrc, 'VALID_FACE_ACCESSORY_IDS'), accIds);
  assert.deepEqual(extractConstStringArray(saveSrc, 'VALID_EYE_PUPIL_STYLES'), pupilIds);

  assert.ok(saveSrc.includes('static func normalize_8axis_recipe_fields('));
  assert.ok(cosSrc.includes('"eye_patch"'));
  assert.ok(cosSrc.includes('"nose_patch"'));
  assert.ok(cosSrc.includes('"mouth_patch"'));
  assert.ok(cosSrc.includes('"face_accessory"'));
  assert.ok(cosSrc.includes('face_y_offset_v'));

  for (const tok of [
    '"eyeShapeId"',
    '"noseStyleId"',
    '"mouthStyleId"',
    '"faceAccessoryId"',
    'myconid_spore_cap_01',
    'dragonborn_crest_horns_02',
    'bladekin_fin_ears_01',
    'aasimar_halo_01',
    'fanged_orcish_05',
  ]) {
    assert.ok(npcSrc.includes(tok), `npc_appearance_presenter.gd missing ${tok}`);
  }
});

test('4. Split species generalization, Myconid hair suppression, expressions, poses, and CLAUDE.md section 7 UI rules', () => {
  const avatarSrc = readText('godot/scripts/studio_stage_avatar.gd');
  const stageSrc = readText('godot/scripts/studio_stage.gd');
  const custSrc = readText('godot/scripts/character_customizer.gd');
  const uiSrc = readText('godot/scripts/studio_ui.gd');

  assert.deepEqual(extractConstStringArray(avatarSrc, 'SPLIT_SPECIES'), SPLIT_SPECIES_5);
  assert.ok(avatarSrc.includes('suppress_myconid_hair'));
  assert.ok(avatarSrc.includes('myconid_spore_cap_01'));
  assert.ok(avatarSrc.includes('suppress_double_halo'));

  assert.ok(stageSrc.includes('rig.blend_action_pose('));
  assert.ok(stageSrc.includes('FacialChannelsScript'));
  assert.ok(stageSrc.includes('func set_expression('));
  assert.deepEqual(extractConstStringArray(stageSrc, 'EXPRESSIONS'), EXPECTED_EXPRESSIONS);

  for (const expr of EXPECTED_EXPRESSIONS) {
    assert.ok(custSrc.includes(`"${expr}":`), `character_customizer.gd EXPRESSIONS missing ${expr}`);
  }
  for (const pose of EXPECTED_POSES) {
    assert.ok(stageSrc.includes(`"${pose}":`), `studio_stage.gd ACTIONS missing ${pose}`);
    assert.ok(custSrc.includes(`"${pose}":`), `character_customizer.gd POSES missing ${pose}`);
  }
  for (const alias of ['1h_sword', 'sword_draw', 'bow', 'magic_staff', 'cast']) {
    assert.ok(custSrc.includes(`"${alias}":`), `character_customizer.gd POSE_ALIASES missing ${alias}`);
  }

  // UI sub-tabs expose all 8 axes without monospace fonts
  for (const tok of ['"EyeShape"', '"Pupil"', '"Nose"', '"Mouth"', '"FaceAcc"', '"Ears"', '"Expr"', '"Pose"']) {
    assert.ok(uiSrc.includes(tok), `studio_ui.gd missing ${tok}`);
  }
  for (const [rel, txt] of [['godot/scripts/studio_ui.gd', uiSrc], ['godot/scripts/character_customizer.gd', custSrc]]) {
    assert.equal(/monospace|ui-monospace|courier/i.test(txt), false, `${rel} must not use monospace fonts`);
  }
});

test('5. Strict scope guard: zero wardrobe/garment or src/contracts modifications', () => {
  const status = execFileSync('git', ['status', '--short'], { cwd: REPO_ROOT, encoding: 'utf8' });
  const forbidden = [
    'src/contracts/',
    'godot/data/wardrobe_',
    'godot/scripts/seed_wardrobe_runtime.gd',
    'data/characters/cultural_wardrobes.json',
    'data/characters/steppe_outfits.json',
  ];
  for (const line of status.split('\n').filter(Boolean)) {
    const file = line.slice(3).trim();
    for (const pat of forbidden) {
      assert.equal(file.includes(pat), false, `Forbidden file modified: ${file}`);
    }
  }
});
