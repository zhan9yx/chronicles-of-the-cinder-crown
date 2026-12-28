import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const REPO_ROOT = fileURLToPath(new URL('../', import.meta.url));
const readText = (rel) => fs.readFileSync(path.join(REPO_ROOT, rel), 'utf8');

const SPACED_MIDDOT_RE = /\s\u00b7|\u00b7\s/;
const EMOJI_RE = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;
const STATIC_GDEXT_TYPE_RE =
  /(?::\s*|->\s*|as\s+)(Seed(?:Runtime|WorldGen|Save|QuestRuntime|FluidExchange|TerrainEdits|Settlement|NpcAgent|SubsystemHub|Combat|CharacterMotion)Node)\b/;

const TARGET_GD_FILES = [
  'godot/scripts/avatar_rig.gd',
  'godot/scripts/creature_animator.gd',
  'godot/scripts/facial_channels.gd',
  'godot/scripts/player_controller.gd',
  'godot/scripts/npc_population/npc_schedule.gd',
  'godot/scripts/npc_population/npc_rig_pool.gd',
  'godot/scripts/npc_population/npc_population_runtime.gd',
  'godot/scripts/world_services/world_character_service.gd',
  'godot/scripts/world_services/world_society_service.gd',
  'godot/tests/headless_humanoid_actions_v2.gd',
];

const FORBIDDEN_MODIFIED_FILES = [
  'godot/scripts/character_customizer.gd',
  'godot/scripts/appearance_draft.gd',
  'godot/scripts/character_assembler.gd',
];

const REQUIRED_REFINED_LOCOMOTION = [
  'idle', 'walk', 'jog', 'run', 'sprint', 'backstep',
  'crouch', 'crouch_walk', 'jump', 'fall', 'land', 'climb', 'swim',
];

const REQUIRED_REFINED_COMBAT = [
  'weapon_draw', 'weapon_sheathe', 'combo_slash_1', 'combo_slash_2', 'combo_slash_3',
  'heavy_cleave', 'shield_block', 'guard', 'parry', 'bow_draw', 'bow_release',
  'cast', 'cast_channel', 'dual_flurry', 'potion_drink', 'hit_flinch',
  'stagger', 'knockdown', 'get_up', 'death',
];

const REQUIRED_LIFE_AND_SOCIAL = [
  'sit_chair', 'sit_ground', 'eat_seated', 'drink_mug', 'read_book',
  'sleep_bed', 'lean_wall', 'smith_hammer', 'cook_stir', 'chop_wood',
  'mine_pickaxe', 'fish_cast', 'harvest_gather', 'sweep_broom', 'carry_crate',
  'inspect_clue', 'pick_lock', 'play_lute', 'open_chest', 'pour_bucket', 'pull_lever',
  'wave_greet', 'bow_courtesy', 'salute_guard', 'talk_gesture', 'talk_emphatic',
  'laugh_hearty', 'nod_agree', 'shake_head', 'point_direction', 'beckon_follow',
  'cheer_celebrate', 'shrug', 'cower_rain', 'warm_hands_fire',
];

const REQUIRED_LEGACY_ACTIONS = [
  'walk', 'crouch', 'raise_arms', 'mount_ride', 'hit_react',
  'run', 'sprint', 'dodge', 'sword_swing',
];

const ALL_EXPECTED_ACTIONS = [
  ...new Set([
    ...REQUIRED_LEGACY_ACTIONS,
    ...REQUIRED_REFINED_LOCOMOTION,
    ...REQUIRED_REFINED_COMBAT,
    ...REQUIRED_LIFE_AND_SOCIAL,
  ]),
];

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

