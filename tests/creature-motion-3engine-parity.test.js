import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  ARCHETYPE_ACTION_CATALOG,
  SPECIES_AUTHENTIC_CLIPS,
} from '../src/core/creature_motion/CreatureActions.js';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(HERE, '..');

const RUST_TYPES_PATH = path.join(REPO_ROOT, 'rust/seed_core/src/motion_v2/types.rs');
const RUST_EVAL_PATH = path.join(REPO_ROOT, 'rust/seed_core/src/motion_v2/evaluator.rs');
const RUST_MOD_PATH = path.join(REPO_ROOT, 'rust/seed_core/src/motion_v2/mod.rs');
const GODOT_ANIM_PATH = path.join(REPO_ROOT, 'godot/scripts/creature_animator.gd');
const MONSTERS_DIR = path.join(REPO_ROOT, 'src/content/packs/monsters');

const REQUIRED_CLIPS = Object.freeze([
  'wolf_snarl_stalk',
  'bear_rear_roar',
  'boar_mud_wallow',
  'slime_split_pulse',
  'slime_absorb',
  'spider_web_drop',
  'spider_threat_rear',
  'bat_echo_screech',
  'bat_swoop_dive',
  'lizard_swim_ambush',
  'shamble_lunge',
  'corpse_feast',
  'boulder_heave',
  'troll_regen_crouch',
  'goatman_ram_butt',
  'rat_burrow_scurry',
  'bandit_whistle_signal',
]);

const REQUIRED_ARCHETYPES = Object.freeze([
  'quadruped',
  'biped',
  'avian_winged',
  'crustacean_arachnid',
  'aquatic',
  'serpentine',
  'gel',
  'floating_ethereal',
]);

function extractBalancedBlock(src, startIdx, openCh, closeCh) {
  let depth = 0;
  for (let i = startIdx; i < src.length; i += 1) {
    const ch = src[i];
    if (ch === openCh) depth += 1;
    else if (ch === closeCh) {
      depth -= 1;
      if (depth === 0) return src.slice(startIdx, i + 1);
    }
  }
  return '';
}

function parseQuotedStrings(text) {
  return [...text.matchAll(/"([a-z0-9_]+)"/g)].map((m) => m[1]);
}

function stripJsComments(source) {
  let out = '';
  let i = 0;
  let state = 'code';
  while (i < source.length) {
    const ch = source[i];
    const next = i + 1 < source.length ? source[i + 1] : '';
    if (state === 'line') {
      if (ch === '\n') {
        out += '\n';
        state = 'code';
      }
      i += 1;
      continue;
    }
    if (state === 'block') {
      if (ch === '*' && next === '/') {
        i += 2;
        state = 'code';
      } else {
        if (ch === '\n') out += '\n';
        i += 1;
      }
      continue;
    }
    if (state === 'single' || state === 'double' || state === 'template') {
      out += ch;
      if (ch === '\\' && i + 1 < source.length) {
        out += next;
        i += 2;
        continue;
      }
      if ((state === 'single' && ch === "'") || (state === 'double' && ch === '"') || (state === 'template' && ch === '`')) {
        state = 'code';
      }
      i += 1;
      continue;
    }
    if (ch === '/' && next === '/') {
      i += 2;
      state = 'line';
      continue;
    }
    if (ch === '/' && next === '*') {
      i += 2;
      state = 'block';
      continue;
    }
    if (ch === "'") state = 'single';
    else if (ch === '"') state = 'double';
    else if (ch === '`') state = 'template';
    out += ch;
    i += 1;
  }
  return out;
}

function walkJsFiles(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walkJsFiles(full, out);
    else if (entry.name.endsWith('.js')) out.push(full);
  }
  return out;
}

