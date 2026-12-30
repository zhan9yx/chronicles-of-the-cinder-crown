extends SceneTree

## Headless Acceptance Verification Suite for V04-COMBAT-ECOLOGY:
## 1. SeedNpcEcologyRuntime registry API (`get_live_creatures`, `get_creature_by_id`,
##    `apply_creature_state_override`) + emergent CreatureAnimator hooks.
## 2. Emergent BOTW-style creature ecology across herbivore (`deer`/`hare`/`goose`),
##    pack hostile (`wolf`/`goblin_scavenger`/`lizardfolk_stalker`/`boarfolk`),
##    and apex/construct (`mossback_bear`/`slag_golem`/`frilldrake`) clades with
##    strict dignity gating (ZERO `tantrum` on dragon/apex/construct/herbivore).
## 3. Orthogonal Rank (Fodder/Normal/Elite/Boss) x Role (Warrior/Tank/Mage/Ranger/
##    Assassin/Healer) + Commander overlay squad aura, flanking, and healing.
## 4. Tactile 3-hit sword combo + elemental staff synergies (`water -> fire` steam
##    AoE blind + stagger, `water -> frost` shatter freeze, `water -> lightning`
##    electro chain) coupled to SeedRpgProgressionV2, SeedAudioDirector, SeedHud,
##    and canonical loot drops (`monster_fang`, `slime_core`, `iron_scrap`, `wild_herb`)
##    auto-feeding [I] Inventory & [K] Workshop recipes.
## 5. 6-gate fail-closed [E] Naming-Gated Evolution (`lizardfolk -> dragonkin_warden`,
##    `goblin -> hobgoblin_captain`, `wolf -> tempest_direwolf`) with stat/rank/scale/
##    emissive aura/title upgrades and bit-exact F5/F9 snapshot/restore + 0 orphan leaks.
##
## Run strictly headless:
##   godot --headless --path godot --script res://tests/headless_v04_combat_ecology.gd

var _ran: bool = false
var _checks: int = 0
var _failures: Array[String] = []
var _rpg_synergy_events: Array[Dictionary] = []
var _rpg_evolution_events: Array[Dictionary] = []


func _check(cond: bool, label: String) -> void:
	_checks += 1
	if not cond:
		_failures.append(label)
		printerr("[FAIL] %s" % label)
	else:
		print("[PASS] %s" % label)


func _on_rpg_synergy(synergy_id: String, target_id: String, bonus_damage: int) -> void:
	_rpg_synergy_events.append({
		"synergy_id": synergy_id,
		"target_id": target_id,
		"bonus_damage": bonus_damage,
	})


func _on_rpg_evolution(entity_id: String, new_species: String, given_name: String) -> void:
	_rpg_evolution_events.append({
		"entity_id": entity_id,
		"new_species": new_species,
		"given_name": given_name,
	})


func _process(_delta: float) -> bool:
	if _ran:
		return true
	_ran = true
	_run_suite()
	return true


