extends SceneTree
## ORCH-ETA-5: Live World-Integrated Micro-Dioramas & Scenic Landforms Regression Gate
## + 4-Shot Live World Offline CPU PBR Snapshot Exporter.
##
## Strictly headless (`godot --headless`):
##   Regression verification gate (multi-biome live spawning, real GLB hydration,
##   grounding delta <= 0.15m, zero town/road/lair overlap, orphan_delta == 0, rid_delta == 0):
##     godot --headless --path godot --script res://tests/headless_eta5_live_micro_dioramas.gd
##
##   4-Shot Live World Snapshot Exporter (feeds `render-round4-cpu-input.mjs` + `render-round4-cpu.py --strict-water`):
##     godot --headless --path godot --script res://tests/headless_eta5_live_micro_dioramas.gd -- \
##       --out-dir /abs/snapshot/dir [--shots s1,s2,s3,s4] [--seed 20261221] [--width 1600] [--height 900]

const Exporter = preload("res://scripts/seed_scene_snapshot_exporter.gd")
const PlazaRuntime = preload("res://scripts/v5_plaza_runtime.gd")
const TerracePlan = preload("res://scripts/seed_terrace_plan.gd")
const GroundMaterial = preload("res://scripts/seed_ground_material.gd")
const WaterDomainRenderer = preload("res://scripts/seed_water_domain_renderer.gd")
const MicroLandscapeRuntime = preload("res://scripts/seed_micro_landscape_runtime.gd")
const AssetHydrator = preload("res://scripts/seed_asset_hydrator.gd")

const DEFAULT_WORLD_SEED: int = 20261221
const QUALITY_TIER: String = "High"

const SHOT_DEFS: Array[Dictionary] = [
	{
		"id": "01_forest_sunken_stone_gate_grotto",
		"template_id": "forest_sunken_stone_gate",
		"expected_biome": "whispering_forest",
		"expected_hero": "c10_run_half_sunken_stone_gate",
		"search_centers": [
			Vector2(2500.0, -1000.0),
			Vector2(2800.0, -1300.0),
			Vector2(4000.0, -1900.0),
			Vector2(4600.0, -1300.0),
			Vector2(2200.0, -1000.0),
		],
		"hour_f": 10.4,
		"cam_dist_m": 15.0,
		"cam_elev_m": 5.2,
		"fov_deg": 55.0,
		"prefer_ocean_backdrop": false,
	},
	{
		"id": "02_meadow_overturned_gilded_coach",
		"template_id": "roadside_overturned_gilded_coach",
		"expected_biome": "wildflower_meadow",
		"expected_hero": "c9_clu_overturned_gilded_coach",
		"search_centers": [
			Vector2(-1200.0, -640.0),
			Vector2(-2050.0, -640.0),
			Vector2(2600.0, 260.0),
			Vector2(3300.0, 520.0),
		],
		"hour_f": 14.2,
		"cam_dist_m": 14.2,
		"cam_elev_m": 4.8,
		"fov_deg": 55.0,
		"prefer_ocean_backdrop": false,
	},
	{
		"id": "03_canyon_abandoned_minecart_bridge",
		"template_id": "canyon_abandoned_minecart_crossing",
		"expected_biome": "terracotta_canyon",
		"expected_hero": "c10_run_abandoned_minecart_track",
		"search_centers": [
			Vector2(-4000.0, -1400.0),
			Vector2(-3600.0, -1100.0),
			Vector2(-4800.0, -2600.0),
			Vector2(-3200.0, -1100.0),
		],
		"hour_f": 15.0,
		"cam_dist_m": 15.0,
		"cam_elev_m": 5.4,
		"fov_deg": 55.0,
		"prefer_ocean_backdrop": false,
	},
	{
		"id": "04_coastal_whalebone_dune_saltpan",
		"template_id": "coastal_whalebone_saltpan_cove",
		"expected_biome": "coastal_bay",
		"expected_hero": "c10_cst_stranded_whalebone_dune",
		"search_centers": [
			Vector2(-1400.0, 350.0),
			Vector2(-1200.0, 110.0),
			Vector2(1200.0, 110.0),
			Vector2(-1600.0, 470.0),
		],
		"hour_f": 10.6,
		"cam_dist_m": 17.0,
		"cam_elev_m": 5.8,
		"fov_deg": 56.0,
		"prefer_ocean_backdrop": true,
	},
]

var _out_dir: String = ""
var _selected_shots: Array[String] = []
var _world_seed: int = DEFAULT_WORLD_SEED
var _viewport_w: int = 1600
var _viewport_h: int = 900
var _checks: int = 0
var _failures: Array[String] = []
var _shot_reports: Array[Dictionary] = []
var _discovered_biomes: Dictionary = {}
var _discovered_templates: Dictionary = {}


func _initialize() -> void:
	call_deferred("_run")


func _check(cond: bool, label: String, detail: String = "") -> void:
	_checks += 1
	if not cond:
		var msg: String = label if detail.is_empty() else "%s (%s)" % [label, detail]
		_failures.append(msg)
		printerr("ETA5_FAIL: " + msg)


static func _write_json(path_str: String, payload: Variant) -> void:
	var fh := FileAccess.open(path_str, FileAccess.WRITE)
	if fh == null:
		return
	fh.store_string(JSON.stringify(payload, "  ") + "\n")
	fh.close()


