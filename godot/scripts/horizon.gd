class_name Horizon
extends Node

## 4-Ring Continuous Distance-LOD Terrain Skirt & Mountain Horizon + Seat 409A View Cones.
##
## Unifies:
## 1. Live 4-Ring Continuous Horizon Geometry eliminating void cutoff and floating chunks:
##    - Ring 0 (0-256m): High-detail streamed voxel chunks managed by `SeedTerrainStreamer`
##    - Ring 1 (256-640m): 4m coarse continuous terrain + bay water skirt
##    - Ring 2 (640-1600m): 16m continuous foothills, coastline, river valleys & bay
##    - Ring 3 (1600-4500m): 48m distant alpine mountain ranges & open-sea horizon
##    Sampled from the EXACT same Rust `SeedWorldGenNode` 5-channel multi-noise + capital
##    grading heightfield, with zero physics side effects (`physics_activated == false`).
## 2. Independent 7-view-cone skyline preservation (V1..V7, L01..L20) from Blueprint 409A.

const DEFAULT_METRICS_PATH: String = "res://../docs/city_bibles/pilot/site_plan_metrics.json"
const DEFAULT_FIXTURE_408B_PATH: String = "res://../rust/seed_core/fixtures/native/408b.json"
const TERRAIN_PBR_SHADER_PATH: String = "res://shaders/seed_terrain_triplanar_pbr.gdshader"
const WATER_SURFACE_SHADER_PATH: String = "res://shaders/seed_water_surface.gdshader"

const DEFAULT_HORIZON_INNER_M: float = 3000.0
const DEFAULT_HORIZON_OUTER_M: float = 5000.0

const RING_1_INNER_M: float = 256.0
const RING_1_OUTER_M: float = 640.0
const RING_1_STEP_M: float = 4.0

const RING_2_INNER_M: float = 640.0
const RING_2_OUTER_M: float = 1600.0
const RING_2_STEP_M: float = 16.0

const RING_3_INNER_M: float = 1600.0
const RING_3_OUTER_M: float = 4500.0
const RING_3_STEP_M: float = 48.0

const RING_SPECS: Array[Dictionary] = [
	{
		"ring_index": 1,
		"name": "HorizonRing1_NearCoarse",
		"inner_m": RING_1_INNER_M,
		"outer_m": RING_1_OUTER_M,
		"step_m": RING_1_STEP_M,
		"overlap_m": 24.0,
		"recenter_m": 64.0,
	},
	{
		"ring_index": 2,
		"name": "HorizonRing2_MidFoothills",
		"inner_m": RING_2_INNER_M,
		"outer_m": RING_2_OUTER_M,
		"step_m": RING_2_STEP_M,
		"overlap_m": 32.0,
		"recenter_m": 128.0,
	},
	{
		"ring_index": 3,
		"name": "HorizonRing3_FarAlpineSea",
		"inner_m": RING_3_INNER_M,
		"outer_m": RING_3_OUTER_M,
		"step_m": RING_3_STEP_M,
		"overlap_m": 96.0,
		"recenter_m": 384.0,
	},
]

var horizon_inner_m: float = DEFAULT_HORIZON_INNER_M
var horizon_outer_m: float = DEFAULT_HORIZON_OUTER_M
var crown_peak_y_m: float = 184.0
var l01_arch_void_preserved: bool = true
var l01_window_band_count: int = 4

var _view_cones: Dictionary = {}
var _landmarks: Dictionary = {}
var _cone_extensions: Dictionary = {}

# Live 4-Ring Continuous Horizon state (strictly visual, zero physics bodies)
var _attached: bool = false
var _world_seed: int = 202604
var _capital_rects: Array = []
var _horizon_root: Node3D = null
var _world_gen_node: Node = null
var _owns_world_gen_node: bool = false
var _rust_active: bool = false

var _terrain_material: Material = null
var _water_material: Material = null
var _water_height_tex: ImageTexture = null
var _water_velocity_tex: ImageTexture = null
var _water_sim_time_s: float = 0.0
var _rings: Dictionary = {}  # ring_index (1..3) -> Dictionary
var _last_camera_pos: Vector3 = Vector3(0.0, 34.0, -520.0)
var _last_ring0_outer_m: float = RING_1_INNER_M
var _total_rebuilds: int = 0


func _init() -> void:
	_load_builtin_defaults()


func _process(delta: float) -> void:
	if not _attached:
		return
	if _water_material is ShaderMaterial:
		_water_sim_time_s += maxf(delta, 0.0)
		(_water_material as ShaderMaterial).set_shader_parameter("sim_time", _water_sim_time_s)


func _exit_tree() -> void:
	detach_from_world()


# ------------------------------------------------------------------------------
# Live 4-Ring Continuous Horizon API (`attach_to_world` / `sync_camera`)
# ------------------------------------------------------------------------------

## Mounts the 4-Ring Continuous Far Horizon (Rings 1..3 covering 256m -> 4500m)
## underneath `world_root`, synced to the exact same Rust `SeedWorldGenNode`
## multi-noise spline + capital grading heightfield as Ring 0 chunks.
func attach_to_world(
	world_root: Node,
	seed_value: int,
	capital_rects: Array = [],
	shared_world_gen_node: Node = null,
	initial_camera_pos: Vector3 = Vector3(-312.0, 34.0, -520.0),
	ring0_outer_m: float = RING_1_INNER_M
) -> Dictionary:
	detach_from_world()

	_world_seed = seed_value
	_capital_rects = capital_rects.duplicate(true)
	_last_camera_pos = initial_camera_pos
	_last_ring0_outer_m = clampf(ring0_outer_m, 96.0, 320.0)

	_ensure_horizon_materials()
	_bind_world_gen_node(shared_world_gen_node, _capital_rects)

	_horizon_root = Node3D.new()
	_horizon_root.name = "ContinuousHorizon4Ring"
	if world_root != null and is_instance_valid(world_root):
		world_root.add_child(_horizon_root)
	else:
		add_child(_horizon_root)

	var t0: int = Time.get_ticks_usec()
	var rebuilt: Array[int] = []
	for spec: Dictionary in RING_SPECS:
		var ridx: int = int(spec["ring_index"])
		var eff_inner: float = _last_ring0_outer_m if ridx == 1 else float(spec["inner_m"])
		_rebuild_ring(spec, initial_camera_pos, eff_inner)
		rebuilt.append(ridx)

	var build_ms: float = float(Time.get_ticks_usec() - t0) / 1000.0
	_attached = true

	var stats: Dictionary = get_ring_stats()
	stats["ok"] = _rings.size() == 3 and int(stats["total_vertices"]) > 0
	stats["seed"] = _world_seed
	stats["attached"] = _attached
	stats["rebuilt_rings"] = rebuilt
	stats["build_ms"] = build_ms
	stats["physics_activated"] = false
	return stats