function extractStringArray(source, constName) {
  const block = extractConstBlock(source, constName, '[', ']');
  return [...block.matchAll(/"([^"]+)"/g)].map((m) => m[1]);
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

test('1. GDScript hygiene, balanced delimiters, duplicate top-level funcs, preloads, and zero static GDExt types', () => {
  for (const rel of TARGET_GD_FILES) {
    const src = readText(rel);
    assert.equal(SPACED_MIDDOT_RE.test(src), false, `${rel} must not contain spaced middots`);
    assert.equal(EMOJI_RE.test(src), false, `${rel} must not contain Unicode emoji`);
    assert.equal(STATIC_GDEXT_TYPE_RE.test(src), false, `${rel} must not use static Seed*Node annotations`);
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
});

test('2. AvatarRig exposes all legacy + refined locomotion/combat/life/social actions while preserving baseline contracts', () => {
  const src = readText('godot/scripts/avatar_rig.gd');
  const supported = extractStringArray(src, 'SUPPORTED_ACTIONS');
  const extended = extractStringArray(src, 'EXTENDED_ACTIONS');
  const loco = extractStringArray(src, 'REFINED_LOCOMOTION_ACTIONS');
  const combat = extractStringArray(src, 'REFINED_COMBAT_ACTIONS');
  const lifeSocial = extractStringArray(src, 'LIFE_AND_SOCIAL_ACTIONS');

  assert.deepEqual(supported, ['walk', 'crouch', 'raise_arms', 'mount_ride', 'hit_react']);
  assert.deepEqual(extended, ['run', 'sprint', 'dodge', 'sword_swing']);
  assert.equal(extended.includes('spear_thrust'), false, 'Legacy baseline expects spear_thrust absent from EXTENDED_ACTIONS');
  assert.equal(extended.includes('staff_cast'), false, 'Legacy baseline expects staff_cast absent from EXTENDED_ACTIONS');

  for (const a of REQUIRED_REFINED_LOCOMOTION) assert.ok(loco.includes(a), `Missing locomotion action ${a}`);
  for (const a of REQUIRED_REFINED_COMBAT) assert.ok(combat.includes(a), `Missing combat action ${a}`);
  for (const a of REQUIRED_LIFE_AND_SOCIAL) assert.ok(lifeSocial.includes(a), `Missing life/social action ${a}`);

  const solverStart = src.indexOf('func _eval_procedural_action_pose(');
  const solverEnd = src.indexOf('func get_bone_pose_euler(');
  assert.ok(solverStart > 0 && solverEnd > solverStart);
  const solverBody = src.slice(solverStart, solverEnd);
  for (const act of ALL_EXPECTED_ACTIONS) {
    assert.ok(solverBody.includes(`"${act}"`), `AvatarRig _eval_procedural_action_pose missing arm for ${act}`);
  }

  for (const tok of [
    'func blend_action_pose(',
    'func reset_blend_state(',
    'func list_all_actions(',
    'func _apply_upper_body_overlay_from_context(',
    'func _sanitize_euler(',
    'clampf(safe_euler.x, 0.0, 2.30)',
    'clampf(safe_euler.x, -2.35, 0.0)',
    'COMBAT_REACTION_BLEND_S: float = 0.08',
    'DEFAULT_BLEND_DURATION_S: float = 0.18',
  ]) {
    assert.ok(src.includes(tok), `AvatarRig missing ${tok}`);
  }
});

test('3. CreatureAnimator mirrors all humanoid actions without modifying BotW monster arms', () => {
  const src = readText('godot/scripts/creature_animator.gd');
  const mirror = extractStringArray(src, 'HUMANOID_ACTION_MIRROR');
  for (const act of ALL_EXPECTED_ACTIONS) {
    assert.ok(mirror.includes(act), `CreatureAnimator HUMANOID_ACTION_MIRROR missing ${act}`);
  }
  assert.ok(src.includes('func _is_humanoid_topology('));
  assert.ok(src.includes('func _evaluate_humanoid_mirror_pose('));
  assert.ok(src.includes('minf(elbow_flex_l, 0.0)'));
  assert.ok(src.includes('minf(elbow_flex_r, 0.0)'));
  assert.ok(src.includes('maxf(0.0, leg_knee_flex)'));
});

test('4. FacialChannels preserves EXPRESSIONS_17 and maps every humanoid action onto a valid preset', () => {
  const src = readText('godot/scripts/facial_channels.gd');
  const expr17 = extractStringArray(src, 'EXPRESSIONS_17');
  assert.equal(expr17.length, 17);
  const exprSet = new Set(expr17);

  const mapBlock = extractConstBlock(src, 'HUMANOID_ACTION_EXPRESSIONS', '{', '}');
  const mappedKeys = new Set();
  for (const m of mapBlock.matchAll(/^\t"([a-z0-9_]+)":\s*\{([^}]+)\}/gm)) {
    const act = m[1];
    const body = m[2];
    mappedKeys.add(act);
    const exprMatch = body.match(/"expression":\s*"([^"]+)"/);
    assert.ok(exprMatch, `HUMANOID_ACTION_EXPRESSIONS.${act} missing expression`);
    assert.ok(exprSet.has(exprMatch[1]), `HUMANOID_ACTION_EXPRESSIONS.${act} uses invalid expression '${exprMatch[1]}'`);
  }
  for (const act of ALL_EXPECTED_ACTIONS) {
    assert.ok(mappedKeys.has(act), `FacialChannels missing expression mapping for ${act}`);
  }
  assert.ok(src.includes('static func resolve_expression_for_humanoid_action('));
  assert.ok(src.includes('static func compute_facial_bone_rotations('));
});

