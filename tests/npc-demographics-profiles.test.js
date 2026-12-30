import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';

const ROOT = process.cwd();
const RULES_PATH = path.join(ROOT, 'data/characters/npc_demographic_rules.v1.json');
const MIRROR_PATH = path.join(ROOT, 'godot/data/characters/npc_demographic_rules.v1.json');
const CATALOG_PATH = path.join(ROOT, 'godot/data/full_catalog_registry.json');
const ARMORY_PATH = path.join(ROOT, 'godot/data/armory_v1.json');
const LAIRS_PATH = path.join(ROOT, 'data/worldgen/monster_lair_templates.v1.json');
const WARDROBES_PATH = path.join(ROOT, 'data/characters/cultural_wardrobes.json');
const REGISTRY_GD = path.join(ROOT, 'godot/scripts/npc_population/npc_population_registry.gd');
const ECOLOGY_GD = path.join(ROOT, 'godot/scripts/seed_npc_ecology_runtime.gd');
const WILDERNESS_GD = path.join(ROOT, 'godot/scripts/seed_wilderness_composition.gd');

const rulesBuf = fs.readFileSync(RULES_PATH);
const mirrorBuf = fs.readFileSync(MIRROR_PATH);
const rules = JSON.parse(rulesBuf.toString('utf8'));
const catalog = JSON.parse(fs.readFileSync(CATALOG_PATH, 'utf8'));
const armory = JSON.parse(fs.readFileSync(ARMORY_PATH, 'utf8'));
const lairs = JSON.parse(fs.readFileSync(LAIRS_PATH, 'utf8'));
const wardrobes = JSON.parse(fs.readFileSync(WARDROBES_PATH, 'utf8'));

const catalogIds = new Set(catalog.entries.map((e) => e.id));
const armoryEntries = Array.isArray(armory.entries) ? armory.entries : Object.values(armory.entries);
const armoryIds = new Set(armoryEntries.map((e) => e.id));
const common14ById = new Map(
  (rules.v7_pure_human_presets?.common_traveler_wearables ?? []).map((e) => [e.id, e]),
);

const REQUIRED_TOWN_ROLES = [
  'blacksmith', 'merchant', 'guard', 'tavern_keeper', 'herbalist', 'scholar',
  'fisher', 'miner', 'carpenter', 'farmer', 'baker', 'healer',
  'courier', 'scribe', 'hunter', 'dockworker',
];
const ALLOWED_ATTR_TAGS = new Set(['brawn', 'craft', 'ward', 'lore', 'agility', 'social']);
const ALLOWED_RANK_TIERS = new Set(['civilian', 'artisan', 'warden', 'veteran']);
const ALLOWED_COMBAT_READINESS = new Set(['non_combatant', 'militia', 'guard', 'specialist']);
const BANNED_BALANCE_KEYS = new Set([
  'xp', 'xp_table', 'xp_curve', 'level_curve', 'level_up_formula', 'skill_tree',
  'class_tree', 'base_hp', 'hp', 'max_hp', 'atk', 'def', 'mag', 'damage',
  'mana', 'stamina', 'formula', 'stat_growth',
]);

test('npc_demographic_rules.v1.json and godot mirror are byte-identical', () => {
  const shaA = crypto.createHash('sha256').update(rulesBuf).digest('hex');
  const shaB = crypto.createHash('sha256').update(mirrorBuf).digest('hex');
  assert.equal(shaA, shaB, `Mirror SHA mismatch: ${shaA} vs ${shaB}`);
  assert.ok(rulesBuf.equals(mirrorBuf), 'Buffers must match byte-for-byte');
});