func _run_suite() -> void:
	var baseline_orphans: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))

	var world_root := Node3D.new()
	world_root.name = "V04CombatEcologyWorldRoot"
	root.add_child(world_root)

	var hydrator := SeedAssetHydrator.new()

	var ecology := SeedNpcEcologyRuntime.new()
	ecology.name = "SeedNpcEcologyRuntime"
	world_root.add_child(ecology)

	var rpg := SeedRpgProgressionV2.new()
	rpg.name = "SeedRpgProgressionV2"
	world_root.add_child(rpg)
	rpg.initialize(null)
	rpg.elemental_synergy_triggered.connect(_on_rpg_synergy)
	rpg.evolution_committed.connect(_on_rpg_evolution)

	var audio := SeedAudioDirector.new()
	audio.name = "SeedAudioDirector"
	world_root.add_child(audio)
	audio.initialize()

	var hud := SeedHud.new()
	hud.name = "SeedHud"
	world_root.add_child(hud)

	var loop := SeedCombatEcologyLoop.new()
	var attach_res: Dictionary = loop.attach_to_world(world_root, ecology, rpg, audio, hud)
	_check(bool(attach_res.get("ok", false)), "SeedCombatEcologyLoop.attach_to_world succeeded")
	_check(bool(attach_res.get("has_ecology_runtime", false)) and bool(attach_res.get("has_rpg_progression", false)), "Loop bound SeedNpcEcologyRuntime and SeedRpgProgressionV2")
	_check(bool(attach_res.get("has_audio_director", false)) and bool(attach_res.get("has_hud", false)), "Loop bound SeedAudioDirector and SeedHud")
	_check(int(attach_res.get("workshop_recipes", 0)) >= 4, "Loop registered wilds-loot Workshop recipes on SeedHud")

	# -------------------------------------------------------------------------
	# 1. Populate representative Herbivore, Pack Hostile Squad, & Apex/Construct roster
	# -------------------------------------------------------------------------
	var campfire_pos := Vector3(40.0, 0.0, 0.0)
	loop.register_campfire("wilds_camp_hearth", campfire_pos, true)

	# Herbivores at X=0
	var herb_specs: Array[Dictionary] = [
		{"id": "eco_deer_01", "entry_id": "c2_fauna_forest_sika_deer", "species_id": "deer", "family_id": "deer", "clade": "herbivore", "name_zh": "林间梅花鹿", "disposition": "skittish", "rank": "Normal", "role": "Ranger", "pos": Vector3(0.0, 0.0, 0.0), "move_speed": 3.4},
		{"id": "eco_hare_01", "entry_id": "cfam_hare_meadow", "species_id": "hare", "family_id": "hare", "clade": "herbivore", "name_zh": "草甸雪兔", "disposition": "skittish", "rank": "Fodder", "role": "Ranger", "pos": Vector3(2.2, 0.0, 1.0), "move_speed": 3.8},
		{"id": "eco_goose_01", "entry_id": "cfam_goose_pond", "species_id": "goose", "family_id": "goose", "clade": "herbivore", "name_zh": "灰羽灰雁", "disposition": "skittish", "rank": "Fodder", "role": "Ranger", "pos": Vector3(-2.0, 0.0, 1.2), "move_speed": 2.8},
	]
	for hs: Dictionary in herb_specs:
		var sr: Dictionary = loop.spawn_emergent_creature(hydrator, hs)
		_check(bool(sr.get("ok", false)), "Spawned herbivore %s" % str(hs["id"]))

	# Pack Predators & Hostiles around Campfire at X=40 (all 6 Roles + Fodder/Normal/Elite + Commander!)
	var squad_specs: Array[Dictionary] = [
		{"id": "goblin_cmd_01", "entry_id": "cfam_goblin_camp_scavenger", "species_id": "goblin_scavenger", "family_id": "goblin", "clade": "pack_hostile", "archetype": "biped", "name_zh": "营地重盾哥布林统领", "disposition": "hostile", "rank": "Elite", "role": "Tank", "is_commander": true, "squad_id": "camp_raiders", "pos": campfire_pos + Vector3(-1.8, 0.0, 0.5), "base_hp": 45.0, "move_speed": 3.0},
		{"id": "wolf_flank_01", "entry_id": "cfam_wolf_grey_pack", "species_id": "wolf", "family_id": "wolf", "clade": "pack_hostile", "archetype": "quadruped", "name_zh": "林缘灰狼刺客", "disposition": "hostile", "rank": "Normal", "role": "Assassin", "is_commander": false, "squad_id": "camp_raiders", "pos": campfire_pos + Vector3(12.5, 0.0, 2.0), "base_hp": 70.0, "move_speed": 4.2},
		{"id": "lizard_stalker_01", "entry_id": "cfam_lizardfolk_stalker", "species_id": "lizardfolk_stalker", "family_id": "lizardfolk", "clade": "pack_hostile", "archetype": "biped", "name_zh": "沼鳞潜行蜥蜴人", "disposition": "hostile", "rank": "Normal", "role": "Warrior", "is_commander": false, "squad_id": "camp_raiders", "pos": campfire_pos + Vector3(1.8, 0.0, 1.5), "base_hp": 90.0, "move_speed": 3.4},
		{"id": "boar_healer_01", "entry_id": "cfam_boarfolk_shaman", "species_id": "boarfolk", "family_id": "boarfolk", "clade": "pack_hostile", "archetype": "biped", "name_zh": "棘牙野猪祭司", "disposition": "hostile", "rank": "Normal", "role": "Healer", "is_commander": false, "squad_id": "camp_raiders", "pos": campfire_pos + Vector3(-0.6, 0.0, -2.0), "base_hp": 80.0, "move_speed": 3.1},
		{"id": "goblin_ranger_01", "entry_id": "cfam_goblin_camp_scavenger", "species_id": "goblin_scavenger", "family_id": "goblin", "clade": "pack_hostile", "archetype": "biped", "name_zh": "拾荒弓手哥布林", "disposition": "hostile", "rank": "Fodder", "role": "Ranger", "is_commander": false, "squad_id": "camp_raiders", "pos": campfire_pos + Vector3(2.5, 0.0, -1.6), "base_hp": 55.0, "move_speed": 3.3},
		{"id": "goblin_mage_01", "entry_id": "cfam_goblin_camp_scavenger", "species_id": "goblin_scavenger", "family_id": "goblin", "clade": "pack_hostile", "archetype": "biped", "name_zh": "余烬术士哥布林", "disposition": "hostile", "rank": "Normal", "role": "Mage", "is_commander": false, "squad_id": "camp_raiders", "pos": campfire_pos + Vector3(-2.6, 0.0, -1.4), "base_hp": 60.0, "move_speed": 3.0},
	]
	for ss: Dictionary in squad_specs:
		var sr: Dictionary = loop.spawn_emergent_creature(hydrator, ss)
		_check(bool(sr.get("ok", false)), "Spawned squad hostile %s (%s/%s)" % [str(ss["id"]), str(ss["rank"]), str(ss["role"])])

	# Apex & Construct creatures at X=110
	var apex_specs: Array[Dictionary] = [
		{"id": "apex_bear_01", "entry_id": "c6_mhe_mossback_bear", "species_id": "mossback_bear", "family_id": "bear", "clade": "apex", "archetype": "quadruped", "attack_style": "bear_maul", "name_zh": "苔背岩熊", "disposition": "hostile", "rank": "Elite", "role": "Warrior", "pos": Vector3(110.0, 0.0, 0.0), "base_hp": 140.0, "move_speed": 3.1},
		{"id": "apex_golem_01", "entry_id": "c4_ca_mon_steam_slag_furnace_golem", "species_id": "slag_golem", "family_id": "ogre", "clade": "construct", "archetype": "biped", "attack_style": "club_overhead", "name_zh": "熔渣蒸汽魔像", "disposition": "hostile", "rank": "Elite", "role": "Tank", "pos": Vector3(135.0, 0.0, 0.0), "base_hp": 160.0, "move_speed": 2.2},
		{"id": "apex_drake_01", "entry_id": "c7_apex_redsand_frilldrake", "species_id": "frilldrake", "family_id": "drake", "clade": "apex", "archetype": "quadruped", "attack_style": "tail_whip", "name_zh": "赤砂扇颈龙", "disposition": "hostile", "rank": "Boss", "role": "Warrior", "is_commander": true, "pos": Vector3(165.0, 0.0, 0.0), "base_hp": 180.0, "move_speed": 3.6},
	]
	for ax: Dictionary in apex_specs:
		var sr: Dictionary = loop.spawn_emergent_creature(hydrator, ax)
		_check(bool(sr.get("ok", false)), "Spawned apex/construct %s" % str(ax["id"]))

	# Extra wilds combat/evolution targets cleanly separated per combat scenario
	var extra_specs: Array[Dictionary] = [
		{"id": "combat_wolf_01", "entry_id": "cfam_wolf_grey_pack", "species_id": "wolf", "family_id": "wolf", "clade": "pack_hostile", "name_zh": "荒野孤狼", "disposition": "hostile", "rank": "Normal", "role": "Warrior", "pos": Vector3(210.0, 0.0, 0.0), "max_hp": 52.0, "move_speed": 3.6},
		{"id": "combat_goblin_01", "entry_id": "cfam_goblin_camp_scavenger", "species_id": "goblin_scavenger", "family_id": "goblin", "clade": "pack_hostile", "name_zh": "荒野哥布林", "disposition": "hostile", "rank": "Normal", "role": "Warrior", "pos": Vector3(225.0, 0.0, 0.0), "max_hp": 110.0, "move_speed": 3.2},
		{"id": "combat_slime_01", "entry_id": "c2_mon_stalactite_amber_gel_slime", "species_id": "slime", "family_id": "slime", "clade": "pack_hostile", "name_zh": "琥珀凝胶史莱姆", "disposition": "hostile", "rank": "Fodder", "role": "Warrior", "pos": Vector3(227.5, 0.0, -0.6), "max_hp": 75.0, "move_speed": 1.8},
		{"id": "combat_boar_01", "entry_id": "cfam_boarfolk_raider", "species_id": "boarfolk", "family_id": "boarfolk", "clade": "pack_hostile", "name_zh": "荒野野猪战士", "disposition": "hostile", "rank": "Normal", "role": "Warrior", "pos": Vector3(245.0, 0.0, 0.0), "max_hp": 120.0, "move_speed": 3.2},
		{"id": "combat_wolf_chain_01", "entry_id": "cfam_wolf_grey_pack", "species_id": "wolf", "family_id": "wolf", "clade": "pack_hostile", "name_zh": "雷鸣灰狼", "disposition": "hostile", "rank": "Normal", "role": "Warrior", "pos": Vector3(265.0, 0.0, 0.0), "max_hp": 120.0, "move_speed": 3.6},
		{"id": "combat_wolf_chain_02", "entry_id": "cfam_wolf_grey_pack", "species_id": "wolf", "family_id": "wolf", "clade": "pack_hostile", "name_zh": "雷鸣灰狼从属", "disposition": "hostile", "rank": "Normal", "role": "Warrior", "pos": Vector3(268.2, 0.0, -0.4), "max_hp": 100.0, "move_speed": 3.6},
		{"id": "evo_lizard_01", "entry_id": "cfam_lizardfolk_stalker", "species_id": "lizardfolk_stalker", "family_id": "lizardfolk", "clade": "pack_hostile", "archetype": "biped", "name_zh": "归顺沼鳞蜥蜴人", "disposition": "hostile", "rank": "Normal", "role": "Warrior", "pos": Vector3(286.0, 0.0, 0.0), "max_hp": 99.0, "move_speed": 3.4},
		{"id": "evo_goblin_01", "entry_id": "cfam_goblin_camp_scavenger", "species_id": "goblin_scavenger", "family_id": "goblin", "clade": "pack_hostile", "name_zh": "归顺哥布林", "disposition": "hostile", "rank": "Normal", "role": "Warrior", "pos": Vector3(290.0, 0.0, 0.0), "max_hp": 75.0, "move_speed": 3.2},
		{"id": "evo_wolf_01", "entry_id": "cfam_wolf_grey_pack", "species_id": "wolf", "family_id": "wolf", "clade": "pack_hostile", "name_zh": "归顺幼狼", "disposition": "hostile", "rank": "Normal", "role": "Assassin", "pos": Vector3(294.0, 0.0, 0.0), "max_hp": 75.0, "move_speed": 3.8},
	]
	for ex: Dictionary in extra_specs:
		loop.spawn_emergent_creature(hydrator, ex)

	# Verify SeedNpcEcologyRuntime registry API directly
	_check(ecology.get_live_creatures().size() == 21, "SeedNpcEcologyRuntime.get_live_creatures() reports all 21 living creatures (got %d)" % ecology.get_live_creatures().size())
	_check(not ecology.get_creature_by_id("apex_drake_01").is_empty(), "SeedNpcEcologyRuntime.get_creature_by_id('apex_drake_01') found live record")
	_check(ecology.get_creature_by_id("nonexistent_id").is_empty(), "SeedNpcEcologyRuntime.get_creature_by_id returns empty for unknown ID")

	# -------------------------------------------------------------------------
	# 2. Test Emergent BOTW-Style Ecology Across All 3 Clades + Dignity Gating
	# -------------------------------------------------------------------------
	# 2a. Calm phase: player far away at (0, 0, -40)
	loop.step_ecology_and_combat(0.05, {"player_pos": Vector3(0.0, 0.0, -40.0), "player_sprinting": false})
	for hid: String in ["eco_deer_01", "eco_hare_01", "eco_goose_01"]:
		var hu: Dictionary = loop.get_unit_state(hid)
		var hrec: Dictionary = ecology.get_creature_by_id(hid)
		var hanim: CreatureAnimator = hrec.get("animator", null) as CreatureAnimator
		_check(str(hu.get("ecology_state", "")) == "graze", "Calm herbivore %s starts in graze state (got %s)" % [hid, str(hu.get("ecology_state", ""))])
		_check(hanim != null and not hanim.used_generic_fallback(), "Herbivore %s CreatureAnimator plays explicit graze/peck cue (0 generic fallback)" % hid)

	# Campfire huddle on camp hostiles + scent-sniff/patrol on outlier wolf + core_hum_idle on slag golem
	_check(str(loop.get_unit_state("goblin_cmd_01").get("ecology_state", "")) == "fire_huddle", "Camp goblin huddles by lit campfire (fire_huddle)")
	_check(str(loop.get_unit_state("lizard_stalker_01").get("ecology_state", "")) == "fire_huddle", "Camp lizardfolk huddles by lit campfire (fire_huddle)")
	_check(str(loop.get_unit_state("boar_healer_01").get("ecology_state", "")) == "fire_huddle", "Camp boarfolk huddles by lit campfire (fire_huddle)")
	var wolf_calm_state: String = str(loop.get_unit_state("wolf_flank_01").get("ecology_state", ""))
	_check(wolf_calm_state in ["sniff", "patrol"], "Outlying wolf enters sniff/patrol state (got %s)" % wolf_calm_state)
	_check(str(loop.get_unit_state("apex_golem_01").get("ecology_state", "")) == "core_hum_idle", "Calm slag golem enters core_hum_idle")

	# 2b. Herbivore ear_flick_alert (walk at 10m) -> stotting_flee (sprint at 9.5m)
	var deer_start_pos: Vector3 = (ecology.get_creature_by_id("eco_deer_01")["node"] as Node3D).position
	loop.step_ecology_and_combat(0.05, {"player_pos": Vector3(0.0, 0.0, 10.0), "player_sprinting": false})
	for hid: String in ["eco_deer_01", "eco_hare_01", "eco_goose_01"]:
		_check(str(loop.get_unit_state(hid).get("ecology_state", "")) == "ear_flick_alert", "Walking within 10m triggers ear_flick_alert on %s" % hid)

	for _sf: int in range(6):
		loop.step_ecology_and_combat(0.05, {"player_pos": Vector3(0.0, 0.0, 9.5), "player_sprinting": true})
	for hid: String in ["eco_deer_01", "eco_hare_01", "eco_goose_01"]:
		var st_flee: String = str(loop.get_unit_state(hid).get("ecology_state", ""))
		var rec_f: Dictionary = ecology.get_creature_by_id(hid)
		_check(st_flee == "stotting_flee", "Sprinting nearby triggers stotting_flee on %s (got %s)" % [hid, st_flee])
		_check(str(rec_f.get("active_primitive", "")) == "stotting_flee", "CreatureAnimator hooked stotting_flee primitive on %s" % hid)
	var deer_fled_pos: Vector3 = (ecology.get_creature_by_id("eco_deer_01")["node"] as Node3D).position
	_check(deer_fled_pos.z < deer_start_pos.z - 0.5, "Herbivore deer displaced away from sprinting player (dz=%.2f)" % (deer_fled_pos.z - deer_start_pos.z))

	# 2c. Apex & Construct territorial stand-ground roar / wing-mantle / heavy telegraph strikes
	# Approach frilldrake territorial band (14m away -> wing_mantle)
	loop.step_ecology_and_combat(0.05, {"player_pos": Vector3(165.0, 0.0, 14.0), "player_sprinting": false})
	_check(str(loop.get_unit_state("apex_drake_01").get("ecology_state", "")) == "wing_mantle", "Redsand frilldrake responds with regal wing_mantle at territorial range")
	_check(str(ecology.get_creature_by_id("apex_drake_01").get("active_primitive", "")) == "wing_mantle", "Frilldrake CreatureAnimator plays wing_mantle")

	# Close into drake strike range -> telegraph_windup -> combat_lunge!
	var saw_telegraph: bool = false
	var saw_lunge: bool = false
	for _dt_i: int in range(16):
		loop.step_ecology_and_combat(0.06, {"player_pos": Vector3(165.0, 0.0, 3.0), "player_sprinting": false})
		var dst: String = str(loop.get_unit_state("apex_drake_01").get("ecology_state", ""))
		if dst == "telegraph_windup":
			saw_telegraph = true
		elif dst == "combat_lunge":
			saw_lunge = true
	_check(saw_telegraph and saw_lunge, "Frilldrake executed heavy telegraph_windup -> combat_lunge strike sequence")
	_check(int(loop.get_unit_state("apex_drake_01").get("telegraph_strikes", 0)) >= 1, "Frilldrake telegraph strike counter incremented")

	# Mossback bear territorial roar (bipedal_stand_roar) & Slag golem territorial brace (hydraulic_brace)
	loop.step_ecology_and_combat(0.05, {"player_pos": Vector3(110.0, 0.0, 13.0), "player_sprinting": false})
	_check(str(loop.get_unit_state("apex_bear_01").get("ecology_state", "")) == "territorial_roar", "Mossback bear performs territorial_roar stand-ground")
	_check(str(ecology.get_creature_by_id("apex_bear_01").get("active_primitive", "")) == "bipedal_stand_roar", "Bear CreatureAnimator plays bipedal_stand_roar")

	loop.step_ecology_and_combat(0.05, {"player_pos": Vector3(135.0, 0.0, 13.0), "player_sprinting": false})
	_check(str(loop.get_unit_state("apex_golem_01").get("ecology_state", "")) == "territorial_roar", "Slag golem stands ground with territorial_roar")
	_check(str(ecology.get_creature_by_id("apex_golem_01").get("active_primitive", "")) == "hydraulic_brace", "Slag golem CreatureAnimator plays hydraulic_brace")

	# 2d. Strict Clade Dignity Gate (ZERO dragon/apex/construct/herbivore tantrum!)
	for bad_pair: Array in [
		["apex_drake_01", "tantrum"],
		["apex_bear_01", "tantrum"],
		["apex_golem_01", "tantrum"],
		["eco_deer_01", "tantrum"],
		["eco_deer_01", "pack_howl"],
		["eco_hare_01", "wing_mantle"],
	]:
		var rej: Dictionary = loop.try_force_creature_action(str(bad_pair[0]), str(bad_pair[1]))
		_check(not bool(rej.get("ok", true)) and str(rej.get("reason", "")) == "dignity_gate_rejected", "Dignity gate blocked '%s' on %s" % [str(bad_pair[1]), str(bad_pair[0])])

	var dig_audit: Dictionary = loop.audit_clade_dignity()
	_check(bool(dig_audit.get("ok", false)) and int(dig_audit.get("violation_count", -1)) == 0, "Full clade dignity audit passed with 0 violations (blocked=%d)" % int(dig_audit.get("blocked_attempts", 0)))

	# -------------------------------------------------------------------------
	# 3. Test Orthogonal Rank x Role + Commander Squad Combat, Buffs, Flanking & Healing
	# -------------------------------------------------------------------------
	# Move player near campfire raiders (facing -Z toward camp at X=40, Z=0 from Z=9)
	var camp_player_pos := Vector3(40.0, 0.0, 9.0)
	var camp_player_fwd := Vector3(0.0, 0.0, -1.0)
	loop.step_ecology_and_combat(0.05, {"player_pos": camp_player_pos, "player_forward": camp_player_fwd})
	var sq_after_detect: Dictionary = loop.get_squad_state("camp_raiders")
	_check(bool(sq_after_detect.get("alerted", false)), "Camp raiders alerted via horn/howl rally")

	# Step 1 tick to compute Commander Aura + tactical order, then 35 ticks for Assassin flank + Healer sustain
	# First wound lizard_stalker_01 below 65% HP so boar_healer_01 heals it!
	var liz_pre: Dictionary = loop.get_unit_state("lizard_stalker_01")
	var liz_base_atk: float = float(liz_pre["atk"])
	var liz_base_def: float = float(liz_pre["def"])
	ecology.apply_creature_state_override("lizard_stalker_01", {"hp": float(liz_pre["max_hp"]) * 0.50})
	# Sync damaged HP into unit state cleanly via a single sword tap or direct helper
	loop.step_ecology_and_combat(0.05, {"player_pos": camp_player_pos, "player_forward": camp_player_fwd})
	var liz_buffed: Dictionary = loop.get_unit_state("lizard_stalker_01")
	_check(bool(liz_buffed.get("commander_buff_active", false)), "Commander goblin_cmd_01 grants Commander Aura to squadmate lizard_stalker_01")
	_check(float(liz_buffed.get("effective_atk", 0.0)) > liz_base_atk * 1.15, "Commander Aura boosts squadmate ATK by +20%% (%.1f -> %.1f)" % [liz_base_atk, float(liz_buffed.get("effective_atk", 0.0))])
	_check(float(liz_buffed.get("effective_def", 0.0)) > liz_base_def * 1.10, "Commander Aura boosts squadmate DEF by +15%% (%.1f -> %.1f)" % [liz_base_def, float(liz_buffed.get("effective_def", 0.0))])
	var sq_order: String = str(loop.get_squad_state("camp_raiders").get("active_order", ""))
	_check(sq_order in ["anvil_and_flank", "flank_and_press", "sustain_and_focus", "shield_wall"], "Commander issued coordinated tactical squad order (got '%s')" % sq_order)

	# Position Assassin wolf_flank_01 near player flank and step combat tactics so Assassin flanks behind player_fwd (-Z)
	ecology.apply_creature_state_override("wolf_flank_01", {"position": camp_player_pos + Vector3(3.5, 0.0, 1.5)})
	var saw_flank: bool = false
	for _ti: int in range(24):
		loop.step_ecology_and_combat(0.08, {"player_pos": camp_player_pos, "player_forward": camp_player_fwd})
		if bool(loop.get_unit_state("wolf_flank_01").get("is_flanking", false)):
			saw_flank = true
	var wolf_flank_st: Dictionary = loop.get_unit_state("wolf_flank_01")
	_check(saw_flank and float(wolf_flank_st.get("flank_angle_deg", 0.0)) >= 85.0, "Assassin wolf_flank_01 maneuvered to flanking angle (%.1f deg)" % float(wolf_flank_st.get("flank_angle_deg", 0.0)))

	# Damage wounded camp raiders with a sword slash so boar_healer_01 triages & heals the lowest-HP-ratio squadmate!
	var liz_pos_now: Vector3 = (ecology.get_creature_by_id("lizard_stalker_01")["node"] as Node3D).position
	loop.perform_sword_combo(liz_pos_now + Vector3(0.0, 0.0, 2.0), Vector3(0.0, 0.0, -1.0), null, 1)
	var squad_hp_before_heal: Dictionary = {}
	var expected_triage_id: String = ""
	var lowest_triage_ratio: float = 0.78
	for sq_mid: String in ["goblin_cmd_01", "wolf_flank_01", "lizard_stalker_01", "boar_healer_01", "goblin_ranger_01", "goblin_mage_01"]:
		var sq_u: Dictionary = loop.get_unit_state(sq_mid)
		if bool(sq_u.get("alive", false)):
			var sq_hp: float = float(sq_u["hp"])
			squad_hp_before_heal[sq_mid] = sq_hp
			var sq_ratio: float = sq_hp / maxf(1.0, float(sq_u["max_hp"]))
			if sq_ratio < lowest_triage_ratio:
				lowest_triage_ratio = sq_ratio
				expected_triage_id = sq_mid
	var heal_step: Dictionary = loop.step_ecology_and_combat(0.08, {"player_pos": camp_player_pos, "player_forward": camp_player_fwd})
	var heals: Array = heal_step.get("squad_heals", []) as Array
	_check(not heals.is_empty() and int(loop.get_unit_state("boar_healer_01").get("heal_casts", 0)) >= 1, "Healer boar_healer_01 healed wounded squadmate in combat")
	var healed_id: String = str((heals[0] as Dictionary).get("target_id", "")) if not heals.is_empty() else ""
	var healed_hp_after: float = float(loop.get_unit_state(healed_id).get("hp", 0.0)) if not healed_id.is_empty() else 0.0
	var healed_hp_before: float = float(squad_hp_before_heal.get(healed_id, 9999.0))
	_check(
		not healed_id.is_empty() and healed_id == expected_triage_id and healed_hp_after > healed_hp_before,
		"Squadmate HP increased after Healer cast (triage=%s expected=%s hp %.1f -> %.1f)" % [healed_id, expected_triage_id, healed_hp_before, healed_hp_after]
	)

	# Defeat Commander goblin_cmd_01 -> verify Commander Aura drops off squadmates!
	for _kill_cmd: int in range(8):
		if not bool(loop.get_unit_state("goblin_cmd_01")["alive"]):
			break
		var cmd_pos: Vector3 = (ecology.get_creature_by_id("goblin_cmd_01")["node"] as Node3D).position
		loop.perform_sword_combo(cmd_pos + Vector3(0.0, 0.0, 1.5), Vector3(0.0, 0.0, -1.0))
	_check(not bool(loop.get_unit_state("goblin_cmd_01")["alive"]), "Commander goblin_cmd_01 defeated in melee")
	loop.step_ecology_and_combat(0.05, {"player_pos": camp_player_pos, "player_forward": camp_player_fwd})
	var liz_post_cmd: Dictionary = loop.get_unit_state("lizard_stalker_01")
	_check(not bool(liz_post_cmd.get("commander_buff_active", true)), "Commander Aura cleared after Commander fell")
	_check(is_equal_approx(float(liz_post_cmd.get("effective_atk", 0.0)), float(liz_post_cmd.get("atk", 1.0))), "Squadmate ATK reverted to base after Commander defeat")

	# -------------------------------------------------------------------------
	# 4. Test Tactile Sword Combos ([1]), Elemental Synergies ([3]->[4], Frost, Lightning) & Loot -> [I]/[K]
	# -------------------------------------------------------------------------
	# 4a. 3-hit Sword Combo on combat_wolf_01 (52 HP -> hit 1, hit 2, hit 3 defeat + loot!)
	var w_pos: Vector3 = (ecology.get_creature_by_id("combat_wolf_01")["node"] as Node3D).position
	var sw1: Dictionary = loop.perform_sword_combo(w_pos + Vector3(0.0, 0.0, 2.0), Vector3(0.0, 0.0, -1.0), null, 1)
	_check(int(sw1.get("hit_count", 0)) >= 1 and int(sw1.get("combo_step", 0)) == 1 and float(sw1.get("hitstop_s", 0.0)) > 0.0, "Sword combo step 1 hit target with hitstop")
	var w_after1: Dictionary = loop.get_unit_state("combat_wolf_01")
	_check(int(w_after1.get("stun_timer_ms", 0)) > 0, "Sword hit applied stagger/stun timer")

	var sw2: Dictionary = loop.perform_sword_combo((ecology.get_creature_by_id("combat_wolf_01")["node"] as Node3D).position + Vector3(0.0, 0.0, 2.0), Vector3(0.0, 0.0, -1.0))
	_check(int(sw2.get("combo_step", 0)) == 2 and float(sw2.get("combo_mult", 1.0)) > 1.1, "Sword combo chained to step 2 with higher damage multiplier")
	var sw3: Dictionary = loop.perform_sword_combo((ecology.get_creature_by_id("combat_wolf_01")["node"] as Node3D).position + Vector3(0.0, 0.0, 2.0), Vector3(0.0, 0.0, -1.0))
	_check(int(sw3.get("combo_step", 0)) == 3, "Sword combo chained to step 3 finisher")
	_check(not bool(loop.get_unit_state("combat_wolf_01")["alive"]), "3-hit sword combo defeated combat_wolf_01")
	_check(hud.get_active_popup_count() >= 1 and loop.get_combat_popups().size() >= 3, "Directional damage popups emitted to SeedHud")

	# 4b. [3] Water Staff -> [4] Fire Staff triggers water_quench_steam AoE blind + stagger on clustered goblin + slime!
	var g_pos: Vector3 = (ecology.get_creature_by_id("combat_goblin_01")["node"] as Node3D).position
	var cast_origin: Vector3 = g_pos + Vector3(0.0, 0.0, 4.0)
	var cast_fwd: Vector3 = Vector3(0.0, 0.0, -1.0)
	var water_res: Dictionary = loop.cast_elemental_staff("water", cast_origin, cast_fwd)
	_check(int(water_res.get("hit_count", 0)) >= 1 and str(loop.get_unit_state("combat_goblin_01")["element_status"]) == "wet", "[3] Water Staff wet combat_goblin_01")

	var fire_res: Dictionary = loop.cast_elemental_staff("fire", cast_origin, cast_fwd)
	_check((fire_res.get("synergies", []) as Array).has("water_quench_steam"), "[3] Water -> [4] Fire triggered water_quench_steam synergy")
	var steam_aoe: Array = fire_res.get("steam_aoe_targets", []) as Array
	_check(steam_aoe.size() >= 2, "water_quench_steam triggered AoE across >= 2 clustered hostiles (got %d)" % steam_aoe.size())
	_check(int(loop.get_unit_state("combat_slime_01").get("blind_timer_ms", 0)) > 0 and int(loop.get_unit_state("combat_slime_01").get("stun_timer_ms", 0)) > 0, "Steam AoE applied blind + stagger to nearby combat_slime_01")
	_check(_rpg_synergy_events.size() >= 1, "Elemental synergy coupled to SeedRpgProgressionV2 signal")
	var sfx_log: Array[String] = loop.get_sfx_dispatched_log()
	_check(sfx_log.has("spell_water") and sfx_log.has("spell_fire") and sfx_log.has("steam_hiss") and sfx_log.has("sword_swing"), "SeedAudioDirector dispatched sword + water + fire + steam_hiss SFX cues")

	# Finish off slime & goblin so we collect slime_core + iron_scrap, then test Wet+Frost & Wet+Lightning on boar + wolf!
	for _fg: int in range(3):
		if not bool(loop.get_unit_state("combat_goblin_01")["alive"]):
			break
		loop.cast_elemental_staff("fire", cast_origin, cast_fwd)
	for _fs: int in range(3):
		if not bool(loop.get_unit_state("combat_slime_01")["alive"]):
			break
		var sl_pos: Vector3 = (ecology.get_creature_by_id("combat_slime_01")["node"] as Node3D).position
		loop.perform_sword_combo(sl_pos + Vector3(0.0, 0.0, 1.5), Vector3(0.0, 0.0, -1.0), null, 3)

	var boar_pos: Vector3 = (ecology.get_creature_by_id("combat_boar_01")["node"] as Node3D).position
	loop.cast_elemental_staff("water", boar_pos + Vector3(0.0, 0.0, 4.0), Vector3(0.0, 0.0, -1.0))
	var frost_res: Dictionary = loop.cast_elemental_staff("frost", boar_pos + Vector3(0.0, 0.0, 4.0), Vector3(0.0, 0.0, -1.0))
	_check((frost_res.get("synergies", []) as Array).has("wet_frost_shatter_freeze"), "Wet + Frost triggered wet_frost_shatter_freeze bonus damage")

	var cw_pos: Vector3 = (ecology.get_creature_by_id("combat_wolf_chain_01")["node"] as Node3D).position
	loop.cast_elemental_staff("water", cw_pos + Vector3(0.0, 0.0, 4.0), Vector3(0.0, 0.0, -1.0))
	var bolt_res: Dictionary = loop.cast_elemental_staff("lightning", cw_pos + Vector3(0.0, 0.0, 4.0), Vector3(0.0, 0.0, -1.0))
	_check((bolt_res.get("synergies", []) as Array).has("wet_lightning_electro_chain"), "Wet + Lightning triggered wet_lightning_electro_chain bonus damage")
	_check((bolt_res.get("chain_aoe_targets", []) as Array).size() >= 1, "Wet + Lightning chained arc damage to nearby combat_wolf_chain_02")

	# Defeat combat_boar_01 for wild_herb + iron_scrap + monster_fang, then verify [I] Inventory & [K] Workshop auto-feed!
	for _fb: int in range(3):
		if not bool(loop.get_unit_state("combat_boar_01")["alive"]):
			break
		loop.perform_sword_combo((ecology.get_creature_by_id("combat_boar_01")["node"] as Node3D).position + Vector3(0.0, 0.0, 1.5), Vector3(0.0, 0.0, -1.0), null, 3)
	var inv: Dictionary = loop.get_inventory()
	for loot_k: String in ["monster_fang", "slime_core", "iron_scrap", "wild_herb"]:
		_check(int(inv.get(loot_k, 0)) >= 1, "Loot auto-fed canonical item '%s' into inventory (qty=%d)" % [loot_k, int(inv.get(loot_k, 0))])
	_check(loop.can_craft_wilds_recipe("fang_edged_blade"), "[K] Workshop recipe fang_edged_blade unlocked by monster_fang + iron_scrap loot")
	var craft_res: Dictionary = loop.craft_wilds_recipe("fang_edged_blade")
	_check(bool(craft_res.get("ok", false)) and str(craft_res.get("output_item", "")) == "fang_edged_blade", "Crafted fang_edged_blade cleanly from wilds combat loot")

	# -------------------------------------------------------------------------
	# 5. Test 6-Gate Fail-Closed [E] Naming-Gated Evolution + Bit-Exact F5/F9 Save/Load
	# -------------------------------------------------------------------------
	var liz_node: Node3D = ecology.get_creature_by_id("evo_lizard_01")["node"] as Node3D
	var near_liz_ctx: Dictionary = {"player_pos": liz_node.position + Vector3(0.0, 0.0, 2.2), "available_clearance_m": 4.5}

	# Gate 1 fail: non-evolvable species (deer)
	var g1_fail: Dictionary = loop.perform_naming_ritual("eco_deer_01", "白鹿王", near_liz_ctx)
	_check(not bool(g1_fail.get("ok", true)) and str(g1_fail.get("failed_gate", "")) == "gate_1_species_evolvable", "Gate 1 rejected non-evolvable deer")

	# Gate 2 fail: invalid / empty / space-middot given name
	var g2_fail: Dictionary = loop.perform_naming_ritual("evo_lizard_01", "A \u00b7 B", near_liz_ctx)
	_check(not bool(g2_fail.get("ok", true)) and str(g2_fail.get("failed_gate", "")) == "gate_2_valid_given_name", "Gate 2 rejected space-middot given name")

	# Gate 3 fail: no bond and not yielded yet
	var g3_fail: Dictionary = loop.perform_naming_ritual("evo_lizard_01", "苍鳞岳", near_liz_ctx)
	_check(not bool(g3_fail.get("ok", true)) and str(g3_fail.get("failed_gate", "")) == "gate_3_bond_or_defeat_yield", "Gate 3 rejected creature lacking bond/defeat-yield")

	# Grant bond/yield, test Gate 4 fail: missing authority token & unauthorized namer
	loop.set_creature_bond("evo_lizard_01", 0.85, true)
	loop.set_naming_authority(0, 0)
	var g4_fail_tok: Dictionary = loop.perform_naming_ritual("evo_lizard_01", "苍鳞岳", near_liz_ctx)
	_check(not bool(g4_fail_tok.get("ok", true)) and str(g4_fail_tok.get("failed_gate", "")) == "gate_4_naming_authority_token", "Gate 4 rejected missing naming authority token")

	var unauth_ctx: Dictionary = near_liz_ctx.duplicate(true)
	unauth_ctx["namer_id"] = "untrusted_bandit"
	unauth_ctx["naming_authority_tokens"] = 2
	unauth_ctx["naming_authority_tier"] = 3
	var g4_fail_namer: Dictionary = loop.perform_naming_ritual("evo_lizard_01", "苍鳞岳", unauth_ctx)
	_check(not bool(g4_fail_namer.get("ok", true)) and str(g4_fail_namer.get("reason", "")) == "unauthorized_namer", "Gate 4 rejected unauthorized namer")

	# Grant authority tokens & tier 2, test Gate 5 fail: insufficient mana
	loop.grant_naming_authority(3, 2, "player_hero")
	loop.set_player_mana(10)
	var g5_fail: Dictionary = loop.perform_naming_ritual("evo_lizard_01", "苍鳞岳", near_liz_ctx)
	_check(not bool(g5_fail.get("ok", true)) and str(g5_fail.get("failed_gate", "")) == "gate_5_mana_cost", "Gate 5 rejected insufficient mana (10 < 45)")
	_check(int(loop.get_player_mana()) == 10, "Failed Gate 5 caused zero partial mana mutation")

	# Restore mana, test Gate 6 fail: out of proximity range & insufficient clearance
	loop.set_player_mana(120)
	var g6_fail_dist: Dictionary = loop.perform_naming_ritual("evo_lizard_01", "苍鳞岳", {"player_pos": liz_node.position + Vector3(0.0, 0.0, 14.0), "available_clearance_m": 4.5})
	_check(not bool(g6_fail_dist.get("ok", true)) and str(g6_fail_dist.get("failed_gate", "")) == "gate_6_proximity_and_clearance", "Gate 6 rejected target beyond 5.0m ritual range")
	var g6_fail_clear: Dictionary = loop.perform_naming_ritual("evo_lizard_01", "苍鳞岳", {"player_pos": liz_node.position + Vector3(0.0, 0.0, 2.0), "available_clearance_m": 1.6})
	_check(not bool(g6_fail_clear.get("ok", true)) and str(g6_fail_clear.get("failed_gate", "")) == "gate_6_proximity_and_clearance", "Gate 6 rejected insufficient habitat clearance")

	# Now ALL 6 gates pass -> lizardfolk -> dragonkin_warden!
	var liz_hp_before_evo: float = float(loop.get_unit_state("evo_lizard_01")["max_hp"])
	var evo_liz: Dictionary = loop.perform_naming_ritual("evo_lizard_01", "苍鳞岳", near_liz_ctx)
	_check(bool(evo_liz.get("ok", false)) and int(evo_liz.get("gate_count", 0)) == 6, "6-gate Naming Ritual succeeded for lizardfolk -> dragonkin_warden")
	_check(str(evo_liz.get("to_species", "")) == "dragonkin_warden", "Evolved species is dragonkin_warden")
	_check(str(evo_liz.get("rank", "")) == "Elite" and str(evo_liz.get("role", "")) == "Tank" and bool(evo_liz.get("is_commander", false)), "Evolved dragonkin_warden promoted to Elite Tank Commander")
	_check(float(evo_liz.get("max_hp", 0.0)) > liz_hp_before_evo * 2.0, "Evolved dragonkin_warden max_hp upgraded (%.0f -> %.0f)" % [liz_hp_before_evo, float(evo_liz.get("max_hp", 0.0))])
	_check(is_equal_approx(liz_node.scale.x, 1.38), "Evolved dragonkin_warden visual scale upgraded to 1.38x (got %.2f)" % liz_node.scale.x)
	_check(liz_node.get_node_or_null("EvolutionAuraRing") != null and bool(liz_node.get_meta("emissive_aura_active", false)), "Evolved dragonkin_warden displays live emissive aura ring")
	_check(int(loop.get_player_mana()) == 75, "Naming ritual deducted 45 mana atomically (120 -> 75)")
	_check(loop.get_sfx_dispatched_log().has("evolution_fanfare"), "Naming ritual triggered evolution_fanfare audio cue")
	_check(_rpg_evolution_events.size() >= 1, "Naming ritual emitted SeedRpgProgressionV2.evolution_committed signal")

	# Also verify goblin -> hobgoblin_captain and wolf -> tempest_direwolf via live [E] interact hook!
	loop.set_player_mana(120)
	loop.set_creature_bond("evo_goblin_01", 0.80, true)
	loop.set_creature_bond("evo_wolf_01", 0.80, true)
	var gob_node: Node3D = ecology.get_creature_by_id("evo_goblin_01")["node"] as Node3D
	var e_gob: Dictionary = loop.try_interact_e_naming(gob_node.position + Vector3(0.0, 0.0, 1.8), Vector3(0.0, 0.0, -1.0), "赤铁巴克")
	_check(bool(e_gob.get("ok", false)) and str(e_gob.get("to_species", "")) == "hobgoblin_captain", "[E] Naming Ritual evolved goblin -> hobgoblin_captain")
	var wlf_node: Node3D = ecology.get_creature_by_id("evo_wolf_01")["node"] as Node3D
	var e_wlf: Dictionary = loop.try_interact_e_naming(wlf_node.position + Vector3(0.0, 0.0, 1.8), Vector3(0.0, 0.0, -1.0), "岚风苍牙")
	_check(bool(e_wlf.get("ok", false)) and str(e_wlf.get("to_species", "")) == "tempest_direwolf", "[E] Naming Ritual evolved wolf -> tempest_direwolf")

	# -------------------------------------------------------------------------
	# 6. Bit-Exact F5/F9 Snapshot & Restore Verification
	# -------------------------------------------------------------------------
	var f5_json: String = loop.export_snapshot_json()
	var f5_sha: String = loop.compute_snapshot_sha256()
	_check(not f5_json.is_empty() and f5_sha.length() == 64, "F5 snapshot produced valid JSON and 64-hex SHA-256")

	# Mutate live world post-F5 (step forward, spend mana, modify creature states)
	for _mut: int in range(10):
		loop.step_ecology_and_combat(0.05, {"player_pos": Vector3(165.0, 0.0, 10.0), "player_sprinting": true})
	loop.set_player_mana(5)
	ecology.apply_creature_state_override("evo_lizard_01", {"visual_scale": 0.9, "emissive_aura_energy": 0.0})
	_check(loop.compute_snapshot_sha256() != f5_sha, "Post-F5 live mutations changed state digest as expected")

	# Restore F9 snapshot & verify bit-exact equality!
	_check(loop.import_snapshot_json(f5_json), "F9 import_snapshot_json restored cleanly")
	var f9_sha: String = loop.compute_snapshot_sha256()
	_check(f9_sha == f5_sha, "F9 restored snapshot SHA-256 is 100%% bit-exact with F5 (%s)" % f9_sha.substr(0, 16))
	var liz_restored: Dictionary = loop.get_unit_state("evo_lizard_01")
	_check(str(liz_restored.get("species_id", "")) == "dragonkin_warden" and str(liz_restored.get("given_name", "")) == "苍鳞岳", "F9 preserved evolved dragonkin_warden species & given_name bit-exact")
	_check(is_equal_approx(liz_node.scale.x, 1.38) and liz_node.get_node_or_null("EvolutionAuraRing") != null, "F9 restored evolved visual_scale (1.38x) & live emissive aura ring")

	# -------------------------------------------------------------------------
	# 7. Clean Teardown & Strict 0 Orphan Leak Verification
	# -------------------------------------------------------------------------
	loop.detach_and_cleanup()
	if loop.get_parent() != null:
		loop.get_parent().remove_child(loop)
	loop.free()

	ecology.clear_actors()
	audio.clear_audio()
	hydrator.clear_cache()

	root.remove_child(world_root)
	world_root.free()

	var final_orphans: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var leaked_orphans: int = final_orphans - baseline_orphans
	_check(leaked_orphans == 0, "Zero orphan node leaks after full teardown (delta=%d)" % leaked_orphans)

	print("=== V04-COMBAT-ECOLOGY HEADLESS SUMMARY: %d/%d checks passed, %d failures ===" % [
		_checks - _failures.size(), _checks, _failures.size()
	])
	if _failures.is_empty():
		quit(0)
	else:
		for f: String in _failures:
			printerr("  FAILURE: %s" % f)
		quit(1)