test('5. NPC population schedule, rig pool, runtime, and WorldSocietyService wire full choreography cleanly', () => {
  const schedSrc = readText('godot/scripts/npc_population/npc_schedule.gd');
  const poolSrc = readText('godot/scripts/npc_population/npc_rig_pool.gd');
  const popSrc = readText('godot/scripts/npc_population/npc_population_runtime.gd');
  const socSrc = readText('godot/scripts/world_services/world_society_service.gd');

  for (const tok of [
    'static func resolve_scheduled_action(',
    'smith_hammer', 'cook_stir', 'salute_guard', 'chop_wood',
    'mine_pickaxe', 'fish_cast', 'harvest_gather', 'carry_crate',
    'read_book', 'sweep_broom', 'play_lute', 'cower_rain', 'warm_hands_fire',
    'drink_mug', 'eat_seated', 'sit_chair', 'sleep_bed', 'wave_greet',
  ]) {
    assert.ok(schedSrc.includes(tok), `npc_schedule.gd missing ${tok}`);
  }

  for (const tok of [
    'upper_action: String = ""',
    'upper_weight: float = 0.0',
    'expression: String = ""',
    'blend_s: float = -1.0',
    'rig.blend_action_pose(',
    'rig.reset_blend_state()',
    'Facial.compute_facial_bone_rotations(',
  ]) {
    assert.ok(poolSrc.includes(tok), `npc_rig_pool.gd missing ${tok}`);
  }

  for (const tok of [
    'func set_weather(',
    'func set_station_context(',
    'func get_active_action_diversity(',
    'Schedule.resolve_scheduled_action(',
    '_pool.step(npc_id, step_dt, action, wind, upper_action, upper_weight, expression, blend_s)',
  ]) {
    assert.ok(popSrc.includes(tok), `npc_population_runtime.gd missing ${tok}`);
  }

  for (const tok of [
    'func get_npc_action_diversity(',
    'pop.call("set_weather",',
    'pop.call("set_focus", next_focus_id, "dialogue")',
    '_station_type_to_action(',
  ]) {
    assert.ok(socSrc.includes(tok), `world_society_service.gd missing ${tok}`);
  }
});

test('6. PlayerController & WorldCharacterService expose action/emote state machine and blend pipeline', () => {
  const pcSrc = readText('godot/scripts/player_controller.gd');
  const wcSrc = readText('godot/scripts/world_services/world_character_service.gd');

  for (const tok of [
    'const PLAYER_MOVEMENT_ACTIONS:',
    'const PLAYER_COMBAT_ACTIONS:',
    'const PLAYER_INTERACTION_ACTIONS:',
    'const PLAYER_EMOTE_ACTIONS:',
    'func trigger_player_action(',
    'func trigger_player_emote(',
    'func step_player_action_state(',
    'func resolve_player_action_state(',
    'combo_slash_%d',
    'heavy_cleave',
    'dual_flurry',
    'cast_channel',
    'crouch_walk',
    'backstep',
  ]) {
    assert.ok(pcSrc.includes(tok), `player_controller.gd missing ${tok}`);
  }

  for (const tok of [
    'func trigger_player_action(',
    'func trigger_player_emote(',
    'func get_hero_action_state(',
    'func _apply_hero_action_facial_sync(',
    '_hero_avatar_rig_v2.blend_action_pose(',
    'FacialChannels.resolve_expression_for_humanoid_action(',
    'FacialChannels.compute_facial_bone_rotations(',
  ]) {
    assert.ok(wcSrc.includes(tok), `world_character_service.gd missing ${tok}`);
  }
});

test('7. Cross-layer 3-engine humanoid action ID parity across JS AvatarActions, Rust action_vocab, and Godot AvatarRig', async () => {
  const { AVATAR_ACTIONS } = await import('../src/avatar/AvatarActions.js');
  const rustActionVocab = readText('rust/seed_core/src/action_vocab.rs');
  const avatarRigSrc = readText('godot/scripts/avatar_rig.gd');

  const godotAllActions = new Set([
    ...extractStringArray(avatarRigSrc, 'SUPPORTED_ACTIONS'),
    ...extractStringArray(avatarRigSrc, 'EXTENDED_ACTIONS'),
    ...extractStringArray(avatarRigSrc, 'REFINED_LOCOMOTION_ACTIONS'),
    ...extractStringArray(avatarRigSrc, 'REFINED_COMBAT_ACTIONS'),
    ...extractStringArray(avatarRigSrc, 'LIFE_AND_SOCIAL_ACTIONS'),
  ]);

  const rustBlockMatch = rustActionVocab.match(/pub const HUMANOID_ACTION_IDS:\s*\[&str;\s*\d+\]\s*=\s*\[([\s\S]*?)\];/);
  assert.ok(rustBlockMatch, 'Rust action_vocab.rs must export HUMANOID_ACTION_IDS');
  const rustIds = [...rustBlockMatch[1].matchAll(/"([a-z0-9_]+)"/g)].map((m) => m[1]);
  assert.ok(rustIds.length >= 60, `Expected >= 60 canonical Rust humanoid actions (got ${rustIds.length})`);

  for (const act of rustIds) {
    assert.ok(Object.hasOwn(AVATAR_ACTIONS, act), `JS AVATAR_ACTIONS missing Rust canonical action '${act}'`);
    assert.ok(godotAllActions.has(act), `Godot avatar_rig.gd missing Rust canonical action '${act}'`);
  }
});
