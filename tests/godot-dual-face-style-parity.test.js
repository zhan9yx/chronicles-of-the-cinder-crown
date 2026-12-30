/**
 * @file tests/godot-dual-face-style-parity.test.js
 * Comprehensive Wave 9-2 parity verification across:
 *   - `scripts/export/wardrobe/compile-studio-parts.mjs` & `godot/data/studio_parts_v1.json`
 *   - `rust/seed_core/src/character_v2/{types,mod,appearance}.rs`
 *   - `data/characters/{appearance.schema,face_profiles,race_appearance_profiles}.json`
 *   - `godot/scripts/{appearance_draft,character_customizer,studio_ui,studio_stage_avatar,studio_stage_cosmetics,studio_stage,character_save_adapter,npc_appearance_presenter}.gd`
 *   - `godot/tests/headless_dual_face_style.gd`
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

const W92_GD_FILES = [
  'godot/scripts/appearance_draft.gd',
  'godot/scripts/character_customizer.gd',
  'godot/scripts/studio_ui.gd',
  'godot/scripts/studio_stage_avatar.gd',
  'godot/scripts/studio_stage_cosmetics.gd',
  'godot/scripts/studio_stage.gd',
  'godot/scripts/character_save_adapter.gd',
  'godot/scripts/npc_appearance_presenter.gd',
  'godot/tests/headless_dual_face_style.gd',
];

const EXPECTED_FACE_STYLES = ['sculpted_c3', 'planar_noir'];
const EXPECTED_V7_LIVE_FACE_STYLES = ['v7_option3'];
const EXPECTED_ALL_FACE_STYLES = ['v7_option3', 'sculpted_c3', 'planar_noir'];
const EXPECTED_LEGACY_MIGRATABLE_STYLES = ['sculpted_c3', 'planar_noir', 'option_a', 'option_b'];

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

test('1. compile-studio-parts.mjs --check passes and studio_parts_v1.json ships 347 sculpted_c3 + 361 planar_noir parts under 8 MB', () => {
  execFileSync('node', ['scripts/export/wardrobe/compile-studio-parts.mjs', '--check'], {
    cwd: REPO_ROOT,
    stdio: 'pipe',
  });

  const stat = fs.statSync(path.join(REPO_ROOT, 'godot/data/studio_parts_v1.json'));
  assert.ok(stat.size < 8 * 1024 * 1024, `studio_parts_v1.json must stay < 8 MB, got ${stat.size} bytes`);

  const fp = readJson('data/characters/face_profiles.json');
  const bake = readJson('godot/data/studio_parts_v1.json');

  assert.deepEqual(bake.faceStyles, EXPECTED_FACE_STYLES);
  assert.equal(Object.keys(bake.parts).length, 347, 'sculpted_c3 parts count must match expanded 347 catalog');
  assert.ok(bake.styleFaceOffsets?.planar_noir, 'styleFaceOffsets.planar_noir missing');
  assert.ok(bake.styleParts?.planar_noir, 'styleParts.planar_noir missing');

  const planar = bake.styleParts.planar_noir;
  const faceIds = Object.keys(fp.facePresets);
  const eyeShapeIds = Object.keys(fp.eyeShapes);
  const noseIds = Object.keys(fp.noseStyles);
  const mouthIds = Object.keys(fp.mouthStyles);
  const hairIds = Object.keys(fp.hairstyles);
  const browIds = Object.keys(fp.eyebrows);
  const beardIds = Object.keys(fp.beards);
  const earHornIds = Object.keys(fp.earHornAttachments);
  const markIds = Object.keys(fp.tattooScars);
  const accIds = Object.keys(fp.faceAccessories);
  const pupilIds = ['round', 'vertical_slit', 'horizontal_rect', 'glowing_core'];

  const expectedPlanarKeys = [];
  for (const f of faceIds) {
    expectedPlanarKeys.push(f);
    for (const p of pupilIds) expectedPlanarKeys.push(`${f}/eyes/${p}`);
    for (const m of markIds) expectedPlanarKeys.push(`${f}/${m}`);
  }
  for (const es of eyeShapeIds) {
    for (const p of pupilIds) expectedPlanarKeys.push(`eye_shape/${es}/${p}`);
  }
  for (const n of noseIds) expectedPlanarKeys.push(`nose/${n}`);
  for (const mo of mouthIds) expectedPlanarKeys.push(`mouth/${mo}`);
  for (const h of hairIds) {
    for (const v of ['hair.default', 'hair.under_hat', 'hair.under_helmet']) expectedPlanarKeys.push(`${h}/${v}`);
  }
  for (const b of browIds) expectedPlanarKeys.push(b);
  for (const bd of beardIds) expectedPlanarKeys.push(bd);
  for (const eh of earHornIds) expectedPlanarKeys.push(eh);
  for (const ac of accIds) expectedPlanarKeys.push(ac);

  // Split-species Planar Noir overrides (14 keys)
  expectedPlanarKeys.push('species/dragonborn_head');
  for (const p of pupilIds) expectedPlanarKeys.push(`species/dragonborn_head/eyes/${p}`);
  expectedPlanarKeys.push('species/myconid_head');
  for (const p of pupilIds) expectedPlanarKeys.push(`species/myconid_head/eyes/${p}`);
  expectedPlanarKeys.push(
    'species/myconid_cap',
    'species/tiefling_horns_ears',
    'species/bladekin_crest',
    'species/aasimar_halo'
  );

  assert.equal(expectedPlanarKeys.length, 361);
  assert.equal(Object.keys(planar).length, 361);
  for (const key of expectedPlanarKeys) {
    const entry = planar[key];
    assert.ok(entry && entry.bytes > 0 && typeof entry.glb === 'string' && entry.glb.length > 0, `Missing/empty planar part: ${key}`);
  }
});

test('2. Cross-engine Rust <-> JSON Schema <-> GDScript dual catalog & live V7 Option-3 faceStyle parity', () => {
  const schema = readJson('data/characters/appearance.schema.json');
  const rustTypes = readText('rust/seed_core/src/character_v2/types.rs');
  const rustMod = readText('rust/seed_core/src/character_v2/mod.rs');
  const rustApp = readText('rust/seed_core/src/character_v2/appearance.rs');
  const draftSrc = readText('godot/scripts/appearance_draft.gd');
  const saveSrc = readText('godot/scripts/character_save_adapter.gd');
  const cosSrc = readText('godot/scripts/studio_stage_cosmetics.gd');
  const npcSrc = readText('godot/scripts/npc_appearance_presenter.gd');
  const custSrc = readText('godot/scripts/character_customizer.gd');
  const rigSrc = readText('godot/scripts/avatar_rig.gd');
  const replSrc = readText('godot/scripts/character_replication.gd');
  const avatarSrc = readText('godot/scripts/studio_stage_avatar.gd');

  // Legacy dual-style catalog/schema/Rust/draft parity remains intact.
  assert.deepEqual(schema.$defs.FaceStyleId.enum, EXPECTED_FACE_STYLES);
  assert.deepEqual(schema.$defs.V7FaceStyleId.enum, EXPECTED_ALL_FACE_STYLES);
  assert.ok(
    Array.isArray(schema.properties?.faceStyle?.oneOf) &&
      schema.properties.faceStyle.oneOf.some((entry) => entry.const === 'v7_option3'),
    'appearance.schema.json properties.faceStyle must accept v7_option3'
  );
  assert.ok(rustTypes.includes('pub const DEFAULT_FACE_STYLE: &str = "sculpted_c3";'));
  assert.ok(rustTypes.includes('pub const FACE_STYLE_ALLOWLIST_2: [&str; 2] = ["sculpted_c3", "planar_noir"];'));
  assert.ok(rustTypes.includes('#[serde(default = "default_face_style")]'));
  assert.ok(rustTypes.includes('pub face_style: String,'));
  assert.ok(rustTypes.includes('InvalidFaceStyle'));
  assert.ok(rustMod.includes('FACE_STYLE_ALLOWLIST_2.contains(&recipe.face_style.as_str())'));
  assert.ok(rustApp.includes('UnknownFaceStyle'));
  assert.ok(rustApp.includes('pub fn set_face_style('));

  assert.deepEqual(extractConstStringArray(draftSrc, 'ALLOWED_FACE_STYLES'), EXPECTED_FACE_STYLES);
  assert.deepEqual(extractConstStringArray(cosSrc, 'SUPPORTED_FACE_STYLES'), EXPECTED_FACE_STYLES);
  assert.ok(cosSrc.includes('const V7_OPTION3_STYLE := "v7_option3"'));
  assert.deepEqual(extractConstStringArray(cosSrc, 'ALL_FACE_STYLES'), EXPECTED_ALL_FACE_STYLES);

  // Live Godot runtime enforces single canonical V7 Option-3 standard (e68c3da8)
  // while migrating retired legacy face styles cleanly on save load.
  assert.ok(saveSrc.includes('const DEFAULT_FACE_STYLE: String = "v7_option3"'));
  assert.deepEqual(extractConstStringArray(saveSrc, 'VALID_FACE_STYLES'), EXPECTED_V7_LIVE_FACE_STYLES);
  assert.deepEqual(extractConstStringArray(saveSrc, 'LEGACY_MIGRATABLE_FACE_STYLES'), EXPECTED_LEGACY_MIGRATABLE_STYLES);
  assert.ok(saveSrc.includes('out["faceStyle"] = DEFAULT_FACE_STYLE'));
  assert.ok(npcSrc.includes('const DEFAULT_FACE_STYLE: String = "v7_option3"'));
  assert.deepEqual(extractConstStringArray(npcSrc, 'VALID_FACE_STYLES'), EXPECTED_V7_LIVE_FACE_STYLES);
  assert.ok(custSrc.includes('const DEFAULT_FACE_STYLE := "v7_option3"'));
  assert.ok(custSrc.includes('"legacy_face_style_retired"'));
  assert.ok(rigSrc.includes('const CANONICAL_FACE_STYLE: String = "v7_option3"'));
  assert.ok(replSrc.includes('const CANONICAL_FACE_STYLE: String = "v7_option3"'));
  assert.ok(avatarSrc.includes('const CANONICAL_FACE_STYLE := "v7_option3"'));
});

test('3. Godot Customizer UI Face Style Toggle, split species planar routing, and GDScript hygiene gates', () => {
  for (const rel of W92_GD_FILES) {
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

  const uiSrc = readText('godot/scripts/studio_ui.gd');
  const custSrc = readText('godot/scripts/character_customizer.gd');
  const cosSrc = readText('godot/scripts/studio_stage_cosmetics.gd');
  const avatarSrc = readText('godot/scripts/studio_stage_avatar.gd');
  const stageSrc = readText('godot/scripts/studio_stage.gd');

  assert.equal(uiSrc.toLowerCase().includes('monospace'), false, 'studio_ui.gd must not use monospace font');
  assert.ok(uiSrc.includes('_chips(top, "Style", host.FACE_STYLES, host.select_face_style'));
  assert.ok(uiSrc.includes('_choices("FaceStyle"'));
  assert.ok(uiSrc.includes('host.select_face_style'));
  assert.ok(custSrc.includes('func select_face_style('));
  assert.ok(custSrc.includes('"face_style":'));
  assert.ok(cosSrc.includes('species/dragonborn_head'));
  assert.ok(cosSrc.includes('species/myconid_head'));
  assert.ok(cosSrc.includes('species/myconid_cap'));
  assert.ok(cosSrc.includes('species/tiefling_horns_ears'));
  assert.ok(cosSrc.includes('species/bladekin_crest'));
  assert.ok(cosSrc.includes('species/aasimar_halo'));
  assert.equal(cosSrc.includes('matte_voxel'), false);
  assert.ok(cosSrc.includes('is_planar_dragon := is_planar and race_id == DRAGONBORN_RACE'));
  assert.ok(avatarSrc.includes('preview_face_style'));
  assert.ok(avatarSrc.includes('v7_recipe["faceStyle"] = Cosmetics.V7_OPTION3_STYLE'));
  assert.ok(avatarSrc.includes('var face_style := Cosmetics.V7_OPTION3_STYLE'));
  assert.ok(avatarSrc.includes('suppress_myconid_hair'));
  assert.ok(avatarSrc.includes('suppress_double_halo'));
  assert.ok(avatarSrc.includes('"canonical_v7": true'));
  assert.ok(avatarSrc.includes('"legacy_fallback_active": false'));
  assert.equal(
    avatarSrc.includes('suppress_dragonborn_planar_hair'),
    false,
    'studio_stage_avatar.gd retired planar_noir runtime hair suppression under V7 Option-3 unification'
  );
  assert.ok(stageSrc.includes('"face_style":'));
});
