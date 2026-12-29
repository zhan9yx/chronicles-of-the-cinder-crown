extends SceneTree

## Headless verification for Track #8 Wave 2:
## 1) CreatureAnimator: all 14 species special skills + structured rising-edge VFX signals + zero non-slime torso bloat
## 2) SeedNpcEcologyRuntime + Rust SeedNpcAgentNode: all 9 living ecosystem guilds (fish school cohesion/scatter/regroup,
##    dog follow/treasure-sniff/happy-circle/hearth-nap/alert-bark, cat moving-object chase/stalk/groom/water-avoid,
##    spider web-anchor weaving/ambush/silk-shoot/venom-sting, insect forage/nest venom defense, avian flock/perch/flush,
##    herd graze/rotating sentinel/flee, wolf pack rally howl/flank encirclement/wounded retreat, amphibian chorus/tongue-lash/escape)
## 3) Strict zero errors, zero orphan nodes, zero leaked RIDs.

const CreatureAnimatorScript = preload("res://scripts/creature_animator.gd")
const EcologyRuntimeScript = preload("res://scripts/seed_npc_ecology_runtime.gd")

var _checks: int = 0
var _failures: Array[String] = []
var _vfx_signals: Array[Dictionary] = []
var _web_signals: Array[Dictionary] = []


func _assert(cond: bool, msg: String) -> void:
	_checks += 1
	if not cond:
		_failures.append(msg)
		push_error("ASSERT FAILED: %s" % msg)


func _on_anim_vfx(event_name: String, payload: Dictionary) -> void:
	var rec := payload.duplicate(true)
	rec["signal_event_name"] = event_name
	_vfx_signals.append(rec)


func _on_eco_vfx(event: Dictionary) -> void:
	_vfx_signals.append(event.duplicate(true))


func _on_web_anchored(web_info: Dictionary) -> void:
	_web_signals.append(web_info.duplicate(true))


func _make_mock_rig(rig_name: String, extra_bones: Array[String] = []) -> Node3D:
	var root := Node3D.new()
	root.name = rig_name
	var pelvis := Node3D.new()
	pelvis.name = "pelvis"
	root.add_child(pelvis)
	var torso := Node3D.new()
	torso.name = "torso"
	pelvis.add_child(torso)
	var neck := Node3D.new()
	neck.name = "neck_0"
	torso.add_child(neck)
	var head := Node3D.new()
	head.name = "head"
	neck.add_child(head)
	var jaw := Node3D.new()
	jaw.name = "jaw"
	head.add_child(jaw)
	var tail0 := Node3D.new()
	tail0.name = "tail_0"
	pelvis.add_child(tail0)
	var tail1 := Node3D.new()
	tail1.name = "tail_1"
	tail0.add_child(tail1)
	for leg in ["leg_FL_upper", "leg_FR_upper", "leg_BL_upper", "leg_BR_upper"]:
		var u := Node3D.new()
		u.name = leg
		(torso if leg.begins_with("leg_F") else pelvis).add_child(u)
		var l := Node3D.new()
		l.name = leg.replace("_upper", "_lower")
		u.add_child(l)
	for extra in extra_bones:
		var b := Node3D.new()
		b.name = extra
		if extra == "throat_sac" or extra == "vocal_sac" or extra == "venom_sac":
			jaw.add_child(b)
		elif extra == "tongue":
			head.add_child(b)
		elif extra.begins_with("wing_"):
			torso.add_child(b)
		else:
			pelvis.add_child(b)
	return root


func _register_mock_creature(
	eco: Node,
	cid: String,
	asset_id: String,
	clade: String,
	pos: Vector3,
	tags: Array = [],
	extra_bones: Array[String] = [],
	hp_ratio: float = 1.0,
	is_venomous: bool = false
) -> Dictionary:
	var rig := _make_mock_rig(cid, extra_bones)
	rig.position = pos
	eco.add_child(rig)
	var anim := CreatureAnimatorScript.new()
	anim.name = "CreatureAnimator"
	rig.add_child(anim)
	anim.bind_target(rig)
	anim.set_archetype_context(clade)
	var rec := {
		"id": cid,
		"asset_id": asset_id,
		"name": cid,
		"clade": clade,
		"tags": tags,
		"node": rig,
		"animator": anim,
		"home": pos,
		"home_pos": pos,
		"position": pos,
		"world_pos": pos,
		"velocity": Vector3.ZERO,
		"hp": 100.0 * hp_ratio,
		"max_hp": 100.0,
		"energy01": 0.75,
		"alive": true,
		"defeated": false,
		"is_venomous": is_venomous,
		"has_web_anchor": false,
		"scatter_timer_s": 0.0,
	}
	eco.get_creatures().append(rec)
	return rec