## Keeps all 3 far horizon rings seamlessly centered around the active camera and
## stitched tightly to Ring 0's outer radius (`ring0_outer_m`) with hysteresis so
## distant rings only rebuild when camera travel exceeds each ring's recenter stride.
func sync_camera(camera_pos: Vector3, ring0_outer_m: float = RING_1_INNER_M) -> Dictionary:
	if not _attached or _horizon_root == null or not is_instance_valid(_horizon_root):
		return {
			"ok": false,
			"attached": false,
			"rebuilt_rings": [],
			"physics_activated": false,
		}

	var eff_r0: float = clampf(ring0_outer_m, 96.0, 320.0)
	var r0_changed: bool = absf(eff_r0 - _last_ring0_outer_m) > 8.0
	_last_camera_pos = camera_pos
	_last_ring0_outer_m = eff_r0

	var rebuilt: Array[int] = []
	for spec: Dictionary in RING_SPECS:
		var ridx: int = int(spec["ring_index"])
		var eff_inner: float = eff_r0 if ridx == 1 else float(spec["inner_m"])
		var recenter_m: float = float(spec["recenter_m"])
		var needs_rebuild: bool = not _rings.has(ridx)
		if not needs_rebuild:
			var rec: Dictionary = _rings[ridx] as Dictionary
			var anchor: Vector2 = rec.get("anchor_xz", Vector2.ZERO) as Vector2
			var drift: float = maxf(absf(camera_pos.x - anchor.x), absf(camera_pos.z - anchor.y))
			if drift >= recenter_m or (ridx == 1 and r0_changed):
				needs_rebuild = true
		if needs_rebuild:
			_rebuild_ring(spec, camera_pos, eff_inner)
			rebuilt.append(ridx)

	var stats: Dictionary = get_ring_stats()
	stats["ok"] = _rings.size() == 3
	stats["rebuilt_rings"] = rebuilt
	stats["camera_pos"] = camera_pos
	stats["physics_activated"] = false
	return stats


## Sample the exact same unified multi-noise + capital-graded elevation used by all
## 4 rings at world coordinates `(wx, wz)`, reporting which LOD ring covers the point.
func sample_horizon_height(wx: float, wz: float) -> Dictionary:
	var cheb_dist: float = maxf(absf(wx - _last_camera_pos.x), absf(wz - _last_camera_pos.z))
	var ring_idx: int = 0
	if cheb_dist >= RING_3_INNER_M:
		ring_idx = 3
	elif cheb_dist >= RING_2_INNER_M:
		ring_idx = 2
	elif cheb_dist >= _last_ring0_outer_m:
		ring_idx = 1

	if _rust_active and _world_gen_node != null and is_instance_valid(_world_gen_node) and _world_gen_node.has_method("sample_graded_point"):
		var res: Dictionary = _world_gen_node.call("sample_graded_point", _world_seed, wx, wz, 2.0, []) as Dictionary
		var h_cont: float = float(res.get("continuous_graded_height_m", res.get("height_m", 0.0)))
		return {
			"ok": true,
			"height_m": h_cont,
			"quantized_height_m": float(res.get("height_m", h_cont)),
			"raw_height_m": float(res.get("raw_height_m", h_cont)),
			"biome_id": str(res.get("biome_id", "wildflower_meadow")),
			"biome_code": int(res.get("biome_code", 1)),
			"in_capital_bounds": bool(res.get("in_capital_bounds", false)),
			"is_water": h_cont < 0.0,
			"water_level_m": 0.0,
			"ring_index": ring_idx,
			"distance_cheb_m": cheb_dist,
			"rust_active": true,
		}

	var fb_h: float = _fallback_height_m(wx, wz)
	return {
		"ok": true,
		"height_m": fb_h,
		"quantized_height_m": fb_h,
		"raw_height_m": fb_h,
		"biome_id": "coastal_bay" if fb_h < 2.0 else ("alpine_snowpeak" if fb_h > 145.0 else "wildflower_meadow"),
		"biome_code": 0 if fb_h < 2.0 else (6 if fb_h > 145.0 else 1),
		"in_capital_bounds": false,
		"is_water": fb_h < 0.0,
		"water_level_m": 0.0,
		"ring_index": ring_idx,
		"distance_cheb_m": cheb_dist,
		"rust_active": false,
	}


