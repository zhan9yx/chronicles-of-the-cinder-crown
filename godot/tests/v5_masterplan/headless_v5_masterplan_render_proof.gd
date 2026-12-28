extends SceneTree

## Headless Live GLB Hydration & 8-Camera V5-03 Snapshot Export Proof for Greyharbor Masterplan.
##
## Run (verification only):
##   godot --headless --path godot --script res://tests/v5_masterplan/headless_v5_masterplan_render_proof.gd
##
## Run (with V5-03 snapshot export for all 8 curated cameras):
##   godot --headless --path godot --script res://tests/v5_masterplan/headless_v5_masterplan_render_proof.gd -- \
##     --export-dir /abs/path/to/snapshots [--shots cam_01_...,cam_02_...] [--blueprint ../data/worldgen/capitals/greyharbor_masterplan.v1.json]
##
## Verifies:
##   1. Strict non-random Greyharbor Masterplan loads with proceduralFallbackAllowed=false & randomScatterAllowed=false.
##   2. ALL 118 buildings and ALL 220 props hydrate strictly from real baked `.glb` files (0 missing, 0 fallback boxes).
##   3. V5-02 24-layer surface kit array and V5-13 16-layer facade material array load strictly.
##   4. All 8 curated unobstructed cameras are mounted cleanly and export 100% V5-03 compliant world dumps.
##   5. Clean teardown leaves orphan_delta == 0, root_delta == 0, and rid_delta == 0.

const Loader = preload("res://scripts/v5_capital_masterplan_loader.gd")
const HydratorScript = preload("res://scripts/v5_capital_masterplan_hydrator.gd")
const Exporter = preload("res://scripts/seed_scene_snapshot_exporter.gd")

const DEFAULT_SEED: int = 20261221
const DEFAULT_TIER: String = "High"

var _passed: int = 0
var _failed: int = 0
var _failures: Array[String] = []


func _initialize() -> void:
	_run.call_deferred()


func _check(cond: bool, label: String, detail: String = "") -> void:
	if cond:
		_passed += 1
	else:
		_failed += 1
		var msg: String = label if detail.is_empty() else ("%s (%s)" % [label, detail])
		_failures.append(msg)
		printerr("MASTERPLAN_PROOF_FAIL: ", msg)


static func _write_json(path_str: String, payload: Dictionary) -> void:
	var fh := FileAccess.open(path_str, FileAccess.WRITE)
	if fh == null:
		return
	fh.store_string(JSON.stringify(payload, "  ") + "\n")
	fh.close()


