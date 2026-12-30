extends SceneTree

## Headless verification gate for ORCH-ALPHA-4:
## 1) Anti-Jitter Flee & Smooth Steering:
##    - Mass/size-scaled bounded angular turn-rate (rabbit 5.5, deer 3.0, bear/ox 1.6 rad/s)
##    - Zero spastic 180-deg flee yaw reversals across 60 flee frames (even with sudden threat reversals & leash edges)
##    - Smooth velocity acceleration/deceleration ramps (zero instantaneous velocity snaps)
##    - Smooth gait stride-frequency coupling in CreatureAnimator (proportional to ground speed, 0 Hz at rest)
##    - Zero 60 Hz animation phase reset when SeedCombatEcologyLoop pushes state overrides
## 2) ALL 9/9 Living Ecosystem Guilds Across Clear Noon, Rainstorm, and Night:
##    - Open-world default ecology roster covers all 9/9 ecological guilds
##    - Herd grazing: cohesion + peer spacing + leader drift + grazing head-dip + water-edge drinking + coordinated herd flee propagation
##    - Flocking/Schooling/Swarming: fish school, avian flock, insect swarm Boids + scatter -> regroup cycles + raptor swoop hunt
##    - Predator-Prey Food Web: territorial patrol -> crouching stalk -> pack-flank chase -> bear upright rear-and-swipe telegraph -> kill -> feed_at_kill recovery
##    - Spiders: procedural web anchor weaving + ambush silk-lunge + web_snared status trigger + 0.35x slow
##    - Frogs/Toads: vocal-sac inflation + open-jaw tongue-extension strike with strictly ZERO root/torso squash-stretch distortion
##    - Companions/Domestic: dog follow/circle/sniff/dig treasure marker; cat crouch-stalk/pounce live critter & idle groom
##    - Weather & Nocturnal Ecology: rain canopy/eaves sheltering for diurnal grazers/pets/birds; night bed-down for diurnal species + widened nocturnal patrol boost for wolves/undead/bats
## 3) RTX 4060 CPU Budget & Hygiene Discipline:
##    - 60 Hz (<= 35m) / 15 Hz (35-90m) / 2 Hz (> 90m) distance-tiered cadence with enable_guild_ai = true
##    - Step visuals + ecology tick average strictly under 2.0 ms
##    - Static cache cleanup intact and orphan_delta == 0

const CreatureAnimatorScript = preload("res://scripts/creature_animator.gd")
const EcologyRuntimeScript = preload("res://scripts/seed_npc_ecology_runtime.gd")
const CombatEcologyLoopScript = preload("res://scripts/seed_combat_ecology_loop.gd")

var _checks: int = 0
var _failures: Array[String] = []
var _web_snare_signals: Array[Dictionary] = []
var _web_anchor_signals: Array[Dictionary] = []


func _assert(cond: bool, msg: String) -> void:
	_checks += 1
	if not cond:
		_failures.append(msg)
		push_error("ALPHA4 ASSERT FAILED: %s" % msg)


func _on_web_snare(info: Dictionary) -> void:
	_web_snare_signals.append(info.duplicate(true))


func _on_web_anchor(info: Dictionary) -> void:
	_web_anchor_signals.append(info.duplicate(true))


func _make_mock_rig(rig_name: String, extra_bones: Array[String] = []) -> Node3D:
	var root_n := Node3D.new()
	root_n.name = rig_name
	var pelvis := Node3D.new()
	pelvis.name = "pelvis"
	root_n.add_child(pelvis)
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
	for leg: String in ["leg_FL_upper", "leg_FR_upper", "leg_BL_upper", "leg_BR_upper"]:
		var u := Node3D.new()
		u.name = leg
		(torso if leg.begins_with("leg_F") else pelvis).add_child(u)
		var l := Node3D.new()
		l.name = leg.replace("_upper", "_lower")
		u.add_child(l)
	for extra: String in extra_bones:
		var b := Node3D.new()
		b.name = extra
		if extra == "vocal_sac" or extra == "throat_sac":
			jaw.add_child(b)
		elif extra == "tongue":
			head.add_child(b)
		elif extra.begins_with("wing_"):
			torso.add_child(b)
		else:
			pelvis.add_child(b)
	return root_n


func _register_actor(
	eco: Node,
	cid: String,
	species_id: String,
	family_id: String,
	clade: String,
	pos: Vector3,
	opts: Dictionary = {}
) -> Dictionary:
	var extra_bones: Array[String] = []
	var eb_raw: Variant = opts.get("extra_bones", [])
	if eb_raw is Array:
		for e: Variant in (eb_raw as Array):
			extra_bones.append(str(e))
	var rig := _make_mock_rig(cid, extra_bones)
	rig.position = pos
	eco.add_child(rig)
	var anim := CreatureAnimatorScript.new()
	anim.name = "CreatureAnimator"
	anim.auto_step = false
	rig.add_child(anim)
	anim.bind_target(rig)
	anim.set_creature_context(family_id, 0.85, 0.2)
	anim.set_archetype_context(str(opts.get("archetype", clade)))

	var max_hp: float = float(opts.get("max_hp", 80.0))
	var hp_val: float = float(opts.get("hp", max_hp))
	var rec: Dictionary = {
		"id": cid,
		"species_id": species_id,
		"family_id": family_id,
		"entry_id": str(opts.get("entry_id", species_id)),
		"asset_id": str(opts.get("asset_id", species_id)),
		"name": cid,
		"clade": clade,
		"archetype": str(opts.get("archetype", "quadruped")),
		"disposition": str(opts.get("disposition", "passive")),
		"tags": opts.get("tags", []),
		"pack_group": str(opts.get("pack_group", "")),
		"node": rig,
		"animator": anim,
		"home": pos,
		"home_pos": pos,
		"position": pos,
		"world_pos": pos,
		"facing_yaw": float(opts.get("facing_yaw", 0.0)),
		"move_speed": float(opts.get("move_speed", 3.2)),
		"roam_radius": float(opts.get("roam_radius", 14.0)),
		"aggro_radius": float(opts.get("aggro_radius", 12.0)),
		"attack_range": float(opts.get("attack_range", 2.5)),
		"atk": float(opts.get("atk", 28.0)),
		"visual_scale": float(opts.get("visual_scale", 1.0)),
		"hp": hp_val,
		"max_hp": max_hp,
		"energy01": float(opts.get("energy01", 0.82)),
		"alive": true,
		"defeated": false,
		"nocturnal": bool(opts.get("nocturnal", false)),
		"is_venomous": bool(opts.get("is_venomous", false)),
		"has_web_anchor": bool(opts.get("has_web_anchor", false)),
		"scatter_timer_s": 0.0,
		"seed": abs(cid.hash()) % 97 + 1,
		"active_primitive": "idle",
		"eco_primitives": ["idle", "walk"],
		"ai_timer": 0.5,
		"wander_target": pos,
		"_anim_accum": 0.0,
		"_anim_stepped_once": false,
	}
	rec["ecology_guild"] = eco.classify_creature_ecology_guild(rec)
	eco.get_creatures().append(rec)
	return rec


