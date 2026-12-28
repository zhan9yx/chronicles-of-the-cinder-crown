import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const REPO_ROOT = fileURLToPath(new URL('../', import.meta.url));
const readText = (rel) => fs.readFileSync(path.join(REPO_ROOT, rel), 'utf8');

const SPACED_MIDDOT_RE = /\s\u00b7|\u00b7\s/;
const EMOJI_RE = /\p{Extended_Pictographic}/gu;
const STATIC_GDEXT_TYPE_RE =
  /(?::\s*|->\s*|as\s+)(Seed(?:Runtime|WorldGen|Save|QuestRuntime|FluidExchange|TerrainEdits|Settlement|NpcAgent|SubsystemHub|Combat|CharacterMotion)Node)\b/;

const ANIMATOR_REL = 'godot/scripts/creature_animator.gd';
const FEEDBACK_REL = 'godot/scripts/combat_feedback.gd';
const AUDIO_REL = 'godot/scripts/seed_audio_director.gd';
const VFX_ACTORS_REL = 'godot/scripts/combat_vfx_actors.gd';
const COMBAT_SETS_REL = 'godot/data/motion_library/v2/combat_sets.json';
const COMBAT_SETS_SRC_REL = 'data/motion_library/v2/combat_sets.json';

function stripGdComments(source) {
  let out = '';
  let inStr = false;
  let inTriple = false;
  let quote = '';
  for (let i = 0; i < source.length; i += 1) {
    const ch = source[i];
    if (inTriple) {
      if (source.slice(i, i + 3) === '"""') {
        inTriple = false;
        out += '"""';
        i += 2;
        continue;
      }
      out += ch;
      continue;
    }
    if (inStr) {
      out += ch;
      if (ch === '\\' && i + 1 < source.length) {
        out += source[i + 1];
        i += 1;
        continue;
      }
      if (ch === quote) inStr = false;
      continue;
    }
    if (ch === '#') {
      while (i < source.length && source[i] !== '\n') i += 1;
      if (i < source.length) out += '\n';
      continue;
    }
    if (source.slice(i, i + 3) === '"""') {
      inTriple = true;
      out += '"""';
      i += 2;
      continue;
    }
    if (ch === '"' || ch === "'") {
      inStr = true;
      quote = ch;
    }
    out += ch;
  }
  return out;
}

function extractConstBlock(source, constName, openChar, closeChar) {
  const re = new RegExp(`const\\s+${constName}[^=]*=\\s*\\${openChar}`);
  const match = re.exec(source);
  assert.ok(match, `Missing const ${constName}`);
  const startIdx = match.index + match[0].length - 1;
  let depth = 0;
  let inStr = false;
  let inTriple = false;
  let quote = '';
  for (let i = startIdx; i < source.length; i += 1) {
    const ch = source[i];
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
      if (ch === quote) inStr = false;
      continue;
    }
    if (ch === '#') {
      while (i < source.length && source[i] !== '\n') i += 1;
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
    if (ch === openChar) depth += 1;
    else if (ch === closeChar) {
      depth -= 1;
      if (depth === 0) return source.slice(startIdx, i + 1);
    }
  }
  assert.fail(`Unclosed const ${constName}`);
}

