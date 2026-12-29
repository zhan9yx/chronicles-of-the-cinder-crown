extends SceneTree

## Headless v0.7 Snapshot Exporter Fidelity Verification Suite (WP-070-E).
##
## Strictly --headless contract suite verifying:
##   1. Native visible instances match exported instances 1:1 by geometry_instance_id.
##   2. Hidden nodes, frustum-culled nodes, range-culled nodes, and duplicate anchors
##      are excluded and accurately tallied in visibility_summary.
##   3. Grass card MultiMesh preserves UV, alpha_mode="scissor", alpha_cutoff,
##      cast_shadow=false, receive_shadow, procedural alpha texture, and instance_custom
##      (both JSON metadata and binary world_dump.bin payload).
##   4. SeedHabitatRenderer LOD tagging (lod0, lod1, lod2, crown_proxy, grass_card)
##      works accurately without stale "near_glb" misclassification.
##   5. Unified effective_lighting, stale Horizon material divergence flagging,
##      surface_revision, and explicit unsupported_features disclosure.
##   6. refinement_readiness with WP-070-D has_method() guards (request_visual_focus,
##      pump_visual_work, has_pending_visual_work, get_visual_readiness) AND v6
##      stream_relief_v6_around priority over legacy stream_relief_around.
##   7. Load-order invariance (and genuine mutation sensitivity) of geometry_digest.
##   8. Zero orphan node leaks (orphan_delta == 0) and zero character-hygiene violations.
##
## Run (macOS strictly --headless):
##   godot --headless --path godot --script res://tests/headless_v07_snapshot_fidelity.gd

const SnapshotExporter = preload("res://scripts/seed_scene_snapshot_exporter.gd")
const SnapshotCli = preload("res://tests/headless_export_v05_snapshot.gd")
const SAMPLE_GLB_A: String = "res://assets/m1_samples/c6_homeland_human_postroad_stable.glb"
const SAMPLE_GLB_B: String = "res://assets/m1_samples/c9_wpn_dawn_giltridge_longsword.glb"
const SAMPLE_GLB_C: String = "res://assets/m1_samples/c10_run_vine_broken_belfry.glb"
const FLORA_WIND_SHADER_PATH: String = "res://shaders/seed_flora_sprig_wind.gdshader"
const WATER_SHADER_PATH: String = "res://shaders/seed_water_surface.gdshader"

var _phase: int = 0
var _passed: int = 0
var _failed: int = 0
var _failures: Array[String] = []
var _baseline_orphans: int = 0
var _baseline_root_children: int = 0


# ==============================================================================
# Lightweight Mock Nodes for WP-070-D, v6 Streamer, Lighting & Horizon Divergence
# ==============================================================================

class MockStaleHorizon extends Node3D:
	var _mat: ShaderMaterial = null

	func setup_stale_material(stale_sun_dir: Vector3, double_fog: bool) -> void:
		var sh := Shader.new()
		sh.code = """
shader_type spatial;
uniform vec3 aerial_sun_dir = vec3(0.0, 1.0, 0.0);
uniform bool aerial_fog_enabled = false;
void fragment() { ALBEDO = vec3(0.5); }
"""
		_mat = ShaderMaterial.new()
		_mat.shader = sh
		_mat.set_shader_parameter("aerial_sun_dir", stale_sun_dir.normalized())
		_mat.set_shader_parameter("aerial_fog_enabled", double_fog)

	func get_aerial_material() -> ShaderMaterial:
		return _mat


class MockUnifiedLightingWorld extends Node3D:
	var auth_sun_dir: Vector3 = Vector3(0.4132, 0.7660, 0.4924).normalized()
	var _v5_horizon: Node = null
	var site_rev_v7: int = 19
	var terrain_edit_rev: int = 4
	var city_layout_rev: int = 7

	func capture_effective_lighting_state() -> Dictionary:
		return {
			"sun_dir": [auth_sun_dir.x, auth_sun_dir.y, auth_sun_dir.z],
			"sun_color": [1.0, 0.94, 0.85],
			"sun_energy": 1.65,
			"shadow_enabled": true,
			"shadow_max_distance_m": 550.0,
			"sky_top_color": [0.18, 0.40, 0.72],
			"sky_horizon_color": [0.74, 0.82, 0.89],
			"ground_horizon_color": [0.46, 0.51, 0.49],
			"ambient_color": [0.58, 0.66, 0.74],
			"ambient_energy": 0.62,
			"ambient_sky_contribution": 0.75,
			"tonemap_mode": "aces",
			"tonemap_exposure": 1.05,
			"tonemap_white": 6.0,
			"aerial_uniforms": {
				"single_pass_active": true,
				"aerial_fog_enabled": false,
				"aerial_haze_density": 0.00042,
				"aerial_fog_start_m": 280.0,
				"aerial_fog_end_m": 4600.0,
			},
		}

	func get_site_revision_v7() -> Dictionary:
		return {
			"seed": 20261221,
			"terrain_revision": terrain_edit_rev,
			"composition_revision": 11,
			"site_revision_v7": site_rev_v7,
			"schema_version": 7,
		}

	func get_terrain_edit_revision() -> int:
		return terrain_edit_rev

	func get_city_layout_revision() -> int:
		return city_layout_rev

	func get_terrain_plan_digest() -> String:
		return "abc123def4567890"

	func get_v6_composition_status() -> Dictionary:
		return {"composition_revision": 11, "schema_version": 7}


class MockV6TerrainStreamer extends Node3D:
	var v6_calls: int = 0
	var legacy_calls: int = 0
	var refined_remaining: int = 3
	var refined_done: int = 0
	var _v5_overrides: Dictionary = {}
	var _v5_max_dispatch_per_call: int = 16
	var _v5_max_habitat_per_call: int = 8
	var _v5_horizon_recenter_m: float = 256.0
	var _v5_last_habitat_focus_pos: Vector3 = Vector3.ZERO
	var _v5_resident_tiles: Dictionary = {"0,0": {"lod": 0}}
	var _v5_loaded_habitat_keys: Dictionary = {"0_0": Vector2i(0, 0)}

	func set_relief_quality_tier(_tier: String) -> void:
		pass

	func world_to_chunk(_p: Vector3) -> Vector2i:
		return Vector2i(0, 0)

	func _get_v5_quality_config() -> Dictionary:
		return {"lod1_radius": 0, "habitat_radius": 0}

	func stream_relief_v6_around(focus_pos: Vector3, _max_steps: int = 1, _budget_ms: float = 50.0) -> Dictionary:
		v6_calls += 1
		_v5_last_habitat_focus_pos = focus_pos
		var did_refine: int = 0
		if refined_remaining > 0:
			refined_remaining -= 1
			refined_done += 1
			did_refine = 1
		return {
			"pending_tiles": refined_remaining,
			"queued_tiles": 0,
			"inflight_tiles": 0,
			"staging_tiles": 0,
			"ready_to_commit": 0,
			"habitat_streamed": 0,
			"sync_built": 0,
			"refined_this_call": did_refine,
			"horizon_rebuilt": false,
			"loaded_tiles": 9,
			"refined_tiles": refined_done,
			"v6_active": true,
		}

	func stream_relief_around(_focus_pos: Vector3, _max_steps: int = 1, _budget_ms: float = 50.0) -> Dictionary:
		legacy_calls += 1
		return {"pending_tiles": 0}

	func get_v6_streaming_stats() -> Dictionary:
		return {
			"loaded_tiles": 9,
			"refined_tiles": refined_done,
			"refined_tris_total": refined_done * 1200,
			"v6_active": true,
			"pending_tiles": refined_remaining,
			"queued_tiles": 0,
			"inflight_tiles": 0,
			"staging_tiles": 0,
			"ready_to_commit": 0,
			"habitat_tiles": 1,
			"terrain_tris": 4200,
		}


class MockWP070DWorld extends Node3D:
	var _terrain_streamer: Node = null
	var focus_calls: int = 0
	var pump_calls: int = 0
	var readiness_calls: int = 0
	var last_focus_fov: float = 0.0
	var last_focus_vp: Vector2i = Vector2i.ZERO
	var work_remaining: int = 2
	var refined_count: int = 0

	func request_visual_focus(_cam_xform: Transform3D, fov_deg: float, viewport_size: Vector2i) -> void:
		focus_calls += 1
		last_focus_fov = fov_deg
		last_focus_vp = viewport_size

	func pump_visual_work(_budget_ms: float) -> Dictionary:
		pump_calls += 1
		var did: int = 0
		if work_remaining > 0:
			work_remaining -= 1
			refined_count += 1
			did = 1
		return {
			"pending_tiles": work_remaining,
			"refined_this_call": did,
			"refined_tiles": refined_count,
		}

	func has_pending_visual_work() -> bool:
		return work_remaining > 0

	func get_visual_readiness() -> Dictionary:
		readiness_calls += 1
		return {
			"ready": work_remaining <= 0,
			"pending_tiles": work_remaining,
			"loaded_tiles": 9,
			"refined_tiles": refined_count,
			"surface_revision": 23,
		}


