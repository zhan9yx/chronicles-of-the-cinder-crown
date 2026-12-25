extends SceneTree

## Headless Godot 4.7 Verification Suite for Strictly Authored Capital Masterplans (All 5/5 Capitals).
## Run:
##   godot --headless --path godot --script res://tests/v5_masterplan/headless_v5_capital_masterplan.gd
##
## Proves in live Godot 4.7 headless runtime:
##   1. `capitals_registry.v1.json` registers all 5 deterministic capitals as `authored_full`
##      with `proceduralFallbackAllowed == false` and `randomScatterAllowed == false`.
##   2. All 5 capital blueprints (Greyharbor, Morningstar/Dawncrest, Emeraldbough/Whitebirch,
##      Copperanvil/Ironvein, Ironthorn/Frostgate) load cleanly via `V5CapitalMasterplanLoader`,
##      enforce non-random authored bounds (`assert_no_procedural_fallback`), and pass full
##      runtime validation against `full_catalog_registry.json`.
##   3. Every capital mounts all districts, roads, plazas, >= 60 buildings, >= 120 props,
##      and 8 curated architectural/player-eye Camera3D nodes in `build_masterplan_scene()`.
##   4. Negative checks confirm procedural fallback mutations are rejected.
##   5. Clean teardown across all 5 mounted capitals leaves `orphan_delta == 0`.

const Loader = preload("res://scripts/v5_capital_masterplan_loader.gd")

var _checks: int = 0
var _errors: int = 0


func _initialize() -> void:
	call_deferred("_run")


func _check(ok: bool, msg: String) -> void:
	_checks += 1
	if not ok:
		_errors += 1
		push_error("V5_MASTERPLAN FAIL: " + msg)


