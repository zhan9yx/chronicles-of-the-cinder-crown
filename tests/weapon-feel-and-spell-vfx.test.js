import assert from 'node:assert/strict';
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

const OWNED_GD_FILES = [
  'godot/scripts/combat_feedback.gd',
  'godot/scripts/seed_weapon_combat.gd',
  'godot/scripts/combat_camera.gd',
  'godot/scripts/player_controller.gd',
  'godot/scripts/seed_fp_armory.gd',
  'godot/scripts/seed_third_armory.gd',
  'godot/scripts/seed_ammunition.gd',
  'godot/scripts/world_services/world_combat_service.gd',
  'godot/scripts/world_services/world_presentation_service.gd',
  'godot/scripts/seed_hunt_runtime.gd',
  'godot/scripts/seed_combat_ecology_loop.gd',
  'godot/scripts/combat_blade_ribbon.gd',
  'godot/scripts/combat_vfx_actors.gd',
  'godot/scripts/vfx_pool.gd',
  'godot/tests/headless_weapon_feel_and_spell_vfx.gd',
];

const OWNED_RUST_FILES = [
  'rust/seed_core/src/combat_rules.rs',
  'rust/seed_core/src/encounter.rs',
  'rust/seed_core/src/seed_session.rs',
];

const REQUIRED_WEAPON_STYLES = [
  '1h_sword',
  'sword_shield',
  '2h_greatsword',
  '2h_hammer',
  'polearm_spear',
  '1h_axe',
  '1h_mace',
  'whip',
  'dagger_dual',
  'bow_ranged',
  'crossbow',
  'staff_melee',
  'unarmed',
  'hybrid_spellsword',
];

const CANONICAL_SPELL_SCHOOLS = [
  'fire',
  'frost',
  'lightning',
  'water',
  'arcane',
  'earth',
  'nature',
  'shadow',
  'holy',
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

function extractTopLevelDictKeys(dictBlock) {
  const keys = [];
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
        keys.push(key);
      }
      i = j;
    }
  }
  return keys;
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