function extractTopLevelDictEntries(dictBlock) {
  const entries = {};
  let depth = 0;
  let inStr = false;
  let quote = '';
  for (let i = 0; i < dictBlock.length; i += 1) {
    const ch = dictBlock[i];
    if (inStr) {
      if (ch === '\\') {
        i += 1;
        continue;
      }
      if (ch === quote) inStr = false;
      continue;
    }
    if (ch === '#') {
      while (i < dictBlock.length && dictBlock[i] !== '\n') i += 1;
      continue;
    }
    if (ch === '{' || ch === '[') {
      depth += 1;
      continue;
    }
    if (ch === '}' || ch === ']') {
      depth -= 1;
      continue;
    }
    if (depth === 1 && (ch === '"' || ch === "'")) {
      const start = i + 1;
      let j = start;
      while (j < dictBlock.length && dictBlock[j] !== ch) {
        if (dictBlock[j] === '\\') j += 2;
        else j += 1;
      }
      const key = dictBlock.slice(start, j);
      let k = j + 1;
      while (k < dictBlock.length && /\s/.test(dictBlock[k])) k += 1;
      if (dictBlock[k] === ':') {
        let vStart = k + 1;
        while (vStart < dictBlock.length && /\s/.test(dictBlock[vStart])) vStart += 1;
        if (dictBlock[vStart] === '"' || dictBlock[vStart] === "'") {
          const vq = dictBlock[vStart];
          let vEnd = vStart + 1;
          while (vEnd < dictBlock.length && dictBlock[vEnd] !== vq) {
            if (dictBlock[vEnd] === '\\') vEnd += 2;
            else vEnd += 1;
          }
          entries[key] = dictBlock.slice(vStart + 1, vEnd);
          i = vEnd;
          continue;
        }
        entries[key] = true;
      }
      i = j;
    }
  }
  return entries;
}

function extractStringArray(arrayBlock) {
  return [...arrayBlock.matchAll(/"([^"]+)"/g)].map((m) => m[1]);
}

function assertBalancedGdSyntax(relPath, source) {
  let paren = 0;
  let bracket = 0;
  let brace = 0;
  let inStr = false;
  let inTriple = false;
  let quote = '';
  for (let i = 0; i < source.length; i += 1) {
    const ch = source[i];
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
      if (ch === quote) inStr = false;
      continue;
    }
    if (ch === '#') {
      while (i < source.length && source[i] !== '\n') i += 1;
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
    if (ch === '(') paren += 1;
    else if (ch === ')') paren -= 1;
    else if (ch === '[') bracket += 1;
    else if (ch === ']') bracket -= 1;
    else if (ch === '{') brace += 1;
    else if (ch === '}') brace -= 1;
    assert.ok(paren >= 0 && bracket >= 0 && brace >= 0, `Unmatched closing delimiter in ${relPath} at index ${i}`);
  }
  assert.equal(inStr, false, `Unterminated string in ${relPath}`);
  assert.equal(inTriple, false, `Unterminated triple-quoted string in ${relPath}`);
  assert.equal(paren, 0, `Unbalanced parentheses in ${relPath}`);
  assert.equal(bracket, 0, `Unbalanced brackets in ${relPath}`);
  assert.equal(brace, 0, `Unbalanced braces in ${relPath}`);
}

function assertCleanEmojiAndMiddot(relPath, source) {
  assert.equal(SPACED_MIDDOT_RE.test(source), false, `Spaced middot found in ${relPath}`);
  const emojis = (source.match(EMOJI_RE) || []).filter((ch) => {
    const cp = ch.codePointAt(0);
    return cp !== 0x00a9 && cp !== 0x00ae && cp !== 0x2122;
  });
  assert.equal(emojis.length, 0, `Unicode emoji found in ${relPath}: ${emojis.join('')}`);
}

function parseResolverRulesFromGd(animSrc) {
  const fnStart = animSrc.indexOf('static func resolve_monster_weapon_variant(');
  assert.ok(fnStart >= 0, 'Missing static func resolve_monster_weapon_variant');
  const fnEnd = animSrc.indexOf('\nfunc ', fnStart + 1);
  const body = animSrc.slice(fnStart, fnEnd > fnStart ? fnEnd : animSrc.length);
  const ruleRe =
    /if _has_any_token_or_substr\(sp,\s*sp_tokens,\s*(\[[^\]]+\]),\s*(\[[^\]]+\])\):\s*\n\s*if _has_any_token_or_substr\(weapon_str,\s*weapon_tokens,\s*(\[[^\]]+\]),\s*(\[[^\]]+\])\):\s*\n\s*return "([^"]+)"/g;
  const rules = [];
  for (const m of body.matchAll(ruleRe)) {
    rules.push({
      spSubstrs: JSON.parse(m[1]),
      spWords: JSON.parse(m[2]),
      wpSubstrs: JSON.parse(m[3]),
      wpWords: JSON.parse(m[4]),
      variantId: m[5],
    });
  }
  assert.equal(rules.length, 7, `Expected 7 species/weapon rules in resolve_monster_weapon_variant (got ${rules.length})`);
  return rules;
}