test('all 17 species-authentic clips have 1:1 metadata & evaluator parity across JS, Rust motion_v2, and Godot creature_animator.gd', () => {
  const rustTypes = fs.readFileSync(RUST_TYPES_PATH, 'utf8');
  const rustEval = fs.readFileSync(RUST_EVAL_PATH, 'utf8');
  const rustMod = fs.readFileSync(RUST_MOD_PATH, 'utf8');
  const godotSrc = fs.readFileSync(GODOT_ANIM_PATH, 'utf8');

  // Verify JS base set
  assert.deepEqual(Object.keys(SPECIES_AUTHENTIC_CLIPS), [...REQUIRED_CLIPS]);

  // Extract Rust SPECIES_AUTHENTIC_CLIPS specs
  const rustSpecsStart = rustTypes.indexOf('pub const SPECIES_AUTHENTIC_CLIPS:');
  assert.ok(rustSpecsStart >= 0, 'Rust SPECIES_AUTHENTIC_CLIPS missing from motion_v2/types.rs');
  const rustSpecsEq = rustTypes.indexOf('= [', rustSpecsStart);
  const rustSpecsBlock = extractBalancedBlock(rustTypes, rustSpecsEq + 2, '[', ']');

  // Extract Godot SPECIES_AUTHENTIC_CLIPS array and SPECIES_CLIP_METADATA dictionary
  const gdArrStart = godotSrc.indexOf('const SPECIES_AUTHENTIC_CLIPS: Array = [');
  assert.ok(gdArrStart >= 0, 'Godot SPECIES_AUTHENTIC_CLIPS missing from creature_animator.gd');
  const gdArrBlock = extractBalancedBlock(godotSrc, godotSrc.indexOf('[', gdArrStart), '[', ']');
  const gdClipKeys = parseQuotedStrings(gdArrBlock);
  assert.deepEqual(gdClipKeys, [...REQUIRED_CLIPS], 'Godot SPECIES_AUTHENTIC_CLIPS keys drifted from JS');

  const gdMetaStart = godotSrc.indexOf('const SPECIES_CLIP_METADATA: Dictionary = {');
  assert.ok(gdMetaStart >= 0, 'Godot SPECIES_CLIP_METADATA missing');
  const gdMetaBlock = extractBalancedBlock(godotSrc, godotSrc.indexOf('{', gdMetaStart), '{', '}');

  const gdEvalStart = godotSrc.indexOf('func _evaluate_species_authentic_pose(');
  assert.ok(gdEvalStart >= 0, 'Godot _evaluate_species_authentic_pose missing');
  const gdEvalBody = godotSrc.slice(gdEvalStart);

  // Rust re-exports & evaluator presence
  assert.ok(rustMod.includes('SPECIES_AUTHENTIC_CLIPS'), 'Rust motion_v2/mod.rs must re-export SPECIES_AUTHENTIC_CLIPS');
  assert.ok(rustMod.includes('ARCHETYPE_ACTION_CATALOG'), 'Rust motion_v2/mod.rs must re-export ARCHETYPE_ACTION_CATALOG');
  assert.ok(rustMod.includes('evaluate_species_authentic_pose'), 'Rust motion_v2/mod.rs must re-export evaluate_species_authentic_pose');
  assert.ok(godotSrc.includes('SPECIES_AUTHENTIC_CLIPS.has(p)'), 'Godot has_explicit_primitive must recognize SPECIES_AUTHENTIC_CLIPS');

  for (const clipKey of REQUIRED_CLIPS) {
    const jsSpec = SPECIES_AUTHENTIC_CLIPS[clipKey];

    // Check Rust spec entry parity
    const rustKeyIdx = rustSpecsBlock.indexOf(`key: "${clipKey}"`);
    assert.ok(rustKeyIdx >= 0, `Rust SPECIES_AUTHENTIC_CLIPS missing key "${clipKey}"`);
    const rustEntrySlice = extractBalancedBlock(rustSpecsBlock, rustSpecsBlock.lastIndexOf('{', rustKeyIdx), '{', '}');
    const rustDurM = /duration_sec:\s*([0-9.]+)/.exec(rustEntrySlice);
    const rustLoopM = /is_loop:\s*(true|false)/.exec(rustEntrySlice);
    const rustFbM = /fallback:\s*"([a-z0-9_]+)"/.exec(rustEntrySlice);
    const rustGelM = /uses_gel_deform:\s*(true|false)/.exec(rustEntrySlice);
    assert.ok(rustDurM && Math.abs(Number(rustDurM[1]) - jsSpec.duration) < 1e-5, `Rust duration mismatch for ${clipKey}`);
    assert.equal(rustLoopM?.[1], String(jsSpec.loop), `Rust loop mismatch for ${clipKey}`);
    assert.equal(rustFbM?.[1], jsSpec.fallback, `Rust fallback mismatch for ${clipKey}`);
    assert.equal(rustGelM?.[1], String(jsSpec.usesGelDeform), `Rust uses_gel_deform mismatch for ${clipKey}`);

    // Check Rust enum variant & evaluator match arm
    const rustEnumM = new RegExp(`"${clipKey}"\\s*=>\\s*Some\\(Self::([A-Za-z]+)\\)`).exec(rustTypes);
    assert.ok(rustEnumM, `Rust SpeciesAuthenticClipId::from_str_id missing "${clipKey}"`);
    assert.ok(
      rustEval.includes(`SpeciesAuthenticClipId::${rustEnumM[1]} =>`),
      `Rust evaluate_species_authentic_pose missing arm for ${rustEnumM[1]}`
    );

    // Check Godot metadata & procedural pose match arm parity
    const gdLineRe = new RegExp(`"${clipKey}":\\s*\\{([^\\n]+)\\}`);
    const gdLineM = gdLineRe.exec(gdMetaBlock);
    assert.ok(gdLineM, `Godot SPECIES_CLIP_METADATA missing "${clipKey}"`);
    const gdFields = gdLineM[1];
    const gdDurM = /"duration":\s*([0-9.]+)/.exec(gdFields);
    const gdLoopM = /"loop":\s*(true|false)/.exec(gdFields);
    const gdFbM = /"fallback":\s*"([a-z0-9_]+)"/.exec(gdFields);
    const gdGelM = /"uses_gel_deform":\s*(true|false)/.exec(gdFields);
    assert.ok(gdDurM && Math.abs(Number(gdDurM[1]) - jsSpec.duration) < 1e-5, `Godot duration mismatch for ${clipKey}`);
    assert.equal(gdLoopM?.[1], String(jsSpec.loop), `Godot loop mismatch for ${clipKey}`);
    assert.equal(gdFbM?.[1], jsSpec.fallback, `Godot fallback mismatch for ${clipKey}`);
    assert.equal(gdGelM?.[1], String(jsSpec.usesGelDeform), `Godot uses_gel_deform mismatch for ${clipKey}`);
    assert.ok(gdEvalBody.includes(`"${clipKey}":`), `Godot _evaluate_species_authentic_pose missing match arm for "${clipKey}"`);
  }
});