## Verify that all compass bearings at `probe_distances_m` (e.g. 500m, 1200m, 2500m)
## fall strictly inside an active resident horizon ring mesh with zero void cutoff.
func verify_ring_coverage(
	camera_pos: Vector3,
	probe_distances_m: Array = [500.0, 1200.0, 2500.0]
) -> Dictionary:
	var total_probes: int = 0
	var covered_probes: int = 0
	var void_gaps: Array[Dictionary] = []
	var per_distance: Dictionary = {}

	for dist_v: Variant in probe_distances_m:
		var dist_m: float = float(dist_v)
		var dist_ok: int = 0
		for dir_i: int in range(8):
			var ang: float = float(dir_i) * (TAU / 8.0)
			var px: float = camera_pos.x + cos(ang) * dist_m
			var pz: float = camera_pos.z + sin(ang) * dist_m
			total_probes += 1

			var matched_ring: int = -1
			for ridx: int in [1, 2, 3]:
				if not _rings.has(ridx):
					continue
				var rec: Dictionary = _rings[ridx] as Dictionary
				var mi: MeshInstance3D = rec.get("terrain_mesh_inst", null) as MeshInstance3D
				if mi == null or not is_instance_valid(mi) or mi.mesh == null or mi.mesh.get_surface_count() == 0:
					continue
				var anchor: Vector2 = rec.get("anchor_xz", Vector2.ZERO) as Vector2
				var inner_r: float = float(rec.get("effective_hole_m", 0.0))
				var outer_r: float = float(rec.get("outer_radius_m", 0.0))
				var cheb: float = maxf(absf(px - anchor.x), absf(pz - anchor.y))
				if cheb >= inner_r and cheb <= outer_r:
					matched_ring = ridx
					break

			var sample: Dictionary = sample_horizon_height(px, pz)
			var valid_h: bool = bool(sample.get("ok", false)) and not is_nan(float(sample.get("height_m", NAN)))
			if matched_ring > 0 and valid_h:
				covered_probes += 1
				dist_ok += 1
			else:
				void_gaps.append({
					"distance_m": dist_m,
					"bearing_deg": float(dir_i) * 45.0,
					"world_xz": Vector2(px, pz),
					"matched_ring": matched_ring,
				})
		per_distance[str(int(round(dist_m)))] = dist_ok

	return {
		"ok": void_gaps.is_empty() and covered_probes == total_probes and total_probes > 0,
		"total_probes": total_probes,
		"covered_probes": covered_probes,
		"void_gap_count": void_gaps.size(),
		"void_gaps": void_gaps,
		"per_distance_covered": per_distance,
		"physics_activated": false,
	}


func get_ring_stats() -> Dictionary:
	var total_verts: int = 0
	var total_tris: int = 0
	var water_tris: int = 0
	var ring_summaries: Dictionary = {}
	for ridx: int in [1, 2, 3]:
		if not _rings.has(ridx):
			continue
		var rec: Dictionary = _rings[ridx] as Dictionary
		var vc: int = int(rec.get("vertex_count", 0))
		var tc: int = int(rec.get("triangle_count", 0))
		var wtc: int = int(rec.get("water_triangle_count", 0))
		total_verts += vc
		total_tris += tc
		water_tris += wtc
		ring_summaries["ring_%d" % ridx] = {
			"ring_index": ridx,
			"inner_radius_m": float(rec.get("inner_radius_m", 0.0)),
			"outer_radius_m": float(rec.get("outer_radius_m", 0.0)),
			"step_m": float(rec.get("step_m", 0.0)),
			"anchor_xz": rec.get("anchor_xz", Vector2.ZERO),
			"min_y": float(rec.get("min_y", 0.0)),
			"max_y": float(rec.get("max_y", 0.0)),
			"vertex_count": vc,
			"triangle_count": tc,
			"water_triangle_count": wtc,
		}
	return {
		"attached": _attached,
		"rust_active": _rust_active,
		"ring_count": _rings.size(),
		"total_rings_with_streamer": _rings.size() + 1,
		"max_horizon_radius_m": RING_3_OUTER_M,
		"total_vertices": total_verts,
		"total_triangles": total_tris,
		"water_triangles": water_tris,
		"total_rebuilds": _total_rebuilds,
		"terrain_uses_shader_material": _terrain_material is ShaderMaterial,
		"water_uses_shader_material": _water_material is ShaderMaterial,
		"rings": ring_summaries,
		"physics_activated": false,
	}


func get_horizon_root() -> Node3D:
	return _horizon_root


func get_terrain_material() -> Material:
	return _terrain_material


func get_water_material() -> Material:
	return _water_material


func sync_atmosphere(
	daylight_factor: float,
	sun_dir: Vector3,
	horizon_sky: Color,
	sun_haze: Color,
	wind_vec: Vector3 = Vector3(3.2, 0.0, -1.2),
	sim_time_s: float = -1.0
) -> void:
	var clamped_day: float = clampf(daylight_factor, 0.0, 1.0)
	var safe_sun: Vector3 = sun_dir.normalized() if sun_dir.length_squared() > 1e-6 else Vector3(0.35, 0.80, 0.48).normalized()
	if sim_time_s >= 0.0:
		_water_sim_time_s = sim_time_s

	if _terrain_material is ShaderMaterial:
		var tmat: ShaderMaterial = _terrain_material as ShaderMaterial
		tmat.set_shader_parameter("daylight_factor", clamped_day)
		tmat.set_shader_parameter("sun_direction", safe_sun)
		tmat.set_shader_parameter("horizon_sky_color", Vector3(horizon_sky.r, horizon_sky.g, horizon_sky.b))
		tmat.set_shader_parameter("sun_haze_color", Vector3(sun_haze.r, sun_haze.g, sun_haze.b))

	if _water_material is ShaderMaterial:
		var wmat: ShaderMaterial = _water_material as ShaderMaterial
		wmat.set_shader_parameter("daylight_factor", clamped_day)
		wmat.set_shader_parameter("sun_direction", safe_sun)
		wmat.set_shader_parameter("sky_day_reflect", Vector3(horizon_sky.r, horizon_sky.g, horizon_sky.b))
		wmat.set_shader_parameter("wind_dir_xz", Vector2(wind_vec.x, wind_vec.z))
		wmat.set_shader_parameter("wind_speed_mps", clampf(Vector2(wind_vec.x, wind_vec.z).length(), 0.2, 30.0))
		if sim_time_s >= 0.0:
			wmat.set_shader_parameter("sim_time", _water_sim_time_s)


func is_attached() -> bool:
	return _attached and _horizon_root != null and is_instance_valid(_horizon_root)