func _orphans() -> int:
	return int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))


func _render_rids() -> int:
	return int(RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TOTAL_OBJECTS_IN_FRAME))


func _want(shot_id: String) -> bool:
	return _selected_shots.is_empty() or _selected_shots.has(shot_id)


func _count_box_meshes_under(node: Node) -> int:
	if node == null or not is_instance_valid(node):
		return 0
	var count: int = 0
	if node is MeshInstance3D:
		if (node as MeshInstance3D).mesh is BoxMesh:
			count += 1
	elif node is MultiMeshInstance3D:
		var mm: MultiMesh = (node as MultiMeshInstance3D).multimesh
		if mm != null and mm.mesh is BoxMesh:
			count += 1
	for ch: Node in node.get_children():
		count += _count_box_meshes_under(ch)
	return count


func _sample_live_ground(world: Node3D, gen: Node, wx: float, wz: float, fallback_y: float = 40.0) -> Dictionary:
	var h: float = fallback_y
	var biome: String = ""
	var water_y: float = -100.0
	if is_instance_valid(gen) and gen.has_method("sample_world_atlas"):
		var a: Dictionary = gen.call("sample_world_atlas", _world_seed, wx, wz) as Dictionary
		if a.has("height_m"):
			h = float(a["height_m"])
		biome = str(a.get("biome_id", ""))
		if a.has("water_surface_y_m"):
			water_y = float(a["water_surface_y_m"])
	var sky_y: float = maxf(h + 240.0, 1000.0)
	var sup: Dictionary = world.call("sample_relief_support_v5", wx, sky_y, wz, sky_y + 180.0, 0.1) as Dictionary
	if bool(sup.get("found", false)):
		h = float(sup.get("y_m", h))
	return {"height_m": h, "biome_id": biome, "water_surface_y_m": water_y}


func _pump_regional_stream_at(world: Node3D, focus_pos: Vector3) -> Dictionary:
	var svc_stream: Variant = world.get("_svc_streaming")
	if svc_stream != null and is_instance_valid(svc_stream):
		if svc_stream.has_method("ensure_wilderness_regions_configured"):
			svc_stream.call("ensure_wilderness_regions_configured")
		var reg_v: Variant = svc_stream.get("_wilderness_regions")
		if reg_v is Node and is_instance_valid(reg_v):
			var reg: Node = reg_v as Node
			reg.call("update_viewer", focus_pos, QUALITY_TIER, 1)
			for _p: int in range(3200):
				var st: Dictionary = reg.call("status") as Dictionary
				var eco: Dictionary = st.get("ecology", {}) as Dictionary
				if int(st.get("pending", 0)) == 0 and int(eco.get("pending_patches", 0)) == 0:
					break
				reg.call("pump", true)
			return reg.call("status") as Dictionary
	return {}


func _set_world_daylight(world: Node3D, focus_pos: Vector3, hour_f: float) -> void:
	var phase: float = clampf(hour_f / 24.0, 0.0, 1.0)
	world.set("_world_minutes", phase * 1440.0)
	world.set("_v7_style_override_active", false)
	var atmo: Node = world.get_node_or_null("AtmosphereController")
	if atmo != null and atmo.has_method("set_time_of_day"):
		atmo.call("set_time_of_day", phase)
	var wv2: Variant = world.get("_atmosphere_v2")
	if wv2 != null and is_instance_valid(wv2) and wv2.has_method("set_day_phase"):
		wv2.call("set_day_phase", phase)
	world.call("apply_v5_environment_baseline", "noon_clear", focus_pos)
	if world.has_method("_sync_v5_aerial_atmosphere"):
		world.call("_sync_v5_aerial_atmosphere", true)


const CANOPY_CLEARANCE_MARGIN_M: float = 2.5


static func _is_canopy_tree_token(raw_name: String) -> bool:
	var low: String = raw_name.to_lower()
	for tok: String in ["oak", "pine", "birch", "willow", "palm", "maple", "spruce", "fir", "elm", "beech", "poplar", "larch", "apple", "cherry", "mangrove", "ginkgo", "locust"]:
		if low.contains(tok):
			return true
	return false


static func _point_distance_to_aabb(p: Vector3, box: AABB) -> float:
	var lo: Vector3 = box.position
	var hi: Vector3 = box.end
	if box.has_point(p):
		var dx: float = minf(p.x - lo.x, hi.x - p.x)
		var dy: float = minf(p.y - lo.y, hi.y - p.y)
		var dz: float = minf(p.z - lo.z, hi.z - p.z)
		return -minf(dx, minf(dy, dz))
	var q := Vector3(
		clampf(p.x, lo.x, hi.x),
		clampf(p.y, lo.y, hi.y),
		clampf(p.z, lo.z, hi.z)
	)
	return p.distance_to(q)


