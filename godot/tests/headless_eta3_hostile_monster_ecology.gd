extends SceneTree

## Headless verification gate for ORCH-ETA-3 — Live Hostile Monster Ecology Spine (All 9 Hostile Factions):
## 1) All 9 Hostile Monster Factions Spawn with Bespoke Species Creature Rigs (Zero V7 Human-Rig Leaks):
##    - goblins, orcs, kobolds, gnolls, lizardfolk, undead, giant_spiders_insects, trolls_ogres, bandits_cultists
##    - Direct binding to lair patrol_anchors_world (graded_world_pos), lair_center, hearth_pos, patrol_route
## 2) Active Lair Garrison Roles & Daily/Nocturnal Schedules:
##    - Gate/watchtower sentries (monster_sentry_scan), hearth gatherers (monster_campfire_feast / monster_camp_idle /
##      monster_sleep_offshift), outward raiding patrols (monster_raid_patrol / monster_raid_march)
## 3) Alarm Rally Propagation & Abrupt Sleep Wake:
##    - Sentry threat detection triggers monster_alarm_rally (monster_alarm_horn), alerts entire lair squad,
##      and wakes off-shift sleepers abruptly (woken_by_alarm == true)
## 4) Faction-Distinct Living Ecology:
##    - Undead/Skeletons: daytime crypt dormancy (undead_daytime_dormant) -> dusk/night surge (nocturnal_undead_surge)
##    - Goblins/Kobolds: commander-fall rout (monster_commander_flee) -> camp rally (monster_camp_rally)
##    - Orcs/Trolls/Ogres: war-drumming / chest-beat challenge (monster_war_drum_challenge) -> heavy charge
##    - Lizardfolk: wetland/reed stillness crouch (monster_wetland_ambush) -> explosive ambush burst (lizardfolk_ambush_burst)
##    - Giant Spiders/Insects: procedural web anchor + web-tether ambush (monster_web_ambush) -> silk snare + venom lunge
##    - Gnolls/Predators: active monster-vs-wildlife territorial hunting (monster_wildlife_hunt) + prey herd stotting flee
## 5) CreatureAnimator Motion v2 Smoothness on All 5 Monster Cues:
##    - monster_sentry_scan, monster_campfire_gather, monster_alarm_horn, monster_ambush_crouch, monster_raid_march
##    - Zero generic fallback, speed-coupled stride modulation on monster_raid_march (0 Hz at halt), zero jitter
## 6) RTX 4060 & Apple M5 Pro CPU Budget + Hygiene:
##    - Distance-tiered 60/15/2 Hz cadence, avg_tick_ms < 2.0 ms, orphan_delta == 0.
##
## Run strictly headless:
##   godot --headless --path godot --script res://tests/headless_eta3_hostile_monster_ecology.gd

const CreatureAnimatorScript = preload("res://scripts/creature_animator.gd")
const EcologyRuntimeScript = preload("res://scripts/seed_npc_ecology_runtime.gd")
const CombatEcologyLoopScript = preload("res://scripts/seed_combat_ecology_loop.gd")

var _checks: int = 0
var _failures: Array[String] = []


func _assert(cond: bool, msg: String) -> void:
	_checks += 1
	if not cond:
		_failures.append(msg)
		push_error("ETA3 ASSERT FAILED: %s" % msg)


func _vec3_finite(v: Vector3) -> bool:
	return is_finite(v.x) and is_finite(v.y) and is_finite(v.z)


func _add_bone(skel: Skeleton3D, bname: String, parent_name: String, pos: Vector3) -> int:
	var idx: int = skel.add_bone(bname)
	if not parent_name.is_empty():
		var pidx: int = skel.find_bone(parent_name)
		if pidx >= 0:
			skel.set_bone_parent(idx, pidx)
	skel.set_bone_rest(idx, Transform3D(Basis.IDENTITY, pos))
	return idx


func _build_biped_monster_rig(rig_name: String) -> Dictionary:
	var root_n := Node3D.new()
	root_n.name = rig_name
	var skel := Skeleton3D.new()
	skel.name = "Skeleton3D"
	root_n.add_child(skel)

	_add_bone(skel, "root", "", Vector3.ZERO)
	_add_bone(skel, "pelvis", "root", Vector3(0.0, 0.90, 0.0))
	_add_bone(skel, "spine_0", "pelvis", Vector3(0.0, 0.20, 0.0))
	_add_bone(skel, "torso", "spine_0", Vector3(0.0, 0.25, 0.0))
	_add_bone(skel, "neck_0", "torso", Vector3(0.0, 0.22, 0.0))
	_add_bone(skel, "head", "neck_0", Vector3(0.0, 0.14, 0.0))
	_add_bone(skel, "jaw", "head", Vector3(0.0, -0.05, 0.08))
	_add_bone(skel, "arm_L_upper", "torso", Vector3(-0.28, 0.12, 0.0))
	_add_bone(skel, "arm_L_lower", "arm_L_upper", Vector3(0.0, -0.28, 0.0))
	_add_bone(skel, "arm_R_upper", "torso", Vector3(0.28, 0.12, 0.0))
	_add_bone(skel, "arm_R_lower", "arm_R_upper", Vector3(0.0, -0.28, 0.0))
	_add_bone(skel, "leg_L_upper", "pelvis", Vector3(-0.16, -0.05, 0.0))
	_add_bone(skel, "leg_L_lower", "leg_L_upper", Vector3(0.0, -0.40, 0.0))
	_add_bone(skel, "leg_R_upper", "pelvis", Vector3(0.16, -0.05, 0.0))
	_add_bone(skel, "leg_R_lower", "leg_R_upper", Vector3(0.0, -0.40, 0.0))
	_add_bone(skel, "tail_0", "pelvis", Vector3(0.0, 0.0, -0.22))

	var anim := CreatureAnimatorScript.new()
	anim.name = "CreatureAnimator"
	anim.auto_step = false
	root_n.add_child(anim)
	anim.bind_target(root_n)
	return {"root": root_n, "skel": skel, "anim": anim}


