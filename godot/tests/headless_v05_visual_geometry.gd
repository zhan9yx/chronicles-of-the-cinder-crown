extends SceneTree

## WP-050-T Independent Final Acceptance Test 3:
## Real-Mesh Visual Geometry, Multi-Layer Relief & Skyline Audit (`headless_v05_visual_geometry.gd`).
##
## Boots REAL `SeedWorldMain` in `generatorVersion = 5` (High tier, seed 20261221),
## pumps frames until terrain + MountainCityPatch + Habitat + adaptive Horizon settle,
## and runs BOTH:
##   - `SeedReliefProbe.capture_geometry_metrics(world, cameras, opts)`
##   - `SeedReliefSkyline.analyze_skyline(world, cam)`
## across ALL 10 cameras (`H1-H3` & `V1-V7` from `res://data/relief_camera_probes.json`)
## strictly over REAL scene-tree triangles & colliders (NEVER synthetic peaks!).
##
## Evaluates EVERY Astra Section 10.1 quantitative gate honestly (NEVER weakens or fakes a gate)
## and prints a side-by-side `v0.4 Baseline -> v0.5 Measured -> Astra Target` comparison table.
##
## Run strictly headless (macOS zero-window privacy redline):
##   godot --headless --path godot --script res://tests/headless_v05_visual_geometry.gd

const WORLD_SCENE_PATH: String = "res://scenes/seed_world_main.tscn"
const PROBES_JSON_PATH: String = "res://data/relief_camera_probes.json"
const RELIEF_PLAN_PATH: String = "res://data/capital_relief_v05.json"
const REPORT_OUT_PATH: String = "user://v05_visual_geometry_report.json"
const TEST_WORLD_SEED: int = 20261221

const POS_HYDRO_MILL: Vector3 = Vector3(-324.0, 34.0, -468.0)
const REQUIRED_CAMERA_IDS: Array[String] = ["H1", "H2", "H3", "V1", "V2", "V3", "V4", "V5", "V6", "V7"]

var _phase: int = 0
var _wait_frames: int = 0
var _settle_ticks: int = 0
var _checks: int = 0
var _failures: Array[String] = []
var _baseline_orphans: int = 0
var _baseline_root_children: int = 0

var _world: SeedWorldMain = null
var _report: Dictionary = {}
var _completed_suite: bool = false


func _check(cond: bool, msg: String) -> void:
	_checks += 1
	if not cond:
		_failures.append(msg)
		printerr("[FAIL] headless_v05_visual_geometry: " + msg)


func _physics_process(_delta: float) -> bool:
	if _wait_frames > 0:
		_wait_frames -= 1
		return false

	match _phase:
		0:
			_phase_0_boot_world()
			if _world == null:
				_phase = 3
			else:
				_phase = 1
				_settle_ticks = 0
				_wait_frames = 1
		1:
			_phase_1_settle_all_subsystems()
		2:
			_phase_2_measure_real_scene_and_verify_gates()
			_phase = 3
		3:
			_phase_3_teardown()
			_phase = 4
			_wait_frames = 3
		4:
			_phase_4_verify_leaks_and_quit()
			_phase = 5
	return false


func _phase_0_boot_world() -> void:
	_baseline_orphans = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	_baseline_root_children = root.get_child_count()

	var disp: String = DisplayServer.get_name().to_lower()
	_check(disp == "headless", "Must run strictly --headless (got '%s')" % disp)
	_check(ClassDB.class_exists(&"SeedWorldGenNode"), "Compiled Rust SeedWorldGenNode GDExtension missing")
	_check(ClassDB.class_exists(&"SeedMicroLandscapeNode"), "Compiled Rust SeedMicroLandscapeNode GDExtension missing")
	_check(ClassDB.class_exists(&"SeedRuntimeNode"), "Compiled Rust SeedRuntimeNode GDExtension missing")
	if not (ClassDB.class_exists(&"SeedWorldGenNode") and ClassDB.class_exists(&"SeedMicroLandscapeNode") and ClassDB.class_exists(&"SeedRuntimeNode")):
		return

	var packed: PackedScene = ResourceLoader.load(WORLD_SCENE_PATH) as PackedScene
	_check(packed != null, "Loaded production scene " + WORLD_SCENE_PATH)
	if packed == null:
		return

	_world = packed.instantiate() as SeedWorldMain
	_check(_world != null, "Instantiated SeedWorldMain")
	if _world == null:
		return

	_world.configure_launch({
		"generator_version": 5,
		"quality_tier": "High",
		"world_seed": TEST_WORLD_SEED,
		"selected_character_id": "race_morningstar_human",
	})
	root.add_child(_world)


func _phase_1_settle_all_subsystems() -> void:
	if _world == null or _world._terrain_streamer == null:
		_check(false, "Missing world or terrain streamer at boot")
		_phase = 3
		return

	# Settle full async relief disk & habitat around Hydro-Mill pilot spawn, ensuring South Bluff
	# Arch (-324, 15, -389) & pilot region (-460..-200, -610..-330) are completely resident.
	var res: Dictionary = _world._terrain_streamer.call("stream_relief_around", POS_HYDRO_MILL, 1 if _settle_ticks == 0 else 0, 2.0) as Dictionary
	_settle_ticks += 1
	var pending: int = int(res.get("pending_tiles", 0))
	var staging: int = int(res.get("staging_tiles", 0))
	var ready: int = int(res.get("ready_to_commit", 0))
	var hz: Horizon = _world.get_v5_horizon()
	if not bool(res.get("ok", false)) or not is_instance_valid(hz):
		_check(false, "Missing relief streamer or Horizon at boot, stream=%s" % res)
		_phase = 3
		return
	# Horizon runs an independent job and can publish after the tile queue empties.
	if pending > 0 or staging > 0 or ready > 0 or not hz.is_geometry_ready():
		if _settle_ticks >= 900:
			_check(false, "Boot timeout, pending=%d staging=%d ready=%d horizon_pending=%s rings=%s" % [
				pending, staging, ready, hz.has_pending_ring_job(), hz.get_ring_stats()])
			_phase = 3
			return
		if pending > 0 and ready == 0 and staging == 0:
			OS.delay_msec(30)
		return

	_phase = 2
	_wait_frames = 2