function evalParsedResolver(rules, variantIds, speciesId, combatSet = '', weaponId = '') {
  const sp = speciesId.trim().toLowerCase();
  const cs = combatSet.trim().toLowerCase();
  const wid = weaponId.trim().toLowerCase();
  if (!cs && !wid) return '';
  if (cs === 'unarmed' || cs === 'none' || wid === 'unarmed' || wid === 'none') return '';
  if (variantIds.includes(cs)) return cs;
  if (variantIds.includes(wid)) return wid;

  const tokenize = (raw) =>
    raw
      .trim()
      .toLowerCase()
      .replaceAll('-', '_')
      .replaceAll(' ', '_')
      .replaceAll('.', '_')
      .split('_')
      .filter(Boolean);
  const matches = (raw, tokens, substrs, words) =>
    substrs.some((s) => raw.includes(s)) || words.some((w) => tokens.includes(w));

  const spTokens = tokenize(sp);
  const weaponStr = `${cs} ${wid}`.trim();
  const weaponTokens = tokenize(weaponStr);
  for (const rule of rules) {
    if (
      matches(sp, spTokens, rule.spSubstrs, rule.spWords) &&
      matches(weaponStr, weaponTokens, rule.wpSubstrs, rule.wpWords)
    ) {
      return rule.variantId;
    }
  }
  return '';
}