test('profession_overlays covers all 16 town roles plus culturalPool roles and youth with verified assets', () => {
  const overlays = rules.profession_overlays;
  assert.ok(overlays && typeof overlays === 'object' && !Array.isArray(overlays));

  const culturalRoles = new Set(
    (wardrobes.culturalPools ?? [])
      .map((p) => p.role)
      .filter((r) => typeof r === 'string' && r.length > 0),
  );
  const expectedRoles = new Set([...REQUIRED_TOWN_ROLES, ...culturalRoles, 'youth']);
  for (const roleId of expectedRoles) {
    assert.ok(Object.hasOwn(overlays, roleId), `Missing profession_overlay for ${roleId}`);
  }

  for (const [key, ov] of Object.entries(overlays)) {
    assert.equal(ov.role_id, key);
    assert.equal(ov.pure_human_only, true, `${key} must gate COMMON-14 wearables with pure_human_only: true`);
    assert.equal(ov.progression_contract, 'SeedRpgProgressionV2');
    assert.ok(Array.isArray(ov.work_garment_tags) && ov.work_garment_tags.length > 0, `${key} work_garment_tags`);
    assert.ok(Array.isArray(ov.prop_socket_hints) && ov.prop_socket_hints.length > 0, `${key} prop_socket_hints`);
    assert.ok(Array.isArray(ov.armory_tool_ids) && ov.armory_tool_ids.length > 0, `${key} armory_tool_ids`);
    for (const toolId of ov.armory_tool_ids) {
      assert.ok(
        armoryIds.has(toolId) || catalogIds.has(toolId),
        `Unknown armory_tool_id ${toolId} in profession_overlays.${key}`,
      );
    }
    assert.ok(Array.isArray(ov.common_traveler_wearable_ids), `${key} common_traveler_wearable_ids`);
    for (const wid of ov.common_traveler_wearable_ids) {
      const entry = common14ById.get(wid);
      assert.ok(entry, `Unknown COMMON-14 wearable ${wid} in profession_overlays.${key}`);
      assert.ok(
        ov.allowed_age_cohorts.some((c) => entry.allowed_age_cohorts.includes(c)),
        `COMMON-14 wearable ${wid} has incompatible age cohorts for ${key}`,
      );
    }
    assert.ok(Object.hasOwn(rules.stat_profiles, ov.stat_profile_id), `Missing stat_profile ${ov.stat_profile_id} for ${key}`);
  }

  // Hazardous / guild / named-office roles exclude child cohort
  for (const adultRole of ['chancellor', 'guard', 'miner', 'smith', 'blacksmith', 'hunter', 'dockworker', 'ranger', 'scout', 'falconer', 'alchemist', 'scholar', 'scribe', 'merchant', 'harbor', 'healer']) {
    assert.ok(!overlays[adultRole].allowed_age_cohorts.includes('child'), `${adultRole} must exclude child`);
  }
  assert.deepEqual(overlays.youth.allowed_age_cohorts, ['child']);
  assert.ok(overlays.civilian.allowed_age_cohorts.includes('child'));
});

test('stat_profiles are extensible SeedRpgProgressionV2 contracts with zero hardcoded RPG balance numbers', () => {
  const stats = rules.stat_profiles;
  assert.ok(stats && typeof stats === 'object' && !Array.isArray(stats));
  assert.ok(Object.keys(stats).length >= Object.keys(rules.profession_overlays).length);

  for (const [key, sp] of Object.entries(stats)) {
    assert.equal(sp.stat_profile_id, key);
    assert.equal(sp.role_id, key);
    assert.equal(sp.progression_contract, 'SeedRpgProgressionV2');
    assert.ok(typeof sp.archetype_key === 'string' && sp.archetype_key.length > 0);
    assert.ok(ALLOWED_RANK_TIERS.has(sp.rank_tier), `Invalid rank_tier ${sp.rank_tier} in ${key}`);
    assert.ok(ALLOWED_COMBAT_READINESS.has(sp.combat_readiness), `Invalid combat_readiness ${sp.combat_readiness} in ${key}`);
    assert.ok(typeof sp.scaling_hook === 'string' && sp.scaling_hook.startsWith('SeedRpgProgressionV2.'), `Invalid scaling_hook in ${key}`);
    assert.ok(Array.isArray(sp.primary_attribute_tags) && sp.primary_attribute_tags.length > 0);
    for (const tag of [...sp.primary_attribute_tags, ...(sp.attribute_bias_tags ?? [])]) {
      assert.ok(ALLOWED_ATTR_TAGS.has(tag), `Invalid attribute tag ${tag} in ${key}`);
    }
    for (const [fk, fv] of Object.entries(sp)) {
      assert.ok(!BANNED_BALANCE_KEYS.has(fk.toLowerCase()), `Forbidden balance key ${fk} in stat_profiles.${key}`);
      assert.notEqual(typeof fv, 'number', `Hardcoded numeric balance value ${fk}=${fv} in stat_profiles.${key}`);
    }
  }
});