func _make_lair_meta(lair_id: String, faction_id: String, center: Vector3) -> Dictionary:
	var anchors: Array[Dictionary] = [
		{
			"anchor_id": "%s_gate_sentry" % lair_id,
			"role": "lookout",
			"world_pos": center + Vector3(0.0, 0.0, 11.0),
			"graded_world_pos": center + Vector3(0.0, 0.25, 11.0),
			"patrol_radius_m": 5.0,
		},
		{
			"anchor_id": "%s_west_patrol" % lair_id,
			"role": "scout",
			"world_pos": center + Vector3(-11.0, 0.0, 2.0),
			"graded_world_pos": center + Vector3(-11.0, 0.25, 2.0),
			"patrol_radius_m": 6.0,
		},
		{
			"anchor_id": "%s_east_patrol" % lair_id,
			"role": "scavenger",
			"world_pos": center + Vector3(11.0, 0.0, -4.0),
			"graded_world_pos": center + Vector3(11.0, 0.25, -4.0),
			"patrol_radius_m": 6.0,
		},
	]
	return {
		"lair_id": lair_id,
		"faction_id": faction_id,
		"lair_center": center,
		"hearth_pos": center + Vector3(0.0, 0.25, 0.0),
		"water_edge_pos": center + Vector3(7.0, 0.25, 7.0),
		"web_hollow_pos": center + Vector3(-6.0, 0.25, 6.0),
		"footprint_radius_m": 16.0,
		"alarm_radius_m": 32.0,
		"lair_tier": "T2_camp",
		"danger_tier": 2,
		"biome_id": "wildflower_meadow",
		"patrol_anchors_world": anchors,
		"spawn_garrison": true,
	}


