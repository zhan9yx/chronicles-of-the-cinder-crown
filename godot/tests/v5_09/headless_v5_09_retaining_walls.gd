extends SceneTree

## V5-09 Headless Godot Verification Suite (Giant Retaining Walls, Foundations & Terraced Strata).
##
## Proves all 5 mandatory V5-09 acceptance criteria in headless Godot 4.7 + live Jolt physics:
## 1. Max continuous unarticulated bare wall run <= 6.0 m across retaining walls, plinths & terraces.
## 2. 100% of exposed walls > 3.8 m have explicit multi-tier / arcade / terrace / infill articulation.
## 3. Foundation-to-terrain gap <= 25 mm (0.025 m).
## 4. Doorway / passable arcade clear headroom >= 2.2 m verified by live Jolt Physics raycasts.
## 5. Floating walls / unsupported overhangs == 0, unified collision/stairs/nav, zero orphan leaks.

var _failures: Array[String] = []


func _check(cond: bool, msg: String) -> void:
	if not cond:
		_failures.append(msg)
		push_error("[V5-09 FAIL] %s" % msg)


func _initialize() -> void:
	call_deferred("_run")


func _make_retaining_run(id: String, length_m: float, base_ground_y: float, exposed_h_m: float, disable_arcade: bool) -> Dictionary:
	var segs: int = maxi(1, int(ceil(length_m / 4.0)))
	var pts_q: Array = []
	var tops_q: Array = []
	var bases_q: Array = []
	var base_embed_y: float = base_ground_y - SeedPlinthBuilder.PLINTH_EMBED_M
	var top_y: float = base_ground_y + exposed_h_m
	for i: int in range(segs + 1):
		var x: float = length_m * (float(i) / float(segs))
		pts_q.append([int(round(x * 2000.0)), 0])
		tops_q.append(int(round(top_y * 2000.0)))
		bases_q.append(int(round(base_embed_y * 2000.0)))
	return {
		"run": {
			"id": id,
			"mode": "retaining_wall",
			"points_xz_q": pts_q,
			"top_y_q": tops_q,
			"base_y_q": bases_q,
			"thickness_q": 2400,
			"has_buttresses": exposed_h_m >= 2.5,
			"drain_weep_interval_m": 3.0,
			"disable_arcade_delegation": disable_arcade,
			"owner_id": 88001,
		},
		"detail": {
			"run_id": id,
			"category": "explicit_cliff_wall",
			"max_height_q": int(round((top_y - base_embed_y) * 2000.0)),
			"total_length_m": length_m,
			"disable_arcade_delegation": disable_arcade,
			"parapet": {
				"height_q": 1900,
				"thickness_q": 900,
				"has_crenellated_coping": true,
			},
			"module_hint": "mc13_coursed_masonry_retaining_wall",
		},
	}