test('all 7 monsterWeaponVariants in combat_sets.json are cleanly mirrored and mapped in creature_animator.gd and combat_feedback.gd', () => {
  const combatSetsBytes = fs.readFileSync(path.join(REPO_ROOT, COMBAT_SETS_REL));
  const combatSetsSrcBytes = fs.readFileSync(path.join(REPO_ROOT, COMBAT_SETS_SRC_REL));
  assert.equal(combatSetsBytes.equals(combatSetsSrcBytes), true, 'combat_sets.json mirror must match data/ source');

  const doc = JSON.parse(combatSetsBytes.toString('utf8'));
  assert.equal(doc.combatSets.length, 14, 'combat_sets.json must keep 14 canonical combatSets');
  assert.equal(doc.monsterWeaponVariants.length, 7, 'combat_sets.json must define 7 monsterWeaponVariants');

  const variantIds = doc.monsterWeaponVariants.map((v) => v.variantId);
  const variantSet = new Set(variantIds);
  for (const v of doc.monsterWeaponVariants) {
    for (const [phase, kf] of Object.entries(v.phaseKeyframes)) {
      for (const [bone, vec] of Object.entries(kf)) {
        if (bone === 'forearm.L' || bone === 'forearm.R') {
          assert.ok(vec[0] <= 0, `${v.variantId}.${phase}.${bone} must have safe elbow rx <= 0 (got ${vec[0]})`);
        }
        if (bone === 'shin.L' || bone === 'shin.R') {
          assert.ok(vec[0] >= 0, `${v.variantId}.${phase}.${bone} must have safe knee rx >= 0 (got ${vec[0]})`);
        }
      }
    }
  }

  const animSrc = readText(ANIMATOR_REL);
  const animVariantIds = extractStringArray(extractConstBlock(animSrc, 'MONSTER_WEAPON_VARIANT_IDS', '[', ']'));
  assert.deepEqual([...animVariantIds].sort(), [...variantIds].sort(), 'CreatureAnimator.MONSTER_WEAPON_VARIANT_IDS must match combat_sets.json 1:1');

  const rules = parseResolverRulesFromGd(animSrc);
  const mappedRuleVariants = rules.map((r) => r.variantId);
  assert.deepEqual([...mappedRuleVariants].sort(), [...variantIds].sort(), 'resolve_monster_weapon_variant must map all 7 variants');

  // Verify authentic race/weapon mappings + negative guards (unarmed, false-substring species, mismatched weapons)
  const cases = [
    ['goblin', 'dagger_dual', '', 'goblin_shiv_flurry'],
    ['c4_goblin_raider', '1h_axe', '', 'goblin_shiv_flurry'],
    ['orc', '2h_greatsword', '', 'orc_greataxe_cleave'],
    ['cfam_orc_warlord', '1h_axe', 'greataxe', 'orc_greataxe_cleave'],
    ['kobold', 'polearm_spear', '', 'kobold_pick_thrust'],
    ['kobold_miner', '1h_axe', 'miner_pickaxe', 'kobold_pick_thrust'],
    ['boarfolk', 'polearm_spear', '', 'boarfolk_spear_charge'],
    ['boarfolk_hunter', '', 'iron_spear', 'boarfolk_spear_charge'],
    ['skeleton', 'polearm_spear', '', 'skeleton_halberd_sweep'],
    ['skeleton_guard', '', 'steel_halberd', 'skeleton_halberd_sweep'],
    ['drow', 'bow_ranged', '', 'drow_crossbow_snap'],
    ['drow_assassin', 'crossbow', 'hand_crossbow', 'drow_crossbow_snap'],
    ['troll', '2h_hammer', '', 'troll_greatclub_overhead'],
    ['ogre_brute', '', 'iron_greatclub', 'troll_greatclub_overhead'],
    // Negative / unarmed / false-substring safety cases
    ['goblin', '', '', ''],
    ['goblin', 'unarmed', '', ''],
    ['orc', 'magic_staff', 'oak_staff', ''],
    ['skeleton', '1h_sword', 'rusty_sword', ''],
    ['drowned_sailor', 'bow_ranged', '', ''],
    ['sorcerer_cultist', '2h_greatsword', '', ''],
    ['porcupine_beast', '1h_axe', '', ''],
    ['wild_boar', 'polearm_spear', '', ''],
    ['wolf_alpha', 'polearm_spear', '', ''],
  ];
  for (const [sp, cs, wid, expected] of cases) {
    assert.equal(
      evalParsedResolver(rules, animVariantIds, sp, cs, wid),
      expected,
      `resolve_monster_weapon_variant(${sp}, ${cs}, ${wid}) expected '${expected}'`
    );
  }

  // Canonical file is godot/scripts/combat_feedback.gd (no duplicate seed_combat_feedback.gd)
  assert.equal(fs.existsSync(path.join(REPO_ROOT, 'godot/scripts/seed_combat_feedback.gd')), false);
  const fbSrc = readText(FEEDBACK_REL);
  const fbMap = extractTopLevelDictEntries(extractConstBlock(fbSrc, 'MONSTER_WEAPON_VARIANT_STYLE_MAP', '{', '}'));
  const styleBlock = extractConstBlock(fbSrc, 'WEAPON_STYLE_PROFILES', '{', '}');
  const styleKeys = Object.keys(extractTopLevelDictEntries(styleBlock));
  const intentKeys = Object.keys(extractTopLevelDictEntries(extractConstBlock(fbSrc, 'WEAPON_INTENT_CUES', '{', '}')));
  const actorsSrc = readText(VFX_ACTORS_REL);
  const audioSrc = readText(AUDIO_REL);

  assert.deepEqual(Object.keys(fbMap).sort(), [...variantIds].sort(), 'CombatFeedback.MONSTER_WEAPON_VARIANT_STYLE_MAP must map all 7 variants');
  const expectedStyleMap = {
    goblin_shiv_flurry: 'dagger_dual',
    orc_greataxe_cleave: '2h_greatsword',
    kobold_pick_thrust: 'polearm_spear',
    boarfolk_spear_charge: 'polearm_spear',
    skeleton_halberd_sweep: 'polearm_spear',
    drow_crossbow_snap: 'bow_ranged',
    troll_greatclub_overhead: '2h_hammer',
  };
  for (const id of variantIds) {
    assert.ok(variantSet.has(id));
    const mappedStyle = fbMap[id];
    assert.equal(mappedStyle, expectedStyleMap[id], `Unexpected style mapping for ${id}`);
    assert.ok(styleKeys.includes(mappedStyle), `Mapped style '${mappedStyle}' for ${id} missing from WEAPON_STYLE_PROFILES`);

    const styleSliceStart = styleBlock.indexOf(`"${mappedStyle}":`);
    const styleSliceEnd = styleBlock.indexOf('\n\t},', styleSliceStart);
    const styleSlice = styleBlock.slice(styleSliceStart, styleSliceEnd);
    const intentMatch = /"intent_id":\s*"([^"]+)"/.exec(styleSlice);
    const actorMatch = /"actor_kind":\s*"([^"]+)"/.exec(styleSlice);
    const swingSfxMatch = /"swing_sfx":\s*"([^"]+)"/.exec(styleSlice);
    const impactSfxMatch = /"impact_sfx":\s*"([^"]+)"/.exec(styleSlice);
    assert.ok(intentMatch && intentKeys.includes(intentMatch[1]), `${id} -> ${mappedStyle} must map to a canonical intent cue`);
    assert.ok(actorMatch && actorsSrc.includes(`"${actorMatch[1]}"`), `${id} -> ${mappedStyle} actor_kind must exist in combat_vfx_actors.gd`);
    assert.ok(swingSfxMatch && audioSrc.includes(`"${swingSfxMatch[1]}"`), `${id} -> ${mappedStyle} swing_sfx must exist in seed_audio_director.gd`);
    assert.ok(impactSfxMatch && audioSrc.includes(`"${impactSfxMatch[1]}"`), `${id} -> ${mappedStyle} impact_sfx must exist in seed_audio_director.gd`);
  }
  assert.ok(
    fbSrc.includes('static func resolve_monster_weapon_cue_style(variant_id: String, weapon_id: String = "") -> String:'),
    'CombatFeedback must expose static resolve_monster_weapon_cue_style helper'
  );
  assert.ok(
    fbSrc.includes('return normalize_weapon_style(wkey)'),
    'resolve_monster_weapon_cue_style must fall back to normalize_weapon_style for unknown variant IDs with weapon_id'
  );
});

