extends SceneTree

## Headless Godot 4.7 Verification Suite for Wave 6 Visual Polish #3:
## True 3D Street Micro-Relief, Curbs, Gutters, Tactile Crossings & Road Obstacles.
##
## Run:
##   godot --headless --path godot --script res://tests/v5_masterplan/headless_v6_street_relief.gd
##
## Proves across ALL 5 Non-Random Capitals + V5PlazaRuntime relief builder:
##   1. Real 3D elevation geometry in live ArrayMesh buffers (zero flat-plane cheats):
##      curbHeightM >= 0.12, gutterDepthM >= 0.045, crownHeightM >= 0.035,
##      plus direct live vertex Y-span measurements on Road_*, RoadRelief_*, PlazaRelief_*.
##   2. Deterministic micro-structures present on every capital:
##      tactileRibCount > 0, stormGrateCount > 0, manholeCount > 0,
##      bollardCount > 0, barrierCount > 0, wheelStopCount > 0, repairPatchCount > 0,
##      plazaRimBlockCount > 0, plazaRadialRibCount > 0, plazaDaisCount > 0.
##   3. 100% V5-03 Layout v2 vertex channel compliance (UV, UV2, COLOR, CUSTOM0..2)
##      and shadow casting enabled on all relief meshes.
##   4. Strict zero building/prop grounding regressions (max_grounding_error_m <= 0.01m)
##      and zero memory leaks on teardown (orphan_delta == 0, rid_delta == 0).

const MasterplanLoader = preload("res://scripts/v5_capital_masterplan_loader.gd")
const HydratorScript = preload("res://scripts/v5_capital_masterplan_hydrator.gd")
const ReliefBuilder = preload("res://scripts/v6_street_relief_builder.gd")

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
		printerr("V6_STREET_RELIEF_FAIL: ", msg)


static func _has_v2_channels(mesh: Mesh) -> bool:
	if mesh == null or mesh.get_surface_count() <= 0:
		return false
	var arrs: Array = mesh.surface_get_arrays(0)
	if arrs.size() < Mesh.ARRAY_MAX:
		return false
	var pos: PackedVector3Array = arrs[Mesh.ARRAY_VERTEX] as PackedVector3Array
	if pos.is_empty():
		return false
	var nrm: PackedVector3Array = arrs[Mesh.ARRAY_NORMAL] as PackedVector3Array
	var col: PackedColorArray = arrs[Mesh.ARRAY_COLOR] as PackedColorArray
	var uv: PackedVector2Array = arrs[Mesh.ARRAY_TEX_UV] as PackedVector2Array
	var uv2: PackedVector2Array = arrs[Mesh.ARRAY_TEX_UV2] as PackedVector2Array
	var c0: PackedFloat32Array = arrs[Mesh.ARRAY_CUSTOM0] as PackedFloat32Array
	var c1: PackedFloat32Array = arrs[Mesh.ARRAY_CUSTOM1] as PackedFloat32Array
	var c2: PackedFloat32Array = arrs[Mesh.ARRAY_CUSTOM2] as PackedFloat32Array
	var n: int = pos.size()
	return (
		nrm.size() == n
		and col.size() == n
		and uv.size() == n
		and uv2.size() == n
		and c0.size() == n * 4
		and c1.size() == n * 4
		and c2.size() == n * 4
	)


static func _mesh_y_span(mesh: Mesh) -> float:
	if mesh == null or mesh.get_surface_count() <= 0:
		return 0.0
	var arrs: Array = mesh.surface_get_arrays(0)
	var pos: PackedVector3Array = arrs[Mesh.ARRAY_VERTEX] as PackedVector3Array
	if pos.is_empty():
		return 0.0
	var lo: float = INF
	var hi: float = -INF
	for v: Vector3 in pos:
		lo = minf(lo, v.y)
		hi = maxf(hi, v.y)
	return hi - lo