# =============================================================================
# 1. All 9 Hostile Factions, Bespoke Rigs & Garrison Roles
# =============================================================================
func _test_1_all_9_factions_and_garrison_roles() -> void:
	# 1A. Species boundary static checks (2026-12-30 HARD POLICY RULE)
	var demihumans_and_monsters: Array[String] = [
		"goblin", "orc", "kobold", "gnoll", "lizardfolk", "dragonborn",
		"werewolf", "troll", "ogre", "undead", "skeleton", "zombie",
		"spider", "mantis", "beetle", "bandit", "cinder_cult",
	]
	for sp_id: String in demihumans_and_monsters:
		_assert(
			EcologyRuntimeScript.is_bespoke_monster_species(sp_id),
			"Species '%s' must be classified as bespoke monster/demihuman" % sp_id
		)
		_assert(
			EcologyRuntimeScript.resolve_monster_rig_route(sp_id) == EcologyRuntimeScript.RIG_ROUTE_BESPOKE_SPECIES,
			"Species '%s' must strictly route to bespoke_species_rig" % sp_id
		)

	var world_root := Node3D.new()
	world_root.name = "Eta3Test1World"
	root.add_child(world_root)
	var hyd := SeedAssetHydrator.new()
	var eco := EcologyRuntimeScript.new()
	eco.name = "Eta3Eco"
	world_root.add_child(eco)
	eco.populate_world(hyd, null, {})
	eco.clear_actors()

	# Re-create creatures root cleanly via populate_world minimal empty or direct register
	var loop := CombatEcologyLoopScript.new()
	var attach_res: Dictionary = loop.attach_to_world(world_root, eco, null, null, null)
	_assert(bool(attach_res.get("ok", false)), "SeedCombatEcologyLoop.attach_to_world succeeded")

	var template_factions: Array[Dictionary] = [
		{"lair_id": "lair_goblins", "faction_in": "goblin_warren_camp", "expected": "goblins", "pos": Vector3(0.0, 0.0, 0.0)},
		{"lair_id": "lair_orcs", "faction_in": "orc_warband_fort", "expected": "orcs", "pos": Vector3(120.0, 0.0, 0.0)},
		{"lair_id": "lair_kobolds", "faction_in": "kobold_mine_burrow", "expected": "kobolds", "pos": Vector3(240.0, 0.0, 0.0)},
		{"lair_id": "lair_gnolls", "faction_in": "gnoll_hunting_pack", "expected": "gnolls", "pos": Vector3(360.0, 0.0, 0.0)},
		{"lair_id": "lair_lizardfolk", "faction_in": "lizardfolk_marsh_camp", "expected": "lizardfolk", "pos": Vector3(480.0, 0.0, 0.0)},
		{"lair_id": "lair_undead", "faction_in": "undead_crypt_barrow", "expected": "undead", "pos": Vector3(600.0, 0.0, 0.0)},
		{"lair_id": "lair_spiders", "faction_in": "spider_webbed_hollow", "expected": "giant_spiders_insects", "pos": Vector3(720.0, 0.0, 0.0)},
		{"lair_id": "lair_trolls", "faction_in": "troll_ogre_crag", "expected": "trolls_ogres", "pos": Vector3(840.0, 0.0, 0.0)},
		{"lair_id": "lair_bandits", "faction_in": "bandit_hideout", "expected": "bandits_cultists", "pos": Vector3(960.0, 0.0, 0.0)},
	]

	for tf: Dictionary in template_factions:
		var meta: Dictionary = _make_lair_meta(str(tf["lair_id"]), str(tf["faction_in"]), tf["pos"] as Vector3)
		var bres: Dictionary = loop.bind_monster_lair(meta, hyd)
		_assert(bool(bres.get("ok", false)), "Bound monster lair %s" % str(tf["lair_id"]))
		_assert(str(bres.get("faction_id", "")) == str(tf["expected"]), "Normalized faction for %s == %s (got %s)" % [str(tf["lair_id"]), str(tf["expected"]), str(bres.get("faction_id", ""))])
		_assert(int(bres.get("member_count", 0)) >= 3, "Lair %s spawned >= 3 garrison members (got %d)" % [str(tf["lair_id"]), int(bres.get("member_count", 0))])

	var telem: Dictionary = eco.get_monster_ecology_telemetry()
	_assert(int(telem.get("bound_lair_count", 0)) == 9, "All 9 monster lairs bound (got %d)" % int(telem.get("bound_lair_count", 0)))
	_assert(int(telem.get("v7_human_rig_violations", -1)) == 0, "Zero V7 human-rig violations across all 9 hostile monster factions")
	var fcounts: Dictionary = telem.get("faction_counts", {}) as Dictionary
	for fac: String in EcologyRuntimeScript.HOSTILE_MONSTER_FACTIONS:
		_assert(int(fcounts.get(fac, 0)) >= 3, "Hostile faction '%s' has >= 3 live monsters (got %d)" % [fac, int(fcounts.get(fac, 0))])
	var rcounts: Dictionary = telem.get("role_counts", {}) as Dictionary
	_assert(int(rcounts.get("sentry", 0)) >= 9, "All 9 lairs have active sentry role (got %d)" % int(rcounts.get("sentry", 0)))
	_assert(int(rcounts.get("hearth", 0)) >= 9, "All 9 lairs have active hearth role (got %d)" % int(rcounts.get("hearth", 0)))
	_assert(int(rcounts.get("patrol", 0)) >= 9, "All 9 lairs have active patrol role (got %d)" % int(rcounts.get("patrol", 0)))

	# Verify every spawned hostile monster node carries bespoke_species_rig & graded_world_pos alignment
	var gob_sentry: Dictionary = eco.get_creature_by_id("lair_goblins_sentry_00")
	var gob_hearth: Dictionary = eco.get_creature_by_id("lair_goblins_hearth_01")
	var gob_patrol: Dictionary = eco.get_creature_by_id("lair_goblins_patrol_02")
	_assert(not gob_sentry.is_empty() and str(gob_sentry.get("rig_route", "")) == "bespoke_species_rig", "Goblin sentry uses bespoke_species_rig")
	_assert(not bool(gob_sentry.get("uses_v7_human_rig", true)), "Goblin sentry never routes through V7 human rig")
	_assert(absf((gob_sentry["home_pos"] as Vector3).y - 0.25) < 0.05, "Sentry anchored to graded_world_pos terrace Y=0.25")

	# Step calm midday (13:00, player far away at Z=-300) and verify active sentry/hearth/patrol roles
	var patrol_start: Vector3 = gob_patrol["world_pos"] as Vector3
	for _i: int in range(20):
		eco.step_visuals(0.05, {"hour": 13.0, "weather": "clear", "ambient_light": 0.85, "enable_guild_ai": true}, Vector3(0.0, 0.0, -300.0))
	_assert(str(gob_sentry.get("monster_ecology_state", "")) == "monster_sentry_scan", "Calm goblin sentry enters monster_sentry_scan (got %s)" % str(gob_sentry.get("monster_ecology_state", "")))
	_assert(str(gob_hearth.get("monster_ecology_state", "")) in ["monster_campfire_feast", "monster_camp_idle"], "Calm goblin hearth enters campfire feast/idle (got %s)" % str(gob_hearth.get("monster_ecology_state", "")))
	_assert(str(gob_patrol.get("monster_ecology_state", "")) == "monster_raid_patrol", "Calm goblin patrol enters monster_raid_patrol (got %s)" % str(gob_patrol.get("monster_ecology_state", "")))
	_assert((gob_patrol["world_pos"] as Vector3).distance_to(patrol_start) > 0.4, "Outward raid patrol physically marches along patrol_route")

	loop.detach_and_cleanup()
	eco.clear_actors()
	world_root.free()