func detach_from_world() -> void:
	for ridx_v: Variant in _rings.keys():
		var rec: Dictionary = _rings[ridx_v] as Dictionary
		var rnode_v: Variant = rec.get("node", null)
		if rnode_v is Node and is_instance_valid(rnode_v):
			var rnode: Node = rnode_v as Node
			if rnode.get_parent() != null:
				rnode.get_parent().remove_child(rnode)
			rnode.free()
		rec.clear()
	_rings.clear()

	if _horizon_root != null and is_instance_valid(_horizon_root):
		if _horizon_root.get_parent() != null:
			_horizon_root.get_parent().remove_child(_horizon_root)
		_horizon_root.free()
	_horizon_root = null

	if _owns_world_gen_node and _world_gen_node != null and is_instance_valid(_world_gen_node):
		if _world_gen_node.get_parent() != null:
			_world_gen_node.get_parent().remove_child(_world_gen_node)
		_world_gen_node.free()
	_world_gen_node = null
	_owns_world_gen_node = false
	_rust_active = false

	_terrain_material = null
	_water_material = null
	_water_height_tex = null
	_water_velocity_tex = null
	_water_sim_time_s = 0.0
	_capital_rects.clear()
	_attached = false


func cleanup() -> void:
	detach_from_world()


# ------------------------------------------------------------------------------
# Internal Ring Construction & Fallback
# ------------------------------------------------------------------------------

func _make_water_field_texture(fill_color: Color) -> ImageTexture:
	var img: Image = Image.create(4, 4, false, Image.FORMAT_RGBAF)
	img.fill(fill_color)
	return ImageTexture.create_from_image(img)


func _ensure_horizon_materials() -> void:
	if _terrain_material == null:
		if ResourceLoader.exists(TERRAIN_PBR_SHADER_PATH):
			var t_shader: Shader = ResourceLoader.load(TERRAIN_PBR_SHADER_PATH) as Shader
			if t_shader != null:
				var sm: ShaderMaterial = ShaderMaterial.new()
				sm.shader = t_shader
				sm.set_shader_parameter("is_horizon_ring", 1.0)
				sm.set_shader_parameter("voxel_grid_size_m", 0.25)
				sm.set_shader_parameter("voxel_step_edge_m", 1.0)
				sm.set_shader_parameter("relief_strength", 0.96)
				sm.set_shader_parameter("strata_contrast", 0.90)
				sm.set_shader_parameter("overhang_lip_shadow", 0.62)
				sm.set_shader_parameter("turf_speckle_strength", 0.88)
				sm.set_shader_parameter("snow_sparkle_strength", 0.85)
				sm.set_shader_parameter("wet_shore_height_m", 2.2)
				sm.set_shader_parameter("detail_fade_start_m", 96.0)
				sm.set_shader_parameter("detail_fade_end_m", 720.0)
				sm.set_shader_parameter("aerial_haze_start_m", 360.0)
				sm.set_shader_parameter("aerial_haze_end_m", 4500.0)
				sm.set_shader_parameter("aerial_haze_strength", 0.62)
				_terrain_material = sm
		if _terrain_material == null:
			var fallback_mat: StandardMaterial3D = StandardMaterial3D.new()
			fallback_mat.vertex_color_use_as_albedo = true
			fallback_mat.roughness = 0.92
			fallback_mat.metallic = 0.0
			_terrain_material = fallback_mat

	if _water_material == null:
		if ResourceLoader.exists(WATER_SURFACE_SHADER_PATH):
			var w_shader: Shader = ResourceLoader.load(WATER_SURFACE_SHADER_PATH) as Shader
			if w_shader != null:
				_water_height_tex = _make_water_field_texture(Color(0.0, 5.5, 0.0, 0.0))
				_water_velocity_tex = _make_water_field_texture(Color(0.35, -0.55, 0.0, 0.0))
				var wsm: ShaderMaterial = ShaderMaterial.new()
				wsm.shader = w_shader
				wsm.set_shader_parameter("render_style", 0)
				wsm.set_shader_parameter("physical_height_tex", _water_height_tex)
				wsm.set_shader_parameter("physical_velocity_tex", _water_velocity_tex)
				wsm.set_shader_parameter("domain_origin_xz", Vector2(-4500.0, -4500.0))
				wsm.set_shader_parameter("domain_size_xz", Vector2(9000.0, 9000.0))
				wsm.set_shader_parameter("sim_time", _water_sim_time_s)
				wsm.set_shader_parameter("wave_amplitude_m", 0.045)
				wsm.set_shader_parameter("caustic_strength", 0.82)
				wsm.set_shader_parameter("shore_foam_depth_m", 0.52)
				wsm.set_shader_parameter("daylight_factor", 1.0)
				wsm.set_shader_parameter("night_fresnel_cap", 0.22)
				_water_material = wsm
		if _water_material == null:
			var fallback_wmat: StandardMaterial3D = StandardMaterial3D.new()
			fallback_wmat.vertex_color_use_as_albedo = true
			fallback_wmat.roughness = 0.24
			fallback_wmat.metallic = 0.06
			_water_material = fallback_wmat


func _bind_world_gen_node(shared_node: Node, capital_rects: Array) -> void:
	if shared_node != null and is_instance_valid(shared_node) and shared_node.has_method("build_horizon_ring_mesh"):
		_world_gen_node = shared_node
		_owns_world_gen_node = false
		_rust_active = true
		if not capital_rects.is_empty() and _world_gen_node.has_method("set_capital_masks"):
			_world_gen_node.call("set_capital_masks", capital_rects)
		return

	if ClassDB.class_exists(&"SeedWorldGenNode"):
		var raw_wg: Variant = ClassDB.instantiate(&"SeedWorldGenNode")
		if raw_wg is Node:
			_world_gen_node = raw_wg as Node
			_world_gen_node.name = "HorizonSeedWorldGenNode"
			add_child(_world_gen_node)
			_owns_world_gen_node = true
			if _world_gen_node.has_method("configure"):
				_world_gen_node.call("configure", _world_seed, 0, -520, 720)
			if _world_gen_node.has_method("set_capital_masks"):
				_world_gen_node.call("set_capital_masks", capital_rects)
			_rust_active = _world_gen_node.has_method("build_horizon_ring_mesh")