test('creature_animator.gd lazy loads combat_sets.json safely, preserves unarmed motion, safe ROM, and Wave 1B metadata wiring', () => {
  const animSrc = readText(ANIMATOR_REL);
  for (const token of [
    'static var _shared_monster_weapon_variants_cache: Dictionary = {}',
    'func load_monster_weapon_variants(combat_sets_path: String = "res://data/motion_library/v2/combat_sets.json") -> Dictionary:',
    'func _ensure_monster_weapon_variants_loaded() -> void:',
    'func get_monster_weapon_variant(variant_id: String) -> Dictionary:',
    'func get_monster_weapon_variant_ids() -> PackedStringArray:',
    'func _sync_active_monster_weapon_context(cue: Dictionary = {}) -> void:',
    'func _evaluate_monster_weapon_attack_pose(',
    'has_meta("active_combat_set")',
    'has_meta("active_weapon_id")',
    'has_meta("combat_set")',
    'has_meta("weapon_id")',
    'res://data/motion_library/v2/combat_sets.json',
    'res://../data/motion_library/v2/combat_sets.json',
    'forearm_l_e.x = clampf(forearm_l_e.x, _V2_ELBOW_RX_MIN_RAD, _V2_ELBOW_RX_MAX_RAD)',
    'forearm_r_e.x = clampf(forearm_r_e.x, _V2_ELBOW_RX_MIN_RAD, _V2_ELBOW_RX_MAX_RAD)',
    'lower_euler.x = clampf(lower_euler.x, _V2_ELBOW_RX_MIN_RAD, _V2_ELBOW_RX_MAX_RAD)',
    'minf(elbow_flex_r, 0.0)',
    '_v2_sample_combat_keyframe_bone(kfs,',
    'timingDefaultsMs',
    'cadenceScale',
  ]) {
    assert.ok(animSrc.includes(token), `creature_animator.gd missing required wiring token: ${token}`);
  }

  // Ensure monster variants are NOT inserted into _v2_combat_by_id (motion_runtime_v2.gd checks combat_sets_loaded == 14)
  assert.equal(animSrc.includes('_v2_combat_by_id[vid]'), false, 'monster variants must not mutate _v2_combat_by_id');

  // Ensure _v2_check_combat_capability does not pass variant setId into resolve_monster_weapon_variant (prevents short-circuit bypass)
  const capStart = animSrc.indexOf('func _v2_check_combat_capability(');
  const capEnd = animSrc.indexOf('\nfunc ', capStart + 1);
  const capBody = animSrc.slice(capStart, capEnd);
  assert.ok(capBody.includes('cs.get("baseCombatSetId", "")'), '_v2_check_combat_capability must verify baseCombatSetId');
  assert.ok(capBody.includes('cs.get("weaponClass", "")'), '_v2_check_combat_capability must verify weaponClass');
});

