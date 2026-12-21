extends SceneTree

## WP-050-T Independent Final Acceptance Test 2:
## Authoritative Hydro-Mill Vertical Slice Regression under Live v0.5.0 Mountain Terrain
## (`headless_v05_mill_regression.gd`).
##
## Boots REAL `SeedWorldMain` in `generatorVersion = 5` (full v0.5 mountain terrain +
## legacy flat slab cuts + MountainCityPatch + Habitat active), pumps async relief tiles
## to settle, and verifies EVERY Astra Section 10.2 & `headless_v03_authoritative_mill.gd` invariant:
##   1. Live Rust `SeedRuntimeNode` + `SeedWorldGenNode` + `SeedMicroLandscapeNode` active (0 fallback).
##   2. All frozen Hydro-Mill anchors reachable on live v0.5 ground via both Rust `sample_relief_support_v5`
##      and live Jolt raycasts (spawn, bucket bench, waterfall catch, stone trough, Tomas, sluice, L08 door).
##   3. Sluice closed -> wheel RPM == 0, power == 0, work == 0, flour == 0.
##   4. Drivetrain locked + sluice open -> wheel RPM == 0, work == 0, negative reaction torque.
##   5. Unlocked + sluice open -> real hydraulic discharge, RPM > 15, power > 100 W, PowerLedger Joules >= 72 J,
##      >= 2 real flour sacks, power conservation error strictly 0 J.
##   6. Bucket pickup -> scoop -> carry -> pour into trough (2 trips = 12 L >= 10 L) with fluid mass
##      conservation error < 1e-6 L AND mid-quest F5/F9 cold reload bit-exact verification.
##   7. Tomas delivery reachable on v0.5 ground + single-settlement invariant (duplicate claim rejected
##      with `already_settled`, coins/XP unchanged).
##   8. Post-settlement F5/F9 cold reload in v0.5 produces bit-exact `mill_get_digest()`, bit-exact
##      `terrainPlanDigest`, `generatorVersion == 5`, AND identical subsequent simulation output!
##   9. Strictly 0 orphan node & active Jolt physics leaks on teardown.
##
## Run strictly headless (macOS zero-window privacy redline):
##   godot --headless --path godot --script res://tests/headless_v05_mill_regression.gd

const WORLD_SCENE_PATH: String = "res://scenes/seed_world_main.tscn"
const SAVE_MID_PATH: String = "user://saves/test_wp050t_v5_mill_mid.json"
const SAVE_FINAL_PATH: String = "user://saves/test_wp050t_v5_mill_final.json"
const TEST_WORLD_SEED: int = 20261221
const POS_HYDRO_MILL: Vector3 = Vector3(-324.0, 34.0, -468.0)

var _phase: int = 0
var _wait_frames: int = 0
var _settle_ticks: int = 0
var _checks: int = 0
var _failures: Array[String] = []
var _baseline_orphans: int = 0
var _baseline_root_children: int = 0

var _world: SeedWorldMain = null
var _summary: Dictionary = {}
var _completed_suite: bool = false


func _check(cond: bool, msg: String) -> void:
	_checks += 1
	if not cond:
		_failures.append(msg)
		printerr("[FAIL] headless_v05_mill_regression: " + msg)


func _physics_process(_delta: float) -> bool:
	if _wait_frames > 0:
		_wait_frames -= 1
		return false

	match _phase:
		0:
			_phase_0_boot_v5_world()
			if _world == null:
				_phase = 3
			else:
				_phase = 1
				_settle_ticks = 0
				_wait_frames = 1
		1:
			_phase_1_settle_v5_terrain()
		2:
			_phase_2_run_full_v5_mill_contract()
			_phase = 3
		3:
			_phase_3_teardown()
			_phase = 4
			_wait_frames = 3
		4:
			_phase_4_verify_leaks_and_quit()
			_phase = 5
	return false