func _measure_live_habitat_canopy_pct(plan_dict: Dictionary) -> Dictionary:
	var ml: Node3D = _world._micro_landscape
	if ml == null or not is_instance_valid(ml):
		return {"ok": false, "primary_zone_pct": 0.0, "combined_bluff_pct": 0.0}

	var hr: Node3D = ml.call("get_habitat_renderer") as Node3D if ml.has_method("get_habitat_renderer") else null
	var rust_ml: Node = null
	for ch: Node in ml.get_children():
		if ch.get_class() == "SeedMicroLandscapeNode":
			rust_ml = ch
			break
	if rust_ml == null:
		rust_ml = ml.get("_rust_node") as Node

	# Collect real canopy tree disks from live streamed tiles (plus ensure all South Bluff tiles
	# covering hab_south_west_bluff_pines [-456..-368, -444..-356] are sampled through the SAME live Rust node).
	var all_canopy_xzc: Array[Vector3] = []
	var seen_ids: Dictionary = {}
	var live_tile_count: int = 0

	if hr != null and hr.has_method("get_active_stats"):
		var hst: Dictionary = hr.call("get_active_stats") as Dictionary
		live_tile_count = int(hst.get("tile_count", 0))

	if rust_ml != null and rust_ml.has_method("sample_habitat_tile_v5"):
		for tz: int in range(-15, -10):
			for tx: int in range(-15, -6):
				var pkt: Dictionary = rust_ml.call("sample_habitat_tile_v5", tx, tz, 32.0, 1) as Dictionary
				if not bool(pkt.get("ok", false)):
					continue
				var ids: PackedInt64Array = pkt.get("instance_ids", PackedInt64Array()) as PackedInt64Array
				var lyrs: PackedInt32Array = pkt.get("layers", PackedInt32Array()) as PackedInt32Array
				var pos: PackedVector3Array = pkt.get("positions", PackedVector3Array()) as PackedVector3Array
				var crs: PackedFloat32Array = pkt.get("crown_radii", PackedFloat32Array()) as PackedFloat32Array
				for i: int in range(ids.size()):
					if lyrs[i] != 0:
						continue
					var iid: int = ids[i]
					if seen_ids.has(iid):
						continue
					seen_ids[iid] = true
					var p: Vector3 = pos[i]
					var cr: float = crs[i] if i < crs.size() else 2.8
					all_canopy_xzc.append(Vector3(p.x, p.z, cr))

	var protected_vols: Array = plan_dict.get("protectedVolumes", []) as Array
	var parcels: Array = plan_dict.get("parcels", []) as Array
	var view_corridors: Array = plan_dict.get("viewCorridors", []) as Array
	var zone_map: Dictionary = {}
	var tot_f: int = 0
	var cov_f: int = 0

	for hz_v: Variant in (plan_dict.get("habitatZones", []) as Array):
		if not (hz_v is Dictionary):
			continue
		var hz: Dictionary = hz_v as Dictionary
		var hz_id: String = str(hz.get("id", ""))
		if not hz_id.begins_with("hab_south_") and hz_id != "hab_lower_coastal_scrub_cliff":
			continue
		var poly: Array = hz.get("polygonXZ", []) as Array
		var m: Dictionary = _raster_forestable_canopy(poly, all_canopy_xzc, rust_ml, protected_vols, parcels, view_corridors, 1.0)
		zone_map[hz_id] = m
		tot_f += int(m["forestable"])
		cov_f += int(m["covered"])

	var combined_pct: float = (float(cov_f) / float(tot_f) * 100.0) if tot_f > 0 else 0.0
	var primary_pct: float = float((zone_map.get("hab_south_west_bluff_pines", {}) as Dictionary).get("pct", 0.0))
	return {
		"ok": rust_ml != null and not all_canopy_xzc.is_empty(),
		"live_streamed_habitat_tiles": live_tile_count,
		"canopy_tree_count": all_canopy_xzc.size(),
		"primary_zone_pct": snappedf(primary_pct, 0.01),
		"combined_bluff_pct": snappedf(combined_pct, 0.01),
		"zones": zone_map,
	}


func _raster_forestable_canopy(
	poly: Array,
	canopy_xzc: Array[Vector3],
	rust_ml: Node,
	protected_vols: Array,
	parcels: Array,
	view_corridors: Array,
	step_m: float
) -> Dictionary:
	if poly.size() < 3 or rust_ml == null:
		return {"forestable": 0, "covered": 0, "pct": 0.0}
	var min_x: float = INF
	var max_x: float = -INF
	var min_z: float = INF
	var max_z: float = -INF
	for pt_v: Variant in poly:
		var pt: Array = pt_v as Array
		min_x = minf(min_x, float(pt[0]))
		max_x = maxf(max_x, float(pt[0]))
		min_z = minf(min_z, float(pt[1]))
		max_z = maxf(max_z, float(pt[1]))

	var nx: int = maxi(1, int(ceil((max_x - min_x) / step_m)))
	var nz: int = maxi(1, int(ceil((max_z - min_z) / step_m)))
	var forestable: int = 0
	var covered: int = 0
	for iz: int in range(nz):
		var z: float = min_z + (float(iz) + 0.5) * step_m
		for ix: int in range(nx):
			var x: float = min_x + (float(ix) + 0.5) * step_m
			if not _pt_in_poly_xz(x, z, poly):
				continue
			var sup: Dictionary = rust_ml.call("sample_habitat_ground_support_v5", x, z) as Dictionary
			if not bool(sup.get("ok", false)) or not bool(sup.get("canopy_suitable", false)):
				continue
			var sy: float = float(sup["y_m"])
			if _in_any_pv(x, z, sy - 0.15, sy + 10.0, protected_vols):
				continue
			if _in_any_parcel(x, z, parcels):
				continue
			if _hits_view_corridor(x, z, sy + 10.0, 3.25, view_corridors):
				continue
			forestable += 1
			for c: Vector3 in canopy_xzc:
				var dx: float = x - c.x
				var dz: float = z - c.y
				if dx * dx + dz * dz <= c.z * c.z:
					covered += 1
					break
	return {
		"forestable": forestable,
		"covered": covered,
		"pct": snappedf((float(covered) / float(forestable)) * 100.0, 0.01) if forestable > 0 else 0.0,
	}