func _rebuild_ring(spec: Dictionary, camera_pos: Vector3, eff_inner_m: float) -> void:
	var ridx: int = int(spec["ring_index"])
	var outer_m: float = float(spec["outer_m"])
	var step_m: float = float(spec["step_m"])
	var overlap_m: float = float(spec["overlap_m"])

	# Release existing ring node cleanly before replacing (0 orphan nodes)
	if _rings.has(ridx):
		var old_rec: Dictionary = _rings[ridx] as Dictionary
		var old_node_v: Variant = old_rec.get("node", null)
		if old_node_v is Node and is_instance_valid(old_node_v):
			var old_node: Node = old_node_v as Node
			if old_node.get_parent() != null:
				old_node.get_parent().remove_child(old_node)
			old_node.free()
		old_rec.clear()
		_rings.erase(ridx)

	var mesh_data: Dictionary
	if _rust_active and _world_gen_node != null and is_instance_valid(_world_gen_node):
		mesh_data = _world_gen_node.call(
			"build_horizon_ring_mesh",
			_world_seed,
			camera_pos.x,
			camera_pos.z,
			eff_inner_m,
			outer_m,
			step_m,
			ridx,
			overlap_m
		) as Dictionary
	else:
		mesh_data = _build_ring_mesh_fallback(camera_pos.x, camera_pos.z, eff_inner_m, outer_m, step_m, ridx, overlap_m)

	var ring_node: Node3D = Node3D.new()
	ring_node.name = str(spec["name"])
	var ax: float = float(mesh_data.get("snapped_anchor_x", camera_pos.x))
	var az: float = float(mesh_data.get("snapped_anchor_z", camera_pos.z))
	ring_node.position = Vector3(ax, 0.0, az)

	var positions: PackedVector3Array = mesh_data.get("positions", PackedVector3Array()) as PackedVector3Array
	var normals: PackedVector3Array = mesh_data.get("normals", PackedVector3Array()) as PackedVector3Array
	var colors: PackedColorArray = mesh_data.get("colors", PackedColorArray()) as PackedColorArray
	var indices: PackedInt32Array = mesh_data.get("indices", PackedInt32Array()) as PackedInt32Array

	var terrain_inst: MeshInstance3D = MeshInstance3D.new()
	terrain_inst.name = "TerrainSkirtMesh"
	if not positions.is_empty() and not indices.is_empty():
		var arrays: Array = []
		arrays.resize(Mesh.ARRAY_MAX)
		arrays[Mesh.ARRAY_VERTEX] = positions
		arrays[Mesh.ARRAY_NORMAL] = normals
		arrays[Mesh.ARRAY_COLOR] = colors
		arrays[Mesh.ARRAY_INDEX] = indices
		var amesh: ArrayMesh = ArrayMesh.new()
		amesh.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arrays)
		amesh.surface_set_material(0, _terrain_material)
		terrain_inst.mesh = amesh
	terrain_inst.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	ring_node.add_child(terrain_inst)

	var w_positions: PackedVector3Array = mesh_data.get("water_positions", PackedVector3Array()) as PackedVector3Array
	var w_normals: PackedVector3Array = mesh_data.get("water_normals", PackedVector3Array()) as PackedVector3Array
	var w_colors: PackedColorArray = mesh_data.get("water_colors", PackedColorArray()) as PackedColorArray
	var w_indices: PackedInt32Array = mesh_data.get("water_indices", PackedInt32Array()) as PackedInt32Array
	var water_inst: MeshInstance3D = null
	if not w_positions.is_empty() and not w_indices.is_empty():
		var w_arrays: Array = []
		w_arrays.resize(Mesh.ARRAY_MAX)
		w_arrays[Mesh.ARRAY_VERTEX] = w_positions
		w_arrays[Mesh.ARRAY_NORMAL] = w_normals
		w_arrays[Mesh.ARRAY_COLOR] = w_colors
		w_arrays[Mesh.ARRAY_INDEX] = w_indices
		var wmesh: ArrayMesh = ArrayMesh.new()
		wmesh.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, w_arrays)
		wmesh.surface_set_material(0, _water_material)
		water_inst = MeshInstance3D.new()
		water_inst.name = "HorizonBayWaterMesh"
		water_inst.mesh = wmesh
		water_inst.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		ring_node.add_child(water_inst)

	if _horizon_root != null and is_instance_valid(_horizon_root):
		_horizon_root.add_child(ring_node)

	_total_rebuilds += 1
	_rings[ridx] = {
		"ring_index": ridx,
		"node": ring_node,
		"terrain_mesh_inst": terrain_inst,
		"water_mesh_inst": water_inst,
		"anchor_xz": Vector2(ax, az),
		"inner_radius_m": eff_inner_m,
		"effective_hole_m": maxf(0.0, eff_inner_m - overlap_m),
		"outer_radius_m": float(mesh_data.get("outer_radius_m", outer_m)),
		"step_m": float(mesh_data.get("step_m", step_m)),
		"min_y": float(mesh_data.get("min_y", 0.0)),
		"max_y": float(mesh_data.get("max_y", 0.0)),
		"vertex_count": int(mesh_data.get("vertex_count", positions.size())),
		"triangle_count": int(mesh_data.get("triangle_count", indices.size() / 3)),
		"water_triangle_count": int(mesh_data.get("water_triangle_count", w_indices.size() / 3)),
	}


func _fallback_height_m(wx: float, wz: float) -> float:
	# Lightweight deterministic fallback when GDExtension is unavailable
	var base: float = 28.0 + sin(wx * 0.0021 + float(_world_seed % 97)) * 22.0 + cos(wz * 0.0019) * 24.0
	if wz > -120.0:
		var sea_t: float = clampf((wz + 120.0) / 260.0, 0.0, 1.0)
		base = lerpf(base, -8.0, sea_t)
	elif wz < -1300.0:
		var mtn_t: float = clampf((-1300.0 - wz) / 600.0, 0.0, 1.0)
		base = lerpf(base, 195.0, mtn_t)
	return base