test('hostile_mob_profiles covers 9/9 monster lair factions, enforces non-V7 demihuman ban, and verifies all asset/weapon/species IDs', () => {
  const hostiles = rules.hostile_mob_profiles;
  assert.ok(hostiles && typeof hostiles === 'object' && !Array.isArray(hostiles));
  const lairFactionIds = lairs.factions.map((f) => f.faction_id);
  assert.equal(lairFactionIds.length, 9);
  assert.equal(Object.keys(hostiles).length, 9);

  const ecologyText = fs.readFileSync(ECOLOGY_GD, 'utf8');
  const speciesMatch = ecologyText.match(/const CAMP_SPECIES_TO_CATALOG: Dictionary = \{([\s\S]*?)\n\}/);
  assert.ok(speciesMatch, 'Could not locate CAMP_SPECIES_TO_CATALOG in seed_npc_ecology_runtime.gd');
  const speciesToEntry = new Map();
  for (const m of speciesMatch[1].matchAll(/"([^"]+)":\s*\{[^}]*"entry_id":\s*"([^"]+)"/g)) {
    speciesToEntry.set(m[1], m[2]);
  }

  for (const fid of lairFactionIds) {
    assert.ok(Object.hasOwn(hostiles, fid), `Missing hostile_mob_profile for ${fid}`);
    const hp = hostiles[fid];
    assert.equal(hp.faction_id, fid);
    assert.equal(hp.progression_contract, 'SeedRpgProgressionV2');
    assert.ok(Array.isArray(hp.preferred_biomes) && hp.preferred_biomes.length > 0);
    assert.ok(typeof hp.camp_behavior_profile === 'string' && hp.camp_behavior_profile.length > 0);
    assert.equal(typeof hp.alarm_horn_enabled, 'boolean');
    assert.ok(['diurnal', 'crepuscular', 'nocturnal'].includes(hp.night_activity_bias));

    if (fid === 'bandit_hideout') {
      assert.equal(hp.rig_domain, 'v7_human');
      assert.equal(hp.allow_v7_human_rig, true);
      assert.deepEqual(hp.allowed_races, ['human']);
    } else {
      assert.equal(hp.rig_domain, 'creature_bespoke', `${fid} must use creature_bespoke`);
      assert.equal(hp.allow_v7_human_rig, false, `${fid} must set allow_v7_human_rig: false`);
      assert.deepEqual(hp.allowed_races, [], `${fid} must have empty allowed_races`);
    }

    assert.ok(Array.isArray(hp.creature_asset_ids) && hp.creature_asset_ids.length > 0);
    for (const cid of hp.creature_asset_ids) {
      assert.ok(catalogIds.has(cid), `Unknown creature_asset_id ${cid} in ${fid}`);
    }
    assert.ok(Array.isArray(hp.prop_overlay_ids) && hp.prop_overlay_ids.length > 0);
    for (const pid of hp.prop_overlay_ids) {
      assert.ok(catalogIds.has(pid), `Unknown prop_overlay_id ${pid} in ${fid}`);
    }
    for (const wid of hp.weapon_ids) {
      assert.ok(armoryIds.has(wid), `Unknown weapon_id ${wid} in ${fid}`);
    }
    assert.ok(Array.isArray(hp.squad_roles) && hp.squad_roles.length >= 3);
    assert.deepEqual(
      hp.squad_roles.slice(0, 3).map((sr) => sr.lair_role),
      ['sentry', 'hearth', 'patrol'],
      `${fid} squad_roles[0..2] must match [sentry, hearth, patrol] for actor_id compatibility`,
    );
    if (fid === 'wild_beast_den') {
      assert.equal(hp.squad_roles[2].species_token, 'gnoll_hunter', 'wild_beast_den index 2 must be gnoll_hunter');
    }
    if (fid === 'bandit_hideout') {
      assert.ok(hp.squad_roles[2].weapon_ids.length >= 2, 'bandit_ambusher carries mainhand + offhand buckler');
    }
    for (const sr of hp.squad_roles) {
      assert.ok(catalogIds.has(sr.creature_asset_id), `Unknown squad creature ${sr.creature_asset_id} in ${fid}`);
      assert.ok(speciesToEntry.has(sr.species_token), `Species token ${sr.species_token} missing from CAMP_SPECIES_TO_CATALOG (${fid})`);
      assert.equal(speciesToEntry.get(sr.species_token), sr.creature_asset_id, `Species token ${sr.species_token} entry_id mismatch in ${fid}`);
      for (const wid of sr.weapon_ids) {
        assert.ok(armoryIds.has(wid), `Unknown squad weapon ${wid} in ${fid}`);
      }
    }
  }

  // Exact index-by-index parity with HOSTILE_FACTION_PROFILES.default_roster
  const hfpMatch = ecologyText.match(/const HOSTILE_FACTION_PROFILES: Dictionary = \{([\s\S]*?)\n\}\n\nconst MAX_ACTIVE_WEB_ANCHORS/);
  assert.ok(hfpMatch, 'Could not locate HOSTILE_FACTION_PROFILES in seed_npc_ecology_runtime.gd');
  for (const fid of lairFactionIds) {
    const ecoId = hostiles[fid].ecology_faction_id;
    const facBlockRe = new RegExp(`"${ecoId}": \\{[\\s\\S]*?"default_roster": \\[([\\s\\S]*?)\\],\\s*\\},`);
    const facMatch = hfpMatch[1].match(facBlockRe);
    assert.ok(facMatch, `Missing default_roster for ecology faction ${ecoId}`);
    const defaultEntries = [...facMatch[1].matchAll(/"species":\s*"([^"]+)"[^}]*"lair_role":\s*"([^"]+)"/g)].map((m) => ({
      species: m[1],
      lair_role: m[2],
    }));
    const actualEntries = hostiles[fid].squad_roles.map((sr) => ({
      species: sr.species_token,
      lair_role: sr.lair_role,
    }));
    assert.deepEqual(actualEntries, defaultEntries, `${fid} squad_roles must match HOSTILE_FACTION_PROFILES[${ecoId}].default_roster`);
  }
});