class MockV6TransitionWorld extends Node3D:
	var _terrain_streamer: Node = null


# ==============================================================================
# SceneTree Lifecycle
# ==============================================================================

func _process(_delta: float) -> bool:
	match _phase:
		0:
			var disp: String = DisplayServer.get_name().to_lower()
			if disp != "headless":
				printerr("FAIL headless_v07_snapshot_fidelity: Must run strictly --headless (got '%s')" % disp)
				quit(1)
				_phase = 99
				return false
			_baseline_orphans = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
			_baseline_root_children = root.get_child_count()
			_run_all_tests()
			_phase = 1
		1:
			_verify_orphan_delta()
			_print_summary_and_quit()
			_phase = 2
	return false


func _check(cond: bool, label: String, detail: String = "") -> void:
	if cond:
		_passed += 1
	else:
		_failed += 1
		var msg: String = label if detail.is_empty() else ("%s (%s)" % [label, detail])
		_failures.append(msg)
		printerr("  [FAIL] %s" % msg)


func _run_all_tests() -> void:
	print("=== WP-070-E headless_v07_snapshot_fidelity ===")
	_test_1_hygiene_and_wiring()
	_test_2_native_1to1_and_visibility_exclusions()
	_test_3_grass_card_multimesh_fidelity()
	_test_4_habitat_lod_tags_and_buckets()
	_test_5_effective_lighting_horizon_divergence_and_unsupported()
	_test_6_refinement_readiness_wp070d_and_v6_streamer()
	_test_7_load_order_invariance_and_sensitivity()


# ==============================================================================
# Helpers to Build Deterministic Test Meshes & Scenes
# ==============================================================================

func _make_quad_array_mesh(size: float = 2.0, with_uv: bool = true, color: Color = Color(0.6, 0.7, 0.5, 1.0)) -> ArrayMesh:
	var h: float = size * 0.5
	var verts := PackedVector3Array([
		Vector3(-h, 0.0, 0.0),
		Vector3(h, 0.0, 0.0),
		Vector3(h, size, 0.0),
		Vector3(-h, size, 0.0),
	])
	var norms := PackedVector3Array([
		Vector3(0.0, 0.0, 1.0),
		Vector3(0.0, 0.0, 1.0),
		Vector3(0.0, 0.0, 1.0),
		Vector3(0.0, 0.0, 1.0),
	])
	var uvs := PackedVector2Array([
		Vector2(0.0, 1.0),
		Vector2(1.0, 1.0),
		Vector2(1.0, 0.0),
		Vector2(0.0, 0.0),
	])
	var cols := PackedColorArray([color, color, color, color])
	var idx := PackedInt32Array([0, 1, 2, 0, 2, 3])
	var arr: Array = []
	arr.resize(Mesh.ARRAY_MAX)
	arr[Mesh.ARRAY_VERTEX] = verts
	arr[Mesh.ARRAY_NORMAL] = norms
	if with_uv:
		arr[Mesh.ARRAY_TEX_UV] = uvs
	arr[Mesh.ARRAY_COLOR] = cols
	arr[Mesh.ARRAY_INDEX] = idx
	var am := ArrayMesh.new()
	am.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arr)
	return am


func _make_camera_at_origin(far_m: float = 500.0) -> Camera3D:
	var cam := Camera3D.new()
	cam.name = "TestCamera"
	cam.fov = 70.0
	cam.near = 0.1
	cam.far = far_m
	cam.position = Vector3(0.0, 2.0, 0.0)
	cam.current = true
	return cam


func _make_glb_anchor(
	node_name: String,
	entry_id: String,
	glb_path: String,
	pos: Vector3,
	with_child_mesh: bool = true
) -> Node3D:
	var n := Node3D.new()
	n.name = node_name
	n.position = pos
	n.set_meta("entry_id", entry_id)
	n.set_meta("glb_path", glb_path)
	n.set_meta("hydrated_from", "m1_samples")
	if with_child_mesh:
		var mi := MeshInstance3D.new()
		mi.name = "GlbBodyMesh"
		mi.mesh = _make_quad_array_mesh(2.0)
		var mat := StandardMaterial3D.new()
		mat.albedo_color = Color(0.55, 0.48, 0.42, 1.0)
		mi.material_override = mat
		n.add_child(mi)
	return n


func _make_transforms12(positions: Array[Vector3]) -> Array[float]:
	var out: Array[float] = []
	out.resize(positions.size() * 12)
	for i: int in range(positions.size()):
		var p: Vector3 = positions[i]
		var b: int = i * 12
		out[b + 0] = 1.0; out[b + 1] = 0.0; out[b + 2] = 0.0
		out[b + 3] = 0.0; out[b + 4] = 1.0; out[b + 5] = 0.0
		out[b + 6] = 0.0; out[b + 7] = 0.0; out[b + 8] = 1.0
		out[b + 9] = p.x; out[b + 10] = p.y; out[b + 11] = p.z
	return out


func _free_test_root(node: Node) -> void:
	if node == null or not is_instance_valid(node):
		return
	if node.get_parent() != null:
		node.get_parent().remove_child(node)
	node.free()


func _rm_dir_recursive(abs_dir: String) -> void:
	if abs_dir.is_empty() or not DirAccess.dir_exists_absolute(abs_dir):
		return
	var da: DirAccess = DirAccess.open(abs_dir)
	if da == null:
		return
	da.list_dir_begin()
	var fn: String = da.get_next()
	while not fn.is_empty():
		if fn != "." and fn != "..":
			var full: String = abs_dir.path_join(fn)
			if da.current_is_dir():
				_rm_dir_recursive(full)
			else:
				DirAccess.remove_absolute(full)
		fn = da.get_next()
	da.list_dir_end()
	DirAccess.remove_absolute(abs_dir)


# ==============================================================================
# Test 1: Character Hygiene & Exporter Wiring
# ==============================================================================

func _test_1_hygiene_and_wiring() -> void:
	print("[1/7] Hygiene & CLI-to-Exporter wiring...")
	var owned_files: Array[String] = [
		"res://scripts/seed_scene_snapshot_exporter.gd",
		"res://tests/headless_export_v05_snapshot.gd",
		"res://tests/headless_v07_snapshot_fidelity.gd",
	]
	var bad_middot: String = " " + String.chr(0x00B7) + " "
	for fp: String in owned_files:
		var txt: String = FileAccess.get_file_as_string(fp)
		_check(not txt.is_empty(), "T1 file readable: " + fp)
		_check(not txt.contains(bad_middot), "T1 zero space-middot-space in " + fp)
		var has_emoji: bool = false
		for i: int in range(txt.length()):
			var cp: int = txt.unicode_at(i)
			if (cp >= 0x1F300 and cp <= 0x1FAFF) or (cp >= 0x2600 and cp <= 0x27BF):
				has_emoji = true
				break
		_check(not has_emoji, "T1 zero emoji in " + fp)

	# Verify headless_export_v05_snapshot.gd delegates cleanly to SeedSceneSnapshotExporter
	var cli_txt: String = FileAccess.get_file_as_string("res://tests/headless_export_v05_snapshot.gd")
	_check(cli_txt.contains("SnapshotExporter.export_camera_snapshot"), "T1 CLI delegates export_camera_snapshot")
	_check(cli_txt.contains("SnapshotExporter.export_world_dump"), "T1 CLI delegates export_world_dump")
	_check(not cli_txt.contains("class _CaptureRunner"), "T1 CLI removed duplicated _CaptureRunner")
	_check(not cli_txt.contains("stream_relief_around("), "T1 CLI no longer calls legacy stream_relief_around")

	# Verify camera registry round-trip via both CLI wrapper and Exporter
	var reg_exp: Dictionary = SnapshotExporter.load_camera_registry()
	var reg_cli: Dictionary = SnapshotCli.load_camera_registry()
	_check(bool(reg_exp.get("ok", false)), "T1 exporter loads canonical relief_camera_probes.json")
	_check(bool(reg_cli.get("ok", false)), "T1 CLI wrapper loads canonical relief_camera_probes.json")
	var h1_spec: Dictionary = SnapshotCli.get_camera_spec("H1")
	_check(bool(h1_spec.get("ok", false)) and str(h1_spec.get("id", "")) == "H1", "T1 H1 camera spec resolved")