# =============================================================================
# 2. Sleep Off-Shift, Alarm Rally Propagation & Commander-Fall Rout
# =============================================================================
func _test_2_alarm_rally_sleep_wake_and_commander_rout() -> void:
	var world_root := Node3D.new()
	world_root.name = "Eta3Test2World"
	root.add_child(world_root)
	var hyd := SeedAssetHydrator.new()
	var eco := EcologyRuntimeScript.new()
	eco.name = "Eta3Eco2"
	world_root.add_child(eco)
	var loop := CombatEcologyLoopScript.new()
	loop.attach_to_world(world_root, eco, null, null, null)

	loop.bind_monster_lair(_make_lair_meta("lair_gob_night", "goblins", Vector3(0.0, 0.0, 0.0)), hyd)
	var sentry: Dictionary = eco.get_creature_by_id("lair_gob_night_sentry_00")
	var chief: Dictionary = eco.get_creature_by_id("lair_gob_night_hearth_01")
	var patrol: Dictionary = eco.get_creature_by_id("lair_gob_night_patrol_02")

	# 2A. Late night calm (23:30): hearth gatherer sleeps off-shift
	for _i: int in range(10):
		eco.step_visuals(0.05, {"hour": 23.5, "weather": "clear", "ambient_light": 0.12}, Vector3(0.0, 0.0, 220.0))
	_assert(str(chief.get("monster_ecology_state", "")) == "monster_sleep_offshift", "Late-night hearth goblin enters monster_sleep_offshift (got %s)" % str(chief.get("monster_ecology_state", "")))
	_assert(not bool(chief.get("woken_by_alarm", true)), "Sleeping goblin not yet woken before intrusion")

	# 2B. Player approaches gate sentry -> sentry blows horn alarm & wakes sleeping hearth + rallies patrol!
	var sentry_pos: Vector3 = sentry["world_pos"] as Vector3
	var intruder_pos: Vector3 = sentry_pos + Vector3(0.0, 0.0, 12.0)
	var saw_alarm_horn: bool = false
	for _i: int in range(12):
		eco.step_visuals(0.05, {"hour": 23.5, "weather": "clear", "ambient_light": 0.12}, intruder_pos)
		loop.step_ecology_and_combat(0.05, {"player_pos": intruder_pos, "hour": 23.5, "skip_npc_visuals": true})
		if str(sentry.get("active_primitive", "")) == "monster_alarm_horn":
			saw_alarm_horn = true

	var lstate: Dictionary = eco.get_monster_lair_state("lair_gob_night")
	_assert(bool(lstate.get("alarm_active", false)), "Sentry detection activated lair alarm_active")
	_assert(int(lstate.get("alarm_rally_count", 0)) >= 1, "Lair alarm_rally_count incremented")
	_assert(saw_alarm_horn, "Gate sentry played monster_alarm_horn cue")
	_assert(bool(chief.get("woken_by_alarm", false)), "Off-shift sleeping hearth goblin woke abruptly on alarm rally")
	_assert(str(chief.get("monster_ecology_state", "")) != "monster_sleep_offshift", "Woken hearth goblin exited sleep state")
	_assert(float(patrol.get("pack_alert_timer", 0.0)) > 0.0, "Outward raid patrol received propagated alarm rally")
	_assert(bool(loop.get_squad_state("lair_gob_night").get("alerted", false)), "SeedCombatEcologyLoop squad mirrored lair alarm rally")

	# 2C. Commander falls -> skittish goblin patrol flees toward camp & rallies near lair_center
	chief["alive"] = false
	chief["hp"] = 0.0
	patrol["world_pos"] = Vector3(16.0, 0.25, 14.0)
	(patrol["node"] as Node3D).position = Vector3(16.0, 0.25, 14.0)
	var saw_flee: bool = false
	var saw_rally: bool = false
	for _i: int in range(90):
		eco.step_visuals(0.05, {"hour": 12.0, "weather": "clear", "ambient_light": 0.85}, Vector3(20.0, 0.0, 18.0))
		var st: String = str(patrol.get("monster_ecology_state", ""))
		if st == "monster_commander_flee":
			saw_flee = true
		elif st == "monster_camp_rally":
			saw_rally = true
	_assert(saw_flee, "Goblin flees smoothly toward lair_center when commander falls (monster_commander_flee)")
	_assert(saw_rally, "Fleeing goblin rallies near camp perimeter (monster_camp_rally)")

	loop.detach_and_cleanup()
	eco.clear_actors()
	world_root.free()