func _run() -> void:
	_check(DisplayServer.get_name() == "headless", "must execute in headless mode only")
	var orphan_base: int = Node.get_orphan_node_ids().size()

	# 1. Verify 5-capital registry
	var registry: Dictionary = Loader.load_capitals_registry()
	_check(not registry.is_empty(), "capitals_registry.v1.json loaded")
	var caps: Array = registry.get("capitals", []) as Array
	_check(caps.size() == 5, "registry indexes all 5 deterministic capitals (got %d)" % caps.size())

	var cat: Dictionary = Loader.load_catalog_index()
	_check(cat.size() >= 2500, "full_catalog_registry.json indexed >= 2500 entries (got %d)" % cat.size())

	var total_buildings: int = 0
	var total_props: int = 0
	var total_cameras: int = 0
	var capitals_passed: int = 0

	# 2. Validate & mount ALL 5/5 capitals
	for c_raw: Variant in caps:
		var cap := c_raw as Dictionary
		var cid := str(cap.get("cityId", ""))
		var bp_rel := "../" + str(cap.get("blueprintPath", ""))
		_check(not bool(cap.get("proceduralFallbackAllowed", true)), "capital %s forbids proceduralFallbackAllowed" % cid)
		_check(not bool(cap.get("randomScatterAllowed", true)), "capital %s forbids randomScatterAllowed" % cid)
		_check(str(cap.get("status", "")) == "authored_full", "capital %s status is authored_full (got %s)" % [cid, str(cap.get("status", ""))])

		var mp: Dictionary = Loader.load_masterplan(bp_rel)
		_check(not mp.is_empty(), "%s blueprint loaded (%s)" % [cid, bp_rel])
		if mp.is_empty():
			continue
		_check(str(mp.get("cityId", "")) == cid, "%s cityId parity" % cid)
		_check(not bool(mp.get("proceduralFallbackAllowed", true)), "%s proceduralFallbackAllowed == false" % cid)
		_check(not bool(mp.get("randomScatterAllowed", true)), "%s randomScatterAllowed == false" % cid)

		# Bounds & non-random enforcement check at capital center vs wilderness
		var wc: Array = cap.get("worldCenterXZ", [0.0, 0.0]) as Array
		var inside_chk: Dictionary = Loader.assert_no_procedural_fallback(Vector2(float(wc[0]), float(wc[1])), mp)
		_check(bool(inside_chk.get("inside_masterplan_bounds", false)), "%s worldCenterXZ lies inside masterplanBoundsXZ" % cid)
		_check(not bool(inside_chk.get("procedural_generation_allowed", true)), "%s forbids procedural inside bounds" % cid)
		_check(not bool(inside_chk.get("random_scatter_allowed", true)), "%s forbids random scatter inside bounds" % cid)
		_check(bool(inside_chk.get("strict_authored_enforced", false)), "%s enforces strict authored mode" % cid)

		var outside_chk: Dictionary = Loader.assert_no_procedural_fallback(Vector2(-1660.0, -590.0), mp)
		_check(not bool(outside_chk.get("inside_masterplan_bounds", true)), "wilderness lies outside %s masterplanBoundsXZ" % cid)

		var audit: Dictionary = Loader.validate_masterplan(mp, cat)
		var audit_ok := bool(audit.get("ok", false))
		_check(audit_ok, "%s validate_masterplan() ok=true (errors=%s)" % [cid, str(audit.get("errors", []))])
		_check(int(audit.get("districts", 0)) >= 6, "%s districts >= 6 (got %d)" % [cid, int(audit.get("districts", 0))])
		_check(int(audit.get("roads", 0)) >= 10, "%s roads >= 10 (got %d)" % [cid, int(audit.get("roads", 0))])
		_check(int(audit.get("plazas", 0)) >= 2, "%s plazas >= 2 (got %d)" % [cid, int(audit.get("plazas", 0))])
		_check(int(audit.get("buildings", 0)) >= 60, "%s buildings >= 60 (got %d)" % [cid, int(audit.get("buildings", 0))])
		_check(int(audit.get("props", 0)) >= 120, "%s props >= 120 (got %d)" % [cid, int(audit.get("props", 0))])
		_check(int(audit.get("cameras", 0)) == 8, "%s cameras == 8 (got %d)" % [cid, int(audit.get("cameras", 0))])
		_check(int(audit.get("building_overlaps", -1)) == 0, "%s building_overlaps == 0" % cid)
		_check(int(audit.get("road_intrusions", -1)) == 0, "%s road_intrusions == 0" % cid)
		_check(int(audit.get("prop_violations", -1)) == 0, "%s prop_violations == 0" % cid)
		_check(int(audit.get("doorway_obstructions", -1)) == 0, "%s doorway_obstructions == 0" % cid)
		_check(int(audit.get("plaza_ring_intrusions", -1)) == 0, "%s plaza_ring_intrusions == 0" % cid)
		_check(int(audit.get("camera_obstructions", -1)) == 0, "%s camera_obstructions == 0" % cid)

		if audit_ok:
			capitals_passed += 1
		total_buildings += int(audit.get("buildings", 0))
		total_props += int(audit.get("props", 0))
		total_cameras += int(audit.get("cameras", 0))

		# 3. Verify curated cameras helper
		var cams: Array[Dictionary] = Loader.get_masterplan_cameras(mp)
		_check(cams.size() == 8, "%s get_masterplan_cameras() returns 8 curated views" % cid)
		for cam: Dictionary in cams:
			var eye: Vector3 = cam.eye as Vector3
			var tgt: Vector3 = cam.target as Vector3
			_check(eye.distance_to(tgt) >= 10.0, "%s camera %s focal distance >= 10m" % [cid, str(cam.id)])
			_check((cam.verification_focus as Array).size() >= 2, "%s camera %s declares verificationFocus tags" % [cid, str(cam.id)])

		# 4. Mount deterministic preview scene & inspect hierarchy
		var scene_root: Node3D = Loader.build_masterplan_scene(mp, {"with_preview_meshes": true})
		_check(scene_root != null, "%s build_masterplan_scene() returned valid Node3D" % cid)
		if scene_root != null:
			root.add_child(scene_root)
			_check(not bool(scene_root.get_meta("procedural_fallback_allowed", true)), "%s scene root meta locks procedural_fallback_allowed=false" % cid)
			_check(not bool(scene_root.get_meta("random_scatter_allowed", true)), "%s scene root meta locks random_scatter_allowed=false" % cid)
			var d_node: Node = scene_root.get_node_or_null("Districts")
			var r_node: Node = scene_root.get_node_or_null("Roads")
			var pl_node: Node = scene_root.get_node_or_null("Plazas")
			var b_node: Node = scene_root.get_node_or_null("Buildings")
			var p_node: Node = scene_root.get_node_or_null("Props")
			var c_node: Node = scene_root.get_node_or_null("MasterplanCameras")
			_check(d_node != null and d_node.get_child_count() == int(audit.get("districts", 0)), "%s Districts subtree matches" % cid)
			_check(r_node != null and r_node.get_child_count() == int(audit.get("roads", 0)), "%s Roads subtree matches" % cid)
			_check(pl_node != null and pl_node.get_child_count() == int(audit.get("plazas", 0)), "%s Plazas subtree matches" % cid)
			_check(b_node != null and b_node.get_child_count() == int(audit.get("buildings", 0)), "%s Buildings subtree matches" % cid)
			_check(p_node != null and p_node.get_child_count() == int(audit.get("props", 0)), "%s Props subtree matches" % cid)
			_check(c_node != null and c_node.get_child_count() == 8, "%s MasterplanCameras mounts 8 Camera3D nodes" % cid)
			if c_node != null:
				for child: Node in c_node.get_children():
					_check(child is Camera3D, "%s camera child %s is Camera3D" % [cid, child.name])
					if child is Camera3D:
						var c3 := child as Camera3D
						_check(c3.fov >= 45.0 and c3.fov <= 80.0, "%s camera %s fov in [45, 80]" % [cid, c3.name])
			root.remove_child(scene_root)
			scene_root.free()

		# 5. Negative guard check: tampered masterplan with proceduralFallbackAllowed=true must fail
		var bad_mp: Dictionary = mp.duplicate(true)
		bad_mp["proceduralFallbackAllowed"] = true
		var bad_audit: Dictionary = Loader.validate_masterplan(bad_mp, cat)
		_check(not bool(bad_audit.get("ok", true)), "%s validate_masterplan() rejects proceduralFallbackAllowed=true" % cid)

	_check(capitals_passed == 5, "all 5/5 capitals passed full Godot headless verification (passed=%d)" % capitals_passed)

	var orphan_delta: int = Node.get_orphan_node_ids().size() - orphan_base
	_check(orphan_delta == 0, "zero orphan nodes leaked on teardown (delta=%d)" % orphan_delta)

	print("V5_CAPITAL_MASTERPLAN capitals=%d/5 checks=%d failures=%d total_buildings=%d total_props=%d total_cameras=%d orphan_delta=%d" % [
		capitals_passed,
		_checks,
		_errors,
		total_buildings,
		total_props,
		total_cameras,
		orphan_delta,
	])
	quit(1 if _errors > 0 else 0)