# ==============================================================================
# Test 2: Native Visible 1:1 geometry_instance_id + Visibility Exclusions
# ==============================================================================

func _test_2_native_1to1_and_visibility_exclusions() -> void:
	print("[2/7] Native visible 1:1 geometry_instance_id & visibility exclusions...")
	var scene := Node3D.new()
	scene.name = "FidelityScene"
	root.add_child(scene)

	var cam := _make_camera_at_origin(300.0)
	scene.add_child(cam)

	# --- EXPECTED VISIBLE NODES ---
	# 1. Opaque MeshInstance3D with shadow ON (via canonical Ground Spine material)
	var vis_opaque := MeshInstance3D.new()
	vis_opaque.name = "VisOpaqueTerrain"
	vis_opaque.mesh = _make_quad_array_mesh(4.0)
	vis_opaque.position = Vector3(0.0, 0.0, -20.0)
	vis_opaque.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON
	vis_opaque.material_override = SeedGroundMaterial.shared()
	scene.add_child(vis_opaque)

	# 2. Alpha-blend water MeshInstance3D with cast_shadow OFF and unshaded (receive_shadow=false)
	var vis_water := MeshInstance3D.new()
	vis_water.name = "VisRiverWater"
	vis_water.mesh = _make_quad_array_mesh(5.0)
	vis_water.position = Vector3(-4.0, 0.0, -24.0)
	vis_water.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	var wat_sh := Shader.new()
	wat_sh.code = """shader_type spatial;
render_mode blend_mix, unshaded;
void fragment() {
	ALBEDO = vec3(0.15, 0.42, 0.56);
	ALPHA = 0.72;
}
"""
	var wat_mat := ShaderMaterial.new()
	wat_mat.shader = wat_sh
	vis_water.material_override = wat_mat
	scene.add_child(vis_water)

	# 3. Visible hydrated GLB anchor
	var vis_glb := _make_glb_anchor("VisStableGlb", "c6_homeland_human_postroad_stable", SAMPLE_GLB_A, Vector3(4.0, 0.0, -25.0), true)
	scene.add_child(vis_glb)

	# 4. Visible UrbanBlocks MultiMeshInstance3D (for duplicate SnapshotGlbAnchor test)
	var urban_root := Node3D.new()
	urban_root.name = "UrbanBlocks"
	scene.add_child(urban_root)
	var urban_mmi := MultiMeshInstance3D.new()
	urban_mmi.name = "UrbanBlock_Belfry"
	var u_mm := MultiMesh.new()
	u_mm.transform_format = MultiMesh.TRANSFORM_3D
	u_mm.mesh = _make_quad_array_mesh(3.0)
	u_mm.instance_count = 1
	urban_mmi.multimesh = u_mm
	urban_mmi.set_meta("entry_id", "c10_run_vine_broken_belfry")
	urban_mmi.set_meta("glb_path", SAMPLE_GLB_C)
	urban_mmi.set_meta("hydrated_from", "m1_samples")
	urban_mmi.set_meta("instance_transforms_12", _make_transforms12([Vector3(-6.0, 0.0, -35.0)]))
	urban_root.add_child(urban_mmi)

	# --- EXPECTED EXCLUDED NODES ---
	# A. Hidden MeshInstance3D
	var hid_mesh := MeshInstance3D.new()
	hid_mesh.name = "HiddenMesh"
	hid_mesh.mesh = _make_quad_array_mesh(3.0)
	hid_mesh.position = Vector3(0.0, 0.0, -18.0)
	hid_mesh.visible = false
	scene.add_child(hid_mesh)

	# B. Hidden parent subtree containing a visible child mesh
	var hid_parent := Node3D.new()
	hid_parent.name = "HiddenParentGroup"
	hid_parent.visible = false
	scene.add_child(hid_parent)
	var hid_child := MeshInstance3D.new()
	hid_child.name = "ChildOfHiddenParent"
	hid_child.mesh = _make_quad_array_mesh(3.0)
	hid_child.position = Vector3(1.0, 0.0, -18.0)
	hid_parent.add_child(hid_child)

	# C. Frustum-culled: behind camera (+Z)
	var behind_mesh := MeshInstance3D.new()
	behind_mesh.name = "BehindCameraMesh"
	behind_mesh.mesh = _make_quad_array_mesh(3.0)
	behind_mesh.position = Vector3(0.0, 0.0, 45.0)
	scene.add_child(behind_mesh)

	# D. Frustum-culled: off-right outside FOV
	var offright_mesh := MeshInstance3D.new()
	offright_mesh.name = "OffRightMesh"
	offright_mesh.mesh = _make_quad_array_mesh(2.0)
	offright_mesh.position = Vector3(140.0, 0.0, -15.0)
	scene.add_child(offright_mesh)

	# E. Frustum-culled: beyond far plane (> 300 m)
	var beyond_far_mesh := MeshInstance3D.new()
	beyond_far_mesh.name = "BeyondFarMesh"
	beyond_far_mesh.mesh = _make_quad_array_mesh(2.0)
	beyond_far_mesh.position = Vector3(0.0, 0.0, -600.0)
	scene.add_child(beyond_far_mesh)

	# F. Outside visibility_range_end
	var range_culled := MeshInstance3D.new()
	range_culled.name = "RangeCulledMesh"
	range_culled.mesh = _make_quad_array_mesh(2.0)
	range_culled.position = Vector3(0.0, 0.0, -90.0)
	range_culled.visibility_range_end = 30.0
	scene.add_child(range_culled)

	# G. Duplicate anchor 1: exact same asset_id + same pose as VisStableGlb
	var dup_pose_glb := _make_glb_anchor("VisStableGlb_DuplicatePose", "c6_homeland_human_postroad_stable", SAMPLE_GLB_A, Vector3(4.0, 0.0, -25.0), false)
	scene.add_child(dup_pose_glb)

	# H. Duplicate anchor 2: transform-only SnapshotGlbAnchor covered by UrbanBlock_Belfry MultiMesh
	var snap_anchors := Node3D.new()
	snap_anchors.name = "SnapshotGlbAnchors"
	scene.add_child(snap_anchors)
	var dup_snap_anchor := _make_glb_anchor("V6Bld_Duplicate", "c10_run_vine_broken_belfry", SAMPLE_GLB_C, Vector3(-6.0, 0.0, -35.0), false)
	snap_anchors.add_child(dup_snap_anchor)

	# I. Duplicate anchor 3: parent-child same-asset anchor pair (parent should be excluded, child kept)
	var parent_glb := _make_glb_anchor("ParentSwordWrapper", "c9_wpn_dawn_giltridge_longsword", SAMPLE_GLB_B, Vector3(0.0, 1.0, -16.0), false)
	scene.add_child(parent_glb)
	var child_glb := _make_glb_anchor("ChildSwordReal", "c9_wpn_dawn_giltridge_longsword", SAMPLE_GLB_B, Vector3.ZERO, true)
	parent_glb.add_child(child_glb)

	var res: Dictionary = SnapshotExporter.export_world_dump(scene, {"camera_id": "T2"})
	_check(bool(res.get("ok", false)), "T2 export_world_dump succeeded", str(res.get("error", "")))

	var snap: Dictionary = res.get("snapshot", {}) as Dictionary
	var dump: Dictionary = res.get("world_dump", {}) as Dictionary
	var vis_sum: Dictionary = snap.get("visibility_summary", {}) as Dictionary
	_check(bool(vis_sum.get("frustum_culling_active", false)), "T2 frustum culling active when Camera3D present")

	# Collect expected 1:1 visible geometry_instance_ids
	var expected_gids: Array[String] = [
		SnapshotExporter.make_geometry_instance_id("mesh", "FidelityScene/VisOpaqueTerrain"),
		SnapshotExporter.make_geometry_instance_id("mesh", "FidelityScene/VisRiverWater"),
		SnapshotExporter.make_geometry_instance_id("glb", "FidelityScene/VisStableGlb"),
		SnapshotExporter.make_geometry_instance_id("glb", "FidelityScene/ParentSwordWrapper/ChildSwordReal"),
		SnapshotExporter.make_geometry_instance_id("mm", "FidelityScene/UrbanBlocks/UrbanBlock_Belfry"),
	]
	expected_gids.sort()

	var exported_gids: Array[String] = []
	var gid_to_rec: Dictionary = {}
	for gi_v: Variant in (snap.get("geometry_instances", []) as Array):
		var gi: Dictionary = gi_v as Dictionary
		var gid: String = str(gi.get("geometry_instance_id", ""))
		exported_gids.append(gid)
		gid_to_rec[gid] = gi
	exported_gids.sort()

	_check(exported_gids == expected_gids, "T2 1:1 geometry_instance_id exact match", "got=%s expected=%s" % [str(exported_gids), str(expected_gids)])

	# Verify exact native godot_instance_id traceability
	_check(int((gid_to_rec.get(expected_gids[2], {}) as Dictionary).get("godot_instance_id", 0)) == vis_opaque.get_instance_id(), "T2 VisOpaqueTerrain godot_instance_id exact match")
	_check(int((gid_to_rec.get(expected_gids[3], {}) as Dictionary).get("godot_instance_id", 0)) == vis_water.get_instance_id(), "T2 VisRiverWater godot_instance_id exact match")

	# Verify material / shadow / alpha flags on VisOpaqueTerrain vs VisRiverWater
	var op_rec: Dictionary = gid_to_rec.get(SnapshotExporter.make_geometry_instance_id("mesh", "FidelityScene/VisOpaqueTerrain"), {}) as Dictionary
	var wt_rec: Dictionary = gid_to_rec.get(SnapshotExporter.make_geometry_instance_id("mesh", "FidelityScene/VisRiverWater"), {}) as Dictionary
	_check(str(op_rec.get("alpha_mode", "")) == "opaque" and bool(op_rec.get("cast_shadow", false)) and bool(op_rec.get("receive_shadow", false)), "T2 opaque mesh alpha/shadow flags accurate")
	_check(str(wt_rec.get("alpha_mode", "")) == "blend" and (not bool(wt_rec.get("cast_shadow", true))) and (not bool(wt_rec.get("receive_shadow", true))), "T2 unshaded alpha-blend water flags accurate", str(wt_rec))

	# Verify world_dump array_meshes / hydrated_assets / instanced_glb_batches match 1:1
	var dump_mesh_gids: Array[String] = []
	for am_v: Variant in (dump.get("array_meshes", []) as Array):
		dump_mesh_gids.append(str((am_v as Dictionary).get("geometry_instance_id", "")))
	dump_mesh_gids.sort()
	var exp_mesh_gids: Array[String] = [
		SnapshotExporter.make_geometry_instance_id("mesh", "FidelityScene/VisOpaqueTerrain"),
		SnapshotExporter.make_geometry_instance_id("mesh", "FidelityScene/VisRiverWater"),
	]
	exp_mesh_gids.sort()
	_check(dump_mesh_gids == exp_mesh_gids, "T2 world_dump array_meshes 1:1 match", str(dump_mesh_gids))

	var dump_glb_gids: Array[String] = []
	for ha_v: Variant in (dump.get("hydrated_assets", []) as Array):
		dump_glb_gids.append(str((ha_v as Dictionary).get("geometry_instance_id", "")))
	dump_glb_gids.sort()
	var exp_glb_gids: Array[String] = [
		SnapshotExporter.make_geometry_instance_id("glb", "FidelityScene/ParentSwordWrapper/ChildSwordReal"),
		SnapshotExporter.make_geometry_instance_id("glb", "FidelityScene/VisStableGlb"),
	]
	exp_glb_gids.sort()
	_check(dump_glb_gids == exp_glb_gids, "T2 world_dump hydrated_assets 1:1 match (duplicate anchors excluded)", str(dump_glb_gids))

	# Verify excluded reasons recorded accurately
	var excl_by_r: Dictionary = vis_sum.get("excluded_by_reason", {}) as Dictionary
	_check(int(excl_by_r.get("hidden_in_tree", 0)) >= 2, "T2 hidden_in_tree count >= 2", str(excl_by_r))
	_check(int(excl_by_r.get("behind_camera", 0)) >= 1, "T2 behind_camera count >= 1", str(excl_by_r))
	_check(int(excl_by_r.get("outside_camera_frustum", 0)) >= 1, "T2 outside_camera_frustum count >= 1", str(excl_by_r))
	_check(int(excl_by_r.get("beyond_far_plane", 0)) >= 1, "T2 beyond_far_plane count >= 1", str(excl_by_r))
	_check(int(excl_by_r.get("outside_visibility_range", 0)) >= 1, "T2 outside_visibility_range count >= 1", str(excl_by_r))
	_check(int(excl_by_r.get("duplicate_anchor", 0)) == 3, "T2 duplicate_anchor count == 3 (same_pose + snapshot_anchor + parent_child)", str(excl_by_r))

	_free_test_root(scene)