# =============================================================================
# 3. Faction-Distinct Behaviors: Undead, Orcs/Trolls, Lizardfolk, Spiders, Gnolls
# =============================================================================
func _test_3_faction_distinct_ecology() -> void:
	var world_root := Node3D.new()
	world_root.name = "Eta3Test3World"
	root.add_child(world_root)
	var hyd := SeedAssetHydrator.new()
	var eco := EcologyRuntimeScript.new()
	eco.name = "Eta3Eco3"
	world_root.add_child(eco)
	var loop := CombatEcologyLoopScript.new()
	loop.attach_to_world(world_root, eco, null, null, null)

	# 3A. Undead: daytime crypt dormancy vs nocturnal surge
	loop.bind_monster_lair(_make_lair_meta("lair_crypt", "undead", Vector3(0.0, 0.0, 0.0)), hyd)
	var skel: Dictionary = eco.get_creature_by_id("lair_crypt_sentry_00")
	var zombie: Dictionary = eco.get_creature_by_id("lair_crypt_patrol_02")
	var skel_day_start: Vector3 = skel["world_pos"] as Vector3
	for _i: int in range(12):
		eco.step_visuals(0.05, {"hour": 12.0, "weather": "clear", "ambient_light": 0.90}, Vector3(0.0, 0.0, 180.0))
	_assert(str(skel.get("monster_ecology_state", "")) == "undead_daytime_dormant", "Undead skeleton dormant inside crypt by day (got %s)" % str(skel.get("monster_ecology_state", "")))
	_assert(not bool(skel.get("undead_emerged", true)), "Undead skeleton not emerged during bright midday")
	_assert((skel["world_pos"] as Vector3).distance_to(skel_day_start) < 0.05, "Dormant daytime skeleton stays still")

	var zombie_night_start: Vector3 = zombie["world_pos"] as Vector3
	for _i: int in range(20):
		eco.step_visuals(0.05, {"hour": 21.5, "weather": "clear", "ambient_light": 0.10}, Vector3(0.0, 0.0, 180.0))
	_assert(str(skel.get("monster_ecology_state", "")) == "nocturnal_undead_surge", "Undead skeleton emerges at night (nocturnal_undead_surge, got %s)" % str(skel.get("monster_ecology_state", "")))
	_assert(bool(skel.get("undead_emerged", false)), "Undead skeleton undead_emerged == true at night")
	_assert((zombie["world_pos"] as Vector3).distance_to(zombie_night_start) > 0.4, "Nocturnal undead surge actively marches outward")

	# 3B. Orcs & Trolls: war-drumming / chest-beat challenge before heavy charge
	loop.bind_monster_lair(_make_lair_meta("lair_orc_fort", "orcs", Vector3(200.0, 0.0, 0.0)), hyd)
	var orc_drummer: Dictionary = eco.get_creature_by_id("lair_orc_fort_sentry_00")
	var orc_raider: Dictionary = eco.get_creature_by_id("lair_orc_fort_patrol_02")
	var orc_player: Vector3 = (orc_raider["world_pos"] as Vector3) + Vector3(0.0, 0.0, 9.0)
	var saw_war_drum: bool = false
	var saw_heavy_charge: bool = false
	for _i: int in range(32):
		eco.step_visuals(0.05, {"hour": 14.0, "weather": "clear", "ambient_light": 0.85}, orc_player)
		var st_r: String = str(orc_raider.get("monster_ecology_state", ""))
		if st_r == "monster_war_drum_challenge":
			saw_war_drum = true
		elif st_r == "monster_heavy_charge":
			saw_heavy_charge = true
	_assert(saw_war_drum, "Orc triggers territorial war-drum/chest-beat challenge before charge")
	_assert(saw_heavy_charge, "Orc transitions from war-drum challenge into heavy charge")
	_assert(not orc_drummer.is_empty(), "Orc drummer spawned in fort garrison")

	# 3C. Lizardfolk: wetland/reed stillness ambush -> explosive ambush burst
	loop.bind_monster_lair(_make_lair_meta("lair_marsh", "lizardfolk", Vector3(400.0, 0.0, 0.0)), hyd)
	var liz_ambusher: Dictionary = eco.get_creature_by_id("lair_marsh_sentry_00")
	for _i: int in range(10):
		eco.step_visuals(0.05, {"hour": 14.0, "weather": "clear", "ambient_light": 0.82}, Vector3(400.0, 0.0, 180.0))
	_assert(str(liz_ambusher.get("monster_ecology_state", "")) == "monster_wetland_ambush", "Lizardfolk waits in wetland reed stillness ambush (got %s)" % str(liz_ambusher.get("monster_ecology_state", "")))
	_assert(str(liz_ambusher.get("active_primitive", "")) == "monster_ambush_crouch", "Lizardfolk wetland ambush uses monster_ambush_crouch cue")
	var liz_pos_before: Vector3 = liz_ambusher["world_pos"] as Vector3
	var liz_trigger_pos: Vector3 = liz_pos_before + Vector3(0.0, 0.0, 7.0)
	var saw_liz_burst: bool = false
	for _i: int in range(16):
		eco.step_visuals(0.05, {"hour": 14.0, "weather": "clear", "ambient_light": 0.82}, liz_trigger_pos)
		if str(liz_ambusher.get("monster_ecology_state", "")) == "lizardfolk_ambush_burst":
			saw_liz_burst = true
	_assert(saw_liz_burst, "Lizardfolk explodes into lizardfolk_ambush_burst when threat crosses reed range")
	_assert((liz_ambusher["world_pos"] as Vector3).distance_to(liz_pos_before) > 0.35, "Lizardfolk ambush burst lunges forward toward intruder")

	# 3D. Giant Spiders / Insects: web-tether ambush + procedural web anchor + silk snare & venom lunge
	loop.bind_monster_lair(_make_lair_meta("lair_web", "giant_spiders_insects", Vector3(600.0, 0.0, 0.0)), hyd)
	var spider_s: Dictionary = eco.get_creature_by_id("lair_web_sentry_00")
	for _i: int in range(8):
		eco.step_visuals(0.05, {"hour": 22.0, "weather": "clear", "ambient_light": 0.14}, Vector3(600.0, 0.0, 180.0))
	_assert(eco.get_active_web_anchors().size() >= 1, "Giant spider lair weaves procedural web anchor")
	_assert(str(spider_s.get("monster_ecology_state", "")) == "monster_web_ambush", "Giant spider waits in monster_web_ambush (got %s)" % str(spider_s.get("monster_ecology_state", "")))
	var sp_trigger_pos: Vector3 = (spider_s["world_pos"] as Vector3) + Vector3(0.0, 0.0, 6.0)
	for _i: int in range(10):
		eco.step_visuals(0.05, {"hour": 22.0, "weather": "clear", "ambient_light": 0.14}, sp_trigger_pos)
	_assert(str(spider_s.get("monster_ecology_state", "")) == "monster_venom_lunge", "Giant spider triggers monster_venom_lunge on tether approach (got %s)" % str(spider_s.get("monster_ecology_state", "")))
	_assert(eco.drain_web_snare_events().size() >= 1, "Giant spider ambush emits real web_snare event")

	# 3E. Gnolls / Predators: Monster-vs-Wildlife Territorial Hunting (Food Chain!)
	loop.bind_monster_lair(_make_lair_meta("lair_gnoll", "gnolls", Vector3(800.0, 0.0, 0.0)), hyd)
	var gnoll_hunter: Dictionary = eco.get_creature_by_id("lair_gnoll_patrol_02")
	var gnoll_pos: Vector3 = gnoll_hunter["world_pos"] as Vector3
	var deer_rec: Dictionary = eco.register_creature_from_spec(hyd, {
		"id": "wild_prey_deer_01",
		"entry_id": "c2_fauna_forest_sika_deer",
		"species_id": "deer",
		"family_id": "deer",
		"clade": "herbivore",
		"ecology_guild": "herd_graze_sentinel",
		"archetype": "quadruped",
		"disposition": "skittish",
		"pos": gnoll_pos + Vector3(9.0, 0.0, 0.0),
		"move_speed": 3.2,
		"roam_radius": 18.0,
		"max_hp": 45.0,
	})
	_assert(not deer_rec.is_empty(), "Spawned live wild deer prey near gnoll lair")
	var saw_gnoll_hunt: bool = false
	var saw_deer_alert: bool = false
	for _i: int in range(30):
		eco.step_visuals(0.05, {"hour": 17.5, "weather": "clear", "ambient_light": 0.65, "enable_guild_ai": true}, Vector3(800.0, 0.0, 260.0))
		if str(gnoll_hunter.get("monster_ecology_state", "")) == "monster_wildlife_hunt":
			saw_gnoll_hunt = true
		if float(deer_rec.get("herd_alert_timer", 0.0)) > 0.0 or str(deer_rec.get("guild_state_id", "")) == "herd_escape":
			saw_deer_alert = true
	var pred_evs_before_snare_drain: int = int(eco.get_monster_ecology_telemetry().get("predation_event_count", 0))
	var stats_pred_before: int = int(eco.get_monster_ecology_telemetry().get("wildlife_predation_triggers", 0))
	eco.drain_web_snare_events()
	var telem_after_snare_drain: Dictionary = eco.get_monster_ecology_telemetry()
	_assert(int(telem_after_snare_drain.get("predation_event_count", 0)) == pred_evs_before_snare_drain, "drain_web_snare_events() must NOT wipe pending monster predation events")
	_assert(int(telem_after_snare_drain.get("wildlife_predation_triggers", 0)) == stats_pred_before and stats_pred_before >= 1, "drain_web_snare_events() must NOT reset monster_ecology_stats")

	var pred_evs: Array[Dictionary] = eco.drain_monster_predation_events()
	_assert(saw_gnoll_hunt, "Gnoll hunter actively enters monster_wildlife_hunt against nearby wild deer")
	_assert(pred_evs.size() >= 1, "Monster-vs-wildlife predation event recorded (count=%d)" % pred_evs.size())
	_assert(saw_deer_alert, "Gnoll hunt organically triggers wild deer herd alert / escape reaction")

	# 3F. unbind_monster_lair() hygiene: despawn_members=true prunes web anchors; despawn_members=false clears lair bindings
	_assert(eco.get_active_web_anchors().size() >= 1, "Spider web anchor active prior to unbind")
	_assert(eco.unbind_monster_lair("lair_web", true), "unbind_monster_lair(lair_web, true) succeeded")
	_assert(eco.get_active_web_anchors().is_empty(), "unbind_monster_lair(despawn_members=true) pruned spider web anchors cleanly")
	_assert(eco.unbind_monster_lair("lair_gnoll", false), "unbind_monster_lair(lair_gnoll, false) succeeded")
	_assert(str(gnoll_hunter.get("lair_id", "stale")) == "" and str(gnoll_hunter.get("camp_id", "stale")) == "" and str(gnoll_hunter.get("lair_role", "stale")) == "", "unbind_monster_lair(despawn_members=false) cleared lair_id, camp_id, and lair_role on surviving members")

	loop.detach_and_cleanup()
	eco.clear_actors()
	world_root.free()