test('hygiene and GDScript safety across all owned files', () => {
  for (const rel of OWNED_GD_FILES) {
    const src = readText(rel);
    assert.equal(SPACED_MIDDOT_RE.test(src), false, `Spaced middot found in ${rel}`);
    assert.equal(EMOJI_RE.test(src), false, `Unicode emoji found in ${rel}`);
    assert.equal(STATIC_GDEXT_TYPE_RE.test(src), false, `Static GDExtension Seed*Node type found in ${rel}`);
    assertBalancedGdSyntax(rel, src);

    const preloadMatches = [...src.matchAll(/preload\("res:\/\/([^"]+)"\)/g)];
    for (const m of preloadMatches) {
      const target = path.join(REPO_ROOT, 'godot', m[1]);
      assert.ok(fs.existsSync(target), `Missing preload target res://${m[1]} referenced in ${rel}`);
    }
  }
  for (const rel of OWNED_RUST_FILES) {
    const src = readText(rel);
    assert.equal(SPACED_MIDDOT_RE.test(src), false, `Spaced middot found in ${rel}`);
    assert.equal(EMOJI_RE.test(src), false, `Unicode emoji found in ${rel}`);
  }
});

test('CombatFeedback preserves 11 WEAPON_INTENT_CUES, 4 ELEMENTAL_FAMILY_PROFILES, and adds 14 weapon styles + 9 spell schools', () => {
  const src = readText('godot/scripts/combat_feedback.gd');

  const intentKeys = extractTopLevelDictKeys(extractConstBlock(src, 'WEAPON_INTENT_CUES', '{', '}'));
  assert.equal(intentKeys.length, 11, `WEAPON_INTENT_CUES must stay strictly 11 keys (got ${intentKeys.length})`);

  const familyKeys = extractTopLevelDictKeys(extractConstBlock(src, 'ELEMENTAL_FAMILY_PROFILES', '{', '}'));
  assert.deepEqual(familyKeys, ['wet', 'shock', 'burn', 'freeze']);

  const styleKeys = extractTopLevelDictKeys(extractConstBlock(src, 'WEAPON_STYLE_PROFILES', '{', '}'));
  for (const style of REQUIRED_WEAPON_STYLES) {
    assert.ok(styleKeys.includes(style), `WEAPON_STYLE_PROFILES missing '${style}'`);
  }

  const schoolKeys = extractTopLevelDictKeys(extractConstBlock(src, 'SPELL_SCHOOL_PROFILES', '{', '}'));
  assert.deepEqual(schoolKeys, CANONICAL_SPELL_SCHOOLS);

  assert.ok(src.includes('func play_weapon_style('), 'Missing CombatFeedback.play_weapon_style');
  assert.ok(src.includes('func play_spell_stage('), 'Missing CombatFeedback.play_spell_stage');
  assert.ok(src.includes('if not is_action_published(action_seq):'), 'play_weapon_style/play_spell_stage must fail closed on unpublished action_seq');
  assert.ok(src.includes('return {"ok": false, "reason": "UnknownSpellSchool"'), 'play_spell_stage must reject unknown school');
});

test('WorldCombatService, WorldPresentationService, and SeedHuntRuntime wire canonical CombatFeedback -> EffectRoutes -> VfxPool spine', () => {
  const combatSvc = readText('godot/scripts/world_services/world_combat_service.gd');
  const presSvc = readText('godot/scripts/world_services/world_presentation_service.gd');
  const huntRt = readText('godot/scripts/seed_hunt_runtime.gd');
  const pcSrc = readText('godot/scripts/player_controller.gd');

  assert.ok(combatSvc.includes('preload("res://scripts/effect_routes.gd")'), 'WorldCombatService must preload EffectRoutes');
  assert.ok(combatSvc.includes('_effect_routes.bind_vfx_pool(w.vfx_pool as VfxPool, false)'), 'WorldCombatService must bind EffectRoutes to world.vfx_pool with take_ownership = false');
  assert.ok(combatSvc.includes('bind_combat_feedback'), 'WorldCombatService must bind CombatFeedback into PlayerController');
  assert.ok(combatSvc.includes('_combat_feedback.feedback_dispatched.connect(_on_combat_feedback_dispatched)'), 'WorldCombatService must connect CombatFeedback.feedback_dispatched');
  assert.ok(combatSvc.includes('has_method("spawn_combat_actor")'), 'WorldCombatService must guard VfxPool.spawn_combat_actor with has_method');
  assert.ok(combatSvc.includes('has_method("step_combat_actors")'), 'WorldCombatService must guard VfxPool.step_combat_actors with has_method');
  assert.ok(combatSvc.includes('set_external_actor_stepping'), 'WorldCombatService must enable external actor stepping on VfxPool so CombatVfxActors honors hitstop without double-stepping');
  assert.ok(combatSvc.includes('"presentation_handled": true'), 'WorldCombatService must pass presentation_handled to SeedCombatEcologyLoop to avoid duplicate spell VFX/SFX');
  assert.ok(combatSvc.includes('"cast_point":'), 'WorldCombatService must pass canonical cast_point to SeedCombatEcologyLoop');
  assert.ok(combatSvc.includes('func trigger_primary_release()'), 'WorldCombatService must expose trigger_primary_release for slot 9 bow');
  assert.ok(combatSvc.includes('func cast_spell_school('), 'WorldCombatService must expose cast_spell_school for all 9 schools');
  assert.ok(combatSvc.includes('func cycle_spell_school('), 'WorldCombatService must expose cycle_spell_school');
  assert.ok(combatSvc.includes('func on_player_skill_cast('), 'WorldCombatService must expose on_player_skill_cast');
  assert.ok(combatSvc.includes('func on_dodge_cancelled_attack('), 'WorldCombatService must expose on_dodge_cancelled_attack');

  assert.ok(presSvc.includes('configure_world_actions(9,'), 'WorldPresentationService must expose 9 hotbar slots');
  assert.ok(presSvc.includes('KEY_9:'), 'WorldPresentationService must bind KEY_9 to hotbar slot 9');
  assert.ok(presSvc.includes('skill_cast_requested'), 'WorldPresentationService must connect player.skill_cast_requested');
  assert.ok(presSvc.includes('cycle_spell_school'), 'WorldPresentationService must bind R spell-school cycling on magic slots');
  assert.ok(presSvc.includes('trigger_primary_release'), 'WorldPresentationService must route mouse button release for slot 9 bow');

  assert.equal(huntRt.includes('_world._trigger_swing_arc_fx('), false, 'SeedHuntRuntime must not bypass CombatFeedback with hardcoded _trigger_swing_arc_fx');
  assert.ok(huntRt.includes('dispatch_weapon_action_feedback'), 'SeedHuntRuntime must route weapon actions through dispatch_weapon_action_feedback');

  assert.ok(pcSrc.includes('9: {"id": "bow"'), 'PlayerController VIEWMODEL_SLOT_ITEMS must include slot 9 bow');
  assert.ok(pcSrc.includes('func set_bow_draw_feel('), 'PlayerController must expose set_bow_draw_feel');
  assert.ok(pcSrc.includes('func apply_combat_recoil_offset('), 'PlayerController must expose apply_combat_recoil_offset');
});

test('fp_grip_profiles.json parses cleanly and includes differentiated weapon poses & timelines', () => {
  const data = JSON.parse(readText('godot/data/fp_grip_profiles.json'));
  assert.equal(data.schema, 'seed_fp_grip_profiles_v1');
  for (const poseKey of ['default', '2h_greatsword', '2h_hammer', 'spear', 'staff', 'wand', 'shield', 'dual_blades', 'bow', 'crossbow', 'axe', 'mace', 'whip', 'staff_melee']) {
    assert.ok(data.catalog_poses[poseKey], `fp_grip_profiles.json missing catalog_poses.${poseKey}`);
  }
  const swordActions = data.slots.sword.swing_timeline.actions;
  for (const act of ['swing', 'guard', 'slash_1', 'slash_2', 'slash_3', 'heavy', 'thrust', 'parry', 'bash']) {
    assert.ok(swordActions[act], `fp_grip_profiles.json missing slots.sword action '${act}'`);
  }
  const bowActions = data.extended_slots.bow.swing_timeline.actions;
  for (const act of ['draw', 'release', 'aim']) {
    assert.ok(bowActions[act], `fp_grip_profiles.json missing extended_slots.bow action '${act}'`);
  }
});

test('SeedWeaponCombat, armories, SeedAmmunition, and CombatCamera implement physical weapon feel contracts', () => {
  const wcSrc = readText('godot/scripts/seed_weapon_combat.gd');
  const fpSrc = readText('godot/scripts/seed_fp_armory.gd');
  const tpSrc = readText('godot/scripts/seed_third_armory.gd');
  const ammoSrc = readText('godot/scripts/seed_ammunition.gd');
  const camSrc = readText('godot/scripts/combat_camera.gd');

  const feelKeys = extractTopLevelDictKeys(extractConstBlock(wcSrc, 'WEAPON_FEEL_TABLE', '{', '}'));
  for (const style of REQUIRED_WEAPON_STYLES) {
    assert.ok(feelKeys.includes(style), `SeedWeaponCombat.WEAPON_FEEL_TABLE missing '${style}'`);
  }
  assert.ok(wcSrc.includes('func get_draw_fov_offset_deg()'), 'SeedWeaponCombat missing draw FOV helper');
  assert.ok(wcSrc.includes('func get_draw_tremor_01()'), 'SeedWeaponCombat missing full-draw tremor helper');
  assert.ok(wcSrc.includes('"combo_step": combo_step'), 'SeedWeaponCombat snapshot must persist combo_step');

  assert.ok(fpSrc.includes('_dual_finisher'), 'SeedFpArmory must implement dual-blade 4-beat X-flurry finisher');
  assert.ok(fpSrc.includes('_bow_tremor_phase'), 'SeedFpArmory must implement bow full-draw tremor');
  assert.ok(tpSrc.includes('_combo_beat'), 'SeedThirdArmory must implement combo beat trajectory differentiation');
  assert.ok(ammoSrc.includes('ArrowWindRibbon') && ammoSrc.includes('BoltEnergyStreak'), 'SeedAmmunition must attach arrow wind-ribbon and bolt streak trails');
  assert.ok(camSrc.includes('func set_draw_zoom(') && camSrc.includes('func trigger_fov_kick('), 'CombatCamera must support draw zoom and FOV kick');
});

test('Rust combat_rules, encounter, and seed_session implement weapon archetype/ticks and all 9 spell schools cleanly', () => {
  const rulesSrc = readText('rust/seed_core/src/combat_rules.rs');
  const encSrc = readText('rust/seed_core/src/encounter.rs');
  const sessSrc = readText('rust/seed_core/src/seed_session.rs');

  assert.ok(rulesSrc.includes('pub swing_archetype: String'), 'UnifiedWeaponProfile missing swing_archetype');
  assert.ok(rulesSrc.includes('pub vfx_school: String'), 'UnifiedWeaponProfile missing vfx_school');
  assert.ok(rulesSrc.includes('pub delivery_shape: String'), 'UnifiedWeaponProfile missing delivery_shape');

  const swingCount = (encSrc.match(/swing_archetype:/g) || []).length;
  assert.equal(swingCount, 14, `Expected all 14 encounter weapons to define swing_archetype (got ${swingCount})`);

  assert.ok(sessSrc.includes('fn resolve_session_weapon_attack_spec('), 'seed_session.rs missing resolve_session_weapon_attack_spec');
  assert.ok(sessSrc.includes('fn resolve_canonical_spell_school('), 'seed_session.rs missing resolve_canonical_spell_school');
  for (const school of CANONICAL_SPELL_SCHOOLS) {
    assert.ok(sessSrc.includes(`"${school}"`), `seed_session.rs missing canonical school '${school}'`);
  }

  // Verify zero unwrap/expect/unsafe introduced in our new Rust helper & test sections
  const helperSlice = sessSrc.slice(sessSrc.indexOf('struct CanonicalSpellSchoolMeta'));
  assert.equal(/\.unwrap\s*\(/.test(helperSlice), false, 'New Rust code in seed_session.rs must not use .unwrap()');
  assert.equal(/\.expect\s*\(/.test(helperSlice), false, 'New Rust code in seed_session.rs must not use .expect()');
  assert.equal(/\bunsafe\b/.test(helperSlice), false, 'New Rust code in seed_session.rs must not use unsafe');
});

test('cross-layer contract parity with CombatVfxActors, VfxPool, EffectRoutes, and SeedAudioDirector', () => {
  const fbSrc = readText('godot/scripts/combat_feedback.gd');
  const combatSvc = readText('godot/scripts/world_services/world_combat_service.gd');
  const routesSrc = readText('godot/scripts/effect_routes.gd');
  const vfxPoolSrc = readText('godot/scripts/vfx_pool.gd');
  const vfxActorsPath = path.join(REPO_ROOT, 'godot/scripts/combat_vfx_actors.gd');
  const audioSrc = readText('godot/scripts/seed_audio_director.gd');

  if (fs.existsSync(vfxActorsPath)) {
    const actorsSrc = readText('godot/scripts/combat_vfx_actors.gd');
    const actorMatches = [...fbSrc.matchAll(/"(?:actor_kind|finisher_actor|bash_actor|parry_actor|charge_actor|delivery_actor|detonation_actor)":\s*"([^"]+)"/g)];
    assert.ok(actorMatches.length >= 25, 'Expected >= 25 actor_kind references in CombatFeedback');
    for (const m of actorMatches) {
      const kind = m[1];
      assert.ok(actorsSrc.includes(`"${kind}"`), `CombatFeedback actor_kind '${kind}' missing from combat_vfx_actors.gd`);
    }
  }

  const cueMatches = [...fbSrc.matchAll(/"(?:swing_sfx|impact_sfx|finisher_sfx|guard_sfx|block_sfx|parry_sfx|draw_sfx|reload_sfx|charge_sfx|cast_sfx|detonation_sfx)":\s*"([^"]+)"/g)];
  assert.ok(cueMatches.length >= 40, 'Expected >= 40 audio cue references in CombatFeedback');
  for (const m of cueMatches) {
    const cue = m[1];
    assert.ok(audioSrc.includes(`"${cue}"`), `CombatFeedback cue '${cue}' missing from seed_audio_director.gd`);
  }

  assert.ok(
    routesSrc.includes('style_override: Dictionary = {}') && routesSrc.includes('"spawn_styled_effect"'),
    'EffectRoutes.emit_event must accept optional style_override and delegate once to VfxPool.spawn_styled_effect'
  );
  assert.ok(
    combatSvc.includes('routes.emit_event(_effect_route_event_seq, route_kind, energy, Vector3.UP, forward * 3.5, 0.0, world_pos, style_override)'),
    'WorldCombatService must pass style_override into EffectRoutes.emit_event instead of double-spawning particles'
  );
  assert.ok(
    vfxPoolSrc.includes('func set_external_actor_stepping('),
    'VfxPool must expose set_external_actor_stepping so WorldCombatService owns hitstop-scaled stepping'
  );
});

test('Track 2A/2B/2C modular shaders, blade ribbons, MultiMesh shards, 9-school voxels, and zero ParticleProcessMaterial', () => {
  const newShaders = [
    'godot/shaders/seed_blade_ribbon.gdshader',
    'godot/shaders/seed_vfx_slash.gdshader',
    'godot/shaders/seed_vfx_beam_bolt.gdshader',
    'godot/shaders/seed_vfx_volume_cel.gdshader',
    'godot/shaders/seed_vfx_sigil.gdshader',
    'godot/shaders/seed_hit_flash_overlay.gdshader',
  ];
  for (const rel of newShaders) {
    assert.ok(fs.existsSync(path.join(REPO_ROOT, rel)), `Missing shader ${rel}`);
    const s = readText(rel);
    const codeOnly = s.replace(/\/\/.*$/gm, '');
    assert.equal(SPACED_MIDDOT_RE.test(s), false, `Spaced middot in ${rel}`);
    assert.equal(EMOJI_RE.test(s), false, `Unicode emoji in ${rel}`);
    assert.ok(codeOnly.includes('u_local_time'), `${rel} must use hitstop-synced u_local_time`);
    assert.equal(/\bTIME\b/.test(codeOnly), false, `${rel} must NOT use bare global TIME`);
    assert.equal(codeOnly.includes('hint_depth_texture'), false, `${rel} must NOT incur hint_depth_texture overhead`);
  }

  // Zero ParticleProcessMaterial anywhere in production godot/scripts or godot/shaders
  // (legacy M0 spike_main.gd is intentionally excluded as out-of-scope)
  for (const dirRel of ['godot/scripts', 'godot/scripts/world_services', 'godot/shaders']) {
    const dirAbs = path.join(REPO_ROOT, dirRel);
    for (const entry of fs.readdirSync(dirAbs)) {
      if (entry === 'spike_main.gd') continue;
      if (!entry.endsWith('.gd') && !entry.endsWith('.gdshader')) continue;
      const content = fs.readFileSync(path.join(dirAbs, entry), 'utf8').replace(/#.*$/gm, '');
      assert.equal(/\bParticleProcessMaterial\b/.test(content), false, `ParticleProcessMaterial used in ${dirRel}/${entry}`);
    }
  }

  // Verify armory_v1.json grip_m/tip_m wiring in FP and 3P armories
  const fpSrc = readText('godot/scripts/seed_fp_armory.gd');
  const tpSrc = readText('godot/scripts/seed_third_armory.gd');
  assert.ok(fpSrc.includes('grip_m') && fpSrc.includes('tip_m') && fpSrc.includes('func get_weapon_blade_segment_world()'), 'SeedFpArmory must read grip_m/tip_m and expose get_weapon_blade_segment_world()');
  assert.ok(tpSrc.includes('grip_m') && tpSrc.includes('tip_m') && tpSrc.includes('func get_weapon_blade_segment_world('), 'SeedThirdArmory must read grip_m/tip_m and expose get_weapon_blade_segment_world()');

  // Verify seed_ammunition.gd uses seed_vfx_beam_bolt.gdshader
  const ammoSrc = readText('godot/scripts/seed_ammunition.gd');
  assert.ok(ammoSrc.includes('res://shaders/seed_vfx_beam_bolt.gdshader'), 'SeedAmmunition must reuse seed_vfx_beam_bolt.gdshader');
  assert.ok(ammoSrc.includes('ArrowWindRibbon') && ammoSrc.includes('BoltEnergyStreak'), 'SeedAmmunition must keep ArrowWindRibbon and BoltEnergyStreak node names');

  // Verify CombatBladeRibbon, CombatVfxActors, VfxPool, CombatFeedback, WorldCombatService
  const ribbonSrc = readText('godot/scripts/combat_blade_ribbon.gd');
  assert.ok(ribbonSrc.includes('mesh_surface_update_vertex_region') && ribbonSrc.includes('func shutdown()'), 'CombatBladeRibbon must use vertex region updates and idempotent shutdown()');

  const actorsSrc = readText('godot/scripts/combat_vfx_actors.gd');
  for (const token of [
    '"hitspark_star"',
    '"spell_orb_faceted"',
    '"chamfered_debris"',
    '"faceted_shard"',
    '"diamond_spark"',
    'MultiMeshInstance3D',
    'OmniLight3D',
    'func flash_target_hit(',
    'func spawn_shards(',
    'func spawn_flash_light(',
    'frost_hex_spire',
    'water_crest_wave',
    'shadow_crescent_void',
    'earth_crag_cluster',
    'holy_fluted_column',
    'holy_cross_seal',
    'nature_thorn_vine',
    'arcane_astrolabe_ring',
    'lightning_zig_bolt',
    'parry_buckler',
  ]) {
    assert.ok(actorsSrc.includes(token), `combat_vfx_actors.gd missing ${token}`);
  }

  const fbSrc = readText('godot/scripts/combat_feedback.gd');
  assert.ok(fbSrc.includes('"delivery_actor": "spell_orb_faceted"'), 'CombatFeedback must route frost delivery to spell_orb_faceted');

  const audioSrc = readText('godot/scripts/seed_audio_director.gd');
  const cueBlock = extractConstBlock(audioSrc, 'CUE_IDS', '[', ']');
  const cueIds = [...cueBlock.matchAll(/"([^"]+)"/g)].map((m) => m[1]);
  assert.equal(cueIds.length, 26, `SeedAudioDirector.CUE_IDS must remain locked at 26 (got ${cueIds.length})`);

  const svcSrc = readText('godot/scripts/world_services/world_combat_service.gd');
  assert.ok(svcSrc.includes('_pending_spell_stages') && svcSrc.includes('_enqueue_spell_stage'), 'WorldCombatService must stage spell detonation sequentially via zero-GC ring buffer');
  assert.ok(svcSrc.includes('push_blade_sample') && svcSrc.includes('flash_target_hit'), 'WorldCombatService must drive blade ribbons and target hit-flashes');
  const legacyShader = readText('godot/shaders/seed_combat_vfx.gdshader').replace(/\/\/.*$/gm, '');
  assert.ok(legacyShader.includes('u_local_time') && !/\bTIME\b/.test(legacyShader), 'Legacy seed_combat_vfx.gdshader must also use u_local_time');
  const vfxPoolSrc = readText('godot/scripts/vfx_pool.gd');
  assert.ok(vfxPoolSrc.includes('CombatBladeRibbon') && vfxPoolSrc.includes('draw_pass_1 = _shared_meshes[kind] as Mesh'), 'VfxPool must own CombatBladeRibbon while preserving QuadMesh draw_pass_1 contract');
});