static func _segment_intersects_aabb_range(a: Vector3, b: Vector3, box: AABB, t_min_lim: float, t_max_lim: float) -> bool:
	var d: Vector3 = b - a
	var t_lo: float = t_min_lim
	var t_hi: float = t_max_lim
	for axis: int in range(3):
		var orig: float = a[axis]
		var dir: float = d[axis]
		var b_lo: float = box.position[axis]
		var b_hi: float = box.end[axis]
		if absf(dir) < 1.0e-6:
			if orig < b_lo or orig > b_hi:
				return false
		else:
			var inv_d: float = 1.0 / dir
			var t1: float = (b_lo - orig) * inv_d
			var t2: float = (b_hi - orig) * inv_d
			if t1 > t2:
				var tmp: float = t1
				t1 = t2
				t2 = tmp
			t_lo = maxf(t_lo, t1)
			t_hi = minf(t_hi, t2)
			if t_lo > t_hi:
				return false
	return t_hi >= t_min_lim and t_lo <= t_max_lim


static func _min_canopy_clearance(eye: Vector3, aabbs: Array[AABB]) -> float:
	var best: float = 999.0
	for box: AABB in aabbs:
		best = minf(best, _point_distance_to_aabb(eye, box))
	return best


static func _aabb_within_xz_radius(box: AABB, center: Vector3, r2: float) -> bool:
	var cx: float = clampf(center.x, box.position.x, box.end.x)
	var cz: float = clampf(center.z, box.position.z, box.end.z)
	var dx: float = cx - center.x
	var dz: float = cz - center.z
	return dx * dx + dz * dz <= r2


func _append_multimesh_aabbs(mmi: MultiMeshInstance3D, center: Vector3, r2: float, out: Array[AABB]) -> void:
	var mm: MultiMesh = mmi.multimesh
	if mm == null or mm.mesh == null:
		return
	var m_aabb: AABB = mm.mesh.get_aabb()
	if m_aabb.size.length_squared() <= 1.0e-6:
		return
	var xf_root: Transform3D = mmi.global_transform
	var meta_xfs: Array = []
	if mmi.has_meta("instance_transforms"):
		var raw_meta: Variant = mmi.get_meta("instance_transforms")
		if raw_meta is Array and not (raw_meta as Array).is_empty():
			meta_xfs = raw_meta as Array
	var base_cnt: int = meta_xfs.size() if not meta_xfs.is_empty() else mm.instance_count
	var cnt: int = mini(base_cnt, mm.visible_instance_count) if mm.visible_instance_count >= 0 else base_cnt
	for idx: int in range(cnt):
		var local_xf: Transform3D = (meta_xfs[idx] as Transform3D) if not meta_xfs.is_empty() else mm.get_instance_transform(idx)
		var world_aabb: AABB = (xf_root * local_xf) * m_aabb
		if _aabb_within_xz_radius(world_aabb, center, r2):
			out.append(world_aabb)


func _collect_nearby_canopy_aabbs(world: Node3D, center: Vector3, max_radius_m: float) -> Array[AABB]:
	var out: Array[AABB] = []
	var r2: float = max_radius_m * max_radius_m

	# 1. Exact transformed L0/L1 habitat MultiMeshInstance3D AABBs (canopy trees & saplings).
	var hab: Node = world.find_child("SeedHabitatRenderer", true, false)
	if hab != null and is_instance_valid(hab):
		var stack: Array[Node] = [hab]
		while not stack.is_empty():
			var cur: Node = stack.pop_back()
			if cur is MultiMeshInstance3D:
				var mmi: MultiMeshInstance3D = cur as MultiMeshInstance3D
				var layer: int = int(mmi.get_meta("habitat_layer", -1))
				if layer == 0 or layer == 1:
					_append_multimesh_aabbs(mmi, center, r2, out)
			for ch: Node in cur.get_children():
				stack.append(ch)

	# 2. Exact transformed regional Ecotone canopy tree MultiMeshInstance3D AABBs.
	var eco: Node = world.find_child("Ecotone", true, false)
	if eco != null and is_instance_valid(eco):
		var eco_stack: Array[Node] = [eco]
		while not eco_stack.is_empty():
			var cur_e: Node = eco_stack.pop_back()
			if cur_e is MultiMeshInstance3D:
				var e_mmi: MultiMeshInstance3D = cur_e as MultiMeshInstance3D
				var eco_lyr: String = str(e_mmi.get_meta("ecology_layer", "")).to_lower()
				var reg_role: String = str(e_mmi.get_meta("regional_role", "")).to_lower()
				if eco_lyr == "canopy" or reg_role == "tree" or _is_canopy_tree_token(str(e_mmi.name)):
					_append_multimesh_aabbs(e_mmi, center, r2, out)
			for ch_e: Node in cur_e.get_children():
				eco_stack.append(ch_e)

	# 3. Canopy tree MeshInstances placed directly under ScenicMicroLandscapes.
	var dio_root: Node = world.find_child("ScenicMicroLandscapes", true, false)
	if dio_root != null and is_instance_valid(dio_root):
		var dio_stack: Array[Node] = [dio_root]
		while not dio_stack.is_empty():
			var cur_d: Node = dio_stack.pop_back()
			if cur_d is MeshInstance3D:
				var mi: MeshInstance3D = cur_d as MeshInstance3D
				if mi.mesh != null:
					var aid: String = str(mi.get_meta("asset_id", ""))
					var p_aid: String = str(mi.get_parent().get_meta("asset_id", "")) if mi.get_parent() != null else ""
					var p_name: String = str(mi.get_parent().name) if mi.get_parent() != null else ""
					if _is_canopy_tree_token(aid) or _is_canopy_tree_token(p_aid) or _is_canopy_tree_token(p_name):
						var world_aabb_d: AABB = mi.global_transform * mi.mesh.get_aabb()
						if world_aabb_d.size.y >= 2.2 and _aabb_within_xz_radius(world_aabb_d, center, r2):
							out.append(world_aabb_d)
			for ch_d: Node in cur_d.get_children():
				dio_stack.append(ch_d)

	return out


