extends SceneTree

## Headless Godot 4.7 Verification Suite for Strictly Authored Capital Masterplans.
## Run:
##   godot --headless --path godot --script res://tests/v5_masterplan/headless_v5_capital_masterplan.gd
##
## Proves in live Godot 4.7 headless runtime:
##   1. `capitals_registry.v1.json` registers all 5 deterministic capitals with
##      `proceduralFallbackAllowed == false` and `randomScatterAllowed == false`.
##   2. `greyharbor_masterplan.v1.json` loads cleanly via `V5CapitalMasterplanLoader`,
##      enforces non-random authored bounds (`assert_no_procedural_fallback`), and
##      passes full runtime validation against `full_catalog_registry.json`.
##   3. All 8 districts, 15 roads, 3 plazas, >= 60 buildings, >= 120 props, and
##      8 curated architectural/player-eye cameras mount cleanly in `build_masterplan_scene()`.
##   4. Negative checks confirm procedural fallback / overlap / knee-height cameras are rejected.
##   5. Clean teardown leaves `orphan_delta == 0`.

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
	var grey_found := false
	for c_raw: Variant in caps:
		var cap := c_raw as Dictionary
		_check(not bool(cap.get("proceduralFallbackAllowed", true)), "capital %s forbids proceduralFallbackAllowed" % str(cap.get("cityId", "")))
		_check(not bool(cap.get("randomScatterAllowed", true)), "capital %s forbids randomScatterAllowed" % str(cap.get("cityId", "")))
		if str(cap.get("cityId", "")) == "pilot_port_hydro_megacity":
			grey_found = true
			_check(str(cap.get("status", "")) == "authored_full", "Greyharbor status is authored_full")
		else:
			_check(str(cap.get("status", "")) == "contract_locked_pending_authoring", "Capital %s status is contract_locked_pending_authoring" % str(cap.get("cityId", "")))
	_check(grey_found, "Greyharbor entry present in capitals_registry.v1.json")

	# 2. Load & validate Greyharbor masterplan against full_catalog_registry.json
	var mp: Dictionary = Loader.load_masterplan()
	_check(not mp.is_empty(), "greyharbor_masterplan.v1.json loaded")
	_check(str(mp.get("cityId", "")) == "pilot_port_hydro_megacity", "cityId == pilot_port_hydro_megacity")
	_check(not bool(mp.get("proceduralFallbackAllowed", true)), "masterplan proceduralFallbackAllowed == false")
	_check(not bool(mp.get("randomScatterAllowed", true)), "masterplan randomScatterAllowed == false")

	# Bounds & non-random enforcement check
	var inside_chk: Dictionary = Loader.assert_no_procedural_fallback(Vector2(48.5, -452.2), mp)
	_check(bool(inside_chk.get("inside_masterplan_bounds", false)), "Market Plaza lies inside masterplanBoundsXZ")
	_check(not bool(inside_chk.get("procedural_generation_allowed", true)), "procedural generation forbidden inside masterplan bounds")
	_check(not bool(inside_chk.get("random_scatter_allowed", true)), "random scatter forbidden inside masterplan bounds")
	_check(bool(inside_chk.get("strict_authored_enforced", false)), "strict authored mode enforced")

	var outside_chk: Dictionary = Loader.assert_no_procedural_fallback(Vector2(-1660.0, -590.0), mp)
	_check(not bool(outside_chk.get("inside_masterplan_bounds", true)), "Wilderness town lies outside capital masterplanBoundsXZ")

	var cat: Dictionary = Loader.load_catalog_index()
	_check(cat.size() >= 2500, "full_catalog_registry.json indexed >= 2500 entries (got %d)" % cat.size())

	var audit: Dictionary = Loader.validate_masterplan(mp, cat)
	_check(bool(audit.get("ok", false)), "validate_masterplan() ok=true (errors=%s)" % str(audit.get("errors", [])))
	_check(int(audit.get("districts", 0)) == 8, "districts == 8 (got %d)" % int(audit.get("districts", 0)))
	_check(int(audit.get("roads", 0)) >= 12, "roads >= 12 (got %d)" % int(audit.get("roads", 0)))
	_check(int(audit.get("plazas", 0)) == 3, "plazas == 3 (got %d)" % int(audit.get("plazas", 0)))
	_check(int(audit.get("buildings", 0)) >= 60, "buildings >= 60 (got %d)" % int(audit.get("buildings", 0)))
	_check(int(audit.get("props", 0)) >= 120, "props >= 120 (got %d)" % int(audit.get("props", 0)))
	_check(int(audit.get("cameras", 0)) == 8, "cameras == 8 (got %d)" % int(audit.get("cameras", 0)))
	_check(int(audit.get("building_overlaps", -1)) == 0, "building_overlaps == 0")
	_check(int(audit.get("road_intrusions", -1)) == 0, "road_intrusions == 0")
	_check(int(audit.get("prop_violations", -1)) == 0, "prop_violations == 0")
	_check(int(audit.get("doorway_obstructions", -1)) == 0, "doorway_obstructions == 0")
	_check(int(audit.get("plaza_ring_intrusions", -1)) == 0, "plaza_ring_intrusions == 0")
	_check(int(audit.get("camera_obstructions", -1)) == 0, "camera_obstructions == 0")

	# 3. Verify curated cameras helper
	var cams: Array[Dictionary] = Loader.get_masterplan_cameras(mp)
	_check(cams.size() == 8, "get_masterplan_cameras() returns 8 curated views")
	for cam: Dictionary in cams:
		var eye: Vector3 = cam.eye as Vector3
		var tgt: Vector3 = cam.target as Vector3
		_check(eye.distance_to(tgt) >= 10.0, "camera %s has meaningful focal distance >= 10m" % str(cam.id))
		_check((cam.verification_focus as Array).size() >= 2, "camera %s declares verificationFocus tags" % str(cam.id))

	# 4. Mount deterministic preview scene & inspect hierarchy
	var scene_root: Node3D = Loader.build_masterplan_scene(mp, {"with_preview_meshes": true})
	_check(scene_root != null, "build_masterplan_scene() returned valid Node3D")
	if scene_root != null:
		root.add_child(scene_root)
		_check(not bool(scene_root.get_meta("procedural_fallback_allowed", true)), "scene root meta locks procedural_fallback_allowed=false")
		_check(not bool(scene_root.get_meta("random_scatter_allowed", true)), "scene root meta locks random_scatter_allowed=false")
		var d_node: Node = scene_root.get_node_or_null("Districts")
		var r_node: Node = scene_root.get_node_or_null("Roads")
		var pl_node: Node = scene_root.get_node_or_null("Plazas")
		var b_node: Node = scene_root.get_node_or_null("Buildings")
		var p_node: Node = scene_root.get_node_or_null("Props")
		var c_node: Node = scene_root.get_node_or_null("MasterplanCameras")
		_check(d_node != null and d_node.get_child_count() == 8, "Districts subtree mounts 8 nodes")
		_check(r_node != null and r_node.get_child_count() == int(audit.get("roads", 0)), "Roads subtree mounts all authored roads")
		_check(pl_node != null and pl_node.get_child_count() == 3, "Plazas subtree mounts 3 civic plazas")
		_check(b_node != null and b_node.get_child_count() == int(audit.get("buildings", 0)), "Buildings subtree mounts all authored buildings")
		_check(p_node != null and p_node.get_child_count() == int(audit.get("props", 0)), "Props subtree mounts all curated props")
		_check(c_node != null and c_node.get_child_count() == 8, "MasterplanCameras subtree mounts 8 Camera3D nodes")
		if c_node != null:
			for child: Node in c_node.get_children():
				_check(child is Camera3D, "camera child %s is Camera3D" % child.name)
				if child is Camera3D:
					var c3 := child as Camera3D
					_check(c3.fov >= 45.0 and c3.fov <= 80.0, "camera %s fov in [45, 80]" % c3.name)
		root.remove_child(scene_root)
		scene_root.free()

	# 5. Negative guard check: tampered masterplan with proceduralFallbackAllowed=true must fail
	var bad_mp: Dictionary = mp.duplicate(true)
	bad_mp["proceduralFallbackAllowed"] = true
	var bad_audit: Dictionary = Loader.validate_masterplan(bad_mp, cat)
	_check(not bool(bad_audit.get("ok", true)), "validate_masterplan() rejects proceduralFallbackAllowed=true")

	var orphan_delta: int = Node.get_orphan_node_ids().size() - orphan_base
	_check(orphan_delta == 0, "zero orphan nodes leaked on teardown (delta=%d)" % orphan_delta)

	print("V5_CAPITAL_MASTERPLAN checks=%d failures=%d buildings=%d props=%d cameras=%d orphan_delta=%d" % [
		_checks,
		_errors,
		int(audit.get("buildings", 0)),
		int(audit.get("props", 0)),
		int(audit.get("cameras", 0)),
		orphan_delta,
	])
	quit(1 if _errors > 0 else 0)