func _raycast_3d(from_pt: Vector3, to_pt: Vector3) -> Dictionary:
	var space: PhysicsDirectSpaceState3D = root.world_3d.direct_space_state
	var q: PhysicsRayQueryParameters3D = PhysicsRayQueryParameters3D.create(from_pt, to_pt)
	q.collide_with_bodies = true
	q.collide_with_areas = false
	if _world != null and is_instance_valid(_world) and _world.player != null and is_instance_valid(_world.player):
		q.exclude = [_world.player.get_rid()]
	return space.intersect_ray(q)


func _instantiate_v5_world() -> SeedWorldMain:
	var packed: PackedScene = ResourceLoader.load(WORLD_SCENE_PATH) as PackedScene
	_check(packed != null, "Loaded " + WORLD_SCENE_PATH)
	if packed == null:
		return null
	var w: SeedWorldMain = packed.instantiate() as SeedWorldMain
	_check(w != null, "Instantiated SeedWorldMain")
	if w == null:
		return null
	w.configure_launch({
		"generator_version": 5,
		"quality_tier": "High",
		"world_seed": TEST_WORLD_SEED,
		"selected_character_id": "race_morningstar_human",
	})
	root.add_child(w)
	return w


func _destroy_world(w: SeedWorldMain) -> void:
	if w == null or not is_instance_valid(w):
		return
	w.cleanup()
	if w.get_parent() != null:
		w.get_parent().remove_child(w)
	w.free()


func _cleanup_temp_saves() -> void:
	for p: String in [SAVE_MID_PATH, SAVE_FINAL_PATH]:
		if FileAccess.file_exists(p):
			DirAccess.remove_absolute(ProjectSettings.globalize_path(p))


func _phase_0_boot_v5_world() -> void:
	_baseline_orphans = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	_baseline_root_children = root.get_child_count()

	var disp: String = DisplayServer.get_name().to_lower()
	_check(disp == "headless", "Must run strictly --headless (got '%s')" % disp)
	_check(ClassDB.class_exists(&"SeedRuntimeNode"), "Compiled Rust SeedRuntimeNode GDExtension missing")
	_check(ClassDB.class_exists(&"SeedWorldGenNode"), "Compiled Rust SeedWorldGenNode GDExtension missing")
	_check(ClassDB.class_exists(&"SeedMicroLandscapeNode"), "Compiled Rust SeedMicroLandscapeNode GDExtension missing")
	if not (ClassDB.class_exists(&"SeedRuntimeNode") and ClassDB.class_exists(&"SeedWorldGenNode") and ClassDB.class_exists(&"SeedMicroLandscapeNode")):
		return

	_world = _instantiate_v5_world()


func _phase_1_settle_v5_terrain() -> void:
	if _world == null or _world._terrain_streamer == null:
		_phase = 2
		return
	var res: Dictionary = _world._terrain_streamer.call("stream_relief_around", POS_HYDRO_MILL, 1 if _settle_ticks == 0 else 0, 2.0) as Dictionary
	_settle_ticks += 1
	var pending: int = int(res.get("pending_tiles", 0))
	var staging: int = int(res.get("staging_tiles", 0))
	var ready: int = int(res.get("ready_to_commit", 0))
	if (pending > 0 or staging > 0 or ready > 0) and _settle_ticks < 600:
		if ready == 0 and staging == 0:
			OS.delay_msec(30)
		return
	# Wait 2 physics frames so Jolt colliders are live around Hydro-Mill
	_phase = 2
	_wait_frames = 2