func _prewarm_habitat_around(world: Node3D, focus_pos: Vector3) -> void:
	var ts: Node = world.get("_terrain_streamer") as Node
	if ts != null and is_instance_valid(ts) and ts.has_method("stream_relief_v6_around"):
		for _t: int in range(48):
			ts.call("stream_relief_v6_around", focus_pos, 1, 45.0)
	var ml: Node = world.get("_micro_landscape") as Node
	if ml != null and is_instance_valid(ml) and ml.has_method("set_habitat_focus_position"):
		ml.call("set_habitat_focus_position", focus_pos)


func _find_clean_diorama_camera(
	world: Node3D,
	gen: Node,
	diorama: Dictionary,
	cam_dist_m: float,
	cam_elev_m: float,
	prefer_ocean_backdrop: bool = false
) -> Dictionary:
	var wp: Vector3 = diorama.get("world_pos", Vector3.ZERO) as Vector3
	var yaw: float = float(diorama.get("yaw", 0.0))
	var center_xz := Vector2(wp.x, wp.z)

	# Prewarm local habitat tiles so tree-canopy AABBs are inspected honestly before picking camera azimuth.
	_prewarm_habitat_around(world, wp + Vector3(0.0, 2.0, 0.0))
	var canopy_aabbs: Array[AABB] = _collect_nearby_canopy_aabbs(world, wp, cam_dist_m * 1.45 + 12.0)

	var front_dir := Vector2(sin(yaw), cos(yaw)).normalized()
	var base_az: float = atan2(front_dir.y, front_dir.x)
	var cand_offsets_deg: Array[float] = [
		0.0, 15.0, -15.0, 30.0, -30.0, 45.0, -45.0, 60.0, -60.0,
		75.0, -75.0, 90.0, -90.0, 105.0, -105.0, 120.0, -120.0,
		135.0, -135.0, 150.0, -150.0, 165.0, -165.0, 180.0,
	]

	var best_eye := Vector3(wp.x + front_dir.x * cam_dist_m, wp.y + cam_elev_m, wp.z + front_dir.y * cam_dist_m)
	var best_score: float = -1.0e9
	var best_clearance: float = _min_canopy_clearance(best_eye, canopy_aabbs)
	var found_clear: bool = false
	var target := Vector3(wp.x, wp.y + 1.80, wp.z)

	for strict_sightline: bool in [true, false]:
		if found_clear:
			break
		for elev_boost: float in [0.0, 2.2, 4.0]:
			for dist_scale: float in [1.0, 0.86, 0.72, 1.15, 1.35]:
				var eff_dist: float = cam_dist_m * dist_scale
				for idx: int in range(cand_offsets_deg.size()):
					var az: float = base_az + deg_to_rad(cand_offsets_deg[idx])
					var dir2 := Vector2(cos(az), sin(az))
					var ex: float = center_xz.x + dir2.x * eff_dist
					var ez: float = center_xz.y + dir2.y * eff_dist
					var g_eye: Dictionary = _sample_live_ground(world, gen, ex, ez, wp.y)
					var eye_g_y: float = float(g_eye["height_m"])
					if eye_g_y <= 0.4:
						continue
					var cand_eye_y: float = maxf(wp.y + cam_elev_m + elev_boost, eye_g_y + 2.8)
					var cand_eye := Vector3(ex, cand_eye_y, ez)

					# Hard reject ANY camera eye inside or within 2.5m of an exact transformed L0/L1 canopy AABB.
					var inside_or_near: bool = false
					var min_aabb_clear: float = 999.0
					var sightline_penalty: float = 0.0
					for box: AABB in canopy_aabbs:
						var padded: AABB = box.grow(CANOPY_CLEARANCE_MARGIN_M)
						if padded.has_point(cand_eye):
							inside_or_near = true
							break
						var d_box: float = _point_distance_to_aabb(cand_eye, box)
						min_aabb_clear = minf(min_aabb_clear, d_box)
						var sight_box: AABB = box.grow(0.35)
						if _segment_intersects_aabb_range(cand_eye, target, sight_box, 0.0, 0.45):
							inside_or_near = true
							break
						if _segment_intersects_aabb_range(cand_eye, target, sight_box, 0.45, 0.86):
							if strict_sightline:
								inside_or_near = true
								break
							sightline_penalty += 240.0
					if inside_or_near:
						continue

					# Terrain sightline clearance
					var min_clear: float = 999.0
					for frac: float in [0.25, 0.50, 0.75]:
						var mx: float = lerpf(ex, center_xz.x, frac)
						var mz: float = lerpf(ez, center_xz.y, frac)
						var mg_y: float = float(_sample_live_ground(world, gen, mx, mz, wp.y)["height_m"])
						var ray_y: float = lerpf(cand_eye_y, target.y, frac)
						min_clear = minf(min_clear, ray_y - mg_y)

					# Coastal ocean backdrop bonus: look across the diorama out over open water (y <= 0.4m)
					var backdrop_bonus: float = 0.0
					if prefer_ocean_backdrop:
						var look2: Vector2 = (-dir2).normalized()
						var y_b1: float = float(_sample_live_ground(world, gen, center_xz.x + look2.x * 75.0, center_xz.y + look2.y * 75.0, wp.y)["height_m"])
						var y_b2: float = float(_sample_live_ground(world, gen, center_xz.x + look2.x * 150.0, center_xz.y + look2.y * 150.0, wp.y)["height_m"])
						if y_b1 <= 0.8 or y_b2 <= 0.2:
							backdrop_bonus += 140.0
						elif y_b2 < wp.y - 2.0:
							backdrop_bonus += 45.0

					var front_bonus: float = maxf(0.0, 16.0 - absf(cand_offsets_deg[idx]) * 0.14)
					var dist_penalty: float = absf(dist_scale - 1.0) * 14.0
					var elev_penalty: float = elev_boost * 6.0
					var score: float = minf(min_clear, 8.0) * 6.0 + minf(min_aabb_clear, 8.0) * 2.5 + front_bonus + backdrop_bonus - sightline_penalty - dist_penalty - elev_penalty - absf(eye_g_y - wp.y) * 0.75
					if not found_clear or score > best_score:
						found_clear = true
						best_score = score
						best_eye = cand_eye
						best_clearance = min_aabb_clear

	return {
		"eye": best_eye,
		"target": target,
		"min_canopy_clearance_m": best_clearance,
		"canopy_aabbs_checked": canopy_aabbs.size(),
		"found_clear": found_clear,
	}