test('GDScript preload DAG reachable from edited runtime scripts is strictly acyclic and clean', () => {
  const roots = [REGISTRY_GD, ECOLOGY_GD, WILDERNESS_GD];
  const graph = new Map();
  const stack = [...roots];
  while (stack.length > 0) {
    const filePath = stack.pop();
    if (graph.has(filePath)) continue;
    const text = fs.readFileSync(filePath, 'utf8');
    const deps = [];
    for (const m of text.matchAll(/preload\(\s*"res:\/\/([^"]+\.gd)"\s*\)/g)) {
      const depPath = path.join(ROOT, 'godot', m[1]);
      if (fs.existsSync(depPath)) {
        deps.push(depPath);
        if (!graph.has(depPath)) stack.push(depPath);
      }
    }
    graph.set(filePath, deps);
  }

  const state = new Map(); // 0=unvisited, 1=visiting, 2=done
  const cycles = [];
  function dfs(node, trail) {
    state.set(node, 1);
    for (const next of graph.get(node) ?? []) {
      const s = state.get(next) ?? 0;
      if (s === 1) {
        cycles.push([...trail.slice(trail.indexOf(next)), next].map((p) => path.relative(ROOT, p)).join(' -> '));
      } else if (s === 0) {
        dfs(next, [...trail, next]);
      }
    }
    state.set(node, 2);
  }
  for (const r of roots) {
    if ((state.get(r) ?? 0) === 0) dfs(r, [r]);
  }
  assert.deepEqual(cycles, [], `Preload cycles detected: ${cycles.join('; ')}`);

  // Runtime wiring and hygiene checks on the 3 edited GDScript files + JSON SSOT
  const regText = fs.readFileSync(REGISTRY_GD, 'utf8');
  for (const fn of ['get_profession_overlay', 'get_stat_profile', 'get_hostile_mob_profile', 'list_hostile_mob_factions', 'profession_overlay_id_of', 'stat_profile_hook_of']) {
    assert.ok(regText.includes(`func ${fn}(`), `Missing ${fn} in npc_population_registry.gd`);
  }
  assert.ok(regText.includes('if resolved_key != "bandit_hideout":'), 'get_hostile_mob_profile must fail-closed clamp non-human factions');
  assert.ok(regText.includes('(requested_hostile != "bandit_hideout") or is_pure_human_race(race)'), 'generate() must gate bandit_hideout to pure-human races');
  const ecoText = fs.readFileSync(ECOLOGY_GD, 'utf8');
  assert.ok(ecoText.includes('static func get_hostile_mob_profile_for_faction('));
  assert.ok(ecoText.includes('if not _hostile_mob_profiles_loaded:'), 'get_hostile_mob_profile_for_faction must avoid full-map dup');
  assert.ok(ecoText.includes('"offhand_weapon_id": str(w_list[1]) if w_list.size() > 1 else ""'), 'bind_monster_lair must propagate offhand_weapon_id');
  assert.ok(ecoText.includes('hostile_mob_profile_id'));
  const wildText = fs.readFileSync(WILDERNESS_GD, 'utf8');
  assert.ok(wildText.includes('static func get_hostile_mob_profile('));
  assert.ok(wildText.includes('hostile_mob_profile_id'));
  assert.ok(wildText.includes('hostile_squad_roles'));
  assert.ok(wildText.match(/func compact_boot_caches\(\)[\s\S]*?_hostile_mob_profiles_cache\.clear\(\)/), 'compact_boot_caches() must clear _hostile_mob_profiles_cache');

  const emojiRe = /[\p{Extended_Pictographic}]/u;
  for (const f of [RULES_PATH, REGISTRY_GD, ECOLOGY_GD, WILDERNESS_GD]) {
    const content = fs.readFileSync(f, 'utf8');
    assert.ok(!content.includes('ParticleProcessMaterial'), `Forbidden ParticleProcessMaterial in ${f}`);
    assert.ok(!content.includes('global_shader_parameter_get('), `Forbidden global_shader_parameter_get in ${f}`);
    assert.ok(!content.includes(' · '), `Forbidden spaced middot in ${f}`);
    assert.ok(!emojiRe.test(content), `Forbidden Unicode emoji in ${f}`);
  }
});