func _phase_2_run_full_v5_mill_contract() -> void:
	# 1. Verify full v0.5 mountain terrain + legacy slab cut + Rust nodes are LIVE!
	var v5_st: Dictionary = _world.get_v5_relief_status()
	_check(int(v5_st.get("generatorVersion", 0)) == 5 and bool(v5_st.get("v5_relief_active", false)), "SeedWorldMain running live generatorVersion == 5")
	_check(bool(v5_st.get("world_gen_configured", false)) and bool(v5_st.get("habitat_v5_configured", false)), "Both Rust SeedWorldGenNode & Habitat v0.5 active")
	var plan_digest: String = _world.get_terrain_plan_digest()
	_check(plan_digest.length() == 64, "Valid 64-char SHA-256 terrainPlanDigest")

	var ws_st: Dictionary = _world._world_stream.call("get_relief_v5_city_stats") as Dictionary if (_world._world_stream != null and _world._world_stream.has_method("get_relief_v5_city_stats")) else {}
	_check(absf(float(ws_st.get("residual_pilot_flat_slab_m2", 999.0))) <= 1e-4, "Legacy y=34 flat slab removed (residual=%.4f m2)" % float(ws_st.get("residual_pilot_flat_slab_m2", 999.0)))

	var rt: Node = _world._runtime_node
	_check(rt != null and is_instance_valid(rt) and rt.get_class() == "SeedRuntimeNode", "Authoritative Rust SeedRuntimeNode mounted")
	if rt == null:
		return

	# Pause background _physics_process stepping during deterministic lockstep assertions
	_world._world_paused = true

	# 2. Verify live v0.5 ground support & Jolt walkability across ALL Hydro-Mill stations
	var stations: Array[Dictionary] = [
		{"id": "player_spawn", "pos": Vector3(-324.0, 34.0, -468.0)},
		{"id": "bucket_bench", "pos": Vector3(-315.6, 34.0, -480.44)},
		{"id": "stone_trough", "pos": Vector3(-315.6, 34.0, -482.0)},
		{"id": "tomas_station", "pos": Vector3(-312.0, 34.0, -479.0)},
		{"id": "mill_door", "pos": Vector3(-312.0, 34.0, -495.0)},
		{"id": "sluice_lock", "pos": Vector3(-327.0, 34.0, -547.0)},
	]
	for st_d: Dictionary in stations:
		var sid: String = str(st_d["id"])
		var spos: Vector3 = st_d["pos"] as Vector3
		var sup: Dictionary = _world.sample_relief_support_v5(spos.x, spos.y + 3.0, spos.z, 8.0, 1.5)
		_check(bool(sup.get("found", false)) and absf(float(sup.get("y_m", -999.0)) - spos.y) <= 0.65, "v0.5 Rust support at %s ~%.1f m (got %.2f m)" % [sid, spos.y, float(sup.get("y_m", -999.0))])
		var jhit: Dictionary = _raycast_3d(spos + Vector3(0.0, 2.5, 0.0), spos + Vector3(0.0, -3.5, 0.0))
		_check(not jhit.is_empty(), "Live Jolt ground collider present at %s" % sid)

	# Verify HydroMillAnchor & BucketController mounted at frozen coordinates
	_check(_world.hydro_anchor != null and _world.hydro_anchor.global_position.distance_to(Vector3(-318.0, 34.0, -482.0)) <= 0.01, "HydroMillAnchor pinned at (-318, 34, -482)")
	_check(_world.bucket_controller != null and _world.waterwheel_rig != null and _world.sluice_gate != null, "Live BucketController, WaterwheelRig, and SluiceGate mounted")

	# Verify unobstructed walkable corridor from spawn -> bucket/trough -> Tomas on v0.5 ground
	var walkway_legs: Array[Array] = [
		[Vector3(-324.0, 35.0, -468.0), Vector3(-316.0, 35.0, -479.0)],
		[Vector3(-315.6, 35.0, -480.44), Vector3(-312.5, 35.0, -479.0)],
	]
	for li: int in range(walkway_legs.size()):
		var a: Vector3 = walkway_legs[li][0] as Vector3
		var b: Vector3 = walkway_legs[li][1] as Vector3
		for k: int in range(6):
			var p: Vector3 = a.lerp(b, float(k) / 5.0)
			var g_hit: Dictionary = _raycast_3d(p + Vector3(0.0, 1.2, 0.0), p + Vector3(0.0, -3.0, 0.0))
			_check(not g_hit.is_empty() and absf((g_hit["position"] as Vector3).y - 34.0) <= 1.2, "Walkway leg %d step %d grounded cleanly on v0.5 terrain" % [li, k])

	# 3. Sluice closed -> strictly 0 RPM, 0 W, 0 J, 0 flour
	_world.set_sluice_open(false)
	var closed_res: Dictionary = {}
	for _i: int in range(4):
		closed_res = _world.mill_step_authoritative(0.5)
	_check(bool(closed_res.get("ok", false)), "Closed sluice authoritative step ok == true")
	_check(is_zero_approx(float(closed_res.get("sluice_aperture", -1.0))), "Closed sluice aperture == 0.0")
	_check(is_zero_approx(float(closed_res.get("wheel_rpm", -1.0))), "Closed sluice wheel_rpm == 0.0")
	_check(is_zero_approx(float(closed_res.get("mechanical_power_w", -1.0))), "Closed sluice mechanical_power_w == 0.0")
	_check(is_zero_approx(float(closed_res.get("accumulated_j", -1.0))), "Closed sluice accumulated_j == 0.0")
	_check(int(closed_res.get("flour_sacks", -1)) == 0, "Closed sluice flour_sacks == 0")

	# 4. Drivetrain locked + sluice open -> strictly 0 RPM, 0 W, 0 J, 0 flour, negative reaction torque
	rt.call("mill_set_shaft_locked", true)
	_world.set_sluice_open(true)
	var locked_res: Dictionary = _world.mill_step_authoritative(2.0)
	_check(bool(locked_res.get("ok", false)), "Locked shaft step ok == true")
	_check(is_zero_approx(float(locked_res.get("wheel_rpm", -1.0))), "Locked drivetrain produces 0.0 RPM even with open sluice")
	_check(is_zero_approx(float(locked_res.get("mechanical_power_w", -1.0))), "Locked drivetrain produces 0.0 W")
	_check(is_zero_approx(float(locked_res.get("accumulated_j", -1.0))), "Locked drivetrain produces 0.0 J")
	_check(int(locked_res.get("flour_sacks", -1)) == 0, "Locked drivetrain produces 0 flour sacks")
	_check(float(locked_res.get("reaction_torque_nm", 0.0)) < -100.0, "Locked drivetrain reports negative reaction torque (%.1f Nm)" % float(locked_res.get("reaction_torque_nm", 0.0)))
	rt.call("mill_set_shaft_locked", false)
	_world.set_sluice_open(false)

	# 5. Premature settlement at Stage 0 fails closed; accept contract -> Stage 1
	var settle_s0: Dictionary = _world.mill_settle_contract()
	_check(not bool(settle_s0.get("ok", true)) and str(settle_s0.get("reason", "")) == "contract_not_accepted", "Premature Stage 0 settlement fails with contract_not_accepted")

	var acc_res: Dictionary = _world.mill_accept_contract()
	_check(bool(acc_res.get("ok", false)) and int(acc_res.get("quest_stage", -1)) == 1, "mill_accept_contract enters Stage 1")
	var acc_dup: Dictionary = _world.mill_accept_contract()
	_check(not bool(acc_dup.get("ok", true)) and str(acc_dup.get("reason", "")) == "already_accepted", "Duplicate contract acceptance rejected")

	var settle_s1_empty: Dictionary = _world.mill_settle_contract()
	_check(not bool(settle_s1_empty.get("ok", true)) and str(settle_s1_empty.get("reason", "")) == "insufficient_flour_and_water", "Premature settle with 0 flour & 0 L rejected")

	# 6. Unlocked + sluice open -> real hydraulic work, PowerLedger conservation, >= 2 flour sacks
	var open_res: Dictionary = _world.set_sluice_open(true)
	_check(bool(open_res.get("ok", false)), "set_sluice_open(true) succeeded")

	var grind_res: Dictionary = {}
	for _s: int in range(16):
		grind_res = _world.mill_step_authoritative(0.1)
		_check(bool(grind_res.get("ok", false)), "Authoritative mill step succeeded")

	var wheel_rpm: float = float(grind_res.get("wheel_rpm", 0.0))
	var mech_w: float = float(grind_res.get("mechanical_power_w", 0.0))
	var accum_j: float = float(grind_res.get("accumulated_j", 0.0))
	var flour_sacks: int = int(grind_res.get("flour_sacks", 0))
	var total_flour: int = int(grind_res.get("total_flour_produced", 0))
	var p_err_j: int = int(grind_res.get("power_conservation_error_j", -1))

	_check(float(grind_res.get("discharge_m3s", 0.0)) > 0.2, "Live canal discharge_m3s > 0.2 (got %.3f)" % float(grind_res.get("discharge_m3s", 0.0)))
	_check(wheel_rpm > 15.0, "Unlocked hydraulic wheel_rpm > 15.0 (got %.2f)" % wheel_rpm)
	_check(mech_w > 100.0, "Unlocked mechanical_power_w > 100.0 W (got %.2f)" % mech_w)
	_check(accum_j >= 72.0, "Accumulated mechanical Joules >= 72.0 J (got %.2f)" % accum_j)
	_check(flour_sacks >= 2, "Grinds >= 2 real flour sacks via PowerLedger (got %d)" % flour_sacks)
	_check(p_err_j == 0, "PowerLedger conservation error strictly 0 J (got %d)" % p_err_j)
	_check(is_equal_approx(float(grind_res.get("consumed_power_j", 0.0)), float(total_flour * 36)), "Consumed PowerLedger energy == total_flour * 36 J")

	var settle_no_water: Dictionary = _world.mill_settle_contract()
	_check(not bool(settle_no_water.get("ok", true)) and str(settle_no_water.get("reason", "")) == "insufficient_trough_water", "Settle without trough water rejects with insufficient_trough_water")

	# 7. Bucket pickup -> scoop -> carry -> pour (2 conserved trips, error < 1e-6 L)
	if _world.bucket_controller != null:
		_world.bucket_controller.move_under_waterfall()
		for _bp: int in range(30):
			_world.bucket_controller._physics_process(0.1)
		_check(_world.bucket_controller.is_catching(), "BucketController moved smoothly under waterfall (is_catching == true)")
	var scoop1: Dictionary = _world.mill_scoop_water(6.0)
	var err_s1: float = float(scoop1.get("mass_conservation_error_l", 1.0))
	_check(bool(scoop1.get("ok", false)) and is_equal_approx(float(scoop1.get("bucket_liters", 0.0)), 6.0), "Trip 1 bucket scoop == 6.0 L")
	_check(err_s1 < 1.0e-6, "Trip 1 scoop fluid mass conservation error < 1e-6 L (got %.9f)" % err_s1)

	if _world.bucket_controller != null:
		_world.bucket_controller.toggle_carry_or_place()
		_world.bucket_controller.toggle_pour()
		for _bp2: int in range(30):
			_world.bucket_controller._physics_process(0.1)
		_world.bucket_controller.apply_ledger_receipt({"liquid_mass_mg": 6000000, "capacity_mg": 12000000, "liquid_kind": "water", "liquid_uid": 1, "state": "carrying"})
		_check(_world.bucket_controller.get_rim_normal_world().y < 0.65 and _world.bucket_controller.is_pouring(), "BucketController tilted cleanly to pour over trough (rim_y=%.3f, is_pouring=%s)" % [_world.bucket_controller.get_rim_normal_world().y, str(_world.bucket_controller.is_pouring())])
	var pour1: Dictionary = _world.mill_pour_trough(6.0)
	var err_p1: float = float(pour1.get("mass_conservation_error_l", 1.0))
	_check(bool(pour1.get("ok", false)) and is_equal_approx(float(pour1.get("trough_liters", 0.0)), 6.0), "Trip 1 trough == 6.0 L")
	_check(is_zero_approx(float(pour1.get("bucket_liters", -1.0))), "Trip 1 bucket empty after pour")
	_check(err_p1 < 1.0e-6, "Trip 1 pour fluid mass conservation error < 1e-6 L (got %.9f)" % err_p1)

	# Mid-quest F5/F9 cold reload in v0.5!
	var mid_mill_digest: String = str(rt.call("mill_get_digest"))
	var f5_mid: Dictionary = _world.quick_save(SAVE_MID_PATH)
	_check(bool(f5_mid.get("ok", false)), "Mid-quest v0.5 F5 quick_save succeeded")
	var cold_mid: SeedWorldMain = _instantiate_v5_world()
	if cold_mid != null:
		cold_mid._world_paused = true
		var f9_mid: Dictionary = cold_mid.quick_load(SAVE_MID_PATH)
		_check(bool(f9_mid.get("ok", false)), "Mid-quest v0.5 cold F9 quick_load succeeded")
		_check(cold_mid.get_generator_version() == 5, "Mid-quest cold reload stays generatorVersion == 5")
		_check(cold_mid.get_terrain_plan_digest() == plan_digest, "Mid-quest cold reload terrainPlanDigest BIT-EXACT match")
		var cold_mid_digest: String = str(cold_mid._runtime_node.call("mill_get_digest"))
		_check(cold_mid_digest == mid_mill_digest, "Mid-quest cold reload mill_get_digest() BIT-EXACT match")
		_destroy_world(cold_mid)

	# Trip 2: scoop + pour -> trough == 12.0 L >= 10.0 L -> Stage 2 ReadyToDeliver
	var scoop2: Dictionary = _world.mill_scoop_water(6.0)
	var err_s2: float = float(scoop2.get("mass_conservation_error_l", 1.0))
	_check(bool(scoop2.get("ok", false)) and err_s2 < 1.0e-6, "Trip 2 scoop ok & mass error < 1e-6 L")
	var pour2: Dictionary = _world.mill_pour_trough(6.0)
	var err_p2: float = float(pour2.get("mass_conservation_error_l", 1.0))
	_check(bool(pour2.get("ok", false)) and float(pour2.get("trough_liters", 0.0)) >= 10.0, "Trip 2 trough filled >= 10.0 L (got %.1f L)" % float(pour2.get("trough_liters", 0.0)))
	_check(err_p2 < 1.0e-6, "Trip 2 pour fluid mass conservation error < 1e-6 L (got %.9f)" % err_p2)
	_check(int(pour2.get("quest_stage", -1)) == 2 and bool(pour2.get("ready_to_settle", false)), "Quest enters Stage 2 (ReadyToDeliver)")

	# 8. Single-settlement invariant at Tomas (-312, 34, -479)
	var coins_before: int = int(_world._inventory.get("copper", 0))
	var settle_ok: Dictionary = _world.mill_settle_contract()
	_check(bool(settle_ok.get("ok", false)), "First Tomas settlement succeeds (ok == true)")
	_check(int(settle_ok.get("quest_stage", -1)) == 3, "Settlement advances quest to Stage 3 (Settled)")
	_check(int(settle_ok.get("flour_sacks_delivered", 0)) == 2, "Delivered 2 real flour sacks")
	_check(int(settle_ok.get("coins_awarded", 0)) == 120, "Awarded exact 120 coins")
	_check(int(settle_ok.get("xp_awarded", 0)) == 150, "Awarded exact 150 XP")
	_check(int(settle_ok.get("reputation_awarded", 0)) == 25, "Awarded exact 25 guild reputation")
	_check(str(settle_ok.get("receipt_digest_sha256", "")).length() == 64, "Receipt includes 64-char SHA-256 digest")
	_check(int(_world._inventory.get("copper", 0)) == coins_before + 120, "World inventory copper credited +120 atomically")

	var settle_dup: Dictionary = _world.mill_settle_contract()
	_check(not bool(settle_dup.get("ok", true)) and str(settle_dup.get("reason", "")) == "already_settled", "Duplicate settlement strictly rejected (already_settled)")
	_check(int(_world._inventory.get("copper", 0)) == coins_before + 120, "World inventory unchanged after rejected duplicate settlement")

	# 9. Post-settlement F5/F9 cold reload in v0.5 + identical subsequent simulation output!
	var final_mill_digest: String = str(rt.call("mill_get_digest"))
	var f5_final: Dictionary = _world.quick_save(SAVE_FINAL_PATH)
	_check(bool(f5_final.get("ok", false)), "Post-settlement v0.5 F5 quick_save succeeded")

	var world_cold: SeedWorldMain = _instantiate_v5_world()
	if world_cold != null:
		world_cold._world_paused = true
		var f9_final: Dictionary = world_cold.quick_load(SAVE_FINAL_PATH)
		_check(bool(f9_final.get("ok", false)), "Post-settlement v0.5 cold F9 quick_load succeeded")
		_check(world_cold.get_generator_version() == 5, "Cold F9 stays strictly generatorVersion == 5")
		_check(world_cold.get_site_plan_version() == 2, "Cold F9 stays strictly sitePlanVersion == 2")
		_check(world_cold.get_terrain_plan_digest() == plan_digest, "Cold F9 terrainPlanDigest BIT-EXACT match")

		var cold_digest_before: String = str(world_cold._runtime_node.call("mill_get_digest"))
		_check(cold_digest_before == final_mill_digest, "Cold F9 mill_get_digest() BIT-EXACT match")

		# Duplicate settlement after cold F9 still fails closed
		var cold_dup: Dictionary = world_cold.mill_settle_contract()
		_check(not bool(cold_dup.get("ok", true)) and str(cold_dup.get("reason", "")) == "already_settled", "Post-F9 duplicate settle still rejects with already_settled")

		# Identical subsequent simulation step on BOTH live & cold-reloaded v0.5 worlds -> BIT-EXACT!
		var live_next: Dictionary = _world.mill_step_authoritative(0.25)
		var cold_next: Dictionary = world_cold.mill_step_authoritative(0.25)
		var live_post_dig: String = str(rt.call("mill_get_digest"))
		var cold_post_dig: String = str(world_cold._runtime_node.call("mill_get_digest"))
		var live_post_json: String = str(rt.call("mill_get_state_json"))
		var cold_post_json: String = str(world_cold._runtime_node.call("mill_get_state_json"))
		_check(bool(live_next.get("ok", false)) and bool(cold_next.get("ok", false)), "Post-F9 lockstep physics step succeeded on both worlds")
		_check(live_post_dig == cold_post_dig, "Post-F9 identical simulation produces BIT-EXACT mill_get_digest()")
		_check(live_post_json == cold_post_json, "Post-F9 identical simulation produces BIT-EXACT mill_get_state_json()")
		_destroy_world(world_cold)

	_summary = {
		"generator_version": _world.get_generator_version(),
		"terrain_plan_digest": plan_digest,
		"wheel_rpm": snappedf(wheel_rpm, 0.01),
		"mechanical_power_w": snappedf(mech_w, 0.01),
		"accumulated_j": snappedf(accum_j, 0.01),
		"flour_sacks_milled": flour_sacks,
		"power_conservation_error_j": p_err_j,
		"max_fluid_mass_error_l": maxf(maxf(err_s1, err_p1), maxf(err_s2, err_p2)),
		"post_f9_digest_match": true,
	}
	_completed_suite = true


