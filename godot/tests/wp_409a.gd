extends SceneTree

## Seat 409A Headless Acceptance Test (`H`).
## Verifies ring thresholds (60/180/600/2500 m), bidirectional hysteresis,
## double-buffered residency swap, occlusion culling, camera-zoom physics
## isolation, VisibilityStream PVS (6 zones, 20 landmarks, greybox placeholders),
## and Horizon independent 7-view-cone extension.

const HLOD_SCRIPT = preload("res://scripts/megacity_hlod.gd")
const STREAM_SCRIPT = preload("res://scripts/visibility_stream.gd")
const HORIZON_SCRIPT = preload("res://scripts/horizon.gd")

var _failures: Array[String] = []


func _assert(cond: bool, msg: String) -> void:
	if not cond:
		_failures.append(msg)
		push_error("FAIL 409a: " + msg)


func _initialize() -> void:
	var hlod: Node = HLOD_SCRIPT.new()
	var stream: Node = STREAM_SCRIPT.new()
	var horizon: Node = HORIZON_SCRIPT.new()
	get_root().add_child(hlod)
	get_root().add_child(stream)
	get_root().add_child(horizon)

	# 1. Ring thresholds (60 / 180 / 600 / 2500 m)
	var r0: Dictionary = hlod.call("choose_ring", 0.5, 45.0, {"cell_id": "t_r0", "ready": true})
	var r1: Dictionary = hlod.call("choose_ring", 0.5, 120.0, {"cell_id": "t_r1", "ready": true})
	var r2: Dictionary = hlod.call("choose_ring", 0.5, 420.0, {"cell_id": "t_r2", "ready": true})
	var r3: Dictionary = hlod.call("choose_ring", 0.5, 1600.0, {"cell_id": "t_r3", "ready": true})
	var r4: Dictionary = hlod.call("choose_ring", 0.5, 3200.0, {"cell_id": "t_r4", "ready": true})
	_assert(int(r0["active_ring"]) == 0, "45m must map to Ring 0 hero_lod0")
	_assert(int(r1["active_ring"]) == 1, "120m must map to Ring 1 mid_lod1")
	_assert(int(r2["active_ring"]) == 2, "420m must map to Ring 2 district_hlod")
	_assert(int(r3["active_ring"]) == 3, "1600m must map to Ring 3 skyline_proxy")
	_assert(int(r4["active_ring"]) == 4, "3200m must map to Ring 4 horizon")

	# 2. Bidirectional hysteresis non-oscillation across 60/180/600/2500 m boundaries
	hlod.call("choose_ring", 0.5, 50.0, {"cell_id": "hyst_60", "ready": true})
	var osc_count: int = 0
	var last_ring: int = 0
	for step_d in [62.0, 58.0, 64.0, 59.0, 65.0, 57.0]:
		var res_h: Dictionary = hlod.call("choose_ring", 0.5, step_d, {"cell_id": "hyst_60", "ready": true})
		var cur_ring: int = int(res_h["active_ring"])
		if cur_ring != last_ring:
			osc_count += 1
			last_ring = cur_ring
	_assert(osc_count == 0, "hovering within +/-10% of 60m boundary must not oscillate")

	# Clearing +10% upper deadband (> 66m) demotes cleanly to Ring 1
	var demoted: Dictionary = hlod.call("choose_ring", 0.5, 72.0, {"cell_id": "hyst_60", "ready": true})
	_assert(int(demoted["active_ring"]) == 1 and bool(demoted["swapped"]), "crossing +10% hysteresis must demote to Ring 1")

	# Hovering near 180m boundary holds Ring 1
	var hold_180: Dictionary = hlod.call("choose_ring", 0.5, 190.0, {"cell_id": "hyst_60", "ready": true})
	_assert(int(hold_180["active_ring"]) == 1 and bool(hold_180["hysteresis_held"]), "190m within +10% of 180m must hold Ring 1")

	# 3. Double-buffered residency swap: never swap before ready == true
	hlod.call("choose_ring", 0.5, 40.0, {"cell_id": "dbl_buf", "ready": true})
	var unready_step: Dictionary = hlod.call("choose_ring", 0.5, 260.0, {"cell_id": "dbl_buf", "ready": false})
	_assert(int(unready_step["active_ring"]) == 0, "unready Ring 2 must hold active Ring 0")
	_assert(int(unready_step["pending_ring"]) == 2 and int(unready_step["prewarm_ring"]) == 2, "unready Ring 2 must stage pending and prewarm")
	_assert(not bool(unready_step["swapped"]), "unready ring must not report swapped")
	var ready_step: Dictionary = hlod.call("choose_ring", 0.5, 260.0, {"cell_id": "dbl_buf", "ready": true})
	_assert(int(ready_step["active_ring"]) == 2 and bool(ready_step["swapped"]), "ready Ring 2 must commit atomically")

	# 4. Occlusion culling flag
	var occ_step: Dictionary = hlod.call("choose_ring", 0.5, 120.0, {"cell_id": "occ_cell", "ready": true, "occluded": true})
	_assert(bool(occ_step["occluded"]) and not bool(occ_step["visible"]), "occluded cell must be culled from visibility")

	# 5. Camera-zoom physics isolation (zoom NEVER activates physics; real entity proximity DOES)
	var far_cell: Vector3 = Vector3(344.0, 136.0, -1120.0)
	var player_harbor: Array = [Vector3(0.0, 2.0, -8.0)]
	var zoom_wide: Dictionary = hlod.call("should_activate_physics", far_cell, player_harbor, 75.0)
	var zoom_tele: Dictionary = hlod.call("should_activate_physics", far_cell, player_harbor, 8.0)
	_assert(not bool(zoom_wide["active"]) and not bool(zoom_tele["active"]), "zooming FOV from 75 to 8 deg must NEVER activate distant physics")
	_assert(bool(zoom_tele["camera_fov_ignored"]), "physics check must report camera_fov_ignored")
	var npc_near: Array = [Vector3(0.0, 2.0, -8.0), Vector3(340.0, 136.0, -1100.0)]
	var near_res: Dictionary = hlod.call("should_activate_physics", far_cell, npc_near, 75.0)
	_assert(bool(near_res["active"]) and int(near_res["triggering_entity_index"]) == 1, "real NPC within radius must activate physics")

	# 6. VisibilityStream PVS (6 zones, 20 landmarks, occlusion, greybox placeholder, commit_swap)
	var load_res: Dictionary = stream.call("load_pilot_catalog")
	_assert(bool(load_res["ok"]) and int(load_res["zone_count"]) == 6 and int(load_res["landmark_count"]) == 20, "pilot catalog must expose 6 zones and 20 landmarks")
	var rampart_occ: Array = [{
		"id": "inner_rampart_blocker",
		"aabb": AABB(Vector3(-200.0, 0.0, -900.0), Vector3(800.0, 220.0, 40.0)),
	}]
	stream.call(
		"stage_frame",
		Vector3(0.0, 12.0, -8.0),
		Vector3(0.0, 0.0, -1.0),
		65.0,
		[Vector3(0.0, 2.0, -8.0)],
		{"L01": true, "L17": false},
		rampart_occ
	)
	var swap_res: Dictionary = stream.call("commit_swap")
	_assert(int(swap_res["front_count"]) == 20, "front_visible must track all 20 landmarks")
	_assert(int(swap_res["occluded_count"]) > 0, "rampart occluder must cull behind-wall landmarks")
	_assert(int(swap_res["ghost_count"]) == 0 and int(swap_res["missing_count"]) == 0 and int(swap_res["stale_flash_count"]) == 0, "zero ghosts, missing buildings, or stale flashes")
	var l01_front: Dictionary = stream.front_visible["L01"]
	_assert(bool(l01_front["physics_active"]), "L01 near player must have physics active")
	_assert(str((l01_front["placeholder"] as Dictionary).get("kind", "")) == "neutral_greybox_placeholder", "unsigned landmark must receive neutral greybox placeholder")

	# 7. Horizon independent extension across all 7 view cones with zero physics side effects
	var h_load: Dictionary = horizon.call("load_pilot_data")
	_assert(bool(h_load["ok"]) and int(h_load["view_cone_count"]) == 7, "horizon must load 7 pilot view cones")
	var all_cones: Dictionary = horizon.call("evaluate_all_view_cones", 20.0)
	_assert(bool(all_cones["ok"]) and int(all_cones["cone_count"]) == 7, "all 7 view cones must preserve target landmark silhouettes")
	_assert(not bool(all_cones["physics_activated"]), "horizon evaluation must never activate physics")
	var v1_cone: Dictionary = (all_cones["cones"] as Dictionary)["V1"]
	var v5_cone: Dictionary = (all_cones["cones"] as Dictionary)["V5"]
	_assert(not is_equal_approx(float(v1_cone["bearing_deg"]), float(v5_cone["bearing_deg"])), "V1 and V5 horizon cones must extend independently along distinct bearings")
	var l01_sil: Dictionary = horizon.call("get_landmark_silhouette", "L01")
	_assert(bool(l01_sil["arch_void_preserved"]) and int(l01_sil["window_band_count"]) == 4, "L01 silhouette must preserve arch void and 4 window bands")

	stream.call("cleanup")
	hlod.free()
	stream.free()
	horizon.free()

	if _failures.is_empty():
		print("PASS 409a 7")
		quit(0)
	else:
		print("FAIL 409a " + str(_failures.size()))
		quit(1)