# ==============================================================================
# Test 3: Grass Card MultiMesh Fidelity (UV, Scissor, Cutoff, Shadow=Off, Custom)
# ==============================================================================

func _test_3_grass_card_multimesh_fidelity() -> void:
	print("[3/7] Grass card MultiMesh UV, alpha scissor, shadow=off & instance_custom fidelity...")
	var scene := Node3D.new()
	scene.name = "GrassFidelityScene"
	root.add_child(scene)

	var cam := _make_camera_at_origin(250.0)
	scene.add_child(cam)

	var mmi := MultiMeshInstance3D.new()
	mmi.name = "MeadowGrassCards"
	mmi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	var mm := MultiMesh.new()
	mm.transform_format = MultiMesh.TRANSFORM_3D
	mm.use_colors = true
	mm.use_custom_data = true
	mm.mesh = _make_quad_array_mesh(0.85, true, Color(0.28, 0.45, 0.18, 1.0))
	mm.instance_count = 3
	mmi.multimesh = mm

	# Real project flora wind shader with alpha_scissor + procedural RGBA8 grass blade cutout texture
	var flora_sh: Shader = ResourceLoader.load(FLORA_WIND_SHADER_PATH) as Shader
	var sm := ShaderMaterial.new()
	sm.shader = flora_sh
	sm.set_shader_parameter("alpha_scissor", 0.42)
	sm.set_shader_parameter("use_albedo_texture", true)
	var img := Image.create(16, 16, false, Image.FORMAT_RGBA8)
	img.fill(Color(0.25, 0.52, 0.18, 1.0))
	img.set_pixel(0, 0, Color(0.0, 0.0, 0.0, 0.0))
	var itex := ImageTexture.create_from_image(img)
	sm.set_shader_parameter("albedo_tex", itex)
	mmi.material_override = sm

	var positions: Array[Vector3] = [
		Vector3(-2.0, 0.0, -10.0),
		Vector3(0.0, 0.0, -12.0),
		Vector3(2.0, 0.0, -14.0),
	]
	var colors_rgba: Array[float] = [
		0.22, 0.44, 0.14, 1.0,
		0.30, 0.50, 0.18, 1.0,
		0.35, 0.48, 0.21, 1.0,
	]
	var custom_4: Array[float] = [
		0.15, 0.80, 0.25, 1.0,
		0.45, 0.90, 0.50, 0.75,
		0.75, 1.00, 0.85, 0.50,
	]
	mmi.set_meta("habitat_layer", 3)
	mmi.set_meta("habitat_lod", "grass_card")
	mmi.set_meta("species_id", "meadow_blade_card")
	mmi.set_meta("instance_transforms_12", _make_transforms12(positions))
	mmi.set_meta("instance_colors_rgba", colors_rgba)
	mmi.set_meta("instance_custom_data", custom_4)
	scene.add_child(mmi)

	var res: Dictionary = SnapshotExporter.export_world_dump(scene, {"camera_id": "T3"})
	_check(bool(res.get("ok", false)), "T3 export_world_dump succeeded")

	var snap: Dictionary = res.get("snapshot", {}) as Dictionary
	var dump: Dictionary = res.get("world_dump", {}) as Dictionary
	var bin_bytes: PackedByteArray = res.get("bin_bytes", PackedByteArray()) as PackedByteArray

	# Check snapshot multimesh_batches record
	var mm_batches: Array = snap.get("multimesh_batches", []) as Array
	_check(mm_batches.size() == 1, "T3 snapshot has 1 grass card multimesh batch", "got=%d" % mm_batches.size())
	if not mm_batches.is_empty():
		var sb: Dictionary = mm_batches[0] as Dictionary
		_check(bool(sb.get("has_uv", false)), "T3 snapshot grass card has_uv == true")
		_check(str(sb.get("alpha_mode", "")) == "scissor", "T3 snapshot grass card alpha_mode == 'scissor'", str(sb.get("alpha_mode", "")))
		_check(absf(float(sb.get("alpha_cutoff", 0.0)) - 0.42) < 1e-4, "T3 snapshot grass card alpha_cutoff == 0.42", str(sb.get("alpha_cutoff", 0.0)))
		_check(not bool(sb.get("cast_shadow", true)), "T3 snapshot grass card cast_shadow == false")
		_check(str(sb.get("cast_shadow_mode", "")) == "off", "T3 snapshot grass card cast_shadow_mode == 'off'")
		_check(bool(sb.get("receive_shadow", false)), "T3 snapshot grass card receive_shadow == true")
		var ic: Dictionary = sb.get("instance_custom", {}) as Dictionary
		_check(bool(ic.get("has_custom_data", false)), "T3 snapshot instance_custom.has_custom_data == true")
		_check(bool(ic.get("has_colors", false)), "T3 snapshot instance_custom.has_colors == true")
		var sc4: Array = ic.get("custom_data_4", []) as Array
		_check(sc4.size() == 12 and absf(float(sc4[0]) - 0.15) < 1e-4 and absf(float(sc4[10]) - 0.85) < 1e-4, "T3 snapshot instance_custom values exact", str(sc4))

		# Check material_manifest contains procedural alpha texture PNG base64
		var mat_key: String = str(sb.get("material_key", ""))
		var mat_man: Dictionary = dump.get("material_manifest", {}) as Dictionary
		_check(mat_man.has(mat_key), "T3 material_manifest registers grass material_key", mat_key)
		if mat_man.has(mat_key):
			var md: Dictionary = mat_man[mat_key] as Dictionary
			_check(str(md.get("alpha_mode", "")) == "scissor", "T3 material_manifest alpha_mode == 'scissor'")
			var pdims: Array = md.get("albedo_texture_dims", []) as Array
			var pb64: String = str(md.get("albedo_texture_png_base64", ""))
			_check(pdims.size() == 2 and int(pdims[0]) == 16 and not pb64.is_empty(), "T3 material_manifest preserves procedural grass cutout texture PNG", str(pdims))

	# Check world_dump multimeshes + binary buffer readback
	var dump_mms: Array = dump.get("multimeshes", []) as Array
	_check(dump_mms.size() == 1, "T3 world_dump has 1 grass card multimesh", "got=%d" % dump_mms.size())
	if not dump_mms.is_empty():
		var dm: Dictionary = dump_mms[0] as Dictionary
		_check(str(dm.get("alpha_mode", "")) == "scissor", "T3 world_dump alpha_mode == 'scissor'")
		_check(absf(float(dm.get("alpha_cutoff", 0.0)) - 0.42) < 1e-4, "T3 world_dump alpha_cutoff == 0.42")
		_check(not bool(dm.get("cast_shadow", true)), "T3 world_dump cast_shadow == false")
		_check(bool(dm.get("has_uv", false)), "T3 world_dump has_uv == true")
		var surfs: Array = dm.get("surfaces", []) as Array
		_check(not surfs.is_empty(), "T3 world_dump grass card has surface payload")
		if not surfs.is_empty():
			var sf0: Dictionary = surfs[0] as Dictionary
			var uv_ref: Dictionary = sf0.get("uv", {}) as Dictionary
			var uv_off: int = int(uv_ref.get("off", -1))
			var uv_cnt: int = int(uv_ref.get("count", 0))
			_check(uv_off >= 0 and uv_cnt == 8, "T3 world_dump.bin preserves exact 4x2 UV floats", str(uv_ref))
			if uv_off >= 0 and uv_off + uv_cnt * 4 <= bin_bytes.size():
				var uv_read: PackedFloat32Array = bin_bytes.slice(uv_off, uv_off + uv_cnt * 4).to_float32_array()
				_check(absf(uv_read[0] - 0.0) < 1e-4 and absf(uv_read[1] - 1.0) < 1e-4 and absf(uv_read[4] - 1.0) < 1e-4 and absf(uv_read[5] - 0.0) < 1e-4, "T3 binary UV coordinates exact", str(uv_read))

		# Read back custom_data_4 and colors_rgba from world_dump.bin
		var dic: Dictionary = dm.get("instance_custom", {}) as Dictionary
		var cd_ref: Dictionary = dic.get("bin_ref", {}) as Dictionary
		var c4_ref: Dictionary = dic.get("colors_rgba_ref", {}) as Dictionary
		var cd_off: int = int(cd_ref.get("off", -1))
		var cd_cnt: int = int(cd_ref.get("count", 0))
		var c4_off: int = int(c4_ref.get("off", -1))
		var c4_cnt: int = int(c4_ref.get("count", 0))
		_check(cd_off >= 0 and cd_cnt == 12, "T3 world_dump.bin stores 3x4 custom_data floats", str(cd_ref))
		_check(c4_off >= 0 and c4_cnt == 12, "T3 world_dump.bin stores 3x4 color_rgba floats", str(c4_ref))
		if cd_off >= 0 and cd_off + cd_cnt * 4 <= bin_bytes.size():
			var cd_read: PackedFloat32Array = bin_bytes.slice(cd_off, cd_off + cd_cnt * 4).to_float32_array()
			_check(absf(cd_read[0] - 0.15) < 1e-4 and absf(cd_read[5] - 0.90) < 1e-4 and absf(cd_read[11] - 0.50) < 1e-4, "T3 binary instance_custom values exact", str(cd_read))
		if c4_off >= 0 and c4_off + c4_cnt * 4 <= bin_bytes.size():
			var c4_read: PackedFloat32Array = bin_bytes.slice(c4_off, c4_off + c4_cnt * 4).to_float32_array()
			_check(absf(c4_read[0] - 0.22) < 1e-4 and absf(c4_read[9] - 0.48) < 1e-4, "T3 binary instance_colors_rgba values exact", str(c4_read))

	_free_test_root(scene)