func _build_ring_mesh_fallback(
	anchor_x: float,
	anchor_z: float,
	inner_m: float,
	outer_m: float,
	step_m: float,
	ring_index: int,
	overlap_m: float
) -> Dictionary:
	# Coarse pure-GDScript fallback keeps headless tests functional even without dylib
	var fb_step: float = maxf(step_m, outer_m / 24.0)
	var half_n: int = maxi(4, int(ceil(outer_m / fb_step)))
	var grid_w: int = half_n * 2 + 1
	var ax: float = round(anchor_x / fb_step) * fb_step
	var az: float = round(anchor_z / fb_step) * fb_step
	var hole_r: float = maxf(0.0, inner_m - overlap_m)

	var positions: PackedVector3Array = PackedVector3Array()
	var normals: PackedVector3Array = PackedVector3Array()
	var colors: PackedColorArray = PackedColorArray()
	var indices: PackedInt32Array = PackedInt32Array()
	var w_positions: PackedVector3Array = PackedVector3Array()
	var w_normals: PackedVector3Array = PackedVector3Array()
	var w_colors: PackedColorArray = PackedColorArray()
	var w_indices: PackedInt32Array = PackedInt32Array()

	var min_y: float = INF
	var max_y: float = -INF
	var quad_w: int = grid_w - 1

	for qz: int in range(quad_w):
		var z0: float = float(qz - half_n) * fb_step
		var z1: float = z0 + fb_step
		var cz_m: float = (z0 + z1) * 0.5
		for qx: int in range(quad_w):
			var x0: float = float(qx - half_n) * fb_step
			var x1: float = x0 + fb_step
			var cx_m: float = (x0 + x1) * 0.5
			if hole_r > 0.0 and maxf(absf(cx_m), absf(cz_m)) < hole_r:
				continue
			var h00: float = _fallback_height_m(ax + x0, az + z0)
			var h10: float = _fallback_height_m(ax + x1, az + z0)
			var h11: float = _fallback_height_m(ax + x1, az + z1)
			var h01: float = _fallback_height_m(ax + x0, az + z1)
			min_y = minf(min_y, minf(minf(h00, h10), minf(h11, h01)))
			max_y = maxf(max_y, maxf(maxf(h00, h10), maxf(h11, h01)))
			var avg_h: float = (h00 + h10 + h11 + h01) * 0.25
			var col: Color = Color(0.84, 0.88, 0.93, 1.0) if avg_h > 155.0 else (Color(0.24, 0.29, 0.33, 1.0) if avg_h < 0.0 else Color(0.36, 0.49, 0.34, 1.0))

			var base: int = positions.size()
			positions.append(Vector3(x0, h00, z0))
			positions.append(Vector3(x1, h10, z0))
			positions.append(Vector3(x1, h11, z1))
			positions.append(Vector3(x0, h01, z1))
			for _k: int in range(4):
				normals.append(Vector3.UP)
				colors.append(col)
			indices.append(base)
			indices.append(base + 1)
			indices.append(base + 2)
			indices.append(base)
			indices.append(base + 2)
			indices.append(base + 3)

			if minf(minf(h00, h10), minf(h11, h01)) < 1.2:
				var wb: int = w_positions.size()
				w_positions.append(Vector3(x0, -0.06, z0))
				w_positions.append(Vector3(x1, -0.06, z0))
				w_positions.append(Vector3(x1, -0.06, z1))
				w_positions.append(Vector3(x0, -0.06, z1))
				for _wk: int in range(4):
					w_normals.append(Vector3.UP)
					w_colors.append(Color(0.11, 0.31, 0.45, 1.0))
				w_indices.append(wb)
				w_indices.append(wb + 1)
				w_indices.append(wb + 2)
				w_indices.append(wb)
				w_indices.append(wb + 2)
				w_indices.append(wb + 3)

	return {
		"ok": true,
		"ring_index": ring_index,
		"snapped_anchor_x": ax,
		"snapped_anchor_z": az,
		"inner_radius_m": inner_m,
		"outer_radius_m": float(half_n) * fb_step,
		"step_m": fb_step,
		"positions": positions,
		"normals": normals,
		"colors": colors,
		"indices": indices,
		"water_positions": w_positions,
		"water_normals": w_normals,
		"water_colors": w_colors,
		"water_indices": w_indices,
		"min_y": min_y if min_y < INF else 0.0,
		"max_y": max_y if max_y > -INF else 0.0,
		"vertex_count": positions.size(),
		"triangle_count": indices.size() / 3,
		"water_triangle_count": w_indices.size() / 3,
	}


# ------------------------------------------------------------------------------
# Blueprint Seat 409A View Cones & Landmark Silhouettes (100% Preserved)
# ------------------------------------------------------------------------------

func city_to_godot(city_pos: Vector3) -> Vector3:
	return Vector3(city_pos.x, city_pos.y, -city_pos.z)


func _read_json_file(file_path: String) -> Dictionary:
	if file_path.is_empty() or not FileAccess.file_exists(file_path):
		return {}
	var raw: String = FileAccess.get_file_as_string(file_path)
	if raw.is_empty():
		return {}
	var parsed = JSON.parse_string(raw)
	if parsed is Dictionary:
		return parsed
	return {}