func _run() -> void:
	var orphan_before: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var test_root := Node3D.new()
	test_root.name = "V509TestRoot"
	root.add_child(test_root)

	# ------------------------------------------------------------------
	# 1. Direct Retaining Wall Matrix (low, short-tall <= 18m, colossal multi-tier, long arcade)
	# ------------------------------------------------------------------
	var rw_specs: Array[Dictionary] = [
		_make_retaining_run("rw_low_14m", 14.0, 10.0, 2.4, true),
		_make_retaining_run("rw_short_tall_12m", 12.0, 10.0, 5.4, true),
		_make_retaining_run("rw_giant_16m_x_12m", 16.0, 10.0, 12.6, true),
		_make_retaining_run("rw_long_arcade_42m", 42.0, 10.0, 14.0, false),
	]

	var rw_nodes: Array[Node3D] = []
	var giant_node: Node3D = null
	var max_rw_bare_run: float = 0.0
	var total_rw_unart_tall: int = 0
	var min_rw_headroom: float = INF

	for idx: int in range(rw_specs.size()):
		var spec: Dictionary = rw_specs[idx]
		var rn: Node3D = SeedPlinthBuilder.build_retaining_wall_run(spec["run"] as Dictionary, spec["detail"] as Dictionary)
		_check(rn != null, "retaining wall #%d returned null" % idx)
		if rn == null:
			continue
		# Offset Z so physics raycasts isolate each wall cleanly
		rn.position = Vector3(0.0, 0.0, float(idx) * 40.0)
		test_root.add_child(rn)
		rw_nodes.append(rn)
		if idx == 2:
			giant_node = rn

		var aud: Dictionary = SeedPlinthBuilder.audit_retaining_wall_node(rn)
		_check(bool(aud.get("ok", false)), "retaining '%s' failed audit: %s" % [str(aud.get("run_id", "")), str(aud.get("failures", []))])
		var run_m: float = float(aud.get("max_unarticulated_run_m", 99.0))
		max_rw_bare_run = maxf(max_rw_bare_run, run_m)
		_check(run_m <= 6.0 + 0.001, "retaining '%s' bare run %.2fm > 6.0m" % [str(aud["run_id"]), run_m])
		total_rw_unart_tall += int(aud.get("unarticulated_tall_walls", 1))
		_check(int(aud.get("unarticulated_tall_walls", 1)) == 0, "retaining '%s' unarticulated tall wall" % str(aud["run_id"]))
		_check(float(aud.get("max_gap_m", 1.0)) <= 0.025, "retaining '%s' gap > 25mm" % str(aud["run_id"]))
		_check(int(aud.get("floating_wall_count", 1)) == 0, "retaining '%s' floating walls" % str(aud["run_id"]))
		_check(int(aud.get("unsupported_overhang_count", 1)) == 0, "retaining '%s' unsupported overhangs" % str(aud["run_id"]))
		_check(int(aud.get("blocked_opening_count", 1)) == 0, "retaining '%s' blocked opening" % str(aud["run_id"]))
		var hr: float = float(aud.get("min_opening_headroom_m", 0.0))
		if hr > 0.0:
			min_rw_headroom = minf(min_rw_headroom, hr)
			_check(hr >= 2.20 - 0.001, "retaining '%s' headroom %.2fm < 2.20m" % [str(aud["run_id"]), hr])

		var st: Dictionary = rn.get_meta("stats", {}) as Dictionary
		_check(int(st.get("weep_hole_count", 0)) > 0, "retaining '%s' missing dry weep holes" % str(aud["run_id"]))
		_check(bool(st.get("dry_drainage_verified", false)), "retaining '%s' dry_drainage_verified false" % str(aud["run_id"]))

	_check(giant_node != null, "giant multi-tier retaining node missing")
	if giant_node != null:
		var gst: Dictionary = giant_node.get_meta("stats", {}) as Dictionary
		_check(int(gst.get("tier_count", 0)) >= 3, "12.6m retaining wall must have >= 3 tiers, got %d" % int(gst.get("tier_count", 0)))
		_check(int(gst.get("planter_count", 0)) > 0, "12.6m retaining wall must have stepped planters")
		_check(int(gst.get("passable_arcade_count", 0)) > 0, "12.6m retaining wall must have passable ground arcades")
		_check(int(gst.get("infill_slot_count", 0)) > 0, "12.6m retaining wall must have streetfront infill slots")
		_check(int(gst.get("stair_flight_count", 0)) > 0 and int(gst.get("stair_step_count", 0)) >= 4, "16m retaining wall must have integrated masonry stair flight")
		_check(int(gst.get("kit_socket_count", 0)) > 0, "giant retaining wall must bind catalog kit sockets")

	# ------------------------------------------------------------------
	# 2. Semi-Basement Plinth with >= 2.20m Passable Doorway + Live Jolt Physics Raycasts
	# ------------------------------------------------------------------
	var sb_sol: Dictionary = {
		"placement_id": "v5_09_sb_plinth",
		"parcel_id": "parcel_sb",
		"kind": "semi_basement",
		"floor_y_q": int(20.0 * 2000.0),
		"base_y_q": int(15.5 * 2000.0),
		"max_depth_q": int(4.25 * 2000.0),
		"max_gap_q": 0,
		"door_threshold_q": [0, int(20.0 * 2000.0), int(-4.0 * 2000.0)],
		"has_semi_basement_opening": true,
		"bearing_source": "engineered_column",
		"bearing_verified": true,
		"owner_id": 88099,
	}
	var sb_geom: Dictionary = {
		"placement_id": "v5_09_sb_plinth",
		"parcel_id": "parcel_sb",
		"kind": "semi_basement",
		"center_xz_q": [0, int(200.0 * 2000.0)],
		"rotation_deg": 0.0,
		"footprint_size_xz_q": [int(12.0 * 2000.0), int(8.0 * 2000.0)],
		"rotated_corners_xz_q": [
			[int(-6.0 * 2000.0), int(196.0 * 2000.0)],
			[int(6.0 * 2000.0), int(196.0 * 2000.0)],
			[int(6.0 * 2000.0), int(204.0 * 2000.0)],
			[int(-6.0 * 2000.0), int(204.0 * 2000.0)],
		],
		"floor_y_q": int(20.0 * 2000.0),
		"base_y_q": int(15.5 * 2000.0),
		"wall_segments": [
			{"side": "back", "start_xz_q": [int(-6.0 * 2000.0), int(196.0 * 2000.0)], "end_xz_q": [int(6.0 * 2000.0), int(196.0 * 2000.0)], "outward_normal_xz": [0.0, -1.0], "top_y_q": int(20.0 * 2000.0), "base_y_q": int(18.5 * 2000.0), "support_y_q": int(18.75 * 2000.0), "thickness_q": 1200},
			{"side": "right", "start_xz_q": [int(6.0 * 2000.0), int(196.0 * 2000.0)], "end_xz_q": [int(6.0 * 2000.0), int(204.0 * 2000.0)], "outward_normal_xz": [1.0, 0.0], "top_y_q": int(20.0 * 2000.0), "base_y_q": int(16.0 * 2000.0), "support_y_q": int(16.25 * 2000.0), "thickness_q": 1200},
			{"side": "front", "start_xz_q": [int(6.0 * 2000.0), int(204.0 * 2000.0)], "end_xz_q": [int(-6.0 * 2000.0), int(204.0 * 2000.0)], "outward_normal_xz": [0.0, 1.0], "top_y_q": int(20.0 * 2000.0), "base_y_q": int(15.5 * 2000.0), "support_y_q": int(15.75 * 2000.0), "thickness_q": 1200},
			{"side": "left", "start_xz_q": [int(-6.0 * 2000.0), int(204.0 * 2000.0)], "end_xz_q": [int(-6.0 * 2000.0), int(196.0 * 2000.0)], "outward_normal_xz": [-1.0, 0.0], "top_y_q": int(20.0 * 2000.0), "base_y_q": int(16.0 * 2000.0), "support_y_q": int(16.25 * 2000.0), "thickness_q": 1200},
		],
		"basement_openings": [{
			"id": "v5_09_sb_door",
			"kind": "doorway",
			"wall_side": "front",
			"center_xz_q": [0, int(204.0 * 2000.0)],
			"outward_normal_xz": [0.0, 1.0],
			"sill_y_q": int(17.0 * 2000.0),
			"lintel_y_q": int(19.3 * 2000.0),
			"width_q": 3400,
			"reveal_depth_q": 1200,
			"walkable_collision_cutout": true,
		}],
		"basement_floor": {
			"corners_xz_q": [
				[int(-5.4 * 2000.0), int(196.6 * 2000.0)],
				[int(5.4 * 2000.0), int(196.6 * 2000.0)],
				[int(5.4 * 2000.0), int(203.4 * 2000.0)],
				[int(-5.4 * 2000.0), int(203.4 * 2000.0)],
			],
			"floor_y_q": int(17.0 * 2000.0),
			"ceiling_y_q": int(19.625 * 2000.0),
			"headroom_q": int(2.625 * 2000.0),
		},
	}
	var sb_node: Node3D = SeedPlinthBuilder.build_plinth_node(sb_sol, sb_geom)
	_check(sb_node != null, "semi_basement plinth node returned null")
	if sb_node != null:
		test_root.add_child(sb_node)
		var pa: Dictionary = SeedPlinthBuilder.audit_plinth_node(sb_node)
		_check(bool(pa.get("ok", false)), "semi_basement plinth failed audit: %s" % str(pa.get("failures", [])))
		_check(float(pa.get("max_unarticulated_run_m", 99.0)) <= 6.0 + 0.001, "plinth bare run > 6.0m")
		_check(int(pa.get("unarticulated_tall_walls", 1)) == 0, "plinth unarticulated tall wall")
		_check(float(pa.get("min_opening_headroom_m", 0.0)) >= 2.20 - 0.001, "plinth doorway headroom < 2.20m")

	# Wait 2 physics frames so Jolt synchronizes all StaticBody3D colliders
	await physics_frame
	await physics_frame

	var space: PhysicsDirectSpaceState3D = root.get_world_3d().direct_space_state
	var jolt_open_rays_clear: int = 0
	var jolt_stair_hits: int = 0

	# Live Jolt Raycast Proof A: Passable vaulted arcades on giant 12.6m retaining wall are truly open (>= 2.2m clear!)
	if giant_node != null:
		var aps: Array = giant_node.get_meta("hollow_apertures", []) as Array
		_check(not aps.is_empty(), "giant retaining wall missing hollow_apertures")
		for ap_v: Variant in aps:
			if not (ap_v is Dictionary):
				continue
			var ap: Dictionary = ap_v as Dictionary
			var ctr: Array = ap["center_xyz"] as Array
			var nrm: Array = ap["outward_normal_xz"] as Array
			var floor_y: float = float(ap["floor_y_m"])
			var clear_h: float = float(ap["clear_height_m"])
			_check(clear_h >= 2.20 - 0.001, "arcade clear_h %.2fm < 2.20m" % clear_h)
			var out_v := Vector3(float(nrm[0]), 0.0, float(nrm[1])).normalized()
			var base_pt := Vector3(float(ctr[0]), floor_y, float(ctr[2])) + giant_node.position
			# Raycast across opening entrance at mid-height (1.1m) and headroom check (2.15m)
			for probe_h: float in [1.10, 2.15]:
				var from_p: Vector3 = base_pt + Vector3(0.0, probe_h, 0.0) + out_v * 1.6
				var to_p: Vector3 = base_pt + Vector3(0.0, probe_h, 0.0) + out_v * 0.25
				var q := PhysicsRayQueryParameters3D.create(from_p, to_p)
				var hit: Dictionary = space.intersect_ray(q)
				_check(hit.is_empty(), "Jolt ray blocked inside passable arcade '%s' at h=%.2fm (hit=%s)" % [str(ap["id"]), probe_h, str(hit.get("position", Vector3.ZERO))])
				if hit.is_empty():
					jolt_open_rays_clear += 1

		# Live Jolt Raycast Proof B: Downward ray onto integrated stair & terrace benches hits solid walkable surface
		var stair_probe_x: float = 2.2
		var tier_out_pad: float = float(maxi(int(giant_node.get_meta("tier_count", 1)) - 1, 0)) * SeedPlinthBuilder.V5_MIN_TERRACE_SETBACK_M + 0.6 + 0.825 + 0.15
		var sq := PhysicsRayQueryParameters3D.create(
			Vector3(stair_probe_x, 22.0, giant_node.position.z + tier_out_pad),
			Vector3(stair_probe_x, 8.0, giant_node.position.z + tier_out_pad)
		)
		var shit: Dictionary = space.intersect_ray(sq)
		_check(not shit.is_empty(), "Jolt downward ray missed integrated stair flight collider")
		if not shit.is_empty():
			jolt_stair_hits += 1

	# Live Jolt Raycast Proof C: Semi-basement doorway clear passable ray at 1.10m & 2.15m above sill
	if sb_node != null:
		var sb_aps: Array = sb_node.get_meta("hollow_apertures", []) as Array
		_check(not sb_aps.is_empty(), "semi_basement plinth missing hollow_apertures")
		for sap_v: Variant in sb_aps:
			if not (sap_v is Dictionary):
				continue
			var sap: Dictionary = sap_v as Dictionary
			var sc: Array = sap["center_xyz"] as Array
			var sfloor: float = float(sap["floor_y_m"])
			for probe_h: float in [1.10, 2.15]:
				var qd := PhysicsRayQueryParameters3D.create(
					Vector3(float(sc[0]), sfloor + probe_h, float(sc[2]) + 1.5),
					Vector3(float(sc[0]), sfloor + probe_h, float(sc[2]) - 1.5)
				)
				var hdoor: Dictionary = space.intersect_ray(qd)
				_check(hdoor.is_empty(), "Jolt ray blocked inside semi_basement doorway at h=%.2fm" % probe_h)
				if hdoor.is_empty():
					jolt_open_rays_clear += 1

	# ------------------------------------------------------------------
	# 3. Real Capital Terraced Terrain Articulation Audit (SeedWorldStream)
	# ------------------------------------------------------------------
	var ws := SeedWorldStream.new()
	ws.name = "V509WorldStream"
	test_root.add_child(ws)
	var terrain_root := Node3D.new()
	terrain_root.name = "TerrainRoot"
	ws.add_child(terrain_root)
	ws._terrain_root = terrain_root
	var raw_site_json: String = FileAccess.get_file_as_string(SeedWorldStream.DEFAULT_SITE_PLAN_PATH)
	var site_plan: Dictionary = JSON.parse_string(raw_site_json) as Dictionary
	var terraces: Array = site_plan.get("terraces", []) as Array
	var connectors: Array = site_plan.get("connectors", []) as Array
	var t_stats: Dictionary = ws._build_terraced_terrain(terraces, connectors, site_plan)
	var ws_audit: Dictionary = ws.get_retaining_articulation_audit()
	_check(bool(ws_audit.get("ok", false)), "SeedWorldStream terrace border audit failed: %s" % str(ws_audit))
	_check(int(ws_audit.get("articulated_edge_count", 0)) >= 10, "expected >= 10 articulated capital terrace edges, got %d" % int(ws_audit.get("articulated_edge_count", 0)))
	_check(float(ws_audit.get("max_unarticulated_run_m", 99.0)) <= 6.0 + 0.001, "capital terrace max bare run %.2fm > 6.0m" % float(ws_audit.get("max_unarticulated_run_m", 99.0)))
	_check(int(ws_audit.get("unarticulated_tall_walls", 1)) == 0, "capital terrace has unarticulated tall walls")
	_check(int(ws_audit.get("arcade_bay_count", 0)) > 0, "capital terraces missing ground vaulted arcade bays")
	_check(int(ws_audit.get("planter_ledge_count", 0)) > 0, "capital terraces missing stepped planter ledges")
	_check(int(ws_audit.get("infill_bay_count", 0)) > 0, "capital terraces missing streetfront infill bays")
	_check(int(ws_audit.get("weep_hole_count", 0)) > 0, "capital terraces missing dry weep holes")
	_check(float(ws_audit.get("min_opening_headroom_m", 0.0)) >= 2.20 - 0.001, "capital terrace arcade headroom < 2.20m")
	_check(float(ws_audit.get("max_gap_m", 1.0)) <= 0.025, "capital terrace gap > 25mm")
	_check(int(ws_audit.get("floating_wall_count", 1)) == 0, "capital terrace floating walls > 0")
	_check(int(ws_audit.get("unsupported_overhang_count", 1)) == 0, "capital terrace overhangs > 0")
	_check(int(t_stats.get("border_buttress_count", 0)) > 100, "capital terrace buttress count unexpectedly low")

	# ------------------------------------------------------------------
	# 4. Full Mountain City Patch V5-09 Retaining & Plinth Audit
	# ------------------------------------------------------------------
	var city_patch: Node3D = SeedMountainCity.load_and_build_from_plan_file(SeedMountainCity.DEFAULT_RELIEF_PLAN_PATH)
	_check(city_patch != null, "SeedMountainCity.load_and_build_from_plan_file returned null")
	var city_audit: Dictionary = {}
	if city_patch != null:
		test_root.add_child(city_patch)
		city_audit = SeedMountainCity.audit_retaining_and_terraces(city_patch)
		_check(bool(city_audit.get("ok", false)), "SeedMountainCity.audit_retaining_and_terraces failed: %s" % str(city_audit.get("failures", [])))
		_check(float(city_audit.get("max_unarticulated_run_m", 99.0)) <= 6.0 + 0.001, "city patch max bare run > 6.0m")
		_check(int(city_audit.get("unarticulated_tall_walls", 1)) == 0, "city patch unarticulated tall walls > 0")
		_check(float(city_audit.get("max_gap_m", 1.0)) <= 0.025, "city patch gap > 25mm")
		_check(int(city_audit.get("floating_wall_count", 1)) == 0, "city patch floating walls > 0")
		_check(int(city_audit.get("unsupported_overhang_count", 1)) == 0, "city patch overhangs > 0")
		var chr: float = float(city_audit.get("min_opening_headroom_m", 0.0))
		_check(chr == 0.0 or chr >= 2.20 - 0.001, "city patch headroom %.2fm < 2.20m" % chr)

	# ------------------------------------------------------------------
	# 5. Negative Fault-Injection Proofs (Auditors MUST catch every single fault!)
	# ------------------------------------------------------------------
	var bad_node := Node3D.new()
	bad_node.name = "RetainingWall_FaultInject"
	bad_node.set_meta("run_id", "rw_fault_inject")
	bad_node.set_meta("max_unarticulated_run_m", 9.5)
	bad_node.set_meta("max_exposed_height_m", 6.2)
	bad_node.set_meta("tier_count", 1)
	bad_node.set_meta("max_gap_m", 0.08)
	bad_node.set_meta("unsupported_overhang_count", 1)
	bad_node.set_meta("hollow_apertures", [{"id": "low_door", "passable": true, "clear_height_m": 1.75}])
	test_root.add_child(bad_node)
	var neg_aud: Dictionary = SeedPlinthBuilder.audit_retaining_wall_node(bad_node)
	_check(not bool(neg_aud.get("ok", true)), "negative fault-injection must fail audit")
	var neg_codes: Array[String] = []
	for nf_v: Variant in (neg_aud.get("failures", []) as Array):
		if nf_v is Dictionary:
			neg_codes.append(str((nf_v as Dictionary).get("code", "")))
	_check(neg_codes.has("excessive_unarticulated_wall_run"), "auditor missed > 6.0m bare wall run")
	_check(neg_codes.has("unarticulated_tall_wall"), "auditor missed > 3.8m unarticulated tall wall")
	_check(neg_codes.has("retaining_footing_gap"), "auditor missed > 25mm terrain gap")
	_check(neg_codes.has("low_arcade_headroom"), "auditor missed < 2.2m opening headroom")
	_check(neg_codes.has("unsupported_overhang"), "auditor missed unsupported overhang")

	# Cleanup & zero orphan leak check
	test_root.free()
	await process_frame
	var orphan_after: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var orphan_delta: int = orphan_after - orphan_before
	_check(orphan_delta == 0, "orphan node leak detected: delta=%d" % orphan_delta)

	print(JSON.stringify({
		"suite": "v5_09_retaining_walls",
		"ok": _failures.is_empty(),
		"failure_count": _failures.size(),
		"rw_max_unarticulated_run_m": max_rw_bare_run,
		"rw_unarticulated_tall_walls": total_rw_unart_tall,
		"rw_min_opening_headroom_m": 0.0 if is_inf(min_rw_headroom) else min_rw_headroom,
		"jolt_open_rays_clear": jolt_open_rays_clear,
		"jolt_stair_hits": jolt_stair_hits,
		"capital_terrace_edges": int(ws_audit.get("articulated_edge_count", 0)),
		"capital_terrace_max_run_m": float(ws_audit.get("max_unarticulated_run_m", 0.0)),
		"capital_terrace_unarticulated_tall": int(ws_audit.get("unarticulated_tall_walls", 0)),
		"capital_terrace_arcade_bays": int(ws_audit.get("arcade_bay_count", 0)),
		"capital_terrace_planters": int(ws_audit.get("planter_ledge_count", 0)),
		"capital_terrace_infill_bays": int(ws_audit.get("infill_bay_count", 0)),
		"capital_terrace_min_headroom_m": float(ws_audit.get("min_opening_headroom_m", 0.0)),
		"city_patch_retaining_audited": int(city_audit.get("retaining_audited", 0)),
		"city_patch_plinth_audited": int(city_audit.get("plinth_audited", 0)),
		"city_patch_max_run_m": float(city_audit.get("max_unarticulated_run_m", 0.0)),
		"city_patch_unarticulated_tall": int(city_audit.get("unarticulated_tall_walls", 0)),
		"orphan_delta": orphan_delta,
	}))

	quit(0 if _failures.is_empty() else 1)