# =============================================================================
# 4. Expressive Monster Animation Cues (Motion v2 Speed Coupling & 0 Jitter)
# =============================================================================
func _test_4_monster_animator_cues_and_smoothness() -> void:
	var rig_pack: Dictionary = _build_biped_monster_rig("Eta3MonsterAnimRig")
	var rig_root: Node3D = rig_pack["root"] as Node3D
	var anim: CreatureAnimator = rig_pack["anim"] as CreatureAnimator
	root.add_child(rig_root)
	anim.set_creature_context("orc", 0.85, 0.5)
	anim.set_archetype_context("biped")

	var cues: Array[String] = [
		"monster_sentry_scan",
		"monster_campfire_gather",
		"monster_alarm_horn",
		"monster_ambush_crouch",
		"monster_raid_march",
	]
	for cue_name: String in cues:
		_assert(anim.has_explicit_primitive(cue_name), "CreatureAnimator registers explicit primitive '%s'" % cue_name)
		var ok: bool = anim.transition_to_cue({"primitive": cue_name, "channel": "social", "intensity": 0.85, "loop_mode": "loop"}, 0.14)
		_assert(ok, "CreatureAnimator transitions smoothly to '%s'" % cue_name)
		var prev_torso: Vector3 = Vector3.ZERO
		var max_ang_vel: float = 0.0
		var dt: float = 1.0 / 60.0
		if cue_name == "monster_raid_march":
			anim.set_locomotion_kinematics(2.8, 3.0, 0.0)
		else:
			anim.clear_locomotion_speed_coupling()
		for f: int in range(45):
			var p: Dictionary = anim.step_animation(dt)
			var te: Vector3 = p.get("torso_euler", Vector3.ZERO) as Vector3
			var ro: Vector3 = p.get("root_offset", Vector3.ZERO) as Vector3
			_assert(_vec3_finite(te) and _vec3_finite(ro), "Cue '%s' frame %d produces strictly finite transforms" % [cue_name, f])
			if f > 8:
				max_ang_vel = maxf(max_ang_vel, te.distance_to(prev_torso) / dt)
			prev_torso = te
		_assert(not anim.used_generic_fallback(), "Cue '%s' never falls back to generic idle" % cue_name)
		_assert(max_ang_vel <= 12.0, "Cue '%s' stays smooth & non-spastic (max_torso_ang_vel=%.2f rad/s)" % [cue_name, max_ang_vel])

	# Verify Motion v2 speed-coupled stride modulation on monster_raid_march
	anim.transition_to_cue({"primitive": "monster_raid_march", "channel": "locomotion", "intensity": 0.85, "loop_mode": "loop"}, 0.0)
	anim.set_locomotion_kinematics(0.0, 3.0, 0.0)
	for _i: int in range(20):
		anim.step_animation(1.0 / 60.0)
	var hz_halt: float = anim.get_effective_stride_frequency_hz()
	var amp_halt: float = anim.get_effective_stride_amplitude_scale()
	_assert(hz_halt <= 0.05 and amp_halt <= 0.05, "monster_raid_march stops cleanly at speed 0 (hz=%.3f amp=%.3f)" % [hz_halt, amp_halt])

	anim.set_locomotion_kinematics(1.6, 3.0, 0.0)
	for _i: int in range(25):
		anim.step_animation(1.0 / 60.0)
	var hz_walk: float = anim.get_effective_stride_frequency_hz()

	anim.set_locomotion_kinematics(3.4, 3.0, 0.0)
	for _i: int in range(25):
		anim.step_animation(1.0 / 60.0)
	var hz_march: float = anim.get_effective_stride_frequency_hz()

	_assert(hz_walk > 0.5 and hz_march > hz_walk, "monster_raid_march stride frequency scales monotonically with planar speed (walk=%.2fHz < march=%.2fHz)" % [hz_walk, hz_march])

	rig_root.free()