func _test_1_anti_jitter_flee_and_stride_coupling() -> void:
	# 1A. Verify mass/size-scaled angular turn bounds
	var r_turn: float = EcologyRuntimeScript.resolve_max_turn_rate_rad_s({"species_id": "rabbit", "visual_scale": 1.0})
	var d_turn: float = EcologyRuntimeScript.resolve_max_turn_rate_rad_s({"species_id": "deer", "visual_scale": 1.0})
	var b_turn: float = EcologyRuntimeScript.resolve_max_turn_rate_rad_s({"species_id": "bear", "visual_scale": 1.0})
	var ox_turn: float = EcologyRuntimeScript.resolve_max_turn_rate_rad_s({"species_id": "ox", "visual_scale": 1.0})
	_assert(absf(r_turn - 5.5) <= 0.15, "Rabbit max turn rate should be ~5.5 rad/s (got %.2f)" % r_turn)
	_assert(absf(d_turn - 3.0) <= 0.15, "Deer max turn rate should be ~3.0 rad/s (got %.2f)" % d_turn)
	_assert(absf(b_turn - 1.6) <= 0.15, "Bear max turn rate should be ~1.6 rad/s (got %.2f)" % b_turn)
	_assert(absf(ox_turn - 1.6) <= 0.15, "Ox max turn rate should be ~1.6 rad/s (got %.2f)" % ox_turn)
	_assert(r_turn > d_turn and d_turn > b_turn, "Turn rate must decrease monotonically with body mass")

	# 1B. Verify 60 flee frames across rabbit, deer, and bear with adversarial sudden threat reversals & leash boundary
	var eco := EcologyRuntimeScript.new()
	eco.name = "Alpha4AntiJitterEco"
	root.add_child(eco)

	var flee_specs := [
		{"id": "flee_rabbit", "species": "rabbit", "family": "rabbit", "clade": "herbivore", "max_turn": r_turn, "pos": Vector3(0.0, 0.0, 0.0), "roam": 10.0, "speed": 4.2},
		{"id": "flee_deer", "species": "deer", "family": "deer", "clade": "herbivore", "max_turn": d_turn, "pos": Vector3(30.0, 0.0, 0.0), "roam": 10.0, "speed": 4.0},
		{"id": "flee_bear", "species": "mossback_bear", "family": "bear", "clade": "herbivore", "max_turn": b_turn, "pos": Vector3(60.0, 0.0, 0.0), "roam": 10.0, "speed": 3.4},
	]
	var actors: Array[Dictionary] = []
	for fs: Dictionary in flee_specs:
		var rec: Dictionary = _register_actor(
			eco,
			str(fs["id"]),
			str(fs["species"]),
			str(fs["family"]),
			str(fs["clade"]),
			fs["pos"] as Vector3,
			{
				"roam_radius": float(fs["roam"]),
				"move_speed": float(fs["speed"]),
				"facing_yaw": 0.0,
				"tags": ["fauna", str(fs["species"]), "herd"],
			}
		)
		# Place near 82% of leash edge so lateral boundary deflection arcs engage during flee!
		var start_near_edge: Vector3 = (fs["pos"] as Vector3) + Vector3(0.0, 0.0, 19.8)
		rec["world_pos"] = start_near_edge
		(rec["node"] as Node3D).position = start_near_edge
		rec["home_pos"] = fs["pos"] as Vector3
		actors.append(rec)

	var dt: float = 1.0 / 60.0
	var max_yaw_delta: Dictionary = {}
	var sign_reversals: Dictionary = {}
	var prev_yaw_map: Dictionary = {}
	var prev_sign_map: Dictionary = {}
	var frame1_speed: Dictionary = {}
	var peak_speed: Dictionary = {}

	for rec: Dictionary in actors:
		var aid: String = str(rec["id"])
		max_yaw_delta[aid] = 0.0
		sign_reversals[aid] = 0
		prev_yaw_map[aid] = float(rec["facing_yaw"])
		prev_sign_map[aid] = 0
		frame1_speed[aid] = 0.0
		peak_speed[aid] = 0.0

	for f: int in range(60):
		for idx: int in range(actors.size()):
			var rec: Dictionary = actors[idx]
			var aid: String = str(rec["id"])
			var c_node: Node3D = rec["node"] as Node3D
			var cur_p: Vector3 = rec["world_pos"] as Vector3
			var home_p: Vector3 = rec["home_pos"] as Vector3
			# Adversarial threat: first behind (-Z), then jumps directly ahead (+Z) at frame 20, then flips at frame 40!
			var threat_p: Vector3
			if f < 20:
				threat_p = cur_p + Vector3(0.0, 0.0, -3.0)
			elif f < 40:
				threat_p = cur_p + Vector3(0.4, 0.0, 3.0)
			else:
				threat_p = cur_p + Vector3(-0.5, 0.0, -2.5)
			var flee_vel: Vector3 = eco._compute_hysteresis_flee_velocity(
				rec, cur_p, threat_p, home_p, float(rec["roam_radius"]), float(rec["move_speed"]) * 1.35, dt
			)
			eco._apply_smooth_kinematics_step(rec, c_node, flee_vel, cur_p + flee_vel, dt, true, true)
			var anim: CreatureAnimator = rec["animator"] as CreatureAnimator
			if f == 0:
				anim.transition_to_cue({"primitive": "stotting_flee", "channel": "locomotion", "intensity": 0.9, "loop_mode": "loop"}, 0.0)
			anim.step_animation(dt)

			var new_yaw: float = float(rec["facing_yaw"])
			var dyaw: float = angle_difference(float(prev_yaw_map[aid]), new_yaw)
			var abs_dyaw: float = absf(dyaw)
			max_yaw_delta[aid] = maxf(float(max_yaw_delta[aid]), abs_dyaw)
			var cur_sign: int = 1 if dyaw > 0.015 else (-1 if dyaw < -0.015 else 0)
			var prev_sign: int = int(prev_sign_map[aid])
			if cur_sign != 0 and prev_sign != 0 and cur_sign != prev_sign:
				sign_reversals[aid] = int(sign_reversals[aid]) + 1
			if cur_sign != 0:
				prev_sign_map[aid] = cur_sign
			prev_yaw_map[aid] = new_yaw

			var spd_now: float = float(rec.get("actual_ground_speed_mps", 0.0))
			if f == 0:
				frame1_speed[aid] = spd_now
			peak_speed[aid] = maxf(float(peak_speed[aid]), spd_now)

	for idx: int in range(flee_specs.size()):
		var fs: Dictionary = flee_specs[idx]
		var aid: String = str(fs["id"])
		var turn_cap: float = float(fs["max_turn"])
		var limit_per_tick: float = turn_cap * dt + 0.008
		_assert(
			float(max_yaw_delta[aid]) <= limit_per_tick,
			"%s exceeded bounded flee yaw delta per tick: %.4f > %.4f rad" % [aid, float(max_yaw_delta[aid]), limit_per_tick]
		)
		_assert(
			int(sign_reversals[aid]) <= 1,
			"%s exhibited spastic flee yaw reversals across 60 frames (count=%d)" % [aid, int(sign_reversals[aid])]
		)
		var target_spd: float = float(fs["speed"]) * 1.35
		_assert(
			float(frame1_speed[aid]) < target_spd * 0.70,
			"%s jumped instantaneously to full flee speed on frame 1 (%.2f vs target %.2f)" % [aid, float(frame1_speed[aid]), target_spd]
		)
		_assert(
			float(peak_speed[aid]) >= target_spd * 0.85,
			"%s failed to smoothly ramp up to flee speed (peak %.2f vs target %.2f)" % [aid, float(peak_speed[aid]), target_spd]
		)

	# 1C. Smooth deceleration ramp when threat clears
	var deer_rec: Dictionary = actors[1]
	var deer_node: Node3D = deer_rec["node"] as Node3D
	var speed_before_stop: float = float(deer_rec.get("actual_ground_speed_mps", 0.0))
	eco._apply_smooth_kinematics_step(deer_rec, deer_node, Vector3.ZERO, null, dt, false, true)
	var speed_tick1_stop: float = float(deer_rec.get("actual_ground_speed_mps", 0.0))
	_assert(
		speed_tick1_stop < speed_before_stop and speed_tick1_stop > speed_before_stop * 0.35,
		"Deer deceleration must ramp smoothly (before=%.2f tick1=%.2f)" % [speed_before_stop, speed_tick1_stop]
	)
	for _s: int in range(35):
		eco._apply_smooth_kinematics_step(deer_rec, deer_node, Vector3.ZERO, null, dt, false, true)
	_assert(
		float(deer_rec.get("actual_ground_speed_mps", 99.0)) <= 0.05,
		"Deer should come cleanly to a stop after smooth decel ramp"
	)

	# 1D. CreatureAnimator smooth gait stride-frequency coupling (zero treadmill spin!)
	var deer_anim: CreatureAnimator = deer_rec["animator"] as CreatureAnimator
	deer_anim.transition_to_cue({"primitive": "stotting_flee", "channel": "locomotion", "intensity": 0.9, "loop_mode": "loop"}, 0.0)
	deer_anim.set_locomotion_kinematics(0.0, 4.0, 0.0)
	deer_anim.step_animation(dt)
	var hz_zero: float = deer_anim.get_effective_stride_frequency_hz()
	_assert(hz_zero <= 0.001, "Stride frequency must drop to 0 Hz at rest to prevent treadmill spinning (got %.3f)" % hz_zero)

	deer_anim.set_locomotion_kinematics(1.2, 4.0, 0.0)
	for _st1: int in range(12):
		deer_anim.step_animation(dt)
	var hz_slow: float = deer_anim.get_effective_stride_frequency_hz()

	deer_anim.set_locomotion_kinematics(3.8, 4.0, 0.0)
	for _st2: int in range(12):
		deer_anim.step_animation(dt)
	var hz_med: float = deer_anim.get_effective_stride_frequency_hz()

	deer_anim.set_locomotion_kinematics(6.0, 4.0, 0.0)
	for _st3: int in range(12):
		deer_anim.step_animation(dt)
	var hz_fast: float = deer_anim.get_effective_stride_frequency_hz()

	_assert(hz_slow > 0.4 and hz_med > hz_slow and hz_fast >= hz_med, "Stride frequency must scale smoothly with ground speed (%.2f -> %.2f -> %.2f Hz)" % [hz_slow, hz_med, hz_fast])
	_assert(hz_fast <= 3.6, "Stride frequency must stay strictly bounded against hyper-fast leg spinning (got %.2f Hz)" % hz_fast)

	# 1E. Verify sustained 60 Hz flee/walk NEVER resets CreatureAnimator phase, while back-to-back hit_flinch event edges cleanly restart _action_elapsed!
	eco.apply_creature_state_override("flee_deer", {
		"emergent_state": "stotting_flee",
		"ground_speed_mps": 4.2,
		"nominal_speed_mps": 4.5,
		"yaw_rate_rad_s": 0.2,
		"override_ai_ttl_s": 0.25,
	})
	deer_anim.step_animation(dt)
	var phase_before_ov: float = float(deer_anim.get("_phase"))
	for _ov_i: int in range(12):
		eco.apply_creature_state_override("flee_deer", {
			"emergent_state": "stotting_flee",
			"ground_speed_mps": 4.2,
			"nominal_speed_mps": 4.5,
			"yaw_rate_rad_s": 0.2,
			"override_ai_ttl_s": 0.25,
		})
		deer_anim.step_animation(dt)
	var phase_after_ov: float = float(deer_anim.get("_phase"))
	_assert(
		phase_after_ov > phase_before_ov + 1.0,
		"Repeated same-state apply_creature_state_override must NOT reset CreatureAnimator phase (before=%.3f after=%.3f)" % [phase_before_ov, phase_after_ov]
	)

	# Also verify sustained 60 Hz walk never resets _phase
	eco.apply_creature_state_override("flee_deer", {
		"emergent_state": "walk",
		"ground_speed_mps": 2.2,
		"nominal_speed_mps": 3.5,
		"override_ai_ttl_s": 0.25,
	})
	deer_anim.step_animation(dt)
	var walk_phase_before: float = float(deer_anim.get("_phase"))
	var walk_elapsed_before: float = float(deer_anim.get("_action_elapsed"))
	for _wk_i: int in range(15):
		eco.apply_creature_state_override("flee_deer", {
			"emergent_state": "walk",
			"ground_speed_mps": 2.2,
			"nominal_speed_mps": 3.5,
			"override_ai_ttl_s": 0.25,
		})
		deer_anim.step_animation(dt)
	var walk_phase_after: float = float(deer_anim.get("_phase"))
	var walk_elapsed_after: float = float(deer_anim.get("_action_elapsed"))
	_assert(
		walk_phase_after > walk_phase_before + 0.35 and walk_elapsed_after > walk_elapsed_before + 0.20,
		"Sustained 60 Hz walk override must NOT reset CreatureAnimator phase (before=%.3f after=%.3f elapsed=%.3f->%.3f)" % [walk_phase_before, walk_phase_after, walk_elapsed_before, walk_elapsed_after]
	)

	# 1F. Verify SeedCombatEcologyLoop herbivore flee obeys bounded yaw AND back-to-back hit_flinch event edges cleanly restart _action_elapsed!
	var loop := CombatEcologyLoopScript.new()
	loop.name = "Alpha4CombatLoop"
	root.add_child(loop)
	loop.attach_to_world(root, eco, null, null, null)

	var deer_unit_for_hit: Dictionary = loop.get_unit_state("flee_deer")
	var deer_pos_hit: Vector3 = (deer_rec["node"] as Node3D).position
	loop._push_combat_state_to_ecology(deer_unit_for_hit, deer_pos_hit, Vector3.ZERO, "hit_flinch", true)
	for _hf_i: int in range(8):
		deer_anim.step_animation(dt)
	var elapsed_before_rehit: float = float(deer_anim.get("_action_elapsed"))
	_assert(elapsed_before_rehit >= 0.10, "First hit_flinch must advance _action_elapsed (got %.3f)" % elapsed_before_rehit)
	loop._push_combat_state_to_ecology(deer_unit_for_hit, deer_pos_hit, Vector3.ZERO, "hit_flinch", true)
	var elapsed_after_rehit: float = float(deer_anim.get("_action_elapsed"))
	_assert(
		elapsed_after_rehit < 0.005,
		"Back-to-back hit_flinch event edge must cleanly restart _action_elapsed (before=%.3f after=%.4f)" % [elapsed_before_rehit, elapsed_after_rehit]
	)

	# Sync node rotation & animator base rot cleanly before starting loop flee measurement
	(deer_rec["node"] as Node3D).rotation.y = float(deer_rec["facing_yaw"])
	deer_anim.set("_base_root_rot", Vector3(0.0, float(deer_rec["facing_yaw"]), 0.0))
	var prev_loop_yaw: float = float(deer_rec["facing_yaw"])
	var max_loop_dyaw: float = 0.0
	for lf: int in range(30):
		var p_pos: Vector3 = (deer_rec["node"] as Node3D).position + (Vector3(0.0, 0.0, -3.5) if lf < 15 else Vector3(0.3, 0.0, 3.5))
		loop.step_ecology_and_combat(dt, {"player_pos": p_pos, "player_sprinting": true, "hour": 12.0, "weather": "clear"})
		var ny: float = float(deer_rec.get("facing_yaw", (deer_rec["node"] as Node3D).rotation.y))
		max_loop_dyaw = maxf(max_loop_dyaw, absf(angle_difference(prev_loop_yaw, ny)))
		prev_loop_yaw = ny
	_assert(
		max_loop_dyaw <= d_turn * dt + 0.01,
		"SeedCombatEcologyLoop flee yaw delta exceeded deer bound (%.4f > %.4f rad)" % [max_loop_dyaw, d_turn * dt + 0.01]
	)
	loop.detach_and_cleanup()
	loop.free()

	eco.clear_web_anchors()
	eco.clear_actors()
	eco.free()