func _pt_in_poly_xz(x: float, z: float, poly: Array) -> bool:
	var n: int = poly.size()
	var inside: bool = false
	var j: int = n - 1
	for i: int in range(n):
		var a: Array = poly[j] as Array
		var b: Array = poly[i] as Array
		var ax: float = float(a[0])
		var az: float = float(a[1])
		var bx: float = float(b[0])
		var bz: float = float(b[1])
		if ((bz > z) != (az > z)) and (x < (ax - bx) * (z - bz) / (az - bz) + bx):
			inside = not inside
		j = i
	return inside


func _pt_seg_dist_2d(px: float, pz: float, ax: float, az: float, bx: float, bz: float) -> float:
	var vx: float = bx - ax
	var vz: float = bz - az
	var lsq: float = vx * vx + vz * vz
	if lsq <= 1e-9:
		return Vector2(px - ax, pz - az).length()
	var t: float = clampf(((px - ax) * vx + (pz - az) * vz) / lsq, 0.0, 1.0)
	return Vector2(px - (ax + t * vx), pz - (az + t * vz)).length()


func _in_any_parcel(x: float, z: float, parcels: Array) -> bool:
	for pv: Variant in parcels:
		if _pt_in_poly_xz(x, z, (pv as Dictionary).get("polygonXZ", []) as Array):
			return true
	return false


func _in_any_pv(x: float, z: float, y_min: float, y_max: float, vols: Array) -> bool:
	for v_raw: Variant in vols:
		var v: Dictionary = v_raw as Dictionary
		var min_y: float = float(v.get("minY", -1e6))
		var max_y: float = float(v.get("maxY", 1e6))
		var pad: float = maxf(float(v.get("clearanceM", 0.0)), 0.0)
		if y_max < min_y - pad or y_min > max_y + pad:
			continue
		var geom: Dictionary = v.get("geometry", {}) as Dictionary
		var shape: String = str(geom.get("shape", "")).to_lower()
		if shape == "aabb_xz" or shape == "aabb":
			var mn: Array = geom.get("minXZ", [0.0, 0.0]) as Array
			var mx: Array = geom.get("maxXZ", [0.0, 0.0]) as Array
			if x >= float(mn[0]) - pad and x <= float(mx[0]) + pad and z >= float(mn[1]) - pad and z <= float(mx[1]) + pad:
				return true
		elif shape == "cylinder_xz" or shape == "cylinder":
			var c: Array = geom.get("centerXZ", [0.0, 0.0]) as Array
			var r: float = float(geom.get("radiusM", 0.0)) + pad
			if (x - float(c[0])) * (x - float(c[0])) + (z - float(c[1])) * (z - float(c[1])) <= r * r:
				return true
		elif shape == "corridor_xz":
			var pts: Array = geom.get("polylineXZ", []) as Array
			var hw: float = float(geom.get("halfWidthM", 2.0)) + pad
			for i: int in range(pts.size() - 1):
				var a: Array = pts[i] as Array
				var b: Array = pts[i + 1] as Array
				if _pt_seg_dist_2d(x, z, float(a[0]), float(a[1]), float(b[0]), float(b[1])) <= hw:
					return true
	return false


func _hits_view_corridor(x: float, z: float, top_y: float, pad_m: float, corridors: Array) -> bool:
	for c_raw: Variant in corridors:
		var c: Dictionary = c_raw as Dictionary
		var cam_v: Variant = c.get("camera", null)
		var cam_arr: Array = cam_v as Array if cam_v is Array else ((cam_v as Dictionary).get("posXYZ", []) as Array if cam_v is Dictionary else [])
		var tgt_arr: Array = c.get("targetPeakXYZ", []) as Array
		if cam_arr.size() < 3 or tgt_arr.size() < 3:
			continue
		var cx: float = float(cam_arr[0])
		var cy: float = float(cam_arr[1])
		var cz: float = float(cam_arr[2])
		var dx: float = float(tgt_arr[0]) - cx
		var dz: float = float(tgt_arr[2]) - cz
		var dh: float = sqrt(dx * dx + dz * dz)
		if dh < 1e-3:
			continue
		var s: float = ((x - cx) * dx + (z - cz) * dz) / dh
		if s <= 0.0 or s > dh:
			continue
		var perp: float = absf(((x - cx) * dz - (z - cz) * dx) / dh)
		var hw: float = maxf(s * tan(deg_to_rad(float(c.get("halfAngleDeg", 12.0)))), 1.5)
		if perp > hw + pad_m:
			continue
		var h_clear: float = cy + (s / dh) * (float(tgt_arr[1]) - cy) - maxf(float(c.get("clearanceM", 2.0)), 0.0)
		if top_y > h_clear + 1e-3:
			return true
	return false