# =============================================================================
# 5. RTX 4060 & Apple M5 Pro CPU Budget (< 2.0 ms avg_tick_ms) + Distance Tiers
# =============================================================================
func _test_5_cpu_budget_and_distance_tiers() -> void:
	var world_root := Node3D.new()
	world_root.name = "Eta3BudgetWorld"
	root.add_child(world_root)
	var hyd := SeedAssetHydrator.new()
	var eco := EcologyRuntimeScript.new()
	eco.name = "Eta3BudgetEco"
	world_root.add_child(eco)

	# Place 9 hostile monster lairs across Near (<=35m), Mid (35-90m), and Far (>90m) bands!
	var band_positions: Array[Vector3] = [
		Vector3(14.0, 0.0, 8.0),    # Near
		Vector3(-16.0, 0.0, 12.0),  # Near
		Vector3(54.0, 0.0, 10.0),   # Mid
		Vector3(-60.0, 0.0, -14.0), # Mid
		Vector3(0.0, 0.0, 68.0),    # Mid
		Vector3(135.0, 0.0, 20.0),  # Far
		Vector3(-140.0, 0.0, 15.0), # Far
		Vector3(160.0, 0.0, -45.0), # Far
		Vector3(-155.0, 0.0, -55.0),# Far
	]
	for idx: int in range(EcologyRuntimeScript.HOSTILE_MONSTER_FACTIONS.size()):
		var fac: String = EcologyRuntimeScript.HOSTILE_MONSTER_FACTIONS[idx]
		eco.bind_monster_lair(_make_lair_meta("budget_lair_%d_%s" % [idx, fac], fac, band_positions[idx]), hyd)

	var dt: float = 1.0 / 60.0
	var env := {"hour": 20.5, "weather": "clear", "ambient_light": 0.25, "enable_guild_ai": true}
	for _w: int in range(4):
		eco.step_visuals(dt, env, Vector3.ZERO)
	eco.reset_creature_cadence_stats()

	var t0: int = Time.get_ticks_usec()
	for _f: int in range(60):
		eco.step_visuals(dt, env, Vector3.ZERO)
	var avg_tick_ms: float = (float(Time.get_ticks_usec() - t0) / 1000.0) / 60.0
	var cstats: Dictionary = eco.get_creature_cadence_stats()
	print("ETA3 BUDGET METRICS: avg_tick_ms=%.3f | creatures=%d | near=%d | mid_skip=%d | far_skip=%d" % [
		avg_tick_ms,
		eco.get_creatures().size(),
		int(cstats.get("near_steps", 0)),
		int(cstats.get("mid_skipped", 0)),
		int(cstats.get("far_skipped", 0)),
	])
	_assert(avg_tick_ms < 2.0, "9-faction live monster ecology avg_tick_ms must stay < 2.0 ms (got %.3f ms)" % avg_tick_ms)
	_assert(int(cstats.get("near_steps", 0)) > 0, "Near-band monsters step at 60 Hz")
	_assert(int(cstats.get("mid_skipped", 0)) > 0, "Mid-band monsters throttle to 15 Hz")
	_assert(int(cstats.get("far_skipped", 0)) > 0, "Far-band monsters throttle to 2 Hz")

	eco.clear_actors()
	world_root.free()


func _initialize() -> void:
	var baseline_orphans: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))

	_test_1_all_9_factions_and_garrison_roles()
	_test_2_alarm_rally_sleep_wake_and_commander_rout()
	_test_3_faction_distinct_ecology()
	_test_4_monster_animator_cues_and_smoothness()
	_test_5_cpu_budget_and_distance_tiers()

	EcologyRuntimeScript.clear_static_cache()
	CreatureAnimatorScript.clear_static_cache()

	var final_orphans: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var orphan_delta: int = maxi(0, final_orphans - baseline_orphans)
	if orphan_delta > 0:
		Node.print_orphan_nodes()
	_assert(orphan_delta == 0, "Zero orphan node leaks after full teardown (delta=%d)" % orphan_delta)

	if _failures.is_empty():
		print("PASS headless_eta3_hostile_monster_ecology | checks=%d | failures=0 | orphan_delta=%d" % [_checks, orphan_delta])
		quit(0)
	else:
		for f: String in _failures:
			printerr("FAIL: %s" % f)
		printerr("FAILED headless_eta3_hostile_monster_ecology | checks=%d | failures=%d | orphan_delta=%d" % [_checks, _failures.size(), orphan_delta])
		quit(1)