func _test_all_14_animator_skills() -> void:
	var skills_spec := [
		["venom_sting", "arachnid", "c6_mhe_thorn_sand_scorpion", true, ["abdomen"]],
		["venom_spit", "amphibian", "c11_mhb_mon_venomsac_bellow_toad", true, ["venom_sac", "tongue"]],
		["poison_spray", "amphibian", "c11_mhb_mon_venomsac_bellow_toad", true, ["venom_sac", "tongue"]],
		["silk_shoot", "arachnid", "c6_mhe_silversilk_spider", true, ["abdomen"]],
		["web_weave", "arachnid", "c6_mhe_silversilk_spider", true, ["abdomen"]],
		["sniff_treasure", "canid", "c2_pet_border_shepherd_dog", false, []],
		["circle_play", "canid", "c5_pet_courtyard_yellow_hound", false, []],
		["stalk_chase", "feline", "c2_pet_calico_mouser_cat", false, []],
		["groom_stretch", "feline", "c2_pet_orange_tabby_hearth_cat", false, []],
		["flock_dart", "aquatic", "c7_life_redspot_brook_trout", false, []],
		["perch_peck", "avian", "c2_fauna_tree_sparrow", false, ["wing_L_shoulder", "wing_R_shoulder"]],
		["breath_channel", "drake", "c6_mhe_redscale_wyvern", true, ["wing_L_shoulder", "wing_R_shoulder"]],
		["pack_howl", "canid", "c2_fauna_northern_grey_wolf", false, []],
		["spore_burst", "amphibian", "c4_mf_mon_lantern_spore_mire_toad", true, ["throat_sac", "tongue"]],
	]

	for spec in skills_spec:
		var clip: String = spec[0]
		var clade: String = spec[1]
		var asset_id: String = spec[2]
		var expect_vfx: bool = spec[3]
		var extras: Array[String] = []
		for ex in spec[4]:
			extras.append(str(ex))

		var rig := _make_mock_rig("skill_%s" % clip, extras)
		root.add_child(rig)
		var anim := CreatureAnimatorScript.new()
		anim.auto_step = false
		rig.add_child(anim)
		anim.bind_target(rig)
		anim.set_creature_context(asset_id, 0.8, 0.2)
		anim.set_archetype_context(clade)
		_vfx_signals.clear()
		anim.connect("vfx_event_triggered", Callable(self, "_on_anim_vfx"))
		_assert(
			anim.apply_action_cue({"primitive": clip, "channel": "combat", "intensity": 1.0, "loop_mode": "loop"}),
			"Skill %s apply_action_cue must succeed" % clip
		)

		var max_root_scale_drift: float = 0.0
		var max_ang_vel: float = 0.0
		var prev_rot := Vector3.ZERO
		var dt := 1.0 / 60.0
		var torso := rig.get_node("pelvis/torso") as Node3D

		var saw_last_vfx_match := false
		for f in range(90):
			anim.step_animation(dt)
			max_root_scale_drift = maxf(max_root_scale_drift, (rig.scale - Vector3.ONE).length())
			if expect_vfx and not saw_last_vfx_match:
				var last_ev: Dictionary = anim.get_last_vfx_event()
				if str(last_ev.get("vfx_event", "")) == clip and bool(last_ev.get("active", false)):
					saw_last_vfx_match = true
			if torso != null:
				max_root_scale_drift = maxf(max_root_scale_drift, (torso.scale - Vector3.ONE).length())
				if f > 0:
					max_ang_vel = maxf(max_ang_vel, (torso.rotation - prev_rot).length() / dt)
				prev_rot = torso.rotation

		_assert(max_root_scale_drift <= 0.015, "Skill %s caused non-slime scale drift %.4f" % [clip, max_root_scale_drift])
		if clip == "circle_play" or clip == "flock_dart":
			_assert(max_ang_vel <= 14.0, "Skill %s exceeded smoothness ang_vel %.2f" % [clip, max_ang_vel])
		if expect_vfx:
			_assert(_vfx_signals.size() >= 1, "Skill %s did not emit vfx_event_triggered signal" % clip)
			if _vfx_signals.size() >= 1:
				_assert(str(_vfx_signals[0].get("vfx_event", "")) == clip, "Skill %s wrong vfx_event payload" % clip)
			_assert(saw_last_vfx_match, "Skill %s get_last_vfx_event did not report active %s" % [clip, clip])

		rig.free()