func _audit_pilot_building_world_positions() -> Dictionary:
	var ws: Node = _world._world_stream
	var total: int = 0
	var in_pilot: int = 0
	var at_origin: int = 0
	var sample_bad: Array[String] = []
	if ws != null and is_instance_valid(ws) and ws.has_method("get_pilot_buildings_v5"):
		var recs: Array = ws.call("get_pilot_buildings_v5") as Array
		total = recs.size()
		for r_v: Variant in recs:
			if not (r_v is Dictionary):
				continue
			var r: Dictionary = r_v as Dictionary
			var bnode: Node3D = r.get("node", null) as Node3D
			var wp: Vector3 = bnode.global_position if (bnode != null and is_instance_valid(bnode)) else (r.get("pos", Vector3.ZERO) as Vector3)
			if wp.x >= -460.0 and wp.x <= -140.0 and wp.z >= -610.0 and wp.z <= -310.0:
				in_pilot += 1
			else:
				if absf(wp.x) < 1.0 and absf(wp.z) < 1.0:
					at_origin += 1
				if sample_bad.size() < 5:
					sample_bad.append("%s@%s" % [str(r.get("placement_id", "")), str(wp)])
	return {
		"total": total,
		"in_pilot_bounds": in_pilot,
		"stacked_at_origin_xz": at_origin,
		"sample_out_of_pilot": sample_bad,
	}


func _audit_top_triangle_subtrees(root_node: Node) -> Array[Dictionary]:
	var by_group: Dictionary = {}
	_walk_subtree_tris(root_node, "", by_group)
	var rows: Array[Dictionary] = []
	for k_v: Variant in by_group.keys():
		rows.append({"group": str(k_v), "tris": int(by_group[k_v])})
	rows.sort_custom(func(a: Dictionary, b: Dictionary) -> bool:
		return int(a["tris"]) > int(b["tris"])
	)
	return rows.slice(0, mini(rows.size(), 12))


func _walk_subtree_tris(node: Node, group_tag: String, out: Dictionary) -> void:
	if node is Node3D and not (node as Node3D).visible:
		return
	var nname: String = str(node.name)
	var next_tag: String = group_tag
	if nname in [
		"SeedHabitatRenderer", "BiomeCatalogScatter", "CoastalBluffGrove",
		"SliceSculptedTreesAndFlora", "DressedStaticMultiMeshes", "DressedInteractiveProps",
		"BorderCorridorProps", "MountainCityPatch", "DistrictBuildingsV1",
		"HeroLandmarks", "MegacityKitModules", "FluidAndAtomicProps",
		"ProceduralTerrainChunks", "HorizonV5Controller", "TerracedTerrain",
		"HydroMillAnchor", "SeedNpcEcologyRuntime", "HarborBrigantineRig",
	]:
		next_tag = nname
	var tag: String = next_tag if not next_tag.is_empty() else "OtherRoot"
	if node is MeshInstance3D:
		var mi: MeshInstance3D = node as MeshInstance3D
		if mi.mesh != null:
			var t: int = _simple_mesh_tris(mi.mesh)
			if t > 0:
				out[tag] = int(out.get(tag, 0)) + t
	elif node is MultiMeshInstance3D:
		var mmi: MultiMeshInstance3D = node as MultiMeshInstance3D
		var mm: MultiMesh = mmi.multimesh
		if mm != null and mm.mesh != null and mm.instance_count > 0:
			var ic: int = mm.visible_instance_count if (mm.visible_instance_count >= 0 and mm.visible_instance_count < mm.instance_count) else mm.instance_count
			if ic > 0:
				var t2: int = _simple_mesh_tris(mm.mesh) * ic
				out[tag] = int(out.get(tag, 0)) + t2
	for ch: Node in node.get_children():
		_walk_subtree_tris(ch, next_tag, out)


func _simple_mesh_tris(mesh: Mesh) -> int:
	if mesh is PrimitiveMesh:
		var arrs: Array = (mesh as PrimitiveMesh).get_mesh_arrays()
		if arrs.size() > Mesh.ARRAY_INDEX and arrs[Mesh.ARRAY_INDEX] is PackedInt32Array and not (arrs[Mesh.ARRAY_INDEX] as PackedInt32Array).is_empty():
			return (arrs[Mesh.ARRAY_INDEX] as PackedInt32Array).size() / 3
		if arrs.size() > Mesh.ARRAY_VERTEX and arrs[Mesh.ARRAY_VERTEX] is PackedVector3Array:
			return (arrs[Mesh.ARRAY_VERTEX] as PackedVector3Array).size() / 3
		return 0
	var total: int = 0
	for s: int in range(mesh.get_surface_count()):
		if mesh.surface_get_primitive_type(s) != Mesh.PRIMITIVE_TRIANGLES:
			continue
		var il: int = mesh.surface_get_array_index_len(s)
		total += (il / 3) if il >= 3 else (mesh.surface_get_array_len(s) / 3)
	return total