# ==============================================================================
# Test 4: SeedHabitatRenderer LOD Tags (lod0, lod1, lod2, crown_proxy, grass_card)
# ==============================================================================

func _test_4_habitat_lod_tags_and_buckets() -> void:
	print("[4/7] SeedHabitatRenderer lod0/lod1/lod2/crown_proxy/grass_card tagging...")
	# Direct unit verification of normalize_habitat_lod_tag
	var n0: Dictionary = SnapshotExporter.normalize_habitat_lod_tag("lod0")
	var n1: Dictionary = SnapshotExporter.normalize_habitat_lod_tag("lod1")
	var n2: Dictionary = SnapshotExporter.normalize_habitat_lod_tag("lod2")
	var n3: Dictionary = SnapshotExporter.normalize_habitat_lod_tag("crown_proxy")
	var ng: Dictionary = SnapshotExporter.normalize_habitat_lod_tag("grass_card")
	_check(int(n0["lod_index"]) == 0 and str(n0["lod_tag"]) == "lod0" and bool(n0["is_near_glb"]) and (not bool(n0["is_crown_proxy"])), "T4 normalize lod0")
	_check(int(n1["lod_index"]) == 1 and str(n1["lod_tag"]) == "lod1" and bool(n1["is_near_glb"]) and (not bool(n1["is_crown_proxy"])), "T4 normalize lod1")
	_check(int(n2["lod_index"]) == 2 and str(n2["lod_tag"]) == "lod2" and bool(n2["is_near_glb"]) and (not bool(n2["is_crown_proxy"])), "T4 normalize lod2")
	_check(int(n3["lod_index"]) == 3 and str(n3["lod_tag"]) == "crown_proxy" and bool(n3["is_crown_proxy"]) and (not bool(n3["is_near_glb"])), "T4 normalize crown_proxy")
	_check(int(ng["lod_index"]) == 0 and str(ng["lod_tag"]) == "grass_card" and bool(ng["is_grass_card"]), "T4 normalize grass_card")

	# Live SeedHabitatRenderer subtree with simultaneous lod0, lod1, lod2, crown_proxy, grass_card + hidden bucket + _P1 secondary part
	var scene := Node3D.new()
	scene.name = "HabitatLodScene"
	root.add_child(scene)
	scene.add_child(_make_camera_at_origin(600.0))

	var hab := Node3D.new()
	hab.name = "SeedHabitatRenderer"
	scene.add_child(hab)

	var tile_n := Node3D.new()
	tile_n.name = "Tile_0_0"
	hab.add_child(tile_n)

	var specs: Array[Dictionary] = [
		{"name": "L0_oak_LOD0", "tag": "lod0", "layer": 0, "glb": SAMPLE_GLB_A, "pos": [Vector3(-4.0, 0.0, -18.0), Vector3(-2.0, 0.0, -20.0)], "vis": true},
		{"name": "L0_oak_LOD1", "tag": "lod1", "layer": 0, "glb": SAMPLE_GLB_A, "pos": [Vector3(0.0, 0.0, -45.0), Vector3(2.0, 0.0, -48.0), Vector3(4.0, 0.0, -50.0)], "vis": true},
		{"name": "L0_oak_LOD2", "tag": "lod2", "layer": 0, "glb": SAMPLE_GLB_A, "pos": [Vector3(-6.0, 0.0, -90.0)], "vis": true},
		{"name": "L0_oak_CrownProxy", "tag": "crown_proxy", "layer": 0, "glb": SAMPLE_GLB_A, "pos": [Vector3(10.0, 0.0, -160.0), Vector3(14.0, 0.0, -165.0)], "vis": true},
		{"name": "L3_meadow_GrassCard", "tag": "grass_card", "layer": 3, "glb": "", "pos": [Vector3(0.0, 0.0, -12.0), Vector3(1.0, 0.0, -13.0)], "vis": true},
		{"name": "L0_oak_LOD0_P1", "tag": "lod0", "layer": 0, "glb": SAMPLE_GLB_A, "pos": [Vector3(-4.0, 0.0, -18.0)], "vis": true},
		{"name": "L0_pine_LOD0_Hidden", "tag": "lod0", "layer": 0, "glb": SAMPLE_GLB_C, "pos": [Vector3(0.0, 0.0, -22.0)], "vis": false},
	]
	for sp: Dictionary in specs:
		var mmi := MultiMeshInstance3D.new()
		mmi.name = str(sp["name"])
		mmi.visible = bool(sp["vis"])
		if str(sp["tag"]) == "grass_card":
			mmi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		var mm := MultiMesh.new()
		mm.transform_format = MultiMesh.TRANSFORM_3D
		mm.mesh = _make_quad_array_mesh(1.5)
		var plist: Array[Vector3] = []
		for pv: Variant in (sp["pos"] as Array):
			plist.append(pv as Vector3)
		mm.instance_count = plist.size()
		mmi.multimesh = mm
		mmi.set_meta("habitat_tile_key", "0_0")
		mmi.set_meta("habitat_layer", int(sp["layer"]))
		mmi.set_meta("habitat_lod", str(sp["tag"]))
		mmi.set_meta("species_id", "pine_test" if str(sp["name"]).contains("pine") else ("meadow_grass" if int(sp["layer"]) == 3 else "oak_test"))
		if not str(sp["glb"]).is_empty():
			mmi.set_meta("glb_path", str(sp["glb"]))
			mmi.set_meta("hydrated_from", "m1_samples")
		mmi.set_meta("instance_transforms_12", _make_transforms12(plist))
		tile_n.add_child(mmi)

	var res: Dictionary = SnapshotExporter.export_world_dump(scene, {"camera_id": "T4"})
	_check(bool(res.get("ok", false)), "T4 export_world_dump succeeded")

	var prov: Dictionary = res.get("capture_provenance", {}) as Dictionary
	var hab_lods: Dictionary = prov.get("active_habitat_lods", {}) as Dictionary
	var by_lod: Dictionary = hab_lods.get("by_export_lod", {}) as Dictionary
	var by_mode: Dictionary = hab_lods.get("by_mode", {}) as Dictionary

	_check(int(by_lod.get("lod0", -1)) == 2, "T4 by_export_lod.lod0 == 2 (excludes _P1 & hidden)", str(by_lod))
	_check(int(by_lod.get("lod1", -1)) == 3, "T4 by_export_lod.lod1 == 3", str(by_lod))
	_check(int(by_lod.get("lod2", -1)) == 1, "T4 by_export_lod.lod2 == 1", str(by_lod))
	_check(int(by_lod.get("crown_proxy", -1)) == 2, "T4 by_export_lod.crown_proxy == 2", str(by_lod))
	_check(int(by_mode.get("grass_card", -1)) == 2, "T4 by_mode.grass_card == 2", str(by_mode))
	_check(int(by_mode.get("near_glb", -1)) == 6, "T4 by_mode.near_glb == 6 (lod0+lod1+lod2)", str(by_mode))
	_check(int(by_mode.get("far_crown_proxy", -1)) == 2, "T4 by_mode.far_crown_proxy == 2 (NEVER absorbs lod0/lod1/lod2)", str(by_mode))

	# Verify instanced_glb_batches carry exact lod_index and habitat_lod
	var dump: Dictionary = res.get("world_dump", {}) as Dictionary
	var lod_by_tag: Dictionary = {}
	for ig_v: Variant in (dump.get("instanced_glb_batches", []) as Array):
		var ig: Dictionary = ig_v as Dictionary
		lod_by_tag[str(ig.get("habitat_lod", ""))] = int(ig.get("lod_index", -1))
	_check(int(lod_by_tag.get("lod0", -1)) == 0, "T4 instanced batch lod0 -> lod_index 0", str(lod_by_tag))
	_check(int(lod_by_tag.get("lod1", -1)) == 1, "T4 instanced batch lod1 -> lod_index 1", str(lod_by_tag))
	_check(int(lod_by_tag.get("lod2", -1)) == 2, "T4 instanced batch lod2 -> lod_index 2", str(lod_by_tag))
	_check(int(lod_by_tag.get("crown_proxy", -1)) == 3, "T4 instanced batch crown_proxy -> lod_index 3", str(lod_by_tag))

	_free_test_root(scene)