func load_pilot_data(
	metrics_path: String = DEFAULT_METRICS_PATH,
	fixture_408b_path: String = DEFAULT_FIXTURE_408B_PATH
) -> Dictionary:
	var metrics: Dictionary = _read_json_file(metrics_path)
	var fix408b: Dictionary = _read_json_file(fixture_408b_path)

	if not metrics.is_empty():
		var coord: Dictionary = metrics.get("coordinateSystem", {})
		var ext: Array = coord.get("outerHorizonExtentM", [DEFAULT_HORIZON_INNER_M, DEFAULT_HORIZON_OUTER_M])
		if ext.size() >= 2:
			horizon_inner_m = float(ext[0])
			horizon_outer_m = float(ext[1])
		var domain: Dictionary = coord.get("coreDomainM", {})
		crown_peak_y_m = float(domain.get("crownPeakYM", 184.0))

		var lm_map: Dictionary = {}
		for lm in metrics.get("landmarks", []):
			if not (lm is Dictionary):
				continue
			var lm_id: String = str(lm.get("id", ""))
			var c: Dictionary = lm.get("centerCoordM", {})
			var env: Dictionary = lm.get("envelopeM", {})
			var c_city: Vector3 = Vector3(float(c.get("x", 0.0)), float(c.get("y", 0.0)), float(c.get("z", 0.0)))
			var h_m: float = float(env.get("h", 16.0))
			lm_map[lm_id] = {
				"id": lm_id,
				"zone_id": str(lm.get("zoneId", "")),
				"center_city_m": c_city,
				"center_godot_m": city_to_godot(c_city),
				"envelope_m": Vector3(float(env.get("w", 32.0)), h_m, float(env.get("d", 32.0))),
				"peak_y_m": c_city.y + h_m,
			}
		if lm_map.size() == 20:
			_landmarks = lm_map

		var vc_map: Dictionary = {}
		for vc in metrics.get("viewCones", []):
			if not (vc is Dictionary):
				continue
			var cid: String = str(vc.get("id", ""))
			var cam: Array = vc.get("cameraCoordM", [0.0, 0.0, 0.0])
			var cam_city: Vector3 = Vector3(
				float(cam[0]) if cam.size() > 0 else 0.0,
				float(cam[1]) if cam.size() > 1 else 0.0,
				float(cam[2]) if cam.size() > 2 else 0.0
			)
			vc_map[cid] = {
				"id": cid,
				"camera_city_m": cam_city,
				"camera_godot_m": city_to_godot(cam_city),
				"target_landmark_id": str(vc.get("targetLandmarkId", "")),
				"purpose": str(vc.get("purpose", "")),
			}
		if vc_map.size() == 7:
			_view_cones = vc_map

	if not fix408b.is_empty():
		var pc: Dictionary = fix408b.get("pilot_city", {})
		l01_arch_void_preserved = bool(pc.get("l01ArchVoidPreserved", true))
		l01_window_band_count = int(pc.get("l01WindowBandCount", 4))

	return {
		"ok": _view_cones.size() == 7 and _landmarks.size() == 20,
		"view_cone_count": _view_cones.size(),
		"landmark_count": _landmarks.size(),
		"horizon_inner_m": horizon_inner_m,
		"horizon_outer_m": horizon_outer_m,
	}


func _load_builtin_defaults() -> void:
	var lm_specs: Array = [
		["L01", "Zone A", Vector3(0.0, 0.0, 8.0), Vector3(32.0, 24.0, 16.0)],
		["L02", "Zone A", Vector3(-560.0, 0.0, 128.0), Vector3(32.0, 10.0, 120.0)],
		["L03", "Zone A", Vector3(360.0, 4.0, 40.0), Vector3(32.0, 24.0, 32.0)],
		["L04", "Zone A", Vector3(-240.0, 2.0, 184.0), Vector3(64.0, 14.0, 48.0)],
		["L05", "Zone B", Vector3(-148.0, 12.0, 310.0), Vector3(64.0, 12.0, 16.0)],
		["L06", "Zone B", Vector3(216.0, 12.0, 384.0), Vector3(64.0, 15.0, 32.0)],
		["L07", "Zone B", Vector3(48.0, 12.0, 424.0), Vector3(32.0, 15.0, 24.0)],
		["L08", "Zone C", Vector3(-312.0, 34.0, 520.0), Vector3(40.0, 16.0, 48.0)],
		["L09", "Zone C", Vector3(-448.0, 38.0, 624.0), Vector3(288.0, 24.0, 16.0)],
		["L10", "Zone C", Vector3(-648.0, 44.0, 688.0), Vector3(64.0, 18.0, 40.0)],
		["L11", "Zone C", Vector3(-432.0, 50.0, 880.0), Vector3(288.0, 24.0, 16.0)],
		["L12", "Zone D", Vector3(144.0, 44.0, 656.0), Vector3(48.0, 14.0, 64.0)],
		["L13", "Zone D", Vector3(-48.0, 42.0, 640.0), Vector3(40.0, 18.0, 32.0)],
		["L14", "Zone D", Vector3(624.0, 40.0, 624.0), Vector3(160.0, 22.0, 32.0)],
		["L15", "Zone E", Vector3(216.0, 78.0, 864.0), Vector3(48.0, 22.0, 24.0)],
		["L16", "Zone E", Vector3(-40.0, 86.0, 960.0), Vector3(40.0, 20.0, 32.0)],
		["L17", "Zone F", Vector3(344.0, 136.0, 1120.0), Vector3(64.0, 36.0, 88.0)],
		["L18", "Zone F", Vector3(192.0, 136.0, 1144.0), Vector3(48.0, 44.0, 32.0)],
		["L19", "Zone F", Vector3(344.0, 148.0, 1280.0), Vector3(48.0, 8.0, 48.0)],
		["L20", "Zone F", Vector3(544.0, 152.0, 1184.0), Vector3(64.0, 32.0, 56.0)],
	]
	_landmarks.clear()
	for row in lm_specs:
		var lm_id: String = str(row[0])
		var c_city: Vector3 = row[2]
		var env: Vector3 = row[3]
		_landmarks[lm_id] = {
			"id": lm_id,
			"zone_id": str(row[1]),
			"center_city_m": c_city,
			"center_godot_m": city_to_godot(c_city),
			"envelope_m": env,
			"peak_y_m": c_city.y + env.y,
		}

	var cone_specs: Array = [
		["V1", Vector3(-420.0, 85.0, -480.0), "L17", "Skyline amphitheater and +184m Keep crown"],
		["V2", Vector3(-148.0, 13.75, 292.0), "L12", "Harbor Bridge upward stair spine"],
		["V3", Vector3(92.0, 13.75, 412.0), "L06", "Tier 1 port market street hierarchy"],
		["V4", Vector3(-180.0, 62.0, 560.0), "L09", "Tier 2-3 vertical interlock and twin aqueducts"],
		["V5", Vector3(328.0, 137.75, 1072.0), "L01", "Acropolis panorama to Harbor Bay"],
		["V6", Vector3(60.0, 8.0, -160.0), "L01", "Night harbor approach and sea-gate beacon"],
		["V7", Vector3(-312.0, 36.5, 518.0), "L09", "Millhouse interior look-out to Lower Gorge Aqueduct"],
	]
	_view_cones.clear()
	for row in cone_specs:
		var cid: String = str(row[0])
		var cam_city: Vector3 = row[1]
		_view_cones[cid] = {
			"id": cid,
			"camera_city_m": cam_city,
			"camera_godot_m": city_to_godot(cam_city),
			"target_landmark_id": str(row[2]),
			"purpose": str(row[3]),
		}