test('hard combat invariants, GDScript syntax, res:// paths, duplicate funcs, and hygiene pass 100%', () => {
  const fbSrc = readText(FEEDBACK_REL);
  assert.equal(Object.keys(extractTopLevelDictEntries(extractConstBlock(fbSrc, 'WEAPON_INTENT_CUES', '{', '}'))).length, 11);
  assert.equal(Object.keys(extractTopLevelDictEntries(extractConstBlock(fbSrc, 'ELEMENTAL_FAMILY_PROFILES', '{', '}'))).length, 4);
  assert.equal(Object.keys(extractTopLevelDictEntries(extractConstBlock(fbSrc, 'WEAPON_STYLE_PROFILES', '{', '}'))).length, 14);
  assert.equal(Object.keys(extractTopLevelDictEntries(extractConstBlock(fbSrc, 'SPELL_SCHOOL_PROFILES', '{', '}'))).length, 9);

  const audioSrc = readText(AUDIO_REL);
  const cueIds = extractStringArray(extractConstBlock(audioSrc, 'CUE_IDS', '[', ']'));
  assert.equal(cueIds.length, 26, `CUE_IDS must remain locked at 26 (got ${cueIds.length})`);

  for (const rel of [ANIMATOR_REL, FEEDBACK_REL]) {
    const src = readText(rel);
    const codeOnly = stripGdComments(src);
    assertCleanEmojiAndMiddot(rel, src);
    assert.equal(STATIC_GDEXT_TYPE_RE.test(codeOnly), false, `Static GDExtension Seed*Node type found in ${rel}`);
    assert.equal(/\bParticleProcessMaterial\b/.test(codeOnly), false, `ParticleProcessMaterial found in ${rel}`);
    assertBalancedGdSyntax(rel, src);

    // Zero duplicate function definitions
    const seenFuncs = new Map();
    for (const m of codeOnly.matchAll(/^(?:static\s+)?func\s+([A-Za-z0-9_]+)\s*\(/gm)) {
      const fn = m[1];
      const count = (seenFuncs.get(fn) || 0) + 1;
      seenFuncs.set(fn, count);
      assert.equal(count, 1, `Duplicate func '${fn}' in ${rel}`);
    }

    // All preload("res://...") targets must exist unconditionally
    for (const m of codeOnly.matchAll(/preload\("res:\/\/([^"]+)"\)/g)) {
      const target = path.resolve(REPO_ROOT, 'godot', m[1]);
      assert.ok(fs.existsSync(target), `Missing preload target res://${m[1]} referenced in ${rel}`);
    }
    // All primary res:// data/script paths must exist (skipping only pre-existing optional FileAccess fallback probes)
    for (const m of codeOnly.matchAll(/"res:\/\/([^"]+)"/g)) {
      const sub = m[1];
      if (sub.includes('%')) continue;
      if (sub === '../data/motion_library/motion_program.v2.json') continue;
      const target = path.resolve(REPO_ROOT, 'godot', sub);
      assert.ok(fs.existsSync(target), `Missing res://${sub} referenced in ${rel} (resolved ${target})`);
    }
  }
});