func _locate_live_diorama_for_shot(ml: Node3D, shot: Dictionary) -> Dictionary:
	var want_tmpl: String = str(shot["template_id"])
	var want_biome: String = str(shot["expected_biome"])
	var centers: Array = shot["search_centers"] as Array

	# Pass 1: exact template_id match across deterministic biome search centers
	for c_v: Variant in centers:
		var c2: Vector2 = c_v as Vector2
		var probe := Vector3(c2.x, 40.0, c2.y)
		ml.call("ensure_regional_dioramas_around", probe, true)
		var hit: Dictionary = ml.call("find_nearest_live_diorama", probe, want_tmpl, "") as Dictionary
		if not hit.is_empty():
			return hit

	# Pass 2: biome match if template rotated cleanly in the probed sectors
	for c_v: Variant in centers:
		var c2: Vector2 = c_v as Vector2
		var probe := Vector3(c2.x, 40.0, c2.y)
		ml.call("ensure_regional_dioramas_around", probe, true)
		var hit_b: Dictionary = ml.call("find_nearest_live_diorama", probe, "", want_biome) as Dictionary
		if not hit_b.is_empty():
			return hit_b

	return {}


func _run() -> void:
	if DisplayServer.get_name() != "headless":
		printerr("ETA5_AUDIT: Must run strictly with godot --headless")
		quit(1)
		return

	var args: PackedStringArray = OS.get_cmdline_user_args()
	var i: int = 0
	while i < args.size():
		var tok: String = str(args[i])
		if (tok == "--out-dir" or tok == "--export-dir") and i + 1 < args.size():
			_out_dir = str(args[i + 1]).strip_edges()
			i += 2
		elif tok == "--shots" and i + 1 < args.size():
			for s: String in str(args[i + 1]).split(",", false):
				var cs: String = s.strip_edges()
				if not cs.is_empty():
					_selected_shots.append(cs)
			i += 2
		elif tok == "--seed" and i + 1 < args.size():
			_world_seed = int(args[i + 1])
			i += 2
		elif tok == "--width" and i + 1 < args.size():
			_viewport_w = maxi(320, int(args[i + 1]))
			i += 2
		elif tok == "--height" and i + 1 < args.size():
			_viewport_h = maxi(180, int(args[i + 1]))
			i += 2
		else:
			i += 1

	var export_mode: bool = not _out_dir.is_empty()
	if export_mode:
		DirAccess.make_dir_recursive_absolute(_out_dir)

	root.size = Vector2i(_viewport_w, _viewport_h)
	await process_frame

	if not ClassDB.class_exists(&"SeedMicroLandscapeNode") or not ClassDB.class_exists(&"SeedWorldGenNode"):
		GDExtensionManager.load_extension("res://seed_gdext.gdextension")

	_check(ClassDB.class_exists(&"SeedMicroLandscapeNode"), "SeedMicroLandscapeNode GDExtension class registered")
	_check(ClassDB.class_exists(&"SeedWorldGenNode"), "SeedWorldGenNode GDExtension class registered")

	# Warm static caches and capture leak baselines before live world mount
	await process_frame
	var baseline_orphans: int = _orphans()
	var baseline_rids: int = _render_rids()

	var scene: PackedScene = load("res://scenes/seed_world_main.tscn") as PackedScene
	_check(scene != null, "Loaded live SeedWorldMain scene")
	if scene == null:
		quit(1)
		return

	var world: Node3D = scene.instantiate() as Node3D
	world.call("configure_launch", {
		"quality_tier": QUALITY_TIER,
		"world_seed": _world_seed,
		"load_save": false,
		"generator_version": 5,
		"selected_character_id": "race_morningstar_human",
		"visual_style_preset": "B",
	})
	root.add_child(world)
	world.set_process(false)
	world.set_physics_process(false)
	world.get_node("Player").set_physics_process(false)
	world.call("set_camera_perspective_v2", true)
	world.get_node("SeedHud").call("set_clean_hud_hidden", true)
	await process_frame
	await process_frame

	var gen: Node = world.call("get_world_gen_node")
	var ml: Node3D = world.get("_micro_landscape") as Node3D
	_check(ml != null and is_instance_valid(ml), "Live SeedWorldMain mounted SeedMicroLandscapeRuntime")

	if ml != null and is_instance_valid(ml):
		var boot_stats: Dictionary = ml.call("get_stats") as Dictionary
		_check(bool(boot_stats.get("live_grounding_applied", false)), "Boot micro-dioramas automatically grounded onto live V5/R6 terrain", str(boot_stats))
		_check(int(boot_stats.get("boot_diorama_count", 0)) >= 8, "Boot world spawned >= 8 causal micro-dioramas", "got=%d" % int(boot_stats.get("boot_diorama_count", 0)))

		var boot_audit: Dictionary = ml.call("audit_live_diorama_grounding_and_clearances") as Dictionary
		_check(float(boot_audit.get("max_grounding_delta_m", 99.0)) <= 0.15, "Boot micro-dioramas grounding delta <= 0.15m", "max_delta=%.4f" % float(boot_audit.get("max_grounding_delta_m", 99.0)))
		_check((boot_audit.get("corner_gap_violations", []) as Array).is_empty(), "Boot micro-dioramas corner overhang gap <= 0.25m", "max_gap=%.4f violations=%s" % [float(boot_audit.get("max_corner_gap_m", 99.0)), str(boot_audit.get("corner_gap_violations", []))])
		_check((boot_audit.get("fallback_grounding_dioramas", []) as Array).is_empty(), "Boot micro-dioramas grounded cleanly without probe fallback", str(boot_audit.get("fallback_grounding_dioramas", [])))
		_check((boot_audit.get("overlap_violations", []) as Array).is_empty(), "Boot micro-dioramas have zero overlap with towns/roads/lairs/capitals", str(boot_audit.get("overlap_violations", [])))
		_check(int(boot_audit.get("fallback_props", 1)) == 0, "Boot micro-dioramas hydrate 100% real catalog GLBs (0 fallbacks)", str(boot_audit))

		var has_full_catalog: bool = DirAccess.dir_exists_absolute(ProjectSettings.globalize_path("res://assets/catalog"))

		# Visit all 4 distinct live world biome diorama regions!
		for shot: Dictionary in SHOT_DEFS:
			var shot_id: String = str(shot["id"])
			if not _want(shot_id):
				continue

			var dio: Dictionary = _locate_live_diorama_for_shot(ml, shot)
			_check(not dio.is_empty(), "%s located live regional micro-diorama in worldgen" % shot_id, "template=%s biome=%s" % [str(shot["template_id"]), str(shot["expected_biome"])])
			if dio.is_empty():
				continue

			var did: String = str(dio.get("id", ""))
			var tmpl_id: String = str(dio.get("template_id", ""))
			var bio: String = str(dio.get("biome", ""))
			var hero_id: String = str(dio.get("hero_asset_id", ""))
			var wp: Vector3 = dio.get("world_pos", Vector3.ZERO) as Vector3
			var props: Array = dio.get("hydrated_props", []) as Array
			var g_delta: float = float(dio.get("max_grounding_delta_m", 99.0))
			var c_gap: float = float(dio.get("max_corner_gap_m", 99.0))

			_discovered_biomes[bio] = true
			_discovered_templates[tmpl_id] = true

			_check(g_delta <= 0.15, "%s seamless grounding delta <= 0.15m" % shot_id, "delta=%.4f id=%s" % [g_delta, did])
			_check(c_gap <= 0.25 or bool(dio.get("allow_cliff_overhang", false)), "%s corner overhang gap <= 0.25m" % shot_id, "corner_gap=%.4f id=%s" % [c_gap, did])
			_check(props.size() >= 1, "%s hydrated real catalog GLB props" % shot_id, "count=%d" % props.size())
			if has_full_catalog:
				_check(hero_id == str(shot["expected_hero"]), "%s hydrated expected sculpted biome_wonder hero GLB" % shot_id, "expected=%s got=%s" % [str(shot["expected_hero"]), hero_id])
				_check(props.size() >= 5, "%s includes hero + contextual companion props & flora (>= 5)" % shot_id, "got=%d" % props.size())

			var fallbacks_here: int = 0
			for hp_v: Variant in props:
				if hp_v is Dictionary and not (str((hp_v as Dictionary).get("hydrated_from", "fallback")) in ["catalog", "m1_samples"]):
					fallbacks_here += 1
			_check(fallbacks_here == 0, "%s zero fallback placeholder props" % shot_id, "fallbacks=%d" % fallbacks_here)

			# Audit strict zero overlap against capitals, towns, roads, rivers, monster lairs, and peer dioramas
			var audit_now: Dictionary = ml.call("audit_live_diorama_grounding_and_clearances") as Dictionary
			_check((audit_now.get("overlap_violations", []) as Array).is_empty(), "%s zero overlap with towns/roads/lairs/capitals" % shot_id, str(audit_now.get("overlap_violations", [])))
			_check(float(audit_now.get("max_grounding_delta_m", 99.0)) <= 0.15, "%s active diorama grounding <= 0.15m" % shot_id, "max=%.4f" % float(audit_now.get("max_grounding_delta_m", 99.0)))
			_check((audit_now.get("corner_gap_violations", []) as Array).is_empty(), "%s active diorama corner overhang gap <= 0.25m" % shot_id, "max_gap=%.4f violations=%s" % [float(audit_now.get("max_corner_gap_m", 99.0)), str(audit_now.get("corner_gap_violations", []))])

			# Verify zero BoxMesh primitives anywhere in ScenicMicroLandscapes
			var dio_root: Node = ml.get_node_or_null("ScenicMicroLandscapes")
			_check(dio_root != null and _count_box_meshes_under(dio_root) == 0, "%s zero flat BoxMesh cubes under ScenicMicroLandscapes" % shot_id)

			# Verify live Jolt raycast hits the conformal diorama apron / terrain collider
			await physics_frame
			var space: PhysicsDirectSpaceState3D = root.world_3d.direct_space_state
			var ray_q := PhysicsRayQueryParameters3D.create(wp + Vector3(0.0, 12.0, 0.0), wp + Vector3(0.0, -8.0, 0.0))
			ray_q.collide_with_bodies = true
			ray_q.collide_with_areas = false
			var ray_hit: Dictionary = space.intersect_ray(ray_q)
			_check(not ray_hit.is_empty(), "%s Jolt Physics raycast hits live-grounded diorama collider" % shot_id, "pos=%s" % str(wp))

			var rec := {
				"id": shot_id,
				"diorama_id": did,
				"template_id": tmpl_id,
				"biome": bio,
				"hero_asset_id": hero_id,
				"world_pos": [wp.x, wp.y, wp.z],
				"hydrated_prop_count": props.size(),
				"max_grounding_delta_m": g_delta,
				"max_corner_gap_m": c_gap,
				"local_relief_m": float(dio.get("local_relief_m", 0.0)),
			}

			if export_mode:
				var stream_focus := wp + Vector3(0.0, 2.0, 0.0)
				_set_world_daylight(world, wp + Vector3(0.0, 3.0, 0.0), float(shot["hour_f"]))
				# Stream & prewarm regional Ecotone and L0/L1 habitat tiles BEFORE choosing camera azimuth
				# so exact transformed canopy AABBs are evaluated truthfully.
				_pump_regional_stream_at(world, stream_focus)
				ml.call("set_habitat_focus_position", stream_focus)
				_prewarm_habitat_around(world, stream_focus)

				var cam_info: Dictionary = _find_clean_diorama_camera(
					world,
					gen,
					dio,
					float(shot["cam_dist_m"]),
					float(shot["cam_elev_m"]),
					bool(shot.get("prefer_ocean_backdrop", false))
				)
				var eye: Vector3 = cam_info["eye"] as Vector3
				var target: Vector3 = cam_info["target"] as Vector3
				var min_canopy_clear_m: float = float(cam_info.get("min_canopy_clearance_m", 999.0))
				var canopy_aabbs_checked: int = int(cam_info.get("canopy_aabbs_checked", 0))
				var found_clear: bool = bool(cam_info.get("found_clear", false))
				var shot_dir: String = _out_dir.path_join(shot_id)
				DirAccess.make_dir_recursive_absolute(shot_dir)

				var post_clear_state := {"min_canopy_clearance_m": min_canopy_clear_m, "canopy_aabbs_checked": canopy_aabbs_checked}
				var after_cb := func() -> Dictionary:
					_pump_regional_stream_at(world, stream_focus)
					ml.call("set_habitat_focus_position", stream_focus)
					var post_aabbs: Array[AABB] = _collect_nearby_canopy_aabbs(world, wp, float(shot["cam_dist_m"]) * 1.45 + 12.0)
					post_clear_state["canopy_aabbs_checked"] = post_aabbs.size()
					post_clear_state["min_canopy_clearance_m"] = _min_canopy_clearance(eye, post_aabbs)
					return {"ok": true}

				var exp_res: Dictionary = Exporter.export_camera_snapshot(world, shot_id, QUALITY_TIER, _world_seed, shot_dir, {
					"camera_spec_override": {
						"ok": true,
						"id": shot_id,
						"pos": eye,
						"look_at": target,
						"stream_focus_pos": stream_focus,
						"fov_deg": float(shot["fov_deg"]),
						"far_m": 4500.0,
						"expected_tier": QUALITY_TIER,
					},
					"viewport_size": Vector2(_viewport_w, _viewport_h),
					"skip_hud": true,
					"after_camera_settle": after_cb,
					"require_horizon_rings": true,
					"expected_horizon_rings": 3,
					"require_exported_horizon_meshes": true,
				})
				var post_min_clear_m: float = float(post_clear_state["min_canopy_clearance_m"])
				_check(found_clear and post_min_clear_m >= CANOPY_CLEARANCE_MARGIN_M, "%s camera eye clears all L0/L1 canopy AABBs by >= 2.5m" % shot_id, "found_clear=%s min_clearance=%.2fm checked=%d eye=%s" % [str(found_clear), post_min_clear_m, int(post_clear_state["canopy_aabbs_checked"]), str(eye)])
				rec["min_canopy_clearance_m"] = post_min_clear_m
				rec["canopy_aabbs_checked"] = int(post_clear_state["canopy_aabbs_checked"])
				var exp_ok: bool = bool(exp_res.get("ok", false))
				_check(exp_ok, "%s exported live world snapshot cleanly" % shot_id, str(exp_res.get("error", "")))

				if exp_ok:
					var dump: Dictionary = exp_res.get("world_dump", {}) as Dictionary
					var glbs: Array = dump.get("hydrated_assets", []) as Array
					var arrs: Array = dump.get("array_meshes", []) as Array
					var hero_visible: bool = false
					var apron_visible: bool = false
					var diorama_glb_in_frustum: int = 0
					for ga_v: Variant in glbs:
						if not (ga_v is Dictionary):
							continue
						var ga: Dictionary = ga_v as Dictionary
						var np: String = str(ga.get("node_path", ""))
						if np.contains(did):
							diorama_glb_in_frustum += 1
							if str(ga.get("asset_id", "")) == hero_id:
								hero_visible = true
					for am_v: Variant in arrs:
						if not (am_v is Dictionary):
							continue
						var anp: String = str((am_v as Dictionary).get("node_path", ""))
						if anp.contains("TerrainStampMesh_%s" % did):
							apron_visible = true
					_check(hero_visible, "%s hero micro-diorama GLB verified IN-FRUSTUM in exported snapshot" % shot_id, "hero=%s did=%s" % [hero_id, did])
					_check(apron_visible, "%s conformal terrain apron verified IN-FRUSTUM in exported snapshot" % shot_id, "did=%s" % did)
					rec["eye"] = [eye.x, eye.y, eye.z]
					rec["target"] = [target.x, target.y, target.z]
					rec["diorama_glbs_in_frustum"] = diorama_glb_in_frustum
					rec["total_hydrated_assets"] = glbs.size()
					rec["total_array_meshes"] = arrs.size()
					rec["geometry_digest"] = str(exp_res.get("geometry_digest", ""))
					print("ETA5_SHOT_OK %s tmpl=%s biome=%s hero=%s pos=(%.1f,%.1f,%.1f) delta=%.3fm dio_glbs=%d total_glbs=%d" % [
						shot_id,
						tmpl_id,
						bio,
						hero_id,
						wp.x,
						wp.y,
						wp.z,
						g_delta,
						diorama_glb_in_frustum,
						glbs.size(),
					])

			_shot_reports.append(rec)

		if _selected_shots.is_empty():
			_check(_discovered_templates.size() >= 4, "Verified >= 4 distinct live sculpted micro-diorama templates", str(_discovered_templates.keys()))
			_check(_discovered_biomes.size() >= 4, "Verified >= 4 distinct live world biomes with micro-dioramas", str(_discovered_biomes.keys()))

	# Clean teardown & strict orphan_delta == 0 + rid_delta == 0 audit
	world.call("cleanup")
	root.remove_child(world)
	world.free()

	MicroLandscapeRuntime.clear_static_cache()
	AssetHydrator.clear_static_cache()
	PlazaRuntime.clear_static_cache()
	TerracePlan.clear_static_cache()
	GroundMaterial.release()
	WaterDomainRenderer.drain_pending()

	await process_frame
	await process_frame
	await process_frame

	var final_orphans: int = _orphans()
	var final_rids: int = _render_rids()
	var orphan_delta: int = final_orphans - baseline_orphans
	var rid_delta: int = maxi(final_rids - baseline_rids, 0)

	_check(orphan_delta == 0, "Zero orphan node leaks after full live world teardown", "baseline=%d final=%d delta=%d" % [baseline_orphans, final_orphans, orphan_delta])
	_check(rid_delta == 0, "Zero render RID leaks after full live world teardown", "baseline=%d final=%d delta=%d" % [baseline_rids, final_rids, rid_delta])

	if export_mode:
		_write_json(_out_dir.path_join("eta5_diorama_export_summary.json"), {
			"schema": "eta5_live_micro_dioramas_v1",
			"ok": _failures.is_empty(),
			"world_seed": _world_seed,
			"viewport": [_viewport_w, _viewport_h],
			"checks": _checks,
			"failures": _failures,
			"orphan_delta": orphan_delta,
			"rid_delta": rid_delta,
			"biomes_verified": _discovered_biomes.keys(),
			"templates_verified": _discovered_templates.keys(),
			"shots": _shot_reports,
		})

	if _failures.is_empty():
		print("PASS headless_eta5_live_micro_dioramas checks=%d shots=%d biomes=%d templates=%d orphan_delta=%d rid_delta=%d" % [
			_checks,
			_shot_reports.size(),
			_discovered_biomes.size(),
			_discovered_templates.size(),
			orphan_delta,
			rid_delta,
		])
		quit(0)
	else:
		printerr("FAIL headless_eta5_live_micro_dioramas checks=%d failures=%d orphan_delta=%d rid_delta=%d" % [
			_checks,
			_failures.size(),
			orphan_delta,
			rid_delta,
		])
		quit(1)