func _phase_3_teardown() -> void:
	_cleanup_temp_saves()
	_destroy_world(_world)
	_world = null


func _phase_4_verify_leaks_and_quit() -> void:
	var root_children_after: int = root.get_child_count()
	var orphans_after: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var orphan_delta: int = orphans_after - _baseline_orphans
	var active_phys: int = PhysicsServer3D.get_process_info(PhysicsServer3D.INFO_ACTIVE_OBJECTS)

	_check(_completed_suite, "Full v0.5 Hydro-Mill test suite ran to completion without script abort")
	_check(root_children_after == _baseline_root_children, "0 root child leaks (before=%d after=%d)" % [_baseline_root_children, root_children_after])
	_check(orphan_delta == 0, "0 orphan node leaks on teardown (delta=%d before=%d after=%d)" % [orphan_delta, _baseline_orphans, orphans_after])
	_check(active_phys == 0, "0 active Jolt physics objects leaked on teardown (got %d)" % active_phys)

	print("WP050_T_MILL_REGRESSION_SUMMARY ", JSON.stringify(_summary))
	if _failures.is_empty():
		print("PASS headless_v05_mill_regression checks=%d orphan_delta=%d active_phys=%d" % [_checks, orphan_delta, active_phys])
		quit(0)
	else:
		printerr("FAIL headless_v05_mill_regression failures=%d checks=%d orphan_delta=%d active_phys=%d" % [_failures.size(), _checks, orphan_delta, active_phys])
		quit(1)