func _phase_2_measure_real_scene_and_verify_gates() -> void:
	# 1. Confirm v0.5 live production state (no fallback!)
	var v5_st: Dictionary = _world.get_v5_relief_status()
	_check(int(v5_st.get("generatorVersion", 0)) == 5 and bool(v5_st.get("v5_relief_active", false)), "SeedWorldMain live in generatorVersion == 5")
	_check(bool(v5_st.get("world_gen_configured", false)) and bool(v5_st.get("habitat_v5_configured", false)), "Rust SeedWorldGenNode & Habitat active")

	# 2. Load authoritative camera probe registry & relief plan
	var registry: Dictionary = SeedReliefProbe.load_camera_probes(PROBES_JSON_PATH)
	_check(bool(registry.get("ok", false)), "Loaded camera probes from " + PROBES_JSON_PATH)
	var cameras: Array = registry.get("cameras", []) as Array
	_check(cameras.size() >= 10, "Loaded all 10 H1-H3 & V1-V7 cameras (got %d)" % cameras.size())

	var plan_parsed: Variant = JSON.parse_string(FileAccess.get_file_as_string(RELIEF_PLAN_PATH))
	_check(plan_parsed is Dictionary, "Parsed " + RELIEF_PLAN_PATH)
	var plan_dict: Dictionary = plan_parsed as Dictionary if (plan_parsed is Dictionary) else {}

	# 3. Run REAL-MESH SeedReliefProbe.capture_geometry_metrics on the LIVE settled v0.5 scene!
	var opts: Dictionary = {
		"pilot_region_xz": registry.get("pilot_region_xz", SeedReliefProbe.DEFAULT_PILOT_BOUNDS_XZ),
		"south_bluff_region_xz": registry.get("south_bluff_region_xz", SeedReliefProbe.DEFAULT_SOUTH_BLUFF_BOUNDS_XZ),
		"protected_flat_exclusions": registry.get("protected_flat_exclusions", []),
		"grid_step_m": 2.0,
		"flat_tolerance_m": 0.15,
		"skyline_azimuth_bins": 48,
		"depth_raster_cols": 32,
		"depth_raster_rows": 16,
		"exclude_protected_flat_zones": true,
	}
	var probe_metrics: Dictionary = SeedReliefProbe.capture_geometry_metrics(_world, cameras, opts)
	_check(bool(probe_metrics.get("ok", false)), "SeedReliefProbe.capture_geometry_metrics succeeded on live v0.5 world")

	# 4. Run REAL-MESH SeedReliefSkyline.analyze_skyline across ALL 10 cameras (`H1-H3`, `V1-V7`)!
	var skyline_by_cam: Dictionary = {}
	for cam_raw: Variant in cameras:
		if not (cam_raw is Dictionary):
			continue
		var cam_d: Dictionary = cam_raw as Dictionary
		var cid: String = str(cam_d.get("id", ""))
		var sky: Dictionary = SeedReliefSkyline.analyze_skyline(_world, cam_d)
		_check(bool(sky.get("real_mesh_only", false)) and not bool(sky.get("synthetic_peaks_used", true)), "Skyline[%s] strictly real-mesh only (0 synthetic peaks)" % cid)
		skyline_by_cam[cid] = sky

	# 5. Measure live forest canopy coverage
	var canopy_info: Dictionary = _measure_live_habitat_canopy_pct(plan_dict)

	# 6. Extract every Astra Section 10.1 quantitative metric honestly
	var sg: Dictionary = probe_metrics.get("scene_geometry", {}) as Dictionary
	var tris_cat: Dictionary = sg.get("triangles_by_category", {}) as Dictionary
	var elev: Dictionary = probe_metrics.get("pilot_elevation", {}) as Dictionary
	var flat: Dictionary = probe_metrics.get("contiguous_flat_plane", {}) as Dictionary
	var slope: Dictionary = probe_metrics.get("slope_distribution", {}) as Dictionary
	var bldg: Dictionary = probe_metrics.get("building_grounding", {}) as Dictionary
	var bldg_pilot: Dictionary = bldg.get("pilot", {}) as Dictionary
	var mlayer: Dictionary = probe_metrics.get("multilayer_support", {}) as Dictionary

	var probe_cams_by_id: Dictionary = {}
	for c_raw: Variant in (probe_metrics.get("cameras", []) as Array):
		if c_raw is Dictionary:
			probe_cams_by_id[str((c_raw as Dictionary).get("id", ""))] = c_raw

	var p90_p10_m: float = float(elev.get("p90_minus_p10_m", 0.0))
	var ground_tiers: int = int(elev.get("distinct_elevation_tier_count", 0))
	var bldg_tiers: int = int(elev.get("distinct_building_tier_count", 0))
	var max_flat_open_m2: float = float(flat.get("largest_open_nonprotected_m2", 999999.0))
	var max_flat_raw_m2: float = float(flat.get("largest_raw_m2", 999999.0))
	var sb_cliff_pct: float = float(slope.get("south_bluff_pct_cliff_ge_45deg", 0.0))
	var sb_drops_ge12: int = int(slope.get("south_bluff_vertical_drops_ge_12m_count", 0))
	var sb_max_drop_m: float = float(slope.get("south_bluff_max_steep_drop_m", 0.0))
	var rock_arch_cnt: int = int(mlayer.get("natural_rock_arch_count", 0))
	var under_bridge_cnt: int = int(mlayer.get("under_bridge_or_arch_passage_count", 0))
	var pilot_gap_max_mm: float = float(bldg_pilot.get("max_gap_mm", 999.0))
	var pilot_gap_p95_mm: float = float(bldg_pilot.get("p95_gap_mm", 999.0))
	var canopy_primary_pct: float = float(canopy_info.get("primary_zone_pct", 0.0))

	var sky_h3: Dictionary = skyline_by_cam.get("H3", {}) as Dictionary
	var sky_v1: Dictionary = skyline_by_cam.get("V1", {}) as Dictionary
	var sky_v4: Dictionary = skyline_by_cam.get("V4", {}) as Dictionary
	var probe_h3: Dictionary = probe_cams_by_id.get("H3", {}) as Dictionary

	var h3_peak_deg: float = float(sky_h3.get("real_peak_elev_deg", -90.0))
	var v1_peak_deg: float = float(sky_v1.get("real_peak_elev_deg", -90.0))
	var v4_peak_deg: float = float(sky_v4.get("real_peak_elev_deg", -90.0))
	var h3_prom_deg: float = float(sky_h3.get("prominence_deg", 0.0))
	var v1_prom_deg: float = float(sky_v1.get("prominence_deg", 0.0))
	var v4_prom_deg: float = float(sky_v4.get("prominence_deg", 0.0))
	var h3_l18_hz_occ: float = float(sky_h3.get("horizon_occludes_l18_pct", 100.0))
	var h3_l20_hz_occ: float = float(sky_h3.get("horizon_occludes_l20_pct", 100.0))
	var h3_city_layers: int = int(probe_h3.get("city_silhouette_layers_count", 0))
	var h3_all_layers: int = int(probe_h3.get("silhouette_depth_layers_count", 0))
	var h3_sky_layers: int = int(sky_h3.get("distinct_silhouette_layers", 0))

	var ws_st: Dictionary = _world._world_stream.call("get_relief_v5_city_stats") as Dictionary if (_world._world_stream != null and _world._world_stream.has_method("get_relief_v5_city_stats")) else {}
	var ws_bldg_tiers: int = int(ws_st.get("distinct_pilot_tier_count", 0))
	var ws_bldg_gap_mm: float = float(ws_st.get("max_building_gap_mm", 999.0))
	var pilot_pos_audit: Dictionary = _audit_pilot_building_world_positions()
	var top_tri_subtrees: Array[Dictionary] = _audit_top_triangle_subtrees(_world)

	# 7. Assert EVERY Astra Section 10.1 gate strictly & honestly (ZERO weakening!)
	_check(p90_p10_m >= 12.0, "Gate 10.1: Walkable pilot P90 - P10 >= 12.0 m (got %.2f m)" % p90_p10_m)
	_check(bldg_tiers >= 7, "Gate 10.1: Real-mesh pilot building elevation tiers >= 7 (probe_bldg=%d, probe_ground=%d, city_stats=%d, in_pilot=%d/%d, at_origin=%d)" % [bldg_tiers, ground_tiers, ws_bldg_tiers, int(pilot_pos_audit["in_pilot_bounds"]), int(pilot_pos_audit["total"]), int(pilot_pos_audit["stacked_at_origin_xz"])])
	_check(int(pilot_pos_audit["stacked_at_origin_xz"]) == 0 and int(pilot_pos_audit["in_pilot_bounds"]) == int(pilot_pos_audit["total"]), "Gate 10.1: All %d PilotV5 buildings placed on solved pilot plinths (in_pilot=%d, stacked_at_origin_0_0=%d, samples=%s)" % [int(pilot_pos_audit["total"]), int(pilot_pos_audit["in_pilot_bounds"]), int(pilot_pos_audit["stacked_at_origin_xz"]), str(pilot_pos_audit["sample_out_of_pilot"])])
	_check(not bool(probe_h3.get("camera_underground", false)), "Gate 10.1: H3 camera pose must be above v0.5 ground (cam_y=%.2f, ground_y=%s, delta=%s)" % [float((probe_h3.get("pos", [0, 0, 0]) as Array)[1]), str(probe_h3.get("ground_y_at_camera", "null")), str(probe_h3.get("camera_height_above_ground_m", "null"))])
	_check(max_flat_open_m2 <= 800.0, "Gate 10.1: Max contiguous non-protected open flat plane <= 800 m2 (got %.1f m2, raw=%.1f m2)" % [max_flat_open_m2, max_flat_raw_m2])
	_check(sb_cliff_pct >= 30.0, "Gate 10.1: South bluff natural cliff >= 45 deg area >= 30.0%% (got %.2f%%)" % sb_cliff_pct)
	_check(sb_drops_ge12 >= 3, "Gate 10.1: South bluff natural cliff vertical drops >= 12 m count >= 3 (got %d, max_drop=%.2f m)" % [sb_drops_ge12, sb_max_drop_m])
	_check(rock_arch_cnt >= 1, "Gate 10.1: Real-mesh walkable natural rock arch count >= 1 (got %d)" % rock_arch_cnt)
	_check(under_bridge_cnt >= 2, "Gate 10.1: Real-mesh under-bridge/vault passage count >= 2 (got %d)" % under_bridge_cnt)
	_check(pilot_gap_max_mm <= 25.0, "Gate 10.1: Real-mesh pilot building grounding gap max <= 25.0 mm (got max=%.2f mm, p95=%.2f mm, city_stats=%.2f mm)" % [pilot_gap_max_mm, pilot_gap_p95_mm, ws_bldg_gap_mm])
	_check(canopy_primary_pct >= 55.0 and canopy_primary_pct <= 80.0, "Gate 10.1: Forest canopy coverage within 55%%-80%% (primary_zone=%.2f%%, combined=%.2f%%)" % [canopy_primary_pct, float(canopy_info.get("combined_bluff_pct", 0.0))])
	_check(h3_peak_deg >= 11.0 and h3_peak_deg <= 19.0, "Gate 10.1: H3 real-mesh Horizon peak elevation in 11-19 deg (got %.2f deg)" % h3_peak_deg)
	_check(v1_peak_deg >= 11.0 and v1_peak_deg <= 19.0, "Gate 10.1: V1 real-mesh Horizon peak elevation in 11-19 deg (got %.2f deg)" % v1_peak_deg)
	_check(v4_peak_deg >= 11.0 and v4_peak_deg <= 19.0, "Gate 10.1: V4 real-mesh Horizon peak elevation in 11-19 deg (got %.2f deg)" % v4_peak_deg)
	_check(h3_prom_deg >= 4.0 and v1_prom_deg >= 4.0 and v4_prom_deg >= 4.0, "Gate 10.1: Horizon peak-to-valley prominence >= 4.0 deg (H3=%.2f V1=%.2f V4=%.2f)" % [h3_prom_deg, v1_prom_deg, v4_prom_deg])
	_check(h3_l18_hz_occ == 0.0 and h3_l20_hz_occ == 0.0, "Gate 10.1: H3 L18/L20 Horizon occlusion == 0.0%% (got L18=%.2f%% L20=%.2f%%)" % [h3_l18_hz_occ, h3_l20_hz_occ])
	_check(h3_city_layers >= 4, "Gate 10.1: H3 visible city silhouette depth layers >= 4 (got city=%d all=%d skyline_layers=%d)" % [h3_city_layers, h3_all_layers, h3_sky_layers])

	# Triangle budget assertions (Astra 10.3)
	var ter_tris: int = int(tris_cat.get("terrain", 0))
	var hz_tris: int = int(tris_cat.get("horizon", 0))
	var fol_tris: int = int(tris_cat.get("foliage", 0))
	_check(ter_tris > 0 and ter_tris <= 250000, "Budget 10.3: Scene real terrain tris=%d <= 250,000" % ter_tris)
	_check(hz_tris > 0 and hz_tris <= 120000, "Budget 10.3: Scene real horizon tris=%d <= 120,000" % hz_tris)
	_check(fol_tris <= 250000, "Budget 10.3: Scene real foliage tris=%d <= 250,000" % fol_tris)

	# 8. Build clean before-vs-after `v0.4 -> v0.5` comparison table & print full diagnostics
	var table_lines: Array[String] = [
		"",
		"========================================================================================",
		"WP-050-T REAL-MESH v0.4 -> v0.5 QUANTITATIVE GEOMETRY & SKYLINE COMPARISON TABLE",
		"========================================================================================",
		"| Metric | v0.4 Baseline | v0.5 Measured | Astra Target | Status |",
		"|---|---:|---:|---:|---|",
		"| Walkable pilot P90 - P10 (m) | 9.75 m | %.2f m | >= 12.0 m | %s |" % [p90_p10_m, "PASS" if p90_p10_m >= 12.0 else "FAIL"],
		"| Pilot building/parcel tiers (probe/city) | 1 | %d / %d (ground=%d) | >= 7 | %s |" % [bldg_tiers, ws_bldg_tiers, ground_tiers, "PASS" if bldg_tiers >= 7 else "FAIL"],
		"| Max non-protected open flat plane (m2) | 27,016 m2 | %.1f m2 (raw=%.1f) | <= 800 m2 | %s |" % [max_flat_open_m2, max_flat_raw_m2, "PASS" if max_flat_open_m2 <= 800.0 else "FAIL"],
		"| South bluff natural cliff >= 45 deg (%%) | 20.74%% | %.2f%% | >= 30.0%% | %s |" % [sb_cliff_pct, "PASS" if sb_cliff_pct >= 30.0 else "FAIL"],
		"| South bluff cliff drops >= 12 m count | 0 | %d (max %.2f m) | >= 3 | %s |" % [sb_drops_ge12, sb_max_drop_m, "PASS" if sb_drops_ge12 >= 3 else "FAIL"],
		"| Walkable natural rock arch count | 0 | %d | >= 1 | %s |" % [rock_arch_cnt, "PASS" if rock_arch_cnt >= 1 else "FAIL"],
		"| Under-bridge / vault passage count | 0 | %d | >= 2 | %s |" % [under_bridge_cnt, "PASS" if under_bridge_cnt >= 2 else "FAIL"],
		"| Pilot building grounding gap max / P95 | n/a | %.2f / %.2f mm | <= 25.0 mm | %s |" % [pilot_gap_max_mm, pilot_gap_p95_mm, "PASS" if pilot_gap_max_mm <= 25.0 else "FAIL"],
		"| Forest canopy coverage (primary zone) | n/a | %.2f%% (comb=%.2f%%) | 55%%-80%% | %s |" % [canopy_primary_pct, float(canopy_info.get("combined_bluff_pct", 0.0)), "PASS" if (canopy_primary_pct >= 55.0 and canopy_primary_pct <= 80.0) else "FAIL"],
		"| Horizon peak elev H3 / V1 / V4 (deg) | 3.54-9.25 deg | %.2f / %.2f / %.2f | 11-19 deg | %s |" % [h3_peak_deg, v1_peak_deg, v4_peak_deg, "PASS" if (h3_peak_deg >= 11.0 and h3_peak_deg <= 19.0 and v1_peak_deg >= 11.0 and v1_peak_deg <= 19.0 and v4_peak_deg >= 11.0 and v4_peak_deg <= 19.0) else "FAIL"],
		"| Horizon prominence H3 / V1 / V4 (deg) | < 4.0 deg | %.2f / %.2f / %.2f | >= 4.0 deg | %s |" % [h3_prom_deg, v1_prom_deg, v4_prom_deg, "PASS" if (h3_prom_deg >= 4.0 and v1_prom_deg >= 4.0 and v4_prom_deg >= 4.0) else "FAIL"],
		"| H3 L18 / L20 Horizon occlusion (%%) | 70.83%% / 90.91%% | %.2f%% / %.2f%% | 0.0%% / 0.0%% | %s |" % [h3_l18_hz_occ, h3_l20_hz_occ, "PASS" if (h3_l18_hz_occ == 0.0 and h3_l20_hz_occ == 0.0) else "FAIL"],
		"| H3 visible city silhouette layers | < 4 | %d (all=%d, sky=%d) | >= 4 | %s |" % [h3_city_layers, h3_all_layers, h3_sky_layers, "PASS" if h3_city_layers >= 4 else "FAIL"],
		"| Real scene tris (terrain/hz/foliage) | n/a | %d / %d / %d | <=250k/120k/250k | %s |" % [ter_tris, hz_tris, fol_tris, "PASS" if (ter_tris <= 250000 and hz_tris <= 120000 and fol_tris <= 250000) else "FAIL"],
		"========================================================================================",
	]
	print("\n".join(table_lines))
	print(SeedReliefProbe.format_markdown_summary(probe_metrics))

	# Print per-camera SeedReliefSkyline breakdown across ALL 10 cameras
	print("## SeedReliefSkyline Real-Mesh Breakdown (ALL 10 Cameras H1-H3, V1-V7)")
	print("| Cam | Peak (deg) | Valley (deg) | Prom (deg) | Layers | L18 Hz Occ% | L20 Hz Occ% | Saddle (deg) | Hz Tris |")
	print("|---|---:|---:|---:|---:|---:|---:|---:|---:|")
	for cid: String in REQUIRED_CAMERA_IDS:
		var s: Dictionary = skyline_by_cam.get(cid, {}) as Dictionary
		print("| %s | %.2f | %.2f | %.2f | %d | %.2f%% | %.2f%% | %.2f | %d |" % [
			cid,
			float(s.get("real_peak_elev_deg", -90.0)),
			float(s.get("min_valley_elev_deg", -90.0)),
			float(s.get("prominence_deg", 0.0)),
			int(s.get("distinct_silhouette_layers", 0)),
			float(s.get("horizon_occludes_l18_pct", 100.0)),
			float(s.get("horizon_occludes_l20_pct", 100.0)),
			float(s.get("citadel_backdrop_saddle_deg", 0.0)),
			int(s.get("total_horizon_tris", 0)),
		])

	# Print detailed diagnostics for any detected gaps (top flat planes, worst buildings, detected passages)
	print("DIAG_TOP_OPEN_FLAT_PLANES ", JSON.stringify(flat.get("top_open_nonprotected_planes", [])))
	print("DIAG_WORST_PILOT_BUILDINGS ", JSON.stringify(bldg_pilot.get("worst_buildings", [])))
	print("DIAG_DETECTED_MULTILAYER_PASSAGES ", JSON.stringify(mlayer.get("detected_passages", [])))
	print("DIAG_SOUTH_BLUFF_DROPS ", JSON.stringify(slope.get("south_bluff_drop_segments", [])))
	print("DIAG_HABITAT_CANOPY ", JSON.stringify(canopy_info))
	print("DIAG_PILOT_BUILDING_POSITIONS ", JSON.stringify(pilot_pos_audit))
	print("DIAG_TOP_TRIANGLE_SUBTREES ", JSON.stringify(top_tri_subtrees))

	# Diagnostic-only H3 elevated above v0.5 terrain at (-196, 55.62, -568) (does NOT weaken H3 gate!)
	var h3_elev_cam: Dictionary = {
		"id": "H3_elevated_diag",
		"pos": [-196.0, 55.62, -568.0],
		"look_at": [300.0, 148.0, -1150.0],
		"fov_deg": 72.0,
		"far_m": 4500.0,
		"target_landmarks": ["L18", "L20", "L17", "L19"],
	}
	var h3_elev_sky: Dictionary = SeedReliefSkyline.analyze_skyline(_world, h3_elev_cam)
	var h3_elev_probe: Dictionary = SeedReliefProbe.capture_geometry_metrics(_world, [h3_elev_cam], opts)
	var h3_elev_c: Dictionary = (h3_elev_probe.get("cameras", [{}]) as Array)[0] as Dictionary if not (h3_elev_probe.get("cameras", []) as Array).is_empty() else {}
	print("DIAG_H3_ELEVATED_55_62M ", JSON.stringify({
		"sky_peak_deg": h3_elev_sky.get("real_peak_elev_deg", -90.0),
		"sky_far_peaks_deg": h3_elev_sky.get("far_peaks_elev_deg", -90.0),
		"sky_prom_deg": h3_elev_sky.get("prominence_deg", 0.0),
		"sky_layers": h3_elev_sky.get("distinct_silhouette_layers", 0),
		"sky_l18_hz_occ": h3_elev_sky.get("horizon_occludes_l18_pct", 100.0),
		"sky_l20_hz_occ": h3_elev_sky.get("horizon_occludes_l20_pct", 100.0),
		"probe_ground_y": h3_elev_c.get("ground_y_at_camera", null),
		"probe_underground": h3_elev_c.get("camera_underground", null),
		"probe_city_layers": h3_elev_c.get("city_silhouette_layers_count", 0),
		"probe_all_layers": h3_elev_c.get("silhouette_depth_layers_count", 0),
		"probe_l18": (h3_elev_c.get("landmarks", {}) as Dictionary).get("L18", {}),
		"probe_l20": (h3_elev_c.get("landmarks", {}) as Dictionary).get("L20", {}),
	}))

	_report = {
		"probe_metrics": probe_metrics,
		"skyline_by_cam": skyline_by_cam,
		"canopy_info": canopy_info,
		"city_stats": ws_st,
		"failures": _failures.duplicate(),
	}
	var f: FileAccess = FileAccess.open(REPORT_OUT_PATH, FileAccess.WRITE)
	if f != null:
		f.store_string(JSON.stringify(_report, "  "))
		f.close()
		print("V05_VISUAL_GEOMETRY_REPORT_PATH ", ProjectSettings.globalize_path(REPORT_OUT_PATH))
	_completed_suite = true