# ==============================================================================
# Test 5: Unified effective_lighting, Stale Horizon Divergence, surface_revision & unsupported_features
# ==============================================================================

func _test_5_effective_lighting_horizon_divergence_and_unsupported() -> void:
	print("[5/7] Unified effective_lighting, stale Horizon divergence, surface_revision & unsupported_features...")
	var world := MockUnifiedLightingWorld.new()
	world.name = "LightingTestWorld"
	root.add_child(world)
	world.add_child(_make_camera_at_origin(400.0))

	# DirectionalLight3D aligned with authority
	var sun := DirectionalLight3D.new()
	sun.name = "SunLight"
	sun.light_energy = 1.65
	sun.look_at_from_position(Vector3.ZERO, -world.auth_sun_dir, Vector3.UP)
	world.add_child(sun)

	# WorldEnvironment with Forward+-only effects explicitly enabled
	var wenv := WorldEnvironment.new()
	wenv.name = "WorldEnvironment"
	var env := Environment.new()
	env.ssao_enabled = true
	env.ssil_enabled = true
	env.sdfgi_enabled = true
	env.ssr_enabled = true
	env.volumetric_fog_enabled = true
	env.volumetric_fog_density = 0.012
	env.glow_enabled = true
	wenv.environment = env
	world.add_child(wenv)

	# FogVolume + GPUParticles3D + flora wind shader + water shader
	var fv := FogVolume.new()
	fv.name = "HarborFogVolume"
	world.add_child(fv)

	var gp := GPUParticles3D.new()
	gp.name = "WaterfallMistParticles"
	world.add_child(gp)

	var wind_mi := MeshInstance3D.new()
	wind_mi.name = "WindFoliageMesh"
	wind_mi.mesh = _make_quad_array_mesh(1.5)
	wind_mi.position = Vector3(0.0, 0.0, -15.0)
	var wind_sm := ShaderMaterial.new()
	wind_sm.shader = ResourceLoader.load(FLORA_WIND_SHADER_PATH) as Shader
	wind_mi.material_override = wind_sm
	world.add_child(wind_mi)

	var water_mi := MeshInstance3D.new()
	water_mi.name = "HarborWaterMesh"
	water_mi.mesh = _make_quad_array_mesh(6.0)
	water_mi.position = Vector3(4.0, 0.0, -25.0)
	var water_sm := ShaderMaterial.new()
	water_sm.shader = ResourceLoader.load(WATER_SHADER_PATH) as Shader
	water_mi.material_override = water_sm
	world.add_child(water_mi)

	# Stale Horizon node whose aerial_sun_dir intentionally diverges by > 40 deg AND enables double fog!
	var hz := MockStaleHorizon.new()
	hz.name = "HorizonV5Controller"
	hz.setup_stale_material(Vector3(-0.65, 0.45, -0.61).normalized(), true)
	world.add_child(hz)
	world._v5_horizon = hz

	var res: Dictionary = SnapshotExporter.export_world_dump(world, {"camera_id": "T5"})
	_check(bool(res.get("ok", false)), "T5 export_world_dump succeeded")

	var snap: Dictionary = res.get("snapshot", {}) as Dictionary
	var eff_l: Dictionary = snap.get("effective_lighting", {}) as Dictionary
	_check(str(eff_l.get("source", "")) == "world.capture_effective_lighting_state", "T5 effective_lighting sourced from unified authority", str(eff_l.get("source", "")))

	# Sun dir MUST remain unified authority's sun_dir, NOT stale Horizon material's sun_dir
	var eff_sun_arr: Array = eff_l.get("sun_dir", []) as Array
	var eff_sun := Vector3(float(eff_sun_arr[0]), float(eff_sun_arr[1]), float(eff_sun_arr[2])).normalized()
	_check(eff_sun.dot(world.auth_sun_dir) > 0.999, "T5 effective_lighting.sun_dir preserves unified authority (not overwritten by stale Horizon)", str(eff_sun_arr))

	# Divergence audit MUST flag both sun_dir divergence and double fog
	var div: Dictionary = eff_l.get("divergence", {}) as Dictionary
	_check(bool(div.get("has_divergence", false)), "T5 effective_lighting.divergence.has_divergence == true")
	_check(bool(div.get("stale_horizon_override_detected", false)), "T5 stale_horizon_override_detected == true")
	_check(float(div.get("horizon_sun_dir_divergence_deg", 0.0)) > 30.0, "T5 horizon_sun_dir_divergence_deg > 30 deg", str(div.get("horizon_sun_dir_divergence_deg", 0.0)))
	_check(int(div.get("double_fog_count", 0)) == 1, "T5 double_fog_count == 1", str(div))
	var dflags: Array = div.get("flags", []) as Array
	_check(dflags.has("horizon_sun_dir_diverges_from_effective_lighting"), "T5 divergence flags sun_dir mismatch", str(dflags))
	_check(dflags.has("horizon_material_double_fog_enabled"), "T5 divergence flags double fog", str(dflags))

	# surface_revision check
	var srev: Dictionary = snap.get("surface_revision", {}) as Dictionary
	var sv7: Dictionary = srev.get("site_v7_revision", {}) as Dictionary
	_check(int(sv7.get("site_revision_v7", 0)) == 19, "T5 surface_revision.site_v7_revision.site_revision_v7 == 19", str(srev))
	_check(int(srev.get("world_seed", 0)) == 20261221, "T5 surface_revision.world_seed == 20261221", str(srev))
	_check(int(srev.get("terrain_revision", 0)) == 4, "T5 surface_revision.terrain_revision == 4", str(srev))
	_check(int(srev.get("composition_revision", 0)) == 11, "T5 surface_revision.composition_revision == 11", str(srev))
	_check(str(srev.get("revision_digest", "")).length() == 64, "T5 surface_revision.revision_digest is 64-char SHA-256")

	# unsupported_features check
	var unsup: Array = snap.get("unsupported_features", []) as Array
	var unsup_ids: Dictionary = {}
	for u_v: Variant in unsup:
		if u_v is Dictionary:
			unsup_ids[str((u_v as Dictionary).get("feature_id", ""))] = true
	var required_unsup: Array[String] = [
		"forward_plus_ssao",
		"forward_plus_ssil",
		"forward_plus_sdfgi",
		"forward_plus_ssr",
		"forward_plus_volumetric_fog",
		"forward_plus_hdr_bloom_tonemap",
		"custom_vertex_wind_sway",
		"shader_backlit_subsurface_scattering",
		"gpu_compute_soft_particles",
		"screen_space_water_refraction_and_caustics",
	]
	for req_id: String in required_unsup:
		_check(unsup_ids.has(req_id), "T5 unsupported_features discloses " + req_id, str(unsup_ids.keys()))
	# The fixture's legacy uniform dictionary is stale. Only an actual installed
	# compositor or its explicit runtime readback should produce this warning.
	_check(not unsup_ids.has("forward_plus_compositor_aerial"),
		"T5 no phantom compositor inferred from legacy uniforms")
	var legacy := SeedSceneSnapshotExporter.collect_unsupported_features(world, {}, {}, {"has_aerial_compositor": true})
	_check(legacy.any(func(f: Dictionary) -> bool: return f.feature_id == "forward_plus_compositor_aerial"),
		"T5 an installed legacy compositor still requires explicit disclosure")

	_free_test_root(world)