func _test_2_all_9_living_guilds_noon_rain_night() -> void:
	var eco := EcologyRuntimeScript.new()
	eco.name = "Alpha4LivingWorldEco"
	root.add_child(eco)
	_web_snare_signals.clear()
	_web_anchor_signals.clear()
	eco.connect("web_snare_triggered", Callable(self, "_on_web_snare"))
	eco.connect("spider_web_anchored", Callable(self, "_on_web_anchor"))

	# 2A. Verify default open-world _build_ecology_roster covers all 9/9 ecological guilds!
	var roster: Array = eco._build_ecology_roster({})
	var roster_guilds: Dictionary = {}
	for spec: Dictionary in roster:
		var g: String = eco.classify_creature_ecology_guild(spec)
		roster_guilds[g] = int(roster_guilds.get(g, 0)) + 1
	var all_9_guilds: Array[String] = [
		"herd_graze_sentinel",
		"avian_flock_perch",
		"fish_school_flock",
		"insect_forage_swarm",
		"pack_flank_hunt",
		"spider_web_ambush",
		"amphibian_chorus_ambush",
		"dog_companion_life",
		"cat_playful_stalk",
	]
	for req_g: String in all_9_guilds:
		_assert(int(roster_guilds.get(req_g, 0)) >= 1, "Default open-world ecology roster missing guild '%s'" % req_g)

	# 2B. Spawn multi-guild open-world cast in separated biome clearings
	# Clearing 1 (X=0): Grazing herd (3 deer + 1 horse) near watering hole at (4, 0, 1.5)
	var deer_herd: Array[Dictionary] = []
	for i: int in range(3):
		deer_herd.append(_register_actor(
			eco, "herd_deer_%d" % i, "deer", "deer", "herbivore",
			Vector3(float(i) * 1.4, 0.0, 0.0),
			{"pack_group": "meadow_herd", "tags": ["fauna", "deer", "herd"], "move_speed": 3.4}
		))
	var horse := _register_actor(
		eco, "herd_horse_0", "horse", "horse", "herbivore",
		Vector3(2.8, 0.0, 1.2),
		{"pack_group": "meadow_herd", "tags": ["fauna", "horse", "herd"], "move_speed": 4.0}
	)
	deer_herd.append(horse)

	# Clearing 2 (X=60): Fish school (3 trout)
	var fish_school: Array[Dictionary] = []
	for i: int in range(3):
		fish_school.append(_register_actor(
			eco, "school_trout_%d" % i, "trout", "trout", "aquatic",
			Vector3(60.0 + float(i) * 1.1, -0.8, 0.0),
			{"archetype": "aquatic", "tags": ["fauna", "fish", "trout", "school"], "move_speed": 3.0}
		))

	# Clearing 3 (X=110): Avian songbird flock (3 sparrows) + Raptor hawk & small rabbit at X=145
	var sparrows: Array[Dictionary] = []
	for i: int in range(3):
		sparrows.append(_register_actor(
			eco, "flock_sparrow_%d" % i, "sparrow", "sparrow", "avian",
			Vector3(110.0 + float(i) * 1.4, 3.5, 0.0),
			{"archetype": "avian_winged", "tags": ["fauna", "bird", "sparrow", "flock"], "extra_bones": ["wing_L_shoulder", "wing_R_shoulder"], "move_speed": 4.2}
		))
	var hawk := _register_actor(
		eco, "raptor_hawk_0", "hawk", "hawk", "avian",
		Vector3(145.0, 5.0, 0.0),
		{"archetype": "avian_winged", "disposition": "hostile", "tags": ["fauna", "hawk", "raptor", "bird"], "extra_bones": ["wing_L_shoulder", "wing_R_shoulder"], "move_speed": 5.0}
	)
	var critter_rabbit := _register_actor(
		eco, "field_rabbit_0", "rabbit", "rabbit", "herbivore",
		Vector3(151.0, 0.0, 0.0),
		{"pack_group": "raptor_meadow", "tags": ["fauna", "rabbit", "herd"], "move_speed": 3.6}
	)

	# Clearing 4 (X=190): Insect swarm (2 honeybees)
	var bees: Array[Dictionary] = []
	for i: int in range(2):
		bees.append(_register_actor(
			eco, "swarm_bee_%d" % i, "bee", "bee", "arachnid",
			Vector3(190.0 + float(i) * 0.9, 1.0, 0.0),
			{"archetype": "crustacean_arachnid", "tags": ["fauna", "insect", "bee", "pollinator"], "move_speed": 3.2}
		))

	# Clearing 5 (X=240): Predator-Prey Food Web (2 wolves + 1 deer prey) & Bear (X=295)
	var wolf_0 := _register_actor(
		eco, "pack_wolf_0", "wolf", "wolf", "pack_hostile",
		Vector3(240.0, 0.0, 0.0),
		{"disposition": "hostile", "nocturnal": true, "tags": ["fauna", "wolf", "pack"], "move_speed": 4.0, "hp": 52.0, "max_hp": 80.0, "atk": 32.0}
	)
	var wolf_1 := _register_actor(
		eco, "pack_wolf_1", "wolf", "wolf", "pack_hostile",
		Vector3(242.5, 0.0, 1.2),
		{"disposition": "hostile", "nocturnal": true, "tags": ["fauna", "wolf", "pack"], "move_speed": 4.0, "hp": 70.0, "max_hp": 80.0, "atk": 32.0}
	)
	var hunt_deer := _register_actor(
		eco, "prey_deer_0", "deer", "deer", "herbivore",
		Vector3(256.0, 0.0, 0.0),
		{"pack_group": "wolf_valley_prey", "tags": ["fauna", "deer", "herd"], "move_speed": 2.8, "hp": 25.0, "max_hp": 60.0}
	)
	var bear := _register_actor(
		eco, "forest_bear_0", "mossback_bear", "bear", "apex",
		Vector3(295.0, 0.0, 0.0),
		{"disposition": "hostile", "tags": ["monster", "bear", "apex"], "move_speed": 3.2, "atk": 36.0}
	)
	var bear_prey := _register_actor(
		eco, "bear_prey_elk", "elk", "deer", "herbivore",
		Vector3(297.2, 0.0, 0.0),
		{"pack_group": "bear_glade_prey", "tags": ["fauna", "elk", "herd"], "move_speed": 2.4, "hp": 90.0, "max_hp": 90.0}
	)

	# Clearing 6 (X=345): Spider web-weaver + prey victim
	var spider := _register_actor(
		eco, "hollow_spider_0", "silversilk_spider", "spider", "arachnid",
		Vector3(345.0, 0.0, 0.0),
		{"archetype": "crustacean_arachnid", "disposition": "hostile", "nocturnal": true, "is_venomous": true, "tags": ["monster", "spider", "venomous"], "extra_bones": ["abdomen"], "move_speed": 3.4}
	)
	var spider_victim := _register_actor(
		eco, "spider_prey_goat", "goat", "goat", "herbivore",
		Vector3(368.0, 0.0, 0.0),
		{"pack_group": "spider_hollow_prey", "tags": ["fauna", "goat", "herd"], "move_speed": 3.0}
	)

	# Clearing 7 (X=410): Frog + live insect prey
	var frog := _register_actor(
		eco, "pond_frog_0", "pond_green_frog", "frog", "amphibian",
		Vector3(410.0, 0.0, 0.0),
		{"archetype": "amphibian", "tags": ["fauna", "frog", "amphibian"], "extra_bones": ["vocal_sac", "tongue"], "move_speed": 2.4}
	)
	var frog_fly := _register_actor(
		eco, "pond_fly_0", "bee", "bee", "arachnid",
		Vector3(424.0, 0.4, 0.0),
		{"archetype": "crustacean_arachnid", "tags": ["fauna", "insect", "bee"], "move_speed": 2.2}
	)

	# Clearing 8 (X=470): Companions (Dog + Cat + Cat's live critter)
	var dog := _register_actor(
		eco, "camp_dog_0", "border_shepherd_dog", "dog", "canid",
		Vector3(470.0, 0.0, 0.0),
		{"tags": ["pet", "dog", "companion"], "move_speed": 3.8}
	)
	var cat := _register_actor(
		eco, "camp_cat_0", "calico_mouser_cat", "cat", "feline",
		Vector3(500.0, 0.0, 0.0),
		{"tags": ["pet", "cat", "companion"], "move_speed": 3.6}
	)
	var cat_mouse := _register_actor(
		eco, "yard_rabbit_0", "rabbit", "rabbit", "herbivore",
		Vector3(506.0, 0.0, 0.0),
		{"pack_group": "yard_critters", "tags": ["fauna", "rabbit", "herd"], "move_speed": 2.6}
	)

	# Clearing 9 (X=560): Nocturnal Specialist (Bat + Skeleton Undead)
	var bat := _register_actor(
		eco, "cavern_bat_0", "giantbat", "bat", "avian",
		Vector3(560.0, 4.0, 0.0),
		{"archetype": "avian_winged", "disposition": "hostile", "nocturnal": true, "tags": ["monster", "bat", "nocturnal"], "extra_bones": ["wing_L_shoulder", "wing_R_shoulder"], "move_speed": 4.5, "roam_radius": 14.0}
	)
	var skeleton := _register_actor(
		eco, "night_skeleton_0", "skeleton", "skeleton", "pack_hostile",
		Vector3(595.0, 0.0, 0.0),
		{"disposition": "hostile", "nocturnal": true, "tags": ["monster", "undead", "skeleton"], "move_speed": 3.0, "roam_radius": 14.0}
	)

	# Verify exact classification across all 9 guilds
	_assert(str(bear["ecology_guild"]) == "pack_flank_hunt", "Bear must classify into pack_flank_hunt (got %s)" % str(bear["ecology_guild"]))
	_assert(str(bat["ecology_guild"]) == "avian_flock_perch", "Bat must classify into avian_flock_perch (got %s)" % str(bat["ecology_guild"]))
	_assert(EcologyRuntimeScript.is_nocturnal_species(skeleton), "Skeleton must classify as nocturnal species")
	_assert(EcologyRuntimeScript.is_nocturnal_species(bat), "Bat must classify as nocturnal species")
	_assert(EcologyRuntimeScript.is_diurnal_shelter_species(deer_herd[0]), "Deer must classify as diurnal shelter species")

	# =========================================================================
	# PHASE 1: CLEAR NOON (hour = 12.0, weather = "clear")
	# =========================================================================
	var saw_herd_graze := false
	var saw_herd_drift := false
	var saw_herd_drink := false
	var saw_fish_school := false
	var saw_bird_flock := false
	var saw_raptor_swoop := false
	var saw_wolf_stalk := false
	var saw_wolf_flank_chase := false
	var saw_wolf_feed_at_kill := false
	var saw_bear_rear_telegraph := false
	var saw_bear_swipe := false
	var saw_spider_web_weave := false
	var saw_spider_silk_snare := false
	var saw_frog_croak := false
	var saw_frog_tongue_lash := false
	var saw_dog_follow := false
	var saw_dog_circle := false
	var saw_dog_sniff := false
	var saw_dog_dig := false
	var saw_cat_stalk := false
	var saw_cat_pounce := false
	var saw_cat_groom := false

	var frog_max_scale_drift: float = 0.0
	var frog_max_sac_scale: float = 1.0
	var frog_max_tongue_z: float = 1.0
	var frog_max_jaw_open: float = 0.0
	var frog_rig: Node3D = frog["node"] as Node3D
	var frog_torso: Node3D = frog_rig.get_node("pelvis/torso") as Node3D
	var frog_sac: Node3D = frog_rig.get_node("pelvis/torso/neck_0/head/jaw/vocal_sac") as Node3D
	var frog_jaw: Node3D = frog_rig.get_node("pelvis/torso/neck_0/head/jaw") as Node3D
	var frog_tongue: Node3D = frog_rig.get_node("pelvis/torso/neck_0/head/tongue") as Node3D

	# 1a. Calm Noon + Spider web weaving + Wolf stalk -> chase -> kill -> feed + Bear rear -> swipe + Cat stalk -> pounce + Dog sniff -> dig
	for t: int in range(44):
		var dt_s: float = 0.12
		# After spider weaves web (tick 10), move spider_victim into spider's silk-snare ambush zone (4.5m away)
		if t == 12:
			var sp_p: Vector3 = spider["world_pos"] as Vector3
			spider_victim["world_pos"] = sp_p + Vector3(4.5, 0.0, 0.0)
			(spider_victim["node"] as Node3D).position = spider_victim["world_pos"] as Vector3
		# Bring frog's live insect prey into tongue strike range on ticks 16..24 (and test dusk croak separately)
		if t == 16:
			var fr_p: Vector3 = frog["world_pos"] as Vector3
			frog_fly["world_pos"] = fr_p + Vector3(1.6, 0.3, 0.0)
			(frog_fly["node"] as Node3D).position = frog_fly["world_pos"] as Vector3
		elif t == 25:
			frog_fly["world_pos"] = Vector3(428.0, 0.4, 0.0)
			(frog_fly["node"] as Node3D).position = frog_fly["world_pos"] as Vector3
		# Keep wolf prey positioned through stalk (15m) -> chase (6m) -> strike (1.8m) -> kill -> feed_at_kill
		if t == 5 and bool(hunt_deer["alive"]):
			var wp0: Vector3 = wolf_0["world_pos"] as Vector3
			hunt_deer["world_pos"] = wp0 + Vector3(6.5, 0.0, 0.0)
			(hunt_deer["node"] as Node3D).position = hunt_deer["world_pos"] as Vector3
		elif t == 10 and bool(hunt_deer["alive"]):
			var wp0: Vector3 = wolf_0["world_pos"] as Vector3
			hunt_deer["world_pos"] = wp0 + Vector3(1.8, 0.0, 0.0)
			(hunt_deer["node"] as Node3D).position = hunt_deer["world_pos"] as Vector3
		# Keep bear_prey_elk in bear close strike range for rear telegraph -> swipe
		if t < 16 and bool(bear_prey["alive"]):
			var bp: Vector3 = bear["world_pos"] as Vector3
			bear_prey["world_pos"] = bp + Vector3(2.1, 0.0, 0.0)
			(bear_prey["node"] as Node3D).position = bear_prey["world_pos"] as Vector3
		# Move cat's critter closer for pounce on tick 8, then remove it at tick 18 so cat grooms
		if t == 8:
			var cp: Vector3 = cat["world_pos"] as Vector3
			cat_mouse["world_pos"] = cp + Vector3(1.8, 0.0, 0.0)
			(cat_mouse["node"] as Node3D).position = cat_mouse["world_pos"] as Vector3
		elif t == 18:
			cat_mouse["world_pos"] = Vector3(540.0, 0.0, 0.0)
			(cat_mouse["node"] as Node3D).position = cat_mouse["world_pos"] as Vector3

		var deer0_p: Vector3 = deer_herd[0]["world_pos"] as Vector3
		var stim_noon: Dictionary = {
			"tick": t,
			"hour": 12.0 if t < 26 else 20.0,
			"day_phase01": (12.0 / 24.0) if t < 26 else (20.0 / 24.0),
			"is_raining": false,
			"player_pos": Vector3(471.0, 0.0, 0.5) if t < 34 else Vector3(484.0, 0.0, 0.5),
			"player_speed": 0.15 if t < 34 else 3.8,
			"player_splashing": false,
			"treasure_nodes": [Vector3(470.8, 0.0, 0.3)] if t < 22 else [],
			"flower_or_perch_nodes": [Vector3(111.0, 2.8, 0.0), Vector3(191.0, 1.0, 0.0), Vector3(345.5, 0.0, 0.4)],
			"nearby_water_pos": (deer0_p + Vector3(1.5, 0.0, 0.5)) if t < 26 else Vector3(411.5, 0.0, 0.5),
			"force_herd_drink": (t >= 18 and t <= 24),
		}
		var rep: Dictionary = eco.step_living_ecosystem_guilds(dt_s, stim_noon)
		_assert(bool(rep.get("ok", false)), "Noon guild step failed at tick %d" % t)

		for d_v: Variant in (rep.get("directives", []) as Array):
			var d: Dictionary = d_v as Dictionary
			var aid: String = str(d.get("actor_id", ""))
			var st: String = str(d.get("state_id", ""))
			var cl: String = str(d.get("animation_clip", ""))
			if aid.begins_with("herd_"):
				if st == "herd_graze" or cl == "graze":
					saw_herd_graze = true
				if st == "herd_leader_drift":
					saw_herd_drift = true
				if st == "herd_drink" or cl == "drink":
					saw_herd_drink = true
			elif aid.begins_with("school_trout_"):
				if st == "boids_schooling" and float(d.get("cohesion_metric01", 0.0)) >= 0.4:
					saw_fish_school = true
			elif aid.begins_with("flock_sparrow_"):
				if st in ["sky_flock_wheel", "perch_peck", "swoop_to_perch"]:
					saw_bird_flock = true
			elif aid == "raptor_hawk_0":
				if st in ["raptor_swoop_hunt", "raptor_swoop_strike"]:
					saw_raptor_swoop = true
			elif aid == "pack_wolf_0" or aid == "pack_wolf_1":
				if st == "predator_stalk":
					saw_wolf_stalk = true
				if st == "pack_flank_chase":
					saw_wolf_flank_chase = true
				if st == "feed_at_kill" or cl == "corpse_feast":
					saw_wolf_feed_at_kill = true
			elif aid == "forest_bear_0":
				if st == "bear_rear_telegraph" or cl == "bear_rear_roar":
					saw_bear_rear_telegraph = true
				if st == "bear_swipe_strike" or cl == "bear_maul":
					saw_bear_swipe = true
			elif aid == "hollow_spider_0":
				if st == "weave_web" or cl == "web_weave":
					saw_spider_web_weave = true
				if st == "silk_snare" or cl == "silk_shoot":
					saw_spider_silk_snare = true
			elif aid == "pond_frog_0":
				if cl == "throat_sac_croak":
					saw_frog_croak = true
				if cl == "tongue_lash":
					saw_frog_tongue_lash = true
			elif aid == "camp_dog_0":
				if cl == "sniff_treasure":
					saw_dog_sniff = true
				if st == "treasure_dig" or cl == "dig":
					saw_dog_dig = true
				if cl == "circle_play":
					saw_dog_circle = true
				if st == "follow_owner":
					saw_dog_follow = true
			elif aid == "camp_cat_0":
				if st == "playful_stalk" or cl == "stalk_chase":
					saw_cat_stalk = true
				if st == "playful_pounce" or cl == "attack_pounce":
					saw_cat_pounce = true
				if cl == "groom_stretch" or st == "groom_stretch":
					saw_cat_groom = true

		# Inspect frog rig transforms on every step (ZERO squash-stretch torso distortion!)
		frog_max_scale_drift = maxf(frog_max_scale_drift, (frog_rig.scale - Vector3.ONE).length())
		frog_max_scale_drift = maxf(frog_max_scale_drift, (frog_torso.scale - Vector3.ONE).length())
		frog_max_sac_scale = maxf(frog_max_sac_scale, frog_sac.scale.x)
		frog_max_tongue_z = maxf(frog_max_tongue_z, frog_tongue.scale.z)
		frog_max_jaw_open = maxf(frog_max_jaw_open, absf(frog_jaw.rotation.x))

	_assert(saw_herd_graze, "Herd guild must exhibit periodic grazing head-dip (graze)")
	_assert(saw_herd_drift, "Herd guild must exhibit coordinated shared leader drift")
	_assert(saw_herd_drink, "Herd guild must exhibit water-edge drinking (herd_drink/drink)")
	_assert(saw_fish_school, "Fish school must exhibit coherent Boids schooling")
	_assert(saw_bird_flock, "Avian flock must exhibit wheeling/perching")
	_assert(saw_raptor_swoop, "Raptor hawk must swoop/hunt nearby small ground critter")
	_assert(saw_wolf_stalk, "Wolf predator must transition through crouching predator_stalk")
	_assert(saw_wolf_flank_chase, "Wolf pack must transition into pack_flank_chase burst")
	_assert(saw_wolf_feed_at_kill, "Wolf predator must enter feed_at_kill (corpse_feast) recovery after kill")
	_assert(saw_bear_rear_telegraph, "Bear must telegraph upright rear (bear_rear_telegraph/bear_rear_roar)")
	_assert(saw_bear_swipe, "Bear must execute telegraphed swipe strike (bear_swipe_strike/bear_maul)")
	_assert(saw_spider_web_weave and eco.get_active_web_anchors().size() >= 1 and _web_anchor_signals.size() >= 1, "Spider must weave & anchor procedural web")
	_assert(saw_spider_silk_snare and _web_snare_signals.size() >= 1, "Spider ambush must lunge/shoot silk and emit web_snare_triggered")
	_assert(str(spider_victim.get("element_status", "")) == "web_snared", "Spider silk snare must apply web_snared status to prey victim")
	_assert(saw_frog_croak and frog_max_sac_scale >= 1.20, "Frog must inflate vocal sac during croak (max_sac_x=%.2f)" % frog_max_sac_scale)
	_assert(saw_frog_tongue_lash and frog_max_tongue_z >= 1.80 and frog_max_jaw_open >= 0.35, "Frog must open jaw & extend tongue during strike (jaw=%.2f tongue_z=%.2f)" % [frog_max_jaw_open, frog_max_tongue_z])
	_assert(frog_max_scale_drift <= 0.002, "Frog root & torso MUST have zero squash-stretch distortion (drift=%.5f)" % frog_max_scale_drift)
	_assert(saw_dog_sniff and saw_dog_dig, "Companion dog must sniff treasure marker then dig (sniff=%s dig=%s)" % [str(saw_dog_sniff), str(saw_dog_dig)])
	_assert(saw_dog_circle and saw_dog_follow, "Companion dog must circle owner when calm and follow when owner moves (circle=%s follow=%s)" % [str(saw_dog_circle), str(saw_dog_follow)])
	_assert(saw_cat_stalk and saw_cat_pounce and saw_cat_groom, "Companion cat must stalk, pounce live critter, and groom when idle (stalk=%s pounce=%s groom=%s)" % [str(saw_cat_stalk), str(saw_cat_pounce), str(saw_cat_groom)])

	# 1b. Coordinated Herd Alert Propagation + Fish/Bird/Insect Scatter -> Regroup Cycles
	var saw_herd_propagated := false
	var saw_fish_scatter := false
	var saw_fish_regroup := false
	var saw_bird_flush := false
	var saw_bird_regroup := false
	var saw_insect_scatter := false
	var saw_insect_regroup := false

	# Trigger herd alert on deer_0 only -> verify other herd members propagate flee smoothly!
	deer_herd[0]["herd_alert_timer"] = 2.8
	deer_herd[0]["_last_threat_pos"] = Vector3(-5.0, 0.0, 0.0)
	for s_i: int in range(28):
		var stim_sc: Dictionary = {
			"tick": 100 + s_i,
			"hour": 12.0,
			"day_phase01": 0.5,
			"is_raining": false,
			"player_pos": Vector3(60.5, 0.0, 0.0) if s_i == 0 else (Vector3(110.5, 0.0, 0.0) if s_i == 1 else (Vector3(190.5, 0.5, 0.0) if s_i == 2 else Vector3(900.0, 0.0, 900.0))),
			"player_speed": 6.0 if s_i <= 2 else 0.0,
			"player_splashing": (s_i == 0),
		}
		var rep_sc: Dictionary = eco.step_living_ecosystem_guilds(0.15, stim_sc)
		var fleeing_herd_members: int = 0
		for d_v: Variant in (rep_sc.get("directives", []) as Array):
			var d: Dictionary = d_v as Dictionary
			var aid: String = str(d.get("actor_id", ""))
			var st: String = str(d.get("state_id", ""))
			if aid.begins_with("herd_") and st == "herd_escape":
				fleeing_herd_members += 1
			elif aid.begins_with("school_trout_"):
				if st == "splash_scatter":
					saw_fish_scatter = true
				elif st == "school_regroup":
					saw_fish_regroup = true
			elif aid.begins_with("flock_sparrow_"):
				if st == "startle_flush":
					saw_bird_flush = true
				elif st == "flock_regroup":
					saw_bird_regroup = true
			elif aid.begins_with("swarm_bee_"):
				if st == "swarm_scatter":
					saw_insect_scatter = true
				elif st == "swarm_regroup":
					saw_insect_regroup = true
		if fleeing_herd_members >= 3:
			saw_herd_propagated = true

	_assert(saw_herd_propagated, "Alerting one herd member must propagate coordinated herd_escape across herd")
	_assert(saw_fish_scatter and saw_fish_regroup, "Fish school must scatter on splash and smoothly regroup (scatter=%s regroup=%s)" % [str(saw_fish_scatter), str(saw_fish_regroup)])
	_assert(saw_bird_flush and saw_bird_regroup, "Avian flock must flush on approach and smoothly regroup (flush=%s regroup=%s)" % [str(saw_bird_flush), str(saw_bird_regroup)])
	_assert(saw_insect_scatter and saw_insect_regroup, "Insect swarm must scatter on approach and smoothly regroup (scatter=%s regroup=%s)" % [str(saw_insect_scatter), str(saw_insect_regroup)])

	# =========================================================================
	# PHASE 2: RAINSTORM (hour = 14.0, weather = "rain", is_raining = true)
	# =========================================================================
	# Clear scatter timers so diurnal guilds immediately seek shelter under rain
	for c: Dictionary in eco.get_creatures():
		c["scatter_timer_s"] = 0.0
		c["herd_alert_timer"] = 0.0
		c["flee_commit_timer_s"] = 0.0
	var deer_sheltered := false
	var dog_sheltered := false
	var cat_sheltered := false
	var bird_sheltered := false
	for r_i: int in range(18):
		var rep_r: Dictionary = eco.step_living_ecosystem_guilds(0.15, {
			"tick": 200 + r_i,
			"hour": 14.0,
			"day_phase01": 14.0 / 24.0,
			"is_raining": true,
			"player_pos": Vector3(471.0, 0.0, 0.5),
			"player_speed": 0.0,
			"shelter_nodes": [
				(deer_herd[0]["world_pos"] as Vector3) + Vector3(1.0, 0.0, 0.5),
				(dog["world_pos"] as Vector3) + Vector3(0.9, 0.0, 0.4),
				(cat["world_pos"] as Vector3) + Vector3(0.9, 0.0, 0.4),
				(sparrows[0]["world_pos"] as Vector3) + Vector3(0.8, 0.0, 0.4),
			],
		})
		for d_v: Variant in (rep_r.get("directives", []) as Array):
			var d: Dictionary = d_v as Dictionary
			var aid: String = str(d.get("actor_id", ""))
			var st: String = str(d.get("state_id", ""))
			if aid == "herd_deer_0" and st in ["seek_shelter_rain_move", "seek_shelter_rain"]:
				deer_sheltered = true
			elif aid == "camp_dog_0" and st in ["seek_shelter_rain_move", "seek_shelter_rain", "hearth_rest"]:
				dog_sheltered = true
			elif aid == "camp_cat_0" and st in ["seek_dry_shelter", "seek_shelter_rain"]:
				cat_sheltered = true
			elif aid == "flock_sparrow_0" and st in ["seek_shelter_rain_move", "seek_shelter_rain"]:
				bird_sheltered = true

	_assert(deer_sheltered, "Diurnal grazing herd must seek canopy shelter during rainstorm")
	_assert(dog_sheltered, "Domestic dog must seek eaves/shelter during rainstorm")
	_assert(cat_sheltered, "Domestic cat must seek dry shelter during rainstorm")
	_assert(bird_sheltered, "Diurnal songbird must seek eaves shelter during rainstorm")

	# =========================================================================
	# PHASE 3: DEEP NIGHT (hour = 23.0, weather = "clear", is_raining = false)
	# =========================================================================
	var deer_bedded := false
	var dog_bedded := false
	var cat_bedded := false
	var wolf_nocturnal_boost := false
	var bat_nocturnal_boost := false
	var skeleton_nocturnal_boost := false
	# Ensure wolf has no carcass left nearby so it runs nocturnal widened territorial patrol
	wolf_0["feed_timer_s"] = 0.0
	wolf_1["feed_timer_s"] = 0.0
	for n_i: int in range(12):
		var rep_n: Dictionary = eco.step_living_ecosystem_guilds(0.15, {
			"tick": 300 + n_i,
			"hour": 23.0,
			"day_phase01": 23.0 / 24.0,
			"is_raining": false,
			"player_pos": Vector3(471.0, 0.0, 0.5),
			"player_speed": 0.0,
		})
		for d_v: Variant in (rep_n.get("directives", []) as Array):
			var d: Dictionary = d_v as Dictionary
			var aid: String = str(d.get("actor_id", ""))
			var st: String = str(d.get("state_id", ""))
			if aid == "herd_deer_0" and st in ["night_bed_down", "night_bed_approach"]:
				deer_bedded = true
			elif aid == "camp_dog_0" and st == "night_bed_down":
				dog_bedded = true
			elif aid == "camp_cat_0" and st == "night_bed_down":
				cat_bedded = true
		if bool(wolf_0.get("nocturnal_boost_active", false)) and float(wolf_0.get("effective_patrol_radius_m", 0.0)) > float(wolf_0.get("roam_radius", 14.0)):
			wolf_nocturnal_boost = true
		if bool(bat.get("nocturnal_boost_active", false)) and float(bat.get("effective_patrol_radius_m", 0.0)) > float(bat.get("roam_radius", 14.0)):
			bat_nocturnal_boost = true
		if bool(skeleton.get("nocturnal_boost_active", false)) and float(skeleton.get("effective_patrol_radius_m", 0.0)) > float(skeleton.get("roam_radius", 14.0)):
			skeleton_nocturnal_boost = true

	_assert(deer_bedded, "Diurnal grazing herd must bed down at night (23:00)")
	_assert(dog_bedded and cat_bedded, "Domestic pets must bed down at night (dog=%s cat=%s)" % [str(dog_bedded), str(cat_bedded)])
	_assert(wolf_nocturnal_boost, "Nocturnal wolf hunter must activate nocturnal boost & widened patrol range at night")
	_assert(bat_nocturnal_boost, "Nocturnal bat must activate nocturnal boost & widened flight range at night")
	_assert(skeleton_nocturnal_boost, "Nocturnal undead skeleton must activate nocturnal boost & widened patrol range at night")

	eco.clear_web_anchors()
	eco.clear_actors()
	eco.free()