func _run() -> void:
	if DisplayServer.get_name() != "headless":
		printerr("Use godot --headless only")
		quit(1)
		return

	var export_dir: String = ""
	var blueprint_path: String = Loader.DEFAULT_GREYHARBOR_REL_PATH
	var selected_shots: Array[String] = []
	var args: PackedStringArray = OS.get_cmdline_user_args()
	var i: int = 0
	while i < args.size():
		var tok: String = str(args[i])
		if (tok == "--export-dir" or tok == "--out-dir") and i + 1 < args.size():
			export_dir = str(args[i + 1]).strip_edges()
			i += 2
		elif tok == "--blueprint" and i + 1 < args.size():
			blueprint_path = str(args[i + 1]).strip_edges()
			i += 2
		elif tok == "--shots" and i + 1 < args.size():
			for s: String in str(args[i + 1]).split(",", false):
				var cs: String = s.strip_edges()
				if not cs.is_empty():
					selected_shots.append(cs)
			i += 2
		else:
			printerr("Unexpected arg: ", tok)
			quit(1)
			return

	root.size = Vector2i(1920, 1080)
	await process_frame

	var base_orphans: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var base_orphan_ids: int = Node.get_orphan_node_ids().size()
	var base_root_children: int = root.get_child_count()
	var base_rids: int = int(RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TOTAL_OBJECTS_IN_FRAME))

	var mp: Dictionary = Loader.load_masterplan(blueprint_path)
	_check(not mp.is_empty(), "Loaded capital masterplan blueprint", blueprint_path)
	if mp.is_empty():
		quit(1)
		return

	var expected_buildings: int = (mp.get("buildings", []) as Array).size()
	var expected_props: int = (mp.get("props", []) as Array).size()
	var expected_cameras: int = (mp.get("masterplan_cameras", []) as Array).size()
	var is_greyharbor: bool = str(mp.get("cityId", "")) == "pilot_port_hydro_megacity"

	if is_greyharbor:
		_check(expected_buildings >= 118, "Greyharbor blueprint defines >= 118 buildings", str(expected_buildings))
		_check(expected_props >= 220, "Greyharbor blueprint defines >= 220 props", str(expected_props))
		_check(expected_cameras == 8, "Greyharbor blueprint defines 8 curated cameras", str(expected_cameras))

	var hydrator: RefCounted = HydratorScript.new()
	var res: Dictionary = hydrator.call("hydrate_masterplan", mp, {
		"with_collision": false,
		"with_lighting": true,
		"with_fixture_lights": true,
	}) as Dictionary

	_check(bool(res.get("ok", false)), "Masterplan live GLB hydration ok", str(res.get("errors", [])))
	_check(not bool(res.get("procedural_fallback_used", true)), "procedural_fallback_used == false")
	_check(not bool(res.get("random_scatter_used", true)), "random_scatter_used == false")
	_check(int(res.get("hydrated_buildings", -1)) == expected_buildings,
		"All authored buildings hydrated from real GLBs",
		"%d/%d" % [int(res.get("hydrated_buildings", -1)), expected_buildings])
	_check(int(res.get("hydrated_props", -1)) == expected_props,
		"All authored props hydrated from real GLBs",
		"%d/%d" % [int(res.get("hydrated_props", -1)), expected_props])
	_check(int(res.get("missing_glb_count", -1)) == 0,
		"Zero missing GLBs",
		str(res.get("missing_glbs", [])))
	_check(int(res.get("surface_array_layers", 0)) == 24,
		"V5-02 24-layer surface kit array loaded",
		str(res.get("surface_array_layers", 0)))
	_check(int(res.get("facade_array_layers", 0)) == 16,
		"V5-13 16-layer facade material array loaded",
		str(res.get("facade_array_layers", 0)))
	_check(int(res.get("road_meshes", 0)) == (mp.get("roads", []) as Array).size(),
		"All authored roads materialized",
		str(res.get("road_meshes", 0)))
	_check(int(res.get("plaza_meshes", 0)) >= (mp.get("plazas", []) as Array).size() * 3,
		"All authored concentric plaza rings materialized",
		str(res.get("plaza_meshes", 0)))
	_check(int(res.get("retaining_wall_meshes", 0)) == (mp.get("retainingWalls", []) as Array).size(),
		"All authored retaining walls materialized",
		str(res.get("retaining_wall_meshes", 0)))
	_check(float(res.get("max_grounding_error_m", 1.0)) <= 0.01,
		"Max minY grounding error <= 0.01m",
		str(res.get("max_grounding_error_m", 1.0)))

	var scene_root: Node3D = res.get("root", null) as Node3D
	_check(scene_root != null, "Hydrated scene root is valid Node3D")

	var captured_cameras: Array[Dictionary] = []
	if scene_root != null:
		root.add_child(scene_root)
		await process_frame

		var cams_node: Node = scene_root.get_node_or_null("MasterplanCameras")
		_check(cams_node != null and cams_node.get_child_count() == expected_cameras,
			"MasterplanCameras subtree mounts all curated cameras",
			str(cams_node.get_child_count() if cams_node != null else -1))

		# Verify every hydrated building and prop node carries real catalog GLB metadata
		var b_node: Node = scene_root.get_node_or_null("Buildings")
		var p_node: Node = scene_root.get_node_or_null("Props")
		var real_bld_verified: int = 0
		if b_node != null:
			for ch: Node in b_node.get_children():
				var hsrc: String = str(ch.get_meta("hydrated_from", ""))
				var gpath: String = str(ch.get_meta("glb_path", ""))
				if hsrc != "fallback" and not gpath.is_empty():
					real_bld_verified += 1
		var real_prop_verified: int = 0
		if p_node != null:
			for ch: Node in p_node.get_children():
				var hsrc: String = str(ch.get_meta("hydrated_from", ""))
				var gpath: String = str(ch.get_meta("glb_path", ""))
				if hsrc != "fallback" and not gpath.is_empty():
					real_prop_verified += 1
		_check(real_bld_verified == expected_buildings,
			"Every building node carries live catalog GLB provenance",
			"%d/%d" % [real_bld_verified, expected_buildings])
		_check(real_prop_verified == expected_props,
			"Every prop node carries live catalog GLB provenance",
			"%d/%d" % [real_prop_verified, expected_props])

		# Optional V5-03 multi-camera snapshot export
		if not export_dir.is_empty() and cams_node != null:
			if not export_dir.is_absolute_path():
				export_dir = ProjectSettings.globalize_path("res://..").path_join(export_dir).simplify_path()
			DirAccess.make_dir_recursive_absolute(export_dir)

			var cam_nodes: Array[Camera3D] = []
			for ch: Node in cams_node.get_children():
				if ch is Camera3D:
					var c3: Camera3D = ch as Camera3D
					c3.current = false
					cam_nodes.append(c3)

			for c3: Camera3D in cam_nodes:
				var cid: String = str(c3.name)
				if not selected_shots.is_empty() and not selected_shots.has(cid):
					continue
				for other: Camera3D in cam_nodes:
					other.current = (other == c3)
				await process_frame

				var eye_v: Vector3 = c3.global_position
				var tgt_v: Vector3 = c3.get_meta("target", eye_v + (-c3.global_transform.basis.z * 32.0)) as Vector3
				var shot_dir: String = export_dir.path_join(cid)
				var exp_res: Dictionary = Exporter.export_world_dump(scene_root, {
					"camera_id": cid,
					"quality_tier": DEFAULT_TIER,
					"world_seed": DEFAULT_SEED,
					"out_dir": shot_dir,
					"viewport_size": Vector2(1920, 1080),
					"cam_pos": eye_v,
					"look_at_pos": tgt_v,
					"stream_focus_pos": eye_v,
					"fov_deg": c3.fov,
					"far_m": c3.far,
					"skip_hud": true,
					"enable_frustum_culling": true,
				})
				var exp_ok: bool = bool(exp_res.get("ok", false))
				var dump: Dictionary = exp_res.get("world_dump", {}) as Dictionary
				var cap_val: Dictionary = exp_res.get("capture_validation", {}) as Dictionary
				var v2_stats: Dictionary = dump.get("v2_surface_channel_stats", {}) as Dictionary
				var glb_cnt: int = (dump.get("hydrated_assets", []) as Array).size()
				var arr_cnt: int = (dump.get("array_meshes", []) as Array).size()
				var miss_cnt: int = int(dump.get("missing_assets", -1))

				_check(exp_ok, "V5-03 export succeeded for " + cid, str(exp_res.get("error", "")))
				_check(bool(cap_val.get("ok", false)), "V5-03 capture_validation ok for " + cid, str(cap_val.get("errors", [])))
				_check(str(dump.get("surface_channels_schema", "")) == "seed_v5_surface_channels_v2",
					"V5-03 schema is seed_v5_surface_channels_v2 for " + cid)
				_check(int(v2_stats.get("v2_surface_mesh_count", 0)) > 0,
					"At least one V5-02 surface mesh visible in frustum for " + cid,
					str(v2_stats))
				_check(is_equal_approx(float(v2_stats.get("completeness_rate", 0.0)), 1.0),
					"100% V5-02 channel completeness for " + cid,
					str(v2_stats))
				_check(miss_cnt == 0, "Zero missing assets in world dump for " + cid, str(miss_cnt))
				_check(glb_cnt > 0, "At least one real GLB visible in frustum for " + cid, str(glb_cnt))

				captured_cameras.append({
					"id": cid,
					"camera_mode": str(c3.get_meta("camera_mode", "")),
					"district": str(c3.get_meta("district", "")),
					"subject": str(c3.get_meta("subject", "")),
					"eye": [eye_v.x, eye_v.y, eye_v.z],
					"target": [tgt_v.x, tgt_v.y, tgt_v.z],
					"fov_deg": c3.fov,
					"ok": exp_ok and bool(cap_val.get("ok", false)),
					"hydrated_assets_in_frustum": glb_cnt,
					"array_meshes_in_frustum": arr_cnt,
					"v2_surface_meshes": int(v2_stats.get("v2_surface_mesh_count", 0)),
					"v2_completeness_rate": float(v2_stats.get("completeness_rate", 0.0)),
					"geometry_digest": str(exp_res.get("geometry_digest", "")),
				})
				print("MASTERPLAN_CAPTURE_OK %s glbs=%d array_meshes=%d v2=%d digest=%s" % [
					cid,
					glb_cnt,
					arr_cnt,
					int(v2_stats.get("v2_surface_mesh_count", 0)),
					str(exp_res.get("geometry_digest", "")).substr(0, 12),
				])

			var summary_payload: Dictionary = {
				"schema": "v5_masterplan_live_hydration_summary_v1",
				"ok": _failed == 0,
				"city_id": str(res.get("city_id", "")),
				"blueprint_id": str(res.get("blueprint_id", "")),
				"procedural_fallback_used": false,
				"random_scatter_used": false,
				"hydrated_buildings": int(res.get("hydrated_buildings", 0)),
				"expected_buildings": expected_buildings,
				"hydrated_props": int(res.get("hydrated_props", 0)),
				"expected_props": expected_props,
				"unique_glb_assets": int(res.get("unique_glb_assets", 0)),
				"missing_glb_count": int(res.get("missing_glb_count", 0)),
				"surface_array_layers": int(res.get("surface_array_layers", 0)),
				"facade_array_layers": int(res.get("facade_array_layers", 0)),
				"road_meshes": int(res.get("road_meshes", 0)),
				"plaza_rings": int(res.get("plaza_rings", 0)),
				"retaining_wall_meshes": int(res.get("retaining_wall_meshes", 0)),
				"terrace_slabs": int(res.get("terrace_slabs", 0)),
				"water_planes": int(res.get("water_planes", 0)),
				"max_grounding_error_m": float(res.get("max_grounding_error_m", 0.0)),
				"hydration_elapsed_ms": float(res.get("elapsed_ms", 0.0)),
				"cameras": captured_cameras,
			}
			_write_json(export_dir.path_join("masterplan_hydration_summary.json"), summary_payload)

	# Full teardown + RenderingServer flush
	hydrator.call("cleanup")
	hydrator = null
	scene_root = null
	res.clear()
	await process_frame
	await process_frame

	var after_orphans: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var after_orphan_ids: int = Node.get_orphan_node_ids().size()
	var after_root_children: int = root.get_child_count()
	var after_rids: int = int(RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TOTAL_OBJECTS_IN_FRAME))

	var orphan_delta: int = after_orphans - base_orphans
	var orphan_id_delta: int = after_orphan_ids - base_orphan_ids
	var root_delta: int = after_root_children - base_root_children
	var rid_delta: int = after_rids - base_rids

	_check(orphan_delta == 0 and orphan_id_delta == 0,
		"Zero orphan nodes leaked on teardown",
		"orphan_delta=%d orphan_id_delta=%d" % [orphan_delta, orphan_id_delta])
	_check(root_delta == 0, "Zero leaked root children", "root_delta=%d" % root_delta)
	_check(rid_delta == 0, "Zero RenderingServer RID leaks", "rid_delta=%d" % rid_delta)

	print("V5_MASTERPLAN_RENDER_PROOF ok=%s checks=%d failures=%d hydrated_buildings=%d/%d hydrated_props=%d/%d cameras_exported=%d orphan_delta=%d rid_delta=%d" % [
		str(_failed == 0),
		_passed + _failed,
		_failed,
		expected_buildings if _failed == 0 else -1,
		expected_buildings,
		expected_props if _failed == 0 else -1,
		expected_props,
		captured_cameras.size(),
		orphan_delta,
		rid_delta,
	])
	if _failed > 0:
		printerr("FAILURES: ", _failures)
	quit(0 if _failed == 0 else 1)