# ==============================================================================
# Test 6: refinement_readiness (WP-070-D has_method hooks & stream_relief_v6_around)
# ==============================================================================

func _test_6_refinement_readiness_wp070d_and_v6_streamer() -> void:
	print("[6/7] refinement_readiness (WP-070-D hooks & stream_relief_v6_around priority)...")
	var tmp_root: String = ProjectSettings.globalize_path("user://test_tmp/v07_snapshot_fidelity_test_%d" % OS.get_process_id())
	_rm_dir_recursive(tmp_root)

	# Subtest 6A: WP-070-D ready world + v6 streamer
	var world_a := MockWP070DWorld.new()
	world_a.name = "WP070DWorld"
	root.add_child(world_a)
	var ts_a := MockV6TerrainStreamer.new()
	ts_a.name = "TerrainStreamer"
	world_a.add_child(ts_a)
	world_a._terrain_streamer = ts_a
	world_a.add_child(_make_camera_at_origin(400.0))

	var out_a: String = tmp_root.path_join("wp070d")
	var res_a: Dictionary = SnapshotExporter.export_camera_snapshot(world_a, "H1", "Ultra", 20261221, out_a)
	_check(bool(res_a.get("ok", false)), "T6A WP-070-D export_camera_snapshot succeeded", str(res_a.get("error", "")))
	_check(world_a.focus_calls == 1, "T6A request_visual_focus called once", "got=%d" % world_a.focus_calls)
	_check(world_a.pump_calls >= 3, "T6A pump_visual_work pumped until settled", "got=%d" % world_a.pump_calls)
	_check(world_a.readiness_calls >= 3, "T6A get_visual_readiness queried until ready", "got=%d" % world_a.readiness_calls)
	_check(ts_a.v6_calls >= 3, "T6A stream_relief_v6_around called", "got=%d" % ts_a.v6_calls)
	_check(ts_a.legacy_calls == 0, "T6A legacy stream_relief_around NEVER called", "got=%d" % ts_a.legacy_calls)

	var rr_a: Dictionary = (res_a.get("world_dump", {}) as Dictionary).get("refinement_readiness", {}) as Dictionary
	_check(str(rr_a.get("api_mode", "")) == "v07_visual_readiness", "T6A api_mode == 'v07_visual_readiness'", str(rr_a))
	_check(bool(rr_a.get("ready", false)), "T6A refinement_readiness.ready == true")
	_check(bool(rr_a.get("used_request_visual_focus", false)), "T6A used_request_visual_focus == true")
	_check(bool(rr_a.get("used_pump_visual_work", false)), "T6A used_pump_visual_work == true")
	_check(bool(rr_a.get("used_get_visual_readiness", false)), "T6A used_get_visual_readiness == true")
	_check(bool(rr_a.get("used_stream_relief_v6_around", false)), "T6A used_stream_relief_v6_around == true")
	_check(not bool(rr_a.get("legacy_fallback_used", true)), "T6A legacy_fallback_used == false")
	_check(FileAccess.file_exists(out_a.path_join("snapshot.json")), "T6A wrote snapshot.json")
	_check(FileAccess.file_exists(out_a.path_join("world_dump.json")), "T6A wrote world_dump.json")
	_check(FileAccess.file_exists(out_a.path_join("world_dump.bin")), "T6A wrote world_dump.bin")
	_check(FileAccess.file_exists(out_a.path_join("capture_provenance.json")), "T6A wrote capture_provenance.json")

	_free_test_root(world_a)

	# Subtest 6B: Wave 1 transition world (NO WP-070-D methods yet; must use stream_relief_v6_around, NOT legacy!)
	var world_b := MockV6TransitionWorld.new()
	world_b.name = "V6TransitionWorld"
	root.add_child(world_b)
	var ts_b := MockV6TerrainStreamer.new()
	ts_b.name = "TerrainStreamer"
	world_b.add_child(ts_b)
	world_b._terrain_streamer = ts_b
	world_b.add_child(_make_camera_at_origin(400.0))

	var out_b: String = tmp_root.path_join("v6_transition")
	var res_b: Dictionary = SnapshotExporter.export_camera_snapshot(world_b, "H1", "Ultra", 20261221, out_b)
	_check(bool(res_b.get("ok", false)), "T6B v6 transition export_camera_snapshot succeeded")
	_check(ts_b.v6_calls >= 4, "T6B stream_relief_v6_around called through all refinement steps", "got=%d" % ts_b.v6_calls)
	_check(ts_b.legacy_calls == 0, "T6B legacy stream_relief_around NEVER called", "got=%d" % ts_b.legacy_calls)
	_check(ts_b.refined_done == 3, "T6B drained all 3 v6 refinement steps", "got=%d" % ts_b.refined_done)

	var rr_b: Dictionary = (res_b.get("world_dump", {}) as Dictionary).get("refinement_readiness", {}) as Dictionary
	_check(str(rr_b.get("api_mode", "")) == "v06_stream_relief_v6_around", "T6B api_mode == 'v06_stream_relief_v6_around'", str(rr_b))
	_check(bool(rr_b.get("ready", false)), "T6B refinement_readiness.ready == true")
	_check(int(rr_b.get("refined_tiles", 0)) == 3, "T6B refinement_readiness.refined_tiles == 3", str(rr_b))
	_check(bool(rr_b.get("used_stream_relief_v6_around", false)), "T6B used_stream_relief_v6_around == true")
	_check(not bool(rr_b.get("legacy_fallback_used", true)), "T6B legacy_fallback_used == false")

	_free_test_root(world_b)
	_rm_dir_recursive(tmp_root)