func _test_3_rtx4060_cadence_and_cpu_budget() -> void:
	var eco := EcologyRuntimeScript.new()
	eco.name = "Alpha4BudgetEco"
	root.add_child(eco)

	# Verify exact distance-tier thresholds (60 Hz <= 35m / 15 Hz 35-90m / 2 Hz > 90m)
	_assert(is_equal_approx(EcologyRuntimeScript.CREATURE_AI_NEAR_DIST_M, 35.0), "Near 60 Hz tier cutoff must be 35.0m")
	_assert(is_equal_approx(EcologyRuntimeScript.CREATURE_AI_FAR_DIST_M, 90.0), "Far 2 Hz tier cutoff must be 90.0m")

	# Populate 24 living multi-guild actors spanning Near (<=35m), Mid (35-90m), and Far (>90m)
	var near_ids: Array[String] = []
	var mid_ids: Array[String] = []
	var far_ids: Array[String] = []
	var species_cycle := [
		["deer", "deer", "herbivore", ["fauna", "deer", "herd"]],
		["wolf", "wolf", "pack_hostile", ["fauna", "wolf", "pack"]],
		["sparrow", "sparrow", "avian", ["fauna", "bird", "flock"]],
		["trout", "trout", "aquatic", ["fauna", "fish", "school"]],
		["dog", "dog", "canid", ["pet", "dog", "companion"]],
		["cat", "cat", "feline", ["pet", "cat", "companion"]],
		["spider", "spider", "arachnid", ["monster", "spider"]],
		["frog", "frog", "amphibian", ["fauna", "frog", "amphibian"]],
	]
	for i: int in range(24):
		var sp: Array = species_cycle[i % species_cycle.size()]
		var dist_m: float
		var cid: String
		if i < 8:
			dist_m = 10.0 + float(i) * 2.5
			cid = "near_%d" % i
			near_ids.append(cid)
		elif i < 16:
			dist_m = 45.0 + float(i - 8) * 5.0
			cid = "mid_%d" % (i - 8)
			mid_ids.append(cid)
		else:
			dist_m = 105.0 + float(i - 16) * 8.0
			cid = "far_%d" % (i - 16)
			far_ids.append(cid)
		var ang: float = TAU * float(i) / 24.0
		_register_actor(
			eco, cid, str(sp[0]), str(sp[1]), str(sp[2]),
			Vector3(cos(ang) * dist_m, 0.0, sin(ang) * dist_m),
			{"tags": sp[3], "move_speed": 3.0}
		)

	var near_steps: Dictionary = {}
	var mid_steps: Dictionary = {}
	var far_steps: Dictionary = {}
	for cid: String in near_ids:
		near_steps[cid] = 0
	for cid: String in mid_ids:
		mid_steps[cid] = 0
	for cid: String in far_ids:
		far_steps[cid] = 0

	var dt: float = 1.0 / 60.0
	var env_clear := {"hour": 12.0, "weather": "clear", "ambient_light": 0.92, "enable_guild_ai": true}
	# Warm up 2 frames to populate caches
	for _w: int in range(2):
		eco.step_visuals(dt, env_clear, Vector3.ZERO)

	var t0_us: int = Time.get_ticks_usec()
	for _f: int in range(60):
		eco.step_visuals(dt, env_clear, Vector3.ZERO)
		for c: Dictionary in eco.get_creatures():
			if bool(c.get("_ai_stepped_this_frame", false)):
				var cid: String = str(c.get("id", ""))
				if near_steps.has(cid):
					near_steps[cid] = int(near_steps[cid]) + 1
				elif mid_steps.has(cid):
					mid_steps[cid] = int(mid_steps[cid]) + 1
				elif far_steps.has(cid):
					far_steps[cid] = int(far_steps[cid]) + 1
	var elapsed_ms: float = float(Time.get_ticks_usec() - t0_us) / 1000.0
	var avg_frame_ms: float = elapsed_ms / 60.0

	var near_avg: float = 0.0
	for cid: String in near_ids:
		near_avg += float(near_steps[cid])
	near_avg /= float(near_ids.size())

	var mid_avg: float = 0.0
	for cid: String in mid_ids:
		mid_avg += float(mid_steps[cid])
	mid_avg /= float(mid_ids.size())

	var far_avg: float = 0.0
	for cid: String in far_ids:
		far_avg += float(far_steps[cid])
	far_avg /= float(far_ids.size())

	_assert(near_avg >= 58.0, "Near (<=35m) actors must step at 60 Hz (got %.1f steps/60f)" % near_avg)
	_assert(mid_avg >= 11.0 and mid_avg <= 22.0, "Mid (35-90m) actors must step at ~15 Hz (got %.1f steps/60f)" % mid_avg)
	_assert(far_avg >= 1.0 and far_avg <= 6.0, "Far (>90m) actors must step at ~2 Hz (got %.1f steps/60f)" % far_avg)
	_assert(avg_frame_ms < 2.0, "Average step_visuals + 9-guild ecology tick must stay under 2.0 ms budget (got %.3f ms)" % avg_frame_ms)

	print("ALPHA4 BUDGET METRICS: avg_tick_ms=%.3f | near=%.1f/60f | mid=%.1f/60f | far=%.1f/60f" % [avg_frame_ms, near_avg, mid_avg, far_avg])

	eco.clear_web_anchors()
	eco.clear_actors()
	eco.free()


func _initialize() -> void:
	var baseline_orphans: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))

	_test_1_anti_jitter_flee_and_stride_coupling()
	_test_2_all_9_living_guilds_noon_rain_night()
	_test_3_rtx4060_cadence_and_cpu_budget()

	EcologyRuntimeScript.clear_static_cache()
	CreatureAnimatorScript.clear_static_cache()

	var final_orphans: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var orphan_delta: int = maxi(0, final_orphans - baseline_orphans)
	if orphan_delta > 0:
		Node.print_orphan_nodes()
	_assert(orphan_delta == 0, "Orphan node leak detected: delta=%d (baseline=%d final=%d)" % [orphan_delta, baseline_orphans, final_orphans])

	if _failures.is_empty():
		print("PASS headless_alpha4_living_ecology_and_motion | checks=%d | failures=0 | orphan_delta=%d" % [_checks, orphan_delta])
		quit(0)
	else:
		for f: String in _failures:
			printerr("FAIL: %s" % f)
		printerr("FAILED headless_alpha4_living_ecology_and_motion | checks=%d | failures=%d | orphan_delta=%d" % [_checks, _failures.size(), orphan_delta])
		quit(1)