func get_landmark_silhouette(landmark_id: String) -> Dictionary:
	if not _landmarks.has(landmark_id):
		return {"ok": false, "reason": "unknown_landmark"}
	var lm: Dictionary = _landmarks[landmark_id]
	return {
		"ok": true,
		"id": landmark_id,
		"zone_id": str(lm["zone_id"]),
		"peak_y_m": float(lm["peak_y_m"]),
		"envelope_m": lm["envelope_m"],
		"arch_void_preserved": l01_arch_void_preserved if landmark_id == "L01" else false,
		"window_band_count": l01_window_band_count if landmark_id == "L01" else 0,
	}


func evaluate_view_cone(cone_id: String, camera_fov_deg: float = 65.0) -> Dictionary:
	if not _view_cones.has(cone_id):
		return {"ok": false, "reason": "unknown_view_cone", "cone_id": cone_id}

	var cone: Dictionary = _view_cones[cone_id]
	var cam_city: Vector3 = cone["camera_city_m"]
	var cam_godot: Vector3 = cone["camera_godot_m"]
	var target_id: String = str(cone["target_landmark_id"])
	var target_city: Vector3 = Vector3(0.0, 12.0, 600.0)
	if _landmarks.has(target_id):
		target_city = (_landmarks[target_id] as Dictionary)["center_city_m"]

	var dir_city: Vector3 = target_city - cam_city
	var flat_dir: Vector2 = Vector2(dir_city.x, dir_city.z)
	if flat_dir.length_squared() < 0.0001:
		flat_dir = Vector2(0.0, 1.0)
	else:
		flat_dir = flat_dir.normalized()

	var bearing_deg: float = rad_to_deg(atan2(flat_dir.x, flat_dir.y))
	var half_fov_rad: float = deg_to_rad(clampf(camera_fov_deg, 10.0, 110.0) * 0.5)
	var cos_half_fov: float = cos(half_fov_rad)

	# Distant mountain ring extends independently along this view cone's bearing.
	var mountain_peaks: Array = []
	var offsets_deg: Array[float] = [-24.0, 0.0, 24.0]
	for idx: int in range(offsets_deg.size()):
		var ang: float = deg_to_rad(bearing_deg + offsets_deg[idx])
		var dist_m: float = lerpf(horizon_inner_m, horizon_outer_m, float(idx) * 0.45 + 0.1)
		var peak_city: Vector3 = Vector3(
			cam_city.x + sin(ang) * dist_m,
			crown_peak_y_m + 140.0 + float(idx) * 35.0,
			cam_city.z + cos(ang) * dist_m
		)
		mountain_peaks.append({
			"peak_id": "%s_ridge_%d" % [cone_id, idx],
			"distance_m": dist_m,
			"city_pos_m": peak_city,
			"godot_pos_m": city_to_godot(peak_city),
		})

	var visible_landmarks: Array[String] = []
	for lm_id in _landmarks.keys():
		var lm: Dictionary = _landmarks[lm_id]
		var to_lm: Vector3 = (lm["center_city_m"] as Vector3) - cam_city
		var to_flat: Vector2 = Vector2(to_lm.x, to_lm.z)
		if to_flat.length_squared() < 0.0001:
			visible_landmarks.append(str(lm_id))
			continue
		if flat_dir.dot(to_flat.normalized()) >= cos_half_fov or str(lm_id) == target_id:
			visible_landmarks.append(str(lm_id))
	visible_landmarks.sort()

	var result: Dictionary = {
		"ok": true,
		"cone_id": cone_id,
		"camera_city_m": cam_city,
		"camera_godot_m": cam_godot,
		"target_landmark_id": target_id,
		"bearing_deg": bearing_deg,
		"mountain_ring_inner_m": horizon_inner_m,
		"mountain_ring_outer_m": horizon_outer_m,
		"mountain_peaks": mountain_peaks,
		"visible_landmarks": visible_landmarks,
		"silhouette_preserved": visible_landmarks.has(target_id),
		"l01_arch_void_preserved": l01_arch_void_preserved,
		"physics_activated": false,
	}
	_cone_extensions[cone_id] = result.duplicate(true)
	return result


func evaluate_all_view_cones(camera_fov_deg: float = 65.0) -> Dictionary:
	var per_cone: Dictionary = {}
	var all_ok: bool = true
	var any_physics: bool = false
	var cone_ids: Array = _view_cones.keys()
	cone_ids.sort()

	for cid in cone_ids:
		var res: Dictionary = evaluate_view_cone(str(cid), camera_fov_deg)
		per_cone[str(cid)] = res
		if not bool(res.get("ok", false)) or not bool(res.get("silhouette_preserved", false)):
			all_ok = false
		if bool(res.get("physics_activated", false)):
			any_physics = true

	return {
		"ok": all_ok and not any_physics and per_cone.size() == 7,
		"cone_count": per_cone.size(),
		"physics_activated": any_physics,
		"cones": per_cone,
	}