func _phase_3_teardown() -> void:
	if _world != null and is_instance_valid(_world):
		_world.cleanup()
		if _world.get_parent() != null:
			_world.get_parent().remove_child(_world)
		_world.free()
	_world = null
	_report.clear()


func _phase_4_verify_leaks_and_quit() -> void:
	var root_children_after: int = root.get_child_count()
	var orphans_after: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var orphan_delta: int = orphans_after - _baseline_orphans
	var active_phys: int = PhysicsServer3D.get_process_info(PhysicsServer3D.INFO_ACTIVE_OBJECTS)

	_check(_completed_suite, "Full v0.5 visual geometry probe suite ran to completion without script abort")
	_check(root_children_after == _baseline_root_children, "0 root child leaks (before=%d after=%d)" % [_baseline_root_children, root_children_after])
	_check(orphan_delta == 0, "0 orphan node leaks on teardown (delta=%d before=%d after=%d)" % [orphan_delta, _baseline_orphans, orphans_after])
	_check(active_phys == 0, "0 active Jolt physics objects leaked on teardown (got %d)" % active_phys)

	if _failures.is_empty():
		print("PASS headless_v05_visual_geometry checks=%d orphan_delta=%d active_phys=%d" % [_checks, orphan_delta, active_phys])
		quit(0)
	else:
		printerr("FAIL headless_v05_visual_geometry failures=%d checks=%d orphan_delta=%d active_phys=%d" % [_failures.size(), _checks, orphan_delta, active_phys])
		quit(1)