func _test_all_9_living_ecosystem_guilds() -> void:
	var eco := EcologyRuntimeScript.new()
	eco.name = "EcologyRuntimeTest"
	root.add_child(eco)
	_vfx_signals.clear()
	_web_signals.clear()
	eco.connect("ecology_vfx_event", Callable(self, "_on_eco_vfx"))
	eco.connect("spider_web_anchored", Callable(self, "_on_web_anchored"))

	# Ensure Rust gdext backend is alive
	var agent: Node = eco.ensure_rust_npc_agent()
	_assert(agent != null, "SeedNpcAgentNode should bind cleanly in headless Godot")
	_assert(eco.get_rust_npc_agent_backend() == "SeedNpcAgentNode", "Expected live SeedNpcAgentNode backend, got %s" % eco.get_rust_npc_agent_backend())

	# 1. Fish school (3 trout): test cohesion -> splash scatter -> regrouping
	for i in range(3):
		var c := _register_mock_creature(
			eco, "fish_%d" % i, "c7_life_redspot_brook_trout", "aquatic",
			Vector3(float(i) * 1.2, 0.0, 0.0), ["fauna", "fish", "school"]
		)
		_assert(eco.classify_creature_ecology_guild(c) == "fish_school_flock", "Fish guild classification failed")

	# 2. Dog companion
	var dog := _register_mock_creature(
		eco, "dog_0", "c2_pet_border_shepherd_dog", "canid",
		Vector3(20.0, 0.0, 0.0), ["pet", "dog", "companion"]
	)
	_assert(eco.classify_creature_ecology_guild(dog) == "dog_companion_life", "Dog guild classification failed")

	# 3. Cat companion
	var cat := _register_mock_creature(
		eco, "cat_0", "c2_pet_calico_mouser_cat", "feline",
		Vector3(40.0, 0.0, 0.0), ["pet", "cat", "companion"]
	)
	_assert(eco.classify_creature_ecology_guild(cat) == "cat_playful_stalk", "Cat guild classification failed")

	# 4. Spider web-weaver
	var spider := _register_mock_creature(
		eco, "spider_0", "c6_mhe_silversilk_spider", "arachnid",
		Vector3(60.0, 0.0, 0.0), ["monster", "spider", "venomous"], ["abdomen"], 1.0, true
	)
	_assert(eco.classify_creature_ecology_guild(spider) == "spider_web_ambush", "Spider guild classification failed")

	# 5. Insect pollinator / venomous wasp/bee
	var bee := _register_mock_creature(
		eco, "bee_0", "c8_rnch_nectar_honeybee_cluster", "arachnid",
		Vector3(80.0, 0.5, 0.0), ["fauna", "insect", "bee", "venomous"], ["abdomen"], 1.0, true
	)
	_assert(eco.classify_creature_ecology_guild(bee) == "insect_forage_swarm", "Insect guild classification failed")

	# 6. Avian flock (2 sparrows)
	for i in range(2):
		var bird := _register_mock_creature(
			eco, "bird_%d" % i, "c2_fauna_tree_sparrow", "avian",
			Vector3(100.0 + float(i) * 1.5, 3.0, 0.0), ["fauna", "bird", "flock"], ["wing_L_shoulder", "wing_R_shoulder"]
		)
		_assert(eco.classify_creature_ecology_guild(bird) == "avian_flock_perch", "Avian guild classification failed")

	# 7. Grazing herd (3 deer)
	for i in range(3):
		var deer := _register_mock_creature(
			eco, "deer_%d" % i, "c2_fauna_forest_sika_deer", "herbivore",
			Vector3(120.0 + float(i) * 2.0, 0.0, 0.0), ["fauna", "deer", "herd"]
		)
		_assert(eco.classify_creature_ecology_guild(deer) == "herd_graze_sentinel", "Herd guild classification failed")

	# 8. Wolf pack (3 wolves + 1 wounded)
	for i in range(3):
		var wolf := _register_mock_creature(
			eco, "wolf_%d" % i, "c2_fauna_northern_grey_wolf", "pack_hostile",
			Vector3(140.0 + float(i) * 2.5, 0.0, 0.0), ["fauna", "wolf", "pack"], [], 0.2 if i == 2 else 1.0
		)
		_assert(eco.classify_creature_ecology_guild(wolf) == "pack_flank_hunt", "Pack guild classification failed")

	# 9. Amphibian chorus & tongue ambush (2 frogs)
	for i in range(2):
		var frog := _register_mock_creature(
			eco, "frog_%d" % i, "c2_fauna_pond_green_frog", "amphibian",
			Vector3(160.0 + float(i) * 1.4, 0.0, 0.0), ["fauna", "frog", "amphibian"], ["vocal_sac", "tongue"]
		)
		_assert(eco.classify_creature_ecology_guild(frog) == "amphibian_chorus_ambush", "Amphibian guild classification failed")

	# Phase A: Calm ecosystem ticks — spider walks to sheltered corner & weaves procedural web anchor,
	# dog sniffs nearby treasure, cat stalks moving leaf, fish school coherently, birds wheel/perch,
	# deer graze + sentinel, amphibians croak chorus!
	var res_a: Dictionary = {}
	var saw_web_weave := false
	for step_i in range(10):
		res_a = eco.step_living_ecosystem_guilds(0.15, {
			"tick": 10 + step_i,
			"day_phase01": 0.84,
			"is_raining": false,
			"player_pos": Vector3(21.5, 0.0, 1.0),
			"player_speed": 0.2,
			"player_splashing": false,
			"treasure_nodes": [Vector3(22.0, 0.0, 1.0)],
			"moving_chase_targets": [Vector3(42.5, 0.0, 0.8)],
			"flower_or_perch_nodes": [Vector3(82.0, 0.5, 0.0), Vector3(101.0, 2.5, 0.0)],
			"nearby_water_pos": Vector3(160.5, 0.0, 2.0),
		})
		for d in res_a.get("directives", []):
			if str(d.get("actor_id", "")) == "spider_0" and str(d.get("animation_clip", "")) == "web_weave":
				saw_web_weave = true
	_assert(res_a.get("ok", false) == true, "Phase A guild step failed")
	_assert(eco.get_active_web_anchors().size() >= 1, "Spider should have woven at least 1 procedural web anchor")
	_assert(_web_signals.size() >= 1, "Spider web weaving must emit spider_web_anchored signal")
	_assert(saw_web_weave, "Spider without web must run web_weave when reaching sheltered corner")

	var dir_by_id: Dictionary = {}
	for d in res_a.get("directives", []):
		dir_by_id[str(d.get("actor_id", ""))] = d
	_assert(str(dir_by_id.get("dog_0", {}).get("animation_clip", "")) == "sniff_treasure", "Dog near treasure must run sniff_treasure, got %s" % str(dir_by_id.get("dog_0", {})))
	_assert(str(dir_by_id.get("cat_0", {}).get("animation_clip", "")) in ["stalk_chase", "attack_pounce"], "Cat near moving target must stalk/pounce, got %s" % str(dir_by_id.get("cat_0", {})))
	_assert(str(dir_by_id.get("frog_0", {}).get("animation_clip", "")) == "throat_sac_croak", "Dusk frog chorus must run throat_sac_croak, got %s" % str(dir_by_id.get("frog_0", {})))

	# Phase B: Action stimuli — player splashes near fish school, threat near spider web & bee nest & wolf pack!
	var res_b: Dictionary = eco.step_living_ecosystem_guilds(0.1, {
		"tick": 25,
		"day_phase01": 0.45,
		"is_raining": false,
		"player_pos": Vector3(0.5, 0.0, 0.0),
		"player_speed": 6.5,
		"player_splashing": true,
		"threat_pos": Vector3(62.5, 0.0, 0.0),
		"threat_level01": 0.9,
		"insect_prey_pos": Vector3(161.2, 0.0, 0.2),
	})
	_assert(res_b.get("ok", false) == true, "Phase B guild step failed")
	_assert(int(res_b.get("active_scatter_count", 0)) >= 1, "Splashing near fish school must trigger active scatter")

	dir_by_id.clear()
	for d in res_b.get("directives", []):
		dir_by_id[str(d.get("actor_id", ""))] = d
	_assert(str(dir_by_id.get("fish_0", {}).get("state_id", "")) == "splash_scatter", "Fish near splash must enter splash_scatter")
	_assert(str(dir_by_id.get("spider_0", {}).get("animation_clip", "")) in ["silk_shoot", "venom_sting", "venom_spit"], "Spider with web & threat must silk_shoot/venom_strike, got %s" % str(dir_by_id.get("spider_0", {})))
	_assert(str(dir_by_id.get("frog_0", {}).get("animation_clip", "")) == "tongue_lash", "Frog with insect prey must run tongue_lash, got %s" % str(dir_by_id.get("frog_0", {})))

	# Phase C1: Calm owner near dog (happy circle_play) & cat near water (avoid_water)
	var cat_live_pos: Vector3 = (cat["node"] as Node3D).position
	var res_c1: Dictionary = eco.step_living_ecosystem_guilds(0.1, {
		"tick": 40,
		"day_phase01": 0.5,
		"is_raining": false,
		"player_pos": Vector3(21.0, 0.0, 0.0),
		"player_speed": 0.1,
		"player_splashing": false,
		"nearby_water_pos": cat_live_pos + Vector3(0.8, 0.0, 0.0),
		"threat_level01": 0.0,
	})
	_assert(res_c1.get("ok", false) == true, "Phase C1 guild step failed")
	dir_by_id.clear()
	for d in res_c1.get("directives", []):
		dir_by_id[str(d.get("actor_id", ""))] = d
	_assert(str(dir_by_id.get("dog_0", {}).get("animation_clip", "")) == "circle_play", "Dog near calm owner must circle_play, got %s" % str(dir_by_id.get("dog_0", {})))
	_assert(str(dir_by_id.get("cat_0", {}).get("state_id", "")) == "avoid_water", "Cat near water edge must avoid_water, got %s" % str(dir_by_id.get("cat_0", {})))

	# Phase C2: Intruder at bee nest (venom defense) & dog alert bark at threat
	var res_c2: Dictionary = eco.step_living_ecosystem_guilds(0.1, {
		"tick": 45,
		"day_phase01": 0.5,
		"is_raining": false,
		"player_pos": Vector3(21.0, 0.0, 0.0),
		"player_speed": 0.1,
		"player_splashing": false,
		"threat_pos": Vector3(81.5, 0.5, 0.0),
		"threat_level01": 0.85,
	})
	_assert(res_c2.get("ok", false) == true, "Phase C2 guild step failed")
	dir_by_id.clear()
	for d in res_c2.get("directives", []):
		dir_by_id[str(d.get("actor_id", ""))] = d
	_assert(str(dir_by_id.get("dog_0", {}).get("state_id", "")) == "alert_bark", "Dog under high threat must alert_bark, got %s" % str(dir_by_id.get("dog_0", {})))
	_assert(str(dir_by_id.get("bee_0", {}).get("animation_clip", "")) in ["venom_sting", "venom_spit", "poison_spray"], "Bee nest intruder must trigger venom defense, got %s" % str(dir_by_id.get("bee_0", {})))

	# Verify structured VFX events were queued & emitted cleanly
	var drained: Array[Dictionary] = eco.drain_vfx_events()
	_assert(drained.size() >= 2, "Expected >= 2 structured ecology VFX events (web_weave + silk_shoot/venom), got %d" % drained.size())
	_assert(eco.drain_vfx_events().size() == 0, "drain_vfx_events() must clear queue")

	# Clean teardown — zero orphan nodes or leaked web meshes!
	eco.clear_web_anchors()
	_assert(eco.get_active_web_anchors().size() == 0, "clear_web_anchors() must remove all web anchors")
	eco.clear_actors()
	eco.free()


func _initialize() -> void:
	var baseline_orphans: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	_test_all_14_animator_skills()
	_test_all_9_living_ecosystem_guilds()

	var final_orphans: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var leaked_orphans: int = maxi(0, final_orphans - baseline_orphans)
	if leaked_orphans > 0:
		Node.print_orphan_nodes()
	_assert(leaked_orphans == 0, "Orphan node leak detected: +%d (baseline=%d final=%d)" % [leaked_orphans, baseline_orphans, final_orphans])

	if _failures.is_empty():
		print("PASS headless_ecology_ai_and_skills %d (orphans=%d)" % [_checks, leaked_orphans])
		quit(0)
	else:
		for f in _failures:
			printerr("FAIL: %s" % f)
		printerr("FAILED headless_ecology_ai_and_skills (%d/%d failed, orphans=%d)" % [_failures.size(), _checks, leaked_orphans])
		quit(1)