func _run() -> void:
	_check(DisplayServer.get_name() == "headless", "Must execute in headless mode only")
	await process_frame

	var base_orphans: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var base_orphan_ids: int = Node.get_orphan_node_ids().size()
	var base_rids: int = int(RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TOTAL_OBJECTS_IN_FRAME))

	# 1. Verify live V5PlazaRuntime curbed_above relief mode & reserved_event_ring safety
	var res_ring := {"world_center": Vector2(48.5, -452.2), "inner_r": 2.0, "outer_r": 4.4}
	var pr_live: Dictionary = ReliefBuilder.build_plaza_relief_buffer(
		Vector3(48.5, 12.0, -452.2),
		14.5,
		1.08,
		[0.0, PI * 0.5, PI, -PI * 0.5],
		[],
		"curbed_above",
		res_ring
	)
	var pr_live_buf: ReliefBuilder.V2ReliefBuffer = pr_live["buffer"] as ReliefBuilder.V2ReliefBuffer
	var pr_live_metrics: Dictionary = pr_live["metrics"] as Dictionary
	var pr_live_mesh: ArrayMesh = ReliefBuilder.commit_mesh(pr_live_buf, null)
	_check(_has_v2_channels(pr_live_mesh), "V5PlazaRuntime curbed_above relief emits valid V5-03 v2 channels")
	_check(_mesh_y_span(pr_live_mesh) >= 0.65, "V5PlazaRuntime relief real 3D height span >= 0.65m", "%.3fm" % _mesh_y_span(pr_live_mesh))
	_check(int(pr_live_metrics.get("plaza_rim_block_count", 0)) >= 20, "V5PlazaRuntime rim curb blocks >= 20", str(pr_live_metrics.get("plaza_rim_block_count", 0)))
	_check(int(pr_live_metrics.get("plaza_grate_count", 0)) >= 8, "V5PlazaRuntime radial storm grates >= 8", str(pr_live_metrics.get("plaza_grate_count", 0)))
	_check(int(pr_live_metrics.get("plaza_radial_rib_count", 0)) >= 8, "V5PlazaRuntime radial stone ribs >= 8", str(pr_live_metrics.get("plaza_radial_rib_count", 0)))
	_check(int(pr_live_metrics.get("plaza_bollard_count", 0)) >= 4, "V5PlazaRuntime perimeter bollards >= 4", str(pr_live_metrics.get("plaza_bollard_count", 0)))
	pr_live_mesh = null
	pr_live_buf = null
	pr_live.clear()

	# 2. Verify ALL 5 Non-Random Capitals end-to-end
	var registry: Dictionary = MasterplanLoader.load_capitals_registry()
	var caps: Array = registry.get("capitals", []) as Array
	_check(caps.size() == 5, "Capitals registry lists all 5 capitals", str(caps.size()))

	var totals: Dictionary = ReliefBuilder.empty_metrics()
	var capital_summaries: Array[Dictionary] = []

	for cap_raw: Variant in caps:
		var cap: Dictionary = cap_raw as Dictionary
		var cid: String = str(cap.get("cityId", ""))
		var bp_rel: String = "../" + str(cap.get("blueprintPath", ""))

		var hydrator: RefCounted = HydratorScript.new()
		var res: Dictionary = hydrator.call("hydrate_masterplan_from_path", bp_rel, {
			"with_collision": false,
			"with_lighting": false,
			"with_fixture_lights": false,
		}) as Dictionary
		_check(bool(res.get("ok", false)), "%s live hydration ok" % cid, str(res.get("errors", [])))
		_check(float(res.get("max_grounding_error_m", 99.0)) <= 0.01,
			"%s max_grounding_error_m <= 0.01m" % cid, str(res.get("max_grounding_error_m", 99.0)))

		var sr: Dictionary = res.get("street_relief", {}) as Dictionary
		var curb_h: float = float(sr.get("curb_height_m", 0.0))
		var gut_d: float = float(sr.get("gutter_depth_m", 0.0))
		var crown_h: float = float(sr.get("crown_height_m", 0.0))
		_check(curb_h >= 0.12, "%s curbHeightM >= 0.12" % cid, "%.3fm" % curb_h)
		_check(gut_d >= 0.045, "%s gutterDepthM >= 0.045" % cid, "%.3fm" % gut_d)
		_check(crown_h >= 0.035, "%s crownHeightM >= 0.035" % cid, "%.3fm" % crown_h)
		_check(int(sr.get("curb_block_count", 0)) > 0, "%s curbBlockCount > 0" % cid, str(sr.get("curb_block_count", 0)))
		_check(int(sr.get("kerb_cut_ramp_count", 0)) > 0, "%s kerbCutRampCount > 0" % cid, str(sr.get("kerb_cut_ramp_count", 0)))
		_check(int(sr.get("tactile_rib_count", 0)) > 0, "%s tactileRibCount > 0" % cid, str(sr.get("tactile_rib_count", 0)))
		_check(int(sr.get("storm_grate_count", 0)) > 0, "%s stormGrateCount > 0" % cid, str(sr.get("storm_grate_count", 0)))
		_check(int(sr.get("manhole_count", 0)) > 0, "%s manholeCount > 0" % cid, str(sr.get("manhole_count", 0)))
		_check(int(sr.get("repair_patch_count", 0)) > 0, "%s repairPatchCount > 0" % cid, str(sr.get("repair_patch_count", 0)))
		_check(int(sr.get("bollard_count", 0)) > 0, "%s bollardCount > 0" % cid, str(sr.get("bollard_count", 0)))
		_check(int(sr.get("curb_rail_count", 0)) > 0, "%s curbRailCount > 0" % cid, str(sr.get("curb_rail_count", 0)))
		_check(int(sr.get("barrier_count", 0)) > 0, "%s barrierCount > 0" % cid, str(sr.get("barrier_count", 0)))
		_check(int(sr.get("wheel_stop_count", 0)) > 0, "%s wheelStopCount > 0" % cid, str(sr.get("wheel_stop_count", 0)))
		_check(int(sr.get("plaza_rim_block_count", 0)) > 0, "%s plazaRimBlockCount > 0" % cid, str(sr.get("plaza_rim_block_count", 0)))
		_check(int(sr.get("plaza_radial_rib_count", 0)) > 0, "%s plazaRadialRibCount > 0" % cid, str(sr.get("plaza_radial_rib_count", 0)))
		_check(int(sr.get("plaza_dais_count", 0)) > 0, "%s plazaDaisCount > 0" % cid, str(sr.get("plaza_dais_count", 0)))

		var scene_root: Node3D = res.get("root", null) as Node3D
		if scene_root != null:
			root.add_child(scene_root)
			await process_frame

			var roads_node: Node = scene_root.get_node_or_null("Roads")
			var plazas_node: Node = scene_root.get_node_or_null("Plazas")
			var road_v2_ok: int = 0
			var road_relief_cnt: int = 0
			var level_road_max_yspan: float = 0.0
			var relief_max_yspan: float = 0.0

			if roads_node != null:
				for ch: Node in roads_node.get_children():
					if ch is MeshInstance3D:
						var mi: MeshInstance3D = ch as MeshInstance3D
						if _has_v2_channels(mi.mesh):
							road_v2_ok += 1
						if str(mi.get_meta("road_kind", "")) == "commercial_street":
							level_road_max_yspan = maxf(level_road_max_yspan, _mesh_y_span(mi.mesh))
						for sub: Node in mi.get_children():
							if sub is MeshInstance3D and str(sub.name).begins_with("RoadRelief_"):
								var rmi: MeshInstance3D = sub as MeshInstance3D
								_check(_has_v2_channels(rmi.mesh), "%s %s v2 channels valid" % [cid, rmi.name])
								_check(rmi.cast_shadow == GeometryInstance3D.SHADOW_CASTING_SETTING_ON,
									"%s %s casts 3D shadows" % [cid, rmi.name])
								road_relief_cnt += 1
								relief_max_yspan = maxf(relief_max_yspan, _mesh_y_span(rmi.mesh))

			_check(road_v2_ok == int(res.get("road_meshes", 0)),
				"%s every road mesh carries V5-03 v2 channels" % cid, "%d/%d" % [road_v2_ok, int(res.get("road_meshes", 0))])
			_check(road_relief_cnt >= 5, "%s mounted >= 5 RoadRelief meshes" % cid, str(road_relief_cnt))
			_check(level_road_max_yspan >= 0.14,
				"%s commercial street mesh has >= 0.14m physical gutter-to-sidewalk height relief" % cid,
				"%.3fm" % level_road_max_yspan)
			_check(relief_max_yspan >= 0.75,
				"%s RoadRelief geometry has >= 0.75m real 3D height relief (bollards/barriers)" % cid,
				"%.3fm" % relief_max_yspan)

			var plaza_relief_cnt: int = 0
			var plaza_relief_max_yspan: float = 0.0
			if plazas_node != null:
				for pl_ch: Node in plazas_node.get_children():
					for sub: Node in pl_ch.get_children():
						if sub is MeshInstance3D and str(sub.name).begins_with("PlazaRelief_"):
							var pmi: MeshInstance3D = sub as MeshInstance3D
							_check(_has_v2_channels(pmi.mesh), "%s %s v2 channels valid" % [cid, pmi.name])
							_check(pmi.cast_shadow == GeometryInstance3D.SHADOW_CASTING_SETTING_ON,
								"%s %s casts 3D shadows" % [cid, pmi.name])
							plaza_relief_cnt += 1
							plaza_relief_max_yspan = maxf(plaza_relief_max_yspan, _mesh_y_span(pmi.mesh))

			_check(plaza_relief_cnt >= 3, "%s mounted >= 3 PlazaRelief meshes" % cid, str(plaza_relief_cnt))
			_check(plaza_relief_max_yspan >= 0.65,
				"%s PlazaRelief geometry has >= 0.65m real 3D height relief" % cid,
				"%.3fm" % plaza_relief_max_yspan)

		ReliefBuilder.merge_metrics(totals, sr)
		capital_summaries.append({
			"city_id": cid,
			"curb_height_m": curb_h,
			"gutter_depth_m": gut_d,
			"crown_height_m": crown_h,
			"curb_blocks": int(sr.get("curb_block_count", 0)),
			"grates": int(sr.get("storm_grate_count", 0)),
			"tactile_ribs": int(sr.get("tactile_rib_count", 0)),
			"manholes": int(sr.get("manhole_count", 0)),
			"repair_patches": int(sr.get("repair_patch_count", 0)),
			"bollards": int(sr.get("bollard_count", 0)),
			"barriers": int(sr.get("barrier_count", 0)),
			"wheel_stops": int(sr.get("wheel_stop_count", 0)),
			"relief_triangles": int(sr.get("relief_triangles", 0)),
		})

		hydrator.call("cleanup")
		hydrator = null
		scene_root = null
		res.clear()
		await process_frame

	await process_frame
	var orphan_delta: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT)) - base_orphans
	var orphan_id_delta: int = Node.get_orphan_node_ids().size() - base_orphan_ids
	var rid_delta: int = int(RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TOTAL_OBJECTS_IN_FRAME)) - base_rids

	_check(orphan_delta == 0 and orphan_id_delta == 0,
		"Zero orphan nodes leaked across all 5 capitals",
		"orphan_delta=%d orphan_id_delta=%d" % [orphan_delta, orphan_id_delta])
	_check(rid_delta == 0, "Zero RenderingServer RID leaks", "rid_delta=%d" % rid_delta)

	print("V6_STREET_RELIEF_SUMMARY ", JSON.stringify({
		"ok": _failed == 0,
		"checks": _passed + _failed,
		"failures": _failed,
		"orphan_delta": orphan_delta,
		"rid_delta": rid_delta,
		"totals": totals,
		"capitals": capital_summaries,
	}))
	if _failed > 0:
		printerr("FAILURES: ", _failures)
	quit(0 if _failed == 0 else 1)