test('all 8 canonical creature body archetypes match 1:1 across JS, Rust, and Godot catalogs', () => {
  const rustTypes = fs.readFileSync(RUST_TYPES_PATH, 'utf8');
  const godotSrc = fs.readFileSync(GODOT_ANIM_PATH, 'utf8');

  assert.deepEqual(Object.keys(ARCHETYPE_ACTION_CATALOG), [...REQUIRED_ARCHETYPES]);

  const rustCatStart = rustTypes.indexOf('pub const ARCHETYPE_ACTION_CATALOG:');
  assert.ok(rustCatStart >= 0, 'Rust ARCHETYPE_ACTION_CATALOG missing');
  const rustCatEq = rustTypes.indexOf('= [', rustCatStart);
  const rustCatBlock = extractBalancedBlock(rustTypes, rustCatEq + 2, '[', ']');

  const gdCatStart = godotSrc.indexOf('const ARCHETYPE_ACTION_CATALOG: Dictionary = {');
  assert.ok(gdCatStart >= 0, 'Godot ARCHETYPE_ACTION_CATALOG missing');
  const gdCatBlock = extractBalancedBlock(godotSrc, godotSrc.indexOf('{', gdCatStart), '{', '}');

  const rustArchVariantByKey = {
    quadruped: 'Quadruped',
    biped: 'Biped',
    avian_winged: 'AvianWinged',
    crustacean_arachnid: 'CrustaceanArachnid',
    aquatic: 'Aquatic',
    serpentine: 'Serpentine',
    gel: 'Gel',
    floating_ethereal: 'FloatingEthereal',
  };

  for (const archKey of REQUIRED_ARCHETYPES) {
    const jsEntry = ARCHETYPE_ACTION_CATALOG[archKey];

    // Rust catalog entry check
    const rAnchor = `archetype: CreatureArchetypeKey::${rustArchVariantByKey[archKey]}`;
    const rIdx = rustCatBlock.indexOf(rAnchor);
    assert.ok(rIdx >= 0, `Rust ARCHETYPE_ACTION_CATALOG missing ${archKey}`);
    const rStruct = extractBalancedBlock(rustCatBlock, rustCatBlock.lastIndexOf('{', rIdx), '{', '}');
    const rSigM = /species_signature:\s*&\[([^\]]*)\]/.exec(rStruct);
    assert.ok(rSigM, `Rust ARCHETYPE_ACTION_CATALOG missing species_signature for ${archKey}`);
    assert.deepEqual(
      parseQuotedStrings(rSigM[1]),
      [...jsEntry.speciesSignature],
      `Rust species_signature mismatch for ${archKey}`
    );

    // Godot catalog entry check
    const gAnchor = `"${archKey}": {`;
    const gIdx = gdCatBlock.indexOf(gAnchor);
    assert.ok(gIdx >= 0, `Godot ARCHETYPE_ACTION_CATALOG missing ${archKey}`);
    const gDict = extractBalancedBlock(gdCatBlock, gdCatBlock.indexOf('{', gIdx), '{', '}');
    const gSigM = /"species_signature":\s*\[([^\]]*)\]/.exec(gDict);
    assert.ok(gSigM, `Godot ARCHETYPE_ACTION_CATALOG missing species_signature for ${archKey}`);
    assert.deepEqual(
      parseQuotedStrings(gSigM[1]),
      [...jsEntry.speciesSignature],
      `Godot species_signature mismatch for ${archKey}`
    );
  }
});

test('src/content/packs/monsters/ has zero real code matte_voxel material keys remaining', () => {
  const files = walkJsFiles(MONSTERS_DIR);
  assert.ok(files.length >= 70, `Expected monster pack files under ${MONSTERS_DIR}`);
  const offending = [];
  for (const file of files) {
    const code = stripJsComments(fs.readFileSync(file, 'utf8'));
    if (code.includes('matte_voxel')) {
      offending.push(path.relative(REPO_ROOT, file));
    }
  }
  assert.deepEqual(offending, [], `Found code matte_voxel in monsters pack: ${offending.join(', ')}`);
});