# ==============================================================================
# Test 7: Load-Order Invariance (and Mutation Sensitivity) of geometry_digest
# ==============================================================================

func _build_digest_scene(reversed_order: bool, mutate_shadow: bool) -> Node3D:
	var scene := Node3D.new()
	scene.name = "DigestScene"
	scene.add_child(_make_camera_at_origin(400.0))

	var m_a := MeshInstance3D.new()
	m_a.name = "TileAlpha"
	m_a.mesh = _make_quad_array_mesh(3.0, true, Color(0.4, 0.5, 0.3, 1.0))
	m_a.position = Vector3(-5.0, 0.0, -20.0)
	m_a.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF if mutate_shadow else GeometryInstance3D.SHADOW_CASTING_SETTING_ON

	var m_b := MeshInstance3D.new()
	m_b.name = "TileBeta"
	m_b.mesh = _make_quad_array_mesh(2.5, true, Color(0.5, 0.45, 0.35, 1.0))
	m_b.position = Vector3(5.0, 0.0, -24.0)

	var g_a := _make_glb_anchor("GlbOne", "c6_homeland_human_postroad_stable", SAMPLE_GLB_A, Vector3(-2.0, 0.0, -30.0), true)
	var g_b := _make_glb_anchor("GlbTwo", "c9_wpn_dawn_giltridge_longsword", SAMPLE_GLB_B, Vector3(2.0, 0.0, -30.0), true)
	# Also inject a duplicate anchor in opposite insertion order to verify dedup is load-order invariant!
	var g_dup := _make_glb_anchor("GlbOne_DupShadow", "c6_homeland_human_postroad_stable", SAMPLE_GLB_A, Vector3(-2.0, 0.0, -30.0), false)

	# MultiMesh whose internal instance order is shuffled in reversed_order!
	var mm_node := MultiMeshInstance3D.new()
	mm_node.name = "GrassCardsBatch"
	mm_node.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	var mm := MultiMesh.new()
	mm.transform_format = MultiMesh.TRANSFORM_3D
	mm.use_colors = true
	mm.use_custom_data = true
	mm.mesh = _make_quad_array_mesh(0.9, true, Color(0.3, 0.5, 0.2, 1.0))
	mm.instance_count = 4
	mm_node.multimesh = mm

	var base_pos: Array[Vector3] = [
		Vector3(-3.0, 0.0, -14.0),
		Vector3(-1.0, 0.0, -15.0),
		Vector3(1.0, 0.0, -16.0),
		Vector3(3.0, 0.0, -17.0),
	]
	var base_col: Array[Array] = [
		[0.20, 0.40, 0.15, 1.0],
		[0.25, 0.45, 0.18, 1.0],
		[0.30, 0.50, 0.20, 1.0],
		[0.35, 0.55, 0.22, 1.0],
	]
	var base_cust: Array[Array] = [
		[0.10, 0.20, 0.30, 0.40],
		[0.20, 0.30, 0.40, 0.50],
		[0.30, 0.40, 0.50, 0.60],
		[0.40, 0.50, 0.60, 0.70],
	]
	var perm: Array[int] = [3, 1, 0, 2]
	if not reversed_order:
		perm = [0, 1, 2, 3]
	var p_ord: Array[Vector3] = []
	var c_ord: Array[float] = []
	var k_ord: Array[float] = []
	for idx: int in perm:
		p_ord.append(base_pos[idx])
		for v: float in (base_col[idx] as Array):
			c_ord.append(v)
		for v2: float in (base_cust[idx] as Array):
			k_ord.append(v2)
	mm_node.set_meta("habitat_layer", 3)
	mm_node.set_meta("habitat_lod", "grass_card")
	mm_node.set_meta("instance_transforms_12", _make_transforms12(p_ord))
	mm_node.set_meta("instance_colors_rgba", c_ord)
	mm_node.set_meta("instance_custom_data", k_ord)

	var children: Array[Node] = [m_a, m_b, g_a, g_dup, g_b, mm_node]
	if reversed_order:
		children.reverse()
	for ch: Node in children:
		scene.add_child(ch)
	return scene


func _test_7_load_order_invariance_and_sensitivity() -> void:
	print("[7/7] Load-order invariance & mutation sensitivity of geometry_digest...")
	var scene_a := _build_digest_scene(false, false)
	root.add_child(scene_a)
	var res_a: Dictionary = SnapshotExporter.export_world_dump(scene_a, {"camera_id": "T7"})
	_free_test_root(scene_a)

	var scene_b := _build_digest_scene(true, false)
	root.add_child(scene_b)
	var res_b: Dictionary = SnapshotExporter.export_world_dump(scene_b, {"camera_id": "T7"})
	_free_test_root(scene_b)

	var scene_c := _build_digest_scene(false, true)
	root.add_child(scene_c)
	var res_c: Dictionary = SnapshotExporter.export_world_dump(scene_c, {"camera_id": "T7"})
	_free_test_root(scene_c)

	var snap_dig_a: String = str((res_a.get("snapshot", {}) as Dictionary).get("geometry_digest", ""))
	var snap_dig_b: String = str((res_b.get("snapshot", {}) as Dictionary).get("geometry_digest", ""))
	var snap_dig_c: String = str((res_c.get("snapshot", {}) as Dictionary).get("geometry_digest", ""))
	var dump_dig_a: String = str(res_a.get("geometry_digest", ""))
	var dump_dig_b: String = str(res_b.get("geometry_digest", ""))
	var dump_dig_c: String = str(res_c.get("geometry_digest", ""))

	_check(snap_dig_a.length() == 64 and dump_dig_a.length() == 64, "T7 geometry_digest is 64-char SHA-256")
	_check(snap_dig_a == snap_dig_b, "T7 snapshot geometry_digest is load-order invariant", "A=%s B=%s" % [snap_dig_a, snap_dig_b])
	_check(dump_dig_a == dump_dig_b, "T7 world_dump geometry_digest is load-order invariant", "A=%s B=%s" % [dump_dig_a, dump_dig_b])
	_check(snap_dig_a != snap_dig_c, "T7 snapshot geometry_digest detects cast_shadow mutation")
	_check(dump_dig_a != dump_dig_c, "T7 world_dump geometry_digest detects cast_shadow mutation")


# ==============================================================================
# Teardown Verification (orphan_delta == 0)
# ==============================================================================

func _verify_orphan_delta() -> void:
	var after_orphans: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var orphan_delta: int = after_orphans - _baseline_orphans
	var root_delta: int = root.get_child_count() - _baseline_root_children
	_check(orphan_delta == 0, "Teardown orphan_delta == 0", "baseline=%d after=%d delta=%d" % [_baseline_orphans, after_orphans, orphan_delta])
	_check(root_delta == 0, "Teardown root_child_delta == 0", "delta=%d" % root_delta)
	print("ORPHAN_CHECK baseline=%d after=%d orphan_delta=%d root_delta=%d" % [_baseline_orphans, after_orphans, orphan_delta, root_delta])


func _print_summary_and_quit() -> void:
	var total: int = _passed + _failed
	if _failed == 0:
		print("PASS headless_v07_snapshot_fidelity: %d/%d checks passed (orphan_delta=0)" % [_passed, total])
		quit(0)
	else:
		printerr("FAIL headless_v07_snapshot_fidelity: %d/%d checks failed (%d passed)" % [_failed, total, _passed])
		for f: String in _failures:
			printerr("  - %s" % f)
		quit(1)
